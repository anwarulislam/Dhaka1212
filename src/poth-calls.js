import {districtStories,profile} from './foot-talk-life.js'
import {remember} from './para-life.js'
import {pocket} from './poth-state.js'
import {streetCast,streetCue} from './people-voices.js'

export function callerFor(g){
  const state=g.ledger.poth,day=g.clock.ordinal
  const list=Object.values(g.ledger.book).filter(m=>m.bond>0&&!m.offence&&m.greeted&&
    m.anchor&&state.calls[m.key]!==day&&pocket(state,m.area).callDay!==day)
  return list.sort((a,b)=>b.bond-a.bond||b.day-a.day)[0]
}
export function createCalls(g){
  let pending,next=28
  function reset(){pending=null;next=28}
  function free(){
    return g.type==='foot'&&!g.knockedOut&&!g.fighting&&!g.delivery&&!g.heat&&!g.seat&&!g.footTalk?.active&&
      !g.takeover?.busy&&!g.outings?.busy&&!g.alap?.busy&&!g.landmarks?.remote&&!g.shops?.inside&&
      !g.mixer.areaSpeaking&&!g.peopleVoices?.playing&&g.pos.y<.6
  }
  function update(blocked){
    if(!pending){
      if(g.time<next||blocked||!free()||g.clock.hour<7||g.clock.hour>=23)return
      next=g.time+13
      const contact=callerFor(g)
      if(!contact)return
      const s=g.ledger.poth,who=profile(contact.id,contact.trade)
      const home=pocket(s,contact.area)
      const stories=districtStories(contact.anchor)
      let index=(g.clock.ordinal+contact.id)%3
      for(let i=0;i<2&&(home.story&(1<<index));i++)index=(index+1)%3
      const line=home.story===7?who.work:stories[index].line
      pending={contact,line,who,index,until:g.time+16}
      g.peopleVoices?.warm(streetCast[contact.id])
      g.alert('Alap  ·  '+who.name+' calling from '+contact.area+'  ·  E to answer',3.5)
      next=g.time+257
    }
    if(g.time>pending.until||pending.contact.offence)finish(false)
  }
  function finish(answered){
    const {who,contact,line,index}=pending
    const s=g.ledger.poth,a=pocket(s,contact.area)
    pending=null
    s.calls[contact.key]=a.callDay=g.clock.ordinal
    if(answered){
      s.answered++
      a.story|=1<<index
      contact.bond=Math.min(9,contact.bond+1)
      g.alap?.stopChat?.()
      const text=line[g.settings.subtitle==='বাংলা'?0:1]
      g.peopleVoices?.speak(streetCast[contact.id],streetCue(who,line[0]))
      g.alert(who.name+'  ·  '+text,5.1)
      remember(g.ledger.inbox,who.name+' · '+contact.area+' · '+text)
    }else{
      s.missed++
      remember(g.ledger.inbox,'Missed call · '+who.name+' · '+g.clock.stamp)
    }
    g.saveWallet?.()
  }
  function prompt(){
    if(!pending||!free()||g.shops?.prompt()||g.landmarks?.prompt?.())return
    return ['E','Answer '+pending.who.name+' · '+Math.ceil(pending.until-g.time)+' s']
  }
  return {update,reset,prompt,interact(){if(!prompt())return false;finish(true);return true},get ringing(){return !!pending}}
}
