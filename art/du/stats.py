# How much there is: triangles and light pieces for every node. Fails if a
# point lies outside the building, so run it before baking.
import sys, os
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import hall, kit
K = hall.build()
total, lost = 0, []
for n in K.nodes.values():
    t = sum(len(f) - 2 for f in n.f)
    total += t
    print('%-16s %6d triangles %6d vertices' % (n.name, t, len(n.v)))
    if any(abs(p[0]) > 11 or not -1 < p[1] < 12 or not -18 < p[2] < 24 for p in n.v): lost.append(n.name)
area = sum(w * h for w, h in K.charts)
print('%d triangles, %d light pieces, %.0f%% of 1024 square before gaps' % (total, len(K.charts), area / 1024 ** 2 * 100))
at, used = kit.pack(K.charts, 1024)
print('rows used', used)
if lost or used > 1024: sys.exit('Out of bounds: ' + ', '.join(lost or ['light sheet']))
