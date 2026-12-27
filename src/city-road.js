import {pavingMaterial,roadFittings,utilityMaterial} from './city-road-fittings.js'
import {footpathWidth,footpathHeight} from './ride-footpaths.js'
import {renderProfile} from './render-profile.js'
import {floodLayer} from './monsoon.js'
import * as T from 'three'
import {assetUrl} from './assets.js'
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'
import {Batch} from './streetlife-geometry.js'
import {atmosphere,roads} from './world.js'
import {projection} from './city.js'
import {createCricket} from './cricket.js'
import {createMetro} from './metro.js'
import {districtStyle,zoneAt} from './district.js'
import {kerbs} from './district-kerbs.js'
import {groundMaterial,kinds,setSkylight} from './campus-surface.js'
import {medianAt,medianBed} from './median.js'
import {parkTrees} from './park-trees.js'
import {trackDistance} from './metro-corridor.js'

const tau=Math.PI*2
const mesh=(scene,mat)=>{
  const obj=new T.Mesh(new T.BufferGeometry(),mat)
  scene.add(obj);obj.receiveShadow=true
  return obj
}
function set(object,geo){
  const old=object.geometry
  object.geometry=geo
  old.dispose()
}
// Stream one complete replacement at a time. Retain the old road surface
// while generating the next one so curbs, markings and asphalt swap together.
export function* districtMesh(city,centre,profile=renderProfile({})){
  const deck=new Batch(),marks=new Batch(),paving=new Batch(),rail=new Batch(),fittings=new Batch()
  const junctions=new Set(),distances=[],grains=[]
  // The soil and grass of the medians is drawn together with the parks.
  const beds={at:[],spot:[]}
  const soil=(p,q,r,s,kind)=>{beds.at.push(...p,...q,...r,...s);for(let k=0;k<4;k++)beds.spot.push(kinds.indexOf(kind),9)}
  let stepCount=0,asked=0
  for(const edge of city.nearby(centre.x,centre.z,profile.roadRadius+9)){
    if(++stepCount%6===0)yield
    const {start:a,end:b,length:l,rank}=edge,w=edge.width*.5
    const depth=projection(centre.x,centre.z,edge).distance
    if(depth>profile.roadRadius)continue
    const u=edge.dx/l,v=edge.dz/l
    const pt=(s,t,y)=>[a.x+u*s-v*t,y,a.z+v*s+u*t]
    const surface=(batch,s,t,i,j,y,col)=>batch.quad(pt(s,i,y),pt(s,j,y),pt(t,j,y),pt(t,i,y),col)
    surface(deck,0,l,-w,w,0,0xffffff)
    distances.push(-w,w,w,w,w,w,-w,w)
    junctions.add(a);junctions.add(b)
    if(depth>206)continue
    const start=a.links.length>2?Math.max(...a.links.map(v=>v.width))*.56+1:0
    const end=b.links.length>2?Math.max(...b.links.map(v=>v.width))*.56+1:0
    const nearby=city.nearby((a.x+b.x)*.5,(a.z+b.z)*.5,l/2+14)
    // All markings on this edge use the same set of crossing streets.
    const conflicts=rank>0&&nearby.filter(q=>{
      if(q===edge||q.width<edge.width)return false
      if(q.width===edge.width&&q.id>edge.id)return false
      if((q.start===a||q.start===b||q.end===a||q.end===b)&&Math.abs(u*q.dx+v*q.dz)/q.length>.92)return false
      return true
    })
    const stripe=(s,e,t,r,col)=>{
      for(let q=s;q<e;q+=3.6){
        const end=Math.min(q+3.6,e),[x,,z]=pt((q+end)/2,t,0)
        if(city.ownPaint?.(x,z)||conflicts.some(e=>projection(x,z,e).distance<e.width*.5+.16))continue
        surface(marks,q,end,t-r,t+r,.012,col)
      }
    }
    if(rank>0){
      const yellow=rank>1?0xecaf46:0xceb988
      stripe(start,l-end,0,.07,yellow)
      if(rank>=3)stripe(start,l-end,-.23,.058,yellow)
      for(const side of [-1,1]){
        // The paint of a long road is compared with every street it crosses.
        if((asked+=l*conflicts.length/9)>2400){asked=0;yield}
        stripe(start,l-end,side*(w-.48),.054,0xdad8ca)
        if(w>=6.4)for(let s=start;s<l-end;s+=6.5)stripe(s,Math.min(l-end,s+2.83),side*w*.49,.061,0xc9c9bc)
      }
      if(w>=6&&l-start-end>9){
        for(const base of [start?start+1.35:null,end?l-end-1.35:null])if(base!==null&&!city.ownPaint?.(pt(base,0,0)[0],pt(base,0,0)[2])){
          for(let s=-w+.76;s<w-.7;s+=.91)surface(marks,base-.91,base+.91,s,s+.5,.018,0xd1d1bd)
        }
      }
    }
    // A street that simply goes on, and is no wider, takes no pavement from this
    // one beside the joint. It would leave a gap of four metres there.
    const onward=new Set(nearby.filter(q=>q!==edge&&q.width<=edge.width&&(q.start===a||q.start===b||q.end===a||q.end===b)&&Math.abs(u*q.dx+v*q.dz)/q.length>.92))
    const free=(x,z)=>!nearby.some(e=>{
      if(e===edge)return false
      const qx=x-e.start.x,qz=z-e.start.z
      const k=Math.max(0,Math.min(1,(qx*e.dx+qz*e.dz)/(e.length**2)))
      if((k===0||k===1)&&onward.has(e))return false
      return (qx-k*e.dx)**2+(qz-k*e.dz)**2<(e.width*.5+.36)**2
    })
    if(depth<profile.details)roadFittings(fittings,pt,edge,start,l-end,free)
    const mx=(a.x+b.x)*.5,mz=(a.z+b.z)*.5,style=districtStyle(mx,mz),look=kerbs[zoneAt(mx,mz)]
    const n=Math.ceil(l/(depth<90?1.32:4)),step=l/n
    for(const side of [-1,1]){
      const t=side*w,out=side*(w+footpathWidth)
      let fence=false,gap=medianAt(city,edge,side,0),drawn=0
      for(let i=0;i<n;i++){
        // So does every piece of kerb, and a dense quarter would hold up a frame.
        if((asked+=nearby.length+6)>2400){asked=0;yield}
        const s=i*step,e=s+step,d=(s+e)*.5,[x,,z]=pt(d,t,0),before=gap
        gap=medianAt(city,edge,side,e)
        const tint=look?look.kerb[(i+edge.id)%look.kerb.length]
          :style==='gulshan'?((i+edge.id)%2?0x333f43:0xeeeae1)
          :((i+edge.id)%2?0x363e40:0xebbd6c)
        // Between two carriageways lies a planted median, up to its middle from
        // either side. It ends before every turning, crossing and landmark.
        if(before&&gap&&!city.ownPaint?.(x,z)&&!city.taken?.(x,z,.5)){
          const from=before/2+.1,to=gap/2+.1,near=depth<profile.details
          const open=(q,o)=>{const [x,,z]=pt(q,t+side*o,0);return free(x,z)}
          const clear=open(d,0)&&open(s,from-.2)&&open(e,to-.2)
          // The end of a bed is closed by a face, like the kerb along it.
          const cap=(q,half)=>near&&paving.quad(pt(q,t,-.06),pt(q,t+side*half,-.06),pt(q,t+side*half,.13),pt(q,t,.13),tint)
          if(clear!==!!drawn&&(i||start))cap(s,from)
          drawn=clear?1:0
          if(!clear)continue
          // Beds of two links meet under each other in a bend.
          const a=i||start||!open(-.9,.4)||!open(-.9,from-.2)?s:-.9,b=i<n-1||end||!open(l+.9,.4)||!open(l+.9,to-.2)?e:l+.9
          const paved=before<1.15||start&&d<start+2.7||end&&d>l-end-2.7
          medianBed(soil,pt,a,b,t,side,from,to,paved?'concrete':before<3.6&&edge.width<17?'bed':'lawn')
          if(near){
            paving.quad(pt(s,t,-.06),pt(s,t,.14),pt(e,t,.14),pt(e,t,-.06),tint)
            surface(paving,s,e,t,t+side*.18,.14,tint)
          }
          continue
        }
        drawn=0
        if(!free(x,z)||!free(x-v*side*1.66,z+u*side*1.66))continue
        const shade=[0x81776b,0x82796e,0x897e70,0x84796d][(i*3+edge.id)%4]
        surface(paving,s,e,t,out,footpathHeight,look?look.slab[(i*3+edge.id)%look.slab.length]:style==='gulshan'?(i%2?0xc2c1ba:0xbec0ba):style==='mirpur'?0xb29981:shade)
        if(depth<profile.details){
          paving.quad(pt(s,t,-.06),pt(s,t,.14),pt(e,t,.14),pt(e,t,-.06),tint)
          surface(paving,s,e,t,t+side*.18,.14,tint)
          surface(paving,s,s+.016,t,out,.134,0x332e2a)
          // The joint along the middle, or a tactile strip in its place.
          if(look?.strip)surface(paving,s,e,t+side*1.24,t+side*1.52,.134,look.strip)
          else surface(paving,s,e,t+side*1.38,t+side*1.4,.134,0x3c3935)
        }
        const [xx,,zz]=pt(d,out+side*1.4,0)
        fence=city.isWater(xx,zz)&&Math.hypot(x-720.53,z-6216.05)>5&&!city.reserved?.(x,z,2)
        if(fence){
          rail.tube(pt(s,out,.12),pt(s,out,1.18),.059,0x3c494a,6)
          for(const y of [.56,1.11])rail.tube(pt(s,out,y),pt(e,out,y),.046,0x4f6665,5)
        }

      }
    }
    grains.push([paving.p.length/3,look?.grain??1])
  }
  for(const p of junctions){
    if(++stepCount%32===0)yield
    const radius=Math.max(...p.links.map(e=>e.width))*.5
    const pt=a=>[p.x+Math.cos(a)*radius,0,p.z+Math.sin(a)*radius]
    for(let j=0;j<24;j++)distances.push(0,radius)
    for(let i=0;i<12;i+=2)deck.quad([p.x,0,p.z],pt((i+2)*tau/12),pt((i+1)*tau/12),pt(i*tau/12),0xffffff)
  }
  // Reflector's projection expects a plane facing +Z locally. Reuse world
  // UVs across all overlapping street pieces to keep junctions seamless.
  yield
  const geo=deck.geometry()
  geo.setAttribute('laneDist',new T.Float32BufferAttribute(distances,2))
  const {position,uv}=geo.attributes
  for(let i=0;i<position.count;i++)uv.setXY(i,position.getX(i)/342,-position.getZ(i)/342)
  geo.rotateX(Math.PI/2)
  yield
  const sidewalk=paving.geometry()
  yield
  const v=sidewalk.attributes.position,uvs=sidewalk.attributes.uv
  for(let i=0,k=0;i<v.count;i++){
    while(i>=grains[k][0])k++
    // Each zone lays slabs of its own size with the same material.
    const m=grains[k][1]/3
    uvs.setXY(i,(v.getX(i)+v.getY(i)*3)*m,(v.getZ(i)+v.getY(i)*3)*m)
  }
  yield
  const markings=marks.geometry()
  yield
  const railing=rail.geometry(),furniture=fittings.geometry()
  yield
  return {geo,sidewalk,markings,railing,fittings:furniture,beds:yield* bedding(beds),yard:yield* yards(centre)}
}
// The beds of the medians, ready to be copied in behind the parks. Swapping a
// road tile happens in one frame and should not have to calculate anything.
function* bedding({at,spot}){
  const geo=new T.BufferGeometry(),n=at.length/3,shade=new Float32Array(n*3),index=[]
  // Grass between two carriageways is dusty and seldom watered. On the paved
  // ends the same tint would look pink.
  const paved=kinds.indexOf('concrete')
  for(let i=0;i<n;i++)shade.set(spot[2*i]===paved?[.85,.85,.83]:[.76,.64,.7],i*3)
  for(let k=0;k<n;k+=4)index.push(k,k+1,k+2,k,k+2,k+3)
  yield
  for(const [name,list,size] of [['position',at,3],['uv',new Float32Array(n*2),2],['spot',spot,2],['color',shade,3]])geo.setAttribute(name,new T.Float32BufferAttribute(list,size))
  geo.setIndex(index)
  yield
  geo.computeVertexNormals()
  return geo
}
// The ground nothing covers. Whoever rides the metro looks down on it behind the
// first row of houses, where Dhaka has concrete yards and no open field. The
// tints hang on a grid of the world, so they stay in place under the player.
const cell=25,half=20,tints=new Map(),rails=new Map()
// Metres to the line, asked every 100 m only: this is the dear part.
function rail(i,j){
  const key=i*8192+j
  let d=rails.get(key)
  if(d===undefined){if(rails.size>4000)rails.clear();rails.set(key,d=Math.min(440,trackDistance(i*4*cell,j*4*cell,440)))}
  return d
}
function tint(i,j){
  const key=i*8192+j
  let c=tints.get(key)
  if(c)return c
  if(tints.size>12000)tints.clear()
  const p=Math.floor(i/4),q=Math.floor(j/4),u=i/4-p,v=j/4-q
  const away=(rail(p,q)*(1-u)+rail(p+1,q)*u)*(1-v)+(rail(p,q+1)*(1-u)+rail(p+1,q+1)*u)*v
  const near=Math.min(1,(440-away)/160),h=Math.abs(Math.imul(i,73856093)^Math.imul(j,19349663))
  // Mostly concrete, here and there packed soil. Beyond 440 m it is all earth.
  const k=near*(h%5?1:.4),light=.86+(h>>>4)%8*.04
  tints.set(key,c=[1+(1.86*light-1)*k,1+(2.32*light-1)*k,1+(3.07*light-1)*k])
  return c
}
function* yards({x,z}){
  const at=[Math.round(x/cell),Math.round(z/cell)],color=new Float32Array((2*half+1)**2*3)
  for(let j=-half,n=0;j<=half;j++){
    for(let i=-half;i<=half;i++,n+=3)color.set(tint(at[0]+i,at[1]+j),n)
    if(j%2===0)yield
  }
  return {x:at[0]*cell,z:at[1]*cell,color}
}
function terrain(scene,city,maps){
  // Bare earth wherever no street, house or lawn covers it. The asphalt grain
  // is dark, so the colour has to be brighter than it looks.
  const field=mesh(scene,new T.MeshLambertMaterial({color:new T.Color(0x80705a).multiplyScalar(3.6),map:maps[0],vertexColors:true}))
  field.geometry=new T.PlaneGeometry(2*half*cell,2*half*cell,2*half,2*half).rotateX(-Math.PI/2)
  field.geometry.setAttribute('color',new T.BufferAttribute(new Float32Array(field.geometry.attributes.position.array.length).fill(1),3))
  field.position.y=-.085
  const water=mesh(scene,new T.MeshStandardMaterial({color:0x315755,metalness:.34,roughness:.186,normalMap:maps[1],normalScale:new T.Vector2(.77,.39),side:T.DoubleSide}))
  // The parks share the lawn of the campus. Drawn last, because its pattern
  // costs more than the houses and trees that hide most of it.
  const greens=mesh(scene,groundMaterial())
  greens.renderOrder=1
  const tick={value:0}
  water.material.onBeforeCompile=shader=>{
    shader.uniforms.clock=tick
    shader.fragmentShader='uniform float clock;\n'+shader.fragmentShader.replace('#include <normal_fragment_maps>',`
      vec2 a=texture2D(normalMap,vNormalMapUv*vec2(.215,.49)+clock*vec2(.014,.009)).rg-.5;
      vec2 b=texture2D(normalMap,vNormalMapUv.yx*vec2(.6,.22)-clock*.019).gr-.5;
      normal=normalize(mat3(viewMatrix)*normalize(vec3((a.x+b.x)*.68,1.,(a.y+b.y)*.58)));
    `)
  }
  const rebuild=(list,height,beds)=>{
    const geo=new T.BufferGeometry(),verts=[],indices=[],uv=[],spot=[]
    for(const ps of list){
      const base=verts.length/3,shape=[]
      for(let i=0;i<ps.length-2;i+=2){
        const x=ps[i],z=ps[i+1]
        verts.push(x,height,z);uv.push(x/342,z/342);spot.push(1,9)
        shape.push(new T.Vector2(x,z))
      }
      for(const [i,j,k] of T.ShapeUtils.triangulateShape(shape,[]))indices.push(i+base,k+base,j+base)
    }
    geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geo.setAttribute('spot',new T.Float32BufferAttribute(spot,2));geo.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(verts.length).fill(1),3))
    geo.setIndex(indices);geo.computeVertexNormals()
    if(beds){
      const n=verts.length/3,more=beds.index.array,index=new Uint32Array(indices.length+more.length)
      index.set(indices);for(let i=0;i<more.length;i++)index[indices.length+i]=more[i]+n
      for(const [name,a] of Object.entries(geo.attributes)){
        const b=beds.attributes[name].array,all=new Float32Array(a.array.length+b.length)
        all.set(a.array);all.set(b,a.array.length);geo.setAttribute(name,new T.BufferAttribute(all,a.itemSize))
      }
      geo.setIndex(new T.BufferAttribute(index,1))
    }
    return geo
  }
  return (pos,time,rebuildNow,flying=false,dark=0,beds,yard)=>{
    field.visible=!flying
    tick.value=time
    setSkylight(scene.environmentIntensity??.78)
    // The sky in the water goes dark with the street.
    water.material.envMapIntensity=1-.7*dark
    if(rebuildNow){
      const {color}=field.geometry.attributes
      field.position.set(yard.x,-.085,yard.z);color.array.set(yard.color);color.needsUpdate=true
      set(water,rebuild(city.waterAt(pos.x,pos.z,415),-.029))
      set(greens,rebuild(city.parkAt(pos.x,pos.z,415),-.05,beds))
    }
  }
}
export function roadTextures(){
  const loader=new T.TextureLoader()
  return Promise.all([new HDRLoader().loadAsync(assetUrl('texture/sky.hdr')),...['diff','nor_gl','rough'].map(k=>loader.loadAsync(assetUrl('texture/road_'+k+'.jpg')))])
}
export function cityRoads(scene,city,[sky,...maps]){
  const weather=atmosphere(scene,sky),asphalt=roads(scene,...maps,true)
  const marks=mesh(scene,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.63,depthWrite:false}))
  const grit=maps[2].clone()
  grit.repeat.set(1,1);grit.needsUpdate=true
  const walk=mesh(scene,pavingMaterial(grit)),access=mesh(scene,utilityMaterial())
  const bank=mesh(scene,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
  const land=terrain(scene,city,maps),metro=createMetro(scene,grit),cricket=createCricket(scene,grit),parks=parkTrees(scene,city)
  const waterOnRoad=floodLayer(scene,city,maps[1])
  let centre=null,pending=null,beds,yard
  return (dt,g)=>{
    const rain=weather(dt,g),p=g.pos
    const delta=centre?(p.x-centre.x)**2+(p.z-centre.z)**2:Infinity
    const jumped=delta>74**2||centre?.plus!==!!g.settings.ultraPlus
    if(jumped||!pending&&delta>46**2){
      const target={x:p.x,z:p.z,plus:!!g.settings.ultraPlus}
      pending={target,build:districtMesh(city,target,renderProfile(g.settings))}
    }
    let refresh=false
    if(pending){
      // A teleport has no existing scenery to keep. Otherwise budget
      // ~1 ms per frame, with 28 m of travel to spare at motorway speeds.
      const deadline=performance.now()+1
      do{
        const {value,done}=pending.build.next()
        if(done){
          set(asphalt.road,value.geo);set(marks,value.markings);set(access,value.fittings)
          set(walk,value.sidewalk);set(bank,value.railing);beds=value.beds;yard=value.yard
          centre=pending.target;pending=null;refresh=true
          break
        }
      }while(jumped||performance.now()<deadline)
    }
    land(centre,g.time,refresh,!!g.flight?.active,g.clock?.dark,beds,yard);metro(dt,g);cricket(dt,g);parks(dt,g)
    waterOnRoad(g)
    access.visible=g.settings.quality!=='Performance'
    asphalt(g.time,Math.max(rain,g.clock.roadFilm),g.settings.quality,g.settings.ultraPlus,rain,g.room?'Off':g.settings.road,g.pos.y)
  }
}
