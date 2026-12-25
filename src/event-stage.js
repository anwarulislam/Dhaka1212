import * as T from 'three'
import {createVehicle} from './vehicles.js'

const cream=0xffedca,iron=0x202730,aluminium=0xcac9be,red=0xb62724,teal=0x107461,orange=0xf49313
const sides=[-1,1]
const up=(p,h)=>({...p,y:p.y+h})
const bone=(actor,name)=>actor?.children[0]?.skeleton?.getBoneByName(name)

function warnings(b){
  const a=[-.35,.14,0],d=[.35,.14,0],c=[0,.73,0]
  b.box(0,.046,0,.82,.082,.27,iron)
  for(const s of sides)b.box(s*.26,.109,0,.07,.13,.06,aluminium)
  for(const [p,q] of [[a,c],[c,d],[d,a]]){
    b.tube(p,q,.061,red,6)
    for(let i=1;i<8;i+=2){
      const step=k=>p.map((x,j)=>x+(q[j]-x)*k/8)
      b.tube(step(i),step(i+1),.062,0xff734a,6)
    }
  }
}

export function flowerArch(b){
  for(const s of sides){
    const x=s*.99
    b.box(x,1.29,0,.1,2.58,.097,0x77502b)
    b.box(x,.11,0,.4,.22,.44,0xb36e3d)
    for(let i=0;i<23;i++)b.oval(x,.28+i*.096,0,.114,.086,.125,i%2?orange:red,6)
    for(let j=0;j<8;j++)b.oval(x-(.17+.024*j)*s,2.49-.094*j,0,.061,.067,.061,j%3?orange:cream)
  }
  for(let i=-13;i<=13;i++){
    const x=i/13,y=2.53+.48*(1-x*x)
    b.oval(x,y,0,.126,.122,.116,i%3===0?red:orange,7)
    b.oval(x,y-.14,0,.068,.073,.05,cream)
  }
}
function flowerLights(b){
  for(const s of sides)for(let i=0;i<=8;i++)b.oval(s*.99,.43+i*.25,.12,.051,.057,.054,0xffeca6)
  for(let k=-6;k<=6;k++)b.oval(k*.16,2.98-.48*(k/6)**2,.12,.067,.069,.067,0xfff4d1)
}

function cricketStumps(b){
  for(const k of [-1,0,1]){
    b.tube([k*.105,0,0],[k*.105,.73,0],.022,0xe6d4ac,8)
    for(const h of [.36,.56])b.tube([k*.105,h,0],[k*.105,h+.08,0],.023,red)
  }
  for(const s of sides)b.tube([0,.736,0],[s*.11,.736,0],.014,cream)
  b.box(0,.01,0,1.64,.013,.046,cream)
  b.box(0,.009,-.78,2,.013,.066,cream)
}
function bat(b){
  b.tube([0,-.015,0],[0,-.34,0],.023,0x363d42,10)
  b.box(0,-.527,0,.112,.549,.062,0xdeb382)
  b.box(0,-.492,.034,.098,.217,.015,0x246156)
  b.box(0,-.573,.044,.087,.043,.009,0xf4edcc)
  b.box(0,-.775,0,.115,.035,.066,0xae321f)
}

function tiffin(b,color){
  for(let j=0;j<3;j++){
    const y=-.41+j*.087
    b.tube([0,y,0],[0,y+.085,0],.11,color,14,.121,true)
    b.tube([0,y+.07,0],[0,y+.09,0],.122,aluminium,14,.122,true)
  }
  for(const s of sides)b.tube([s*.087,-.151,0],[s*.087,-.038,0],.011,iron)
  b.tube([-.087,-.038,0],[.087,-.038,0],.013,iron)
}

function shadeKiosk(b,color){
  for(const s of sides)b.box(s*.77,1.11,0,.068,2.22,.068,iron)
  b.box(0,2.19,0,1.82,.13,.91,color)
  for(let j=-4;j<=4;j++)b.box(j*.196,2.1,.42,.193,.17,.052,j%2?color:cream)
  b.box(0,.49,0,1.6,.93,.52,color)
  b.box(0,.956,0,1.73,.084,.66,0xd3c6ac)
  for(let j=-5;j<=5;j++)b.box(j*.136,.51,.27,.057,.74,.034,aluminium)
}

function vehicleBay(path,object,length,width,height=0){
  // Test the centred rectangular footprint in the actor's local frame.
  // Allow moving towards an exit if the vehicle spawned over the player.
  return (x,z,from)=>{
    const {x:px,z:pz}=object.position
    const inside=(a,b)=>Math.min(length/2+.2-Math.abs((a-px)*path.dx+(b-pz)*path.dz),
      width/2+.2-Math.abs((a-px)*path.dz-(b-pz)*path.dx))
    const penetration=inside(x,z)
    return (from.y||0)<height+1.67&&penetration>0&&penetration>=inside(from.x,from.z)
  }
}

// Attachments and labels have an explicit lifetime. Dismissing an encounter,
// switching character, or entering a vehicle must never leave props in a hand.
export function extraActors(e,kit){
  const {id,path,host,points}=e
  const {place,prop,person,shadow,luminous,across,lead}=kit
  const frame=[],passengers=[],cleanup=[],bays=[]
  const last=points.at(-1),facing=path.yaw
  function extra(body,dye,pos,gesture=false,role){
    const actor=person(body,dye,typeof pos==='function'?pos():pos,role)
    passengers.push({actor,pos,gesture})
    return actor
  }
  function grip(object,condition){
    cleanup.push(()=>object.removeFromParent())
    frame.push(g=>{
      const hand=g.type==='foot'&&condition()?bone(g.playerActors?.[g.persona],'rightHand'):null
      if(hand!==object.parent){object.removeFromParent();hand?.add(object)}
    })
  }
  function sign(text,p,w,h,bg='#175447',fg='#fff7d5',yaw=facing){
    if(typeof document==='undefined')return
    const paper=document.createElement('canvas')
    paper.width=512;paper.height=144
    const context=paper.getContext('2d')
    context.fillStyle=bg;context.fillRect(0,0,512,144)
    context.fillStyle=fg;context.textAlign='center';context.textBaseline='middle'
    context.font='700 83px "Noto Sans Bengali Variable", "Noto Sans Bengali", "DM Sans Variable",sans-serif'
    context.fillText(text,256,77,486)
    const tex=new T.CanvasTexture(paper);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
    const material=new T.MeshBasicMaterial({map:tex,side:T.DoubleSide,toneMapped:false})
    const tile=place(new T.Mesh(new T.PlaneGeometry(w,h),material),p,yaw)
    cleanup.push(()=>{tile.geometry.dispose();material.dispose();tex.dispose()})
    return tile
  }
  function car(type,paint,d,t,length,width){
    const spot=path.at(d,t)
    const model=typeof document!=='undefined'?createVehicle(type,paint):new T.Group()
    place(model,spot)
    model.userData.setRider?.(false)
    model.add(shadow(width*.5,length*.49))
    if(type!=='rickshaw')bays.push(vehicleBay(path,model,length,width))
    return model
  }
  function stall(title,name,color,accent){
    const p=path.at(path.length,.24)
    const store=place(prop(name,b=>shadeKiosk(b,color)),p,across+Math.PI)
    const label=sign(title,up(p,1.78),1.44,.38,accent)
    if(label){store.add(label);label.position.set(0,1.78,.14);label.rotation.y=0}
    return store
  }
  function lamp(index,p){
    const lens=place(prop('crossLens',b=>b.oval(0,0,0,.133,.133,.13,0x60ff9d),luminous),p)
    const halt=place(prop('crossRed',b=>b.oval(0,0,0,.133,.133,.13,0xff3927),luminous),p)
    frame.push(()=>{
      lens.visible=index<e.index||e.extra.signal(e.time,index)
      halt.visible=!lens.visible
    })
  }
  if(id==='fare'){
    car('cng',0x0f7543,-3.54,-.16,2.84,1.27)
    extra(9,0x416158,path.at(-1.34,.15),true)
    extra(10,0xac773a,path.at(path.length-1.16,.25),true)
    stall('ভাড়ার তালিকা','fareBoard',teal,'#17614d')
  }
  if(id==='accident'){
    const bike=car('bike',0xbe3c28,-2.42,-.05,2.16,.97)
    bike.rotation.z=-1.03;bike.position.y+=.37
    bike.children.at(-1).visible=false
    place(shadow(.73,1.17),path.at(-2.5))
    extra(9,0x4b728c,path.at(path.length-1.28,.05),true)
    stall('সহায়তা কেন্দ্র','safetyDesk',red,'#9a3129')
    const cases=place(prop('cautionBox',b=>{
      b.box(0,.19,0,.6,.38,.32,orange)
      b.box(0,.383,0,.55,.028,.27,iron)
      b.box(0,.176,0,.61,.08,.328,cream)
    }),up(last,1))
    const triangles=points.slice(0,2).reverse().map(p=>place(prop('slow',warnings),p))
    frame.push(()=>{
      cases.visible=e.index===0&&e.stage!=='triangle'
      triangles.forEach((m,i)=>m.visible=i<e.index)
    })
  }
  if(id==='wedding'){
    const auto=car('rickshaw',0xe78d1b,-2.37,-.1,2.78,1.2)
    const flowers=prop('bridalGarland',b=>{
      for(let i=-7;i<=7;i++){
        const x=i*.088
        for(const z of [-.13,.89])b.oval(x,1.62+x*x*.82,z,.075,.074,.069,i%2?orange:red,6)
      }
    })
    auto.add(flowers)
    extra(7,0xb82632,()=>path.at(e.progress-.54,.47),true)
    extra(13,0xe9c78c,()=>path.at(e.progress-4.41,-.3))
    extra(11,0xb44946,()=>path.at(e.progress-5.46,.33))
    const arches=points.map(p=>{
      const frame=place(prop('marigold',flowerArch),p)
      const glow=prop('litMarigold',flowerLights,luminous)
      frame.add(glow)
      return glow
    })
    const confetti=place(prop('petals',b=>{
      for(let j=0;j<65;j++)b.box(Math.sin(j*14.2)*1.06,j%9*.23,Math.cos(j*2.46)*.87,.064,.038,.054,j%2?red:orange)
    }),last)
    frame.push(()=>{
      const moving=e.stage==='decorate'||e.stage==='greet'
      auto.position.copy(path.at(e.progress-2.37,-.1))
      auto.userData.animate?.(moving&&e.progress<path.length?1.72:0,e.time)
      arches.forEach((m,i)=>m.visible=i<e.index)
      confetti.visible=e.stage==='greet'
      confetti.position.y=1.15-.97*Math.sin(e.time*2)
      confetti.rotation.y=e.time*.93
    })
  }
  if(id==='cricket'){
    const crease=path.stops[0],bowler=extra(10,0x375e87,last,true)
    const batMesh=prop('willowBat',bat)
    grip(batMesh,()=>e.stage==='bat')
    const delivery=place(prop('leatherBall',b=>{
      b.oval(0,0,0,.099,.099,.099,0xda1b20,10)
      b.tube([0,-.009,0],[0,.009,0],.1,cream,14)
    }),last)
    const under=place(shadow(.131,.131),last)
    place(prop('stumps',cricketStumps),path.at(crease-.84))
    place(prop('farStumps',cricketStumps),path.at(path.length+1),facing+Math.PI)
    const creaseLight=place(prop('creaseLine',b=>b.box(0,.02,0,1.89,.011,.135,0x6aff9a),luminous),points[0])
    frame.push(()=>{
      const t=e.flight||0,hit=e.shot?.runs>0,after=e.shot?e.stageTime-e.shot.at:0
      const u=hit?after:t
      const d=hit?crease+after*14:path.length-(path.length-crease)*t
      const y=hit?.52+u*e.shot.runs*2.23-u*u*8:
        t<.67?1.55-1.47*(t/.67)**2:.08+1.22*(t-.67)-1.14*(t-.67)**2
      const at=path.at(d,-.27*path.side)
      delivery.position.copy(up(at,Math.max(.09,y)))
      delivery.rotation.z=e.time*18.3
      under.position.copy(at)
      delivery.visible=under.visible=e.stage==='bat'&&(hit||t<1.17)
      creaseLight.visible=e.stage==='bat'&&Math.abs(t-1)<.155
      batMesh.rotation.x=.41+Math.max(0,t-.63)*.18+(e.shot?2.33*Math.sin(Math.min(1,after/.57)*Math.PI):0)
      batMesh.rotation.z=.24
      const arm=bone(bowler,'rightUpperArm')
      if(arm&&e.stage==='bat'&&t<.2)arm.rotation.x+=2.8*(1-t/.2)
    })
  }
  if(id==='hartal'){
    const text=['রাস্তা নিরাপদ চাই','পথচারী আগে','নিরাপদ সড়ক চাই']
    for(const [i,p] of points.entries()){
      const d=path.stops[i]
      extra(8+i,0xd28f20,path.at(d,-.65),true)
      const marcher=extra(6+i,0x476956,path.at(d+1.14,.62),true)
      const banner=prop('bambooPole',b=>{
        b.box(.29,1.61,0,.034,1.35,.034,0x956238)
        b.box(.29,2.17,0,1.25,.47,.063,cream)
      })
      marcher.add(banner)
      const label=sign(text[i],p,1.21,.43,'#fff4cc','#3d3830')
      if(label){
        banner.add(label);label.rotation.y=Math.PI;label.position.set(.29,2.17,-.036)
      }
      const pole=place(prop('crossArm',b=>{
        b.box(.67,0,0,1.34,.093,.088,cream)
        for(let j=0;j<5;j++)b.box(.12+j*.26,0,0,.12,.1,.095,red)
      }),up(path.at(d,.68),.84),facing)
      place(prop('pedestal',b=>{
        b.box(0,.1,0,.4,.2,.4,iron)
        b.box(0,.69,0,.11,1.01,.11,iron)
      }),path.at(d,.68))
      lamp(i,up(path.at(d,.68),1.24))
      frame.push(()=>{
        const open=i<e.index||e.extra.signal(e.time,i)
        pole.rotation.z=(path.side<0?Math.PI:0)+(open?1.31*path.side:0)
        banner.rotation.z=Math.sin(e.time*2.1+i)*.088
      })
    }
  }
  if(id==='bus'){
    const coach=car('bus',0x37655f,-6.24,path.pullout?1.44:-.19,10.36,2.36)
    if(path.pullout)place(prop('pavedBay',b=>{
      b.box(0,-.086,0,3.19,.17,11.62,0x656464)
      for(const s of sides)b.box(s*1.48,.003,0,.068,.014,11.38,cream)
    }),path.at(-6.26,1.44))
    const blink=prop('busHazard',b=>{
      for(const s of sides)for(const k of sides)b.oval(s*.984,.88,k*5.15,.11,.083,.07,0xffa011)
    },luminous)
    coach.add(blink)
    frame.push(()=>{blink.visible=Math.sin(e.time*5.48)>0})
    const stop=path.at(path.length,.46)
    place(prop('busStopPole',b=>{
      b.tube([0,0,0],[0,2.58,0],.052,iron)
      b.box(0,2.3,0,1.38,.49,.105,iron)
    }),stop)
    const board=sign('বাস স্টপ',up(stop,2.3),1.32,.45,'#23466b')
    if(board){board.position.x-=path.dx*.065;board.position.z-=path.dz*.065}
    for(const [i,c] of [0x7d465a,0x4a6288,0xbe6e36].entries()){
      extra(7+i,c,()=>path.at(e.passengers?.[i].d??(3-i)*1.14,i%2?.31:-.32),false,i===0?'student':'visitor')
    }
  }
  if(id==='dispute'){
    for(const [i,p] of points.entries())extra(i?7:10,i?0xb6572e:0x336193,p,true)
    const counter=place(prop('lunchStand',b=>shadeKiosk(b,teal)),path.at(-1.64,.14),across+Math.PI)
    for(const [i,c] of [red,0x256289].entries()){
      const model=prop('lunch'+i,b=>tiffin(b,c))
      model.position.set((i-.5)*.63,1.41,0);counter.add(model)
      const held=model.clone()
      held.position.set(0,-.04,0)
      grip(held,()=>e.stage==='deliver'&&e.index===i)
      frame.push(()=>model.visible=i>e.index||(i===e.index&&e.stage!=='deliver'))
    }
  }
  if(id==='star'){
    const glasses=prop('nodiGlasses',b=>{
      b.box(0,.094,-.144,.062,.012,.013,iron)
      for(const s of sides){
        b.oval(s*.045,.084,-.143,.05,.036,.013,0x171822,10)
        b.box(s*.087,.094,-.088,.008,.012,.106,0xc8a975)
      }
    })
    bone(lead,'head')?.add(glasses)
    for(const s of sides){
      const fan=extra(s===1?11:10,s===1?0x287985:0x994737,path.at(-.19,s*.81),true)
      const rose=prop('rose',b=>{
        b.tube([0,-.15,0],[0,.26,0],.012,teal)
        b.oval(0,.26,0,.08,.082,.08,red)
      })
      bone(fan,'rightHand')?.add(rose)
    }
    place(prop('photoMark',b=>{
      for(const t of sides)b.box(t*.48,.016,0,.063,.015,1.02,cream)
      b.box(0,.014,0,1.01,.015,.063,cream)
    }),last)
    const flash=place(prop('burst',b=>{
      for(let j=0;j<12;j++){
        const x=Math.sin(j*Math.PI/6),z=Math.cos(j*Math.PI/6)
        b.tube([x*.37,1.48+z*.29,0],[x*1.46,1.48+z*1.28,0],.034,0xffdb80,6,.001)
      }
    },luminous),host)
    frame.push(()=>flash.visible=e.stage==='exposure'&&e.stageTime<.53)
  }
  function update(g,animate){
    for(const {actor,pos,gesture} of passengers){
      const at=typeof pos==='function'?pos():pos
      animate(actor,at,gesture,facing)
      if(id==='star'&&['portrait','exposure'].includes(e.stage))actor.rotation.y=lead.rotation.y=facing
    }
    for(const fn of frame)fn(g)
  }
  return {
    update,remove(){for(const fn of cleanup)fn()},
    blocked:(x,z,from)=>bays.some(b=>b(x,z,from))
  }
}
