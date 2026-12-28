// The Bijoy Sarani crossing, in game metres (+x east, +z south). Its metro
// station is another place, 640 m to the west.
//
// From the map: the roads and their one-way directions, two police boxes, the
// bus stop and the footbridge. Reported: lights worked from a police box since
// 30 August 2025, by themselves or by hand; no right turn for traffic from
// Jahangir Gate since 25 January 2025; cameras in 2026. Nobody describes the
// lamps, the paint, the islands or the timing, so those are an interpretation.
// See docs/living-dhaka-sources.md.
import tags from './one-way.json' with {type:'json'}

const {hypot,min,max,abs,sin,cos}=Math
export const centre=[-1118.3,-490]
// The part of the street that has this paint instead of the ordinary one.
export const area=[-1262,-664,-1012,-282]
export const inArea=(x,z,r=0)=>x>area[0]-r&&x<area[2]+r&&z>area[1]-r&&z<area[3]+r
export const directions=tags.links

// Four arms, clockwise. `stop` runs from the median to the kerb, on the left of
// the driver. `links` are the streets that reach it, as [from, to]. `entry` is
// the walkers' line over the lanes that come in, `exit` the one over the lanes
// that go out, both from the kerb to the island in the middle.
export const arms={
  n:{id:'n',bn:'জাহাঙ্গীর গেট',en:'Jahangir Gate',dir:[.06,.998],stop:[[-1117.2,-529],[-1104.8,-529]],
    links:[[[-1116,-570],[-1112,-503]]],
    entry:[[-1103.2,-525],[-1117.6,-525]],exit:[[-1147.4,-525],[-1123.2,-525]],turns:['s','e']},
  e:{id:'e',bn:'তেজগাঁও',en:'Tejgaon',dir:[-.987,.162],stop:[[-1084,-491.6],[-1084,-470.2]],
    links:[[[-1063,-487],[-1124,-477]],[[-1063,-487],[-1094,-474]]],
    entry:[[-1088,-466.6],[-1088,-491.6]],exit:[[-1088,-510.4],[-1088,-492.4]],turns:['w','s','n']},
  s:{id:'s',bn:'ফার্মগেট',en:'Farmgate',dir:[-.083,-.997],stop:[[-1118.8,-434],[-1130.4,-434]],
    links:[[[-1105,-234],[-1123,-449]]],
    entry:[[-1132.4,-438],[-1118.4,-438]],exit:[[-1099.4,-438],[-1113.4,-438]],turns:['n','w','e']},
  w:{id:'w',bn:'বিজয় সরণি',en:'Bijoy Sarani',dir:[1,-.02],stop:[[-1159,-495],[-1159,-518.8]],
    links:[[[-1180,-502],[-1126,-503]],[[-1200,-510],[-1150,-512]]],
    entry:[[-1155,-521.2],[-1155,-493.2]],exit:[[-1155,-459.8],[-1155,-486.8]],turns:['e','n','s']}
}
export const order=['n','e','s','w']
export const zebra=1.9                        // half its width

// Raised medians. [z, x of the middle, half the width], north to south. They
// stand between the two carriageways, where no lane of the game runs.
export const medians=[
  [[-640,-1119.4,2.9],[-629,-1119.7,2.9],[-583,-1121.2,2.2],[-570,-1121.8,2.2],[-541,-1121,2.6],[-527.3,-1120.4,2.9]],
  [[-522.7,-1120.2,2.9],[-518.6,-1120,1.5]],
  [[-442.4,-1116.3,1.4],[-440.3,-1116.1,2.4]],
  [[-435.7,-1115.8,2.4],[-407,-1114.2,1.6],[-359,-1109.9,1.8],[-300,-1104.6,2]]
]
export const kerb=.16
// The islands between the carriageways of the two cross streets, which the
// streets themselves leave open: [x, north edge, south edge].
export const islands=[
  [[-1212.5,-496,-495.7],[-1205,-495.69,-494.42],[-1198.5,-495.24,-493.23],[-1192,-494.8,-492.05],[-1185.5,-494.36,-490.86],[-1179,-494.02,-489.72],
    [-1166,-494.26,-487.45],[-1153,-494.5,-485.17],[-1146.5,-494.62,-484.03],[-1134.6,-494.84,-484.55]],
  [[-1102.4,-494.19,-488.65],[-1080.3,-492.38,-492.3]]]
export const podium={x:-1118.3,z:-490,r:1.7,h:.3}

// Is this on a median, and how far from its middle line? `r` widens it.
export function onMedian(x,z,r=0){
  for(const m of medians){
    if(z<m[0][0]-r||z>m.at(-1)[0]+r)continue
    let i=1;while(i<m.length-1&&z>m[i][0])i++
    const [z0,x0,w0]=m[i-1],[z1,x1,w1]=m[i],t=max(0,min(1,(z-z0)/(z1-z0)))
    const off=x-x0-(x1-x0)*t
    if(abs(off)<w0+(w1-w0)*t+r)return {off,long:m.length>2,at:t,part:i,median:m}
  }
  return null
}
export const island=(x,z,r=0)=>inArea(x,z,3)&&(hypot(x-podium.x,z-podium.z)<podium.r+r||!!onMedian(x,z,r))

// Masts with an arm over the lanes and a short post at the kerb. Lamps and
// boards look at the drivers of their arm.
export const clearance=5.7                    // a double-decker bus is 4.4 m
export const masts=[
  {arm:'n',x:-1119.4,z:-528.6,reach:9.4},{arm:'s',x:-1116.9,z:-434.4,reach:9},
  {arm:'e',x:-1083.6,z:-492.1,reach:12.4},{arm:'w',x:-1159.4,z:-493.4,reach:13.6}]
export const posts=[
  {arm:'n',x:-1103.1,z:-529.6},{arm:'s',x:-1132,z:-433.4},
  {arm:'e',x:-1083.4,z:-468.1},{arm:'w',x:-1159.6,z:-521}]
export const facing=arm=>{const [x,z]=arms[arm].dir;return Math.atan2(-x,-z)}

// The map shows one police box beside the garden and one on the east side of
// the crossing, where the game has lanes. That one stands on the island.
export const boxes=[
  {id:'control',x:-1099.9,z:-491.5,yaw:-Math.PI/2,mapped:[-1105.3,-476.4]},
  {id:'west',x:-1169.4,z:-462.6,yaw:2.74,mapped:[-1167.1,-472]}]
// One tall mast with floodlights for the whole crossing.
export const flood={x:-1141.5,z:-489.4,h:19,centre:[-1121,-489],r:36}
export const footbridge={mapped:[[[-1120.6,-343.6],[-1121.7,-369.3]],[[-1121.2,-358.9],[-1097.1,-360]],[[-1097.7,-373.1],[-1095.5,-344.1]]]}

// Pavements between the kerb ends of the zebras, 'n.entry' and so on, and on to
// where people come from and go to. The one in the south-east crosses the mouth
// of a small street.
export const corners=[
  ['n.entry','e.exit',[[-1101.8,-512.6]]],['e.entry','s.exit',[[-1097.6,-453.2],[-1098.4,-441.6]]],
  ['s.entry','w.exit',[[-1134,-446.5],[-1144.5,-455.5]]],['w.entry','n.exit',[[-1148,-524.2]]]]
export const outward={
  'n.entry':[[-1104.1,-531.5],[-1105,-591],[-1103.5,-600]],'n.exit':[[-1146.5,-552.5],[-1147.4,-552.8],[-1159,-541]],
  'e.exit':[[-1055,-509],[-1028.5,-513.5]],'e.entry':[[-1084,-469.3],[-1056,-478.5],[-1031,-480.5]],
  's.exit':[[-1097,-396],[-1095.6,-372]],'s.entry':[[-1133,-433],[-1127,-380]],
  'w.exit':[[-1195,-475],[-1214.5,-479.5]],'w.entry':[[-1161,-519.8],[-1207.5,-520],[-1221,-523]]}

// Where a stop line cuts the middle of a street, in metres from its start.
export function lineOn([a,b],[p,q]){
  const dx=b[0]-a[0],dz=b[1]-a[1],l=hypot(dx,dz),ex=q[0]-p[0],ez=q[1]-p[1]
  const cross=dx*ez-dz*ex
  return ((p[0]-a[0])*ez-(p[1]-a[1])*ex)/cross*l
}
// Which arms still send traffic over the lanes that leave towards this one?
export const into=id=>order.filter(a=>arms[a].turns.includes(id))
// May people start to cross? The lanes that come in are free while their light
// is red, the ones that go out while nobody has green who may turn into them.
export const free=(id,half,lights)=>half==='entry'?lights[id]==='red':into(id).every(a=>lights[a]==='red')

// Direction boards some way before the line: a post at the left kerb, clear of
// the shops behind the pavement, and the plate on two arms over the lane, so
// high that every bus passes below. `x` and `z` are the middle of the plate. A
// small sign leads people on foot to the metro.
export const boards=[
  {tile:'n',x:-1108.1,z:-579.79,post:[-1106.14,-579.91],yaw:facing('n')},{tile:'s',x:-1125.65,z:-392.3,post:[-1127.62,-392.13],yaw:facing('s')},
  {tile:'w',x:-1215.93,z:-518.43,post:[-1215.97,-520.4],yaw:facing('w')},{tile:'e',x:-1050.56,z:-482.08,post:[-1050.24,-480.14],yaw:facing('e')}]
export const metroSigns=[{x:-1176,z:-468.4,yaw:2.75,tile:'metroR'},{x:-1158.6,z:-521.9,yaw:0,tile:'metroL'}]
// The footbridge over the road to Farmgate, see bijoy-street.js.
export const bridge={z:-359.4,w:2.2,deck:5.95,from:-1126.9,to:-1093.1,stair:1.8,run:13.6,pier:-1109.9}
// Trees, poles and carts of the ordinary street keep clear of what stands
// here, and out of the drivers' view of a board. Whole houses never move for
// a sign, so the wide circles that houses ask about are not answered.
const clear=[...masts,...posts,...metroSigns,flood].map(m=>[m.x,m.z,.1]).concat(boxes.map(b=>[b.x,b.z,.9]),
  boards.flatMap(({post:[x,z],yaw})=>[0,4,8,12].map(d=>[x+sin(yaw)*d,z+cos(yaw)*d,d?.2:1.3])),
  [bridge.from+bridge.stair/2,bridge.to-bridge.stair/2].flatMap(x=>[-1,1].flatMap(s=>[1,5,9,13].map(d=>[x,bridge.z+s*d,.6]))),
  order.flatMap(id=>[arms[id].entry[0],arms[id].exit[0]].map(([x,z])=>[x,z,.6])))
export const crossingGround=(x,z,r=0)=>r<2.6&&inArea(x,z,6)&&clear.some(([u,v,w])=>(x-u)**2+(z-v)**2<(r+w)**2)
