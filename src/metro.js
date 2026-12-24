import * as T from 'three'
import {Batch} from './streetlife-geometry.js'
import {alongTrack,spacing,supports,trackLength,metroStations} from './metro-corridor.js'

const steel=0x40474a,stone=0xaaa69d,deck=0xd0cdc1,shadow=0x817f79,white=0xeae9dc
// Parts are in metres. +Z follows the track, Y=0 is the road surface.
function column(b){
  b.tube([0,-.16,0],[0,.4,0],1.27,0x585450,14,1.11,true)
  b.tube([0,.35,0],[0,6.7,0],1.05,stone,16,.83,true)
  for(let i=0;i<6;i++)b.tube([0,.36+i*.21,0],[0,.57+i*.21,0],1.08-i*.006,i%2?0x363431:0xe4ab35,16,1.074-i*.006)
  for(const h of [1.66,3.63,5.63])b.tube([0,h,0],[0,h+.038,0],1.08-h*.034,shadow,16)
  b.loft(0,0,0,[[5.1,1,.89],[5.8,1.47,.95],[6.66,3.95,1.26],[7.01,4.02,1.26]],stone,12)
  b.box(0,7.14,0,7.44,.47,2.1,0x938e86)
  for(const s of [-1,1]){
    b.box(2.05*s,7.52,0,2.34,.39,1.65,steel)
    b.tube([.81*s,1.58,.67],[.81*s,6.76,.67],.055,0x605d51,5)
    b.tube([.81*s,6.76,.67],[2.33*s,7.59,.67],.053,0x544a41,5)
  }
}
function span(b){
  const l=spacing+.16
  for(const s of [-1,1]){
    b.box(2.09*s,7.95,0,3.84,.67,l,shadow)
    b.box(2.12*s,8.44,0,4.27,.39,l,stone)
    b.box(4.14*s,8.96,0,.25,1.23,l,stone)
    b.box(4.31*s,9.53,0,.25,.18,l,deck)
    b.box(4.245*s,8.58,0,.13,.17,l,shadow)
    b.box(4.265*s,8.78,0,.064,.13,l,0x7c9186)
    b.box(3.99*s,7.9,0,.114,.12,l,0x6d706c)
    for(const x of [1.35,2.8])b.box(x*s,8.784,0,.105,.3,l,steel)
    for(let i=-6;i<=6;i++){
      const z=i*spacing/13
      b.box(4.276*s,9.01,z,.052,.93,.028,0x716d66)
      b.box(2.1*s,7.61,z,3.76,.046,.039,0x504e4c)
    }
    b.tube([3.84*s,9.28,0],[3.84*s,14.08,0],.063,steel,7)
    b.tube([3.84*s,13.81,0],[1.68*s,13.81,0],.05,steel)
    b.tube([3.84*s,12.78,0],[2.95*s,13.81,0],.046,steel)
    b.tube([2*s,13.72,-l*.5],[2*s,13.72,l*.5],.026,steel,4)
  }
}
function train(b,lit){
  // Silver body with extruded windows, inset doors and roof equipment.
  const hull=0xd6ddda,green=0x14815e,glass=0x123442
  b.box(0,10.37,0,2.91,2.96,17.86,hull)
  b.box(0,11.88,0,2.7,.25,17.6,0xa0aaae)
  b.box(0,9,0,2.77,.55,17.38,steel)
  for(const z of [-5.8,0,5.8])b.box(0,12.21,z,1.86,.54,3.14,0x9eaaa8)
  for(const s of [-1,1]){
    const x=s*1.464
    b.box(x,10.69,0,.036,1.43,17.84,0x13302e)
    b.box(x,9.61,0,.057,.58,17.93,green)
    b.box(x,9.92,0,.058,.095,17.91,0xde301f)
    b.box(x,11.59,0,.038,.15,17.86,green)
    for(let i=-4;i<=4;i++){
      const z=i*1.947
      if(i%2===0){
        b.box(x,10.75,z,.071,1.17,1.69,glass)
        lit.box(x*1.024,11.15,z,.018,.076,1.51,0xffefbe)
      }else{
        b.box(x,10.47,z,.081,2.25,1.54,hull)
        for(const w of [-.36,.36])b.box(x*1.032,10.76,z+w,.025,1.02,.54,glass)
        b.box(x*1.032,10.47,z,.025,2.26,.035,steel)
      }
    }
    b.box(0,10.53,s*8.97,2.86,2.66,.18,green)
    b.box(0,10.95,s*9.064,2.46,1.37,.08,glass)
    for(const w of [-1,1])lit.box(w,9.81,s*9.078,.43,.21,.11,0xfff6df)
  }
  b.box(0,10.33,-9.29,2.3,2.37,.63,0x303938)
  b.tube([0,12.24,-5],[0,13,-4],.057,steel)
  b.tube([0,13,-4],[0,13.69,-5.31],.057,steel)
  b.box(0,13.72,-5.31,1.63,.061,.12,steel)
}
function station(b,lit){
  b.box(0,7.61,0,16.91,1.13,73,stone)
  for(const s of [-1,1]){
    b.box(6.26*s,8.96,0,4.57,1.81,72,deck)
    b.box(8.47*s,10.99,0,.13,3.76,72,0x294749)
    b.box(8.52*s,9.53,0,.33,.81,72,0x117563)
    for(let j=-11;j<=11;j++){
      const z=j*3.17
      b.box(8.54*s,11.52,z,.19,3.72,.155,stone)
      lit.box(8.55*s,12.28,z+1.53,.06,.097,2.72,0xffedca)
      b.box(5.4*s,7.05,z,6.23,.38,.36,shadow)
    }
    for(let k=0;k<12;k++){
      const P=(i,z)=>[s*9.28*Math.sin(i*.12),13.45+3.96*Math.cos(i*.12),z]
      b.quad(P(k,-37),P(k,37),P(k+1,37),P(k+1,-37),0x4a797d)
      for(const z of [-37,37])b.tube(P(k,z),P(k+1,z),.163,white)
    }
  }
}
export function createMetro(scene,texture){
  const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  const glass=new T.MeshStandardMaterial({vertexColors:true,metalness:.48,roughness:.29})
  const emit=new T.MeshBasicMaterial({vertexColors:true,color:new T.Color(2.17,2,1.67)})
  const concrete=new T.MeshLambertMaterial({vertexColors:true,map:texture,side:T.DoubleSide,color:new T.Color(1.46,1.46,1.46)})
  const meshes=[]
  function make(b,m=mat,count=27){
    const geo=b.geometry()
    if(m===concrete){
      const {position:p,uv}=geo.attributes
      for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)+p.getZ(i))*.41,p.getY(i)*.32-p.getZ(i)*.37)
    }
    const mesh=new T.InstancedMesh(geo,m,count)
    mesh.frustumCulled=false;mesh.receiveShadow=mesh.castShadow=m!==emit
    if(m!==concrete)mesh.layers.set(1)
    mesh.count=0;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    meshes.push(mesh);scene.add(mesh)
    return mesh
  }
  const body=new Batch(),lamp=new Batch(),deck=new Batch(),pier=new Batch(),roof=new Batch(),light=new Batch()
  train(body,lamp);span(deck);column(pier);station(roof,light)
  const pillars=make(pier,concrete),track=make(deck,concrete),cars=make(body,glass,20),windows=make(lamp,emit,20)
  const halt=make(roof,mat,5),ceiling=make(light,emit,5)
  const matrix=new T.Matrix4(),scale=new T.Vector3()
  function put(o,p,side=0,length=1,reverse=false){
    if(o.count===o.instanceMatrix.count)return
    matrix.makeRotationY(p.yaw+(reverse?Math.PI:0))
    if(length!==1)matrix.scale(scale.set(1,1,length))
    matrix.setPosition(p.x+Math.cos(p.yaw)*side,0,p.z-Math.sin(p.yaw)*side)
    o.setMatrixAt(o.count++,matrix)
  }
  const sections=supports.slice(0,-1).map((a,i)=>{
    const b=supports[i+1]
    return {x:(a.x+b.x)*.5,z:(a.z+b.z)*.5,yaw:Math.atan2(b.x-a.x,b.z-a.z)}
  })
  let time=0,inView=false
  return (dt,g)=>{
    const {x,z}=g.pos
    const near=p=>(p.x-x)**2+(p.z-z)**2<355**2
    const show=x< -2010&&z< -2790&&supports.some(near)
    if(!show){
      if(inView)for(const o of meshes)o.visible=false
      inView=false;return
    }
    if(!inView)time=0
    inView=true;time+=dt
    for(const o of meshes)o.count=0
    for(let i=0;i<supports.length;i++)if(near(supports[i])){
      put(pillars,supports[i])
      if(sections[i])put(track,sections[i],0,1.02)
    }
    for(const p of metroStations)if(near(p)){put(halt,p);put(ceiling,p)}
    // Run paired six-car services. Each car's transform samples the
    // curve independently, including the track offset on a bend.
    for(const sign of [-1,1]){
      const ride=g.transit?.train
      if(ride&&ride.sign===sign){
        // The player occupies car two. Its exterior is hidden in the
        // carriage camera so that windows show the real passing street.
        for(let j=-1;j<=4;j++){
          if(j===0&&!ride.exterior)continue
          const p=alongTrack(ride.at-j*18.74*sign)
          put(cars,p,sign*2.08,1,sign<0);put(windows,p,sign*2.08,1,sign<0)
        }
        continue
      }
      const interval=655
      const head=((sign<0?647:125)+time*sign*15.4+interval*10000)%interval
      for(let start=head-interval;start<trackLength+interval;start+=interval){
        for(let j=0;j<6;j++){
          const s=start-j*18.74*sign
          if(s<=0||s>=trackLength)continue
          const p=alongTrack(s)
          if(near(p)){put(cars,p,sign*2.08,1,sign<0);put(windows,p,sign*2.08,1,sign<0)}
        }
      }
    }
    for(const o of meshes){o.instanceMatrix.needsUpdate=true;o.visible=o.count>0&&!(g.blackout&&o.material===emit)}
  }
}
