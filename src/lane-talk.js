import {times,cardsReady,fed,knows,forks,hero,heroBn,tried} from './lane-story.js'
import {plan} from './lane-people.js'

// Every line is [Bangla, English]. Existing recordings play only where the
// written line is exactly the recorded one; everything else is text.
const see=['leave','আচ্ছা','See you'],thanks=['leave','ধন্যবাদ','Thank you']
const recorded={
  hasib:[['প্রেস থেকে ফিরছি। হাতে এখনো কালি!','Just clocked off at the press. Still got ink on my hands!'],['কাল এক বিয়ের কার্ডে বরের নামটাই বাদ! ভাগ্যিস আগে দেখছি।','Caught a missing name on a wedding invitation yesterday. The groom’s!']],
  munir:[['আজকে দেড়শ জনের কাচ্চি। রাঁধুনি মাত্র দুইজন!','Kacchi for a hundred and fifty guests today. Just two cooks!'],['কাচ্চিতে আলু কম হইলে দেখবেন, মাংস দিয়া আর মন ভরে না।','Skimp on the potatoes in kacchi and no amount of meat will save you.']],
  ratul:[['ছাত্র আমার অঙ্কে ভালো। আমারে দেখলেই ঘুমায়!','My pupil’s great at maths. Takes one look at me and falls asleep!'],['ওকে এখন রিকশা ভাড়া দিয়ে ভাগ শেখাই। একদম ঠিকঠাক পারে।','We practise division by splitting rickshaw fares. He gets every one right.']],
  jui:[['রজনীগন্ধার দাম বাড়ছে, বিয়ার সিজন তো।','Tuberoses cost more these days. Wedding season.'],['মালায় একটা গোলাপ দিলে দেখবেন সাদা ফুলগুলাও ফুটে ওঠে।','Slip one red rose into a garland and the white flowers stand out too.']],
  mita:[['ব্লাউজ লাগবে কালকে, মাপ দেবে আজকে। বলেন তো কী করি?','They want a blouse tomorrow and gave me the measurements today!'],['আমার মা হাতেই নকশা করতেন। আমি এখনো তাঁর খাতাটা রাখছি।','Mum drew her own embroidery patterns. I still keep her notebook.']],
  hannan:[['সারাদিন খালি খুচরা খুঁজি। ছুটির দিনও অভ্যাস যায় না!','I’m always hunting for change, even on my day off the bus.'],['একজন তো ভাড়ার বদলে পেয়ারা দিতে চাইল। লবণও ছিল সাথে!','Someone tried paying his fare with a guava. Even had salt for it!']]
}
export const clip=(id,i)=>({line:recorded[id][i],voice:[id,i]})
// "you", "Rafi", "you and Nila". The person in front of them is always "you".
export function credit(mask,persona){
  const others=[0,1,2].filter(i=>mask&(1<<i)&&i!==persona),me=mask&(1<<persona)
  const en=[...(me?['you']:[]),...others.map(i=>hero[i])],bn=[...(me?['আপনি']:[]),...others.map(i=>heroBn[i])]
  const join=(a,and)=>a.length<2?a[0]||'':a.slice(0,-1).join(', ')+' '+and+' '+a.at(-1)
  return {bn:join(bn,'আর'),en:join(en,'and'),me:!!me,any:!!mask,cap:join(en,'and').replace(/^y/,'Y')}
}
export const favours=[
  ['favour','নবাবপুর থেকে কালি এনে দিই','I’ll run to Nawabpur for the ink'],
  ['favour','প্রেসের ছবি আড্ডাবুকে দিই','I’ll photograph the press for Addabook'],
  ['favour','রোলারটা পিছলাচ্ছে। ঠিক করে দিই','That roller’s slipping. I’ll fix it']
]
const favourLine=[
  ['দশ মিনিটে ঘুরে এলেন? কালি পেয়ে গেছি। আজ রাতেই ছাপব।','There and back in ten minutes? I’ve got my ink. I’ll print tonight.'],
  ['দাদার প্রেস আড্ডাবুকে! লোকজন ফোন দিচ্ছে। আজ রাতেই ছাপব।','Grandad’s press on Addabook! People are ringing already. I’ll print tonight.'],
  ['শব্দটাই বদলে গেছে! দশ বছরে এমন চলেনি। আজ রাতেই ছাপব।','Listen to that! It hasn’t run this smoothly in ten years. I’ll print tonight.']
]
export const riddles=[
  [['৭ ভাই, প্রত্যেকের ১ বোন। মোট কয় ভাইবোন?','Seven brothers each have one sister. How many children?'],['14','8','7'],1],
  [['রিকশা ভাড়া ৬০ টাকা, তিনজন। একজন টাকা দেয় না। বাকিরা কত করে?','A ৳60 fare split three ways, but one won’t pay. What do the others pay?'],['৳30','৳20','৳40'],0],
  [['১ থেকে ১০ যোগ করলে কত?','Add up every number from 1 to 10.'],['45','50','55'],2],
  [['চায়ে ২ চামচ চিনি, ৫ কাপ। এক কাপে চিনি নেই। কত চামচ?','Five teas, two sugars each, but one has none. How many spoons?'],['8','10','9'],0],
  [['ঘড়িতে ৩টা ১৫। দুই কাঁটা কি মিশে গেছে?','It’s a quarter past three. Are the clock’s hands exactly together?'],['Yes','Not quite','Opposite'],1],
  [['লঞ্চ ঘণ্টায় ১২ কিমি, নদী ঠেলে ৩। উজানে কত?','A launch does 12 km/h. The river pushes at 3. How fast upstream?'],['15','12','9'],2]
]
export function talk(c,id,action){
  // All readers share the same card. Handle replies before a day-specific
  // greeting can intercept them, including a second look after praising it.
  if(c.state==='on'&&['look','praise','date','blank'].includes(action))return invitation(c,action,id)
  return (speakers[id](c,action)||{close:true})
}
const met=(c,lines)=>lines[c.persona]
const say=(line,actions=[see],gesture='talk',more)=>({line,actions,gesture,...more})
const fromClip=(id,i,actions,gesture='talk')=>({...clip(id,i),actions,gesture})
const look=['look','কার্ডটা দেখি','Read the invitation']
const askRoad=['road','মিরপুরের রাস্তা কেমন?','Ask about the road from Mirpur']
const image=c=>({image:{src:c.card(),alt:'Wedding invitation on cream paper',card:true}})
const chasing=c=>c.w.cards==='blank'&&c.w.spotted&&c.now<=c.t.chase
const printing=c=>c.w.cards==='blank'&&c.w.spotted&&c.now<=c.t.press
const whenBn=c=>c.w.date===c.day?['আজ সন্ধ্যায়','this evening']:['কাল সন্ধ্যায়','tomorrow evening']

// The card itself. Three plausible replies, and only a careful reader wins.
function invitation(c,action,who='jui'){
  const again=[['praise','খুব সুন্দর হয়েছে!','It’s beautiful!'],['blank','বরের নাম কই?','Where’s the groom’s name?'],['date','তারিখ ঠিক আছে?','Is the date right?']]
  if(action==='look')return say(who==='jui'?['কেমন হয়েছে? ষাটটা ছাপিয়েছি।','What do you think? We had sixty printed.']:['এই যে কার্ডটা। দেখেন তো।','Here’s the card. Have a look.'],again,'happy',image(c))
  if(action==='praise')return say(['আপনি এলেই হবে। লাগলে আবার দেখেন।','Just come along. Have another look if you like.'],[['look','আরেকবার দেখি','Look again'],see],'happy')
  if(action==='date')return say(who==='mita'?['তারিখ ঠিক আছে। নিজে তিনবার দেখেছি।','The date’s right. I checked it three times myself.']:
    ['তারিখ ঠিক আছে। মিতা খালা তিনবার দেখেছে।','The date’s right. Aunt Mita checked it three times.'],again.filter(a=>a[0]!=='date'),'point',image(c))
  if(action==='blank'){
    c.act('spot')
    const moves=cardMoves(c,who)
    const line=!chasing(c)?['বরের নাম ছাড়াই পঞ্চাশটা কার্ড মিরপুর চলে গেছে!','Fifty cards have gone to Mirpur without the groom’s name!']:
      who==='hannan'?['রাতুলের নাম নাই! আমার বাসে তো এমন পঞ্চাশটা কার্ড!','Ratul’s name is missing! I’ve got fifty of these on my bus!']:
      who==='ratul'?['আমার নামটাই নাই! হান্নান ভাই তো পঞ্চাশটা কার্ড নিয়ে মিরপুর যাচ্ছেন!','They left me off my own invitation! Hannan’s taking fifty of these to Mirpur!']:
      who==='hasib'?['হান্নানের বাসে তো পঞ্চাশটা কার্ড! কই, কোন লাইনে দেখান তো?','Hannan’s got fifty of these on his bus! Show me where you mean.']:
      ['আল্লাহ! রাতুলের নামই নাই! পঞ্চাশটা কার্ড হান্নান ভাইয়ের বাসে, মিরপুর যাচ্ছে!','Oh no. Ratul isn’t on it! And fifty of them are on Hannan’s bus, bound for his family in Mirpur!']
    return say(line,[...moves,['leave','দেখি কী করা যায়','Let me think']],'upset',image(c))
  }
}
function about(c,i,id){
  const f=forks(c.w)[i].fact
  c.act('fact',i)
  return say(f.line,[thanks],'point')
}
function cardMoves(c,who='jui'){
  const moves=[]
  function route(id,bn,en){
    const hint=c.routeHint?.(id)
    if(hint)return ['pin:'+id,bn+' · '+hint[0],en+' · '+hint[1]]
    return ['pin:'+id,bn,id==='hannan'?en+' · '+c.when(id):en]
  }
  if(chasing(c))moves.push(who==='hannan'?['bundle','বান্ডিলটা দেন','Ask for the bundle']:route('hannan','হান্নানকে ধরি','Catch Hannan'))
  if(printing(c))moves.push(who==='hasib'?['confront','আবার ছাপবেন?','Can you reprint them?']:route('hasib','হাসিবকে আবার ছাপতে বলি','Ask Hasib to reprint'))
  return moves
}
const bless=c=>c.w.blessed&(1<<c.persona)?[]:[['bless','সুখী হন আপনারা','Wish them a happy life']]
const linger=['stay','শেষ পর্যন্ত থাকি','Stay until the last guest goes']
function handover(c,who){
  c.act('ink');c.remember(who,2);c.spend(40)
  return who==='ratul'?say(['ষাটবার নিজের নাম! ছোটবেলায় এমন শাস্তি পেতাম।','My own name, sixty times! I used to get this as a punishment.'],[['leave','হাতের লেখা সুন্দর!','Lovely handwriting']],'happy',image(c)):
    say(['রাতুল নিজের হাতে নাম লিখবে। ছাপার চেয়ে এটাই ভালো!','Ratul will write his own name in. That’s better than print!'],[thanks],'happy',image(c))
}
// The day after, everyone says what happened to them, and who was there.
const account={
  jui(c){
    const by=credit(c.w.cardsBy|c.w.foodBy|c.w.guestsBy|c.w.servedBy,c.persona),came=c.w.seen&(8<<c.persona)
    if(c.w.ending==='full')return [`সবাই এল, খাবার গরম, ব্যানারে ওর নাম। ${by.bn} না থাকলে হতো না।`,`Everyone came, dinner was hot and his name was on the banner. That was ${by.en}.`]
    if(c.w.ending==='mixed')return [`সব ঠিকঠাক হয়নি, তবু বিয়ে হয়েছে! ${by.bn} অনেক করেছেন।`,`It wasn’t perfect, but we’re married! ${by.cap} did a lot for us.`]
    return came?['ব্যানারে নাম নেই, ভাত ঠান্ডা। তবু আপনি এসেছিলেন।','Half a name on the banner and cold rice. But you came. I won’t forget that.']:
      ['ব্যানারে নাম নেই, ভাত ঠান্ডা, লোক কম। তবু বিয়ে হয়েছে। আপনাকে খুঁজেছি।','Half a name on the banner, cold rice, empty chairs. We still got married. I kept looking for you.']
  },
  ratul(c){
    const w=c.w
    if(w.cards==='inked')return ['ষাটটা কার্ডে নিজের নাম লিখেছি। এখনো আঙুল ব্যথা!','I wrote my name on sixty cards. My fingers still hurt!']
    if(w.guests==='whole'){const by=credit(w.guestsBy,c.persona);return [`আম্মা সময়মতো এসেছেন। ${by.bn} রাস্তা চিনিয়েছেন।`,`Mum got here on time. ${by.cap} found them the way.`]}
    if(w.guests==='part')return ['আধা বাস সময়মতো, আধা বাস পোলাও শেষ হওয়ার পরে!','Half the bus was on time. The other half missed the polao!']
    return ['আম্মা পৌঁছেছেন সাড়ে আটটায়। কবুল শোনেননি। একটু কেঁদেছেন।','Mum got here at half past eight. She missed the vows. She cried a bit.']
  },
  hasib(c){
    const w=c.w,by=credit(w.cardsBy,c.persona)
    if(w.cards==='printed')return [`সারা রাত ছেপেছি। ${by.bn} না বললে জানতামই না।`,`I printed all night. If ${by.en} hadn’t told me, I’d never have known.`]
    if(w.cards==='inked')return [`কলম দিয়ে ঠিক করেছে! ${by.bn} বান্ডিলটা ফেরত এনেছিলেন।`,`They fixed it with a pen! ${by.cap} got the bundle back.`]
    return ['ব্যানারে বরের নাম নেই। দাদা থাকলে কান মলে দিতেন। টাকা ফেরত দিয়েছি।','No groom on the banner. Grandad would’ve boxed my ears. I gave the money back.']
  },
  munir(c){
    const w=c.w,by=credit(w.foodBy|w.servedBy,c.persona)
    if(w.food==='cooked')return [`তিন ডেগ, এক দানা পোড়েনি। ${by.bn} চুলার ধারে ছিলেন।`,`Three pots and not one burnt grain. ${by.cap} stood at that fire.`]
    if(w.food==='staff')return [`${by.bn} লোক পাঠিয়েছিলেন। ভালো হাত ওদের।`,`${by.cap} sent me a kitchen crew. Good hands, all of them.`]
    if(w.served>=6)return [`রান্না দেরি, তবু ${by.bn} সবাইকে খাইয়ে দিয়েছেন।`,`The rice was late, but ${by.en} got everybody fed.`]
    return ['একা পারিনি। নয়টায় ভাত নামিয়েছি, ঠান্ডা হয়ে গেছে।','I couldn’t manage alone. The rice came out at nine, and it was cold by then.']
  },
  mita(c){
    const by=credit(c.w.cardsBy|c.w.foodBy|c.w.guestsBy|c.w.servedBy,c.persona)
    if(!tried(c.w))return ['ওর মা থাকলে ভালো হতো। মেয়েটা একাই সব সামলেছে।','I wish her mother had been there. That girl held it all together herself.']
    return [`জুঁইয়ের মা দেখলে খুশি হতো। ${by.bn} ওর নিজের মানুষের মতো করেছেন।`,`Her mother would have been happy. ${by.cap} treated Jui like family.`]
  },
  hannan(c){
    const w=c.w,by=credit(w.guestsBy,c.persona)
    if(w.guests==='whole')return [`একটা জ্যামেও পড়িনি! ${by.bn} ফোনে ছিলেন বলেই।`,`Not one jam, all the way! ${by.cap} talked me through it.`]
    if(w.guests==='part')return [`${by.bn||'একজন'} ফোনে ছিলেন। একটা মোড় ভুল হয়েছে, তবু পৌঁছেছি।`,`${by.cap||'Somebody'} stayed on the phone. We got one turn wrong, but we made it.`]
    return ['দুই ঘণ্টা ফার্মগেটে। বরের মা জানালা দিয়ে আমারে বকছেন!','Two hours at Farmgate, with the groom’s mother telling me off through the window!']
  }
}
const told=(c,id)=>!(c.w.told&(1<<['jui','ratul','hasib','munir','mita','hannan'].indexOf(id)))
// First words from someone who knows one protagonist but not this one.
function introduce(c,id){
  const p=c.person(id)
  if(!c.first||!(p.met&~(1<<c.persona)))return
  const friend=credit(p.helped||p.met,-1)
  return met(c,[
    [`আপনি রাফি? ${friend.bn} আপনার কথা বলেছে।`,`You’re Rafi? ${friend.en} told me about you.`],
    [`আপনি নীলা? ${friend.bn} আপনার কথা বলেছে।`,`You’re Nila? ${friend.en} told me about you.`],
    [`আপনি বাবু? ${friend.bn} আপনার কথা বলেছে।`,`You’re Babu? ${friend.en} told me about you.`]])
}
// Ordinary visits after the wedding, or before the story has begun.
function visit(c,id,action,{hello,treat,extra=[]}){
  const p=c.person(id),fresh=p.treat!==c.day
  const menu=[...(treat&&fresh?[treat]:[]),['work','কাজের খবর?','How’s work?'],...extra,see]
  if(action==='work'){
    const n=p.last%2
    p.last=(p.last+1)%99
    return fromClip(id,n,menu.filter(a=>a[0]!=='work'))
  }
  return say(introduce(c,id)||hello,menu,'greet')
}
const speakers={
  jui(c,action){
    const {w,state}=c
    if(state==='ahead'){
      if(action==='look'){c.start();return invitation(c,'look')}
      if(action==='later')return {close:true,alert:c.bn?'জুঁই · চায়ের দোকানের পাশেই থাকব।':'Jui · I’ll be here by the tea house'}
      const [bn,en]=c.today?['আজ সন্ধ্যায়','this evening']:['কাল সন্ধ্যায়','tomorrow evening']
      return say(met(c,[
        [`রাফি ভাই, এক মিনিট! ${bn} আমার বিয়ে। পুরো গলি দাওয়াত!`,`Got a minute, Rafi? I’m getting married ${en}. The whole lane’s invited!`],
        [`আপনি সাংবাদিক নীলা না? ${bn} আমার বিয়ে। খবর না, দাওয়াত!`,`Aren’t you Nila, the reporter? I’m getting married ${en}. It’s not a story, it’s an invitation!`],
        [`বাবু ভাই, গ্যারেজ বন্ধ রাখেন! ${bn} আমার বিয়ে।`,`Shut the garage early, Babu! I’m getting married ${en}.`]]),
        [look,['later','একটু পরে','In a minute']],'happy')
    }
    if(action==='give')return handover(c,'jui')
    if(action==='bless'){
      c.act('bless');c.remember('jui',1);c.reward(10)
      return say([`দোয়া করবেন, ${heroBn[c.persona]}। কার্ডে আপনার নামটাও লিখে রাখব।`,`Thank you, ${hero[c.persona]}. We’ll keep your name on the card too.`],[linger,see],'happy',image(c))
    }
    if(action==='stay')return {close:true,then:()=>c.stay()}
    if(state==='evening'){
      const alone=plan('ratul',c.now,w).spot==='gate'
      const line=alone?['ও এখনো গেটে দাঁড়িয়ে। আম্মা না এলে মঞ্চে উঠবে না।','He’s still at the gate. He won’t come up until his mother’s here.']:
        w.cards==='printed'?['ব্যানারটা দেখেছেন? দুইজনের নাম, পাশাপাশি!','Have you seen the banner? Both our names, side by side!']:
        w.cards==='inked'?['কার্ডে ওর হাতের লেখা। সবাই সেটাই দেখছে!','It’s his own handwriting on the cards. Everyone’s asking to see!']:
        ['ব্যানারে বরের জায়গা ফাঁকা। হাসব না কাঁদব?','There’s a gap where the groom should be. Do I laugh or cry?']
      return say(line,[...bless(c),linger,see],alone||w.cards==='blank'?'upset':'happy')
    }
    if(state==='after'){
      const extra=[]
      if(action==='treat'){c.treat('jui',5);return say(['একটা গাঁদা, আপনার জন্য।','A marigold, for you.  ·  +5 followers'],[thanks],'happy')}
      if(action==='offer'){c.settleIn();return say(['গলির ভেতরেই নিজের ঘর? রাতুল! শুনে যাও!','A home of our own, on the lane? Ratul! Come and hear this!'],[['leave','চাবি নিন','Here are the keys']],'happy')}
      if(action==='portrait'){
        c.act('ask');c.remember('jui',1)
        return say(['মিতা খালার ইচ্ছা, সবাই মিলে সদরঘাটে একটা ছবি। বিকেলে, লঞ্চের সামনে!','Aunt Mita wants one picture of all of us at Sadarghat. Late afternoon, by the launches!'],[['pin:jui','আসব','I’ll be there · '+c.portraitTime()],see],'happy')
      }
      if(c.canHouse)extra.push(['offer','আমার বাসাটা খালি','My house on the lane is empty'])
      if(c.canPortrait)extra.push(['portrait','সবার একটা ছবি হোক?','How about a family portrait?'])
      if(action==='card')return say(['ফ্রেমটা চায়ের কোণে টাঙিয়েছি। গেলেই দেখবেন।','It’s framed by the tea corner. You’ll see it when you walk past.'],[see],'point',image(c))
      if(told(c,'jui')){c.act('told','jui');return say(account.jui(c),[...extra,['card','কার্ডটা কোথায়?','Where’s the card now?'],see],w.ending==='bare'?'talk':'happy')}
      if(w.portrait==='asked')extra.push(['pin:jui','ছবি কবে?','When’s the portrait? · '+c.portraitTime()])
      return visit(c,'jui',action,{extra,treat:['treat','আজকের ফুল?','What’s in bloom today?'],
        hello:w.home==='flat'?['নতুন বাসার বারান্দায় গাঁদা ফুটেছে!','The marigolds are out on our new balcony!']:['আসেন! রাতুল এখনো মালায় গিঁট দিতে পারে না।','Come in! Ratul still can’t tie a garland.']})
    }
    if(action==='help')return say(['মুনীর চাচা রান্নায় একা। আর রাতুলের বাড়ির সবাই আসবে মিরপুর থেকে, হান্নান ভাইয়ের বাসে।','Munir’s cooking alone. And Ratul’s whole family are coming from Mirpur on Hannan’s bus.'],[...(w.spotted?[]:[look]),see],'ask')
    if(w.cards==='carry')return say(['কার্ড পেয়েছেন! রাতুলকে দেন, নিজের নাম নিজেই লিখুক।','You got them back! Give them to Ratul. He can write his own name in.'],[['give','আপনিই রাখুন','Leave the bundle here'],['pin:ratul','রাতুল কোথায়?','Find Ratul · '+c.when('ratul')],see],'happy')
    if(c.day===w.date)return say(['হাত কাঁপছে। নিজের মালা গাঁথা সবচেয়ে কঠিন।','My hands won’t stop shaking. Your own garland is the hardest to thread.'],[['help','কিছু লাগবে?','Need a hand?'],...(w.spotted?cardMoves(c):[look]),see],'talk')
    if(!w.spotted)return say([`${whenBn(c)[0]} দেখা হচ্ছে তো?`,`See you ${whenBn(c)[1]}?`],[['help','কিছু লাগবে?','Need a hand?'],look,see],'happy')
    if(w.cards==='press')return say(['হাসিব ভাই সারা রাত ছাপবে! রাজি করালেন কীভাবে?','Hasib’s printing all night! How did you talk him into it?'],[['help','আর কিছু লাগবে?','Anything else?'],see],'happy')
    if(cardsReady(w))return say(['কার্ড নিয়ে আর চিন্তা নেই। এবার শুধু বৃষ্টি না হলেই হয়।','The cards are sorted. Now it just has to stay dry.'],[['help','আর কিছু লাগবে?','Anything else?'],see],'happy')
    const moves=cardMoves(c)
    return say(moves.length?['কার্ডের কী হবে? মিতা খালাকে এখনো বলিনি।','What do we do about the cards? I haven’t told Aunt Mita.']:['কার্ড আর হলো না। থাক, আমরা তো জানি বর কে!','The cards can’t be helped now. Never mind. We know who the groom is!'],[...moves,['help','আর কিছু লাগবে?','Anything else?'],see],moves.length?'upset':'talk')
  },
  ratul(c,action){
    const {w,state}=c
    if(state==='ahead')return visit(c,'ratul',action,{hello:met(c,[
      ['ডেলিভারি? খাতা না ফুল? ফুল হলে জুঁইয়ের, খাতা হলে আমার।','A delivery? If it’s flowers it’s for Jui. If it’s homework, it’s mine.'],
      ['সাংবাদিক? আমার ছাত্র ফেল করলে সেটা খবর না কিন্তু।','A reporter? My pupil failing a test isn’t news, all right?'],
      ['বাবু ভাই, চাকার পরিধি বের করতে পারেন? পাই লাগবে।','Babu, can you work out the way round a wheel? You’ll need pi.']]),
      extra:[['pin:jui','বিয়ে করছেন শুনলাম?','I hear you’re getting married?']]})
    if(action==='give')return handover(c,'ratul')
    if(action==='road')return about(c,0)
    if(action==='call')return {close:true,then:()=>c.openRoad()}
    if(action==='bless'){c.act('bless');c.remember('ratul',1);c.reward(10);return say(['দুই আর দুইয়ে চার। এক আর একে এক। নতুন অঙ্ক!','Two and two make four. One and one make one. New maths!'],[linger,see],'happy')}
    if(action==='stay')return {close:true,then:()=>c.stay()}
    const calling=c.roadOpen?[['call','হান্নানকে ফোন দিই','Call Hannan on the road']]:[]
    if(state==='evening'){
      if(plan('ratul',c.now,w).spot==='gate')return say(['আসে না কেন? ফোনে খালি হর্ন শুনি।','Why aren’t they here yet? All I hear on the phone is horns.'],[linger,see],'upset')
      return say(w.guests==='whole'?['আম্মা কাঁদছেন, আব্বা খাচ্ছেন। সব ঠিক আছে।','Mum’s crying and Dad’s eating. Everything’s as it should be.']:['আম্মা এলেন শেষমেশ। এখনো হাঁপাচ্ছেন।','Mum’s here at last. She’s still out of breath.'],[...bless(c),linger,see],'happy')
    }
    if(state==='after'){
      const [q,options,right]=riddles[c.day%riddles.length]
      if(action==='treat')return say(q,options.map((o,i)=>['answer'+i,o,o]),'ask')
      if(/^answer[0-2]$/.test(action||'')){
        const ok=Number(action.at(-1))===right
        c.treat('ratul',ok?8:0)
        return ok?say(['একদম ঠিক! জুঁই, শুনছ? কেউ তো পারে!','Exactly right! Jui, hear that? Somebody can do it!  ·  +8 followers'],[thanks],'happy'):
          say([`হলো না। উত্তর ${options[right]}। কাল আবার আসেন।`,`Not quite. It’s ${options[right]}. Try me again tomorrow.`],[see],'talk')
      }
      if(told(c,'ratul')){c.act('told','ratul');return say(account.ratul(c),[see],w.guests==='late'?'talk':'happy')}
      return visit(c,'ratul',action,{treat:['treat','আজকের ধাঁধা?','What’s today’s puzzle?'],hello:w.home==='flat'?['নিজের বাসায় খাতা দেখি এখন। পাশে চা, সামনে জুঁই।','I mark homework in my own home now. Tea beside me, Jui across from me.']:['জামাই হয়েও খাতা দেখা থামেনি!','A married man, and still marking homework!']})
    }
    if(w.cards==='carry')return say(['এই বান্ডিল? আমার নাম ছাড়া? দেন, কলম আছে।','Is that the bundle? The ones without me? Hand them over. I’ve got a pen.'],[['give','এই নিন','Hand over the cards'],see],'happy')
    const road=w.facts&1?[]:[askRoad]
    if(c.day===w.date)return say(['বাসায় মন টেকে না। আম্মারা রওনা দিলেই ফোন দেবে।','I can’t sit still. They’ll ring as soon as the family sets off.'],[...calling,...road,...(w.spotted?[]:[look]),see],'ask')
    return say(met(c,[['রাফি ভাই! কাল সবাই থাকবেন তো?','Rafi! You’ll all be there, won’t you?'],['নীলা আপা, ক্যামেরা আনবেন কিন্তু!','Nila, bring your camera!'],['বাবু ভাই, আমার হাঁটু কাঁপছে। ঠিক করতে পারেন?','Babu, my knees are knocking. Can you fix that?']]),[...road,...(w.spotted?[]:[look]),see],'greet')
  },
  hasib(c,action){
    const {w,state}=c
    if(state==='ahead')return visit(c,'hasib',action,{hello:met(c,[
      ['কী ছাপাবেন? তাড়া থাকলে দাম বেশি।','What needs printing? Rush jobs cost more.'],
      ['খবরের কাগজ? এই প্রেসে ’৭১-এর লিফলেট ছাপা হয়েছিল।','A newspaper? This press ran leaflets in ’71.'],
      ['যন্ত্র দেখছেন? হাত দেবেন না। আচ্ছা, একটু দেন।','Admiring the machine? Don’t touch. All right, touch it once.']]),
      extra:[['pin:jui','বিয়ের কার্ড কার?','Whose wedding cards are those?']]})
    if(action==='confront'){
      const p=c.person('hasib')
      return say(['আমার ভুল? অসম্ভব। দাদার আমল থেকে... দেখি। হায় হায়।','My mistake? Impossible. Since my grandfather’s day… let me see. Oh dear.'],
        [favours[c.persona],['paper','কাগজের দাম দিই · ৳120','Pay for the paper · ৳120'],...(p.bond>=4?[['friend','আমার জন্য করেন','Do it for me']]:[]),see],'upset',image(c))
    }
    if(['paper','favour','friend'].includes(action)){
      if(action==='paper'&&!c.pay(120,'Paper for sixty wedding cards'))return say(['কাগজ বাকিতে দেয় না কেউ। অন্যভাবে সাহায্য করবেন?','Nobody sells paper on credit. Could you help some other way?'],[favours[c.persona],see],'ask')
      if(!c.act('press',action))return say(['এখন আর ছাপার সময় নেই।','There’s no time left to print.'],[see])
      c.remember('hasib',2);if(action==='favour')c.spend(45)
      return say(action==='favour'?favourLine[c.persona]:['আজ রাতেই ছাপব। কাল সকালে দোকান বন্ধ। জুঁইকে বলবেন, আমি ঘুমাইনি।','I’ll print tonight. Shop’s shut tomorrow morning. Tell Jui I didn’t sleep.'],[thanks],'happy')
    }
    if(action==='road')return about(c,1)
    if(action==='stay')return {close:true,then:()=>c.stay()}
    if(state==='evening')return say(w.cards==='printed'?['প্রত্যেকটা কার্ড ছুঁয়ে দেখছে লোকে। ঘুম নেই, তবু শান্তি।','People keep running a thumb over the print. I haven’t slept, and I don’t mind.']:
      w.cards==='inked'?['হাতে লেখা নাম! প্রেসের লোক হয়ে বলছি, এটাই সুন্দর।','A handwritten name! And I say this as a printer: it’s better.']:
      ['কেউ জিজ্ঞেস করলে বলছি, নকশাটাই এমন।','If anyone asks, I say it’s the design.'],[linger,see],w.cards==='blank'?'upset':'greet')
    if(state==='after'){
      const free=c.person('hasib').helped&(1<<c.persona),price=free?0:30
      if(action==='treat'){
        if(!c.pay(price,'Visiting cards'))return say(['টাকা জোগাড় করে আসেন। আমি আছি।','Come back when you have the money. I’ll be here.'],[see])
        c.treat('hasib',0);c.connect()
        return say(['একশটা কার্ড। এবার লোকে আপনাকে চিনবে।','A hundred visiting cards. Now people will know you.  ·  +1 connection'],[thanks],'happy')
      }
      if(told(c,'hasib')){c.act('told','hasib');return say(account.hasib(c),[see],w.cards==='blank'?'upset':'happy')}
      return visit(c,'hasib',action,{treat:['treat','ভিজিটিং কার্ড'+(price?' · ৳30':''),'Print me some cards'+(price?' · ৳30':' · On the house')],
        hello:w.cards==='printed'?['এক রাতের কার্ড এখন সবাই চায়। আপনার দোষ!','Now everybody wants cards overnight. I blame you!']:w.cards==='inked'?['এখন ছাপার আগে তিনবার নাম মেলাই।','I check every name three times now.']:['বিয়ের কার্ড আর নিই না। খালি রসিদ।','I’ve stopped taking wedding cards. Just receipts now.']})
    }
    if(w.cards==='press')return say(['কথা কম। ষাটটার মধ্যে বারোটা হয়েছে।','No time to chat. Twelve down, forty-eight to go.'],[see])
    if(c.day===w.date&&cardsReady(w))return fromClip('hasib',1,[...(w.facts&2?[]:[askRoad]),see])
    const list=[]
    if(w.spotted&&w.cards==='blank')list.push(printing(c)?['confront','কার্ডে বরের নাম নেই','The groom’s name is missing']:['late','কার্ডটা কি হবে?','Can the cards still be fixed?'])
    if(action==='late')return say(['এখন আর ছাপার সময় নেই। কলম ধরতে হবে।','It’s too late to print. You’ll need a pen.'],[see])
    if(!(w.facts&2))list.push(askRoad)
    return say(w.cards==='inked'?['শুনলাম কলমেই কাজ সেরেছে। আমার মান গেল!','I hear they fixed it with a pen. So much for my reputation!']:['জুঁইয়ের কার্ড দেখেছেন? আমার সেরা কাজ।','Have you seen Jui’s cards? Best work I’ve ever done.'],[...list,...(w.spotted?[]:[look]),see],'greet')
  },
  munir(c,action){
    const {w,state}=c
    if(state==='ahead')return visit(c,'munir',action,{treat:['treat','এক প্লেট তেহারি · ৳40','A plate of tehari · ৳40'],hello:met(c,[
      ['খালি পেটে দৌড়াবেন না, রাফি।','Don’t run on an empty stomach, Rafi.'],['ছবি পরে, আগে খান।','Eat first, take pictures later.'],['ইঞ্জিন বোঝেন? আগুনও একই জিনিস।','You know engines? Fire’s the same thing.']]),
      extra:[['pin:jui','বড় রান্না আছে?','Any big jobs coming up?']]})
    if(action==='cook')return {close:true,then:()=>c.openCook()}
    if(action==='serve')return {close:true,then:()=>c.beginServing()}
    if(action==='staff'){
      if(!c.sendStaff())return say(['লোক বা মাল কম। আপনার হোটেলটা দেখেন।','They’re short of hands or stock. Check on your kitchen.'],[see])
      c.remember('munir',2)
      return say(['ওরা এসে গেছে! আমি মসলা, ওরা ভাত। ঠিক সময়ে হবে।','They’re here! I’ll do the spices, they’ll do the rice. We’ll be on time.'],[thanks],'happy')
    }
    if(action==='stay')return {close:true,then:()=>c.stay()}
    if(state==='evening'){
      const plates=!w.served?[['serve','প্লেট নিয়ে যাই','Carry the plates']]:[]
      return say(w.food!=='none'?['গরম গরম! শুধু হাত কম, টেবিল বেশি।','It’s all hot! I just need more hands than I’ve got.']:['ভাত নামেনি এখনো। যেটুকু আছে, সেটুকু আগে দেন।','The rice isn’t done. Take what we have while it’s warm.'],[...plates,linger,see],w.food!=='none'?'happy':'upset')
    }
    if(action==='treat'){
      const free=state==='after'&&c.person('munir').helped&(1<<c.persona)
      if(!c.pay(free?0:40,'Munir’s tehari'))return say(['বাকি আজ না। কাল আইসেন।','No credit today. Come back tomorrow.'],[see])
      c.treat('munir',0);c.eat()
      return say(['খান। কথা পরে।','Eat. We’ll talk after.  ·  +45 health'],[thanks],'happy')
    }
    if(state==='after'){
      if(told(c,'munir')){c.act('told','munir');return say(account.munir(c),[see],fed(w)?'happy':'talk')}
      const free=c.person('munir').helped&(1<<c.persona)
      return visit(c,'munir',action,{treat:['treat','এক প্লেট তেহারি'+(free?'':' · ৳40'),'A plate of tehari'+(free?' · On the house':' · ৳40')],
        hello:fed(w)?['বিয়ের পর তিনটা অর্ডার এসেছে। একই মেনু!','Three orders since the wedding. They all want the same menu!']:['এবার একজন সাহায্যকারী রাখছি। শিক্ষা হয়েছে।','I’m hiring a helper. Lesson learnt.']})
    }
    if(c.day===w.date&&w.food==='none'){
      if(c.now<c.t.fire)return say(['পেঁয়াজ কাটছি। সাড়ে দশটায় চুলা ধরাব, তখন আসেন।','I’m on the onions. The fires go on at half past ten. Come back then.'],[see])
      if(c.now>c.t.fireEnd)return say(['দেরি হয়ে গেছে। একা যা পারি, তা-ই হবে।','It’s too late now. They’ll get whatever I can manage alone.'],[see],'upset')
      return say(['তিন ডেগ, দুই হাত। চুলার আঁচ একা সামলানো যায় না।','Three pots and two hands. I can’t mind every fire myself.'],[['cook','চুলা আমি দেখছি','I’ll mind the fires'],...(c.crew?[['staff','আমার রাঁধুনিদের পাঠাই','Send my kitchen crew · 6 portions']]:[]),see],'ask')
    }
    if(c.day===w.date)return say(['গন্ধ পাচ্ছেন? দম খোলার আগে কেউ হাত দেবে না!','Smell that? Nobody touches it until the seal comes off!'],[see],'happy')
    return visit(c,'munir',action,{treat:['treat','এক প্লেট তেহারি · ৳40','A plate of tehari · ৳40'],hello:['বিয়ের দিন সাড়ে দশটায় চুলা ধরাব। হাত লাগালে খুশি হব।','I light the fires at half past ten on the day. I’d be glad of a hand.']})
  },
  mita(c,action){
    const {w,state}=c
    if(state==='ahead')return visit(c,'mita',action,{hello:met(c,[
      ['জ্যাকেটের হাতা ছিঁড়েছে দেখি। রেখে যান।','That jacket’s torn at the sleeve. Leave it with me.'],['জামার রংটা ভালো মানিয়েছে।','That colour suits you.'],['বোতাম একটা কম আপনার।','You’re missing a button.']]),
      extra:[['pin:jui','লাল কাপড়টা কার?','Who’s the red cloth for?']]})
    if(action==='road')return about(c,2)
    if(action==='mother')return say(['ওর মা, আমার বোন, এই মেশিনেই সেলাই করত। আজ থাকলে নিজেই পাড় বসাত।','Her mother, my sister, sewed on this very machine. She’d have done the border herself.'],[see],'talk')
    if(action==='stay')return {close:true,then:()=>c.stay()}
    const road=w.facts&4?[]:[askRoad]
    if(state==='evening')return say(w.guests==='whole'?['বসার জায়গা নেই! এমন ভিড় ওর মায়ের বিয়েতেও হয়নি।','There’s nowhere left to sit! Even her mother’s wedding wasn’t this full.']:['চেয়ার ফাঁকা দেখে মনটা খারাপ লাগছে। আপনি বসেন।','Those empty chairs break my heart. You sit down, at least.'],[linger,see],w.guests==='whole'?'happy':'ask')
    if(state==='after'){
      if(action==='treat'){c.treat('mita',0);c.mend();return say(['হাতা, বোতাম, পাড়, সব ঠিক। দৌড়ান এবার।','Sleeve, button, hem. All done. Off you go.  ·  +15 health · Energy boost'],[thanks],'happy')}
      if(told(c,'mita')){c.act('told','mita');return say(account.mita(c),[['mother','ওর মা কেমন ছিলেন?','What was her mother like?'],see],'talk')}
      return visit(c,'mita',action,{treat:['treat','জামাটা ঠিক করে দেবেন?','Could you mend this for me?'],extra:[['mother','জুঁইয়ের মায়ের কথা বলেন','Tell me about Jui’s mother']],
        hello:w.home==='flat'?['বাড়িটা চুপচাপ এখন। রোজ দুপুরে ওরা খেতে আসে, তাও।','The house is quiet now. They still come for lunch every day, though.']:['জুঁই এখন আমার রান্নাঘর দখল করেছে। দুইজন মিলে!','Jui’s taken over my kitchen. Now there are two of them!']})
    }
    if(c.day===w.date)return say(c.now>=c.t.dress-150?['গেটের এই পাশে গাঁদা, ওই পাশে গোলাপ। নাকি উল্টো?','Marigolds this side, roses that side. Or the other way round?']:['শেষ বোতাম। তারপর কাঁদার সময় পাব।','Last button. Then I’ll have time to cry.'],[...road,['mother','জুঁইয়ের মায়ের কথা বলেন','Tell me about Jui’s mother'],...(w.spotted?[]:[look]),see],'talk')
    return fromClip('mita',0,[...road,['mother','জুঁইয়ের মায়ের কথা বলেন','Tell me about Jui’s mother'],...(w.spotted?[]:[look]),see],'ask')
  },
  hannan(c,action){
    const {w,state}=c
    if(state==='ahead')return visit(c,'hannan',action,{hello:met(c,[
      ['রিকশা না বাস? বাস হলে বিহঙ্গ, ছাড়বে এখনি। মানে, পাঁচ মিনিট।','Rickshaw or bus? If it’s a bus, take the Bihanga. Leaving now. Well, in five minutes.'],['ভাড়া নিয়ে রিপোর্ট করবেন না কিন্তু!','You’re not reporting on fares, are you?'],['বাবু ভাই, গিয়ার শক্ত। একটু দেখবেন?','Babu, the gears are stiff. Take a look sometime?']]),
      extra:[['pin:jui','ওই বান্ডিলটা কীসের?','What’s in that bundle?']]})
    if(action==='bundle'){
      if(!c.act('bundle'))return say(['বান্ডিল তো চলে গেছে।','The bundle’s already gone.'],[see])
      c.remember('hannan',1)
      return say(['ভাগ্যিস ছাড়িনি! পঞ্চাশটা কার্ড, এই নেন। রাতুলের হাতের লেখা ভালো।','Good thing I hadn’t set off! Fifty cards. Here. Ratul has nice handwriting, you know.'],[['pin:ratul','রাতুলের কাছে নিই','Take them to Ratul'],thanks],'happy')
    }
    if(action==='stay')return {close:true,then:()=>c.stay()}
    if(action==='jams')return say(['তিন জায়গায় আটকাই: মিরপুর দশ, ফার্মগেট, গুলিস্তান। কেউ কিছু জানলে বিকেলে ফোন দিয়েন।','I get stuck in three places: Mirpur 10, Farmgate and Gulistan. If anyone on the lane knows something, ring me tomorrow afternoon.'],[see],'point')
    if(state==='evening')return say(w.guests==='whole'?['সময়ের আগে! বিশ বছরে প্রথম।','Ahead of time! First time in twenty years.']:['বাস থেকে নেমে আর হাঁটতে পারি না। চা দেন।','I can hardly walk after that drive. Somebody get me tea.'],[linger,see],w.guests==='whole'?'happy':'upset')
    if(state==='after'){
      if(action==='treat'){c.treat('hannan',0);return say(c.roadNews(),[thanks],'point')}
      if(told(c,'hannan')){c.act('told','hannan');return say(account.hannan(c),[see],w.guests==='late'?'upset':'happy')}
      return visit(c,'hannan',action,{treat:['treat','রাস্তার খবর?','How are the roads?'],
        hello:w.guests==='whole'?['বরের আম্মা এখন শুধু আমার বাসেই ওঠেন!','The groom’s mother won’t ride any bus but mine now!']:['বরের আম্মা এখনো আমার সঙ্গে কথা বলেন না।','The groom’s mother still isn’t speaking to me.']})
    }
    const list=[]
    if(w.spotted&&w.cards==='blank'&&c.now<=c.t.chase)list.push(['bundle','কার্ডের বান্ডিলটা দেন','Ask for the bundle of cards'])
    list.push(['jams','কাল রাস্তা কেমন হবে?','Where do you get stuck?'])
    if(!w.spotted)list.push(['look','একটা কার্ড দেখি','Look at one of the cards'])
    return say(w.cards==='carry'?['কার্ড রাতুলরে দেন তাড়াতাড়ি!','Get those cards to Ratul, quick!']:c.now>c.t.chase&&w.cards==='blank'?['কার্ড তো মিরপুর চলে গেছে। নাম ছাড়াই!','The cards have gone to Mirpur. No name and all!']:['জুঁইয়ের কার্ড নিয়ে মিরপুর যাচ্ছি। পঞ্চাশটা!','I’m taking Jui’s cards up to Mirpur. Fifty of them!'],[...list,see],'greet')
  }
}
export const recap={account,knows,times}
