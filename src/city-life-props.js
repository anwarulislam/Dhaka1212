import * as T from 'three'
import {districtKits,paintDistrictProps} from './district-props.js'
import {districtStyle,zoneAt} from './district.js'
import {rows,racks,kerbRun,poleAt,choose,stalls} from './district-kerbs.js'
import {medianAt,onMedian} from './median.js'
import {median,ridingWidth} from './ride-footpaths.js'
import {zoneLamps} from './district-lamps.js'
import {closestPier} from './metro-corridor.js'
import {Batch} from './streetlife-geometry.js'
import {atlas,rigPole,cables,cart,flutter} from './streetlife.js'
import {streetCanopy} from './street-canopy.js'
import {decalTexture} from './world.js'
import {shopSites} from './shop-stock.js'

function seeded(n){
  let seed=Math.imul(n,31337)+856
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}

// All poles use one text sheet. Each face has a fixed row so turning a
// corner doesn't allocate new materials or fetch any remote street labels.
function streetNames(scene){
  const limit=24,row=72,w=512
  const canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=row*limit
  const ctx=canvas.getContext('2d')
  const tex=new T.CanvasTexture(canvas)
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  const positions=new T.BufferAttribute(new Float32Array(limit*12),3)
  const uv=new T.BufferAttribute(new Float32Array(limit*8),2)
  const geo=new T.BufferGeometry(),indexes=[]
  for(let i=0;i<limit;i++){
    const k=i*4,top=1-(i+.022)/limit,bottom=1-(i+.977)/limit
    uv.setXY(k,0,bottom);uv.setXY(k+1,1,bottom);uv.setXY(k+2,1,top);uv.setXY(k+3,0,top)
    indexes.push(k,k+1,k+2,k,k+2,k+3)
  }
  geo.setIndex(indexes);geo.setAttribute('position',positions);geo.setAttribute('uv',uv)
  const signs=new T.Mesh(geo,new T.MeshBasicMaterial({map:tex}))
  signs.frustumCulled=false;scene.add(signs)
  const labels=[]
  return list=>{
    const count=Math.min(limit,list.length)
    let changed=false
    for(let i=0;i<count;i++){
      const {x,z,dx,dz,name}=list[i]
      const k=i*4
      for(let j=0;j<4;j++){
        const r=(j===1||j===2)?1.62:-1.62
        positions.setXYZ(k+j,x+dz*r+dx*.19,j<2?3.86:4.42,z-dx*r+dz*.19)
      }
      if(labels[i]===name)continue
      labels[i]=name
      changed=true
      const y=row*i
      ctx.fillStyle='#075949';ctx.fillRect(0,y,w,row)
      ctx.strokeStyle='#fff7d9';ctx.lineWidth=2;ctx.strokeRect(5,y+5,w-10,row-10)
      ctx.textAlign='center';ctx.textBaseline='middle'
      ctx.fillStyle='#fff8e8';ctx.font='bold 43px "Barlow Condensed","Noto Sans Bengali",sans-serif'
      ctx.fillText(name,254,y+row*.51,w-44)
    }
    geo.setDrawRange(0,count*6)
    positions.needsUpdate=true
    if(changed)tex.needsUpdate=true
  }
}

// Over-water spans have their own swept lamp columns and linear lights.
// No suspended telephone wires, market stalls or street trees on the deck.
function bridgeLamp(column,light){
  const base=8.55,steel=0x58666a,trim=0xdedcca
  column.tube([base,.128,0],[base,.88,0],.238,steel,10,.187,true)
  column.tube([base,.81,0],[base,5.9,0],.154,steel,10,.084,true)
  for(const y of [.53,.61,.69])column.tube([base,y,0],[base,y+.04,0],.235,0xd6a962,10)
  let a=[base,5.9,0]
  for(let i=1;i<=13;i++){
    const theta=i*Math.PI/26
    const b=[base-3.36*(1-Math.cos(theta)),5.9+1.69*Math.sin(theta),0]
    column.tube(a,b,.105,trim,8)
    light.tube([a[0]-.082,a[1]-.088,0],[b[0]-.082,b[1]-.088,0],.047,0x91f7e8,6)
    a=b
  }
  column.tube([base,5,0],[base-2.13,7.45,0],.044,steel,6)
  column.box(5.19,7.565,0,.98,.095,.36,steel)
  light.box(5.19,7.483,0,.92,.079,.317,0xffdca2)
}

// Doors of the playable shops by the street they open on.
function doorsBeside(city){
  const doors=new Map()
  for(const s of shopSites(city)){
    const e=city.nearest(s.stop.x,s.stop.z).edge
    if(!doors.has(e))doors.set(e,[])
    doors.get(e).push(s.door)
  }
  return doors
}
// What stands along the kerbs of one edge: poles, trees, planters and stalls.
// The drawing below, two-wheelers, event walkers and cycle racks all read the
// same list. Named zones have a row of their own in district-kerbs.js.
export function streetLayout(city,doorsByEdge=doorsBeside(city)){
  const cache=new Map()
  // Clipped hedges along a median, with a gap at every pole and tree so that
  // people still get through. Uses no random number, or all other props of the
  // street would change places.
  function hedges(e,side,{from,to},point,free,out,since,dx,dz){
    // Where a two-wheeler can get across, by the rule it rides by, no hedge may
    // close the way.
    const shut=(t,o)=>{const q=point(t,o),hit=city.surface(q.x,q.z,ridingWidth);return !hit||median(city,hit,q.x,q.z)}
    // The middle of the strip nearly always settles it.
    const barred=(t,wide)=>{
      if(shut(t,wide/2))return true
      for(let o=.2;o<wide;o+=.4)if(shut(t,o))return true
      return false
    }
    const taken=out.slice(since).map(p=>[(p.x-e.start.x)*dx+(p.z-e.start.z)*dz,p.type==='bed'||p.type==='palm'?4.3:2.9])
    let t=from+4.2,next
    for(;t<to-4;t=next){
      const clash=taken.find(([at,r])=>Math.abs(at-t)<r)
      // Always onwards, whatever the rounding says.
      next=clash?Math.max(t+.3,clash[0]+clash[1]+.01):t+5.4
      if(clash)continue
      const wide=medianAt(city,e,-side,t),q=point(t,.68)
      // Two hedges need a little over two metres. A narrower strip has one row.
      if(wide<1.15||wide<2.1&&side<0||medianAt(city,e,-side,t-2)<1.15||medianAt(city,e,-side,t+2)<1.15||!free(q)||!free(point(t-2,.68))||!free(point(t+2,.68)))continue
      if(![0,-2.4,2.4].every(d=>barred(t+d,wide)))continue
      out.push({...q,type:'bed',dx:dx*side,dz:dz*side,hedge:true,style:0})
    }
  }
  return function generate(e){
    if(cache.has(e))return cache.get(e)
    const out=[]
    if(cache.size>1400)cache.clear()
    cache.set(e,out)
    const random=seeded(e.id+1)
    const doors=doorsByEdge.get(e)
    const doorway=(p,r)=>doors?.some(d=>(d.x-p.x)**2+(d.z-p.z)**2<r*r)
    const dx=e.dx/e.length,dz=e.dz/e.length
    const x=(e.start.x+e.end.x)/2,z=(e.start.z+e.end.z)/2
    const bridge=e.length>34&&city.isWater(x,z)&&city.isWater(x+dz*12,z-dx*12)&&city.isWater(x-dz*12,z+dx*12)
    const area=districtStyle(x,z),row=bridge?undefined:rows[zoneAt(x,z)]
    const garden=area==='gulshan',sports=area==='mirpur'
    const run=kerbRun(e,bridge?19:row?row.every:garden?24:27),{to,length,count,step}=run
    const rack=(q,r)=>racks.some(([u,v])=>(q.x-u)**2+(q.z-v)**2<r*r)
    if(length<0)return out
    for(const side of [1,-1]){
      const point=(t,offset)=>({x:e.start.x+t*dx+side*dz*(e.width*.5+offset),z:e.start.z+t*dz-side*dx*(e.width*.5+offset)})
      let prev
      // Nobody sells on the strip between two carriageways. Where a stall would
      // stand grows a low hedge, and more of it between the poles and trees.
      const planted=t=>onMedian(city,e,-side,t),row0=out.length
      const isOpen=p=>!city.reserved?.(p.x,p.z,2.25)&&!city.surface(p.x,p.z,.14)&&!closestPier(p.x,p.z,4.6)
      for(let i=0;i<count;i++){
        const t=poleAt(run,i),p=point(t,.53)
        if(isOpen(p)&&!doorway(p,1.98)){
          const post={...p,type:'pole',dx:dx*side,dz:dz*side,width:e.width,edge:e,side,bridge,area,row,
            heavy:!row||i%row.heavy===0,
            flag:side===1&&step>10&&e.rank<5&&!garden&&!sports&&random()<(row?row.flags??0:.105)&&isOpen(point(t,-e.width-.53)),
            plate:e.name&&i%3===0&&side===1}
          if(prev&&step>10){
            if(side===1)prev.wire=step
            else post.wire=step
          }
          if(step>10||length>8||random()<.42)out.push(post)
          prev=post
        }else prev=null
        if(step<9||bridge)continue
        if(row?.slots){
          for(const [share,kinds] of row.slots){
            const type=choose(kinds,random()),pick=random(),large=type==='tree'||type==='palm'
            const q=point(t+share*step,large||type==='bed'?.61:.63)
            if(!type||t+share*step>to||!isOpen(q)||rack(q,type==='bed'?4.1:3.1)||doorway(q,large?2.3:type==='bed'?3.6:3))continue
            if(stalls.has(type)&&planted(t+share*step))continue
            out.push({...q,type,dx:dx*side,dz:dz*side,hedge:type==='bed'&&!!row.hedge,style:type==='tree'?row.trees[Math.floor(pick*row.trees.length)]:Math.floor(pick*3)})
          }
        }else if(garden&&step>12){
          for(const f of [.195,.534,.84]){
            const q=point(t+f*step,.61)
            if(t+f*step>to||!isOpen(q))continue
            const type=f===.534?((i+(side===1?1:0))%3===1?'tree':'palm'):'bed'
            // A flower bed extends 2.1 m each side of its centre. Keep a
            // walking lane between the curb and a playable doorway.
            if(doorway(q,type==='bed'?3.6:2.3))continue
            out.push({...q,type,dx:dx*side,dz:dz*side,style:(i+1)%3})
          }
        }else{
          const q=point(t+.48*step,.63)
          if(isOpen(q)&&!doorway(q,3)){
            const type=row?row.row[(i+(side===1?0:2)+e.id)%6]
              :sports?(random()<.24?'tree':random()<.57?'cart':'tea')
              :random()<.18&&e.kind!=='motorway'?'cart':'tree'
            const style=Math.floor(random()*3)
            if(!stalls.has(type)||!planted(t+.48*step))out.push({...q,type,dx:dx*side,dz:dz*side,style})
          }
        }
      }
      if(!bridge)hedges(e,side,run,point,q=>isOpen(q)&&!rack(q,4.1)&&!doorway(q,3.6),out,row0,dx,dz)
      // Bollards guard the first metres behind a crossing.
      if(row?.bollards&&step>18)for(const [node,at] of [[e.start,u=>run.from+u],[e.end,u=>to-u]]){
        if(node.links.length<3)continue
        for(let k=0;k<row.bollards;k++){
          const q=point(at(.5+k*1.25),.32)
          if(isOpen(q)&&!rack(q,3.1)&&!doorway(q,2.3))out.push({...q,type:'bollard',dx:dx*side,dz:dz*side})
        }
      }
    }
    return out
  }
}

export function createStreetProps(scene,city){
  const rand=seeded(1212),map=atlas(rand)
  paintDistrictProps(map,seeded(7273))
  const solid=new T.MeshLambertMaterial({map,side:T.DoubleSide,vertexColors:true})
  const leaves=new T.MeshLambertMaterial({map,side:T.DoubleSide,vertexColors:true,alphaTest:.37})
  // A chase camera can pass through a leaf card even when the trunk is
  // metres away. Thin only the nearest foliage pixels. Keep the street,
  // other objects, the shadow pass and the camera's steering untouched.
  // A shared, slowly travelling gust. Only flexible tips move, keeping the
  // trunk, roots, walking surfaces and collision anchors fixed. No CPU
  // animation loop per tree and no instance buffers to upload each frame.
  const breeze={value:new T.Vector2()}
  leaves.onBeforeCompile=shader=>{
    shader.uniforms.breeze=breeze
    shader.vertexShader='uniform vec2 breeze;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      #ifdef USE_INSTANCING
        float flex = smoothstep(3.8, 8., position.y);
        float phase = dot(instanceMatrix[3].xz, vec2(.128,.079)) + breeze.x;
        float wave = sin(phase + .36 * position.y) + .33 * sin(2.27 * phase + position.x);
        transformed.xz += flex * wave * breeze.y * vec2(.82,.42);
      #endif
    `)
    shader.fragmentShader=shader.fragmentShader.replace('#include <alphatest_fragment>',`
      float leafDepth = 1.0 / gl_FragCoord.w;
      // Bark samples the white patch in the bottom right of the atlas.
      if (leafDepth < 3.5 && vMapUv.y > .025) {
        float grain = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
        if (grain >= smoothstep(1.8, 3.5, leafDepth)) discard;
      }
      #include <alphatest_fragment>
    `)
  }
  const lights=new T.MeshBasicMaterial({map,vertexColors:true,color:new T.Color(1.8,1.6,1.24)})
  const halo=decalTexture('#ffc174',.1)
  const glow=new T.PointsMaterial({map:halo,blending:T.AdditiveBlending,depthWrite:false,transparent:true,size:3.3,fog:true})
  const wash=new T.MeshBasicMaterial({map:halo,blending:T.AdditiveBlending,depthWrite:false,transparent:true})
  const glowPositions=new T.BufferAttribute(new Float32Array(72*3),3)
  const glowMesh=new T.Points(new T.BufferGeometry().setAttribute('position',glowPositions),glow)
  glowMesh.frustumCulled=false;scene.add(glowMesh)
  scene.userData.streetLamps=glowMesh
  const displayNames=streetNames(scene),all=[]
  function instances(batch,material,n,cast=false){
    const geo=batch instanceof Batch?batch.geometry():batch
    const mesh=new T.InstancedMesh(geo,material,n)
    mesh.castShadow=cast;mesh.receiveShadow=true
    // Transparent and cutout foliage, wires and stall microgeometry are
    // smaller than a pixel in the wet-road buffer.
    if(cast||material===solid)mesh.layers.set(1)
    mesh.frustumCulled=false;mesh.count=0
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    all.push(mesh);scene.add(mesh)
    return mesh
  }
  const pool=instances(new T.PlaneGeometry(10,13).rotateX(-Math.PI/2),wash,72)
  const posts=new Batch(),lamps=new Batch(),harness=new Batch(),flags=new Batch()
  rigPole(posts,lamps,0,true,true)
  cables(harness,0,24,rand)
  flutter(flags,0,0,rand)
  const supports=instances(posts,solid,72,true),bulbs=instances(lamps,lights,72)
  const wires=instances(harness,solid,96),banners=instances(flags,solid,16)
  const column=new Batch(),strip=new Batch(),rail=new Batch()
  bridgeLamp(column,strip)
  rail.tube([8.55,.835,0],[8.55,.835,24],.051,0xff8041,5)
  const bridgePosts=instances(column,solid,44,true),bridgeLight=instances(strip,lights,44),bridgeRail=instances(rail,lights,44)
  const canopy=streetCanopy(instances,leaves),carts=[]
  for(let i=0;i<3;i++){
    // Preserve the cart paint and produce sequence from the original
    // street kit (one height and five draws for each of eight branches).
    for(let k=0;k<41;k++)rand()
    const booth=new Batch()
    cart(booth,0,rand)
    carts.push(instances(booth,solid,9,true))
  }
  const kit=districtKits(instances,solid,leaves,lights,seeded(2567))
  const zone=zoneLamps(instances,solid,leaves,lights),paint=new T.Color()
  function placeKit(key,x,z,dx,dz,width=1){
    for(const m of kit.groups[key])put(m,x,z,dx,dz,0,width)
  }
  // A common instanced mesh keeps tiny street details out of the road
  // rebuilding path. The origin is at the lamp column, .53m off the curb.
  const scraps=new Batch(),metal=new Batch(),cast=0x2a3031
  const debris=seeded(99035)
  for(let i=0;i<31;i++){
    const x=-.58-debris()**2*1.21,z=debris()*15.8-7.9,s=.025+debris()**3*.074
    const col=[0xb2a990,0xd8d1b4,0x6a513e,0xafa48d,0x674333,0xa27a56,0xa19d87][i%7]
    scraps.quad([x-s,.016,z-.5*s],[x,.014,z-s],[x+s,.023,z+s*.36],[x,.016,z+s],col)
  }
  metal.box(-.854,.009,0,.504,.018,.83,cast)
  for(let i=-6;i<=6;i++)metal.box(-.854,.023,.062*i,.462,.009,.024,0x646769)
  for(const side of [-1,1])metal.box(-.854+side*.233,.023,0,.034,.011,.79,0x606163)
  const lid=new Batch()
  lid.tube([0,.003,0],[0,.019,0],.39,0x3a3a38,24,.39,true)
  lid.tube([0,.019,0],[0,.024,0],.337,0x535555,24,.337,true)
  for(let j=-4;j<=4;j++)for(let k=-4;k<=4;k++)if(j*j+k*k<21)lid.box(j*.065,.027,k*.065,.026,.008,.046,0x353332)
  const litter=instances(scraps,solid,42),drains=instances(metal,solid,42),covers=instances(lid,solid,8)
  const matrix=new T.Matrix4(),scale=new T.Vector3()
  function put(mesh,x,z,dx,dz,origin=0,width=1,length=1,h=0){
    if(mesh.count===mesh.instanceMatrix.count)return
    matrix.makeRotationY(Math.atan2(dx,dz))
    if(width!==1||length!==1)matrix.scale(scale.set(width,1,length))
    matrix.setPosition(x-origin*dz*width,h,z+origin*dx*width)
    mesh.setMatrixAt(mesh.count++,matrix)
  }
  const generate=streetLayout(city)
  // The active street list changes at 14 m. Keep only the nearby furniture
  // for two-wheeler clearance, including items from intersecting streets.
  const kerbProps=city.kerbProps=[]
  function rebuild(pos,edges){
    for(const mesh of all)mesh.count=0
    const choices=[]
    for(const e of edges){
      for(const p of generate(e)){
        const d=(pos.x-p.x)**2+(pos.z-p.z)**2
        if(d<(p.type==='pole'?114:p.type==='tree'||p.type==='palm'?98:66)**2){p.range=d;choices.push(p)}
      }
    }
    choices.sort((a,b)=>a.range-b.range)
    kerbProps.length=0
    for(const p of choices){
      if(p.range>22**2)break
      kerbProps.push(p)
    }
    canopy.select(choices)
    const plates=[],used=new Set()
    let n=0
    for(const p of choices){
      const {x,z,dx,dz,type,style}=p
      if(type==='tree')continue
      if(p.hedge){
        for(const mesh of zone.hedge)put(mesh,x,z,dx,dz)
      }else if(kit.groups[type]){
        placeKit(type,x,z,dx,dz)
      }else if(type==='cart'){
        put(carts[style],x,z,dx,dz,9.98)
      }else if(type==='bollard'){
        put(zone.bollards,x,z,dx,dz)
      }else if(n<72){
        const {row}=p,pole=row?row.pole:p.area==='gulshan'?'garden':p.area==='mirpur'?'sports':'utility',lamp=zone.groups[pole]
        if(p.bridge){
          put(bridgePosts,x,z,dx,dz,8.55)
          put(bridgeLight,x,z,dx,dz,8.55)
          if(p.wire)put(bridgeRail,x+2.21*dz,z-2.21*dx,dx,dz,8.55,1,p.wire/24)
        }else if(lamp){
          put(lamp.post,x,z,dx,dz)
          if(lamp.post.count)lamp.post.setColorAt(lamp.post.count-1,paint.setHex(row.colour??0xb9beba))
          put(lamp.light,x,z,dx,dz)
        }else if(pole!=='utility'){
          placeKit(pole,x,z,dx,dz)
        }else{
          put(p.heavy?supports:zone.plain,x,z,dx,dz,8.55)
          put(bulbs,x,z,dx,dz,8.55)
          if(p.wire)put(wires,x,z,dx,dz,8.55,1,p.wire/24)
          // The lanes carry a second, slacker bundle under the first. From
          // farther away the two are one black line.
          if(p.wire&&row?.dense&&p.range<52**2)put(wires,x,z,dx,dz,8.55,1.1,p.wire/24,-.52)
          if(p.flag){
            put(banners,x,z,dx,dz,8.55,(p.width+1.06)/17.1)
            if(p.area==='old')placeKit('strings',x,z,dx,dz,(p.width+1.06)/10)
          }
        }
        if(!p.bridge&&p.range<55**2){
          put(drains,x,z,dx,dz)
          if(row?!row.clean:p.area!=='gulshan')put(litter,x,z,dx,dz)
          if(p.side===1&&p.edge.id%2&&p.wire){
            const off=p.width*.36
            put(covers,x-dz*off,z+dx*off,dx,dz)
          }
        }
        const lx=x-3.36*dz,lz=z+3.36*dx
        glowPositions.setXYZ(n++,lx,lamp?.head??7.36,lz)
        put(pool,lx,lz,dx,dz,0,1,1,.032)
        if(p.plate&&!used.has(p.edge.id)){
          const name=p.edge.name
          plates.push({x,z,dx,dz,name},{x,z,dx:-dx,dz:-dz,name})
          used.add(p.edge.id)
        }
      }
    }
    for(const mesh of all){
      mesh.instanceMatrix.needsUpdate=true
      if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
      mesh.visible=mesh.count>0
    }
    glowPositions.needsUpdate=true;glowMesh.geometry.setDrawRange(0,n)
    displayNames(plates)
  }
  function light(g){
    canopy.update(g.pos,g.settings?.quality)
    breeze.value.set(g.time*1.67,.038+.055*(g.rain||0))
    const power=g.blackout?0:Math.max(0,1-(scene.fog?.color.r??1))
    for(const mesh of kit.lit)mesh.visible=mesh.count>0&&!g.blackout
    for(const mesh of zone.lit)mesh.visible=mesh.count>0&&!g.blackout
    bulbs.visible=bridgeRail.visible=bridgeLight.visible=!g.blackout
    glowMesh.visible=pool.visible=power>.1
    glow.opacity=power*.67;wash.opacity=power*.19
  }
  // Event pedestrians and props need the same kerb clearances as rendering.
  city.streetProps=generate
  return {rebuild,light}
}
