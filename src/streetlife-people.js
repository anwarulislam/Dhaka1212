import {shadows} from './human-occlusion.js'
import * as T from 'three'
import {HumanMesh,tailoredMaterial,mix,smooth,sat,PI,TAU,cos,sin} from './human-geometry.js'
import {addHead} from './human-head.js'
import {addClothes} from './human-wardrobe.js'

const shirts=[0x302c2a,0xdbc9aa,0x1b4033,0xe1b171,0x275871,0xebe1c6,0xb35636,0x15665f,0xd69835,0x46517c,0x207452,0x893963,0xede5cd,0x39738e]
const skinTones=[0xa76849,0xb77b58,0x9d6241,0xa5633d,0x945435,0x75412a,0x995336,0xab654a,0xb87752,0x834c32,0x965437,0x8a5239,0x76462e,0xb4724e]
const cache=new Map()
function appearance(id){
  const hero=id<3,woman=[1,4,7,8,11].includes(id),large=[2,5,9].includes(id)
  return {id,hero,woman,large,form:woman?1:large?2:0,tone:skinTones[id],shirt:shirts[id],
    pants:id===0?0x314150:woman?0x29232c:id===2?0x363030:[0x423c36,0x273b4b,0x655544][id%3],
    scarf:[0xf7b337,0x9c141a,0xa84b2b,0xbd4730,0xddbc72,0xc6c998][id%6],
    hairColor:id===12?0x544b44:0x211916,
    w:large?1.145:woman?.912:1,
    scale:woman?.953:large?1.031:1.003}
}

function body(id) {
  const look=appearance(id),b=new HumanMesh(look.hero)
  const bones=[]
  function joint(parent,name,x,y,z=0){
    return bones.push({parent,name,x,y,z})-1
  }
  // Keep the original eleven joints in a stable order for train and boat
  // attachment points. Wrist and ankle controls follow the torso and limbs.
  joint(-1,'pelvis',0,.91)
  joint(0,'chest',0,1)
  joint(1,'head',0,1.515,-.019)
  const sides=[-1,1].map(s=>{
    const x=s*.089*look.w,u=.198*s*look.w,key=s<0?'left':'right'
    const leg=joint(0,key+'Thigh',x,.86)
    const knee=joint(leg,key+'Shin',x,.456)
    const arm=joint(1,key+'UpperArm',u,1.369)
    const elbow=joint(arm,key+'Forearm',u+s*.05,1.075,.014)
    return {s,x,u,key,leg,knee,arm,elbow}
  })
  for(const side of sides){
    side.ankle=joint(side.knee,side.key+'Foot',side.x,.084)
    side.wrist=joint(side.elbow,side.key+'Hand',side.u+side.s*.049,.8,-.06)
  }
  if(look.hero)for(const s of [-1,1]){
    const eyeX=(look.woman?28.46:29.56)*(look.woman?1.092:look.large?1.169:1.103)
    joint(2,s<0?'leftLid':'rightLid',s*eyeX*.001,look.woman?1.60948:1.61547,look.woman?-.083:-.091)
  }
  for(const side of sides){
    const {u,s,key,wrist}=side
    side.thumb=joint(wrist,key+'Thumb',u+s*.024,.76,-.089)
    side.knuckle=joint(wrist,key+'Knuckles',u+s*.044,.722,-.053)
    side.tips=joint(side.knuckle,key+'Fingers',u+s*.026,.688,-.053)
  }
  if(look.hero){
    const eyeX=(look.woman?28.46:29.56)*(look.woman?1.092:look.large?1.169:1.103)
    look.gaze=[-1,1].map(s=>joint(2,s<0?'leftEye':'rightEye',-s*eyeX*.001,look.woman?1.60948:1.61547,look.woman?-.083:-.091))
  }
  if(look.hero&&look.woman)look.clothRig=[.074,-.079].map((x,i)=>{
    const upper=joint(1,'scarf'+i,x,1.401,.112)
    const end=joint(upper,'fringe'+i,x+.037,1.135,.188)
    return {upper,end}
  })
  addClothes(b,look,sides)
  b.joint=2;b.blend=null
  addHead(b,look)
  const geo=b.geometry()
  fingers(geo,sides)
  const baked=shadows[id]
  if(baked){
    const ao=atob(baked),rgb=geo.attributes.color
    if(ao.length===rgb.count)for(let i=0;i<rgb.count;i++){
      const q=ao.charCodeAt(i)/255
      rgb.setXYZ(i,rgb.getX(i)*q,rgb.getY(i)*q,rgb.getZ(i)*q)
    }
  }
  return {geo,bones,sides,look}
}

function pose(joints,sides,look,phase,weight,time){
  const drive=sat(weight),travel=smooth(.06,.59,drive)
  const sprint=smooth(.583,.975,drive),rest=1-travel
  const cycle=sin(phase),cross=cos(phase)
  const breath=sin(time*1.89+look.id*.7)*.0038
  const shift=sin(time*.853+look.id)*.013
  const bodyLanguage=[-.56,.24,.51,.72,-.08,.56,-.41,-.17,.57,-.82,.31,-.18,.67,.12][look.id]
  const stance=mix(.316,.456,sprint)*travel
  const low=mix(.049,.106,sprint)*travel*cycle*cycle
  // Solve each knee around the planted foot. In the support half of the
  // gait, the shoe travels linearly back as the character advances.
  const hips=joints[0]
  hips.position.set(rest*shift+.014*sin(phase*2)*travel+bodyLanguage*.011*rest,.91-low-.016*travel+.043*sprint*cross*cross,0)
  hips.rotation.set(0,.105*cycle*travel+.052*bodyLanguage*rest,.03*cycle*travel+.017*rest*cos(time*.9))
  const chest=joints[1]
  chest.position.y=.09+breath*rest
  chest.rotation.set(-.023-.068*travel-.147*sprint+breath,
    -.239*cycle*travel+rest*(.034*sin(time*.81)-.096*bodyLanguage),.039*travel*cross+rest*(-.029*cos(time*.908)+.037*bodyLanguage))
  joints[2].rotation.set(.027+.057*travel+.138*sprint+.017*rest*cos(time*1.386),
    .119*cycle*travel+rest*(.067*sin(time*.657+look.id)+.022*sin(time*1.74)),
    .013*rest*sin(time*.849)-.032*travel*cross)
  if(look.hero){
    const blink=(time+look.id*.762)%(4.163+look.id*.673)
    const close=smooth(1.77,1.862,blink)*smooth(1.997,1.889,blink)
    joints[15].rotation.x=joints[16].rotation.x=-.832*close
    const saccade=smooth(.84,.963,sin(time*1.66+look.id*.68))
    for(const eye of look.gaze)joints[eye].rotation.set(-.014+.021*cos(time*1.3)-.034*saccade,-.064*saccade+.033*sin(time*1.71),0)
    if(look.clothRig)for(const [k,{upper,end}] of look.clothRig.entries()){
      // Angular transport is delayed down each loose end. The shoulder leans
      // into the gait, while the scarf lifts behind it at running speed.
      const breeze=.017*sin(time*2.775+k)+.022*sin(time*1.839+k*.63)
      joints[upper].rotation.set(-.027-.059*travel-.127*sprint+.025*breeze,
        .025*cycle*travel,.012*breeze+.046*travel*sin(phase-.34+k*.23))
      joints[end].rotation.set(-.045-.156*travel-.223*sprint+breeze+.094*travel*sin(2*phase-k*.82),
        -.092*travel*cross+breeze,breeze+.138*travel*sin(phase-1.26+k*.65))
    }
  }
  for(const {s,leg,knee,ankle,arm,elbow,wrist,knuckle,tips,thumb} of sides){
    // Relaxed fingers curl inward. A sprinter closes the hand more tightly.
    joints[thumb].rotation.x=-.113-.219*sprint
    joints[knuckle].rotation.z=-s*(.176+.263*sprint)
    joints[tips].rotation.z=-s*(.318+.405*sprint)
    const u=phase+(s<0?PI:0)
    const swing=smooth(-.132,.366,cos(u))
    const direction=sin(u)
    const lift=Math.max(0,cos(u))**1.5*travel
    const toeOff=Math.max(0,-sin(u))
    const forward=stance*mix(Math.asin(direction)*2/PI,direction,swing)-lift*toeOff*.077
    const pitch=travel*(.142*direction-.171*toeOff-.616*lift*(1+sprint*.24))
    // Roll from the heel onto the toe without pushing the sole into the road.
    const sole=Math.max(.081*cos(pitch)+(pitch<0?-.181:.075)*sin(pitch),.072*cos(pitch)+(pitch<0?-.194:.088)*sin(pitch))
    const rise=lift*(.122+sprint*.237)+sole-.081
    const down=Math.max(.186,hips.position.y-.134-rise)
    const dist2=down*down+forward*forward
    const thigh=.404,shin=.372
    const kneeAngle=Math.acos(T.MathUtils.clamp((dist2-thigh**2-shin**2)/(2*thigh*shin),-.999,.99996))
    const angle=Math.atan2(forward,down)+Math.atan2(shin*sin(kneeAngle),thigh+shin*cos(kneeAngle))
    joints[leg].rotation.set(angle,0,s*(.033*rest+.013*travel))
    joints[knee].rotation.x=-kneeAngle
    joints[ankle].rotation.set(pitch-angle+kneeAngle,-s*.079*rest,s*.017*rest)
    const swingAngle=-s*cycle*travel
    const flex=travel*(.23+.697*sprint)+swingAngle*.147
    joints[arm].rotation.set(-.087+rest*(.046*sin(time*1.57+s)+.039*s*bodyLanguage)+swingAngle*(.476+.234*sprint)-flex*.318,
      s*(.081+travel*.117),s*(.035+(look.large?.031:0)+travel*.046))
    joints[elbow].rotation.set(.146+.026*s*bodyLanguage*rest+flex,0,0)
    joints[wrist].rotation.set(-.051+travel*.065*s*cross,-s*(.073+.11*travel),s*(.029-.084*travel))
  }
}

// Keep the wrist stable and curl the fingers around two joints. Only the
// vertices belonging to each hand get these weights, preserving the cuffs.
function fingers(geo,sides) {
  const {position,skinIndex,skinWeight}=geo.attributes
  for(let i=0;i<position.count;i++){
    const joint=skinIndex.getX(i)
    const side=joint===sides[0].wrist?sides[0]:joint===sides[1].wrist?sides[1]:null
    if(!side)continue
    const y=position.getY(i),z=position.getZ(i)
    if(z<-.077){
      const weight=smooth(-.077,-.096,z)*smooth(.784,.756,y)
      skinIndex.setXY(i,side.wrist,side.thumb)
      skinWeight.setXY(i,1-weight,weight)
      continue
    }
    if(y>.737)continue
    if(y>.694){
      const amount=smooth(.737,.706,y)
      skinIndex.setXY(i,side.wrist,side.knuckle)
      skinWeight.setXY(i,1-amount,amount)
    }else{
      const amount=smooth(.694,.676,y)
      skinIndex.setXY(i,side.knuckle,side.tips)
      skinWeight.setXY(i,1-amount,amount)
    }
  }
}

// Aim both arm bones at a wrist target in chest space, keeping the elbow
// slightly outboard. This keeps different shoulder widths on the same arc.
const v1=new T.Vector3(),v2=new T.Vector3(),v3=new T.Vector3(),v4=new T.Vector3()
const q1=new T.Quaternion(),q2=new T.Quaternion(),q3=new T.Quaternion()
function reach(upper,elbow,hand,s,x,y,z,strength,flared){
  const len1=elbow.position.length(),len2=hand.position.length()
  v1.set(x,y-1,z).sub(upper.position)
  const d=T.MathUtils.clamp(v1.length(),.13,len1+len2-.002)
  v1.normalize()
  const along=(len1*len1-len2*len2+d*d)/(2*d)
  const out=Math.sqrt(Math.max(0,len1*len1-along*along))
  v2.set(s*(.38+flared*.9),-.84+.68*flared,.55)
  v2.addScaledVector(v1,-v2.dot(v1)).normalize()
  v3.copy(v1).multiplyScalar(along).addScaledVector(v2,out)
  v4.copy(v1).multiplyScalar(d).sub(v3).normalize()
  q1.setFromUnitVectors(v2.copy(elbow.position).normalize(),v3.normalize())
  v2.copy(hand.position).normalize().applyQuaternion(q1)
  q2.setFromUnitVectors(v2,v4)
  q3.copy(q1).invert().multiply(q2).multiply(q1)
  upper.quaternion.slerp(q1,strength)
  elbow.quaternion.slerp(q3,strength)
}

// This upper-body layer is applied after the gait pose. A jab or guard may
// run while moving. Staggering and falling take control of the entire rig.
function fightPose(joints,sides,look,{
  guard=0,block=0,wind=0,strike=0,hook=0,side=-1,hit=0,fall=0,walk=0,step=0,lunge=.20
}={}){
  const weight=Math.max(guard,hit,fall)
  if(!weight)return
  const hips=joints[0],chest=joints[1],head=joints[2]
  const base=guard*(1-hit)*(1-fall),twist=side*(strike*.449-wind*.43)+.18*guard
  const planted=weight*(1-walk*(1-fall))
  const rest=.91-.066*base-.045*hit
  const rock=fall*1.47
  hips.position.y=mix(hips.position.y,mix(rest,.163,fall),planted)
  hips.position.z+=fall*.14-step*lunge
  hips.rotation.y=mix(hips.rotation.y,twist*.36,weight)
  hips.rotation.x=rock
  hips.rotation.z*=1-weight
  chest.rotation.set(mix(chest.rotation.x,-.135-.117*strike-.084*block+.53*hit,weight)*(1-fall),
    mix(chest.rotation.y,twist*.64+.32*hit,weight)*(1-fall),
    mix(chest.rotation.z,-.083*side*strike+.185*hit,weight)*(1-fall))
  head.rotation.set(mix(head.rotation.x,-.016+.14*strike-.265*block+.305*hit,weight)-fall*.33,
    mix(head.rotation.y,-twist*.84+.32*hit,weight),head.rotation.z*(1-weight))
  for(const {s,leg,knee,ankle,arm,elbow,wrist,knuckle,tips,thumb} of sides){
    const lead=side===s,go=lead?strike:0,pull=lead?wind:0
    const tuck=block*(1-go)
    const startWidth=(.146-.05*tuck)*look.w
    const x=s*(mix(startWidth,.198+.092*hook,go)+.123*pull+.15*hit+.26*fall)
    const y=1.451+.138*tuck+.227*go-.126*pull-.23*hit-.39*fall
    const z=-.267-.043*tuck-.335*go+.115*pull+.137*fall
    reach(joints[arm],joints[elbow],joints[wrist],s,x,y,z,weight,hook*go+.4*pull)
    joints[wrist].rotation.set(.07*weight,s*(.42+.61*go)*weight,-s*.049*weight)
    joints[thumb].rotation.x=mix(joints[thumb].rotation.x,-.81,base)
    joints[knuckle].rotation.z=mix(joints[knuckle].rotation.z,-s*1.14,base)
    joints[tips].rotation.z=mix(joints[tips].rotation.z,-s*1.37,base)
    if(planted<=.001)continue
    const foot=mix(-s*.16+(s<0?.1:-.08)*step-step*Math.max(0,lunge-.23),.625+.067*s,fall)
    const down=Math.max(.078,hips.position.y-.05*cos(rock)-.087)
    const bend=Math.acos(T.MathUtils.clamp((down*down+foot*foot-.404**2-.372**2)/(2*.404*.372),-.999,.999))
    const pitch=Math.atan2(foot,down)+Math.atan2(.372*sin(bend),.404+.372*cos(bend))
    const legs=joints[leg].rotation
    legs.x=mix(legs.x,pitch-rock,planted)
    legs.z=mix(legs.z,s*(.134-.05*fall),planted)
    joints[knee].rotation.x=mix(joints[knee].rotation.x,-bend,planted)
    joints[ankle].rotation.x=mix(joints[ankle].rotation.x,bend-pitch,planted)
  }
}

export function createWalker(index=0) {
  if(!cache.has(index))cache.set(index,body(index))
  const {geo,bones,sides,look}=cache.get(index)
  const group=new T.Group()
  const mesh=new T.SkinnedMesh(geo,tailoredMaterial())
  const joints=bones.map(()=>new T.Bone())
  bones.forEach(({parent,name,x,y,z},i)=>{
    const p=bones[parent]||{x:0,y:0,z:0}
    joints[i].name=name
    joints[i].position.set(x-p.x,y-p.y,z-p.z)
    const root=joints[parent]||mesh
    root.add(joints[i])
  })
  mesh.bind(new T.Skeleton(joints))
  mesh.scale.setScalar(look.scale)
  mesh.castShadow=true;mesh.receiveShadow=true
  mesh.boundingSphere=new T.Sphere(new T.Vector3(0,.9,0),1.3)
  group.add(mesh)
  group.userData.eyeHeight=(look.woman?1.61:1.617)*look.scale
  group.userData.fight=motion=>fightPose(joints,sides,look,motion)
  group.userData.idle=(seconds=performance.now()*.001)=>pose(joints,sides,look,0,0,seconds)
  group.userData.walk=(phase,weight=1,seconds=performance.now()*.001)=>pose(joints,sides,look,phase,weight,seconds)
  group.userData.run=(phase,seconds=phase*.06)=>pose(joints,sides,look,phase,1,seconds)
  group.userData.idle(0)
  return group
}
