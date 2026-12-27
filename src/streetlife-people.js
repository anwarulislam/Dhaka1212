import {counterGesture,socialGesture} from './human-gesture.js'
import {teaBreak} from './human-tea.js'
import {shadows} from './human-occlusion.js'
import * as T from 'three'
import {HumanMesh,tailoredMaterial,mix,smooth,sat,PI,cos,sin} from './human-geometry.js'
import {actorPresence} from './actor-presence.js'
import {settleDriver} from './actor-boarding.js'
import {walkCycle,runCycle} from './actor-motion.js'
import {gaitSample} from './actor-capture.js'
import {actorActivity} from './actor-activity.js'
import {limbFall} from './actor-fall.js'
import {freedomPose} from './freedom-motion.js'
import {rigFace,skinFace,relaxFace,speak} from './human-expression.js'
import {gaitClock,gaitFeet,guardFeet,dismount} from './locomotion.js'
import {head} from './human-head.js'
import {portraitHead,faceOf} from './portrait-face.js'
import {portraitPieces,portraitSet,portraitVersion,wantPortrait,wakePortraits} from './portrait-art.js'
import {ahead,complete,rush,underway} from './build-ahead.js'
import {dress} from './human-uniforms.js'
import {addClothes,clothes} from './human-wardrobe.js'

const shirts=[0x302c2a,0xdbc9aa,0x1b4033,0xe1b171,0x275871,0xebe1c6,0xb35636,0x15665f,0xd69835,0x46517c,0x207452,0x893963,0xede5cd,0x39738e]
// The pigment of each sculpted face, so hands match. The last two are the
// people who share a number: see faceOf.
const skinTones=[0x925b3a,0x9d6543,0x8f5a3b,0x935b39,0x915b3b,0x7f4d33,0x8b5737,0x996242,0x985f3f,0x865233,0x8e5938,0x955d3e,0x835337,0x9b6341,0x945d3d,0x925e43]
const cache=new Map()
function appearance(id,portrait){
  const hero=id<3,woman=[1,4,7,8,11].includes(id)||(id===6&&portrait),large=[2,5,9].includes(id)
  return {id,hero,portrait,detail:hero||portrait,woman,large,form:woman?1:large?2:0,tone:skinTones[faceOf({id,woman})],shirt:shirts[id],
    pants:id===0?0x314150:woman?0x29232c:id===2?0x363030:[0x423c36,0x273b4b,0x655544][id%3],
    scarf:[0xf7b337,0x9c141a,0xa84b2b,0xbd4730,0xddbc72,0xc6c998][id%6],
    hairColor:id===12?0x544b44:id===13?0x45382f:id===4?0x171111:id===11?0x30211e:0x211916,
    w:large?1.145:woman?.912:1,
    scale:woman?.953:large?1.031:1.003}
}

function* body(id,portrait,campus=false,close=false,style=0,senior=false) {
  const look=dress(appearance(id,portrait)),b=new HumanMesh(look.detail)
  if(campus){
    // A neutral garment carries each individual's dye across the two LODs.
    look.campus=true
    look.senior=senior
    look.tone=skinTones[faceOf(look)]
    look.shirt=0xefe8de
  }
  look.style=style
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
  rigFace(look,joint)
  for(const side of sides){
    const {u,s,key,wrist}=side
    side.thumb=joint(wrist,key+'Thumb',u+s*.024,.76,-.089)
    side.knuckle=joint(wrist,key+'Knuckles',u+s*.044,.722,-.053)
    side.tips=joint(side.knuckle,key+'Fingers',u+s*.026,.688,-.053)
  }
  if(look.hero&&look.woman)look.clothRig=[.074,-.079].map((x,i)=>{
    const upper=joint(1,'scarf'+i,x,1.401,.112)
    const end=joint(upper,'fringe'+i,x+.037,1.135,.188)
    return {upper,end}
  })
  if(look.hero&&look.woman){
    const tie=joint(2,'hairTie',0,1.58,.088)
    look.tail=[tie,joint(tie,'ponytail',.008,1.474,.133)]
  }
  // The index follows the shared curl by default. Extra controls at the
  // same pivots let it straighten separately when someone gives directions.
  for(const side of sides){
    const {knuckle,tips,key}=side
    const at=(i,name)=>joint(i,key+name,bones[i].x,bones[i].y,bones[i].z)
    side.index=at(knuckle,'Index')
    side.indexTip=at(tips,'IndexTip')
  }
  if(close){look.detail=true;look.passer=!campus;look.closeClothes=true;b.hero=true}
  const art=look.art=sculpture(look)
  yield* clothes(b,look,sides)
  yield
  b.joint=2;b.blend=null
  const faceStart=b.p.length/3,faceIndex=b.i.length
  if(art?.face){look.faceBase=faceStart;yield* portraitHead(b,look,art.face)}
  else yield* head(b,look)
  yield
  const geo=yield* b.assemble()
  yield
  geo.userData.headStart=faceStart
  // Close bodies need their art at once, named people a little before that.
  if((look.detail||campus)&&!art)geo.userData.want=far=>{
    // Shopkeepers use detailed bodies even at the far end of a hall.
    if(!look.hero&&!close&&far>=approach)return false
    wantArt(look)
    return true
  }
  fingers(geo,sides,look)
  yield
  skinFace(geo,look,faceStart)
  yield
  const baked=art?.face?null:shadows[id]
  if(baked){
    const ao=atob(baked),rgb=geo.attributes.color
    const count=style?Math.min(look.hairStart,ao.length):close?0:ao.length===rgb.count?rgb.count:0
    for(let i=0;i<count;i++){
      const q=ao.charCodeAt(i)/255
      rgb.setXYZ(i,rgb.getX(i)*q,rgb.getY(i)*q,rgb.getZ(i)*q)
    }
  }
  return {geo,bones,sides,look,faceStart,faceIndex,art}
}

// Re-cut the clothes around the same rig. Copy the selected head verbatim,
// including its Blender occlusion, facial weights and detailed hair strands.
// Keeping just the current combination live avoids a full mesh cache for
// every permutation of hero, hairstyle and garment.
function refit({geo,look,sides,faceStart,faceIndex},cut,embroidery){
  const cloth=new HumanMesh(look.detail)
  addClothes(cloth,{...look,cut,embroidery},sides)
  const next=cloth.geometry()
  next.userData.headStart=next.attributes.position.count
  next.userData.want=geo.userData.want
  fingers(next,sides,look)
  const offset=next.attributes.position.count-faceStart
  for(const [name,attr] of Object.entries(next.attributes)){
    const head=geo.attributes[name].array.subarray(faceStart*attr.itemSize)
    const array=new attr.array.constructor(attr.array.length+head.length)
    array.set(attr.array)
    array.set(head,attr.array.length)
    next.setAttribute(name,new T.BufferAttribute(array,attr.itemSize))
  }
  const indices=new Uint32Array(next.index.count+geo.index.count-faceIndex)
  indices.set(next.index.array)
  for(let i=faceIndex,j=next.index.count;i<geo.index.count;i++,j++)indices[j]=geo.index.array[i]+offset
  next.setIndex(new T.BufferAttribute(indices,1))
  next.computeBoundingSphere()
  return next
}

// Sculpted people arrive after the game is running. Whoever is already on
// screen changes over one mesh per drawn frame, however many packs land at
// once. Until its turn comes a person keeps the look they have.
let free=true
function claim(){
  if(!free)return false
  free=false
  const later=globalThis.requestAnimationFrame??(f=>setTimeout(f,16))
  later(()=>{free=true})
  return true
}
const pieces=look=>portraitPieces(faceOf(look),look.form,look.hero)
const sculpture=look=>look.detail?portraitSet(pieces(look)):null
// Metres from the camera at which a named person's files are sent for.
const approach=9,apart=(a,b)=>Math.hypot(a[12]-b[12],a[13]-b[13],a[14]-b[14])
const wantArt=(look,urgency)=>{for(const name of pieces(look))wantPortrait(name,urgency)}
const outdated=({art,look})=>!art&&!!sculpture(look)
function store(key,next){
  const have=cache.get(key)
  cache.set(key,next)
  if(have)retire(have.geo)
  return next
}
// On the street a new sculpt is made a little per frame while everybody keeps
// the look they have. Where no frames advance that work, it is made at once.
function person(key,make){
  const have=cache.get(key)
  if(have){
    if(!outdated(have))return have
    if(underway()){ahead(key,()=>draft(key,make));return have}
    if(!claim())return have
  }
  return rush(key)?cache.get(key):store(key,complete(make()))
}
function* draft(key,make){store(key,yield* make())}
// The street body of somebody about to be created, such as a CNG driver.
export function prepareBody(index,urgent,campus=false){
  const key=campus?'campus'+index:index
  if(cache.has(key)||!underway())return true
  ahead(key,()=>draft(key,()=>body(index,false,campus)),urgent)
  return false
}

// Meshes are shared, and riders borrow them from walkers. Count who wears
// each one, so a replaced mesh leaves the GPU with its last wearer.
const wearers=new WeakMap(),retired=new WeakSet()
function tally(geo,change){
  const n=(wearers.get(geo)??0)+change
  wearers.set(geo,n)
  if(!n&&retired.has(geo))geo.dispose()
}
function retire(geo){
  retired.add(geo)
  if(!wearers.get(geo))geo.dispose()
}
function wear(mesh){
  let worn=mesh.geometry,gone=false
  tally(worn,1)
  Object.defineProperty(mesh,'geometry',{configurable:true,enumerable:true,get:()=>worn,set(next){
    if(next===worn)return
    const last=worn
    worn=next
    if(!gone){tally(next,1);tally(last,-1)}
  }})
  const undress=()=>{if(!gone){gone=true;tally(worn,-1)}}
  // A shop or crowd may retire just the skeleton. Drop that wearer's
  // reference too, leaving material ownership with the existing dye code.
  const {skeleton}=mesh,dispose=skeleton.dispose
  skeleton.dispose=function(){undress();dispose.call(this)}
  return undress
}

const stance=[-.56,.24,.51,.72,-.08,.56,-.41,-.17,.57,-.82,.31,-.18,.67,.12]
// Read phase-locked CMU shoulder and elbow curves in the same gait clock
// as the feet. Keep the IK and steering layers live on top of these curves.
function capturedArm(arm,elbow,phase,s,run,amount){
  const k=(phase*16/PI+32)%32,i=Math.floor(k),j=(i+1)%32
  const target=s<0?0:3
  const channel=a=>{
    const c=a+target
    return .001*mix(mix(walkCycle[i][c],walkCycle[j][c],k-i),
      mix(runCycle[i][c],runCycle[j][c],k-i),run)
  }
  arm.rotation.x=mix(arm.rotation.x,channel(0)-.08,amount*.74)
  // The game's wider garments need some clearance around the seams.
  arm.rotation.z+=amount*.56*channel(2)
  elbow.rotation.x=mix(elbow.rotation.x,channel(1)-.064,amount*.68)
}
function pose(joints,sides,look,phase,speed,travel,time,turn=0,feet=null,row){
  const run=smooth(2.55,3.93,speed),sprint=run*travel,rest=1-travel
  const pace=sat(speed/2.55),effort=smooth(3.4,7.2,speed)
  const clock=time+look.id*.781
  const cycle=cos(phase),cross=sin(phase)
  const breath=sin(clock*(1.68+look.id*.038))+.22*sin(clock*3.6-.4)
  const shift=sin(clock*.823)+.33*sin(clock*1.713+.4)
  const bodyLanguage=stance[look.id]
  const drive=feet?.drive??0
  const shoulderDrop=sin(phase-.42)*travel*(.007+.005*bodyLanguage)
  const gait=(look.woman?.91:look.large?.86:1)+.057*bodyLanguage
  // The hips settle after landing and rise as the stance leg straightens.
  // A sprint carries this rise through a short flight between footfalls.
  const load=.5+.5*cos(2*phase-(.61+.677*run))
  const height=mix(.892-.041*load,.947-.121*load,run)
  const balance=sin(phase-.094)
  const hips=joints[0],chest=joints[1],head=joints[2]
  const pivot=feet?(feet.lift[0]-feet.lift[1])*.34:0
  const sway=rest*(.018*shift+.018*bodyLanguage+pivot)+travel*balance*(.026-.015*run)*(1+.18*bodyLanguage)
  const weight=rest*(.021*shift+.015*bodyLanguage)
  const roll=travel*(.028+.011*Number(look.woman))*balance-weight
  const twist=(.11+.019*pace+.043*run)*cos(phase-.075+.42*run)*travel
  hips.position.set(sway,.899+rest*.003*breath+travel*(height-.899),rest*.009*shift)
  hips.rotation.set(0,twist+.066*bodyLanguage*rest,roll)
  const capture=travel>.001?gaitSample(row,phase,run):null
  if(capture){
    hips.position.y+=capture[0]*travel*.42
    hips.position.x+=capture[2]*travel*.19
    hips.rotation.y+=travel*(capture[6]*.29-.43*twist)
    hips.rotation.z+=travel*capture[5]*.48
  }
  gaitFeet(joints,sides,look,phase,speed,travel,run,feet,capture)
  // The thorax counter-rotates the pelvis while the eyes stay on course.
  const lean=turn*(.049+.104*travel+.053*sprint)
  const pitch=.032+rest*(.017*bodyLanguage+.008*shift)+travel*(.014+.038*pace+.078*run+.066*effort)+drive*.092
  const twistChest=-1.92*twist+rest*(.032*sin(clock*.86)-.117*bodyLanguage)+.023*travel*sin(phase-.46)
  chest.position.y=.09+rest*breath*.0046+.003*travel*load
  chest.rotation.set(-pitch+.008*breath-travel*(.016+run*.017)*sin(2*phase-.64),
    twistChest+.108*turn,lean+weight*1.82-travel*.061*sin(phase-.38))
  // Occasional short looks are separated by longer rests, with each actor
  // on a different clock. Keep a vendor's gaze near the player.
  const glance=(smooth(.7,.963,sin(clock*1.317))-.78*smooth(.59,.94,cos(clock*.78)))*(look.portrait?.041:.177)
  head.rotation.set(pitch*.78-.013+.012*rest*cos(clock*1.38)+.017*travel*sin(2*phase-1.15),
    .86*twist+.168*turn+rest*(glance+.045*sin(clock*.657)+.022*bodyLanguage)+.62*travel*(1-run)*glance,
    -lean*.82-weight*.67+.018*rest*sin(clock*.849)+.022*travel*sin(phase-.72))
  if(capture){
    chest.rotation.x-=capture[1]*.66*travel
    chest.rotation.z+=(capture[4]*.58-capture[5]*.34)*travel
    head.rotation.x+=(capture[1]-capture[3])*.6*travel
    head.rotation.z-=capture[4]*.54*travel
  }
  relaxFace(joints,look,time)
  if(look.tail){
    const [tie,end]=look.tail
    const drift=.043*sin(clock*1.82)
    joints[tie].rotation.set(-.04-.19*sprint+.084*travel*sin(2*phase-.67),0,
      .041*cycle*travel+.12*turn+drift)
    joints[end].rotation.set(-.015-.13*sprint+.15*travel*sin(2*phase-1.69),.073*cross*travel,
      .083*travel*sin(phase+.36)+.21*turn+.82*drift)
  }
  if(look.clothRig)for(const {upper,end} of look.clothRig){
    const k=upper%5
    // Cloth movement lags the shoulder and changes direction along the hem.
    const breeze=.026*sin(clock*2.775+k)+.022*sin(clock*1.839+k*.63)
    joints[upper].rotation.set(-.027-.059*travel-.178*sprint+.25*breeze,
      .036*cycle*travel,.012*breeze+.059*travel*sin(phase-.34+k*.23))
    joints[end].rotation.set(-.045-.159*travel-.284*sprint+breeze+.102*travel*sin(2*phase-k*.82),
      -.092*travel*cross+breeze,breeze+.158*travel*sin(phase-1.26+k*.65))
  }
  for(const {s,arm,elbow,wrist,knuckle,tips,thumb,index,indexTip} of sides){
    const relax=rest*(.016*sin(clock*1.72+s)+.042*s*bodyLanguage)
    // The shoulder leads the arm slightly. Rounding the shoulder forward
    // on the reach and carrying it back on the return avoids a rigid hinge.
    const lead=phase+.109+1.01*run-.074*bodyLanguage
    const shoulder=-s*cos(lead)*travel
    const swing=-s*cos(lead-.272)*travel
    joints[arm].position.y=.369+s*shoulderDrop+.007*shoulder*shoulder+.004*rest*(breath+s*bodyLanguage)
    joints[arm].position.z=-shoulder*(.014+.009*run)-drive*.009-.0037*rest*cos(clock*1.41+s)
    const arc=(.247+.19*pace+.174*run+.135*effort)*gait*(1+.075*s*bodyLanguage)
    const lift=.5+.5*swing
    const flex=.173+.126*pace*travel+.878*sprint+lift*travel*(.149+.23*run)
    const rear=Math.max(-swing,0)
    joints[arm].rotation.set(-.095+relax+arc*swing-.116*travel-.139*sprint-.084*drive,
      s*(.079+travel*.084+lift*.14*sprint),s*(.061+(look.large?.037:0)+travel*.044+.076*rear*sprint+.067*Math.abs(drive))+.039*turn)
    const trail=travel*s*sin(lead-.67)
    joints[elbow].rotation.set(flex+relax+.103*trail+.071*Math.abs(drive),-s*.057*lift*travel,0)
    if(travel>.001)capturedArm(joints[arm],joints[elbow],phase,s,run,travel)
    joints[wrist].rotation.set(-.051+.106*travel*s*sin(phase-.32)-.062*sprint,
      -s*(.093+.11*travel),s*(.021-.084*travel))
    // A loose hand lags the arm; the thumb and fingertips close on
    // slightly different beats as the wrist comes forward.
    joints[wrist].rotation.x+=.084*trail
    joints[thumb].rotation.x=-.16-.316*sprint+.082*trail
    joints[knuckle].rotation.z=-s*(.205+.57*sprint+relax)
    joints[tips].rotation.z=-s*(.338+.642*sprint+relax+.131*trail)
    joints[index].rotation.z=joints[indexTip].rotation.z=0
    joints[indexTip].position.set(0,0,0)
  }
}

// Keep the wrist stable and curl the fingers around two joints. Only the
// vertices belonging to each hand get these weights, preserving the cuffs.
function fingers(geo,sides,look) {
  const {position,skinIndex,skinWeight}=geo.attributes
  const split=look.detail?-.057-.011*(look.woman?.868:look.large?1.043:.953):-.081
  for(let i=0;i<position.count;i++){
    const joint=skinIndex.getX(i)
    const side=joint===sides[0].wrist?sides[0]:joint===sides[1].wrist?sides[1]:null
    if(!side)continue
    const y=position.getY(i),z=position.getZ(i)
    // The first finger and thumb overlap in depth near their bases. Keep
    // the long part of the index finger on the knuckle chain when curling.
    if(z<-.087&&y>.678){
      const weight=smooth(-.087,-.095,z)*smooth(.775,.741,y)
      skinIndex.setXY(i,side.wrist,side.thumb)
      skinWeight.setXY(i,1-weight,weight)
      continue
    }
    if(y>.737)continue
    const base=z<split?side.index:side.knuckle
    const end=z<split?side.indexTip:side.tips
    if(y>.694){
      const amount=smooth(.737,.706,y)
      skinIndex.setXY(i,side.wrist,base)
      skinWeight.setXY(i,1-amount,amount)
    }else{
      const amount=smooth(.694,.676,y)
      skinIndex.setXY(i,base,end)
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
  v2.set(s*(.172+flared*.9),-.97+.87*flared,-.158+.6*flared)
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
const wristTarget=new T.Vector3(),spine=new T.Quaternion()
function fightPose(joints,sides,look,{
  guard=0,block=0,wind=0,strike=0,hook=0,side=-1,hit=0,fall=0,walk=0,step=0,lunge=.20,
  time=0,parry=0,rising=false,boxing=null
}={}){
  const weight=Math.max(guard,hit,fall)
  if(!weight)return
  const flinch=Math.max(hit,fall*(rising?.4:.93))
  for(let i=0;i<2;i++){
    const lid=joints[look.lids[i]],brow=joints[look.brows[i]]
    lid.rotation.x=Math.min(lid.rotation.x,-.74*flinch-.059*block)
    brow.position.y-=.0028*weight+.0016*flinch
  }
  joints[look.jaw].rotation.x-=.087*flinch
  const hips=joints[0],chest=joints[1],head=joints[2]
  const base=guard*(1-hit)*(1-fall),planted=weight*(1-walk*(1-fall))
  const rock=fall*1.526,sitUp=(rising?.7:.24)*sin(PI*fall)
  const bob=sin(time*6.02+look.id*.83)*base
  const pivot=side*(strike*(side<0?.366:.671)-wind*.282+hook*strike*.212)
  const twist=pivot-.172*guard+.033*bob
  const rest=.885-.054*base-.048*hit-.021*wind-.028*block+.009*bob
  hips.position.y=mix(hips.position.y,mix(rest,.172,fall),planted)
  hips.position.z+=.311*fall-step*lunge+.038*wind+.047*parry
  hips.position.x+=planted*(.016*bob-.034*step+.041*wind)
  hips.rotation.y=mix(hips.rotation.y,twist*.395,weight)*(1-fall)
  hips.rotation.x=rock
  hips.rotation.z*=1-weight
  chest.rotation.set(mix(chest.rotation.x,-.135-.111*strike-.136*block+.446*hit+.087*parry,weight)*(1-fall)-sitUp,
    mix(chest.rotation.y,twist*.605+.38*side*hit,weight)*(1-fall),
    mix(chest.rotation.z,-.095*side*strike+.16*side*hit+.031*bob,weight)*(1-fall))
  head.rotation.set(mix(head.rotation.x,.058+.119*strike-.084*block+.345*hit,weight)-fall*.252,
    mix(head.rotation.y,-twist*.85+.366*side*hit,weight),head.rotation.z*(1-weight))
  if(boxing){
    hips.rotation.y-=side*boxing.turn*.28*base
    chest.rotation.z+=side*boxing.shoulder*.18*base
    chest.rotation.x-=boxing.lean*.52*base
    head.rotation.y+=side*boxing.turn*.31*base
  }
  if(planted>.001)guardFeet(joints,sides,look,planted,step,block,lunge,fall)
  const w=look.w
  for(const {s,arm,elbow,wrist,knuckle,tips,thumb} of sides){
    const lead=side===s,go=lead?strike:0,pull=lead?wind:0
    const tuck=block*(1-go)
    const arc=hook*sin(PI*go)
    // Aim at a common target in front of the character. The shoulder pivots
    // into a cross, while the hook travels around the opponent's guard.
    const x=s*(mix((.166-.068*tuck)*w,.039-.096*hook,go)+.127*pull+.219*arc+.161*hit)
    const y=1.401+.017*tuck+.077*go-.108*pull-.179*hit-.063*parry+.007*bob+(lead&&boxing?.arm?boxing.arm*.23:0)
    const z=-.349+(s===1?.067:0)-.045*tuck-.473*go+.102*pull-step*lunge+.029*parry
    wristTarget.set(x,y,z).sub(hips.position).applyQuaternion(spine.copy(hips.quaternion).invert())
      .sub(chest.position).applyQuaternion(spine.copy(chest.quaternion).invert())
    const brace=smooth(.04,.72,fall)
    reach(joints[arm],joints[elbow],joints[wrist],s,mix(wristTarget.x,s*.476,brace),
      1+mix(wristTarget.y,.023+s*.056,brace),mix(wristTarget.z,-.126,brace),weight,hook*go+.48*pull+.48*arc)
    joints[wrist].rotation.set(.07*weight,s*(.42+.61*go)*weight,-s*.049*weight)
    joints[thumb].rotation.x=mix(joints[thumb].rotation.x,-.912,base)
    joints[knuckle].rotation.z=mix(joints[knuckle].rotation.z,-s*1.33,base)
    joints[tips].rotation.z=mix(joints[tips].rotation.z,-s*1.76,base)
  }
}

// Overlay on a distance-driven gait. Props are authored against the chest
// joint, so reaching them stays stable during a step, a turn or a nod.
function converse(joints,sides,look,state){
  const {time,focus=0,cover=0,reading=0,speech}=state
  socialGesture(joints,sides,look,reach,state)
  joints[2].rotation.x-=reading*.43+cover*.047
  joints[1].rotation.x-=cover*.03+reading*.044
  for(const eye of look.gaze){
    joints[eye].rotation.y+=focus*.15
    joints[eye].rotation.x-=reading*.17
  }
  if(cover||reading)for(const {s,arm,elbow,wrist,knuckle,tips} of sides){
    const umbrella=s>0?cover:0,book=reading*(1-umbrella)
    if(book>0)reach(joints[arm],joints[elbow],joints[wrist],s,.16*s,1.108,-.347,book,.02)
    if(umbrella>0)reach(joints[arm],joints[elbow],joints[wrist],s,.228,1.249,-.234,umbrella,.01)
    joints[wrist].rotation.y+=s*(.24*book+.71*umbrella)
    joints[wrist].rotation.x+=.29*book
    joints[knuckle].rotation.z-=s*(.64*book+1.01*umbrella)
    joints[tips].rotation.z-=s*(.46*book+.98*umbrella)
  }
  if(speech)speak(joints,look,speech.level,time,speech)
}

// Rain, injuries and attention are layered after foot planting. Contact
// points on the canopy are in chest space and remain stable through a turn.
function streetPose(joints,sides,look,time,cover,shield,pain,side,focus,wary){
  const head=joints[2],chest=joints[1]
  const glance=Math.sin(focus)*(wary?.49:.21)
  const recoil=pain*(.68+.32*sin(time*5.62))
  chest.rotation.x-=.044*cover+.117*shield+.132*recoil
  chest.rotation.z+=.073*side*recoil
  head.rotation.x+=.045*cover-.156*shield-.073*recoil
  head.rotation.y+=glance
  for(let i=0;i<2;i++){
    joints[look.gaze[i]].rotation.y+=glance*.46
    joints[look.lids[i]].rotation.x-=.087*shield+.126*recoil
    joints[look.brows[i]].position.y-=.0023*recoil
  }
  for(const limb of sides){
    const {s,arm,elbow,wrist,knuckle,tips}=limb
    const brace=s===side?pain*(s>0?1-cover:1-shield):0
    const aim=(x,y,z,weight,flare)=>reach(joints[arm],joints[elbow],joints[wrist],s,x,y,z,weight,flare)
    if(brace>.005){
      aim(s*.096,1.084,-.211,brace,.16)
      joints[wrist].rotation.y+=.63*s*brace
    }
    if(s<0&&shield>.005){
      aim(-.126,1.682,-.121,shield,.44)
      joints[wrist].rotation.x+=.83*shield
      joints[wrist].rotation.y-=.76*shield
      joints[knuckle].rotation.z*=1-shield
      joints[tips].rotation.z*=1-shield
    }
    if(s>0&&cover>.005){
      aim(.228,1.249,-.234,cover,.01)
      joints[wrist].rotation.y+=.71*cover
      joints[knuckle].rotation.z-=1.01*cover
      joints[tips].rotation.z-=.98*cover
    }
  }
}

export function createWalker(index=0,{portrait=false,campus=false,senior=false}={}) {
  // Keep both the street and conversation meshes distinct from other
  // people who share this face. Tailored clothes inherit these keys.
  const faceSuffix=campus&&senior?'-senior':''
  const key=campus?'campus'+index+faceSuffix:portrait&&index>=3?index+14:index
  const make=()=>body(index,portrait,campus,false,0,senior)
  const {geo,bones,sides,look}=person(key,make)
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
  const undress=wear(mesh)
  let sculpted=look.detail,seen=-1,ticks=0
  // Put on newer art if this frame has room for it. True once up to date.
  let refresh=()=>{
    const next=person(key,make)
    mesh.geometry=next.geo
    return !outdated(next)
  }
  // The first time a body is drawn it sends for its art. A playable character
  // nobody has chosen costs no download, and a rider in borrowed clothes asks
  // for the person they were borrowed from.
  mesh.onBeforeRender=(renderer,scene,camera)=>{
    const {userData}=mesh.geometry
    if(userData.want?.(camera?apart(mesh.matrixWorld.elements,camera.matrixWorld.elements):0))userData.want=null
  }
  group.userData.eyeHeight=(look.woman?1.61:1.617)*look.scale
  const presence=actorPresence(group,mesh,joints,look)
  let {disposeDye}=group.userData
  if(disposeDye)group.userData.disposeDye=()=>{disposeDye?.();disposeDye=null;undress()}
  const pattern=value=>value==='blue'||value==='red'?value:null
  group.userData.embroidery=null
  if(look.hero){
    group.userData.board=settleDriver.bind(null,joints,sides,look,reach)
    group.userData.handle=state=>{
      group.userData.motion.state=state.kind
      freedomPose(joints,sides,look,reach,state)
    }
    group.userData.handsUp=time=>{
      joints[2].rotation.x-=.125
      for(const {arm,elbow,wrist,s,knuckle,tips} of sides){
        reach(joints[arm],joints[elbow],joints[wrist],s,s*.311,1.664+.013*sin(time*2.63+s),-.058,1,1.05)
        joints[wrist].rotation.set(.039,s*1.54,s*.13)
        joints[knuckle].rotation.z=joints[tips].rotation.z=0
      }
    }
    const user=group.userData
    user.hair=user.cut=0
    user.setHair=(style=0)=>user.setTailoring(user.cut,style)
    user.setEmbroidery=value=>user.setTailoring(user.cut,user.hair,pattern(value))
    let source=cache.get(key)
    const styled=style=>style?person('style'+style+'-'+index,()=>body(index,portrait,campus,false,style)):person(key,make)
    refresh=()=>{
      const {cut,hair,embroidery}=user,next=styled(hair)
      if(next!==source){
        // Cutting other clothes is a second mesh, so it waits its turn too.
        if((cut||embroidery)&&!claim())return false
        user.setTailoring(cut,hair,embroidery)
      }
      return !outdated(next)
    }
    user.setTailoring=(cut=0,style=user.hair,embroidery=user.embroidery)=>{
      embroidery=pattern(embroidery)
      if(![1,2,3].includes(cut))cut=0
      if(style!==1&&style!==2)style=0
      const next=styled(style)
      if(source===next&&user.cut===cut&&user.hair===style&&user.embroidery===embroidery)return
      source=next
      seen=-1
      mesh.geometry=cut||embroidery?refit(source,cut,embroidery):source.geo
      // A private cut belongs to nobody else and goes when it is taken off.
      if(cut||embroidery)retire(mesh.geometry)
      if(user.motion.firstPerson)user.conditions({firstPerson:true,rain:user.motion.rain,ground:user.motion.ground})
      user.cut=cut
      user.hair=style
      user.embroidery=embroidery
    }
  }else{
    // The same shopper may move between street and conversation detail.
    // Keep both versions shareable without changing another visitor.
    let base=key,shape=make
    const near=()=>body(index,false,campus,true,0,senior)
    refresh=()=>{
      const source=person(base,shape),stitch=group.userData.embroidery,cut=group.userData.cut||0
      let geo=source.geo,current=true
      if(stitch||cut){
        const variant=base+'-'+cut+'-'+stitch
        let have=cache.get(variant)
        // Somebody already dressed can keep the old cut for another frame.
        if(!have||have.source!==source&&claim()){
          const last=have
          cache.set(variant,have={source,geo:refit(source,cut,stitch)})
          if(last)retire(last.geo)
        }
        geo=have.geo
        current=have.source===source
      }
      mesh.geometry=geo
      return current&&!outdated(source)
    }
    group.userData.setEmbroidery=value=>{
      group.userData.embroidery=pattern(value)
      seen=-1
      refresh()
    }
    if(campus)group.userData.setTailoring=cut=>{
      group.userData.cut=[1,2,3].includes(cut)?cut:0
      group.userData.setEmbroidery(group.userData.embroidery)
    }
    // Get the close body ready while somebody walks up. True once switching
    // costs nothing, or when there is no better moment to wait for.
    const closeKey=(campus?'close':'passer')+index+faceSuffix
    if(!portrait)group.userData.prepare=urgent=>{
      if(cache.has(closeKey)||!underway())return true
      // Many who head this way turn off again. Only fetch art for those who
      // are here, and never let a slow connection hold up their body.
      if(urgent)wantArt(look,1)
      ahead(closeKey,()=>draft(closeKey,near),urgent)
      return false
    }
    if(!portrait)group.userData.detail=close=>{
      base=close?closeKey:key
      shape=close?near:make
      sculpted=close
      if(close)wantArt(look,1)
      group.userData.setEmbroidery(group.userData.embroidery)
    }
  }
  if(portrait)group.userData.serve=counterGesture(joints,sides,look,reach,group.userData)
  if(campus||!portrait)group.userData.social=state=>converse(joints,sides,look,state)
  if(!look.hero&&!portrait)group.userData.streetPose=streetPose.bind(null,joints,sides,look)
  group.userData.talk=(amplitude,seconds,shape)=>speak(joints,look,amplitude,seconds,shape)
  let balance,poseTime=0
  group.userData.fight=motion=>{
    group.userData.impact?.(motion)
    fightPose(joints,sides,look,motion)
    if(motion?.guard||motion?.hit)group.userData.motion.state=motion.hit?'hit':motion.strike?'strike':motion.wind?'wind':motion.block?'block':'guard'
    if(motion?.fall>0){
      balance??=limbFall(joints,sides)
      balance(poseTime,motion)
      group.userData.motion.state=motion.rising?'recover':'fall'
    }else if(balance)balance=null
  }
  let tea,activity
  if(look.hero||!portrait)group.userData.activity=state=>{
    if(!activity&&state?.seat==null&&!state?.carry&&!state?.gesture&&state?.eat==null)return
    activity??=actorActivity(group,joints,sides,look,reach)
    activity.apply(state)
  }
  // A seated player still owns their clothes, but their hidden on-foot rig
  // is not posed. Let the rider poll the same art budget without a gait tick.
  function refreshArt(){
    if(ticks<40&&++ticks===40)wakePortraits()
    const version=portraitVersion()
    if(seen!==version&&sculpted&&refresh())seen=version
  }
  if(look.hero)group.userData.refreshArt=refreshArt
  // Conversations, tea and in-place gait previews have no steering input.
  // Both the skeleton and garment shader need a finite turn in those poses.
  const row=new Float32Array(13)
  const move=(phase,speed,amount,time,turn=0,feet=null)=>{
    poseTime=time
    tea?.hide()
    activity?.hide()
    if(!group.userData.borrowed)refreshArt()
    presence(phase,speed,amount,time,turn,feet)
    pose(joints,sides,look,phase,speed,amount,time,turn,feet,row)
    if(group.userData.motion.firstPerson){
      for(const {s,arm,elbow,wrist} of sides){
        const stride=amount*s*cos(phase)
        reach(joints[arm],joints[elbow],joints[wrist],s,.253*s*look.w,1.012+.041*stride,
          -.275+.14*stride,.72-.38*amount,.04)
      }
    }
    const load=group.userData.carry
    if(load){
      joints[1].rotation.x+=.056*load-.23*sin(load*PI)
      joints[2].rotation.x-=.116*load
      for(const {arm,elbow,wrist,knuckle,tips,s} of sides){
        reach(joints[arm],joints[elbow],joints[wrist],s,s*.235,1.147,-.344,load,.21)
        joints[wrist].rotation.y+=s*.36*load
        joints[knuckle].rotation.z-=s*.47*load
        joints[tips].rotation.z-=s*.74*load
      }
    }
  }
  group.userData.tea=(seconds,speech=0)=>{
    move(0,0,0,seconds)
    tea??=teaBreak(joints,sides,look,reach)
    tea.sit(seconds,speech)
  }
  group.userData.travel=gaitClock(group,look.scale,move)
  group.userData.dismount=dismount.bind(null,joints,sides,look)
  group.userData.idle=(seconds=performance.now()*.001)=>move(0,0,0,seconds)
  group.userData.walk=(phase,weight=1,seconds=performance.now()*.001)=>{
    const speed=weight<.58?weight*4.396:2.55+(weight-.58)*10.12
    move(phase,speed,smooth(.07,.51,weight),seconds)
  }
  group.userData.run=(phase,seconds=phase*.06)=>move(phase,6.8,1,seconds)
  // One moment of a full stride, for movements that are made in advance.
  group.userData.stride=(phase,speed,seconds)=>move(phase,speed,1,seconds)
  group.userData.idle(0)
  return group
}
