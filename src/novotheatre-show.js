// The seating hall of the planetarium and the minute of stars in it. The lamps
// of the city do not reach in here: everything is painted with its shade, and
// one number makes it bright or dark. Whoever sits down sees with their own
// eyes, may look around, and can leave at any moment.
import * as T from 'three'
import {hallRoom,glimmer,seat as seatShape,seats} from './novotheatre-rooms.js'
import {createGuests} from './novotheatre-guests.js'
import {createDome} from './novotheatre-dome.js'
import {axis,house,hall,inHall,time} from './novotheatre-plan.js'
import {script,nightAt,moment,starLight,houseLight,length,dusk,dawn,skyMatrix,star} from './novotheatre-sky.js'
import {caption,reading} from './living-voice.js'
import {presenter} from './novotheatre-lines.js'
import {rng} from './human-geometry.js'

const {PI,abs,asin,atan2,cos,exp,hypot,max,min,sin,floor,sign}=Math
const swing=v=>atan2(sin(v),cos(v)),clamp=(v,a,b)=>min(b,max(a,v))
const north=axis.yaw+PI                                      // where the seats look

export function createShow(g,scene,cam){
  let node=null,dome=null,dim=[],guests=null,made='',taken=new Set(),filled=-1
  let seat=null,mine=null,t=0,beat=1/60,shown=false,state='open',welcome=true,lines=[],spoken=-1,light=1,arrow=0,idle=9,quiet=0
  const gaze={yaw:0,pitch:.42,toYaw:0,toPitch:.42},hand={yaw:0,tilt:0},eye=new T.Vector3(),dir=new T.Vector3(),sky=new T.Matrix3()
  const at=()=>house.from(g.pos.x,g.pos.z)
  const few=()=>g.settings.quality==='Performance'
  const seated=()=>!!seat&&g.seat===seat

  function* build(){
    const low=few(),group=new T.Group(),job=hallRoom(low);let step
    group.name='Planetarium hall';group.position.set(axis.x,0,axis.z);group.rotation.y=axis.yaw
    while(!(step=job.next()).done)yield
    // Colours are painted for a lit room. `level` is what the lamps leave.
    const paint=()=>{const m=new T.MeshBasicMaterial({vertexColors:true,fog:false});dim.push(m);return m}
    const put=(geometry,material)=>{const m=new T.Mesh(geometry,material);group.add(m);return m}
    dim=[];put(step.value.geometry(),paint());yield
    const spark=put(glimmer(),new T.MeshBasicMaterial({vertexColors:true,fog:false}));spark.name='Planetarium lights'
    const chairs=new T.InstancedMesh(seatShape(low),paint(),seats.length),ob=new T.Object3D()
    for(const [i,s] of seats.entries()){ob.position.set(s.a,s.y,s.c);ob.updateMatrix();chairs.setMatrixAt(i,ob.matrix)}
    group.add(chairs);yield
    const others=createGuests(low);dim.push(others.material);group.add(others.group);yield* others.build()
    const bowl=createDome(low);bowl.node.position.set(axis.x,hall.y,axis.z)
    group.visible=bowl.node.visible=false;scene.add(group,bowl.node);group.updateMatrixWorld(true);bowl.node.updateMatrixWorld(true)
    node=group;dome=bowl;guests=others;made=low?'low':'full';filled=-1
  }
  function drop(){
    if(!node)return
    if(seated())rise()
    node.removeFromParent();node.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose();o.dispose?.()}});dome.dispose()
    node=dome=guests=null;dim=[];made=''
  }
  // Who else came. Always the same people for the same show, and nobody when
  // there is none to come.
  function audience(mine=-1){
    const key=welcome?g.clock.ordinal*8+floor(g.clock.minute/90):-2
    if(key===filled||!guests)return
    filled=key;taken=new Set()
    const dice=rng(key),list=[],n=welcome?guests.room:0
    while(list.length<n){
      // Pairs and small families, more of them in the middle rows.
      const i=floor(dice()*seats.length),s=seats[i],many=1+floor(dice()*3),first=dice()<.5
      if(s.row<1||abs(s.a)<1.3||dice()<abs(s.row-4)*.13)continue
      for(let j=0;j<many&&list.length<n;j++){
        const q=seats[i+j];if(!q||q.row!==s.row||q.a*s.a<0||taken.has(i+j)||mine===i+j||abs(q.a)<1.3)continue
        taken.add(i+j);list.push({...q,woman:first===!(j%2),child:j===2||j===1&&dice()<.25,dice:[dice(),dice(),dice()]})
      }
    }
    guests.put(list)
  }
  // The free seat nearest to somebody who stands in a row or beside one.
  function near(){
    const [a,c]=at();let best=-1,far=1.7
    if(!inHall(a,c)||c<-6.6||c>6.2)return -1
    for(const [i,s] of seats.entries()){
      if(taken.has(i)||abs(s.y-g.pos.y)>.4)continue
      const d=hypot(s.a-a,s.c+.48-c);if(d<far){far=d;best=i}
    }
    return best
  }
  function sit(next){
    const i=near(),s=seats[i];if(!s)return false
    // The doors close, the talk dies down, and it is time.
    if(next&&next.at>g.clock.minute+1&&g.calendar){
      const before=g.clock.minute;g.calendar.skip(g.time,next.at/60);g.clock=g.calendar.update(g,0)
      if(abs(g.clock.minute-before)>1){filled=-1;audience(i)}
      if(abs(g.clock.minute-before)>1&&(typeof matchMedia==='undefined'||!matchMedia('(prefers-reduced-motion: reduce)').matches))g.canvas?.animate?.([{opacity:0},{opacity:1}],{duration:520})
    }
    mine=i
    const [x,z]=house.to(s.a,s.c),[px,pz]=house.to(abs(s.a)<1.6?sign(s.a)*.36:s.a,s.c+.48)
    seat=g.seat={bench:true,living:true,x,y:s.y,z,yaw:north,height:.44,start:g.time}
    g.pos.set(px,s.y,pz);g.yaw=g.camYaw=north;g.speed=0;g.clearKeys?.()
    eye.set(x-axis.x,s.y+1.13-hall.y,z-axis.z)
    Object.assign(gaze,{yaw:0,pitch:.36,toYaw:0,toPitch:.42});hand.yaw=g.camYaw;hand.tilt=0;idle=9
    lines=script(g.clock.ordinal,next?.id);spoken=-1;t=0;state='show';arrow=0
    return true
  }
  function rise(){
    if(!seated()){seat=null;return}
    g.seat=null;seat=null;mine=null;g.yaw=g.camYaw=gaze.yaw;g.speed=0;g.clearKeys?.();caption('','','','novotheatre')
    // Whoever leaves in the dark finds the lights coming up behind them.
    state='open';dome?.node.traverse(o=>{if(o.isMesh)o.visible=true})
  }
  const toward=id=>{dir.set(...star[id].at).applyMatrix3(sky);return [atan2(-dir.x,-dir.z),asin(clamp(dir.y,-1,1))]}
  function look(dt){
    const line=spoken>=0?lines[spoken]:null
    // The eyes follow the arrow until the player looks somewhere else. They
    // aim a little below it, because the words take the lower part.
    idle+=dt
    if(idle>3.5){
      let yaw=0,pitch=.44
      if(line?.look&&t<length-6){const [y,p]=toward(line.look);yaw=y;pitch=clamp(p-(cam.aspect<.8?.33:.15),cam.aspect<.8?.05:.2,1.15)}
      gaze.toYaw=yaw;gaze.toPitch=pitch
    }
    const k=1-exp(-dt*(idle>3.5?1.15:14)),away=swing(gaze.toYaw-gaze.yaw)
    gaze.yaw+=clamp(away*k,-dt*1.3-(idle>3.5?0:9),dt*1.3+(idle>3.5?0:9));gaze.pitch+=(gaze.toPitch-gaze.pitch)*k
  }
  return {
    build,drop,near,sit,rise,
    get node(){return node},get made(){return made},get seated(){return seated()},get running(){return seated()&&state==='show'},get t(){return t},get state(){return state},
    get light(){return light},get taken(){return taken},get dome(){return dome},gaze,
    // Keys that turn the head while seated. Everything else leaves the seat.
    turn(code){
      const step={KeyA:[.22,0],KeyD:[-.22,0],ArrowLeft:[.22,0],ArrowRight:[-.22,0],KeyW:[0,.16],KeyS:[0,-.16],ArrowUp:[0,.16],ArrowDown:[0,-.16]}[code]
      if(!step)return false
      if(idle>3.5){gaze.toYaw=gaze.yaw;gaze.toPitch=gaze.pitch}
      idle=0;gaze.toYaw+=step[0];gaze.toPitch=clamp(gaze.toPitch+step[1],-.35,1.5);return true
    },
    show(on){if(node)node.visible=dome.node.visible=on},
    // `open` says whether a show is still to come today.
    update(dt,visible,open=true){
      if(!node)return
      beat=dt;welcome=open
      if(seat&&!seated()){seat=null;state='open';mine=null;caption('','','','novotheatre')}
      const on=seated()
      if(on&&state==='show'){
        t+=dt
        const i=lines.findLastIndex(l=>t>=l.at)
        if(i!==spoken)spoken=i
        const l=lines[i],end=l&&min(l.at+max(reading(l)+1.4,5.2),lines[i+1]?.at-.3||length)
        if(l&&t<end)caption(g.settings.subtitle==='বাংলা'?presenter[0]:presenter[1],l.bn,l.en,'novotheatre');else caption('','','','novotheatre')
        if(t>=length){state='over';caption('','','','novotheatre')}
      }
      const want=on&&state==='show'?houseLight(t):1
      light+=(want-light)*(1-exp(-dt*(want>light?1.6:5)));if(abs(want-light)<.002)light=want
      if(on)look(dt)
      if(!visible){shown=false;return}
      if(!shown){shown=true;audience()}
      const k=.028+.972*light;for(const m of dim)m.color.setRGB(k*(.8+.2*light),k*(.86+.14*light),k)
      guests.update(dt,1-light)
      const running=on&&state==='show',minute=running?nightAt(t):dusk,line=running&&spoken>=0?lines[spoken]:null
      const ms=moment(g.clock.ordinal,minute),stars=running?starLight(t):0
      sky.set(...skyMatrix(ms).flat())
      const pointing=running&&line?.look&&t>line.at+.4&&t<line.at+6.5?1:0;arrow+=(pointing-arrow)*(1-exp(-dt*3))
      const far=(minute-dusk)/(dawn-dusk)
      dome.set({ms,ordinal:g.clock.ordinal,house:light,stars,eye:on?eye:eye.set(0,-.9,0),
        dusk:running?max(0,1-far*7)*(1-light*.6):0,dawn:running?max(0,(far-.84)/.16)**1.4*.85:0,
        show:stars?line?.show:null,draw:stars?line?.draw:null,look:line?.look,arrow:arrow*stars,scale:min(2.4,(g.renderer?.getPixelRatio?.()||1)*(innerHeight||800)/850)},cam,dt)
    },
    // Seen with one's own eyes. The game's own tilt falls back to the middle
    // by itself, so only the part that a hand has moved is taken over.
    camera(c,tilt,actor){
      if(!seated())return false
      const turned=swing(g.camYaw-hand.yaw),fade=hand.tilt*exp(-4*beat),pushed=abs(tilt)>abs(hand.tilt)+1e-6||tilt*hand.tilt<0||abs(tilt-hand.tilt)>abs(fade-hand.tilt)*2.5+1e-4?tilt-hand.tilt:0
      if(abs(turned)>1e-5||abs(pushed)>1e-5){
        if(idle>3.5){gaze.toYaw=gaze.yaw;gaze.toPitch=gaze.pitch}
        idle=0;gaze.toYaw+=turned*.55;gaze.toPitch=clamp(gaze.toPitch-pushed*.8,-.35,1.5)
      }
      hand.yaw=g.camYaw;hand.tilt=tilt
      c.position.set(axis.x+eye.x,hall.y+eye.y,axis.z+eye.z);c.rotation.set(gaze.pitch,gaze.yaw,0,'YXZ')
      const fov=c.aspect<.8?88:78;if(c.fov!==fov||c.near!==.035){c.fov=fov;c.near=.035;c.updateProjectionMatrix()}
      c.updateMatrixWorld()
      if(actor)actor.visible=false
      return true
    },
    label(next){return next&&next.at>g.clock.minute+3?'Sit down  ·  show at '+time(next.at):'Sit down'},
    get left(){return state==='show'?max(0,length-t):0}
  }
}
