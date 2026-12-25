import {createWalker} from './streetlife-people.js'
import {assetUrl} from './assets.js'
import {remember} from './para-life.js'
import {cue,gate,nextStep,nowMinute,progress,stitchName} from './sleeve-story.js'
import {delta} from './routes.js'

const cast={
  aunt:[11,'Runa','রুনা','Rupa’s aunt',0,43.65,'luggage'],
  trolley:[3,'Joy','জয়','Trolley attendant',7,43.1,'backpack'],
  pickup:[6,'Farid','ফরিদ','Pickup driver',16,45.35,null],
  stitch:[7,'Rupa','রূপা','Design student',21,43.65,'bag']
}
const leave=['leave','আচ্ছা','See you']
const later=['leave','পরে আসছি','I’ll come back']
const rooms=['market','porter','apprentice']
const beside=.93
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const left=(s,g)=>Math.max(0,s.deadline-nowMinute(g.clock))
const hint=[
  ['পাশের পথটা দেখাই','Rafi · Check the short pickup lane'],
  ['ঘোষণাটা আবার শুনি','Nila · Listen for the gate announcement'],
  ['গাড়িটা ধরে রাখি','Babu · Ask the driver to wait']
]
export function reunionPath(side,x){
  // Two canopy piers and two trolley racks interrupt the inner walkway.
  const bend=Math.max(0,Math.min(1,(x-3)/4,(19-x)/6))
  return [side*x,43.65+bend*1.64]
}
export function createSleeve(g,scene){
  const terminal=g.landmarks.byId.get('terminal-3')
  const state=()=>g.ledger.sleeve
  const travellers=[],host={}
  const at=x=>terminal.world([x,43.65])
  let previous,returnX
  function updateStory(action){
    const s=state()
    if(action==='fit'&&g.cash<80)return false
    if(!progress(s,action,g.clock,g.persona))return false
    if(action==='reunite'||action==='fit'){
      if(action==='fit'){
        g.cash-=80;remember(g.ledger.log,'−৳80 · Rupa’s embroidery')
      }else{
        g.rep+=50
        remember(g.ledger.press,'Arrivals · A familiar stitch reunites two relatives at Shahjalal.')
        g.post('Runa • My niece is with me. Thank you for bringing her back! +50 followers')
      }
      wear()
    }
    if(action==='book')s.promise=false
    if(['blue','red','seek','recognise','reunite','miss','fit'].includes(action))
      remember(g.ledger.inbox,'Rupa · '+nextStep(s))
    g.saveWallet()
    return true
  }
  function wear(){
    const s=state()
    if(!['reunited','paid'].includes(s.stage))return
    s.wearers|=1<<g.persona
    g.fitting.grantEmbroidery(s.pattern)
    g.saveWallet()
  }
  function openMarket(i,done){
    const s=state(),role=rooms[i]
    if(!role)return
    s.visits[role]++
    if(!i&&done&&s.stage==='book')updateStory('book')
    g.saveWallet()
    if(!i)return marketLine()
    if(done&&s.visits[role]>1)return cue(role,3)
  }
  function marketLine(action){
    const s=state()
    if(action==='wear')wear()
    else if(action)updateStory(action)
    if(s.stage==='choose')return cue('stitch',0)
    if(s.stage==='missed')return cue('stitch',action==='price'?6:5)
    if(['paid','reunited'].includes(s.stage))return s.wearers&(1<<g.persona)?cue('stitch',7):
      {line:['আপনার হাতাতেও একই নকশা করে দিই?','Shall I put the same design on your sleeves?']}
    if(s.stage==='ready')return cue('stitch',s.pattern==='blue'?1:2)
    if(['search','found'].includes(s.stage))return cue('stitch',3)
  }
  function askWork(i,done){
    const s=state(),role=rooms[i]
    if(!role||!i)return
    const index=done?3:(s.visits[role]-1)%3
    s.visits[role]++;g.saveWallet()
    return cue(role,index)
  }
  function promise(i){
    if(i!==0||state().stage!=='book')return
    state().promise=true
    remember(g.ledger.inbox,'Rupa · Puthighar, upstairs. Could you bring the pattern book back to me?')
    g.saveWallet()
  }
  function make(role){
    const [id,name,bn,job,x,z,carry]=cast[role]
    const b=createWalker(id)
    b.name='Arrivals · '+name
    const m=b.userData.local={role,name,bn,job,seed:id,portrait:b.userData.detail,host}
    b.visible=false;scene.add(b)
    travellers.push({b,m,x,z,carry})
  }
  // Only four rigs, created on the first approach. The reunion follows
  // the tiled strip in front of the trolley racks.
  function update(dt){
    const s=state()
    if((s.stage==='search'||s.stage==='ready'&&s.deadline)&&left(s,g)===0){
      updateStory('miss');g.alert('Runa has left · Check Alap messages')
    }
    const nearby=terminal.contains(g.pos.x,g.pos.z,5)&&g.pos.y<5
    if(!nearby){
      for(const {b} of travellers)b.visible=false
      previous=null;return
    }
    if(!travellers.length)Object.keys(cast).forEach(make)
    const side=s.pattern==='red'?-1:1
    if(previous!==s){returnX=s.stage==='found'?beside:21;previous=s}
    if(s.stage!=='found')returnX=21
    const found=s.stage==='found'
    if(found)returnX=Math.max(beside,returnX-dt*2.12)
    const done=['missed','paid','reunited'].includes(s.stage)
    for(const {b,m,x,z,carry} of travellers){
      const rupa=m.role==='stitch',aunt=m.role==='aunt',support=!aunt&&!rupa
      const visible=!(done&&(rupa||aunt))&&(!rupa||['search','found'].includes(s.stage))
      const t=g.time+m.seed
      const shift=(g.clock.hour>=6&&g.clock.hour<22)
      const dx=support?Math.sin(t*.6)*.53:0
      const p=terminal.world(rupa?reunionPath(side,returnX):[x+dx,z])
      const range=dist(p,g.pos)
      const walk=b.visible?Math.min(2.12*dt,dist(p,b.position)):0
      b.visible=visible&&range<57
      if(!b.visible)continue
      if(rupa&&m.pattern!==s.pattern){
        m.pattern=s.pattern;b.userData.setEmbroidery(s.pattern)
      }
      m.routine=support?(shift?'Day shift':'Night relief'):aunt?'Arrivals':gate(s.pattern)
      b.position.set(p.x,.075,p.z)
      const moving=rupa&&found&&returnX>beside
      const yaw=moving?terminal.yaw+side*Math.PI*.5:range<4?
        Math.atan2(p.x-g.pos.x,p.z-g.pos.z):terminal.yaw+Math.PI+.39*Math.sin(.54*t)
      b.rotation.y+=delta(b.rotation.y,yaw)*(dt?1-Math.exp(-dt*7):1)
      b.userData.travel(walk,dt,t,m.seed*.22)
      if(!moving)b.userData.social({time:t,attention:range<3?1:.24,focus:Math.sin(t*.83)*.45,gesture:aunt?'ask':'shop',elapsed:t%4})
      if(carry)b.userData.activity?.({time:t,dt,carry})
    }
  }
  function near(){
    let best,d=2.57
    for(const {b,m} of travellers){
      if(!b.visible||m.role==='stitch'&&state().stage==='found')continue
      const r=dist(b.position,g.pos)
      if(r<d){best=b;d=r}
    }
    return best
  }
  function dialogue(role,action){
    if(action==='driver')return {close:true,alert:'Farid · Follow the taxi sign on the right'}
    const next=answer(role,action)
    if(next.voice?.[0]==='aunt'&&next.voice[1]===1)next.image={src:print(),alt:'Rupa at New Market wearing blue flowers on her sleeves'}
    return next
  }
  function answer(role,action){
    const s=state(),first=!s.visits[role]
    if(!action){
      s.visits[role]++
      if(role==='aunt'&&s.stage==='ready'&&!s.deadline)s.deadline=nowMinute(g.clock)+90
      g.saveWallet()
    }
    const say=(index,actions=[leave],gesture='talk')=>({...cue(role,index),actions,gesture})
    if(role==='stitch'){
      if(action==='recognise'){
        updateStory(action)
        return say(4,[['leave','চলুন','Follow Rupa to the middle door']],'happy')
      }
      return say(3,[['recognise','খালা মাঝের গেটে','I recognise the sleeve · Your aunt’s at the middle door'],later],'ask')
    }
    if(role==='pickup'){
      if(action==='wait'&&updateStory(action))return say(1,[['leave','ধন্যবাদ','Thanks · 45 more minutes']],'happy')
      if(s.stage==='search'&&g.persona===2&&!s.extended)return say(0,[['wait',...hint[2]],leave])
      return say(s.stage==='found'||s.stage==='reunited'?3:first?0:2)
    }
    if(role==='trolley'){
      if(s.stage==='search'){
        updateStory('clue')
        return say(s.pattern==='red'?2:1,[leave],'point')
      }
      return say(first?0:3)
    }
    if(action==='reunite'&&returnX===beside&&updateStory(action)){
      return say(4,[['leave','ধন্যবাদ',stitchName(s.pattern)+' fitted · +50 followers']],'happy')
    }
    if(s.stage==='found')return returnX===beside?say(3,[['reunite','এই যে রূপা!','Here’s Rupa!'],later],'happy'):
      say(3,[['leave','আসছে','She’s on her way']])
    if(action==='miss'&&updateStory('miss'))return {close:true}
    if(action==='seek')updateStory(action)
    if(action==='clue'&&g.persona!==2)updateStory('clue')
    if(s.stage==='search'){
      const tip=!s.clue?'':g.persona===1?' · PA announced '+gate(s.pattern):
        g.persona===0?' · '+(s.pattern==='blue'?'Right to taxis':'Left to buses'):' · '+gate(s.pattern)
      const actions=[['leave','খুঁজতে যাই','Look for '+stitchName(s.pattern).toLowerCase()+tip]]
      if(!s.clue&&g.persona!==2)actions.push(['clue',...hint[g.persona]])
      if(g.persona===2&&!s.extended)actions.push(['driver','ফরিদের সঙ্গে কথা বলি','Find Farid by the taxis'])
      actions.push(['miss','আর খুঁজতে পারব না','Stop searching'])
      return say(3,actions,'point')
    }
    if(action==='photo')updateStory('photo')
    const proof=s.pattern||s.photo
    return say(action==='photo'?1:first?0:2,[
      proof?['seek','খুঁজে দেখছি','I’ll look for '+stitchName(s.pattern||'blue').toLowerCase()]:
        ['photo','পুরোনো ছবিটা দেখি','See the old photo'],
      later,['miss','পারব না','I can’t help today']
    ],'ask')
  }
  function marker(){
    const s=state()
    if(!terminal.contains(g.pos.x,g.pos.z)||g.pos.y>.55)return
    if(s.stage==='found')return [at(0),'Runa · middle door']
    if(s.stage==='search'){
      const sign=s.pattern==='red'?-1:1
      return [at(s.clue?sign*21:7),stitchName(s.pattern)+' · '+(s.clue?gate(s.pattern):'Ask Joy')+' · '+left(s,g)+' min']
    }
    if(!['paid','missed','reunited'].includes(s.stage))return [at(0),'Runa · Arrivals']
  }
  // The photo is an optional print. Keep it out of the frequently saved
  // wallet and only load it when a matching choice exists in this slot.
  function print(){
    if(state().photo)return assetUrl('art/rupa-portrait.jpg')
    if(!state().pattern)return
    try{
      const data=localStorage.getItem('dhaka-sleeve-'+state().pattern)
      if(/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(data))return data
    }catch{}
  }
  const story={update,near,dialogue,marker,openMarket,marketLine,askWork,promise,wear,print,
    get returning(){return state().stage==='found'&&returnX>beside},
    get pair(){
      if(state().stage==='found'&&returnX===beside)
        return {other:travellers.find(t=>t.m.role==='stitch').b,yaw:terminal.yaw,side:state().pattern==='red'?-1:1}
    },
    get state(){return state()},get step(){return nextStep(state())}}
  // How a conversation at Arrivals differs from one on the street.
  Object.assign(host,{
    prompt:m=>m.role==='aunt'&&story.returning?'Runa · Waiting for Rupa':'Talk to '+m.name,
    dialogue:(m,action)=>dialogue(m.role,action),
    place:()=>'আগমন  /  Terminal 3 · Arrivals',
    pair:m=>m.role==='aunt'?story.pair:null
  })
  return story
}
