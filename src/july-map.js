// The July memorial museum at the former Ganabhaban, in one frame: metres
// from the middle of the house, u to the right (east) and v towards Lake Road.
// The outline of the house, the drive and both roads are where OpenStreetMap
// has them (ODbL, like the base map). The rooms follow published reports as
// far as those go. Everything else in the grounds is our arrangement.
export const frame={x:-2672,z:-585,yaw:.178}
const c=Math.cos(frame.yaw),s=Math.sin(frame.yaw)
export const toWorld=(u,v)=>({x:frame.x+c*u+s*v,z:frame.z-s*u+c*v})
export const fromWorld=(x,z)=>[(x-frame.x)*c-(z-frame.z)*s,(x-frame.x)*s+(z-frame.z)*c]

// Edges of the city's footpaths: Mirpur Road on the west, Lake Road on the south.
export const mirpur=v=>-310.5+.175*v
export const lakeRoad=u=>59.6+.0896*(u+310)
// Two plots, because the two roads do not meet at a right angle. The gate and
// its pavement follow Mirpur Road. The house and the garden follow Lake Road.
const along=(u,v,back,t,w,d)=>({u:u-Math.sin(t)*back,v:v-Math.cos(t)*back,w,d,yaw:frame.yaw+t})
const west=-Math.PI/2+Math.atan(.175),south=-Math.atan(.0896)
export const gatePlot=along(mirpur(-22),-22,24.4,west,150,46)
export const housePlot=along(-116,lakeRoad(-116),85.6,south,364,168)
export const centre=p=>toWorld(p.u,p.v)
// A plot's own axes, seen from this frame, and back.
export function plotted(p){
  const t=p.yaw-frame.yaw,a=Math.cos(t),b=Math.sin(t)
  return {turn:-t,to:(u,v)=>[(u-p.u)*a-(v-p.v)*b,(u-p.u)*b+(v-p.v)*a],
    from:(x,z)=>[p.u+a*x+b*z,p.v-b*x+a*z]}
}

// ----- the walls round the grounds -----
export const wallU=v=>mirpur(v)+6.6          // the street wall, behind the queue
export const gate={v:-60,w:6.4}
export const gateU=wallU(gate.v)
export const gateYaw=west                     // looking out towards the road
export const southWall=u=>lakeRoad(u)-5.2
export const northWall=u=>-89+.0896*(u+310)*.62
// Towards Mirpur Road the wall itself is one straight piece, and does not
// follow the line of the plot.
export const northLine=u=>u>-262?northWall(u):-86.6+(northWall(-262)+86.6)*(u-wallU(-86.6))/(-262-wallU(-86.6))
export const sides=[-303,64]
// Thirty-six poles on the lawn, one for each day from 1 July to 5 August.
export const poles=Array.from({length:36},(_,i)=>{const t=i/35;return [-118+t*42,-9+7*Math.sin(t*3.1)-4*t,1.6+3.9*t*t+.5*Math.sin(i*2.4)]})
export const poleSign={u:-121,v:-5.4,yaw:Math.PI/2}
export const lakeGate={u:-143,w:7}
// The gate stands back from the street, between two slanting returns.
export const setback=2.4
export function streetWalls(){
  const v0=-86.6,v1=southWall(wallU(53.6)),g0=gate.v-gate.w/2,g1=gate.v+gate.w/2
  return [[[wallU(v0),v0],[wallU(g0-4.6),g0-4.6]],[[wallU(g0-4.6),g0-4.6],[wallU(g0)+setback,g0]],
    [[wallU(g1)+setback,g1],[wallU(g1+4.6),g1+4.6]],[[wallU(g1+4.6),g1+4.6],[wallU(v1),v1]]]
}
// The other sides, and the closed gate on Lake Road between its pillars.
export function gardenWalls(){
  const v0=-86.6,end=wallU(southWall(wallU(53.6))),a=lakeGate.u-lakeGate.w/2-.8,b=lakeGate.u+lakeGate.w/2+.8,w=sides[1]
  return [[[wallU(v0),v0],[-262,northWall(-262)]],[[-262,northWall(-262)],[w,northWall(w)]],[[w,northWall(w)],[w,southWall(w)]],
    [[w,southWall(w)],[b,southWall(b)]],[[a,southWall(a)],[end,southWall(end)]]]
}

// ----- ways through the grounds -----
// From the street gate to the north door, and from the garden back again.
export const path=[[gateU+1,-59.8],[-290,-57],[-246,-53.5],[-180,-52],[-110,-51],[-60,-48],[-24,-41],[-5,-33]]
export const garden=[[-10,24],[-24,29],[-64,32],[-104,33],[-150,27],[-186,10],[-222,-22],[-262,-34],[-290,-50]]
export const memorial={u:-256,v:-7,r:13},stage={u:-207,v:-9,r:15},pond={u:-18,v:47,a:25,b:8.4},cells={u:-92,v:46,yaw:Math.PI}

// ----- the house -----
export const levels=[.3,4.9],ceilings=[4.5,9.1],roof=9.5,parapet=10.5
export const outline=[[-31,-18.2],[41.9,-18.2],[41.9,-2.6],[14.3,-2.6],[14.3,20.8],[-41.2,20.8],[-41.2,-10.9],[-31,-10.9]]
export const plinth=[[-32.4,-19.6],[43.3,-19.6],[43.3,-1.2],[15.7,-1.2],[15.7,22.2],[-42.6,22.2],[-42.6,-12.3],[-32.4,-12.3]]
// A room is a rectangle [u0,v0,u1,v1] on a floor. Walls fill the gaps.
export const rooms=[
  {id:'hall',f:0,box:[-17,-17.8,7.5,-4.2],wall:'white',floor:'stone'},
  {id:'stairs',f:0,box:[-30.6,-17.8,-17.3,-4.2],wall:'white',floor:'stone',open:true},
  {id:'east',f:0,box:[7.8,-17.8,41.5,-4.2],wall:'white',floor:'stone'},
  {id:'call',f:0,box:[-40.8,-3.9,-14.3,9],wall:'worn',floor:'stone'},
  {id:'office',f:0,box:[-40.8,9.3,-14.3,20.4],wall:'sage',floor:'timber'},
  {id:'atrium',f:0,box:[-14,-3.9,-6.3,20.4],wall:'brick',floor:'stone',open:true},
  {id:'theatre',f:0,box:[-6,-3.9,13.9,20.4],wall:'black',floor:'dark',drum:{u:4.4,v:8.3,r:8.3}},
  {id:'landing',f:1,box:[-30.6,-17.8,-17.3,-4.2],wall:'white',floor:'stone'},
  {id:'first',f:1,box:[-17,-17.8,-3.2,-4.2],wall:'blue',floor:'timber'},
  {id:'second',f:1,box:[-2.9,-17.8,8.7,-4.2],wall:'moss',floor:'timber'},
  {id:'dark',f:1,box:[9,-17.8,24,-7.4],wall:'black',floor:'dark'},
  {id:'third',f:1,box:[24.3,-17.8,41.5,-7.4],wall:'slate',floor:'timber'},
  {id:'corridor',f:1,box:[9,-7.1,41.5,-4.2],wall:'brick',floor:'stone'},
  {id:'august',f:1,box:[-6,-3.9,13.9,8.1],wall:'rust',floor:'timber'},
  {id:'fifth',f:1,box:[-6,8.4,13.9,20.4],wall:'sand',floor:'timber'},
  {id:'bridge',f:1,box:[-14,-3.9,-6.3,20.4],wall:'brick',floor:'stone'},
  {id:'memory',f:1,box:[-40.8,9.3,-14.3,20.4],wall:'ash',floor:'timber'},
  {id:'counted',f:1,box:[-40.8,-3.9,-27.7,9],wall:'ash',floor:'timber'},
  {id:'after',f:1,box:[-27.4,-3.9,-14.3,9],wall:'white',floor:'timber'}]
export const roomById=Object.fromEntries(rooms.map(r=>[r.id,r]))
// A covered entrance in front of the north door. It is ours, the map shows
// only the outline of the house.
export const porch={box:[-10,-23.4,0,-18.2],h:4,pier:1.3}
// Brick fins that lean against the walls: place, which way they stand out, height.
export const fins=[[-19,-18.2,'n',8.4],[7.6,-18.2,'n',8.4],[20,-18.2,'n',7.4],[33.8,-18.2,'n',8.4],
  [-41.2,5.4,'w',8.4],[-41.2,11.2,'w',7.4],[-28.4,20.8,'s',8.4],[-14.6,20.8,'s',7.6],[-3,20.8,'s',8.4],[14.3,8,'e',8.4],[21.4,-2.6,'s',7.4],[34.4,-2.6,'s',8.4]]
export const finSize={w:.52,d:1.12}
// Openings in the outer walls. `r` is a round one, otherwise three slits.
// `blind` ones have no room behind them.
export const windows=[
  {f:0,side:'n',at:-24.6,r:1.25},{f:0,side:'n',at:-13.6,r:1.25},{f:0,side:'n',at:3.6,r:1.25},{f:0,side:'n',at:11.4},{f:0,side:'n',at:22.6},{f:0,side:'n',at:29,r:1.25},{f:0,side:'n',at:37.8},
  {f:0,side:'e',at:-11,r:1.6},{f:0,side:'w',at:2.4,r:1.4},{f:0,side:'w',at:14.8},{f:0,side:'s',at:-35.4},{f:0,side:'s',at:-19.6,r:1.25},
  {f:0,side:'s',at:4.4,r:2.2,blind:true},{f:0,side:'e',at:2.6,blind:true},{f:0,side:'e',at:13.8,blind:true},{f:0,side:'s',at:17.8,blind:true},{f:0,side:'s',at:28,r:1.4,blind:true},{f:0,side:'s',at:38.4,blind:true},{f:0,side:'n',at:-36,blind:true},
  {f:1,side:'n',at:-24.6,r:1.5},{f:1,side:'n',at:-7.4,r:1.35},{f:1,side:'n',at:-.4},{f:1,side:'n',at:14,r:1.35,blind:true},{f:1,side:'n',at:24.6,blind:true},{f:1,side:'n',at:31.2},{f:1,side:'n',at:37.6,r:1.5},
  {f:1,side:'e',at:-16.2},{f:1,side:'e',at:-9.3,r:.95},{f:1,side:'e',at:-.7,r:1.25},{f:1,side:'e',at:17,r:1.45},{f:1,side:'w',at:7.1},{f:1,side:'w',at:14.8,r:1.5},{f:1,side:'w',at:-6.6,r:1.2,blind:true},
  {f:1,side:'s',at:-19,r:1.4},{f:1,side:'s',at:-10,r:1.6},{f:1,side:'s',at:4.4,r:2},{f:1,side:'s',at:11.4},{f:1,side:'s',at:-38.6},{f:1,side:'s',at:17.8,r:1.4,blind:true},{f:1,side:'s',at:28,r:1.4,blind:true},{f:1,side:'s',at:38.4,r:1.4,blind:true},{f:1,side:'n',at:-36,r:1.3,blind:true}]
export const sill={round:[2.45,7],slit:[.95,5.6],w:.42,h:2.3,pitch:.84}
// Openings between rooms: centre, width, and the axis the wall runs along.
export const doors=[
  {f:0,u:-5,v:-18,w:3.2,h:3.1,along:'u',out:'north'},{f:0,u:-10,v:20.6,w:3,h:3,along:'u',out:'south'},
  {f:0,u:-17.15,v:-11,w:2.6,along:'v'},{f:0,u:7.65,v:-11,w:3.2,along:'v'},{f:0,u:-9.4,v:-4.05,w:2.8,along:'u'},
  {f:0,u:-21.4,v:-4.05,w:2.4,along:'u'},{f:0,u:-21,v:9.15,w:2.6,along:'u'},{f:0,u:-14.15,v:16.9,w:2.6,along:'v'},
  {f:0,u:-6.15,v:8.3,w:2.4,along:'v',deep:2.6},
  {f:1,u:-17.15,v:-11,w:2.6,along:'v'},{f:1,u:-3.05,v:-14.4,w:2.4,along:'v'},{f:1,u:8.85,v:-14.4,w:2.2,along:'v'},
  {f:1,u:24.15,v:-10.6,w:2.2,along:'v'},{f:1,u:39,v:-7.25,w:2.6,along:'u'},{f:1,u:11.6,v:-4.05,w:2.4,along:'u'},
  {f:1,u:-2.6,v:8.25,w:2.6,along:'u'},{f:1,u:-6.15,v:17.3,w:2.6,along:'v'},{f:1,u:-14.15,v:17.3,w:2.6,along:'v'},
  {f:1,u:-36,v:9.15,w:2.6,along:'u'},{f:1,u:-27.55,v:2.4,w:2.6,along:'v'},{f:1,u:-14.15,v:-2.45,w:2.2,along:'v'}]
for(const d of doors){d.h??=2.75;d.deep??=.3}
// Where the upper floor is missing, and the stairs that use the holes.
export const wells=[[-30.4,-14.2,-24.4,-7.2],[-14,-1,-6.3,14.2]]
// {u,v,w,run} from the middle of a flight, `turn` true when it climbs towards +v.
export const flights=[
  {u:-28.95,v:-9.25,w:2.7,run:4.1,y:.3,rise:2.3},{u:-25.8,v:-9.25,w:2.7,run:4.1,y:2.6,rise:2.3,turn:true},
  {u:-12.6,v:6.75,w:2.7,run:4.1,y:.3,rise:2.3},{u:-12.6,v:1.05,w:2.7,run:4.1,y:2.6,rise:2.3}]
export const landings=[[-30.4,-14.2,-24.4,-11.3,2.6],[-14,3.1,-11.25,4.7,2.6]]
// Rails on the upper floor and beside the stairs: [u0,v0,u1,v1,y0,y1].
export const rails=[
  [-24.4,-14.2,-24.4,-7.2,4.9,4.9],[-30.4,-14.2,-24.4,-14.2,4.9,4.9],[-30.4,-7.2,-27.3,-7.2,4.9,4.9],
  [-11.2,-1,-6.3,-1,4.9,4.9],[-14,14.2,-6.3,14.2,4.9,4.9],
  [-11.2,-1,-11.2,3.1,4.9,2.6],[-11.2,3.1,-11.2,4.7,2.6,2.6],[-11.2,4.7,-11.2,8.8,2.6,.3],
  [-27.4,-7.2,-27.4,-11.3,.3,2.6],[-24.4,-11.3,-24.4,-7.2,2.6,4.9]]
// Free-standing walls that make people walk round, and things to look at.
export const screens=[
  {f:0,u:24.6,v:-11.2,w:.3,d:7.4,h:3.1},{f:1,u:31.6,v:-12.8,w:.3,d:5.2,h:3.1},
  {f:1,u:4.6,v:3.2,w:8.4,d:.3,h:3.1},{f:1,u:5.6,v:14.2,w:.3,d:5.2,h:3.1},{f:1,u:-27,v:14.6,w:.36,d:6.2,h:3.2}]
export const props={
  desk:{f:0,u:3.4,v:-14.6,w:2.6,d:.9,h:1.02},globe:{f:0,u:-11.4,v:-8.6,r:1.25},phone:{f:0,u:-5.6,v:-6.2,w:.5,d:.5,h:1.02},
  glass:{f:0,box:[-33.4,-1.2,-23.6,5.6]},book:{f:0,u:-7.6,v:18.4,w:.9,d:.6,h:1.05},
  umbrella:{f:1,u:-18.6,v:12,w:1.3,d:1.3,h:.72},bottle:{f:1,u:-22.6,v:12,w:1.1,d:1.1,h:.86},notebook:{f:1,u:-20.6,v:17.6,w:1.2,d:.9,h:.86},
  before:{f:0,u:17.6,v:-6,w:5,d:.9,h:.4},now:{f:0,u:32.4,v:-6,w:5,d:.9,h:.4},
  files:{f:0,u:8.02,v:-15.2,w:.44,d:4.4,h:2.7},more:{f:0,u:8.02,v:-6.9,w:.44,d:4.2,h:2.7},model:{f:0,u:-33.4,v:14.4,w:3.2,d:2,h:.84},
  caseA:{f:0,u:20.9,v:-11.4,w:2.3,d:.95,h:.96},caseB:{f:0,u:28.6,v:-11.4,w:2.3,d:.95,h:.96},caseC:{f:0,u:37.4,v:-11.4,w:2.3,d:.95,h:.96},
  trunks:{f:1,u:6.6,v:-5.4,w:3.2,d:1.5,h:.9},planter:{f:1,u:-17,v:6,w:1.5,d:1.5,h:.5}}
// An empty classroom. On the night of 16 July every school was told to close.
export const chairs=[-9.6,-8.1,-6.6].flatMap(v=>[-8,-6.7,-5.4].map(u=>[u,v]))
// Every light is one person. Lit ones are the lower count, the others stand
// for what a second source adds. The numbers are those of the panels.
export const fields=[
  {id:'july16',f:1,u:-13.4,v:-4.95,w:1.5,d:.8,lit:6,all:6,columns:3,face:'n'},{id:'july18',f:1,u:5,v:-9.4,w:2.7,d:1.1,lit:27,all:100,columns:20,face:'n'},
  {id:'july19',f:1,u:28.4,v:-12.5,w:3.4,d:1.4,lit:56,all:300,columns:30,face:'s'},{id:'august4',f:1,u:3.6,v:5.6,w:2.7,d:1.1,lit:93,all:97,columns:20,face:'s'},
  {id:'august5',f:1,u:.9,v:13.4,w:3.3,d:1.7,lit:400,all:400,columns:29,face:'w'},{id:'dead',f:1,u:-34.2,v:1.1,w:5.6,d:2.4,lit:843,all:1400,columns:56,face:'s'}]
// `yaw` is the way somebody on the bench looks.
export const benches=[
  {f:0,u:1.6,v:-5.3,yaw:0},{f:0,u:16.4,v:-11.4,yaw:Math.PI},{f:0,u:33,v:-11.4,yaw:Math.PI},{f:0,u:-22,v:15,yaw:Math.PI/2},{f:0,u:4.4,v:10.6,yaw:0,round:true},{f:0,u:7,v:6.4,yaw:0,round:true},
  {f:1,u:-12.6,v:-9.6,yaw:Math.PI},{f:1,u:37.2,v:-12.6,yaw:Math.PI/2},{f:1,u:9.6,v:5.6,yaw:Math.PI/2},{f:1,u:10,v:14,yaw:0},{f:1,u:-31.4,v:14.6,yaw:Math.PI},{f:1,u:-34,v:4.6,yaw:0},{f:1,u:-21.6,v:6,yaw:-Math.PI/2}]
export const gardenBenches=[[-210,-46.4,Math.PI],[-140,-45.6,Math.PI],[-40,36.4,Math.PI],[4,36.6,Math.PI],[-236.4,-2,1.33],[-120,37.4,0]]

// ----- the panels -----
// On a wall: room, side of the room (n e s w) and the place along it. Out in
// the grounds: u, v and the way the panel faces. `via` leads from the brass
// line to the panel where something stands in between.
export const boards=[
  {id:'circular',u:-262,v:-49.6,yaw:0},{id:'ruling',u:-222,v:-47.8,yaw:0},{id:'blockade',u:-160,v:-47.4,yaw:0},{id:'night',u:-96,v:-46,yaw:0},
  {id:'about',room:'hall',side:'e',at:-7},{id:'house',room:'hall',side:'w',at:-14.6,via:[[-9.2,-11.4]]},
  {id:'ground',room:'east',side:'n',at:17},{id:'numbers',room:'east',side:'s',at:24.9},{id:'glass',room:'call',side:'n',at:-29},{id:'found',room:'call',side:'e',at:4},{id:'making',room:'office',side:'s',at:-27,via:[[-21.2,17.6]]},
  {id:'july15',room:'first',side:'n',at:-12.6},{id:'july16',room:'first',side:'s',at:-10.2,via:[[-10.4,-10.4]]},
  {id:'july17',room:'second',side:'s',at:.6},{id:'july18',room:'second',side:'n',at:3.4},{id:'blackout',room:'dark',side:'s',at:16.4},
  {id:'july19',room:'third',side:'n',at:28,via:[[25.8,-10.4],[25.6,-14.8]]},{id:'curfew',room:'third',side:'e',at:-12.6},{id:'verdict',room:'corridor',side:'s',at:32},{id:'red',room:'corridor',side:'s',at:20.4},
  {id:'august3',room:'august',side:'n',at:3.4},{id:'august4',room:'august',side:'e',at:4.6},{id:'august5',room:'fifth',side:'e',at:11.4,via:[[3,10.2],[8,10.2]]},
  {id:'objects',room:'memory',side:'n',at:-21},{id:'names',room:'memory',side:'s',at:-31},{id:'dead',room:'counted',side:'w',at:2.4},{id:'injured',room:'counted',side:'n',at:-32},
  {id:'august8',room:'after',side:'n',at:-21},
  {id:'monsoon',room:'atrium',side:'e',at:4.6},{id:'cells',u:-82.4,v:40.6,yaw:0},{id:'memorial',u:-240.6,v:-20.4,yaw:0}]
// The way round, as a line of brass in the floor.
export const route=[
  {f:0,line:[[-5,-17.6],[-5,-12.6],[-2,-11],[12.4,-11],[14.4,-14.6],[26,-16.3],[34.6,-15.4],[35.2,-12],[34.2,-8.4],[27.6,-6.7],[22.8,-6.7],[19.4,-8.2],[12.4,-10.2],[-2,-10.2],[-9.4,-7],[-9.4,-1.4],[-8.8,11.8],[-11,16.9],[-17.4,16.9],[-21,12.6],[-21,7.4],[-24.6,4.4],[-29.2,2.2],[-24.6,-1.8],[-21.4,-3],[-21.4,-5.4],[-28.9,-5.8]]},
  {f:1,line:[[-25.8,-6.4],[-24,-6],[-21.6,-8.6],[-19,-11],[-13,-12.4],[-5,-14.4],[-1,-14.4],[1.6,-11.8],[6.2,-13.4],[13,-14],[20,-11.2],[26,-9.4],[35,-9.2],[39,-9],[39,-5.65],[11.6,-5.65],[11.6,-1],[9.8,.8],[-.6,.8],[-2.6,3.4],[-2.6,14.6],[-5,17.3],[-15.4,17.3],[-24.6,15],[-25.4,19],[-29,19],[-36,13.6],[-36,7],[-30.4,5.6],[-28.6,2.4],[-24,2.4],[-16.8,-.4],[-13.8,-2.45],[-12.6,-1.6]]},
  {f:0,line:[[-12.6,9.4],[-10,8.3],[-1.4,8.3]]},{f:0,line:[[-8.8,11.8],[-10,16],[-10,20.4]]}]
const facing={n:Math.PI,s:0,e:Math.PI/2,w:-Math.PI/2}
// Every board gets its place, its floor and the spot where people read it.
for(const b of boards){
  if(b.room){
    const r=roomById[b.room],[u0,v0,u1,v1]=r.box
    b.f=r.f;b.y=levels[r.f]
    b.u=b.side==='e'?u1-.06:b.side==='w'?u0+.06:b.at
    b.v=b.side==='s'?v1-.06:b.side==='n'?v0+.06:b.at
    b.yaw=facing[b.side]
  }else{b.f=0;b.y=0}
  // A board looks along its yaw the way people do: 0 looks towards -v.
  b.read=[b.u-Math.sin(b.yaw)*1.75,b.v-Math.cos(b.yaw)*1.75]
}
export const boardSize={w:1.8,h:2.3,low:.62}

// Which room somebody is in. Doors belong to the room behind them.
export function roomAt(u,v,y,extra=0){
  const f=y>3.4?1:0
  for(const r of rooms){
    if(r.f!==f)continue
    const [a,b,p,q]=r.box
    if(u>=a-extra&&u<=p+extra&&v>=b-extra&&v<=q+extra)return r
  }
}
export function indoors(u,v,margin=0){
  let hit=false
  for(let i=0,j=outline.length-1;i<outline.length;j=i++){
    const [a,b]=outline[i],[p,q]=outline[j]
    if(b>v!==q>v&&u<(p-a)*(v-b)/(q-b)+a)hit=!hit
  }
  return hit
}
