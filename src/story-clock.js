// Stories run on the time a player spends in Dhaka. Deliberate skips, work
// shifts and sleep count. Real days with the game closed do not.
const day=1440,wait=135
export const nowMinute=clock=>clock.ordinal*day+Math.floor(clock.minute)
export const stampOf=minute=>{
  const m=((Math.floor(minute)%day)+day)%day
  return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')
}
// The seasonal calendar opens on today's real date. When that moves the date,
// move every open promise by the same whole days and keep the time of day.
export function resumeStories(ledger,calendar){
  const days=calendar.restore(ledger)
  if(!ledger)return 0
  if(days)ledger.lastDay+=days
  const shift=v=>v?Math.max(1,v+days*day):0
  const now=ledger.lastDay*day+ledger.lastMinute,s=ledger.sleeve
  if(s?.deadline)s.deadline=ledger.lastDay?Math.min(shift(s.deadline),now+wait):s.deadline
  const w=ledger.lane?.wedding
  if(w&&days)for(const key of ['met','due','print','end','portrait'])w[key]=shift(w[key])
  return days
}
