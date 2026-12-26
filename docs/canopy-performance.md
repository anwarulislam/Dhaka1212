# Dhaka 1212 · street trees, people and web speed

The reference is 0.19 at `5e4a18d`. The browser comparisons below used the original characters with the new trees, detail selection and startup changes. Recheck when the new portraits land. The two branches can be tested together by extracting the tree reported by `git merge-tree --write-tree` into a clean temporary directory. This leaves both worktrees intact.

## Changes and boundaries

- Rain tree, debdaru and krishnachura use the existing street anchors and atlas. Each species has one mesh per distance. The nearest 38 placements per species remain available, with caps on the number using close geometry. The selection updates on a street rebuild, a quality switch or 3 m of movement. Only the crown bends in the wind. The colour pass fades foliage near the camera. Shadows use the stationary silhouette.
- The crowd controller owns the decision to request detail. It keeps the two nearest residents in focus on High and Ultra, promotes at most one per frame and honours a conversation on any preset. Unassigned rigs leave the scene until reused. The character module owns the rig, cache, binding and geometry swap. Keep the existing detail API across both branches.
- First-time players on small touch screens start on Performance. Explicit settings take precedence. An area cap of 720,000 pixels and a 1,240-pixel long edge apply only to the 3D Performance view on these screens. The 390 × 844 touch layout at DPR 3 drew 572 × 1240 in Chrome and the same pixels after rotation. High still drew 780 × 1688.
- The bystander camera used to submit the whole street to an sRGB render target. The first Performance snapshot created 43 program variants in the shutter window. Match the live framebuffer, including depth format and samples, to avoid preparing the material set again. The Performance camera reads a 288 × 162 viewport synchronously before the main view redraws. High and Ultra copy a linear miniature into a JPEG-sized target and await readback after restoring the scene. Invalidate pending photos on reset.
- Free roam fetches its systems alongside the map. The campaign actors stay in the story district. Game-only audio waits for a user gesture or playback. No change to the actual recordings or station order.

## Local comparison

Chrome, Apple M1 Pro, Metal, 1280 × 720. The menu and early play rows count local, uncompressed resource bodies, excluding HTML. Three independent launches per version used a fresh browser with the HTTP cache disabled. The production build was profiled before the separate photo fix.

| Measure | 0.19 | Canopy |
| --- | ---: | ---: |
| Before the first click | 7.99 MB | 5.09 MB |
| Through early play | 31.42 MB | 31.27 MB |
| Resource requests through early play | 96 | 46 |
| Median click to HUD | 2,318 ms | 2,183 ms |
| Median longest startup task | 845 ms | 507 ms |
| High street work, median / p95 | 11.1 / 13.6 ms | 11.1 / 13.9 ms |
| Performance street work, median / p95 | 7.7 / 10.2 ms | 7.2 / 9.9 ms |
| High photo pause | 60.3 ms | 40.3 ms |
| Performance photo pause | 327.1 ms | 47.0 ms |

The 5,760 street samples come from eight paired passes per preset across three districts and a second Bashundhara pass in rain. These fixed-camera runs hide the rider and force a shadow refresh and a blocking pixel read. Median visible walker counts held at 33 on High and 21 on Performance. High submitted about 3% more triangles. The 0.3 ms shift is too small to separate from run variation.

The live ride test holds W from the Old Dhaka start. On this seed the bike stopped after 19.29 m and a bystander posted the incident to Alap. We measured the longest interval from 20 frames before publication through four frames after, then took the median of three fresh sessions per preset and build. Performance fell from 43 to two new programs in this window. One preview run still hit 51.2 ms. This is a short reproduction of a hitch. It cannot establish sustained phone speed or native parity.

## Reproduce

Use an independent clean baseline and candidate. Serve both locally, and avoid other GPU jobs during a run. Build the arcade with `npm run build:site` and serve `arcade/build` under a separate port for cold starts. Launch the two Vite dev servers for camera and ride tests. Adjust addresses for local ports. Outputs go under ignored `tmp/profile` and `tmp/cast`.

```sh
npm test
npm run build
npm run build:site
node scripts/check-arcade.mjs http://127.0.0.1:5505/
node scripts/web-play-profile.mjs http://127.0.0.1:5505/dhaka-1212/ High candidate
node scripts/canopy-perf.mjs http://127.0.0.1:5501/ http://127.0.0.1:5502/ High 180
CITY_URL=http://127.0.0.1:5502/ node scripts/ride-profile.mjs Performance 540 ride
node scripts/cast-audit.mjs --root ../Dhaka1212 --out main
node scripts/cast-audit.mjs --root ../Dhaka1212-Portraits --portraits --compare main --out art
```

Repeat the two street tests at both High and Performance. The ride harness collects game-frame submission time, interval, optional GPU timer queries, draw counts and the first posted photo. A disjoint event invalidates pending GPU samples. CPU and GPU intervals can overlap. If the photo is missing, that trial did not exercise the hitch.

## Next validation

Test ten minutes on real Android and iOS hardware. Include traffic, rain, a passenger close-up, rapid travel and multiple wardrobe changes. Check steering response, missed frames, stalls over 50 ms, memory pressure and thermal slowdown. Watch for missing portrait requests, multiple expensive builds per frame and disposal of a mesh that another character still uses. Profile simpler player and vehicle shadows and reflections before reducing street populations.
