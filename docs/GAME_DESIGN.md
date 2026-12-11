# Game Design Document

## Pillars
1. **Doubt what you see** — the world changes, but only by rules the player can learn.
2. **People first** — every mechanic is introduced by a character, and every puzzle answers a question about someone.
3. **Fair puzzles** — every solution is derivable from in-world clues; hints escalate in three tiers; nothing requires guessing.
4. **Readable restraint** — minimal HUD, deliberate light, restrained palette.

## Core loop
Explore a location → notice an inconsistency → read/listen/talk to gather clues (journal records them) → apply a reality rule (observe / remember / shift / propagate) → solve the chapter puzzle → story revelation → new location.

## Camera and movement
- Cinematic third-person follow camera with orbit (mouse drag / right stick / touch drag on the right half of the screen), obstruction handling (raycast pulls the camera in front of walls), smooth damping.
- Interior rooms are small, so the camera favours a high, over-the-shoulder angle and clamps pitch.
- Movement is camera-relative, with acceleration, deceleration and run (Shift / joystick fully pushed / run toggle on touch).
- Collision: 2D axis-aligned boxes on the XZ plane with circle-vs-box resolution (rooms are rectilinear by design; impossible geometry is built from rectilinear pieces that change).

## Reality engine (src/reality)
Data-driven and independent of rendering.
- **Revisable entity** `{ id, ledger: [stateA, stateB, ...], loop: bool, trigger: 'unobserved' | 'flag' | 'manual', when: condition }`.
- The engine asks the renderer a single question per frame: *is entity X observed?* (in the camera frustum, within range, and not behind walls). When an entity that is eligible has been unobserved for its `delay`, it advances one step. Each step fires `onEnter` actions defined by data (show/hide meshes, move colliders, set flags, play sounds).
- **Anchoring**: `anchor(id)` stops further revisions (used by memory recovery).
- **Drafts**: a location may declare `drafts: { original, altered, ... }`; each prop/collider/interaction can be restricted to drafts. `shift(draft)` rebuilds visibility and colliders. Changes carried by `propagate` lists.
- All state (`entityState`, `anchored`, `draft`) is serialisable and saved.

## Memory reconstruction (src/memory)
- Fragments are collected as resonant objects. Each core fragment is a short written scene in the journal (and anchors related entities).
- Reconstruction puzzles present scene cards that must be ordered or assigned using clues; correct assembly restores a memory, triggers world changes, and is never guessable (each card carries a verifiable detail).

## Puzzles (src/puzzles)
Implemented generic puzzle widgets: **combination dial**, **sequence/order**, **assignment (who-sat-where)**, plus scripted world puzzles (observation door, junction ledger, draft propagation). Every puzzle definition carries: premise, clues (by journal id), solution, three hint tiers, success actions.

## Narrative system (src/narrative)
- **Flags** store booleans/ints/strings. Conditions: `{flag: 'x'}`, `{not: 'x'}`, `{all: [...]}`, `{any: [...]}`, `{gte: ['trust.rafael', 2]}`.
- **Actions** (data): `say`, `dialogue`, `doc`, `flag`, `inc`, `give`, `take`, `memory`, `evidence`, `question`, `objective`, `revise`, `anchor`, `shift`, `sound`, `puzzle`, `checkpoint`, `chapterEnd`, `travel`, `wait`, `notify`, `rule`.
- **Dialogue** is a node graph per conversation: `{ id, nodes: { start: { speaker, text, choices:[{text, to, actions, if}] , next, actions } } }`.
- **Objectives** can be *revised by the world* (the objective text changes while the journal is open, a story beat in Ch1).

## Journal
Tabs: Evidence, People, Places, Memories, Questions, Rules. The journal never states conclusions; Questions resolve only when the player has the evidence, and are phrased as questions.

## UI/UX system
- Type: *Fraunces*-style serif for titles is unavailable offline, so we use system serif (Georgia/Iowan) for headings and system sans for UI, with letter-spaced small caps for labels. No web-font dependency.
- Colour tokens: `--ink #0f1216`, `--paper #ece7dd`, `--amber #d8a35a`, `--blue #7c93a6`, `--green #7f9580`, `--crimson #b4372f`, `--concrete #8a8c8e`.
- Screens: Title (animated 3D background), New Game (slot pick), Continue, Chapter Select, Investigation Archive (achievements, endings, documents), Settings, Credits. In game: HUD (objective top-left, interaction prompt centre-bottom, notifications top-right, reality indicator top-centre when relevant), Pause, Journal, Inventory, Document reader, Dialogue, Puzzle overlay, Chapter card.
- Touch: left-thumb virtual joystick (dynamic origin in the left 40% of the screen), right side drag-to-look, buttons: Interact (large), Run toggle, Journal, Pause. Safe-area insets respected.

## Landscape-first
- On first user gesture (Start), request fullscreen then `screen.orientation.lock('landscape')` (best effort, silently ignored when unsupported).
- If the device is still in portrait (iOS Safari), the game rotates its root container 90° via CSS and remaps touch coordinates, so the game remains landscape-composed and playable without a "rotate your device" blocker. Users can disable this in Settings (Accessibility → Rotate in portrait).

## Save system
IndexedDB `twil` database, store `saves` (3 manual slots + autosave per slot), store `meta` (settings, achievements, endings, archive). Versioned schema with migrations; checksums detect corruption and fall back to the last good backup copy; localStorage fallback when IndexedDB is unavailable; non-blocking error toasts on failure.

## Audio
All audio is synthesised at runtime with Web Audio (no files): room tone, rain, fridge hum, clock ticks, footsteps (filtered noise bursts varying by floor material), door creaks, a drone that bends when a revision happens, a glassy chord for memory recovery, a tram bell, distant-voice murmurs, and a simple generative piano motif per chapter. Every meaningful sound has a visual caption (`[A clock ticks behind you]`) when *Sound captions* are on.

## Performance
Shared geometries and materials, procedural canvas textures generated once and cached, per-location scene graph disposed on travel, adaptive pixel ratio (drops when frame time > 22ms), shadows only on High, rendering paused when the tab is hidden.

## Asset list (all procedural / original)
Textures: wallpaper (amber stripe, green nursery), wood floor, tile, concrete, carpet, newspaper, chalkboard. Props: bed, bunk bed, table, chairs, sofa, TV, clock (wall/alarm/mantel), lamp, fridge, counter, sink, bathtub, mirror, bookshelf, coat rack, door, window with rain, mailbox wall, stair flights, tram-stop sign, photographs, phone. Characters: stylised low-poly figures with distinct silhouettes and colours (Ellis: charcoal coat; Rafael: navy cardigan & cap; Tilly: yellow raincoat).

## Roadmap
1. Phase 1 design docs ✅
2. Phase 2 foundation: bootstrap, renderer, menu, landscape, movement, camera, collision, interaction, apartment, first inconsistency, audio.
3. Phase 3 core systems: reality engine, memory, dialogue, flags, puzzles, journal, inventory, objectives, saves, checkpoints, settings, touch.
4. Phase 4 campaign: Ch1 → Ch12 (see bible).
5. Phase 5 endings.
6. Phase 6 polish. 7. QA.
