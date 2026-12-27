// Local metres in streets.json's projection. These are playable connections
// between the mapped public forecourts, not an engineering survey.
import {Vector3,CatmullRomCurve3} from 'three'
import {carWay,kerb} from './arrivals-plan.js'

const points=[
  [780,-10250],[723,-10210],[648,-10132],[626,-10048],[615,-10022],[558,-9997],
  [493,-9966],[492,-9911],[535,-9845],[568,-9802],[600,-9759],[656,-9701],
  [708,-9702],[748,-9771],[770,-9875],[767,-9980],[777.54,-10005.46],
  [803,-10016],[828.46,-10005.46],[839,-9980],[861,-9944],[948,-9852],
  [1026,-9746],[1050,-9675,1.34],[1064,-9590,4.65],[1086,-9476,5.76],
  [1103,-9451,5.76],[1160,-9369,5.76],[1206,-9304,5.76],[1309,-9156,5.76],
  [1347,-9120,5.74],[1380,-9125,4.64],[1414,-9163,2.42],[1467,-9240],[1494,-9261]
]
const entry=[[767,-9980],[777.54,-9954.54],[803,-9944],[828.46,-9954.54],[839,-9980],[852,-10009],[899,-10046]]
const ground=[[1026,-9746],[1065,-9715],[1114,-9650],[1173,-9567],[1192,-9522],[1200,-9460],[1231,-9390],[1280,-9327],[1343,-9298],[1426,-9315]]
export const shuttlePoints={'airport-rail':0,'airport-mosque':3,'t2':8,'airport':9,'t1':10,'terminal-3':28}
export function stretch(points,spacing=4){
  const curve=new CatmullRomCurve3(points.map(([x,z,y=0])=>new Vector3(x,y,z)))
  curve.arcLengthDivisions=Math.max(200,points.length*14)
  const list=curve.getSpacedPoints(Math.ceil(curve.getLength()/spacing))
  const ceiling=points.reduce((max,p)=>Math.max(max,p[2]||0),0)
  let at=0
  for(const [i,p] of list.entries()){
    // A spline's overshoot at a change in gradient must not put the
    // roadway below the terrain, or above a level pedestrian landing.
    p.y=Math.max(0,Math.min(ceiling,p.y))
    if(i)at+=p.distanceTo(list[i-1])
    p.at=at
    const a=list[i-1]||p,b=list[i+1]||p
    p.yaw=Math.atan2(a.x-b.x,a.z-b.z)
  }
  return list
}
export function sample(line,m){
  const end=line.length-1,s=Math.min(line[end].at,Math.max(0,m))
  let i=Math.min(end-1,Math.floor(s/line[end].at*end))
  while(i>0&&line[i].at>s)i--
  while(i<end-1&&line[i+1].at<s)i++
  const a=line[i],b=line[i+1],t=(s-a.at)/(b.at-a.at||1)
  const angle=b.yaw-a.yaw
  return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,z:a.z+(b.z-a.z)*t,
    yaw:a.yaw+t*Math.atan2(Math.sin(angle),Math.cos(angle))}
}
export const drives=[stretch(points),stretch(entry),stretch(ground)]
// ---- The forecourt of Terminals 1 and 2 ----------------------------------
// One lane, the bays beside it and two slip roads, see arrivals-plan.js. Here
// a car may drive, but no bus. Whoever is there at the moment is known to the
// arrivals only: `guard` answers for them while they are awake, in the frame of
// the terminal.
const terminal={x:512,z:-9760,c:Math.cos(2.22),s:Math.sin(2.22)}
export const forecourt={guard:null,from:-104,to:105,near:kerb+.1,far:43.6,half:3.1}
const slipRoads=[carWay.slice(4,11),carWay.slice(11,19)].flatMap(way=>way.slice(1).map(([x,z],i)=>{const [a,b]=way[i],dx=x-a,dz=z-b;return {a,b,dx,dz,l:dx*dx+dz*dz}}))
function apron(x,z,prev,r){
  if(r>1.15||Math.abs(prev)>.43)return false
  const p=x-terminal.x,q=z-terminal.z,u=p*terminal.c-q*terminal.s,v=p*terminal.s+q*terminal.c,f=forecourt
  if(v<f.near+r||v>84||Math.abs(u)>150)return false
  if(!(u>f.from&&u<f.to&&v<f.far-r)&&!slipRoads.some(({a,b,dx,dz,l})=>{
    const t=Math.max(0,Math.min(1,((u-a)*dx+(v-b)*dz)/l))
    return (u-a-t*dx)**2+(v-b-t*dz)**2<(f.half-r)**2
  }))return false
  return !f.guard||f.guard(u,v)
}
export const shuttleAt=Object.fromEntries(Object.entries(shuttlePoints).map(([id,i])=>{
  const [x,z]=points[i],d=p=>(p.x-x)**2+(p.z-z)**2
  return [id,drives[0].reduce((a,b)=>d(a)<d(b)?a:b).at]
}))
// Use one geometry for rendering, shuttle animation and surface tests.
// Cell neighbours carry a margin so neither ramp can be missed at speed.
const cells=new Map(),cell=(x,z)=>Math.floor(x/32)*10000+Math.floor(z/32)
for(const line of drives)for(let i=1;i<line.length;i++){
  const a=line[i-1],b=line[i],dx=b.x-a.x,dz=b.z-a.z,l=dx*dx+dz*dz
  for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){
    const id=cell(a.x,j*32+a.z)+k*10000
    if(!cells.has(id))cells.set(id,[])
    cells.get(id).push({a,b,dx,dz,l,main:line===drives[0]})
  }
}
// Where somebody is on the airport road: `d` metres from its middle, positive
// on the side away from the terminals, and the middle itself with the direction
// in which it leads to Terminal 3. Null where it is far away or high up.
export function onRoad(x,z,out={}){
  const segments=cells.get(cell(x,z))
  let closest=30*30,best=null,t=0
  if(segments)for(const q of segments){
    if(!q.main||q.a.y>.5)continue
    const k=Math.max(0,Math.min(1,((x-q.a.x)*q.dx+(z-q.a.z)*q.dz)/q.l)),d=(x-q.a.x-k*q.dx)**2+(z-q.a.z-k*q.dz)**2
    if(d<closest){closest=d;best=q;t=k}
  }
  if(!best)return null
  const {a,dx,dz,l}=best,w=Math.sqrt(l)
  out.x=a.x+t*dx;out.z=a.z+t*dz;out.dx=dx/w;out.dz=dz/w;out.yaw=Math.atan2(-dx,-dz)
  out.d=((x-out.x)*dz-(z-out.z)*dx)/w
  return out
}
export function driveway(x,z,prev=0,r=.25,foot=false){
  const height=paved(x,z,prev,r,foot)
  return height===undefined&&!foot&&apron(x,z,prev,r)?0:height
}
function paved(x,z,prev,r,foot){
  if(z< -10300||z> -9060||x<440||x>1540)return
  let closest=Infinity,height
  // Bridge from the departures walkway to the raised kerb.
  if(foot&&prev>5.1&&prev<6.3){
    const u=(x-1115)*Math.cos(2.18)-(z+9240)*Math.sin(2.18)
    const v=(x-1115)*Math.sin(2.18)+(z+9240)*Math.cos(2.18)
    if(Math.abs(u-80)<2.35&&v>=94.8&&v<=111)return 5.76
  }
  const segments=cells.get(cell(x,z))
  if(!segments)return
  for(const {a,b,dx,dz,l} of segments){
    const t=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/l))
    const d=(x-a.x-t*dx)**2+(z-a.z-t*dz)**2
    if(d>=closest)continue
    const h=a.y+t*(b.y-a.y)
    if(Math.abs(h-prev)>.43||d>((foot&&h<.1?9:7.1)-r)**2)continue
    height=h;closest=d
  }
  return height
}
export function nearDrive(x,z,r=0){
  if(z< -10420||z> -8980||x<300||x>1620)return false
  if((x-803)**2+(z+9980)**2<(r+50)**2)return true
  if(r<12)return cells.get(cell(x,z))?.some(({a})=>(a.x-x)**2+(a.z-z)**2<(14+r)**2)
  return drives.some(line=>line.some(a=>(a.x-x)**2+(a.z-z)**2<(r+15)**2))
}
