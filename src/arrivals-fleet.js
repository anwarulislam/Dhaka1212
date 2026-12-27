// Bodies for the cars of arrivals-cars.js. One instanced mesh for each part:
// the ordinary street sedan with its boot lid cut loose, a small van with a
// tailgate and a sliding door, lamps, and a soft shadow under everything.
// Seven cars cost about as many draw calls as one.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {ahead,complete,underway} from './build-ahead.js'
import {createVehicle} from './vehicles.js'

const {PI,min,max}=Math
const m=new T.Matrix4(),n=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(0,0,0,'YXZ'),v=new T.Vector3(),one=new T.Vector3(1,1,1),paint=new T.Color()
const hinge={sedan:{y:.966,z:1.602,turn:-1.18},micro:{y:1.84,z:2.2,turn:-1.45}}
const doors={sedan:{x:-.91,z:-.06,turn:-1.12},micro:{x:-.855,z:-.62,slide:.98,out:.075}}

function part(g,colour,x=0,y=0,z=0,rx=0,ry=0,rz=0){
  g=g.index?g.toNonIndexed():g;g.deleteAttribute('uv')
  g.applyMatrix4(m.compose(v.set(x,y,z),q.setFromEuler(e.set(rx,ry,rz)),one))
  const c=new Float32Array(g.attributes.position.count*3);paint.setHex(colour)
  for(let i=0;i<c.length;i+=3)paint.toArray(c,i)
  g.setAttribute('color',new T.BufferAttribute(c,3))
  return g
}
const box=(w,h,d,colour,...at)=>part(new T.BoxGeometry(w,h,d),colour,...at)
const flat=(w,h,colour,...at)=>part(new T.PlaneGeometry(w,h),colour,...at)
const dark=0x14181a,glass=0x1d2a30,grey=0x3b4144,cloth=0x3a3330

// Which corners of the street sedan are lacquer: those that change with its
// colour. Tyres, rims, glass and the plate keep their own.
function painted(white,other){
  const a=white.attributes.color,b=other.attributes.color,list=new Float32Array(a.count)
  for(let i=0;i<a.count;i++)list[i]=Math.abs(a.getX(i)-b.getX(i))+Math.abs(a.getY(i)-b.getY(i))+Math.abs(a.getZ(i)-b.getZ(i))>.004?1:0
  return new T.BufferAttribute(list,1)
}
function lacquer(shader){
  shader.vertexShader='attribute float painted;\n'+shader.vertexShader.replace('#include <color_vertex>',`#include <color_vertex>
    #ifdef USE_INSTANCING_COLOR
      vColor.xyz=color.xyz*mix(vec3(1.),instanceColor.xyz,painted);
    #endif`)
}
// The boot lid is cut out of the skin of the street sedan along straight lines,
// behind the rear window and in front of the tail, so that neither its edge nor
// the hole under it is ragged. The spoiler on top stays in one piece.
const cut={x:.735,to:2.243}
// How high the deck lies along the car.
const deck=[[1.602,.966],[1.75,.957],[1.9,.945],[2.06,.933],[2.14,.927],[2.243,.879]]
export function split(g){
  const names=Object.keys(g.attributes),data=names.map(k=>Array.from(g.attributes[k].array)),width=names.map(k=>g.attributes[k].itemSize)
  const at=data[names.indexOf('position')],ix=g.index.array,body=[],lid=[]
  const planes=[[0,1,-cut.x],[0,-1,cut.x],[2,1,hinge.sedan.z],[2,-1,cut.to]]
  const between=(i,j,t)=>{for(const [k,list] of data.entries())for(let s=0,w=width[k];s<w;s++)list.push(list[i*w+s]+(list[j*w+s]-list[i*w+s])*t);return at.length/3-1}
  const fan=(list,to)=>{for(let i=1;i<list.length-1;i++)to.push(list[0],list[i],list[i+1])}
  for(let i=0;i<ix.length;i+=3){
    const t=[ix[i],ix[i+1],ix[i+2]],reach=k=>[min(...t.map(j=>at[j*3+k])),max(...t.map(j=>at[j*3+k]))]
    const [x0,x1]=reach(0),[y0,y1]=reach(1),[z0,z1]=reach(2)
    if(z0>2.06&&z1<2.21&&x0>-.8&&x1<.8&&y0>.89&&y1>.94){lid.push(...t);continue}
    if(z1<=hinge.sedan.z||z0>=cut.to||x0>=cut.x||x1<=-cut.x||y0<.83||y1>1){body.push(...t);continue}
    let part=t
    for(const [k,s,d] of planes){
      const inside=[],outside=[]
      for(const [n,p] of part.entries()){
        const q=part[(n+1)%part.length],u=s*(at[p*3+k]-d),w=s*(at[q*3+k]-d)
        if(u>=0)inside.push(p)
        if(u<=0)outside.push(p)
        if(u*w<0){const m=between(p,q,u/(u-w));inside.push(m);outside.push(m)}
      }
      fan(outside,body);part=inside
    }
    fan(part,lid)
  }
  return [body,lid].map(list=>{
    const o=new T.BufferGeometry()
    for(const [k,name] of names.entries())o.setAttribute(name,new T.Float32BufferAttribute(data[k],width[k]))
    o.setIndex(list);return o
  })
}
// A strip between two lines of [x,y,z] with the same number of points.
function strip(one,two,colour){
  const list=[]
  for(let i=1;i<one.length;i++)list.push(...one[i-1],...two[i-1],...one[i],...two[i-1],...two[i],...one[i])
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(list,3));g.computeVertexNormals()
  return part(g,colour)
}
// The boot, seen from above: its floor rises over the rear axle, and the walls
// end just under the skin.
const ground=[[1.15,.745],[1.52,.745],[1.655,.67],[1.77,.56],[2.245,.56]],brim=[[1.15,.95],...deck]
const tub=()=>[strip(ground.map(([z,y])=>[-.75,y,z]),ground.map(([z,y])=>[.75,y,z]),cloth),flat(1.5,.3,dark,0,.82,1.16),flat(1.5,.315,dark,0,.7175,2.241,0,PI),
  ...[-1,1].map(s=>strip(brim.map(([z])=>[s*.737,.54,z]),brim.map(([z,y])=>[s*.737,y-.004,z]),dark))]
// The inner side of the lid, a dark panel with a frame around it.
function lining(shape){
  const g=new T.PlaneGeometry(1.36,1,1,deck.length-1),p=g.attributes.position,n=p.count
  for(let i=0;i<n;i++){const [z,y]=deck[i/2|0];p.setXYZ(i,(i%2-.5)*1.36,y-.024,min(cut.to-.05,max(hinge.sedan.z+.03,z)))}
  g.computeVertexNormals()
  const o=new T.BufferGeometry()
  for(const [k,a] of Object.entries(shape.attributes))if(k!=='position'&&k!=='normal'){
    const list=new Float32Array(n*a.itemSize)
    if(k==='uv')for(let i=0;i<n;i++){list[i*2]=.875;list[i*2+1]=.65}
    if(k==='color')list.fill(.055)
    o.setAttribute(k,new T.BufferAttribute(list,a.itemSize))
  }
  o.setAttribute('position',p);o.setAttribute('normal',g.attributes.normal);o.setIndex(g.index)
  return o
}
const sedanDoor=()=>[box(.05,.54,.98,0xffffff,0,.6,.5),box(.03,.03,.98,0xffffff,.03,1.29,.5,0,0,0),box(.02,.42,.92,glass,.035,1.07,.5),box(.03,.05,.2,dark,-.03,.78,.8),box(.03,.44,.86,cloth,.035,.6,.5)]
// The dark way in, drawn just outside the skin while the door is open.
const sedanGap=()=>[box(.012,.56,.9,dark,-.913,.6,.42),box(.012,.46,.84,dark,-.83,1.09,.4,0,0,-.32),box(.02,.2,.7,cloth,-.915,.52,.46)]

function vanShell(){
  const s=new T.Shape(),line=[[-2.24,.36],[-2.28,.72],[-2.16,1.0],[-1.98,1.1],[-1.5,1.76],[-1.28,1.88],[2.08,1.9],[2.2,1.8],[2.25,.5],[2.2,.36]]
  line.forEach(([z,y],i)=>i?s.lineTo(z,y):s.moveTo(z,y));s.closePath()
  const g=new T.ExtrudeGeometry(s,{depth:1.52,bevelEnabled:true,bevelSize:.05,bevelThickness:.08,bevelSegments:2,curveSegments:1})
  g.translate(0,0,-.76);g.rotateY(-PI/2)               // z of the shape lies along the car now
  return part(g,0xffffff)
}
const wheel=(x,z)=>[part(new T.CylinderGeometry(.33,.33,.2,16),0x16181a,x,.33,z,0,0,PI/2),part(new T.CylinderGeometry(.19,.19,.21,10),0xa6adb0,x,.33,z,0,0,PI/2)]
const van=()=>[vanShell(),
  ...[-1,1].flatMap(s=>[box(.015,.5,.72,glass,s*.842,1.4,-1.0),box(.015,.5,1.0,glass,s*.842,1.4,.02),box(.015,.5,1.2,glass,s*.842,1.4,1.24),box(.012,.02,3.5,0xbfc4c4,s*.845,.92,.35),box(.05,.16,.09,dark,s*.93,1.18,-1.62),box(.012,.7,.012,grey,s*.845,.8,-.55),box(.012,.7,.012,grey,s*.845,.8,.5)]),
  flat(1.46,.78,glass,0,1.445,-1.765,-.63,PI),box(1.66,.2,.1,0xd4d6d2,0,.46,-2.28),box(1.66,.2,.1,0xd4d6d2,0,.46,2.27),box(1.0,.12,.03,dark,0,.8,-2.3),box(.46,.12,.02,0xf4f1dc,0,.52,-2.34),
  ...[[-.72,-1.42],[.72,-1.42],[-.72,1.36],[.72,1.36]].flatMap(([x,z])=>wheel(x,z)),
  // Behind the tailgate: floor, seat backs and darkness.
  box(1.46,1.12,.02,dark,0,1.24,2.262),box(1.4,.5,.03,cloth,0,1.05,2.272),box(1.44,.05,.05,grey,0,.7,2.28)]
const tailgate=()=>[box(1.62,.62,.05,0xffffff,0,-.93,.09),box(1.62,.6,.05,0xffffff,0,-.33,.045,-.05),box(1.38,.46,.02,glass,0,-.34,.082,-.05),box(.46,.12,.02,0xf4f1dc,0,-.9,.12)]
const vanDoor=()=>[box(.05,1.3,.99,0xffffff,0,1.08,.5),box(.02,.48,.82,glass,-.03,1.42,.5),box(.04,.05,.16,dark,-.03,1.02,.16)]
const vanGap=()=>[box(.012,1.26,.9,dark,-.848,1.08,-.12),box(.014,.34,.6,cloth,-.85,.78,.02)]
const vanHead=()=>[box(.3,.17,.03,0xffffff,-.62,.8,-2.29),box(.3,.17,.03,0xffffff,.62,.8,-2.29)]
const vanTail=()=>[box(.13,.34,.03,0xffffff,-.77,.98,2.265),box(.13,.34,.03,0xffffff,.77,.98,2.265)]
const taxiSign=()=>[box(.5,.13,.17,0xffffff,0,1.525,.02),box(.52,.03,.19,dark,0,1.455,.02),box(.42,.012,.176,dark,0,1.5,.02),box(.42,.012,.176,dark,0,1.555,.02)]

function blot(){
  const bytes=new Uint8Array(32*32*4)
  for(let y=0;y<32;y++)for(let x=0;x<32;x++)bytes[(y*32+x)*4+3]=Math.round(166*max(0,1-((x-15.5)/16)**2-((y-15.5)/16)**2))
  const map=new T.DataTexture(bytes,32,32);map.magFilter=map.minFilter=T.LinearFilter;map.needsUpdate=true
  return map
}

// The shapes are the same wherever such cars stand. They are made once, a part
// at a time and best before anybody arrives, and kept: some hundred kilobytes.
let shapes=null
export function* fleetSteps(){
  if(shapes)return shapes
  const bare=g=>{const o=g.clone();for(const k of ['color','uv'])if(o.attributes[k])o.deleteAttribute(k);return o}
  // The low street car of the traffic, once.
  const [main,head,stop]=createVehicle('sedan',0xffffff,false).children.filter(o=>o.isMesh);yield
  const other=createVehicle('sedan',0x282d38,false).children.find(o=>o.isMesh).geometry;yield
  const whole=main.geometry.clone();whole.setAttribute('painted',painted(main.geometry,other));yield
  const [body,skinOfLid]=split(whole);yield
  const s={coat:main.material,sedan:body,lid:mergeGeometries([skinOfLid,lining(skinOfLid)]),'sedan head':bare(head.geometry),'sedan tail':bare(stop.geometry)}
  yield
  for(const [name,make] of Object.entries({'sedan inside':tub,'sedan door':sedanDoor,'sedan gap':sedanGap,'taxi sign':taxiSign,micro:van,tailgate,'micro door':vanDoor,'micro gap':vanGap}))s[name]=mergeGeometries(make())
  yield
  s['micro head']=bare(mergeGeometries(vanHead()));s['micro tail']=bare(mergeGeometries(vanTail()))
  s.shade=new T.PlaneGeometry(1.84*1.8,4.6*1.42);s.shade.rotateX(-PI/2)
  return shapes=s
}
// True when a fleet costs next to nothing now, or nobody can wait for it.
export function fleetAhead(){
  if(shapes||!underway())return true
  ahead('arrivals fleet',fleetSteps,true)
  return false
}

export function createFleet(parent,{room=7,shadow=false}={}){
  const group=new T.Group(),made=[],own=[],slots={}
  group.name='Arrivals cars';parent.add(group)
  const keep=x=>{own.push(x);return x}
  const skin=keep(new T.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.12,side:T.DoubleSide}))
  const glow=keep(new T.MeshBasicMaterial({toneMapped:false}))
  const map=keep(blot()),under=keep(new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}))
  const s=shapes??complete(fleetSteps())
  function slot(name,material,{tint=true,cast=false}={}){
    // Thrown away, a shape only leaves the graphics card.
    const mesh=new T.InstancedMesh(keep(s[name]),material,room)
    mesh.name='Arrivals · '+name;mesh.count=0;mesh.visible=false;mesh.frustumCulled=false
    mesh.castShadow=cast&&shadow;mesh.receiveShadow=cast
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    if(tint){mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(room*3).fill(1),3);mesh.instanceColor.setUsage(T.DynamicDrawUsage)}
    group.add(mesh);made.push(mesh);slots[name]={mesh,n:0}
  }
  const coat=keep(s.coat.clone())
  coat.onBeforeCompile=lacquer;coat.customProgramCacheKey=()=>'arrivals lacquer'
  slot('sedan',coat,{cast:true});slot('lid',coat,{cast:true})
  slot('sedan inside',skin,{tint:false});slot('sedan door',skin,{cast:true});slot('sedan gap',skin,{tint:false})
  slot('sedan head',glow);slot('sedan tail',glow)
  slot('taxi sign',keep(new T.MeshBasicMaterial({vertexColors:true})))
  slot('micro',skin,{cast:true});slot('tailgate',skin,{cast:true})
  slot('micro door',skin,{cast:true});slot('micro gap',skin,{tint:false})
  slot('micro head',glow);slot('micro tail',glow)
  slot('shade',under,{tint:false})

  function put(name,matrix,r,g,b){
    const s=slots[name]
    if(s.n>=room)return
    matrix.toArray(s.mesh.instanceMatrix.array,s.n*16)
    if(s.mesh.instanceColor&&r!==undefined){const a=s.mesh.instanceColor.array,i=s.n*3;a[i]=r;a[i+1]=g;a[i+2]=b}
    s.n++
  }
  const local=(x,y,z,rx,ry)=>n.compose(v.set(x,y,z),q.setFromEuler(e.set(rx,ry,0)),one).premultiply(m)
  // Forward is -z, like everybody else here. The kerb is on the left, at -x.
  function update(list,{night=0}={}){
    for(const s of Object.values(slots))s.n=0
    for(const c of list){
      const van=c.type==='micro',kind=van?'micro':'sedan',h=hinge[kind],d=doors[kind]
      paint.setHex(c.ink);const {r,g,b}=paint
      m.compose(v.set(c.x,.02,c.z),q.setFromEuler(e.set(0,c.yaw,0)),one)
      put(kind,m,r,g,b);put('shade',m)
      if(!van){put('sedan inside',m);if(c.type==='taxi')put('taxi sign',m,1,night>.4?.95:.86,night>.4?.62:.5)}
      const l=.55+.6*night,s=c.brake?1:.34+.2*night
      put(kind+' head',m,l,l*.95,l*.82);put(kind+' tail',m,s,s*.09,s*.07)
      const up=c.boot*c.boot*(3-2*c.boot)
      if(van)put('tailgate',local(0,h.y,h.z,h.turn*up,0),r,g,b)
      else{local(0,h.y,h.z,h.turn*up,0);n.multiply(shift);put('lid',n,r,g,b)}
      if(c.door>.02){
        const k=c.door*c.door*(3-2*c.door)
        if(van)put('micro door',local(d.x-d.out*min(1,k*4),0,d.z+d.slide*k,0,0),r,g,b)
        else put('sedan door',local(d.x,0,d.z,0,d.turn*k),r,g,b)
        put(kind+' gap',m)
      }
    }
    for(const {mesh,n} of Object.values(slots)){
      mesh.count=n;mesh.visible=n>0
      if(n){mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true}
    }
  }
  const shift=new T.Matrix4().makeTranslation(0,-hinge.sedan.y,-hinge.sedan.z)
  return {group,update,
    triangles:()=>made.reduce((a,o)=>a+o.count*(o.geometry.index?.count??o.geometry.attributes.position.count)/3,0),
    calls:()=>made.filter(o=>o.count).length,
    dispose(){for(const o of own)o.dispose();for(const o of made)o.dispose();group.removeFromParent()}}
}
