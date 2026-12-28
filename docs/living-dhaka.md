# DHAKA 1212 · Living Dhaka · 0.12

This build adds free-roam systems to the browser and Electron game. Choose **Explore Dhaka**. New profiles start with ৳500. An existing free-roam save retains its cash, perks, garage and properties. The browser and desktop app each have their own local save.

## A first evening in Dhaka

1. Leave the starting bike with **F**. Walk up to someone and press **E**. Say hello, save their contact, then open **P → বার্তা / Messages**. Play the voice note or send ৳25 for tea. Come back another day or help the person to build trust.
2. Try **P → ব্যবসা / Businesses → Tea stall**. Pay ৳310 for a stall with eight portions. Leave the menu so the clock runs. During trading hours, a game hour takes two real minutes. Come back to collect revenue, check the current supplier price and buy stock. Wages and expenses come out of sales.
3. Check **P → ২৪ ঘণ্টা / News** for the local event and set a route. Press **M** to see the map. Walk or take a **চলো / Rides** trip. Hired rides follow streets and let you get off with **E**. The driver takes the vehicle back.
4. For a quicker tour, use **M → Kamalapur Railway Station → Fast travel** and head toward the platform ticket desk. An express, a coach at Bashundhara City and flights from the airport lead to Sugandha Point. Fares and timetables are fictional. **R** returns you to Dhaka.
5. Find **Jamuna Future Park** on the map and use the escalator or lift to reach the upper floor. At **Rabindra Sarobar**, watch for the winter pitha and badminton activity. **Settings → Festival** lets you preview special dates.
6. **P → খেলা / Games** opens Para Club. Try three-a-side football, boxing, six-ball pool, three-red snooker, Ludo sprint or a fuchka contest. The first win in each game pays a daily prize. **G** still opens activities, transport, tours, challenges and the existing cricket and carrom games.

## Controls

| Input | In play |
| --- | --- |
| P | Open or close Alap. Escape goes back one screen. |
| C, drag, Q | Cycle views, aim the camera and look back. First person is on foot. Cockpit is in a vehicle. |
| E, F | Interact or board and leave vehicles. E ends a passenger trip. |
| O, U, I, Y, N | Sedan doors, boot, bonnet, windows and headlights. Park before opening panels. |
| W + X | Lift the bike’s front wheel once moving. The phone keeps your longest wheelie. |
| J, K | Strike, guard or release a hold. |
| Double-tap A or D | Sidestep. |
| X on foot | Grab someone within reach. Press again to shove. |
| Z on foot | Pick up and throw the street cricket ball. Retrieve it where it lands. |
| Y on foot | Sit near one of 51 campus and hospital bench positions. Y or E stands up. |
| L, F, Enter | Open photo mode, cycle filters and save the frame. Ask for a joint photo in a street conversation. |
| P → Camera | Take a self-portrait or record up to 15 seconds of silent WebM gameplay. Video requires browser capture support. |

## What the simulation remembers

- **People.** Street contacts have an occupation, routine, trust and a memory of help or insults. Apologise in person. Friends can grant an introduction once a day. **B** uses a connection to request help. Repeat purchases and incidents outside the door can change shopkeeper discounts.
- **Work.** Alap offers four passenger jobs, food delivery, a bus route and neighbourhood patrol. Bring the vehicle shown. Stop at the pickup and press **E** at each marker. Trip duration and damage affect the rating. End an active route from the phone before fast travel. Paid food orders have no cancellation refund.
- **Property and money.** Deposit and withdraw cash, rent the rooftop room, buy property, collect rent, trade vehicles or manage seven types of business. The garage and homes also appear in **G**. Forced arrest can impound an owned car. **P → Garage** pays the release charge. Visit **My kit** for treatment after hospital recovery.
- **Streets.** A worker estimates the schedules of 2,880 background residents across 30 districts, with a synchronous fallback. Nearby pedestrians and traffic remain separate, bounded render pools. Local demand, route control and reputations affect crowds and fares. The map uses the existing Dhaka street graph. Detailed neighbourhood models stream near the player.

## Play with a friend on a local network

Use two devices on the same trusted network. Both players open **P → Messages → Play with a friend**. The host creates an invitation, the second player pastes it and creates an answer, and the host pastes the answer and connects. Exchange these codes privately. They may include local network addresses. Close Alap on both devices to resume play and stream positions. Pin a friend’s last reported location through the same menu.

This opt-in preview shares character, position, heading, vehicle type and speed through a WebRTC data channel. Updated peers also see the current garment, dye, hair and sleeve embroidery. Older peers show default outfits. Each player keeps a private wardrobe, wallet and save. During a lift the passenger sees nearby traffic from the driver's game. There is no public lobby, relay, microphone, camera or cloud save. Poses expire after six seconds of inactivity. Pauses, private interiors and remote trips can hide the other player. Disconnect in the link menu or return to the main menu.

## Wishlist coverage and remaining work

The numbers refer to the 120-item free-roam wishlist. A row groups related requests. It does not indicate that every item in the range is complete.

| Items | Playable or implemented | Still open |
| --- | --- | --- |
| 1–10 | Retargeted CMU walk and run arm curves, procedural leg motion, ground probes, weather-reactive clothing, close-up variation, full-body first person, cockpit gauges, mirrors, headlights, damage layers and seasonal lighting | Scanned people, full-body performance capture, physically simulated clothing and vehicle deformation. Mirrors share a low-resolution rear view. |
| 11–24 | Added Gulshan 1, Bashundhara R/A, Sarobar, Uttara, Town Hall, Kebab Alley, Motijheel, the airport, two malls, Kamalapur, Farmgate footbridge, a heritage courtyard and a compressed Cox’s Bazar waterfront | Many streets still use procedural architecture. Locations are adaptations. The coast is a discrete visit with scheduled travel. A continuous intercity highway and building-by-building survey remain open. |
| 25–34 | Persistent encounters, greetings, favours, reactions, shop history, ambient exchanges, voice notes and selfies using the existing Bangla recordings | A full life history for every passer-by, romance, new regional voice casts and open-ended conversations. |
| 35–48 | Cricket-ball throwing, grapples, evasion, partial physical knockdowns, benches, handheld items, eating poses, panel controls, passenger rides, new interiors and vertical circulation | Swimming and diving, general object pickup, unrestricted climbing, full-body ragdolls and deeper home routines. |
| 49–58 | All ten requested app categories are represented in Alap. Banking, purchases, deliveries, routes, photo and contact choices affect the game. | Messages and calls use authored choices. Video is silent. The in-game feed stays on the device. |
| 59–74 | Six Para Club games, wheelie records, winter badminton and seasonal micro-activities alongside existing outings | Full cricket seasons, an eleven-player football match, expanded fishing, pigeon keeping, a wedding sandbox, camping and long-form tournaments. |
| 75–90 | Seven quick shifts, seven managed businesses, banking, leases and secondhand vehicle sales alongside existing careers | Businesses use inventory and hourly accounting. On-site staff simulation, livestock husbandry and a complete supply chain remain open. |
| 91–100 | Witness and patrol systems, speed checks, impound recovery, injuries, contacts, local incident reporting and rival influence | Rival control is simulated by district. Full faction AI, detailed custody interiors and longer investigations remain open. |
| 101–110 | Calendar events, manual festival presets, market tasks, relief work, monsoon and hartal routing, winter light, power cuts and cricket celebrations | Larger crowds and additional authored ceremonies. |
| 111–120 | Streaming distances by quality, GLB export, procedural physics and IK, a population worker, persistent saves and two-player LAN preview | Both platforms use WebGL 2. WebGPU, a general-purpose physics engine, a separate desktop render pipeline and server-authoritative multiplayer remain future work. |

## Reproducing the checks

Run `npm ci`, `npm test` and `npm run build`. Start `npm run preview -- --port 5255` and run `node scripts/living-city.mjs` for the public-controls playthrough. Run `node scripts/pair-play.mjs` for two isolated local Chromium sessions. These checks require Chrome. After `npm run mac`, use `node scripts/living-city.mjs mac` for the packaged Apple Silicon build. See the main README for other desktop and site build commands.

For an editable landmark, run `node scripts/export-landmark.mjs --list`, then `node scripts/export-landmark.mjs jamuna tmp/jamuna.glb --verify`. Verification uses Blender. Units are metres. Geometry, instances and sign metadata transfer. Interactive behaviours and custom shader effects stay in the runtime.

[A tour of the campus, the metro and the districts](living-dhaka-tour.md) · [Animation sources and credits](../public/humans/CREDITS.txt) · [Map data credits](../public/dhaka/NOTICE.txt) · [Earlier free-roam guide](free-roam.md)
