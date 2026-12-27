// The fictional election as a function of the calendar. A campus cycle has
// eight days. The election takes two of them, one to argue and one to vote,
// and its result lasts until the next one. Nothing here remembers anything
// but the player's own ballot, so skipping ahead, sleeping, reloading or
// coming late always lands in the right phase.
import {schedule} from './dhaka-calendar.js'
import {candidates} from './election-cast.js'

const {floor,min,max,round}=Math
const mod=(a,n)=>((a%n)+n)%n
export const length=8
// Usual start on day 2. Days 1 and 5 belong to the march, so a postponed
// election can only begin where neither of its two days falls on one.
export const starts=[2,3,6],marches=[1,5]
export const times={nominate:540,campaign:660,forum:930,evening:1050,quiet:1140,poll:540,seal:960,count:990,done:1190,result:1200,after:1290}

export const hash=text=>{
  let h=2166136261
  for(let i=0;i<text.length;i++)h=Math.imul(h^text.charCodeAt(i),16777619)
  h=Math.imul(h^h>>>16,0x45d9f3b)
  return (h^h>>>15)>>>0
}
const chance=(text,k=0)=>hash(text+'/'+k)/4294967296

// The calendar decides a hartal from the date with this roll. It does not
// export it, so the same sum stands here and a test compares the two.
const roll=(seed,salt)=>{
  let t=Math.imul(seed^salt,0x45d9f3b)
  t=Math.imul(t^(t>>>16),0x45d9f3b)
  return ((t^(t>>>16))>>>0)/4294967296
}
const rests=new Map()
// Why nothing can be held on this day, or an empty text.
export function rest(ordinal,festival='Calendar'){
  if(festival!=='Calendar')return {Boishakh:'Boishakh',Eid:'Eid','Eid-ul-Adha':'Eid',Hartal:'Hartal'}[festival]||''
  if(!rests.has(ordinal)){
    const day=schedule(ordinal*86400000)
    if(rests.size>400)rests.clear()
    rests.set(ordinal,day.boishakh?'Boishakh':day.eid||day.adha?'Eid':!day.ramadan&&roll(ordinal,8335)<.08?'Hartal':'')
  }
  return rests.get(ordinal)
}

// The two days of cycle n, counted from the first day of the campus cycle.
const plans=new Map()
let held=null
export const hold=h=>{held=h||null}
export function planOf(n,base,festival='Calendar'){
  const own=held?.n===n&&festival==='Calendar'?held.start:null,key=n+'/'+base+'/'+festival+'/'+own
  if(!plans.has(key)){
    const from=base+n*length,start=own??starts.find(k=>!rest(from+k,festival)&&!rest(from+k+1,festival))
    if(plans.size>200)plans.clear()
    plans.set(key,{n,from,start:start??null,why:rest(from+starts[0],festival)||rest(from+starts[0]+1,festival),
      first:start==null?null:from+start,vote:start==null?null:from+start+1})
  }
  return plans.get(key)
}
export const cycleOf=(ordinal,base)=>floor((ordinal-base)/length)
export const dayOf=(ordinal,base)=>mod(ordinal-base,length)

const phases=[
  [['quiet',0],['nominate',times.nominate],['campaign',times.campaign],['forum',times.forum],['evening',times.evening],['quiet',times.quiet]],
  [['quiet',0],['poll',times.poll],['seal',times.seal],['count',times.count],['result',times.result],['after',times.after]]
]
// Where the election stands. `t` is play seconds since the phase began.
export function stateAt(clock,base,festival='Calendar',out={}){
  const plan=planOf(cycleOf(clock.ordinal,base),base,festival),k=plan.first==null?-9:clock.ordinal-plan.first
  out.plan=plan;out.n=plan.n;out.day=dayOf(clock.ordinal,base);out.k=k
  if(k<0||k>1){out.phase=plan.first==null?'cancelled':k<0?'before':'after';out.from=0;out.to=1440}
  else{
    const list=phases[k]
    let i=list.length-1
    while(clock.minute<list[i][1])i--
    out.phase=list[i][0];out.from=list[i][1];out.to=list[i+1]?.[1]??1440
  }
  out.t=(clock.minute-out.from)*2;out.left=(out.to-clock.minute)*2
  return out
}

// Six different people win in six cycles, in an order nobody can guess.
function leaderOf(n){
  const order=block=>candidates.map((c,i)=>[chance('order'+block,i),i]).sort((a,b)=>a[0]-b[0]).map(p=>p[1])
  const block=floor(n/6),here=order(block),last=order(block-1)[5]
  if(here[0]===last)[here[0],here[1]]=[here[1],here[0]]
  return here[mod(n,6)]
}
export const places=['ducsu','modhu','arts','library']
const weights=[.31,.24,.25,.2]
export const register=38412                              // invented, like every number here
// The votes of cycle n without the player. The two leaders never stand one
// vote apart, so a single ballot can break a tie but cannot make one.
const cache=new Map()
function ballots(n){
  if(cache.has(n))return cache.get(n)
  const key='votes'+n,first=leaderOf(n),others=candidates.map((c,i)=>i).filter(i=>i!==first).sort((a,b)=>chance(key,a)-chance(key,b))
  const cast=25500+round(chance(key,'all')*4800),share=Array(6).fill(1),votes=[]
  const tie=chance(key,'tie')<.16,gap=tie?0:2+round(1100*chance(key,'gap')**2)
  let last=.96
  for(const i of others.slice(1)){last*=.64+.27*chance(key,'s'+i);share[i]=max(.17,last)}
  const unit=(cast+gap)/share.reduce((a,b)=>a+b,0)
  for(let i=0;i<6;i++)votes[i]=round(unit*share[i])
  votes[others[0]]=votes[first]-gap
  const sheets=votes.map((v,i)=>{
    const parts=weights.map((w,j)=>j<3?floor(v*w*(1+.34*(chance(key+i,j)-.5))):0)
    parts[3]=v-parts[0]-parts[1]-parts[2]
    return parts
  })
  const spoilt=60+round(140*chance(key,'spoilt'))
  if(cache.size>40)cache.clear()
  const made={n,votes,sheets,spoilt,tie,lot:first}
  cache.set(n,made)
  return made
}
// The final sheet. `choice` is the id the player voted for, if any.
export function resultOf(n,choice=null){
  const made=ballots(n),mine=candidates.findIndex(c=>c.id===choice),votes=made.votes.map((v,i)=>v+(i===mine?1:0))
  const top=max(...votes),level=votes.map((v,i)=>v===top?i:-1).filter(i=>i>=0)
  const index=level.length>1?made.lot:level[0]
  const order=candidates.map((c,i)=>i).sort((a,b)=>votes[b]-votes[a]||(a===index?-1:b===index?1:a-b))
  const total=votes.reduce((a,b)=>a+b,0)
  return {n,votes,order,winner:candidates[index],proposal:candidates[index].proposal,lots:level.length>1,tie:made.tie,margin:votes[order[0]]-votes[order[1]],
    total,spoilt:made.spoilt,turnout:(total+made.spoilt)/register}
}
// What stands on the tally board at a given minute of the evening. Places
// are counted one after another, in bundles of a hundred.
export function tallyAt(n,minute,choice=null){
  const made=ballots(n),p=min(1,max(0,(minute-times.count)/(times.done-times.count)))*4,place=min(3,floor(p)),q=p-place
  if(p>=4){const r=resultOf(n,choice);return {place:3,done:true,votes:r.votes,share:1}}
  const votes=made.sheets.map((parts,i)=>{
    let v=0
    for(let j=0;j<place;j++)v+=parts[j]
    // Everybody's pile grows at its own pace and is level at the end.
    return v+floor(parts[place]*q**(.8+.5*chance('pace'+n+i,place))/100)*100
  })
  return {place,done:false,votes,share:p/4}
}

export const ballotKey=n=>'c'+n
export const choiceIn=(votes,n)=>{const id=votes?.[ballotKey(n)];return candidates.some(c=>c.id===id)?id:null}
// The proposal at work: the last result that has been read out.
export function effectAt(clock,base,votes={},festival='Calendar'){
  let n=cycleOf(clock.ordinal,base),plan=planOf(n,base,festival)
  const out=plan.vote!=null&&(clock.ordinal>plan.vote||clock.ordinal===plan.vote&&clock.minute>=times.result)
  if(!out)for(let i=0;i<12;i++){plan=planOf(--n,base,festival);if(plan.vote!=null)break}
  // A game that is set to one long festival keeps the person elected before it.
  if(plan.vote==null)plan=planOf(n=-1,base,'None')
  const {winner,proposal}=resultOf(n,choiceIn(votes,n))
  return {id:proposal,since:plan.vote??plan.from,n,winner}
}

// Public events a visitor can wait for, in order, from now on.
export const events=[
  {id:'nominate',k:0,at:times.nominate,site:'ducsu',bn:'মনোনয়ন জমা',en:'Nominations',info:['ডাকসু অফিসে ফরম জমা','Forms are handed in at the DUCSU office']},
  {id:'campaign',k:0,at:times.campaign,site:'modhu',bn:'প্রচার',en:'Campaigning',info:['মধুর ক্যান্টিনে টেবিলে টেবিলে','From table to table at Modhur Canteen']},
  {id:'forum',k:0,at:times.forum,site:'ducsu',bn:'উন্মুক্ত ফোরাম',en:'Open forum',info:['ডাকসু ভবনের সামনে প্রশ্নোত্তর','Questions and answers in front of DUCSU']},
  {id:'poll',k:1,at:times.poll,site:'ducsu',bn:'ভোট গ্রহণ',en:'Polling',info:['চার জায়গায়, সকাল ৯টা – বিকেল ৪টা','At four places, 9 am to 4 pm']},
  {id:'count',k:1,at:times.count,site:'ducsu',bn:'সবার সামনে গণনা',en:'The public count',info:['ডাকসু হলরুমে, বাইরে পর্দায়','In the DUCSU hall, on a screen outside']},
  {id:'result',k:1,at:times.result,site:'ducsu',bn:'ফল ঘোষণা',en:'The result',info:['ডাকসু ভবনের সিঁড়ি থেকে','Read out from the steps of DUCSU']}
]
// In Ramadan the canteen is shut in the daytime. The candidates stand in front
// of DUCSU with their leaflets then, and that is where the board sends people.
const outside={site:'ducsu',info:['ডাকসু ভবনের সামনে লিফলেট','Leaflets in front of DUCSU']}
export const fasting=(ordinal,festival='Calendar')=>festival==='Ramadan'||festival==='Calendar'&&!!schedule(ordinal*86400000).ramadan
export const eventOn=(id,ordinal,festival='Calendar')=>{
  const e=events.find(e=>e.id===id)
  return e&&e.site==='modhu'&&fasting(ordinal,festival)?{...e,...outside}:e
}
export function upcoming(clock,base,festival='Calendar',count=6){
  const list=[]
  for(let n=cycleOf(clock.ordinal,base),i=0;i<14&&list.length<count;i++,n++){
    const plan=planOf(n,base,festival)
    if(plan.first==null)continue
    for(const e of events){
      const ordinal=plan.first+e.k
      if(ordinal>clock.ordinal||ordinal===clock.ordinal&&e.at>clock.minute)list.push({...eventOn(e.id,ordinal,festival),n,ordinal})
      if(list.length>=count)break
    }
  }
  return list
}
