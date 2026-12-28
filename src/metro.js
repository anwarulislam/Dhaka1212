import * as T from 'three'
import {Batch} from './streetlife-geometry.js'
import {ahead,linked} from './build-ahead.js'
import {alongTrack,metroStations,piers,rise,trackLength} from './metro-corridor.js'
import {box as shell,gateLine,pitch,platformOver} from './metro-plan.js'
import {car,column,cut,deck,doorways,frame,island,lamps,mast,nose,shed,tracks,wires} from './metro-models.js'
import {stationHall,stationShell} from './metro-station-art.js'
import {island as kerbAround,solids,squares} from './metro-ground.js'
import {stationRooms} from './transit-platform.js'
import {paintSigns} from './metro-signs.js'
import {boardLines,connections} from './metro-transfers.js'
import {trains} from './metro-timetable.js'

// How far anything of the railway is drawn. The haze leaves nothing beyond.
const reach=355,perBlock=6,hidden=13

// Piers that another part of the game draws itself, by number. The deck above
// them stays. Say it before the street is built, or at any time later.
const elsewhere=new Set(),stale=new Set()
const blockOf=index=>Math.floor(index/perBlock)
export function leavePier(number,left=true){
  const p=piers.find(p=>p.number===number)
  if(!p||elsewhere.has(number)===left)return
  if(left)elsewhere.add(number);else elsewhere.delete(number)
  stale.add(blockOf(p.index))
}

// The line is cut into blocks of six spans. A block is one mesh that follows
// the curve, built on approach and dropped again far away.
const blocks=[]
for(let i=0;i<piers.length;i+=perBlock){
  const from=i?piers[i].at:0,next=piers[i+perBlock],to=next?next.at:trackLength
  if(!next&&to-from<60&&blocks.length){blocks.at(-1).to=to;blocks.at(-1).last=piers.length;break}
  blocks.push({id:blocks.length,first:i,last:Math.min(piers.length,i+perBlock),from,to})
}
const cell=400,cells=new Map(),keyOf=(i,j)=>i*4096+j
for(const b of blocks){
  Object.assign(b,alongTrack((b.from+b.to)/2,{}));b.half=(b.to-b.from)/2
  const k=keyOf(Math.floor(b.x/cell),Math.floor(b.z/cell))
  if(!cells.has(k))cells.set(k,[])
  cells.get(k).push(b)
}
export function* buildBlock(b,city){
  const g=new Batch(),rings=new Map()
  const at=s=>{
    if(!rings.has(s)){const p=alongTrack(s,{});p.y=rise(s);rings.set(s,p)}
    return rings.get(s)
  }
  const on=(s,u,y)=>{const p=at(s);return [p.x+p.dz*u-b.x,y+p.y,p.z-p.dx*u-b.z]}
  const indoors=s=>metroStations.some(a=>Math.abs(a.at-s)<shell.half+2)
  deck(g,on,b.from,b.to,8,s=>!indoors(s))
  yield
  wires(g,on,b.from,b.to)
  for(let i=b.first;i<b.last;i++){
    const p=piers[i],q=new Batch()
    if(!indoors(p.at))mast(g,on,p.at)
    const half=kerbAround(city,p),left=elsewhere.has(p.number)
    if(half)island(q,half)
    else if(left)continue
    // The head follows the track, the column stands where the map script put it.
    const c=Math.cos(p.yaw),s=Math.sin(p.yaw),m=alongTrack(p.at,{}),x=p.legs?m.x:p.x,z=p.legs?m.z:p.z
    if(p.legs)frame(q,p.height,p.legs.map(l=>l.side));else if(!left)column(q,p.height,{side:-p.side})
    const k=g.p.length/3
    for(let j=0;j<q.p.length;j+=3)g.p.push(x-b.x+q.p[j]*c+q.p[j+2]*s,q.p[j+1],z-b.z-q.p[j]*s+q.p[j+2]*c)
    for(const v of q.c)g.c.push(v)
    for(const v of q.uv)g.uv.push(v)
    for(const v of q.i)g.i.push(v+k)
  }
  if(!b.first){shed(g,on,26,0);cut(g,on,0)}
  if(b.last===piers.length){shed(g,on,trackLength-26,trackLength);cut(g,on,trackLength)}
  yield
  const geo=yield* g.assemble()
  const {position:p,uv}=geo.attributes
  for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)+p.getZ(i))*.41,p.getY(i)*.32-p.getZ(i)*.37)
  return geo
}

export function createMetro(scene,texture){
  const both={vertexColors:true,side:T.DoubleSide}
  const concrete=new T.MeshLambertMaterial({...both,map:texture,color:new T.Color(1.46,1.46,1.46)})
  const body=new T.MeshStandardMaterial({vertexColors:true,metalness:.48,roughness:.29})
  const lit=new T.MeshBasicMaterial({vertexColors:true,color:new T.Color(2.17,2,1.67)})
  const solid=new T.MeshLambertMaterial(both)
  const glass=new T.MeshStandardMaterial({...both,transparent:true,opacity:.3,metalness:.35,roughness:.16,depthWrite:false})
  // Rooms get no sun. A little of their own colour stands for the lamps.
  const indoors=new T.MeshLambertMaterial(both),lamp={value:.3}
  indoors.onBeforeCompile=shader=>{
    shader.uniforms.lamp=lamp
    shader.fragmentShader='uniform float lamp;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*lamp;')
  }
  const materials={solid,inner:indoors,glass,lit}

  // Trains: closed cars, their lit windows, both driver's ends and the lamps.
  const pools=[]
  function pool(draw,material,count,shadow=true){
    const b=new Batch();draw(b)
    const mesh=new T.InstancedMesh(b.geometry(),material,count)
    mesh.frustumCulled=false;mesh.castShadow=mesh.receiveShadow=shadow
    mesh.layers.set(1);mesh.count=0;mesh.visible=false;mesh.name='metro-train'
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    pools.push(mesh);scene.add(mesh)
    return mesh
  }
  const window=new Batch(),hull=new Batch()
  car(hull,window)
  const cars=pool(b=>Object.assign(b,{p:hull.p,c:hull.c,i:hull.i,uv:hull.uv}),body,26)
  const windows=pool(b=>Object.assign(b,{p:window.p,c:window.c,i:window.i,uv:window.uv}),lit,26,false)
  const noses=pool(nose,new T.MeshStandardMaterial({...both,metalness:.4,roughness:.26}),10)
  const beams=pool(lamps,new T.MeshBasicMaterial({vertexColors:true}),10,false)
  const headlight=new T.Color(2.2,2.1,1.8),taillight=new T.Color(1.9,.12,.08)
  for(let i=0;i<10;i++)beams.setColorAt(i,headlight)
  const matrix=new T.Matrix4(),spot={}
  const near=(p,x,z,r=reach)=>(p.x-x)**2+(p.z-z)**2<r*r
  function put(mesh,s,sign,turned){
    if(mesh.count===mesh.instanceMatrix.count)return
    alongTrack(s,spot)
    const u=sign*tracks
    matrix.makeRotationY(spot.yaw+(sign<0!==turned?Math.PI:0))
    matrix.setPosition(spot.x+spot.dz*u,rise(s),spot.z-spot.dx*u)
    mesh.setMatrixAt(mesh.count++,matrix)
  }
  // Six cars around their middle. `without` is a car somebody else draws.
  function show(middle,sign,x,z,without=-1){
    for(let k=0;k<6;k++){
      const s=middle+sign*(2.5-k)*pitch
      if(s<hidden||s>trackLength-hidden||!near(alongTrack(s,spot),x,z))continue
      if(k!==without){put(cars,s,sign,false);put(windows,s,sign,false)}
      if(k===0||k===5){
        put(noses,s,sign,k===5)
        if(beams.count<beams.instanceMatrix.count)beams.setColorAt(beams.count,k?taillight:headlight)
        put(beams,s,sign,k===5)
      }
    }
  }

  // Blocks of the line.
  const built=new Set(),round=Array.from({length:8},(_,i)=>[Math.cos(i*Math.PI/4),Math.sin(i*Math.PI/4)])
  let grounds=null
  let seen=[],from=0,to=-1,atX=Infinity,atZ=Infinity
  function look(x,z){
    atX=x;atZ=z
    const next=[],i=Math.floor(x/cell),j=Math.floor(z/cell)
    for(let a=i-2;a<=i+2;a++)for(let c=j-2;c<=j+2;c++)for(const b of cells.get(keyOf(a,c))||[])
      if(near(b,x,z,reach+b.half))next.push(b)
    for(const b of built)if(!near(b,x,z,reach+b.half+130))drop(b)
    seen=next;from=Infinity;to=-Infinity
    for(const b of seen){from=Math.min(from,b.from);to=Math.max(to,b.to)}
  }
  function drop(b){scene.remove(b.mesh);b.mesh.geometry.dispose();b.mesh=null;b.release?.();b.release=null;built.delete(b)}
  function finish(b,geo){
    if(b.mesh)drop(b)
    b.mesh=new T.Mesh(geo,concrete)
    b.mesh.position.set(b.x,0,b.z);b.mesh.name='metro-line'
    b.mesh.castShadow=b.mesh.receiveShadow=true
    b.mesh.updateMatrixWorld();b.mesh.matrixAutoUpdate=false
    scene.add(b.mesh);built.add(b)
    // Columns beside the road stop a walker like the wall of a house does.
    b.release=grounds?.register([],piers.slice(b.first,b.last).flatMap(p=>p.legs||p).map(p=>round.map(([c,s])=>({x:p.x+c*1.1,y:p.z+s*1.1}))))
  }
  function wantBlock(b,urgent,city){
    ahead('metro-'+b.id,function*(){finish(b,yield* buildBlock(b,city))},urgent)
  }

  // Stations: the building from afar, the hall inside for whoever is close.
  const halts=metroStations.map(s=>({station:s,x:s.x,z:s.z,plan:stationRooms(s).plan,group:null,hall:null}))
  const groupOf=function*(kit,sheet,solidMaterial,shadow){
    const group=new T.Group()
    for(const [name,b] of Object.entries(kit)){
      if(!b.i.length)continue
      const geo=yield* b.assemble()
      const mesh=new T.Mesh(geo,name==='sign'?sheet:name==='solid'?solidMaterial:materials[name])
      mesh.castShadow=shadow&&name==='solid';mesh.receiveShadow=name==='solid'
      mesh.layers.set(1);mesh.name=name
      if(name==='glass')mesh.renderOrder=2
      group.add(mesh)
      yield
    }
    return group
  }
  function* raise(h,quality,city,ready){
    const s=h.station,lite=quality==='Performance',free=city?squares(city,s):[]
    yield
    const kit=yield* stationShell(h.plan,s.level,lite,free)
    const e=h.plan.hub.c,f=-h.plan.hub.s,compass=k=>{const x=e*k,z=f*k;return Math.abs(x)>Math.abs(z)?(x>0?1:3):z>0?2:0}
    const canvas=yield* paintSigns(s,[compass(1),compass(-1)],lite?.5:quality==='High'?.75:1,
      boardLines(connections(city?.busNetwork,{id:s.id,gates:h.plan.gates})))
    const map=new T.CanvasTexture(canvas)
    map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
    h.sheet=new T.MeshBasicMaterial({map,toneMapped:false})
    yield true
    const group=yield* groupOf(kit,h.sheet,solid,true)
    group.position.set(s.x,0,s.z);group.rotation.y=h.plan.hub.yaw;group.name='metro-station'
    h.leaves=gates();group.add(h.leaves);moveLeaves(h,1,0);moveLeaves(h,-1,0)
    yield* linked(ready,group)
    h.group=group;scene.add(group)
    h.release=grounds?.register(solids(s,free),[])
  }
  function* furnish(h,quality,ready){
    const {group,sheet}=h,kit=yield* stationHall(h.plan,h.station.level,quality==='Performance')
    const hall=yield* groupOf(kit,sheet,indoors,false)
    yield* linked(ready,hall)
    // Somebody may travel on while the hall is being built, and the station
    // around it is gone by the time it is ready.
    if(!group||h.group!==group){strip(hall);return}
    // New flaps lie in a heap until they are put to their gates.
    h.flaps=flaps(h);h.lane=undefined;hall.add(h.flaps)
    h.hall=hall;h.group.add(hall)
  }
  function strip(group){group?.traverse(o=>{if(o.isMesh&&!o.userData.shared)o.geometry.dispose();if(o.isInstancedMesh)o.dispose()})}
  function leave(h){
    strip(h.group);scene.remove(h.group);h.release?.()
    h.sheet.map.dispose();h.sheet.dispose()
    h.group=h.hall=h.sheet=h.leaves=h.flaps=h.release=null
    h.dim=h.lane=undefined;h.open=h.moved=0
  }
  function empty(h){h.group.remove(h.hall);strip(h.hall);h.hall=h.flaps=null}

  // Platform gates: two sliding leaves at each of the 24 doors, both sides.
  let leaf,flap
  function gates(){
    if(!leaf){
      const b=new Batch()
      b.box(0,.86,0,.07,.98,.9,0x6d8c8f);b.box(0,.24,0,.1,.34,.96,0xb6bfbd)
      for(const z of [-.45,.45])b.box(0,.74,z,.1,1.3,.06,0x4a565a)
      b.box(0,1.36,0,.11,.08,.96,0x14815e)
      leaf=b.geometry()
    }
    const m=new T.InstancedMesh(leaf,solid,96)
    m.frustumCulled=false;m.receiveShadow=true;m.layers.set(1);m.userData.shared=true
    return m
  }
  function moveLeaves(h,side,open){
    const y=h.station.level+platformOver
    let i=side>0?0:48
    for(let k=0;k<6;k++)for(const d of doorways)for(const e of [-1,1]){
      matrix.makeTranslation(side*4.19,y,(2.5-k)*pitch+d+e*(.49+open*.97))
      h.leaves.setMatrixAt(i++,matrix)
    }
    h.leaves.instanceMatrix.needsUpdate=true
  }
  function flaps(h){
    if(!flap){const b=new Batch();b.box(.24,.62,0,.46,.62,.05,0xc4574a);flap=b.geometry()}
    const m=new T.InstancedMesh(flap,indoors,10)
    m.frustumCulled=false;m.layers.set(1);m.userData.shared=true
    return m
  }
  function moveFlaps(h,lane,open){
    gateLine.lanes.forEach((p,i)=>{for(const e of [0,1]){
      const swing=i===lane?open*1.45:0
      matrix.makeRotationY(e?Math.PI-swing:swing)
      matrix.setPosition(p+(e?.5:-.5),h.plan.floor,h.plan.line)
      h.flaps.setMatrixAt(i*2+e,matrix)
    }})
    h.flaps.instanceMatrix.needsUpdate=true
  }

  // Trains that pass. A train in sight always runs on, also after the last
  // hour, and a new one comes from afar. Only after a jump in time or place do
  // they simply stand where the clock puts them.
  const met=new Map(),mine=[false,false]
  let turn=0,then=0,wasX=Infinity,wasZ=Infinity,warm=false
  function traffic(g,x,z,own){
    const now=g.clock.ordinal*1440+g.clock.minute,jump=Math.abs(now-then)>2||(x-wasX)**2+(z-wasZ)**2>80**2
    then=now;wasX=x;wasZ=z;turn++
    for(const sign of [1,-1]){
      const i=sign>0?1:0
      // The train of the passenger comes from transit.js instead.
      if(own?.sign===sign){mine[i]=true;if(!own.drawn)show(own.at,sign,x,z,own.exterior?-1:own.car);continue}
      const fresh=jump||mine[i],open=trains.serving(g.clock,sign,(from+to)/2);mine[i]=false
      trains.visible(g.clock,sign,from-60,to+60,(s,time,k)=>{
        const key=k*2+i
        if(met.get(key)!==turn-1&&!(open&&(fresh||!near(alongTrack(s,spot),x,z,330))))return
        met.set(key,turn);show(s,sign,x,z)
      })
    }
    if(met.size>80)for(const [key,at] of met)if(at<turn)met.delete(key)
  }

  return (dt,g)=>{
    const {x,z}=g.pos,quality=g.settings?.quality||'High',own=g.transit?.train,visit=g.transit?.visit
    grounds=g.city?.footpaths
    if((x-atX)**2+(z-atZ)**2>64)look(x,z)
    if(stale.size){for(const id of stale)if(blocks[id].mesh)drop(blocks[id]);stale.clear()}
    for(const b of seen){
      if(!b.mesh)wantBlock(b,near(b,x,z,b.half+130),g.city)
    }
    for(const h of halts){
      const d2=(h.x-x)**2+(h.z-z)**2
      if(d2>560**2){if(h.group)leave(h);continue}
      if(!h.group){if(d2<430**2)ahead('metro-station-'+h.station.id,()=>raise(h,quality,g.city,g.shadersReady),visit?.station.id===h.station.id||d2<150**2)}
      else{
        const here=visit?.station.id===h.station.id
        if(!h.hall&&(here||d2<75**2&&!g.transit?.riding))ahead('metro-hall-'+h.station.id,()=>furnish(h,quality,g.shadersReady),here)
        else if(h.hall&&!here&&d2>140**2)empty(h)
        const side=own?.station?.id===h.station.id?own.side:0
        if(side&&h.open!==own.open){h.open=own.open;moveLeaves(h,side,own.open);h.moved=side}
        else if(!side&&h.moved){moveLeaves(h,h.moved,0);h.moved=0;h.open=0}
        if(h.flaps&&(h.swing!==(here?visit.swing:0)||h.lane===undefined)){h.swing=here?visit.swing:0;h.lane=here?visit.lane:-1;moveFlaps(h,h.lane,h.swing)}
        const dim=g.blackout?.1:1
        if(h.dim!==dim)h.sheet.color.setScalar(h.dim=dim)
      }
    }
    lamp.value=g.blackout?.05:.3
    lit.visible=!g.blackout
    for(const m of pools)m.count=0
    // Their shaders are linked when the line comes into view, not when the
    // first train does.
    if(to>from&&!warm){warm=true;g.shadersReady?.({traverse:f=>pools.forEach(f)})}
    if(to>from&&g.clock)traffic(g,x,z,own)
    for(const m of pools){
      m.visible=m.count>0
      if(m.visible){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
    }
  }
}
