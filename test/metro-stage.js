// A passenger, a purse and a real clock, without a browser. Used by the tests
// of the metro. Pictures are not looked at, so a canvas may swallow anything.
import {readFileSync} from 'node:fs'
import {PerspectiveCamera,Scene,Vector3} from 'three'
import {readCity} from '../src/city.js'
import {makeCalendar} from '../src/dhaka-calendar.js'

export const freshCity=()=>readCity(JSON.parse(readFileSync('public/dhaka/streets.json','utf8')))
const gradient={addColorStop(){}}
const pen=()=>new Proxy({},{
  get:(o,k)=>k in o?o[k]:k==='measureText'?t=>({width:String(t).length*10}):String(k).startsWith('create')?()=>gradient:()=>{},
  set:(o,k,v)=>{o[k]=v;return true}
})
export function paper(t){
  const old=globalThis.document
  globalThis.document={createElement:()=>{const c=pen();return {width:0,height:0,style:{},getContext:()=>c}}}
  t.after(()=>{if(old)globalThis.document=old;else delete globalThis.document})
}
// Wednesday, 9 December 2026, no festival. `hour` is the time of day.
export async function passenger(city,{hour=12,cash=1000,date=Date.UTC(2026,11,9),subtitle='English'}={}){
  const {createTransit}=await import('../src/transit.js')
  const g={city,type:'foot',pos:new Vector3(0,.13,0),yaw:0,camYaw:0,speed:0,time:0,cash,said:[],saves:0,tabs:0,
    settings:{weather:'Daylight',festival:'None',subtitle},
    takeover:{},shops:{},landmarks:{},calendar:makeCalendar(date),
    clearKeys(){},toFoot(){this.type='foot'},banner(){},saveWallet(){this.saves++},alert(s){this.said.push(s)},openActivities(){this.tabs++}}
  g.calendar.skip(0,hour)
  g.clock=g.calendar.update(g,0)
  const transit=g.transit=createTransit(g,new Scene(),new PerspectiveCamera())
  g.outings={get busy(){return transit.active}}
  // Time passes for the clock as well as for the metro.
  g.pass=(seconds,dt=.1,done)=>{
    for(let t=0;t<seconds-1e-9;t+=dt){
      g.time+=dt;g.clock=g.calendar.update(g,dt);transit.update(dt)
      if(done?.())return t+dt
    }
    return seconds
  }
  // Walk through given points at an ordinary pace, stopped only by walls.
  g.walk=(points,{speed=2.6,dt=1/20}={})=>{
    g.speed=speed
    for(const p of points){
      for(let i=0,n=Math.ceil(Math.hypot(p.x-g.pos.x,p.z-g.pos.z)/speed/dt)*2+4;i<n;i++){
        const dx=p.x-g.pos.x,dz=p.z-g.pos.z,d=Math.hypot(dx,dz)
        if(d<.12)break
        const s=Math.min(1,speed*dt/d),x=g.pos.x+dx*s,z=g.pos.z+dz*s
        g.yaw=Math.atan2(-dx,-dz)
        const ok=(x,z)=>transit.onPlatform?transit.walkable(x,z):!!city.surface(x,z,2.44)
        if(ok(x,z)){g.pos.x=x;g.pos.z=z}else if(ok(x,g.pos.z))g.pos.x=x;else if(ok(g.pos.x,z))g.pos.z=z
        g.pos.y=transit.platformHeight??.13
        g.pass(dt,dt)
      }
      if(Math.hypot(p.x-g.pos.x,p.z-g.pos.z)>.5)return {stopped:p,at:{x:g.pos.x,y:g.pos.y,z:g.pos.z}}
    }
    g.speed=0
    return true
  }
  return g
}
