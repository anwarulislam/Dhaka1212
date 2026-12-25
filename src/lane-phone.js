import {cardsReady,fed,headcount,ids,knows,forks,nextWindow,phase,times,whoHelped} from './lane-story.js'
import {cast} from './lane-people.js'
import {credit} from './lane-talk.js'
import {stampOf} from './story-clock.js'

const windows={chase:['হান্নান নয়াবাজারে','Hannan reaches Naya Bazar'],fire:['মুনীরের চুলা','Munir lights the fires'],road:['বরযাত্রী রওনা','Ratul’s family set off'],
  ceremony:['বিয়ে শুরু','The guests arrive'],end:['বিয়ে শেষ','The wedding ends'],morning:['পরদিন সকাল','The morning after'],portrait:['সদরঘাটে ছবি','The family portrait']}
// One sentence: what is happening, and what a guest could do about it.
export function nextStep(w,now){
  const state=phase(w,now)
  if(state==='ahead')return 'Jui is giving out wedding cards by Haji Tea House, 08:00 to 18:30.'
  const t=times(w)
  if(state==='after'&&w.portrait==='asked')return 'All six will be at Sadarghat for a family portrait, 15:30 to 18:30 '+(Math.floor(now/1440)===w.portraitDay?'today.':'tomorrow.')
  if(state==='after')return ({full:'Jui and Ratul are married. The whole lane is still talking about it.',mixed:'Jui and Ratul are married. It didn’t go to plan, and they don’t mind.',bare:'Jui and Ratul are married. It was a small wedding with half a banner.'})[w.ending]||'The last guests are going home.'
  if(state==='evening')return w.served?'The wedding’s on. Wish the couple well on the stage.':'The wedding’s on. Munir needs hands, and the couple are on the stage.'
  if(w.cards==='carry')return 'Take the bundle of cards to Ratul before the wedding.'
  if(w.guests==='waiting'&&now>=t.road&&now<t.roadEnd)return 'Hannan’s on the road with Ratul’s family. Help him choose a route.'
  if(w.food==='none'&&now>=t.fire&&now<=t.fireEnd)return 'Munir can’t mind three fires alone. Help before 16:30.'
  if(!w.spotted)return 'You have an invitation. Look at it closely.'
  if(w.cards==='blank'&&now<=t.chase)return 'The groom’s name is missing. Catch Hannan’s bus, or ask Hasib to print again.'
  return 'The wedding goes ahead at 19:00, with or without you.'
}
export function lanePage(g,lane){
  const esc=s=>String(s).replaceAll('"','&quot;')
  const bn=()=>g.settings.subtitle==='বাংলা'
  function card({note}){
    const w=lane.wedding,step=nextStep(w,lane.now)
    return '<div class="lane-card">'+(w.met?'<img alt="Wedding invitation" src="'+lane.card(!!w.ending)+'">':'<img alt="" src="'+lane.card()+'" style="filter:blur(3px)">')+
      '<div><small lang="bn">জুঁই আর রাতুলের বিয়ে · ১২ নম্বর গলি</small><strong>'+(w.met?w.ending?'Married on Lane 12':'19:00 '+(w.date===g.clock.ordinal?'today':'tomorrow'):'A wedding on Lane 12')+'</strong>'+note(step)+'</div></div>'
  }
  function status(w,{row}){
    const t=times(w),line=(id,bnText,en,small,mark)=>row('lane:'+id,bn()?bnText:en,small,mark)
    const by=mask=>{const c=credit(mask,g.persona);return c.any?' · '+c.cap:''}
    return line('card','কার্ড','The cards',!w.spotted?'Look closely':{blank:lane.now<=t.chase?'Groom’s name missing':'Went out without his name',carry:'You have the bundle',inked:'Names added by hand',press:'Hasib is reprinting tonight',printed:'Reprinted'}[w.cards]+by(w.cardsBy),cardsReady(w)?'✓':'›')+
      line('find:munir','খাবার','Dinner',(w.food!=='none'?{cooked:'Cooked over Munir’s fires ',staff:'Your kitchen crew helped '}[w.food]+'★'.repeat(w.cook):w.served?w.served+' of 8 plates served':lane.now>t.fireEnd?'Running late':'Help Munir 10:30–16:30 on the day')+by(w.foodBy|w.servedBy),fed(w)?'✓':'›')+
      line('road','বরযাত্রী','Ratul’s family',({waiting:lane.now<t.road?'Set off at 15:00 on the day':'On the road now',whole:'On time',part:'Half on time',late:'Late'})[w.guests]+by(w.guestsBy),w.guests==='whole'?'✓':'›')
  }
  function person(id,{row,sub,note}){
    const c=cast[id],p=g.ledger.lane.people[id],f=lane.find(id),w=lane.wedding
    const met=credit(p.met,-1),helped=credit(p.helped,g.persona)
    return note(c.bn+' · '+c.job+'  /  '+(p.bond?p.bond+' of 9':'Not met yet'))+note(c.bio[bn()?0:1])+
      row('lane:find:'+id,f.here?f.home?'Ring the bell':'Go and see '+c.name:'Mark where '+c.name+' will be',f.line[bn()?0:1],'↗')+
      (met.any?note('Knows '+met.en+(helped.any?' · Remembers help from '+helped.en:'')):'')+
      (w.ending&&!(w.told&(1<<ids.indexOf(id)))?note('Has something to say about the wedding.'):p.treat!==g.clock.ordinal&&w.ending?note(({jui:'A fresh flower every day.',ratul:'A new puzzle every day.',hasib:'Will print visiting cards.',munir:'A plate of tehari is waiting.',mita:'Mends clothes while you wait.',hannan:'Knows how the roads are.'})[id]):'')
  }
  function content(detail,ui){
    const {row,sub,note}=ui,w=lane.wedding,now=lane.now
    if(detail==='card'){
      if(!w.met)return note('Jui has your card.')+row('lane:find:jui','Find Jui',lane.find('jui').line[1],'↗')
      const who=credit(whoHelped(w),g.persona)
      return '<div class="lane-keepsake"><img alt="'+esc(w.cards==='printed'||w.cards==='inked'?'Wedding invitation for Jui and Ratul':'Wedding invitation for Jui, with an empty line under Groom')+'" src="'+lane.card(!!w.ending)+'"></div>'+
        (w.ending?note('Framed by the tea corner on Lane 12. '+headcount(w,true)+' guests. '+(who.any?'Helped by '+who.en+'.':'Nobody from outside the lane helped.')):
        note(w.spotted?'The line under “Groom” is empty.':'Sixty printed by Hasib Press.')+(w.spotted?'':row('lane:blank','The groom’s name is missing','Tell Jui')))+
        (w.portrait==='taken'?row('lane:photo','Family portrait','Sadarghat','›'):'')
    }
    if(detail==='photo')return '<div class="lane-keepsake"><img alt="Six neighbours by the launches at Sadarghat" src="'+(lane.print()||'')+'"></div>'+note((w.portraitBy?'Taken '+(w.portraitIn?'with ':'by ')+credit(w.portraitIn||w.portraitBy,g.persona).en+'. ':'Taken by a peanut seller. ')+'It hangs beside the wedding card on Lane 12.')
    if(ids.includes(detail))return person(detail,ui)
    const next=nextWindow(w,now),open=w.met&&!w.ending&&w.guests==='waiting'&&now>=times(w).road&&now<times(w).roadEnd
    const clue=open?forks(w).filter((_,i)=>knows(w,i,g.persona,Object.values(g.ledger.book))).length:0
    return card(ui)+
      (!w.met?row('lane:find:jui','Find Jui',lane.find('jui').line[bn()?0:1],'↗'):'')+
      (open?row('lane:road','Ring Hannan','You know '+clue+' of 3 roads','☎'):'')+
      (next?row('lane:rest:'+next.at,'Rest until '+stampOf(next.at),windows[next.key][bn()?0:1],'☾',!!g.heat||!!g.alap.busy||!!g.outings.busy||!!g.delivery):'')+
      (w.met&&!w.ending?sub('The wedding')+status(w,ui):w.ending?row('lane:card','The wedding card','Framed by the tea corner','›')+(w.portrait==='taken'?row('lane:photo','Family portrait','Sadarghat','›'):''):'')+
      sub('Who’s where · '+g.clock.stamp)+ids.map(id=>row('lane:'+id,(bn()?cast[id].bn:cast[id].name)+' · '+(bn()?cast[id].jobBn:cast[id].job),lane.find(id).line[bn()?0:1],lane.find(id).here?'●':'○')).join('')
  }
  return {content,step:()=>nextStep(lane.wedding,lane.now)}
}
