// The TSC hall without a browser: the real createTsc on the real plan of the
// block, with a clock, a purse, a stand-in for the sound system and a visitor
// who walks by the rules of game.js. Pictures are not looked at.
import './march-canvas.js'
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
import {PerspectiveCamera,Scene,Vector3} from 'three'
registerHooks({resolve(s,c,next){return s.endsWith('.css')?{url:'data:text/javascript,',shortCircuit:true}:next(s,c)}})

const {readCity}=await import('../src/city.js'),{sitesFor}=await import('../src/landmarks.js'),{compileSite}=await import('../src/landmark-kit.js')
const {makeCalendar}=await import('../src/dhaka-calendar.js'),{readLiving}=await import('../src/living-state.js')
const {createTsc}=await import('../src/tsc.js'),{createFooting}=await import('../src/make-room.js')
export const plan=await import('../src/du-plan.js'),clockLib=await import('../src/programme-clock.js'),data=await import('../src/tsc-programmes.js'),adda=await import('../src/tsc-adda.js')
export const {toHall,toPlot,hall}=plan
const city=readCity(JSON.parse(readFileSync(new URL('../public/dhaka/streets.json',import.meta.url),'utf8')))
export const site=sitesFor(city).find(s=>s.id==='tsc')
export const {blocks}=compileSite(site,false)

// A stand-in for the browser's sound, as in test/tsc-hall.test.js.
export function fakeSound({delay=0}={}){
  const media=[],param=()=>({value:0,setTargetAtTime(v){this.value=v}}),count={}
  const node=k=>{count[k]=(count[k]||0)+1;return {kind:k,gain:param(),pan:param(),frequency:param(),Q:param(),delayTime:param(),connect(to){return to},disconnect(){count[k]--},getFloatTimeDomainData(a){a.fill(0)},start(){count['started '+k]=(count['started '+k]||0)+1},stop(){count['stopped '+k]=(count['stopped '+k]||0)+1},playbackRate:param(),detune:param(),onended:null}}
  const ctx={sampleRate:8000,currentTime:0,createBuffer:(c,n)=>({getChannelData:()=>new Float32Array(n),copyToChannel(){},duration:n/8000}),destination:{}}
  for(const k of ['Gain','StereoPanner','BiquadFilter','Analyser','Convolver','Delay','MediaElementSource','BufferSource','Oscillator'])ctx['create'+k]=()=>node(k)
  globalThis.Audio=class{
    constructor(){Object.assign(this,{currentTime:0,playbackRate:1,paused:true,readyState:4,duration:100,on:{},src:'',log:[]});media.push(this)}
    addEventListener(k,f){this.on[k]=f} removeAttribute(){this.src=''} load(){} pause(){this.paused=true} play(){this.paused=false;return Promise.resolve()}
  }
  return {media,count,mixer:{ctx,bus:node('bus'),shows:new Set(),lightRoom:false,
    // The part of Mixer.update that asks the shows how far the city steps back.
    update(opts,inGame=true){let quiet=1,hush=1;for(const s of this.shows){s.mix(opts,inGame);quiet=Math.min(quiet,s.quiet);hush=Math.min(hush,s.hush)}if(!inGame)quiet=hush=1;return {quiet,hush}}}}
}
document.hidden=false
export function visitor({quality='High',festival='None',weather='Dynamic',date=Date.UTC(2026,11,9),cash=900,living,sound=fakeSound()}={}){
  const scene=new Scene(),cam=new PerspectiveCamera(50,1.6,.1,900),calendar=makeCalendar(date),said=[],sheets=[]
  const settings={quality,festival,weather,subtitle:'Both',camera:'Chase',voices:80,volume:70,music:60,mute:false}
  const g={settings,mixer:sound.mixer,pos:new Vector3(),yaw:0,camYaw:0,speed:0,time:0,type:'foot',heat:0,cash,health:60,rep:0,city,calendar,seat:null,knockedOut:false,keys:new Set(),
    landmarks:{byId:new Map([['tsc',site]]),remote:null,height(x,z,prev=g.pos.y,r=.24){const [u,v]=site.local(x,z);return site.contains(x,z,.2)?blocks.height(u,v,prev,r):0}},
    ledger:{living:readLiving(living)},alert(t){said.push(t)},banner(...a){said.push(a.join(' · '))},saveWallet(){g.saves=(g.saves||0)+1},post(t){said.push('POST '+t)},clearKeys(){g.keys.clear()},
    outings:{busy:false},living:{sheet:{page:null,open(p){this.page=typeof p==='function'?p:()=>p;sheets.push(this.page())},close(){this.page=null}}}}
  g.clock=calendar.update(g,0)
  if(!g.ledger.living.base)g.ledger.living.base=g.clock.ordinal
  // The part of living.js that decides where one can walk.
  const tsc=createTsc(g,scene,cam),feet=createFooting(g,[tsc],(x,z)=>g.landmarks.height(x,z)!==null)
  const me={g,tsc,scene,cam,said,sheets,sound,calendar,mixed:null,
    // Where the camera of game.js would hang on foot: behind the back.
    follow(){
      const yaw=g.camYaw,d=3.4
      cam.position.set(g.pos.x+Math.sin(yaw)*d,g.pos.y+2.28,g.pos.z+Math.cos(yaw)*d)
      cam.lookAt(g.pos.x,g.pos.y+1.35,g.pos.z);cam.updateMatrixWorld()
    },
    frame(dt=.05){
      g.time+=dt;g.clock=calendar.update(g,dt);g.rain=g.clock.rain;g.blackout=g.clock.blackout
      me.follow();tsc.camera(cam,0,null)
      tsc.update(dt);feet.update(dt)
      sound.mixer.ctx.currentTime+=dt
      for(const m of sound.media)if(!m.paused)m.currentTime+=dt*m.playbackRate
      me.mixed=sound.mixer.update(settings,true)
      return me
    },
    pass(seconds,each,dt=.05){for(let t=0;t<seconds-1e-9;t+=dt){me.frame(dt);if(each?.(t)===false)break}return me},
    at(){const [u,v]=site.local(g.pos.x,g.pos.z);return toHall(u,v)},plot(){return site.local(g.pos.x,g.pos.z)},
    putHall(x,z,look){const p=site.world(toPlot(x,z));g.pos.set(p.x,0,p.z);g.pos.y=g.landmarks.height(p.x,p.z,z<hall.stage.front?1:0)??0;if(look!==undefined)me.face(...look);return me},
    put(u,v){const p=site.world([u,v]);g.pos.set(p.x,0,p.z);g.pos.y=g.landmarks.height(p.x,p.z,0)??0;return me},
    face(x,z){const p=site.world(toPlot(x,z));g.yaw=g.camYaw=Math.atan2(g.pos.x-p.x,g.pos.z-p.z);return me},
    faceWorld(p){g.yaw=g.camYaw=Math.atan2(g.pos.x-p.x,g.pos.z-p.z);return me},
    until(ordinal,minute){
      let left=(ordinal-g.clock.ordinal)*1440+minute-g.clock.minute
      while(left>.01){const s=Math.min(700,left);calendar.skip(g.time,((g.clock.minute+s)%1440)/60);g.clock=calendar.update(g,0);left-=s}
      return me
    },
    // One step on foot, the rule of game.js: both axes, then either axis.
    step(heading,dt=1/60,speed=2.55){
      const x=g.pos.x,z=g.pos.z,nx=x-Math.sin(heading)*speed*dt,nz=z-Math.cos(heading)*speed*dt
      const open=(X,Z)=>!feet.blocked(X,Z)&&g.landmarks.height(X,Z)!==null
      if(open(nx,nz)){g.pos.x=nx;g.pos.z=nz}
      else{if(open(nx,z))g.pos.x=nx;if(open(g.pos.x,nz))g.pos.z=nz}
      g.pos.y=g.landmarks.height(g.pos.x,g.pos.z)??g.pos.y
      return Math.hypot(g.pos.x-x,g.pos.z-z)
    },
    // Try to leave in sixteen directions, two seconds each. How far does one get?
    escape(speed=2.55){
      const from=g.pos.clone();let best=0
      for(let k=0;k<16;k++){
        g.pos.copy(from)
        for(let i=0;i<120;i++)me.step(k*Math.PI/8,1/60,speed)
        best=Math.max(best,Math.hypot(g.pos.x-from.x,g.pos.z-from.z))
      }
      g.pos.copy(from);return best
    },
    get strip(){const s=globalThis.document.strip;return s?{hidden:s.hidden,by:s.by,key:s.key}:null},
    // The plate in the hand comes last, after everything else. See game.js.
    prompt:()=>(tsc.prompt()||tsc.adda.leftover())?.[1]||'',press(){tsc.prompt()?tsc.interact():tsc.adda.eat();return me}
  }
  return me
}
