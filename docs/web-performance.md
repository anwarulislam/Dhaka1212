# Dhaka 1212 · web performance after 0.20

The reference is 0.20 at `2640891`. These changes remove the pauses when somebody or something is seen for the first time. Presets, resolution, art, crowds and traffic stay as they were.

## Where the pauses came from

Frames over 50 ms in 0.20 had five sources, traced on seven scripted routes:

- A close body was built in one go, 24 to 49 ms. It was often built twice within a few frames, because the sculpted art landed just after the generated body was done.
- The first near vehicle of each type was built in one go, 21 to 51 ms.
- About six known shader variants were linked at first use, 2 to 16 ms each. North South University added seven at once.
- The boards of new bus lines were painted whole. The browser replays the strokes after the frame, so two lines cost 41 ms.
- The first parked vehicle of each kind was built in one go as well. That stood out only on a page slowed four times, as a frame of 87 ms.

## Changes and boundaries

- **People and vehicles are made a little per frame.** The builders are generators that pause between parts (`src/build-ahead.js`). A street frame spends up to 2 ms on them after its picture is sent, or 4.5 ms when somebody is waiting, and always gets one step further. Menus, galleries and tests run the same code straight through. Both ways give the same bytes.
- **Who gets close detail stays the same.** A resident on the way here is prepared from their closing speed. Somebody who turns up without warning keeps the street body for at most 24 frames. Conversations and buses within 14 m never wait. Portrait files are asked for on arrival, as before, so passers-by who turn off cost no download.
- **The mesh builders repeat less arithmetic** (`src/mesh-math.js`), again with the same bytes.
- **Known shader variants link in the background** (`src/shader-warmup.js`), one mesh per frame after the street appears. This needs `KHR_parallel_shader_compile`; without it nothing changes. A linked shader is then left alone until its first draw: reading its uniform locations early made every later frame at North South University 0.3 to 0.4 ms slower on Performance, with the same draw calls. Why the browser reacts like that is not known. The campus model waits behind its simple shell for its shaders, 700 ms at most and only on the first visit.
- **The road mirror reuses the matrices** that the main view has just updated.
- **A new bus line's boards are painted over about ten frames**, one step in each. A bus joining the traffic 106 m or more away shows up once they are done, at most 40 frames later. Its place, speed and passengers do not wait. The flank is one step on purpose: a pause inside it changes how the browser smooths the scratches. The result has the same bytes wherever painting pauses.
- **Kerbside vehicles and their drivers are prepared in idle time**, from 1.5 seconds after a start or a jump. They stay hidden until 73 m, as before, and park in the same places and the same order.

Nothing extra is downloaded and nothing is added to the loading screen. The game carries no counters.

## Measured

Medians of interleaved runs, 0.20 → now, in milliseconds. Apple M1 Pro, Chrome, 1280×720 unless noted. Work is the main thread's time for a frame. Two runs of the same build differ by a few milliseconds in the longest gap, so read small changes as none.

Rows marked † were measured on the final code. The others come from `bb03c1b`, one change earlier: the warm-up still read the uniform locations early. They could not be repeated at 60 fps, because the test Mac fell below 20 % battery and Chrome then holds every page at 30 fps.

### High

| Route | Runs per build | Worst frame work | Longest gap | Gaps over 33 ms | p95 work | Median work |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| First ride † | 3 | 61.8 → 20.8 | 62.7 → 25.6 | 3 → 0 | 7.9 → 9.1 | 4.8 → 4.7 |
| Bike through Old Dhaka † | 3 | 59.6 → 13.8 | 60.1 → 22.4 | 3 → 0 | 7.1 → 7.9 | 5.0 → 4.8 |
| Shahbag on foot | 3 | 40.0 → 7.6 | 40.9 → 25.5 | 1 → 0 | 5.1 → 4.9 | 4.2 → 3.8 |
| Rickshaw | 3 | 23.6 → 12.7 | 24.5 → 23.1 | 0 → 0 | 5.5 → 6.0 | 4.3 → 4.1 |
| Car at dusk | 3 | 40.8 → 11.4 | 48.5 → 19.8 | 2 → 0 | 6.1 → 5.9 | 4.5 → 4.2 |
| NSU in rain at night † | 3 | 61.2 → 10.6 | 62.1 → 25.4 | 2 → 0 | 4.6 → 5.8 | 4.1 → 3.8 |
| First travel to NSU † | 2 | 63.1 → 67.6 | 68.4 → 73.2 | 2 → 1 | 5.5 → 6.0 | 3.2 → 3.3 |
| Six fast travels | 3 | 117.8 → 98.7 | 122.7 → 104.1 | 8 → 7 | 7.7 → 7.8 | 4.6 → 4.6 |

### Performance

| Route | Runs per build | Worst frame work | Longest gap | Gaps over 33 ms | p95 work | Median work |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| First ride | 2 | 16.1 → 16.1 | 37.9 → 25.4 | 1 → 0 | 5.4 → 5.8 | 3.2 → 3.5 |
| Bike through Old Dhaka | 2 | 68.1 → 14.9 | 69.0 → 26.2 | 3 → 0 | 5.2 → 5.3 | 3.2 → 3.2 |
| Shahbag on foot † | 4 | 5.8 → 6.1 | 25.6 → 21.9 | 0 → 0 | 4.1 → 4.3 | 3.2 → 3.4 |
| NSU in rain at night † | 4 | 43.0 → 10.2 | 43.8 → 21.6 | 1 → 0 | 4.2 → 5.1 | 2.8 → 2.8 |

### Ultra

| Route | Runs per build | Worst frame work | Longest gap | Gaps over 33 ms | p95 work | Median work |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Bike through Old Dhaka | 2 | 59.7 → 15.1 | 60.2 → 22.2 | 3 → 0 | 7.5 → 8.2 | 5.2 → 5.0 |
| Shahbag on foot | 2 | 40.7 → 7.6 | 41.4 → 23.9 | 1 → 0 | 5.2 → 4.9 | 4.2 → 3.8 |
| NSU in rain at night | 2 | 62.2 → 10.8 | 63.0 → 18.9 | 2 → 0 | 4.8 → 5.9 | 4.2 → 3.9 |

### High, second pass on the same page

| Route | Runs per build | Worst frame work | Longest gap | Gaps over 33 ms | p95 work | Median work |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Bike through Old Dhaka | 2 | 9.1 → 12.0 | 23.3 → 22.9 | 0 → 0 | 6.7 → 6.2 | 5.0 → 4.5 |
| Shahbag on foot | 2 | 6.0 → 5.8 | 24.3 → 28.0 | 0 → 0 | 4.4 → 4.2 | 3.8 → 3.6 |

### Performance, second pass on the same page

| Route | Runs per build | Worst frame work | Longest gap | Gaps over 33 ms | p95 work | Median work |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Shahbag on foot † | 2 | 6.1 → 5.7 | 25.8 → 19.6 | 0 → 0 | 4.1 → 4.6 | 2.8 → 2.9 |
| NSU in rain at night † | 2 | 5.7 → 5.3 | 22.9 → 26.1 | 0 → 0 | 3.8 → 4.3 | 2.8 → 2.9 |

### Performance on a page like a small phone (390×844, processor slowed four times)

| Route | Runs per build | Worst frame work | Longest gap | Gaps over 33 ms | p95 work | Median work |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| First ride | 3 | 54.9 → 55.3 | 156.0 → 71.8 | 17 → 20 | 21.5 → 22.7 | 12.3 → 12.2 |
| Bike through Old Dhaka | 3 | 183.8 → 54.7 | 188.9 → 65.3 | 14 → 14 | 20.8 → 21.4 | 12.8 → 13.2 |
| Shahbag on foot | 3 | 30.0 → 21.3 | 33.3 → 25.0 | 0 → 0 | 15.4 → 15.4 | 12.1 → 12.0 |
| NSU in rain at night † | 3 | 133.9 → 34.8 | 137.2 → 38.0 | 1 → 1 | 10.1 → 15.1 | 8.3 → 8.7 |

On High, the six ordinary routes had 11 gaps over 33 ms and now have none. GPU time, draws and triangles are the same within the spread.

What it costs, and what still misses 60 fps:

- The work is spread out, not gone. Where much is prepared, p95 rises by up to 1.2 ms, and by 5 ms on the slowed page at NSU.
- On Performance about 0.5 ms of p95 and 0.1 to 0.2 ms of the median remain, even on a second pass, when nothing is left to prepare. Switching off either the campus wait or the build queue removes it. The reason is not known. High shows no such rise at Shahbag and on the bike.
- A fast travel still stops for 70 to 105 ms behind the closing map, much as in 0.20. At NSU the second stop right after it is gone.
- The page like a small phone misses 60 fps in both versions. Its stops over 100 ms are less than half as long, but the first ride has a few more gaps just over 33 ms, 17 → 20, because one long stop became several short ones.
- Up to six traffic shaders are linked before a short visit needs them.

## Left out

- A Web Worker for bodies. It would copy the builders and the art to a second thread for work that now fits in the frame.
- The jump frame of fast travel. The new district is put together behind the closing map. Spreading that out would show a half-built street.
- Skipping matrix updates for still objects. One pass costs 0.4 ms, but hundreds of places move objects directly, and missing one would freeze it on screen.
- Leaving frames that are already full alone. Tried on the slowed page, it did not reduce the late frames.
- Simpler models, shorter shadows, fewer people or lower resolution. They change the picture.

## Reproduce

Serve a clean copy of the reference and the candidate on two ports. Avoid other GPU work during timing runs. Results go to the ignored `tmp/performance`.

```sh
npm test
node scripts/perf-shapes.mjs
node scripts/perf-compare.mjs http://127.0.0.1:5521 http://127.0.0.1:5520 High start,ride 3
node scripts/perf-stills.mjs http://127.0.0.1:5521/ http://127.0.0.1:5520/ High
node scripts/perf-tour.mjs http://127.0.0.1:5520/
node scripts/perf-soak.mjs http://127.0.0.1:5520/ 10
node scripts/perf-trace.mjs http://127.0.0.1:5520/ High ride
```

Give the same address twice to see how much a measurement moves by itself. `WARM=1` measures a second pass on the same page. `TOUCH=3 SIZE=390x844 THROTTLE=4` imitates a small phone in Chrome. It does not replace one. `perf-shapes` prints one digest for 156 meshes, which must equal the reference's.

## Next validation

Play ten minutes on a real Android phone and an iPhone. Safari and mobile drivers link shaders in their own way, and heat changes speed. Watch the first ride, the first close face and the first visit to North South University, then memory after several districts.
