// Part of a street that people are using for a while, such as a march. Whole
// closed streets stay with their owners (floods, drain works, hartals). This
// only knows what moves, and what still leaves room beside it.
//
// A stretch is measured in metres along one street, from its start, and across
// it: 0 is the centre line, positive is the left side of somebody who goes from
// the start to the end. `pace` is how fast it moves that way.
//
// Every stretch ends by itself. Its owner renews it while it is true, so a jump
// in time, a loaded game, a cancelled event or an error can never leave a
// street blocked for longer than `life`.
export const life=1.5
// Metres a driver would rather go round than follow people for a while.
export const delay=140

const {min,max}=Math

export function createReservations(){
  const streets=new Map(),owners=new Map(),sources=new Map(),none=[]
  let size=0,version=0,clock=-Infinity,mark=0
  // One answer object per question. Nothing here is made anew every frame.
  const hit={},span={}

  function drop(e){
    const list=streets.get(e.edge),i=list?.indexOf(e)??-1
    if(i<0)return
    list.splice(i,1)
    if(!list.length)streets.delete(e.edge)
    size--
    if(!e.soft)version++
  }
  // The same owner may hold several stretches of a street under other names.
  function claim(owner,edge,lo,hi,from,to,pace=0,name='people',start=clock,expires=clock+life){
    from=max(0,from);to=min(edge.length,to)
    if(!(to>from)||!(hi>lo)||!(expires>clock))return null
    let mine=owners.get(owner)
    if(!mine)owners.set(owner,mine=[])
    let e=mine.find(v=>v.edge===edge&&v.name===name)
    if(!e)mine.push(e={owner,edge,name,side:[0,0],live:false})
    e.side[0]=lo;e.side[1]=hi;e.from=from;e.to=to;e.pace=pace
    e.start=start;e.expires=expires;e.mark=mark
    // 0: people are here. 1: they are about to come, so nothing new may stop
    // or appear there. 2: only nobody may park at the kerb any more.
    e.soft=name==='ahead'?1:name==='kerb'?2:0
    if(!e.live){
      e.live=true
      const list=streets.get(edge)
      if(list)list.push(e)
      else streets.set(edge,[e])
      size++
      if(!e.soft)version++
    }
    return e
  }
  // Take back what an owner holds: everything, what it did not mention in this
  // round, or what has run out.
  function retire(owner,why){
    const mine=owners.get(owner)
    if(!mine)return
    for(let i=mine.length-1;i>=0;i--){
      const e=mine[i]
      if(why==='unsaid'&&e.mark===mark||why==='expired'&&e.expires>clock)continue
      e.live=false;drop(e);mine.splice(i,1)
    }
    if(!mine.length)owners.delete(owner)
  }
  const release=owner=>retire(owner)
  function clear(){
    for(const owner of [...owners.keys()])release(owner)
    clock=-Infinity
    api.people=none
  }
  // Called once a frame before the drivers think. A source says where its
  // people are now; whatever it no longer mentions is free again at once.
  function update(dt,g,jump=false){
    if(g.time<clock)clear()
    clock=g.time
    for(const [owner,ask] of sources){
      mark++
      // An owner that breaks down must not take the street or the game with it.
      try{ask(dt,g,jump)}catch(error){
        api.failed=error;console.error(error)
        sources.delete(owner);release(owner);api.people=none
        continue
      }
      if(owners.has(owner))retire(owner,'unsaid')
    }
    if(size)for(const owner of owners.keys())retire(owner,'expired')
    if(!size&&api.people.length&&!sources.size)api.people=none
  }
  const live=e=>e.start<=clock&&clock<e.expires
  const on=edge=>size?streets.get(edge):undefined

  // Is somebody's stretch in this rectangle of the street? `soft` is the
  // weakest kind of claim that counts, see claim().
  function taken(edge,from,to,lo,hi,soft=1){
    const list=on(edge)
    if(list)for(const e of list)
      if(live(e)&&e.soft<=soft&&e.to>from&&e.from<to&&e.side[1]>lo&&e.side[0]<hi)return e
    return null
  }
  // The same question for a place on the ground. r widens the stretch.
  function near(x,z,r=0,soft=0){
    if(!size)return null
    for(const [edge,list] of streets)for(const e of list){
      if(!live(e)||e.soft>soft)continue
      const u=x-edge.start.x,v=z-edge.start.z,l=edge.length
      const along=(u*edge.dx+v*edge.dz)/l,side=(u*edge.dz-v*edge.dx)/l
      if(along>e.from-r&&along<e.to+r&&side>e.side[0]-r&&side<e.side[1]+r)return e
    }
    return null
  }
  // Somebody on foot stands `side` metres off the centre line and wants to go
  // across, to the left (way 1) or to the right. Would they walk into a strip
  // that is taken, or into people who will be there by then?
  const stride=1.1
  function crosses(edge,along,side,way){
    const list=on(edge)
    if(list)for(const e of list){
      if(!live(e)||e.soft)continue
      const near=way>0?e.side[0]-side:side-e.side[1],far=way>0?e.side[1]-side:side-e.side[0]
      // Behind them already, or in the middle of it: then out is the way to go.
      if(far<=0||near<-.35)continue
      const a=max(0,near/stride-1.2)*e.pace,b=(far/stride+1.2)*e.pace
      if(along>e.from+min(a,b)-1&&along<e.to+max(a,b)+1)return e
    }
    return null
  }
  // The wider free side of a street, for somebody going `way` (1 or -1), in
  // offsets of that direction. The last metres beside the median are left to
  // the metro piers.
  function room(edge,way=1,kerb=.35){
    let lo=-edge.width*.5+kerb,hi=edge.width*.5-kerb
    const list=on(edge)
    if(list)for(const e of list){
      if(!live(e)||e.soft)continue
      const a=way>0?e.side[0]:-e.side[1],b=way>0?e.side[1]:-e.side[0]
      if(a-lo>=hi-b)hi=min(hi,a)
      else lo=max(lo,b)
    }
    span.lo=lo;span.hi=hi
    return span
  }
  // Nothing that wide can get past, whichever way it goes.
  function closed(edge,width=1.9){
    if(!on(edge))return false
    const r=room(edge)
    return r.hi-r.lo<width+.7
  }
  // Metres of detour that are worth it to miss the people on this street.
  function cost(edge){
    const list=on(edge)
    if(list)for(const e of list)if(live(e)&&!e.soft)return delay
    return 0
  }

  // What a driver finds in front of the bumper, or already beside the doors.
  // `lo` and `hi` are offsets in the direction of this driver.
  function look(lane,base,c,best){
    const list=streets.get(lane.edge)
    if(!list)return best
    const back=lane.a!==lane.edge.start
    for(const e of list){
      if(!live(e)||e.soft)continue
      const near=back?lane.l-e.to:e.from,far=back?lane.l-e.from:e.to
      // Behind the driver's tail it is nobody's business any more.
      if(base+far<-c.l*.5-1.2)continue
      const gap=base+near-c.l*.5,lo=back?-e.side[1]:e.side[0],hi=back?-e.side[0]:e.side[1]
      if(!best||gap<hit.gap){hit.entry=e;hit.gap=gap;hit.pace=back?-e.pace:e.pace;hit.edge=lane.edge}
      // One march over a bend is one obstacle, as wide as its widest part.
      hit.far=best?max(hit.far,base+far):base+far
      hit.lo=best?min(hit.lo,lo):lo;hit.hi=best?max(hit.hi,hi):hi
      best=hit
    }
    return best
  }
  function ahead(c,reach=48){
    if(!size||!c.segment)return null
    let left=c.segment.l-c.station
    let best=look(c.segment,-c.station,c,null)
    const next=c.next
    if(next&&left<reach){
      best=look(next,left,c,best)
      left+=next.l
      // Short links round a roundabout end sooner than a bus can stop. Expect
      // people on any of the streets behind the next one.
      if(!best&&left<min(reach,26))for(const edge of next.b.links){
        if(edge===next.edge||!streets.has(edge))continue
        const start=edge.start===next.b
        far.edge=edge;far.a=next.b;far.b=start?edge.end:edge.start;far.l=edge.length
        best=look(far,left,c,best)
      }
    }
    return best&&hit.gap<reach?hit:null
  }
  const far={}

  const api={claim,release,clear,update,on,taken,near,crosses,room,closed,cost,ahead,
    // Everybody who is walking on the road, for the drivers' own eyes, and the
    // error of an owner that had to be struck off.
    people:none,failed:null,
    source(owner,ask){if(ask)sources.set(owner,ask);else{sources.delete(owner);release(owner)}},
    get size(){return size},
    // Changes when a street is taken or given back, not while people walk.
    get version(){return version},
    get time(){return clock},
    get entries(){return [...streets.values()].flat()}}
  return api
}
