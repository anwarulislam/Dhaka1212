// Curzon Hall, Doyel Chattar and the Central Shaheed Minar: the numbers that
// both the buildings (landmark-du-south.js) and the life around them share.
// Local metres of each site, u to the right and v towards the front.
//
// The Shaheed Minar is measured from open photographs of 2011 to 2024 against
// the usual height of 14 m, its ground from open map data and an aerial
// picture of 2020. Where each step and band lies is our reading.
import {yawOf} from './street-flow.js'

const {PI,sin,cos,tan,hypot,atan2}=Math

export const minar={
  half:27,                                             // the flights are 54 m wide
  // [foot v, rise, run, number of steps], from the forecourt to the top.
  flights:[[2.4,.75,1.9,5],[-7.2,.9,2.3,6]],
  terrace:.75,top:1.65,
  // The low plinth with the pale kerb, on which the frames stand.
  plinth:{y:1.95,from:-14.6,to:-29.6,half:14.4},
  masts:{u:29.4,v:-9.8,turn:1.15},
  frames:{v:-22.5,bend:9.2,high:14,lean:2.75},
  disc:{y:6.3,r:5,v:-1.45},
  // White lines run from the monument over every floor and down the steps.
  focus:-31,rays:[-.86,-.58,-.33,-.105,.105,.33,.58,.86],
  // The forecourt widens towards the street between two low marble walls.
  wall:{from:[27.3,2.6],to:[35.4,21.5]},front:34,
  // Painted rings. The big one is painted anew every February.
  alpana:[[0,14.5,6.4],[-16.5,21,4.3],[17,22,4.1],[-15,-3,2.6],[14.5,-3,2.6]]
}
export const minarLevel=v=>{
  let y=0
  for(const [foot,rise,run] of minar.flights)y+=rise*Math.max(0,Math.min(1,(foot-v)/run))
  return y
}
export const onPlinth=(u,v)=>Math.abs(u)<minar.plinth.half&&v<minar.plinth.from&&v>minar.plinth.to
export const minarFloor=(u,v)=>onPlinth(u,v)?minar.plinth.y:minarLevel(v)

export const doyel={
  basin:6.95,rim:.98,water:.62,                        // the wall with the pictures
  dish:{y:1.42,h:.44,r:4.35},                          // on two pillars, a little above the rim
  fence:{r:12.9,gate:2.3},                             // brick, steel tubes, open to the south
  lamps:22
}

// On a circle round the middle of a site, 0 towards the front.
export const ring=(r,a)=>[r*sin(a),r*cos(a)]
export const face=(a,b)=>yawOf(b[0]-a[0],b[1]-a[1])
export const gap=(a,b)=>hypot(a[0]-b[0],a[1]-b[1])
export {PI,sin,cos,tan,atan2}

// ---- the row of stalls -----------------------------------------------------
// North pavement of the road from Doyel Chattar to the High Court crossing, in
// front of the children's academy. World metres; `rear` is where the pavement
// of the street ends. The stalls keep to its last metre and the strip behind.
export const bazar={x:100,z:3540,from:71,to:141,gate:[115.3,120.6],academy:{x0:46,x1:186,z0:3462,z1:3534}}
export const rear=x=>x<92?3543-(x-76)*.006:3542.9-(x-92)*.0655
export const slope=x=>x<92?0:atan2(.0655,1)
export const stalls=[
  {id:'plants',x:79.4,w:11.2},{id:'clay',x:89.4,w:5.6},{id:'cane',x:96.1,w:5.6},{id:'toys',x:102.4,w:4.8},{id:'lamps',x:108.3,w:5},
  {id:'pots',x:124.4,w:5.6},{id:'jute',x:130.9,w:5},{id:'frames',x:136.8,w:4.6}
].map(s=>({...s,z:rear(s.x)-.35,yaw:slope(s.x)}))
export const stall=id=>stalls.find(s=>s.id===id)
// A point of a stall: along the row, and out towards the street.
export const spot=(s,a,out)=>[s.x+a*cos(s.yaw)+out*sin(s.yaw),s.z-a*sin(s.yaw)+out*cos(s.yaw)]

// Shoes stay in a row at the foot of the steps.
export const shoes={u:8.4,v:3.25,gap:.34,most:10}
// Two more benches on the path in front of Curzon Hall. The other four are
// for the player, see freedom-seats.js.
export const benches=[[31,6.3],[-31,6.3]]

// The yard of the academy behind the stalls. Nothing that the city makes up
// itself may stand here.
export const inYard=(x,z,r=0)=>x>-12-r&&x<193+r&&z>3452-r&&z<Math.min(3543,rear(x)+.4)+r
