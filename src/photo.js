import {Vector3,MathUtils} from 'three'
import {cricketGround} from './cricket.js'
import {accessible,district,clamp} from './routes.js'

// Freeze a single simulation tick. We move the same camera around its subject
// and render just the world, keeping the player's pose, traffic and weather.
export function createPhoto(g,cam,canvas,render,subject){
  const bar=document.getElementById('photo'),hud=document.getElementById('hud')
  const focus=new Vector3()
  let yaw,pitch,height,dist,fov,drag,ev,open,dirty,depth
  const redraw=()=>{dirty=true}
  function reset(){
    yaw=g.yaw+Math.PI-.86
    pitch=.13
    height=g.type==='foot'?.99:g.type==='bus'?1.44:.92
    dist=g.type==='foot'?3.66:Math.max(4.77,g.body.l*1.56)
    fov=37;ev=0;
    if(g.outings?.shooting){yaw=g.outings.shooting.yaw+(g.outings.shooting.light?.44:0);pitch=-.08;height=2.4;fov=65}
    depth=!g.outings?.shooting&&g.settings.quality!=='Performance';redraw()
  }
  function frame(){
    if(!open||!dirty)return
    dirty=false
    const {x,y,z}=g.pos,dx=Math.sin(yaw),dz=Math.cos(yaw)
    let r=dist*Math.cos(pitch)
    while(r>.82&&!(g.city?g.landmarks?.find(x+dx*r,z+dz*r)||g.city.surface(x+dx*r,z+dz*r,2.78)||g.city.footpaths?.canStand(x+dx*r,z+dz*r)||cricketGround(x+dx*r,z+dz*r,true):accessible(x+dx*r,z+dz*r,10.6)))r-=.085
    focus.set(x,y+height,z)
    cam.position.set(x+dx*r,Math.max(.16,y+height+dist*Math.sin(pitch)),z+dz*r)
    cam.lookAt(focus);cam.fov=fov;cam.updateProjectionMatrix()
    render(ev)
    const challenge=g.outings?.shooting
    const cue=challenge?.light?(Math.cos(yaw-challenge.yaw)>=.98?'Framed · Enter to save':Math.sin(yaw-challenge.yaw)>0?'Drag right → to frame':'← Drag left to frame')+'   /   ':''
    bar.querySelector('small').textContent=cue+(g.landmarks?.remote?.name||(g.city?g.city.district(g.pos):district(g.pos)))+'   /   '+Math.round(cam.getFocalLength())+' mm   /   '+(ev>0?'+':'')+ev.toFixed(1)+' EV'
  }
  function close(){
    open=false;drag=null;bar.hidden=true;hud.hidden=false
    g.mixer.update(g.settings,g,true)
  }
  function start(){
    if(g.onBoat||g.onTrain||g.heist.busy||g.viewfinder)return
    bar.querySelector('button').onclick=save;bar.querySelector('button:last-child').onclick=close
    open=true;g.clearKeys();g.mixer.update(g.settings,g,false)
    subject()
    hud.hidden=true;bar.hidden=false
    reset();frame()
  }
  function save(){
    redraw();frame()
    if(g.outings?.shooting){
      const good=g.outings.takePhoto(yaw)
      canvas.animate([{filter:'brightness(5)'},{filter:'none'}],{duration:235})
      close()
      if(!good&&!g.outings.shooting?.light)g.alert('Face the building from the marked spot and try again.')
      return
    }
    const link=document.createElement('a')
    link.download='Dhaka 1212 - '+(g.city?g.city.district(g.pos):district(g.pos))+' - '+new Date().toISOString().slice(0,19).replace(/:/g,'-')+'.png'
    link.href=canvas.toDataURL('image/png');link.click()
    canvas.animate([{filter:'brightness(5)'},{filter:'none'}],{duration:235})
  }
  bar.querySelector('button').onclick=save
  bar.querySelector('button:last-child').onclick=close
  canvas.addEventListener('pointerdown',e=>{
    if(!open)return
    e.stopImmediatePropagation()
    canvas.setPointerCapture(e.pointerId);drag=true
  },true)
  canvas.addEventListener('lostpointercapture',()=>drag=false)
  canvas.addEventListener('pointermove',e=>{
    if(!open||!drag)return
    if(e.shiftKey)height=clamp(height+e.movementY*.004,.11,3.45)
    else {
      yaw-=e.movementX*.007
      pitch=clamp(pitch+e.movementY*.004,-.35,1.35)
    }
    redraw()
  })
  canvas.addEventListener('wheel',e=>{
    if(!open)return
    const multiplier=Math.exp(e.deltaY*.00145)
    if(e.shiftKey)dist=clamp(dist*multiplier,1,17)
    else fov=MathUtils.clamp(fov*multiplier,9,78)
    redraw()
  })
  window.addEventListener('resize',redraw)
  return {
    get focus(){return depth?cam.position.distanceTo(focus):0},
    get active(){return open},start,frame,
    input(code){
      if(code==='KeyL'||code==='Escape')return close()
      if(code==='KeyH')bar.hidden=!bar.hidden
      if(code==='KeyB'&&g.settings.quality!=='Performance')depth=!depth
      if(code==='Enter')save()
      if(code==='KeyR')reset()
      if(code==='Equal'||code==='Minus')ev=clamp(ev+(code==='Equal'?.1:-.1),-1.5,1.5)
      if(code==='KeyW'||code==='KeyS')height=clamp(height+(code==='KeyW'?.045:-.045),.11,3.45)
      if(code==='KeyA'||code==='KeyD')yaw+=code==='KeyA'?.03:-.03
      redraw()
    }
  }
}
