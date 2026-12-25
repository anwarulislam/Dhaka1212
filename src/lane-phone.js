import {cardsReady,fed,headcount,ids,knows,forks,nextWindow,phase,times,whoHelped} from './lane-story.js'
import {cast} from './lane-people.js'
import {credit} from './lane-talk.js'
import {stampOf} from './story-clock.js'

const windows={chase:['হান্নান নয়াবাজারে','Hannan reaches Naya Bazar'],fire:['মুনীর চুলা ধরাবে','Munir lights the fires'],road:['বরযাত্রী রওনা দেবে','Ratul’s family set off'],
  ceremony:['অতিথিরা আসবে','The guests arrive'],end:['বিয়ে শেষ','The wedding ends'],morning:['বিয়ের পরদিন','The morning after'],portrait:['সদরঘাটে ছবি','The family portrait']}
// One sentence: what is happening, and what a guest could do about it.
export function nextStep(w,now){
  const state=phase(w,now)
  if(state==='ahead')return ['জুঁই হাজী টি হাউসের পাশে বিয়ের কার্ড দিচ্ছে, ৮টা থেকে সাড়ে ৬টা।','Jui is giving out wedding cards by Haji Tea House, 08:00 to 18:30.']
  const t=times(w)
  if(state==='after'&&w.portrait==='asked'){
    const today=Math.floor(now/1440)===w.portraitDay
    return [(today?'আজ':'কাল')+' সাড়ে ৩টা থেকে সাড়ে ৬টা ছয়জনই সদরঘাটে, ছবি তুলতে।','All six will be at Sadarghat for a family portrait, 15:30 to 18:30 '+(today?'today.':'tomorrow.')]
  }
  if(state==='after')return ({full:['জুঁই আর রাতুলের বিয়ে হয়ে গেছে। গলিতে এখনো সেই গল্প।','Jui and Ratul are married. The whole lane is still talking about it.'],
    mixed:['জুঁই আর রাতুলের বিয়ে হয়ে গেছে। সব ঠিকঠাক হয়নি, ওদের আফসোসও নেই।','Jui and Ratul are married. It didn’t go to plan, and they don’t mind.'],
    bare:['জুঁই আর রাতুলের বিয়ে হয়ে গেছে। ছোট বিয়ে, আধখানা ব্যানার।','Jui and Ratul are married. It was a small wedding with half a banner.']})[w.ending]||['শেষ অতিথিরা যাচ্ছে।','The last guests are going home.']
  if(state==='evening')return w.served?['বিয়ে চলছে। মঞ্চে গিয়ে বর-কনেকে দোয়া করে আসেন।','The wedding’s on. Wish the couple well on the stage.']:
    ['বিয়ে চলছে। মুনীরের লোক দরকার, বর-কনে মঞ্চে।','The wedding’s on. Munir needs hands, and the couple are on the stage.']
  if(w.cards==='carry')return ['বিয়ের আগে কার্ডের বান্ডিল রাতুলকে দেন।','Take the bundle of cards to Ratul before the wedding.']
  if(w.guests==='waiting'&&now>=t.road&&now<t.roadEnd)return ['হান্নান বরযাত্রী নিয়ে রাস্তায়। পথ বলে দেন।','Hannan’s on the road with Ratul’s family. Help him choose a route.']
  if(w.food==='none'&&now>=t.fire&&now<=t.fireEnd)return ['মুনীর একা তিন চুলা সামলাতে পারবে না। সাড়ে ৪টার আগে যান।','Munir can’t mind three fires alone. Help before 16:30.']
  if(!w.spotted)return ['দাওয়াত পেয়েছেন। কার্ডটা ভালো করে দেখেন।','You have an invitation. Look at it closely.']
  if(w.cards==='blank'&&now<=t.chase)return ['বরের নাম নেই। হান্নানের বাস ধরেন, নয়তো হাসিবকে আবার ছাপতে বলেন।','The groom’s name is missing. Catch Hannan’s bus, or ask Hasib to print again.']
  return ['বিয়ে সন্ধ্যা ৭টায়, আপনি থাকেন আর না থাকেন।','The wedding goes ahead at 19:00, with or without you.']
}
export function lanePage(g,lane){
  const bn=()=>g.settings.subtitle==='বাংলা'
  const L=(b,e)=>bn()?b:e,pick=pair=>pair[bn()?0:1]
  const name=id=>L(cast[id].bn,cast[id].name),where=id=>pick(lane.find(id).line)
  const img=(src,bnAlt,en,style='')=>'<img alt="'+L(bnAlt,en)+'" src="'+src+'"'+style+'>'
  const alone=()=>L('একা গলির লোকেরাই সামলেছে।','Nobody from outside the lane helped.')
  function card({note}){
    const w=lane.wedding
    return '<div class="lane-card">'+(w.met?img(lane.card(!!w.ending),'বিয়ের কার্ড','Wedding invitation'):img(lane.card(),'','',' style="filter:blur(3px)"'))+
      '<div><small lang="bn">জুঁই আর রাতুলের বিয়ে · ১২ নম্বর গলি</small><strong>'+(w.met?w.ending?L('বিয়ে হয়ে গেছে','Married on Lane 12'):w.date===g.clock.ordinal?L('আজ সন্ধ্যা ৭টা','19:00 today'):L('কাল সন্ধ্যা ৭টা','19:00 tomorrow'):L('গলিতে একটা বিয়ে','A wedding on Lane 12'))+'</strong>'+note(pick(nextStep(w,lane.now)))+'</div></div>'
  }
  function status(w,{row}){
    const t=times(w),line=(id,b,e,small,mark)=>row('lane:'+id,L(b,e),small,mark)
    const by=mask=>{const c=credit(mask,g.persona);return c.any?' · '+L(c.bn,c.cap):''}
    const cards={blank:lane.now<=t.chase?L('বরের নাম নেই','Groom’s name missing'):L('বরের নাম ছাড়াই গেছে','Went out without his name'),carry:L('বান্ডিল আপনার কাছে','You have the bundle'),
      inked:L('হাতে নাম লেখা','Names added by hand'),press:L('হাসিব রাতে আবার ছাপছে','Hasib is reprinting tonight'),printed:L('নতুন করে ছাপা','Reprinted')}
    const dinner=w.food==='cooked'?L('মুনীরের চুলায় রান্না ','Cooked over Munir’s fires ')+'★'.repeat(w.cook):w.food==='staff'?L('আপনার রান্নাঘরের লোক গেছে','Your kitchen crew helped'):
      w.served?L('৮ প্লেটের '+w.served+'টা দেওয়া হয়েছে',w.served+' of 8 plates served'):lane.now>t.fireEnd?L('দেরি হচ্ছে','Running late'):L('বিয়ের দিন ১০:৩০–১৬:৩০ মুনীরকে সাহায্য','Help Munir 10:30–16:30 on the day')
    const guests={waiting:lane.now<t.road?L('বিয়ের দিন ১৫:০০টায় রওনা','Set off at 15:00 on the day'):L('এখন রাস্তায়','On the road now'),whole:L('সময়মতো','On time'),part:L('অর্ধেক সময়মতো','Half on time'),late:L('দেরি','Late')}
    return line('card','কার্ড','The cards',(w.spotted?cards[w.cards]:L('ভালো করে দেখেন','Look closely'))+by(w.cardsBy),cardsReady(w)?'✓':'›')+
      line('find:munir','খাবার','Dinner',dinner+by(w.foodBy|w.servedBy),fed(w)?'✓':'›')+
      line('road','বরযাত্রী','Ratul’s family',guests[w.guests]+by(w.guestsBy),w.guests==='whole'?'✓':'›')
  }
  const daily={jui:['প্রতিদিন একটা তাজা ফুল।','A fresh flower every day.'],ratul:['প্রতিদিন নতুন ধাঁধা।','A new puzzle every day.'],hasib:['ভিজিটিং কার্ড ছেপে দেবে।','Will print visiting cards.'],
    munir:['এক প্লেট তেহারি রাখা আছে।','A plate of tehari is waiting.'],mita:['বসে থাকতেই কাপড় সেলাই করে দেয়।','Mends clothes while you wait.'],hannan:['রাস্তার খবর জানে।','Knows how the roads are.']}
  function person(id,{row,note}){
    const c=cast[id],p=g.ledger.lane.people[id],f=lane.find(id),w=lane.wedding
    const met=credit(p.met,-1),helped=credit(p.helped,g.persona)
    return note(L(c.bn+' · '+c.jobBn+'  /  '+(p.bond?'সম্পর্ক ৯-এ '+p.bond:'এখনো দেখা হয়নি'),c.bn+' · '+c.job+'  /  '+(p.bond?p.bond+' of 9':'Not met yet')))+note(pick(c.bio))+
      row('lane:find:'+id,f.here?f.home?L('বেল দিন','Ring the bell'):L('দেখা করতে যান','Go and see '+c.name):L('কোথায় আসবে দেখান','Mark where '+c.name+' will be'),pick(f.line),'↗')+
      (met.any?note(L('চেনে: '+met.bn+(helped.any?' · মনে রেখেছে: '+helped.bn:''),'Knows '+met.en+(helped.any?' · Remembers help from '+helped.en:''))):'')+
      (w.ending&&!(w.told&(1<<ids.indexOf(id)))?note(L('বিয়ের কথা কিছু বলার আছে।','Has something to say about the wedding.')):p.treat!==g.clock.ordinal&&w.ending?note(pick(daily[id])):'')
  }
  function content(detail,ui){
    const {row,sub,note}=ui,w=lane.wedding,now=lane.now
    const photo=()=>w.portrait==='taken'?row('lane:photo',L('পারিবারিক ছবি','Family portrait'),L('সদরঘাট','Sadarghat'),'›'):''
    const find=()=>row('lane:find:jui',L('জুঁইকে খুঁজি','Find Jui'),where('jui'),'↗')
    if(detail==='card'){
      if(!w.met)return note(L('আপনার কার্ড জুঁইয়ের কাছে।','Jui has your card.'))+find()
      const who=credit(whoHelped(w),g.persona),named=cardsReady(w)
      return '<div class="lane-keepsake">'+img(lane.card(!!w.ending),named?'জুঁই ও রাতুলের বিয়ের কার্ড':'জুঁইয়ের বিয়ের কার্ড, বরের ঘর ফাঁকা',named?'Wedding invitation for Jui and Ratul':'Wedding invitation for Jui, with an empty line under Groom')+'</div>'+
        (w.ending?note(L('চায়ের কোণে ফ্রেমে টাঙানো। অতিথি '+headcount(w,true)+' জন। '+(who.any?'পাশে ছিলেন '+who.bn+'।':alone()),'Framed by the tea corner on Lane 12. '+headcount(w,true)+' guests. '+(who.any?'Helped by '+who.en+'.':alone()))):
        note(named?L('ষাটটা কার্ডেই রাতুলের নাম আছে।','Ratul’s name is on all sixty.'):w.spotted?L('“বর” লেখার নিচের ঘরটা ফাঁকা।','The line under “Groom” is empty.'):L('হাসিব প্রেসে ষাটটা ছাপা।','Sixty printed by Hasib Press.'))+
          (w.spotted?'':row('lane:blank',L('বরের নাম নেই','The groom’s name is missing'),L('জুঁইকে জানান','Tell Jui'))))+photo()
    }
    if(detail==='photo'){
      const taken=credit(w.portraitIn||w.portraitBy,g.persona)
      return '<div class="lane-keepsake">'+img(lane.print()||'','সদরঘাটে লঞ্চের সামনে ছয় প্রতিবেশী','Six neighbours by the launches at Sadarghat')+'</div>'+
        note(L(!w.portraitBy?'এক বাদামওয়ালার তোলা।':w.portraitIn?'ছবিতে সঙ্গে আছেন '+taken.bn+'।':'ছবি তুলেছেন '+taken.bn+'।',!w.portraitBy?'Taken by a peanut seller.':'Taken '+(w.portraitIn?'with ':'by ')+taken.en+'.')+' '+L('গলিতে বিয়ের কার্ডের পাশে ঝোলানো।','It hangs beside the wedding card on Lane 12.'))
    }
    if(ids.includes(detail))return person(detail,ui)
    const next=nextWindow(w,now),open=w.met&&!w.ending&&w.guests==='waiting'&&now>=times(w).road&&now<times(w).roadEnd
    const clue=open?forks(w).filter((_,i)=>knows(w,i,g.persona,Object.values(g.ledger.book))).length:0
    return card(ui)+(!w.met?find():'')+
      (open?row('lane:road',L('হান্নানকে ফোন দিন','Ring Hannan'),L('৩টা রাস্তার '+clue+'টার খবর জানেন','You know '+clue+' of 3 roads'),'☎'):'')+
      (next?row('lane:rest:'+next.at,L(stampOf(next.at)+' পর্যন্ত বিশ্রাম','Rest until '+stampOf(next.at)),pick(windows[next.key]),'☾',!!g.heat||!!g.alap.busy||!!g.outings.busy||!!g.delivery):'')+
      (w.met&&!w.ending?sub(L('বিয়ের আয়োজন','The wedding'))+status(w,ui):w.ending?row('lane:card',L('বিয়ের কার্ড','The wedding card'),L('চায়ের কোণে ফ্রেমে টাঙানো','Framed by the tea corner'),'›')+photo():'')+
      sub(L('কে কোথায়','Who’s where')+' · '+g.clock.stamp)+ids.map(id=>row('lane:'+id,name(id)+' · '+L(cast[id].jobBn,cast[id].job),where(id),lane.find(id).here?'●':'○')).join('')
  }
  return {content,step:()=>pick(nextStep(lane.wedding,lane.now)),toast:()=>L('হান্নানের বাস ধরেন, নয়তো হাসিবকে বলেন।','Catch Hannan’s bus, or ask Hasib to print again.')}
}
