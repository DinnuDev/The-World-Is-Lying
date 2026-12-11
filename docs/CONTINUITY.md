# Continuity Document

Keep this file in step with every chapter added. If code and this file disagree, fix one of them in the same change.

## Fixed facts
- In-world date: **Thursday 14 March** (every draft). Newspapers inside show **Friday 15 March**.
- Ada's death: **Friday 15 March 2030, 07:40**, Linden Street tram stop, the 7:40 driven by Rafael Duarte.
- Lorna Marr's 60th birthday dinner: 15 March 2030. Ellis cancelled on 14 March (the phone call).
- Ellis's last words to Ada: *"Then don't come. Just don't come."* (Never shown in full before Ch.11.)
- Root instruction: *"Keep me here. Don't let me remember until it stops hurting."*
- Current draft: **41**. Tamsin entered in Draft 12. Oswin remained from Draft 30.
- Ellis's hospital room: Merrow General, Ward C, Room 7. Rafael visits Thursdays.
- Ellis's flat: Calloway Building, 22 Linden Street, flat **4C**. Rafael: **4D**. 4A: Mrs. Okoro (never seen; leaves notes). 4B: empty.
- Ada's sign-off: "Take a coat anyway."
- The Courier masthead: *The Merrow Courier — Est. 1888 — "Merrow's Morning Paper"*.
- Ellis's pronouns are never used. Write around them.

## Reality rules (as the player learns them)
1. **Observation** — revisable things only change while nobody is looking (out of camera view / out of player's attention).
2. **Ledger** — each revisable thing changes through a fixed, ordered list of states. Never random.
3. **Anchoring** — a thing tied to a recovered memory stops revising.
4. **Drafts** — locations can exist as Original / Altered / Forgotten / Reconstructed. Humming doorframes (Seams) move between them.
5. **Propagation** — changes made in an earlier draft carry into later drafts (Original → Altered → Reconstructed). The Forgotten draft keeps what others removed.
6. **Policy** — the rules are instructions, not physics. They can be rewritten by whoever holds edit rights (Ch.8+).
7. **Degradation** — copies of a beloved thing get worse each draft (why Ada fades).

## Narrative flags (canonical names)
Flags are stored in `state.flags`. Integers allowed for trust.

| Flag | Set in | Meaning |
|---|---|---|
| `ch1.read_paper` | Ch1 | Read tomorrow's Courier |
| `ch1.watched_tv` | Ch1 | Heard the forecast |
| `ch1.hall_grew` | Ch1 | Hallway lengthened (observation event fired) |
| `ch1.green_room` | Ch1 | Entered the green bedroom via the kitchen door |
| `ch1.met_rafael` | Ch1 | Spoke to Rafael |
| `ch1.met_tilly` | Ch1 | Spoke to Tilly, received Rule 1 |
| `ch1.drawer_open` | Ch1 | Solved bedside drawer (740) |
| `ch1.found_door` | Ch1 | Opened the door nobody wrote down |
| `ch1.called_back` | Ch1 | Answered the ringing phone (optional) |
| `ch1.rafael_tone` | Ch1 | 'warm' / 'guarded' / 'dry' first impression |
| `trust.rafael`, `trust.tilly`, `trust.tamsin`, `trust.oswin` | all | Relationship values (int) |
| `rules.N` | all | Tilly's Rule N collected (1–7) |
| `mem.phone_1..4` | 1, 3, 7, 10 | Phone memory fragments |
| `ch2.*` | Ch2 | see chapter data |
| `ch3.clues`, `ch3.frags` | Ch3 | counters: clues read (drawing, height chart, cereal box); table versions seen |
| `solved.kitchen_table` | Ch3 | true breakfast reconstructed; table anchored |
| `knows.ada` | Ch3 | Ellis knows Ada's name (show "Ada" freely from here) |
| `ch3.tilly_slip` | Ch3 | Tilly nearly said "hospital" |

## Memory fragments (core, 12)
| id | Chapter | Title | Content summary |
|---|---|---|---|
| `phone_1` | 1 | The Phone (1/4) | A phone ringing in a lab at night. |
| `green_room` | 1 | The Green Room | Two kids on bunk beds arguing about the top bunk. |
| `tram_bell` | 2 | Two Bells | The 7:40 rings twice when it arrives. |
| `cinnamon` | 2 | Cinnamon Knot | Ada steals the last one, every time. |
| `breakfast` | 3 | Breakfast, 2005 | Four chairs; one empty, Dad's. |
| `phone_2` | 3 | The Phone (2/4) | Ada's voice: "It's Mum's sixtieth, Ellis." |
| `bell` | 4 | School Bell | Ellis waits for Ada at the gate. |
| `testimony` | 5 | Four Accounts | The 7:40 was on time. |
| `diaries` | 6 | Forty Diaries | Draft numbers. |
| `phone_3` | 7 | The Phone (3/4) | "I can't, it's a calibration week." |
| `instruction` | 10 | The Key | The admin key recording. |
| `phone_4` | 11 | The Phone (4/4) | "Then don't come." |

## Revealed-by-chapter (what the player may know at chapter start)
- Ch1: nothing. The name "Ada" is shown only as `A_a` before Ch3.
- Ch2: the paper is from tomorrow; rooms change unobserved; Rule 1.
- Ch3: + Rule 2; the street is cyclic.
- Ch4: + Ada's name; Rule 3.
- Do not show the word "LANTERN" before Ch.4 (Tamsin's notes). Do not show "Draft 41" before Ch.6.

## Chapter 3 facts
- 17 Alder Row: sold by Lorna (agent Halden & Cross); furniture sheeted; spare key left "with the elder of the two" (Ellis).
- Breakfast 2005: Mum at the stove end, Dad's empty chair by the window (away at sea, paper on the seat), Ellis by the door behind the cereal box, Ada (5) on the wall side on her crown cushion ("throne").
- Height chart Sept 2005: Ellis 141 cm, Ada 104 cm.
- Answering machine: message 1 Lorna, 6:52 pm Thursday; message 2 Ada, 7:15 pm ("It's Mum's sixtieth, Ellis."). Ellis's reply is withheld until phone_3/phone_4.

## Recurring objects (and their late meaning)
- **The second mug** in 4C (Ada's, chipped). Revisit: she used to stay over Thursdays.
- **The empty coat peg** — Ada's coat. "Take a coat anyway."
- **The cinema stub for two** — film they never saw, 16 March.
- **The 7:40 clock** — stopped kitchen clock; the hour of the accident.
- **The weather forecast** — LANTERN's orientation ritual in Ada's voice.
