# Interactive shop signs

Every one of the 270 playable counters has a distinct English and Bangla name.
The map, the street sign, the counter visible through the glass, the room and
the delivery offer use the same identity. Visiting a new district updates the
existing storefront for that trade. Saved visits, orders and stock still refer
to the existing branch IDs.

Shopfronts use district paint palettes and trade-specific details. Look for
striped awnings over tea and sweet shops, book displays in the lower windows,
green crosses at pharmacies and lanterns at hotel entrances. These are
original designs for the game. The trim fits the existing bay and stays
clear of the doors and shutters.

## What the names represent

[The source list](../src/shop-identity-data.json) pairs 119 counters with local
businesses. It records the source of each match separately from the playable
door position.

- **108 map matches** include `x` and `z` in game metres. These are rounded
  coordinates of nearby OpenStreetMap points supplied through OpenFreeMap.
  Each point is within 1 km of its in-game door. The game keeps the original
  accessible entrance and parking stop. See the [map attribution and licence](../public/dhaka/NOTICE.txt).
- **11 neighbourhood matches** have a `source` key instead of coordinates.
  The two `cup` entries use the [Crimson Cup directory](https://crimsoncupbangladesh.com/pages/location)
  for Bailey Road and Bashundhara. The nine `comics` entries use the
  [Dhaka Comics bookseller list](https://www.dhakacomics.com/stores)
  for Banglabazar, Uttara, Mohammadpur, Bailey Road, Bashundhara, Khilgaon,
  Kochukhet, Jatrabari and Pallabi. These are area-level references only.
- [The remaining 151 names](../src/shop-identity.js) are fictional, including
  Haji Tea House and Mirpur Motors, which appear in story and vehicle prompts.

Some signs shorten names or transliterate them for readability. The game
imagines the keepers, stock, prices, services, opening hours and interiors.
These signs do not establish exact addresses, current trading status or
endorsement.

## Further checks

Examples checked against business websites include [Pathak Shamabesh in Shahbag](https://www.pathakshamabesh.com/pathak-shamabesh-shahbag),
[Boi Bichitra in Dhanmondi](https://boibichitra.com/store-location),
[Beauty Boarding](https://beautyboarding.net/),
[North End in Gulshan](https://www.northendcoffee.com/cafes/992ae359-567f-4064-bef2-00a596853d0c),
[Ryans at IDB Bhaban](https://www.ryans.com/page/branches/idb-branch) and
[Tasty Treat](https://tastytreatbd.com/our-outlets).

Hotel references include [Hotel Shuktara](https://hotelshuktara.com/),
[Pan Pacific Sonargaon](https://www.panpacific.com/en/hotels-and-resorts/pp-dhaka/the-hotel.html),
[InterContinental Dhaka](https://www.ihg.com/intercontinental/hotels/us/en/dhaka/dachb/hoteldetail/directions)
and [Amari Dhaka](https://www.amari.com/dhaka/location).

Run `node --test test/shop*.test.js` to check names, map distances, changes of
district, interior signs, the economy and saved progress.
