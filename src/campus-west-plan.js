// Where things are at Kala Bhaban, the Central Library, Charukala and Hakim
// Chattar. The builders, the people and the prompts all read this. Local
// metres of each site: u to the right, v towards the front.
const {PI,cos,hypot,sin}=Math

export const arts={
  // The tower with the three star windows stands far in front of the wings.
  tower:{w:7.65,back:-6.2,front:4,top:17.6},hall:{w:5.6,y:.6,back:-14.6},
  porch:{w:7.3,front:12.3,spring:3,crown:5.55},
  wing:{from:7.65,to:58.5,line:-3,wall:-6.4,y:.6,storey:3.8,bays:10},
  steps:[2,7],                                      // bays with a way down to the lawn
  court:{w:14,back:-46},
  room:{from:12.9,to:23.1,front:-6.52,back:-14.2,door:14},
  rows:[16.4,17.75,19.1,20.45,21.8],aisles:[-8.9,-12.5], // desks of the class
  // The round seat of Bottola, who sits where on it, and a free place.
  banyan:{at:[31,33],r:4.3,h:15,spread:10.5,seats:[-2.02,-1.77,-1.5,-2.42],free:-1.17},
  stage:{u:14.75,y:.76},teacher:[[14.15,-9.5],[13.55,-10.7]],
  sculpture:[0,31]
}
arts.bay=(arts.wing.to-arts.wing.from)/arts.wing.bays
export const bayAt=k=>arts.wing.from+(k+.5)*arts.bay
// Somebody who sits in the class faces the board on its west wall.
export const pupil=[22.12,-8.9]
export const boards={
  // site, frame: middle, foot, front face, size, turn
  hallLeft:[-5.52,1.75,-9.2,3.6,1.5,PI/2],hallRight:[5.52,1.75,-9.2,3.6,1.5,-PI/2],
  wingLeft:[-20.4,1.75,-6.2,3.2,1.4,0],wingRight:[33.2,1.75,-6.2,3.2,1.4,0]
}
// Heights people stand on.
export function artsFloor(u,v){
  const x=Math.abs(u),up=(a,b)=>.6*Math.min(1,Math.max(0,(b-v)/(b-a)))
  if(x<5.6&&v>-14.7&&v<7.3)return v>5.4?up(5.4,7.2):.6
  if(x<3&&v<=-14.7&&v>-16.6)return .6*Math.min(1,Math.max(0,(v+16.5)/1.8))
  if(x<59&&v>-6.4&&v<-2.9)return .6
  if(u>12.9&&u<23.1&&v>-14.3&&v<=-6.4)return u<arts.stage.u&&v>-13.1&&v<-7.5?arts.stage.y:.6
  if(v<=-2.8&&v>-4)return .6
  for(const k of arts.steps)if(Math.abs(x-bayAt(k))<1.1&&v>=-2.9&&v<-1)return .6*Math.min(1,(-1-v)/1.7)
  return .03
}
export const ringOf=(at,r,a)=>[at[0]+r*sin(a),at[1]+r*cos(a)]
export const near=(p,q,r)=>hypot(p[0]-q[0],p[1]-q[1])<r

export const library={
  // Window planes and tables are also those of election-library.js, which
  // lights the panes and seats its readers there.
  pane:i=>6.2+i*4.35,bay:3.44,floors:[4.52,9.13],canopy:9.05,
  portal:{w:3.45,gap:2.05,front:8.3,h:3.98},
  counter:{u:3.05,v:1.9,l:3.1},                      // bags are left here
  cycles:[-15.6,-7.2,7.55],                          // from, to, middle of the wheels
  // The line in the morning, from the door along the front.
  line:[[.9,9.4],[1.6,10.4],[21.5,10.4]],
  ledge:[5,13.6],steps:[5.6,6.5,7.5,9.4,10.3],sit:8.8,  // from, to, places on it
  chairs:-2.06,                                      // middle of the seats at the tables
  shelf:i=>[(i%2?1:-1)*(8+(i>>1)*9.6),-8.6]
}

export const charukala={
  gate:3.55,road:37.9,
  pavilion:{w:15,front:15,back:-1,y:4.49,roof:8.3},
  terrace:{from:-14.8,to:3.4},                       // the open half upstairs
  gallery:{from:4.6,to:14.8,back:1.15,front:12.2,door:4},
  hall:{w:32,front:-11.5,back:-37.6},
  // The bent stair behind the pavilion: foot, bend, head.
  stair:[[-7.6,-10.4],[-7.6,-5.7],[-11.9,-1.3]],bend:1.95,
  press:[0,-24.71],
  pond:{at:[-28,8],r:5.2},
  clay:{at:[27,5],kiln:[31.2,.2],wheel:[24.6,7.2]},
  tables:[[-10.9,11.2],[-10.9,4.2]],bird:[14.6,19.4]   // paint tables and the paper bird before Boishakh
}
// Ground floor only. Whoever is upstairs brings a height along.
export const charukalaFloor=(u,v)=>v>-1&&v<15&&Math.abs(u)<15||v<-11.4&&Math.abs(u)<32?.05:.02
export const drawing=[.15,.5,.86].map(a=>ringOf(charukala.pond.at,7.7,a))

export const hakim={
  rings:[[-10.41,4.44],[10.41,4.44]],r:4.67,top:.48,gaps:[PI/4,PI*1.25],
  counter:[0,-8.21],books:[-10.5,-9.4],carrom:[10.6,-8.9],papers:[17.4,-12.2],
  chess:-.32,                                        // angle on the right ring
  adda:[-.6,-.36,.34],free:0,                        // angles on the left ring
  tables:[[-5,-4.4],[5,-4.4]]
}
// Somebody on a round seat looks out of the ring.
export const onRing=(ring,a,extra=0)=>[...ringOf(ring,hakim.r+extra,a)]
