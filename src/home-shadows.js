import * as T from 'three'
import {compileSite} from './landmark-kit.js'

// The high roof shades everything below it from the directional shadow map.
// A single, soft contact shadow mesh grounds cabinets, beds and partitions
// even in full shade. Reuse the collision footprints so both stay aligned.
export function contactShadows(site){
  const {blocks}=compileSite(site,false),y=site.bed[2]
  const pos=[],tint=[],indices=[]
  for(const rect of blocks.elements){
    const {x,z,w,d,c,s}=rect
    if(rect.kind||rect.y<y-.015||rect.y>y+.4||rect.h<.22||Math.min(w,d)<.06||Math.max(w,d)>12)continue
    const spread=Math.min(.66,.15+rect.h*.26)
    for(const [j,t] of [0,.23,.46,.77,1].entries()){
      const offset=spread*t,alpha=.46*(1-t)**2
      const n=pos.length/3
      const corners=[[-w,-d-offset],[w,-d-offset],[w+offset,-d],[w+offset,d],
        [w,d+offset],[-w,d+offset],[-w-offset,d],[-w-offset,-d]]
      for(const [i,[dx,dz]] of corners.entries()){
        pos.push(x+c*dx+s*dz,.018,z-s*dx+c*dz)
        tint.push(.035,.022,.014,alpha)
        if(j){
          const a=n+i,b=n+(i+1)%8
          indices.push(a,b,b-8,b-8,a-8,a)
        }
      }
      if(!j)indices.push(n,n+1,n+4,n,n+4,n+5)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(tint,4))
  geo.setIndex(indices)
  const material=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide})
  material.forceSinglePass=true
  const mesh=new T.Mesh(geo,material)
  mesh.name='Home · floor shadows'
  mesh.position.set(site.x,y,site.z);mesh.rotation.y=site.yaw
  return mesh
}
