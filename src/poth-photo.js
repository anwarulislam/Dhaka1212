import * as T from 'three'
import {distance} from './foot-talk-life.js'
import {visit} from './poth-state.js'

// A resident's camera uses the actual game scene. No access to a device
// camera, canvas outside this game or external social service. Keep the most
// recent small JPEG in memory only. Only the news caption enters the save.
const width=288,height=162
export function createStreetPhotos(g,scene,renderer){
  const camera=new T.PerspectiveCamera(49,width/height,.12,161)
  camera.layers.enable(1)
  let offscreen,shot,last,mutedUntil=0
  function snapshot(photographer,point,heightOfSubject){
    if(!renderer||renderer.getContext().isContextLost())return
    offscreen??=new T.WebGLRenderTarget(width,height,{colorSpace:T.SRGBColorSpace})
    const oldTarget=renderer.getRenderTarget(),shadow=renderer.shadowMap
    const {autoUpdate,needsUpdate}=shadow
    const saved=photographer.visible
    const hero=g.playerActors?.[g.persona]?.userData
    const first=hero?.motion?.firstPerson
    const conditions=first?{rain:hero.motion.rain,ground:hero.motion.ground}:null
    const pixels=new Uint8Array(width*height*4)
    try{
      photographer.visible=false
      if(first)hero.conditions(conditions)
      camera.position.copy(photographer.position)
      camera.position.y+=photographer.userData.eyeHeight||1.52
      camera.lookAt(point.x,point.y+heightOfSubject,point.z)
      camera.fov=distance(point,camera.position)<1.9?70:48
      camera.updateProjectionMatrix()
      shadow.autoUpdate=false;shadow.needsUpdate=false
      renderer.setRenderTarget(offscreen)
      renderer.clear();renderer.render(scene,camera)
      renderer.readRenderTargetPixels(offscreen,0,0,width,height,pixels)
    }finally{
      renderer.setRenderTarget(oldTarget)
      shadow.autoUpdate=autoUpdate;shadow.needsUpdate=needsUpdate
      photographer.visible=saved
      if(first)hero.conditions({...conditions,firstPerson:true})
    }
    const c=document.createElement('canvas')
    c.width=width;c.height=height
    const ctx=c.getContext('2d'),im=ctx.createImageData(width,height)
    const row=4*width
    for(let i=0;i<height;i++)im.data.set(pixels.subarray(row*i,row*(i+1)),row*(height-1-i))
    ctx.putImageData(im,0,0)
    return c.toDataURL('image/jpeg',.84)
  }
  function request(person,point,caption,asked=false){
    const m=person.userData.local
    if(!m||(!asked&&(shot||g.time<mutedUntil)))return false
    if(shot&&shot.m.listening===shot.point){
      shot.m.listening=null;shot.m.cameraUntil=shot.m.pauseUntil=0
    }
    const until=g.time+3.65
    m.pauseUntil=until;m.listening=point;m.cameraUntil=until
    shot={person,m,point,asked,caption,when:g.time+1.49,until}
    return true
  }
  function reset(){
    if(shot&&shot.m.listening===shot.point){
      shot.m.cameraUntil=shot.m.pauseUntil=0;shot.m.listening=null
    }
    shot=last=null;mutedUntil=0
  }
  function update(){
    if(!shot)return
    const {person,m,point,caption,when,until,asked}=shot
    if(!person.visible||person.userData.local!==m||person.userData.engaged||g.time>=until||distance(person.position,point)>22){
      if(m.listening===point){m.listening=null;m.pauseUntil=0;m.cameraUntil=0}
      shot=null;return
    }
    if(g.time<when||shot.taken)return
    shot.taken=true;mutedUntil=g.time+78
    const photo=snapshot(person,point,asked?1.16:.57)
    if(!photo)return
    const area=g.city.district(point),name=m.name+'  ·  '+area+'  ·  '+g.clock.stamp
    last={photo,name}
    const first=visit(g.ledger.poth,area,'photo',g.clock.ordinal)
    g.alap?.news(name+' · '+caption)
    if(asked){
      if(first)g.rep+=3
      g.alert('Picture posted  ·  P for Alap News'+(first?'  ·  +3 followers':''),3)
    }
    g.saveWallet?.()
  }
  function photoCard(){
    if(!last)return ''
    return '<figure style="margin:8px 0"><img alt="Neighbourhood snapshot" style="display:block;width:100%;border-radius:10px" src="'+
      last.photo+'"><figcaption style="padding:6px 4px;font-size:13px">'+last.name.replace(/[<>&]/g,'')+'</figcaption></figure>'
  }
  return {request,update,reset,photoCard,get active(){return !!shot}}
}
