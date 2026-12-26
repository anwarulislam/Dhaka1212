# Shops and the fruit route

## Find a keeper

Press **M**, select a district, then choose a destination under **Walk-in shops**. Fast travel puts you by the door. Dismount with **F** if you drove there. Press **E** at a closed shutter to wait for opening. Press **E** at an open door to go inside. Press **E** again to approach the keeper.

Use **WASD** to walk, the arrow keys to turn or **Q** and **R** to approach the display bays. The trays have their own price tags. If a product runs out, **Wait for delivery** advances the calendar. If the delivery comes after closing time, return when the branch reopens. Press **Esc** to put down a sample or end a conversation. Walk to the exit and press **E**, or press **Esc** again.

The table lists the nine flagships. Other districts have the same services under [different names](shop-identities.md). Look for the Bangla and English sign above each entrance.

| Flagship | What to try |
| --- | --- |
| Haji Tea House | Ask for a discount under **Talk**. Use **Grocery basket** to combine up to five pieces of fruit. |
| Prince of Wales Bakery | Open **Build a bouquet** and choose any three stems. Offer the wrapped flowers to a local at a campus or landmark. A neighbour accepts one gift or snack per game day. |
| Pathak Shamabesh | Open **Reading table**, read a story and buy it or trade a different copy for it. Reread your copy in **G → Shoulder bag**. |
| Byte Bazaar | Use **Test or resell** to check the patrol scanner or dash camera. Sell a device back for 55% of its catalogue price if the branch has cash and space. |
| Mirpur Motors | Park your vehicle by the door. Request a wash, service, tyres or a different finish. |
| Rong Tailors | Step into the fitting room, try on clothes or ask for another dye. |
| Ibn Sina Pharmacy | Ask for care, stock a first aid kit or buy saline. |
| Iron Club | Buy wraps, train or have a shake. |
| Hotel Melody | Pay for a room and choose the time to leave. |

## Follow a mango

1. Open **G → City guide → Kawran Bazar · Wholesale fruit**. Follow the marker to the back left table and press **E**. Choose ripe mangoes. Select **Weigh again** for two or three, bargain, then pack your order. The shoulder bag holds eight items.
2. In **City guide**, visit **Town Hall Market · Fruit stall**. At the back right table, sell a ripe mango for ৳24. Watch the crate refill. If you sold the last one in your bag, you can buy a mango here.
3. Visit **Shahi Paratha · Juice counter** in the guide. Sell a ripe mango at the back counter. Each sale adds one serving to the menu. The kitchen pays ৳48 when it has fewer than two glasses left, otherwise ৳40. It accepts up to six servings in total if its till can cover them.
4. Return to a table, sit and order mango juice. The bill settles when you finish. A cancelled meal leaves stock, cash and health unchanged.

Each address has its own delivery schedule, remaining stock and till. Deliveries arrive every two in-game hours at walk-in shops and every three at the fruit stands and dining rooms. The clock advances on the street. A conversation freezes the offer. Customers also buy while you walk around the shop. The shoulder bag, purchases and stock changes are part of your local save.

## Door audit

| Coverage | Walk-in doors | Open at midnight | With display bays |
| --- | ---: | ---: | ---: |
| Old Dhaka | 9 | 3 | 7 |
| Airport | 9 | 2 | 7 |
| Remaining 28 districts | 252 | 62 | 196 |
| All 30 districts | 270 | 67 | 210 |

All 270 mapped branches have a staffed counter and exit. The nine flagships, all pharmacies and all hotels stay open around the clock. Other branches post hours. Friday breaks, hartals and holiday trading affect the schedule. Four counter arrangements share the same nine interior designs. Keepers have individual names and share a library of portraits and voice recordings.

New Market is a separate shopping arcade with its own counters. Street stalls and the 14 restaurants also have separate interactions. These do not count towards the 270. Unmarked building textures, decorative shelf stock and painted shop signs outside the destination list are scenery.

## Repeat the checks

Run `node --test test/branches.test.js test/shop-identities.test.js test/shop-economy.test.js test/shop-interior.test.js` to check the paths from the street, opening rules, counter and exit routes, stock, save and reload, gifts and exchanges. For the ten-stop visit and payment tour, start the local dev server and pass its URL to `node scripts/branches.mjs`. Add `electron` after the URL for the same tour in the local Electron runtime. The tests use fresh profiles.
