import * as T from 'three'
import {wind} from './vehicle-sedan.js'

const partitions=new WeakMap()
const clearGlass=new T.MeshBasicMaterial({color:0x86bdce,transparent:true,opacity:.055,depthWrite:false,side:T.DoubleSide})
clearGlass.forceSinglePass=true
const fracture=new T.LineBasicMaterial({color:0xd8f1fa,transparent:true,opacity:.74,depthWrite:false})
const yAxis=new T.Vector3(0,1,0),xAxis=new T.Vector3(1,0,0)
const column={
  bus:[.565,1.617,-4.332,-.652],ambulance:[.472,1.308,-1.727,-.406],
  sedan:[.388,.996,-.511,-.309]
}

// Re-index instead of copying every vertex into each piece. Adjacent panels
// keep the original baked vertex shading and tangency along their seams.
function split(geo){
  if(partitions.has(geo))return partitions.get(geo)
  const groups={fixed:[]},ranges=geo.userData.ranges.slice().sort((a,b)=>a.start-b.start)
  const list=geo.index.array
  let index=0
  for(const {start,end,name} of ranges){
    for(;index<start;index++)groups.fixed.push(list[index])
    const ids=groups[name]??=[]
    for(;index<end;index++)ids.push(list[index])
  }
  for(;index<list.length;index++)groups.fixed.push(list[index])
  const parts={}
  for(const [name,indices] of Object.entries(groups)){
    if(!indices.length||name==='parcel')continue
    const mini=parts[name]=new T.BufferGeometry()
    const references=new Map()
    mini.setIndex(indices.map(i=>{
      if(!references.has(i))references.set(i,references.size)
      return references.get(i)
    }))
    for(const [key,attribute] of Object.entries(geo.attributes)){
      const size=attribute.itemSize,values=new Float32Array(references.size*size)
      for(const [old,i] of references){
        for(let k=0;k<size;k++)values[i*size+k]=attribute.array[old*size+k]
      }
      mini.setAttribute(key,new T.BufferAttribute(values,size))
    }
  }
  partitions.set(geo,parts)
  return parts
}

// Compress longitudinal rails, crease fenders and pull one corner of the
// bumper off its mounts. The pristine geometry stays shared and unmodified.
export function crush(geo,length,amount,side){
  const next=geo.clone(),{position:p,color}=next.attributes
  const half=length*.5,front=half-Math.min(.92,length*.26)
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    if(-z<front||y>1.26)continue
    const reach=T.MathUtils.smoothstep(-z,front,half)
    const bias=T.MathUtils.smoothstep(x*side,-.89,.53)
    const load=amount*reach*(.53+.47*bias)*(1-T.MathUtils.smoothstep(y,.87,1.26))
    const split=T.MathUtils.smoothstep(load,.38,.83)*(1-T.MathUtils.smoothstep(y,.25,.49))
    const crease=Math.sin(x*19+z*9)*Math.sin(7*y+5*z)
    p.setXYZ(i,x+load*(.054*crease-.033*side)+split*side*.073,
      y+load*(.069*crease+.114*(y-.28))-split*.152,
      z+load*(Math.min(.36,length*.097)+.063*crease)-split*.126)
    if(color&&load>.11){
      const abrasion=Math.sin(x*58+y*37)*Math.sin(y*59-z*47)
      const shade=1-Math.max(0,abrasion-.17)*load
      for(let k=0;k<3;k++)color.array[i*3+k]*=shade
    }
  }
  next.computeVertexNormals()
  next.computeBoundingSphere()
  return next
}

function cracks(type,degree){
  const screen=type==='bus'?(u,t)=>[u*2.08-1.04,1.393+1.231*t,-4.792+.018*t*t]:
    type==='ambulance'?(u,t)=>[(u-.5)*(1.76-.11*t),1.126+t*.89,-2.488+.974*t]:
    type==='cng'?(u,t)=>[(u*2-1)*(.529-.036*t),.971+.573*t,-1.253+.157*t+.071*(2*u-1)**2]:wind
  const pts=[]
  let seed=971
  const roll=()=>(seed=seed*16807%2147483647)/2147483647
  const point=(u,v)=>screen(T.MathUtils.clamp(u,.016,.985),T.MathUtils.clamp(v,.02,.974))
  for(const [u,v] of degree>.68?[[.28,.47],[.82,.36]]:[[.28,.47]]){
    let previous
    for(let i=0;i<16;i++){
      let a=(i+roll()*.55)*Math.PI/8,r=0
      const ray=[point(u,v)]
      for(let j=1;j<5+degree*8*roll();j++){
        r+=.009+roll()*.038
        a+=(roll()-.5)*.59
        const q=point(u+r*Math.cos(a),v+1.77*r*Math.sin(a))
        pts.push(...ray.at(-1),...q);ray.push(q)
        if(previous?.[j]&&(j<3||roll()<.16))pts.push(...q,...previous[j])
      }
      previous=ray
    }
  }
  return new T.LineSegments(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(pts,3)),fracture)
}

function pivot(mesh,at,axis,angle){
  mesh.quaternion.setFromAxisAngle(axis,angle)
  mesh.position.copy(at).applyQuaternion(mesh.quaternion).negate().add(at)
}

export function createPanels(car,motor){
  const {sprung,chassis,glass,lamps}=motor,stock=chassis.geometry,windows=glass?.material
  const sedan=car.type==='sedan'||car.type==='police'
  const [x,y,z,tilt]=column[car.type]||column.sedan
  const spindle=new T.Vector3(x,y,z),axis=new T.Vector3(0,-Math.sin(tilt),Math.cos(tilt))
  const hinge=new T.Vector3()
  const pose={doors:0,windows:0,boot:0,bonnet:0}
  const sources=[chassis,lamps,motor.fork,motor.livery].filter(Boolean).map(mesh=>[mesh,mesh.geometry])
  let broken,pieces,side=1,additions
  function remove(){
    if(!pieces)return
    for(const obj of Object.values(pieces))sprung.remove(obj)
    pieces=null
  }
  function detach(){
    if(pieces)return
    pieces={}
    for(const source of [chassis,glass]){
      if(!source?.geometry.userData.ranges)continue
      for(const [part,geo] of Object.entries(split(source.geometry))){
        const mesh=new T.Mesh(geo,source.material)
        mesh.castShadow=source.castShadow;mesh.receiveShadow=source.receiveShadow
        mesh.name=part==='fixed'&&source===glass?'screen':part
        pieces[mesh.name]=mesh
        sprung.add(mesh)
      }
    }
    if(sedan){
      additions??=new T.Mesh(motor.inserts(),chassis.material)
      pieces.interior=additions;sprung.add(additions)
    }
  }
  function impact(wear,speed){
    if(car.type==='rickshaw')return
    if(speed>0)side=side===1?-1:1
    remove()
    chassis.visible=true
    if(glass)glass.visible=true
    if(broken){sprung.remove(broken);broken.geometry.dispose();broken=null}
    const severity=Math.min(1,wear*1.26+Math.min(.18,speed*.006))
    for(const [mesh,pristine] of sources){
      const old=mesh.geometry
      if(old!==pristine){
        for(const geo of Object.values(partitions.get(old)||{}))geo.dispose()
        old.dispose()
      }
      mesh.geometry=severity?crush(pristine,car.l,severity,side):pristine
    }
    if(glass&&severity>=.32){
      broken=cracks(car.type,severity)
      broken.name='Laminated glass fractures'
      sprung.add(broken)
    }
  }
  function update(dt,open,inside,steer){
    let moving=!!motor.entryAngle
    if(sedan)for(const key in pose){
      const target=open[key]?1:0
      const step=dt*(key==='windows'?1.52:2.18)
      pose[key]+=T.MathUtils.clamp(target-pose[key],-step,step)
      moving||=pose[key]>0
    }
    const active=moving||(inside&&!!stock.userData.ranges)
    if(glass){
      glass.material=inside?clearGlass:windows
      glass.visible=!active||!glass.geometry.userData.ranges
    }
    chassis.visible=!active
    if(!active){remove();return}
    detach()
    if(pieces.wheel)pivot(pieces.wheel,spindle,axis,steer*2.32)
    if(pieces.bar)pivot(pieces.bar,hinge.set(0,.89,-.722),yAxis,steer*.361)
    if(!sedan)return
    const fraction=k=>T.MathUtils.smoothstep(pose[k],0,1)
    const doors=fraction('doors'),lower=fraction('windows')
    motor.doorAngle=1.034*doors
    pieces.interior.visible=moving
    pieces.screen.material=glass.material
    pivot(pieces.bonnet,hinge.set(0,.876,-1.275),xAxis,1.045*fraction('bonnet'))
    pivot(pieces.boot,hinge.set(0,.968,1.639),xAxis,-1.283*fraction('boot'))
    for(const s of [-1,1]){
      const name=s<0?'left':'right',door=pieces[name]
      const angle=1.034*Math.max(doors,motor.entrySide===s?motor.entryAngle:0)
      pivot(door,hinge.set(s*.84,.51,-.98),yAxis,s*angle)
      for(const suffix of ['Glass','Rear']){
        const window=pieces[name+suffix]
        window.material=glass.material;window.visible=lower<.96
        if(suffix==='Glass')pivot(window,hinge,yAxis,s*angle)
        window.scale.y=1-lower;window.position.y=.869*lower
      }
    }
  }
  return {impact,update}
}
