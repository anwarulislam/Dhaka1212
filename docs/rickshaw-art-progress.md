# Rickshaw and CNG paint

Original artwork for three tiles of the vehicle atlas: the rickshaw backboard (9), its ornamental bands (10) and the CNG back panel (37). Developed on `feature/rickshaw-art` from `be85dd1`. This file is the restart point: read it, run the scope check, then continue at the first open box.

## Checklist

- [x] Verify folder, branch and baseline. Scope check clean
- [x] Trace where tiles 9, 10 and 37 are used
- [x] Matched "before" captures (24 views) and pixel dump of the original atlas
- [x] Research with linked sources
- [x] Several concepts per tile, judged on moving vehicles
- [x] Chosen set in `src/`
- [x] Refinement from in-game captures: day, night, parked, moving, near, chase
- [x] Neighbour pixels, mipmaps, mirroring, distortion and colour transfer checked
- [x] Performance and High measured
- [x] Regression tests, full test run, build
- [x] Gallery, findings, limits and commits

## Design critique at the start

Written from the code first, then checked against the "before" captures.

1. **The backboard is the wrong boat.** It shows a white and red yacht on a flat, clean vector lake. Nothing says Dhaka, and nothing shows a brush. At chase distance the white sail is the only thing that survives.
2. **The bands look like gift wrap.** Two rows of the same flower repeat on every strip. A painter fills a strip once, with a centre, a rhythm and an edge.
3. **The strips are stretched and nobody compensated.** One tile serves four surfaces of different shape, so its flowers turn into wide smears on the upper strip.
4. **The CNG panel is navy, not emerald.** Its dark green goes nearly black under the game's tone mapping. The type is plain digital type, with no shadow, blend or brush.
5. **Trim is hidden.** The painted scallops at the top of the backboard sit behind the name board. Borders have to be placed where the mesh shows them.

Suggested direction, which I follow: fewer and larger shapes, dark contours, white comma strokes and wet blends inside each shape. That is how the real boards read from across a street. Fine enamel work comes second.

## What was chosen and why

Four backboards, three bands and two CNG boards were painted into the live atlas and photographed on moving vehicles, five views each. A third CNG board was dropped before that step.

| Concept | Verdict |
| --- | --- |
| Paired peacocks | Rich up close, green noise at chase distance |
| River with a country boat | Busy, and the boat is also a party symbol |
| Tiger pedalling a rickshaw | Charming, but too small to read while driving |
| **Paired doyels** | Clearest shape at every distance. The doyel is the national bird |
| Lily band | Pleasant, and forgettable |
| Diamond band | Sharpest rhythm. Its diamond now ends the fish band |
| **Fish band** | Most character. A long fish also forgives the stretched strips |
| **মায়ের দোয়া** (mother's blessing) | A common line on real CNGs, legible at chase distance |
| আবার দেখা হবে (see you again) with parrots | Green birds sink into the green board |
| Red disc on green | Dropped. It looked like a decorated national flag |

Changes made after seeing the panels on the vehicles:

1. The backboard sky went from teal to sunset orange. The dark birds now stand out, and the blue fish band below has something to contrast with.
2. On the warm sky, gold scallops and red flowers disappeared. The scallops became teal and the flowers became white shiuli.
3. The broad brush had closed the dots of য় and র, which changes the letters. Those dots are now painted apart and lower.

## Results

- **Other panels:** all 37 are pixel-identical, mip levels included, when the atlas is drawn on the processor, where canvas drawing is exact. On the graphics chip, one pixel of tile 8 and under 0.4% of the pixels of tiles 36 and 39 move by at most 3 of 255. The original art moves about as much when a single harmless read is added, so this is the browser regrouping its work.
- **Matched views:** 24 at High and 6 at Performance. Triangles, draw calls and positions are equal in every pair.
- **Frame time**, 1280 x 720, eight alternating runs per vehicle on an Apple M1 Pro shared with other work:

| Quality | Vehicle | Triangles | Draw calls | Median ms | p95 ms |
| --- | --- | --- | --- | --- | --- |
| Performance | Rickshaw | 1,057,844 → 1,057,844 | 227 → 227 | 8.7 → 8.6 | 12.9 → 12.9 |
| Performance | CNG, matching scenes | 990,381 → 990,372 | 219 → 219 | 8.1 → 7.9 | 12.6 → 12.3 |
| High | Rickshaw | 1,921,682 → 1,921,688 | 474 → 474 | 12.5 → 12.5 | 17.6 → 17.8 |
| High | CNG | 1,747,515 → 1,747,514 | 434 → 434 | 12.2 → 12.2 | 17.9 → 17.7 |

  Shops and traffic load in the background, so two pages can drift by about 1% in triangles. This showed in the CNG drive at Performance. Two copies of the old game drift the same way, so the table uses the run with the pages swapped, where the scenes match.
- **Start-up:** painting the shared atlas takes roughly 10 to 20 ms longer, once: 26 to 37 ms over five runs, against 17 to 19 ms before.
- **Mirroring:** the band is symmetrical and has no letters, so both sides read correctly.
- **Tests:** `test/rickshaw-art.test.js` fingerprints every stroke of the seven other coach panels against `be85dd1`.

## Limits

- Every rickshaw carries the same picture, and so does every CNG. Variety needs more tiles, which was out of scope.
- One band tile serves four strips. A fish is about 47% longer than drawn on the upper rear strip and 14% shorter on the sides.
- At 18 m the panels are about 55 pixels wide in a 900 pixel high view. The two birds and the colours survive, but no lettering can be read. The old lettering could not be read there either.
- The CNG door still says "আল্লাহ ভরসা / CNG" in the old flat style. It is tile 8, outside this task.
- Bangla spelling was checked letter by letter against the plain font. A native reader has not reviewed it.
- Checked in Chrome on one Mac. Other graphics chips were not tested.

## Checks to repeat

Start `npm run dev -- --port 5482 --strictPort`, then:

```
node scripts/rickshaw-art-atlas.mjs
node scripts/rickshaw-art-views.mjs before --baseline
node scripts/rickshaw-art-views.mjs after
node scripts/rickshaw-art-perf.mjs Performance
node scripts/rickshaw-art-perf.mjs High
node --test test/rickshaw-art.test.js
```

Pictures and reports land in `tmp/rickshaw-art/`, which git ignores. The gallery there is `gallery.html`.

## Where the tiles are used

| Tile | Surface | Size in metres | Horizontal to vertical scale | Mirrored |
| --- | --- | --- | --- | --- |
| 9 | Rickshaw backboard. The top 2 cm and bottom 2 cm sit behind trim | 0.947 x 0.531 | 0.875 | No |
| 10 | Upper rear strip | 0.950 x 0.147 | 3.17 | No |
| 10 | Lower rear strip, recessed, so its top edge is hidden from above | 0.729 x 0.169 | 2.12 | No |
| 10 | Both side panels, slightly tapered | 0.993 x 0.263 | 1.85 | Right side only |
| 37 | CNG hood back | 0.839 x 0.406 | 1.01 | No |

- Meshes sample 1.7% to 98.3% of a tile across and 2.6% to 97.4% down. The outermost 9 by 7 pixels never show, except by blending into smaller mip levels.
- Tile 10 is mirrored on the right side of the vehicle, so it must not carry letters.
- The original tile 9 spills over its edge into tiles 5 and 8, because nothing clips it. Tile 8 is the CNG side panel. The brief asks for all other panels to stay pixel-identical, so that spill has to survive.
- Tiles 9, 10, 32 to 37 and 39 share one random stream. Each new brush stroke would reshuffle the bus windows, so the new art needs its own streams and the old one has to continue where it was.

## Source log

"Seen" means I looked at the photograph. Everything in the game is drawn from scratch from these notes. No photograph was traced, saved into the project or used as a texture.

| Source | How used | What I took from it |
| --- | --- | --- |
| [Rickshaw back decoration](https://commons.wikimedia.org/wiki/File:Rickshaw_back_decoration.jpg) | Seen | Flat enamel grounds, dark contour with a pale outline outside it, white feather strokes, lotus and birds around a name, multi-colour bars on small parts |
| [Rickshaws in Rajshahi 01](https://commons.wikimedia.org/wiki/File:Rickshaws_in_Rajshahi_01.jpg) | Seen | One big silhouette on a blended sky reads from across the road. Zigzag tin edge |
| [Rickshaws in Chittagong, detail 03](https://commons.wikimedia.org/wiki/File:Rickshaws_in_Chittagong_-_detail_03.jpg) | Seen | Paired birds, water lilies, strict left and right symmetry |
| [Decorated rickshaws in Bangladesh](https://commons.wikimedia.org/wiki/Category:Decorated_rickshaws_in_Bangladesh) | Seen, thumbnails | Overall colour balance |
| [CNG Scooter](https://commons.wikimedia.org/wiki/File:CNG_Scooter.JPG) | Seen | Emerald body, arched yellow lettering blending to red on dark canvas, "সি.এন.জি চালিত" in blue on a white band |
| [Cngs dhaka](https://commons.wikimedia.org/wiki/File:Cngs_dhaka.jpg) | Seen | Hand-painted rose with leaves, a parents' blessing on the hood, yellow company band |
| [Transports of Delight, Aramco World, 1994](https://archive.aramcoworld.com/issue/199401/transports.of.delight-ricksha.art.of.bangladesh.htm) | Read | Lasting subjects: birds, farm and jungle animals, animals behaving like people, city scenes |
| [UNESCO listing 01589](https://ich.unesco.org/en/RL/rickshaws-and-rickshaw-painting-in-dhaka-01589) | Search summary only | Listed in 2023. Not opened |
