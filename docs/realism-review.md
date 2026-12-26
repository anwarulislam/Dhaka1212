# Where Blender would help DHAKA 1212

## Recommendation for the next art pass

Start with **three street trees**, then **one passenger close-up**. Keep the current trees and characters as fallbacks. Use the same models for web and desktop, with distance and quality controlling detail. These are proposed experiments after 0.19.

A review with Claude Code found two different problems at the NSU stop. The chase camera could end up inside a flat sheet of leaves, and the stop name implied the passenger had reached the entrance. The 0.19 fixes thin nearby foliage, move the stop ten metres west and label it **Opposite NSU gate**. A better tree model alone would still have left the camera inside the canopy.

## What to model

| Priority | What players notice | Experiment | Trade-off |
| --- | --- | --- | --- |
| 1. Street trees | A tree built from about 170 triangles repeats along long stretches of road. The crossed sheets are particularly visible from a moving rickshaw. | Build three locally recognisable silhouettes with branching trunks, shaped crowns and vertex shading. Instance them within 35 m and keep the current trees beyond that. Match the existing trunk and collision footprint. | Repetition makes this change visible across the city. Too many leaf layers would make phones shade the same pixels repeatedly. |
| 2. Oishi | Her hairline, scarf edge and shoulders fill the screen during bargaining. Her dressed model goes from about 5,800 triangles on the street to 97,600 up close, including roughly 38,700 for the hair. | Reshape the hair and scarf on the existing skeleton. Bake shading, keep outfit colours adjustable and test speech, walking, sitting and boarding before applying the process to anyone else. | A cleaner silhouette can use fewer triangles. A replacement that breaks the rig would cost every future character animation. |
| 3. Kerbside stalls | Counters and their contents sit behind a lot of conversations. | If the first tests pass, try a reusable tea counter, glass jars and kettle, leaving the lettering and shop layout in code. | Unique meshes for every shop would raise loading and memory costs. |

Oishi's counts refer to geometry on the visible, dressed actor at the two detail settings, before extra render passes. They are not frame-time measurements.

## What to keep in code

Roads, kerbs, everyday buildings, Bangla lettering, vehicle paint, weather, lighting and walking surfaces depend on placement and gameplay. Keep these systems procedural. The current [landmark exporter](../scripts/export-landmark.mjs) is one-way. Editing a mesh would not update the stairs, doors or floors used for movement.

The project already has a [Blender shading workflow](../scripts/human-occlusion.mjs) and a compressed [campus model and light grid](nsu-campus.md). Reuse those tools. Retain original source files and a repeatable export command, load the compressed geometry after the first playable frame and keep the current asset if loading fails. Check any future assets in the offline packaging test too.

## How to decide whether to keep the experiment

Use fixed weather, camera, time and traffic at the D Block pickup, the NSU stop and DU Library. Include an approach through a tree canopy, a moving side view of the rickshaw and a portrait in both languages. Record the current build first.

| Proposed check | Target |
| --- | --- |
| Geometry | Up to 1,500 triangles per near tree and 45,000 for the dressed close-up |
| Asset cost | Up to 0.5 MB extra compressed in total, no new texture sheets, at most eight additional draw calls |
| Mac, High and Performance | Eight alternating runs per setting. Up to 0.3 ms slower at the median and 0.5 ms slower at the 95th percentile |
| Physical iPhone and mid-range Android, Performance | Sustain 30 fps for ten minutes without a reload, missing façades or broken characters |
| Blind preference check | Ten people familiar with Dhaka compare six pairs. Keep the new art if it wins at least 42 of 60 votes and meets the performance targets. |

The phone and preference checks are future work. A mobile browser viewport can catch overlapping labels and missed taps. It cannot establish how much graphics memory a particular phone has.
