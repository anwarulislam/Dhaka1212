import * as T from 'three'
import {Batch} from './streetlife-geometry.js'
import {createWalker} from './streetlife-people.js'
import {projection} from './city.js'

const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const active=(city,e)=>!city.strikeBlocked?.(e)&&!city.flooded?.(e)
const center=e=>({x:e.start.x+e.dx/2,z:e.start.z+e.dz/2})
// Only a through road with a short, driveable public bypass can be taken
// out of service. Reject bridges and disconnected or flooded alternatives.
export function bypass(city,edge){
  if(!edge||edge.start.links.length<2||edge.end.links.length<2)return false
  const visited=new Set([edge.start]),queue=[[edge.start,0]]
  for(let i=0;i<queue.length&&i<140;i++){
    const [at,metres]=queue[i]
    for(const e of at.links){
      const length=metres+e.length
      if(e===edge||length>Math.min(660,edge.length*6+230)||!active(city,e))continue
      const other=e.start===at?e.end:e.start
      if(visited.has(other))continue
      if(other===edge.end)return true
      visited.add(other);queue.push([other,length])
    }
  }
  return false
}
export function workSite(g,edges){
  const {city,pos,clock}=g
  if(clock.hour<7||clock.hour>=20||clock.hartal||clock.eid||g.outings?.busy||g.alap?.busy)return
  const used=new Set()
  for(const car of [...g.traffic.drivers,...g.traffic.parked]){
    if(car.active===false)continue
    if(car.segment){
      used.add(car.segment.edge);if(car.next)used.add(car.next.edge)
    }else if(car.pos)used.add(city.nearest(car.pos.x,car.pos.z).edge)
  }
  for(const p of [pos,g.waypoint,g.target])if(p)used.add(city.nearest(p.x,p.z).edge)
  const candidates=edges.filter(e=>{
    if(e.rank>1||e.length<24||e.length>98||city.busNetwork?.byEdge.has(e.id)||!active(city,e)||used.has(e))return false
    const d=distance(center(e),pos)
    return d>47&&d<157&&projection(pos.x,pos.z,e).distance>36
  })
  const key=e=>(Math.imul(e.id+1,8159)+clock.ordinal*17)%127
  return candidates.sort((a,b)=>key(a)-key(b)).slice(0,9).find(e=>bypass(city,e))
}
// Keep the stop line outside the crossing and let vehicles that have
// already entered proceed. The empty interval clears conflicting traffic.
export function signalLimit(c,junction,time){
  const e=c.segment
  if(!junction||!e||e.b!==junction.node)return Infinity
  const left=e.l-c.station,stop=junction.setback+(c.l||4)*.5
  if(left<stop-1.3||left>stop+28)return Infinity
  const lane=Math.abs(e.dx*junction.dx+e.dz*junction.dz)>.7?0:1
  const phase=(time+junction.node.id)%20
  if(Math.floor(phase/10)===lane&&phase%10<8.65)return Infinity
  return left-stop<.05?0:Math.min(1.36*(left-stop),Math.sqrt(8*(left-stop)))
}
export function junctionAt(city,pos,edges){
  let best,score=Infinity
  for(const e of edges){
    if(e.length<16||e.width<7||!active(city,e))continue
    for(const at of [e.start,e.end]){
      const d=distance(at,pos)
      if(at.links.length<3||!at.links.some(l=>l.width>=9)||d>100||d>score||city.signal?.has(at))continue
      const dx=e.dx/e.length*(at===e.start?1:-1),dz=e.dz/e.length*(at===e.start?1:-1)
      const setback=Math.max(...at.links.map(a=>a.width))*.5+1.78
      for(const sign of [-1,1]){
        const m=sign*(e.width*.5+.67)
        const x=at.x+setback*dx+m*dz,z=at.z+setback*dz-m*dx
        if(city.surface(x,z,.06)||city.isWater(x,z)||city.reserved?.(x,z,.35))continue
        best={node:at,x,z,dx,dz,setback,sign}
        score=d;break
      }
    }
  }
  return best
}
const materials=new T.MeshStandardMaterial({vertexColors:true,roughness:.74,side:T.DoubleSide})
const green=0x0a5049,navy=0x163431,lime=0xd1e52d,white=0xfff4de
// The traffic police in their high-visibility vest. `stand` puts one anywhere;
// `open` waves the traffic through, otherwise the arm says stop.
export function officer(scene){
  const body=createWalker(6,{campus:true})
  body.name='Traffic constable'
  body.userData.setOutfit?.(green);body.userData.protected=true
  const bone=n=>body.getObjectByName(n)
  const tunic=new Batch()
  tunic.loft(0,0,0,[[.003,.169,.133],[.106,.172,.125],[.267,.205,.133],[.35,.203,.115],[.395,.155,.092]],green,20)
  for(const y of [.07,.103,.224]){
    tunic.loft(0,0,0,[[y,.206,.14],[y+.016,.206,.14]],y===.103?white:lime,20)
  }
  for(const s of [-1,1]){
    tunic.tube([s*.103,.369,-.103],[s*.089,.235,-.132],.019,lime,8)
    tunic.box(s*.119,.171,-.11,.084,.056,.018,navy)
  }
  bone('chest').add(tunic.mesh(materials))
  const cap=new Batch()
  cap.loft(0,0,0,[[.146,.113,.133],[.171,.115,.136],[.188,.117,.134],[.22,.108,.12],[.24,0,0]],navy,24)
  cap.loft(0,0,0,[[.159,.116,.137],[.172,.116,.137]],white,24)
  cap.oval(0,.149,-.108,.116,.008,.102,navy,14)
  cap.oval(0,.188,-.133,.025,.022,.006,0xe2b04e)
  bone('head').add(cap.mesh(materials))
  const baton=new Batch()
  baton.tube([0,-.061,.065],[0,-.061,-.112],.016,navy,9)
  baton.tube([0,-.061,-.113],[0,-.061,-.366],.021,0xff4522,9,.016,true)
  for(let i=0;i<3;i++)baton.tube([0,-.061,-.143-.075*i],[0,-.061,-.172-.075*i],.022,white,9)
  bone('rightHand').add(baton.mesh(materials))
  const arm=bone('rightUpperArm'),elbow=bone('rightForearm'),hand=bone('rightHand'),left=bone('leftUpperArm')
  scene.add(body)
  function stand(x,y,z,yaw,open,t,dt,ease=12){
    body.visible=true;body.position.set(x,y,z)
    body.rotation.y+=Math.atan2(Math.sin(yaw-body.rotation.y),Math.cos(yaw-body.rotation.y))*(1-Math.exp(-dt*ease))
    body.userData.idle(t)
    if(open===null)return                      // just watching
    arm.rotation.set(open?1.23:1.58,0,.34)
    elbow.rotation.x=open?.67+.55*Math.sin(t*5.6):1.48
    hand.rotation.x=open?-.9:.08
    left.rotation.z=open?-1.31:-.42
  }
  return {body,stand,pose(j,t,dt){
    const open=(t+j.node.id)%20<8.65
    stand(j.x,.132,j.z,Math.atan2(j.x-j.node.x,j.z-j.node.z)+(open?.43:-.37)*j.sign,open,t,dt)
  }}
}

function works(scene){
  const b=new Batch(),orange=0xe26219,red=0xb93921,ink=0x252722
  for(const x of [-3,-1.5,0,1.5,3]){
    b.box(x,.04,.33,.416,.077,.415,ink)
    b.loft(x,0,.33,[[.078,.17,.17],[.281,.112,.112],[.286,.113,.113,0,0,white],[.403,.08,.08,0,0,white],[.408,.079,.079],[.58,.039,.039],[.586,0,0]],orange,10)
  }
  for(const x of [-2.86,-1.13,1.13,2.86]){
    for(const s of [-1,1])b.tube([x,.01,.39*s],[x,1.16,0],.05,ink,6)
    b.oval(x,1.18,0,.081,.087,.078,orange)
  }
  for(let i=-16;i<=16;i++){
    b.box(i*.203,.85,0,.203,.301,.105,i%2?white:red)
    b.box(i*.203,.44,0,.203,.08,.084,i%2?white:ink)
  }
  const board=b.mesh(materials)
  const source=document.createElement('canvas')
  source.width=1024;source.height=192
  const ctx=source.getContext('2d')
  ctx.fillStyle='#26312c';ctx.fillRect(0,0,1024,192)
  ctx.fillStyle='#ffd55d';ctx.textAlign='center';ctx.font='bold 89px "Noto Sans Bengali"'
  ctx.fillText('রাস্তার কাজ চলছে',512,91)
  ctx.font='bold 66px "Barlow Condensed"';ctx.fillText('ROAD CLOSED   •   DIVERSION',512,164)
  const map=new T.CanvasTexture(source);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const banner=new T.Mesh(new T.PlaneGeometry(2.58,.495),new T.MeshBasicMaterial({map,toneMapped:false}))
  banner.position.set(0,1.211,.074);board.add(banner)
  const opposite=board.clone()
  const debris=new Batch()
  debris.box(0,.022,0,1.88,.03,7,ink)
  for(let i=0;i<13;i++){
    const z=.5*i-3
    debris.oval(.5*Math.sin(i),.077,z,.48,.258,.57,i%2?0x614638:0x70523f)
    debris.box(.14*i-2,.126,z,.36,.252,.17,i%3?0xb76443:0x935335)
  }
  for(let i=0;i<3;i++)debris.tube([1.5+.34*i,.16,-2],[1.5+.34*i,.16,2],.16,0x6a757d,10)
  const trench=debris.mesh(materials),group=new T.Group()
  group.name='Drain works';group.add(board,opposite,trench);scene.add(group)
  return {group,place(edge){
    board.rotation.y=0;opposite.rotation.y=Math.PI
    board.position.z=edge.length*.25;opposite.position.z=-board.position.z
    board.scale.x=opposite.scale.x=(edge.width-.52)/6.72
    const m=center(edge)
    group.position.set(m.x,0,m.z);group.rotation.y=Math.atan2(edge.dx,edge.dz)
    group.visible=true
  }}
}

export function createRoadShift(g,scene){
  let post,officerRig,site,cones,next=0,epoch,announced=false
  const {city}=g
  city.constructionBlocked=e=>!!site&&e===site
  function reset(){
    if(officerRig)officerRig.body.visible=false
    if(cones)cones.group.visible=false
    if(site)g.pathTime=0
    site=post=epoch=null;next=0;announced=false
  }
  function update(dt){
    if(g.time>=next){
      next=g.time+.88
      const {ordinal,hour,hartal,eid}=g.clock,key=ordinal*24+hour
      const shift=hour>=7&&hour<20&&!hartal&&!eid
      if(site&&(!shift||distance(center(site),g.pos)>230||epoch!==key&&!bypass(city,site)||g.alap?.riding)){
        site=null;cones.group.visible=false;g.pathTime=0;announced=false
      }
      const edges=!site&&shift||!post||distance(post,g.pos)>106?city.nearby(g.pos.x,g.pos.z,165):[]
      if(!site&&shift){
        site=workSite(g,edges)
        if(site){
          cones??=works(scene);cones.place(site)
          g.pathTime=0;announced=false
        }
      }
      epoch=key
      if(hour<6||hour>=23)post=null
      else if(!post||distance(post,g.pos)>106)post=junctionAt(city,g.pos,edges)
      if(post)officerRig??=officer(scene)
      else if(officerRig)officerRig.body.visible=false
    }
    if(site&&!announced&&distance(g.pos,center(site))<site.length*.5+17){
      announced=true
      g.alap?.news((site.name||city.district(center(site)))+' · Drain works until 20:00. Traffic diverted.')
      if(!(g.alertTime>0)&&!g.outings?.busy)g.alert('রাস্তার কাজ চলছে  ·  Road closed ahead')
    }
    if(post)officerRig.pose(post,g.time,dt)
  }
  return {update,reset,limit:c=>signalLimit(c,post,g.time),get site(){return site},get post(){return post}}
}
