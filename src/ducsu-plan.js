// DUCSU Bhaban in metres. u runs west and v runs north, because the building
// looks north at Modhur Canteen across an open forecourt.
//
// Documented: the outline (OpenStreetMap), the stair tower with its blue sign
// and mosaic, the recessed gate beside it, the two storeys behind the low
// block, the collection room with a door of its own on the west side, and the
// forecourt with painted court lines (photographs of 2015, 2022, 2025, 2026).
// Interpretation: every room except the collection, and all inner measures.
export const place={id:'ducsu',name:'DUCSU Bhaban',bn:'ডাকসু ভবন',x:-627.45,z:2874.6,yaw:Math.PI,w:54.7,d:56.8,spawn:[26,22.6],meet:[24.4,9.4]}
export const F=.45                                        // three steps up
export const ceiling=3.15                                 // above the floor

export const tower={u:[16.95,22.25],v:[-5.8,-.4],top:8.55}
export const wing={u:[-7.45,13.35],v:[-5.8,1.7],top:6.45}
export const back={u:[-27.15,14.45],v:[-27.2,-5.8],top:4.35}
export const gate={u:15.15,v:-1.6,w:3.6}
export const lobby={u:[13.35,16.95],v:[-5.8,-1.6]}
export const corridor={u:[-6.6,13.35],v:[-5.8,-3.2]}
export const office={u:[5.2,13.1],v:[-3.05,1.45],door:9.1}
export const passage={u:[1.3,3.5],v:[-3.2,1.7]}
export const hall={u:[-7.2,8.7],v:[1.7,13.55],top:3.95,door:{v:8.5,w:1.8}}
export const collection={u:[14.7,22],v:[-17.2,-6],west:{v:-7.5,w:1.35},inner:{u:15.75,w:1.2}}
export const terrace={u:[13.35,23.35],v:[-.4,2.5]}
export const mural={u:19.35,y:.92,w:3.65,h:2.4}
export const kiosk={u:11.15,v:2.75,w:2.7}                // copies and prints

// The painted court on the forecourt. A game needs 13.4 by 6.1 metres.
export const court={u:17.6,v:12.9,l:13.4,w:6.1}

// The open forum uses the terrace as its stage, the mosaic behind it.
export const stage={
  y:F,seat:.44,
  chairs:[0,1,2,3,4,5].map(i=>({u:17.35+i*.93,v:.42,yaw:Math.PI})),
  mic:{u:19.7,v:1.86},moderator:{u:16.55,v:1.55},read:{u:18.6,v:1.7},
  rows:7,first:6.3,pitch:.96,step:.6,side:5,aisle:18.4,gap:.62
}
// Red plastic chairs in two blocks with an aisle. n counts from the west.
export const audience=[]
for(let row=0;row<stage.rows;row++)for(const s of [1,-1])for(let i=0;i<stage.side;i++)
  audience.push({u:stage.aisle+s*(stage.gap+i*stage.step),v:stage.first+row*stage.pitch,row,n:(s>0?stage.side-1-i:stage.side+i)+1,id:'f'+row+'-'+(s>0?'w':'e')+i})

// A projector screen shows the count to everybody on the forecourt.
export const screen={u:9.42,v:5.05,y:1.15,w:3.3,h:1.96}

// The polling room in the low block. The queue stands outside the door.
export const poll={
  desk:{u:5.7,v:5.68},officer:{u:5.7,v:4.93,yaw:Math.PI},clerk:{u:4.5,v:4.93,yaw:Math.PI},ask:{u:5.6,v:6.58},
  booths:[0,1,2].map(i=>({u:6.6-i*1.7,v:12.6})),box:{u:2.4,v:8.6},agent:{u:.6,v:5.1,yaw:Math.PI},
  queue:[[7.4,7.7],[9.9,8.2],[10.9,8.35],[11.8,8.6],[12.7,8.9],[13.6,9.2],[14.5,9.45],[15.4,9.7]]
}
// The count happens in the same room. The board stands clear of the passage.
export const count={table:{u:-.6,v:8.3,w:2.4,d:.9},board:{u:-.75,v:1.98,w:2.7,h:1.55,y:1.15},chief:{u:-1.25,v:9.2,yaw:0},reader:{u:.05,v:9.2,yaw:0},helper:{u:1.1,v:8.6,yaw:.9},marker:{u:-2.35,v:2.85,yaw:-.5}}

// Text panels in the collection room, see ducsu-panels.js.
export const panelSize=[1.02,1.5]
export const panels=[
  {id:'start',u:14.73,v:-8.75,yaw:Math.PI/2},{id:'language',u:14.73,v:-10.75,yaw:Math.PI/2},
  {id:'name',u:14.73,v:-12.75,yaw:Math.PI/2},{id:'upsurge',u:14.73,v:-14.75,yaw:Math.PI/2},
  {id:'war',u:15.72,v:-17.17,yaw:0},{id:'gap',u:17.38,v:-17.17,yaw:0},
  {id:'poll2019',u:19.04,v:-17.17,yaw:0},{id:'poll2025',u:21.97,v:-14.75,yaw:-Math.PI/2}
]
export const notice={u:9.6,v:-5.76,y:1.05,w:2.6,h:1.35,yaw:0}       // corridor, opposite the office
export const seatBoard={u:12.98,v:-1.62,y:1.1,w:1.5,h:1.1,yaw:-Math.PI/2}
export const desks=[{u:6.75,v:-.4,yaw:0},{u:9.1,v:.3,yaw:0},{u:11.5,v:-.4,yaw:0}]
// Small framed pictures over the panels, as the walls are hung in the
// photographs. The pictures themselves are our own and show no person.
export const frames=[
  ...Array.from({length:12},(_,i)=>({u:14.71,v:-8.3-i*.66,y:F+2.4+.06*(i%2),yaw:Math.PI/2,w:.44,h:.34,i})),
  ...Array.from({length:9},(_,i)=>({u:15.7+i*.62,v:-17.19,y:F+2.4+.06*(i%2),yaw:0,w:.42,h:.34,i:i+3}))
]
