// Jui and Ratul's wedding on Lane 12. Everything here is a function of the
// saved facts and played minutes, so a reload, a nap or an ignored phone
// always reaches the same place. The world and the dialogue only read it.
export const ids=['jui','ratul','hasib','munir','mita','hannan']
const day=1440,at=(h,m=0)=>h*60+m
const count=(v,max=1e8)=>Number.isSafeInteger(v)&&v>0?Math.min(max,v):0
const pick=(v,list)=>list.includes(v)?v:list[0]
export const cards=['blank','carry','inked','press','printed']
export const meals=['none','cooked','staff']
export const parties=['waiting','whole','part','late']
const endings=['','full','mixed','bare']
export const hero=['Rafi','Nila','Babu'],heroBn=['রাফি','নীলা','বাবু']

export function newWedding(){
  return {met:0,date:0,spotted:false,facts:0,thread:false,cards:'blank',cardsBy:0,deal:'',print:0,
    food:'none',cook:0,foodBy:0,guests:'waiting',routePlan:null,route:[],delay:0,guestsBy:0,
    served:0,servedBy:0,seen:0,blessed:0,ending:'',told:0,home:'',portrait:'',portraitDay:0,portraitTry:0,portraitWith:0,portraitBy:0,portraitIn:0,photo:0}
}
export function newPerson(){
  return {bond:0,day:0,met:0,helped:0,treat:0,last:0,tea:0}
}
// Only known fields with legal values survive a load. An impossible mix
// falls back to the nearest honest state instead of blocking the story.
export function readLane(raw){
  const people={},from=raw?.people,w=newWedding(),v=raw?.wedding&&typeof raw.wedding==='object'?raw.wedding:{}
  for(const id of ids){
    const p=from?.[id],q=people[id]=newPerson()
    if(p&&typeof p==='object'){
      q.bond=count(p.bond,9);q.day=count(p.day);q.treat=count(p.treat);q.last=count(p.last,99);q.tea=count(p.tea)
      q.met=count(p.met)&7;q.helped=count(p.helped)&7
    }
  }
  w.met=count(v.met,1e11);w.date=count(v.date)
  if(w.met&&w.date){
    const noon=w.date*day
    // The ceremony is always the evening after the invitation.
    if(noon<w.met-day||noon>w.met+3*day)w.date=dateFor(w.met)
    for(const k of ['spotted','thread'])w[k]=v[k]===true
    w.facts=count(v.facts)&7
    w.cards=pick(v.cards,cards);w.print=count(v.print,1e11)
    if(['press','printed'].includes(w.cards)&&!w.print)w.print=noon+at(9)
    w.deal=pick(v.deal,['','paper','favour','friend'])
    w.food=pick(v.food,meals);w.cook=w.food==='cooked'?Math.max(1,count(v.cook,3)):w.food==='staff'?2:0
    w.guests=pick(v.guests,parties);w.delay=count(v.delay,600)
    // Older saves used the original wedding date to choose the road conditions.
    w.routePlan=v.routePlan===0||v.routePlan===1?v.routePlan:w.date%2
    w.route=Array.isArray(v.route)?v.route.slice(0,3).filter(n=>[0,1,2].includes(n)):[]
    for(const k of ['cardsBy','foodBy','guestsBy','servedBy','blessed','portraitBy','portraitIn'])w[k]=count(v[k])&7
    // Who had a card, then who came to the ceremony.
    w.seen=count(v.seen)&63
    w.served=count(v.served,8);w.ending=pick(v.ending,endings);w.told=count(v.told)&63
    if(w.ending){
      w.home=pick(v.home,['','roof','flat'])||'roof'
      w.portrait=pick(v.portrait,['','asked','taken'])
      w.portraitDay=w.portrait?count(v.portraitDay)||w.date+1:0;w.portraitTry=count(v.portraitTry,2)
      w.portraitWith=count(v.portraitWith)&63;w.photo=count(v.photo,2e9)
      if(w.portrait==='taken'&&!w.portraitWith)w.portrait='asked'
    }
  }else w.met=w.date=0
  return {people,wedding:w}
}
// The real date may move while the game is closed. Move the whole promise.
export function shiftLane(lane,days){
  const w=lane?.wedding
  if(!w||!days)return
  const later=(v,n)=>v?Math.max(1,v+n):0
  if(w.met){
    w.met=later(w.met,days*day);w.print=later(w.print,days*day);w.date=later(w.date,days)
    w.portraitDay=later(w.portraitDay,days)
  }
  for(const p of Object.values(lane.people))for(const k of ['day','treat','tea'])p[k]=later(p[k],days)
}
// A small-hours invitation still belongs to the evening before.
export const dateFor=met=>Math.floor((met-at(4))/day)+1
// Hannan waits at Naya Bazar twice a day. Give the player a layover with at
// least 75 minutes left, and never one after the wedding morning.
export const layovers=[[at(10),at(11,30)],[at(15),at(17,30)]]
export function chaseEnd(w){
  const last=w.date*day+layovers[0][1]
  for(let d=Math.floor(w.met/day);d<=w.date;d++)for(const [,end] of layovers){
    const t=d*day+end
    if(t>=w.met+75)return Math.min(t,last)
  }
  return last
}
export const times=w=>{
  const o=w.date*day
  return {chase:chaseEnd(w),press:o+at(10),fire:o+at(10,30),fireEnd:o+at(16,30),road:o+at(15),roadEnd:o+at(18),
    dress:o+at(16,30),ceremony:o+at(19),end:o+at(21,30),clear:o+day+at(12),morning:o+day+at(10)}
}
export const portraitTime=w=>[w.portraitDay*day+at(15,30),w.portraitDay*day+at(18,30)]
// ahead: the player has not met the couple. on: the wedding will go ahead.
// evening: guests are in the yard. after: the new ordinary life.
export function phase(w,now){
  if(!w.met)return 'ahead'
  if(w.ending)return 'after'
  const t=times(w)
  return now>=t.end?'after':now>=t.ceremony-30?'evening':'on'
}
export const cardsReady=w=>w.cards==='inked'||w.cards==='printed'
export const fed=w=>w.food!=='none'||w.served>=6
export const guestsReady=w=>w.guests==='whole'
export function score(w){return +cardsReady(w)+ +fed(w)+ +guestsReady(w)}
// Did anyone lift a finger, even without a perfect result?
export const tried=w=>!!(w.cardsBy|w.foodBy|w.guestsBy|w.servedBy)
export function headcount(w,late=false){
  return 12+({whole:24,part:late?24:14,late:late?21:5,waiting:late?21:5})[w.guests]
}
// Apply every milestone that has passed, in order. Running it twice, or
// once after a week, gives the same answer. Returns the names of changes.
export function advanceWedding(w,now){
  const news=[]
  if(!w.met)return news
  if(w.ending){
    // They wait for the player twice, then ask a stranger to take it.
    while(w.portrait==='asked'&&now>=portraitTime(w)[1]){
      if(w.portraitTry){w.portrait='taken';w.portraitWith=63;news.push('portrait')}
      else{w.portraitTry=1;w.portraitDay++;news.push('again')}
    }
    return news
  }
  const t=times(w)
  if(w.cards==='press'&&now>=w.print){w.cards='printed';news.push('printed')}
  // A bundle still in the player's bag at the ceremony never got its ink.
  if(w.guests==='waiting'&&now>=t.roadEnd){w.guests='late';news.push('late')}
  if(now>=t.end){
    if(w.cards==='carry')w.cards='blank'
    w.ending=score(w)===3?'full':tried(w)?'mixed':'bare'
    w.home='roof'
    news.push('ending')
  }
  return news
}
export function startWedding(w,now,persona){
  if(w.met)return false
  w.met=now;w.date=dateFor(now);w.seen|=1<<persona
  w.routePlan=w.date%2
  return true
}
const mark=(w,key,persona)=>{w[key]|=1<<persona}
export const deals=['paper','favour','friend']
// Every way the player can change the story. false means it was not allowed.
export function act(w,action,now,persona=0,value){
  if(!w.met)return false
  const t=times(w),open=!w.ending&&now<t.end
  switch(action){
    case 'spot':
      if(w.spotted||!open)return false
      w.spotted=true;return true
    case 'thread':
      if(w.thread)return false
      w.thread=true;return true
    case 'fact':
      if(![0,1,2].includes(value)||w.facts&(1<<value))return false
      w.facts|=1<<value;return true
    case 'bundle':
      if(!w.spotted||w.cards!=='blank'||now>t.chase)return false
      w.cards='carry';return true
    case 'ink':
      if(w.cards!=='carry'||now>=t.ceremony)return false
      w.cards='inked';mark(w,'cardsBy',persona);return true
    case 'press':
      if(!w.spotted||w.cards!=='blank'||now>t.press||!deals.includes(value))return false
      w.cards='press';w.deal=value;mark(w,'cardsBy',persona)
      w.print=Math.max(w.date*day+at(9),now+300)
      return true
    case 'cook':case 'staff':
      if(w.food!=='none'||now<t.fire||now>t.fireEnd)return false
      w.food=action==='cook'?'cooked':'staff';w.cook=action==='cook'?Math.max(1,Math.min(3,value||1)):2
      mark(w,'foodBy',persona);return true
    case 'route':
      if(w.guests!=='waiting'||now<t.road||now>=t.roadEnd||w.route.length>2||![0,1,2].includes(value))return false
      w.route.push(value);w.delay+=forks(w)[w.route.length-1].options[value].cost
      if(w.route.length===3){
        w.guests=w.delay<=20?'whole':w.delay<=60?'part':'late'
        mark(w,'guestsBy',persona)
      }
      return true
    case 'serve':
      if(!open||now<t.ceremony-30||w.served||!(value>0))return false
      w.served=Math.min(8,value);mark(w,'servedBy',persona);return true
    case 'attend':
      if(!open||now<t.ceremony-30||w.seen&(8<<persona))return false
      w.seen|=8<<persona;return true
    case 'bless':
      if(!open||now<t.ceremony-30||w.blessed&(1<<persona))return false
      w.blessed|=1<<persona;return true
    case 'told':{
      const bit=1<<ids.indexOf(value)
      if(!w.ending||!ids.includes(value)||w.told&bit)return false
      w.told|=bit;return true
    }
    case 'home':
      if(!w.ending||w.home==='flat')return false
      w.home='flat';return true
    case 'ask':
      if(!w.ending||w.portrait)return false
      w.portrait='asked';w.portraitDay=Math.floor(now/day)+(now%day>=at(16)?1:0);return true
    case 'portrait':
      if(w.portrait!=='asked'||!(value?.with&63)||now<portraitTime(w)[0]||now>=portraitTime(w)[1])return false
      w.portrait='taken';w.portraitWith=value.with&63;w.photo=count(value.photo,2e9);mark(w,'portraitBy',persona)
      if(value.self)mark(w,'portraitIn',persona)
      return true
  }
  return false
}
// The next moment something can be done about the wedding. Resting there is
// always a choice, never a requirement.
export function nextWindow(w,now){
  if(!w.met)return null
  const t=times(w)
  if(w.ending){
    if(now<t.morning)return {at:t.morning,key:'morning'}
    return w.portrait==='asked'&&now<portraitTime(w)[0]?{at:portraitTime(w)[0],key:'portrait'}:null
  }
  const list=[]
  if(w.cards==='blank'&&w.spotted&&now<t.chase){
    for(let d=Math.floor(now/day);d<=w.date;d++)for(const [start] of layovers)if(d*day+start>now&&d*day+start<t.chase)list.push({at:d*day+start,key:'chase'})
  }
  if(w.food==='none'&&now<t.fire)list.push({at:t.fire,key:'fire'})
  if(w.guests==='waiting'&&now<t.road)list.push({at:t.road,key:'road'})
  if(now<t.ceremony)list.push({at:t.ceremony,key:'ceremony'})
  else list.push({at:t.end,key:'end'})
  return list.sort((a,b)=>a.at-b.at)[0]
}
// The road from Mirpur changes with the day. In each fork one road is bad,
// one is slow and one is right, and somebody on Lane 12 knows why.
const fact=(who,heroOf,area,bn,en)=>({who,hero:heroOf,area,line:[bn,en]})
const plans=[
  {place:'Mirpur 10',bn:'মিরপুর ১০',time:'15:40',names:[
    ['রোকেয়া সরণি ধরে সোজা','Straight down Rokeya Sarani'],['সবাই মেট্রোয়, বাস পেছনে','Everyone on the metro, bus follows'],['বিজয় সরণি ঘুরে','Around by Bijoy Sarani']],
  days:[
    {bad:0,good:2,fact:fact('ratul',2,['Mirpur','Pallabi'],'চারটায় মিরপুর দশে ভর্তি পরীক্ষা ছুটি। রোকেয়া সরণি তখন হাঁটার রাস্তা।','An admission test at Mirpur 10 lets out at four. Rokeya Sarani turns into a footpath.')},
    {bad:2,good:0,fact:fact('ratul',2,['Mirpur','Pallabi'],'আজ বিজয় সরণিতে কুচকাওয়াজের মহড়া। রোকেয়া সরণি খালি থাকবে।','There’s a parade rehearsal on Bijoy Sarani today. Rokeya Sarani will be clear.')}]},
  {place:'Farmgate',bn:'ফার্মগেট',time:'16:35',names:[
    ['শাহবাগ দিয়ে','Through Shahbag'],['হাতিরপুলের ভেতর দিয়ে','Inside, by Hatirpool'],['মগবাজার হয়ে','Around by Moghbazar']],
  days:[
    {bad:0,good:1,fact:fact('hasib',1,['Shahbag','Farmgate','Kawran Bazar','Ramna'],'শাহবাগের মিছিলের পাঁচশ প্ল্যাকার্ড আমিই ছাপছি। সাড়ে চারটায় শুরু।','I printed five hundred placards for a march at Shahbag. It starts at half past four.')},
    {bad:1,good:2,fact:fact('hasib',1,['Shahbag','Farmgate','Kawran Bazar','Ramna'],'হাতিরপুলে রাস্তা কাটা। ওয়াসার নোটিশটা আমার এখানেই ছাপা। মগবাজার খোলা।','They’ve dug up Hatirpool. I printed the water board’s notice myself. Moghbazar’s open.')}]},
  {place:'Gulistan',bn:'গুলিস্তান',time:'17:25',names:[
    ['বাস নিয়ে নবাবপুর রোডে','Take the bus down Nawabpur Road'],['নয়াবাজারে নেমে রিকশা আর ব্যান্ড','Stop at Naya Bazar, rickshaws and the band'],['সদরঘাট ঘুরে','Loop round by Sadarghat']],
  days:[
    {bad:0,good:1,fact:fact('mita',0,['Old Dhaka','Sadarghat','Paltan'],'পাইকারদের ভ্যান সাতটা পর্যন্ত নবাবপুর আটকে রাখে। বাস ঢুকলে আর বের হয় না।','Wholesalers’ vans block Nawabpur until seven. A bus that goes in doesn’t come out.')},
    {bad:2,good:1,fact:fact('mita',0,['Old Dhaka','Sadarghat','Paltan'],'সন্ধ্যার লঞ্চের যাত্রীতে সদরঘাট ঠাসা থাকে। গলি পর্যন্ত রিকশাই ভালো।','Sadarghat is packed for the evening launches. Rickshaws are best for the last stretch.')}]}
]
export function forks(w){
  // The calendar can move on reload. Keep the clues and delays Hannan already saw.
  const plan=w.routePlan??w.date%2
  return plans.map((p,i)=>{
    const today=p.days[(plan+i)%2]
    return {...p,index:i,fact:today.fact,options:p.names.map((label,n)=>({label,
      cost:n===today.bad?45:n===today.good?5:15,verdict:n===today.bad?'bad':n===today.good?'good':'slow'}))}
  })
}
// A fact is known from talking to its owner, from the protagonist's own
// line of work, or from any friend whose neighbourhood it is.
export function knows(w,i,persona,contacts=[]){
  const {fact}=forks(w)[i]
  if(w.facts&(1<<i))return {by:fact.who}
  if(fact.hero===persona)return {by:'you'}
  const friend=contacts.find(c=>c.bond>=2&&!c.offence&&fact.area.includes(c.area))
  return friend?{by:'friend',friend}:null
}
export const helpers=mask=>hero.filter((_,i)=>mask&(1<<i))
export const helpersBn=mask=>heroBn.filter((_,i)=>mask&(1<<i))
export function whoHelped(w){return w.cardsBy|w.foodBy|w.guestsBy|w.servedBy}
