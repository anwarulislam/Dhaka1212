import * as T from 'three'
import {Batch} from './streetlife-geometry.js'
import {createWalker} from './streetlife-people.js'
import {campusGear} from './human-campus.js'
import {extraActors} from './event-stage.js'
import {createVehicle} from './vehicles.js'

const cache=new Map()
const regular=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.8})
const luminous=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false})
const shade=new T.MeshBasicMaterial({color:0x160f0c,opacity:.29,transparent:true,depthWrite:false})
const steel=0xbebfc2,black=0x201e21,cream=0xffedca,red=0xa43720,sides=[-1,1]
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
function prop(name,build,mat=regular){
  if(!cache.has(name)){
    const b=new Batch()
    build(b);cache.set(name,b.geometry())
  }
  const m=new T.Mesh(cache.get(name),mat)
  m.castShadow=m.receiveShadow=mat===regular
  return m
}
function shadow(w,d){
  const m=prop('shade',b=>b.oval(0,.022,0,1,.003,1,0xffffff,16),shade)
  m.scale.set(w,1,d)
  return m
}
function basket(b){
  const wicker=0xb87531
  b.tube([0,.033,0],[0,.24,0],.22,wicker,16,.32,true)
  for(let k=0;k<6;k++){
    const y=.062+.038*k,r=.245+.018*k
    b.tube([0,y,0],[0,y+.017,0],r,k===5?0xe1aa52:0x8b5024,16)
  }
  for(let k=0;k<12;k++){
    const a=k*Math.PI/6,x=Math.sin(a),z=Math.cos(a)
    b.tube([.214*x,.034,.214*z],[.339*x,.281,.339*z],.011,0xeaac6a)
  }
  for(let k=0;k<21;k++){
    const a=k*2.4,r=Math.sqrt(k/20)*.263,x=Math.sin(a)*r,z=Math.cos(a)*r
    const y=.358-r*r*1.34
    b.oval(x,y,z,.066,.064,.069,[0xe7922d,0xe7c543,0x82a434][k%3])
    b.oval(x+.031,y+.06,z+.01,.041,.012,.015,0x5f7314,5)
  }
}
function cart(b){
  for(const s of sides){
    const x=.38*s
    for(let i=0;i<18;i++){
      const at=k=>[x,.339+.334*Math.cos(k*Math.PI/9),.334*Math.sin(k*Math.PI/9)]
      b.tube(at(i),at(i+1),.025,black)
      b.tube([x,.339,0],at(i),.004,steel)
    }
    b.tube([x,.34,0],[x,.84,0],.022,0x1a7772)
    b.tube([x,.806,-.8],[x,.806,1.32],.031,0x67432a)
    b.tube([x,.806,-.56],[x,.03,-.56],.021,0x215657)
    b.box(0,.924,s*.82,.9,.18,.048,red)
    b.box(.43*s,.924,0,.049,.18,1.63,0x267669)
    b.box(.456*s,.956,0,.01,.022,1.57,0xfabe42)
    for(let j=-4;j<=4;j++)b.oval(.456*s,.91,j*.168,.008,.023,.039,cream,6)
  }
  b.box(0,.814,0,.91,.075,1.65,0x9d6736)
}
function pump(b){
  b.box(0,.044,0,.38,.06,.132,black)
  b.tube([0,.072,0],[0,.54,0],.062,red,12,.056,true)
  b.tube([0,.52,0],[0,.799,0],.025,steel,10)
  b.tube([-.21,.79,0],[.21,.79,0],.031,black,10,.031,true)
  b.tube([0,.23,-.117],[0,.23,-.053],.096,black,16)
  b.tube([0,.23,-.119],[0,.23,-.112],.084,cream,16,.084,true)
  b.tube([0,.23,-.123],[.042,.278,-.123],.006,red)
  let prev=[0,.087,0]
  for(let i=1;i<=11;i++){
    const a=i*.285,next=[.044+.242*(1-Math.cos(a)),.086+.178*Math.sin(a),.1*Math.sin(a*2)]
    b.tube(prev,next,.012,black)
    prev=next
  }
}
function gauge(b,index){
  b.tube([0,0,-.054],[0,0,0],.225,steel,28,.218,true)
  b.tube([0,0,0],[0,0,.008],.208,black,28,.208,true)
  b.tube([0,0,.009],[0,0,.014],.03,steel,12,.03,true)
  for(let i=0;i<=40;i++){
    const a=(i/40-.5)*2.74,x=Math.sin(a),y=Math.cos(a),v=100*i/40
    const aim=index===0?v>=39&&v<=66:v>=63&&v<=86
    const mark=aim?.012:.005,inner=aim?.096:i%4?.155:.123
    b.tube([x*inner,y*inner,.012],[x*.186,y*.186,.012],mark,aim?0x3ff3a8:cream)
  }
}
function lantern(b){
  const paint=0x116958
  b.tube([0,.025,0],[0,.07,0],.21,paint,12,.183,true)
  b.tube([0,.034,0],[0,1.1,0],.052,0x61432c,10)
  b.tube([0,1.05,0],[0,1.21,0],.174,paint,16,.14,true)
  b.tube([0,1.21,0],[0,1.56,0],.111,0x635a42,16,.105,true)
  b.tube([0,1.54,0],[0,1.68,0],.154,paint,16,.084,true)
  b.tube([0,1.66,0],[0,1.736,0],.063,black,12,.041,true)
  for(const s of sides){
    b.tube([s*.125,1.17,0],[s*.166,1.47,0],.022,paint)
    b.tube([s*.166,1.47,0],[s*.072,1.665,0],.022,paint)
    b.tube([s*.1,1.23,-.09],[-s*.09,1.55,-.09],.005,steel)
  }
}
function tabby(){
  const group=new T.Group(),gold=0xe48b3d,umber=0xb6531d
  const body=prop('tabby',b=>{
    b.oval(0,.214,0,.107,.112,.209,gold,12)
    b.oval(0,.224,-.131,.092,.113,.079,cream)
    b.oval(0,.329,-.174,.11,.096,.093,gold,12)
    b.oval(0,.277,-.211,.082,.047,.06,cream)
    b.oval(0,.306,-.27,.017,.014,.011,0x6f2a1f)
    for(const s of sides){
      const x=s*.054
      b.oval(x,.343,-.249,.02,.018,.015,0xb8db62)
      b.oval(x,.343,-.26,.009,.016,.008,black)
      b.tube([x,.38,-.17],[s*.095,.477,-.155],.055,gold,4,.003,true)
      b.tube([x,.397,-.19],[s*.094,.461,-.168],.034,0xd57161,4,.002)
      for(let k=0;k<3;k++){
        b.tube([s*.03,.293,-.258],[s*.151,.281+.014*k,-.269],.0018,cream,4)
        b.tube([0,.324,.07*k-.067],[s*.112,.22,.07*k-.061],.021,umber,6,.004)
      }
    }
    b.tube([0,.278,-.132],[0,.252,-.132],.091,red,12,.093,true)
    b.oval(0,.238,-.221,.018,.019,.018,0xffce4b)
  })
  const tail=prop('tail',b=>{
    let p=[0,0,0]
    for(let k=1;k<=8;k++){
      const t=k/8,next=[0,.323*t,.113*Math.sin(t*2.9)+.081*t]
      b.tube(p,next,.022,k===8?cream:k%2?umber:gold,8,k===8?.011:.023,true)
      p=next
    }
  })
  tail.position.set(0,.236,.168)
  const paws=[]
  for(const s of sides)for(const t of sides){
    const leg=prop('paw',b=>{
      b.tube([0,.01,0],[0,-.148,.021],.041,gold,7,.023,true)
      b.oval(0,-.157,.002,.031,.024,.049,cream)
    })
    leg.position.set(.061*s,.184,.13*t)
    group.add(leg);paws.push({leg,sign:s*t})
  }
  group.add(body,tail,shadow(.184,.277))
  group.userData.animate=(t,d)=>{
    tail.rotation.z=Math.cos(t*2.45)*.38
    body.position.y=Math.cos(t*3.3)*.006+.017*Math.sin(d*35)
    for(const {leg,sign} of paws)leg.rotation.x=sign*Math.sin(d*17)*.64
  }
  return group
}

export function streetArt(scene,event){
  const root=new T.Group(),{id,path,host,spec}=event
  const across=Math.atan2(path.dz*path.side,-path.dx*path.side)
  root.name='Street encounter · '+id
  scene.add(root)
  const actors=[],items=[]
  function place(m,p,yaw=path.yaw){
    m.position.copy(p);m.rotation.y=yaw;root.add(m)
    return m
  }
  function person(body,shirt,p,role='visitor'){
    const m=place(createWalker(body,{campus:true}),p,across)
    m.userData.setOutfit(shirt)
    m.userData.gear=campusGear(m,{role,seed:body})
    m.add(shadow(.322,.219))
    actors.push(m)
    return m
  }
  const lead=person(spec.body,spec.shirt,host,spec.role)
  const badge=place(prop('speech',b=>{
    b.box(0,0,0,.63,.35,.086,0x056b60)
    b.tube([-.124,-.137,0],[-.21,-.284,0],.101,0x056b60,4,.002)
    for(const s of sides)for(let i=-1;i<2;i++)b.oval(i*.139,0,s*.047,.043,.043,.014,cream)
  },luminous),host)
  let moving,phone,needle,pet,tool,meters
  if(id==='snatcher'){
    moving=person(6,0xed6728,event.actor)
    phone=prop('phone',b=>{
      b.box(.046,-.095,-.042,.017,.156,.074,0x16191c)
      b.box(.054,-.095,-.042,.004,.133,.065,0x6ab9ce)
    })
    moving.children[0].skeleton.getBoneByName('rightHand').add(phone)
  }else if(id==='cat'){
    pet=place(tabby(),event.actor)
  }else if(id==='lost'){
    moving=person(4,0x35737c,event.points[0],'student')
  }else if(id==='puncture'){
    const spot=path.at(-2.45,-.22)
    if(typeof document!=='undefined'){
      const auto=createVehicle('cng',0x147455,true)
      auto.userData.setRider(false)
      place(auto,spot)
    }
    place(shadow(.71,1.22),spot)
    tool=place(prop('pump',pump),event.points[0],across)
    needle=prop('needle',b=>b.box(0,.087,.023,.014,.187,.012,0xff5720),luminous)
    meters=[0,1].map(k=>place(prop('dial'+k,b=>gauge(b,k),luminous),host,across+Math.PI))
  }else if(id==='spill'){
    const at=path.at(-1.93)
    place(prop('cart',cart),at)
    place(shadow(.48,.98),at)
    for(const p of event.points){
      const m=place(prop('fruit',basket),p)
      m.add(shadow(.32,.34));items.push(m)
    }
  }else if(id==='blackout'){
    for(const p of event.points){
      const m=place(prop('lamp',lantern),p,across)
      const glow=prop('glow',b=>b.oval(0,1.385,0,.137,.199,.137,0xffc348,12),luminous)
      m.add(glow,shadow(.19,.21));items.push(glow)
    }
  }
  const cast=event.extra?extraActors(event,{place,prop,person,shadow,luminous,across,lead}):null
  function update(g,dt){
    const {time,stage,progress,actor,index}=event
    const chat=stage==='offer'||stage==='meet'||stage==='return'
    badge.visible=stage==='offer'
    badge.position.y=2.37+.057*Math.sin(3*time)
    badge.rotation.y=g.camYaw??g.yaw??0
    if(moving&&id==='snatcher'){
      moving.visible=stage!=='return'
      phone.visible=moving.visible
    }
    const near=dist(host,g.pos)<10
    const destination=id==='lost'&&stage!=='return'?actor:host
    function animate(m,p,gesture,turn=across){
      const moved=dist(m.position,p)
      m.position.copy(p)
      const r=dist(p,g.pos),close=r<7
      const look=r<8&&moved<.001?Math.atan2(p.x-g.pos.x,p.z-g.pos.z):turn
      const d=look-m.rotation.y
      m.rotation.y+=Math.atan2(Math.sin(d),Math.cos(d))*(dt?1-Math.exp(-dt*13):1)
      m.userData.detail(close&&g.settings?.quality!=='Performance')
      m.userData.travel(moved,dt,time,1)
      const wet=!!g.rain&&m===lead
      m.userData.social({time,accent:gesture?.76:0,cover:wet?1:0,attention:close?.8:0})
      m.userData.gear(r<22,false,wet)
    }
    animate(lead,destination,near&&chat,path.yaw)
    cast?.update(g,animate)
    if(moving?.visible)animate(moving,id==='lost'?event.points[0]:actor,false,path.yaw)
    if(pet){
      pet.visible=stage!=='return'
      pet.position.copy(actor)
      pet.userData.animate(time,progress)
      pet.rotation.y=event.flee>0?path.yaw+(event.dir<0?Math.PI:0):Math.atan2(actor.x-g.pos.x,actor.z-g.pos.z)
    }
    if(tool){
      const gauging=stage==='gauge'
      for(let i=0;i<2;i++)meters[i].visible=gauging&&i===index
      if(gauging){
        tool.position.copy(event.goal)
        const dial=meters[index]
        dial.position.copy(tool.position);dial.position.y+=1
        if(needle.parent!==dial)dial.add(needle)
        needle.rotation.z=(.5-event.pressure/100)*2.74
      }
    }
    for(let i=0;i<items.length;i++){
      const m=items[i]
      if(id==='blackout')m.visible=i<index
      if(id==='spill'&&i<index){
        m.position.copy(path.at(-2.4+i*.474))
        m.position.y+=.84+(i===1?.22:0)
      }
    }
  }
  function remove(){
    cast?.remove()
    root.removeFromParent()
    // Shared body and prop geometry stays pooled. Bone textures and dyed
    // garment materials belong to one actor only.
    root.traverse(m=>{if(m.isSkinnedMesh)m.skeleton.dispose()})
    for(const m of actors)m.children[0].material.dispose()
  }
  return {update,remove,blocked:cast?.blocked}
}
