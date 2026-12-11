// Save slots, autosave, versioning, corruption recovery.
// Each slot stores { data, sum, savedAt } plus a rolling backup copy.
import { db } from './db.js';
import { migrate, SAVE_VERSION } from '../core/state.js';
import { bus } from '../core/events.js';

export const SLOT_COUNT = 3;

function checksum(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(16);
}

function pack(state) {
  const json = JSON.stringify(state);
  return { json, sum: checksum(json), savedAt: Date.now(), version: SAVE_VERSION };
}

function unpack(rec) {
  if (!rec || typeof rec.json !== 'string') return null;
  if (checksum(rec.json) !== rec.sum) throw new Error('checksum mismatch');
  return migrate(JSON.parse(rec.json));
}

export async function writeSlot(slot, state, { kind = 'auto' } = {}) {
  state.updatedAt = Date.now();
  const rec = pack(state);
  rec.kind = kind;
  try {
    const prev = await db.get('saves', `slot${slot}`);
    if (prev) await db.set('saves', `slot${slot}.bak`, prev);
    await db.set('saves', `slot${slot}`, rec);
    bus.emit('save:written', { slot, kind });
    return true;
  } catch (err) {
    console.error('[save] write failed', err);
    bus.emit('toast', { kind: 'error', title: 'Save failed', text: 'Your progress could not be stored. Free some space or leave private browsing; the game will keep trying.' });
    return false;
  }
}

export async function readSlot(slot) {
  let rec;
  try { rec = await db.get('saves', `slot${slot}`); } catch (err) { console.error(err); }
  if (!rec) return null;
  try { return unpack(rec); }
  catch (err) {
    console.warn(`[save] slot ${slot} corrupted (${err.message}); trying backup`);
    try {
      const bak = await db.get('saves', `slot${slot}.bak`);
      const data = unpack(bak);
      if (data) {
        bus.emit('toast', { kind: 'error', title: 'Save recovered', text: 'The latest save was damaged. Restored the previous one.' });
        await db.set('saves', `slot${slot}`, bak);
        return data;
      }
    } catch (e2) { console.warn('[save] backup also unreadable', e2); }
    return { corrupted: true, slot };
  }
}

export async function listSlots() {
  const out = [];
  for (let i = 0; i < SLOT_COUNT; i++) out.push(await readSlot(i));
  return out;
}

export async function deleteSlot(slot) {
  await db.del('saves', `slot${slot}`);
  await db.del('saves', `slot${slot}.bak`);
}

// Meta: settings, achievements, endings, archive — shared across slots.
export async function readMeta(key, fallback) {
  try { const v = await db.get('meta', key); return v === undefined ? fallback : v; }
  catch { return fallback; }
}
export async function writeMeta(key, value) {
  try { await db.set('meta', key, value); } catch (err) { console.warn('[meta] write failed', err); }
}
