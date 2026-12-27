// The edge of the street in the named zones of district.js: kerb stones and
// paving first, then the row of poles, trees and stalls behind the kerb.
// Sources and what is interpretation: docs/district-kits.md.

// Only colour and joints change here: width, height and every walking line
// stay as they are in city-road.js. `kerb` and `slab` are taken in turn along
// the street. `grain` scales the brick pattern of the shared paving material:
// 1 is a paver of 38 by 20 cm, .5 a large slab, .12 cement cast in place.
// `strip` is a tactile line for people who feel their way with a cane.
const lane=[0x766252,0x6d6158,0x65574d]
export const kerbs={
  // Shankhari Bazar is a cement lane with worn stone steps along it.
  shankhari:{kerb:[0x8b8378,0x7d766c,0x968d80],slab:[0x8f887c,0x857e73,0x988f82,0x8a8277],grain:.12},
  chawk:{kerb:lane,slab:[0xa0846e,0x937461,0x937461],grain:1},
  'old-lanes':{kerb:lane,slab:[0xa0846e,0x937461,0x937461],grain:1},
  'gulshan-avenue':{kerb:[0xeeeae1,0x333f43],slab:[0xbec0ba,0xc2c1ba],grain:.5,strip:0xd8a93a},
  'gulshan-residential':{kerb:[0xa7a297,0x9d988d,0xb0aa9e],slab:[0x9a5a49,0x8d5243,0xa4614d],grain:1},
  'banani-commercial':{kerb:[0xe9e6dc,0x34393b],slab:[0x9a9a96,0x9a9a96,0x93938f,0x8a5144],grain:1},
  'banani-residential':{kerb:[0xb8b5ac,0x8b8880],slab:[0x8d8a84,0x96938c,0x85827c],grain:.5},
  'uttara-sector':{kerb:[0x9b968c,0xa39e94,0x928d84],slab:[0xa08c72,0x988369,0xa8957c],grain:1},
  'uttara-highstreet':{kerb:[0xebbd6c,0x363e40],slab:[0x7f8486,0x888d8f,0x767b7d],grain:.5},
  'nikunja-1':{kerb:[0xf1eee4,0xddd8cb],slab:[0xb18a74,0xa8806b,0xba957f],grain:1},
  'nikunja-2':{kerb:[0x7d776d,0x6f6a61,0x878075],slab:[0x86806f,0x7b7568,0x908978,0x6c675c],grain:.12},
  'airport-road':{kerb:[0xeeeae1,0x3a4245],slab:[0xa9a7a0,0xb2b0a8],grain:.5,strip:0xd8a93a}
}

// `pole` names the lamp or utility pole, `heavy` puts a transformer on every
// nth of them and `dense` hangs a second bundle of wires. `every` is the
// longest distance between two poles. Each slot is a place between them, as a
// share of that distance, with what may stand there and how often. The old
// lanes repeat their `row` of stalls instead. `trees` are the species of
// street-canopy.js: rain tree, debdaru and krishnachura. With `hedge` a bed is
// a clipped hedge and not a stone trough with flowers.
const lanes={pole:'utility',every:21,heavy:2,dense:true,flags:.75,row:['spice','cart','tea','spice','tea','tree']}
export const rows={
  shankhari:{...lanes,row:['spice','cart','tea','spice','tea','cart']},
  chawk:lanes,
  'old-lanes':lanes,
  'gulshan-avenue':{pole:'garden',every:24,clean:true,trees:[0,2],bollards:4,
    slots:[[.195,[['bed',1]]],[.534,[['palm',.67],['tree',.33]]],[.84,[['bed',1]]]]},
  'gulshan-residential':{pole:'lane',colour:0x33423e,every:24,clean:true,hedge:true,trees:[0,0,1],
    slots:[[.16,[['tree',.62],[null,.38]]],[.56,[['tree',.86],['bed',.14]]]]},
  'banani-commercial':{pole:'utility',every:24,heavy:4,clean:true,trees:[1,2,1],bollards:4,
    slots:[[.5,[['tree',.55],['palm',.2],['tea',.13],[null,.12]]]]},
  'banani-residential':{pole:'utility',every:24,heavy:5,clean:true,hedge:true,trees:[2,0,1],
    slots:[[.2,[['bed',.3],[null,.7]]],[.55,[['tree',.9],['palm',.1]]]]},
  'uttara-sector':{pole:'utility',every:27,heavy:3,trees:[0,1,2],
    slots:[[.48,[['tree',.92],['tea',.08]]],[.84,[['tree',.5],[null,.5]]]]},
  'uttara-highstreet':{pole:'utility',every:27,heavy:3,trees:[1,2,0],flags:.105,bollards:3,
    slots:[[.48,[['tree',.5],['cart',.28],['tea',.22]]],[.84,[['cart',.3],['tea',.14],[null,.56]]]]},
  'nikunja-1':{pole:'lane',colour:0xd9d8d0,every:27,clean:true,trees:[1,2,1],
    slots:[[.48,[['tree',.94],[null,.06]]],[.84,[['tree',.5],[null,.5]]]]},
  'nikunja-2':{pole:'utility',every:27,heavy:3,trees:[1,0,2],
    slots:[[.48,[['tea',.3],['cart',.24],['tree',.3],[null,.16]]]]},
  'airport-road':{pole:'highway',every:27,clean:true,hedge:true,trees:[1,2,0],
    slots:[[.2,[['bed',.8],['tree',.2]]],[.52,[['tree',.6],['palm',.4]]],[.82,[['bed',.7],['tree',.3]]]]}
}

// Whether anybody sells from a cart or a stall at the kerb of a zone, for
// whoever wants to put one there. Streets outside the zones have hawkers.
export const stalls=new Set(['cart','tea','spice'])
export const hawkers=zone=>!rows[zone]||(rows[zone].row??rows[zone].slots.flatMap(([,kinds])=>kinds.map(([kind])=>kind))).some(kind=>stalls.has(kind))

// The cycle racks of the starting points inside the zones found these places
// when the kerbs were still alike everywhere. They stay free, so that a rack
// is where players left it.
export const racks=[[1641,-3316.9],[579,-3401.4],[-718.9,-12176.7],[773.6,-10165.7]]

const corner=node=>node.links.length>2?Math.max(6,...node.links.map(s=>s.width*.5+1.2)):1.55
// The clear stretch of kerb between two junctions, in equal steps with one
// pole in each. All distances are metres from the start of the edge.
export function kerbRun(edge,every){
  const from=corner(edge.start),to=edge.length-corner(edge.end),length=to-from
  const count=Math.max(1,Math.ceil(length/every))
  return {from,to,length,count,step:length/count}
}
export const poleAt=(run,i)=>run.from+run.step*(i+.25)
// Half the length of the pavement each thing takes up, with some air.
const reach={bed:2.3,palm:1.1,tree:.7,cart:1.4,spice:1.6,tea:1.6}
// Every place where something may stand along an edge, as distance and half
// length. Doors, water and buildings take a few of them away again, so this
// is the safe side for whoever needs a gap, such as the gate of a yard.
export function stands(edge,row){
  const run=kerbRun(edge,row.every),list=[]
  if(run.length<0)return list
  for(let i=0;i<run.count;i++){
    const t=poleAt(run,i)
    list.push([t,.45])
    if(run.step<9||!row.slots)continue
    for(const [share,kinds] of row.slots)if(t+share*run.step<=run.to)
      list.push([t+share*run.step,Math.max(...kinds.map(([kind])=>reach[kind]??0))])
  }
  return list
}
export function choose(kinds,t){
  let sum=0
  for(const [,share] of kinds)sum+=share
  t*=sum
  for(const [kind,share] of kinds)if((t-=share)<0)return kind
  return kinds.at(-1)[0]
}
