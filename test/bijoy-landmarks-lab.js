// The planetarium and the museum next door without a browser: the real streets,
// the real walls and the real runtime parts, with a player who walks. Used by
// bijoy-landmarks.test.js.
import './march-canvas.js'
import {readFileSync} from 'node:fs'
import {Scene,Vector3,PerspectiveCamera} from 'three'
import {readCity} from '../src/city.js'
import {sitesFor} from '../src/landmarks.js'
import {compileSite} from '../src/landmark-kit.js'
import {makeCalendar} from '../src/dhaka-calendar.js'
import {createFooting} from '../src/make-room.js'
import {work} from '../src/build-ahead.js'

const {hypot,atan2,sin,cos,min,PI}=Math
globalThis.innerHeight??=800
export const map=JSON.parse(readFileSync(new URL('../public/dhaka/streets.json',import.meta.url),'utf8'))
let known
export const streets=()=>known??=readCity(map)
export const ids=['novotheatre','military-museum']

export function lab({makers,quality='High',date='2026-04-09',hour=14.5,seed=1212}={}){
  const real=Math.random
  Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const city=streets(),scene=new Scene(),cam=new PerspectiveCamera(50,1.6,.1,900),sites=sitesFor(city).filter(s=>ids.includes(s.id)),byId=new Map(sites.map(s=>[s.id,s]))
  const blocks=new Map(sites.map(s=>{const {blocks}=compileSite(s,false);s.layout?.(blocks);return [s.id,blocks]}))
  const pages=[],said=[],calendar=makeCalendar(Date.parse(date+'T06:00:00Z'))
  const g={type:'foot',pos:new Vector3(),yaw:0,camYaw:0,speed:0,time:0,heat:0,cash:500,city,settings:{quality,weather:'Daylight',festival:'None',subtitle:'বাংলা'},calendar,
    ledger:{living:{visits:{},treats:0}},traffic:{parked:[]},keys:new Set(),alert:(s,t)=>said.push(s),banner(){},saveWallet(){g.saves=(g.saves||0)+1},
    mixer:{shows:new Set(),effect(){}},landmarks:{byId,height(x,z,prev,r){
      let best;for(const s of sites)if(s.contains(x,z)){const h=blocks.get(s.id).height(...s.local(x,z),prev,r);if(h===null)return null;best=Math.max(best??-1e9,h)}
      return best
    }}}
  g.living={sheet:{active:null,open(p){const q=typeof p==='function'?p:()=>p;pages.push(q);g.living.sheet.active=q},close(){g.living.sheet.active=null}}}
  // A saved game may begin at any hour, a skip only goes forward.
  calendar.restore({lastDay:Date.parse(date)/864e5,lastMinute:hour*60});g.clock=calendar.update(g,0)
  const parts=Object.entries(makers).map(([name,make])=>{const p=make(g,scene,cam)||{};p.name=name;g[name]=p;return p})
  const feet=createFooting(g,parts),find=test=>{for(const p of parts){const v=test(p);if(v)return v}}
  const level=(x,z,y)=>{for(const p of parts){const v=p.ground?.(x,z);if(v!==undefined)return v}return g.landmarks.height(x,z,y)}
  const t={g,city,scene,cam,sites,byId,parts,pages,said,
    set(h){calendar.skip(g.time,h);g.clock=calendar.update(g,0)},
    place(x,z,y=0,yaw=g.yaw){g.pos.set(x,y,z);g.yaw=g.camYaw=yaw},
    // Building goes by steps here, not by milliseconds: a busy computer must
    // not change who stands where.
    step(dt=1/30){
      g.time+=dt;g.clock=calendar.update(g,dt);work(1e9,1e9)
      const f=[-sin(g.camYaw),-cos(g.camYaw)];cam.position.set(g.pos.x-f[0]*4,g.pos.y+2,g.pos.z-f[1]*4);cam.lookAt(g.pos.x+f[0]*4,g.pos.y+1.4,g.pos.z+f[1]*4);cam.updateMatrixWorld()
      for(const p of parts)p.update?.(dt);feet.update(dt,!!find(p=>p.holding))
      for(const p of parts)p.camera?.(cam,0,{})
    },
    run(seconds,dt=1/30){for(let i=0;i<seconds/dt;i++)t.step(dt)},
    // One stride as in game.js: straight on, or along whatever is in the way.
    free:(x,z)=>!feet.blocked(x,z)&&level(x,z,g.pos.y)!==null,
    stride(dx,dz){
      const {x,z}=g.pos;let X=x,Z=z
      if(t.free(x+dx,z+dz)){X=x+dx;Z=z+dz}
      else{if(t.free(x+dx,z))X=x+dx;if(t.free(X,z+dz))Z=z+dz}
      g.pos.set(X,level(X,Z,g.pos.y)??0,Z);return X!==x||Z!==z
    },
    // Walk there in a straight line. Returns how much is missing at the end.
    walk(x,z,{pace=2.4,dt=1/30,near=.15,most=60}={}){
      for(let i=0;i<most/dt;i++){
        const dx=x-g.pos.x,dz=z-g.pos.z,d=hypot(dx,dz);if(d<near)return 0
        const s=min(d,pace*dt);g.yaw=g.camYaw=atan2(-dx,-dz);g.speed=t.stride(dx/d*s,dz/d*s)?pace:0;t.step(dt)
      }
      return hypot(x-g.pos.x,z-g.pos.z)
    },
    prompt:()=>find(p=>p.prompt?.()),press(){parts.find(p=>p.prompt?.())?.interact()},input:code=>!!find(p=>p.input?.(code)),
    tris(test=()=>true){let n=0;scene.traverseVisible(o=>{if(!o.isMesh||!test(o))return;const q=o.geometry;n+=(q.index?.count||q.attributes.position.count)/3*(o.isInstancedMesh?o.count:1)});return Math.round(n)},
    end(){Math.random=real}}
  return t
}
export const under=(o,name)=>{for(let p=o;p;p=p.parent)if(p.name===name)return true;return false}
export const facing=(a,b)=>atan2(-(b[0]-a[0]),-(b[1]-a[1]))
export {PI,cos}
