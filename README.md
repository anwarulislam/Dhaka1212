# DHAKA 1212

*Everybody has a price. Even the city.*

[**Play DHAKA 1212 in your browser**](https://games.anwar.bd/dhaka-1212/) · [Browse Anwar Games](https://games.anwar.bd/)

An original single-player crime game with an open map of Dhaka and a separate fictional story district. A three-way robbery has gone wrong. Rafi has a passenger’s phone, Nila has a lead, and Babu has disappeared.

## Play online

Choose **Play now** on the games page, then **Explore Dhaka** for free roam. The browser version needs WebGL 2. A keyboard and mouse give access to the full controls. Touch controls support driving, walking and fast travel. On a phone, try landscape view. Progress stays in the current browser profile.

## Download for offline play

[![Build desktop game](https://github.com/anwarulislam/Dhaka1212/actions/workflows/desktop.yml/badge.svg)](https://github.com/anwarulislam/Dhaka1212/actions/workflows/desktop.yml)

Open the [desktop builds](https://github.com/anwarulislam/Dhaka1212/actions/workflows/desktop.yml) while signed in to GitHub. Select a successful run on `main` and download the artifact for your computer. Extract the entire ZIP before opening the game.

| Computer | Download | Open |
| --- | --- | --- |
| Windows 64-bit | `DHAKA-1212-Windows-x64.zip` | `DHAKA 1212.exe` |
| Mac with Apple silicon | `DHAKA-1212-Mac-arm64.zip` | `DHAKA 1212.app` |
| Mac with Intel processor | `DHAKA-1212-Mac-x64.zip` | `DHAKA 1212.app` |

Each standalone build includes the engine, city, fonts and audio and works offline. Windows builds are unsigned. Mac builds are ad hoc signed and have no Apple notarization. Your computer may warn about the publisher or block the app. See [Development](#development) to build locally.

![Riding through Old Dhaka](preview/streets/old.jpg)

[Compare the streets, crew and garage locally](preview/Street-Comparison.html) · [View the road network](preview/Network.jpg)

## Explore Dhaka in version 0.4

Choose **Explore Dhaka** for city free roam. Press **M**, select a district and click **Fast travel**. For the three updated areas, try these routes.

| Where to start | What to look for |
| --- | --- |
| [Old Dhaka](preview/streets/old.jpg) | Start on Tatibazar and follow rickshaws past the market stalls. Look up for tangled wires, festival lights, weathered brickwork and iron balconies. Switch to night for the illuminated shopfronts. |
| [Gulshan](preview/streets/gulshan.jpg) | Take a sedan up Gulshan Avenue past planted pavements, boutiques, glazed offices and apartment terraces. Try the sunset lighting. |
| [Mirpur](preview/streets/mirpur.jpg) | Watch the trains over Begum Rokeya Sharani. On foot, turn left at the starting point and go through the cricket club gate to visit the pitch. |

The three protagonists and 11 background characters now use Blender-baked shading. The crew have individual clothing, hair, and accessories. Nearby traffic gains modeled drivers, moving wheels and extra bodywork. The updated garage includes the motorcycle, sedan, CNG, bus and cycle rickshaw.

Press **F** once, even at speed. The vehicle brakes, parks and lets you out. You can also click **Exit vehicle**. Walk with **WASD**, hold **Shift** to sprint and drag to look around. Press **F** near a parked vehicle to get in. If your ride is out of sight, click **Find a vehicle**.

Approach a pedestrian on foot and face them. When the punch prompt appears, **left-click** or press **J**. Hold **J** to chain up to three punches. Hold **K** to block. Pedestrians can fight back or flee. A hit can bring the police. Story contacts and vendors are protected.

Press **M** to open the map. Choose one of 30 destinations or click a road for a GPS route. Use the mouse wheel to zoom, drag to pan, and select **All** for the entire network. **My location** takes you back to your street. Press **M** to follow the route yourself, or select **Fast travel** when the police are off your trail. Try **Hatirjheel** to reach [Modhubag Bridge](preview/Hatirjheel-Bridge.jpg), or head north to Uttara for a long ride. Use **V** to cycle between dynamic weather, sunset, monsoon, night and daylight.

To start on foot, choose **Crew & garage → Crew**, pick Rafi, Nila or Babu, choose a starting area and select **Walk in free roam**. **Portrait view** lets you inspect faces. Drag to orbit, scroll to zoom and use the arrow keys to switch models. To drive, open the **Garage** tab, pick a vehicle and paint, then select **Drive in free roam**. Your last choice carries over to **Explore Dhaka**.

Press **L** in the street to freeze time and enter photo mode. Drag to orbit and scroll to zoom. Hold Shift while scrolling to move the camera in or out. Adjust height with **W / S**, exposure with **− / +**, and background blur with **B** on High or Ultra. Use **H** to hide the controls. **Enter** exports a PNG without the interface. **R** resets the camera. **Esc** resumes the simulation. Photo mode is unavailable during the train chase, boat run, safe dial and mission viewfinder.

## Start the story

Choose **Play story** for the six existing chapters on the smaller fictional map. Choose **Story district** to visit that same map with its side jobs unlocked. Hold **W** to ride forward, then brake with **Space** as the gold marker approaches. Stop near the tea stall on the left. Press **E** when *Talk to Nila* appears. The amber line on your map follows open roads. The floating marker shows straight-line distance.

Story progress saves at each objective. **Continue story** loads the most recent checkpoint. **Settings → Restart story** clears it after confirmation. Finishing the story opens free roam in the story district. **Explore Dhaka** and **Story district** both leave your story checkpoint intact. Browser and app saves are separate. Free-roam earnings last for the session.

## Controls

| Key | Action |
| --- | --- |
| W / S or ↑ / ↓ | Accelerate and reverse, or walk forward and backward |
| A / D | Steer or walk left and right relative to the camera |
| ← / → | Steer or turn the camera on foot |
| Space | Brake, jump on the train, or stop the safe dial |
| Shift | Boost or sprint |
| E | Talk, investigate, take a picture, or start a job |
| F | Brake and exit, or enter a nearby parked vehicle |
| J / left-click | Punch on foot. Hold J for a combo. |
| K | Hold to block on foot |
| 1 / 2 / 3 | Switch to Rafi, Nila or Babu |
| M | City map. Scroll to zoom, drag to pan when zoomed in, click to set a waypoint in free roam, and right-click to clear it. |
| P | Open the local news feed and review Nila’s photograph |
| B | Spend one connection to clear police heat |
| T / H | Change radio station or sound the horn |
| C / drag | Switch camera or look around |
| V | Change weather or return to dynamic weather |
| R | Recover on the road or leave a speedboat run |
| Q | Look back while held, or leave the safe dial |
| L | Enter or leave photo mode |
| Esc | Pause, view settings, return to the menu, or close an overlay |

## Six chapters

| Chapter | Objective |
| --- | --- |
| ভাই, ভাড়া বেশি | Meet Nila, trace the phone in Mirpur and reach Sadarghat before the launch leaves. |
| শেষ লোকাল | Board at Gazipur Textiles. Hold W and dodge or jump vents to catch the manager before he reaches the locomotive. |
| বিয়ের দাওয়াত | Get a press pass as Nila. Cross the street, dismount and turn toward the wedding arch. Press E when the viewfinder appears. |
| ঈদের আগে | Switch to Babu and get the prints across the Eid traffic jam. |
| মামা কে চেনো? | Find the fixer, then lose patrols or spend a connection. |
| পদ্মার ওপারে | Ride across the bridge as Rafi and publish the evidence on the coast. |

## Story district activities

- **Kazi Tower, Gulshan** offers a safe job. Stop the needle in the gold zone three times. Escape the police and stop at the Sadarghat hideout for ৳4,500. The zone widens during load shedding.
- **Sadarghat** has a timed speedboat run. Pass through seven gates for ৳3,000. The ferry channel and shoreline limit the course.
- **Hatirjheel** hosts an eight-checkpoint night sprint around the lake. Beat 73 seconds to earn ৳2,000.
- **Tea stalls** sell gossip and a connection for ৳15. Rafi gets extra bike speed, Nila can collect photographic evidence, and Babu loses heat faster.
- Heavy traffic impacts can draw police attention. Patrols can arrest you if they catch you at low speed. The phone feed and follower count react to events locally.
- The weather cycle includes monsoon flooding, sunset, night and blackouts. A hartal barricade can force a detour. Use the map to find alternate streets.

## City data and scope

The free-roam map uses [OpenStreetMap contributor data](https://www.openstreetmap.org/copyright) via [OpenFreeMap](https://openfreemap.org/) and [OpenMapTiles](https://openmaptiles.org/). The included street graph has 60,371 linked nodes and 64,684 road segments totaling about 3,566 km. That figure sums the lengths of the roads. The playable area spans roughly 13 by 25 km. Roads, waterways, parks and building footprints provide the layout. Buildings near the player have generated facades and shops. Street widths, intersections, road levels, traffic directions and neighborhood boundaries are approximate. Walking covers streets, bridges, pavements and the Mirpur cricket ground. The metro alignment, stations and cricket club are fictionalized. The trains and practice players are scenery. Boarding and cricket matches are unavailable.

The offline map database is distributed under ODbL 1.0. See the [notice and data files](public/dhaka/NOTICE.txt). To rebuild the database, run `node scripts/compile-dhaka.mjs` followed by `node src/city-build-compile.mjs`. This requires the source vector tiles. Rebuilding the database is optional for both development and play.

This build is a playable vertical slice with stylized 3D models, procedural scenery, arcade handling and simplified traffic. The story, races, heist and other jobs remain in the separate story district. Much of the waterfront, forest and factory scenery is decorative. The rail chase and speedboat run have dedicated courses. The three playable characters have higher-detail faces, hands, wardrobes and rigs than the background crowds. Hair, hands and clothing can clip in some poses, particularly during a sprint or when gripping handlebars. Distant traffic uses simplified geometry. The switch to detailed models can be visible. Bus passengers are illustrated on the side windows. Shop and vehicle reflections are approximate. Combat covers basic unarmed street fights. Building interiors are inaccessible. The Bangla dialogue uses generated voices. Some words, especially in Nila’s photography and police lines, have uneven pronunciation. Settings include separate voice volume and Bangla or English dialogue subtitles. The main interface is English.

## Graphics

High caps free roam at 1,600 pixels wide and the story district at 1,900. The signed Mac build averaged 23.5 to 25.3 frames per second at the three free-roam starting points on the development Mac in a short stationary test. Moving through the city can change that rate. Select Performance in Settings for a lighter workload. Ultra increases that cap to 2,880 with stronger anti-aliasing. Both use HDR lighting, reflections, contact shadows, bloom and tyre spray. Performance reduces the maximum width to 1,240 and skips the reflection and finishing passes. The garage has its own lighting and model viewer.

## Development

The source uses Three.js, WebGL 2, Vite and Electron. Node 24 and Chrome were used for development. Install dependencies with `npm ci`. Desktop builds go into `release/`. Every push runs the tests and builds all three ZIPs. GitHub Actions retains them for 30 days. The Windows and Intel Mac jobs open the packaged game and check the menu and offline assets.

The Apple silicon job normally builds on an Intel Mac and verifies the ARM64 executable, signature, offline assets and archive. To run the packaged game on an Apple silicon host as well, go to **Actions → Build desktop game → Run workflow** and enable the native Arm launch test.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Run the local game at http://127.0.0.1:1212 |
| `npm run build` | Build the static web game into `dist/` |
| `npm run preview` | Serve the production web build |
| `npm run build:site` | Assemble the games directory and the nested browser game in `arcade/build/` |
| `npm run test:site -- https://games.anwar.bd/` | Launch Chrome and check game assets, driving and vehicle exit on the live site |
| `npm run mac` | Rebuild and locally sign the Apple Silicon app. Requires macOS. |
| `npm run mac:intel` | Build the Intel Mac app on macOS. |
| `npm run windows` | Build the Windows x64 app on Windows. |
| `npm test` | Run district, metro, map connectivity, combat, handling, route, checkpoint and progression tests |
| `node scripts/free-roam.mjs` | Verify all three crew portraits and the five garage vehicles. Enter the Mirpur cricket ground on foot and test weather and photography. |
| `node scripts/districts.mjs` | Capture all three free-roam district starts. |
| `node scripts/city-mac.mjs` | Run the packaged game with an isolated profile. Check each district, take a screenshot and time 80 animation frames. |
| `node scripts/district-reel.mjs` | Record this release’s guided tour. It steps the game at 24 frames per second, captures actual rendered frames and mixes in the existing game theme using FFmpeg. |
| `node scripts/human-occlusion.mjs` | Optionally regenerate the character shadow data with Blender on the system path. The build includes the baked results. |
| `node scripts/dhaka.mjs` | Check the expanded map, travel, braking to exit, walking, re-entry and switching worlds in Chrome. |
| `node scripts/melee.mjs` | Walk up to a pedestrian, punch, follow with a combo and block in Chrome. |
| `node scripts/city-reel.mjs` | Record the walking and combat demo with the included theme. Requires FFmpeg. |
| `node scripts/playthrough.mjs` | Test the running development game in Chrome. The script drives to the first stop, runs the rooftop sequence, and jumps between distant objective locations to verify interactions, the ending and free-roam activities. |
| `node scripts/foundation.mjs` | Check the crew picker, five vehicle types, five spawns, entry and exit, photo export, map gestures and graphics modes in Chrome. |
| `node scripts/sprint.mjs` | Drive the lake race from the starting flag with automated steering and braking, then verify the payout. |
| `node scripts/inspect.mjs` | Capture city and lake scenes. Use the `garage` argument for the vehicle and portrait set. |
| `node scripts/smoke-mac.mjs` | Open the packaged app with a temporary profile and test a checkpoint, both exit controls, walking, blocking, the map, garage and PNG export. |
| `node scripts/reel.mjs` | Capture short clips from the development game and combine them with the instrumental theme. Requires FFmpeg. |

The playable build uses the audio files under `public/audio`. No cloud services are used during play.

## Games directory

The [catalog](arcade/games.mjs) drives the **All games** menu. DHAKA 1212 is the featured game. The website build gives it the base path `/dhaka-1212/`. The regular build keeps using `/` for local development and desktop packaging.

For a second game, append a catalog entry with a unique lowercase URL slug, title, genre, relative cover path, and `directory` pointing to that game’s compiled public files. Build that game with the corresponding URL prefix or relative asset paths. Its directory must contain an `index.html` and only files intended for the public site.

Run `npm run build:site` and serve the output with `python3 -m http.server 1414 --bind 127.0.0.1 --directory arcade/build`. Run `npm run test:site` in another terminal to verify it. With an authenticated Cloudflare CLI, `npm run deploy:site` rebuilds and publishes the complete directory to the custom domain in [cloudflare.config.ts](arcade/cloudflare.config.ts). Desktop builds run independently on GitHub Actions.

[Artwork and prompt](ART.md) · [Credits and asset licenses](public/licenses/credits.txt) · [Anatomical mesh credits](public/humans/CREDITS.txt)
