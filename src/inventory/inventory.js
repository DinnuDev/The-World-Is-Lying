// Carried items. Items are narrative objects (keys, photographs, fuses),
// never consumables to grind.
import { bus } from '../core/events.js';
import { audio } from '../audio/audio.js';

export class Inventory {
  constructor(game) { this.game = game; }
  get list() { return this.game.state.inventory; }
  has(id) { return this.list.includes(id); }
  give(id) {
    if (this.has(id)) return;
    const item = this.game.content.items[id];
    this.list.push(id);
    audio.sfx('pickup');
    bus.emit('toast', { kind: 'item', title: 'Taken', text: item?.name || id });
    bus.emit('inventory:changed');
  }
  take(id) {
    const i = this.list.indexOf(id);
    if (i >= 0) { this.list.splice(i, 1); bus.emit('inventory:changed'); }
  }
}
