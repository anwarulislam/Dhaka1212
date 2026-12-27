// Draws one square of the campus with a handful of instanced meshes. The
// calls are the ones the landmark kit has, so a façade written once in
// campus-facades.js can stand in a landmark site or in the open campus.
import * as T from 'three'
import {surfaces} from './landmark-surfaces.js'

const {abs,cos,max,min,PI,sin}=Math
const finishes=['plain','plaster','brick','tile','stone','wood','metal','glass','grass','darkglass','light']
const color=new T.Color()
let material
// One material for the whole campus. Each surfaces() call makes a texture.
export const facadeMaterial=()=>material??=surfaces()

// One bay of an arcade, one metre wide, high and deep before it is scaled.
// The opening goes down to the floor. Cusps follow the photographs of Curzon
// Hall, the plain pointed arch those of the halls.
function archLine(kind){
  const w=.33,spring=kind==='low'?.58:.5,out=[]
  if(kind==='round')for(let i=0;i<=16;i++)out.push([-w*cos(i*PI/16),spring+.29*sin(i*PI/16)])
  else{
    const e=.1,r=w+e,top=Math.sqrt(r*r-e*e),tall=(kind==='low'?.24:.33)/top,end=Math.acos(e/r)
    const n=kind==='cusped'?24:7
    const half=[]
    for(let i=0;i<=n;i++){
      const a=end*i/n,k=kind==='cusped'?1-.1*(1-abs(sin(a/end*PI*3.5))):1
      half.push([e-r*k*cos(a),spring+r*k*sin(a)*tall])
    }
    // Mirror the left half. Both meet at the point.
    half[n][0]=0
    out.push(...half,...half.slice(0,-1).reverse().map(([x,y])=>[-x,y]))
  }
  return out
}
const shapes=new Map()
// Outlines of single monuments, one by one, in the unit square of a bay. One
// marked `flat` has no thickness, for a lattice that hangs before a wall.
export const outlines={}
export function primitive(id){
  if(shapes.has(id))return shapes.get(id)
  let g
  if(id==='box')g=new T.BoxGeometry()
  else if(id==='ball')g=new T.SphereGeometry(1,14,9)
  else if(id.startsWith('cyl')){
    const [,ratio,n]=id.split('/')
    g=new T.CylinderGeometry(+ratio/100,1,1,+n)
  }else{
    const kind=id.slice(5),line=outlines[kind]?null:archLine(kind)
    const outline=line?[[-.5,0],[line[0][0],0],...line,[line.at(-1)[0],0],[.5,0],[.5,1],[-.5,1]]:outlines[kind]()
    const shape=new T.Shape(outline.map(([x,y])=>new T.Vector2(x,y))),flat=outlines[kind]?.flat
    g=flat?new T.ShapeGeometry(shape):new T.ExtrudeGeometry(shape,{depth:1,bevelEnabled:false,steps:1})
    g.translate(0,-.5,flat?0:-.5)
  }
  shapes.set(id,g)
  return g
}

// Outdoor walls carry no room data, so every mesh shares one empty buffer.
// Only a mesh with weathered walls in it has its own.
const most=9000,stride=11
let outdoors
const plainRooms=()=>outdoors??=new T.InstancedBufferAttribute(new Float32Array(most*4),4)

// `only` keeps one layer, so a square can add its small parts later.
export function createPen(only){
  const lists=new Map(),signs=[],roofs=[],decks=[],blocks=[]
  let tx=0,ty=0,tz=0,c=1,s=0,angle=0,layer='shell',worn=false
  function put(id,x,y,z,w,h,d,col,tex='plaster',yaw=0,lean=0){
    if(!(w>0&&h>0&&d>0)||only&&layer!==only)return
    const key=layer+'|'+id
    let list=lists.get(key)
    if(!list)lists.set(key,list=[])
    list.push(tx+c*x+s*z,ty+y,tz-s*x+c*z,w,h,d,angle+yaw,typeof col==='string'?color.set(col).getHex():col,max(0,finishes.indexOf(tex)),lean,worn?1:0)
  }
  const pen={
    box:(x,y,z,w,h,d,col,tex,yaw)=>put('box',x,y+h/2,z,w,h,d,col,tex,yaw),
    // Thin bars all have eight sides. Every other shape is a draw call more.
    cyl:(x,y,z,r,h,col,rt=r,n=12,tex)=>put('cyl/'+Math.round(rt/r*100)+'/'+(n>5&&n<11?8:n),x,y+h/2,z,r,h,r,col,tex),
    ball:(x,y,z,rx,ry,rz,col,tex='plain')=>put('ball',x,y+ry,z,rx,ry,rz,col,tex),
    // A round bar, or with `flat` a plank, between two points. A short bar
    // with many sides is a disc.
    beam(x,y,z,a,b,e,r,col,tex='plaster',flat=0,n=8){
      const dx=a-x,dy=b-y,dz=e-z,l=Math.hypot(dx,dy,dz)
      put(flat?'box':'cyl/100/'+n,(x+a)/2,(y+b)/2,(z+e)/2,flat||r,l,flat?r:r,col,tex,Math.atan2(dx,dz),Math.atan2(Math.hypot(dx,dz),dy))
    },
    // An egg shape leaning along its yaw, for shoulders, limbs and drapery.
    egg:(x,y,z,rx,ry,rz,col,yaw=0,lean=0,tex='plaster')=>put('ball',x,y,z,rx,ry,rz,col,tex,yaw,lean),
    // One arcade bay with its foot at y, `w` wide including both half piers.
    bay:(kind,x,y,z,w,h,d,col,tex,yaw)=>put('arch/'+kind,x,y+h/2,z,w,h,d,col,tex,yaw),
    with(x,y,z,yaw,make){
      const old=[tx,ty,tz,c,s,angle]
      ;[tx,ty,tz]=[tx+c*x+s*z,ty+y,tz-s*x+c*z]
      angle+=yaw;c=cos(angle);s=sin(angle)
      try{make(pen)}finally{[tx,ty,tz,c,s,angle]=old}
    },
    // Small parts that only matter from near by.
    fine(make){const old=layer;layer='fine';try{make(pen)}finally{layer=old}},
    old(make){const was=worn;worn=true;try{make(pen)}finally{worn=was}},
    // Roofs and slopes go to the ground mesh, which has their textures.
    roof(rings,y,kind,tint){decks.push([rings.map(r=>r.map(([x,z])=>[tx+c*x+s*z,tz-s*x+c*z])),ty+y,kind,tint])},
    // A post or pedestal the player walks round.
    block(x,z,w,d,yaw=0){
      const a=angle+yaw,u=cos(a),v=sin(a),mx=tx+c*x+s*z,mz=tz-s*x+c*z
      blocks.push([[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].map(([i,j])=>[mx+u*i+v*j,mz-v*i+u*j]))
    },
    slope(points,kind,tint){roofs.push([points.map(([x,y,z])=>[tx+c*x+s*z,ty+y,tz-s*x+c*z]),kind,tint])},
    sign(x,y,z,w,h,label,bg,fg,yaw=0){if(only!=='fine')signs.push({x:tx+c*x+s*z,y:ty+y,z:tz-s*x+c*z,w,h,label,bg,fg,yaw:angle+yaw})}
  }
  // Upload what was drawn. Yields between meshes, so a dense square is spread
  // over several frames.
  function* meshes(parent,sphere){
    for(const [key,list] of lists){
      const [level,id]=key.split('|')
      for(let from=0;from<list.length;from+=most*stride){
        const part=from||list.length>most*stride?list.slice(from,from+most*stride):list,n=part.length/stride
        const base=primitive(id),geometry=new T.BufferGeometry()
        geometry.index=base.index
        geometry.attributes.position=base.attributes.position
        geometry.attributes.normal=base.attributes.normal
        const mesh=new T.InstancedMesh(geometry,facadeMaterial(),n)
        const m=mesh.instanceMatrix.array,tint=new Float32Array(n*3),type=new Float32Array(n)
        let aged
        for(let i=0,k=0,q=0;i<n;i++,k+=stride,q+=16){
          const [x,y,z,w,h,d,yaw,col,t]=[part[k],part[k+1],part[k+2],part[k+3],part[k+4],part[k+5],part[k+6],part[k+7],part[k+8]]
          const u=cos(yaw),v=sin(yaw),lean=part[k+9]
          m[q]=w*u;m[q+2]=-w*v;m[q+12]=x;m[q+13]=y;m[q+14]=z;m[q+15]=1
          if(!lean){m[q+5]=h;m[q+8]=d*v;m[q+10]=d*u}
          else{
            // Tipped forward about its own x axis before it is turned.
            const a=cos(lean),b=sin(lean)
            m[q+4]=h*b*v;m[q+5]=h*a;m[q+6]=h*b*u;m[q+8]=d*a*v;m[q+9]=-d*b;m[q+10]=d*a*u
          }
          color.setHex(col);color.toArray(tint,i*3);type[i]=t
          if(part[k+10]){aged??=new Float32Array(n*4);aged[i*4+3]=-1}
          if(i%1500===1499)yield
        }
        mesh.instanceColor=new T.InstancedBufferAttribute(tint,3)
        geometry.setAttribute('finish',new T.InstancedBufferAttribute(type,1))
        geometry.setAttribute('roomCenter',plainRooms());geometry.setAttribute('roomSize',aged?new T.InstancedBufferAttribute(aged,4):plainRooms())
        mesh.boundingSphere=sphere.clone()
        mesh.receiveShadow=true;mesh.userData.level=level;mesh.name='Campus '+id
        if(level==='fine')mesh.layers.set(1)
        parent.add(mesh)
        yield
      }
    }
  }
  return {...pen,pen,signs,roofs,decks,blocks,meshes,get count(){let n=0;for(const l of lists.values())n+=l.length/stride;return n}}
}
export function disposeMesh(mesh){
  mesh.removeFromParent()
  // Shapes and room buffers are shared. Only what belongs to this square goes.
  if(mesh.isInstancedMesh){
    const g=mesh.geometry
    for(const k of ['position','normal','roomCenter'])g.deleteAttribute(k)
    if(g.attributes.roomSize===outdoors)g.deleteAttribute('roomSize')
    g.setIndex(null);g.dispose();mesh.dispose()
  }else mesh.geometry.dispose()
}
