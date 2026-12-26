# মামা, যাবেন? · Regular passengers in 0.19

Six people remember how you drove, what you charged and what you said. The regulars share the fare system with short shifts in **G → Transport**. You meet them in the street.

## Your first ride

1. Start **Explore Dhaka** in Tatibazar. At 14:30, Jalil is already waiting. Step off the bike with **F**, talk to Jui with **E** and choose **In a minute**. You can also ride away from her invitation.
2. Press **P** or tap **Alap**, then choose **Messages → Regular passengers → Retired launch master**. Select the Tatibazar → Sadarghat trip. **Shifts** also has a link to the list.
3. Follow the amber line. On foot, face Jalil and get within a few steps. In a vehicle, stop beside him. Press **E** or tap the prompt. If you need a rickshaw, choose **Wait, I’ll bring a rickshaw**.
4. Take the guaranteed ৳66 or try for ৳80. On the wager, you get nothing if Jalil misses his launch. Watch the departure time above the [turn sign](navigation.md). Even if you take a wrong turn, the price stays the same.
5. Stop in the ring at Sadarghat and press **E** to let him out. This is when the game checks the deadline. Jalil can take his time getting down. Payment happens once, at the end of the conversation.

Open Alap again to see when he’ll return. New contacts appear as passengers mention them or you meet them in the street. If **Rest until then** appears, step out of the vehicle and finish any active job before using it. Rest advances the clock for everyone, including people you promised to meet. One game hour takes two real minutes.

**Cancel a ride** with **G → Cancel activity**. You receive no fare. The passenger can return to the pickup after about 45 seconds if still on shift. **Not now** lets you leave the initial conversation. Turning down a price outright may change what happens on the next visit.

## Who waits where

Hours are local game time. Fares below exclude tips. Smooth driving can add up to 10% for Jalil, Rowshan, Shefali and Kuddus. Hard braking, collisions and speeding can reduce comfort.

| Passenger | Hours | First ride | What they remember |
|---|---|---|---|
| **Jalil জলিল**, retired launch master | 14:00–18:00 | Rickshaw · Tatibazar → Sadarghat · ৳66 or a wager for ৳80 | Catch the launch and he brings you a hilsa two days later. Miss it and he waits at the ghat the next afternoon. |
| **Oishi ঐশী**, debater | 15:00–19:00 | Rickshaw · New Market → DU Library · ৳60 now, ৳10 later | The next afternoon she tells you how your argument went down in the debate. |
| **Rowshan রওশন**, retired teacher | 10:00–14:00 | Rickshaw · Alia Madrasa → Lalbagh · ৳72 | Follow her green arrow through Polashi three times for a certificate. Ignore it twice and she waits for you to ask about her route. |
| **Shefali শেফালী**, night ward aide | 06:00–10:00 | CNG · Dhaka Medical → Chawk Bazar · ৳142 | Below 50% comfort she wakes. Wake her twice in a row and she rides with someone else for two days. Earn her trust and she’ll dress an injury. |
| **Kuddus কুদ্দুস**, vegetable trader | 05:00–09:00 | CNG · Kawran Bazar → Indira Road · ৳160 | A fair price earns an introduction to Moti and his sacks of onions. Charge ৳40 extra, or ৳60 in rain, and Kuddus remembers the difference. |
| **Gias গিয়াস**, new to Dhaka | 08:00–12:00 | CNG · Kamalapur → Motijheel · ৳128 | He offers ৳300. An honest driver gets homemade pitha on a later visit. Overcharge him and he learns the real fare. |

## Oishi’s debate and the NSU final

1. Pin the **Debater** in Alap and meet Oishi at New Market after 15:00. Take ৳60, or insist on ৳70 and watch her head for a rival rickshaw. Stop alongside her and call her back before she boards.
2. At DU Library she asks what you would say in the debate. Pick an argument. Your wallet gains ৳60, and Alap records the ৳10 she owes.
3. Return to the library the next afternoon. The question about a bus getting down a lane and the argument about earning a living both win the debate. She honours the debt either way.
4. Take the ৳10, let her buy tea, or choose **Keep it for the final**. That last choice unlocks a ride the following afternoon from Bashundhara D Block to **Opposite NSU gate**. Drop her on the road across from the campus. The agreed ৳67 plus the original ৳10 pays ৳77.

Miss the library meeting once and she waits another day. Miss it twice and the ৳10 arrives by phone. For a separate visit inside the university, search **NSU** or **নর্থ সাউথ বিশ্ববিদ্যালয়** on the map after the fare. See the [campus guide](nsu-campus.md).

## Route anchors

The table uses coordinates in game metres, written as `x,z`. Road points mark the lane. Kerb points mark where a person stands. Route lengths come from `city.route(start, end, {mode})` on the open street network. Rickshaws use `rickshaw` and CNGs use `car`. Your actual route can vary with starting position and closures.

**Divided** counts metres on street links with an inferred traffic direction. **Opposing** counts the part travelled against that direction, including partial endpoint links. These estimates describe the traffic simulation. All seven routes avoid motorways.

| Trip | Road start | Road end | Kerb start | Kerb end | Route m | Divided m | Opposing m |
|---|---|---|---|---|---:|---:|---:|
| Jalil | 855.96,5328.46 | 951.09,6001.54 | 859.21,5328.24 | 953.21,5998.07 | 910.7 | 0.0 | 0.0 |
| Oishi | -1642.30,3078.25 | -605.17,2990.84 | -1642.55,3073.39 | -603.28,2986.35 | 1052.8 | 905.7 | 0.0 |
| Rowshan | -578.91,4115.81 | -1222.98,4469.36 | -579.79,4118.94 | -1223.38,4473.40 | 1073.9 | 0.0 | 0.0 |
| Shefali | -136.28,3755.76 | -410.09,4896.72 | -132.58,3752.60 | -406.87,4897.13 | 1436.3 | 69.4 | 0.0 |
| Kuddus | -578.28,844.92 | -1145.56,304.14 | -579.07,848.07 | -1148.81,303.90 | 1694.8 | 845.9 | 79.1 |
| Gias | 2589.68,3123.99 | 2406.99,3773.85 | 2595.36,3123.99 | 2403.02,3772.96 | 1254.0 | 689.5 | 0.0 |
| Oishi final | 3639.34,-6117.50 | 2639.13,-6023.55 | 3639.61,-6114.26 | 2639.42,-6020.31 | 1007.9 | 0.0 | 0.0 |

Rowshan’s way passes Polashi at `-1135.8,4208.9`. Routing through that point takes 684.1 m plus 467.6 m, about 78 m farther than the direct route. The game checks whether you drive within 55 m of Polashi. The green arrow marks her suggestion and the amber line remains the map route. Kuddus’s trip still includes 79.1 m against inferred flow. The [navigation guide](navigation.md) explains the tradeoff between traffic direction and long detours.

## How it works

- **Saves.** `src/fare-state.js` reads `ledger.regulars`. An older save starts with six strangers. Each person has a record of meetings, trust, trips, debts, choices and dates. `src/story-clock.js` shifts the dates when the calendar moves. Completed trips persist. Reloading mid-ride discards the unfinished fare.
- **People.** `src/fare-people.js` defines hours, appearance and stops. `src/fare-props.js` builds their belongings and Rowshan’s certificate. The rival rickshaw belongs to Oishi’s scene and leaves once out of sight.
- **Stories.** `src/fare-story.js` holds the choices and bilingual text. Regulars have no new voice recordings. `src/fare-phone.js` builds the Alap list.
- **Rides.** `src/fare-regulars.js` handles boarding, conversation, captions and return visits. `src/transit.js` owns the active job and pays it. A police pursuit at the stop can skip the goodbye dialogue. Jalil gets 140 to 300 game minutes depending on the route when he makes the offer.
- **Pins.** Phone markers carry `regular`, `kerb` and `transit: true`. Drivers follow the lane to the pickup. Walkers follow the passenger’s current position when visible or the kerb when farther away. At drop-off the route sign uses the fare’s 11 m interaction radius. The player must also slow down to interact.

## Repeatable checks

Run these commands from the repository root. Start the development server with `npm run dev` in a separate terminal for the two Chrome runs. Run one browser at a time.

```sh
node --test test/fare-*.test.js test/navigation-kerb.test.js test/regular-look.test.js
node scripts/fare-walk.mjs http://127.0.0.1:1212/
node scripts/fare-walk.mjs http://127.0.0.1:1212/ touch
```

The automated ride starts a fresh profile, defers Jui’s invitation, finds Jalil through Alap, drives to Sadarghat and checks that one payment and one trip survive a reload. Allow several minutes. The second run uses a 390 × 844 Chrome viewport, Bangla captions and taps for menus and interactions. Steering still uses keyboard input. Screenshots go to `tmp/fare/walk-desktop` and `tmp/fare/walk-touch`.

The unit tests cover cancellation, payment on closing the conversation, saved promises, missed appointments, the launch deadline, pickup geometry and the passenger models. To check a returning rider manually, finish Oishi’s first trip, reload the game and meet her the next afternoon. A wallet starting at ৳500 should read ৳560 after the trip, ৳560 after reload and ৳570 after collecting the debt.
