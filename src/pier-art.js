// Paint and paper on the piers of Line 6. Six piers are one mesh with one
// sheet of pictures, made when the player comes near and dropped behind them.
// The sheets are fetched only there, so nobody else downloads them.
import * as T from 'three'
import {assetUrl} from './assets.js'
import {Batch} from './streetlife-geometry.js'
import {escape} from './living-sheet.js'
import {piers} from './metro-corridor.js'
import {angleTo,artOf,atlas,pages,paint,raju,readable,sides,spots} from './pier-art-plan.js'

const {PI,cos,sin,ceil,floor,hypot}=Math,facet=2*PI/sides,perBlock=6
// The point on the flat sided shaft at a compass angle. metro.js turns the
// same 18 corners by the yaw of the pier.
export function onShaft(p,angle,radius,out=[]){
  const q=(angle+p.yaw)/facet,i=floor(q),t=q-i,a=i*facet-p.yaw,b=a+facet
  out[0]=p.x+radius*(cos(a)*(1-t)+cos(b)*t);out[1]=p.z+radius*(sin(a)*(1-t)+sin(b)*t)
  return out
}
// Lays a picture round the shaft. It bends only at the corners of the shaft,
// so it stays flush everywhere. `u` runs from the left edge as a reader sees it.
export function wrap(out,p,origin,[,angle,width,y,height,tilt,radius],[u0,v0,u1,v1]){
  const span=width/radius,from=angle+span/2,to=angle-span/2,cuts=[from],point=[]
  for(let i=ceil((from+p.yaw)/facet)-1;i*facet-p.yaw>to+1e-4;i--){const a=i*facet-p.yaw;if(a<from-1e-4)cuts.push(a)}
  cuts.push(to)
  const k=out.position.length/3
  cuts.forEach((a,i)=>{
    const t=(from-a)/span,lift=(t-.5)*width*tilt
    onShaft(p,a,radius,point)
    for(const s of [1,0]){
      out.position.push(point[0]-origin.x,y+height*s+lift,point[1]-origin.z)
      out.normal.push(cos(a),0,sin(a))
      out.uv.push(u0+(u1-u0)*t,s?v1:v0)
    }
    if(i){const n=k+i*2;out.index.push(n-2,n-1,n+1,n-2,n+1,n)}
  })
}
export function buildArt(list,origin){
  const out={position:[],normal:[],uv:[],index:[]},single={position:[],normal:[],uv:[],index:[]},rects={}
  for(const p of list){
    const art=artOf(p);if(!art)continue
    for(const item of art.list){
      if(item[0]==='pier-541'){wrap(single,p,origin,item,[0,0,1,1]);continue}
      const key=art.book+item[0],size=atlas.size
      if(!rects[key]){const [x,y,w,h]=atlas.sheets[art.book][item[0]];rects[key]=[(x+.5)/size,1-(y+h-.5)/size,(x+w-.5)/size,1-(y+.5)/size]}
      wrap(out,p,origin,item,rects[key])
    }
  }
  const made=o=>{
    if(!o.index.length)return null
    const g=new T.BufferGeometry()
    for(const [name,n] of [['position',3],['normal',3],['uv',2]])g.setAttribute(name,new T.Float32BufferAttribute(o[name],n))
    g.setIndex(o.index);g.computeBoundingSphere()
    return g
  }
  return [made(out),made(single)]
}
// A string of old sandals across pillar 541, as two reports of December 2024
// tell. They hang still.
function garland(p){
  const b=new Batch(),front=angleTo(p,...raju),at=t=>{const a=front+(t-.5)*2.5,q=onShaft(p,a,1.13);return [q[0]-p.x,5.15-sin(t*PI)*1.5,q[1]-p.z]}
  let last=at(0)
  for(let i=1;i<=18;i++){const q=at(i/18);b.tube(last,q,.011,0x7b6a4a,4);last=q}
  const tones=[0x3b2a20,0x6b4a2c,0x222427,0x84592f,0x41332b,0x2c3b52,0x5b3323]
  for(let i=0;i<9;i++){
    const t=(i+1)/10,[x,y,z]=at(t),a=front+(t-.5)*2.5,c=cos(a),s=sin(a),lean=(i*37%11-5)*.05,tone=tones[i%tones.length]
    // Sole against the wall, straps to the outside, toes down.
    const put=(r,u,v)=>[x+c*r-s*(u+v*lean),y-.03-v,z+s*r+c*(u+v*lean)]
    const ring=[[-.03,.0],[-.045,.09],[-.05,.18],[-.035,.26],[0,.285],[.035,.26],[.05,.18],[.045,.09],[.03,0]]
    for(let k=1;k<ring.length-1;k++){
      const [f,g,h]=[ring[0],ring[k],ring[k+1]].map(([u,v])=>put(.045,u,v))
      b.quad(f,g,h,h,tone)
    }
    ring.forEach((e,k)=>{const f=ring[(k+1)%ring.length];b.quad(put(.02,...e),put(.02,...f),put(.045,...f),put(.045,...e),tone)})
    for(const e of [-1,1])b.tube(put(.05,e*.045,.12),put(.085,0,.2),.009,0x1d1b19,4)
    b.tube(put(.085,0,.2),put(.05,0,.245),.008,0x1d1b19,4)
  }
  return b.geometry()
}

export function pillarPage(id){
  const p=pages[id],read=([when,bn,en])=>'<time>'+escape(when)+'</time><p lang="bn">'+escape(bn)+'</p><p class="second">'+escape(en)+'</p>'
  return {kind:'civic',title:p.title,caption:p.en,cash:false,area:'পিলার '+[...String(spots[id])].map(d=>'০১২৩৪৫৬৭৮৯'[d]).join('')+' · Pillar '+spots[id],note:'Real events, dated',
    extra:'<div class="civic-read">'+p.facts.map(read).join('')+'<span class="kind">এই গেমে · In this game</span><p lang="bn">'+escape(p.ours[0])+'</p><p class="second">'+escape(p.ours[1])+'</p><cite>'+p.from.map(escape).join(' · ')+'</cite></div>',
    foot:'Drawn for the game from news reports'}
}

const blocks=[]
for(let i=0;i<piers.length;i+=perBlock){
  const list=piers.slice(i,i+perBlock),book=list.map(artOf).find(Boolean)?.book
  if(!book)continue
  const x=list.reduce((s,p)=>s+p.x,0)/list.length,z=list.reduce((s,p)=>s+p.z,0)/list.length
  // A block uses one sheet. Its neighbours decide at the seam between two.
  blocks.push({list:list.filter(p=>!artOf(p)||artOf(p).book===book),rest:list.filter(p=>artOf(p)&&artOf(p).book!==book),book,x,z,half:Math.max(...list.map(p=>hypot(p.x-x,p.z-z)))})
}
for(const b of [...blocks])if(b.rest.length)blocks.push({...b,list:b.rest,rest:[],book:artOf(b.rest[0]).book})

export function createPierArt(g,scene){
  const books=new Map()
  let wait=0,chosen=null
  const low=()=>g.settings.quality==='Performance'
  // One picture file, its material, and how many meshes use it.
  function book(name){
    let b=books.get(name)
    if(b)return b
    books.set(name,b={users:0,idle:0,ready:false,material:null})
    const image=new T.ImageBitmapLoader().setOptions({imageOrientation:'flipY',premultiplyAlpha:'none'})
    image.load(assetUrl('dhaka/piers/'+name+(low()?'-small':'')+'.webp'),bitmap=>{
      if(books.get(name)!==b)return bitmap.close?.()
      const map=new T.Texture(bitmap)
      map.flipY=false;map.colorSpace=T.SRGBColorSpace;map.anisotropy=low()?2:8;map.needsUpdate=true
      b.material=new T.MeshLambertMaterial({map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-4})
      // Sent to the graphics card in strips before anything is painted with it.
      const there=()=>{b.ready=books.get(name)===b}
      g.shadersReady?g.shadersReady({userData:{maps:[map]},traverse(){}}).then(there):there()
    },undefined,()=>{b.failed=true})
    return b
  }
  function release(name){
    const b=books.get(name);if(!b)return
    books.delete(name)
    if(b.material){b.material.map.source.data?.close?.();b.material.map.dispose();b.material.dispose()}
  }
  function drop(b){
    for(const m of b.meshes){m.removeFromParent();m.geometry.dispose();books.get(m.name).users--}
    if(b.shoes){b.shoes.removeFromParent();b.shoes.geometry.dispose();b.shoes=null}
    b.meshes=null
  }
  function show(b){
    b.meshes=[]
    buildArt(b.list,b).forEach((geometry,i)=>{
      if(!geometry)return
      const name=i?'pier-541':b.book,own=books.get(name),m=new T.Mesh(geometry,own.material)
      m.name=name;m.position.set(b.x,0,b.z);m.receiveShadow=true;m.renderOrder=i?1:0;m.matrixAutoUpdate=false;m.updateMatrix()
      own.users++;b.meshes.push(m);scene.add(m)
    })
    const p=b.list.find(p=>p.number===spots.hate)
    if(p){
      b.shoes=new T.Mesh(garland(p),new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
      b.shoes.position.set(p.x,0,p.z);b.shoes.castShadow=!low();scene.add(b.shoes)
    }
  }
  const distance=(b,x,z)=>hypot(b.x-x,b.z-z)-b.half
  function look(){
    const {x,z}=g.pos,range=low()?120:230
    for(const b of blocks){
      const d=distance(b,x,z)
      if(d<range){
        if(b.meshes)continue
        const names=[b.book,...(b.list.some(p=>p.number===spots.hate)?['pier-541']:[])],list=names.map(book)
        // One block at a time, so a fast rider never waits for several.
        if(list.every(v=>v.ready))return show(b)
      }else if(b.meshes&&d>range+70)drop(b)
    }
    for(const [name,b] of books)if(b.users)b.idle=0;else if(++b.idle>90)release(name)
  }
  const reading=()=>{
    if(g.type!=='foot'||g.seat||g.landmarks?.remote)return null
    return readable.find(r=>(r.pier.x-g.pos.x)**2+(r.pier.z-g.pos.z)**2<3.5**2&&g.pos.y<2)||null
  }
  return {
    update(dt){
      chosen=reading()
      if((wait-=dt)>0)return
      wait=.25;look()
    },
    prompt:()=>chosen?['E','Read about this pillar']:null,
    interact(){if(chosen){const id=chosen.id;g.living.sheet.open(()=>pillarPage(id))}},
    reset(){for(const b of blocks)if(b.meshes)drop(b);for(const name of [...books.keys()])release(name)},
    get shown(){return blocks.filter(b=>b.meshes).length}
  }
}
