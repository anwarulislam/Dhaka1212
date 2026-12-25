# DHAKA 1212 · Old Dhaka · 0.13

Web and Electron free roam. Choose **Explore Dhaka**. The original story district and Unreal experiment are separate.

## A first visit

* Start at **Tatibazar**. Press **F** to park the bike. Walk toward the silversmiths, look for the commission counter and use **E** at each step. Take the stairs to the rooftop link above the lane. **M** opens the city map.
* Open **P → Neighbourhood** to visit Lane 12, hire a cook, sign a lease, attend class or meet a friend. On a fresh ৳500 profile, start with the tea stall. Serve customers before opening a kitchen. Advanced property purchases take several shifts.
* Go to **Chawk Bazar** for the attar shop and rose sherbet. At **Sadarghat** open **G → Transport** for a launch, speedboat or a swim. Follow the orange floats, hold Space to dive through three rings, surface between dives, press E to dock. The first completion of the day pays ৳130.
* In **G → Transport** visit **Kamalapur**, then choose the express there. The ticket costs ৳165. Press C for aisle, window, exterior or passenger views, E for early arrival and R to return from Cox’s Bazar. The 52-second journey uses a loop of countryside scenery.
* **P → Saves** holds three local snapshots and a backup made just before restoring another save. Resume in the saved district with the saved character, vehicle class and progression. Money, properties, residents, businesses, damage and completed activity records are durable. Live journeys, traffic positions and the precise spot where you stood aren’t stored. Save outside activities. Browser storage is per origin and desktop storage is per profile. Clearing site data clears the slots.

## City buses

Walk to a bus sign and press **E**, or open **P → Rides → Bus routes**. Select the operator, direction and first stop. Pick a downstream destination to ride, or drive a four-stop shift with at least three stops left. Use **C** for camera views, **E** to leave a ride, or stop in the amber ring and use **E** to collect fares on duty. Press **O** for the doors of a parked bus. G → Transport also offers a nearby shift. Passenger fares, waits, operating hours, crew interactions and rewards are simulated.

| Operator | Playable section | Service reference |
| --- | --- | --- |
| রাইদা · Raida | Abdullahpur – Airport – Kuril – Pragati Sarani – Badda – Rampura – Khilgaon – Mugda – Sayedabad – Jatrabari | Requested game variant. The [published listing](https://dhakabusservice.com/bus/raida-bus-route-dhaka/) names an extended service. |
| রাইদা · Raida | Dia Bari – House Building – Kuril – Badda – Rampura – Jatrabari – Dholairpar – Postogola | [Dia Bari–Postogola listing](https://dhakabusservice.com/bus/raida-bus-route-dhaka/) |
| বলাকা · Balaka | Mill Gate – Tongi – Abdullahpur – Airport – Kuril – Banani – Mohakhali – Moghbazar – Kamalapur – Sayedabad | The playable map ends before Gazipur Chowrasta. [Balaka route](https://dhakabusroute.com/dhaka-local-bus/balaka-bus-route-and-service-details/) and [stop list](https://busmama.app/en/bus/balaka-bus) |
| ভিক্টর ক্লাসিক · Victor Classic | Kuril – Badda – Rampura – Paltan – Naya Bazar – Sadarghat | [Victor Classic route](https://dhakabusservice.com/bus/victor-classic-bus-route/) |
| বিহঙ্গ · Bihanga | Mirpur 12 – Agargaon – Farmgate – Shahbag – Gulistan – Sadarghat | [Bihanga route](https://murirtin.botbd.app/en/buses/bihanga) |
| বিআরটিসি · BRTC | Abdullahpur – Airport – Banani – Mohakhali – Mouchak – Paltan – Motijheel | One [BRTC corridor](https://busmama.app/en/route/motijheel/abdullahpur) |

These are playable interpretations. Real operators change their routes, stops and terminals. The street network is an offline, simplified, undirected OpenStreetMap graph. It flattens overlapping surfaces such as flyovers. Positions are snapped to viable kerbs and may differ by up to 230 metres from a listed stop anchor. Approaches at divided junctions can be abrupt. Ambient service buses stay on their assigned graph paths. A vehicle commandeered or bought by a player can be driven freely.

**Rebuild after changing street data** with `node scripts/compile-bus-lines.mjs`. It maps the stop anchors to continuous road chains using road class, heading and distance, then bakes direction-specific bays. Run `node --test test/service-paths.test.js` to check every path, bay and supported shift.

## Scope of the 55 items

| Items | How to see the work | Limits |
| --- | --- | --- |
| 1–2, 29–30, 35, 49–50 | Compare Rafi, Nila and Babu close up, walk, run, sit, eat, throw a punch, mount or dismount and crash a bike. The rig combines sampled motion, contact correction, finger and face motion, articulated falls and timed vehicle entry. | Selected motion curves and Blender-baked contact shading. The torso and vehicle transitions are authored. Limbs can clip in tight spaces. See [human asset credits](../public/humans/CREDITS.txt). |
| 3–6 | Compare service buses, the two left doors, seats, livery and cockpit. Check dry roads, monsoon reflections, shop lighting and contact shadows after dark. | Original geometry and materials. Quality settings control lighting cost. Vehicle improvements concentrate on buses. |
| 7–8, 26 | Tatibazar jewellery lane, courtyard, roof crossing, workshop job, Chawk attar shop and market street. | A selective reconstruction. The [silversmiths](https://www.thedailystar.net/all-that-is-gold-does-not-glitter-18971) and [heritage homes](https://www.tbsnews.net/features/panorama/fading-splendours-tales-heritage-homes-old-dhaka-782038) informed original architecture. Climbing is limited to authored surfaces and reachable ledges. |
| 9–15, 27 | Explore TSC and Curzon, Dhanmondi’s Sarobar, Gulshan, Bashundhara R/A, the airport, Kamalapur and Sadarghat. Swim, dive, board a train, or ride a launch. | Detailed buildings and landmarks represent portions of each district. Most background façades have no full interior. Swimming is limited to a marked area. |
| 16–25, 31, 33 | Observe changing shop shutters, workers’ schedules, traffic police, diversions, fare disputes, neighbourhood calls, bystander photos and carried purchases. After a major collision approach on foot, call the ambulance, collect the casualty and carry them to the marker. Check Alap News. | Residents use local home and work anchors. Speech reuses the existing recorded Bangla cast. The photo stays in the session and the headline persists locally. |
| 28, 34, 46 | Use Z to pick up and throw a cricket ball. Knock the fruit crates over with it or a vehicle. Approach on foot and press E to pay ৳35 to replace them. They also return after two game days. | Rapier loads on the first hit and simulates the crates. Vehicles and characters still use the game’s own physics. |
| 32, 36–43, 45 | Lane 12 offers a kitchen, hired staff and salaries, tea sales, branches, a building plot and rental, a used-car yard, classes and tests, social meetings, home furnishings, cooking, a shower and wedding or Eid activities. | One buildable rental lot, three short courses and three adult social contacts. Branches increase business capacity. Additional storefronts are not generated. |
| 44, 51 | Six bidirectional bus patterns, 71 named stops and 170 physical signs. The city worker simulates line demand, dwell, interval and load by direction alongside offscreen population. | Representative stops and simulated timetables. The interface falls back to the main thread when workers are unavailable. |
| 47–48, 52 | Nearby architecture and collision stream first. Shop and balcony detail fills in behind it. Electron offers Ultra+. Run `node test/render-webgpu.mjs` for an isolated backend comparison. | WebGL2 powers both builds. The WebGPU test uses stock materials and excludes production shaders and post-processing. Timings changed direction across repeated runs. |
| 53 | P → Messages → Play with a friend. Exchange the invitation and answer privately over the same LAN. The driver parks, offers a lift in the pairing screen and returns to play. The friend stands nearby on foot and presses E. C changes view and E gets off. | The driver sends visible traffic poses during shared rides. Walking, police, progression and collisions remain local. No hosted server or public matchmaking. |
| 54–55 | Use the checks below. Free roam retains the existing autosave in addition to the IndexedDB slots. | Offline snapshots have no cloud sync. |

## Reproduction

Install dependencies with `npm ci`. Run `npm test`, `npm run build` and `npm run preview -- --port 5355`. The journey checks use disposable profiles and a locally installed Chrome. Substitute `mac` for the URL after packaging on Apple Silicon.

```sh
node scripts/service-check.mjs http://127.0.0.1:5355/
node scripts/river-check.mjs http://127.0.0.1:5355/
node scripts/pair-play.mjs http://127.0.0.1:5355/
node scripts/city-benchmark.mjs http://127.0.0.1:5355/ 900 --record
```

The benchmark walks in Tatibazar and uses the public controls for passenger journeys. It measures browser frame callbacks, including phone time, streaming and camera changes. The silent capture records the 3D canvas and omits HTML overlays. The recorder requests 24 fps independently of the game. Results, screenshots and recordings are in `tmp/immersive`. Run only one benchmark per platform at once.


### Measured on the development Mac

| Run | Duration | Draw buffer | Mean frame callbacks/s | 95th percentile interval | Intervals over 100 ms |
| --- | --- | --- | --- | --- | --- |
| Chrome, High, canvas recording enabled | 901 s | 1280 × 720 | 29.83 | 33.4 ms | 8 |
| Packaged Apple Silicon Electron, High | 126 s | 1600 × 944 | 37.30 | 49.9 ms | 14 |

The recorded browser run used a mid-development build after passenger collision fixes. Later changes include moving the stop signs, adjusting kerbs, intermediate boarding, the express, additional neighbourhood details and save slots. The WebM contains 896.955 seconds of encoded video. Electron used the packaged build with no recording. The machine was under load from other work. These runs check stability and show where stalls occur. Their different conditions preclude a direct speed comparison.

A separate streaming test moved through Old Dhaka, Gulshan, Mirpur, Dhanmondi and Lalbagh, returning to Old Dhaka. The average synchronous building work at each jump fell from 77.9 ms to 11.35 ms. The total cost of loading all details stayed near 140 ms and is now spread over multiple frames. In two 1280 × 720 stock-material rendering runs, WebGL2 and WebGPU changed places. The first medians were 1.150 and 1.233 ms, respectively. The repeat measured 2.142 and 1.800 ms. These are rendering probes on a static scene.
