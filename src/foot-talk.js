import {bondName,personKey} from './para-life.js'
import * as T from 'three'
import {answer,districtStories,distance,findBag,greeting,suggestions} from './foot-talk-life.js'
import {clamp,delta} from './routes.js'
import {banglaDistance} from './first-invitation.js'
import {streetCast,streetCue} from './people-voices.js'
import './foot-talk.css'

const offer=['আমার লাল ব্যাগটা এই ফুটপাতেই ফেলেছি। একটু খুঁজে দেবেন?','I left a red bag somewhere on this pavement. Could you look for it?']
const follow=['এই দিকটায় খুঁজে দেখেন। আমি এখানেই আছি।','Try along this pavement. I’ll wait right here.']
const thanks=['এই তো আমার ব্যাগ! অনেক উপকার করলেন।','That’s my bag! You saved my day.']
const topics=[
  ['hello','কেমন আছেন?','Say hello'],['news','কী খবর?','Local gossip'],
  ['where','পথ দেখাবেন?','Directions'],['tease','এত আস্তে কেন?','Tease about their pace']
]
const apologise=['apology','দুঃখিত','Apologise']
const blocked=g=>g.type!=='foot'||g.delivery||g.shops?.inside||g.outings?.busy||g.takeover?.busy||
  g.photo?.active||g.seat||g.transit?.active||g.ferry?.active||g.roofHop?.active||g.landmarks?.remote||
  g.knockedOut||g.fighting||g.blocking||g.traffic.patrol?.detained||g.heat>0||g.pos.y>.55
const present=(a,g)=>a.visible&&a.userData.local&&!a.userData.protected&&!a.userData.engaged&&
  !(a.userData.witness?.until>g.time)&&Math.abs(g.pos.y-a.position.y)<.55

// Named residents come from a host: near(rank), prompt(m), dialogue(m,action)
// and optionally marker, place, pair. Their local.host points back to it.
const hosts=g=>[g.sleeve,g.lane,g.meetups,g.regulars].filter(Boolean)
const rankOf=g=>p=>{
  const x=g.pos.x-p.x,z=g.pos.z-p.z,d=Math.hypot(x,z)
  const angle=Math.abs(delta(g.camYaw??g.yaw,Math.atan2(x,z)))
  return d>1.34&&angle>1.86?Infinity:d+.96*angle
}
function resident(g){
  const rank=rankOf(g)
  let choice,score=Infinity
  for(const host of hosts(g)){
    const b=host.near(rank)
    if(!b)continue
    const n=rank(b.position)
    if(!choice||n<score){choice=b;score=n}
  }
  return choice
}
// Prefer the person in front, especially when two walkers pass each other.
function neighbour(g){
  const cast=resident(g)
  if(cast)return cast
  let choice,score=Infinity
  for(const b of g.traffic.walkers){
    if(!present(b,g))continue
    const x=g.pos.x-b.position.x,z=g.pos.z-b.position.z
    if(x*x+z*z>3.15**2)continue
    const d=Math.hypot(x,z)
    const angle=Math.abs(delta(g.camYaw??g.yaw,Math.atan2(x,z)))
    if(d>1.34&&angle>1.86)continue
    const rank=d+.96*angle
    if(rank<score){score=rank;choice=b}
  }
  return choice
}

const mumble=t=>{
  const beat=Math.max(0,Math.sin(t*11.3)*.55+Math.sin(t*6.1+1)*.4),pause=Math.sin(t*1.7)>-.72?1:0
  return {level:beat*pause*.5,accent:beat*pause*.3,open:beat*pause*.42,wide:.25+.2*Math.sin(t*4.3),round:.2+.2*Math.sin(t*3.1+2)}
}
// A single reusable, striped market bag. Its marker is separate from the
// player's map route, so the detour never clears an existing destination.
function marketBag(){
  const group=new T.Group()
  const fabric=new T.MeshStandardMaterial({color:0xbf2132,roughness:.95})
  const braid=new T.MeshStandardMaterial({color:0xffbf62,roughness:.8})
  const add=(geo,mat,y,z=0)=>{
    const m=new T.Mesh(geo,mat)
    m.position.set(0,y,z);m.castShadow=true;group.add(m)
  }
  add(new T.BoxGeometry(.42,.33,.18),fabric,.165)
  const stripe=new T.BoxGeometry(.425,.023,.185)
  for(const y of [.06,.114,.3])add(stripe,braid,y)
  const loop=new T.TorusGeometry(.094,.012,5,12,Math.PI)
  for(const z of [-.076,.076])add(loop,braid,.33,z)
  return group
}

export function createFootTalk(g,cam,actors){
  const hud=document.getElementById('hud')
  const panel=document.createElement('aside'),tag=document.createElement('div')
  panel.id='foot-talk';tag.id='foot-errand'
  panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true')
  panel.setAttribute('aria-labelledby','foot-name')
  panel.innerHTML=`<img class="ft-photo" alt="Rupa at New Market wearing blue flowers on her sleeves" hidden>
  <div class="ft-sheet">
    <div class="ft-place"></div>
    <header><strong id="foot-name"></strong><span class="ft-job"></span>
      <button type="button" data-action="leave"><kbd>Esc</kbd> Leave</button></header>
    <div class="ft-line" aria-live="polite"><b lang="bn"></b><span></span></div>
    <div class="ft-options"></div>
  </div>`
  tag.innerHTML='<i>↑</i><span></span>'
  panel.hidden=tag.hidden=true
  hud.append(panel,tag)
  const find=q=>panel.querySelector(q),list=find('.ft-options')
  let chat,errand,bag,cooldown=0,selected=0
  function prompt(){
    if(chat||blocked(g))return null
    if(errand){
      if(!present(errand.walker,g)||errand.walker.userData.local!==errand.m)return null
      if(!errand.found&&distance(g.pos,errand.spot)<2.2)return ['E','Pick up red bag']
      if(distance(g.pos,errand.walker.position)<3.1)return ['E',(errand.found?'Return bag to ':'Talk to ')+errand.m.name]
      return null
    }
    const walker=neighbour(g)
    if(!walker)return null
    const m=walker.userData.local
    g.peopleVoices?.warm?.(m.host?m.voice||m.role:streetCast[m.id])
    const text=m.host?.prompt?.(m)
    if(text)return ['E',text]
    return ['E',(m.offence?'Make peace with ':'Talk to ')+m.name]
  }
  function endErrand(){
    if(!errand)return
    errand.m.waiting=false
    errand=null
    bag.removeFromParent();tag.hidden=true
  }
  function face(dest){
    g.camYaw=g.yaw=Math.atan2(g.pos.x-dest.x,g.pos.z-dest.z)
  }
  function carry(){
    const hand=actors?.[g.persona]?.children[0].skeleton.getBoneByName('rightHand')
    if(!hand||hand===bag.parent)return
    hand.add(bag)
    bag.position.set(.079,-.49,-.01)
    bag.rotation.set(0,Math.PI*.53,0)
  }
  function reset(){
    close();endErrand();cooldown=0
  }
  function close(){
    if(!chat)return
    g.peopleVoices?.stop()
    const {m,walker,hero,wasVisible,fov,obstructions,pair}=chat
    pair?.other.userData.detail(false)
    if(hero)hero.visible=wasVisible
    for(const body of obstructions)body.visible=true
    if(m===walker.userData.local){
      m.portrait(false)
      m.pauseUntil=g.time+(m.offence?.38:2.5)
    }
    cam.fov=fov;cam.updateProjectionMatrix()
    panel.hidden=true;chat=null
    hud.classList.remove('ft-active')
    g.clearKeys?.()
  }
  function hosted(m,action){
    const next=m.host.dialogue(m,action)
    if(!next||next.close){
      close()
      if(next?.alert)g.alert(next.alert,next.seconds)
      next?.then?.()
      return
    }
    if(next.job)find('.ft-job').textContent=next.job
    show(next.line,next.actions,next.gesture,next.voice,next.image)
  }
  function show(line,actions,gesture='talk',voice,image){
    Object.assign(chat,{actions,lineTime:0,gesture,silent:chat.m.host&&!voice?line[0].length:0})
    if(voice)g.peopleVoices?.speak(...voice)
    else if(chat.m.host)g.peopleVoices?.stop()
    else g.peopleVoices?.speak(streetCast[chat.m.id],streetCue(chat.m,line[0]))
    find('.ft-line b').textContent=line[0]
    find('.ft-line span').textContent=line[1]
    const photo=find('.ft-photo')
    photo.hidden=!image
    if(image){photo.src=image.src;photo.alt=image.alt;photo.classList.toggle('ft-card',!!image.card)}
    const bn=g.settings.subtitle==='বাংলা'
    list.replaceChildren(...actions.map(([action,bangla,english],i)=>{
      const el=document.createElement('button')
      el.type='button';el.dataset.action=action
      const key=document.createElement('kbd')
      key.textContent=i+1
      el.append(key,bn?bangla:english)
      el.lang=bn?'bn':'en'
      return el
    }))
    focus(0)
  }
  function focus(i){
    const n=list.children.length
    if(!n)return
    selected=(i+n)%n
    for(let k=0;k<n;k++)list.children[k].classList.toggle('ft-selected',k===selected)
    list.children[selected].scrollIntoView({block:'nearest'})
  }
  function menu(line,gesture){
    const {m,spot}=chat
    const choices=m.offence?[apologise]:topics.slice()
    if(!m.offence&&m.greeted)choices[0]=['hello','কাজ কেমন চলছে?','Ask about work']
    if(!m.offence&&spot&&!m.helped)choices.push(['favour','সাহায্য লাগবে?','Offer help'])
    if(!m.offence&&m.greeted){
      choices.push(['contact','নম্বর রাখুন','Save to Alap'],['selfie','একটা ছবি?','Take a selfie'])
    }
    if(!m.offence&&m.greeted&&g.poth){
      choices.push(['district','এই পাড়ার গল্প','Neighbourhood stories'])
      if(!m.path.half)choices.push(['portrait','আমার ছবি তুলবেন?','Take my picture for Alap'])
    }
    const book=g.ledger?.book[personKey(m)]
    find('.ft-job').textContent=[m.job,m.routine,bondName(book)].filter(Boolean).join(' · ')
    show(line,choices,gesture)
  }
  function interact(){
    if(!prompt())return false
    if(errand&&!errand.found&&distance(g.pos,errand.spot)<2.2){
      errand.found=true;bag.removeFromParent();carry();face(errand.walker.position)
      g.speed=0
      g.alert('লাল ব্যাগ  ·  Take the bag back to '+errand.m.name,2)
      return true
    }
    const walker=errand?.walker||neighbour(g)
    if(!walker)return false
    const m=walker.userData.local,hero=actors?.[g.persona]
    g.stopPlaceVoice?.()
    g.clearKeys?.();g.hideMarkers?.();g.speed=0
    const spot=!m.host&&!errand&&g.time>=cooldown&&!m.helped&&findBag(g,walker)
    const bones=walker.children[0].skeleton
    // Only hide a bystander caught between the lens and this resident.
    // The simulation is frozen until close() restores the street.
    const obstructions=[],p=walker.position
    const pair=m.host?.pair?.(m)
    const yaw=pair?pair.yaw+Math.PI:Math.atan2(p.x-g.pos.x,p.z-g.pos.z)
    const dx=-Math.sin(yaw),dz=-Math.cos(yaw)
    const others=m.host?[...g.traffic.walkers,...g.landmarks.people.map(p=>p.actor).filter(Boolean),...(m.host.bystanders?.()||[])]:g.traffic.walkers
    for(const body of others){
      if(body===walker||!body.visible)continue
      const x=body.position.x-p.x,z=body.position.z-p.z
      const along=dx*x+dz*z
      if(along>0&&along<(pair?3:1.87)&&Math.abs(x*dz-z*dx)<(pair?1.6:.41)){
        body.visible=false;obstructions.push(body)
      }
    }
    chat={walker,m,hero,spot,pair,wasVisible:hero?.visible,fov:cam.fov,time:0,
      head:bones.getBoneByName('head'),chest:bones.getBoneByName('chest'),obstructions}
    if(hero)hero.visible=false
    m.portrait(true)
    pair?.other?.userData.detail(true)
    hud.classList.add('ft-active')
    panel.hidden=false
    find('.ft-place').textContent='পথের আড্ডা  /  '+g.city.district(g.pos)
    find('#foot-name').textContent=m.name+'  ·  '+m.bn
    find('header button').lastChild.textContent=g.settings.subtitle==='বাংলা'?' বিদায়':' Leave'
    find('.ft-job').textContent=m.job
    if(m.host){
      find('.ft-place').textContent=m.host.place(m)
      find('.ft-job').textContent=[m.job,m.routine].filter(Boolean).join(' · ')
      hosted(m)
    }else if(errand?.found){
      endErrand()
      m.helped=true;m.greeted=true;cooldown=g.time+75
      g.alap?.meet(m,'help',walker.position)
      g.rep+=15;g.saveWallet?.()
      g.post(m.name+' • Someone went back down the street for my lost bag. +15 followers.')
      menu([thanks[0],thanks[1]+'  +15 followers'],'happy')
    }else if(errand)show(follow,[['leave','খুঁজছি','Keep looking'],['cancel','থাক','Give up']])
    else menu(greeting(m,g),m.offence?'upset':'greet')
    return true
  }
  function choose(action){
    if(!chat)return
    const {m,walker,spot}=chat
    if(action==='leave')return close()
    if(m.host)return hosted(m,action)
    if(action==='selfie'){close();g.photo.start(true,walker);return}
    if(action==='portrait'){
      close()
      if(g.poth?.portrait(walker))g.alert('Look this way  ·  Picture in 1.5 s',1.5)
      return
    }
    if(action==='district'){
      const stories=districtStories(g.pos)
      const choices=stories.map((s,i)=>['story'+i,s.bn,s.name])
      show(['আর কিছু?','Anything else?'],[...choices,['back','ফিরি','Back']],'ask')
      return
    }
    if(/^story[0-2]$/.test(action)){
      const index=Number(action.at(-1))
      menu(districtStories(g.pos)[index].line,'point')
      g.poth?.heard(index)
      return
    }
    if(action==='contact'){
      g.alap?.meet(m,'save',walker.position)
      close();g.alert(m.name+' · Saved to Alap · P for messages');return
    }
    if(action==='cancel'){endErrand();close();return}
    if(action==='favour'){
      show(offer,[['accept','খুঁজে দেখছি','Find the red bag'],['back','পরে','Maybe later']])
    }else if(action==='accept'){
      m.waiting=true
      errand={walker,m,spot,until:g.time+100,found:false}
      bag??=marketBag()
      bag.position.copy(spot)
      bag.rotation.y=Math.atan2(m.path.dx,m.path.dz)
      walker.parent.add(bag)
      close();face(spot);g.alert('Find the red bag  ·  E to pick up',2)
    }else if(action==='where'){
      chat.places=suggestions(g)
      const routes=chat.places.map(({name,bn,metres},i)=>['route'+i,(bn||name)+' · '+metres+' m',name+' · '+metres+' m'])
      show(['কোথায় যাবেন? ম্যাপে দেখাই।','Where to? I’ll mark it on your map.'],[...routes,['back','থাক','Back']])
    }else if(action.startsWith('route')){
      const place=chat.places[Number(action.slice(5))]
      g.target=g.waypoint={...place.point};g.pathTime=0
      menu(['এই যে, ম্যাপে দাগ দিয়ে দিলাম।','Marked on your map  ·  '+place.name],'point')
    }else if(action==='back')menu(['আর কিছু?','Anything else?'])
    else {
      const line=answer(m,action,g)
      g.alap?.meet(m,action,walker.position)
      menu(line,action==='tease'?'upset':action==='hello'?'greet':'talk')
    }
  }
  panel.onclick=e=>{
    const button=e.target.closest('[data-action]')
    if(button)choose(button.dataset.action)
  }
  function input(code){
    if(!chat)return false
    if(code==='Escape')close()
    else if(['KeyW','ArrowUp','ArrowLeft'].includes(code))focus(selected-1)
    else if(['KeyS','ArrowDown','ArrowRight','Tab'].includes(code))focus(selected+1)
    else if(['KeyE','Enter','Space'].includes(code))choose(chat.actions[selected][0])
    else if(/^(Digit|Numpad)[1-9]$/.test(code)){
      const pick=chat.actions[Number(code.at(-1))-1]
      if(pick)choose(pick[0])
    }
    return true
  }
  function update(){
    if(chat)return
    if(!errand){
      let marker
      // From a vehicle, only someone waving the player over is marked.
      const driving=blocked(g)
      for(const host of hosts(g))if(marker=driving?host.hail?.():host.marker?.())break
      tag.hidden=!marker
      if(marker)pointTo(...marker)
      return
    }
    const {walker,m,spot,until,found}=errand
    if(blocked(g)||g.time>=until||!present(walker,g)||walker.userData.local!==m||m.offence||distance(g.pos,walker.position)>38){
      endErrand()
      if(!blocked(g))g.alert(m.name+' has moved on.',2)
      return
    }
    const dest=found?walker.position:spot
    if(found)carry()
    pointTo(dest,found?'Return to '+m.name:'Red bag')
  }
  const overhead=new T.Vector3()
  function pointTo(dest,name){
    tag.hidden=false
    if(dest===g.lane?.opening.point){
      // Anchor the invitation to Jui. If the player turns away, the usual
      // off-screen direction takes over until she is back in view.
      overhead.copy(dest);overhead.y+=1.94
      overhead.project(cam)
      const onscreen=Math.abs(overhead.x)<.88&&overhead.z<1&&overhead.z>0&&Math.abs(overhead.y)<.82
      tag.classList.toggle('invitation-pin',onscreen)
      if(onscreen){
        tag.style.left=(50+overhead.x*50)+'%'
        tag.style.top=clamp(50-overhead.y*50,23,75)+'%'
        const title=g.settings.subtitle==='বাংলা'?'জুঁই':'Jui'
        if(tag.lastChild.textContent!==title)tag.lastChild.textContent=title
        return
      }
    }
    if(tag.style.left){
      tag.classList.remove('invitation-pin')
      tag.style.removeProperty('left');tag.style.removeProperty('top')
    }
    const angle=Math.atan2(g.pos.x-dest.x,g.pos.z-dest.z)
    tag.firstChild.style.transform='rotate('+delta(angle,g.camYaw)+'rad)'
    const metres=Math.round(distance(g.pos,dest))+' m'
    const label=name+' · '+(g.settings.subtitle==='বাংলা'?banglaDistance(metres):metres)
    if(tag.lastChild.textContent!==label)tag.lastChild.textContent=label
  }
  function frame(dt){
    if(!chat)return
    const {walker:b,m,head,chest,gesture,pair}=chat
    const t=chat.time+=dt,a=chat.lineTime+=dt
    const p=b.position,yaw=pair?pair.yaw+Math.PI+pair.side*.53:Math.atan2(p.x-g.pos.x,p.z-g.pos.z)
    b.rotation.y+=delta(b.rotation.y,yaw)*(1-Math.exp(-dt*9.3))
    const time=g.time+t+m.seed
    // Text-only lines still move the lips for as long as they take to read.
    const speech=chat.silent&&a<Math.min(7,chat.silent*.062)?mumble(a):g.peopleVoices?.sample(dt)
    const accent=speech?.accent||0
    b.userData.idle(time)
    b.userData.social({time,accent,attention:1,gesture,elapsed:a,speech,focus:Math.sin(delta(b.rotation.y,yaw)),cover:m.umbrella?1:0})
    // Punctuation has a different rhythm from the jaw and syllable gestures.
    const beat=Math.sin(Math.min(a*3.8,Math.PI))
    if(gesture==='upset'){
      head.rotation.y+=Math.sin(a*13)*beat*.21
      chest.rotation.x+=beat*.12
    }else if(gesture==='point'){
      chest.rotation.y+=beat*.29;head.rotation.y+=beat*.23
    }else if(gesture==='greet'||gesture==='happy')head.rotation.x-=beat*.11
    const dx=-Math.sin(yaw),dz=-Math.cos(yaw)
    const vertical=cam.aspect<1
    const eye=p.y+b.userData.eyeHeight*b.scale.y
    if(pair){
      const {other,side}=pair
      other.userData.idle(time+1)
      other.userData.social({time,attention:1,gesture:'happy',elapsed:a,focus:side*.3})
      other.rotation.y+=delta(other.rotation.y,pair.yaw+Math.PI-side*.53)*(1-Math.exp(-dt*9.3))
      const x=(p.x+other.position.x)/2,z=(p.z+other.position.z)/2
      const range=Math.max(1.91,1.98/cam.aspect)
      cam.position.set(x+range*Math.sin(pair.yaw),eye+.02,z+range*Math.cos(pair.yaw))
      cam.fov=vertical?52:42;cam.updateProjectionMatrix()
      cam.lookAt(x,eye-range*(vertical?.16:.119),z)
      return
    }
    const range=(vertical?1.6:1.32)+.07*Math.exp(-t*3)
    cam.position.set(p.x+range*dx,eye+.022,p.z+range*dz)
    cam.fov=vertical?52:42;cam.updateProjectionMatrix()
    const shift=vertical?0:Math.min(.57,.187*cam.aspect)
    cam.lookAt(p.x+dz*shift,eye-(vertical?.413:.18),p.z-dx*shift)
  }
  const arrivals=()=>!chat&&!errand&&!blocked(g)&&resident(g)
  return {prompt,interact,input,frame,reset,close,update,arrivals,get active(){return !!chat}}
}
