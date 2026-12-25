# Flights, Chaka and table service · 0.15

Open **Explore Dhaka**. Press **M**, open the destination list below the district filter, select a place, then choose **Fast travel**. Close the map with **M** to follow the route yourself. The new destinations are also marked with aircraft, bicycle and cutlery symbols.

## Learn to fly at Shahjalal

Choose **Flying club** on the map, **G → Transport**, or walk up to the flight desks outside Terminal 3. The Meghna flying club, aircraft and training runway are fictional. You can walk around the airfield before boarding with **E** or **F**. Clear any wanted level and finish active jobs first.

| Control | Meghna M12 airplane | Shalik H7 helicopter |
| --- | --- | --- |
| W / S | Add or reduce throttle. Hold W through takeoff | Fly forward or backward. Release to hover |
| A / D | Bank into a turn | Turn left or right |
| Shift / Space | Climb or descend | Lift off, climb or descend |
| C / Q | Cycle four cameras or hold rear view | Cycle four cameras or hold rear view |
| X | Request a runway approach, press again to resume manual control | Return to the helipad, press again to resume manual control |
| E / F | Exit after stopping on the ground | Exit after touchdown |
| R | Return to the stand on foot | Return to the stand on foot |

The flight display shows heading, altitude in metres, vertical speed and throttle or rotor RPM. An assist keeps the aircraft above the city and turns it back near the edge of the map. Landings are limited to the airport. The distant skyline uses simplified buildings, so detail changes with distance. Flight is a solo free-roam activity.

## Rent a চাকা bicycle

Choose **Bicycle hire** on the map or **G → Transport** for the nearest rack. Look for the green চাকা sign. Walk up to a bike and press **E** to open the Alap scanner. Check the number and price. Click Unlock or press **E** again. **Esc** cancels without paying. The phone reads the game's QR placard locally. It needs no device camera, network or real payment.

Each of the 30 racks has three numbered bikes. The rental costs ৳20 in game money. Use **W** to pedal, **Shift** to sprint, **Space** to brake, **H** to ring the bell, **N** for the lamp and **C** for the camera. Switch riders with **1**, **2** or **3**. Use **F** to dismount or remount without another payment. To return the bicycle, stop at any rack and press **E** for ৳10 back. If you leave the bike somewhere, another rack can mark it on the map.

Your wallet persists. Rentals end when you leave the free-roam session or restore a save. A snapshot saved while cycling resumes on foot.

## Sit down for coffee

Try **Dum Bari** in Old Dhaka for a printed menu or **Kopi & Co.** in Gulshan for a QR menu. There are seven venues of each kind. Each has six playable tables and a selection of eight dishes and drinks drawn from twelve recipes. Locations, names and prices are fictional.

1. Walk through the entrance until the table prompt appears. Press **E** to sit and **E** again to open the book or scanner. Confirm the scan with **E**, **Enter** or the button.
2. Click a dish or drink, or use the numbered keys. Choose up to one of each. The total appears before ordering. Press **Enter** or click **Order**.
3. Watch the server bring your order and your character eat or drink. **E** finishes early. The wallet is charged once when the meal finishes. Food restores health and drinks also give a temporary sprint boost. Press **Y** to stand.

The server uses existing Bangla recordings and facial animation. On a touch screen, tap the action prompt or use the buttons below the scene. The controls change while seated, cycling or flying. Landscape mode offers more space.

## Sunlight and road reflections

In **Settings**, choose **High** or **Ultra**, then try **Polished** under Road reflections. Choose **Daylight** to see the sheen on dry tyre tracks or **After rain** to catch sharper reflections of moving cars, buses, signs and buildings. **V** cycles the weather. The preset leaves the seasonal rainfall and flood simulation alone. Try Mirpur under the metro or Tatibazar for shadows across a narrow street.

**Natural** tones down the dry sheen, **Rain only** limits reflections to wet roads and **Off** skips them. **Exposure** sets overall brightness. The midpoint is the default. **Performance** skips live road reflections and the HDR post-processing pass. **Ultra+** is available in Electron and increases reflection resolution, ray samples and shadow resolution.

The renderer uses half-float HDR lighting and ACES tone mapping for a standard display. A reflected camera captures the street beyond the camera frame. Short rays traced through the visible depth buffer add nearby contact shadows and reflection detail. Screen edges, hidden objects and very fast motion can limit that detail. This version has no hardware ray tracing or native HDR display output.

## Repeat the checks

Run `npm test`, `npm run build` and `npm run build:site`. With a running game server, run `node scripts/sky-check.mjs http://127.0.0.1:5415/dhaka-1212/` using its actual URL. On Apple Silicon, run `node scripts/package-desktop.mjs darwin arm64 --smoke` after the build, then `node scripts/sky-check.mjs mac`. These checks start a separate profile with a fresh wallet and save gameplay screenshots in `tmp/sky`.
