// Saved campus and city life. What is on stage, on the road or on a ballot
// follows from the clock and one anchor day, so a save holds only that anchor
// and what the player did. Old saves open with the defaults below.
const int=(n,max=1e8)=>Number.isSafeInteger(n)&&n>=0?Math.min(max,n):0
const id=s=>typeof s==='string'&&/^[\w-]{1,40}$/.test(s)&&!(s in Object.prototype)?s:null
const pairs=(o,limit)=>Object.entries(o&&typeof o==='object'?o:{}).filter(([k])=>id(k)).slice(-limit)
export const version=1

export function readLiving(raw){
  if(!raw||typeof raw!=='object'||int(raw.v)>version)raw={}
  const state={v:version,
    base:int(raw.base),                        // first day of the campus cycle
    talk:null,heard:{},votes:{},enacted:null,  // programme cursor, library, election
    march:{day:int(raw.march?.day),walked:int(raw.march?.walked,1e6),joined:int(raw.march?.joined,9999)},
    visits:{},treats:int(raw.treats,9999)}
  // A march that ended early stays over on that day.
  if(int(raw.march?.off?.day))state.march.off={day:int(raw.march.off.day),minute:Math.min(1440,Math.max(0,Number(raw.march.off.minute)||0))}
  if(id(raw.talk?.id))state.talk={id:raw.talk.id,at:int(raw.talk.at,7200),day:int(raw.talk.day),minute:int(raw.talk.minute,1439),mode:int(raw.talk.mode,7)}
  for(const [k,v] of pairs(raw.heard,60))state.heard[k]=int(v)
  for(const [k,v] of pairs(raw.votes,24))if(id(v))state.votes[k]=v
  if(id(raw.enacted?.id))state.enacted={id:raw.enacted.id,day:int(raw.enacted.day),...Number.isSafeInteger(raw.enacted.n)&&{n:raw.enacted.n}}
  if(Number.isSafeInteger(raw.held?.n)&&[2,3,6].includes(raw.held.start))state.held={n:raw.held.n,start:raw.held.start}
  for(const [k,v] of pairs(raw.visits,120))state.visits[k]=int(v)
  return state
}
// A closed game may reopen on a later date. Move every saved day by the same
// amount, so the line-up, the ballot and the march carry on where they were.
export function shiftLiving(s,days){
  if(!s||!days)return
  const move=v=>v?Math.max(1,v+days):0
  s.base=move(s.base);s.march.day=move(s.march.day)
  if(s.march.off)s.march.off.day=move(s.march.off.day)
  if(s.talk)s.talk.day=move(s.talk.day)
  if(s.enacted)s.enacted.day=move(s.enacted.day)
  for(const list of [s.heard,s.visits])for(const k in list)list[k]=move(list[k])
}
