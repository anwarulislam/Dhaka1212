// People of the election who have a task: they walk in, do it, and walk off.
// A troupe belongs to one site and works in the frame of its plan. Who is
// wanted comes from election-roster.js, how they get there from
// election-ways.js.
import * as T from 'three'
import {bodyReady,createPerson,hashOf} from './hall-crowd.js'
import {P,createPose,mixPose,sit,speaks,stand} from './hall-poses.js'
import {nets,treads,wayTo} from './election-ways.js'
import {Batch} from './streetlife-geometry.js'
import {colours,umbrella} from './election-crowd.js'
import {cast} from './election-cast.js'
import {adorn} from './election-heads.js'

const {sin,cos,min,hypot,PI,abs}=Math
const swing=v=>Math.atan2(sin(v),cos(v))
const put=(p,i,...v)=>{for(let k=0;k<v.length;k++)p[i+k]=v[k]}
const beat=(t,every,length=.5)=>{const x=(t%every)/length;return x<1?sin(x*PI):0}

// Poses in the layout of hall-poses.js. `talk` is 0 or 1, eased by the caller.
const grip=[.17,1.19,-.25],low=createPose(),high=createPose()
const acts={
  // Outside in the rain, with an umbrella in the right hand.
  shelter(p,t,seed,talk){
    if(talk>.02)speaks(p,'stand',t,.4+.5*talk,seed);else{stand(p);p[P.hip]=.025*sin(t*.5+seed);p[P.head+1]=.24*sin(t*.33+seed*3)}
    put(p,P.handR,...grip);p[P.curl]=.8
  },
  // The same on a chair in the rows: up to ask, and down again.
  asks(p,t,seed,talk){
    sit(low);speaks(high,'stand',t,talk,seed);mixPose(p,low,high,talk)
    put(p,P.handR,.17,.84+.35*talk,-.22-.03*talk);p[P.curl]=.8
  },
  write(p,t,seed,talk){
    if(talk>.5)return speaks(p,'desk',t,.6,seed)
    sit(p);const w=t*5+seed
    p[P.chest]=-.17;p[P.head]=-.26+.2*beat(t+seed*3,9,2.4);p[P.curl]=.55
    put(p,P.handL,-.17,.8,-.38);put(p,P.handR,.1+.035*sin(t*.8+seed),.81+.004*sin(w),-.39+.012*sin(w*1.3))
  },
  // On the stage chairs: listening, and with the microphone when it is their turn.
  panel(p,t,seed,talk){
    if(talk>.02){speaks(p,'stand',t,.4+.6*talk,seed);return}
    sit(p);const n=sin(t*.31+seed*4)
    p[P.head+1]=.34*n;p[P.chest+1]=.07*n;p[P.head]=.02+.03*sin(t*.6+seed)
    if(seed%3===0){put(p,P.handL,-.1,.72,-.29);put(p,P.handR,.06,.735,-.31);p[P.head]-=.16*(n>0?1:0)}
  },
  clapping(p,t,seed){sit(p);const o=.5-.5*cos(t*(11+seed%4)+seed);put(p,P.handL,-.03-.09*o,1.02,-.34);put(p,P.handR,.03+.09*o,1.03,-.34);put(p,P.flareL,.4,.4);p[P.smile]=.7;p[P.curl]=0},
  clap(p,t,seed){stand(p);const o=.5-.5*cos(t*(11+seed%4)+seed);put(p,P.handL,-.03-.1*o,1.24,-.33);put(p,P.handR,.03+.1*o,1.25,-.33);put(p,P.flareL,.4,.4);p[P.smile]=.8;p[P.curl]=0},
  wheels(p,t,seed,talk,me){
    sit(p,.5);put(p,P.footL,-.1,.2,-.44);put(p,P.footR,.1,.2,-.44)
    if(talk>.02){put(p,P.handR,.06,1.1,-.19);put(p,P.handL,-.2,.98+.12*sin(t*2+seed),-.36);p[P.curl]=.7;p[P.chest]=-.06}
    else{put(p,P.handL,-.27,.75,-.12);put(p,P.handR,.27,.75,-.12);p[P.curl]=.6}
    if(me.want?.wet){put(p,P.handR,.19,.98,-.22);p[P.curl]=.8}
  },
  // Sorting and stacking ballots, standing at the table.
  count(p,t,seed,talk){
    stand(p);const a=sin(t*2.1+seed),b=beat(t+seed,3.1,.7)
    p[P.chest]=-.2;p[P.head]=talk>.5?.02:-.2;p[P.curl]=.5
    put(p,P.handL,-.2+.05*a,1+.03*abs(a),-.4);put(p,P.handR,.18-.14*a,1.01+.05*abs(a)+.12*b*talk,-.42)
  },
  tally(p,t,seed){
    stand(p);const row=Math.floor(t/7)%3,s=beat(t+seed,3.5,.6),side=.14*sin(t*.21)
    p[P.chest]=.02;p[P.head]=.1-.06*row;p[P.curl]=.65
    put(p,P.handL,-.13,1.12,-.27);put(p,P.handR,.16+side,1.62-.16*row-.12*s,-.47);put(p,P.flareL,.1,.5)
  },
  give(p,t,seed,talk,me){
    stand(p);const o=beat(t+seed*2,5.2,2.1)
    p[P.head+1]=.45*sin(t*.4+seed);p[P.head]=.02;p[P.smile]=.35+.4*o;p[P.curl]=.5
    put(p,P.handL,-.13,1.12,-.24);put(p,P.handR,.2+.04*o,1+.13*o,-.2-.27*o);put(p,P.flareL,.12,.18);p[P.chest]=-.05*o
    if(me.want?.wet){put(p,P.handR,...grip);put(p,P.handL,-.2-.02*o,1.06+.1*o,-.24-.18*o);p[P.curl]=.7}
  },
  sweep(p,t,seed){
    stand(p);const a=sin(t*2.4+seed)
    p[P.hip+1]=.85;p[P.chest]=-.36;p[P.chest+1]=.3*a;p[P.head]=-.12;p[P.curl]=.8
    put(p,P.handL,-.05+.18*a,1.08,-.3);put(p,P.handR,.1+.26*a,.8,-.42)
  },
  // Badminton: knees bent, racket up, and a stroke whenever `hit` comes round.
  racket(p,t,seed,talk,me){
    stand(p);const h=me.hit||0,w=h>0?sin(h*PI):0,step=me.lean||0
    p[P.hip]=.1*step;p[P.hip+1]=.83-.03*w;p[P.chest]=-.14+.2*w;p[P.chest+1]=.4*w;p[P.head]=.1;p[P.curl]=.85
    put(p,P.footL,-.24,.084,.06);put(p,P.footR,.22,.084,-.16)
    put(p,P.handL,-.36,1.15,-.22);put(p,P.handR,.3-.1*w,1.12+.82*w,-.3-.16*w);put(p,P.flareL,.4,.5)
  },
  serve(p,t){stand(p);p[P.chest]=-.16;p[P.head]=-.08;p[P.smile]=.4;p[P.curl]=.5;put(p,P.handL,-.2,1.02,-.36);put(p,P.handR,.21,1.02,-.38)}
}

// Things in a hand, from the pose itself, so they never leave it.
const cloth=new T.MeshStandardMaterial({vertexColors:true,roughness:.7,side:T.DoubleSide})
const shapes={}
function thing(kind){
  if(!shapes[kind]){
    const b=new Batch()
    if(kind==='mic'){b.tube([0,-.09,0],[0,.07,0],.013,0x22262a,8,.017,true);b.oval(0,.1,0,.025,.03,.025,0x8d9396,10)}
    if(kind==='paper')for(let i=0;i<4;i++)b.box(.004*(i%2),.012*i,-.05,.15,.011,.21,[0xf6f2e2,0xe9e2c8,0xf1ead2,0xfbf8ec][i])
    if(kind==='broom'){b.tube([0,-.2,0],[0,.74,0],.013,0xb58b4e,6,.013,true);b.loft(0,.74,0,[[0,.02,.02],[.06,.05,.03],[.42,.15,.04],[.44,0,0]],0xb3914f,9)}
    if(kind==='racket'){
      b.tube([0,-.06,0],[0,.3,0],.011,0x1f2a33,7,.007,true)
      for(let i=0;i<14;i++){const q=k=>[.092*sin(k*PI/7),.41+.12*cos(k*PI/7),0];b.tube(q(i),q(i+1),.0055,0xd8dfe2,5)}
      for(let i=-3;i<=3;i++){const w=.09*Math.sqrt(1-(i/4)**2),h=.118*Math.sqrt(1-(i/4)**2);b.tube([-w,.41+i*.03,0],[w,.41+i*.03,0],.0012,0xf4f6f2,3);b.tube([i*.023,.41-h,0],[i*.023,.41+h,0],.0012,0xf4f6f2,3)}
    }
    if(kind==='tray'){b.loft(0,0,0,[[0,0,0],[0,.2,.15],[.022,.215,.165],[.022,.2,.15],[.008,.19,.14],[.008,0,0]],0xb9bec0,18);b.tube([-.07,.01,0],[-.07,.1,0],.028,0xb0713a,9,.033,true);b.oval(.07,.035,0,.05,.03,.05,0xc9812f,7)}
    shapes[kind]=b.geometry()
  }
  const mesh=new T.Mesh(shapes[kind],cloth);mesh.castShadow=true;mesh.name='Election · '+kind
  return mesh
}
const from=new T.Vector3(),to=new T.Vector3(),up=new T.Vector3(0,1,0)
function carry(me,p,kind){
  if(me.kindHeld!==kind){me.held?.removeFromParent();me.held=kind?thing(kind):null;me.kindHeld=kind;if(me.held)me.actor.add(me.held)}
  const m=me.held
  if(!m)return
  const x=p[P.handR],y=p[P.handR+1],z=p[P.handR+2],a=p[P.handL],b=p[P.handL+1],c=p[P.handL+2]
  if(kind==='mic'){m.position.set(x,y-.01,z-.02);to.set(.012-x,.36,.1)}
  else if(kind==='paper'){m.position.set(a+.02,b-.02,c-.06);to.set(0,1,.25)}
  else if(kind==='broom'){m.position.set(a,b,c);to.set(x-a,y-b,z-c)}
  else if(kind==='racket'){m.position.set(x,y+.02,z-.03);const w=me.hit>0?sin(me.hit*PI):0;to.set(.18-.1*w,1,-.25-1.1*w)}
  else return
  m.quaternion.setFromUnitVectors(up,to.normalize())
}

// The umbrella stays upright whatever the arm does.
const roofs=[]
function shade(me,p,on){
  if(on!==!!me.roof){
    if(on){
      const i=me.seed%3;roofs[i]??=umbrella(...colours[i])
      me.roof=new T.Mesh(roofs[i],cloth);me.roof.castShadow=true;me.roof.name='Election · umbrella';me.actor.add(me.roof)
    }else{me.roof.removeFromParent();me.roof=null}
  }
  if(on)me.roof.position.set(p[P.handR],p[P.handR+1],p[P.handR+2])
}

export const capacity=quality=>quality==='Performance'?8:quality==='High'?15:19
export function createTroupe(g,site,root){
  const id=site.id,people=new Map(),leaving=[],waiting=[]
  const level=(x,z)=>treads[id]?treads[id](x,z):0,look=new T.Vector3(),eye=new T.Vector3()
  let cam=null,build=0
  const here=()=>site.local(g.pos.x,g.pos.z)
  // Is this spot in the picture and close enough to notice somebody appear?
  function seen(u,v){
    const [a,b]=here(),d=hypot(u-a,v-b)
    if(d>46)return false
    if(!cam||d<4)return true
    const w=site.world([u,v])
    cam.getWorldDirection(look);eye.set(w.x-cam.position.x,0,w.z-cam.position.z)
    return look.x*eye.x+look.z*eye.z>.35*eye.length()
  }
  const spotOf=w=>({x:w.u,z:w.v,y:w.y??level(w.u,w.v),yaw:w.yaw,kind:w.kind,act:w.act})
  const keyOf=w=>w.u.toFixed(2)+','+w.v.toFixed(2)+','+(w.kind==='desk')
  const standFree=w=>w.kind==='desk'||w.kind==='floor'
  function enter(w,now){
    const p=createPerson(root,'Election '+w.id,w.look,level),target=[w.u,w.v],gate=nets[id]?.points[w.from]
    p.name=w.id;p.want=w;p.key=keyOf(w);p.pose=createPose();p.ease=0;p.actor.name='Election · '+w.id
    p.seed=hashOf(w.id)%97
    const wears=cast[w.id]?.wears
    p.groom=wears?adorn(p.actor,wears,cloth,g.settings.quality==='Performance'):null
    if(now||!gate||!seen(...target))p.place(spotOf(w))
    else{p.place({x:gate[0],z:gate[1],yaw:0,kind:'way'});p.go(wayTo(id,gate,target).map(([x,z])=>[x,z]),spotOf(w))}
    people.set(w.id,p)
  }
  function leave(p,now){
    people.delete(p.name);p.want=null
    const a=p.actor.position
    if(now||!nets[id]||!seen(a.x,a.z))return drop(p)
    const gate=nets[id].points[p.exit||p.from||'road']||nets[id].points.road
    p.go(wayTo(id,[a.x,a.z],gate).map(([x,z])=>[x,z]),null);carry(p,p.pose,null);shade(p,p.pose,false)
    leaving.push(p)
  }
  function drop(p){p.held?.removeFromParent();p.dispose()}
  // `list` is sorted by importance. `now` places people instead of walking them.
  function follow(list,now=false){
    const wanted=list.slice(0,capacity(g.settings.quality)),ids=new Set(wanted.map(w=>w.id))
    for(const p of [...people.values()])if(!ids.has(p.name))leave(p,now)
    if(now)for(const p of leaving.splice(0))drop(p)
    // Whoever was to stand here at once still does, even if the body is late.
    const urgent=new Set(waiting.filter(([,at])=>at).map(([w])=>w.id))
    waiting.length=0
    for(const w of wanted){
      const p=people.get(w.id)
      if(!p){waiting.push([w,now||urgent.has(w.id)]);continue}
      p.want=w;p.from=w.from
      const key=keyOf(w)
      if(key===p.key&&!(now&&p.path)){if(p.spot&&!p.path)Object.assign(p.spot,{act:w.act,yaw:w.yaw,kind:w.kind});continue}
      p.key=key
      const a=p.actor.position
      if(now||!seen(a.x,a.z)&&!seen(w.u,w.v))p.place(spotOf(w))
      else p.go(wayTo(id,[a.x,a.z],[w.u,w.v]).map(([x,z])=>[x,z]),spotOf(w),w.pace||1.24)
    }
  }
  const now=createPose()
  function perform(p,dt,time,talk){
    const s=p.spot,u=p.actor.userData,a=p.actor,w=p.want
    p.settle=min(1,(p.settle??1)+dt*1.7)
    a.position.x+=(s.x-a.position.x)*min(1,dt*6);a.position.z+=(s.z-a.position.z)*min(1,dt*6);a.position.y+=(s.y-a.position.y)*min(1,dt*10)
    a.rotation.y+=swing((s.yaw??0)-a.rotation.y)*min(1,dt*6)
    p.speaking+=(talk-p.speaking)*(1-Math.exp(-dt*3.4))
    if(s.act==='tea'){u.tea(time+p.seed*1.7,talk);if(talk)u.talk?.(.4+.3*sin(time*17)*sin(time*7),time);return}
    u.idle(time+p.seed)
    acts[s.act](now,time,p.seed,p.speaking,p)
    // Slide from one pose into the next instead of jumping.
    const k=p.ease?1-Math.exp(-dt*(s.act.startsWith('clap')||s.act==='racket'?26:7)):1
    p.ease=1
    for(let i=0;i<P.size;i++)p.pose[i]+=(now[i]-p.pose[i])*k
    p.rig(p.pose,p.settle)
    // Whoever stands up from a chair needs half a step of room.
    if((s.act==='panel'||s.act==='asks')&&p.speaking>.02){a.position.x-=sin(s.yaw)*.3*p.speaking*min(1,dt*6)*1;a.position.z-=cos(s.yaw)*.3*p.speaking*min(1,dt*6)}
    carry(p,p.pose,s.act==='give'?'paper':s.act==='sweep'?'broom':s.act==='racket'?'racket':(s.act==='panel'||s.act==='wheels'&&!w?.wet)&&p.speaking>.3?'mic':null)
    shade(p,p.pose,!!w?.wet)
    if(talk||p.speaking>.03)u.talk?.(talk*(.35+.3*sin(time*17)*sin(time*7.3)),time)
  }
  function update(dt,time,voice){
    // The body of the next one is made in the frames before they arrive.
    if((build-=dt)<=0&&waiting.length&&(people.has(waiting[0][0].id)||bodyReady(waiting[0][0].look))){build=.09;const [w,at]=waiting.shift();if(!people.has(w.id)){enter(w,at);if(people.get(w.id)?.path)build=.6}}
    const line=voice?.speaking
    for(const p of people.values()){
      const talk=line&&line.by===p.name&&line.site===id?1:0
      p.groom?.()
      if(p.path||!p.spot?.act||!acts[p.spot.act]&&p.spot.act!=='tea'){
        p.update(dt,time,talk);shade(p,p.pose,false)
        if(!p.path&&p.want?.mic){
          speaks(now,'stand',time,.3+.5*talk,p.seed);carry(p,now,'mic')
        }else if(p.kindHeld&&p.kindHeld!=='tray')carry(p,p.pose,null)
      }else perform(p,dt,time,talk)
    }
    for(let i=leaving.length;i--;){
      const p=leaving[i],a=p.actor.position
      p.update(dt,time)
      if(!p.path||!seen(a.x,a.z)&&hypot(...here().map((v,k)=>v-[a.x,a.z][k]))>9){drop(p);leaving.splice(i,1)}
    }
  }
  function blocked(u,v){
    for(const p of people.values())if(!p.path&&hypot(p.actor.position.x-u,p.actor.position.z-v)<.4)return true
    return false
  }
  return {follow,update,blocked,people,leaving,seen,enter,leave,standFree,
    get:name=>people.get(name),set camera(c){cam=c},get camera(){return cam},
    where(name){const p=people.get(name);return p&&site.world([p.actor.position.x,p.actor.position.z])},
    // One person outside the roster, such as a voter in the queue.
    add(w,now){enter(w,now);return people.get(w.id)},
    tray(name,on){const p=people.get(name);if(!p)return;p.actor.userData.carry=on?1:0;if(on&&p.kindHeld!=='tray'){p.held?.removeFromParent();p.held=thing('tray');p.kindHeld='tray';p.held.position.set(0,1.13,-.37);p.actor.add(p.held)}else if(!on&&p.kindHeld==='tray'){p.held.removeFromParent();p.held=null;p.kindHeld=null}},
    dispose(){for(const p of [...people.values(),...leaving])drop(p);people.clear();leaving.length=waiting.length=0}}
}
