import * as T from 'three'

// Separate the front door for this short animation only. Reuse the sedan's
// UVs, finish, normals, mirror and glass. The unmodified model stays shared
// by every other road user. No additional draw calls once the door shuts.
const cache=new WeakMap()
function split(geometry,side,glass){
  let parts=cache.get(geometry)
  if(!parts){parts=new Map();cache.set(geometry,parts)}
  if(parts.has(side))return parts.get(side)
  const p=geometry.attributes.position,index=geometry.index?.array
  const panel=[],fixed=[]
  for(let i=0,n=index?.length??p.count;i<n;i+=3){
    const a=index?index[i]:i,b=index?index[i+1]:i+1,c=index?index[i+2]:i+2
    const x=side*(p.getX(a)+p.getX(b)+p.getX(c))/3
    const y=(p.getY(a)+p.getY(b)+p.getY(c))/3,z=(p.getZ(a)+p.getZ(b)+p.getZ(c))/3
    const door=glass?x>.56&&z<.145&&z> -1.13+(y-.87)*.97:
      x>.735&&y>.253&&y<1.1&&z>-.98&&z<.128&&
      Math.min(p.getZ(a),p.getZ(b),p.getZ(c))> -1.09&&Math.max(p.getZ(a),p.getZ(b),p.getZ(c))<.2
    ;(door?panel:fixed).push(a,b,c)
  }
  const part=indices=>{
    const out=new T.BufferGeometry()
    for(const [name,attribute] of Object.entries(geometry.attributes))out.setAttribute(name,attribute)
    out.setIndex(indices)
    return out
  }
  const result={door:part(panel),body:part(fixed)}
  parts.set(side,result)
  return result
}
const lining=new T.MeshStandardMaterial({color:0x292929,roughness:.93})
const alu=new T.MeshStandardMaterial({color:0xa9a296,metalness:.51,roughness:.29})
const box=new T.BoxGeometry()
export function swingDoor(car,side){
  if(car.type!=='sedan')return
  const sprung=car.obj.children[0]
  if(!sprung?.children[0]?.geometry)return
  const hinge=new T.Group(),restore=[]
  hinge.position.set(side*.84,0,-.98)
  for(const piece of sprung.children){
    const glass=piece.material?.defines?.GLASS_INTERIOR
    if(piece!==sprung.children[0]&&!glass)continue
    const original=piece.geometry
    const {body,door}=split(original,side,glass)
    restore.push(()=>piece.geometry=original)
    piece.geometry=body
    const section=new T.Mesh(door,piece.material)
    section.position.copy(hinge.position).negate()
    section.castShadow=piece.castShadow
    hinge.add(section)
  }
  function trim(x,y,z,w,h,l,material){
    const m=new T.Mesh(box,material)
    m.scale.set(w,h,l)
    m.position.set(x*side,y,z)
    hinge.add(m)
  }
  trim(-.03,.55,.55,.104,.58,1.08,lining)
  trim(-.103,.586,.64,.05,.074,.55,lining)
  trim(-.135,.675,.36,.034,.029,.17,alu)
  trim(-.118,1.11,1.1,.044,.54,.023,lining)
  trim(-.204,1.38,.78,.033,.034,.65,lining)
  sprung.add(hinge)
  return {
    open:t=>hinge.rotation.y=side*1.18*t,
    close(){
      sprung.remove(hinge)
      for(const fn of restore)fn()
    }
  }
}
