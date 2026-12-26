# 0.19 · Finding your way in Dhaka

## Try a trip

Open the map with **M** or the Map button. Search for **NSU**, **North South University** or **নর্থ সাউথ বিশ্ববিদ্যালয়**. Use the arrow keys and Enter or tap a result. Try **রোড ১১ বনানী** for a numbered street, or **tea Mirpur** to narrow a common shop name to one district. An empty search shows nearby places. Escape dismisses the results before it closes the map.

The list shows straight-line distances. Choose a place to see the route distance and the amber line. Close the map to go there yourself. On the Old Dhaka start, the first turn towards NSU is right onto English Road. The sign counts down to **Right now** or **এখন ডানে**. The pin and route header show the distance left for the whole journey. A missing street name leaves the direction and distance visible. Untranslated names keep their original spelling.

Change vehicles or get out to recalculate. A sustained wrong turn briefly shows **Rerouted** or **পথ বদলেছে**. A blocked route can reopen without clearing the destination. In a job the map keeps the agreed pin and disables fast travel. At the kerb the arrival sign follows the pickup or delivery radius. Use the interaction prompt to board or drop off a passenger. Scheduled services and races keep their own paths.

## How directions work

- The player calls `city.route(from, to, {mode})`. Bikes, CNGs and cars use `car`, pedal rickshaws and cycles use `rickshaw`, and walking uses `foot`. Existing two-argument calls, including fare quotes, keep their original behaviour.
- A* uses the traffic simulation’s direction estimates and measures opposing travel on both partial and full streets. A second search tries a fully aligned route within 1.5 times the first route’s street cost. A complete ban on opposing travel would trap all departures from Banani and Kawran Bazar.
- Flood, hartal and construction closures exclude streets in every mode. Walkers and pedal vehicles skip motorways between ordinary street pins. If either pin is already on a motorway, its links have a high cost so the route can reach an exit. Three isolated links off July 36 Expressway have no ordinary street connection for walking or pedalling.
- Guidance follows a short section of the remaining line about six times per second. A new pin, trip mode, closure, recovery or large position jump invalidates the route. Three consecutive samples outside the corridor, or a gap over 32 m, can trigger a new search. The reroute signal lasts 2.7 seconds with an eight-second cooldown. Merely passing a stop across a median preserves the loop if the rider carries on.
- Set `g.target` and `g.waypoint` to the same marker with `x, z, name`, optional `bn` and its existing ownership flags. Set `g.pathTime = 0` on a change. Transit pins keep `transit: true`. Alap activity pins keep `alap: true, activity: true` so free-roam arrival logic leaves the marker intact. Clear only the pin owned by the job.
- Read `g.nav?.next` for a cue or null. A cue has `turn` (left, right, straight, uturn or arrive), `metres` and `street: {bn,en}`. The booleans `g.nav.offRoute` and `g.nav.blocked` describe the current trip. These fields are transient. Navigation never settles a fare, changes a saved promise or calls dialogue. A straight route may have no turns at all.

## Open-network audit

Each of the 30 district spawns is the origin of 29 trips. Counts measure agreement with traffic inferred from named parallel streets in this game. No traffic-law data or vehicle physics enter this comparison.

| Metric | Original | Car | Rickshaw | Walking |
| --- | ---: | ---: | ---: | ---: |
| Reachable trips | 870 | 870 | 870 | 870 |
| Trips against traffic on a full segment | 801 | 38 | 40 | — |
| Trips against traffic including partial endpoints | 808 | 73 | 75 | — |
| Opposing full segments traversed | 19,383 | 50 | 68 | — |
| Median length relative to original | 1.000 | 1.059 | 1.053 | 1.000 |
| Trips over 1.5 times original | — | 21 | 13 | 0 |
| Trips over twice original | — | 0 | 0 | 0 |

Farmgate to Kawran Bazar is the largest relative driving detour, from 1,386 m to 2,735 m. In a separate centreline replay, all 870 trips in each mode reached arrival without a spurious reroute. Queues, other vehicles and roadworks can still affect a real drive.

## Regular passenger trips

Each stop in `src/fare-people.js` pairs a lane point with a kerb on the left. Pinning a regular in Alap stores the lane coordinates alongside `kerb`, `regular` and `transit: true`. On foot, the map and HUD lead to the passenger’s current position when available, falling back to the kerb. Face them within 3 m to talk. In a vehicle, follow the pin to the lane and stop within 10.5 m of the person. After boarding, the paid drop uses the 11 m radius around the destination lane point.

| Passenger | Vehicle | Pickup | Drop-off | Route |
| --- | --- | --- | --- | ---: |
| Jalil | Rickshaw | Tatibazar | Sadarghat | 911 m |
| Oishi | Rickshaw | New Market | DU Library | 1,053 m |
| Oishi | Rickshaw | Bashundhara D Block | Opposite NSU gate | 1,008 m |
| Rowshan | Rickshaw | Alia Madrasa | Lalbagh | 1,074 m |
| Shefali | CNG | Dhaka Medical | Chawk Bazar | 1,436 m |
| Kuddus | CNG | Kawran Bazar | Indira Road | 1,695 m |
| Gias | CNG | Kamalapur | Motijheel | 1,254 m |

Both of Oishi’s rides run straight. Rowshan’s green arrow offers a route through Polashi, about 78 m longer than the amber line. Kuddus’s ride travels 79 m against inferred flow, down from 149 m with the original router. The two short links are on Kazi Nazrul Islam Avenue and Green Road. Avoiding both would more than double his trip. The other six routes follow inferred flow throughout.

`node --test test/fare-people.test.js test/navigation-kerb.test.js` checks pickups and replays the seven paid routes in steps of at most one metre. Across 8,510 positions, guidance stayed available, with no blocked routes or reroutes. The replay checks the arrival sign against the drop-off radius and distances against the fare data. The [fare walk](passengers.md) covers live traffic, boarding, payment and a reload on Jalil’s route.

## Reproduce

From the repository root with dependencies installed, run the following checks.

```sh
npm test
npm run build
for mode in car rickshaw foot; do
  MODE=$mode node scripts/navigation-closures.mjs
  MODE=$mode node scripts/navigation-audit.mjs ./scripts/navigation-routing.mjs
  MODE=$mode node scripts/navigation-replay.mjs
done
```

Run `npm run dev -- --port 5492 --strictPort` in another terminal. The browser scripts use disposable Chrome profiles. The guidance script injects a closure and a missed turn in its own page. The invitation, service and airport scripts exercise public controls.

```sh
export CITY_URL=http://127.0.0.1:5492/
node scripts/navigation-search.mjs
node scripts/navigation-guidance.mjs
node scripts/first-invitation-check.mjs
node scripts/dhaka-driving-check.mjs
node scripts/service-check.mjs "$CITY_URL"
node scripts/gateway-check.mjs "$CITY_URL"
```
