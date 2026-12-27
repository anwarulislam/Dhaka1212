// Where things stand at Gulshan 2, in front of a school on Road 45, on Banani
// Road 11 and by the Banani lake. Read by the builders, the running places and
// the tests, so a table and whoever eats at it never part.
//
// The plots come from the map (© OpenStreetMap contributors, ODbL) and were
// checked against the roads and the water of the game: the lane is the western
// arc of Road 46, which has no traffic here, and the path is the mapped
// footpath along the west shore of the lake. Real are those lines, the width of
// the lane, and that people eat there at night. The houses, shops, school and
// every name on a board are invented.
//
// u runs to the right and v to the front of a plot, in metres. A yaw is that of
// a person: 0 looks along -v.
import {away} from './uttara-life.js'

const {PI,cos,hypot,sin}=Math
export const plots={
  office:{x:1414,z:-3794,yaw:-2.75,w:72,d:82},
  lane:{x:1361.2,z:-3876.4,yaw:.296,w:44,d:50},
  school:{x:1369,z:-3739.7,yaw:.027,w:40,d:24},
  eleven:{x:893.8,z:-3390.4,yaw:-.15139085,w:48,d:26},
  lake:{x:971.25,z:-3452,yaw:-PI/2,w:40,d:44}
}
export const area=p=>[-p.w/2,-p.d/2,p.w/2,p.d/2]
// From the frame of one plot into that of another.
export function frame(from,to){
  const c=cos(from.yaw),s=sin(from.yaw),k=cos(to.yaw),t=sin(to.yaw)
  const at=(u,v)=>{const x=from.x+c*u+s*v-to.x,z=from.z-s*u+c*v-to.z;return [x*k-z*t,x*t+z*k]}
  const [x,z]=at(0,0)
  return {at,x,z,turn:from.yaw-to.yaw,yaw:a=>a+from.yaw-to.yaw}
}
export const same={at:(u,v)=>[u,v],x:0,z:0,turn:0,yaw:a=>a}
// The lane on the other side of the avenue belongs to the same place as the
// tower: office people go there at one, and at night that is where they end up.
export const inLane=frame(plots.lane,plots.office)
export const home=(u,v)=>inLane.at(u,v)
const corners=([a,b,c,d])=>[[a,b],[c,b],[c,d],[a,d]].map(p=>home(...p))
export const laneArea=(list=>[Math.min(...list.map(p=>p[0])),Math.min(...list.map(p=>p[1])),Math.max(...list.map(p=>p[0])),Math.max(...list.map(p=>p[1]))])(corners(area(plots.lane)))
export const inTheLane=(u,v)=>away([laneArea],u,v)<away([area(plots.office)],u,v)

// ---- the tower ---------------------------------------------------------------
// Kerb of the avenue along the front, measured.
const kerb=u=>u>0?44.6+.11*u:u>-27?44.6+.022*u:44+.115*(-27-u)
export const office={
  kerb,
  // One way through the forecourt: in at the east, out at the west, as the
  // avenue runs. The boom lies across the way in.
  link:26.7,strip:25.3,wide:5,
  guardYaw:2.42,
  boom:{at:[-29.45,35],reach:5.15,guard:[-23.45,35.7],box:[-32.6,36.3]},
  stopAtBoom:[-26.7,39.4],drop:[-8.4,24.5],
  car:[[-66,50.2],[-56,49.3],[-44,47.6],[-35,46.5],[-29.4,44.6],[-26.9,41.6],[-26.7,37],[-26.6,31.4],[-23.4,26.4],[-16,24.7],[-8.4,24.5],[6,25.1],[17,25.3],[24.4,27.6],[26.7,33],[27.2,41],[30.4,47.4],[38,50],[52,51],[78,52.8]],
  // Three readers on the east half of the entrance, the west half stays open.
  readers:{at:2.2,lanes:[-3.65,-2.45,-1.25],posts:[-4.25,-3.05,-1.85,-.65],long:1.5,shut:0},
  queue:lane=>i=>[lane+.1*(i%2?1:-1),3.7+.78*i],
  lift:[[-2.1,-1.6],[-5.9,-9.2],[-6.2,-18.6],[-5.2,-21.8],[-1.4,-22.4]],
  door:[3.1,4.3],
  west:[[63,48.4],[43,46.2],[30,43.7],[20,42.6],[6.7,42.9],[3.2,40.2],[1.4,34.4],[.8,29.4],[.5,20],[.2,12.6]],
  east:[[-57,45.2],[-41,43.4],[-31,42.4],[-20,42.2],[-6.7,42.9],[-3.2,40.2],[-1.5,34.4],[-1.2,29.4],[-.9,20],[-1,12.6]],
  front:[[63,48],[43,46.8],[24,44.5],[4,42.9],[-16,42],[-36,42.8],[-57,45.6]],
  // Where people wait in the evening: in a row along the kerb, for the bus.
  waiting:[[39.6,46.4],[37.9,46.2],[36.3,46.1],[34.6,45.9],[33.1,45.8],[31.6,45.6],[30.1,45.5]],
  rides:[[-9.6,20.5],[-7.9,20.2],[-11.3,20.3]],
  // Behind the wall of the reception, where the lifts are. Nobody sees them go.
  // Feet stand on the paving, which lies a hand above the land.
  level:(u,v)=>v>41?.13:.085,
  benches:[[-16.28,21.77],[16.28,21.77]]
}

// ---- the lane at night and at noon, in its own frame -------------------------
export const lane={
  middle:[[-1,30],[-.6,24],[0,12],[2,0],[7,-12],[15,-25]],half:3.1,
  pavement:[[-5.2,27],[-5,23.8],[-4.4,11.5],[-2.2,-1.2],[3.1,-14],[9.4,-24.4]],
  // Three houses on the west side, each turned with the bend.
  houses:{shop:{at:[-6.05,17.9],yaw:1.526,w:12.6,d:15.4},rice:{at:[-4.65,4.9],yaw:1.406,w:12.4,d:15},desk:{at:[-.75,-8.2],yaw:1.178,w:13.4,d:12.6}},
  tower:{at:[15,15.4],yaw:-PI/2,w:18.4,d:6.8},
  box:[12.9,23.4],
  // Where stalls stand from eight in the evening. By day it is a car park.
  cars:[[9.6,20.6],[9.6,17.7],[9.6,11.9],[9.6,9]],
  stalls:{
    grill:{at:[12,19.6],yaw:-PI/2,w:2.5,vendor:[13.15,19.9],helper:[13.1,18.7],queue:[[10.9,20.1],[10.1,20.5],[9.3,20.9],[8.5,21.3]]},
    fuchka:{at:[12.2,13.5],yaw:-PI/2,w:1.7,vendor:[13.3,13.5],queue:[[11.1,13.6],[10.3,13.9],[9.5,14.2],[8.7,14.4]]},
    pot:{at:[11.9,7.7],yaw:-PI/2,w:2.1,vendor:[12.95,7.7],queue:[[10.8,7.8],[10,8.1],[9.2,8.4],[8.4,8.6]]},
    boot:{at:[7.9,2],yaw:-PI/2,w:1.5,vendor:[8.72,2],car:[11.6,2],queue:[[6.8,2.2],[6.1,2.9],[5.6,3.7],[5.2,4.5]]},
    sweet:{at:[-3.75,8.9],yaw:1.42,w:1.5,vendor:[-4.75,9.1],queue:[[-2.6,9.1],[-1.9,9.6],[-1.2,10.2],[-.7,10.9]]}
  },
  // High round tables to stand at, low ones with stools.
  high:[[7,18.1],[7.1,11.2],[6.7,6.6]],low:[[10.3,16.9],[10.2,10.7]],
  bench:[-5.25,19.4],
  poles:[[4.1,23.6],[4.3,17.2],[4.9,9.4],[4.2,.9],[14.3,21.6],[14.4,10.9],[14.2,4.2]],
  generator:[14.2,9.5],
  // How people come in from the avenue, from either side, and out at the back.
  routes:[[[-51,25.6],[-28,25.5],[-6,25.3],[.6,21],[1.6,15],[2,8],[2.9,0],[7,-12],[14.6,-24.3],[18,-31]],[[54,19.8],[44,22],[34,23.8],[17,25.3],[6.2,24.6],[1.9,21],[1.6,15],[2,8],[2.9,0],[7,-12],[14.6,-24.3],[18,-31]]],
  // The rice counter, in the frame of its house.
  rice:{room:[-6,2.4],deep:4.6,counter:[-4,-.55],vendor:[-4.6,-1.55],helper:[-3.2,-1.6],queue:[[-3.4,.75],[-3.35,1.55],[-3.3,2.35],[-3.2,3.15]],
    tables:[[-.6,-1.5],[1.35,-3.1]],out:[[.5,1.35],[3.7,1.35]]}
}
// From the frame of a house in the lane into that of the lane.
export const at=({at:[u,v],yaw},x,z)=>[u+cos(yaw)*x+sin(yaw)*z,v-sin(yaw)*x+cos(yaw)*z]
export const ring=([u,v],r,n,turn=0)=>Array.from({length:n},(_,i)=>{const a=turn+i/n*PI*2;return {at:[u+r*sin(a),v+r*cos(a)],yaw:a}})

// ---- the school --------------------------------------------------------------
export const school={
  front:-3.4,wall:3.2,gate:2.2,door:[0,-3.1],line:[0,6.6],guard:[2.7,8.9],keeper:[-2.9,4],
  // From round the corner in the west, where the next road begins.
  pavement:[[-31.4,-38],[-29.8,-24],[-28.3,-8],[-27.6,6.6],[-25,10.4],[-12,10.6],[0,10.5],[21,10.7],[48,10.9]],
  shade:[[-12.4,6.4],[-6.4,6.4]],
  cars:[[7.4,6.2,0x8d9297],[10.3,6.2,0xe6e3da],[13.2,6.2,0x23303c],[16.1,6.2,0x7a2a2e]],rickshaws:[[-17,8.9,.0],[-14.6,8.9,.0]],
  // Where guardians stand and sit.
  waiting:[[-13.1,7.6,PI-.5],[-11.6,7.8,PI-.3],[-10,6.9,-1.9],[-8.4,7.3,-2.4],[-6.9,7.9,PI-.2],[-5,7.4,-2.2],[-9.2,5.2,-1.6],[4.6,5.3,1.9],[5.1,7.4,2.2]],
  snack:[-3.7,8.7]
}

// ---- Banani Road 11 ----------------------------------------------------------
export const eleven={
  front:4,houses:[[-24,-14.6,5],[-14.6,-5.4,6],[-5.4,4.6,4],[4.6,13.4,5],[13.4,24,7]],
  first:3.7,
  pavement:[[-40,11.5],[-27.4,11.3],[-23.6,8.5],[0,8.3],[24.6,8.5],[28,11.3],[40,11.5]],
  // Café with a glass front, in the second house.
  cafe:{door:[-7.2,4],room:[-14.2,-5.8],deep:6,tables:[[-12.4,1.9],[-9.8,1.7],[-12.2,-.7]],counter:[-7.4,-1.2]},
  // A stair on the street side goes up to the terrace of the third house.
  stairs:{from:-5,to:1.9,v:5.4,w:1.4},terrace:{u:[-5.3,4.5],v:[-.6,4],tables:[[-3.6,2.2],[-.7,2.3],[2.1,2.3]]},
  // The window of the fourth house, where riders and everybody else wait.
  window:{at:[8.9,4],w:3.4,vendor:[9.4,2.95],helper:[8,2.6],queue:[[8.2,5.05],[7.9,5.85],[7.5,6.6],[7.1,7.3]],riders:[[10.9,5.2],[12,5.6],[12.9,5]],bell:[4.95,4.02]},
  bikes:[[8.6,11.6],[9.7,11.6],[10.8,11.6],[11.9,11.6],[13,11.6]],
  pickup:[0,12],meet:[-4.6,10.1],flowers:[-9.4,10.6],
  car:[[-78,15],[-34,15],[-18,14.9],[-10.5,13.6],[-5,12.2],[0,12],[3.4,12.2],[8,14],[14,15],[34,15],[78,15]],
  ride:[[0,0],[0,2.2],[2.6,3.4],[10,3.5],[70,3.5]],
  kerb:13.4
}

// ---- the lake ----------------------------------------------------------------
export const lake={
  path:[[-46,-11.2],[-20,-10.9],[-5,-10.9],[9,-15.6],[21.6,-22],[31,-38]],half:1.35,
  alley:3.4,houses:[[-19.9,-3.7],[3.7,19.9]],deep:[1,18.6],
  benches:[[-14.5,-14.3],[-7,-14.4],[2.4,-17.4]],
  tea:[-1.4,-8.3],guard:[2.2,16.4],lamps:[[-17.5,-8.6],[-7.6,-8.7],[4.6,-11.2],[14.6,-16]],
  trees:[[-18.4,-16.4,9],[-10.8,-17.6,8.4],[-2.6,-18.9,9.6],[7.8,-20.2,8.2],[-12.6,-5.6,9.4],[6.6,-6.6,8.8],[13.6,-10.4,9.8],[18,-14,7.6]],
  shore:-21.4
}
export const distance=(a,b)=>hypot(a[0]-b[0],a[1]-b[1])
