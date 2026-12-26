# Road realism and monsoon asphalt

Status for `feature/road-realism`, started 26 Dec 2026 from `be85dd1`. Worktree `/Users/apple/Documents/projects/Dhaka1212-Roads`, port 5481. The only existing file changed is `src/city-road-surface.js`. Captures, timings and scratch live in `tmp/road-realism/`, which git ignores.

**State: finished and tested. Local commits only, nothing pushed.**

## What was wrong

- After rain every street was one flat mirror from kerb to kerb. It showed a second city upside down and no asphalt.
- Dry asphalt was tinted blue-violet, so old Dhaka tar looked like fresh wet slate.
- The base photo has one long crack. It came back every 4.7 m on every street.
- "Repairs" were noise read from the same photo. Nothing had an edge, a seam or a reason to be there.
- Each piece of road knew only its own centre line. Gutters ran across junctions, and a brown gutter ran down the middle of Road 11, where two carriageways overlap.
- On Performance, wet and shaded roads were almost black.

## What changed

**A street frame.** `src/road-realism-frame.js` reads the finished road mesh once per rebuild. It works out which street carries on through each node, where side streets and second carriageways cover a kerb, and where a repair has room. It adds three vertex attributes and a 256 × 256 table of kerb distances. Positions, UVs, indices and `laneDist` are untouched. Every choice hashes the street's own coordinates, so a street looks the same on every visit.

**Dry road.** Half-road overlays with sealed joints. Long utility trenches, filled with sand and broken brick in lanes and with asphalt on wide roads. Narrow service cuts to one side or right across. Squared patches in new tar, old tar or concrete. Hairline crack nets on old surfaces, silt against real kerbs, broken lane edges, a cast concrete channel on avenues, darker wheel paths on busy roads.

**Wet road.** Drops darken separate spots, then join. Wheel paths dry first; seams and silt dry last. Water collects in shallow basins, at gutters and in sunken repairs. Only standing water reflects clearly, and it is tinted by silt. Drop rings show on standing water and barely anywhere else. A thin film keeps the stone texture and gives broken, greyed glints.

**Texture.** `src/road-realism-wear.js` draws one 512 × 512 tiling texture at start-up. There is no imported image and no network request.

**Performance setting.** Same frame, repairs and pools. It leaves out the mirror, the narrow service cuts and one texture read, and uses the haze colour for pool highlights.

## Checks

| Check | Result |
| --- | --- |
| `npm test` | 554 pass, 0 fail, including 8 new tests |
| `npm run build`, `git diff --check`, `scope.mjs` | pass |
| 64 combinations of quality, road finish and weather | all drawn, no GLSL or WebGL errors |
| Keyboard ride in monsoon, hard turns and full stops | 205 m out, 5 road rebuilds, no frame drawn without the street frame |
| Leave a district and come back | road identical |
| Repairs under a second street, 9 districts | 0 of 689,000 sampled points |
| Same street from two different centres | identical within 109 m; changes start beyond that, mostly past 150 m |

### Frame time

1280 × 720, Apple M1 Pro shared with other sessions, three runs each, before and after taking turns. Traffic differs between runs, which explains the changes in calls and triangles. The road adds no draw call and no triangle.

| Setting | Scene | Draw calls | Triangles | Median ms | p95 ms |
| --- | --- | --- | --- | --- | --- |
| High | lane dry | 435 → 439 | 1281k → 1284k | 10.9 → 11.2 | 15.5 → 15.2 |
| High | lane monsoon | 441 → 432 | 1286k → 1277k | 10.1 → 10.5 | 12.8 → 13.5 |
| High | arterial dry | 446 → 404 | 1128k → 959k | 11.7 → 11.7 | 15.2 → 15.6 |
| High | arterial after rain | 469 → 414 | 1199k → 998k | 12.5 → 11.9 | 16.0 → 15.3 |
| High | asphalt dry | 161 → 156 | 795k → 751k | 8.3 → 8.0 | 11.9 → 11.3 |
| High | asphalt monsoon | 171 → 164 | 788k → 717k | 9.0 → 9.6 | 13.6 → 13.4 |
| Performance | lane dry | 206 → 206 | 669k → 669k | 7.0 → 7.1 | 10.4 → 10.5 |
| Performance | lane monsoon | 214 → 212 | 676k → 675k | 7.3 → 7.0 | 11.3 → 10.2 |
| Performance | arterial dry | 195 → 202 | 594k → 572k | 6.2 → 6.2 | 8.8 → 8.3 |
| Performance | arterial after rain | 205 → 207 | 630k → 580k | 6.6 → 6.9 | 8.7 → 9.7 |
| Performance | asphalt dry | 93 → 89 | 471k → 458k | 4.2 → 4.7 | 6.5 → 7.3 |
| Performance | asphalt monsoon | 111 → 102 | 548k → 461k | 4.4 → 4.7 | 6.8 → 7.2 |

The road drawn alone, lower quartile:

| Setting | View | Before ms | After ms |
| --- | --- | --- | --- |
| High | down at the asphalt | 1.02 | 1.52 |
| High | along a wet lane | 0.76 | 1.12 |
| High | along a wet arterial | 0.88 | 1.29 |
| Performance | down at the asphalt | 0.62 | 0.90 |
| Performance | along a wet lane | 0.48 | 0.59 |
| Performance | along a wet arterial | 0.54 | 0.68 |

Shimmer on a steady 8 m/s ride, measured as the change between frames that steady motion does not explain (lower is calmer, 0 to 255):

| Street | Before | After |
| --- | --- | --- |
| Lane, dry | 20.0 | 15.9 |
| Avenue, dry | 18.0 | 18.8 |
| Lane, monsoon | 7.9 | 7.1 |
| Arterial, after rain | 7.3 | 12.1 |

The last row rises because stone texture replaced a smooth mirror. It stays below the same measure on a dry road.

## Limits

- The road shader itself costs more: up to 0.5 ms on High and 0.3 ms on Performance on this machine, when asphalt fills the screen. Street views stayed level within the noise. Looking straight down at asphalt on Performance, the median rose 0.3 to 0.5 ms.
- **Not tested on weak graphics hardware.** None was available, and a run on Chrome's software renderer was too slow and noisy to use. A slow graphics chip will pay more than the figures above.
- Describing the road takes about 2 to 5 ms in Old Dhaka, the densest area, each time the city streams in, and 16 to 34 ms the first time. Both were timed in Node, not in the browser.
- Repairs fade out between 71 and 115 m, or 46 and 75 m on Performance.
- Pools are drawn, not simulated. Wheels do not push water aside.
- The round lamp spots on the road and the patches round manhole covers belong to other files and were left alone.

## Sources

Photographs looked at in the browser for reference. Nothing was downloaded into the project.

- [Dhanmondi Road 27, strict lockdown](https://commons.wikimedia.org/wiki/File:Dhanmondi_Road_27_strict_lockdown_COVID-19_spread_prevention_July_23_2021_(PID-0028446).jpg): overlay seams, concrete strip and silt at the kerb, ragged edge
- [Rajarbagh Shahjahanpur intersection](https://commons.wikimedia.org/wiki/File:Rajarbagh_Shahjahanpur_intersection_during_COVID-19_lockdown_July_31_2021_(PID-0028313).jpg): old and new surfaces side by side
- [Rain water cover road at Dhaka, 2014](https://commons.wikimedia.org/wiki/File:Rain_water_cover_road_at_Dhaka,2014.jpg) and [Rain filled Dhaka Street, 2014](https://commons.wikimedia.org/wiki/File:Rain_filled_Dhaka_Street,2014.jpg): brown, broken pools
- [A Vespa in Rain at Fuller Road](https://commons.wikimedia.org/wiki/File:A_Vespa_in_Rain_at_Fuller_Road,_Dhaka.jpg): dark wet tar with the stones still visible
- [Shahjahanpur](https://commons.wikimedia.org/wiki/File:Shahjahanpur_area_Dhaka_COVID-19_lockdown_day_16_2021-08-07_(PID-0028229).jpg), [New Airport Road, Banani](https://commons.wikimedia.org/wiki/File:1st_day_restriction_of_full_fledged_lockdown_in_New_Airport_road,_Banani,_Dhaka,_April_2021_03.jpg) and [Kalshi–Purabi road, Mirpur](https://commons.wikimedia.org/wiki/File:Kalshi-purabi_road_at_Mirpur,Dhaka,2014.jpg): wide roads, dry and grey
- [Rain & The Speed](https://commons.wikimedia.org/wiki/File:Rain_%26_The_Speed.jpg), [Monsoon Rain Flood in Dhaka](https://commons.wikimedia.org/wiki/File:Monsoon_Rain_Flood_in_Dhaka.JPG) and [Night Rainy View](https://commons.wikimedia.org/wiki/File:Night_Rainy_View.jpg): spray, deep water and lamps on wet tar
- [The Daily Star on dug-up roads](https://www.thedailystar.net/opinion/editorial/news/dhakas-dug-roads-need-quick-fixes-3862146): trenches left half filled, sand and brick reinforcement
- [The Business Standard on WASA digging in Mirpur](https://www.tbsnews.net/bangladesh/year-long-wasa-digging-mirpurs-kamal-soroni-leaves-residents-frustrated-898421): digging every 50 to 100 m

## Run it again

```bash
npm run dev -- --port 5481 --strictPort
node scripts/road-realism-views.mjs after            # add --baseline, --performance or --ultra
node scripts/road-realism-play.mjs                   # settings, ride, shimmer, revisit
node scripts/road-realism-perf.mjs High              # or Performance
node tmp/road-realism/gallery.mjs                    # writes tmp/road-realism/gallery.html
node --test test/road-realism.test.js
node tmp/road-realism/scope.mjs
```

`ROAD_PROBE='vec3(puddle)'` before the views command paints one shader value on the road.
