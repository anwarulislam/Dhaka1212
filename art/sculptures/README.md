# Three campus sculptures

Simplified models of three public sculptures at the University of Dhaka, made for DHAKA 1212 with Python scripts. No scan, no
downloaded model and no photograph is part of them: photographs were looked at, never copied. They are studies for a game and do
not claim to be exact. The people are types, their faces are nobody's portrait.

| File | Work | Sculptor |
|---|---|---|
| `raju.py` | Anti-Terrorism Raju Memorial Sculpture, 1997 | Shyamal Chowdhury, with Gopal Pal |
| `aparajeyo.py` | Aparajeyo Bangla, 1973 to 1979 | Syed Abdullah Khalid |
| `doyel.py` | The two magpie-robins of Doyel Chattar | Azizul Jalil Pasha (named by Wikipedia only) |

The rights in the works stay with their sculptors. Whoever shows the models names them.

## How it is made

1. `clay.py`: shapes as signed distances on a grid (numpy). They can be added softly, cut, pressed and folded, and come out as one closed surface.
2. `people.py` and `heads.py`: bodies, clothes, hands and heads on top of it, from joints given in metres.
3. One module per work: where the joints are, what everybody wears, which triangles matter, colour, dirt and moss per point.
   The joints of Raju and Aparajeyo were fitted together with the cameras of eight and seven published photographs.
4. `build.py` (Blender): simplifies, writes `public/dhaka/du/<name>.glb` (one mesh, Draco, no pictures) and the far shape in
   `src/campus-sculptures-shell.js`.

## Try and build

A quick look without Blender's window, with the Python that comes with Blender:

    P=~/Applications/Blender.app/Contents/Resources/5.3/python/bin/python3.13
    $P -B art/sculptures/raju.py out.png all .016        # six sides of the group
    $P -B art/sculptures/raju.py out.png AD .012         # single figures, five sides each
    $P -B art/sculptures/aparajeyo.py out.png all .015
    $P -B art/sculptures/doyel.py out.png

The files of the game:

    blender --background --python art/sculptures/build.py -- raju
    blender --background --python art/sculptures/build.py -- aparajeyo
    blender --background --python art/sculptures/build.py -- doyel

Then `node --test test/campus-sculptures.test.js`. The size, triangles and radius of each work are stated in `src/campus-sculptures.js`,
the test compares them with the file. There is no texture, so `uv` is free and carries two measures per point: whitewash and moss for the
cement, distance to the paint line and dust for the birds (`src/campus-sculptures-stone.js` reads them).
