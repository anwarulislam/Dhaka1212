import * as T from 'three'

// Dash centre, width and rake. All gauges are physical surfaces in the
// vehicle, so looking around or accelerating moves them with the chassis.
const clusters={
  sedan:[.388,1.027,-.666,.337,-.367],
  bus:[.565,1.602,-4.556,.447,-.565],
  ambulance:[.472,1.334,-1.955,.384,-.451],
  cng:[0,1.002,-.975,.247,-.56],
  bike:[0,1.003,-.527,.197,-.657]
}
const mirrors={
  sedan:[[0,1.268,-.569,.252,.06,0],[-.975,.948,-.811,.174,.067,-1],[.975,.948,-.811,.174,.067,1]],
  bus:[[.296,2.155,-4.612,.296,.086,0]],
  ambulance:[[.17,1.748,-1.696,.244,.081,0]],
  cng:[[-.746,1.156,-.898,.089,.127,-1],[.746,1.156,-.898,.089,.127,1]],
  bike:[[-.414,1.211,-.472,.123,.064,-1],[.414,1.211,-.472,.123,.064,1]]
}
const ice='#e7f5fc',blue='#68d8ff',amber='#ffb34a',red='#ff5354'
const material=(map)=>new T.MeshBasicMaterial({map,toneMapped:false})
function gauge(){
  const face=document.createElement('canvas')
  face.width=640;face.height=220
  const c=face.getContext('2d'),map=new T.CanvasTexture(face)
  map.colorSpace=T.SRGBColorSpace
  map.generateMipmaps=false
  map.minFilter=T.LinearFilter
  const txt=(str,x,y,size,color)=>{
    c.fillStyle=color;c.textAlign='center'
    c.font='bold '+size+'px Arial, sans-serif'
    c.fillText(str,x,y)
  }
  function line(color,x,y,a,b,w){
    c.strokeStyle=color;c.lineWidth=w
    c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()
  }
  function dial(x,value,div,step,label){
    const start=.756*Math.PI,range=1.488*Math.PI
    c.save();c.translate(x,113)
    const glow=c.createRadialGradient(0,0,18,0,0,93)
    glow.addColorStop(0,'#171b24');glow.addColorStop(.78,'#131e2a');glow.addColorStop(1,'#293951')
    c.fillStyle=glow;c.beginPath();c.arc(0,0,95,0,Math.PI*2);c.fill()
    for(const [r,width,color] of [[97,3,'#405570'],[93,2,ice],[88,4,blue]]){
      c.strokeStyle=color;c.lineWidth=width
      c.beginPath();c.arc(0,0,r,start,start+range);c.stroke()
    }
    for(let i=0;i<=div*4;i++){
      const angle=start+range*i/(div*4),u=Math.cos(angle),v=Math.sin(angle)
      const big=i%4===0,r=big?72:79,color=i>=div*3.3?red:ice
      line(color,u*r,v*r,u*87,v*87,big?4:1.6)
      if(big)txt(String(i/4*step),u*58,v*58+6,17,color)
    }
    txt(label,0,64,14,ice)
    const a=start+range*Math.min(value,1)
    line(red,-15*Math.cos(a),-15*Math.sin(a),82*Math.cos(a),82*Math.sin(a),5)
    c.fillStyle='#738294';c.beginPath();c.arc(0,0,9,0,Math.PI*2);c.fill()
    c.restore()
  }
  let last,stamp
  function paint(v,rpm,gear,trip,light,wear,time){
    const id=[v,rpm,gear,trip,light,wear].join('/')
    if(last===id||time>=stamp&&time-stamp<1/20)return
    stamp=time;last=id
    c.fillStyle='#060b13';c.fillRect(0,0,640,220)
    dial(114,rpm/110,8,1,'×1000 rpm')
    dial(526,v/160,8,20,'km/h')
    txt('D H A K A   1 2 1 2',320,30,17,blue)
    line('#34455b',230,41,410,41,1)
    txt(String(v),320,113,82,ice)
    txt('km/h',320,137,20,blue)
    txt(gear,263,175,29,amber)
    txt((trip/10).toFixed(1)+' km',358,174,22,ice)
    for(let i=0;i<12;i++){
      c.fillStyle=i>=(1-wear)*12?'#302429':wear>.45?red:blue
      c.fillRect(247+12*i,191,10,6)
    }
    if(wear>.45)txt('!',228,199,24,red)
    if(light){
      c.strokeStyle=blue;c.lineWidth=3;c.beginPath();c.arc(388,125,10,-Math.PI/2,Math.PI/2)
      c.closePath();c.stroke()
      for(const y of [118,125,132])line(blue,372,y,383,y,2.5)
    }
    map.needsUpdate=true
  }
  return {paint,finish:material(map)}
}

// One horizontally reversed pass is shared by all mirrors. Limit both the
// distance and the update rate, exclude layer 1 street clutter and use the
// current shadows instead of regenerating the sun's shadow map.
let monitor,rear,screen,cluster
function reflect(car,renderer,scene){
  if(!renderer||!scene)return
  if(!rear){
    rear=new T.PerspectiveCamera(28,3.2,.24,63)
    monitor=new T.WebGLRenderTarget(320,100)
  }
  const previous=renderer.getRenderTarget(),visible=car.rig.visible
  const {autoUpdate,needsUpdate}=renderer.shadowMap
  try{
    car.rig.visible=false
    rear.position.set(0,car.type==='bus'?2.02:1.273,car.l*.435)
    car.rig.localToWorld(rear.position)
    rear.rotation.set(-.084,car.rig.rotation.y+Math.PI,0,'YXZ')
    renderer.shadowMap.autoUpdate=renderer.shadowMap.needsUpdate=false
    renderer.setRenderTarget(monitor)
    renderer.render(scene,rear)
  }finally{
    renderer.setRenderTarget(previous)
    renderer.shadowMap.autoUpdate=autoUpdate;renderer.shadowMap.needsUpdate=needsUpdate
    car.rig.visible=visible
  }
}
const templates=new Map()
function template(type){
  if(templates.has(type))return templates.get(type)
  const group=new T.Group()
  if(clusters[type]){
    const [x,y,z,w,tilt]=clusters[type]
    cluster??=gauge()
    const gaugeFace=new T.Mesh(new T.PlaneGeometry(w,w*220/640),cluster.finish)
    gaugeFace.name='Instrument cluster'
    gaugeFace.rotation.x=tilt;gaugeFace.position.set(x,y,z)
    group.add(gaugeFace)
    screen??=material(null)
    for(const [cx,cy,cz,width,height,side] of mirrors[type]){
      const plane=type==='cng'?new T.CircleGeometry(.5,16).scale(width,height,1):new T.PlaneGeometry(width,height)
      const uv=plane.attributes.uv
      for(let i=0;i<uv.count;i++){
        const k=side?width/height/3.2:1
        uv.setX(i,.5-side*.241+(.5-uv.getX(i))*k)
      }
      const mesh=new T.Mesh(plane,screen)
      mesh.name='Rear view'
      if(type==='sedan'&&side){
        const pivot=new T.Group()
        pivot.position.set(.84*side,0,-.98)
        pivot.userData.side=side
        mesh.position.set(cx,cy,cz).sub(pivot.position)
        pivot.add(mesh)
        group.add(pivot)
      }else{
        mesh.position.set(cx,cy,cz)
        group.add(mesh)
      }
    }
  }
  templates.set(type,group)
  return group
}

export function cabInstruments(car,motor){
  const type=car.type==='police'?'sedan':car.type
  const group=template(type).clone()
  motor.sprung.add(group)
  let stamp=-1
  group.refresh=({speed,motion,time,renderer,scene})=>{
    if(!clusters[type])return
    if(motor.fork){
      group.rotation.y=motor.fork.rotation.y
      group.position.copy(motor.fork.position)
    }
    if(type==='sedan')for(const p of group.children)if(p.userData.side)p.rotation.y=p.userData.side*motor.doorAngle
    const mode=car.obj.userData.headlights
    cluster.paint(Math.round(Math.abs(speed)*3.6),Math.round(Math.max(.106,motion?.rpm||0)*100),
      speed<-.1?'R':Math.abs(speed)<.1?'N':'D'+(motion?.gear||1),Math.floor(Math.abs(motion?.travel||0)/100),
      mode==='on'||mode!=='off'&&scene?.environmentIntensity<.55,car.damage||0,time)
    if(time<stamp||time-stamp>=.13){
      reflect(car,renderer,scene)
      if(!screen.map&&monitor){screen.map=monitor.texture;screen.needsUpdate=true}
      stamp=time
    }
  }
  return group
}
