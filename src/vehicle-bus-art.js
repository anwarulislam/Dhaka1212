import {busBoard,lines} from './dhaka-lines.js'
import * as T from 'three'
import {ahead,complete,rush,underway} from './build-ahead.js'

// Hand drawn fleet schemes. A single atlas covers both flanks and every
// board on a bus. Direction is baked into the text, never a flipped decal.
const schemes={
  shuttle:['#005379','#ecd594','#4cbaac','#e7f6ef'],
  feeder:['#096455','#ffa64b','#abd1bc','#ffffff'],
  raida:['#126348','#fbd43f','#cf3825','#ece8ce'],
  balaka:['#b82b20','#fa912d','#782b2a','#f3ecd7'],
  bihanga:['#1d7041','#e9e9d2','#94b740','#103c2a'],
  victor:['#b62c31','#193c89','#f1e9d4','#ebbc50'],
  brtc:['#b91e26','#136747','#eee5ce','#1a382d']
}
const paper='#f3edcf',charcoal='#171f26'
const fallback=busBoard(lines[0])
const string=v=>(Array.isArray(v)?v.join('  •  '):String(v??'')).trim()
export function boardText(service=fallback){
  const {id,name,bn,from,to,fromBn,toBn,via,viaBn}=service
  const operator=string(id).split(/[-_:]/)[0].toLowerCase()
  const [base,accent,band,ink]=schemes[operator]||schemes.raida
  const paint=Number.isInteger(service.paint)?service.paint:parseInt(base.slice(1),16)
  return {operator,base,accent,band,ink,paint,name:string(name).toUpperCase(),bn:string(bn)||string(name),
    english:string(from).toUpperCase()+'   →   '+string(to).toUpperCase(),
    bangla:(string(fromBn)||string(from))+'   →   '+(string(toBn)||string(to)),
    via:string(via).toUpperCase(),viaBn:string(viaBn)||string(via),destination:string(toBn)||string(to)}
}

function* draw(c,route){
  const {operator,base,accent,band,bn,name,english,bangla,via,viaBn}=route
  const pale=operator==='balaka',government=operator==='brtc',victor=operator==='victor'
  let seed=17531
  for(const ch of name)seed=(seed*53+ch.charCodeAt(0))%2147483647
  const rand=()=>(seed=seed*16807%2147483647)/2147483647
  const rect=(x,y,w,h,fill)=>{c.fillStyle=fill;c.fillRect(x,y,w,h)}
  const path=(fill,points)=>{
    c.beginPath();for(const [x,y] of points)c.lineTo(x,y)
    c.closePath();c.fillStyle=fill;c.fill()
  }
  const label=(value,x,y,size,width,fill,stroke,weight=900)=>{
    c.font=weight+' '+size+'px "Noto Sans Bengali", "Barlow Condensed", Arial, sans-serif'
    c.textAlign='center';c.textBaseline='middle';c.lineJoin='round'
    if(stroke){
      c.lineWidth=Math.max(2,size*.095);c.strokeStyle=stroke;c.strokeText(value,x,y,width)
    }
    c.fillStyle=fill;c.fillText(value,x,y,width)
  }
  function frame(x,y,w,h,bg,rim){
    rect(x,y,w,h,charcoal);rect(x+4,y+4,w-8,h-8,rim);rect(x+7,y+7,w-14,h-14,bg)
    for(const a of [8,w-8])for(const b of [8,h-8]){
      rect(x+a-3,y+b-3,6,6,'#191d1f');rect(x+a-2,y+b-2,4,4,'#98958a')
    }
  }
  rect(0,0,1536,768,base)
  // The flank has no pause. Browsers smooth its scratches together with its
  // curved bands, and a frame's end in between gives them other edges.
  // Beltline, brush strokes and route-specific sweeping colour bands.
  rect(0,0,1536,260,pale?paper:base)
  c.save();c.beginPath();c.rect(0,0,1536,260);c.clip()
  if(government){
    rect(0,108,1536,57,accent);rect(0,102,1536,5,paper);rect(0,165,1536,5,paper)
  }else if(victor||pale){
    for(const [y,h,fill] of [[0,77,accent],[80,19,band],[104,6,accent]]){
      path(fill,[[-20,21+y],[370,21+y],[620,124+y],[1055,124+y],[1359,35+y],[1540,35+y],
        [1540,35+y+h],[1362,35+y+h],[1066,124+y+h],[616,124+y+h],[366,21+y+h],[-20,21+y+h]])
    }
  }else{
    const wave=x=>128+65*Math.sin(x*.0041-.89)+41*Math.cos(x*.00816+.36)
    for(const [offset,h,fill] of [[-48,32,accent],[-12,19,paper],[10,47,band],[62,7,paper]]){
      const row=Array.from({length:65},(_,i)=>[i*24,wave(i*24)+offset])
      path(fill,[...row,...row.reverse().map(([x,y])=>[x,y+h])])
    }
  }
  if(operator==='bihanga'||operator==='balaka'){
    for(const s of [-1,1])for(let j=0;j<4;j++){
      const x=768+s*320,y=70+j*17
      path(operator==='bihanga'?paper:base,[[x,y],[x+s*(176-30*j),y-37],[x+s*(132-29*j),y-11],[x,y+9]])
    }
  }
  c.save();c.translate(768,85);c.transform(1,-.017,-.097,1,0,0)
  label(bn,5,8,117,684,'#181511','#27180b')
  label(bn,0,0,117,684,pale?'#ab2520':paper,pale?paper:charcoal)
  c.restore()
  const service=name+(operator==='balaka'?'   BUS  SERVICE':operator==='brtc'?'   CITY  SERVICE':'   PARIBAHAN')
  label(service,768,164,45,665,'#fff8df',charcoal)
  rect(0,216,1536,44,'#22332e')
  for(let i=0;i<13;i++)rect(i*129,222,87,4,i%2?'#dd563b':'#f2b95a')
  // Sun-faded paint, soot, patched metal, long scrape marks and bolt runs.
  const fade=c.createLinearGradient(0,0,0,258)
  for(const [at,col] of [[0,'#23180e6c'],[.21,'#f6e6b115'],[.52,'#fffce007'],[1,'#392718c4']])fade.addColorStop(at,col)
  rect(0,0,1536,260,fade)
  for(let j=0;j<12;j++){
    const x=50+j*131
    rect(x,0,2,260,'#3f251f6b');rect(x+2,0,2,260,'#ffffde39')
    for(let i=0;i<17;i++){
      const y=8+i*15
      rect(x-4,y,3,3,'#351c16ae');rect(x-4,y,2,1,'#fff8dcc7')
    }
  }
  for(let j=0;j<92;j++){
    const x=rand()*1536,y=rand()*260
    rect(x,y,1+rand()*4,10+rand()*114,'#52270827')
    if(y>127||x<360||x>1170)rect(x,y,6+39*rand(),4+8*rand(),'#a3795145')
  }
  for(let j=0;j<176;j++){
    const x=rand()*1536,y=rand()**.36*260,w=7+rand()**3*186
    for(let i=0;i<12;i++)if(rand()<.86){
      const h=rand()*2.2,xx=x+i*w/12,yy=y-i*.21+rand()*.83
      rect(xx,yy,w/12+1,h+1.7,'#4226209e')
      rect(xx,yy,w/12+1,h,rand()>.6?'#d0c6acbd':'#a87a53ac')
    }
  }
  for(let i=0;i<5600;i++){
    rect(rand()*1536,rand()*260,rand()*6,rand()*2,rand()>.37?'#15111147':'#ead9ae56')
  }
  c.restore()
  yield true

  // Front name box, windscreen route strip, rear destination and cab board.
  frame(0,266,1536,82,pale?paper:base,accent)
  label(bangla,766,301,43,1492,pale?base:paper)
  label(english,766,333,21,1408,pale?charcoal:'#f3d774')
  yield true
  frame(0,353,764,144,government?base:paper,government?paper:accent)
  label(bn,382,416,77,691,government?paper:base)
  label(name,382,470,34,708,government?paper:charcoal)
  yield true
  frame(770,353,766,144,'#172b2b',accent)
  label(bangla,1153,404,59,717,'#ffebbd')
  label(english,1153,463,38,707,'#ffd355')
  yield true
  frame(0,503,764,134,base,accent)
  label(bn,382,561,67,703,paper,charcoal)
  label(name,382,609,30,700,paper)
  yield true
  frame(770,503,766,134,'#ebd395','#803d21')
  label(viaBn||bangla,1154,552,55,720,'#631621')
  label(via||english,1154,603,36,712,'#202923')
  yield true
  frame(0,643,240,125,'#104534','#a5cab0')
  const digits=String(Math.floor(rand()*9000)+1000).replace(/\d/g,s=>'০১২৩৪৫৬৭৮৯'[s])
  label('ঢাকা মেট্রো-ব',120,682,36,206,paper)
  label('১৪-'+digits,120,735,56,210,paper)
  yield true
  frame(246,643,570,125,'#eab441','#8d2527')
  label('নিরাপদ দূরত্ব বজায় রাখুন',531,687,48,527,'#481612')
  label('KEEP  A  SAFE  DISTANCE',531,735,33,500,charcoal)
  yield true
  frame(822,643,354,125,'#2f3528','#ced6a3')
  label(route.destination,999,690,45,321,'#ffdc4c')
  label('গন্তব্য   •   DESTINATION',999,736,22,324,paper)
  yield true
  frame(1182,643,354,125,'#f0e8d2','#11413b')
  label('মহিলা ও শিশু',1359,687,44,326,'#8d2b32')
  label('RESERVED SEATS',1359,735,28,313,'#0a4542')
}

const sheets=new Map()
function materialFor(route){
  const key=JSON.stringify(route)
  if(!sheets.has(key)&&!rush('livery '+key))complete(sheet(key,route))
  return sheets.get(key)
}
// Paint a line's boards a little per frame before its bus is shown. True once
// they are finished, or when there is no better moment to wait for. The browser
// replays every stroke when a frame ends, so one line costs about 18 ms whole
// and only one step of it goes into a frame.
export function prepareLivery(service){
  const route=boardText(service),key=JSON.stringify(route)
  if(sheets.has(key)||!underway())return true
  ahead('livery '+key,()=>sheet(key,route))
  return false
}
function* sheet(key,route){
  const canvas=document.createElement('canvas')
  canvas.width=1536;canvas.height=768
  const c=canvas.getContext('2d')
  yield* draw(c,route)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  // Canvas text is rasterised once. Repaint only if Vite hasn't finished
  // loading the bundled Bengali face during the traffic warmup.
  if(document.fonts?.check&&!document.fonts.check('900 60px "Noto Sans Bengali"','ঢাকা')){
    document.fonts.load('900 60px "Noto Sans Bengali"','ঢাকা').then(()=>{
      complete(draw(c,route));map.needsUpdate=true
    }).catch(()=>{})
  }
  const mat=new T.MeshStandardMaterial({map,roughness:.67,metalness:.094,side:T.FrontSide,
    emissiveMap:map,emissive:0xffffff,emissiveIntensity:.21})
  mat.name=route.name+' • '+route.english
  sheets.set(key,mat)
}

// An indexed patch for each panel with one common material. The side skirt
// follows each wheel cut-out, including the short vertical ends of the arch.
let panelGeo
function geometry(){
  if(panelGeo)return panelGeo
  const pos=[],uv=[],indices=[]
  const strip=(tile,rows,reverse=false)=>{
    const [x,y,w,h]=tile
    let first=true
    for(const [u,bottom,top,start=0] of rows){
      const j=pos.length/3
      pos.push(...bottom,...top)
      const q=(x+1+u*(w-2))/1536
      uv.push(q,1-(y+h-1-start*(h-2))/768,q,1-(y+1)/768)
      if(!first){
        if(reverse)indices.push(j-2,j-1,j,j,j-1,j+1)
        else indices.push(j-2,j,j-1,j,j+1,j-1)
      }
      first=false
    }
  }
  const panel=(tile,x,y,z,w,h,s=1,side=false)=>{
    const pos=(u,v)=>side?[x,y+v*h,z-u*w*s]:[x+u*w*s,y+v*h,z]
    strip(tile,[[0,pos(-.5,-.5),pos(-.5,.5)],[1,pos(.5,-.5),pos(.5,.5)]])
  }
  const logo=[0,353,764,144],route=[770,353,766,144],plate=[0,643,240,125],via=[770,503,766,134]
  for(const s of [-1,1]){
    const rows=[]
    for(const [z,low] of archProfile){
      const y=Math.max(.335,low)
      rows.push([.5-s*z/6.98,[1.214*s,y,z],[1.214*s,1.529,z],(y-.335)/1.194])
    }
    strip([0,0,1536,260],s<0?rows:rows.reverse())
    panel([0,266,1536,82],1.204*s,2.832,0,8.89,.351,s,true)
    panel(plate,0,.696,4.854*s,.427,.222,s)
  }
  panel(logo,0,2.837,-4.781,2.13,.383,-1)
  panel(route,0,1.252,-4.814,2.09,.319,-1)
  // Give each glazed placard a separate, outward-wound face for each
  // reader. Backface culling keeps the two faces from fighting in depth.
  for(const side of [-1,1]){
    panel(via,-.553,2.451,-4.831,.995,.174,side)
    panel([822,643,354,125],-.846,1.599,-4.825,.427,.167,side)
  }
  panel([0,503,764,134],0,2.832,4.781,2.102,.371)
  panel(route,-.197,1.327,4.815,1.887,.311)
  panel([246,643,570,125],-.215,2.42,4.813,1.431,.286)
  panel(route,-.215,2.42,4.813,1.431,.286,-1)
  panel([1182,643,354,125],.699,2.518,-3.519,.734,.236)
  panel(via,0,2.712,-3.498,1.403,.233)
  panelGeo=new T.BufferGeometry()
  panelGeo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  panelGeo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  panelGeo.setIndex(indices);panelGeo.computeVertexNormals()
  return panelGeo
}
export const axles=[-2.84,2.762]
export const archProfile=[[-3.49,.333]]
for(const z of axles){
  archProfile.push([z-.563,.333])
  for(let i=0;i<=18;i++){
    const a=i*Math.PI/18
    archProfile.push([z-.558*Math.cos(a),.506+.558*Math.sin(a)])
  }
  archProfile.push([z+.563,.333])
}
archProfile.push([3.49,.333])

export function makeLivery(parent,paint){
  let boards,key
  return service=>{
    const route=boardText(service),next=JSON.stringify(route)
    if(next===key)return boards
    key=next
    const mat=materialFor(route)
    if(boards)boards.material=mat
    else{
      boards=new T.Mesh(geometry(),mat)
      boards.name='Bilingual route boards and hand-painted skirt'
      boards.receiveShadow=true;parent.add(boards)
    }
    paint(route.paint)
    return boards
  }
}
