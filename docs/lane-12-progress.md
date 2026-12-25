# Lane 12 · 0.17 working record

Restart point for the 0.17 build. The agreed scope is in `tmp/coordination/commission.md` (local, ignored by git).
Branch `feature/living-stories-017`, baseline 9635548, plus the friendship repair 73329b6. Local commits only. No pushes, deployments, external services or paid APIs.

## Status

| Milestone | State |
| --- | --- |
| Checkpoint and source read | In progress |
| Story clock, memory protection | Not started |
| Persistent cast, shared conversation interface | Not started |
| Wedding with helped, mixed and missed endings | Not started |
| Morning after, keepsake, phone guidance | Not started |
| Playtests, screenshots, performance, old saves | Not started |
| Sadarghat portrait (only when the core passes) | Not started |
| Mac package run, player guide, handoff | Not started |

## Decisions

- Six people: Jui (florist, bride), Ratul (tutor, groom), Hasib (print worker), Munir (caterer), Mita (tailor), Hannan (bus conductor).
- Where someone is follows from the saved clock and story facts. Nothing off screen is simulated frame by frame.
- Story deadlines count played minutes, including deliberate skips. Real days with the game closed do not count.
- New dialogue is bilingual text. Existing recordings play only when they match the exact line.

## Checks

- Baseline before changes: `npm test` 488 passing (run by Codex), `npm run build` passing.

## Next step

Read the remaining systems (city routes, shops, bus stands, photo, HUD) and settle the story state.
