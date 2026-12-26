// Free-roam street trees share one cutout atlas. Combining the painted
// trunk and crown keeps three species × two distances at six draw groups.
import {Matrix4,Vector3} from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {dhakaTree} from './dhaka-tree.js'

const capacity=38
const profiles={
  Performance:{enter:18,leave:23,limit:8},
  High:{enter:30,leave:35,limit:18},
  Ultra:{enter:34,leave:40,limit:26}
}

// Vary shape independently of the traffic seed and of streaming order.
// Keep -X roadward and the original trunk anchor and minimum clearance.
function planted(p){
  let seed=Math.imul(Math.round(p.x*100),0x9e3779b1)^Math.imul(Math.round(p.z*100),0x85ebca77)
  seed=Math.imul(seed^(seed>>>16),0x7feb352d)
  const a=(seed&255)/255,b=((seed>>>8)&255)/255,c=((seed>>>16)&255)/255
  const turn=Math.atan2(p.dx,p.dz)+(a-.5)*.77
  return new Matrix4().makeRotationY(turn)
    .scale(new Vector3(.86+.22*b,1+.12*c,1.08-.21*a)).setPosition(p.x,0,p.z)
}

export function streetCanopy(instances,material){
  const groups=[]
  for(let i=0;i<6;i++){
    const {bark,leaf}=dhakaTree(i%3,i>=3)
    const mesh=instances(mergeGeometries([bark,leaf]),material,capacity,true)
    mesh.name=['Rain tree','Debdaru','Krishnachura'][i%3]+(i<3?' · far':' · near')
    mesh.frustumCulled=true
    groups.push(mesh)
  }
  const trees=[],placed=new WeakMap(),totals=[0,0,0]
  let x=Infinity,z=Infinity,previous
  // Called after the street rebuild has sorted the original positions.
  function select(choices){
    trees.length=0;totals.fill(0)
    for(const p of choices){
      if(p.type!=='tree'||totals[p.style]>=capacity)continue
      totals[p.style]++
      let slot=placed.get(p)
      if(!slot){
        slot={x:p.x,z:p.z,style:p.style,matrix:planted(p),near:false}
        placed.set(p,slot)
      }
      trees.push(slot)
    }
    previous=null
  }
  function update(pos,quality){
    const profile=profiles[quality]||profiles.High
    if(previous===profile&&(pos.x-x)**2+(pos.z-z)**2<3**2)return
    let changed=!previous
    x=pos.x;z=pos.z;previous=profile
    for(const t of trees)t.range=(t.x-x)**2+(t.z-z)**2
    trees.sort((a,b)=>a.range-b.range)
    let n=0
    for(const t of trees){
      const near=n<profile.limit&&t.range<(t.near?profile.leave:profile.enter)**2
      if(near)n++
      if(t.near!==near){changed=true;t.near=near}
    }
    if(!changed)return
    for(const mesh of groups)mesh.count=0
    for(const t of trees){
      const mesh=groups[t.style+(t.near?3:0)]
      mesh.setMatrixAt(mesh.count++,t.matrix)
    }
    for(const m of groups){
      m.visible=m.count>0
      if(!m.visible)continue
      m.instanceMatrix.needsUpdate=true
      // InstancedMesh caches the first sphere even after setMatrixAt.
      m.computeBoundingSphere()
      m.boundingSphere.radius+=.15 // include gusts in the monsoon
    }
  }
  return {select,update}
}
