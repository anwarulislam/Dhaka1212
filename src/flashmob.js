// The Boshonto flashmob on the North South University plaza: a line of
// dancers with linked arms, one of them passing beneath it, and a crowd that
// goes wild when he stands up. Players watch from stage cameras or walk the
// ring, and can film it for Alap. The moves are in flashmob-moves.js.
import * as T from 'three'
import {P,audience,beat,choreography,clipScore,clipViews,clipWeight,createPose,cue,energy,facing,focus,place,shot,smooth} from './flashmob-moves.js'
import {cast,createDancer,releaseDancer,soloist} from './flashmob-dancer.js'
import {createBunting,createFans,createPetals,seats} from './flashmob-crowd.js'
import {createTrack} from './flashmob-sound.js'
import {createFilmUI} from './flashmob-film.js'

// The middle of the painted alpona, in the campus site's own metres. Stage
// space turns the audience towards the gate where players arrive.
export const alpona=[-27.448,9.836]
export const ringside=[0,9.2]
const host=[2.9,8.5],ring=8.25
export const showtimes=[11,14,17]
const {PI,sin,cos,min,max,hypot}=Math
export const troupe=quality=>quality==='Performance'?{dancers:8,fans:56}:{dancers:14,fans:quality==='Ultra'?190:150}
// An open time slot, from twenty minutes before the hour to half past.
export const slotAt=clock=>showtimes.find(h=>{const t=clock.hour+(clock.minute%60)/60-h;return t>=-1/3&&t<.5})
export const followers=views=>Math.round(20+55*Math.log10(max(1,views/900)))

export function createFlashmob(g,scene,cam){
  const site=g.landmarks.byId.get('nsu')
  const group=new T.Group(),track=createTrack(g.mixer),ui=createFilmUI()
  const pose=createPose(),eye=new T.Vector3(),at=new T.Vector3(),local=new T.Vector3()
  let fans,petals,bunting,leader,crew=[],n=0,built=0,wait=0
  let state='idle',view='own',filming=false,time=0,before=0,since=0,cut=null,seen=''
  let points=0,taped=0,held=0,print=null,lens=37
  group.name='NSU flashmob'
  group.visible=false
  // Stage metres to the group's own axes: the audience is on +Z.
  const put=(v,a,b,y=0)=>v.set(-a,y,b)
  function lay(){
    const p=site.world(alpona)
    group.position.set(p.x,g.landmarks.height(p.x,p.z)??0,p.z)
    group.rotation.y=site.yaw-PI/2
    group.updateMatrixWorld(true)
    if(!group.parent)scene.add(group)
  }
  const world=(a,b,y=0)=>group.localToWorld(put(new T.Vector3(),a,b,y))
  const centre=site?.world(alpona)
  const far=()=>centre?hypot(g.pos.x-centre.x,g.pos.z-centre.z):Infinity
  const stage=()=>{
    group.worldToLocal(local.copy(g.pos))
    return [-local.x,local.z]
  }
  const free=(a,b)=>{
    const p=world(a,b),y=g.landmarks.height(p.x,p.z)
    // The campus guide and the passage to the street stay open.
    return y!=null&&Math.abs(y-group.position.y)<.3&&!(a<-6.4&&Math.abs(b)<2.1)
  }

  // Build the company while the player walks up, one body at a time.
  function build(all=false){
    if(!n){
      const size=troupe(g.settings.quality)
      lay()
      n=size.dancers;crew=[]
      fans=createFans(group,g.settings.quality!=='Performance')
      fans.wanted=size.fans
      track.load()
    }
    do{
      if(built===0){
        leader=createDancer([7,0x1f8a83,2],'organiser')
        add(leader,...host,'own')
      }else if(built<=n){
        const i=built-1,skip=n<cast.length?Math.floor(i*cast.length/n):i
        crew.push({id:i,...add(createDancer(cast[skip],i),...place(i,0,n).at)})
      }else if(built===n+1)crew.push({id:'solo',...add(createDancer(soloist,'solo'),...place('solo',0,n).at)})
      else if(!fans.ready)fans.bake()
      else return true
      built++
    }while(all)
    return false
  }
  function add(body,a,b,own){
    const {actor}=body
    put(actor.position,a,b)
    actor.rotation.y=own?Math.atan2(-(a-ringside[0]),b-ringside[1]):PI
    actor.children[0].castShadow=true
    actor.visible=!!own
    group.add(actor)
    return body
  }
  function dress(){
    // Fill the ring, hang the kites and bring on the dancers.
    if(!fans.size)fans.fill(seats(fans.wanted,free).map(p=>({...p,x:-p.a,y:0,z:p.b,yaw:Math.atan2(-p.a,p.b)})))
    if(!bunting){
      const poles=[52,-52,98,-98,148,-148].map(d=>[-sin(d*PI/180)*12,cos(d*PI/180)*12])
      const top=([x,z])=>[x,6.3,z]
      bunting=createBunting([[0,5],[1,4],[2,3],[0,1],[4,5]].map(([i,j])=>[top(poles[i]),top(poles[j]),1.25]),poles)
      group.add(bunting)
    }
    petals??=createPetals(group,g.settings.quality==='Performance'?90:320)
    for(const {actor} of crew)actor.visible=true
    ready=true
  }
  let ready=false
  function clear(){
    track.stop()
    ui.reset()
    if(leader)releaseDancer(leader)
    for(const body of crew)releaseDancer(body)
    fans?.dispose();petals?.dispose()
    if(bunting){bunting.removeFromParent();bunting.geometry.dispose();bunting.material.dispose()}
    fans=petals=bunting=leader=cut=null
    crew=[];n=built=0;ready=false;group.visible=false
    state='idle';view='own';filming=false
  }
  function reset(){clear();group.removeFromParent();seen='';print=null}

  // Ask for a show. A short cut to black covers the crowd taking its place.
  function start(from){
    if(!site||state==='show'||cut)return false
    if(g.heat>0||g.knockedOut)return g.alert('Lose the police before the show'),false
    if(g.outings?.busy)return g.alert('Finish your activity or cancel it in G'),false
    if(g.type!=='foot')g.toFoot?.()
    if(g.type!=='foot')return false
    cut={time:from==='menu'?.45:0,done:false}
    ui.black(true,from==='menu')
    g.clearKeys()
    return true
  }
  function begin(){
    state='show';time=before=0;since=0
    points=taped=held=0;print=null
    ui.card(null)
    track.play()
    const slot=slotAt(g.clock)
    if(slot)seen=g.clock.ordinal+':'+slot
    view='stage'
    g.banner('বসন্ত উৎসব · NSU flashmob','Watch, or press E to film it for Alap',4)
  }
  function runCut(dt){
    cut.time+=dt
    if(!cut.done&&cut.time>=.45){
      build(true);dress()
      const p=world(...ringside)
      g.pos.set(p.x,g.landmarks.height(p.x,p.z)??group.position.y,p.z)
      g.yaw=g.camYaw=site.yaw-PI/2
      g.speed=0;g.pathTime=0
      cut.done=true
    }
    // The campus model streams in after a jump. Wait for it, but not forever.
    const arrived=scene.getObjectByName('NSU campus')
    if(cut.done&&(cut.time>1.25&&arrived||cut.time>6)){
      cut=null;ui.black(false);begin()
    }
  }
  function finish(){
    state='after';since=0
    if(view==='stage')view='own'
    if(filming)film(false)
    track.stop()
    const events=g.ledger?.events,day=g.clock.ordinal
    if(taped<8){
      if(events&&events.flashmob?.day!==day){
        events.flashmob={day,score:0};g.rep+=12
        g.post('NSU · Students filled the alpona for a spring flashmob')
        g.saveWallet?.()
        g.alert('You were there · +12 followers')
      }
      return
    }
    const views=clipViews(clipScore(points)),last=events?.flashmob
    const paid=last?.day===day?(last.score?followers(last.score):12):0
    const gain=max(0,followers(views)-paid)
    const best=max(views,events?.['flashmob-best']?.score||0),record=views===best&&best>(events?.['flashmob-best']?.score||0)
    if(events){
      events.flashmob={day,score:max(views,last?.day===day?last.score:0)}
      events['flashmob-best']={day,score:best}
    }
    g.rep+=gain
    g.post('NSU flashmob · Your clip · '+views.toLocaleString('en-US')+' views'+(gain?' · +'+gain+' followers':''))
    g.saveWallet?.()
    ui.card({views,gain,record,print})
  }
  function film(on){
    filming=on
    if(on){
      view='own';g.speed=0;g.clearKeys()
      const f=focus(time/beat,n),p=world(f.a,f.b)
      g.camYaw=g.yaw=Math.atan2(g.pos.x-p.x,g.pos.z-p.z)
      lens=37
    }
    ui.film(on)
  }

  const live=()=>state==='show'&&g.type==='foot'&&!g.knockedOut&&!g.seat&&far()<26
  function prompt(){
    if(!site||cut||g.type!=='foot')return null
    if(live())return ['E',filming?'Stop filming':'Film the flashmob']
    if(state==='show'||!leader||!group.visible)return null
    const [a,b]=stage()
    return hypot(a-host[0],b-host[1])<3.4&&Math.abs(g.pos.y-group.position.y)<1?['E',state==='after'?'Ask for one more round':'Start the NSU flashmob']:null
  }
  function interact(){
    if(live())return film(!filming)
    start()
  }
  const aims=['KeyA','KeyD','ArrowLeft','ArrowRight']
  function input(code){
    if(cut)return true
    if(!live())return false
    if(filming){
      if(aims.includes(code))g.keys.add(code)
      else if(code==='KeyE'||code==='KeyC')film(false)
      return true
    }
    if(code==='KeyC'){view=view==='stage'?'own':'stage';return true}
    if(['KeyW','KeyS',...aims,'ArrowUp','ArrowDown'].includes(code))view='own'
    return false
  }

  // Once per frame, after the player's own camera has been placed.
  function camera(camera,tilt=0,actor){
    if(!live()||cut)return
    const b=time/beat
    if(filming){
      const f=focus(b,n)
      eye.copy(g.pos);eye.y+=1.6
      const p=world(f.a,f.b,f.y),flat=hypot(p.x-eye.x,p.z-eye.z)
      camera.position.copy(eye)
      camera.rotation.set(Math.atan2(p.y-eye.y,flat)-tilt*.5+.006*sin(time*1.3),g.camYaw+.007*sin(time*.9),.008*sin(time*.7),'YXZ')
      camera.fov=camera.aspect<1?lens*1.5:lens
    }else if(view==='stage'){
      const s=shot(b,n),wide=max(.62,min(1,camera.aspect/1.6))
      // A narrow screen backs away so the same dancers still fit across it.
      eye.copy(world(s.eye[0],s.eye[1],s.eye[2]))
      at.copy(world(s.at[0],s.at[1],s.at[2]))
      camera.position.copy(eye)
      camera.lookAt(at)
      camera.fov=2*Math.atan(Math.tan(21*PI/180)/wide)*180/PI
    }else return
    camera.near=.085
    camera.updateProjectionMatrix();camera.updateMatrixWorld()
    if(actor&&filming)actor.visible=false
  }
  function tape(dt,b){
    const f=focus(b,n),p=world(f.a,f.b,f.y)
    const aim=Math.atan2(g.pos.x-p.x,g.pos.z-p.z)-g.camYaw
    const off=Math.atan2(sin(aim),cos(aim)),wide=f.star?.15:.2
    const good=1-smooth(wide*.6,wide*1.35,Math.abs(off))
    points+=clipWeight(b)*good*dt/beat
    taped+=dt/beat
    held+=(good-held)*min(1,dt*7)
    // Zoom in slowly on the soloist and out again for the whole troupe.
    lens+=((f.star?24:37)-lens)*(1-Math.exp(-dt*1.6))
    if(!print&&b>30&&good>.8||!print&&b>cue.sway&&good>.8){
      const {x,y,z}=cam.position,d=f.star?.62:.95
      print=g.capture?.([x,y,z],[p.x,p.y,p.z],d,640,360)??null
    }
    const turn=(g.keys.has('KeyA')||g.keys.has('ArrowLeft')?1:0)-(g.keys.has('KeyD')||g.keys.has('ArrowRight')?1:0)
    g.camYaw+=turn*dt*.62
    g.yaw=g.camYaw
    ui.tape({seconds:taped*beat,good:held,side:good<.4?Math.sign(off):0,score:clipScore(points)})
  }

  function dance(dt,b){
    for(const {id,actor,pose:apply} of crew){
      const p=actor.position,x=p.x,z=p.z
      put(p,...place(id,max(0,b),n).at)
      const moved=hypot(p.x-x,p.z-z),speed=dt>0?moved/dt:0
      let weight=choreography(pose,id,max(0,b),n)
      if(state==='after')weight*=1-smooth(9,11,since)
      const front=PI+facing(id,b,n)
      if(weight>=1){
        actor.rotation.y=front
        actor.userData.idle(g.time)
      }else{
        const heading=speed>.12?Math.atan2(x-p.x,z-p.z):front
        const swing=v=>Math.atan2(sin(v),cos(v)),want=front+swing(heading-front)*(1-weight)
        actor.rotation.y+=swing(want-actor.rotation.y)*(1-Math.exp(-dt*(4+14*weight)))
        actor.userData.travel(moved,dt,g.time,typeof id==='number'?id*.13:.5)
      }
      apply(pose,weight)
    }
  }
  function lead(dt){
    const {actor}=leader,near=far()<16
    actor.userData.travel(0,dt,g.time,.3)
    if(state==='show'){
      const open=.5-.5*cos(time/beat*PI*2)
      audience.claps(pose,true)
      pose[P.handL]=-(.035+.2*open);pose[P.handR]=.035+.2*open
      leader.pose(pose,1)
    }
    const [a,b]=near&&state!=='show'?stage():[0,0]
    const want=Math.atan2(-(host[0]-a),host[1]-b)
    actor.rotation.y+=Math.atan2(sin(want-actor.rotation.y),cos(want-actor.rotation.y))*(1-Math.exp(-dt*5))
  }
  function update(dt){
    if(!site)return
    const d=far()
    if(cut)runCut(dt)
    if(!cut&&d>(n?110:80)){
      if(n)clear()
      ui.update(dt)
      return
    }
    if(!n)lay()
    group.visible=true
    // Give each body its own frame, so nobody notices them being made.
    if((wait-=dt)<=0&&!cut&&dt>0){wait=.09;build()}
    const slot=slotAt(g.clock)
    if(state==='idle'&&!cut&&slot&&seen!==g.clock.ordinal+':'+slot&&d>27&&fans?.ready){dress();state='waiting'}
    if(state==='waiting'){
      if(!slot)state='after',since=20
      else if(d<13.5&&g.type==='foot'&&!g.heat&&!g.outings?.busy)begin()
    }
    if(state==='show'){
      time+=dt
      const heard=track.time
      if(heard!=null){const gap=heard-time;time+=Math.abs(gap)>.2?gap:gap*min(1,dt*5)}
      track.at(time,1-smooth(15,60,d))
      const b=time/beat
      for(const [mark,a,y,wide] of [[cue.pop,-5,1.2,1],[cue.pop+.2,0,2.2,1.5],[cue.final,0,1.6,1.7]])
        if(before<mark&&b>=mark)petals.burst(-a,y,1,wide)
      if(filming){
        if(live())tape(dt,b)
        else film(false)
      }else if(!live()||g.heat)view='own'
      before=b
      if(b>=cue.end)finish()
    }else since+=dt
    if(leader)lead(dt)
    if(ready){
      const b=state==='show'?time/beat:state==='after'?cue.end+since/beat:0
      dance(dt,b)
      fans.update(state==='show'?b:g.time*.8,state==='show'?energy(b):.12+.5*(state==='after'?Math.exp(-since/3):0))
      petals.update(dt)
      if(bunting)bunting.position.y=.03*sin(g.time*.8)
    }
    ui.update(dt)
  }
  // Keep the player off the dance floor and out of people's laps. Anybody
  // already inside can always walk out.
  function blocked(x,z){
    if(!ready||!centre)return false
    const r=hypot(x-centre.x,z-centre.z)
    if(r>12)return false
    if(state==='show'&&r<ring&&r<far()+.001)return true
    if(r<ring)return false
    group.worldToLocal(local.set(x,group.position.y,z))
    for(const p of fans.people){
      const d=hypot(p.x-local.x,p.z-local.z)
      if(d>.42)continue
      group.worldToLocal(at.copy(g.pos))
      if(d<hypot(p.x-at.x,p.z-at.z))return true
    }
    return false
  }
  return {
    start,prompt,interact,input,update,camera,blocked,reset,
    // Campus regulars make way for the ring. The guide keeps their post.
    clears:p=>(ready||!!cut)&&!p.host&&hypot(p.x-centre.x,p.z-centre.z)<12.2,
    get holding(){return !!cut||filming},
    get filming(){return filming},
    get live(){return live()},
    get state(){return state},
    get time(){return time},set time(v){time=v;before=v/beat},
    get view(){return view},set view(v){view=v},
    get points(){return points},
    get best(){return g.ledger?.events?.['flashmob-best']?.score||0},
    get help(){
      if(!live())return ''
      return filming?'<kbd>A D</kbd> Pan <kbd>Drag</kbd> Aim <kbd>E</kbd> Stop filming':
        '<kbd>E</kbd> Film it <kbd>C</kbd> '+(view==='stage'?'Ringside':'Stage cameras')+' <kbd>W A S D</kbd> Walk'
    }
  }
}
