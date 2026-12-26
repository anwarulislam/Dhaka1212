# Lane 12 · 0.17 working record

Developed on `feature/living-stories-017` from 9635548 with the friendship repair in 73329b6. The [player guide](living-city.md) explains how to meet the family and play through the wedding.

## Status

| Milestone | State |
| --- | --- |
| Checkpoint and source read | Done |
| Story clock, memory protection | Done, f627893 |
| Persistent cast, shared conversation interface | Done |
| Tea at TSC: a real time, place and person | Done |
| Wedding with helped, mixed and missed endings | Done |
| Morning after, keepsake, phone guidance | Done |
| Sadarghat portrait | Done |
| Full journeys, old saves, phone widths, Bangla, performance | Done |
| Mac package run, player guide, handoff | Done |

## Where things are

| File | Owns |
| --- | --- |
| `src/lane-story.js` | The wedding as a pure state machine, save validation, endings |
| `src/lane-people.js` | Six people, their places, routines and walking routes |
| `src/lane-talk.js` | Every line they say |
| `src/lane-cast.js` | Bodies: walking, dressing, wedding guests |
| `src/lane-set.js`, `lane-card.js`, `lane-photo.js` | Stalls, stage, invitation, portrait |
| `src/lane-serve.js`, `lane-games.js` | Serving, cooking, the road call |
| `src/lane.js`, `lane-phone.js` | Ties the above to the game and to Alap |
| `src/meeting-state.js`, `meetups.js` | Tea at TSC with any street contact |
| `src/prompt-order.js` | One list decides both the E hint and what E does |

## Decisions

- Six people: Jui (florist, bride), Ratul (tutor, groom), Hasib (printer), Munir (cook), Mita (tailor, Jui's aunt), Hannan (bus conductor).
- Where someone is follows from the saved clock and story facts. Nothing off screen is simulated frame by frame.
- Story deadlines count played minutes, including deliberate skips. Real days with the game closed do not count.
- The invitation is always for the evening after the player accepts it. Nothing starts before they meet Jui.
- New dialogue is bilingual text. Existing recordings play only when they match the exact line.
- The portrait JPEG is stored outside the wallet, like Rupa's. If it is missing, a painted version of the same six people hangs instead.
- If nobody comes to the portrait twice, a peanut seller takes it.

## Checks

Automated

- `npm test`: 532 passing (488 before this work). `npm run build` passing. `git diff --check` clean.
- `scripts/lane-check.mjs [url or app] [missed]` uses public controls only, in a throwaway profile, with two full restarts. Passed in Chrome and in the packaged Apple silicon app, helped by phone and never helped. Also passed at 390 px in Bangla as Nila, and on Performance as Babu.
- `scripts/lane-walk.mjs <url> <hero>` is one uninterrupted game on foot, about seven minutes, with real keys. It reads positions from the running game to steer, so it needs the dev server. Card, bus chase, handing the bundle to Ratul, asking about the roads, cooking, road call, serving through the power cut, blessing, morning after, a run to Sadarghat, portrait, reload. Completed as Rafi, Nila and Babu.
- `scripts/sleeve-check.mjs` default, `red` and `missed`: all passed.

Edge cases checked in the browser

- Reload in the middle of serving, with a plate in hand. The wedding resumes; plates already carried in that round start again.
- Save slot, restore, then **Before last restore**: each world keeps its own wedding.
- Saves written by the 0.16 code, with a tenant, a booked party, a kitchen and an old contact, load with every field unchanged.
- A party booked for the player's own yard on the same evening waits, then carries on the next day.
- Sending a kitchen crew, and trying to with an empty kitchen.
- Offering the finished house, then finding the couple at that door.
- Ringing 12/A at 22:00 and at 02:30.

Frame cost against 0.16 on the same 90 m route, uncapped, 1280 × 720, Apple silicon

| Scene | 0.16 median / p95 | 0.17 median / p95 | Animated bodies, mean |
| --- | --- | --- | --- |
| 17:00, ordinary day | 4.5–4.8 / 5.6–5.8 ms | 4.6–4.8 / 5.7–5.9 ms | 46 → 47 |
| 19:30, full wedding | 4.7–4.8 / 5.9 ms | 5.2 / 6.2–6.3 ms | 44 → 46 |
| 19:30, wedding, Performance | 2.7 / 3.6 ms | 3.0 / 3.7 ms | 29 → 27 |

## Integration review

- The road choices and clues persist when the real date changes during a trip. Older saves use the original wedding date to recover the route.
- Esc hangs up a road call or leaves the kitchen. Pressing P, M or L during a call keeps the call open. Players can ring Hannan again and resume the same trip.
- Tea guests stay animated after a cancellation. A new meeting cannot point at a previous guest or replace an active delivery route.
- The Property page identifies Jui and Ratul if they move into the completed house.

## Known limits

- New lines are text only. No voices were recorded for the six.
- The wedding is not shared over LAN. Each player has their own.
- The packaging script asks the network for a checksum. For the local Mac check it was given the cached Electron runtime instead; the script itself is unchanged.
- Windows and Intel Mac packages were not built or run.
