// One drawing of the TSC block, in metres. The blockout, the finished model,
// the walls you bump into, the seats, the sound and the review sheet in
// docs/living-dhaka all read these numbers, so they can never drift apart.
//
// Two frames. The plot uses the axes of landmark-du.js: u to the west, v to
// the north, Raju at v 64. The hall turns a quarter: x across the seats, z
// from the stage (negative) to the lawn doors (positive).
//
// The outline comes from the mapped footprint. Rows, stage, foyer, doors and
// heights are our interpretation. No measured plan of the hall was found.
const sides=[-1,1]

export const hall={
  at:[22.7,-33.5],yaw:-Math.PI/2,
  radius:11.55,rise:11.08,length:40,        // parabolic vault, unchanged
  wall:10.35,                               // panelled side walls inside it
  gable:18.72,                              // glazed front and brick back
  inner:13.2,foyer:3.7,                     // wall and ceiling of the foyer
  rake:{high:.9,from:-6.9,to:9.1},          // sloping floor under the seats
  stage:{front:-9.6,back:-17.2,half:7.6,height:1,opening:6.6,head:6},
  canopy:{from:18.32,to:22.78,half:17.85,height:3.38,posts:[2,6,10,14],line:22.12},
  // Clear openings. A leaf is half the opening and swings into the foyer.
  doors:{
    street:[{x:0,w:3.6},{x:-6.79,w:1.75},{x:6.79,w:1.75}],
    inner:[{x:0,w:1.9},{x:-8.9,w:1.8},{x:8.9,w:1.8}],
    height:2.5,innerHeight:2.05
  },
  steps:{run:1.5,rise:.9},                  // foyer up to the back row
  wings:{x:8.55,w:1.3,run:1.7}              // side steps up to the stage
}

// Height of the walking surface inside the hall, stage excluded.
export function hallFloor(z){
  const {high,from,to}=hall.rake
  if(z>hall.inner)return Math.max(0,high*(1-(z-hall.inner)/hall.steps.run))
  return high*Math.min(1,Math.max(0,(z-from)/(to-from)))
}
// Clear height under the vault at a distance from the middle.
export const vault=x=>hall.rise*(1-(x/hall.radius)**2)
export const toPlot=(x,z)=>[hall.at[0]-z,hall.at[1]+x]
export const toHall=(u,v)=>[v-hall.at[1],hall.at[0]-u]

// Sixteen rows of twenty-four. Row ক is at the stage. Seats 1 to 12 stand
// left of the middle aisle for somebody facing the stage.
export const rowNames=['ক','খ','গ','ঘ','ঙ','চ','ছ','জ','ঝ','ঞ','ট','ঠ','ড','ঢ','ণ','ত']
export const seating={rows:16,side:12,first:-6.4,pitch:1,gap:.56,aisle:.95,height:.44,back:.9,
  block:[-.09,.24]}                         // depth of a row you cannot walk through
export const rowZ=row=>seating.first+row*seating.pitch
export const seats=[]
for(let row=0;row<seating.rows;row++)for(let n=1;n<=seating.side*2;n++){
  const left=n<=seating.side,i=left?seating.side-n:n-seating.side-1
  const x=(left?-1:1)*(seating.aisle+(i+.5)*seating.gap),z=rowZ(row)
  // Leave by the nearer aisle, keeping to the gap in front of the row.
  const inner=i<seating.side/2
  seats.push({id:`r${row+1}-${n}`,row,n,x,z,y:hallFloor(z),label:`${rowNames[row]} ${n}`,
    aisle:[(left?-1:1)*(inner?.3:8.62),z-.44]})
}
export const seatById=new Map(seats.map(s=>[s.id,s]))

// People and equipment on the stage. y is the height above the hall's zero.
export const stage={
  lectern:{x:-3.7,z:-11.35,yaw:Math.PI},stand:{x:0,z:-10.9,yaw:Math.PI},
  desks:[{x:-4.3,z:-13,yaw:Math.PI-.32},{x:4.3,z:-13,yaw:Math.PI+.32}],
  chair:{x:0,z:-14.4,yaw:Math.PI},
  panel:[-2.7,-.9,.9,2.7].map(x=>({x,z:-13.2,yaw:Math.PI})),
  backdrop:{z:-16.6,w:11.6,h:4.1,y:1.5}
}
export const mics={
  lectern:{x:-3.7,y:2.2,z:-11.2},stand:{x:0,y:2.52,z:-10.74},
  left:{x:-4.1,y:2.05,z:-12.6},right:{x:4.1,y:2.05,z:-12.6},hand:{x:0,y:1.6,z:-8.4}
}
export const soundDesk={x:-3.7,z:10.55,w:2.2,d:.78}
export const fans=[-4.5,.5,5.5,10.5].flatMap(z=>sides.map(s=>({x:s*3.9,y:5.85,z})))

// Loudspeakers. The first two hang beside the stage. The horn on the arcade
// carries the microphone, thin and distant, to the gate on the street.
export const speakers=[
  {id:'left',x:-7.35,y:3.5,z:-9.35},{id:'right',x:7.35,y:3.5,z:-9.35}
].map(s=>{const [u,v]=toPlot(s.x,s.z);return {...s,u,v}})
export const horn={id:'horn',u:6.1,y:4.3,v:6.55,yaw:0}

// Outside. The food stands on the pavement between the plot and the kerb of
// the roundabout, west of the gate, clear of both seasonal fairs.
export const gate={u:0,v:33,half:6}
export const kerb=43.7
export const boards=[
  {id:'gate',u:7.7,v:32.3,yaw:0,w:2.5,h:1.7,y:.75},
  {id:'foyer',hall:{x:-4.35,z:13.38},yaw:hall.yaw,w:2.5,h:1.7,y:1.05}
].map(b=>b.hall?{...b,u:toPlot(b.hall.x,b.hall.z)[0],v:toPlot(b.hall.x,b.hall.z)[1]}:b)
export const cart={u:11.7,v:36.7,yaw:-Math.PI/2,l:1.75,w:.86,      // serves towards the gate
  vendor:[12.75,36.7],queue:[[10.25,36.7],[9.7,37.62],[9.35,38.6],[9.6,39.6]],
  stools:[[13.4,39.3],[12.3,39.9],[14.4,38.6],[14.7,39.9],[13.2,40.7]]}
export const tong={u:-12.3,v:37,yaw:Math.PI/2,l:2.1,w:1.15,        // tea under a tin roof
  vendor:[-13.35,37],stools:[[-9.4,35.6],[-8.6,36.6],[-8.9,37.8],[-10.1,38.4],[-10.9,34.9],[-9.9,34.3]]}

// Clearance a visitor keeps when the camera and other people are around.
export const walker=.24
export const lanes={middle:2*seating.aisle,side:hall.wall-seating.aisle-seating.side*seating.gap,
  row:seating.pitch-(seating.block[1]-seating.block[0]),front:hall.rake.from-.14-hall.stage.front}
