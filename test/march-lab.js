// The real streets, the real drivers and the march, without a browser. Used by
// the march tests.
import './march-canvas.js'
import {readFileSync} from 'node:fs'
import {Scene,Vector3} from 'three'
import {readCity} from '../src/city.js'
import {createCityLife} from '../src/city-life.js'
import {createRoute} from '../src/march-route.js'
import {createMarchRoad} from '../src/march-road.js'

const map=JSON.parse(readFileSync(new URL('../public/dhaka/streets.json',import.meta.url),'utf8'))
export const day=20801,first=20800

// `t` is the clock of the march in play seconds: 0 is three o'clock, one second
// is half a minute. Everything random comes from one seed.
export function lab({quality='Performance',t=0,seed=1212,march=true,close}={}){
  const real=Math.random
  Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const city=readCity(map),scene=new Scene(),traffic=createCityLife(scene,city),route=createRoute(city)
  close?.(city,route)
  const g={type:'foot',pos:new Vector3(0,.13,0),yaw:0,camYaw:0,speed:0,time:0,city,traffic,heat:0,night:false,rain:false,
    ledger:{book:{},events:{},log:[],living:{base:first,march:{day:0,walked:0,joined:0}}},clock:{},settings:{quality},
    keys:new Set(),sounds:[],mixer:{effect(kind,o){g.sounds.push({kind,time:g.time,...o})}}}
  g.body={type:'foot',pos:g.pos,w:.51,l:.51,yaw:0,speed:0}
  let offset=0
  const tick=()=>{const m=900+(g.time+offset)*.5;Object.assign(g.clock,{ordinal:day,minute:m,hour:Math.floor(m/60),friday:false,sunset:1100})}
  const own=march?createMarchRoad(g,route):null
  const r={g,city,scene,traffic,route,march:own,road:city.reservations,
    get t(){return (g.clock.minute-900)*2},
    set(t){offset=t-g.time;tick()},
    step(dt=.05){g.time+=dt;tick();traffic.update(dt,g)},
    // Stand somewhere beside the way, or on it.
    at(u,side=8){const p=route.at(u,side);g.pos.set(p.x,Math.abs(side)<6.5?0:.13,p.z);g.yaw=g.camYaw=p.yaw;return p},
    // Everything with an engine or pedals that is out there now.
    *vehicles(){for(const list of [traffic.drivers,traffic.cops,traffic.lake])for(const c of list)if(c.active)yield c},
    end(){Math.random=real}}
  r.set(t)
  return r
}
// Does this vehicle touch this person? `more` is the room that has to be there.
export function touches(c,p,more=.2){
  const x=p.position.x-c.pos.x,z=p.position.z-c.pos.z
  if(x*x+z*z>49)return false
  const s=Math.sin(c.yaw),k=Math.cos(c.yaw)
  return Math.abs(x*s+z*k)<c.l*.5+more&&Math.abs(x*k-z*s)<c.w*.5+more
}
