# DHAKA 1212 · Shahjalal and the railway · 0.14

Choose **Explore Dhaka** in the Web or Electron game. **M** opens the map. Look in the **Airport & railway** group, choose a destination and select **Fast travel**. You arrive on foot facing the entrance.

## A trip through Dhaka

1. Start at **Shahjalal · Terminal 3**. Cross the taxi lane. Walk through the centre sliding doors. The transport desk is on the left and the flight desk is on the right. Walk straight up the escalators to the aircraft gallery. Press **E** by the windows to take a photo.
2. Use **G → Transport** to take the free shuttle to **Biman Bandar station**. You can also call the same shuttle with **E** at the arrivals kerb. Try **C** to look down the aisle or out of the window.
3. Walk past the Biman Bandar ticket counters to the platform. Press **E**, then choose **Kamalapur**. The local goes through **Cantonment**, **Banani** and **Tejgaon**. The whole trip costs ৳30. The ticket is charged once on boarding. **C** cycles through four views. **Q** exits at the next intermediate station on your ticket. **E** finishes the trip at your selected destination. Getting off early does not refund the difference.
4. Walk out under Kamalapur’s vaulted roof. **E** at the local desk or platform opens connections. The other ticket desk serves the existing Cox’s Bazar Express. You can also choose one of 30 city districts and take a **নগর সংযোগ / City Link** feeder bus for ৳30.
5. For a specific street, shop or landmark, set a pin with **M** and close the map with **M**. In **G → Transport**, select **Ride to** followed by your destination. The bus follows the street graph to the nearest connected road. Arrival at a named building places you at the visitor entrance. Finish your current activity and lose any wanted level before boarding.

## Other places to explore

| Place | What to try |
| --- | --- |
| Terminal 1 and Terminal 2 | Use the separate Canopy 1 and Canopy 2 entrances. Walk between them through the shared hall. Take either staircase to departures. |
| Arrivals canopies | Stand at the rail at Canopy 1 or 2 around 21:00 and watch families meet. Read the board, ask at the information desk, help with a heavy trolley, or park in a bay and hold up a name board. Terminal 3 has two arrivals a day, at 18:05 and 18:35. |
| Airport mosque | Explore the prayer hall and upper gallery. Press E near the centre of the hall to rest for ten in-game minutes. |
| Flyover | From an airport stop, choose **G → Transport → Drive the Terminal 3 flyover**. Follow the rising road in the loaner sedan. Brake with Space, exit with F and cross the signed footbridge into the upper hall. |
| Ticket counters | A flight to Cox’s Bazar costs ৳380. The long-distance train from Kamalapur costs ৳165. Press R in Cox’s Bazar to return. |
| Biman Bandar station | Get tea beside the hall, visit the counters and watch the waiting train from behind the yellow line. |
| Railway transfers | The three intermediate stations have compact playable ticket pavilions. Board in either direction or change to a feeder bus. |

## Reference and scope

The art is built from original geometry. Public photographs and mapped alignments informed the exteriors, station halls and approaches. Hall layouts, pedestrian links, the central fountain, some road connections and the landscape are interpretations at playable scale. The aircraft, baggage and background airport traffic are scenery. Passenger journeys include a moving vehicle and a choice of views. The airport has no aircraft piloting, security procedures or live flight feed.

- [JICA’s opening report](https://www.jica.go.jp/english/information/press/2026/20261217_11.html) describes the initial opening of Terminal 3. The [approach study](https://openjicareport.jica.go.jp/pdf/12289211.pdf), [terminal exterior](https://thefinancialexpress.com.bd/home/biman-takes-on-ground-handling-at-dhaka-airports-third-terminal) and [check-in photographs](https://www.observerbd.com/news/440459) informed the flyover, roof and hall. The game lets you use the public halls independently of the real operational rollout.
- [HSIA’s terminal guide](https://www.hsia.gov.bd/content-details/5/Terminals) and [passenger FAQ](https://www.hsia.gov.bd/faq-us) informed the two older entrances. [Airport mosque photographs](https://prayersconnect.com/mosques/5006654-hazrat-shahjalal-airport-jame-masjid-dhaka-dhaka-division-bangladesh) informed the dome, minaret and interior.
- [Biman Bandar frontage](https://commons.wikimedia.org/wiki/File:Dhaka_Biman_Bandar_railway_station_in_2021.02.jpg), [Kamalapur interior](https://commons.wikimedia.org/wiki/File:Inside_architecture_of_Kamalapur_railway_station.jpg) and the [Institute of Architects Bangladesh heritage list](https://beautifulbangladesh.gov.bd/frontend/assets/pdf/IABs_List_of_Modern_Heritage_Sites_123837360278634060.pdf#page=17) informed the station designs.
- [CAAB’s airport shuttle announcement](https://www.bssnews.net/others/403660) inspired the free shuttle. The local combines stops on the [Narsingdi service](https://www.bssnews.net/news/257455) and [Joydebpur service](https://www.bssnews.net/news/230683). The airport loop, City Link, stopping pattern, fares and timing are game rules. The flat city model simplifies rail and expressway crossings.
- The street and rail data use the existing [OpenStreetMap attribution and licence](../public/dhaka/NOTICE.txt). No third-party photos or videos are embedded.

## Verification

Run `npm test` for the geometry, access, route, fare and traffic checks. Run `npm run dev -- --port 5361` and then `node scripts/gateway-check.mjs` in another terminal to test the controls in Chrome. A built site can be checked by passing its game URL as the argument. For a packaged Apple silicon build, run `node scripts/gateway-check.mjs mac`. The test uses a disposable profile and writes captures under `tmp/gateway`.
