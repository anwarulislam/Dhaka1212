// Name boards of one campus square share one small picture. It is painted a
// few boards at a time, because Bangla shaping is slow on a cold font.
//
// A board with bg 'transparent' is only its letters, fixed to the wall behind.
// A label with line breaks is a plate, its first line is the largest.
import * as T from 'three'

const wide=768,gap=4
const family='"Noto Sans Bengali Variable","Noto Sans Bengali",sans-serif'
const css=c=>typeof c==='string'?c:'#'+c.toString(16).padStart(6,'0')

// Places every board on the sheet, tall plates first, short ones side by side.
export function layoutSigns(list){
  const cells=list.map(s=>{
    const lines=s.label.split('\n'),h=lines.length>1?152:72
    return {s,lines,h,w:Math.min(wide,Math.max(96,Math.round(h*s.w/s.h)))}
  }).sort((a,b)=>b.h-a.h||b.w-a.w)
  let x=0,y=0,line=0
  for(const c of cells){
    if(line&&(x+c.w>wide||c.h!==line)){x=0;y+=line+gap}
    c.x=x;c.y=y;line=c.h;x+=c.w+gap
  }
  return {cells,wide,tall:Math.max(64,y+line)}
}

export function* paintSigns(list){
  if(!list.length)return null
  const {cells,tall}=layoutSigns(list)
  const canvas=document.createElement('canvas')
  canvas.width=wide;canvas.height=tall
  const c=canvas.getContext('2d')
  c.textAlign='center';c.textBaseline='middle'
  let n=0
  for(const {s,lines,x,y,w,h} of cells){
    const bare=s.bg==='transparent'
    if(!bare){
      c.fillStyle=css(s.bg);c.fillRect(x,y,w,h)
      c.strokeStyle=css(s.fg);c.globalAlpha=.55;c.lineWidth=2;c.strokeRect(x+4,y+4,w-8,h-8);c.globalAlpha=1
    }
    c.fillStyle=css(s.fg)
    const room=w-(bare?6:28),weights=lines.map((_,i)=>i?.72:1),sum=weights.reduce((a,b)=>a+b,0)
    let at=y+h*.04
    lines.forEach((text,i)=>{
      const tallest=h*.92*weights[i]/sum
      let size=lines.length>1?tallest*.68:bare?52:46
      c.font='600 '+size+'px '+family
      const need=c.measureText(text).width
      if(need>room){size=Math.max(18,size*room/need);c.font='600 '+size+'px '+family}
      c.fillText(text,x+w/2,at+tallest*.54,room+8);at+=tallest
    })
    if(++n%3===0)yield true
  }
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const xyz=[],uv=[],normal=[],index=[]
  for(const {s,x,y,w,h} of cells){
    const u=Math.cos(s.yaw),v=-Math.sin(s.yaw),nx=Math.sin(s.yaw),nz=Math.cos(s.yaw),k=xyz.length/3
    // A flat board: face, and a rim of the same colour that gives it depth.
    for(const [a,b] of [[-.5,0],[.5,0],[.5,1],[-.5,1]]){
      xyz.push(s.x+u*a*s.w+nx*.03,s.y+b*s.h,s.z+v*a*s.w+nz*.03);normal.push(nx,0,nz)
      uv.push((x+(a+.5)*w)/wide,1-(y+(1-b)*h)/tall)
    }
    index.push(k,k+1,k+2,k,k+2,k+3)
    if(s.bg==='transparent')continue
    const m=xyz.length/3
    for(const [a,b] of [[.5,0],[-.5,0],[-.5,1],[.5,1]]){
      xyz.push(s.x+u*a*s.w-nx*.03,s.y+b*s.h,s.z+v*a*s.w-nz*.03);normal.push(-nx,0,-nz)
      uv.push((x+2)/wide,1-(y+2)/tall)
    }
    index.push(m,m+1,m+2,m,m+2,m+3)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('normal',new T.Float32BufferAttribute(normal,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index)
  const mesh=new T.Mesh(g,new T.MeshLambertMaterial({map,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.06,alphaTest:.4}))
  mesh.name='Campus name boards';mesh.layers.set(1)
  return mesh
}
export function disposeSigns(mesh){
  if(!mesh)return
  mesh.removeFromParent();mesh.geometry.dispose();mesh.material.map.dispose();mesh.material.dispose()
}
