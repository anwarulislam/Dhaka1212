# Quarters of the city: buildings, kerb and sound

Outside the landmarks, a street in free roam is drawn from its plots. Twelve named zones now have houses, plots, kerb stones, street furniture and sounds of their own, so that Old Dhaka, Gulshan, Banani, Uttara and Nikunja can be told apart with every sign and every person switched off. The rest of the city is unchanged, to the last window.

Read on **27 December 2026** unless a line says otherwise.

## The zones

`src/district.js` holds them as data. `zoneAt(x,z)` gives the id at a point, or `undefined`. The first zone that holds a point wins. `districtStyle(x,z)` keeps its four answers (`old`, `gulshan`, `mirpur`, `central`) for everything that asked it before.

| Zone | Where |
| --- | --- |
| `shankhari` | Shankhari Bazar and Tati Bazar |
| `chawk` | Chawk Bazar |
| `old-lanes` | every other lane of the old town (style `old`) |
| `gulshan-avenue` | Gulshan Avenue, its two circles and the link road to Banani |
| `gulshan-residential` | the side roads of Gulshan and Baridhara |
| `banani-commercial` | Road 11 and Kamal Ataturk Avenue |
| `banani-residential` | the other roads of Banani |
| `uttara-highstreet` | both sides of the highway in Uttara, Rajlaxmi, Azampur and the avenues between the sectors |
| `uttara-sector` | the planned sectors, among them 3, 7 and 13 |
| `nikunja-1`, `nikunja-2` | the two halves of Nikunja |
| `airport-road` | the highway from Kuril to Uttara |

Outlines follow the lakes, canals and roads of the street graph (OpenStreetMap). Where one quarter ends and the next begins is our reading, no official boundary.

## What tells them apart

Counted over all plots of a zone on 27 December 2026. Storeys include the ground floor. "Front" is the median width of one house with the range of the middle 80 %.

| Zone | Houses | Storeys | Front | Ground floor | Kerb | Sound |
| --- | --- | --- | --- | --- | --- | --- |
| Shankhari | shutters behind iron balconies, painted stucco, later storeys on old ones, bricks left bare | 3–6, mostly 5 | 4.3 m (3.8–5.2) | open shops on a raised floor, benches | worn cement, two bundles of wires, spice and fruit stalls | market, bells, shell cutters' hammers, crows |
| Chawk | caged verandas, later storeys, plain cement | 3–6, mostly 5 | 4.7 m | as above, water drums and gas bottles | brick pavers, wires, stalls | the loudest market |
| Old lanes | a mix of both | 3–6 | 4.7 m | as above | as Chawk | a quieter market |
| Gulshan Avenue | glass drums, stone fins, planted slabs, all set back on a two-storey base | 10–17, mostly 13 | 10.7 m (7.5–14.5) | canopies, lobbies, a guard's box | black and white kerb, yellow tactile strip, palms, planters, bollards, no wires | heavy city traffic, cooling plants |
| Residential Gulshan | planted terraces, timber screens, window boxes, brick, a few villas | 8–14, villas 2–3 | 9.2 m | blank wall 2.3 m high, steel gate, cars under the house | red pavers, grey kerb, rain trees, clipped hedges, lamps on slim posts | birds by day, crickets and a guard's whistle by night |
| Banani commercial | glass floors with a board on each, open decks, glass strips between stone cheeks, a steel stair outside | 7–12, mostly 9 | 8.9 m (6.8–10.1) | restaurant fronts on steps with tables | black and white kerb, grey pavers with red bands, wires, bollards | cafés and traffic, late |
| Residential Banani | the older six-storey blocks and small villas | 5–7, villas 2–3 | 9.3 m | low brick wall with ironwork, a flat or cars behind it | pale slabs, big trees, a few hedges, wires | birds, pressure cookers at noon, some of Road 11 |
| Uttara high street | market blocks with stacked boards, shopping complexes with bands of blue glass | 4–13, mostly 6 | 10.2 m | shops, motorcycles before closed ones | yellow and black kerb, grey slabs, carts, tea stalls, wires | highway, market, aircraft |
| Uttara sectors | two flats to a floor behind tiled balconies with grilles | 6–7 | 8.1 m | wall 1.85 m, gate of bars, cars under the house | sand coloured pavers, a tree before each house, wires | birds, doves, aircraft, frogs after rain |
| Nikunja 1 | small houses in clean white, cream and salmon, one in three under red tiles, plants on many roofs | **2–3** | 7.4 m (5.0–9.6) | garden wall below a metre with iron on it, gate, garden | white kerb, warm pavers, trees, white lamp posts | birds, aircraft low overhead, a distant train |
| Nikunja 2 | narrow walk-ups in pale blue, cream, salmon and lilac, some with bowed balconies, a few still of bare cement and brick, unplastered sides, black tanks in pairs, green roofs | 4–7, mostly 6 | 5.5 m (4.6–7.2) | small shops, benches, motorcycles | patched cement, wires, tea stalls | kitchens, rickshaw bells, street dogs, aircraft |
| Airport Road | plain offices and flats well back from the road | 3–9 | 8.2 m | wall of four feet with creepers | black and white kerb, tactile strip, clipped hedges, tall lamps | the highway |

After dark some rooms behind the glass fronts have a lamp on, and here and there a whole office floor is still lit. A power cut puts them out and starts the generators behind the towers.

## How it works

| File | Holds |
| --- | --- |
| `src/district.js` | zones |
| `src/district-kits.js` | per zone: width and height of houses, families and their weights, paint, yard, gap. `kitPlan` divides a plot into houses, `settle` turns plots without a named shop into walled homes, `storeyLimit` tells others how high a zone may build |
| `src/district-forms.js` | the new house families. The old ones are in `city-facade-forms.js`, where `row` draws the houses of a divided plot |
| `src/district-yards.js` | walls, gates, parking, garden fronts, the raised restaurant fronts of Banani, the shop platforms of the old lanes |
| `src/district-kerbs.js` | kerb and slab colours, the row of poles, trees and stalls, the places that stay free for cycle racks. `hawkers(zone)` tells others whether anybody sells at the kerb |
| `src/district-lamps.js` | lamp posts, bollards, hedges |
| `src/district-furniture.js` | motorcycles, chairs, benches, kettles, pots, water drums |
| `src/district-sound.js` | made sounds, and which sound belongs to which site, zone and hour. `place-audio.js` mixes them |

Rules that keep saves and shops safe:

- **A zone only draws.** Everything a plot sells, who lives in it, its name and its door come from the old random sequence, which no kit touches. Kits use seeds of their own, made from the position.
- **The walking line stays free.** Walkers use the band from 1.3 m behind the kerb. Kerb rows stand before it (0.3 to 0.7 m), things at the wall behind it (up to 0.95 m from the front), and never before an open or a playable door.
- **No new textures.** All of it uses the shared atlas of 4096 × 5120 and one material. Plain render and the two lit rooms are slices of other tiles.
- **A gate looks for a gap** between the poles and trees at the kerb, because a car has to come out of it.

Sound: a site brings its own bed (campus, market, river, stadium, airport, park …). A site nobody listed sounds like the zone around it, and where there is no zone like the plain city. It never borrows the students of the campus, as every unknown site did before. Recorded loops load when they are first heard. Birds, crickets, frogs, aircraft, bells and the rest are computed from noise and tones, about a millisecond per frame, and kept (10.6 MB if a player hears every one). They follow the hour, rain, wet streets, season, Friday, Ramadan, Eid, strikes and power cuts.

## Adding one

1. **Zone.** Add `{id,name,ring:[[x,z],…]}` or `{id,name,half,line:[[x,z],…]}` to `zones`, narrow ones above wide ones. The tests then ask for an entry with the same id in the four tables below.
2. **Kit.** Copy the nearest one in `kits`. `front` is the width of one house in metres, `floors` counts storeys **above** the ground floor with weights, `fresh` runs from old to newly painted. With `yard` and `wall` (`estate`, `model`, `sector`, `garden`, `compound`) the plots become walled homes. `shops:[side street, main road]` is the share, in percent, that keeps a small shop all the same.
3. **House family.** Add `name:{body,near,boards}` to `houses` in `district-forms.js`. `body` is seen from any distance and must stay between the side walls, `near` streams in within 70 m (45 m on Performance). Give it a weight in a kit, or the atlas test calls it unused.
4. **Kerb.** Add colours to `kerbs` and a row to `rows`. Every place in `slots` is a share of the distance between two poles.
5. **Sound.** Add the id to `quarters`. For a site either add its id to one of the lists under `grounds`, or give the site `sound:'park'` (or another of those names) where it is defined.
6. Check it: `node --test test/district-kits.test.js test/district-sound.test.js test/city-facade-forms.test.js test/city-facade-atlas.test.js`, then the tools below.

| Tool | Does |
| --- | --- |
| `node scripts/district-budget.mjs [copy] [ids]` | triangles around twelve fixed cameras, without a browser |
| `node scripts/district-views.mjs <folder> [ids] --light=day,night --bare --performance` | pictures, draw calls and triangles at the same cameras. `--bare` takes signs, people and vehicles away, `--address=http://…/` asks another server than port 5520 |
| `node scripts/district-listen.mjs <folder> [ids] --sites=… --hours=12,23` | records what a quarter sounds like in the running game |

## Sources

All pages and pictures were opened and looked at. Photographs are from Wikimedia Commons. Name, date, author and licence of all 48 were compared with its records on the same day. **None of them is in the project and none was traced**: widths, storeys, materials and habits were read from them and drawn anew. The names of real shops, banks and brands in the pictures were left out.

### Old Dhaka

| Source | Date | Author, licence | Used for |
| --- | --- | --- | --- |
| [Shakhari Bazar main](https://commons.wikimedia.org/wiki/File:Shakhari_Bazar_main.jpg), [Gate10001](https://commons.wikimedia.org/wiki/File:Gate10001.jpg) | 16 April 2011 | Ahemed Imteaz-nsu, CC BY-SA 3.0 | close fronts, balconies, wires |
| [Old City Street Scene - Dhaka - Bangladesh - 02 (12831338525)](https://commons.wikimedia.org/wiki/File:Old_City_Street_Scene_-_Dhaka_-_Bangladesh_-_02_%2812831338525%29.jpg) | 28 February 2014 | Adam Jones, CC BY-SA 2.0 | shop floors above the lane |
| [Alley in old Dhaka (30582850573)](https://commons.wikimedia.org/wiki/File:Alley_in_old_Dhaka_%2830582850573%29.jpg) | 2 December 2016 | Francisco Anzola, CC BY 2.0 | blue steel shutters, tin awnings |
| [Old Dhaka, Bangladesh 1](https://commons.wikimedia.org/wiki/File:Old_Dhaka,_Bangladesh_1.jpg) | 26 May 2023 | Tanvir Rahat, CC BY-SA 4.0 | stucco front, cast iron rail, brick infill of a later time |
| [Jagannath Shaha Road, Puran Dhaka , Bangladesh](https://commons.wikimedia.org/wiki/File:Jagannath_Shaha_Road,_Puran_Dhaka_,_Bangladesh.jpg) | 17 July 2023 | Tanvir Rahat, CC BY-SA 4.0 | lattice balcony on beams, raised plinth |
| [Old Dhaka 2023 Random Visits (20)](https://commons.wikimedia.org/wiki/File:Old_Dhaka_2023_Random_Visits_%2820%29.jpg) | 15 December 2023 | Aashaa, CC BY-SA 4.0 | balcony across the whole front on steel brackets |
| [Celebrating holi festival in Bangladesh 100](https://commons.wikimedia.org/wiki/File:Celebrating_holi_festival_in_Bangladesh_100.jpg), [City of festivals](https://commons.wikimedia.org/wiki/File:City_of_festivals.jpg) | 26 March 2024, 5 January 2025 | Rayhan9d and Dip Loho, CC BY-SA 4.0 | the lane of Shankhari Bazar today |
| [B.K. Dash Road, Farashganj, Dhaka (2025)](https://commons.wikimedia.org/wiki/File:B.K._Dash_Road,_Farashganj,_Dhaka_%282025%29.jpg) | 24 October 2025 | Salim Khandoker, CC BY-SA 4.0 | a slim tower with caged verandas beside an old house |
| M. Banik Mou, [master's thesis](https://sc.lib.miamioh.edu/handle/2374.MIA/6722/), Miami University | 2020 | text | Shankhari Bazar as a street of narrow houses with shops below |
| A. Prince and B. Ahmed, [FARU conference paper](https://dl.lib.uom.lk/items/0d271bec-8633-4f37-a489-54fc9196f86a) | 2017 | text | the historic houses of the old town |

### Gulshan

| Source | Date | Author, licence | Used for |
| --- | --- | --- | --- |
| [Buildings on Gulshan Avenue 1](https://commons.wikimedia.org/wiki/File:Buildings_on_Gulshan_Avenue_1.jpg), [2](https://commons.wikimedia.org/wiki/File:Buildings_on_Gulshan_Avenue_2.jpg), [3](https://commons.wikimedia.org/wiki/File:Buildings_on_Gulshan_Avenue_3.jpg), [4](https://commons.wikimedia.org/wiki/File:Buildings_on_Gulshan_Avenue_4.jpg), [A typical busy day on Gulshan Avenue in December 2022](https://commons.wikimedia.org/wiki/File:A_typical_busy_day_on_Gulshan_Avenue_in_December_2022.jpg) | 5 December 2022 | Solomon The Magnifico, CC BY-SA 4.0 | towers of glass and stone, set back, canopies, planting |
| [Gulshan north avenue](https://commons.wikimedia.org/wiki/File:Gulshan_north_avenue.jpg) | 12 March 2019 | M R Karim Reza, CC BY-SA 4.0 | the avenue north of the circle |
| [Gulshan, Dhaka, 2019](https://commons.wikimedia.org/wiki/File:Gulshan,_Dhaka,_2019.jpg) | 13 October 2019 | The beard guy 1402, CC BY-SA 4.0 | skyline |
| [Gulshan, Dhaka (29295466864)](https://commons.wikimedia.org/wiki/File:Gulshan,_Dhaka_%2829295466864%29.jpg) | 24 September 2016 | ASaber91, CC BY 2.0 | flats with planted terraces |
| [Gulshan residence](https://commons.wikimedia.org/wiki/File:Gulshan_residence.jpg), [Mansion in Gulshan](https://commons.wikimedia.org/wiki/File:Mansion_in_Gulshan.jpg), [Residence of the Algerian Embassy in Bangladesh](https://commons.wikimedia.org/wiki/File:Residence_of_the_Algerian_Embassy_in_Bangladesh.jpg) | 21 March 2024 | Bikrampur, CC0 | walls, black gates, red pavers, grey kerb, globe lamps, trees with white bases |
| [Overhead cables come down along Gulshan Avenue](https://www.tbsnews.net/bangladesh/dncc-mayor-inaugurates-drive-remove-overhead-cables-140014) | from 1 October 2020 | The Business Standard | no wires on the avenue |

### Banani

| Source | Date | Author, licence | Used for |
| --- | --- | --- | --- |
| [Banani 11 (28260023350)](https://commons.wikimedia.org/wiki/File:Banani_11_%2828260023350%29.jpg), [Dhaka- Banani 11 (27234495621)](https://commons.wikimedia.org/wiki/File:Dhaka-_Banani_11_%2827234495621%29.jpg) | 27 May 2016 | ASaber91, CC BY 2.0 | Road 11: close-set fronts, boards |
| [Banani 11, Dhaka (32359063761)](https://commons.wikimedia.org/wiki/File:Banani_11,_Dhaka_%2832359063761%29.jpg) | 22 January 2017 | ASaber91, CC BY 2.0 | six to nine storeys, black and white kerb |
| [Kamal Ataturk Avenue (18378824389)](https://commons.wikimedia.org/wiki/File:Kamal_Ataturk_Avenue_%2818378824389%29.jpg), [the second](https://commons.wikimedia.org/wiki/File:Kamal_Ataturk_Avenue_%2818560527402%29.jpg) | 6 June 2015 | ASaber91, CC BY 2.0 | the avenue |
| [Kamal Ataturk Avenue 1](https://commons.wikimedia.org/wiki/File:Kamal_Ataturk_Avenue_1.jpg), [2](https://commons.wikimedia.org/wiki/File:Kamal_Ataturk_Avenue_2.jpg), [3](https://commons.wikimedia.org/wiki/File:Kamal_Ataturk_Avenue_3.jpg) | 8 July 2023 | Solomon The Magnifico, CC BY-SA 4.0 | glass strips, stone cheeks |
| [Kemal Ataturk Avenue 2023 Nov](https://commons.wikimedia.org/wiki/File:Kemal_Ataturk_Avenue_2023_Nov.jpg) | 24 December 2023 | Bikrampur, CC0 | the avenue |
| [A house in Banani Model Town, Dhaka 01](https://commons.wikimedia.org/wiki/File:A_house_in_Banani_Model_Town,_Dhaka_01.jpg), [02](https://commons.wikimedia.org/wiki/File:A_house_in_Banani_Model_Town,_Dhaka_02.jpg), [In Banani Model Town 02](https://commons.wikimedia.org/wiki/File:In_Banani_Model_Town_02.jpg) | 25 February and 6 March 2020 | Kritzolina, CC BY-SA 4.0 | the first houses, their walls and gates |
| [Banani 2](https://commons.wikimedia.org/wiki/File:Banani_2.jpg) | 22 July 2021 | Mahbubur, CC BY-SA 4.0 | older blocks |
| [We grew, so did Banani Road 11](https://www.thedailystar.net/shout/news/we-grew-so-did-banani-road-11-2103833) | 2 June 2021 | The Daily Star | residential once, commercial within a decade of the bridge over the lake (2008) |
| [Restaurants in commercial buildings](https://www.tbsnews.net/node/802830) | 3 March 2024 | The Business Standard | several restaurants in one building, one of eight storeys on Road 11 |
| [Commercial activities rampant in Banani](https://www.dhakatribune.com/amp/bangladesh/dhaka/193855/commercial-activities-rampant-in-banani) | 20 November 2019 | I. Hossain, Dhaka Tribune | shops moving into the side roads |
| K. A. Khan, [AJCEA 8(2), 37–43](https://doi.org/10.12691/ajcea-8-2-2) | 29 March 2020 | text | how Banani's plots changed their use |

### Uttara

| Source | Date | Author, licence | Used for |
| --- | --- | --- | --- |
| [1st road of Sector 10, Uttara](https://commons.wikimedia.org/wiki/File:1st_road_of_Sector_10,_Uttara.jpg) | 21 May 2023 | Mehediabedin, CC BY-SA 4.0 | walls, gates, a tree before each house |
| [Sonargaon Janapath 05](https://commons.wikimedia.org/wiki/File:Sonargaon_Janapath_05.jpg), [Tropical Alauddin Tower](https://commons.wikimedia.org/wiki/File:Tropical_Alauddin_Tower.jpg) | 1 May 2023 | Mehediabedin, CC BY-SA 4.0 | the avenue, a shopping complex |
| [2 poient pespective, Uttara, Dhaka](https://commons.wikimedia.org/wiki/File:2_poient_pespective,_Uttara,_Dhaka.jpg) | 7 August 2012 | Ayon das(arup), CC BY-SA 4.0 | six-storey flats |
| [Uttara, Dhaka (18800488299)](https://commons.wikimedia.org/wiki/File:Uttara,_Dhaka_%2818800488299%29.jpg), [the second](https://commons.wikimedia.org/wiki/File:Uttara,_Dhaka_%2833064531056%29.jpg) | 19 June 2015, 24 February 2017 | ASaber91, CC BY 2.0 | tiled balconies, grilles |
| [Dhaka City View 01](https://commons.wikimedia.org/wiki/File:Dhaka_City_View_01.jpg), [04](https://commons.wikimedia.org/wiki/File:Dhaka_City_View_04.jpg) | 12 March 2018 | Asivechowdhury, CC BY-SA 4.0 | roofs, spacing |
| [Uttara House Building](https://commons.wikimedia.org/wiki/File:Uttara_House_Building.jpg) | 29 November 2021 | Sezan123, CC BY-SA 4.0 | the highway side |
| [Uttara, Dhaka, Bangladesh 2](https://commons.wikimedia.org/wiki/File:Uttara,_Dhaka,_Bangladesh_2.jpg) | 20 November 2023 | Tanvir Rahat, CC BY-SA 4.0 | flats |

### Nikunja and Airport Road

| Source | Date | Author, licence | Used for |
| --- | --- | --- | --- |
| [Dhaka Bangladesh January 2019](https://commons.wikimedia.org/wiki/File:Dhaka_Bangladesh_January_2019.jpg) | 23 January 2019 | Silver Blu3, CC BY 2.0 | **Nikunja 2** from a height, with the runway behind it: closed rows of five to seven storeys, pale blue, white, cream, salmon and lilac beside bare cement, curved balconies, pierced parapets, plants on many roofs |
| [View from the Dhaka Regency - panoramio (1)](https://commons.wikimedia.org/wiki/File:View_from_the_Dhaka_Regency_-_panoramio_%281%29.jpg) | 21 June 2011 | Oliver Pitzke, CC BY-SA 3.0 | in front the south end of **Nikunja 2**: a brick stair shaft between unplastered cement balconies, a storey still being added, black tanks in pairs. Behind it **Nikunja 1**: detached houses of two and three storeys between trees, white, cream and salmon, about one in three with a hipped roof of red tiles |
| [View from the Dhaka Regency - panoramio](https://commons.wikimedia.org/wiki/File:View_from_the_Dhaka_Regency_-_panoramio.jpg), [(2)](https://commons.wikimedia.org/wiki/File:View_from_the_Dhaka_Regency_-_panoramio_%282%29.jpg) | 21 June 2011 | Oliver Pitzke, CC BY-SA 3.0 | the highway and the railway beside Nikunja, stalls under tarpaulins |
| Pradip Sarkar, [Prothom Alo](https://www.prothomalo.com/lifestyle/5ijxssdfj3) | 31 January 2024 | text | **Nikunja 1**: because of the airport no house may have more than three storeys (about 41 feet), about 634 plots of three katha, about 350 of them built, gardens before the houses, plants on balconies and roofs, trees, many birds, two guarded gates, no hawkers, one grocery |
| [Daily Inqilab](https://dailyinqilab.com/motropolis/news/907629), its Uttara correspondent | 21 June 2026 | text | **Nikunja 2**: shops, sheds and stalls had taken the road and the footpath of Road 1/A from end to end until the city cleared them, and residents expect them back |
| Tarek Hasan, [Zoom Bangla News](https://inews.zoombangla.com/encroachment-and-drug-den/) | 21 June 2026 | text | **Nikunja 2**: the same day, Road 1/A as one of its most crowded roads |
| [The Daily Star](https://archive.thedailystar.net/2006/02/12/d60212250485.htm) | 12 February 2006 | text | buildings below the approach to the runway |
| [Bonsai beautification](https://www.thedailystar.net/backpage/bonsai-beautification-1415143), The Daily Star | 3 June 2017 | text | **Airport Road**: six kilometres with clipped imported trees, new footpaths and lamps, a wall of four feet with creepers along 2.5 km |

The place of the camera was worked out from the coordinates on the pages of the pictures: both stood inside our outline of Nikunja 2, and Nikunja 1 begins 270 m south of the second.

Only seen as the short extract of a search engine, so a lead and no proof: [The Daily Star](https://www.thedailystar.net/news/bangladesh/news/flightpaths-strewn-tall-buildings-4229551) (the southern approach lies over Nikunja), [UNB](https://www.unb.com.bd/category/special/dhakas-skyline-dap-wants-buildings-not-to-get-taller-than-8-storey-ones/66021) (draft plan: at most six storeys in Khilkhet, Kuril and Nikunja), [The Daily Star](https://tds-images.thedailystar.net/2006/09/04/d609042501153.htm), 4 September 2006 (the height limit stays in force in Nikunja; the page itself asks for payment and was not opened).

### Kerbs

| Source | Date | Used for |
| --- | --- | --- |
| [Special sidewalks for the blind](https://www.thedailystar.net/backpage/special-sidewalks-the-blind-1424167), The Daily Star | 22 June 2017 | yellow tactile tiles, Banani among the first areas |
| [The Business Standard](https://www.tbsnews.net/node/515962) | 19 October 2022 | posts on footpaths against motorcycles, broken tiles |

## What is our interpretation

- **Nikunja 1 has two and three storeys here**, although the first brief for this work said five to seven. The report of 2024 is explicit about the limit and the view of 2011 shows just such houses. Should it prove wrong, it is one line: `floors` and `most` of `nikunja-1` in `district-kits.js`.
- **Nikunja 2** was only seen from above. What stands at the street rests on the brief and on two reports of 2026 about stalls and sheds along Road 1/A. We found no photograph of a shop front there. The two fronts of 2011 that can be judged against their storeys are about 9 and 12 m wide. Ours are narrower, because the plots along the game's streets are smaller than real ones in every quarter. What counts is that they are narrower than those of Uttara.
- Shares of the families, all paint, the exact widths and the mix of storeys are read off photographs by eye. Nobody measured a street.
- Kerb and slab colours of single zones, the place of chairs, benches, drums and motorcycles, hedges and lamp posts are ours. The pictures show such things, not where they stand.
- The voices of birds, frogs and dogs are drawn after common descriptions, not after recordings, and all levels are a matter of taste.
- All shop and restaurant names are invented.

## Numbers

Measured on 27 December 2026 in the running game at 1440 × 810, from the same twelve places at the same hour, on the commit before this work and on the state of that evening. People, vehicles and lettering are hidden for the count, shadows and reflections are in it. Every cell holds draw calls, then thousands of triangles.

| Camera | High, day | High, night | Performance, day |
| --- | --- | --- | --- |
| tatibazar | 269 → 311, 1066 → 1623 | 292 → 336, 1102 → 1659 | 243 → 278, 931 → 1345 |
| shankhari | 79 → 109, 621 → 971 | 78 → 109, 596 → 945 | 61 → 83, 492 → 747 |
| chawk | 133 → 168, 845 → 1274 | 124 → 156, 762 → 1190 | 118 → 143, 775 → 1119 |
| gulshan-avenue | 84 → 86, 525 → 482 | 81 → 84, 525 → 487 | 52 → 57, 392 → 337 |
| gulshan-residential | 92 → 87, 570 → 402 | 92 → 86, 573 → 398 | 55 → 50, 390 → 215 |
| banani-commercial | 77 → 75, 596 → 375 | 76 → 86, 599 → 407 | 58 → 58, 503 → 300 |
| banani-residential | 71 → 78, 325 → 259 | 74 → 80, 343 → 265 | 54 → 60, 260 → 168 |
| uttara-sector | 79 → 72, 406 → 424 | 82 → 75, 423 → 442 | 57 → 53, 311 → 317 |
| uttara-highstreet | 94 → 97, 419 → 419 | 98 → 102, 425 → 434 | 75 → 80, 326 → 347 |
| nikunja-1 | 93 → 69, 475 → 254 | 84 → 78, 435 → 282 | 68 → 52, 349 → 184 |
| nikunja-2 | 73 → 77, 390 → 427 | 73 → 77, 384 → 418 | 59 → 63, 339 → 370 |
| airport-road | 110 → 109, 544 → 507 | 110 → 112, 528 → 498 | 96 → 96, 528 → 494 |

- **Away from the old town** the picture costs between 47 % less and 9 % more triangles, and between 24 draw calls fewer and 10 more. The saving comes from the kerb, where two stone flower troughs stood between every two poles in Gulshan and Banani, and from the lower houses of Nikunja 1.
- **In the old town** new lane scenes of other work came in during the same days and make most of the rise. Taking the objects of the scene away one after the other shows the share of the houses: as many draw calls as before, and 33,660 triangles more at Tati Bazar, 14,122 at Shankhari Bazar and 10,266 at Chawk Bazar, their shadows included. A later run in which those scenes had not loaded at Shankhari Bazar agrees: 73 draw calls and 635 thousand triangles there, against 79 and 621 before.
- **House shells** around the twelve places, counted without a browser by `district-budget.mjs`, lie between 9.5 % below and 12.6 % above the old ones.
- **Textures:** none was added or enlarged.
- **Sound:** 10.6 MB once a player has heard every made sound. Nothing is computed before it is needed.

## Known gaps

- **Nobody has listened to it.** Levels and spectra of all made sounds were measured, and what the running game puts out was recorded in every zone, but how it sounds to an ear is open.
- **The three zones of the old town are close to each other.** Shankhari Bazar has its shutters, stucco and cement lane, but Chawk Bazar and the other lanes share their house families, their pavers and their wires, and differ mostly in their mix and in sound. Nikunja 2 has streets as narrow as theirs and is told from them by paint, sliding windows and balconies.
- **Gates behind a pole or a tree.** A gate looks for a gap, but some plots are too narrow to have one. Of 2,304 gates in the four quarters of homes 137 are blocked, most of them in Banani and Gulshan, and 29 of the 55 on Airport Road, where hedges fill the whole kerb.
- **Fronts are narrower than real ones** in every quarter, because the plots along the game's streets are smaller.
- **Drains.** The gullies at the kerb are the same all over the city. Only the gratings before driveways are new.
- **Corners.** At some junctions a dark triangle of bare ground shows between two pavements. It is older than this work, and closing it would change where one can walk.
