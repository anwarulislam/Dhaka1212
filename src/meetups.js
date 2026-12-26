import {createWalker} from './streetlife-people.js'
import {known} from './foot-talk-life.js'
import {streetCast,streetCue} from './people-voices.js'
import {bondName,remember} from './para-life.js'
import {nowMinute,stampOf} from './story-clock.js'
import {advanceMeeting,arrange,callOff,haveTea,proposal,waiting} from './meeting-state.js'

const spot=[-3.3,27.5],heroes=['Rafi','Nila','Babu'],heroesBn=['রাফি','নীলা','বাবু']
export function createMeetups(g,scene){
  const host={},bodies=new Map()
  let shown='',body,before=0,world
  const site=()=>g.landmarks.byId.get('tsc')
  const now=()=>nowMinute(g.clock)
  const place=()=>site().world(spot)
  const meeting=()=>g.ledger?.meeting
  const person=()=>meeting()&&g.ledger.book[meeting().key]
  const when=m=>(Math.floor(m.start/1440)===g.clock.ordinal?'':'tomorrow ')+stampOf(m.start)
  const range=()=>Math.hypot(g.pos.x-place().x,g.pos.z-place().z)
  // The body is built the way the crowd builds theirs, so a friend from the
  // pavement is recognisably the same friend at TSC.
  function rig(p){
    let b=bodies.get(p.id)
    if(!b){
      b=p.id===7?createWalker(4,{campus:true}):createWalker(3+p.id)
      if(p.id===7)b.userData.setOutfit(0x168176)
      b.name='Tea at TSC';b.visible=false;scene.add(b);bodies.set(p.id,b)
    }
    const [,edge,side]=p.key.split('.').map(Number)
    b.userData.setVariant?.((Math.imul((edge||0)+1,1453)+p.id*11+(side||0))>>>0)
    const local=known(p)
    b.userData.local={...local,id:p.id,key:p.key,seed:p.id*7,portrait:b.userData.detail,host}
    return b
  }
  function hide(){if(body)body.visible=false;body=null;shown=''}
  function unpin(){if(g.waypoint?.meet)g.waypoint=g.target=null}
  function update(dt){
    if(!g.ledger||!g.clock||g.story)return
    if(world!==g.ledger){world=g.ledger;hide();before=0}
    const minute=now(),m=meeting()
    if(m&&before&&before<m.start&&minute>=m.start&&minute<m.until){
      const p=known(person());remember(g.ledger.inbox,p.name+' · আমি টিএসসিতে। I’m at TSC. Take your time.')
      g.alert(p.name+' · I’m at TSC, by the front path',5)
    }
    const missed=advanceMeeting(g.ledger,minute)
    if(missed){
      const p=known(missed);unpin()
      remember(g.ledger.inbox,p.name+' · অনেকক্ষণ বসে ছিলাম। I waited until '+stampOf(m.until)+'. Everything all right?')
      g.alert(p.name+' waited for you at TSC',4);g.saveWallet()
    }else if(m&&!meeting()){unpin();g.saveWallet()}
    before=minute
    const p=person(),here=p&&waiting(meeting(),minute),close=range()<72
    if(!here||!close){
      // Nobody vanishes while the player is watching.
      if(body&&(range()>46||!here&&dt===0))hide()
      if(!body||!close)return
    }
    if(here&&shown!==p.key){hide();body=rig(p);shown=p.key;const at=place();body.position.set(at.x,0,at.z);body.rotation.y=site().yaw+Math.PI;body.visible=true}
    if(!body)return
    // The guest can still be in sight after the booking ends or changes.
    const t=g.time+body.userData.local.id*2,d=range(),near=d<4&&g.type==='foot'
    const want=near?Math.atan2(body.position.x-g.pos.x,body.position.z-g.pos.z):site().yaw+Math.PI
    body.rotation.y+=Math.atan2(Math.sin(want-body.rotation.y),Math.cos(want-body.rotation.y))*(1-Math.exp(-dt*6))
    body.userData.travel(0,dt,t,0)
    body.userData.social({time:t,attention:near?1:.3,focus:near?0:.4*Math.sin(t*.7),gesture:'talk',elapsed:t%9,cover:g.rain>.3?1:0})
  }
  function route(){
    const m=meeting()
    if(!m)return
    const at=place(),p=known(person())
    g.pathTime=0
    g.waypoint=g.target={x:at.x,z:at.z,name:p.name+' · Tea at TSC, '+when(m),activity:true,meet:true}
  }
  function accept(key){
    const m=arrange(g.ledger,key,now(),g.persona)
    if(!m)return
    const p=known(person())
    remember(g.ledger.inbox,p.name+' · ঠিক আছে, দেখা হবে! See you at TSC, '+when(m)+'.')
    route();g.saveWallet()
    return p.name+' · TSC, '+when(m)
  }
  function cancel(){
    const p=person()
    if(!callOff(g.ledger))return
    remember(g.ledger.inbox,known(p).name+' · সমস্যা নাই, আরেকদিন! No problem. Another day.')
    unpin();g.saveWallet()
    return 'Called off. '+known(p).name+' understands'
  }
  Object.assign(host,{
    near(rank){
      if(!body?.visible||shown!==meeting()?.key||!waiting(meeting(),now()))return null
      return range()<3&&Math.abs(g.pos.y-body.position.y)<.55&&rank(body.position)<Infinity?body:null
    },
    marker(){
      const m=meeting()
      if(!body?.visible||m?.state!=='set'||shown!==m.key||!waiting(m,now()))return
      return [body.position,body.userData.local.name+' · Tea']
    },
    prompt:m=>meeting()?.state==='set'?'Have tea with '+m.name:'Talk to '+m.name,
    place:()=>'ছাত্র-শিক্ষক কেন্দ্র  /  TSC',
    dialogue(m,action){
      const p=person(),t=meeting()
      if(action==='leave'||!p)return {close:true}
      const see=['leave','আবার দেখা হবে','See you']
      const work=()=>({line:m.work,actions:[see],gesture:'talk',voice:streetCue(m,m.work[0])>=0?[streetCast[p.id],streetCue(m,m.work[0])]:undefined,job:m.job})
      if(action==='tea'){
        haveTea(g.ledger,now());unpin()
        g.health=Math.min(100,g.health+15);g.energyUntil=Math.max(g.energyUntil||0,g.time+120)
        g.calendar.skip(g.time,((g.clock.minute+30)%1440)/60);g.clock=g.calendar.update(g,0);before=now()
        remember(g.ledger.inbox,m.name+' · চা-টা জমেছিল! That was a good hour.');g.saveWallet()
        return {line:p.teas>1?['একই বেঞ্চ, একই চা, আপনার নতুন গল্প।','Same bench, same tea, and you’ve always got a new story.']:['শহরে এত মানুষ, তবু বসে কথা বলার লোক কম।','So many people in this city, and so few to sit down with.'],
          actions:[['work','কাজ কেমন চলছে?','How’s work?'],see],gesture:'happy',job:m.job+' · '+bondName(p)}
      }
      if(action==='work')return work()
      if(t.state==='met')return {line:['আরেক কাপ? না, বাসায় বকবে।','Another cup? No, I’ll be in trouble at home.'],actions:[['work','কাজ কেমন চলছে?','How’s work?'],see],gesture:'talk',job:m.job}
      const line=t.by!==g.persona?[heroesBn[t.by]+' আসেনি? আপনিই বসেন, চা দুই কাপ।',heroes[t.by]+' couldn’t come? Then you sit down. I’ve ordered two.']:
        p.missed?['গতবার দুই কাপ একাই খেয়েছি। এবার বসেন!','Last time I drank both cups myself. Sit!']:
        now()>t.start+75?['দেরি করলেন! চা দুইবার গরম করিয়েছি।','You’re late! I’ve had the tea warmed twice.']:
        ['এসেছেন! চা বলে রেখেছি।','You made it! I’ve ordered the tea.']
      return {line,actions:[['tea','চা খাই','Sit down for tea'],see],gesture:'greet',job:m.job}
    }
  })
  return {update,route,accept,cancel,near:host.near,marker:host.marker,
    reset(){hide();before=0},when,
    // The crowd leaves this person out while they are on their way or at TSC.
    away:key=>shown===key||meeting()?.key===key&&waiting(meeting(),now()+20),
    get meeting(){return meeting()},get person(){return person()},
    suggestion:()=>{const s=proposal(now());return (Math.floor(s.start/1440)===g.clock.ordinal?'Today ':'Tomorrow ')+stampOf(s.start)},
    get body(){return body}}
}
