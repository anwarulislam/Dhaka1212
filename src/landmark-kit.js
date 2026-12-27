// A site uses local metres, +Z towards the viewer, Y at the foot of each shape.
// Compile each block to a single instanced wall batch with metric texture UVs.
// Keep collision data separate so the same plan can be tested without a GPU.
import {garden} from './landmark-gardens.js'
import * as T from 'three'
import {complete} from './build-ahead.js'
import {surfaces} from './landmark-surfaces.js'
export {updateLandmarkLight} from './landmark-surfaces.js'
import {leafGeometry,leafMaterial} from './landmark-leaves.js'
const types=['plain','plaster','brick','tile','stone','wood','metal','glass','grass','darkglass','light']
const geo=new Map()
function shape(key,make){if(!geo.has(key))geo.set(key,make());return geo.get(key)}
let finish,flat
const color=new T.Color()
const key=(x,z)=>Math.floor(x/6)*65536+Math.floor(z/6)
function plan(){
  const grid=new Map(),elements=[]
  function rect(x,y,z,w,h,d,yaw,kind){
    const c=Math.cos(yaw),s=Math.sin(yaw),a={x,y,z,w:w*.5,d:d*.5,h,c,s,kind}
    elements.push(a)
    const dx=(Math.abs(w*c)+Math.abs(d*s))*.5+.45,dz=(Math.abs(w*s)+Math.abs(d*c))*.5+.45
    for(let i=Math.floor((x-dx)/6);i<=Math.floor((x+dx)/6);i++)for(let j=Math.floor((z-dz)/6);j<=Math.floor((z+dz)/6);j++){
      const k=i*65536+j
      if(!grid.has(k))grid.set(k,[])
      grid.get(k).push(a)
    }
  }
  function height(x,z,prev=0,r=.24){
    let level=0
    const list=grid.get(key(x,z))
    if(!list)return prev>.62?null:0
    for(const v of list){
      if(!v.kind)continue
      const dx=x-v.x,dz=z-v.z,fz=dx*v.s+dz*v.c
      if(Math.abs(fz)>v.d+.03||Math.abs(dx*v.c-dz*v.s)>v.w+.035)continue
      const y=v.kind===1?v.y:v.y+v.h*Math.max(0,Math.min(1,.5-fz/(v.d*2)))
      if(y>level&&y<=prev+.47)level=y
    }
    if(prev-level>.63)return null
    for(const v of list){
      if(v.kind||v.y+v.h<=level+.29||v.y>=level+1.74)continue
      const dx=x-v.x,dz=z-v.z
      if(Math.abs(dx*v.c-dz*v.s)<v.w+r&&Math.abs(dx*v.s+dz*v.c)<v.d+r)return null
    }
    return level
  }
  return {height,rect,elements}
}
const css=n=>typeof n==='string'?n:'#'+n.toString(16).padStart(6,'0')
function* boards(group,signs){
  if(!signs.length)return
  const columns=4,rows=Math.ceil(signs.length/columns)
  const paper=document.createElement('canvas')
  paper.width=2048;paper.height=Math.min(4096,Math.max(128,rows*112))
  const ctx=paper.getContext('2d'),cw=paper.width/columns,ch=paper.height/rows
  const positions=[],uv=[],indices=[]
  for(const [i,s] of signs.entries()){
    if(i%12===11)yield
    const col=i%columns,row=Math.floor(i/columns),x=col*cw,y=row*ch
    if(s.bg==='transparent')ctx.clearRect(x,y,cw,ch)
    else{ctx.fillStyle=css(s.bg);ctx.fillRect(x,y,cw,ch+1)}
    ctx.fillStyle=css(s.fg);ctx.textAlign='center';ctx.textBaseline='middle'
    const lines=String(s.label).split('\n')
    ctx.font='700 '+Math.floor(ch*.68/lines.length)+'px "Noto Sans Bengali Variable","Noto Sans Bengali","DM Sans Variable",sans-serif'
    for(const [j,line] of lines.entries())ctx.fillText(line,x+cw/2,y+ch*((j+.5)/lines.length+.04),cw*.93)
    const c=Math.cos(s.yaw),a=Math.sin(s.yaw)
    for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
      positions.push(s.x+(u-.5)*s.w*c+a*.008,s.y+v*s.h,s.z-(u-.5)*s.w*a+c*.008)
      uv.push((x+3+u*(cw-6))/paper.width,1-(y+3+(1-v)*(ch-6))/paper.height)
    }
    const k=4*i;indices.push(k,k+1,k+2,k,k+2,k+3)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices)
  const map=new T.CanvasTexture(paper);map.anisotropy=4;map.colorSpace=T.SRGBColorSpace
  const m=new T.Mesh(g,new T.MeshBasicMaterial({map,side:T.DoubleSide,toneMapped:false,alphaTest:.35}))
  m.userData.board=true;group.add(m)
}
export const compileSite=(site,draw=true)=>complete(siteSteps(site,draw))
// The same a part at a time, for build-ahead.js. A large site can hand out its
// drawing in pieces as well: build.parts, see airport-three.js.
export function* siteSteps(site,draw=true){
  let tx=0,ty=0,tz=0,c=1,s=0,angle=0,motion=''
  const distant=draw==='shell',moving=new Map()
  const blocks=plan(),people=[],batches=new Map(),signs=[],vertices=[],tints=[],rooms=[]
  const ob=new T.Object3D(),up=new T.Vector3(0,1,0),dir=new T.Vector3()
  const point=(x,y,z)=>[tx+c*x+s*z,ty+y,tz-s*x+c*z]
  function batch(key,x,y,z,w,h,d,col,tex,yaw,orient){
    if(!draw||!w||!h||!d)return
    if(distant&&key!=='foliage'&&Math.max(w,h,d)<2.4&&Math.min(w,h,d)<.6)return
    if(motion)key+='#'+motion
    if(!batches.has(key))batches.set(key,[])
    const [a,v,r]=point(x,y,z)
    ob.position.set(a,v,r)
    if(orient)ob.quaternion.copy(orient)
    else ob.rotation.set(0,angle+yaw,0)
    ob.scale.set(w,h,d);ob.updateMatrix()
    batches.get(key).push([ob.matrix.clone(),col,Math.max(0,types.indexOf(tex))])
  }
  function rectangle(kind,x,y,z,w,h,d,yaw=0){blocks.rect(...point(x,y,z),w,h,d,angle+yaw,kind)}
  function box(x,y,z,w,h,d,col,tex='plaster',yaw=0){batch('box',x,y+h*.5,z,w,h,d,col,tex,yaw)}
  function cyl(x,y,z,r,h,col,rt=r,n=12,tex='plaster'){
    batch('cyl/'+Math.round(rt/r*100)+'/'+n,x,y+h*.5,z,r,h,r,col,tex,0)
  }
  function ball(x,y,z,rx,ry,rz,col){batch('sphere',x,y+ry,z,rx,ry,rz,col,'plain',0)}
  function tri(a,b,c,col){
    if(!draw)return
    color.set(col)
    for(const p of [a,b,c]){vertices.push(...point(...p));tints.push(color.r,color.g,color.b)}
  }
  function group(x,y,z,yaw,make){
    const old=[tx,ty,tz,c,s,angle]
    ;[tx,ty,tz]=point(x,y,z)
    angle+=yaw;c=Math.cos(angle);s=Math.sin(angle)
    try{make(api)}finally{[tx,ty,tz,c,s,angle]=old}
  }
  function arch(x,y,z,w,h,t,d,col,yaw=0){
    group(x,y,z,yaw,()=>{
      const r=Math.min(w/2,h),dy=h-r
      if(dy>0)for(const k of [-1,1])box(k*(w-t)/2,0,0,t,dy,d,col)
      const v=(i,shrink,k)=>[(w/2-shrink)*Math.cos(i*Math.PI/14),dy+(r-shrink)*Math.sin(i*Math.PI/14),k*d/2]
      for(let i=0;i<14;i++){
        for(const k of [-1,1]){
          const a=v(i,0,k),b=v(i+1,0,k),e=v(i,t,k),f=v(i+1,t,k)
          tri(a,b,e,col);tri(b,f,e,col)
        }
        for(const j of [0,t]){
          const a=v(i,j,1),b=v(i+1,j,1),e=v(i,j,-1),f=v(i+1,j,-1)
          tri(a,b,e,col);tri(b,f,e,col)
        }
      }
    })
  }
  const api={box,cyl,ball,tri,arch,with:group,distant,
    // Moving parts use one instanced batch per primitive and mechanism.
    // Translations remain in the site's local frame even if it faces west.
    moving(id,make){
      const previous=motion
      motion=id
      try{make(api)}finally{motion=previous}
    },
    // Room bounds in local metres. Bake each fixture grid into its instances
    // at stream time instead of paying for point lights across the city.
    room(x,y,z,w,h,d,pitch=4,warmth=.6){
      if(draw&&!distant)rooms.push({center:point(x,y+h/2,z),w:w/2,h:h/2,d:d/2,pitch,warmth,c,s})
    },
    block:(...args)=>rectangle(0,...args),
    solid(x,y,z,w,h,d,col,tex,yaw=0){box(x,y,z,w,h,d,col,tex,yaw);rectangle(0,x,y,z,w,h,d,yaw)},
    floor(x,y,z,w,d,yaw=0){rectangle(1,x,y,z,w,0,d,yaw)},
    // A sloping floor without treads, rising towards -Z.
    ramp(x,y,z,w,rise,run,yaw=0){rectangle(2,x,y,z,w,rise,run,yaw)},
    stairs(x,y,z,w,rise,run,col,yaw=0){
      rectangle(2,x,y,z,w,rise,run,yaw)
      const count=Math.ceil(rise/.168)
      group(x,y,z,yaw,()=>{for(let i=0;i<count;i++)box(0,i*rise/count-.15,run*(.5-(i+.5)/count),w,rise/count+.15,run/count+.008,col,'stone')})
    },
    beam(x,y,z,a,b,e,r,col){
      dir.set((a-x)*c+(e-z)*s,b-y,(e-z)*c-(a-x)*s)
      const len=dir.length()
      batch('cyl/100/8',(x+a)*.5,(y+b)*.5,(z+e)*.5,r,len,r,col,'plain',0,new T.Quaternion().setFromUnitVectors(up,dir.normalize()))
    },
    foliage(x,y,z,w,h,d,col,yaw=0){batch('foliage',x,y,z,w,h,d,col,'plain',yaw)},
    tree(x,z,h=8){
      rectangle(0,x,0,z,h*.045,h*.7,h*.045)
      if(!draw)return
      if(distant){
        box(x,0,z,h*.038,h*.57,h*.038,0x594638,'wood')
        batch('foliage',x,h*.69,z,h*.38,h*.39,h*.38,0x64864c,'plain',x)
        return
      }
      const seed=x*3.7-z*2.6+h*.38
      const sway=Math.sin(seed)*h*.025
      const bark=0x594638,tip=0x655441
      const palette=[0x528045,0x749945,0x638444,0x799449,0x447842,0x577844]
      cyl(x,0,z,h*.038,h*.39,bark,h*.019,9,'wood')
      api.beam(x,h*.31,z,x+sway,h*.86,z-sway,h*.013,bark)
      for(let i=0;i<9;i++){
        const a=i*2.4+seed,t=i/8,span=h*(.215-.11*t+.055*Math.sin(a*3.1))
        const dx=Math.sin(a)*span,dz=Math.cos(a)*span
        const top=h*(.53+t*.38+Math.sin(i*1.4+seed)*.05)
        const bx=x+dx*.58,bz=z+dz*.58,by=top-h*.14
        api.beam(x+sway*t*.66,h*(.26+t*.25),z-sway*t*.66,bx,by,bz,h*(.013-.004*t),bark)
        api.beam(bx,by,bz,x+dx,top,z+dz,h*.007,tip)
        api.beam(bx,by,bz,x+dx*.62+dz*.49,top+.02*h,z+dz*.65-dx*.48,h*.005,tip)
        const q=.97+Math.sin(a*3.8)*.21
        batch('foliage',x+dx,top,z+dz,h*.201*q,h*.21,h*.204*q,palette[(Math.abs(Math.floor(seed))+i)%palette.length],'plain',a)
      }
    },
    sign(x,y,z,w,h,label,bg=0x172d31,fg=0xffe7b0,yaw=0){
      const [a,b,e]=point(x,y,z);signs.push({x:a,y:b,z:e,w,h,label,bg,fg,yaw:angle+yaw})
    },
    person(x,z,yaw=0,y=0){const [a,b,e]=point(x,y,z);people.push({x:a,y:b,z:e,yaw:angle+yaw})}
  }
  if(site.build.parts)for(const part of site.build.parts){part(api,site);yield}
  else site.build(api,site)
  if(site.id&&!distant)garden(api,site,draw)
  site.layout?.(blocks)
  if(!draw)return {blocks,people,signs}
  finish??=surfaces();flat??=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  const node=new T.Group()
  node.position.set(site.x,0,site.z);node.rotation.y=site.yaw||0;node.name=site.name
  let some=0
  for(const [key,list] of batches){
    if((some+=list.length)>500){some=0;yield}
    const [id,part]=key.split('#')
    const geometry=shape(id,()=>{
      if(id==='box')return new T.BoxGeometry()
      if(id==='sphere')return new T.SphereGeometry(1,12,8)
      if(id==='foliage')return leafGeometry()
      const [,ratio,n]=id.split('/')
      return new T.CylinderGeometry(+ratio/100,1,1,+n)
    }).clone()
    const mesh=new T.InstancedMesh(geometry,id==='foliage'?leafMaterial():finish,list.length)
    mesh.userData.primitive=id
    if(part){
      mesh.userData.mechanism=part
      if(!moving.has(part))moving.set(part,[])
      moving.get(part).push(mesh)
    }
    const ids=new Float32Array(list.length)
    const centers=new Float32Array(list.length*4),sizes=new Float32Array(list.length*4)
    for(let i=0;i<list.length;i++){
      const [mat,col,t]=list[i];mesh.setMatrixAt(i,mat);mesh.setColorAt(i,color.set(col));ids[i]=t
      // Negative room size is an outdoor marker. The old market lanes
      // reuse the same shader and instancing layout as clean new buildings.
      if(site.weathered)sizes[i*4+3]=-1
      for(const r of rooms){
        const [cx,cy,cz]=r.center,x=mat.elements[12]-cx,y=mat.elements[13]-cy,z=mat.elements[14]-cz
        if(Math.abs(y)>r.h+.24||Math.abs(x*r.c-z*r.s)>r.w+.25||Math.abs(z*r.c+x*r.s)>r.d+.25)continue
        centers.set([cx,cy,cz,Math.atan2(r.s,r.c)],i*4)
        sizes.set([r.w,r.h,r.d,Math.max(1,Math.round(r.pitch*10))+Math.max(0,Math.min(1,r.warmth))*.5],i*4)
        break
      }
    }
    geometry.setAttribute('finish',new T.InstancedBufferAttribute(ids,1))
    geometry.setAttribute('roomCenter',new T.InstancedBufferAttribute(centers,4))
    geometry.setAttribute('roomSize',new T.InstancedBufferAttribute(sizes,4))
    mesh.castShadow=mesh.receiveShadow=true;node.add(mesh)
  }
  yield
  if(vertices.length){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setAttribute('color',new T.Float32BufferAttribute(tints,3))
    g.computeVertexNormals()
    const mesh=new T.Mesh(g,flat);mesh.castShadow=mesh.receiveShadow=true;node.add(mesh)
  }
  if(!distant&&draw!=='asset'&&signs.length){yield;yield* boards(node,signs)}
  return {blocks,people,signs,rooms,node,distant,move(id,x,y,z){
    const parts=moving.get(id)
    if(parts)for(const mesh of parts)mesh.position.set(x,y,z)
  },dispose(){
    node.removeFromParent()
    for(const m of node.children){
      m.geometry.dispose();m.dispose?.()
      if(m.userData.board){m.material.map.dispose();m.material.dispose()}
    }
  }}
}
