// Puts the decoded parts of the auditorium together and runs them: lamps that
// fade, fans that turn, curtains, the screen, chairs near and far.
// Positions are in the frame of the hall, as in du-plan.js.
import * as T from 'three'
import {hall,seats,toPlot} from './du-plan.js'
import {hallPaint} from './tsc-model-paint.js'
import {drawShow,screenSize,showOf} from './tsc-model-show.js'
import {lampsFor} from './tsc-model-lamps.js'

const {min,max,hypot,exp}=Math
const reach={Performance:4.5,High:9,Ultra:15}         // metres with the detailed chair
const hash=n=>{const v=Math.sin(n*127.1)*43758.5453;return v-Math.floor(v)}

// Where the lamps point, as in art/du/light.py: from, to, half angle, group.
// The last is the projector on the wall over the doors, wide and low.
const rays=[
  [[-1.6,5.2,12.9],[0,3,-16.4],.034,3,2.9],
  ...[-1,1].flatMap(s=>[[[s*5,7.6,-5.2],[-s*1.2,2,-12.6],.15,0],[[s*5.65,7.45,-5.2],[s*3.4,1.8,-12.2],.14,0]]),
  ...[-5.6,-1.7,4.5].map(x=>[[x,5.4,-10.75],[x*.8+.6,1,-15.6],.2,1]),...[-4.4,1.9,5.6].map(x=>[[x,5.4,-10.75],[x*.8-.6,1,-15.6],.2,2])
]
function beams(){
  const at=[],normal=[],along=[],index=[],side=12,a=new T.Vector3(),b=new T.Vector3(),d=new T.Vector3(),x=new T.Vector3(),y=new T.Vector3()
  for(const [from,to,open,group,wide=1] of rays){
    a.set(...from);b.set(...to);d.subVectors(b,a);const l=d.length();d.normalize()
    x.crossVectors(d,y.set(0,1,0)).normalize();y.crossVectors(x,d)
    const first=at.length/3
    for(const t of [0,.12,.45,1])for(let i=0;i<side;i++){
      const q=i/side*6.283,c=Math.cos(q)*wide,s=Math.sin(q),r=.09/wide+t*l*Math.tan(open)
      for(const [j,k] of ['x','y','z'].entries()){at.push(a[k]+d[k]*t*l+(x[k]*c+y[k]*s)*r);normal.push(x[k]*c/wide+y[k]*s)}
      along.push(t,group,0)
    }
    for(let k=0;k<3;k++)for(let i=0;i<side;i++){const p=first+k*side+i,q=first+k*side+(i+1)%side;index.push(p,q,q+side,p,q+side,p+side)}
  }
  const g=new T.BufferGeometry()
  for(const [name,list] of [['position',at],['normal',normal],['along',along]])g.setAttribute(name,new T.Float32BufferAttribute(list,3))
  g.setIndex(index)
  return g
}

export function assembleHall(scene,maps,quality){
  scene.updateMatrixWorld(true)
  const rich=quality!=='Performance',info=scene.getObjectByName('info').userData
  const paint=hallPaint({...maps,corner:info.probes,sheet:info.sheet,rich}),{u}=paint
  const root=new T.Group(),anchors={},parts={}
  root.name='TSC auditorium model'
  root.userData.maps=Object.values(maps)
  const [px,pz]=toPlot(0,0)
  root.position.set(px,0,pz);root.rotation.y=hall.yaw
  scene.traverse(o=>{
    if(o.isMesh){
      const g=o.geometry
      if(g.attributes._fx){g.setAttribute('fx',g.attributes._fx);g.deleteAttribute('_fx')}
      parts[o.name]=o
    }else if(o.name)anchors[o.name]=o.position.clone()
  })
  const look={hall:'room',stage:'room',foyer:'room',detail:'room',curtain_l:'room',curtain_r:'room',screen:'screen',glass:'glass',glow:'glow',front:'front'}
  const inner=[],meshes={}
  for(const [name,kind] of Object.entries(look)){
    const from=parts[name]
    if(!from||name==='detail'&&!rich)continue
    const mesh=new T.Mesh(from.geometry,paint[kind])
    mesh.name='TSC '+name;mesh.position.copy(from.position);mesh.scale.copy(from.scale)
    // Always drawn, because drawing is what wakes the rest up, see look().
    if(name==='front'){mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false}
    else if(name!=='glow')inner.push(mesh)
    if(name==='glass')mesh.renderOrder=2
    meshes[name]=mesh;root.add(mesh)
  }

  // Chairs. Each is a little out of line and out of tone. A few have lost a
  // slat, and somebody mended a few with whatever plank there was.
  const ob=new T.Object3D(),chairs=seats.map((s,i)=>{
    const a=hash(i+1),b=hash(i+401),c=hash(i+811)
    ob.position.set(s.x+(a-.5)*.012,0,s.z+(b-.5)*.03);ob.rotation.set(0,(c-.5)*.035,0);ob.updateMatrix()
    const lost=a>.965?1+Math.floor(b*9):0,mended=!lost&&c>.95?1+Math.floor(a*9):0
    return {x:s.x,z:s.z,matrix:ob.matrix.toArray(),piece:[i,.84+.3*b,lost,mended]}
  })
  const middle=new T.Vector3(0,.5,(seats[0].z+seats.at(-1).z)/2)
  function crowd(from,material,count,name){
    const geometry=new T.BufferGeometry()
    for(const [k,a] of Object.entries(from.geometry.attributes))geometry.setAttribute(k,a)
    geometry.setIndex(from.geometry.index)
    geometry.setAttribute('piece',new T.InstancedBufferAttribute(new Float32Array(count*4),4))
    const mesh=new T.InstancedMesh(geometry,material,count)
    mesh.name='TSC '+name;mesh.boundingSphere=new T.Sphere(middle,14)
    root.add(mesh);inner.push(mesh)
    return mesh
  }
  // Filled by arrange() once it is known where the camera stands.
  const near=crowd(parts.PROTO_seat,paint.chair,seats.length,'chairs near'),far=crowd(parts.PROTO_seat_far,paint.chair,seats.length,'chairs far')
  near.count=far.count=0
  const set=(mesh,i,matrix,piece)=>{mesh.instanceMatrix.array.set(matrix,i*16);mesh.geometry.attributes.piece.array.set(piece,i*4)}
  const sent=mesh=>{mesh.instanceMatrix.needsUpdate=mesh.geometry.attributes.piece.needsUpdate=true;mesh.visible=mesh.count>0}
  let radius=reach[quality]||reach.High
  const last=new T.Vector3(1e6,0,0)
  function arrange(eye){
    if(eye.distanceToSquared(last)<.5)return
    last.copy(eye)
    let n=0,f=0
    for(const c of chairs)
      if(hypot(c.x-eye.x,c.z-eye.z,.6-eye.y)<radius)set(near,n++,c.matrix,c.piece)
      else set(far,f++,c.matrix,c.piece)
    near.count=n;far.count=f;sent(near);sent(far)
  }
  // Eight fans under the vault, two in cages beside the stage.
  const fans=Object.keys(anchors).filter(k=>/^(stand)?fan_/.test(k))
  const blades=crowd(parts.PROTO_blades,paint.blade,fans.length,'fan blades')
  blades.boundingSphere=new T.Sphere(new T.Vector3(0,4,0),16)
  for(const [i,name] of fans.entries()){
    const stand=name.startsWith('stand'),side=anchors[name].x<0?-1:1
    ob.position.copy(anchors[name]);ob.scale.setScalar(1);ob.rotation.set(0,0,0)
    if(stand){
      // The cage looks into the hall, a little inwards and down.
      ob.rotation.order='YXZ';ob.rotation.set(Math.PI/2-.1,-side*.5,0);ob.scale.set(.42,.42,.42)
    }
    ob.updateMatrix()
    set(blades,i,ob.matrix.toArray(),[seats.length+(stand?8+(side>0?1:0):i),1,stand?2.3:.9+.2*hash(i+31),hash(i+7)*6.283])
  }
  ob.rotation.order='XYZ';blades.count=fans.length;sent(blades)

  // Halos around the lamps, and cones of light in the dusty air of the stage.
  const lampList=info.lamps||[],halos=new T.InstancedBufferGeometry()
  halos.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));halos.setIndex([0,1,2,0,2,3])
  const spots=[],codes=[]
  for(let i=0;i<lampList.length;i+=5){
    spots.push(...lampList.slice(i,i+4));codes.push(lampList[i+4])
  }
  halos.setAttribute('lamp',new T.InstancedBufferAttribute(new Float32Array(spots),4));halos.setAttribute('code',new T.InstancedBufferAttribute(new Float32Array(codes),1))
  halos.instanceCount=codes.length
  const air=(name,geometry,material)=>{const m=new T.Mesh(geometry,material);m.name='TSC '+name;m.frustumCulled=false;m.renderOrder=3;root.add(m);inner.push(m);return m}
  if(codes.length)air('halos',halos,paint.halo)
  if(rich)meshes.beams=air('beams',beams(),paint.beam)

  // The screen: a picture that is only redrawn when the programme changes.
  const canvas=document.createElement('canvas'),k=rich?1:.5
  canvas.width=screenSize[0]*k;canvas.height=screenSize[1]*k
  const ctx=canvas.getContext('2d'),picture=new T.CanvasTexture(canvas)
  picture.colorSpace=T.SRGBColorSpace;picture.anisotropy=rich?4:1
  u.uShow.value=picture
  const wide=scene.getObjectByName('titles').userData
  u.uFrame.value.set(-wide.width/2,anchors.titles.y-wide.height/2,wide.width,wide.height)
  ctx.scale(k,k);drawShow(ctx,null)
  let shown=null,pending,fade=1
  function show(next){
    const key=next?.key||null
    if(key===(pending===undefined?shown:pending?.key||null))return
    pending=next
  }

  const lamps=lampsFor({}),target={}
  const drawn={shut:0}
  let clock=0,spin=0,turning=1,first=true,power=1,back=9
  const ease=(name,want,rate,dt)=>{
    const now=target[name]??=want.slice()
    const q=first?1:1-exp(-dt*rate)
    for(let i=0;i<3;i++)now[i]+=(want[i]-now[i])*q
    return now
  }
  function step(dt,state){
    clock+=dt
    const want=lampsFor(state,lamps)
    // Lamps die at once in a power cut and take a moment to come back.
    if(want.power!==power){power=want.power;if(power)back=0}
    back+=dt
    const jerk=back<1.5?(hash(Math.floor(clock*17))>.55-.3*back?1:.12)*min(1,.35+back*.5):1
    const rate=power?(back<1.6?12:1.6):40
    u.uDay.value.fromArray(ease('day',want.day,1.2,dt)).multiplyScalar(info.day);u.uLow.value.fromArray(ease('low',want.low,1.4,dt))
    u.uHouse.value.fromArray(ease('house',want.house,rate,dt)).multiplyScalar(jerk*info.house)
    u.uKey.value.fromArray(ease('key',want.key,rate,dt));u.uWashA.value.fromArray(ease('a',want.a,rate,dt));u.uWashB.value.fromArray(ease('b',want.b,rate,dt))
    for(const [i,g] of want.glow.entries()){
      const v=u.uGlow.value[i].fromArray(ease('g'+i,g,rate,dt))
      if(i===2||i===9)v.multiplyScalar(jerk)
      // One tube has been about to die for years.
      if(i===9)v.multiplyScalar(hash(Math.floor(clock*23))>.16||Math.sin(clock*.31)>.1?1:.22)
    }
    paint.glassLight.fromArray(ease('glass',want.glass,rate,dt));paint.glowLight.fromArray(ease('pane',want.pane,rate,dt));paint.name.fromArray(ease('name',want.name,rate,dt))
    paint.veil.value+=(want.veil-paint.veil.value)*(first?1:1-exp(-dt*rate))
    u.uPane.value.copy(u.uGlow.value[1]).multiplyScalar(.7);u.uGate.value.copy(u.uGlow.value[1]).multiplyScalar(.8).addScaledVector(u.uHouse.value,.12)
    u.uTubes.value.copy(u.uGlow.value[2]).multiplyScalar(.35)
    paint.haze.value=want.haze;if(meshes.beams)meshes.beams.userData.off=!power||want.haze<.004
    u.uScene.value.copy(u.uKey.value).multiplyScalar(.05).addScaledVector(u.uWashA.value,.03).addScaledVector(u.uWashB.value,.03)
    // Blades run on for a while after the power has gone.
    turning+=((power&&want.fans)-turning)*(1-exp(-dt*(power?.7:.24)));spin+=dt*9*turning;u.uSpin.value=spin
    const shut=state.curtain??want.curtain
    drawn.shut+=(shut-drawn.shut)*(first?1:1-exp(-dt*1.1))
    for(const m of [meshes.curtain_l,meshes.curtain_r])if(m)m.scale.x=info.open+(1-info.open)*drawn.shut
    // Fade to black, change the picture, fade in.
    if(pending!==undefined){
      fade=first?0:max(0,fade-dt*2.2)
      if(!fade){drawShow(ctx,pending);picture.needsUpdate=true;shown=pending?.key||null;pending=undefined}
    }else fade=min(1,fade+dt*1.4)
    u.uShowing.value=(shown&&power?want.screen:0)*fade
    first=false
  }

  const inverse=new T.Matrix4(),eye=new T.Vector3()
  function look_(camera){
    root.updateWorldMatrix(true,false)
    u.uHall.value.copy(inverse.copy(root.matrixWorld).invert())
    eye.setFromMatrixPosition(camera.matrixWorld).applyMatrix4(inverse)
    u.uEye.value.copy(eye)
    const within=Math.abs(eye.x)<hall.radius&&eye.z>hall.stage.back-.5&&eye.z<hall.gable+.3
    // Behind the building nobody can see in.
    const open=within||eye.z>hall.gable-1
    for(const m of inner)m.visible=open&&(m!==near&&m!==far||m.count>0)&&!m.userData.off
    // The mirrored camera under the street must not sort the chairs again.
    if(open&&eye.y>0)arrange(eye)
    if(meshes.glow)meshes.glow.visible=!within&&open
  }
  return {
    root,anchors,u,meshes,lamps,step,look:look_,settle(){first=true},show:state=>show(showOf(state)),
    get eye(){return eye},
    quality(next){radius=reach[next]||reach.High;last.set(1e6,0,0)},
    feet(list){for(const [i,v] of u.uFeet.value.entries()){const f=list?.[i];f?v.set(f[0],f[1],f[2],f[3]??1):v.w=0}},
    stats(){let triangles=0,draws=0;for(const m of root.children){if(!m.visible)continue;draws++;triangles+=m.geometry.index.count/3*(m.isInstancedMesh?m.count:m.geometry.instanceCount??1)}return {triangles,draws}},
    dispose(){
      root.removeFromParent()
      for(const m of root.children){m.geometry.dispose();if(m.isInstancedMesh)m.dispose()}
      for(const m of Object.values(parts))m.geometry.dispose()
      picture.dispose();paint.dispose()
    }
  }
}
