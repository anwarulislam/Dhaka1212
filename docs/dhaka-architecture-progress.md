# Dhaka architecture pass: progress

Restartable log for `feature/dhaka-architecture`, baseline `73329b6`. Update before every long step.

## Scope guard

- Existing files I may edit: `src/city-build-facades.js`, `src/city-build-districts.js`, `src/city-build-textures.js`, and the backdrop appearance inside `backdropSteps` in `src/city-build-footprints.js`.
- New files: `src/city-facade-*.js`, `test/city-facade-*.test.js`, `scripts/city-facade-*.mjs`, `docs/dhaka-architecture*.md`. Temporary output goes in `tmp/architecture/`.
- Dev server on port 5428 only. No merge, push, publish, installs or paid APIs. The wedding session's checkout is off limits.

## Checklist

- [x] Verify branch and read the brief, audit and baseline logs
- [x] Read the facade, district, atlas, footprint, material and streaming code
- [x] Capture 39 matched "before" views before any change in `src/`
- [x] Research with a linked source log
- [x] First version of the general city, Old Dhaka, Mirpur and Gulshan families
- [x] Atlas art, sides, roofs and backdrop
- [x] Night windows and blackout behaviour
- [x] Coverage measurement, form counted separately from colour
- [x] Entrance and pavement clearance check on all 270 shops
- [x] Deterministic tests for families, geometry, atlas and constraints
- [x] Playtest: movement, shops, tile revisits
- [x] Performance on matched routes, Performance and High
- [x] Before/after gallery, refinement and handoff notes
- [ ] Codex's independent review

## Design critique at the start

Written from the code first, then confirmed against the captures.

1. **The general city has one body.** Every central lot is a flat grid of facade tiles with one rail strip. `style` mostly changes odds and colour, so Dhanmondi, Motijheel and Tejgaon share a silhouette. This is the largest gain available.
2. **Depth is uniform.** Balconies run most of the width at a single depth on every floor. Real infill reads through stacked bays, recessed verandas, stair towers and slab edges that differ between neighbours.
3. **Neighbourhood identity leans on signs and street furniture.** With the HUD and signs hidden, Mirpur and central mixed streets would be hard to tell apart.
4. **Roofs are thin.** One box and one tank. Stair heads, tank stands, parapets and unfinished columns should carry the skyline.
5. **Dark, busy walls.** Grime is applied in the atlas and again in the shader, so paint colours sink into near-black windows on dark grey.

Suggested change to the brief, which I followed: choose the family by neighbourhood **and** plot shape (width, floors, corner of the street grid) instead of by district alone. Narrow lane plots and wide arterial plots differ more in Dhaka than two adjoining districts do, and it prevents a palette swap per district.

## Design as built

- `src/city-facade-plan.js` picks a family, bay rhythm and paint per plot from its own seed. Neighbours along a kerb step through the weighted list by the golden ratio, so the same family rarely repeats next door. Weights and paint differ for ten neighbourhood groups.
- `src/city-facade-forms.js` holds 18 families: walk-up flats, brick and slab, hooded infill, bowed verandas, bare frame, egg-crate office, ribbon office, piers, three glass towers, industrial shed, shuttered row house, arcaded frontage, sixties concrete, planted terrace, window boxes and timber screens.
- `src/city-facade-parts.js` holds shared parts, party walls and roofscapes. Flanks are usually raw cement or brick behind a painted front.
- `src/city-facade-tiles.js` repaints the sixteen old window cells of the free-roam atlas copy as 25 bay tiles and 8 storey strips. The atlas stays 4096 x 5120 and the campaign atlas is untouched.
- Special buildings (mosques, mansions, clock houses, cinemas) keep their original drawing.
- Homes without shops get a gatehouse: open parking, a walled compound or the older carved door.
- The street shader keeps rooms dim by day and warms them after dark. The blackout uniform still switches them off.

## Constraints found in the code

- `design()` draws from a seeded sequence that also sets floors, shops and signs. Visual variety uses a separate seed, with no added or removed draws in that sequence.
- `scripts/compile-branches.mjs` also calls `design()`, so its returned gameplay fields must stay as they are.
- The shell is visible at every distance and the trim only near the camera. Silhouette and depth belong in the shell.
- Playable shops need the central 4.9 m clear, including above the door where signs project.
- The atlas names a `sheet` surface class, but had no `sheet` tile. A new test now checks every texture reference against the real atlas.

## Source log

"Seen" means I looked at the image. Everything in the game is drawn from scratch from these notes. No photograph was traced, saved into the project or used as a texture.

| Source | How used | What I took from it |
| --- | --- | --- |
| [Mirpur 10 rooftops](https://commons.wikimedia.org/wiki/File:Rooftop_capture_ar_Mirpur_10.jpg) | Seen | Raw cement, tanks on short columns, stair heads, starter bars, tin lean-to, curved glass block with white bands |
| [Mirpur street at night](https://commons.wikimedia.org/wiki/File:Street_of_Mirpur,_Dhaka_at_night.jpg) | Seen | White bowed bands, lit first floors |
| [Shakhari Bazar](https://commons.wikimedia.org/wiki/File:Shakhari_Bazar_in_Dhaka.jpg), [second view](https://commons.wikimedia.org/wiki/File:Shakhari_Bazar,_Dhaka.jpg) | Seen | Narrow stacks, blue shutters, pierced ventilators, bracketed cornice, layered signs |
| [B.K. Dash Road, Farashganj](https://commons.wikimedia.org/wiki/File:B.K._Dash_Road,_Farashganj,_Dhaka_(2025).jpg) | Seen | Mint bowed verandas with brown lines and full cages, teal house with orange shutters and thin slabs |
| [235 Lalbagh Road](https://commons.wikimedia.org/wiki/File:Old_Building,_235_Lalbagh_road,_Dhaka,_Bangladesh.jpg), [92 Lalbagh Road](https://commons.wikimedia.org/wiki/File:Old_Building,_92_Lalbagh_Road,_Dhaka_7.jpg) | Seen | Red brick pilasters, merlons, porch bay, pierced parapet, arcaded ground floor |
| [Farashganj club](https://commons.wikimedia.org/wiki/File:Forashgong_Old_Dhaka68.jpg) | Seen | Bowed bay with blue-framed glass between pale bands |
| [Old Dhaka from Jagannath University](https://commons.wikimedia.org/wiki/File:Old_Dhaka_View_from_the_roof_of_Jagannath_University_New_Academic_Building.jpg) | Seen | Skyline balance: mostly cement and cream, a few pink, blue, yellow and green blocks |
| [Asra Apartments, Dhanmondi](https://commons.wikimedia.org/wiki/File:Asra_Apartments,_by_Murshed.jpg) | Seen | Brick with pale cast window surrounds, concrete rails, hanging plants |
| [Alo Aral, Mohammadpur](https://chintasthapatya.com/projects/residential/alo-aral-2022) | Seen and described | Thin white slab lines, vertical brick fins, caged verandas on the ordinary neighbours |
| [Bosila, Mohammadpur](https://commons.wikimedia.org/wiki/File:Bosila_Area,_Mohammadpur,_Dhaka_02.jpg) | Seen | Mint block with string courses and small sunshades, stepped stair head, unfinished frame |
| [Karim Residence, Gulshan](https://archfieldbd.com/karim-residence/) | Seen | Deep planter slabs with creepers over brick |
| [Iqbal Residence, Gulshan](https://www.archdune.com/project/iqbal-residence/) | Seen, a rendering | White frame, glazed stair strip, projecting window boxes |
| [City Centre, Motijheel](https://commons.wikimedia.org/wiki/File:City_Centre_skyscraper_in_Motijheel,_Dhaka.jpg), [Shapla Chattar from the air](https://commons.wikimedia.org/wiki/File:2.শাপলা_চত্বর.jpg) | Seen | Green glass beside banded offices, pale piers with bronze glass, egg-crate blocks |
| [Shilpa Bhaban](https://commons.wikimedia.org/wiki/File:Shilpa_Bhaban.jpg), [Janata Insurance](https://commons.wikimedia.org/wiki/File:Janata_Insurance_Company.jpg), [Agrani Bank](https://commons.wikimedia.org/wiki/File:Agrani_Bank_Bhaban.jpg) | Seen | Thin vertical fins, lime spandrel bands with a louvred bay, deep grid with a blank flank |
| [Haque Centre, Tejgaon](https://commons.wikimedia.org/wiki/File:Haque_Center_Tejgaon.jpg) | Seen | Wide low block, long window bays, coloured parapet band |
| [Ornella, Dhanmondi](https://www.dwell.com/home/ornella-the-tropical-apartment-house-of-a-perfect-blend-of-local-brick-and-concrete-ebd3dbf4) | Described only, in a search result | Reaction against identical stacked balconies |

**Street View gap.** Not used. The only way I can look at it is through a screenshot, which the brief forbids. The sources above cover the same districts, but ordinary side streets in Khilgaon, Badda and Jatrabari rest on my interpretation of the Mirpur and Mohammadpur photographs.

**My own interpretation:** the neighbourhood weights, all colour values, the shed roof types, the gatehouses and the sixties strut design.

## Checks

Scripts, all run from the project root. The browser ones need the dev server on port 5428.

| Script | Purpose |
| --- | --- |
| `node scripts/city-facade-coverage.mjs [baseline folder]` | Form coverage, colour counted apart, projections, 270 doorways |
| `node scripts/city-facade-views.mjs <folder> [views] [--baseline]` | Matched captures. `--baseline` serves the four original modules to the test page only |
| `node scripts/city-facade-perf.mjs [preset] [routes]` | Triangles, draw calls and frame time, original and new taking turns |
| `node scripts/city-facade-play.mjs [drive, shops or revisit]` | Real controls: driving, walking into shops, buying, tile unload and return |
| `node scripts/city-facade-gallery.mjs before after` | Builds the before and after page |

The coverage script needs an unmodified copy of `src` and `public/dhaka/streets.json` from `73329b6`. Mine is in `tmp/architecture/baseline/`, made with `git archive 73329b6 src public/dhaka/streets.json package.json`.

### How coverage is measured

For every plot in the audit's sample, the script renders a depth map of the front above the shops, in 25 cm cells, for the original and for the new building. Grilles, washing, plants and all colour are ignored. A plot counts as a new form when at least 20% of its front moved by more than 12 cm. Mosques, mansions and clock houses keep their own drawing and are left out of the count.

## Results

### Coverage

| Neighbourhood group | Ordinary plots | New form | Average share of the front that moved |
| --- | --- | --- | --- |
| Old Dhaka | 410 | 395 (96.3%) | 33% |
| Central, garden | 348 | 347 (99.7%) | 56% |
| Central, mixed | 1,217 | 1,217 (100%) | 55% |
| Central, office | 321 | 321 (100%) | 51% |
| Central, mills | 132 | 132 (100%) | 53% |
| Central, historic | 66 | 66 (100%) | 47% |
| Gulshan | 209 | 209 (100%) | 59% |
| Mirpur | 203 | 203 (100%) | 55% |
| **All** | **2,906** | **2,890 (99.4%)** | |

The 20% threshold is my choice, so here is the result at others: 100% of plots pass at 10%, 99.4% at 20%, 89.3% at 30%, 72.7% at 40% and 51.5% at 50%.

- Sample: the audit's 2,912 plots in 270 tiles around the 30 starting points. Six special buildings are excluded: three mansions, two mosques and a clock house.
- Misses: 16 plots, between 16% and just under 20%. Fifteen are shuttered or arcaded houses in Old Dhaka, Sadarghat and Lalbagh, where the original already had iron verandas of similar depth. One is a bare-frame block in Bashundhara.
- Wall colour also changed on every ordinary plot. That is not part of the coverage figure.
- The measure covers depth only. It cannot say whether a front looks like Dhaka. That judgement rests on the captures.

### Entrances and pavement

- 270 of 270 playable shops: nothing new in front of the central 4.8 m between 0.2 and 4.3 m high.
- 2,912 plots: none reaches further out than before at walking height (0.3 to 2.6 m) or at banner height (2.6 to 4.3 m).
- Above the shops the furthest point is still 1.66 m, which is the original Gulshan canopy. New forms stay within 1.52 m. Shop doors stand 1.87 m out.

### Audit

Files outside scope: none. Lots lost, added, moved or with a changed gameplay identity: 0. `original-frontages.json` and `audit.mjs` were not modified.

### Tests and build

- `npm test`: 498 passed, 0 failed, 0 skipped. The baseline had 488. Ten are new.
- `npm run build -- --outDir tmp/architecture/dist --emptyOutDir`: succeeded. The output folder was redirected to keep it inside `tmp/architecture`.
- `git diff --check`: clean.
- New tests cover gameplay fields against a fingerprint of `73329b6`, identical results on revisits, mesh validity, plot bounds, clear height, all 270 doorways, variety between neighbours, special buildings, atlas overlaps, missing or unused art, and the shader hooks.
- Overlap scan for flicker: 0.01% of front cells hold two surfaces within 4 mm, before and after. Within 2 cm it is 3.85% before and 3.94% after, nearly all original shop signs.

### Playtest

Live game loop, real key presses, High preset, no page errors.

- Drove 99 m from the start in Tatibazar.
- Walked into nine shops, one of each kind, through their own doors. The player was placed on the pavement 6 m from each door first. Bought an item in the tea shop (wallet 1,250 to 465).
- The Tatibazar tile unloaded after moving to Gulshan and came back identical in all three meshes.

### Performance

Same streets, same steps, 1280 x 720, original and new taking turns in one browser, two passes each of 420 frames at 16 m/s. Frame time includes waiting for the graphics work.

| Preset | Route | Triangles | Draw calls | Median ms | p95 ms | p95 of each pass, original then new |
| --- | --- | --- | --- | --- | --- | --- |
| Performance | Tatibazar | 602,652 → 605,000 | 170 → 169 | 6.5 → 6.3 | 10.6 → 10.2 | 11.0 10.2, then 11.0 9.5 |
| Performance | Mohammadpur | 421,235 → 456,705 | 122 → 122 | 6.5 → 6.3 | 10.7 → 10.3 | 10.3 11.1, then 10.5 10.2 |
| Performance | Motijheel | 506,583 → 506,199 | 132 → 132 | 7 → 7.7 | 11.2 → 13.1 | 11.6 10.4, then 14.0 11.7 |
| Performance | Gulshan | 335,955 → 371,003 | 123 → 123 | 5.8 → 5.6 | 10.3 → 9.8 | 10.5 10.1, then 9.7 10.0 |
| Performance | Mirpur | 456,806 → 476,251 | 143 → 144 | 7 → 6.6 | 10.8 → 11.1 | 11.3 10.6, then 10.8 11.2 |
| High | Tatibazar | 1,178,704 → 1,186,279 | 392 → 392 | 13 → 11.9 | 18.7 → 18.8 | 16.9 19.6, then 14.9 20.0 |
| High | Mohammadpur | 753,071 → 794,919 | 274 → 259 | 10.2 → 12.2 | 16.9 → 18.1 | 17.6 15.4, then 17.3 18.5 |
| High | Motijheel | 884,716 → 890,896 | 293 → 301 | 11.4 → 11.4 | 16.4 → 17.2 | 16.1 17.2, then 18.4 15.7 |
| High | Gulshan | 564,930 → 692,818 | 272 → 275 | 9.5 → 9.9 | 16.4 → 16.9 | 17.4 14.2, then 16.3 17.3 |
| High | Mirpur | 876,420 → 959,286 | 319 → 305 | 10.9 → 11.6 | 16.4 → 16.7 | 16.6 16.3, then 17.0 16.5 |

- Triangles rise 4% on Performance and 6% on High across the five routes. The largest rise is Gulshan on High, 23%. Draw calls are level.
- Frame time shows no clear regression, but it is not proven equal. On High the new p95 is higher on all five routes, by 0.1 to 1.2 ms, while two passes of the same build differ by up to 5 ms. On Performance it is lower on three routes and higher on two.
- Motijheel on Performance shows +1.9 ms at p95 with identical triangles and draw calls, which gives a feel for the noise.
- An extra Gulshan run on High, eight passes, gave a lower p95 for the new version both times (18.9 → 17.2 and 24.7 → 21.3 ms).

## Faults found and fixed on the way

- Stair heads reached up to 1.2 m into the neighbour on 406 plots. Now held inside the plot, with a test.
- Canopies and creepers hung just below 4.3 m on some shop fronts. Now clamped.
- A missing `sheet` tile stopped the game from loading. Now covered by the atlas test.
- The large Mirpur mill boards had disappeared from some buildings. Restored.
- Long-range shells had two to three times the original triangles. Hidden faces were removed, and thin steel moved to close detail.

## Known limitations

- Long-range shells are still heavier than the originals, about 2.1 to 2.4 times the triangles per plot in garden, mixed, suburban and riverside streets, and 1.1 to 2 times elsewhere. Close detail is lighter except in Mirpur. The table shows the net effect.
- Traffic and people differ between the runs of a pair. Camera, date, time and weather match.
- The right side of the Tatibazar view, the Dhanmondi campus and other custom sets belong to `arch-*` modules and are unchanged.
- `mirpur-left` is mostly hidden by a metro pier in both versions.
- The hotel canopy that crops the bookshop sign in `shop-door-motijheel` was there before. It sits in the original lobby.
- Clearances were computed for all 270 shops, but only nine were entered in play.
- Not checked: the Ultra preset, the packaged Mac app, touch devices, and long sessions. Frame times come from one Mac in headless Chrome.
- No person from Dhaka has reviewed the result. Whether a player can name the neighbourhood without signs is my own judgement from the captures.

## Notes for Codex

- `src/city-build-textures.js` changes three lines of the shared facade shader by exact text. If `arch-material.js` is reworded, the hook test fails and names the missing line.
- The fingerprint test will fail if `design()` is changed on purpose. Record a new value then.
- `scripts/city-facade-page.mjs` replaces modules inside the test page only. It writes nothing to disk.
- No change outside the allowed files turned out to be necessary.

Questions for the owner:

1. Is the share of raw cement on side walls right? It follows the rooftop photographs, but it makes elevated views greyer than before.
2. Should Mirpur be more colourful still? Mint, rose and sky are about half of its paint list now.

## Where things are

- Gallery: `tmp/architecture/gallery.html`, 15 matched pairs with sliders.
- Full captures: `tmp/architecture/before/` and `tmp/architecture/after/`, 41 views each.
- Logs: `tmp/architecture/coverage.log`, `audit-4.log`, `test-5.log`, `build-4.log`, `perf-final.log`, `play-*.log`.
- Local commits, not pushed: `caf15d6` families and art, `488fe8a` clearances, scripts and tests, `c083ce5` lighter shells, and the commit that holds this page.

## Next step

Codex reviews the branch. Nothing has been merged or published.
