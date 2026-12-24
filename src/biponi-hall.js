import * as T from 'three'
import {shadowKey} from './shop-interior-light.js'
import {createWalker} from './streetlife-people.js'
import {roomKit} from './shop-interior-kit.js'
import {fairPrint} from './shop-interior-details.js'
import {BIPONI_COUNTERS, BIPONI_SPAWN, biponiHeight, GALLERY, STAIR_HALF, STAIR_RUN, WELL_HALF, WELL_END} from './biponi-layout.js'
import {mosaic, nameplate, marketMural, lattice, jaali, pennants} from './biponi-art.js'
import {furnishStall} from './biponi-stock.js'
import {visitors} from './biponi-visitors.js'

const pi=Math.PI, sides=[-1,1]
const iron=0x163834, brass=0xda9d4c, cream=0xddbf92, plaster=0x8f6550
const red=0x932b28, roof=8.2

function flight(k) {
  const {box,metal}=k
  const steps=24,rise=GALLERY/steps,run=STAIR_RUN/steps
  for(let j=0;j<steps;j++){
    const h=(j+.5)*rise,z=-(j+.5)*run
    box(0,h/2,z,STAIR_HALF*2,h,run+.001,j%2?cream:0xecceab)
    box(0,h-.017,z+run*.46,STAIR_HALF*2,.036,.035,0x4a3630)
    box(0,h-.007,z,1.96,.037,run,red)
    box(0,h-rise*.48,z+run*.503,1.96,rise,.01,0x741f23)
    for(const s of sides){
      box(.873*s,h+.014,z,.063,.007,run,brass)
      box(.811*s,h+.014,z,.016,.007,run,cream)
      box(.873*s,h-rise*.48,z+run*.523,.063,rise,.004,0xb77535)
      box(.811*s,h-rise*.48,z+run*.523,.016,rise,.004,cream)
    }
    if(j%3===0)box(0,h-.084,z+run*.524,2.1,.023,.024,brass,metal)
  }
  // Each rail segment shares a centreline with the walkability boundaries.
  function rail(x1,y1,z1,x2,y2,z2){
    const dx=x2-x1,dz=z2-z1,dy=y2-y1
    const len=Math.hypot(dx,dz),pitch=Math.atan2(-dy,len),yaw=Math.atan2(dx,dz)
    const long=Math.hypot(len,dy),n=Math.round(len/.28)
    for(let i=0;i<=n;i++){
      const t=i/n,x=x1+t*dx,y=y1+t*dy,z=z1+t*dz,post=i%5===0||i===n
      const thickness=post?.075:.026
      box(x,y+.52,z,thickness,1.04,thickness,iron,metal)
      if(post) {
        box(x,y+.88,z,.103,.067,.103,brass,metal)
        box(x,y+.145,z,.11,.29,.11,iron)
      }
    }
    for(const h of [.15,.78,1.04]){
      const grip=h===1.04
      box((x1+x2)/2,(y1+y2)/2+h,(z1+z2)/2,grip?.11:.052,grip?.074:.047,long+.066,grip?brass:iron,metal,yaw,pitch)
    }
  }
  const arch=jaali(k)
  for(const s of sides){
    const x=s*STAIR_HALF
    // Brass-framed jaali between the stair supports and the stringer.
    for(let i=0;i<5;i++){
      const z=-6.74+i*1.12,h=(6.08-i*1.12)*GALLERY/STAIR_RUN-.214
      box(x+s*.028,h*.5+.115,z,.065,h,1.072,iron)
      box(x+s*.061,h*.5+.124,z,.041,h-.094,.999,brass,metal)
      k.panel(x+s*.086,h*.5+.124,z,.946,h-.152,arch,s*pi/2)
    }
    box(x+s*.038,.077,-3.718,.11,.151,7.38,iron)
    box(x+s*.062,.142,-3.718,.084,.02,7.38,brass,metal)
    rail(x,0,0,x,GALLERY,-STAIR_RUN)
    rail(x,GALLERY,-STAIR_RUN,s*WELL_HALF,GALLERY,-STAIR_RUN)
    rail(s*WELL_HALF,GALLERY,-STAIR_RUN,s*WELL_HALF,GALLERY,WELL_END)
    k.oval(x,1.153,0,.103,.129,.103,brass,metal)
    k.shadow(x,.006,0,.92,1.18)
    box(x,1.89,-STAIR_RUN-.057,.115,3.78,.115,iron)
    box(x,GALLERY/2,-STAIR_RUN*.5,.12,.16,Math.hypot(STAIR_RUN,GALLERY),iron,metal,0,Math.atan2(GALLERY,STAIR_RUN))
  }
  rail(-WELL_HALF,GALLERY,WELL_END,WELL_HALF,GALLERY,WELL_END)
}

function shell(k){
  const {box,panel,glow,metal}=k
  for(const y of [0,GALLERY]){
    const tiles=panel(0,y,0,18,24,mosaic(k,y>0),0,-pi/2)
    tiles.material.alphaTest=.49
    for(const s of sides){
      box(0,y+1.97,s*12.07,21.75,4.1,.17,plaster)
      box(0,y+.76,s*11.92,21.65,1.52,.15,iron)
      box(0,y+1.53,s*11.79,21.65,.05,.2,brass)
      box(s*10.85,y+1.98,0,.19,4.02,24,plaster)
      box(s*9.18,y-.125,0,3.26,.22,24,iron)
      for(const z of (y?[-10.55,-5.23,1.24,6.27,10.55]:[-10.55,-7.26,-.48,6.27,10.55])){
        box(s*7.97,y+1.93,z,.7,3.87,.32,cream)
        for(const h of [.2,1.16,3.24])box(s*7.98,y+h,z,.785,.13,.408,iron)
        box(s*7.98,y+.633,z,.738,1.2,.355,0x96512c)
        box(s*7.98,y+1.25,z,.803,.065,.398,brass,metal)
      }
      box(s*7.87,y+3.55,0,.63,.43,24,cream)
      box(s*7.52,y+3.62,0,.12,.122,24,iron)
      // Deep recesses and corrugated shutters between the open stalls.
      const bays=y?[[-7.91,5],[3.74,4.76],[8.39,3.94]]:[[-8.97,2.97],[8.39,3.94]]
      if(!y && s>0)bays.push([-3.88,6.46])
      for(const [z,length] of bays){
        const tint=z>0?0x2a5c57:0x6f3f30
        box(8.15*s,y+1.64,z,.2,3.3,length,tint)
        for(let i=1;i<31;i++)box(8.028*s,y+.1*i,z,.055,.041,length,tint)
        box(7.985*s,y+.13,z,.12,.14,length,iron)
        box(7.965*s,y+1.11,z,.17,.32,.21,brass,metal)
        box(7.965*s,y+1.16,z,.2,.065,.43,iron)
      }
    }
  }
  // Curtains frame the cinema booth on the south gallery.
  for(const s of sides){
    box(s*5.13,GALLERY+1.9,10.97,3.94,3.8,.36,plaster)
    box(s*5.13,GALLERY+1.4,10.68,2.8,2.8,.32,red)
    for(let i=-9;i<=9;i++)box(s*5.13+i*.14,GALLERY+1.4,10.45,.088,2.8,.21,0x722126)
  }
  // Four concrete slabs leave an uninterrupted light well down the middle.
  for(const s of sides){
    box(s*(WELL_HALF+10.8)/2,GALLERY-.14,0,10.8-WELL_HALF,.263,24,plaster)
    box(s*WELL_HALF,GALLERY-.15,(WELL_END-STAIR_RUN)/2,.1,.28,STAIR_RUN+WELL_END,iron)
    box(s*WELL_HALF,GALLERY-.114,(WELL_END-STAIR_RUN)/2,.13,.035,STAIR_RUN+WELL_END,brass)
    for(const y of [GALLERY-.39,roof-.51]) for(const z of [-8.8,-2.56,3.5,8.7]){
      box(s*6.11,y,z,.18,.082,1.54,iron)
      box(s*6.11,y-.044,z,.118,.029,1.42,0xfff9dd,glow)
    }
  }
  for(const z of [-STAIR_RUN,WELL_END]){
    const span=12-Math.abs(z)
    box(0,GALLERY-.14,z+Math.sign(z)*span/2,WELL_HALF*2,.263,span,plaster)
    box(0,GALLERY-.15,z,WELL_HALF*2,.28,.08,iron)
    box(0,GALLERY-.116,z,WELL_HALF*2,.045,.105,brass)
  }
  // Clerestory with exposed purlins, skylight and hanging shop lights.
  box(0,roof,0,22,.2,24,cream)
  box(0,roof-.16,-1,9.4,.2,16.12,0xfff9dc,glow)
  for(let j=-3;j<=3;j++)box(j*1.56,roof-.37,-1,.074,.243,16,iron)
  for(let j=-4;j<=4;j++){
    box(0,roof-.36,-1+j*2,9.52,.19,.09,iron)
    if(j%2===0){
      box(0,roof-.57,-1+j*2,21.68,.26,.27,plaster)
      box(0,roof-.718,-1+j*2,21.68,.05,.285,iron)
    }
  }
  panel(0,GALLERY+1.91,-11.72,14.6,2.74,marketMural(k),0,0,true)
  box(0,GALLERY+1.9,-11.8,14.8,2.92,.14,brass)
  box(0,1.53,11.79,5.2,3,.18,0xffefbd,glow)
  for(let j=-4;j<=4;j++)box(j*.624,1.56,11.65,.068,3.18,.14,iron)
  for(const h of [.63,1.32,2.82])box(0,h,11.65,5.12,.064,.14,iron)
  panel(0,2.91,11.48,2.98,.56,nameplate(k,'বাহির','EXIT  •  NEW MARKET','#085741','#faf8da'),pi,0,true)
}

function dressHall(k){
  const {box,panel,cyl,shadow,metal}=k
  const arch=lattice(k),cloth=pennants(k)
  const guide=nameplate(k,'বই    •    সেলুন    •    সিনেমা','01    /    UPSTAIRS','#125043')
  const cinema=nameplate(k,'রূপালী সিনেমা','TICKETS    •    SOUTH GALLERY','#761928')
  const exit=nameplate(k,'নিচে নামার সিঁড়ি','G    /    EXIT VIA STAIRS','#1b5043')
  const fair=fairPrint(k),books=fairPrint(k,true)
  for(const [s,y,z,print] of [[1,0,-3.88,fair],[-1,GALLERY,-7.8,books],[1,GALLERY,3.7,fair],[-1,0,8.38,books]]){
    for(const a of sides){
      const poster=panel(s*7.96,y+1.643+a*.05,z+.597*a,.82,1.094,a===1?print:fair,-s*pi/2)
      poster.rotation.z=.057*a
      box(s*7.951,y+2.182+a*.05,z+.597*a,.026,.058,.214,cream)
    }
  }
  for(const s of sides){
    for(const z of [-11.57,11.57]){
      for(let i=0;i<2;i++){
        const x=s*(3.93+i*2.39)
        box(x,1.84,z,2.21,2.66,.18,brass,metal)
        panel(x,1.84,z-Math.sign(z)*.105,2.13,2.61,arch,z<0?0:pi,0,true)
        box(x,.509,z,2.26,.087,.39,cream)
      }
    }
    // Gallery edge garlands and trailing planters repeat along the void.
    for(let j=0;j<3;j++){
      const z=-5.35+j*4.13
      const flag=panel(s*4.04,3.314,z,4.127,.393,cloth,-s*pi/2)
      flag.material.alphaTest=.4;flag.material.side=T.DoubleSide
      const x=s*3.87
      cyl(x,4.28,z,.194,.318,0xab4728)
      cyl(x,4.4,z,.221,.083,0xe48448)
      box(s*4.02,4.114,z,.467,.042,.354,iron,metal)
      for(let i=0;i<11;i++){
        const a=i*2.4,r=.141+.057*Math.cos(i)
        box(x+r*Math.sin(a),4.506+.054*Math.sin(i),z+r*Math.cos(a),
          .078,.475,.037,[0x416e35,0x818536,0x2e5632][i%3],undefined,a,.63+.57*Math.cos(i))
      }
      for(let i=0;i<4;i++){
        const a=i*1.67
        for(let j=0;j<7-i;j++){
          const side=j%2?1:-1
          const ax=x-.176-.059*Math.sin(a+j*.62)
          const az=z+.186*Math.cos(a)+side*.027
          box(ax,4.374-j*.091,az,.074,.148,.029,side>0?0x2e5c32:0x668737,undefined,a,.23,side*.69)
        }
      }
    }
    panel(s*7.767,2.77,-8.85,2.87,.552,guide,-s*pi/2,0,true)
    panel(s*7.767,GALLERY+2.63,3.7,4.15,.778,cinema,-s*pi/2,0,true)
    panel(s*7.767,GALLERY+2.63,-7.9,4.15,.778,exit,-s*pi/2,0,true)
    box(0,3.37,s*8.55,15.43,.23,.23,0x83523b)
    box(0,3.234,s*8.55,15.43,.052,.244,brass)
    shadow(s*1.84,.008,-3.71,2.36,12)
  }
  for(const s of sides){
    const valance=panel(s*2.83,3.314,4.96,2.47,.36,cloth,pi)
    valance.material.side=T.DoubleSide;valance.material.alphaTest=.4
  }
  box(0,1.84,-7.49,3.8,3.62,.1,iron)
  panel(0,1.83,-7.56,3.36,.631,guide,pi,0,true)
  shadow(0,.009,-.04,6.5,1.74)
}

function fittings(k,scene){
  const {cyl,oval,box,metal,glow}=k
  const fans=[]
  const blade=k.own(new T.BoxGeometry(.63,.023,.136))
  const enamel=k.own(new T.MeshStandardMaterial({color:0x355752}))
  for(const x of [-5.7,5.7])for(const z of [-6.11,.66,6.88]){
    const y=2.89
    cyl(x,3.17,z,.022,.72,iron,metal)
    oval(x,y,z,.145,.103,.145,iron)
    cyl(x,y-.03,z,.147,.035,brass,metal)
    fans.push({x,y,z,angle:0})
  }
  for(const s of sides)for(let j=0;j<5;j++){
    const x=s*3.21,z=-6.38+j*2.62,y=6.55-.52*(j%2)
    cyl(x,(y+roof)/2,z,.017,roof-y,iron)
    oval(x,y,z,.205,.276,.205,0xffdf92,glow)
    for(const d of sides){
      cyl(x,y+d*.226,z,.138,.085,brass,metal)
      cyl(x,y+d*.171,z,.181,.021,iron,metal)
      for(let i=0;i<8;i++){
        const a=i*pi/4
        box(x+.188*Math.sin(a),y+d*.09,z+.188*Math.cos(a),
          .016,.206,.016,0xb1783d,metal,a,.214*d)
      }
    }
    cyl(x,y-.3,z,.039,.104,brass,metal)
    k.sprite(x,y,z,1.19,1.19,0xffc172,.29)
  }
  // The six ceiling fans share one dynamic draw.
  const rotor=k.own(new T.InstancedMesh(blade,enamel,3*fans.length))
  rotor.instanceMatrix.setUsage(T.DynamicDrawUsage)
  rotor.frustumCulled=false
  scene.add(rotor)
  const matrix=new T.Matrix4()
  return dt=>{
    for(let i=0;i<fans.length;i++){
      const f=fans[i]
      f.angle+=dt*(6.61+i*.45)
      for(let j=0;j<3;j++){
        const a=f.angle+2*pi*j/3
        matrix.makeRotationY(a)
        matrix.setPosition(f.x+.391*Math.cos(a),f.y,f.z-.391*Math.sin(a))
        rotor.setMatrixAt(i*3+j,matrix)
      }
    }
    rotor.instanceMatrix.needsUpdate=true
  }
}

function clerk(host,c,keeper) {
  let talk=0,turn=0
  return (dt,t,g,active)=>{
    const dx=g.x-host.position.x,dz=g.z-host.position.z
    const angle=Math.atan2(dx,dz)-c.yaw
    const nearby=Math.abs((g.y||0)-c.y)<1.2 && Math.hypot(dx,dz)<4
    const target=nearby?T.MathUtils.clamp(Math.atan2(Math.sin(angle),Math.cos(angle)),-.84,.84):.09*Math.sin(t*.74)
    turn=T.MathUtils.damp(turn,target,7,dt)
    talk=T.MathUtils.damp(talk,active?1:0,6,dt)
    host.rotation.y=c.yaw+pi+turn*.45
    host.userData.idle(t+keeper)
    const level=active?g.speech??0:0
    host.userData.serve({time:t,dt,attention:talk,level,focus:turn*.55})
    host.userData.talk(level,t,active?g.shape:undefined)
  }
}

// Keep moving shadows local. An upper-level shopper must not cast
// across the lower mosaic through a solid concrete slab.
function casting(body,g){
  const {x,y,z}=body.position
  body.children[0].castShadow=Math.abs(y-(g.y||0))<1.78&&(x-g.x)**2+(z-g.z)**2<100
}

export function createBiponi(){
  const scene=new T.Scene(), k=roomKit(scene,true)
  scene.background=new T.Color(0xffebc9)
  scene.add(new T.HemisphereLight(0xe7f1ff,0xd9ab7a,1.26))
  const sun=new T.DirectionalLight(0xffebce,1.68)
  sun.position.set(11,26,9);scene.add(sun)
  shadowKey(k,scene,sun,true)
  k.light(0,5.9,.4,0xffe9b8,30,11)
  // Soft reflected light from the arcade aisle for backlit faces.
  const fill=new T.PointLight(0xffecd6,0,3.1,2)
  scene.add(fill)
  shell(k);flight(k);dressHall(k)
  const spin=fittings(k,scene)
  const vendors=[],keepers={fabric:11,phone:4,fuchka:12,salon:10,books:13,cinema:8}
  let platter
  const counters=BIPONI_COUNTERS.map(c=>{
    if(c.id==='fuchka'){
      platter=furnishStall(k,c)
      scene.add(platter)
    }else furnishStall(k,c)
    const host=createWalker(keepers[c.id],{portrait:true})
    host.position.set(c.x-2*Math.sin(c.yaw),c.y+.014,c.z-2*Math.cos(c.yaw))
    scene.add(host)
    vendors.push(clerk(host,c,keepers[c.id]))
    return {...c,host}
  })
  const crowd=visitors(k,scene)
  // The player's mesh already carries a street contact shadow.
  k.feet.visible=false
  k.finish()
  let time=0
  function update(dt,g,activeId){
    time+=dt;spin(dt)
    const shopper=g.shopper
    fill.intensity=shopper?2.25:0
    if(shopper){
      const {x,y,z}=shopper.position
      fill.position.set(x-Math.sin(shopper.rotation.y)*1.28,y+shopper.userData.eyeHeight+.38,z-.48)
    }
    crowd.update(dt,time,g)
    for(const body of crowd.shoppers)casting(body,g)
    for(const c of counters)casting(c.host,g)
    vendors.forEach((pose,i)=>pose(dt,time,g,counters[i].id===activeId))
  }
  update(0,BIPONI_SPAWN)
  function dispose(){
    crowd.dispose();k.dispose();platter.userData.dispose()
    counters.forEach(({host})=>host.children[0].skeleton.dispose())
    scene.clear()
  }
  return {scene,counters,shoppers:crowd.shoppers,platter,setSnack:platter.userData.setSnack,spawn:{...BIPONI_SPAWN},height:biponiHeight,update,dispose}
}
