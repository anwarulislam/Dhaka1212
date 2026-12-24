import * as T from 'three'
import {assetUrl} from './assets.js'
import {places as starts} from './city.js'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {createVehicle} from './vehicles.js'
import {createWalker} from './streetlife-people.js'
import './garage.css'

const crew=[
  ['Rafi','রাফি','Motorcycle courier','Knows which alleys stay dry and which signals never change. Gets an extra burst of speed on a bike.'],
  ['Nila','নীলা','Investigative journalist','Carries a camera and a list of missing names. Can photograph evidence during the wedding job.'],
  ['Babu','বাবু','Neighbourhood fixer','Grew up collecting debts. Now he collects favours. Each connection can take two levels off a pursuit.']
]
const rides=[
  ['Street 150','মোটরসাইকেল','bike','Motorcycle','Old Dhaka',2.12,1.18],
  ['Premio','প্রিমিও','sedan','Saloon','Gulshan',4.58,1.54],
  ['City CNG','সিএনজি','cng','Auto rickshaw','Farmgate',2.72,1.85],
  ['Dhaka local','লোকাল বাস','bus','City bus','Mirpur',9.65,3.35],
  ['Rickshaw','রিকশা','rickshaw','Cycle rickshaw','Sadarghat',2.76,2.08]
]
const colours=[
  [0xd62518,'Chilli red'],[0xffaf1f,'Marigold'],[0xf4efe4,'Pearl'],[0x13766a,'Jade'],[0x244c94,'Cobalt'],[0x35343e,'Graphite']
]
const defaultTints=[0,2,3,1,0]
function workshop(scene,renderer){
  const studio=new RoomEnvironment()
  const pmrem=new T.PMREMGenerator(renderer)
  scene.environment=pmrem.fromScene(studio,.04).texture
  studio.dispose();pmrem.dispose()
  scene.background=new T.Color(0x1a2224)
  scene.fog=new T.FogExp2(0x101b20,.025)
  scene.environmentIntensity=.51
  const mat=(color,r=.64,m=.12)=>new T.MeshStandardMaterial({color,roughness:r,metalness:m})
  const wall=mat(0x152126),post=mat(0x373d3a,.43,.35),black=mat(0x0c1112)
  const luminous=color=>new T.MeshBasicMaterial({color:new T.Color(color).multiplyScalar(3.2)})
  const white=luminous(0xfff6dd),orange=luminous(0xff6a22)
  const cube=new T.BoxGeometry()
  function bar(x,y,z,w,h,d,m){
    const o=new T.Mesh(cube,m)
    o.scale.set(w,h,d);o.position.set(x,y,z)
    scene.add(o);return o
  }
  const ground=mat(0x7b817d,.43,.24),loader=new T.TextureLoader()
  function surface(name){
    const map=loader.load(assetUrl('texture/road_'+name+'.jpg'))
    map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(6,6);map.anisotropy=8
    if(name==='diff')map.colorSpace=T.SRGBColorSpace
    return map
  }
  ground.map=surface('diff');ground.normalMap=surface('nor_gl');ground.normalScale.set(.27,.27)
  ground.roughnessMap=surface('rough')
  const floor=new T.Mesh(new T.PlaneGeometry(48,48),ground)
  floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor)
  bar(0,5,-8.6,45,14,.3,wall)
  for(let i=-5;i<=5;i++){
    const x=i*3
    bar(x,5,-8.25,.27,10,.26,post)
    bar(x,1,-8.09,.32,2,.28,black)
    bar(x,1.23,-7.94,.07,1.53,.025,orange)
    for(let j=0;j<12;j++)bar(x+1.5,.33+j*.274,-8.35,2.8,.037,.06,black)
    for(let j=0;j<3;j++)bar(x+1.5,4.6+j*1.4,-8.35,2.86,1.28,.05,mat(j===0?0x545e5c:0x35474a))
    bar(x+1.5,5.8,-8.2,.06,4.3,.09,post)
    bar(x+1.5,3.74,-8.16,2.4,.082,.08,white)
  }
  for(const y of [.18,3.5,8.06])bar(0,y,-8,40,.18,.39,post)
  for(let i=-3;i<=3;i++){
    bar(i*4,7.22,0,.24,.3,18,black)
    for(const z of [-5,1,7])bar(i*4,7,z,.17,.07,4,white)
  }
  const line=mat(0xffbf58,.86,0)
  for(const side of [-1,1]){
    bar(6*side,.001,0,.047,.003,16,line)
    for(let j=0;j<40;j++)bar(6.3*side,.001,-7.7+j*.4,.46,.002,.17,line).rotation.y=-.67
  }
  const light=(tint,power,x,y,z)=>{
    const light=new T.DirectionalLight(tint,power)
    light.position.set(x,y,z);scene.add(light);return light
  }
  const key=light(0xffebd9,2.38,-4,6,4)
  key.castShadow=true;key.shadow.mapSize.set(2048,2048)
  Object.assign(key.shadow.camera,{left:-6,right:6,top:6,bottom:-6,far:24})
  key.shadow.bias=-.00025;key.shadow.normalBias=.007;key.shadow.radius=3
  light(0xffab5a,3.1,3,3,-4)
  light(0xb1dcff,.85,5,2,4)
  const bounce=new T.PointLight(0xff7d42,55,12,2)
  bounce.position.set(3,2,-5);scene.add(bounce)
  const cv=document.createElement('canvas');cv.width=cv.height=256
  const ctx=cv.getContext('2d'),grad=ctx.createRadialGradient(128,128,0,128,128,128)
  grad.addColorStop(0,'#000');grad.addColorStop(.48,'#000b');grad.addColorStop(1,'#0000')
  ctx.fillStyle=grad;ctx.fillRect(0,0,256,256)
  const shade=new T.Mesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),transparent:true,depthWrite:false}))
  shade.rotation.x=-Math.PI/2;shade.position.y=.004
  return shade
}

export function createGarage(root,icon,menu,launch){
  const $=id=>root.querySelector('#'+id)
  const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(28,1,.025,65)
  const shade=workshop(scene,renderer)
  const rig=new T.Group();scene.add(rig);rig.add(shade)
  root.innerHTML=`
    <div class="studioFade"></div>
    <header><button id="garageBack"><i>${icon('back')}</i> Main menu</button>
    <div class="studioTabs"><button id="vehiclesTab">Garage</button><button id="crewTab">Crew</button></div>
    <span>ঢাকা ১২১২</span></header>
    <div id="specs">
      <div id="serial"></div><h2 id="product"></h2>
      <div id="bangla"></div><div id="detail"></div>
      <div id="finish"></div>
      <label id="spawnLabel">Start in <select id="startLocation">${starts.map(p=>'<option>'+p.name+'</option>').join('')}</select></label>
      <button id="takeRide" class="primary">Free roam<i>${icon('arrow')}</i></button>
    </div>
    <div id="studioBar">
      <button id="prev" class="round" aria-label="Previous">${icon('back')}</button><span id="index"></span><button id="next" class="round" aria-label="Next">${icon('arrow')}</button>
      <div><kbd>Drag</kbd> Rotate &nbsp;&nbsp; <kbd>Scroll</kbd> Zoom &nbsp;&nbsp; <button id="resetView">Reset view</button></div>
    </div>`
  const canvas=renderer.domElement;root.prepend(canvas)
  let model,walk=false,persona=0,car=0,tint=0,rotation,zoom,angle,height,size,drag,spin,last,frameID
  const cache=new Map(),finishes=[...defaultTints]
  function frame(now){
    const dt=Math.min(.05,(now-last)/1000);last=now
    if(!drag&&spin&&now>spin)rotation+=.12*dt
    const face=walk?Math.max(0,(zoom-1)/3.8):0
    const y=height*.48*(1-face)+(model.userData.eyeHeight??1.63)*face
    const dist=size/zoom
    rig.rotation.y=rotation
    cam.position.set(0,y+Math.sin(angle)*dist,Math.cos(angle)*dist)
    cam.lookAt(0,y,0)
    if(walk)model.userData.idle?.(now*.001)
    else model.userData.animate(0,now*.001,false)
    renderer.render(scene,cam)
    frameID=requestAnimationFrame(frame)
  }
  function resize(){
    if(root.hidden)return
    renderer.setPixelRatio(Math.min(devicePixelRatio,2500/innerWidth,2))
    renderer.setSize(innerWidth,innerHeight,false)
    cam.aspect=innerWidth/innerHeight
    cam.setViewOffset(innerWidth,innerHeight,-innerWidth*.152,0,innerWidth,innerHeight)
    const [, , , , ,l,h]=rides[car]
    height=walk?[1.76,1.68,1.8][persona]:h
    size=Math.max(height*2.59,walk?0:l*(car===3?3.61:3.9)/cam.aspect)
  }
  window.addEventListener('resize',resize)
  function reset(){
    rotation=walk?Math.PI+.26:Math.PI+(car===0?1.04:.89)
    zoom=1;angle=walk?.052:car===3?.125:.174
    spin=walk||matchMedia('(prefers-reduced-motion: reduce)').matches?0:performance.now()+900
  }
  function show(keep=false){
    const [name,bn,type,role,place,l]=rides[car],[who,local,title,bio]=crew[persona]
    tint=finishes[car]
    const key=walk?'person'+persona:type
    if(model)rig.remove(model)
    if(!cache.has(key))cache.set(key,walk?createWalker(persona):createVehicle(type,colours[tint][0],true))
    model=cache.get(key);rig.add(model)
    if(!walk){model.userData.setPaint(colours[tint][0]);model.userData.setPersona(persona);model.userData.setRider(false)}
    shade.scale.set(walk?.88:l*.84,walk?.7:l*1.39,1)
    $('vehiclesTab').setAttribute('aria-pressed',!walk)
    $('crewTab').setAttribute('aria-pressed',walk)
    $('serial').textContent=walk?title:role+'   /   '+place
    $('product').textContent=walk?who:name
    $('bangla').textContent=walk?local:bn
    $('index').textContent='0'+(1+(walk?persona:car))+'   /   0'+(walk?crew:rides).length
    $('detail').innerHTML=walk?bio:'<button id="switchRider"><span>Driver</span> '+who+' <i>'+icon('arrow')+'</i></button>'
    if(!walk)$('switchRider').onclick=()=>$('crewTab').click()
    $('finish').innerHTML=walk?'<button id="closeUp">Portrait view</button>':
      '<div>Paint &nbsp; / &nbsp; '+colours[tint][1]+'</div><div class="swatches">'+colours.map(([c,n],i)=>'<button aria-label="'+n+'" title="'+n+'" style="--colour:#'+c.toString(16).padStart(6,'0')+'" aria-pressed="'+(i===tint)+'"></button>').join('')+'</div>'
    if(walk)$('closeUp').onclick=()=>{if(zoom>2)reset();else {rotation=Math.PI+.18;angle=.025;zoom=4.8;spin=0}zoomLabel()}
    else $('finish').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{finishes[car]=i;show(true)})
    $('takeRide').firstChild.nodeValue=walk?'Walk in free roam':'Drive in free roam'
    if(!keep)reset()
    resize()
  }
  function zoomLabel(){if(walk)$('closeUp').textContent=zoom>2?'Full view':'Portrait view'}
  function cycle(dir){
    if(walk)persona=(persona+dir+crew.length)%crew.length
    else car=(car+dir+rides.length)%rides.length
    const close=walk&&zoom>2
    show(close);zoomLabel()
  }
  function close(){cancelAnimationFrame(frameID);root.hidden=true;drag=null}
  $('garageBack').onclick=()=>{close();menu()}
  $('vehiclesTab').onclick=()=>{walk=false;show()}
  $('crewTab').onclick=()=>{walk=true;show()}
  $('prev').onclick=()=>cycle(-1);$('next').onclick=()=>cycle(1)
  $('resetView').onclick=()=>{reset();zoomLabel()}
  $('takeRide').onclick=()=>{
    const choice={location:$('startLocation').selectedIndex,persona,type:rides[car][2],color:colours[tint][0],walk}
    localStorage.setItem('dhaka-garage',JSON.stringify(choice))
    close();launch(false,choice)
  }
  canvas.onpointerdown=e=>{drag=true;spin=0;canvas.setPointerCapture(e.pointerId)}
  canvas.onlostpointercapture=()=>drag=null
  canvas.onpointermove=e=>{if(drag){rotation+=e.movementX*.009;angle=T.MathUtils.clamp(angle+e.movementY*.006,-.036,.85)}}
  canvas.onwheel=e=>{zoom=T.MathUtils.clamp(zoom*Math.exp(-e.deltaY*.0017),.78,walk?4.8:2.7);spin=0;zoomLabel()}
  return {
    open(){
      const saved=JSON.parse(localStorage.getItem('dhaka-garage')||'null')
      if(saved){$('startLocation').selectedIndex=saved.location??0;persona=saved.persona;car=Math.max(0,rides.findIndex(v=>v[2]===saved.type));finishes[car]=Math.max(0,colours.findIndex(v=>v[0]===saved.color));walk=saved.walk}
      root.hidden=false;show();frame(last=performance.now())
    },
    key(e){
      if(e.target.matches('select')&&e.code!=='Escape')return
    const b={ArrowLeft:'prev',ArrowRight:'next',Escape:'garageBack',KeyR:'resetView',KeyC:walk?'vehiclesTab':'crewTab'}[e.code]
      if(b){e.preventDefault();if(!e.repeat)$(b).click()}
      if(e.code==='Enter'&&!root.contains(document.activeElement)){e.preventDefault();$('takeRide').click()}
    }
  }
}
