# Street names and building models

In free roam, 6,802 business signs, 966 mosques and 817 schools and colleges use names from [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) via [OpenFreeMap](https://openfreemap.org/). The signage favours Bangla where available. Map spellings can vary. Businesses may have moved or closed.

The game places the signs on compatible generated buildings. A business must have a bay within 24 metres of its map point. A school or mosque needs a full plot within 42 metres. These are local approximations. Their shapes, colours and shop displays are generated. For unmatched bays, a stable plot seed selects a fictional name and trade. Unmatched prayer halls have ornamental plaques. A street sign alone does not indicate that the building opens.

The [eight individually modelled landmarks](landmarks.md) and [270 walk-in shops](shop-identities.md) use separate data. Map assignments skip their plots. Playable counters keep their existing doorways, and some represent a neighbourhood business several streets away.

## Rebuild and check

The [offline data notice](../public/dhaka/NOTICE.txt) covers the map-derived names. Run `node scripts/compile-frontage-names.mjs` after building the street database with the same 66 cached vector tiles in `tmp/osm`. The compiler filters generic labels and duplicate names, reserves walkable sites, then gives the locations with fewer options first choice. The game uses the resulting local file without contacting a map service.

In `public/dhaka/frontages.json`, each key under `plots` holds the signed x and z coordinates of a frontage in decimetres. A numeric subkey identifies a shop bay. The key `site` identifies a whole building. Each value contains the category, name and source x and z in metres. The separate `counters` list contains the mapped points used by playable shops.

Run `node --test test/street-identities.test.js` for distance checks and rendering tests. Set `CITY_URL` to a running local development server and run `node scripts/check-dhaka-identities.mjs` to travel to all eight sites in Chrome and verify that the game releases old sign textures.
