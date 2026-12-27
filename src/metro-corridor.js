// MRT Line 6 from the depot link in Uttara to its end in Motijheel, fitted to
// the map (scripts/compile-dhaka-overlays.mjs). Track, piers and stations share
// one coordinate: metres along the line, growing from north to south.
// Map data © OpenStreetMap contributors, ODbL 1.0.
import track from './metro-track.json' with {type:'json'}
import {beside,profile,railway} from './metro-geometry.js'
import {stops,stationId} from './metro-stations.js'

export const corridor=[]
for(let i=0,x=0,z=0;i<track.line.length;i+=2)corridor.push([(x+=track.line[i])/100,(z+=track.line[i+1])/100])
const rail=railway(corridor),level=profile(track.levels)
export const trackLength=rail.length
// Give `out` in the frame loop to save an object per car.
export const alongTrack=rail.place
// Top of the rails above the street. The models in metro.js were drawn for
// 8.93 m, so everything on the line is lifted by the difference.
export const railModel=8.93
export const railHeight=level
export const rise=metres=>level(metres)-railModel

// Every pier in order from the north. The number is the one painted on the
// real pier as far as it can be derived: 433 stands just west of Farmgate
// station and 541 behind the Raju sculpture, the rest are counted between and
// beyond them at the real average distance. `documented` marks those whose
// place a report gives; any other number can be off by a few.
// Reports: 359 and 364 near Agargaon (UNB, 9 April 2024; Bangla Tribune,
// 25 May 2024), 430 and 433 on Khamar Bari Road (Dhaka Tribune, 18 September
// 2024; Prothom Alo, 26 October 2025), 464 at Karwan Bazar (bdnews24, 20 July
// 2025), 520 on the road at Shahbag (Desh Rupantor, 27 January 2025), 541 at
// Raju (BSS and others).
const documented=new Set([359,364,430,433,464,520,541])
export const columnRadius=1.27
export const piers=track.piers.map(([number,at,side,kind,legs],index)=>{
  const p=rail.place(at),height=level(at)-1.92
  const pier={id:'p-'+number,number,documented:documented.has(number),index,at,...beside(p,side),dx:p.dx,dz:p.dz,yaw:p.yaw,
    side,radius:columnRadius,height,kind}
  // A portal frame has no column under the deck, only a leg on each side.
  if(legs)pier.legs=legs.map(u=>({...beside(p,u),dx:p.dx,dz:p.dz,yaw:p.yaw,at,side:u,radius:columnRadius,height,pier}))
  return pier
})
// What really stands on the ground. A single column is the pier itself.
export const supports=piers.flatMap(p=>p.legs||p)
export const spacing=(piers.at(-1).at-piers[0].at)/(piers.length-1)
export const pierNumber=n=>piers[n-piers[0].number]

const placed=new Map(track.stations.map(s=>[s.id,s]))
export const metroStations=stops.map(s=>{
  const found=placed.get(s.id),p=rail.place(found.at)
  return {...s,...p,at:found.at,level:level(found.at),end:found.end,gates:found.gates}
})
export const mappedEntrances=track.entrances
export const stationOf=ref=>metroStations.find(s=>s.id===stationId(ref))

// A grid over the whole line. Drivers, props and buses ask for piers all the
// time, so an answer looks at a few cells and makes nothing new.
const cell=24
function grid(items){
  let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity
  for(const p of items){x0=Math.min(x0,p.x);z0=Math.min(z0,p.z);x1=Math.max(x1,p.x);z1=Math.max(z1,p.z)}
  const cols=Math.floor((x1-x0)/cell)+1,rows=Math.floor((z1-z0)/cell)+1
  const head=new Int16Array(cols*rows).fill(-1),next=new Int16Array(items.length).fill(-1)
  items.forEach((p,i)=>{
    const k=Math.floor((p.z-z0)/cell)*cols+Math.floor((p.x-x0)/cell)
    next[i]=head[k];head[k]=i
  })
  return {x0,z0,cols,rows,head,next}
}
const standing=grid(supports)
export function closestPier(x,z,range=3){
  const g=standing
  const a=Math.max(0,Math.floor((x-range-g.x0)/cell)),b=Math.min(g.cols-1,Math.floor((x+range-g.x0)/cell))
  const c=Math.max(0,Math.floor((z-range-g.z0)/cell)),d=Math.min(g.rows-1,Math.floor((z+range-g.z0)/cell))
  let best,near=range*range
  for(let j=c;j<=d;j++)for(let i=a;i<=b;i++)for(let k=g.head[j*g.cols+i];k>=0;k=g.next[k]){
    const p=supports[k],q=(p.x-x)**2+(p.z-z)**2
    if(q<near){near=q;best=p}
  }
  return best
}
// Metres sideways from the middle of the tracks, or Infinity beyond `reach`.
// Builders ask before they put a house or a tree under or beside the deck.
const marks=[];for(let s=0;s<=trackLength;s+=10)marks.push(rail.place(s))
const drawn=grid(marks)
export function trackDistance(x,z,reach=20){
  const g=drawn,r=reach+6
  const a=Math.max(0,Math.floor((x-r-g.x0)/cell)),b=Math.min(g.cols-1,Math.floor((x+r-g.x0)/cell))
  const c=Math.max(0,Math.floor((z-r-g.z0)/cell)),d=Math.min(g.rows-1,Math.floor((z+r-g.z0)/cell))
  let best=Infinity
  for(let j=c;j<=d;j++)for(let i=a;i<=b;i++)for(let k=g.head[j*g.cols+i];k>=0;k=g.next[k]){
    const p=marks[k],u=x-p.x,v=z-p.z,along=Math.abs(u*p.dx+v*p.dz)
    const off=along<=5.2?Math.abs(u*p.dz-v*p.dx):Math.hypot(u,v)
    if(off<best)best=off
  }
  return best<=reach?best:Infinity
}
