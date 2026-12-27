import test from 'node:test'
import assert from 'node:assert/strict'
import {createReservations,delay,life} from '../src/road-reservations.js'

// Three streets in a row from west to east, the last one stored backwards.
const node=(id,x,z)=>({id,x,z,links:[]})
const street=(id,start,end,width=13)=>{
  const dx=end.x-start.x,dz=end.z-start.z,e={id,start,end,dx,dz,length:Math.hypot(dx,dz),width}
  start.links.push(e);end.links.push(e)
  return e
}
const a=node(0,0,0),b=node(1,60,0),c=node(2,80,0),d=node(3,180,0)
const one=street(10,a,b),two=street(11,b,c),three=street(12,d,c)
const lane=(edge,reverse=false)=>{
  const from=reverse?edge.end:edge.start,to=reverse?edge.start:edge.end
  return {edge,a:from,b:to,l:edge.length,dx:(to.x-from.x)/edge.length,dz:(to.z-from.z)/edge.length}
}
const car=(segment,station,next=null,l=4)=>({segment,station,next,l,w:1.8})
const at=time=>({time})

test('an empty register answers at once and with nothing',()=>{
  const r=createReservations()
  r.update(.1,at(0))
  assert.equal(r.size,0)
  assert.equal(r.on(one),undefined)
  assert.equal(r.taken(one,0,60,-6,6),null)
  assert.equal(r.near(30,0,5),null)
  assert.equal(r.crosses(one,30,-7,1),null)
  assert.equal(r.closed(one),false)
  assert.equal(r.cost(one),0)
  assert.equal(r.ahead(car(lane(one),10)),null)
  const free=r.room(one)
  assert.ok(free.lo<-6&&free.hi>6)
})

test('a stretch is one entry however often it is renewed, and moves with its owner',()=>{
  const r=createReservations()
  r.update(0,at(0))
  const e=r.claim('march',one,2,6.2,10,24,1.55)
  assert.deepEqual({owner:e.owner,edge:e.edge,side:e.side,from:e.from,to:e.to},{owner:'march',edge:one,side:[2,6.2],from:10,to:24})
  assert.ok(e.start<=0&&e.expires>0)
  const version=r.version
  for(let k=1;k<=40;k++){r.update(.1,at(k*.1));assert.equal(r.claim('march',one,2,6.2,10+k,24+k,1.55),e)}
  assert.equal(r.size,1)
  assert.equal(r.version,version,'people who walk on are no reason to plan every route again')
  assert.equal(r.taken(one,10,30,-6,6),null,'the road behind them is free')
  assert.equal(r.taken(one,52,58,-6,6),e)
  assert.equal(r.taken(one,52,58,-6,1.9),null,'so is the other half')
  assert.equal(r.release('march'),undefined)
  assert.equal(r.size,0)
  assert.equal(r.version,version+1)
})

test('nothing outlives its owner: silence, an error, a jump back or the end',()=>{
  const r=createReservations()
  // Not renewed.
  r.update(0,at(5));r.claim('works',one,-6,6,0,60)
  r.update(.1,at(5+life-.1));assert.equal(r.size,1)
  r.update(.1,at(5+life+.01));assert.equal(r.size,0)
  // Asked every frame, and no longer mentioned.
  let on=true,asked=0
  r.source('march',()=>{asked++;if(on){r.claim('march',one,2,6,10,20);r.claim('march',two,2,6,0,9)}else r.claim('march',two,2,6,0,9)})
  r.update(.1,at(8));assert.equal(r.size,2)
  on=false
  r.update(.1,at(8.1));assert.equal(r.size,1);assert.equal(r.on(one),undefined)
  // A loaded game starts at time zero again.
  r.update(.1,at(0));assert.equal(asked,3);assert.equal(r.size,1)
  // The owner breaks down.
  const error=console.error
  console.error=()=>{}
  try{r.source('march',()=>{r.claim('march',one,2,6,10,20);throw Error('broken')});r.update(.1,at(.2))}finally{console.error=error}
  assert.equal(r.size,0)
  assert.equal(r.failed.message,'broken')
  r.update(.1,at(.3));assert.equal(r.size,0)
  // The owner is taken off the list.
  r.source('works',()=>r.claim('works',one,-6,6,0,60));r.update(.1,at(.4));assert.equal(r.size,1)
  r.source('works',null);assert.equal(r.size,0)
  // Everything goes when a new game begins.
  r.claim('a',one,0,3,0,9);r.claim('b',two,0,3,0,9);assert.equal(r.size,2)
  r.clear();assert.equal(r.size,0);assert.equal(r.on(one),undefined)
})

test('a claim that is empty, off the street or already over is not one',()=>{
  const r=createReservations()
  r.update(0,at(1))
  assert.equal(r.claim('x',one,2,6,70,90),null)
  assert.equal(r.claim('x',one,2,6,30,30),null)
  assert.equal(r.claim('x',one,6,2,10,30),null)
  assert.equal(r.claim('x',one,2,6,10,30,0,'people',0,1),null)
  assert.equal(r.size,0)
  const later=r.claim('x',one,2,6,-20,300,0,'people',2,4)
  assert.deepEqual([later.from,later.to],[0,60],'cut to the street')
  assert.equal(r.taken(one,0,60,-6,6),null,'not yet')
  r.update(0,at(2.5));assert.equal(r.taken(one,0,60,-6,6),later)
  r.update(0,at(4));assert.equal(r.size,0)
})

test('weaker claims only stop what they are meant to stop',()=>{
  const r=createReservations()
  r.update(0,at(0))
  const v=r.version
  r.claim('march',one,1.2,6.5,20,56,0,'ahead')
  r.claim('march',one,4,6.5,0,60,0,'kerb')
  assert.equal(r.version,v,'no detour round people who are only on their way')
  assert.equal(r.taken(one,0,60,-6,6,0),null)
  assert.equal(r.taken(one,0,60,-6,6).name,'ahead')
  assert.equal(r.taken(one,0,10,-6,6),null)
  assert.equal(r.taken(one,0,10,-6,6,2).name,'kerb')
  assert.equal(r.cost(one),0)
  assert.equal(r.ahead(car(lane(one),4)),null)
  assert.equal(r.crosses(one,30,-7,1),null)
  assert.equal(r.near(30,-3),null)
  // Left of somebody who goes east is north, and z points south.
  assert.equal(r.near(30,-3,0,1).name,'ahead')
  assert.equal(r.near(30,3,0,1),null)
})

test('drivers learn how far off it is, how wide and how fast, in their own direction',()=>{
  const r=createReservations()
  r.update(0,at(0))
  r.claim('march',one,2,6.2,30,44,1.55)
  const q=r.ahead(car(lane(one),10))
  assert.ok(Math.abs(q.gap-18)<1e-9&&q.lo===2&&q.hi===6.2&&q.pace===1.55&&Math.abs(q.far-34)<1e-9)
  // Against it: the same people, on the right now and walking this way.
  const o=r.ahead(car(lane(one,true),4))
  assert.ok(o===q,'one answer object, nothing is made per frame')
  assert.ok(Math.abs(o.gap-10)<1e-9&&o.lo===-6.2&&o.hi===-2&&o.pace===-1.55)
  // From the street before, and over a short link two streets on.
  r.update(0,at(.1));r.release('march')
  r.claim('march',two,2,6.2,0,12)
  assert.ok(Math.abs(r.ahead(car(lane(one),40,lane(two))).gap-18)<1e-9)
  assert.equal(r.ahead(car(lane(one),5,lane(two))),null,'too far off to matter')
  r.release('march')
  r.claim('march',three,-6.2,-2,90,100)
  const far=r.ahead(car(lane(two),2,lane(three,true)))
  assert.ok(Math.abs(far.gap-16)<1e-9&&far.lo===2&&far.hi===6.2)
  assert.ok(r.ahead(car(lane(one),58,lane(two))),'a bus sees round the corner of a short link')
  // Passed.
  r.release('march');r.claim('march',one,2,6.2,10,20)
  assert.ok(r.ahead(car(lane(one),15)).gap<0,'still beside the doors')
  assert.equal(r.ahead(car(lane(one),24)),null)
})

test('a march over a bend is one obstacle, as wide as its widest part',()=>{
  const r=createReservations()
  r.update(0,at(0))
  r.claim('march',one,2,5,50,60,1.5);r.claim('march',two,3,6.3,0,6,1.5)
  const q=r.ahead(car(lane(one),30,lane(two)))
  assert.ok(Math.abs(q.gap-18)<1e-9&&q.lo===2&&q.hi===6.3&&Math.abs(q.far-36)<1e-9)
})

test('the free half decides who still gets past',()=>{
  const r=createReservations(),lanes=street(20,node(8,0,50),node(9,40,50),7)
  r.update(0,at(0))
  r.claim('march',one,2,6.2,0,40);r.claim('march',lanes,-1,2.4,0,30)
  let q=r.room(one)
  assert.ok(q.lo<-6&&q.hi===2)
  q=r.room(one,-1)
  assert.ok(q.lo===-2&&q.hi>6,'on the other side for the other direction')
  assert.equal(r.closed(one,2.6),false)
  assert.equal(r.closed(lanes,1.8),true)
  assert.equal(r.closed(lanes,.6),false,'a bicycle')
  assert.equal(r.cost(one),delay)
  assert.equal(r.cost(two),0)
})

test('nobody on foot steps in front of them, and everybody may step out',()=>{
  const r=createReservations()
  r.update(0,at(0))
  r.claim('march',one,2,6.2,20,34,1.55)
  assert.ok(r.crosses(one,30,-7,1),'from the right, through the middle')
  assert.ok(r.crosses(one,30,7,-1),'from the left')
  assert.ok(r.crosses(one,42,-7,1),'they will be there by then')
  assert.equal(r.crosses(one,16,7,-1),null,'just behind the last one')
  assert.equal(r.crosses(one,57,-7,1),null,'far enough ahead of the first one')
  assert.equal(r.crosses(one,30,4,1),null,'somebody in the middle of it may leave')
  assert.equal(r.crosses(one,30,-1,-1),null,'and walk away from it')
})

test('hundreds of random claims never leave a trace',()=>{
  const r=createReservations(),streets=[one,two,three]
  let seed=7
  const rng=()=>(seed=seed*16807%2147483647)/2147483647
  for(let k=0;k<4000;k++){
    r.update(.03,at(k*.03))
    const owner='o'+Math.floor(rng()*5),edge=streets[Math.floor(rng()*3)],from=rng()*edge.length
    if(rng()<.8)r.claim(owner,edge,-6+rng()*5,rng()*6,from,from+rng()*30,rng()*2-1,['people','ahead','kerb'][Math.floor(rng()*3)])
    else r.release(owner)
    assert.equal(r.size,r.entries.length)
    for(const e of r.entries)assert.ok(e.from>=0&&e.to<=e.edge.length&&e.expires>r.time)
  }
  r.update(.03,at(4000*.03+life))
  assert.equal(r.size,0)
  assert.equal(r.entries.length,0)
})
