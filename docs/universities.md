# The campus passport

Open **G → Journal** to search in Bangla or English. Choose **Visit**, walk to the campus guide and press **E**. Your first stamp there pays ৳75. **R** returns you from a regional visit to where you left Dhaka. You can also return from the Journal. The **Missing stamps** filter helps plan your next trip.

The December 2026 snapshot of the [University Grants Commission’s private university directory](https://www.ugc.gov.bd/universities/private-universities) has 116 rows. Each has one collectible stamp. These are fictional places to explore in a game. The presence of a university, a desk, a class or a guide says nothing about current enrolment, accreditation or permission to operate. The UGC’s list includes footnotes and notices.

| How to visit | Stamps | What is modelled |
| --- | ---: | --- |
| On the Dhaka street map | 48 | Sixteen individually composed buildings and 32 adapted street lobbies. Plot size, door placement and district positions are approximate. |
| Regional trips | 64 | Self-contained, fictional courtyards with walkable libraries, stairs and upper galleries. These share an architectural kit with varied wing heights, facades, signage, gardens and scenery. No intercity road network is simulated. |
| Archive trips | 4 | Fictional exhibitions for the directory’s footnoted final four entries, IBAIS University, The University of Comilla, Queens University and America Bangladesh University. The archive avoids guessing their operating locations. |

## Where to look

The new street stops use addresses, public photographs and the road positions in the [offline street map](../public/dhaka/NOTICE.txt). The streets are compiled from [OpenStreetMap contributor data](https://www.openstreetmap.org/copyright). No photographs, logos, map tiles or third-party building meshes are bundled.

* **Uttara** has [Shanto-Mariam](https://www.ugc.gov.bd/university/shanto-mariam-university-of-creative-technology) with the white balcony bands and rooftop frames visible in [the building photographs](https://www.moumachi.com.bd/biz/shanto-mariam-university-of-creative-technology-uttara). The ground floor is an imagined print exhibition. [Anwer Khan Modern University](https://www.akmu.edu.bd/contact), [Grameen University](https://www.ugc.gov.bd/university/grameen-university) and Microland also join the street map. The existing save key for the arts campus on Shah Makhdum Avenue now shows [Tagore University of Creative Arts](https://tuca.edu.bd/).
* **Khilgaon** has a bridge over a narrow canal leading to [Sonargaon’s Dasher Kandi site](https://su.edu.bd/campus/permanent). The two-storey frame and unfinished roof refer to [reporting on the building](https://www.banglastream.net/exclusive/bsvdba3vnmrg). The computer labs and public upper deck are fictional.
* **Mirpur** has [Central University of Science and Technology](https://cust.edu.bd/contact-us). **Gulshan** has [Presidency University](https://www.presidency.edu.bd/contact) and [ZNRF University of Management Sciences](https://www.ugc.gov.bd/university/znrf-university-of-management-sciences). **Rajarbagh** has [The Millennium University](https://www.ugc.gov.bd/university/the-millennium-university) and **Panthapath** has [Victoria University](https://www.ugc.gov.bd/university/victoria-university-of-bangladesh).
* Outside the street map, try Daffodil in Ashulia, Leading in Sylhet, Varendra in Rajshahi or Cox’s Bazar International. Look for shaded pergolas, tea gardens, brick arcades and water gardens with palms. The regional settings evoke the surroundings, with no claim to match individual buildings. [IIUSTB](https://iiustb.ac.bd/page/university-approval), [USET](https://uset.ac/about.html) and [Lalon University](https://lusa.ac.bd/contact-us/) are examples of location references.

## Maintaining coverage

The directory row numbers in [uni-registry.js](../src/uni-registry.js) refer only to this snapshot. Keep existing slugs stable for saves. [landmark-uni.js](../src/landmark-uni.js) exports map sites separately from [regional visits](../src/uni-visits.js). The latter reuse a single off-map rendering position. Only one visit can be active. Keep those coordinates out of the road graph, minimap and destination pins.

Run `node --test test/universities.test.js test/transit.test.js` to verify coverage, signs, approach routes, stairs, campus actors and perimeter collisions.
