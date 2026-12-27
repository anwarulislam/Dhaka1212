// Everybody in the election who has no name: the rows of the open forum, the
// queues at the polling places, the students in front of the steps. They are
// drawn by the shared street crowd. Here is only what they do: listen, clap,
// lift a phone, wait, move up. Persons who speak or carry something are real,
// see election-people.js.
import * as T from 'three'
import {createCrowd as street,moves} from './street-crowd.js'
import {P,listeners,sit,stand} from './hall-poses.js'
import {walk} from './street-flow.js'
import {treads} from './election-ways.js'
import {cast} from './election-cast.js'
import {Builder} from './election-sets.js'
import {colours as scarves,scarfHolds} from './election-heads.js'

const {sin,cos,floor,abs,hypot,PI}=Math,TAU=PI*2
const put=(p,i,...v)=>{for(let k=0;k<v.length;k++)p[i+k]=v[k]}
const noise=n=>{const x=sin(n*127.1+311.7)*43758.5453;return x-floor(x)}
const between=(a,b,k)=>a+(b-a)*k

// Movements that the street does not need. k runs once from 0 to 1.
const clips={
  idle:moves.idle,walk:moves.walk,umbrella:moves.umbrella,talk:moves.talk,listen:moves.listen,phone:moves.phone,tea:moves.tea,eat:moves.eat,
  chat:{seconds:7,frames:40,act(u,t){u.tea(t,1);u.talk?.(.4+.3*sin(t*17)*sin(t*7),t)}},
  sit:{seconds:7,frames:14,pose(p,k){sit(p);p[P.head+1]=.22*sin(k*TAU);p[P.chest+1]=.05*sin(k*TAU)}},
  think:{seconds:8,frames:14,pose(p,k){listeners.thinks(p,false);p[P.head+1]=.1*sin(k*TAU)}},
  note:{seconds:5,frames:16,pose(p,k){listeners.notes(p,false);p[P.handR]+=.035*sin(k*TAU);p[P.handR+2]+=.008*sin(k*TAU*4);p[P.head]+=.16*Math.max(0,sin(k*TAU))}},
  // A word to the neighbour, without getting up.
  whisper:{seconds:4.2,frames:18,act(u,t){u.talk?.(.3+.28*sin(t*17)*sin(t*7.3),t)},pose(p,k){sit(p);p[P.head+1]=.72+.1*sin(k*TAU);p[P.head]=-.04+.05*sin(k*TAU*2);p[P.chest+1]=.16;p[P.chest]=-.05;put(p,P.handR,.14+.05*sin(k*TAU),.86+.05*sin(k*TAU*2),-.36)}},
  laugh:{seconds:1.6,frames:14,pose(p,k){listeners.thinks(p,true);p[P.chest]+=.04*sin(k*TAU*2);p[P.head]+=.05*sin(k*TAU*2+1)}},
  hand:{seconds:4,frames:12,pose(p,k){listeners.asks(p,true);p[P.handR]+=.03*sin(k*TAU);p[P.head+1]=.12*sin(k*TAU)}},
  claps:{seconds:.56,frames:10,pose(p,k){listeners.claps(p,true);const o=.5-.5*cos(k*TAU);p[P.handL]=-.03-.1*o;p[P.handR]=.03+.1*o}},
  clap:{seconds:.54,frames:10,pose(p,k){
    stand(p);const o=.5-.5*cos(k*TAU)
    put(p,P.handL,-.03-.1*o,1.26,-.33);put(p,P.handR,.03+.1*o,1.27,-.33);put(p,P.flareL,.42,.42);p[P.smile]=.8;p[P.curl]=0
  }},
  cheer:{seconds:.92,frames:14,pose(p,k){
    stand(p);const o=.5-.5*cos(k*TAU)
    p[P.hip+1]+=.05*o;put(p,P.footL,-.12,.084+.035*o,0,.1,0);put(p,P.footR,.12,.084+.035*o,0,-.1,0)
    // Open hands. The baked fingers have one joint only, so a fist looks broken.
    put(p,P.handL,-.33,between(1.66,1.82,o),-.1);put(p,P.handR,.29,between(1.76,1.97,o),-.07);put(p,P.flareL,.12,.1);p[P.smile]=1;p[P.head]=.1;p[P.curl]=0
  }},
  film:{seconds:6,frames:12,pose(p,k){stand(p);put(p,P.handR,.07+.015*sin(k*TAU),1.58,-.36);put(p,P.handL,-.08,1.51,-.34);p[P.head]=.05;p[P.head+1]=.07*sin(k*TAU);p[P.curl]=.6;p[P.smile]=.3}},
  // Under an umbrella, on two feet and on a chair.
  shelter:{seconds:7,frames:12,pose(p,k){stand(p);p[P.hip]=.03*sin(k*TAU);put(p,P.handR,.17,1.19,-.25);p[P.head+1]=.2*sin(k*TAU);p[P.curl]=.8}},
  huddle:{seconds:8,frames:12,pose(p,k){sit(p);put(p,P.handR,.17,.835,-.22);p[P.chest]=-.06;p[P.head+1]=.16*sin(k*TAU);p[P.curl]=.6}},
  // Behind the screen, and with a folded paper over the box.
  mark:{seconds:5,frames:14,pose(p,k){stand(p);p[P.chest]=-.2;p[P.head]=-.3;put(p,P.handL,-.16,.96,-.36);put(p,P.handR,.1+.03*sin(k*TAU),.965+.004*sin(k*TAU*5),-.38+.01*sin(k*TAU*4));p[P.curl]=.5}},
  drop:{seconds:2.6,frames:16,pose(p,k){stand(p);const o=sin(k*PI);p[P.chest]=-.14*o;p[P.head]=-.26*o;put(p,P.handR,.16-.08*o,1+.09*o,-.22-.3*o);p[P.curl]=.5}},
  fold:{seconds:7,frames:12,pose(p,k){stand(p);p[P.hip]=.035*sin(k*TAU);put(p,P.handL,.13,1.12,-.21);put(p,P.handR,-.12,1.17,-.23);put(p,P.flareL,.25,.25);p[P.head+1]=.16*sin(k*TAU);p[P.curl]=.4}}
}
// Students in clothes that take any colour, and one older face.
const kinds=[[4,2],[10],[8],[3],[6,2],[11,2],[7],[9]].map(([body,cut])=>({body,campus:true,cut}))
// Which of them are women, for a line that belongs to one of two voices, and
// whose hair is in a bun, so that a scarf fits over it.
export const women=[1,0,1,0,0,1,1,0]
const bun=[1,0,1]
const slab=(w,h,d,tone,screen)=>{const g=new T.BoxGeometry(w,h,d);g.deleteAttribute('uv');const c=new Float32Array(g.attributes.position.count*3).fill(tone);if(screen)for(let i=16;i<20;i++)c.set(screen,i*3);g.setAttribute('color',new T.BufferAttribute(c,3));return g}
// What somebody holds is placed on the resting body, arms down, and moves
// with the joint from there. A phone is held low to read and high to film.
const things=few=>{
  const phone=slab(.074,.15,.011,.035,[.34,.45,.52]),holds={
    phone:{geometry:phone,bone:'rightHand',at:[.236,.762,-.115],turn:[-.85,0,0]},camera:{geometry:phone,bone:'rightHand',at:[.2,.662,-.047],turn:[-2.65,-.48,1.455]},
    ballot:{geometry:slab(.1,.004,.15,.86),bone:'rightHand',at:[.24,.69,-.07],turn:[0,0,PI/2]},...scarfHolds(few)
  }
  shades.forEach((k,i)=>{holds[k]={geometry:umbrella(...colours[i]),bone:'chest',at:[.17,1.19,-.25]}})
  return holds
}
// Eight panels on ribs, a stick and a grip, in the three colours that every
// shop in Nilkhet has. It hangs on the chest, so it stays upright in a walk.
export function umbrella(col,shade){
  const b=new Builder(),ring=(i,r,y)=>[r*sin(i*PI/4),y,r*cos(i*PI/4)]
  for(let i=0;i<8;i++){
    const c=i%2?col:shade,m=ring(i,.31,.93),n=ring(i+1,.31,.93),p=ring(i,.53,.79),q=ring(i+1,.53,.79)
    b.tri3(m,n,[0,1,0],c);b.tri3(p,q,n,c);b.tri3(p,n,m,c)
  }
  b.tube([0,-.05,0],[0,1.05,0],.007,0x9aa1a3,4);b.tube([0,-.12,0],[0,.03,0],.014,0x231f1d,5)
  return b.geometry()
}
const shades=['black','navy','maroon']
export const colours=[[0x26292b,0x1c1f21],[0x24436a,0x1b3350],[0x7d2734,0x611d28]]
// Everyday clothes, not the festival colours of the flashmob.
const dyes=[0x8f4b57,0x3d6d8a,0x2f7d72,0xb3762f,0x67598a,0x9da59b,0xd6ccb4,0x4c5d4a,0x9b4539,0x58738a,0xc29b45,0x7a8c58,0x7d6a5a,0xb98aa0]
const calm={sits:['sit','sit','think','note','sit','think'],stands:['idle','fold','phone','listen','talk','idle'],dines:['tea','chat','tea','eat'],reads:['note','think','note','sit','note'],waits:['idle','phone','idle','talk','fold']}
const seated=new Set(['sits','dines','reads']),indoors=new Set(['hall','list','diners','readers'])
export {clips as crowdClips,kinds as crowdKinds,things as crowdThings}
// The free end of a long scarf is made to hang 8 cm off the back. Behind
// somebody who leans over a table it stands out like a board, so in this
// crowd it lies on the back. The near shape belongs to every pedestrian of
// the city, so only a copy of its points is changed, once.
const laid=new WeakMap()
export function layScarf({near,far}){
  for(const {shape,borrowed} of [near,far]){
    const {position:p,skinIndex:joint,skinWeight:share,surface:kind}=shape.attributes
    let own=laid.get(p)
    if(!own){
      // Not the bag or its strap: only the kind of cloth that is furthest out.
      const out=[]
      let end=-1
      for(let i=0;i<p.count;i++){
        if(p.getZ(i)<.145||p.getY(i)>1.42||p.getX(i)<-.02||joint.getX(i)!==1||share.getX(i)<.98)continue
        out.push(i);if(end<0||p.getZ(i)>p.getZ(end))end=i
      }
      own=p
      if(end>=0&&p.getZ(end)>.2){
        if(borrowed)own=p.clone()
        for(const i of out)if(kind.getX(i)===kind.getX(end))own.setZ(i,p.getZ(i)-.075*Math.min(1,(1.42-p.getY(i))/.06))
      }
      laid.set(p,own).set(own,own)
    }
    shape.setAttribute('position',own)
  }
}
// Something in the hand, or null. Whoever wears a scarf keeps it on.
function take(p,thing){p.thing=thing;if(p.veil){p.veil[0]=thing;p.hold=p.veil}else p.hold=thing}
export const roomFor=quality=>quality==='Performance'?40:quality==='High'?104:128

export function createCrowd(g,scene,cam){
  const few=g.settings.quality==='Performance',root=new T.Group(),groups=new Map(),leaving=[],ahead=new T.Vector3()
  root.name='Election crowd';scene.add(root)
  const holds=things(few)
  const crowd=street(g,root,cam,{name:'Election crowd',kinds:few?kinds.slice(0,5):kinds,clips,dyes,room:roomFor(g.settings.quality),range:110,holds})
  let ready=false,look=0
  // Is this place in the picture, and close enough to see somebody appear?
  function seen(x,z){
    if(hypot(x-g.pos.x,z-g.pos.z)>52)return false
    if(!cam||hypot(x-g.pos.x,z-g.pos.z)<4)return true
    const a=x-cam.position.x,b=z-cam.position.z
    cam.getWorldDirection(ahead)
    return ahead.x*a+ahead.z*b>.3*hypot(a,b)
  }
  const world=(site,[u,v])=>{const w=site.world([u,v]);return [w.x,w.z]}
  // One more body. With eight of them two neighbours soon look like twins, so
  // nobody gets the body or the colour of somebody right `beside` them. Of
  // the women who can, three in five wear a scarf.
  function join(o,beside=[]){
    const all=few?5:kinds.length
    let kind=floor(noise(o.seed+3)*997)%all,tint=floor(noise(o.seed+5)*dyes.length)
    for(let i=0;i<all&&beside.some(q=>q.data.order===kind);i++)kind=(kind+3)%all
    for(let i=0;i<dyes.length&&beside.some(q=>q.tint===tint);i++)tint=(tint+3)%dyes.length
    const p=crowd.add({...o,kind,tint,dye:dyes[tint]})
    if(!p)return null
    if(!p.data.laid){p.data.laid=true;layScarf(p.data)}
    if(bun[p.data.order]&&noise(p.seed+9)<.6){const i=floor(noise(p.seed+11)*scarves(few));p.veil=[null,'hood'+i,'cape'+i]}
    take(p,null)
    return p
  }
  // In the rain three in four have an umbrella up. True if this one has.
  function cover(p,wet,sits=false){
    const on=!!wet&&noise(p.seed+2)>.24
    if(on){take(p,shades[p.seed%3]);p.gait='umbrella';p.rest=sits?'huddle':'shelter'}
    else if(p.gait==='umbrella'){p.gait='walk';take(p,null);p.rest='idle'}
    return on
  }
  const wet=o=>!!g.clock?.rain&&!indoors.has(o.name)
  function dismiss(o,p){
    const out=o.out||o.ways&&(s=>[...o.ways(s)].reverse()),s=o.spots[p.order]
    if(o.direct||!out||!seen(p.x,p.z))return crowd.remove(p)
    p.path=out(s).map(q=>world(o.site,q));p.face=null;p.last=undefined
    if(!cover(p,wet(o))){p.rest='idle';take(p,null)}
    leaving.push(p)
  }
  // Add or take away until as many are here as are wanted. Nobody appears or
  // vanishes in front of the visitor: they come along `ways` and go again.
  function fill(o){
    const {site,posture,people}=o
    let one=o.direct?999:1
    while(people.length>o.cap&&one-->0){const p=people.pop();o.next=p.order;dismiss(o,p)}
    for(;o.next<o.spots.length&&people.length<o.cap&&one>0;o.next++){
      const s=o.spots[o.next]
      if(o.free.has(s.id)||o.shut?.(s.id))continue
      const [x,z]=world(site,[s.u,s.v]),seed=s.seed??floor(abs(s.u*37.1+s.v*91.7)*10),way=!o.direct&&o.ways&&seen(x,z)?o.ways(s):null
      const beside=people.filter(q=>hypot(o.spots[q.order].u-s.u,o.spots[q.order].v-s.v)<(posture==='dines'?1.7:1.05))
      const p=join({x,y:s.y??0,z,yaw:site.yaw+(s.yaw??0),seed,rest:calm[posture][seed%calm[posture].length]},beside)
      if(!p)break
      p.own=noise(seed+2);p.id=s.id;p.at0=seed;p.rate=.92+.2*p.own;p.order=o.next;p.site=site;p.level=o.level||treads[site.id]
      if(way){
        const [first,...rest]=way.map(q=>world(site,q))
        p.x=p.px=first[0];p.z=p.pz=first[1];p.y=p.level?.(...way[0])??0;p.path=[...rest,[x,z]];p.face=site.yaw+(s.yaw??0);p.last=s.y??0;one--
      }
      people.push(p)
    }
    o.direct=false
    o.waiting=people.length>o.cap||people.length<o.cap&&o.next<o.spots.length
  }
  function empty(o){for(const p of o.people)crowd.remove(p);o.people.length=0;o.next=0}
  function stroll(p,dt){
    const there=walk(p,dt,1.18+.2*(p.own||0))
    p.y=there&&p.last!==undefined?p.last:p.level?.(...p.site.local(p.x,p.z))??0
    return there
  }
  // What one person does when the script asks something of the group.
  function choose(p,{what,loud,posture},time){
    const {own}=p,sits=seated.has(posture)
    if((what==='applause'||what==='cheer')&&loud>.1+.5*own)return sits?'claps':what==='cheer'&&own<.55?'cheer':'clap'
    if(what==='laugh'&&own<.6&&loud>.3)return sits?'laugh':null
    if(what==='hands'&&own<.24)return sits?'hand':null
    if(what==='watch'&&!sits&&own>.76)return 'film'
    if(what==='murmur'&&own<.5)return sits?'whisper':'talk'
    return calm[posture][(p.at0+floor(time/(7+9*own)+own*5))%calm[posture].length]
  }
  return {
    root,crowd,
    // One body per call, in the frames of the walk up. True when all are there.
    prepare(urgent){return ready||=crowd.prepare(urgent)},
    // Put a group of people somewhere. `spots` are in the frame of `site`. The
    // same list with another `cap` lets a few more come or go. `ways(spot)`
    // are the points from the street to that spot, `out(spot)` those away from
    // it. With `now` everybody is simply there. `level(u,v)` is the height of
    // the ground where election-ways.js does not know it.
    show(name,site,spots,{posture='stands',cap=99,ways,out,level,now=false}={}){
      let o=groups.get(name)
      if(o&&(o.spots!==spots||o.site!==site||o.posture!==posture)){empty(o);groups.delete(name);o=null}
      if(!o)groups.set(name,o={name,site,spots,posture,cap,what:'',loud:0,people:[],free:new Set(),next:0,step:0,waiting:true,direct:now})
      o.ways=ways;o.out=out;o.level=level;o.closing=false
      if(o.cap!==cap){o.cap=cap;o.waiting=true}
      if(now)o.direct=true
      return o
    },
    // Everybody leaves, or is gone at once.
    hide(name,now=true){
      const o=groups.get(name)
      if(!o)return
      if(now){empty(o);groups.delete(name)}
      else{o.cap=0;o.closing=o.waiting=true}
    },
    // Time has been skipped: whoever was on the way out is gone.
    settle(){for(const p of leaving.splice(0))crowd.remove(p)},
    // Leave one place free, for example where the visitor sits down.
    without(name,id){
      const o=groups.get(name),i=o?o.people.findIndex(p=>p.id===id):-1
      if(o)o.free.add(id)
      if(i>=0)crowd.remove(o.people.splice(i,1)[0])
    },
    // Places where nobody stays for now, for example a terrace in the rain.
    shut(name,on,test){
      const o=groups.get(name)
      if(!o||!!o.shut===on)return
      o.shut=on?test:null;o.waiting=true
      if(on)for(let i=o.people.length;i--;)if(test(o.people[i].id))dismiss(o,o.people.splice(i,1)[0])
    },
    cover,join,take,
    mood(name,what,loud=1){const o=groups.get(name);if(o){o.what=what;o.loud=loud}},
    // Can this body speak for that name? A woman's line needs a woman.
    fits:(p,name)=>!!women[p.data.order]===cast[name].female,
    has:name=>groups.has(name),people:name=>groups.get(name)?.people||[],
    get size(){return crowd.size},get ready(){return ready},get names(){return [...groups.keys()]},
    update(dt,time){
      if(!ready)return
      for(const o of groups.values()){
        if(o.waiting&&(o.direct||(o.step-=dt)<=0)){o.step=.34;fill(o)}
        if(o.closing&&!o.people.length)groups.delete(o.name)
        for(const p of o.people)if(p.path||p.turning)p.turning=!stroll(p,dt)||(p.settle=(p.settle||0)+dt)<.8
      }
      for(let i=leaving.length;i--;)if(stroll(leaving[i],dt)){crowd.remove(leaving[i]);leaving.splice(i,1)}
      // Reactions a few times a second are enough. The poses run on their own.
      if((look-=dt)<=0){
        look=.12
        for(const o of groups.values())for(const p of o.people){
          if(cover(p,wet(o),seated.has(o.posture))||p.path)continue
          p.rest=p.say||choose(p,o,time)||'idle';take(p,p.rest==='film'?'camera':p.rest==='phone'?'phone':null)
        }
      }
      crowd.update(dt)
    },
    // Somebody stands here already. Nobody bumps into people who walk.
    blocked(x,z){
      for(const p of crowd.people)if(!p.path&&abs(p.x-x)<.32&&abs(p.z-z)<.32&&(p.x-x)**2+(p.z-z)**2<.1)return true
      return false
    },
    clear(){for(const o of groups.values())empty(o);groups.clear();for(const p of leaving)crowd.remove(p);leaving.length=0},
    dispose(){groups.clear();leaving.length=0;crowd.dispose();for(const h of Object.values(holds))h.geometry.dispose();root.removeFromParent()}
  }
}
