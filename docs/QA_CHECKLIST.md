# QA Checklist

Automated: headless Chromium via Playwright scripts (playthrough of Ch1 and Ch2 driving the real game API and UI). Manual device testing is still outstanding and is not claimed here.

| Area | Status | Notes |
|---|---|---|
| Boot, title, menus | ✅ | No console errors |
| New Game / slots / overwrite confirm | ✅ | |
| Continue / Load | 🟡 | Loads saved state; completed-chapter saves show "not built yet" card |
| Chapter progression Ch1 → Ch2 | ✅ | |
| Movement, collision, stairs | ✅ | Desktop keyboard path |
| Camera obstruction | ✅ | |
| Interaction prompts | ✅ | |
| Reality revisions (hallway, kitchen, arches) | ✅ | |
| Mirror-only door | ✅ | Visible in mirror, wall when viewed directly |
| Memory recovery | ✅ | phone_1, green_room, cinnamon |
| Dialogue + choices | ✅ | |
| Puzzles (drawer dial, arches) | ✅ | |
| Journal, inventory | 🟡 | Opened manually in dev; no automated check |
| Autosave / checkpoints | 🟡 | Writes verified; corrupted-save recovery code path not exercised |
| Settings persistence | 🟡 | |
| Touch controls | ⬜ | Needs a real device |
| Gamepad | ⬜ | Needs hardware |
| Landscape lock / rotated fallback | ⬜ | Needs a real phone |
| PWA install / offline | 🟡 | SW + manifest present; install/offline not yet verified in a browser |
| Safari / Firefox | ⬜ | |
| Performance | 🟡 | Adaptive resolution in place; not profiled on low-end phones |
| Endings | ⬜ | Not built |
