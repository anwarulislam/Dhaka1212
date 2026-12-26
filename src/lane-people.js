import {ids,phase,times} from './lane-story.js'

// Who lives on Lane 12, and where each of them is at any minute. A place
// depends only on the time and the saved wedding, so the phone, the door and
// the street always agree, however the player got to this minute.
const day=1440
export const cast={
  jui:{name:'Jui',bn:'জুঁই',job:'Florist',jobBn:'ফুলের দোকান',model:7,dye:0xd9962f,wedding:[3,0xa3122a],voice:'jui',
    bio:['ফুল বোঝে, হিসাব বোঝে না। রাতুলের সঙ্গে বিয়ে।','Runs the flower stall. Knows blooms, hates sums. Marrying Ratul.']},
  ratul:{name:'Ratul',bn:'রাতুল',job:'Maths tutor',jobBn:'অঙ্কের মাস্টার',model:13,dye:0xe8e2d0,wedding:[3,0xe9dcb8],voice:'ratul',
    bio:['মিরপুরের ছেলে। বেঞ্চে বসে অঙ্ক শেখায়।','From Mirpur. Teaches sums on the courtyard bench. Marrying Jui.']},
  hasib:{name:'Hasib',bn:'হাসিব',job:'Printer',jobBn:'ছাপাখানা',model:10,dye:0x2c4275,wedding:[1,0x2c4275],voice:'hasib',
    bio:['হাতে কালি, কথায় ধার। দাদার প্রেস চালায়।','Runs his grandfather’s hand press. Proud, quick to argue.']},
  munir:{name:'Munir',bn:'মুনীর',job:'Cook',jobBn:'বাবুর্চি',model:12,dye:0xefe9da,wedding:[0,0xefe9da],voice:'munir',
    bio:['দেড়শ জনের কাচ্চি একা নামায়। হান্নানের দুলাভাই।','Cooks kacchi for a hundred and fifty. Hannan’s brother-in-law.']},
  mita:{name:'Mita',bn:'মিতা',job:'Tailor',jobBn:'দর্জি',model:4,dye:0x14776e,wedding:[2,0x14776e],voice:'mita',
    bio:['জুঁইয়ের খালা। মায়ের নকশার খাতা আগলে রাখে।','Jui’s aunt, who raised her. Keeps her mother’s pattern book.']},
  hannan:{name:'Hannan',bn:'হান্নান',job:'Bus conductor',jobBn:'বাসের কন্ডাক্টর',model:9,dye:0x8b3e26,wedding:[0,0x8b3e26],voice:'hannan',
    bio:['বিহঙ্গ বাসের কন্ডাক্টর। শহরের সব জ্যাম মুখস্থ।','Works the Bihanga bus. Knows every jam in the city.']}
}
// Yard-local metres unless a spot has world coordinates. Every one is clear
// of the tea, rice, land and garage counters, so E stays unambiguous.
export const spots={
  hook:{at:[-53.7,23.1],y:.09,look:[-51.4,20.2],name:'Haji Tea House',bn:'হাজী টি হাউস',far:true},
  stall:{at:[-6.3,7.7],look:[0,7.7],name:'Flower stall',bn:'ফুলের দোকান',busy:'shop',reach:3.5},
  stall2:{at:[-5.1,5.3],look:[-1,6.4],name:'Flower stall',bn:'ফুলের দোকান',busy:'ask'},
  press:{at:[6.35,7.4],look:[0,7.4],name:'Hand press',bn:'ছাপাখানা',busy:'shop',reach:3.5},
  deg:{at:[5.7,-2.6],look:[0,-2.3],name:'Cooking fires',bn:'রান্নার চুলা',busy:'shop',reach:3.5},
  sew:{at:[-6.2,-1.2],look:[0,-1.2],name:'Sewing table',bn:'সেলাইয়ের টেবিল',busy:'shop',reach:3.3},
  bench:{at:[3.75,-5.35],look:[2.42,-6.01],name:'Courtyard bench',bn:'উঠানের বেঞ্চ',busy:'point'},
  addaR:{at:[-6.1,3.0],look:[-7.0,4.0],name:'Tea corner',bn:'চায়ের আড্ডা',busy:'talk'},
  addaH:{at:[-7.9,3.7],look:[-6.8,3.9],name:'Tea corner',bn:'চায়ের আড্ডা',busy:'talk'},
  addaB:{at:[-6.6,5.0],look:[-6.9,3.7],name:'Tea corner',bn:'চায়ের আড্ডা',busy:'ask'},
  gate:{at:[1.7,12.8],y:.09,look:[14,16],name:'Lane 12 gate',bn:'১২ নম্বর গলির গেট',busy:'ask'},
  deck:{at:[-3.7,12.2],look:[-6.1,11],name:'Lane 12 gate',bn:'১২ নম্বর গলির গেট',busy:'shop'},
  bride:{at:[-.62,-7.65],look:[0,2],y:.122,name:'Wedding stage',bn:'বিয়ের মঞ্চ',busy:'happy'},
  groom:{at:[.62,-7.65],look:[0,2],y:.122,name:'Wedding stage',bn:'বিয়ের মঞ্চ',busy:'happy'},
  aisle:{at:[-3.3,-4.6],look:[0,-1],name:'Courtyard',bn:'উঠান',busy:'ask'},
  welcome:{at:[3.1,9.2],look:[0,9.2],name:'Welcome table',bn:'অতিথি টেবিল',busy:'greet'},
  arrived:{at:[2.9,3.3],look:[-1,1],name:'Courtyard',bn:'উঠান',busy:'happy'},
  door:{at:[-9.2,-8.6],look:[-8.4,-4],name:'12/A',bn:'১২/এ'},
  flat:{at:[15.1,-.9],look:[13.4,2],name:'Jui & Ratul’s home',bn:'জুঁই-রাতুলের বাসা'},
  stand:{world:{x:921.6,z:5072.9},yaw:-2.1,name:'Naya Bazar bus stop',bn:'নয়াবাজার স্টপ',busy:'ask'},
  ghat:{world:null,reach:5.2,name:'Sadarghat Terminal',bn:'সদরঘাট টার্মিনাল',busy:'happy'}
}
export const knock={door:[-9.2,-7.2],flat:[14.7,.75]}
const s=(spot,bn,en,more)=>({spot,doing:[bn,en],...more})
const home=(bn='বাসায়',en='At home')=>s('door',bn,en,{home:true})
const asleep=()=>({...home('ঘুমাচ্ছে','Asleep'),asleep:true})
const away=(place,bn,en)=>s(place,bn,en,{away:true})
// [from hour, plan]. Before the first entry everyone is asleep.
const routine={
  jui:[[7,s('stall','মালা গাঁথছে','Threading garlands')],[13,home('ভাত খাচ্ছে','Having lunch')],[14,s('stall','দোকানে','Minding the stall')],[20,home()],[23,asleep()]],
  ratul:[[7,home('চা খাচ্ছে','Having breakfast')],[8,away('gate','স্কুলে ক্লাস','Teaching at school in Wari')],[14,s('bench','অঙ্ক শেখাচ্ছে','Teaching sums')],[19,s('addaR','আড্ডায়','Having tea')],[21.5,home('খাতা দেখছে','Marking homework')],[23.5,asleep()]],
  hasib:[[8,home('চা খাচ্ছে','Having breakfast')],[9,s('press','ছাপছে','Working the press')],[13,home('ভাত খাচ্ছে','Having lunch')],[14,s('press','ছাপছে','Working the press')],[20,s('addaH','আড্ডায়','Having tea')],[22,home()],[23.5,asleep()]],
  munir:[[6,away('gate','শ্যামবাজারে বাজার','Buying meat and onions at Shyambazar')],[10,s('deg','রান্না করছে','Cooking')],[21.5,home()],[23,asleep()]],
  mita:[[7,home('চা খাচ্ছে','Having breakfast')],[9,s('sew','সেলাই করছে','Sewing')],[13,home('ভাত খাচ্ছে','Having lunch')],[14,s('sew','সেলাই করছে','Sewing')],[20,home('নকশা আঁকছে','Drawing patterns')],[23,asleep()]],
  hannan:[[6,away('stand','বাসে ডিউটি','On the Bihanga bus')],[10,s('stand','বাস ছাড়ার অপেক্ষা','Between buses')],[11.5,away('stand','বাসে ডিউটি','On the Bihanga bus')],[15,s('stand','বাস ছাড়ার অপেক্ষা','Between buses')],[17.5,away('stand','বাসে ডিউটি','On the Bihanga bus')],[20,s('addaB','আড্ডায়','Having tea')],[22.5,home()],[23.5,asleep()]]
}
const wed={
  jui:[[7,s('stall','নিজের বিয়ের মালা গাঁথছে','Threading her own wedding garlands')],[13,home('সাজছে','Getting dressed')]],
  ratul:[[7,home('ঘুম হয়নি','Didn’t sleep')],[9,s('bench','পায়চারি করছে','Pacing by the bench')],[13,home('পাঞ্জাবি পরছে','Getting dressed')],[18,s('gate','বরযাত্রীর অপেক্ষা','Watching the road for his family')]],
  hasib:routine.hasib,
  munir:[[6,away('gate','শ্যামবাজারে বাজার','Buying meat and onions at Shyambazar')],[8,s('deg','বিয়ের রান্না','Cooking for the wedding')]],
  mita:[[7,s('sew','জুঁইয়ের শাড়ি শেষ করছে','Finishing Jui’s outfit')],[14,s('deck','গেট সাজাচ্ছে','Decorating the gate')]],
  hannan:[[6,away('stand','বাসে ডিউটি','On the Bihanga bus')],[10,s('stand','বাস ছাড়ার অপেক্ষা','Between buses')],[11.5,away('stand','মিরপুর যাচ্ছে','Heading to Mirpur')],[15,away('stand','বরযাত্রী নিয়ে রাস্তায়','On the road with Ratul’s family')]]
}
const nextDay={
  jui:[[9.5,s('stall','মেহেদি হাতে দোকানে','Back at the stall, henna and all')],[13,home('ভাত খাচ্ছে','Having lunch')],[14,s('stall','দোকানে','Minding the stall')],[20,home()],[23,asleep()]],
  ratul:[[9.5,s('stall2','জুঁইকে সাহায্য করছে','Helping Jui, badly')],[13,home('ভাত খাচ্ছে','Having lunch')],[14,s('bench','অঙ্ক শেখাচ্ছে','Teaching sums')],[19,s('addaR','আড্ডায়','Having tea')],[21.5,home()],[23.5,asleep()]]
}
// Married life: Ratul closes the stall with Jui instead of drinking tea.
const married={
  jui:[[7,s('stall','মালা গাঁথছে','Threading garlands')],[13,home('ভাত খাচ্ছে','Having lunch')],[14,s('stall','দোকানে','Minding the stall')],[21,home()],[23,asleep()]],
  ratul:[[7,home('চা খাচ্ছে','Having breakfast')],[8,away('gate','স্কুলে ক্লাস','Teaching at school in Wari')],[14,s('bench','অঙ্ক শেখাচ্ছে','Teaching sums')],[18.5,s('stall2','জুঁইয়ের দোকানে','Helping Jui close up')],[21,home('খাতা দেখছে','Marking homework')],[23.5,asleep()]]
}
export const arrival=w=>({whole:0,part:45,late:90,waiting:90})[w.guests]
const pick=(table,h)=>{
  let found=asleep()
  for(const [from,plan] of table)if(h>=from)found=plan
  return found
}
export function plan(id,now,w){
  const minute=((now%day)+day)%day,h=minute/60,d=Math.floor(now/day),state=phase(w,now)
  let p=pick(routine[id],h)
  if(state==='ahead'){
    if(id==='jui'&&h>=8&&h<18.5)p=s('hook','বিয়ের কার্ড বিলি করছে','Handing out wedding cards')
  }else{
    const t=times(w)
    if(w.portrait==='asked'&&d===w.portraitDay&&h>=15.5&&h<18.5)return s('ghat','পারিবারিক ছবি','Family portrait')
    if(state==='evening'){
      const in_=now-t.ceremony-arrival(w)
      return {
        jui:s('bride','বউ সেজে মঞ্চে','On the wedding stage'),
        ratul:in_<0?s('gate','বরযাত্রীর অপেক্ষা','Watching the road for his family'):s('groom','বর সেজে মঞ্চে','On the wedding stage'),
        hasib:s('welcome','অতিথিদের কার্ড দেখছে','Welcoming guests'),
        munir:s('deg','খাবার বাড়ছে','Plating dinner'),
        mita:s('aisle','সবাইকে বসাচ্ছে','Seating the guests'),
        hannan:in_<0?away('stand','বরযাত্রী নিয়ে রাস্তায়','On the road with Ratul’s family'):s('arrived','বরযাত্রীর সঙ্গে','With Ratul’s family')
      }[id]
    }
    if(state==='on'&&d===w.date&&now<t.ceremony)p=pick(wed[id],h)
    if(state==='after'){
      if(d===w.date+1&&nextDay[id])p=pick(nextDay[id],h)
      else if(d>w.date+1&&married[id])p=pick(married[id],h)
      else if(d===w.date)p=id==='munir'&&h<22.5?s('deg','হাঁড়ি মাজছে','Scrubbing the pots'):h<23.5?home('ক্লান্ত','Home, worn out'):asleep()
    }
    if(id==='hasib'&&w.print){
      // A rush job costs him the night, and the next morning.
      if(w.cards==='press'&&now<w.print)return s('press','সারা রাত ছাপছে','Printing through the night',{night:true})
      if(d===w.date&&now>=w.print&&h<13)p=home('রাত জেগে ঘুমাচ্ছে','Asleep after a night at the press'),p.asleep=true
    }
    if(p.home&&w.home==='flat'&&(id==='jui'||id==='ratul'))p={...p,spot:'flat'}
  }
  return p
}
const present=p=>!p.away&&!p.home
export function nextChange(id,now,w,want=()=>true){
  const here=plan(id,now,w)
  let t=(Math.floor(now/15)+1)*15
  for(let i=0;i<4*48;i++,t+=15){
    const p=plan(id,t,w)
    if((p.spot!==here.spot||!!p.away!==!!here.away||!!p.home!==!!here.home||!!p.asleep!==!!here.asleep)&&want(p))return {at:t,plan:p}
  }
}
const stamp=m=>String(Math.floor(m%day/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')
// One truthful answer to "where are they, and when can I see them?"
export function locate(id,now,w){
  const p=plan(id,now,w),place=spots[p.spot]
  const change=nextChange(id,now,w),back=nextChange(id,now,w,present)
  const later=back?spots[back.plan.spot]:null
  const when=back?stamp(back.at):''
  const again=later?[later.bn+' · '+when,later.name+' from '+when]:['','']
  if(p.away)return {plan:p,spot:p.spot,here:false,back,line:[p.doing[0]+' · '+again[0],p.doing[1]+' · '+again[1]]}
  if(p.asleep)return {plan:p,spot:p.spot,here:false,home:true,back,line:[p.doing[0]+' · '+again[0],p.doing[1]+' · '+again[1]]}
  if(p.home)return {plan:p,spot:p.spot,here:true,home:true,back,line:[p.doing[0]+' · '+place.bn+' বেল দিন',p.doing[1]+' · Ring at '+place.name]}
  const until=change?stamp(change.at):''
  return {plan:p,spot:p.spot,here:true,back,line:[place.bn+' · '+until+' পর্যন্ত',place.name+' until '+until]}
}
// Who opens the door? Prefer the person the player came for.
export function residents(place,now,w){
  return ids.filter(id=>{const p=plan(id,now,w);return p.home&&p.spot===place})
}
const pavement=13.2,exit=46
export const edges={east:[exit,pavement],west:[-exit,pavement]}
// Walk along the central path, then straight across to a place.
const lanes={door:[[-1.4,-4.1],[-7.3,-4.35],[-8.8,-6.4]],flat:[[1.4,1.1],[13.2,1.1]],stall2:[[-1.4,5.9]],addaR:[[-1.4,3.2]],addaH:[[-1.4,2.3],[-7.7,2.3]],addaB:[[-1.4,4.4]],
  stall:[[-1.4,10],[-6.3,9.9]],press:[[1.4,10],[6.35,9.9]],deg:[[1.4,-4.2],[5.7,-4.2]],sew:[[-1.4,-3.1],[-6.2,-3.1]],bench:[[1.4,-4.4]],
  bride:[[-1.4,-5]],groom:[[1.4,-5]],aisle:[[-1.4,-3.9]],welcome:[[1.4,9.2]],arrived:[[1.4,3.3]],gate:[[1.4,12.7]],deck:[[-1.4,12.7]]}
export function walkway(from,to){
  const out=lanes[from]?[...lanes[from]].reverse():[],into=lanes[to]||[]
  const start=out.at(-1),end=into[0],path=[...out]
  if(start&&end&&Math.sign(start[0])!==Math.sign(end[0]))path.push([end[0],start[1]])
  path.push(...into)
  if(spots[to]?.at)path.push(spots[to].at)
  return path
}
