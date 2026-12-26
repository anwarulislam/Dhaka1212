# Driving in Dhaka

Choose **Explore Dhaka** and try the motorcycle in Tatibazar. Tap **W** to inch past a parked vehicle. Hold it to pull away. In a queue, watch the driver ahead and leave room for a pedestrian to step out from behind a bus.

| Control | What to expect |
| --- | --- |
| W and Shift | W accelerates progressively. Hold Shift with W for a quicker start. |
| A and D | Tap for a small correction or hold to turn. A bus needs more room than a CNG. |
| S | Brake to a stop. Hold for another 0.3 seconds to reverse, or release and press again. |
| Space | Brake immediately and stay stopped. |
| H | Sound the horn or ring the bell on a bicycle or pedal rickshaw. A driver ahead may edge left if there's room. |

On touchscreens, use **Horn** or **Bell** while driving. **Stop** applies the brake. The new handling applies to motorcycles, CNGs, pedal rickshaws, sedans and buses in free roam. Rally handling stays separate.

## What to watch for

- At **Farmgate**, watch how motorcycles and CNGs use different gaps beside slower traffic. Drivers recheck the space as they move and hold their position if it closes. This behaviour draws on [observations of lateral gaps and vehicle positions in Dhaka](https://research.manchester.ac.uk/files/88225433/urbansci_03_00041.pdf#page=13).
- At **Shahbag** and **Mirpur**, look for drivers waiting back from a junction to leave space for turning vehicles. Consecutive short links through a divided road can share priority. A traffic officer's signal still applies.
- Watch the passenger side of a bus on a busy road. A person near the kerb can trigger a short stop between scheduled stops. Doors stay closed until the bus stops. The game models the delay and the queue without animating a passenger boarding. [UNB's photographs at Technical](https://unb.com.bd/category/Bangladesh/unregulated-bus-halts-add-to-dhakas-traffic-woes/159613) informed these stops.
- Pedestrians check approaching vehicles, sometimes raise a hand, and reassess gaps partway across. Drivers can sound a warning when closing on someone or stuck in a queue. Nearby conversations and the quiet period suppress these warnings.

The street graph lacks one-way tags. The game infers divided roads from nearby parallel sections with matching names and keeps scheduled bus routes intact. A missed pair or a fixed route can still put a vehicle on the wrong side.

## Repeat the comparison

With dependencies and Chrome installed, run these commands from the project root. Each pair uses the same seed, locations and hours. The first command in each pair loads the previous revision without changing the checkout. Results go to `tmp/dhaka-traffic-lab/`.

```sh
node scripts/dhaka-traffic-lab.mjs --ref=e8c1d0c
node scripts/dhaka-traffic-lab.mjs
node scripts/dhaka-traffic-lab.mjs --ref=e8c1d0c --quality=Performance
node scripts/dhaka-traffic-lab.mjs --quality=Performance
node scripts/dhaka-traffic-lab.mjs --ref=e8c1d0c --road-shift --hours=8
node scripts/dhaka-traffic-lab.mjs --road-shift --hours=8
node scripts/dhaka-traffic-lab.mjs --ref=e8c1d0c --road-shift --hours=8 --places=4,11,16,19,22,24
node scripts/dhaka-traffic-lab.mjs --road-shift --hours=8 --places=4,11,16,19,22,24
```

For a separate keyboard check, start the game locally and use its URL in `CITY_URL=http://127.0.0.1:1480/ node scripts/dhaka-driving-check.mjs`. This exercises the garage, throttle, steering, horn control and emergency stop across all five vehicles.

### Results

Each quality setting covers Old Dhaka, Farmgate, Shahbag and Mirpur at 08:00 and 23:00. Each run lasts 40 seconds at 30 simulation steps per second with a stationary motorcycle. The figures include active traffic behind the camera. A long stop counts only the time beyond eight continuous seconds below 0.3 m/s, excluding open-door boarding. Percentages are weighted by vehicle time.

| Measurement | High before | High after | Performance before | Performance after |
| --- | ---: | ---: | ---: | ---: |
| Time in long stops | 9.8% | 2.8% | 9.5% | 3.0% |
| Time moving at least 1 m/s | 80.4% | 89.1% | 81.8% | 90.6% |
| Junction entries | 161 | 176 | 95 | 128 |
| Mean active vehicles within 50 m | 5.84 | 5.23 | 4.32 | 3.24 |
| Motorcycle and CNG passes | 46 | 42 | 29 | 26 |

On High, morning long stops fell from 22.4% to 5.1% in Shahbag and from 13.9% to 2.5% in Mirpur. They rose from 1.5% to 2.2% in morning Farmgate and from 5.4% to 6.6% in late-night Mirpur. Fewer vehicles stayed close to the rider on average, particularly on Performance.

Ten additional morning runs included traffic officers and temporary lane closures. Across all 26 updated runs, the checks recorded no active vehicle overlaps, pedestrian centres inside vehicles or buses moving faster than 0.05 m/s with doors open. The sample covers specific simulated routes and excludes rendering. It cannot establish collision rates during player driving or frame rates on phones.
