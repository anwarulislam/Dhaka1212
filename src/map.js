import { legalWaypoint, edges, route, district, dist } from './routes.js'
import {bank} from './shoreline.js'
import { teas, track } from './story.js'

const GOLD='#ffba57', ORANGE='#ff592c', INK='#06171b', WHITE='#fff9eb', COOL='#8cdedb'
const TAU=2*Math.PI
const pois=[...teas.map(p=>({...p,kind:'tea'})),{...track[0],kind:'race'},{x:75,z:164,kind:'boat'},{x:-87,z:-57,kind:'vault'}]
const font=(size,weight=700)=>weight+' '+size+'px "Barlow Condensed","Arial Narrow",sans-serif'
const imageScale=2.4

function line(c,pts,col,width=1) {
  c.beginPath()
  pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y))
  c.lineWidth=width;c.strokeStyle=col;c.stroke()
}
function shape(c,pts,col,edge,width=1) {
  c.beginPath()
  pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y))
  c.closePath();c.fillStyle=col;c.fill()
  if(edge){c.lineWidth=width;c.strokeStyle=edge;c.stroke()}
}
function dot(c,x,y,r,col,edge,width=1) {
  c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=col;c.fill()
  if(edge){c.lineWidth=width;c.strokeStyle=edge;c.stroke()}
}
function label(c,text,x,y,size,color,align='left',width=600) {
  c.font=font(size);c.textAlign=align;c.textBaseline='middle';c.fillStyle=color
  c.fillText(text,x,y,width)
}

// The same north-up street atlas feeds both maps. Only routes, markers and
// the camera transform need to be painted again as the player moves.
let baseMap
function atlas() {
  if(baseMap)return baseMap
  const cv=document.createElement('canvas')
  cv.width=2040;cv.height=2448
  const c=cv.getContext('2d')
  c.translate(cv.width/2,cv.height/2);c.scale(imageScale,imageScale)
  let seed=202
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const box=(x,z,w,d,col)=>{c.fillStyle=col;c.fillRect(x,z,w,d)}
  const sea='#123a45',land='#193337'
  box(-430,-511,860,1022,sea)
  for(let j=0;j<3100;j++) {
    const x=rand()*860-430,z=rand()*340+171
    box(x,z,2+rand()*9,.48,'#6ec1c323')
  }
  // Shoals and islands on the estuary.
  for(let i=0;i<16;i++){
    const x=(i%2?1:-1)*(203+rand()*207),z=201+rand()*184
    const coast=Array.from({length:23},(_,j)=>{
      const a=j/23*TAU,r=rand()*11+21
      return [x+r*Math.cos(a),z+.5*r*Math.sin(a)]
    })
    shape(c,coast,'#223c37','#527e744f',2.7)
  }
  const city=[[-430,-511],[430,-511],[430,105],[371,135],[302,119],[251,129],[216,161],
    [183,171],[97,171],[97,177],[82,177],[82,196],[71,196],[71,178],[66,178],[66,171],
    [-69,171],[-69,180],[-77,180],[-77,195],[-85,195],[-85,179],[-91,179],[-91,171],[-187,171],
    [-211,162],[-259,174],[-290,161],[-334,185],[-382,139],[-430,153]]
  shape(c,city,land,'#4f7f785e',4)
  c.save();c.clip()
  for(let ix=-6;ix<6;ix++)for(let iz=-7;iz<3;iz++){
    const x=ix*80,z=iz*80
    const main=x>=-160&&x<160&&z>=-160&&z<160
    box(x+2,z+2,76,76,'#213b3e')
    if(main&&z>=0){
      // The old city has a denser grain of plots and enclosed courtyards.
      for(let i=0;i<8;i++)for(let j=0;j<10;j++){
        const row=j*6.4,col=i*8
        box(x+col+8,z+row+8,5+rand()*2.1,3+rand()*2.8,rand()>.6?'#475654':'#384b47')
      }
      if(z===0){
        c.save();c.translate(x+40,z+40);c.rotate(-.12)
        box(-13,-12,26,24,'#254643');box(-10,-10,20,9,'#5f6b60')
        for(let i=0;i<12;i++)dot(c,rand()*20-10,rand()*10,2+rand()*2,'#3a664c')
        c.restore()
      }
      continue
    }
    if(main&&x===80&&z===-160){
      box(x+6,z+6,68,68,'#2e5042')
      for(let k=0;k<60;k++)dot(c,x+9+rand()*60,z+8+rand()*63,3+rand()*3,'#476c496e')
      dot(c,x+40,z+40,26,'#355d46','#71967d',3)
      dot(c,x+40,z+40,22,'#426f4f','#7b9879',.7)
      box(x+38,z+31,4,18,'#b0a477')
      continue
    }
    for(let i=0;i<5;i++)for(let j=0;j<5;j++) {
      const ex=x+3+i*14.9+rand()*1.8,ey=z+3+j*14.9+rand()*1.8
      const shade=rand()
      const col=main?shade<.11?'#27504a':shade<.47?'#30494a':'#364e4d'
        :shade<.49?'#294245':'#2c4344'
      box(ex,ey,11+rand()*2,11+rand()*2,col)
      if(main&&rand()<.5)box(ex+1,ey+1,7,7,'#1e383957')
    }
  }
  // Parcel boundaries inside blocks are deliberately thin, unlike drivable roads.
  for(let j=-6;j<=6;j++){
    box(j*80-1,-511,1.2,830,'#5f777955');box(-430,j*80-1,860,1.2,'#5f777955')
  }
  for(const x of [-139,-53,19,99]){
    box(x,-222,40,36,'#294346')
    for(let k=0;k<5;k++)box(x+k*7,-222,5,36,'#415652')
  }
  c.restore()
  // Draw the two basins from the same shoreline as the drivable surface.
  const coast=bank.map(p=>[p.x,p.z])
  line(c,coast,'#244338',48)
  for(const [x,z] of coast){
    for(let i=0;i<8;i++)dot(c,x+(rand()-.5)*49,z+(rand()-.5)*46,rand()*4+1,i%2?'#406948':'#305844')
  }
  shape(c,coast,'#194b57','#628988',14)
  c.save();c.clip()
  shape(c,coast,'#164452','#275661',26)
  for(let i=0;i<900;i++)box(160+rand()*211,-140+rand()*245,rand()*8+.75,.44,'#93d7ce21')
  c.restore()
  const island=[[-442,341],[-313,335],[-241,304],[-184,311],[-161,295],[-114,312],[-75,317],
    [-28,313],[3,312],[73,308],[108,297],[147,288],[169,293],[189,317],[204,334],[195,369],
    [156,394],[112,401],[46,432],[-13,418],[-56,438],[-171,387],[-244,409],[-337,402],[-436,451]]
  shape(c,island,'#244338','#4f7f785e',4)
  c.save();c.clip()
  for(let j=0;j<860;j++){
    const x=-99-rand()*301,z=290+rand()*151
    dot(c,x,z,rand()*6+1,j%2?'#42734d83':'#28543979')
  }
  for(let j=0;j<11;j++)for(let k=0;k<6;k++)box(-98+j*18,302+k*22,16.4,20.4,rand()<.5?'#385443':'#415b45')
  shape(c,[[96,277],[214,277],[214,409],[87,409],[119,373],[132,331]],'#665f45')
  for(let j=0;j<12;j++)box(-84+j*16,352,10,8,'#5d6e61')
  c.restore()
  // Render the street casings as a single pass to keep intersections open.
  c.lineCap='round';c.lineJoin='round'
  for(const [width,col] of [[19.5,'#0b2226'],[16.2,'#91a7a1'],[14.7,'#688180']]){
    c.beginPath()
    for(const {start,end} of edges){c.moveTo(start.x,start.z);c.lineTo(end.x,end.z)}
    c.lineWidth=width;c.strokeStyle=col;c.stroke()
  }
  c.setLineDash([3,3.7])
  for(const {start,end} of edges)line(c,[[start.x,start.z],[end.x,end.z]],'#cad7c743',.73)
  c.setLineDash([])
  for(const z of [211,291])for(const side of [-1,1])box(side*9-1.51,z-2.1,3.02,4.2,'#a4b8ae')
  for(let j=-9;j<=9;j++){
    line(c,[[j*50,-511],[j*50,511]],'#bbefeb11',.37)
    line(c,[[-430,j*50],[430,j*50]],'#bbefeb11',.37)
  }
  baseMap=cv
  return cv
}

function base(c,x,y,scale,yaw,center) {
  const a=atlas()
  c.save()
  c.translate(x,y);c.rotate(yaw);c.scale(scale,scale)
  c.translate(-center.x,-center.z)
  c.drawImage(a,-a.width/(imageScale*2),-a.height/(imageScale*2),a.width/imageScale,a.height/imageScale)
  c.restore()
  const cs=Math.cos(yaw)*scale,sn=Math.sin(yaw)*scale
  return p=>[x+(p.x-center.x)*cs-(p.z-center.z)*sn,y+(p.z-center.z)*cs+(p.x-center.x)*sn]
}

export function symbol(c,type,x,y,size) {
  c.save();c.translate(x,y);c.scale(size,size);c.lineCap='round';c.lineJoin='round'
  const border=INK
  if(type==='target') {
    shape(c,[[0,-17],[17,0],[0,17],[-17,0]],GOLD,border,4)
    shape(c,[[0,-10],[10,0],[0,10],[-10,0]],GOLD,WHITE,2)
    dot(c,0,0,3,INK)
  }else if(type==='parked'){
    c.fillStyle=border;c.beginPath();c.roundRect(-12,-13,24,26,6);c.fill()
    c.lineWidth=2;c.strokeStyle='#c4d7ca';c.stroke()
    c.font='bold 20px Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=WHITE;c.fillText('P',0,1)
  }else if(type==='tea'){
    dot(c,0,0,17,COOL,border,3)
    c.beginPath();c.arc(6,0,4,0,TAU);c.strokeStyle=INK;c.lineWidth=2.5;c.stroke()
    c.beginPath();c.arc(-1,-2,7.3,0,Math.PI);c.fillStyle=INK;c.fill()
    line(c,[[-8,7],[6,7]],INK,2)
    for(const i of [-4,0,4])line(c,[[i,-5],[i-1,-6],[i,-8]],INK,1.5)
  }else if(type==='boat'){
    dot(c,0,0,17,COOL,border,3)
    shape(c,[[-11,-2],[11,-2],[6,5],[-6,5]],INK)
    line(c,[[-6,-3],[-2,-9],[4,-9],[6,-3]],INK,2.5)
    line(c,[[-9,8],[9,8]],INK,2.3)
  }else if(type==='vault'){
    dot(c,0,0,17,GOLD,border,3)
    c.strokeStyle=INK;c.lineWidth=2.6;c.strokeRect(-9,-8,18,16)
    dot(c,-1,0,4,INK)
  }else if(type==='race'){
    dot(c,0,0,17,WHITE,border,3)
    line(c,[[-7,9],[-7,-8]],INK,2.2)
    for(let i=0;i<4;i++)for(let j=0;j<3;j++)if((i+j)%2===0){c.fillStyle=INK;c.fillRect(i*4-7,j*4-8,4,4)}
  }else if(type==='police'){
    dot(c,0,0,17,'#ff424636')
    dot(c,0,0,11,'#39abfd',INK,3)
    c.fillStyle='#fc4b39';c.beginPath();c.arc(0,0,10,Math.PI/2,Math.PI*1.5);c.fill()
    dot(c,0,0,3,WHITE)
  }else if(type==='closed'){
    dot(c,0,0,15,'#f65037',INK,3)
    line(c,[[-8,0],[8,0]],WHITE,4.3)
  }else if(type==='flood'){
    dot(c,0,0,15,'#53b6e8',INK,3)
    for(const v of [-3,3])line(c,[[-9,v],[-5,v-2],[0,v],[5,v-2],[9,v]],INK,2.5)
  }else if(type==='hero'){
    shape(c,[[0,-21],[15,15],[0,9],[-15,15]],WHITE,INK,4.3)
  }
  c.restore()
}

function markers(c,project,g,target,path,mini) {
  const size=mini?1.26:1, [px,py]=project(g.pos)
  c.save()
  c.lineJoin='round';c.lineCap='round'
  const forward=mini?0:-g.yaw
  const reach=mini?128:72
  const view=c.createRadialGradient(px,py,0,px,py,reach)
  view.addColorStop(0,'#fffde9be');view.addColorStop(1,'#fffde900')
  c.beginPath();c.moveTo(px,py);c.arc(px,py,reach,forward-Math.PI/2-.645,forward-Math.PI/2+.645)
  c.closePath();c.fillStyle=view;c.fill()
  if(path?.length>1) {
    const points=path.map(project)
    points[0]=[px,py]
    line(c,points,'#26251dcb',mini?18:12)
    line(c,points,GOLD,mini?11:7)
    line(c,points,'#ffdc92',mini?3:2)
  }
  const icons=[]
  for(const stop of g.closed||[])icons.push({...stop,kind:stop.kind==='Flood'?'flood':'closed'})
  icons.push(...pois)
  const occupied=[]
  for(const p of icons)occupied.push(project(p))
  if(target)occupied.push(project(target))
  for(const car of g.traffic?.parked||[]) {
    let [x,y]=project(car.pos)
    const d=Math.hypot(x-px,y-py)
    if(mini&&d>4&&d<49){
      const tx=px+49*(x-px)/d,ty=py+49*(y-py)/d
      line(c,[[x,y],[tx,ty]],'#dae8dbad',2.5)
      x=tx;y=ty
    }else if(d<19)continue
    if(occupied.some(([a,b])=>(a-x)**2+(b-y)**2<(mini?30:21)**2))continue
    symbol(c,'parked',x,y,mini?1.04:.78)
    occupied.push([x,y])
  }
  for(const p of icons) {
    const [x,y]=project(p)
    if(target&&dist(p,target)<9)continue
    symbol(c,p.kind,x,y,size)
  }
  for(const cop of g.traffic?.cops||[])if(cop.active)symbol(c,'police',...project(cop.pos),size)
  if(target) {
    let [x,y]=project(target)
    if(mini) {
      const d=Math.hypot(x-px,y-py)
      const north=d>0&&((x-px)*Math.sin(g.yaw)-(y-py)*Math.cos(g.yaw))/d>.955
      const limit=north?144:187
      if(d>limit){x=px+(x-px)*limit/d;y=py+(y-py)*limit/d}
    }
    if(Math.hypot(x-px,y-py)<(mini?42:27)) {
      dot(c,x,y,mini?41:25,'#ffb4403b',GOLD,mini?6:4)
    }else symbol(c,'target',x,y,mini?1.52:1.12)
  }
  c.translate(px,py);c.rotate(forward)
  symbol(c,'hero',0,0,mini?1.62:1)
  c.restore()
}

export function drawMini(canvas,g) {
  const c=canvas.getContext('2d')
  c.save()
  c.scale(canvas.width/440,canvas.height/440)
  c.clearRect(0,0,440,440)
  c.beginPath();c.arc(220,220,220,0,TAU);c.clip()
  const projection=base(c,220,220,220/94,g.yaw,g.pos)
  const rim=c.createRadialGradient(220,220,110,220,220,220)
  rim.addColorStop(0,'#00181a00');rim.addColorStop(1,'#01131496')
  c.fillStyle=rim;c.fillRect(0,0,440,440)
  const path=g.target?(g.path?.length?g.path:route(g.pos,g.target,g.closed)):null
  markers(c,projection,g,g.target,path,true)
  const nx=220+Math.sin(g.yaw)*194,ny=220-Math.cos(g.yaw)*194
  dot(c,nx,ny,21,INK,WHITE,2.5)
  label(c,'N',nx,ny+1,32,WHITE,'center')
  c.restore()
}

const panel=955, mag=1.276, centerX=398, centerY=379
const layout=[
  ['Gazipur',0,-265,'center'],['Gulshan',-200,-118,'right'],
  ['Banani',-40,-131,'center'],['Mirpur',200,-143,'left'],
  ['Farmgate',-200,-13,'right'],['Old Dhaka',-191,61,'right'],
  ['Hatirjheel',260,36,'center'],['Sadarghat',200,142,'left'],
  ['Padma Bridge',33,245,'left'],['Sundarbans',-143,304,'center'],
  ['Padma Village',0,304,'center'],['Cox’s Bazar',143,304,'center']
]
function names(c,project,g) {
  const current=district(g.pos)
  for(const [name,x,z,align] of layout){
    const [u,v]=project({x,z})
    const sel=name===current
    if(Math.abs(x)===200||x===-191){
      const s=Math.sign(x)
      line(c,[[u-s*11,v],[u-s*31,v],[u-s*43,v+6]],'#b9d8d2b0',1.6)
      dot(c,u-s*43,v+6,2.4,'#d8e8df')
    }
    c.save()
    c.shadowBlur=4;c.shadowColor='#041215';c.shadowOffsetY=2
    label(c,name.toUpperCase(),u,v,name==='Banani'?24:sel?32:28,sel?GOLD:'#d2dfd8',align,name==='Banani'?67:x< -180?130:174)
    c.restore()
  }
}

function legend(c,g,target,path) {
  const x=panel+38
  const length=path?.reduce((sum,p,i)=>i?sum+dist(p,path[i-1]):0,0)
  c.fillStyle='#071b20';c.fillRect(panel,0,1350-panel,890)
  c.fillStyle=ORANGE;c.fillRect(panel,0,5,890)
  label(c,'CURRENT DISTRICT',x,64,25,'#9ab7b7')
  label(c,g.onBoat?'BURIGANGA':district(g.pos).toUpperCase(),x,121,53,WHITE,'left',313)
  line(c,[[x,177],[1310,177]],'#355256',2)
  label(c,g.race?'RACE ROUTE':g.story||g.onBoat||g.heist?.active?'MISSION ROUTE':'WAYPOINT',x,225,25,GOLD)
  if(target) {
    symbol(c,'target',x+19,281,1.05)
    label(c,g.onBoat?'Delivery gate':district(target),x+55,281,35,WHITE,'left',264)
    label(c,Math.round(length||0)+' m',x+55,330,34,'#b7ced0')
  }else label(c,'No active route',x,283,35,'#b7ced0')
  line(c,[[x,379],[1310,379]],'#355256',2)
  const key=[['hero','Your location'],['tea','Tea shop'],['race','Street race'],['parked','Parked vehicle'],
    ['boat','Speedboat run'],['vault','Kazi heist'],['closed','Hartal blockade'],['flood','Flooded road'],['police','Police pursuit']]
  key.forEach(([icon,text],i)=>{
    const y=418+i*53
    symbol(c,icon,x+22,y,icon==='hero'?1:1.04)
    label(c,text,x+64,y,31,'#e7eee8')
  })
}

function full(c,g,target,{x,z,scale}) {
  c.save()
  c.fillStyle=INK;c.fillRect(0,0,1350,890)
  const p=base(c,x,z,scale,0,{x:0,z:0})
  const path=target?(g.onBoat?[g.pos,target]:route(g.pos,target,g.closed)):[]
  names(c,p,g)
  markers(c,p,g,target,path,false)
  const fade=c.createLinearGradient(0,0,panel,0)
  fade.addColorStop(0,'#03141693');fade.addColorStop(.15,'#05161900');fade.addColorStop(.87,'#05161900');fade.addColorStop(1,'#0516197a')
  c.fillStyle=fade;c.fillRect(0,0,panel,890)
  c.lineJoin='round'
  dot(c,65,78,35,INK,'#cadaac66',1.8)
  shape(c,[[65,47],[78,98],[65,89],[52,98]],WHITE,INK,2)
  shape(c,[[65,47],[65,89],[52,98]],ORANGE)
  label(c,'N',65,26,26,WHITE,'center')
  line(c,[[47,838],[47,848],[47+scale*50,848],[47+scale*50,838]],WHITE,2.6)
  label(c,'50 m',47+scale*25,819,24,WHITE,'center')
  legend(c,g,target,path)
  c.restore()
}

// CSS object-fit can letterbox either dimension. Undo it before converting
// pointer coordinates to metres, even when the map dialog is height limited.
function pixelPosition(canvas,event) {
  const rect=canvas.getBoundingClientRect()
  const scale=Math.min(rect.width/canvas.width,rect.height/canvas.height)
  return {
    x:(event.clientX-rect.left-rect.width/2)/scale+canvas.width/2,
    y:(event.clientY-rect.top-rect.height/2)/scale+canvas.height/2
  }
}

export function drawMap(canvas,infoElement,g) {
  const c=canvas.getContext('2d')
  const locked=!!(g.story||g.race||g.onBoat||g.heist?.active)
  const view={x:centerX,z:centerY,scale:mag}
  let drag,ignoreClick
  function clampView(){
    view.x=Math.min(306*view.scale+8,Math.max(panel-437*view.scale,view.x))
    view.z=Math.min(304*view.scale,Math.max(890-411*view.scale,view.z))
  }
  function draw(){
    const target=locked?g.target:g.waypoint
    full(c,g,target,view)
    const objective=g.objective||g.beat?.task||(g.race?'Pass the next race checkpoint.':'')
    if(locked)infoElement.textContent=(objective||(target?'Head to '+district(target)+'.':'Follow the current objective.'))+'   ·   Press M to return.'
    else infoElement.textContent=(target?'Select a new destination or click the marker to clear.':'Click a road to set a waypoint.')+'   ·   Scroll to zoom   ·   Drag to pan'
  }
  canvas.style.cursor=locked?'default':'crosshair'
  canvas.onwheel=event=>{
    const p=pixelPosition(canvas,event)
    if(p.x>=panel)return
    event.preventDefault()
    const scale=Math.max(mag,Math.min(mag*3.7,view.scale*Math.exp(-event.deltaY*.0021)))
    const f=scale/view.scale
    view.x=p.x+(view.x-p.x)*f;view.z=p.y+(view.z-p.y)*f;view.scale=scale
    if(scale===mag){view.x=centerX;view.z=centerY}
    else clampView()
    draw()
  }
  canvas.onpointerdown=event=>{
    ignoreClick=false
    const p=pixelPosition(canvas,event)
    if(p.x>=panel||view.scale===mag)return
    drag=p;canvas.setPointerCapture(event.pointerId)
  }
  canvas.onpointermove=event=>{
    if(!drag)return
    const p=pixelPosition(canvas,event)
    if(!ignoreClick&&Math.hypot(p.x-drag.x,p.y-drag.y)<4)return
    ignoreClick=true
    view.x+=p.x-drag.x;view.z+=p.y-drag.y
    drag=p;clampView();draw()
  }
  canvas.onlostpointercapture=()=>drag=null
  canvas.onclick=event=>{
    if(locked||ignoreClick)return
    const {x,y}=pixelPosition(canvas,event)
    if(x<0||x>=panel||y<0||y>890)return
    const pos={x:(x-view.x)/view.scale,z:(y-view.z)/view.scale}
    const near=legalWaypoint(pos,g.closed)
    g.waypoint=g.waypoint&&dist(pos,g.waypoint)<29/view.scale?null:near
    g.pathTime=0
    draw()
  }
  canvas.oncontextmenu=event=>{
    event.preventDefault()
    if(!locked){g.waypoint=null;g.pathTime=0;draw()}
  }
  draw()
}
