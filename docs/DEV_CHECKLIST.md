# Development Checklist

Legend: ✅ done and tested · 🟡 done, partly tested · ⬜ not started

## Phase 1 — Design
- ✅ Narrative bible (story, timeline, characters, 12 chapters, 5 endings)
- ✅ Continuity document (fixed facts, rules, flags, fragments)
- ✅ Game design document (systems, UI, architecture, roadmap)

## Phase 2 — Foundation
- ✅ Bootstrap, boot screen, WebGL failure message
- ✅ Renderer with quality tiers + adaptive resolution
- ✅ Animated title screen (the window that changes when you look away)
- 🟡 Landscape-first: fullscreen + orientation lock + rotated fallback (not tested on a real phone)
- ✅ Third-person camera with wall/ceiling handling, player hides when camera is too close
- ✅ Movement with acceleration, running, collision, floor heights (ramps/stairs)
- ✅ Interaction system (facing, range, "only when unobserved" interactions)
- ✅ Procedural audio: ambience, footsteps by surface, positional emitters, reverb per space, revision/memory sounds, generative piano

## Phase 3 — Core systems
- ✅ Reality engine: ordered ledgers, observation (frustum + wall line of sight), gates, anchoring, looping ledgers that advance once per look-away
- 🟡 Drafts (Original/Altered/Forgotten/Reconstructed): engine + HUD indicator done; first used in Chapter 4 (not built)
- ✅ Memory recovery with written scenes, anchors, journal entries
- ✅ Dialogue: node graph, conditions, choices with tone, trust flags
- ✅ Action script language (30+ actions)
- ✅ Puzzle framework: dial, order, assign widgets, 3-tier hints, feedback
- ✅ Journal: evidence, people, places, memories, questions, rules (entries grow with flags)
- ✅ Inventory, objectives (including objectives the world revises)
- ✅ Save system: 3 slots, autosave, checkpoints, manual save, checksums, backup recovery, versioned migrations, storage fallbacks
- ✅ Settings: audio buses, quality, brightness, UI/text/subtitle scale, text speed, captions, reduced motion, high contrast, spacing, key remapping, touch mode
- 🟡 Touch controls (tested via code paths only, not on a device)
- 🟡 Gamepad (standard mapping; not tested with hardware)
- ✅ Achievements + investigation archive; chapter select
- ✅ PWA: manifest, icons, versioned service worker, per-chapter caching, update notice
- 🟡 Asset availability manager (`src/core/assets.js`) — no UI for it yet

## Phase 3b — Feel and polish (Dec 2026, from player feedback on mobile)
- ✅ Characters rebuilt: capsule limbs with knees/elbows, lathe torso and coat, faces (eyes, brows, nose, ears, mouth), per-character hair, caps, hoods, glasses, scarves; two-joint walk/run and idle animation
- ✅ World: rounded-edge furniture, cornices, thicker skirting, curtains, framed pictures, environment-map lighting, soft shadows (high tier), sky dome and rain outdoors, awnings, bins, bollards, planters, puddles on Linden Street
- ✅ Interaction: tap the on-screen prompt to use things; the big touch button names the action; wider aiming on touch; camera follows behind you while walking (touch/gamepad)
- ✅ Help: first-run "Before you start" controls guide; Pause → How to play; Pause → What now? (escalating hints per objective, `data/hints.js`); "Stuck?" nudge after 2.5 minutes on one goal
- ✅ Music On/Off; overlays fit short screens; touch layer no longer blocks HUD buttons

## Phase 4 — Campaign
- ✅ Ch1 The Ordinary Day — flat 4C, landing, impossible stairwell, platform. Drawer puzzle (740), longer hallway, kitchen ⇄ green room, mirror door puzzle, phone call, Rafael, Tilly (Rule 1). Automated playthrough passes.
- ✅ Ch2 The Street That Moves — Linden Street, Pereira, Rafael in uniform, baker, Tilly (Rule 2), three-arch "junction song" puzzle, arrival at 17 Alder Row. Automated playthrough passes.
- ✅ Ch3 The House With No Owner — 17 Alder Row (hall, sheeted living room, kitchen, stairs, landing, green room upstairs). Kitchen table cycles through three conflicting breakfasts when unobserved; "Kitchen Table" reconstruction puzzle (assign widget; clues: child's drawing, height chart, cereal-box note, crown cushion); anchoring on solve; answering machine warps until the breakfast memory, then gives phone_2; Tilly gives Rule 3; ADA name tag ends the chapter. Memories `breakfast`, `phone_2`. Automated playthrough passes, and Ch2's ending flows into Ch3.
- ⬜ Ch4  ⬜ Ch5  ⬜ Ch6  ⬜ Ch7  ⬜ Ch8  ⬜ Ch9  ⬜ Ch10  ⬜ Ch11  ⬜ Ch12

## Phase 5 — Endings
- 🟡 Ending player (sequence + epilogue + archive unlock) implemented; no ending content yet.

## Phase 6/7 — Polish, QA
- ⬜ Real-device mobile testing (iOS Safari, Android Chrome), Firefox, Safari desktop
- ⬜ New Game Plus content (flag exists in state; no extra content yet)
- ⬜ Audio mix pass, lighting pass for Linden Street

## Exact next step
Build **Chapter 4 — The Wrong Version** in `data/chapters/ch04/` following the bible: Halden Street Primary in two drafts (Original 1998 / Altered derelict and flooded), humming doorframes (Seams) that call `{ shift: 'original' | 'altered' }` (engine + HUD indicator already exist: `location.drafts`, `defaultDraft`, `{ draft: ... }` conditions), Tamsin in the boiler room (look `tamsin`), the Boiler & Bell puzzle (valve in Original drains Altered basement; fuse carried from Altered to Original rings the bell; gym opens in both), Rule 4 and Rule 5 from Tilly, memory `bell`, first use of the word LANTERN (Tamsin's notes), ending on the ANCHOR — DO NOT EDIT diagram. Then set `available: true` for ch04, add its loader, run `node tools/build-asset-manifest.mjs`, and add a QA script like `qa/play3.mjs`.
