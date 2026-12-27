// Everything on the walls of DUCSU Bhaban that is painted or printed. Drawn
// here from code: the mosaic is our own simplified picture of the sunburst,
// the white frames and the hands with letters that can be seen beside the
// door. Its artist is not known to us.
import * as T from 'three'
import * as plan from './ducsu-plan.js'
import {texts} from './ducsu-panels.js'

const {sin,cos,PI,floor,min}=Math
export const face='"Noto Sans Bengali Variable","Noto Sans Bengali","DM Sans Variable",sans-serif'
const noise=n=>{const x=sin(n*127.1+311.7)*43758.5453;return x-floor(x)}
export function paper(w,h){
  const c=document.createElement('canvas');c.width=w;c.height=h
  return [c,c.getContext('2d')]
}
// Break a text into lines no wider than `width` and write them.
export function write(ctx,text,x,y,width,size,{weight=500,color='#1d2422',lead=1.42,align='left',lines=99}={}){
  ctx.font=weight+' '+size+'px '+face;ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='alphabetic'
  let row='',n=0
  const put=()=>{if(n<lines){ctx.fillText(row,x,y+n*size*lead,width)}n++}
  for(const word of String(text).split(' ')){
    const next=row?row+' '+word:word
    if(ctx.measureText(next).width>width&&row){put();row=word}else row=next
  }
  if(row)put()
  return y+n*size*lead
}
// A lit picture. Disposal goes through the landmark chunk, see landmark-kit.
export function hang(parent,canvas,w,h,{u,y,v,yaw=0},glow=.3){
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,roughness:.86,emissive:0xffffff,emissiveMap:map,emissiveIntensity:glow}))
  mesh.position.set(u,y+h/2,v);mesh.rotation.y=yaw;mesh.receiveShadow=true;mesh.userData.board=true
  parent.add(mesh)
  return mesh
}

export function mosaic(){
  const W=1216,H=800,[plain,c]=paper(W/8,H/8),[out,ctx]=paper(W,H)
  c.scale(1/8,1/8)
  const sky=c.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#2f77b5');sky.addColorStop(.6,'#6db3cf');sky.addColorStop(1,'#d9b75a')
  c.fillStyle=sky;c.fillRect(0,0,W,H)
  // Rays from behind the frames.
  for(let i=0;i<22;i++){
    const a=PI+(i+.1)*PI/22,b=PI+(i+.92)*PI/22
    c.fillStyle=['#f08a24','#f7cf3f','#e2622a','#fbe58c'][i%4]
    c.beginPath();c.moveTo(640,560);c.lineTo(640+980*cos(a),560+980*sin(a));c.lineTo(640+980*cos(b),560+980*sin(b));c.fill()
  }
  c.fillStyle='#d2342c';c.beginPath();c.arc(640,470,150,0,7);c.fill()
  // White frames that lean on each other.
  for(const [x,w,h,lean] of [[300,120,430,-.16],[470,150,540,-.07],[690,170,600,.02],[900,130,470,.13]]){
    c.save();c.translate(x,690);c.rotate(lean)
    c.fillStyle='#f6f4ea';c.fillRect(-w/2,-h,w,h);c.fillStyle='#5c94b8'
    for(let k=0;k<3;k++)c.fillRect(-w/2+w*(.16+k*.25),-h+w*.17,w*.17,h-w*.17)
    c.restore()
  }
  c.fillStyle='#2f7d4d';c.fillRect(0,676,W,124);c.fillStyle='#1f5c3b';for(let i=0;i<26;i++)c.fillRect(i*48,676+(i%2)*26,48,30)
  // Four people seen from behind, hands up with a letter in each.
  for(const [i,[x,shirt,letter]] of [[170,'#7b2f22','অ'],[400,'#f1e3b8','আ'],[830,'#1f4f7c','ক'],[1060,'#6d3a1a','খ']].entries()){
    c.fillStyle=shirt;c.beginPath();c.moveTo(x-84,800);c.lineTo(x-66,590);c.quadraticCurveTo(x,545,x+66,590);c.lineTo(x+84,800);c.fill()
    c.fillStyle='#3a2217';c.beginPath();c.arc(x,520,46,0,7);c.fill()
    const s=i<2?-1:1
    c.strokeStyle='#8a5534';c.lineWidth=34;c.lineCap='round';c.beginPath();c.moveTo(x+s*62,610);c.lineTo(x+s*104,470);c.lineTo(x+s*82,372);c.stroke()
    c.fillStyle='#fbf6e2';c.beginPath();c.arc(x+s*82,318,66,0,7);c.fill()
    c.fillStyle='#b3201d';c.font='800 96px '+face;c.textAlign='center';c.textBaseline='middle';c.fillText(letter,x+s*82,326)
  }
  // Every pixel of the small picture becomes one tile with its own tone.
  const data=c.getImageData(0,0,plain.width,plain.height).data
  ctx.fillStyle='#8d8a80';ctx.fillRect(0,0,W,H)
  for(let y=0;y<H/8;y++)for(let x=0;x<W/8;x++){
    const k=4*(y*plain.width+x),t=.66+.24*noise(x*1.7+y*91.3)
    ctx.fillStyle='rgb('+[0,1,2].map(j=>min(255,floor(data[k+j]*t))).join()+')'
    ctx.fillRect(x*8+.8,y*8+.8,6.6,6.6)
  }
  return out
}

// One text panel: a year, a title, the text in both languages and its source.
export function panel(ctx,x,y,w,h,id){
  const t=texts[id],hue={start:'#7a4a22',language:'#a3221f',name:'#1a4a94',upsurge:'#b3541d',war:'#1f6b45',gap:'#5a5a52',poll2019:'#6a3f7a',poll2025:'#1f6f78'}[id]
  ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip()
  ctx.fillStyle='#f7f2e4';ctx.fillRect(x,y,w,h);ctx.fillStyle=hue;ctx.fillRect(x,y,w,150)
  ctx.globalAlpha=.16;ctx.fillStyle='#fff';for(let i=0;i<9;i++){ctx.beginPath();ctx.arc(x+w-30,y+24,24+i*22,0,7);ctx.lineWidth=5;ctx.strokeStyle='#fff';ctx.stroke()}ctx.globalAlpha=1
  write(ctx,t.year,x+30,y+72,w-60,58,{weight:800,color:'#fff8e6'})
  write(ctx,t.bn[0],x+30,y+126,w-60,38,{weight:700,color:'#fff8e6'})
  // The longest text sets its own size, so no panel runs into its source.
  let size=1,k=0
  const body=dry=>{
    ctx.globalAlpha=dry?0:1
    k=write(ctx,t.bn[1],x+30,y+204,w-60,29*size,{lead:1.5})
    if(!dry){ctx.fillStyle=hue;ctx.fillRect(x+30,k-14,70,4)}
    k=write(ctx,t.en[1],x+30,k+26,w-60,21.5*size,{color:'#4a4b45',lead:1.42})
  }
  while(body(true),k>y+h-46&&size>.7)size-=.04
  body(false)
  write(ctx,t.source,x+30,y+h-26,w-60,16.5,{color:'#7b7768',weight:600})
  ctx.restore()
}
function sheetOfPanels(ids){
  const [c,ctx]=paper(1024,1512)
  ids.forEach((id,i)=>panel(ctx,(i%2)*512,floor(i/2)*756,512,756,id))
  return c
}
// Quiet pictures of the campus for the small frames, without any person.
function pictures(){
  const [c,ctx]=paper(1024,384),W=256,H=192
  for(let i=0;i<8;i++){
    const x=(i%4)*W,y=floor(i/4)*H,ink=i%2?'#4d4436':'#3d4a4c',g=ctx.createLinearGradient(0,y,0,y+H)
    g.addColorStop(0,i%2?'#e9dcc0':'#dfe3dc');g.addColorStop(1,i%2?'#c9b48c':'#b7bfb4')
    ctx.save();ctx.beginPath();ctx.rect(x,y,W,H);ctx.clip();ctx.translate(x,y);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);ctx.fillStyle=ink;ctx.strokeStyle=ink
    if(i===0||i===5){ctx.fillRect(120,90,14,90);for(let k=0;k<26;k++){ctx.beginPath();ctx.arc(127+76*noise(k)*cos(k*2.4),70+48*noise(k+9)*sin(k*2.4),20,0,7);ctx.fill()}}
    if(i===1)for(let k=0;k<5;k++){ctx.fillRect(28+k*42,60,8,100);ctx.beginPath();ctx.arc(53+k*42,78,21,PI,0);ctx.lineWidth=7;ctx.stroke()}
    if(i===2){for(let k=0;k<7;k++)ctx.fillRect(26+k*30,130-12*(k%3),24,60);ctx.fillRect(0,150,W,42)}
    if(i===3){ctx.fillRect(60,50,136,110);ctx.fillStyle='#efe6cd';for(let k=0;k<7;k++)ctx.fillRect(74,64+k*13,60+44*noise(k),4)}
    if(i===4){for(const [a,l] of [[86,-.12],[128,0],[172,.12]]){ctx.save();ctx.translate(a,164);ctx.rotate(l);ctx.fillRect(-15,-112,5,112);ctx.fillRect(10,-112,5,112);ctx.fillRect(-15,-112,30,6);ctx.restore()}ctx.fillRect(40,164,176,8)}
    if(i===6){ctx.beginPath();ctx.moveTo(0,130);for(let k=0;k<=16;k++)ctx.lineTo(k*16,120+9*sin(k));ctx.lineTo(W,H);ctx.lineTo(0,H);ctx.fill();ctx.beginPath();ctx.moveTo(90,118);ctx.quadraticCurveTo(128,140,170,116);ctx.fill();ctx.fillRect(127,60,4,62)}
    if(i===7){ctx.fillRect(40,70,176,96);ctx.fillStyle='#e9dcc0';for(let k=0;k<4;k++)for(let j=0;j<2;j++)ctx.fillRect(54+k*42,84+j*40,24,26);ctx.fillStyle=ink;ctx.fillRect(30,62,196,9)}
    ctx.restore()
  }
  return c
}
function manyFrames(parent,canvas){
  const position=[],uv=[],index=[],v=new T.Vector3(),q=new T.Quaternion(),up=new T.Vector3(0,1,0)
  for(const f of plan.frames){
    const k=position.length/3,i=f.i%8,x=(i%4)/4,y=1-floor(i/4)/2;q.setFromAxisAngle(up,f.yaw)
    for(const [a,b] of [[0,0],[1,0],[1,1],[0,1]]){v.set((a-.5)*f.w,b*f.h,.032).applyQuaternion(q);position.push(f.u+v.x,f.y+v.y,f.v+v.z);uv.push(x+.004+a*.242,y-.5+.006+b*.488)}
    index.push(k,k+1,k+2,k,k+2,k+3)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(position,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(index);geo.computeVertexNormals()
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({map,roughness:.6,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.24}))
  mesh.userData.board=true;parent.add(mesh)
}

// The mosaic comes with the building. Small print waits until somebody is
// close enough to read it.
export function dress(chunk){
  if(typeof document==='undefined')return
  const {node}=chunk,{F}=plan
  hang(node,mosaic(),plan.mural.w,plan.mural.h,{u:plan.mural.u,y:plan.mural.y,v:plan.tower.v[1]+.072},.03)
  let todo=[]
  todo.push(()=>{
    const [c,ctx]=paper(512,1024)
    ctx.fillStyle='#1d2022';ctx.fillRect(0,0,512,1024);ctx.strokeStyle='#8e8a78';ctx.lineWidth=4;ctx.strokeRect(20,20,472,984)
    write(ctx,'শহীদ স্মরণে',256,110,430,60,{weight:800,color:'#e9dfc0',align:'center'})
    write(ctx,'In memory of the students who gave their lives',256,164,430,22,{color:'#c8c0a6',align:'center'})
    // The real plaque carries names. We do not copy or invent them.
    ctx.fillStyle='#a8a28c';for(let i=0;i<38;i++)for(const s of [0,1]){const w=120+60*noise(i*3+s);ctx.fillRect(60+s*212,222+i*19.4,w,5)}
    hang(node,c,.96,1.98,{u:22.39,y:1.06,v:-8.95,yaw:PI/2},.14)
  })
  todo.push(()=>manyFrames(node,pictures()))
  for(let i=0;i<2;i++)todo.push(()=>{
    const list=plan.panels.slice(i*4,i*4+4),canvas=sheetOfPanels(list.map(p=>p.id)),[w,h]=plan.panelSize
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
    const position=[],uv=[],index=[],v=new T.Vector3(),q=new T.Quaternion(),up=new T.Vector3(0,1,0)
    list.forEach((p,n)=>{
      const k=n*4,x=(n%2)/2,y=1-floor(n/2)/2;q.setFromAxisAngle(up,p.yaw)
      for(const [a,b] of [[0,0],[1,0],[1,1],[0,1]]){v.set((a-.5)*w,b*h,.034).applyQuaternion(q);position.push(p.u+v.x,F+.61+v.y,p.v+v.z);uv.push(x+a*.5,y-.5+b*.5)}
      index.push(k,k+1,k+2,k,k+2,k+3)
    })
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(position,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(index);geo.computeVertexNormals()
    const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({map,roughness:.8,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.32}))
    mesh.name='DUCSU history '+i;mesh.userData.board=true;node.add(mesh)
  })
  todo.push(()=>{
    // Letters on the red cloth behind the mango trunk, yellow and white.
    const [c,ctx]=paper(512,640);ctx.fillStyle='#a3221f';ctx.fillRect(0,0,512,640)
    ;['অ','আ','ই','উ','ক','খ','গ','ঙ','চ','ভ','ষ','ব'].forEach((s,i)=>write(ctx,s,92+(i%3)*164,130+floor(i/3)*152,150,96+20*noise(i),{weight:800,color:i%2?'#fbf3dc':'#f3c02f',align:'center'}))
    hang(node,c,1.4,1.75,{u:20.95,y:F+.46,v:-16.71},.2)
  })
  chunk.focus=([u,v])=>{
    const near=Math.hypot(u-19,v+9)<34
    if(near&&todo.length){const jobs=todo;todo=[];jobs.forEach((job,i)=>setTimeout(()=>chunk.node.parent&&job(),40+i*70))}
  }
}
