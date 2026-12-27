# North South University in Bashundhara

In **Explore Dhaka**, open the map with **M**, search for **NSU**, choose **North South University** and select **Fast travel**. You arrive on foot facing the painted alpona. The campus guide stands near the south exit and still signs the university passport. The Bashundhara campus relay begins here.

- Follow either flight of steps beside the debate banner. The glazed skybridge is overhead. The lower plaza is the walking route.
- Continue across the plaza to the circular steps. The arched library entrance leads to the reading hall. Look for the teal chairs and open books.
- From the upper plaza, follow the side paths back beside the academic buildings to reach the raised garden. The open-air theatre on the south side has a stage ramp and stepped seating.
- The signed south passage under SAC leads back to the street. The north and east vehicle gates remain closed.

## The flashmob on the alpona

Press **G** and choose **Flashmob at North South University**, or walk up to the student organiser beside the painted court and press **E**. A show lasts one minute. The crowd also gathers by itself around 11:00, 14:00 and 17:00 and the dancers begin when you reach the ring.

- **Watch:** stage cameras follow the show. **C** switches to your own view, and **W A S D** walks the open side of the ring.
- **Film:** press **E** to raise the phone. Pan with **A D** or by dragging, and keep the dancers in the middle. The pass beneath the line counts double. The finished clip goes to Alap with its views and earns up to 199 followers once a day.

The sequence is inspired by a [spring flashmob at NSU](https://www.youtube.com/watch?v=wh3cH_cd7zc), from 9:30 to 9:50: the linked line, the low pass beneath it, the crowd's roar and the spread across the court. It is recreated by hand with invented students. No footage, recording, name, face or sponsor from the event is used. The low pass was mocked online in 2024, so the game presents it as the show's hardest move and the crowd cheers it. Ask the organisers and the choreographer for their blessing before promoting it.

The troupe has 15 dancers on High and Ultra and 9 on Performance, separate from the campus crowd limit. `src/flashmob-moves.js` holds the choreography, cameras and filming score as functions of the beat. The music is original and synthesised by `scripts/make-flashmob-track.mjs`, which reads the same cues. Run it again after changing them. `node --test test/flashmob.test.js` checks the passage, spacing, hands, seating, cameras and rewards.

## Model and interpretation

The local model supplied for this project comes from [NSU RC by yakin-nazif13](https://github.com/yakin-nazif13/nsu-rc/). The campus mesh and its light grid live in `public/dhaka/nsu/`. The original spatial data lives in `src/nsu-plan.json`. The supplied runtime and RC vehicle are excluded. The [upstream licence list](https://github.com/yakin-nazif13/nsu-rc/blob/main/licenses.md) covers software dependencies. We found no separate grant to redistribute the campus artwork. Confirm those rights before public release.

The game scales the campus uniformly to 94% and aligns the sunken court with street level. The pedestrian connection, outer elevations, planting, event signs, study supplies and decorative painting are adaptations for this game. They are approximate. The [courtyard photo](https://commons.wikimedia.org/wiki/File:North_south_university_campus.jpg), [library court](https://commons.wikimedia.org/wiki/File:NSU_lib.jpg) and [reading room](https://commons.wikimedia.org/wiki/File:NSU_Library.jpg) informed the finishes. The [contractor's project record](https://con.abcgroup.com.bd/portfolio/north-south-university-2/) identifies the completed blocks. The game models public circulation and selected interiors. Individual classrooms, upper offices and the enclosed skybridge are scenery.

## Verification

Run `node --test test/nsu-floor.test.js test/transit.test.js` to check the street connection, stairs, terrace, gallery, library and multi-level obstacles. With the local development server running, use `CITY_URL=http://127.0.0.1:1480/ node scripts/nsu-tour.mjs` to visit through the map, capture nine views in `tmp/nsu/after` and check the guide and passport in an isolated browser profile. The tour uses the development server's camera hooks.

The public building, light grid and decoder load when approaching campus. Collision geometry is available synchronously, including in the period while the main mesh decodes. The remaining game uses its existing landmark kit.
