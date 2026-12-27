// A detailed person or vehicle takes tens of milliseconds to build. Their
// builders are generators that pause between parts, so the same mesh can be
// made a little per frame before anyone needs it, or in one go when someone
// already does. Results land in the caches the builders always had.
export function complete(job){
  let step
  const before=hurry
  hurry=true
  try{do step=job.next();while(!step.done)}finally{hurry=before}
  return step.value
}
let hurry=false
// Yield this to pass the frame on to the other builders and be asked again in
// the next one.
export const later='later'
// The first frame that draws a new kind of material stops for its shader. Have
// all of a finished model linked before it is put into the scene:
//   yield* linked(g.shadersReady,group)
// Whoever cannot wait gets the model at once, as before.
export function* linked(ready,...models){
  if(!ready||hurry||!underway())return
  const start=performance.now()
  let done=false
  Promise.all(models.map(m=>ready(m))).finally(()=>done=true)
  while(!done&&!hurry&&performance.now()-start<900)yield later
}

const jobs=new Map()
let frame=0,last=-Infinity
// Menus, galleries and tests draw no street frames, so nothing would ever
// advance a job there. Callers build at once instead, as before.
export const underway=()=>performance.now()-last<250
// The first street frame after the map, a menu or a hiccup says so before
// anybody asks. Otherwise everything half built would be finished in it.
export const resume=()=>{last=performance.now()}

// Ask again on every frame that still wants the result. `begin` returns a
// generator that stores what it made. Urgency is true for somebody waiting,
// false for somebody on the way and -1 for what can be done any time.
export function ahead(key,begin,urgent=false){
  let job=jobs.get(key)
  if(!job)jobs.set(key,job={begin,steps:null,urgent,since:frame})
  job.asked=frame
  job.urgent=urgent
}
// Someone needs it now: do whatever is left. False if it was never started.
export function rush(key){
  const job=jobs.get(key)
  if(!job)return false
  jobs.delete(key)
  complete(job.steps??job.begin())
  return true
}
// Call once per drawn street frame. It always gets one step further, and stops
// once the milliseconds are spent. A builder yields true after a step whose cost
// comes later, such as painting, to have it be the last one of the frame. A
// wish nobody repeats for a second and a half is forgotten, so passing traffic
// cannot pile up unfinished work.
export function work(calm=2,pressed=4.5){
  frame++
  const start=last=performance.now()
  for(const [key,job] of jobs)if(frame-job.asked>90)jobs.delete(key)
  while(jobs.size){
    let next,name
    for(const [key,job] of jobs)if(job.rests!==frame&&(!next||job.urgent>next.urgent||+job.urgent===+next.urgent&&job.since<next.since)){next=job;name=key}
    if(!next)return
    // A failed builder leaves the queue, and its error is reported as usual.
    let done=true,rest,wait
    try{
      next.steps??=next.begin()
      const step=next.steps.next()
      done=step.done;rest=!done&&step.value===true
      wait=!done&&step.value===later
      if(wait)next.rests=frame
    }finally{if(done)jobs.delete(name)}
    if(wait)continue
    if(rest||performance.now()-start>=(next.urgent>0?pressed:calm))return
  }
}
export const waiting=()=>jobs.size
