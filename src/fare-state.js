// Six people who ride more than once. Their promises are kept in the same
// wallet write as the money, in absolute game minutes like every other story.
export const ids=['jalil','oishi','rowshan','shefali','kuddus','gias']
export const day=1440
const int=(n,max)=>Number.isSafeInteger(n)&&n>=0?Math.min(max,n):0
// met is a bit per hero. owed is what they owe you, debt is what you owe them.
const limits={met:7,bond:9,trips:9999,owed:999,debt:999,step:9,line:9,due:1e9,missed:1e9,last:1e9}
const dates=['due','missed','last']
export const stranger=()=>Object.fromEntries(Object.keys(limits).map(k=>[k,0]))
export function readRegulars(raw,now=0){
  const from=raw&&typeof raw==='object'&&raw.people&&typeof raw.people==='object'?raw.people:{}
  const state={v:1,heard:int(raw?.heard,63),people:{}}
  for(const id of ids){
    const saved=Object.hasOwn(from,id)&&from[id]&&typeof from[id]==='object'?from[id]:{},p=stranger()
    for(const k in limits)p[k]=int(saved[k],limits[k])
    // A damaged date must never lock someone out of the street for good.
    if(now){
      if(p.due>now+8*day)p.due=now
      for(const k of ['missed','last'])if(p[k]>now)p[k]=now
    }
    state.people[id]=p
  }
  return state
}
// The seasonal calendar can move on load. Every promise moves with it.
export function shiftRegulars(state,days){
  if(!state||!days)return
  for(const p of Object.values(state.people))for(const k of dates)if(p[k])p[k]=Math.max(1,p[k]+days*day)
}
export const bit=id=>1<<ids.indexOf(id)
export const hear=(state,id)=>{const fresh=!(state.heard&bit(id))&&!state.people[id].met;state.heard|=bit(id);return fresh}
export const heard=(state,id)=>!!(state.heard&bit(id)||state.people[id].met)
export const befriend=(p,n)=>{p.bond=Math.max(0,Math.min(9,p.bond+n))}
// The first window that has not closed yet. Nobody rides twice in a day,
// and nobody comes before the day they named.
export function nextSlot([start,end],now,p){
  const from=Math.max(now,p.due,p.last?(Math.floor(p.last/day)+1)*day:0)
  let date=Math.floor(from/day)
  if(from>=date*day+end*60)date++
  const at=date*day+start*60,until=date*day+end*60
  return {from:Math.max(at,p.due>at&&p.due<until?p.due:at),until,open:now>=at&&now>=p.due&&now<until}
}
// "The day after tomorrow, same time" as a minute that survives a save.
export const promise=(p,now,[start],days=1)=>{p.due=(Math.floor(now/day)+days)*day+start*60}
export const lapsed=(p,now,[start,end])=>!!p.due&&now>=p.due-p.due%day+end*60
