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
- [ ] Coverage measurement, form counted separately from colour
- [ ] Entrance and pavement clearance check on all 270 shops
- [ ] Deterministic tests for families, geometry, atlas and constraints
- [ ] Playtest: movement, shops, tile revisits
- [ ] Performance on matched routes, Performance and a higher preset
- [ ] Before/after gallery, refinement and handoff notes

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
- `src/city-facade-forms.js` holds 17 families: walk-up flats, brick and slab, hooded infill, bowed verandas, bare frame, egg-crate office, ribbon office, piers, three glass towers, industrial shed, shuttered row house, arcaded frontage, sixties concrete, planted terrace, window boxes and timber screens.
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

For every plot in the audit's sample, the script renders a depth map of the front above the shops, in 25 cm cells, for the original and for the new building. Grilles, washing, plants and all colour are ignored. A plot counts as a new form when at least 20% of its front moved by more than 12 cm. The three mosques, mansions and similar specials keep their own drawing and are left out of the count.

## Results

Final numbers are being recorded.
