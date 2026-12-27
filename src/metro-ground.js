// The ground a railway needs. Houses, trees and stalls ask the city whether a
// place is taken before they are put there, so the answer includes the deck,
// the station buildings and the entrances on the pavement. Building plots are
// tested as the rectangles they are, which keeps every house that fits.
import {frontages,CELL} from './city-build-plots.js'
import {clamp,touch} from './metro-geometry.js'
import {metroStations,trackDistance} from './metro-corridor.js'
import {box,entry,plotLength,square} from './metro-plan.js'
import {stationRooms} from './transit-platform.js'
import {besideStairs} from './bijoy-plots.js'

const deck=4.9

// Stations by a coarse grid, so that a house in Gulshan costs one lookup.
const cell=260,cells=new Map(),key=(x,z)=>Math.floor(x/cell)*4096+Math.floor(z/cell)
for(const s of metroStations)for(const i of [-1,0,1])for(const j of [-1,0,1]){
  const k=key(s.x+i*cell,s.z+j*cell)
  if(!cells.has(k))cells.set(k,[])
  cells.get(k).push(s)
}
const none=[],close=(x,z,r)=>(cells.get(key(x,z))||none).filter(s=>(s.x-x)**2+(s.z-z)**2<(150+r)**2)

// Rectangles of one station: the hall over the road and its entrances.
const outlines=new Map()
function outline(s){
  if(!outlines.has(s.id)){
    const {plan}=stationRooms(s),{hub}=plan
    outlines.set(s.id,{
      hall:{x:hub.x,z:hub.z,ux:hub.c,uz:-hub.s,hu:box.wall+.9,hv:box.half+2},
      entrances:plan.gates.map(q=>{
        const long=plotLength(plan.floor),o=q.at(0,0),e=q.at(1,0),m=q.at(long/2-entry.left,entry.deep/2)
        return {gate:q,x:m.x,z:m.z,ux:e.x-o.x,uz:e.z-o.z,hu:long/2+.5,hv:entry.deep/2+.4}
      })
    })
  }
  return outlines.get(s.id)
}
const rectOf=l=>({x:l.x-l.fx*l.d/2,z:l.z-l.fz*l.d/2,ux:l.fz,uz:-l.fx,hu:l.w/2,hv:l.d/2})
// The deck is wider than the steps along the edge of a plot.
function underDeck(r){
  for(const [n,m,hu,hv] of [[r.hu,r.hv,1,0],[r.hv,r.hu,0,1]])for(const side of [-1,1])for(let i=-n;i<=n;i+=Math.min(3,n)){
    const u=hu?i:side*m,v=hu?side*m:i
    if(trackDistance(r.x+r.ux*u-r.uz*v,r.z+r.uz*u+r.ux*v,deck)<=deck)return true
  }
  return false
}

// Plots of the city near the line, by tile, the same ones the houses use.
const known=new WeakMap()
function plots(city,ix,iz){
  if(!known.has(city))known.set(city,new Map())
  const tiles=known.get(city),k=iz*10000+ix
  if(!tiles.has(k))tiles.set(k,frontages(city,ix,iz))
  return tiles.get(k)
}
function plotAt(city,x,z){
  const seen=new Set()
  for(const u of [-9.5,9.5])for(const v of [-9.5,9.5]){
    const ix=Math.floor((x+u)/CELL),iz=Math.floor((z+v)/CELL),k=iz*10000+ix
    if(seen.has(k))continue
    seen.add(k)
    const lot=plots(city,ix,iz).find(l=>Math.abs(l.x-l.fx*l.d/2-x)<.01&&Math.abs(l.z-l.fz*l.d/2-z)<.01)
    if(lot)return lot
  }
}
const spot=(x,z)=>Math.round(x*50)+','+Math.round(z*50),moved=new Set()

// Whether a circle of radius r around (x,z) touches the railway.
export function metroGround(x,z,r=0,city){
  let hit=trackDistance(x,z,deck+r)<=deck+r
  for(const s of hit?none:close(x,z,r)){
    const {plan}=stationRooms(s),[p,w]=plan.hub.local(x,z),long=plotLength(plan.floor)-entry.left
    if(Math.abs(p)<box.wall+.9+r&&Math.abs(w)<box.half+2+r)hit=true
    for(const q of plan.gates){
      const [a,b]=q.local(x,z)
      if(a>-entry.left-.9-r&&a<long+.9+r&&b>-1.7-r&&b<entry.deep+.9+r)hit=true
      // The bridge, and a strip in front of the door that must stay free.
      if(Math.abs(a-q.top)<1.9+r&&b>-q.reach-r&&b<0)hit=true
    }
    if(hit)break
  }
  if(!hit||r<3.2||!city)return hit
  // Something as large as a house. A known plot gets an exact answer.
  if(moved.has(spot(x,z)))return false
  const lot=plotAt(city,x,z)
  return lot?plotTaken(lot):true
}
export function plotTaken(lot){
  const r=rectOf(lot)
  return close(r.x,r.z,20).some(s=>{const o=outline(s);return touch(r,o.hall)||o.entrances.some(e=>touch(r,e))})||underDeck(r)
}

// A plot that only an entrance stands on can keep its house: the shops move
// back and leave a square. For the builder of the houses to ask.
export function setBack(lot){
  for(const s of close(lot.x,lot.z,20)){
    const o=outline(s),r=rectOf(lot),e=o.entrances.find(e=>touch(r,e))
    if(!e)continue
    const facing=e.gate.at(0,-1),from=e.gate.at(0,0),[,b]=e.gate.local(lot.x,lot.z)
    if((facing.x-from.x)*lot.fx+(facing.z-from.z)*lot.fz<.97)return
    const by=square.shops-b,next={...lot,x:lot.x-lot.fx*by,z:lot.z-lot.fz*by,d:lot.d-by}
    if(by<=0||next.d<4.2||plotTaken(next))return
    moved.add(spot(next.x-next.fx*next.d/2,next.z-next.fz*next.d/2))
    return next
  }
}

// What each entrance takes from the houses: ranges along the pavement that
// need new ground, with the depth of the plots there.
export function squares(city,s){
  return outline(s).entrances.map(e=>{
    const q=e.gate,seen=new Set(),out=[]
    for(let a=-32;a<=48;a+=16)for(const b of [2,16]){
      const p=q.at(a,b),ix=Math.floor(p.x/CELL),iz=Math.floor(p.z/CELL),k=iz*10000+ix
      if(seen.has(k))continue
      seen.add(k)
      for(const lot of plots(city,ix,iz)){
        const [u,v]=q.local(lot.x,lot.z),n=q.local(lot.x+lot.fx,lot.z+lot.fz)
        if(v<-.5||v>5||n[1]-v>-.97||u<-34||u>54||!plotTaken(lot))continue
        // Another system may have wanted the plot first, such as a landmark.
        if(city.taken?.(lot.x-lot.fx*lot.d/2,lot.z-lot.fz*lot.d/2,Math.max(lot.d,lot.w)*.3))continue
        out.push([u-lot.w/2,u+lot.w/2,v+lot.d])
      }
    }
    out.sort((a,b)=>a[0]-b[0])
    const joined=[]
    for(const p of out){
      const last=joined.at(-1)
      if(last&&p[0]-last[1]<2.6){last[1]=Math.max(last[1],p[1]);last[2]=Math.min(last[2],p[2])}
      else joined.push([...p])
    }
    return joined.filter(([a,c])=>a<e.hu*2&&c>-entry.left-2)
  })
}

// How long the raised kerb around a pier can be. It must not close a side
// street, nor reach into the line that drivers keep.
export function island(city,p){
  if(!city||p.legs||p.kind!=='median'&&p.kind!=='verge')return 0
  for(const half of [4.2,3.1,2]){
    let free=true
    for(const e of [-1,1]){
      const x=p.x+p.dx*(half+.9)*e,z=p.z+p.dz*(half+.9)*e
      for(const q of city.nearby(x,z,9)){
        const t=clamp(((x-q.start.x)*q.dx+(z-q.start.z)*q.dz)/q.length**2,0,1)
        const d=Math.hypot(x-q.start.x-q.dx*t,z-q.start.z-q.dz*t)
        const along=Math.abs(q.dx*p.dx+q.dz*p.dz)/q.length>.9
        if(d<(along?Math.min(q.width/2+.2,q.width*.18+2.45):q.width/2+.7)){free=false;break}
      }
    }
    if(free)return half
  }
  return 0
}

// Walls that stop a walker on the street, in the form pedestrian-space.js
// uses for houses: the middle of the front, which way it faces, width, depth.
export function solids(s,ranges=[]){
  return outline(s).entrances.flatMap((e,i)=>{
    const q=e.gate,o=q.at(0,0),f=q.at(0,-1),end=plotLength(stationRooms(s).plan.floor)-entry.left
    const block=(a,c,b,d)=>({...q.at((a+c)/2,b),w:c-a,d,fx:f.x-o.x,fz:f.z-o.z})
    return [block(-entry.left,end,.02,entry.deep),...(ranges[i]||[]).filter(r=>r[2]>square.wall+1).map(([a,c])=>block(a,c,square.wall,.2))]
  })
}

const done=new WeakSet()
export function reserveMetro(city){
  if(!city||done.has(city))return
  done.add(city)
  const taken=city.reserved
  city.taken=(x,z,r=0)=>!!taken?.(x,z,r)
  city.reserved=(x,z,r=0)=>city.taken(x,z,r)||metroGround(x,z,r,city)
  city.setBack=lot=>setBack(lot)??besideStairs(lot)
}
