# Lane 12 · 0.17 working record

Restart point for the 0.17 build. The agreed scope is in `tmp/coordination/commission.md` (local, ignored by git).
Branch `feature/living-stories-017`, baseline 9635548, plus the friendship repair 73329b6. Local commits only. No pushes, deployments, external services or paid APIs.

## Status

| Milestone | State |
| --- | --- |
| Checkpoint and source read | Done |
| Story clock, memory protection | Done, f627893 |
| Persistent cast, shared conversation interface | Done |
| Tea at TSC: a real time, place and person | Done |
| Wedding with helped, mixed and missed endings | Playable, each stage checked with key presses |
| Morning after, keepsake, phone guidance | Playable |
| Sadarghat portrait | Playable |
| Full journeys, old saves, phone widths, Bangla, performance | In progress |
| Mac package run, player guide, handoff | Not started |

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

- Baseline before changes: `npm test` 488 passing.
- Now: `npm test` 530 passing, `vite build` passing, `git diff --check` clean.
- Played with real key presses: the hook, card, cooking, serving with the power cut, road call (desktop and 390 px), ending, morning after, portrait, tea kept and missed.

## Next step

`scripts/lane-check.mjs`: helped, mixed and ignored journeys, then the matrix in the commission's section 4.
