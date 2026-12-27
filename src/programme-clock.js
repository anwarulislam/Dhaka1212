// What is on in the TSC hall, worked out from the calendar alone. One play
// second is half a game minute, so a talk of three minutes takes six on the
// clock. Nothing here remembers anything: skipping ahead, sleeping, loading a
// save or walking in late all land on the right sentence by themselves.
export const pace=2                                   // play seconds per game minute
const mod=(a,n)=>((a%n)+n)%n
const common=(a,b)=>b?common(b,a%b):a
export const isAct=p=>!['changeover','welcome','night'].includes(p.kind)
// The stage is being set, or somebody says hello: people wait for what follows.
export const isPause=p=>p.kind==='changeover'||p.kind==='welcome'

// Public hours in game minutes. The last talk starts before the second
// number and is allowed to finish. The hall rests for iftar and Jumma.
export function publicHours(day={}){
  if(day.eid)return [[960,1230]]
  // One talk after iftar, so that the night still begins before midnight.
  if(day.ramadan)return [[600,1000],[1170,1265]]
  if(day.friday)return [[870,1245]]
  return [[600,1245]]
}
// The kind of day as one small number, for a save.
export const modeOf=day=>(day.eid?1:0)+(day.ramadan?2:0)+(day.friday?4:0)
const flags=mode=>({eid:!!(mode&1),ramadan:!!(mode&2),friday:!!(mode&4)})
export const nightFrom=1310                           // 21:50, chairs and a last mic test

// The line-up of day n of the campus cycle: a welcome, then a changeover, a
// talk, a changeover, a talk. Every day begins further on in the library, by a step
// that gives each talk its turn at every hour before the cycle repeats.
export function dayPlan(n,day,library){
  const acts=library.filter(isAct),breaks=library.filter(p=>p.kind==='changeover'),[hello,night]=['welcome','night'].map(k=>library.find(p=>p.kind===k))
  const plan=[]
  let end=0
  const add=(item,at)=>{
    end=at+item.seconds/pace
    plan.push({item,start:at,end})
  }
  if(acts.length){
    const mean=list=>list.length?list.reduce((sum,p)=>sum+p.seconds,0)/list.length/pace:0
    const [from,to]=publicHours()[0]
    const full=Math.max(1,Math.round((to-from)/(mean(acts)+mean(breaks))))
    let stride=full
    while(common(stride,acts.length)>1)stride++
    let act=n*stride,rest=n
    for(const [open,close] of publicHours(day)){
      end=Math.max(end,open)
      if(hello&&!plan.length)add(hello,end)
      while(end<close){
        if(breaks.length)add(breaks[mod(rest++,breaks.length)],end)
        add(acts[mod(act++,acts.length)],end)
      }
    }
  }
  // Midnight belongs to the next day's plan. What would be cut there is left out.
  if(night&&Math.max(end,nightFrom)+night.seconds/pace<=1440)add(night,Math.max(end,nightFrom))
  return plan
}

// What the usher has to say to somebody who walks into the foyer: go in quietly
// ('act'), it starts any moment ('soon'), it is some time yet ('early'), or that
// was all for today ('over').
export function doorstep({slot,next,t},minute){
  if(!next&&(!slot||slot.item.kind==='night'))return 'over'
  if(slot&&isAct(slot.item))return t>6?'act':'soon'
  return !next||next.start-minute<=6?'soon':'early'
}

export function createProgrammeClock(library){
  let key='',plan=[]
  const state={slot:null,index:-1,t:0,next:null,plan,mode:0}
  // A closed game may reopen on a Friday with somebody still in their seat.
  // `kept` is the kind of day they sat down on, so their talk goes on.
  function planFor(clock,base,kept){
    const mode=kept&&kept.day===clock.ordinal?kept.mode:modeOf(clock),wanted=clock.ordinal+'/'+base+'/'+mode
    if(wanted!==key){key=wanted;state.mode=mode;plan=dayPlan(clock.ordinal-base,flags(mode),library)}
    return plan
  }
  // The same object is filled again on every call.
  function now(clock,base,kept){
    const list=planFor(clock,base,kept),m=clock.minute
    let i=0
    while(i<list.length&&m>=list[i].end)i++
    const slot=list[i]&&m>=list[i].start?list[i]:null
    state.plan=list
    state.slot=slot;state.index=slot?i:-1
    state.t=slot?(m-slot.start)*pace:0
    state.next=null
    for(let k=slot?i+1:i;k<list.length;k++)if(!isPause(list[k].item)){state.next=list[k];break}
    return state
  }
  return {plan:planFor,now}
}

// The clip that is playing t seconds into a programme, and how far into it.
export function clipAt(item,t,out={}){
  let start=0
  out.clip=null;out.offset=0;out.next=null
  for(const [i,clip] of item.clips.entries()){
    if(t<start+clip.seconds||i===item.clips.length-1){
      out.clip=clip;out.offset=Math.max(0,t-start);out.left=start+clip.seconds-t
      out.next=item.clips[i+1]||null
      return out
    }
    start+=clip.seconds
  }
  return out
}
// The line being spoken, found by halving. A line stays up a little longer
// than the voice, unless somebody else has begun.
export function lineAt(item,t,linger=.35){
  const {lines}=item
  let a=0,b=lines.length
  while(a<b){const m=a+b>>1;if(lines[m].at<=t)a=m+1;else b=m}
  const line=lines[a-1]
  return line&&t<=line.to+linger?line:null
}
export const stampOf=minute=>{
  const m=mod(Math.round(minute),1440)
  return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')
}
const digits='০১২৩৪৫৬৭৮৯'
export const bangla=text=>String(text).replace(/\d/g,d=>digits[d])
