// What the march is about, and which words fall when. Three demands take turns,
// one for each march of the campus cycle. Something the students' union is
// already putting right (election-cycle.js) needs no march, so it is left out.
// Everything follows from the clock: whoever comes late, skips an hour or loads
// a game hears the line that is being called right now.
// The march, its demands, its speakers and the offices' replies are fiction.
import {cycle,cycleDay,days,times} from './march-clock.js'
import {talks} from './march-crowd.js'
import {effectAt} from './election-cycle.js'

const {min,max,floor}=Math

// `banner` is painted on the cloth, `cards` on the four placards. `points` and
// `office` are on the handbill, and in the speech in the same order.
export const demands={
  seats:{bn:'নিয়ম মেনে সিট',en:'Beds by the rules',
    banner:['প্রতিটি হলে নিয়ম মেনে সিট চাই','হলের ছাত্রছাত্রীরা'],cloth:['#efe9da','#a3202a','#23211f'],
    cards:['তালিকা চাই দেয়ালে','চার খাটে চারজন','মেঝেতে আর না','সুপারিশ না, নিয়ম'],
    office:['হল প্রাধ্যক্ষের কার্যালয়','The hall provost’s office'],
    points:[['প্রতিটি হলে সিটের তালিকা দেয়ালে: রুম, সিট, নাম, মেয়াদ।','The list of beds on the wall of every hall: room, bed, name, until when.'],
      ['সিট দেবে হল প্রশাসন, নিয়ম মেনে।','The hall gives out the beds, by the rules.'],
      ['গণরুমে যারা আছে, এই মাসেই সবার একটি করে খাট।','A bed this month for everyone who sleeps in a mass room.']]},
  canteen:{bn:'থালায় ন্যায্য খাবার',en:'A fair plate',
    banner:['ক্যান্টিনে ন্যায্য দামে ভালো খাবার চাই','হলের ছাত্রছাত্রীরা'],cloth:['#e8b732','#1f4a35','#7d1f22'],
    cards:['ডালে ডাল চাই','দামের তালিকা টাঙাও','রান্নাঘরের দরজা খোলো','পেট ভরলে পড়া হয়'],
    office:['হল প্রশাসন ও ক্যান্টিন কমিটি','The hall administration and the canteen committee'],
    points:[['দামের তালিকা দরজায়। দাম বাড়ানোর আগে আলোচনা।','The price list on the door, and a talk before a price goes up.'],
      ['প্রতি সপ্তাহে রান্নাঘর দেখবে একটি দল, সেখানে ছাত্রছাত্রীরাও থাকবে।','A team that looks at the kitchen every week, with students on it.'],
      ['খাবারে হলের টাকা কত আর কোথায় যায়, নোটিশ বোর্ডে।','On the notice board: what the hall pays towards food, and where it goes.']]},
  buses:{bn:'রাতের শেষ বাস',en:'A last bus home',
    banner:['রাত দশটা পর্যন্ত ক্যাম্পাসের বাস চাই','হলের ছাত্রছাত্রীরা'],cloth:['#1f3f66','#f4efe0','#f2c14b'],
    cards:['রাতের রাস্তা আমাদেরও','মোড়ের বাতি জ্বালাও','শেষ বাস, সবার বাস','ল্যাব শেষ, বাস কই?'],
    office:['পরিবহন অফিস ও প্রকৌশল দপ্তর','The transport office and the engineers'],
    points:[['রাত দশটা পর্যন্ত প্রতিটি রুটে অন্তত একটি বাস।','At least one bus on every route until ten at night.'],
      ['বাস যাবে মেয়েদের হলের গেট পর্যন্ত।','The bus goes right to the gates of the women’s halls.'],
      ['ক্যাম্পাসের নষ্ট বাতি মেরামত। তালিকা সঙ্গে আছে।','Repair the broken lights on campus. The list is attached.']]}
}
export const order=Object.keys(demands)

// The number of a march, counted from the first day of the campus cycle.
export const numberOf=(ordinal,living)=>floor((ordinal-(living?.base||0))/cycle)*days.length+max(0,days.indexOf(cycleDay(ordinal,living)))
// What today's march asks for. `clock` may be any day. A demand that is met is
// left out, and the same one never comes twice in a row: the turns are counted
// from the first march of a dozen, so every day gives the same answer.
const block=12
export function demandOn(clock,living,festival='Calendar'){
  const base=living?.base||0,n=numberOf(clock.ordinal,living)
  let turn=-1
  for(let k=floor(n/block)*block;k<=n;k++){
    // At three in the afternoon, so it cannot change while they walk.
    const ordinal=base+floor(k/days.length)*cycle+days[((k%days.length)+days.length)%days.length]
    const kept=effectAt({ordinal,minute:900},base,living?.votes||{},festival).id
    do turn=(turn+1)%order.length;while(order[turn]===kept)
  }
  return order[turn]
}

// ---- The words on the clock ----------------------------------------------
// Time a line takes, for lines that have no recording.
export const lengthOf=line=>line.seconds||min(3,max(1.25,.55+line.bn.length*.052))
const breath=.16,after=.42,pause=1,rest=11
// `lines` is one entry of `march` in tsc-lines.js. Returns {at,to,kind,line}
// in play seconds of the march clock, in order and without overlaps:
//   call, answer   the leader calls, everybody answers, each pair twice
//   speech         one recording with its own lines {at,to,bn,en}
//   clap           what follows the speech
export function wordsOf(lines,{sets,halts,goes,ends}=times){
  const list=[]
  if(!lines?.calls?.length)return list
  const {calls}=lines
  function chants(from,until,first){
    let t=from
    for(let k=first;;k++){
      const {call,answer}=calls[k%calls.length],a=lengthOf(call),b=answer?lengthOf(answer):0
      for(let twice=0;twice<2;twice++){
        if(t+a+breath+b>until)return k
        list.push({at:t,to:t+a,kind:'call',line:call});t+=a+breath
        if(answer){list.push({at:t,to:t+b,kind:'answer',line:answer});t+=b+after}
      }
      t+=pause
      // Once through, they save their voices for a while.
      if((k-first)%calls.length===calls.length-1)t+=rest
    }
  }
  const next=chants(sets-9,halts-3,0)
  if(lines.address){
    const at=talks.from,to=min(talks.to,at+lines.address.seconds)
    list.push({at,to,kind:'speech',line:lines.address},{at:to+.15,to:to+2.75,kind:'clap'})
  }
  chants(goes+5,ends-5,next+1)
  return list
}
// The moment `t` falls in, and what comes next. `from` speeds up the search:
// hand back the `i` of the last answer.
export function wordAt(list,t,out={}){
  let i=min(max(0,out.i||0),list.length)
  if(i&&list[i-1]?.at>t)i=0
  while(i<list.length&&list[i].at<=t)i++
  const now=i&&list[i-1].to>t?list[i-1]:null
  out.t=t;out.i=i;out.now=now;out.since=now?t-now.at:0;out.next=list[i]||null
  return out
}
