// The lights of the Bijoy Sarani crossing. One arm at a time gets green, the
// way the traffic police run it. There is one state, and lamps, drivers,
// walkers and the officer all read it, so they can never disagree.
//
//   auto   the arms take turns
//   hand   somebody in the police box works the buttons: the longest queue is
//          next, but nobody waits for more than `patience`
//   dark   no power. The turns go on, only by the officer's arms
//   night  amber flashes and everybody gives way to everybody
import {arms,lineOn,order} from './bijoy-plan.js'

export const green={n:15,e:11,s:15,w:11},amber=3,clearing=2.6,patience=80
const {max,min,sqrt}=Math

export function createSignal(first='n'){
  let arm=first,step='green',left=green[first],mode='auto',next=null,held=0,open=0
  const waited={n:0,e:0,s:0,w:0},lights={n:'red',e:'red',s:'red',w:'red'}
  let version=0
  function show(){
    for(const id of order)lights[id]=mode==='night'?'flash':id!==arm||step==='clear'?'red':step
    version++
  }
  // `queue(id)` counts who waits there. Only the hand mode asks.
  function choose(call,queue){
    if(call&&call!==arm)return call
    const later=[...order.slice(order.indexOf(arm)+1),...order.slice(0,order.indexOf(arm))]
    if(mode!=='hand'||!queue)return later[0]
    let best=later[0],score=-1
    for(const id of later){
      const q=queue(id),s=waited[id]>patience?1e3+waited[id]:q?q*1.6+waited[id]*.09:0
      if(s>score){score=s;best=id}
    }
    return best
  }
  function length(id,queue){
    if(mode!=='hand'||!queue)return green[id]
    // A long queue keeps its light a little longer, an empty arm gives it away.
    return max(6,min(24,4+queue(id)*2.4))
  }
  function update(dt,{mode:want='auto',queue=null,call=null}={}){
    if(want!==mode){
      const wasNight=mode==='night';mode=want
      if(wasNight){step='clear';left=clearing}
      show()
    }
    if(mode==='night')return
    let t=min(dt,30)
    while(t>0){
      const part=min(t,left)
      t-=part;left-=part;open+=part
      for(const id of order)if(id===arm&&step!=='clear')waited[id]=0;else waited[id]+=part
      // An ambulance in another arm: the light there comes as soon as it is safe.
      if(call&&call!==arm&&step==='green'&&open>3){left=0;next=call}
      // And it stays while the ambulance still has to come through.
      if(call&&call===arm&&step==='green'&&left<1&&held<20){held+=part;left=1}
      if(left>0)continue
      if(step==='green'){step='amber';left=amber}
      else if(step==='amber'){step='clear';left=clearing}
      else{
        arm=next||choose(call,queue);next=null
        step='green';left=length(arm,queue);held=open=0
      }
      show()
    }
  }
  // The fewest seconds before this arm can get green. People who start to cross
  // ask, so that nobody is still on the zebra by then.
  function until(id){
    if(mode==='night'||id===arm&&step!=='clear')return 0
    let t=left+(step==='green'?amber+clearing:step==='amber'?clearing:0)
    if(mode==='hand'||next)return t
    for(let k=1;k<=order.length;k++){
      const a=order[(order.indexOf(arm)+k)%order.length]
      if(a===id)break
      t+=green[a]+amber+clearing
    }
    return t
  }
  show()
  return {update,lights,waited,until,
    // The officer or the player gives the next turn away.
    give(id){if(!arms[id])return false;next=id;if(step==='green'&&id!==arm)left=min(left,.01);return true},
    get arm(){return arm},get step(){return step},get left(){return left},get mode(){return mode},get version(){return version},
    get next(){return next},
    // Everything stands still and the box is empty by then?
    get steady(){return mode!=='night'}}
}

// Where each street stops: edge → {arm,at,from} in metres from the node a car
// comes from.
export function stopLines(city){
  const map=new Map()
  for(const arm of Object.values(arms))for(const link of arm.links){
    const [a,b]=link,e=city.nearby((a[0]+b[0])/2,(a[1]+b[1])/2,6).find(e=>same(e,a,b))
    if(e)map.set(e,{arm:arm.id,at:lineOn(link,arm.stop),from:e.start.x===a[0]&&e.start.z===a[1]?e.start:e.end})
  }
  return map
}
const at=(p,q)=>p.x===q[0]&&p.z===q[1]
const same=(e,a,b)=>at(e.start,a)&&at(e.end,b)||at(e.start,b)&&at(e.end,a)

// How fast may this driver still go? Infinity means the light does not matter.
export function hold(c,lines,lights){
  const line=lines.get(c.segment?.edge)
  if(!line||c.segment.a!==line.from)return Infinity
  const left=line.at-c.station-(c.l||4)*.5
  if(left<-1.1)return Infinity                // over the line: go on, clear the box
  const light=lights[line.arm]
  if(light==='green'||light==='flash')return Infinity
  // Amber: who cannot stop gently any more goes through.
  if(light==='amber'&&left<c.speed*c.speed/6.4)return Infinity
  return left<.12?0:min(1.3*left,sqrt(6.6*left))
}
