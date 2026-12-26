# North South University in Bashundhara

In **Explore Dhaka**, open the map with **M**, search for **NSU**, choose **North South University** and select **Fast travel**. You arrive on foot facing the painted alpona. The campus guide stands near the south exit and still signs the university passport. The Bashundhara campus relay begins here.

- Follow either flight of steps beside the debate banner. The glazed skybridge is overhead. The lower plaza is the walking route.
- Continue across the plaza to the circular steps. The arched library entrance leads to the reading hall. Look for the teal chairs and open books.
- From the upper plaza, follow the side paths back beside the academic buildings to reach the raised garden. The open-air theatre on the south side has a stage ramp and stepped seating.
- The signed south passage under SAC leads back to the street. The north and east vehicle gates remain closed.

## Model and interpretation

The local model supplied for this project comes from [NSU RC by yakin-nazif13](https://github.com/yakin-nazif13/nsu-rc/). The campus mesh and its light grid live in `public/dhaka/nsu/`. The original spatial data lives in `src/nsu-plan.json`. The supplied runtime and RC vehicle are excluded. The [upstream licence list](https://github.com/yakin-nazif13/nsu-rc/blob/main/licenses.md) covers software dependencies. We found no separate grant to redistribute the campus artwork. Confirm those rights before public release.

The game scales the campus uniformly to 94% and aligns the sunken court with street level. The pedestrian connection, outer elevations, planting, event signs, study supplies and decorative painting are adaptations for this game. They are approximate. The [courtyard photo](https://commons.wikimedia.org/wiki/File:North_south_university_campus.jpg), [library court](https://commons.wikimedia.org/wiki/File:NSU_lib.jpg) and [reading room](https://commons.wikimedia.org/wiki/File:NSU_Library.jpg) informed the finishes. The [contractor's project record](https://con.abcgroup.com.bd/portfolio/north-south-university-2/) identifies the completed blocks. The game models public circulation and selected interiors. Individual classrooms, upper offices and the enclosed skybridge are scenery.

## Verification

Run `node --test test/nsu-floor.test.js test/transit.test.js` to check the street connection, stairs, terrace, gallery, library and multi-level obstacles. With the local development server running, use `CITY_URL=http://127.0.0.1:1480/ node scripts/nsu-tour.mjs` to visit through the map, capture nine views in `tmp/nsu/after` and check the guide and passport in an isolated browser profile. The tour uses the development server's camera hooks.

The public building, light grid and decoder load when approaching campus. Collision geometry is available synchronously, including in the period while the main mesh decodes. The remaining game uses its existing landmark kit.
