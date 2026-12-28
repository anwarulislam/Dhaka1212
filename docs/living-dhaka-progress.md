# Living Dhaka · progress log

## 0.21 release review, 28 December 2026

The release includes the completed development branch and the follow-up fixes for metro fares, active routes, packed iftar, map searches, march playback and landmark loading. The earlier notes below describe the state at the end of development.

All 1,541 tests passed with no skips. Chrome checked driving, Bangla search, travel to NSU and TSC, and 22 trips across 21 destinations in the release build. Six trips also passed with touch controls at 390 × 844 in Chrome. The compiled offline game ran in Electron on macOS and reached TSC, Dhaka University metro and Nikunja 1.

The phone check used emulation. The [known gaps](#known-gaps) still apply to physical phones, other browsers, the modelled sites and the synthetic voices. See the [player tour](living-dhaka-tour.md) for routes and in-game hours.

## Development record

Working log for the full A–E programme in [dhaka-neighbourhood-plan.md](dhaka-neighbourhood-plan.md). Kept so work can resume after any interruption. Facts and open gaps only.

- Branch `feature/living-dhaka-ultracode`, starting commit `6fb9423` (contains `97c63e6`). All commits stay local.
- The owner approved all phases on 27 December 2026. One integration owner edits shared files. Workers write separate modules.
- Reference for comparisons: `git archive 6fb9423` served on its own port. The working checkout is served on another.

## Status

| Phase | State on 28 December 2026, 09:35 | Local commits |
| --- | --- | --- |
| A · Drawing, overlays, inventory, baseline | Done. Baseline, sources, overlay compiler, one dimensioned sheet of TSC and the metro line (`scripts/draw-du-sheet.mjs`), campus overlay with ground, lanes, walls and 475 buildings, inventory in `docs/du-campus-inventory.md`, Suhrawardy Udyan beside it | `d8f4529`, `0ee8111`, `21c4a24` |
| B · TSC auditorium, programme, stall | Done: hall model from Blender, calendar, seats, audience, board, microphone, eight programmes, all 754 lines spoken (placeholder voices), saved cursor, fuchka queue, tea circle, lawn, usher | `60e35d6`, `0c9b057`, `7533ad5`, `e8b1e3d`, `bd806c7`, `ba5a1d2`, `f276354`, `e1dcaed` |
| C1 · Basic march with moving lane reservations | Done: 36 people, traffic waits, yields and recovers | `0ee8111`, `e54746f` |
| C2 · Campus clusters, DUCSU, election, full march | March, DUCSU Bhaban, Modhur Canteen and election done. Campus ground, lanes and students done. Raju, Aparajeyo Bangla and the birds of Doyel Chattar are modelled. Curzon Hall, Doyel Chattar and Shaheed Minar live by the hour. Kala Bhaban, Library, Charukala and Hakim Chattar live by the hour, with lessons, books and tea | `b2c371a`, `e54746f`, `54df658`, `3b1e4c1`, `9086cd7`, `21c4a24`, `1fd9b86` |
| D1 · 16 metro stations, Bijoy Sarani, pier art | Done, with changes between metro and buses at every station. All nine findings of the independent reader corrected. Planetarium with a real evening sky and Military Museum beside the crossing | `0ee8111`, `a20c65c`, `175a43d`, `4285d4b`, `cf4c96a`, `04214e3` |
| D2 · Parliament precinct, July museum | Done | `e566108`, `fd3ca29` |
| E · Old Dhaka, Gulshan, Banani, Uttara, Nikunja, airport | Houses, kerbs, street furniture and sound per district, Uttara, Nikunja 1 and 2, airport arrivals, Gulshan with Banani, and the lanes of Tatibazar, Chawk and Shankhari Bazar done. House backs, avenue medians and park trees added after the second review. All 798 lines of the districts, the airport, the campus and the civic places are spoken (placeholder voices) | `87b89af`, `02fa422`, `4d1301d`, `6f840ef`, `b6326fc`, `5b83b52`, `832257a`, `0c05602`, `f5050f7`, `47b4387`, `e17ace6` |
| Last review and its corrections | Five readers and a second reader for each finding. Everything confirmed is corrected with a test | `ee041c8`, `ebedae5`, `7865303`, `15c0426`, `55d02c7`, `ac98243`, `9e411f7`, `16f815a`, `fe2f47a`, `0a211e8` |

### Who owned what

All workers are finished and every file belongs to the integration owner again. While they ran, one integration owner held `game.js, main.js, landmarks.js, landmark-du.js, landmark-gardens.js, audio.js, para-life.js, story-clock.js, city-systems.js, hud.js, outings.js, living*.js, du-plan.js, tsc*.js, hall-*.js, programme-*.js, locomotion.js, streetlife-people.js, actor-presence.js, street-*.js`. Every worker wrote only its own modules and handed back a list of changes for shared files. Task texts are in `tmp/living-dhaka/tasks/` (not in git), shared rules in `tmp/living-dhaka/brief.md`, their notes in `tmp/living-dhaka/notes/`.

| Worker | Files |
| --- | --- |
| metro, roads, kits, election, hall-art, uttara-nikunja, campus, campus-west, civic, arrivals, sculptures, gulshan-banani, bijoy-landmarks, campus-south, old-lanes | Finished, their files belong to the integration owner now |
| voices | Finished in `e17ace6`: `public/audio/{arrivals,bijoy,campus-south,campus-west,civic,gulshan-banani,old-lanes,uttara-nikunja}`, `art/voices`, `scripts/voices`, `living-voice.js`, `test/line-voices.test.js` |
| airport, district, civic and fabric corrections | Finished, committed, owner is the integration owner again |

### Next actions

Nothing of the programme is being built any more. What is left needs a person:

1. Somebody who speaks Bangla, at best a student of the University of Dhaka, listens to the voices and checks places, wording and routes. The doubtful lines are listed in [voices.md](living-dhaka/voices.md).
2. Ten minutes on a real Android phone: unlock it, then `node scripts/living-phone.mjs build` and `node scripts/living-phone.mjs run <serial> 10`.
3. Recordings by people before the game is sold, because the voice model may not be used commercially. How to drop a recording in: [art/voices](../art/voices/README.md).
4. Listen to the street sounds of the districts, and try Safari and the desktop app once.

## Where things are

- `src/du-plan.js` is the dimensioned drawing. The blockout, collision, seats, sound and the finished model read the same numbers. `test/du-plan.test.js` walks from the gate to all 384 seats, the aisles, the foyer, the stage and back.
- `src/tsc-hall.js` is the walkable blockout. It stays as the collision plan, the far view and the fallback while the model streams.
- `src/living.js` is the one hook in the game loop for all new parts. `src/living-sites.js` registers new destinations. `src/living-state.js` holds the saved fields and moves them when the date changes.
- `src/street-crowd.js`, `src/street-flow.js` and `src/living-sound.js` are shared by all districts: many people as a few instanced bodies with baked movements, movement in lanes and on pavements, and small street sounds made from noise and tones. `src/tsc-adda.js` (stalls) and `src/tsc-lawn.js` (lawn) are the first users and share one crowd.
- `scripts/living-shot.mjs` takes pictures of the running game from fixed places. `scripts/perf-kit.mjs` has three new routes: `tsc`, `campus` and `mirpur`.

## Checks so far

The first rows are the state of `e17ace6`, the last commit that changed the game. The rest is the history, newest first in parts.

| Check | Result |
| --- | --- |
| **Clean copy of `e17ace6`, whole suite** | 1,532 tests, all pass |
| **All 19 walks on High, 1280 × 720, with every voice** | All good, 08:44 to 08:55: `tsc`, `march`, `election`, `west`, `campus`, `south`, `stars`, `bijoy`, `metro`, `change`, `stairs`, `museum`, `parliament`, `lanes`, `gulshan`, `uttara`, `airport`, `approach`, `special` |
| **All 19 walks on a phone-sized touch screen, 390 × 844, Performance** | All good, 09:08 to 09:15, on `e17ace6` |
| **Production build of `e17ace6`** | Succeeds, starts in Chrome from a plain file server without an error or a missing file. 123 MB with all sounds and models |
| **Fetched until 25 s after "Explore Dhaka"** | Code 2.01 MB in the starting build, 2.47 MB now (gzip, with the lane at Tatibazar that lies beside the start). Everything together 27.0 and 27.6 MB |
| **Heard in the running game** | One whole show in the planetarium: all recorded lines to their end, in time with the sky. A landing announced at the airport. At least one line in every district |
| Clean copy of `47b4387` | 1,500 tests, all pass |
| Shaders used for the first time without preparation, dearest frame (`ee041c8`) | Crowd, shutters, car glass, rickshaw and listeners took 20 to 43 ms each, all are linked in the background now. The dearest frame that links anything is 24 ms, in the first five frames of the game |
| Last independent review, five readers and a second reader for each finding (loading, districts, campus, plan, earlier game) | Every finding that a second reader confirmed is corrected in `ebedae5`, `7865303`, `15c0426`, `ac98243`, `9e411f7`, `16f815a` and the commit after it, each with a test. One of them is older than this branch and froze the game: coming back to NSU while a flash mob is due. An old save with homes, rides, garage and jobs loads unchanged, all 543 map destinations and 270 shops can be reached, and 128 arrests, knock-outs and quality changes in the new places leave the player free. The readers' own browser scripts, run again on the corrected game: a restored save keeps its money with food in the hand, the lobby of the planetarium is free on the first visit, the stair at Rajlaxmi and the academy yard are free of houses, nothing stands on kept ground at Bijoy Sarani, ten gate flaps on every visit |
| Soak run on `ee041c8`, ten rounds of ten places, 13.3 minutes | No leak: heap 94 to 97 MB from round 3 on, 192 textures, 443 to 447 geometries, 182 shader programs in every round |
| All 19 walks on a phone-sized touch screen, Performance, 08:09 to 08:22 | All good, on the corrected game |
| Seated in the auditorium during a debate, High | Main-thread work p50 4.2 to 4.6 ms, p95 5.3 to 5.9, p99 8.7 to 9.0, no gap over 50 ms, 217 draws, 1.25 M triangles |
| The same on Performance, six rounds | p50 3.8 to 4.2 ms, p95 5.1 to 5.8, p99 7.0 to 10.8, 172 draws, 0.77 M triangles. Five rounds without a gap over 50 ms, the first one after a cold start had four |
| Cars beside the march, three times 150 seconds | Nobody of the 36 had a vehicle closer than 0.8 m. The walk `march` had measured with the size of an ordinary car, now with the size of each vehicle |
| Second independent review, six readers (airport, districts, facts and Bangla, look, civic places, running cost) | All findings corrected: `5d4fb17`, `64fc9c3`, `46c2f52`, `ffcbd47`, `53e5e9e`, `832257a`, `0c05602`, `f5050f7`, `47b4387` |
| Dearest frame on the first approach, Node bench on High, before and after `47b4387` | Gulshan lane 85 to 20 ms, Banani 11 73 to 19, Tatibazar 42 to 23, Chawk 47 to 20, Terminal 3 73 to 36 (starting build 63), Rajlaxmi 38 to 22, TSC 49 to 30 (starting build 39), Kala Bhaban 43 to 18 (starting build 67) |
| First frame after fast travel in the browser, High | 37 to 168 ms, once per game, mostly shaders. Starting build 25 to 157 ms. What is further than 58 m is complete 40 to 60 frames later |
| Walks `gulshan`, `lanes`, `uttara`, `airport` on a phone-sized touch screen, Performance | 21, 14, 13 and 18 checks, all pass. The 22 s halt in Tatibazar is the scene itself: two rickshaws argue until one rolls back |
| Walk `special`: ambulance and power cut at Bijoy Sarani, menu and phone while seated in the hall | All good |
| `scripts/living-phone.mjs` tried on Chrome on the Mac, 4 minutes | No page errors, p95 16.8 ms, worst 450 ms on arrival |
| Clean copy of `5d4fb17` and `e1dcaed` (auditorium with hall model, eight programmes, voices of hall, march and election) | 1,366 and 1,415 tests, all pass |
| Fourteen older browser checks on `e1dcaed` | Pass: NSU tour, driving, route guidance, first invitation, three shops, five phone games, Lane 12, airport with train and flyover, repair service, river trip, fare walk (second run, in the first the script's own driving cost money). `takeover`, `branches` and the bazaar part of `explore` stop at the same step in the starting build: the scripts are older than the game |
| 57 pairs of pictures from fixed cameras, start and now | Taken on High in `tmp/living-dhaka/pairs/`, with day, night and rain at TSC |
| Loading on approach (`f6c85e4`): code at the start, gzip | 2.00 MB in the starting commit, 3.07 MB before, about 2.20 MB now. The site plans stay in the start package, because the ground needs them at once |
| All 17 walks in the browser with loading on approach, High, 02:00 to 02:15 | All good: `approach`, `west`, `south`, `stars`, `gulshan`, `lanes`, `campus`, `airport`, `uttara`, `bijoy`, `museum`, `parliament`, `change`, `metro`, `tsc`, `march`, `election` |
| Phone-sized touch screen, Performance: `approach`, `campus`, `west`, `south`, `stars`, `change` | All good |
| Stairs inside Farmgate and Shahbag, up and down, Chase and Wide camera (`stairs`) | The player stays in the picture on all 112 pictures |
| Clean copy of `9086cd7` (western campus) | 1,361 tests, all pass |
| Search: usual spellings of campus and new places | 6 of 6 in `test/navigation-search.test.js` |
| Branch, starting commit, clean tree | Confirmed 27 December 2026 |
| `npm test` on the starting commit | 827 of 827 pass |
| `npm test` with the hub and the hall blockout | 834 of 834 pass |
| Clean copy of `60e35d6`, `0c9b057`, `7533ad5`, `e8b1e3d` | 847, 849, 867 and 872 tests, all pass |
| Clean copy of `87b89af` (kits), `0ee8111` (metro, crossing), `54df658` (march, pier art, election) | 889, 967 and 1,095 tests, all pass |
| Clean copy of `21c4a24` (campus) and `1d66ed6` (Parliament, museum, airport) | 1,169 and 1,229 tests, all pass |
| Walks `campus` and `airport` in the browser, High | 12 of 12 and 18 of 18: 990 m of mapped lanes, hall court, pond, park, and rail, board, tea, name board, drive, Terminal 3 |
| Clean copy of `b6326fc` (Gulshan, Banani), `1fd9b86` (southern campus, sculptures), `5b83b52` (Old Dhaka) | 1,249, 1,292 and 1,342 tests, all pass. `04214e3` had one planetarium visit that depended on the speed of the computer, steady since `906f52a` |
| Walks `gulshan`, `stars`, `south` and `lanes` in the browser, High | 21, 18, 15 and 14 checks, all pass: night market paid once, a whole star show, ramp and tanks, steps of the Shaheed Minar, three lanes there and back among 55 to 72 people. In one lane two rickshaws held the way for 22 s |
| Findings of the hall reviewer (13) | All corrected in the working files, repeated with the reader's own scripts and in the browser |
| Walks `tsc` and `parliament` again, `election` on the phone-sized screen | All pass |
| Findings of the running cost, repeated with the reader's own scripts | Dearest frame at the election 40 to 53 ms before, 16 to 19 ms now. Shader programs linked in one frame at most 2, on High and Performance. No road mirror indoors. Start menu 103 to 25 kB (gzip). A caption is gone 0.4 s after the living parts stop |
| 240 ordered metro journeys | All pass in `test/metro-journeys.test.js`, both directions, fares Tk 20 to 100 |
| Room between traffic and metro columns, Mirpur to Motijheel | Smallest 1.68 m from the middle of a lane (column 540) |
| Walk at Bijoy Sarani in the browser, High | 18 of 18 checks |
| Walk of the march, the metro and the election in the browser, High | 26, 21 and 27 checks, all pass |
| Walk of the auditorium in the browser, High, three parts with a reload | 47 of 48, the last one was a tolerance in the script: the game saves whole minutes, so the clock may begin up to a minute earlier. The walk found a board that offered no way in during a changeover, fixed |
| Clean copy of `85dd7de` (metro and bus transfers, names test) | 1,106 tests, all pass |
| Three full days in the auditorium replayed by a script | No two people on one chair in 48 programmes, before the fix there were several |
| Texts checked against their sources by an independent reader | 2,362 different Bangla words read, no spelling mistake. Dates of four pier pages and three history panels corrected |
| Walk `museum` in the browser, High | 21 of 21: ticket, gate, garden, both floors, panel, bench, visitors' book, closing time |
| Walk `parliament` in the browser, High | 13 of 14, the last one looked at the wrong card in the script. Second run due |
| Walks on a phone-sized touch screen (390 × 844, Performance) | `tsc`, `march`, `metro`, `museum`, `parliament` pass. Prompts covered captions, corrected in `180652f`. `election` had two checks that the script itself had spoilt, passes on High after the correction |
| Walk `uttara` in the browser, High | 13 of 13: over the highway and back, rickshaw to Uttara North with and without the fare, feeding the fish, tea, carrom |
| The 14 findings on march and election | Each one reproduced in a test that fails without its correction (`test/march-corners.test.js`, `test/election-corners.test.js`), `b2c371a` |
| Clean copy of `02fa422` | 14 test files did not load: seven shared pieces of the running workers were not in the commit. Added in `4d1301d`, whose clean copy passes |
| Walks on Performance | `bijoy`, `march` and `metro` pass, `election` had one check that is only right on High, corrected |
| Three rides over the whole metro line, shader programs linked | 39 before `e12ea48`, 16 after it |
| Twelve visits to TSC, audio elements that stay behind | 26 before `ba5a1d2`, none after it |
| Somebody settles where the player stands (microphone, queue, grass, stools, inner door) | Locked the player in for up to three minutes. Since `bd806c7` every way out is free and the player steps aside |
| Dearest frame while the TSC block is built during the walk in | 180 to 370 ms in a cold bench before, about 16 ms after it was cut into steps (`f276354` and the uncommitted TSC files). Measured while the machine was busy |
| Leaving the hall in one jump (fast travel, hospital, new game) | The city stayed at 14 % of its volume for good, corrected in `bd806c7` |
| 700 random deeds of a visitor at TSC on High and on Performance | No error. A caption could stand still while somebody whispered out of earshot, corrected |
| Nine older campus sites after the split of their file | Every drawing call and collision block the same as before |
| Hall reviewed by an independent reader (geometry, routes, sight lines, collisions) | Side doors, ways under the vault and the floor corrected in `0c9b057`. Left for the art pass: stage height 1.0 instead of 1.2 m, sign partly behind canopy posts, front gable details |
| Forty people in the shared crowd | About 0.02 ms a frame for the crowd and 0.02 ms for walking in a 2.6 m lane, worst overlap 0.14 m |
| Ordinary seat, food queue, tea, exit, save and reload in the browser | Work. Food is paid once |
| Lawn, circles, handbill table, readers, rain shelter and usher in the browser, High and Performance | 14 pictures without page errors. Nobody has listened to the sounds, and the frame cost of the lawn is not measured yet |
| Clean copy of `a81c01b` (one list of lamps) | 1,098 tests, all pass |
| Walk `march` in the browser, High and Performance | 25 of 26 checks each. The captions of the calls were missing outside the TSC block, corrected in `63d587d`, second run due |
| Walk `election` in the browser, High | Notice board, leaflet, chair in the forum, officer, ballot, booth, box, vote kept after reopening, no second paper, result. Three checks of the script itself are corrected, second run due |
| Walk `metro` in the browser, High | Entrance, hall, shut gate, platform at night. The script looked for the ticket machine in the wrong place, second run due |
| Travelling on while the hall of a station is being built | Ended the game. Found by a picture run, reproduced in a test and corrected in `175a43d` |
| Traffic with one-way streets, five minutes of simulated driving | Farmgate 4.5 to 5.8 m/s, standing share 22 to 3 %. Along the march 43.9 to 7.5 % standing (roads worker) |
| Bijoy Sarani with real drivers | About 20 cross a minute, longest wait 57 to 97 s, nobody over the line on red, no overlap |
| March: corners of the banner in the drawn hands on the bend, at the address, with an ambulance, after a jump, on High and Performance | 9 tests pass. All 36 in the picture on Performance |
| Radio line about the jam in the real queue behind the march | Did not play before, because the queue creeps at 1.55 m/s. Plays after about 14 s now and stays silent on a free road |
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

### Speed of the last commit against the starting commit

`6fb9423` against `e17ace6`, 28 December 2026, 09:17 to 09:33, three interleaved rounds per route, machine otherwise idle, same method as below. Median of the rounds in ms, start → now. No frame on any of these runs came later than 33 ms. Series in `tmp/performance/runs/final3-high-High.json` and `final3-perf-Performance.json`.

| Route | High p50 | High p95 | High p99 | Performance p50 | Performance p95 | Performance p99 |
| --- | --- | --- | --- | --- | --- | --- |
| ride (unchanged) | 4.7 → 4.9 | 7.8 → 8.0 | 9.5 → 9.9 | 3.2 → 3.4 | 5.4 → 5.5 | 8.0 → 8.6 |
| shahbag (unchanged) | 3.8 → 4.3 | 4.9 → 5.2 | 5.8 → 6.6 | 3.5 → 3.2 | 4.6 → 4.0 | 5.3 → 4.7 |
| tsc | 4.1 → 5.5 | 6.0 → 8.1 | 7.1 → 10.1 | 3.3 → 3.8 | 5.1 → 6.0 | 6.4 → 8.1 |
| march | 4.0 → 5.1 | 6.1 → 7.7 | 7.2 → 9.3 | 3.3 → 3.3 | 4.6 → 5.2 | 5.7 → 6.5 |

### All routes, a few commits earlier

`6fb9423` against `ee041c8`, 28 December 2026, 05:57 to 06:32, three interleaved rounds per route, machine otherwise idle. Main-thread work per frame in ms, median of the rounds, start → now. Series in `tmp/performance/runs/final2-high-High.json` and `final2-perf-Performance.json`. `ride`, `shahbag`, `mirpur` and `oldtown` on High were measured with `47b4387`.

| Route | High p50 | High p95 | High p99 | Performance p50 | Performance p95 | Performance p99 |
| --- | --- | --- | --- | --- | --- | --- |
| ride | +0.1 | +0.2 | +0.7 | +0.2 | +0.2 | +0.3 |
| shahbag | +0.5 | +0.3 | +0.9 | −0.3 | −0.6 | −0.8 |
| mirpur | 0 | −0.3 | −1.6 | −0.1 | −0.5 | −0.8 |
| oldtown | +0.1 | −0.6 | 0 | +0.3 | +0.4 | +0.4 |
| start (first 12 s, the lane at Tatibazar is built) | 4.9 → 5.3 | 9.2 → 11.0 | 12.7 → 15.7 | 3.4 → 3.4 | 5.7 → 7.7 | 8.0 → 12.4 |
| tsc | 3.9 → 5.4 | 5.7 → 8.3 | 7.2 → 11.0 | 3.2 → 3.6 | 5.1 → 5.9 | 6.4 → 8.2 |
| campus | 4.5 → 5.3 | 6.6 → 7.7 | 7.9 → 10.3 | 3.0 → 3.4 | 4.4 → 4.7 | 5.8 → 7.8 |
| march | 4.0 → 5.1 | 6.1 → 7.6 | 7.3 → 9.3 | 3.3 → 3.2 | 4.7 → 5.2 | 5.8 → 6.9 |
| tour (ten jumps by fast travel) | 3.7 → 4.5 | 7.3 → 10.3 | 16.4 → 20.7 | 3.0 → 3.5 | 5.8 → 8.1 | 12.2 → 18.7 |

- The gate of at most 1 ms added p95 on unchanged routes is met on both settings. The rebuilt places cost more on High: `tsc` +2.6 ms, `start` +1.7 ms, `march` +1.5 ms, `campus` +1.1 ms, because they draw more (TSC 218 → 404 calls, 0.92 → 1.87 M triangles).
- No repeatable gap over 50 ms on any route that rides or walks. On `start`, one of three rounds on Performance had a single one of 118 ms. The pause at a jump by fast travel is 0 to 30 ms longer than before (longest 104 → 123 ms on High), one more of ten jumps is over 50 ms.
- Memory after a full collection at the end of the campus route: 200 → 259 MB. Larger differences in the runs are garbage that was not collected yet.

## Decisions

- **Voices.** No performers or Bangla reviewer are booked, and the generator behind the existing voices is not available here. Speech is made on this Mac with OmniVoice voice *design*: described voices, no reference recording, nobody imitated. Its code is Apache 2.0, but the **model weights are CC BY-NC**, so these recordings are placeholders for a non-commercial build until people record them. Every line is a separate file with a stable name, so recordings can be dropped in.
- **The hall is an interpretation.** The mapped footprint is about 52 × 21 m. The game keeps its 40 × 23 m vault. Rows, stage, foyer, doors and heights are ours. No measured plan was found.
- **Time.** Events follow from the game clock and one saved anchor day. Skips, sleep, saves and late arrivals therefore need no special handling.

## Known gaps

**Needs a person**

- Nobody who speaks Bangla has listened to the voices or checked the places. The plan asks for a student of the University of Dhaka or a local reviewer before anything is called authentic. Whisper doubts a word in 166 of 1,562 lines, listed in [voices.md](living-dhaka/voices.md). Children sound older than they are.
- All voices are placeholders. The weights of the voice model are CC BY-NC 4.0, so people have to record the lines before the game is sold.
- The ten-minute run on a real phone is not done. Two phones answer over the network, a Pixel 10 and a Xiaomi Mi A3 (the better low-end reference), both locked, and nobody has said yet which one may be used. All phone results here come from Chrome on the Mac with a phone-sized touch screen.
- Safari, Firefox and the desktop app were not tried. Street sounds were checked by numbers, nobody has judged them by ear.

**By place**

- **Auditorium.** No measured plan was found. The real hall is about 51.8 × 25.9 m with 800 to 1,000 removable seats, ours has a 40 m vault, 384 fixed seats and a stage 1.0 m high. Vault, foyer and wings are our reading. The daylight in the side bays is painted. Eleven of 28 calls of the march are hard to understand in street noise.
- **Campus.** 475 buildings are mapped (184 with a name), 466 stand. 63 reviewed, 15 modelled in detail, 404 plain volumes with fronts, 12 only located, 4 not located (Bangladesh-Kuwait Maitree Hall, Fazilatunnesa Mujib Hall, Amar Ekushey Hall, the leather institute). The number of storeys is guessed for 138. Dhaka Gate has only its western part, the memorial of 25 March stands within 15 m of its real place. Faces and hands of the sculptures are simplified, the size of Raju and Doyel is estimated.
- **Shaheed Minar and Doyel Chattar.** Nobody walks barefoot on the steps. The garden gate at Doyel is open in the game and closed in reality.
- **Metro.** The cached map tiles hold five separate entrance points (four at Mirpur 10, one near Shahbag), not eighteen as counted at first: the others were the same points repeated at tile edges. Most stairs, heights and the architecture of the stations are our reading. 151 mapped plots under the line lose their house. Announcements are text only. Long buses pass columns 430, 431, 432 and 445 with 7 to 11 cm too little room. Kamalapur is not open.
- **Pier 541.** An original drawing after dated descriptions, with the face left under paint. No photograph was used.
- **Planetarium and Military Museum.** Hours, seating, lobby and gates are ours, the galleries stay closed.
- **Parliament and July museum.** Inner walls, objects and hours are ours. The UN report was not opened directly, the site of the Parliament could not be read. Tickets for children and the limit of 300 visitors are not simulated.
- **Old Dhaka.** Fronts, names and the courtyard are invented. Dates of the pujas from 2027 on are forecasts. Tatibazar with its full crowd draws about 2.0 to 2.2 million triangles on High and 1.6 on Performance.
- **Gulshan and Banani.** Names, school, hours and prices are invented. Nobody walks across the avenue at Gulshan 2.
- **Uttara and Nikunja.** Clubs and anglers are our reading. The footbridge stands about 18 m south of its real place and is 61 instead of 39 m long.
- **Airport.** The inside of Terminal 3, its flights and airlines are invented. Somebody blocked for more than seven seconds walks through whoever stands there.
- **City.** The ground is empty behind the national mosque and beyond about 440 m from the metro line. 137 of 2,304 house gates stand behind a pole or a tree.
