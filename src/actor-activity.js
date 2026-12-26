import {Euler,Mesh,MeshStandardMaterial,Quaternion,Vector3} from 'three'
import {Batch} from './streetlife-geometry.js'
import {PI,TAU,sin,cos,sat,smooth,mix,rng} from './human-geometry.js'
import {seatFeet} from './locomotion.js'
import {speak} from './human-expression.js'
import {seatSample,spoonSample} from './actor-capture.js'

// One immutable, vertex-coloured template per prop. The templates have their
// origins at their grips, so the same objects work across different builds.
const templates=new Map()
const craft={
  phone(b){
    b.box(0,.033,0,.078,.153,.013,0x192432)
    b.box(0,.033,.007,.068,.138,.002,0x92dcdc)
    b.box(0,.085,.009,.059,.017,.001,0x196667)
    for(let i=0;i<4;i++)b.box(i%2?.008:-.008,.058-i*.021,.009,.042,.013,.001,i%2?0xf4f0da:0x309f98)
    b.box(.021,.091,-.007,.023,.023,.006,0x35424e)
  },
  hem(b){
    // A folded length of cotton with a contrasting selvedge.
    for(let i=0;i<10;i++){
      const x=i*.026-.032,point=(u,y)=>[u,y,.011*sin(u*112)+y*.18]
      for(const [top,bottom,dye] of [[.012,0,0xffbd58],[0,-.164,0x8f234e],[-.164,-.18,0xf6ab53],[-.18,-.202,0xb83946]]){
        b.quad(point(x,top),point(x+.026,top),point(x+.026,bottom),point(x,bottom),dye)
      }
    }
  },
  bag(b){
    const cyan=0x176d70,gold=0xe7bd62
    b.box(0,-.233,0,.159,.291,.285,cyan)
    for(const s of [-1,1]){
      const x=s*.081
      b.box(x,-.141,0,.003,.068,.284,0x134849)
      b.box(x,-.32,0,.003,.009,.284,gold)
      b.box(x,-.335,0,.003,.004,.284,gold)
      for(let k=-2;k<=2;k++){
        const y=-.232,z=k*.048,w=.019
        b.quad([x,y+.034,z],[x,y,z+w],[x,y-.034,z],[x,y,z-w],k%2?0xe8d4a7:gold)
      }
      for(let i=-1;i<=1;i+=2){
        const grip=[.003*s,0,i*.019],fold=[x*.57,-.028,i*.053]
        b.tube([x,-.113,i*.068],fold,.0041,0xd7b488)
        b.tube(fold,grip,.0043,0xf8dda5)
        b.tube(grip,[s*.003,0,0],.0054,0xcc9b52)
      }
    }
  },
  parcel(b){
    b.box(0,0,0,.374,.227,.263,0xc29259)
    b.box(0,0,0,.047,.229,.265,0xb07d44)
    b.box(0,0,0,.376,.231,.026,0xe0c193)
    b.box(.112,.116,.03,.106,.002,.111,0xf0ebd5)
    for(let k=0;k<15;k++)b.box(.077+k*.005,.117,.057,k%3?.002:.003,.001,.028,0x332b23)
    b.box(.03,0,.132,.12,.033,.002,0xca482c)
  },
  backpack(b){
    const trim=0x24302d,main=0x384944,leather=0x975434
    b.loft(0,0,0,[[-.207,.105,.068],[-.18,.16,.104],[.14,.16,.092],[.191,.135,.069],[.22,0,0]],main,20)
    b.loft(0,-.096,.079,[[-.085,.08,.032],[-.069,.116,.048],[.068,.115,.044],[.086,.086,.031],[.092,0,0]],trim,18)
    b.box(0,.033,.11,.068,.037,.014,leather)
    for(const s of [-1,1]){
      b.tube([s*.118,-.14,0],[s*.182,-.115,-.23],.019,trim,7)
      b.tube([s*.182,-.115,-.23],[s*.143,.135,-.33],.022,trim,7)
      b.tube([s*.143,.135,-.33],[s*.108,.234,-.219],.022,trim,7)
      b.tube([s*.108,.234,-.219],[s*.089,.171,-.028],.022,trim,7)
      b.box(s*.149,.011,0,.009,.174,.039,leather)
      b.tube([s*.073,.182,0],[s*.037,.249,0],.011,trim)
      b.tube([s*.037,.249,0],[0,.249,0],.011,trim)
    }
  },
  luggage(b){
    b.tube([0,0,-.075],[0,0,.075],.014,0x241e20,9)
    for(const s of [-1,1]){
      b.tube([0,0,s*.062],[0,-.23,s*.062],.007,0xb3b8b6,8)
      b.box(s*.108,-.436,0,.006,.411,.305,0x783434)
      for(let k=-2;k<=2;k++)b.box(s*.112,-.451,k*.052,.01,.334,.011,0x944440)
      for(const a of [-1,1])b.tube([.062*s,-.691,.12*a],[.092*s,-.691,.12*a],.034,0x2d2928,9,.034,true)
    }
    b.box(0,-.444,0,.213,.454,.324,0x57272a)
    b.box(-.072,-.443,0,.012,.46,.332,0x30292a)
  },
  bowl(b){
    const r=rng(122)
    b.loft(0,0,0,[[-.042,0,0],[-.035,.052,.052],[.021,.113,.113],[.028,.116,.116],[.029,.11,.11],[.014,.101,.101],[.013,0,0]],0xe5d6b8,24)
    b.loft(0,.015,0,[[0,.099,.099],[.019,.06,.06],[.024,0,0]],0xd59845,24)
    for(let i=0;i<95;i++){
      const a=r()*TAU,d=Math.sqrt(r())*.093
      b.oval(cos(a)*d,.044-d*.24,sin(a)*d,.008,.004,.005,[0xe9b84c,0xc67725,0xd0a06a,0x62833c,0xe8ce8d][i%5],4)
    }
    b.oval(-.042,.038,.029,.032,.014,.019,0xd38a29,8)
    b.oval(-.023,.038,-.055,.017,.01,.03,0x79952f,8)
  },
  spoon(b){
    b.tube([0,0,-.06],[0,0,.108],.0052,0xaaa89a,8,.004,true)
    b.oval(0,0,.13,.019,.005,.033,0xc6cdc9,11)
  },
  bite(b){
    b.oval(0,.009,.129,.016,.009,.023,0xd59034,9)
    b.oval(.005,.014,.13,.011,.005,.009,0xe7c76e,8)
    b.oval(-.007,.013,.14,.006,.005,.007,0x6e8d31,6)
  }
}
function prop(kind){
  if(!templates.has(kind)){
    const batch=new Batch()
    craft[kind](batch)
    const utensil=kind==='spoon'
    const mesh=new Mesh(batch.geometry(),new MeshStandardMaterial({vertexColors:true,
      roughness:utensil?.24:.78,metalness:utensil?.65:0,side:2}))
    mesh.name='held-'+kind
    mesh.castShadow=mesh.receiveShadow=true
    templates.set(kind,mesh)
  }
  return templates.get(kind).clone()
}

const at=new Vector3(),offset=new Vector3()
const inverse=new Quaternion(),orientation=new Quaternion(),palm=new Quaternion(),angle=new Euler()
export function actorActivity(group,joints,sides,look,reach){
  const [left,right]=sides,[hips,chest,head]=joints
  const held=new Map(),motion=group.userData.motion
  let settle=0,height=.45
  function show(kind,parent){
    if(!held.has(kind)){
      const item=prop(kind)
      item.layers.mask=group.children[0].layers.mask
      if(kind==='phone')item.castShadow=false
      parent.add(item)
      held.set(kind,item)
    }
    const item=held.get(kind)
    item.visible=true
    return item
  }
  function hide(){for(const item of held.values())item.visible=false}
  function grip(side,item,point,pitch,yaw,curl=1,weight=1){
    const {s,arm,elbow,wrist,thumb,knuckle,tips}=side
    const hand=joints[wrist]
    palm.setFromEuler(angle.set(pitch,yaw,0,'YXZ'))
    offset.set(-s*.027,-.074,-.009)
    if(item){
      item.position.copy(offset)
      item.quaternion.copy(palm).invert().multiply(orientation)
    }
    point.sub(offset.applyQuaternion(palm))
    reach(joints[arm],joints[elbow],hand,s,point.x,1+point.y,point.z,weight,.16)
    inverse.copy(joints[arm].quaternion).multiply(joints[elbow].quaternion).invert()
    hand.quaternion.slerp(inverse.multiply(palm),weight)
    const a=joints[thumb].rotation,b=joints[knuckle].rotation,c=joints[tips].rotation
    a.x=mix(a.x,-.648*curl,weight)
    b.z=mix(b.z,-s*1.21*curl,weight)
    c.z=mix(c.z,-s*1.38*curl,weight)
  }
  function gesture(kind,t,w){
    const shift=sin(t*5)
    if(kind==='phone'){
      const screen=show(kind,joints[right.wrist])
      orientation.setFromEuler(angle.set(-.54,-.23,.05))
      grip(right,screen,at.set(.082,.235+.009*shift,-.357),1.93,.53,.64,w)
      joints[right.thumb].rotation.y+=.28*sin(13*t)*w
      head.rotation.y-=.125*w
    }else if(kind==='hem'){
      const fabric=show(kind,joints[left.wrist])
      const pull=.5+.5*sin(t*7)
      orientation.setFromEuler(angle.set(.13,.03,.04*shift))
      grip(left,fabric,at.set(-.097,.234,-.35),1.59,-.69,.45,w)
      grip(right,null,at.set(.034+.094*pull,.236+.082*pull,-.348+.024*pull),1.67,1.05,.52,w)
    }else if(kind==='collar'){
      grip(right,null,at.set(-.045,.388+.017*shift,look.woman?-.211:-.151),2.08,1.32,.36,w)
      head.rotation.z-=.107*w
    }else if(kind==='brow'){
      grip(left,null,at.set(-.038+.053*shift,.651,-.147),2.33,-1.12,.12,w)
      head.rotation.z+=.055*w
      return
    }
    head.rotation.x-=(kind==='collar'?.14:.36)*w
    chest.rotation.x-=.04*w
    for(const gaze of look.gaze)joints[gaze].rotation.x-=.16*w
  }
  function carryItem(kind,t){
    if(kind==='backpack'){
      const pack=show(kind,chest)
      pack.position.set(0,.218,.206)
      pack.rotation.x=.032*sin(motion.stride*2)
      chest.rotation.x-=.055
    }else if(kind==='parcel'){
      const box=show(kind,chest)
      box.position.set(0,.119+.005*sin(t*6),-.336)
      chest.rotation.x+=.07
      for(const side of sides){
        at.copy(box.position)
        at.y-=.065;at.x=side.s*.203
        grip(side,null,at,1.21,.45*side.s,.53)
      }
    }else if(kind==='bag'||kind==='luggage'){
      const heavy=kind==='luggage'
      const item=show(kind,joints[right.wrist])
      const walk=sat(motion.speed/2.5),swing=sin(motion.stride-.75)*walk
      chest.rotation.z+=heavy?.04:.018
      orientation.copy(hips.quaternion).multiply(chest.quaternion).invert()
      orientation.multiply(inverse.setFromEuler(angle.set(heavy?-.27*walk:.24*swing,0,.065)))
      at.set(.34*look.w,heavy?-.218:-.194,(heavy?.218:-.045)-.105*swing)
      grip(right,item,at,.12,.45)
    }
  }
  function eat(t){
    const sample=spoonSample(t)
    const lift=smooth(.45,1.32,t)*smooth(2.3,1.55,t)
    const dip=smooth(0,.35,t)*smooth(.61,.4,t)
    const bite=smooth(1.12,1.36,t)*smooth(1.68,1.49,t)
    const chew=smooth(1.55,1.77,t)*smooth(3,2.64,t)
    const jaw=bite*.84+chew*(.26+.23*sin(18*t))
    chest.rotation.x-=sample.bend*.63
    chest.rotation.z+=sample.roll
    head.rotation.x-=.22-.13*lift+sample.head*.27
    head.rotation.y*=.33
    for(const eye of look.gaze)joints[eye].rotation.x-=.28*(1-lift)
    speak(joints,look,jaw,t,{closed:0,round:0,wide:.15,accent:.03})
    const bowl=show('bowl',joints[left.wrist])
    orientation.identity()
    grip(left,bowl,at.set(-.086,.239+.03*lift+.017*sample.lift,-.362),1.27,-.42,.44)
    // Head and wrist targets share chest space. Move the tip of the
    // spoon to the moving lip, then remove the bite before withdrawing.
    const spoon=show('spoon',joints[right.wrist]),food=show('bite',spoon)
    food.visible=t>.39&&t<1.48
    orientation.setFromEuler(angle.set(-.36*dip+.26*lift,-.78*(1-lift)-.52*lift,0,'YXZ'))
    at.set(0,look.woman?.029:.026,look.woman?-.093:-.104)
      .applyQuaternion(head.quaternion).add(head.position)
    at.set(mix(-.027,at.x,lift),mix(.336-.056*dip,at.y,lift),
      mix(-.344,at.z,lift)-.1*sin(PI*lift))
    at.sub(offset.set(0,.007,.144).applyQuaternion(orientation))
    grip(right,spoon,at,1.02+.4*lift,.92,.79)
  }
  function apply({time=0,dt=1/60,seat=null,carry=null,eat:elapsed=null,gesture:action,weight=1}={}){
    hide()
    const seated=Number.isFinite(seat)&&seat>.05
    if(seated)height=Math.max(.29,Math.min(.72,seat))
    settle=sat(settle+(seated?1:-1)*Math.min(.1,dt)*2.5)
    if(settle){
      const sample=seatSample(settle,!seated)
      const w=mix(smooth(0,1,settle),sample.seat,.79)
      const breath=sin(1.8*time+.8*look.id)
      hips.position.lerp(at.set(0,height/look.scale+.105,.018),w)
      hips.rotation.set(0,hips.rotation.y*(1-w),hips.rotation.z*(1-w))
      seatFeet(joints,sides,look,w)
      chest.rotation.x-=.129*w+.58*sample.fold
      chest.rotation.z-=sample.lean
      head.rotation.x+=.112*w-.114*sample.head
      for(const {s,arm,elbow,wrist} of sides){
        reach(joints[arm],joints[elbow],joints[wrist],s,.159*look.w*s,1.033+.009*breath,-.24-.34*sample.reach,w,.16)
        joints[wrist].rotation.x+=.56*w
      }
      motion.state=seated?'sit':'rise'
    }
    if(Number.isFinite(elapsed)&&elapsed>=0&&elapsed<3){
      eat(elapsed);motion.state='eat'
    }else if(carry){
      carryItem(carry,time)
      if(!seated)motion.state='carry'
    }else if(action&&weight>0){
      gesture(action,time,sat(weight))
      motion.state=action
    }
  }
  return {apply,hide}
}
