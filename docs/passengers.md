# মামা, যাবেন? · Regular passengers (0.19 handoff)

Design only, checked against `28bed24`. `src/transit.js` already has bargaining, boarding, comfort and tips. Regulars add memory, real destinations and consequences.

## Six regulars

One game hour is two real minutes, so each window lasts four hours. Distances use today's router between valid kerbs; times assume 5.5 m/s (rickshaw) or 11 m/s (CNG) and no traffic.

| Regular | Window, vehicle | Journey | What they test | What they remember |
|---|---|---|---|---|
| **Jalil জলিল**, retired launch master | 14–18, rickshaw | Tatibazar → Sadarghat, 969 m, 176 s | Pace: reach the ghat within 230 s | Miss the launch and he is at the ghat next day, bundle under his head |
| **Oishi ঐশী**, debater | 15–19, rickshaw | New Market → DU Library, 1,053 m, 191 s | Your argument | The ৳10 story below |
| **Rowshan রওশন**, retired teacher | 10–14, rickshaw | Alia → Lalbagh, 1,074 m, 195 s, or her way by Polashi, 1,147 m | Her route or the map's, chosen by steering | Follow her and she tells the lane's story; ignore her twice and she stops offering |
| **Shefali শেফালী**, night-shift ward aide | 06–10, CNG | DMC → Chawk, 1,430 m, 130 s | Comfort of 85 or more lets her sleep | Wake her twice and she skips you for two days |
| **Kuddus কুদ্দুস**, vegetable trader | 05–09, CNG | Kawran Bazar → Indira Road, 1,656 m, 151 s | Whether you charge extra in rain | He charges you back next trip, or sends another trader |
| **Gias গিয়াস**, new to Dhaka | 08–12, CNG | Kamalapur → Motijheel, 1,254 m, 114 s | He offers ৳300 for a ৳128 trip | Take it and he asks for the difference back; be fair and he becomes a commuter |

Jalil's kerb is 12 m from the default spawn and a new world opens at 14:30, so players meet him first.

### Route anchors

All values are `x,z` in metres. **Road** anchors are lane points beside the kerb and were the exact inputs to `city.route(start,end)`, so use them to compare routers. **Kerb** points are where the passenger stands and steps down. Do not route from them.

| Trip | Road start | Road end | Kerb start | Kerb end | Route m | Divided m | Wrong-way m |
|---|---|---|---|---|---|---|---|
| Jalil | 852.18,5270.58 | 951.09,6001.54 | 855.43,5270.37 | 953.21,5998.07 | 968.7 | 0 | 0 |
| Oishi | -1642.30,3078.25 | -605.17,2990.84 | -1642.55,3073.39 | -603.28,2986.35 | 1052.8 | 909 | 3 |
| Rowshan | -578.91,4115.81 | -1222.98,4469.36 | -579.79,4118.94 | -1223.38,4473.40 | 1073.9 | 0 | 0 |
| Shefali | -136.28,3755.76 | -409.58,4892.75 | -132.58,3752.60 | -406.36,4893.16 | 1429.5 | 76 | 76 |
| Kuddus | -578.28,844.92 | -1145.56,304.14 | -579.07,848.07 | -1148.81,303.90 | 1656.4 | 916 | 149 |
| Gias | 2589.68,3123.99 | 2406.99,3773.85 | 2595.36,3123.99 | 2403.02,3772.96 | 1254.0 | 693 | 0 |
| NSU final, optional | 3639.34,-6117.50 | 2649.09,-6024.44 | 3639.61,-6114.26 | 2649.38,-6021.20 | 997.9 | 0 | 0 |

Divided and wrong-way metres use the direction inferred by `carriageways(city)`. Rowshan's 1,147 m alternative is two routes joined at the road nearest `-1136,4209` (Polashi Road). It was measured from road centres, where the map route is 1,070 m, so compare it with that figure.

## Opening slice: Oishi's ten taka

**1. New Market.** "মামা, লাইব্রেরি যাবেন? ষাট টাকা দিব।" / "To the library, mama? I'll give you sixty." Alap's tariff says ৳70.
- Take ৳60: "দশ টাকা বাকি থাকল।" / "I owe you ten." `owed=10`
- Hold at ৳70: she walks towards another rickshaw. Roll alongside and stop to win her back at ৳60, or let her go until tomorrow.

**2. On the road.** "প্রস্তাব: মূল সড়কে রিকশা নিষিদ্ধ হোক। আমি পক্ষে।" / "The motion: ban rickshaws from main roads. I'm for it."

**3. At the gate, before paying.** "আপনি হলে কী বলতেন?" / "What would you say?"
- "গলির ভিতরে বাস ঢোকে?" / "Can a bus get down a lane?"
- "বন্ধ করলে আমরা খাব কী?" / "Ban us, and what do we eat?"
- "আমার গাড়িতে তেল লাগে না।" / "Mine burns no fuel."

**4. Next afternoon, same gate.** "টসে বিপক্ষে পড়ছিলাম। আপনার কথাটাই বলছি।" / "The toss put me on the other side. I used your line." The first two lines win: "জিতছি! এই নেন আপনার দশ টাকা।" / "We won! Here's your ten taka." Fuel loses to "আর জ্যাম?" / "And the jam?", but she still pays.
- Take it, ask for tea instead, or "ফাইনালের জন্য রাখেন" / "Keep it for the final."

Keeping it opens an **optional** NSU final: Bashundhara D Block → NSU, 998 m, 181 s. The main gate is DU because NSU is about 11 km from the default spawn.

## Finding them

- **On foot:** a `src/foot-talk.js` host (`near`, `prompt`, `dialogue`, `marker`), modelled on `src/meetups.js`.
- **In a vehicle:** `hail()` marks them. Within 11 m and below 1.25 m/s, `transit.prompt()` offers E and opens the existing fare cards. The wrong vehicle gets a polite refusal.
- **By phone:** Alap lists met regulars with next time, place and pin.

No new keys. Digits 1–3 switch character while driving, so players choose when stopped, or by steering.

## One fare engine

- A regular is a passenger **source** for the existing `transit.js` job, not a new job type. Strangers keep `quoteFare` and the `fare-accept/ask/decline` cards.
- Alap's bike, CNG and rickshaw shifts call `g.transit?.` at their current pay. `para-world.js` keeps sedan, airport, food, beat and buses.
- `deliver()` becomes the only place that records these fares. Today it skips `ledger.fares`.

## State and old saves

```js
ledger.regulars={v:1,people:{oishi:{met,bond,trips,owed,step,line,due,missed,last}}}
```

- `readRegulars(raw)` in `newLedger` keeps known IDs and clamped integers. Old saves get defaults; slot version stays 1. Older builds drop the field when they save.
- `met` is a three-character bitmask. `due`, `missed` and `last` are absolute game minutes.
- Ride progress is written only at drop-off, and conversations when they end. Autosave runs mid-ride, so a reload returns the promise to due.
- The calendar can move on load. Unshifted, a promise two days away lapsed after a nine-day gap in my check. The `resumeStories` hook below shifts every `due`, `missed` and `last`.

## Interface

- Set `g.waypoint=g.target={x,z,name,bn,transit:true}` and `g.pathTime=0`; Alap pins use `alap:true`.
- Call `city.route(from,to,{mode})`; today's build ignores the third argument.
- Read `g.nav?.offRoute`, otherwise compare position with Rowshan's stored route.
- `g.transit.service` titles the mission. Escape names in `objective`, which is inserted as HTML.

## Ownership

**Mine:** `src/transit.js`, `src/transit-{routes,compete,art}.js`, `src/para-{life,world}.js`, `src/alap.js`, new `{src,test,scripts}/fare-*`, this file, and one hook each in `src/foot-talk.js` and `src/story-clock.js`. Old tests stay unchanged. **Codex:** `game.js`, `city.js`, `city-map.*`, `hud.js`, search, routing and aliases. README, package and release files wait for integration.

**My two hooks, confirmed by Codex as exclusively mine for the build. Not applied yet:**
1. `src/foot-talk.js:25`: register the host by adding `g.regulars` to `hosts`.
2. `src/story-clock.js:20`: call `shiftRegulars(ledger.regulars,days)` beside `shiftLane` and `shiftMeeting`.

## Tests

- Every kerb is valid, off the road and clear of shop doors; every journey routes both with and without `mode`.
- Old, corrupt and future saves load; calendar moves of 0, +9 and −3 days keep promises.
- Oishi: accept, walk-away and win-back; three lines; three endings; a missed callback; a mid-ride reload.
- ৳10 is paid once. One drop adds one fare. Cancel, crash and hospital add none.
- Alap shifts and strangers pay what they pay today.

## Risks

- **Pay:** strangers pay about ৳330 for a trip Alap prices at ৳70. Regulars stay near ৳70, where ৳10 matters, so their reward must be the story and new customers.
- **Reading while driving:** new lines are text only. Use one short line at a time and nothing essential in motion.
- **Wrong-way roads:** Kuddus's trip has 149 m against inferred traffic, Shefali's 76 m. Recheck on Codex's router.
- **Not checked:** walking bodies at each kerb, clashes with street events, and frame rate.

## Build order

1. `fare-state.js`, migration and date tests.
2. `fare-people.js`: cast, windows, kerbs, journeys.
3. Regular source in `transit.js`, then Oishi end to end. **Play it before going on.**
4. Walk-away and win-back, then Alap delegation.
5. Jalil and Gias, then Shefali, Kuddus and Rowshan.
6. Merge navigation, full tests, browser and phone checks.
