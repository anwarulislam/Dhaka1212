// Old Dhaka without a page, for the tests: one of the three places awake, the
// player at any spot of its plan and a clock that runs as in the game.
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {readCity} from '../src/city.js'
import {sitesFor} from '../src/landmarks.js'
import {compileSite} from '../src/landmark-kit.js'
import {createOldLanes} from '../src/old-lanes.js'
import {planOf} from '../src/old-lane-life.js'
import {date} from '../src/old-lane-hours.js'

const paint=new Proxy({},{get:(o,k)=>k==='measureText'?()=>({width:50}):o[k]??(()=>paint),set:(o,k,v)=>{o[k]=v;return true}}),blocks=new Map()
export const ids=['tatibazar-lane','shankhari','chawk-lane'],tuesday=date(2026,11,17)
let sites
// The boards over the shops are painted on a canvas.
export function open(){
  globalThis.document={createElement:()=>({getContext:()=>paint,firstChild:{},style:{}}),querySelector:()=>null,body:{appendChild(){}}}
  sites=new Map(sitesFor(readCity(JSON.parse(readFileSync('public/dhaka/streets.json')))).map(s=>[s.id,s]))
}
export function close(){delete globalThis.document}
export const wall=id=>{if(!blocks.has(id))blocks.set(id,compileSite(sites.get(id),false).blocks);return blocks.get(id)}

// The game as far as the old lanes need it, with the player at u, v of a plot.
export function world(id,[u,v],{quality='Performance',minute=720,cam=null,...clock}={}){
  const site=sites.get(id),p=site.world([u,v]),scene=new T.Scene(),alerts=[],{w,d}=planOf(id).plot
  const g={type:'foot',settings:{quality,subtitle:'বাংলা'},time:0,cash:900,health:60,pos:new T.Vector3(p.x,.1,p.z),yaw:0,camYaw:0,heat:0,seat:null,saves:0,
    clock:{minute,ordinal:tuesday,rain:false,ramadan:false,dark:0,blackout:false,friday:false,eid:null,...clock},ledger:{living:{treats:0}},
    alert:t=>alerts.push(t),clearKeys(){},saveWallet(){this.saves++},living:{sheet:{close(){}}},
    landmarks:{byId:sites,height(x,z,prev=.1,r=.24){const [a,b]=site.local(x,z);return Math.abs(a)<w/2&&Math.abs(b)<d/2?wall(id).height(a,b,prev,r):undefined}}}
  const part=createOldLanes(g,scene,cam)
  return {g,part,scene,site,alerts,
    run(seconds,each,dt=.05){
      for(let i=0;i<seconds/dt;i++){
        g.time+=dt;g.clock.minute+=dt/2;if(g.clock.minute>=1440){g.clock.minute-=1440;g.clock.ordinal++}
        part.update(dt);each?.(i)
      }
      return this
    },
    go([a,b]){const q=site.world([a,b]);g.pos.set(q.x,.1,q.z);return this},
    // Stand at one place of the plan and look at another.
    look(from,to){const a=site.world(from),b=site.world(to);this.go(from);cam.position.set(a.x,1.7,a.z);cam.lookAt(b.x,1.5,b.z);cam.updateMatrixWorld();return this}}
}
// Is there nothing but air between two places of a plan, at the height of a face?
export function sight(id,[au,av],[bu,bv]){
  for(const e of wall(id).elements){
    if(e.kind||e.y>1.1||e.y+e.h<1.75)continue
    const to=(u,v)=>[(u-e.x)*e.c-(v-e.z)*e.s,(u-e.x)*e.s+(v-e.z)*e.c],[p,q]=to(au,av),[r,s]=to(bu,bv);let from=0,till=1
    for(const [a,d,h] of [[p,r-p||1e-9,e.w],[q,s-q||1e-9,e.d]]){const x=(-h-a)/d,y=(h-a)/d;from=Math.max(from,Math.min(x,y));till=Math.min(till,Math.max(x,y))}
    if(from<till)return false
  }
  return true
}
// Everybody who walks, without carts and strangers.
export const members=place=>place.flows.flatMap(f=>f.flow.list.filter(m=>m.role))
