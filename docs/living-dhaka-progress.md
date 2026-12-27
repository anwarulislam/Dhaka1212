# Living Dhaka · progress log

Working log for the full A–E programme in [dhaka-neighbourhood-plan.md](dhaka-neighbourhood-plan.md). Kept so work can resume after any interruption. Facts and open gaps only.

- Branch `feature/living-dhaka-ultracode`, starting commit `6fb9423` (contains `97c63e6`). All commits stay local.
- The owner approved all phases on 27 December 2026. One integration owner edits shared files. Workers write separate modules.
- Reference for comparisons: `git archive 6fb9423` served on its own port. The working checkout is served on another.

## Status

| Phase | State | Local commits |
| --- | --- | --- |
| A · Drawing, overlays, inventory, baseline | In progress | – |
| B · TSC auditorium, programme, stall | Blockout walkable | – |
| C1 · Basic march with moving lane reservations | Not started | – |
| C2 · Campus clusters, DUCSU, election, full march | Not started | – |
| D1 · 16 metro stations, Bijoy Sarani, pier art | Not started | – |
| D2 · Parliament precinct, July museum | Not started | – |
| E · Old Dhaka, Gulshan, Banani, Uttara, Nikunja, airport | Not started | – |

## Where things are

- `src/du-plan.js` is the dimensioned drawing. The blockout, collision, seats, sound and the finished model read the same numbers. `test/du-plan.test.js` walks from the gate to all 384 seats, the aisles, the foyer, the stage and back.
- `src/tsc-hall.js` is the walkable blockout. It stays as the collision plan, the far view and the fallback while the model streams.
- `src/living.js` is the one hook in the game loop for all new parts. `src/living-sites.js` registers new destinations. `src/living-state.js` holds the saved fields and moves them when the date changes.
- `scripts/living-shot.mjs` takes pictures of the running game from fixed places. `scripts/perf-kit.mjs` has three new routes: `tsc`, `campus` and `mirpur`.

## Checks so far

| Check | Result |
| --- | --- |
| Branch, starting commit, clean tree | Confirmed 27 December 2026 |
| `npm test` on the starting commit | 827 of 827 pass |
| `npm test` with the hub and the hall blockout | 834 of 834 pass |
| Blockout pictures from the gate, lawn, foyer, back row, a seat, the stage and the side aisle | No page errors. Scale and sightlines hold. Sign behind a canopy post and the bare ends above the stage go to the art pass |

### Speed of the starting commit

Main-thread work per frame in ms, headless Chrome on an M1 Pro Mac, 1280 × 720, medians of repeated runs. The same build was measured against itself, so differences up to about 0.4 ms are noise. No route had a frame gap over 50 ms in the baseline except one single 50 ms gap in one of four Shahbag runs on Performance.

| Route | Quality | p50 | p95 | p99 | Draws | Triangles |
| --- | --- | --- | --- | --- | --- | --- |
| tsc (on foot, Raju to the hall and back) | High | 4.1 | 5.9 | 7.4 | 218 | 0.92 M |
| campus (bike, Charukala to TSC Mor) | High | 4.6 | 6.9 | 8.0 | 382 | 1.39 M |
| mirpur (bike under the viaduct) | High | 4.4 | 6.7 | 8.5 | 262 | 1.23 M |
| ride (existing city route) | High | 4.8 | 8.0 | 9.6 | 347 | 1.66 M |
| shahbag (existing jam route) | High | 3.7 | 4.8 | 5.8 | 256 | 0.94 M |
| tsc | Performance | 3.1 | 4.9 | 6.4 | 113 | 0.57 M |
| campus | Performance | 3.1 | 4.2 | 5.8 | 170 | 0.71 M |
| shahbag | Performance | 3.2 | 4.1 | 4.6 | 184 | 0.84 M |

## Decisions

- **Voices.** No performers or Bangla reviewer are booked, and the generator behind the existing voices is not available here. Speech is made on this Mac with OmniVoice voice *design*: described voices, no reference recording, nobody imitated. Its code is Apache 2.0, but the **model weights are CC BY-NC**, so these recordings are placeholders for a non-commercial build until people record them. Every line is a separate file with a stable name, so recordings can be dropped in.
- **The hall is an interpretation.** The mapped footprint is about 52 × 21 m. The game keeps its 40 × 23 m vault. Rows, stage, foyer, doors and heights are ours. No measured plan was found.
- **Time.** Events follow from the game clock and one saved anchor day. Skips, sleep, saves and late arrivals therefore need no special handling.

## Known gaps

- No Bangla-speaking University of Dhaka reviewer and no recorded performers.
- The attached phone is a Pixel 10, which is not a low-end reference phone.
