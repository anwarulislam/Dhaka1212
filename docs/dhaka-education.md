# Academies and schools in Dhaka

Four landmarks use original Three.js geometry. The models focus on the view from the street and the walk through the grounds. Campus boundaries, distant wings and planting are approximations. Classrooms, offices and the theatre interior are closed. Reference photos informed the architecture and colours. The game distributes no photos or traced murals.

## Bangla Academy · বাংলা একাডেমি

[Banglapedia](https://en.banglapedia.org/index.php/Bangla_Academy) describes the academy's beginnings in Burdwan House. The [front elevation](https://horoppa.wordpress.com/2011/03/24/4153-burdwan-house-dhaka/) and [gallery view](https://en.sicomedia.com/2024/0125/32966.shtml) guided the three tiers of arches, shuttered end bay, balustrade and semicircular carriage porch. The centre at `(-260, 3340)` matches the [Burdwan House footprint](https://mapcarta.com/W381049769) in the game's building data.

## Bangladesh Shilpakala Academy · বাংলাদেশ শিল্পকলা একাডেমি

The [National Theatre Hall in Segunbagicha](https://www.newagebd.net/post/theatre/247204/bsa-to-reopen-national-theatre-hall-on-friday) has a broad entrance stair, blue glazing and a projecting pale fascia. A [second view](https://www.shomoyeralo.com/news/288181) informed the steel lattice over the landing and the Bengali theatre lettering. Both flights lead to the foyer doors. The plot at `(524, 2853)` sits on the [academy grounds](https://mapcarta.com/W1187734440). Its closest mapped street is unnamed.

## Viqarunnisa Noon School & College · ভিকারুননিসা নূন স্কুল এন্ড কলেজ

The [main campus](https://www.vnsc.edu.bd/) faces New Bailey Road. The [gate photograph in The Daily Star](https://www.thedailystar.net/news/bangladesh/education/news/viqarunnisa-restricts-teachers-providing-tuition-3553971) guided the cobalt header and pale blue metal panels with diamond bracing. Two original book and sun murals flank the walk to the assembly yard. The plot at `(706, 1976)` spans the southern part of the site between the mapped school and college points. The street data spells the road “New Baily Road”.

## St. Joseph Higher Secondary School · সেন্ট যোসেফ উচ্চ মাধ্যমিক স্কুল

The [Institute of Architects Bangladesh heritage inventory, p. 15](https://cbt.beautifulbangladesh.gov.bd/frontend/assets/pdf/IABs_List_of_Modern_Heritage_Sites_123837360278634060.pdf#page=15) describes parallel academic blocks connected by stairs. The [north block](https://dhakadailyphoto.blogspot.com/2006/12/secondary-schools-19th-to-early-20th.html) and [gate view](https://www.jagonews24.com/education/news/1052824) informed the brick window reveals, exposed concrete and gold lettering above the entrance. The plot at `(-3028, 42)` faces Asad Avenue near the [mapped school](https://mapcarta.com/N4528473062).

## Placement and verification

Coordinates are local metres in the game's OpenStreetMap projection. The models use the projected campus points and nearby footprints in `public/dhaka/buildings.bin`. Each public path aligns with the nearest road in `public/dhaka/streets.json`. Run `node --test test/dhaka-education.test.js` to check registration, signs, clearance from roads, water, shops and other landmarks, pedestrian routes and the full and distant mesh budgets.
