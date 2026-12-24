# DHAKA 1212 · Old Dhaka engine comparison

**Recommendation for v0.11.0** · Keep the website and desktop builds intact while evaluating a native desktop version. Both renderers approached the 60 Hz cap on the same street. This experiment supports a second native test with moving traffic before a decision on the full game. Unreal Engine 5.9.0 compiled both the editor module and Mac Development game target with Xcode 27.3 on the reference M1 Pro. The report includes a native comparison only when a packaged run passes the checks below.

Open `index.html` in the extracted bundle to compare the current game in Chrome and packaged Electron. A paired release also includes full-size Unreal captures, raw frame times and the tea shop walkthrough. The report works offline. All commands below start in the repository root or in the extracted folder containing `experiments`. Keep the folder structure intact.

## What we measured

The reference is game revision `c1f37a6` on an Apple M1 Pro with 16 GB memory. Daylight, High, 1600 × 900, English subtitles and Bangla voice playback with the application output muted. Two runs per platform in Chrome, Electron, Electron, Chrome order. Each starts on foot in Tatibazar, walks, pans, uses map travel to standardize the tea shop entrance, goes inside and asks Haji Karim for local news. The script checks the rendering buffer, frame draws and voice events. The results exclude startup and transitions.

| Current game | Average fps | Median interval | 95th percentile |
| --- | ---: | ---: | ---: |
| Chrome | 60.0 | 16.7 ms | 17.3 ms |
| Packaged Electron | 60.0 | 16.7 ms | 17.2 ms |

Across 5,579 frame intervals, both reached the 60 Hz display limit. This is evidence for smooth pacing on this short route. It cannot tell us which runtime has more capacity to handle additional traffic or how players on other machines will fare.

Two additional passes per platform at Ultra, 2880 × 1620, gave 47.0 fps in Chrome and 45.1 fps in Electron across the outdoor view, walk and camera sweep. Both averaged 60.0 fps inside. The Electron street view alone varied from 25.4 to 51.6 fps between passes. Treat differences between builds with caution. Ultra renders 3.24 times as many output pixels here. It also changes shadow updates and antialiasing. The report includes a separate Chrome test that keeps Ultra selected and reduces the output buffer to 1600 × 900 using 1× device scale.

### Play the native prototype

Open the local Apple silicon `DhakaCompare.app` to walk around Tatibazar. The development build is ad hoc signed, for local testing only. The project is separate from the public game. The outdoor walk grid covers 60 × 60 metres and resolves positions every 10 cm. The interior uses simple bounds. Only the tea shop is interactive. The street crowd and vehicles are stationary.

| Action | Control |
| --- | --- |
| Walk to the shop | Hold W+A from the start until the gold E prompt appears, about four seconds |
| Look around | Mouse or arrow keys |
| Enter | E at the marked door |
| Talk | Walk forward for a second and press E |
| Buy a ৳20 milk tea | Press E again |
| Return outside | Q to step back, Q again to leave |
| Reset to the street | R |
| Quit | Escape |
| Run the camera test | Left Shift+B |

Haji Karim uses the game's own 41-bone rig. The exporter samples the shop's idle and serving motions and drives the jaw, lips and tongue with the existing two Bangla recordings. It stores 30 poses per second and four joint weights per vertex. Unreal interpolates the poses, skins one close-up actor on the CPU and updates the mesh while the room is visible. The baked actor is masked in play mode. The benchmark keeps the original still pose. A street full of CPU-skinned close-ups would need a different approach. Measure standard Unreal skeletal meshes with levels of detail for larger crowds.

### Separate rendering test

| M1 Pro · 1600 × 900 · same static route | Intervals | Mean fps | 95th percentile | Longest interval |
| --- | ---: | ---: | ---: | ---: |
| Three.js in Chrome | 1,082 | 60.00 | 17.40 ms | 18.30 ms |
| Packaged Unreal 5.9.0 | 1,080 | 60.00 | 16.74 ms | 16.88 ms |
| Same Unreal package, second pass | 1,079 | 59.91 | 16.73 ms | 32.32 ms |

All three runs approached the display cap. The second Unreal pass had one interval close to two frames at 60 Hz. The separate interactive test passed 14 checks on the same app, including two voices and 874 changes to the live character mesh. It provides no frame-rate measurement. These results leave the cost of driving and busy crowds open.

The same two static scenes, camera poses, vertical fields of view and light directions go to Three.js and Unreal. A street view and full turn take five seconds each. The tea house interior and shopkeeper close-up take four seconds each. Each phase gets three seconds of warm-up. Screenshots are taken during warm-up. The camera starts at the same point in both renderers. The street and pan therefore share an initial frame.

| Export | Triangles | Material slots | Packed images |
| --- | ---: | ---: | ---: |
| Tatibazar | 536,017 | 37 | 13 |
| Haji Tea House | 176,022 | 22 | 13 |

Both GLBs passed reload checks in Blender and Three.js. Unreal removed 15,650 zero-area triangles on import and retained 696,389 triangles. The importer rebuilds vertex colours, textures and material slots. Repeat imports preserve the preceding generated assets under `Unreal/Saved/CompareImports`. People, shopkeeper and vehicles are frozen in the export. No HUD, conversations, voice playback, AI, driving or crowd simulation runs during this test. Differences in lighting, shadows, antialiasing and exposure are expected. Chrome uses animation frame timestamps and Unreal uses wall time between controller ticks. Compare pacing, dropped frames and appearance. Neither reports GPU time directly. Inspect shadows, Bangla signs, faces, the red bike and shop glass at matched viewpoints before accepting a result.

## Run the prepared comparison on Apple silicon

Use Node 24, Python 3 and Clang with C++20 support. The prepared path uses only Node built-ins. The archive includes both GLBs, measurements and the prepared game data. The engine and Apple's tools require separate installation.

```sh
node experiments/old-dhaka/run.mjs --prepared --prepare-only
node --test experiments/old-dhaka/*.test.mjs
node experiments/old-dhaka/compare.mjs
node experiments/old-dhaka/run.mjs --check
```

The first command checks geometry, file hashes and the exact walking logic used by the controller. The C++ test reaches the shop, speaks to the seller, buys tea, leaves, checks insufficient funds and resets at 20, 30, 60 and 120 Hz. This works without Unreal. The check command exits with status 2 if a native dependency is missing.

1. Install stable Unreal Engine 5.9 through [Epic Games Launcher](https://dev.epicgames.com/documentation/en-us/unreal-engine/install-unreal-engine). For a custom install, set `UE_ROOT` to the version folder containing `Engine`.
2. Open full Xcode once, finish setup and install the [Metal Toolchain](https://developer.apple.com/documentation/xcode/downloading-and-installing-additional-xcode-components). Set `DEVELOPER_DIR` to the app's `Contents/Developer` folder if needed. The runner leaves global Xcode selection unchanged.
3. Run the packaged comparison in a foreground desktop session. Keep the window visible and leave its size unchanged.

```sh
node experiments/old-dhaka/run.mjs --prepared
node experiments/old-dhaka/run.mjs --prepared --rerun --play
```

The first command builds the editor target, imports the two models and reconstructs materials in the dedicated project, saves `/Game/Compare/Dhaka`, builds a Mac Development package and runs the timed camera route. It writes `unreal.csv`, screenshot requests, `run.json` and `comparison.html` under `tmp/compare12/native/<run>/`. Check the four PNGs before drawing conclusions. The report is generated only after valid frame data is available. Use `--import` to force a new import in this disposable project. Use `--editor` for an early preview under `tmp/compare12/editor`. Editor timings are for troubleshooting only.

The second command opens the walk described above. The runner uses the self-contained app in `Unreal/Saved/StagedBuilds/Mac`. It verifies its signature, executable, runtime library and game packs. On macOS, the sandbox creates output inside its own Documents folder. The runner copies the requested images, CSV and test result into the matching run folder.

The Metal SM5 setting skips eager startup compilation of unused global shader variants. Four 1,024-thread animation kernels request 48 KiB per thread group on the M1 Pro, above its 32 KiB limit. This setting leaves material precaching enabled. First use can still hitch. The warmed timings do not represent cold start.

### Test an existing package

Use `--import-only` to stop after the Unreal Editor import. Use `--rerun` after a full build to repeat the timing test without another cook. The runner checks the project configuration, source, assets and executable against the previous build.

```sh
node experiments/old-dhaka/run.mjs --prepared --rerun --smoke
```

The separate smoke test measures changes to the animated mesh and exercises the running controller, camera, HUD, scene changes and shop purchase over a scripted walk. It uses the audio mixer with muted output. It checks for two distinct voice components consuming the original dialogue samples. It also tries to buy tea with insufficient funds. Inspect the six images and `smoke.json` in `tmp/compare12/smoke/<run>/`. This run contributes no frame timings.

### Capture the native walkthrough

With FFmpeg and FFprobe on the path, run the following after packaging.

```sh
node experiments/old-dhaka/run.mjs --prepared --rerun --reel
```

The game replays the walk through the controller and renders 450 PNGs in the app container. The encoder puts the original Bangla lines at 7 and 10 seconds in `release/DHAKA-1212-Unreal-walkthrough.mp4`. The 15-second result runs at 30 fps on a fixed timeline. Use the separate CSV runs for performance comparisons. The recording is a scripted in-engine replay.

## Refresh from a full checkout

These commands require the game source, installed npm dependencies, Chrome and ffmpeg. From a clean checkout use `npm ci`. The first command builds the game and packages Electron for Mac. It updates local files under `dist` and `release`.

```sh
npm run mac
node experiments/old-dhaka/measure-web.mjs both 2
node experiments/old-dhaka/measure-web.mjs both 2 tmp/compare12/ultra Ultra
node experiments/old-dhaka/measure-web.mjs chrome 2 tmp/compare12/control Ultra 1x
node experiments/old-dhaka/report-web.mjs
node experiments/old-dhaka/run.mjs --export --prepare-only
node experiments/old-dhaka/export/verify.mjs
node experiments/old-dhaka/measure-static.mjs
node experiments/old-dhaka/bundle.mjs
```

Use `node experiments/old-dhaka/run.mjs --refresh` to take a fresh static Chrome measurement on the same machine just before the native run. The default command reuses an existing capture when the GLBs, metadata, route, CSV and images match. The bundled Chrome data is specific to the reference Mac. A different computer needs its own Chrome run to make a fair speed comparison. Generated content, local saves and executables stay out of version control. By default, the ZIP contains the original baseline and test inputs. To include an actual packaged run, set `DHAKA_NATIVE_RUN` to the run folder printed by the runner and regenerate both the HTML and ZIP. The report verifies the build category, input hashes, importer identity, timestamps, scene durations, CSV files and PNG dimensions.

```sh
export DHAKA_NATIVE_RUN=tmp/compare12/native/REPLACE_WITH_RUN_ID
export DHAKA_REPEAT_RUN=tmp/compare12/native/REPLACE_WITH_SECOND_RUN_ID
export DHAKA_SMOKE_RUN=tmp/compare12/smoke/REPLACE_WITH_SMOKE_ID
node experiments/old-dhaka/report-web.mjs
node experiments/old-dhaka/bundle.mjs
```

## How to decide

- Compare the same camera track on the same machine twice. First check geometry, orientation, shadows and sound in interactive mode. Reject stale, incomplete or incorrectly sized runs. Look for a visible improvement and consistent frame pacing. At 60 fps the budget is 16.7 ms per frame. Inspect frames above 33.33 ms and 50 ms individually.
- The close-up talking character works in the shop. Next test a moving vehicle and active pedestrians on that same street before expanding the city. Include memory, startup, package size and sustained play on a representative Windows PC. Smooth performance on a static turn cannot establish those results.
- The current game has 179 source modules. 73 import Three.js directly and 59 use browser APIs, with some overlap. Its map, 270 shop locations, 484,379 building footprints, dialogue and art can inform both versions. Driving, collision, NPC schedules, animation, audio triggers, interface and saves would require integration work. Avoid committing the entire roadmap to a rewrite until that work is costed.
- This Mac is at [Epic's 16 GB minimum](https://dev.epicgames.com/documentation/en-us/unreal-engine/macos-development-requirements-for-unreal-engine). The reference settings use conventional geometry and shadows, with Lumen disabled to isolate the renderer. Test the higher quality lighting path separately. Epic lists Nanite and Virtual Shadow Maps on M2 and newer Macs. A comparison here cannot settle their value on other hardware.
- Keep instant browser play as a separate requirement. [Epic's UE 5.9 release notes](https://dev.epicgames.com/documentation/unreal-engine/unreal-engine-5-9-release-notes) describe browser support through WebAssembly and WebGPU as experimental. Verify downloads, startup time, browser compatibility and mobile controls before considering any website change.

Map data © OpenStreetMap contributors. Retain the notices in `public/dhaka`, `public/humans` and `public/licenses` with the exported models. The ZIP includes credits and SHA256SUMS.
