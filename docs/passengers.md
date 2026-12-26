# মামা, যাবেন? · Regular passengers

Six people in Dhaka who remember how you drove, what you charged and what you said. They ride on the existing fare engine in `src/transit.js`; strangers, Alap shifts, buses and trains work and pay as before.

## Player guide

**Find somebody.** Alap (P) → Messages → Regular passengers lists Jalil and Oishi from the start. The others appear when a passenger mentions them, or when you find them on the street. Each entry has a place, hours, a pin and, on foot, "Rest until then". A tag appears over anyone waiting within 64 m of your vehicle, or 46 m on foot.

**Agree a fare.** Stop within 10 m of the kerb, or walk up, and press E or tap the button. With the wrong vehicle, or none, you can fetch a loaned one. Saying no has consequences; "Not now" has none.

**Drive.** They talk one short line at a time, and only while you move. Hard braking, crashes and speeding cost comfort. Stop in the ring and press E to say goodbye: the fare is paid when that talk ends, once.

**Cancel** from Activities (G). Nothing is paid or remembered, and the passenger is back at the kerb about 45 seconds later.

### The six

One game hour is two real minutes.

| Who | Hours, vehicle | Journey | Your choice | What follows |
|---|---|---|---|---|
| **Jalil জলিল**, retired launch master | 14–18, rickshaw | Tatibazar → Sadarghat | ৳66, or ৳80 only if he makes his launch | Made it: he brings you a hilsa two days later. Missed it: he sleeps on the ghat and is there the next afternoon |
| **Oishi ঐশী**, debater | 15–19, rickshaw | New Market → DU Library | Take ৳60 or hold at ৳70; then your best argument | The next afternoon at the library: your line, and ৳10. Keep it for the final and she asks for a ride to NSU |
| **Rowshan রওশন**, retired teacher | 10–14, rickshaw | Alia Madrasa → Lalbagh, ৳72 | Follow her arrow by Polashi, or your map | Three times her way earns a stamped certificate. Ignore her twice and she stops asking until you ask her |
| **Shefali শেফালী**, night ward aide | 06–10, CNG | Dhaka Medical → Chawk Bazar, ৳142 | Drive gently enough for her to sleep | Below 50% comfort she wakes. Twice in a row and she takes other CNGs until the third day. Look after her and she dresses your injury |
| **Kuddus কুদ্দুস**, vegetable trader | 05–09, CNG | Kawran Bazar → Indira Road | ৳160, or ৳40 extra for the sacks (৳60 in rain) | Fair: he sends Moti and his onions. Extra: he takes it off the next fare unless you return it |
| **Gias গিয়াস**, new to Dhaka | 08–12, CNG | Kamalapur → Motijheel | He offers ৳300 for a ৳128 trip | Fair: his mother's pitha. Overcharged: he finds out. Return it, or lose him |

### Oishi in ten minutes

1. New world, tell Jui "later" or drive away. Alap → Regular passengers → pin Oishi. Be at New Market in a rickshaw after 15:00.
2. "Seventy. Not a taka less": she walks to another rickshaw. Stop beside her within about 35 seconds and take ৳60, or let her go.
3. At the library, answer "What would you say?". ৳60 is paid and Alap shows the ৳10 she owes.
4. Alap → Rest until then → walk or drive to the library gate. "A bus down a lane" and "what do we eat" win the debate; the other answers lose. She pays either way.
5. "Keep it for the final": the next afternoon she waits at Bashundhara D Block. That ride pays ৳67 and the same ৳10.

Miss the meeting once and she waits another day. Miss it twice and the ৳10 arrives by phone.

### Repeatable checks

```sh
node --test test/fare-*.test.js
node scripts/fare-walk.mjs http://127.0.0.1:5491/        # needs a dev server
node scripts/fare-walk.mjs http://127.0.0.1:5491/ touch  # phone size, taps, Bangla
```

The walk plays a new world in real time with real input: Jui first, then Jalil from the phone to the ghat, payment and a page reload. It takes about five minutes.

## How it works

| File | Job |
|---|---|
| `src/fare-state.js` | Saved memory, promises, old saves, calendar shifts |
| `src/fare-people.js` | Cast, hours, kerbs, journeys |
| `src/fare-story.js` | Every line and choice in both languages. No drawing or driving |
| `src/fare-props.js` | Bundles, sacks, trunk, certificate |
| `src/fare-regulars.js` | Bodies, boarding, captions, the rival rickshaw, payment |
| `src/fare-phone.js` | The Alap page |

**Save.** `ledger.regulars={v:1,heard,people:{id:{met,bond,trips,owed,debt,step,line,due,missed,last}}}`. Old saves load with six strangers and lose nothing. A ride is written only when its last talk ends, so a reload mid-ride costs only the ride. `due`, `missed` and `last` move with the calendar.

**Fixed at the handshake.** The fare never changes with the route. Only Jalil has a deadline: at least 140 game minutes (4 min 40 s), and longer if `city.route` is longer. Kuddus has none. Rowshan's way is judged by the streets you really pass, not by the map line.

**Navigation.** Pins and rides set `g.waypoint=g.target={x,z,name,bn,transit:true}` with `g.pathTime=0`. Routes are asked for with `city.route(a,b,{mode})`; today's router ignores the mode. `g.nav` is not needed.

**Hooks outside `fare-*`.** `transit.js` (job states `alight` and `talk`), `transit-art.js` (`seatPassenger`), `alap.js` (the page), `para-life.js` (load), `foot-talk.js` (host) and `story-clock.js` (`shiftRegulars`).

### Route anchors

`x,z` in metres. **Road** anchors are the inputs to `city.route`; **kerb** points are where people stand. Jalil's pickup and Shefali's stop have moved since the design: he was too close to Jui, and a spice stall blocked the view of her.

| Trip | Road start | Road end | Kerb start | Kerb end | Route m | Divided m | Wrong-way m |
|---|---|---|---|---|---|---|---|
| Jalil (moved) | 855.96,5328.46 | 951.09,6001.54 | 859.21,5328.24 | 953.21,5998.07 | 910.7 | 0 | 0 |
| Oishi | -1642.30,3078.25 | -605.17,2990.84 | -1642.55,3073.39 | -603.28,2986.35 | 1052.8 | 909 | 3 |
| Rowshan | -578.91,4115.81 | -1222.98,4469.36 | -579.79,4118.94 | -1223.38,4473.40 | 1073.9 | 0 | 0 |
| Shefali (end moved) | -136.28,3755.76 | -410.09,4896.72 | -132.58,3752.60 | -406.87,4897.13 | 1433.5 | 76 | 76 |
| Kuddus | -578.28,844.92 | -1145.56,304.14 | -579.07,848.07 | -1148.81,303.90 | 1656.4 | 916 | 149 |
| Gias | 2589.68,3123.99 | 2406.99,3773.85 | 2595.36,3123.99 | 2403.02,3772.96 | 1254.0 | 693 | 0 |
| NSU final | 3639.34,-6117.50 | 2649.09,-6024.44 | 3639.61,-6114.26 | 2649.38,-6021.20 | 997.9 | 0 | 0 |

Rowshan's way passes `-1135.8,4208.9` (Polashi).

## Known limits

- New lines are text only. No recordings were made.
- Payment happens without the goodbye talk if police are chasing you at the stop.
- Kuddus and Shefali cross roads whose inferred direction is against you on today's router. Check them again with the new one.
- The rival rickshaw is staged for this scene. It drives away out of sight and is not part of traffic.
