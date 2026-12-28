// The folding grille in the entrance of the Central Library. It is shut
// outside the hours of the reading room and stays open on the nights when the
// election has won longer hours. It only ever stops somebody who wants to come
// in: from inside it opens for everybody.
import * as T from 'three'
import {Batch} from './streetlife-geometry.js'
import {plainPaint} from './old-lane-craft.js'
import {schedule} from './dhaka-calendar.js'
import {dayOf,hours,libraryOpen} from './campus-west-day.js'
import {shut} from './campus-west-lines.js'

const {PI,abs,hypot,min,sign}=Math
// In the metres of the library: `v` is the line it runs on, just behind the
// orange box, `w` the width of each half, `far` how much a folded half takes.
export const grille={v:5.25,w:2.02,h:2.9,far:.17,bars:9}
const paint=0x46544f,iron=0x3b4643
// The straps between the upright bars, crossed like scissors, for one half.
function straps(){
  const b=new Batch(),{w,h,bars}=grille,step=w/(bars-1)
  for(let i=0;i<bars-1;i++)for(const y of [.22,1.02,1.82])for(const [p,q,z] of [[y,y+.8,.022],[y+.8,y,-.022]]){
    const x=i*step,a=[x,p,z],c=[x+step,q,z],k=.016
    b.quad([a[0],a[1]-k,z],[c[0],c[1]-k,z],[c[0],c[1]+k,z],[a[0],a[1]+k,z],iron);b.quad([c[0],c[1]-k,z],[a[0],a[1]-k,z],[a[0],a[1]+k,z],[c[0],c[1]+k,z],iron)
  }
  return b.geometry()
}
function upright(){const b=new Batch();b.box(0,grille.h/2,0,.032,grille.h-.06,.05,paint);return b.geometry()}
function tracks(){
  const b=new Batch(),{w,h}=grille
  b.box(0,.062,0,2*w,.012,.09,0x5b6260);b.box(0,h+.02,0,2*w,.05,.1,paint);for(const s of [-1,1])b.box(s*w,h/2,0,.05,h,.11,paint)
  return b.geometry()
}
// Makes the three meshes; `set` folds both halves, 1 is open.
export function makeGrille(mesh){
  const m=new T.Matrix4(),{v,w,far,bars}=grille,sides=[-1,1],net=straps()
  mesh('track',tracks()).position.z=v
  const nets=sides.map(s=>{const o=mesh('grille'+s,net);o.position.set(s*w,0,v);return o})
  const rods=new T.InstancedMesh(upright(),plainPaint(),2*bars);rods.name='Campus west · grille bars';rods.frustumCulled=false
  return {rods,at:-1,set(k){
    if(this.at===k)return
    this.at=k
    const part=1-(1-far)*k
    sides.forEach((s,j)=>{
      nets[j].scale.x=-s*part
      for(let i=0;i<bars;i++)rods.setMatrixAt(j*bars+i,m.makeTranslation(s*w*(1-part*i/(bars-1)),0,v))
    })
    rods.instanceMatrix.needsUpdate=true
  }}
}
// When it opens next, in days from today. A feast chosen in the settings never
// ends, then nobody can say.
export function opensIn(clock){
  if(clock.minute<hours.library[0]&&!dayOf(clock).holiday)return 0
  if(clock.fixed==='Eid'||clock.fixed==='Boishakh')return
  for(let i=1;i<9;i++){const ordinal=clock.ordinal+i;if(!dayOf({ordinal,eid:!clock.fixed&&schedule(ordinal*864e5).eid}).holiday)return i}
}
export function createDoor(g,{site,kit}){
  let fold=-1,note=-9,late=0,warned=false
  const at=()=>site().local(g.pos.x,g.pos.z)
  const within=([u,v])=>abs(u)<35&&v<grille.v-.25&&v>-12.3&&(g.pos.y||0)<1.5
  const open=()=>libraryOpen(g.clock)||!!g.election?.library?.open
  const tell=(pair,s)=>g.alert?.(g.settings.subtitle==='বাংলা'?pair[0]:pair[1],s)
  const why=()=>{note=g.time;tell(shut.why(g.clock,opensIn(g.clock)),4)}
  function out(){
    const s=site(),p=s.world([0,11.4])
    g.seat=null;g.pos.set(p.x,0,p.z);g.yaw=g.camYaw=s.yaw+PI;g.speed=0;g.clearKeys?.()
    if(typeof matchMedia==='undefined'||!matchMedia('(prefers-reduced-motion: reduce)').matches)g.canvas?.animate?.([{opacity:0},{opacity:1}],{duration:420})
  }
  return {
    get fold(){return fold},open,out,why,
    // Somebody stands outside before the shut grille.
    before:([u,v])=>fold>=0&&fold<.6&&abs(u)<1.9&&v>grille.v&&v<8.4&&(g.pos.y||0)<1.5,
    update(dt,gap){
      const k=kit();if(!k?.door){fold=-1;return}
      const here=at(),inside=gap<=0&&within(here),free=open()
      const want=free||inside&&hypot(here[0],here[1]-grille.v)<6?1:0
      if(fold<0||gap>60)fold=want;else if(fold!==want)fold+=sign(want-fold)*min(abs(want-fold),dt*.55)
      k.door.set(fold*fold*(3-2*fold))
      // Closing time: a word, then the hand of the guard.
      if(!inside||free){late=0;warned=false;return}
      if(!warned){warned=true;tell(shut.closing,5)}
      if((late+=dt)>72&&g.type==='foot'&&!g.living?.sheet?.active&&!g.photo?.active){late=0;out()}
    },
    blocked(u,v){
      if(fold<0||fold>.6||abs(u)>grille.w+.1||v>grille.v+.32)return false
      const v0=at()[1];if(v0<=grille.v||v>=v0)return false
      // The camera asks too. Only a step of the player is worth an answer.
      if(g.time-note>7&&hypot(u-at()[0],v-v0)<.8)why()
      return true
    },
    reset(){late=0;warned=false;note=-9;fold=-1}
  }
}
