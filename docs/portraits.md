# Portraits

The faces, hair, clothes, hands and shoes of the cast are made in Blender. The scripts in this repository build all of it. Heads and hands are sculpted from the HM08 base mesh the game already used, credited in `public/humans/CREDITS.txt`. Hair, clothes and shoes are built by the scripts, and no outside textures are used.

## What the player sees

Close-ups and the playable character use the Blender art. Distant pedestrians keep a light generated body of about 5,500 triangles with the same outline, footwear, skin tone and facial hair. If an art file is unavailable, the game can use the generated version of that part. All portraits have a built-in fallback.

| Dressed close-up, triangles | 0.19 | 0.20 |
|---|---:|---:|
| Rafi | 141,360 | 49,506 |
| Nila | 108,975 | 36,317 |
| Babu | 100,366 | 36,609 |
| Oishi | 97,623 | 35,873 |
| Jalil | 72,560 | 37,133 |
| Rowshan | 109,855 | 41,091 |
| Shefali | 100,787 | 34,647 |
| Kuddus | 88,404 | 32,085 |
| Gias | 78,400 | 28,097 |
| Moti | 82,168 | 30,664 |

## Files

| Path | Purpose |
|---|---|
| `art/portraits/*.blend` | Finished source art. Not served |
| `public/art/portraits/face-N.bin` | One sculpted head: skin, neck, hair, brows, lashes, beard |
| `public/art/portraits/wear-*.bin` | Draped clothes for men, women and heavier men, plus Rafi's jacket and Babu's shirt |
| `public/art/portraits/limb.bin` | Hands and five kinds of footwear, shared by everybody |
| `src/portrait-packs.js` | Generated list of the files above. A test fails if it is out of date |
| `src/portrait-art.js` | Loads and unpacks the files |
| `src/portrait-face.js` | Puts a head on the game's skeleton, with eyes, mouth, jewellery and glasses |
| `src/portrait-wear.js` | Puts clothes, hands and shoes on the skeleton and moves collars, pockets and badges onto the cloth |

A face number is the walker's id. Two people share an id with somebody else, so the keeper at counter 6 uses `face-14` and Rowshan uses `face-15`. `faceOf()` in `src/portrait-face.js` decides.

## Changing something

- **By hand.** Open a file from `art/portraits`, edit a mesh and save. Then export it:

  ```bash
  blender -b art/portraits/heads.blend --python scripts/portrait-export.py
  ```

- **By recipe.** Facial traits are in `scripts/portrait-cast.py`, hairstyles in `scripts/portrait-hair.py`, and who wears which in `scripts/portrait-people.py`. Garments are in `scripts/portrait-cloth.py`. Rebuild everything, or add `heads`, `clothes` or `limbs` for one part:

  ```bash
  node scripts/portrait-build.mjs
  ```

  This replaces changes made by hand.

- **Distant bodies.** After changing the generated body, bake its contact shadows again with `node scripts/human-occlusion.mjs`. They hold one value per vertex.

## How it is made

1. **Heads.** The template head is sculpted by traits such as brow, nose, cheek, jaw and age, then thinned with most triangles kept round the eyes, nose and mouth. Skin colour and soft shade are painted per vertex.
2. **Hair.** Rows of ribbons follow combed guides over a solid cap. The shader cuts each ribbon into strands.
3. **Clothes.** Cloth simulation drops each garment on a posed figure. The result is thinned, split along its trims and stored with its own shade.
4. **Export.** Positions, normals, colours, joints and weights are quantised, stored as differences and compressed with gzip.

## Loading

The selected player’s files begin loading alongside the map. A slow connection can delay the art without delaying the start of play. A rider can change to the new geometry while still seated. Nearby named residents and shopkeepers request their files within 9 metres of the camera. Passers-by request details in close-up. These background requests start after the first 40 poses and run one at a time. A new game normally fetches about 410 KB for Rafi, plus 243 KB for the nearby resident. Together the 22 files total 2.60 MB.

Meshes are shared between everybody with the same look. When art arrives, at most one mesh is replaced per drawn frame. The old mesh is freed when its last wearer has changed, including riders dressed by `borrowLook()`.

## Checks

```bash
node --test test/portrait-*.test.js
```

`scripts/portrait-studio.mjs` draws any person, view and pose under the game's light, next to 0.19 with `--both`. `scripts/portrait-game.mjs` does the same inside the running game, and its `perf` mode compares frame times. Both use port 5503 and wait for `/tmp/dhaka020-gpu.lock`.
