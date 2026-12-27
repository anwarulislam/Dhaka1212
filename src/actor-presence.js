import {MathUtils,Vector3,Vector4} from 'three'
import {outfitControl,rng,sat} from './human-geometry.js'

// Every active wearer gets three uniform vectors and continues to share
// their skinned buffer, pattern atlas, shader program and shadow geometry.
const dyes=[0x14685f,0xc39b42,0xae4456,0x56477b,0x536636,0x596e96,0xaa6038,
  0x2b486a,0x94504f,0x157e93,0x812848,0x855530,0xbd9a73,0x377456,0xb35b31,0x768bad]
let raining=false
// Overlapping bands prevent a noisy velocity sample at a stride boundary
// from restarting the transition. The action layer can temporarily mask it.
export function nextGait(previous,amount,speed,drive=0){
  if(amount<.045)return 'idle'
  if(drive<(previous==='brake'?-.12:-.25))return 'brake'
  if(speed>(previous==='run'?3.34:3.6))return 'run'
  if(speed>(previous==='jog'?2.43:2.58))return 'jog'
  return 'walk'
}
// Clothes, skin and features of a passer-by. The same seed is always the same
// person: a colour as three parts and how far they differ from their model.
export function variant(seed,id,out=[]){
  const next=rng((Math.trunc(seed)*65537+id*9137)^0x87be19d)
  const colour=dyes[Math.floor(next()*dyes.length)]
  out[0]=(colour>>>16)/255;out[1]=((colour>>>8)&255)/255;out[2]=(colour&255)/255;out[3]=.05+.95*next()
  return out
}
export function actorPresence(group,mesh,joints,look){
  const user=group.userData
  const cloth=new Vector4(0,0,0,0),traits=new Vector4(0,0,0,0),wind=new Vector4(0,0,0,0)
  const dye=outfitControl(mesh,{cloth,traits,wind})
  const motion=user.motion={state:'idle',gait:'idle',gaitSince:0,ground:null,firstPerson:false,speed:0,stride:0,rain:false,wet:0,mud:0}
  if(look.hero||look.campus)user.setOutfit=value=>{
    user.dye=value??null
    dye(value)
  }
  if(look.hero||look.campus)user.disposeDye=dye.dispose
  let last,time=-Infinity,first=false,local
  const eye=new Vector3()
  if(look.hero){
    user.conditions=({dt=0,rain=false,ground=null,firstPerson=false,helmet=false,sheltered=false}={})=>{
      motion.firstPerson=!!firstPerson
      first=motion.firstPerson||helmet
      motion.ground=ground
      raining=motion.rain=!!rain
      updateWeather(dt,sheltered)
      cloth.x=first?mesh.geometry.userData.headStart:0
      dye.sync()
    }
    // Eyes follow the actual skull in all poses including the lower seat
    // height. Use the midpoint of the orbits, a little ahead of the nose.
    user.eyePoint=(target,downAngle=0)=>{
      eye.copy(joints[look.gaze[0]].position).lerp(joints[look.gaze[1]].position,.5)
      eye.z-=.065
      joints[2].localToWorld(target.copy(eye))
      // Looking down naturally moves the eyes forward over the shoulders.
      // Nila's suspended camera needs a little more room than Rafi's jacket.
      const lean=MathUtils.smoothstep(downAngle,.46,1.31)*(look.woman?.228:.119)
      target.x-=lean*Math.sin(group.rotation.y)
      target.z-=lean*Math.cos(group.rotation.y)
      return target
    }
  }
  function updateWeather(dt,sheltered=false){
    const t=MathUtils.clamp(dt,0,.25)
    const exposed=motion.rain&&!sheltered
    motion.wet=MathUtils.damp(motion.wet,exposed?1:0,exposed?.78:.094,t)
    const steps=sat(motion.speed/1.7)
    motion.mud=MathUtils.damp(motion.mud,exposed?1:0,exposed?.34*steps:.021*(1+steps),t)
    cloth.y=motion.wet;cloth.z=motion.mud
  }
  // A route seed follows the resident, even after a pooled street rig is
  // recycled or switches to its close-up head. Never mutate shared geometry.
  if(!look.hero&&!look.portrait){
    user.setVariant=seed=>{
      if(last===seed)return
      last=seed
      if(seed==null){traits.set(0,0,0,0);dye.sync();return}
      traits.set(...variant(seed,look.id))
      dye.sync()
    }
  }
  return (phase,speed,amount,seconds,turn,feet)=>{
    if(user.street){
      if(local!==user.local){
        local=user.local
        const p=local?.path
        user.setVariant?.(local?local.seed+Math.round(p?.x||0)*17+Math.round(p?.z||0)*29:null)
      }
      motion.rain=raining
      updateWeather(seconds-time)
    }
    time=seconds
    motion.speed=speed*amount
    motion.stride=phase
    motion.state=nextGait(motion.gait,amount,speed,feet?.drive)
    if(motion.state!==motion.gait){
      motion.gait=motion.state
      motion.gaitSince=seconds
    }
    cloth.x=first?mesh.geometry.userData.headStart:0
    cloth.w=seconds
    wind.set(amount*sat(speed/6),turn,motion.gait==='brake'?Math.min(-.24,feet?.drive||0):feet?.drive||0,phase)
  }
}
