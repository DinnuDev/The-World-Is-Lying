# The World Is Lying

An original psychological mystery for the browser: third-person, landscape-first, playable on desktop, mobile and as an installable PWA. Built with vanilla ES modules, Three.js, Web Audio, IndexedDB and a service worker. No build step, no framework.

> **Status (v0.3): Chapters 1 and 2 of 12 are playable** (roughly 30–50 minutes). The full story, all twelve chapters and five endings are designed in `docs/NARRATIVE_BIBLE.md`; chapters 3–12 and the endings are not implemented yet. See `docs/DEV_CHECKLIST.md` for exact status and the next step.

## Run locally

Any static file server works. ES modules and the service worker need `http://`, not `file://`.

```bash
cd the-world-is-lying
npx http-server -p 8080 -c-1      # or: python3 -m http.server 8080
# open http://localhost:8080
```

After changing any file, regenerate the offline cache list so the service worker picks up the new version:

```bash
node tools/build-asset-manifest.mjs
```

## Deploy

Upload the folder as-is to any static host (GitHub Pages, Netlify, Cloudflare Pages, S3, nginx). Serve over HTTPS for the service worker and install prompt. No server code is needed. Make sure `.js` is served as `text/javascript`.

## Controls

| Action | Keyboard / mouse | Gamepad | Touch |
|---|---|---|---|
| Move | WASD / arrows | Left stick | Left-side joystick (appears where you press) |
| Look | Drag with mouse | Right stick | Drag on the right side |
| Run | Shift | B / LB / L3 | Run toggle, or push the stick fully |
| Interact | E / Enter / Space | A | Use button |
| Journal | J / Tab | Y | Journal icon (top right) |
| Inventory | I | X | Bag icon |
| Pause | Esc / P | Start | Pause icon |

All keyboard bindings can be remapped in Settings → Controls.

## Project layout

```
index.html, manifest.json, service-worker.js, asset-manifest.js (generated)
src/
  core/        game loop + orchestration, state & migrations, events, asset availability
  rendering/   renderer & adaptive resolution, procedural textures, materials, title scene
  camera/      third-person follow camera (obstruction + ceiling handling)
  player/      player controller, shared character figure
  controls/    keyboard, mouse, gamepad, touch joystick
  world/       data-driven location builder, props, 2D collision
  reality/     reality engine (ledgers, observation, anchoring, drafts)
  narrative/   conditions, action scripts, dialogue runner
  memory/ journal/ inventory/ puzzles/ progression/ (achievements, endings)
  ui/          HUD, menus, dialogue, documents, journal, settings, puzzles
  save/        IndexedDB with localStorage/memory fallback, slots, checksums, backups
  settings/ audio/ utils/
data/
  chapters/    chapter registry + one folder per chapter (locations, content, art)
  rules.js     Tilly's rules  ·  achievements.js
styles/        base, layout, ui, game, mobile, accessibility
vendor/        three.js r187 (MIT) and the Reflector addon
docs/          narrative bible, continuity, game design, dev checklist, QA checklist
tools/         asset-manifest generator
```

## How a chapter is built

A chapter is data: rooms (rectangles with openings), props, lights, NPCs, interactables, zones, sound emitters and **revisions**. Every element can carry a `when` condition (flags, ledger states, drafts, memories). Revisions are the reality engine's ledgers: ordered states that advance only while unobserved. See `data/chapters/ch01/location.js` for a full example.

## Browser notes

- **Orientation:** on touch devices the game requests fullscreen and `screen.orientation.lock('landscape')` on the first tap of New Game/Continue. Where that isn't supported (iOS Safari, most desktop browsers), the game rotates its own root element while the phone is held upright, so it stays landscape-composed and playable without a "rotate your device" blocker. This can be turned off in Settings → Display.
- **Saves:** IndexedDB; falls back to localStorage, then to memory only (with a warning) in private modes.
- **Audio** starts after the first tap or key press (browser autoplay rules). All sound is synthesised; there are no audio files.
- **Offline:** core files are cached on first load; each chapter is cached the first time it is played.
- Tested in Chromium (desktop, headless with SwiftShader). Safari, Firefox and real mobile devices have not been tested yet.

## Licence

Game content and code: original work. Three.js: MIT (see `vendor/three.LICENSE`).
