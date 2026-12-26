# 0.19 proposal · Finding your way in Dhaka

**Codex owns the map and player directions.** Start from `28bed24` on `feature/dhaka-navigation` in Dhaka1212-Navigation. The scripts in this worktree are experiments. The released game still uses 0.18 directions.

## First trip to build

At a stand, accept the student’s ride. Leave the pickup heading the wrong way and miss a turn. The amber line should follow the correct carriageway, the next turn should move to the next useful junction, and the destination should stay locked. At the gate the passenger prompt takes priority. On foot after the fare, search for the university by name, initials or Bangla spelling. Walking directions should let you cross back through the gate. No new key is needed.

## Evidence from the shipped street graph

Run `node scripts/navigation-audit.mjs ./scripts/navigation-probe.mjs` and `node scripts/navigation-closures.mjs` here. The latter uses a synthetic bypass to check all three closures, including endpoints, isolation and reopening. Each of the 30 district spawns is the start of 29 trips, with closures disabled. A conflict means travel against the direction used by simulated traffic on a divided road. The game *infers* directions from named parallel segments. This measures consistency with the game, not traffic law.

| Test on 870 trips | 0.18 | Trial |
| --- | ---: | ---: |
| Reachable | 870 | 870 |
| Trips against traffic on a whole segment | 801 | 29 |
| Trips against traffic including partial endpoints | 808 | 58 |
| Opposing complete segments traversed | 19,383 | 29 |

A strict ban leaves all 29 departures from each of Banani and Kawran Bazar without a route. The trial first minimizes opposing metres and then road cost. It adds 6.4% to the median paired distance ratio. Six trips more than double. Uttara to Airport jumps from 3,097 to 9,822 metres. **Do not ship the probe as is.** Review the two trapped starts, terminal approaches and all 35 trips over 1.5 times the original distance. Check the source of detours before weakening a direction. Recheck displaced starts, short trips and real turns in Chrome. The trial only compares graph paths.

## Work order

1. **Routing.** Add `city.route(from, to, {mode})` for player directions. Default and two-argument callers preserve the existing behaviour. Motorbike, CNG and sedan use `car`, pedal rickshaws use `rickshaw`, walking uses `foot`. Keep scheduled bus, railway, rally and authored paths authoritative. Query `carriageways(city)` without editing traffic inference. Handle partial first and last edges and routes on a single street. Flood, hartal and construction blocks override all direction preferences. Return no route and a useful closed-road message if isolated. Refresh on target or mode change, closure and a sustained missed turn. Avoid solving the whole path per rendered frame.
2. **Search.** Reuse map destination IDs, `#destination`, `#travel` and existing locks. Search the 30 districts, landmark names, shop names and available street labels. Rank exact matches, aliases, then prefixes and distance. Include NSU, North South University and নর্থ সাউথ বিশ্ববিদ্যালয়. Test Bangla numerals, whitespace, mixed case, duplicate shop names, keyboard, touch and a 390 px viewport. Use the available name when a translation is missing. Keep typing in the search box from moving the vehicle or opening another menu.
3. **Directions.** Derive instructions from the same route as the map and minimap. Merge tiny connector segments. Distinguish continue, turn, U-turn and arrival. Use distance to the turn, then the street or a landmark. For a left turn in 80 m, show “৮০ মিটার পরে বাঁয়ে” or “Left in 80 m”. Preserve mission instructions, points of interest and curb prompts. Clear stale turns on cancellation, fast travel, respawn, vehicle change and load. Give a short grace period for GPS drift and rerouting. A new route must not repeatedly trigger the same passenger reaction.

## Shared contract

Claude sets `g.target` and `g.waypoint` to the same object with `x, z, name`, optional `bn` and the existing `transit: true` or `alap: true` owner. The owner sets `g.pathTime = 0` and clears only its own pin. Codex reads the pin and publishes a read-only, transient value for that trip.

```js
g.nav = {
  next: {turn: 'left', metres: 80, street: {bn: '', en: ''}},
  offRoute: false
}
```

The field is optional during parallel work. `next` can be null. Turns use `left`, `right`, `straight`, `uturn` or `arrive`. No player money, save data or dialogue decisions live in navigation. No cross-branch imports. A missing cue keeps the existing passenger behaviour. Pin updates must not overwrite the fare quote, change the reward or cancel the job.

## Boundaries and integration

- Use port 5492. Codex owns `src/city.js`, `src/city-map.js`, `src/city-map.css`, `src/game.js`, `src/hud.js`, new `src/navigation*.js`, `src/place-search.js`, `test/navigation-*.test.js`, `scripts/navigation-*.mjs` and this file. Put scratch work under `tmp/navigation/`. Run `node tmp/navigation/check-scope.mjs` at each checkpoint.
- Claude owns the passenger, transit, Alap and ledger files on port 5491. Only the integrator handles README, version, lockfiles, public assets, deployment and shared test updates after both branches pass. Do not edit the other worktree.
- Run tests for vehicle and pedestrian routes, same-street closures and simulated direction traps. Recheck Lane 12, the airport, transit and races. Test both branches independently with `npm test` and `npm run build`, then repeat together in a fresh integration worktree. Drive one whole fare without fast travel, including a wrong turn, cancellation and retry. Reload a completed trip, verify its callback and confirm a single payment. Check desktop and Bangla touch controls. Keep 0.18 available until review.
