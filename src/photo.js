import {Vector3,MathUtils} from 'three'
import {cricketGround} from './cricket.js'
import {accessible,district,clamp} from './routes.js'

// Freeze a single simulation tick. We move the same camera around its subject
// and render just the world, keeping the player's pose, traffic and weather.
export function createPhoto(g,cam,canvas,render,subject){
  const bar=document.getElementById('photo'),hud=document.getElementById('hud')
  const focus=new Vector3()
  const effects=[['Natural','none'],['Golden hour','sepia(.32) saturate(1.32) contrast(1.08)'],['Noir','grayscale(1) contrast(1.2)'],['Monsoon','saturate(.68) hue-rotate(9deg) contrast(1.14)']]
  // Posing only moves render rigs while the world is frozen. Restore them
  // before normal collision and crowd simulation resume.
  let selfie,friend,staged,photographer,filter=0
  const posed=[]
  function pose(actor,side){
    posed.push({actor,point:actor.position.clone(),angle:actor.rotation.y})
    actor.userData.idle(g.time)
    actor.rotation.y=yaw+Math.PI-side*(cam.aspect<1?.13:.28)
    if(side){
      const gap=cam.aspect<1?.32:.38
      actor.position.set(g.pos.x+Math.cos(yaw)*side*gap,g.pos.y,g.pos.z-Math.sin(yaw)*side*gap)
      actor.userData.social?.({time:g.time,gesture:'happy',attention:1,elapsed:.53,accent:.24})
    }
  }
  const portraitFocus=new Vector3()
  let yaw,pitch,height,dist,fov,drag,ev,open,dirty,depth
  const redraw=()=>{dirty=true}
  function reset(){
    yaw=g.yaw+Math.PI-.86
    pitch=.13
    height=g.type==='foot'?.99:g.type==='bus'?1.44:.92
    dist=g.type==='foot'?3.66:Math.max(4.77,g.body.l*1.56)
    fov=37;ev=0;
    if(g.outings?.shooting){yaw=g.outings.shooting.yaw+(g.outings.shooting.light?.44:0);pitch=-.08;height=2.4;fov=65}
    if(staged){
      pitch=.04;height=staged.shoot==='crates'?.79:1.46
      dist=Math.max(staged.shoot==='crates'?3.6:4.18,(staged.shoot==='family'?4:3.18)/cam.aspect)
      fov=50
      portraitFocus.set(staged.x-3.45*Math.sin(staged.yaw),staged.y,staged.z-3.45*Math.cos(staged.yaw))
    }
    if(selfie){
      yaw=g.yaw+Math.PI-.22;pitch=.16;height=friend&&cam.aspect<1?1.14:1.44
      dist=friend?(cam.aspect<1?Math.max(2.05,1.34/cam.aspect):1.14):1.23;fov=57
      portraitFocus.copy(g.pos)
    }
    depth=!g.outings?.shooting&&g.settings.quality!=='Performance';redraw()
  }
  function frame(){
    if(!open||!dirty)return
    dirty=false
    const {x,y,z}=selfie||staged?portraitFocus:g.pos,dx=Math.sin(yaw),dz=Math.cos(yaw)
    let r=dist*Math.cos(pitch)
    while(!selfie&&!staged&&r>.82&&!(g.city?g.landmarks?.find(x+dx*r,z+dz*r)||g.city.surface(x+dx*r,z+dz*r,2.78)||g.city.footpaths?.canStand(x+dx*r,z+dz*r)||cricketGround(x+dx*r,z+dz*r,true):accessible(x+dx*r,z+dz*r,10.6)))r-=.085
    focus.set(x,y+height,z)
    cam.position.set(x+dx*r,Math.max(.16,y+height+dist*Math.sin(pitch)),z+dz*r)
    cam.lookAt(focus);cam.fov=fov;cam.updateProjectionMatrix()
    canvas.style.filter=effects[filter][1]
    render(ev)
    const challenge=g.outings?.shooting
    const cue=challenge?.light||staged?(Math.cos(yaw-challenge.yaw)>=.98?'Framed · Enter to save':Math.sin(yaw-challenge.yaw)>0?'Drag right → to frame':'← Drag left to frame')+'   /   ':''
    bar.querySelector('small').textContent=cue+'F · '+effects[filter][0]+'  /  '+(g.landmarks?.remote?.name||(g.city?g.city.district(g.pos):district(g.pos)))+'   /   '+Math.round(cam.getFocalLength())+' mm   /   '+(ev>0?'+':'')+ev.toFixed(1)+' EV'
  }
  function close(){
    if(photographer)photographer.visible=true
    photographer=staged=null
    for(const {actor,point,angle} of posed){
      actor.position.copy(point);actor.rotation.y=angle
    }
    posed.length=0;friend?.userData.local?.portrait?.(false)
    canvas.style.filter='';friend=null;open=false;drag=null;bar.hidden=true;hud.hidden=false
    g.mixer.update(g.settings,g,true)
  }
  function start(portrait=false,walker=null){
    selfie=portrait===true&&g.type==='foot'&&!g.seat&&!g.outings?.shooting;friend=selfie?walker:null;filter=0
    if(g.onBoat||g.onTrain||g.heist.busy||g.viewfinder)return
    bar.querySelector('button').onclick=save;bar.querySelector('button:last-child').onclick=close
    open=true;g.clearKeys();g.mixer.update(g.settings,g,false)
    subject()
    const task=g.outings?.shooting
    if(task?.shoot&&g.type==='foot'&&Math.hypot(task.x-g.pos.x,task.z-g.pos.z)<=4.5){
      staged=task
      photographer=g.playerActors[g.persona]
      photographer.visible=false
    }
    hud.hidden=true;bar.hidden=false
    reset()
    if(selfie){
      pose(g.playerActors[g.persona],friend?-1:0)
      if(friend){friend.userData.local?.portrait?.(true);pose(friend,1)}
    }
    frame()
  }
  function save(){
    redraw();frame()
    if(g.outings?.shooting){
      const good=g.outings.takePhoto(yaw)
      canvas.animate([{filter:'brightness(5)'},{filter:'none'}],{duration:235})
      close()
      if(!good&&!g.outings.shooting?.light&&!g.outings.shooting?.shoot)g.alert('Face the building from the marked spot and try again.')
      return
    }
    const link=document.createElement('a')
    link.download='Dhaka 1212 - '+(g.city?g.city.district(g.pos):district(g.pos))+' - '+new Date().toISOString().slice(0,19).replace(/:/g,'-')+'.png'
    let source=canvas
    if(filter){
      source=document.createElement('canvas');source.width=canvas.width;source.height=canvas.height
      const ctx=source.getContext('2d');ctx.filter=effects[filter][1];ctx.drawImage(canvas,0,0)
    }
    link.href=source.toDataURL('image/png');link.click()
    if(selfie&&g.ledger){
      if(g.ledger.events.selfie?.day!==g.clock.ordinal){
        g.rep+=friend?12:5;g.ledger.events.selfie={day:g.clock.ordinal,score:1}
        g.post('Selfie · '+(friend?.userData.local?.name||'Solo')+' · '+(g.landmarks.current?.name||g.alap.area()))
        g.saveWallet()
      }
    }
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
      if(code==='KeyF')filter=(filter+1)%effects.length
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
