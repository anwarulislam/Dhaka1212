// The campus with its walls, a real clock and a visitor with a purse, without
// a browser. Used by the tests of DUCSU Bhaban, Modhur Canteen and the
// election. Pictures are not looked at, so a canvas may swallow anything.
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import {Group,PerspectiveCamera,Scene,Vector3} from 'three'

const pen=new Proxy({},{get:(o,k)=>k==='measureText'?t=>({width:String(t).length*8}):o[k]??(()=>pen),set:(o,k,v)=>{o[k]=v;return true}})
globalThis.document??={createElement:()=>({width:0,height:0,style:{},dataset:{},firstChild:{},getContext:()=>pen,toDataURL:()=>'data:',remove(){}}),querySelector:()=>null,body:{appendChild(){}}}
registerHooks({resolve(s,c,next){return s.endsWith('.css')?{url:'data:text/javascript,',shortCircuit:true}:next(s,c)}})

const {readCity}=await import('../src/city.js'),{sitesFor}=await import('../src/landmarks.js'),{compileSite}=await import('../src/landmark-kit.js')
const {makeCalendar}=await import('../src/dhaka-calendar.js'),{readLiving}=await import('../src/living-state.js')
const {createElection}=await import('../src/election.js'),{Builder}=await import('../src/election-sets.js'),{sets}=await import('../src/election-props.js')
const {treads}=await import('../src/election-ways.js')

const {hypot,ceil,abs,sin,cos}=Math
const map=readFileSync(new URL('../public/dhaka/streets.json',import.meta.url),'utf8')
let shared
// One city for the tests that only read it.
export const town=()=>shared??=readCity(JSON.parse(map))
export const sites=()=>new Map(sitesFor(town()).map(s=>[s.id,s]))
const compiled=new Map()
export const wallsOf=id=>{
  if(!compiled.has(id))compiled.set(id,compileSite(sites().get(id),false))
  return compiled.get(id)
}
export const heightAt=(id,u,v,y=0,r=.24)=>wallsOf(id).blocks.height(u,v,y,r)
// Walks through points as a player would, step by step on the real floor.
// Returns where it stopped, or null when the last point was reached.
export function stopOf(id,points,{y=0,r=.24,solids=[],body=.18}={}){
  const site=sites().get(id)
  for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1],[c,d]=points[i],n=ceil(hypot(c-a,d-b)*8)||1
    for(let k=0;k<=n;k++){
      const u=a+(c-a)*k/n,v=b+(d-b)*k/n
      if(abs(u)>site.w/2||abs(v)>site.d/2)continue
      const h=heightAt(id,u,v,y,r)
      if(h===null)return 'wall at '+u.toFixed(2)+', '+v.toFixed(2)
      const s=solids.find(s=>{const p=u-s.u,q=v-s.v;return abs(p*s.c-q*s.s)<s.w+body&&abs(p*s.s+q*s.c)<s.d+body})
      if(s)return 'a thing at '+s.u.toFixed(2)+', '+s.v.toFixed(2)
      y=h
    }
  }
  return null
}
// Every spot that somebody on foot can get to from a start, whatever way.
// Returns a question: can one stand at u, v, on a floor of this height?
const flooded=new Map()
export function onFoot(id,from,step=.2){
  const key=id+from
  if(!flooded.has(key)){
    const site=sites().get(id),nu=ceil(site.w/2/step),nv=ceil(site.d/2/step),wide=nu*2+1,seen=new Float32Array(wide*(nv*2+1)).fill(-9)
    const at=(i,j)=>i<-nu||i>nu||j<-nv||j>nv?-1:(j+nv)*wide+i+nu,open=[[Math.round(from[0]/step),Math.round(from[1]/step)]]
    seen[at(...open[0])]=heightAt(id,open[0][0]*step,open[0][1]*step,floorAt(id,...from))??0
    while(open.length){
      const [i,j]=open.pop(),y=seen[at(i,j)]
      for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){
        const k=at(i+a,j+b)
        if(k<0||seen[k]>-9)continue
        // Half a step between, so that no thin wall is jumped over.
        if(heightAt(id,(i+a/2)*step,(j+b/2)*step,y)===null)continue
        const h=heightAt(id,(i+a)*step,(j+b)*step,y)
        if(h!==null){seen[k]=h;open.push([i+a,j+b])}
      }
    }
    flooded.set(key,(u,v,y)=>{
      for(const i of [Math.floor(u/step),ceil(u/step)])for(const j of [Math.floor(v/step),ceil(v/step)]){const k=at(i,j);if(k>=0&&seen[k]>-9&&(y===undefined||abs(seen[k]-y)<.12))return true}
      return false
    })
  }
  return flooded.get(key)
}
export const floorAt=(id,u,v)=>treads[id]?.(u,v)??0
// What a set of the election puts on the ground, without drawing it.
export function solidsOf(name,state={}){
  const list=[]
  sets[name].build({b:new Builder(),glass:new Builder(),root:new Group(),board:()=>({draw(){}}),many(){},paper(){},beams(){},shine(){},sheet:()=>null,few:false,
    solid:(u,v,w,d,yaw=0)=>list.push({u,v,w:w/2,d:d/2,s:sin(yaw),c:cos(yaw)})},state)
  return list
}

// Somebody on foot. `living` is a saved game, `base` the first day of its
// campus cycle. Without a festival every cycle has its election on day 2.
export function visitor({quality='High',festival='None',living,cash=900,weather='Dynamic',date=Date.UTC(2026,11,9)}={}){
  const byId=sites(),scene=new Scene(),cam=new PerspectiveCamera(50,1.6,.1,900),calendar=makeCalendar(date)
  const sheet={page:null,open(p){this.page=typeof p==='function'?p:()=>p},close(){const p=this.page;this.page=null;p?.()?.closed?.()}}
  const g={settings:{quality,festival,weather,subtitle:'Both'},pos:new Vector3(),yaw:0,camYaw:0,speed:0,time:0,type:'foot',heat:0,cash,health:60,city:town(),calendar,
    landmarks:{byId,remote:null,height:()=>undefined},ledger:{living:readLiving(living&&JSON.parse(JSON.stringify(living)))},said:[],posts:[],saves:0,
    alert(t){g.said.push(t)},banner(...a){g.said.push(a.join('  ·  '))},saveWallet(){g.saves++},post(t){g.posts.push(t)},clearKeys(){},living:{sheet}}
  g.clock=calendar.update(g,0)
  if(!g.ledger.living.base)g.ledger.living.base=g.clock.ordinal
  const {fetch}=globalThis
  globalThis.fetch=undefined
  const e=createElection(g,scene,cam)
  globalThis.fetch=fetch
  const v={g,e,scene,cam,byId,
    pass(seconds,dt=.05){for(let t=0;t<seconds-1e-9;t+=dt){g.time+=dt;g.clock=calendar.update(g,dt);e.update(dt)}return v},
    stand(id,u,w,y=floorAt(id,u,w)){const p=byId.get(id).world([u,w]);g.pos.set(p.x,y,p.z);cam.position.set(p.x,y+1.6,p.z);cam.updateMatrixWorld();return v},
    // Skip to a minute of a day, as sleeping or a waiting sheet would do.
    until(ordinal,minute){
      let left=(ordinal-g.clock.ordinal)*1440+minute-g.clock.minute
      while(left>.01){const s=Math.min(700,left);calendar.skip(g.time,((g.clock.minute+s)%1440)/60);g.clock=calendar.update(g,0);left-=s}
      return v
    },
    get plan(){return e.phaseOf().plan},get asked(){return e.prompt()?.[1]||''},
    press(){e.interact();return v},
    // Rows of the open sheet by their id.
    row(id){g.living.sheet.page?.()?.act?.(id);return v},
    get people(){return e.awake.flatMap(id=>[...(e.troupe(id)?.people.keys()||[])].map(n=>id+'/'+n))}
  }
  return v
}
