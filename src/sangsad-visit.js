// Puts the Parliament in the city. Everything here is built on approach, in
// small steps, and let go again when the player has left the area.
import * as T from 'three'
import {ahead,linked,rush,underway} from './build-ahead.js'
import {frame,toWorld,fromWorld,lake,yard,rims,inside,edgeDistance} from './sangsad-map.js'
import {assembly} from './sangsad-building.js'
import {ground,grove,nearest,fence,pickets,bays,lamps,lampPosts,haze} from './sangsad-grounds.js'
import {mortar} from './sangsad-mason.js'
import {createLake} from './sangsad-water.js'
import {createSangsadDay} from './sangsad-day.js'

const near=640,gone=790,key='sangsad-precinct'

// How far (u,v) is from the lake, 0 for somebody above it.
export const toShore=(u,v)=>inside(lake,u,v)?0:edgeDistance(lake,u,v)

// Does a circle of the generated city touch the west or the east of the grounds,
// which no plot covers? Houses are also kept off the narrow bank between Lake
// Road and the crescent lake. Posts, trees and the railing there may stay.
export function beyond(u,v,r=0){
  if(r>4&&v<-270&&v>-300&&u>-372&&u<356)return true
  if(u>-380&&u<330||u<-570-r||u>490+r||v<-250-r||v>425+r)return false
  return inside(yard,u,v)||rims.some(line=>line.some((p,i)=>i&&edgeDistance([line[i-1],p],u,v)<r*.85))
}

export function createSangsad(g,scene,cam){
  const {city}=g,taken=city?.reserved
  if(taken)city.reserved=(x,z,r=0)=>taken(x,z,r)||beyond(...fromWorld(x,z),r)
  let node,water,groves,rails,quality,base,low=[],ready=false,seen=-1,shore=0
  const day=createSangsadDay(g),list=bays(),ob=new T.Object3D(),last=new T.Vector3(1e9,0,0)
  const mesh=(geometry,material=mortar(haze))=>{const m=new T.Mesh(geometry,material);m.receiveShadow=true;return m}
  function* build(){
    const made=new T.Group(),flat=[]
    made.position.set(frame.x,0,frame.z);made.rotation.y=frame.yaw;made.name='Jatiya Sangsad'
    let job=assembly(),step
    while(!(step=job.next()).done)yield
    const building=mesh(step.value.geometry());building.name='Assembly building';made.add(building)
    yield
    for(const make of [ground,fence]){
      job=make();while(!(step=job.next()).done)yield
      const m=mesh(step.value.geometry());made.add(m);flat.push(m);yield
    }
    const post=lamps(),stands=lampPosts(),lights=new T.InstancedMesh(post,mortar(haze),stands.length)
    stands.forEach(([x,z,y],i)=>{ob.position.set(x,y,z);ob.rotation.set(0,i,0);ob.scale.setScalar(1);ob.updateMatrix();lights.setMatrixAt(i,ob.matrix)})
    lights.computeBoundingSphere();made.add(lights);flat.push(lights)
    yield
    const row=new T.InstancedMesh(pickets(),mortar(haze),64)
    row.count=0;row.frustumCulled=false;row.receiveShadow=true;made.add(row);flat.push(row)
    made.updateMatrixWorld(true)
    const pool=createLake(lake,building,cam);made.add(pool.water)
    yield* linked(g.shadersReady,made)
    scene.add(made)
    node=made;water=pool;base=building;rails=row;low=flat;ready=true;seen=-1;last.set(1e9,0,0);day?.attach(made)
  }
  function drop(){
    if(!node)return
    day?.detach();clear(groves);water.dispose();node.removeFromParent()
    node.traverse(o=>{if(o.isMesh&&o!==water.water){o.geometry.dispose();o.dispose?.()}})
    node=water=groves=rails=base=null;low=[];ready=false;quality=''
  }
  function clear(group){
    if(!group)return
    group.removeFromParent();for(const o of group.children){o.geometry.dispose();o.dispose()}
  }
  // The nearest bays of the fence get their real pickets.
  function dress(u,v){
    let n=0
    const reach=g.settings.quality==='Performance'?26:48
    for(const [x,z,turn] of list){
      if(n>=rails.instanceMatrix.count||Math.abs(x-u)>reach||Math.abs(z-v)>reach)continue
      ob.position.set(x,0,z);ob.rotation.set(0,turn,0);ob.scale.setScalar(1);ob.updateMatrix();rails.setMatrixAt(n++,ob.matrix)
    }
    rails.count=n;rails.instanceMatrix.needsUpdate=true
  }
  return {
    get node(){return node},
    // `hidden` is 2 for a player in a room without a view, and 1 behind the
    // garden wall of the museum, where only the tall building shows.
    update(dt,hidden=0){
      const p=g.pos,far=Math.hypot(p.x-frame.x,p.z-frame.z)
      if(far>near&&!node||g.landmarks?.remote){if(node)drop();return}
      if(far>gone)return drop()
      if(!ready){
        ahead(key,build,far<470)
        if(!underway())rush(key)
        if(!ready)return
      }
      if(quality!==g.settings.quality){
        quality=g.settings.quality;clear(groves);groves=grove(quality);node.add(groves);last.set(1e9,0,0);seen=-1
      }
      if(Math.hypot(p.x-last.x,p.z-last.z)>4){
        last.copy(p);const [u,v]=fromWorld(p.x,p.z);dress(u,v);nearest(groves,u,v);shore=toShore(u,v)
        // Shadows only reach some fifty metres. Nothing here casts one before.
        const close=far<190
        base.castShadow=close
        for(const o of groves.children)o.castShadow=far<560
      }
      if(hidden!==seen){
        seen=hidden;node.visible=hidden<2
        for(const o of low)o.visible=!hidden
        groves.visible=water.water.visible=!hidden
      }
      if(!hidden)water.update(scene,g,quality,shore)
      day?.update(dt)
    },
    day,
    reset(){day?.reset();drop()}
  }
}
export {toWorld}
