// One tea at a time. A person who agrees to a time really comes, waits, and
// remembers if nobody turned up.
const day=1440
const whole=v=>Number.isSafeInteger(v)&&v>=0
export function readMeeting(raw,book){
  if(!raw||typeof raw!=='object'||typeof raw.key!=='string'||!Object.hasOwn(book,raw.key))return null
  const {key,start,until,state,by}=raw
  if(!whole(start)||!whole(until)||until<=start||until-start>600||!['set','met'].includes(state))return null
  return {key,start,until,state,by:[0,1,2].includes(by)?by:0}
}
export function shiftMeeting(meeting,days){
  if(!meeting||!days)return
  meeting.start=Math.max(0,meeting.start+days*day);meeting.until=Math.max(meeting.start+1,meeting.until+days*day)
}
// Leave an hour to cross town, and never suggest the middle of the night.
export function proposal(now){
  let start=Math.ceil((now+60)/30)*30
  const at=start%day,date=start-at
  if(at<9*60)start=date+9*60+30
  else if(at>19*60)start=date+day+16*60
  return {start,until:start+180}
}
export function arrange(ledger,key,now,persona=0){
  const p=ledger.book[key]
  if(!p||p.offence||ledger.meeting)return null
  return ledger.meeting={key,...proposal(now),state:'set',by:persona}
}
export function callOff(ledger){
  const m=ledger.meeting
  if(!m||m.state!=='set')return false
  ledger.meeting=null;return true
}
export const waiting=(m,now)=>!!m&&now>=m.start-10&&now<m.until
export function haveTea(ledger,now){
  const m=ledger.meeting,p=m&&ledger.book[m.key]
  if(!p||m.state!=='set'||!waiting(m,now))return null
  m.state='met';p.bond=Math.min(9,p.bond+2);p.teas=Math.min(99,(p.teas||0)+1);p.missed=false
  return p
}
export function advanceMeeting(ledger,now){
  const m=ledger.meeting
  if(!m||now<m.until)return null
  const p=ledger.book[m.key],missed=m.state==='set'
  ledger.meeting=null
  if(!p||!missed)return null
  p.missed=true;p.bond=Math.max(1,p.bond-1)
  return p
}
