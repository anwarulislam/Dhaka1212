// Several short OSM links can represent the middle of a single junction.
// If each link owns a separate stop line a bus can block its own exit.
export function junctions(){
  let groups=new WeakMap()
  const active=new Map()
  function group(node){
    if(groups.has(node))return groups.get(node)
    const nodes=[node]
    for(const p of nodes){
      groups.set(p,nodes)
      for(const e of p.links){
        if(e.length>Math.min(14,e.width*.84))continue
        const q=e.start===p?e.end:e.start
        if(q.links.length>2&&!groups.has(q)&&!nodes.includes(q))nodes.push(q)
      }
    }
    return nodes
  }
  function release(c){
    if(c.box&&active.get(c.box)===c)active.delete(c.box)
    c.box=null
  }
  function limit(c,gate,time){
    const e=c.segment,left=e.l-c.station
    // Retain priority until the rear has actually cleared the last arm.
    if(c.box&&(!c.box.includes(e.a)||c.station>c.l*.5+5)&&!c.box.includes(e.b))release(c)
    if(!c.next||e.b.links.length<3||left>34)return Infinity
    const box=group(e.b)
    if(box.includes(e.a))return Infinity
    // Leave clear the full footprint of the intersecting road, including
    // the opposite carriageway beyond the first node of a divided avenue.
    let depth=5.6
    for(const node of box){
      const toward=(e.b.x-node.x)*e.dx+(e.b.z-node.z)*e.dz
      for(const road of node.links){
        if(Math.abs(e.dx*road.dx+e.dz*road.dz)<.84*road.length)
          depth=Math.max(depth,toward+road.width*.5+.95)
      }
    }
    const setback=Math.min(e.l-1,depth+.5*c.l)
    const space=left-setback
    const other=active.get(box)
    // Give the longest waiting driver a chance to get rolling. Ignore a
    // stale request from a vanished driver, or one held by the constable.
    if(box.next&&(!box.next.active||box.next.segment?.b!==box.approach||time>box.until||
        box.next===c&&gate!==Infinity))box.next=null
    if(other&&other!==c&&other.active&&other.segment&&(other.wait<2.8||time<other.admitted+2.8)){
      const approach=other.segment
      // Two straight streams can cross the junction together. Turners
      // wait at the edge of the wider road, leaving the through path clear.
      const parallel=Math.abs(e.dx*approach.dx+e.dz*approach.dz)>.97
      const straight=(a,b)=>b&&a.dx*b.dx+a.dz*b.dz>.925
      if(parallel&&straight(e,c.next)&&straight(approach,other.next))return Infinity
      if(space< -1.35)return Infinity
      if(space<2.4&&gate===Infinity&&(!box.next||box.next===c||box.next.wait<c.wait-.12)){
        box.next=c;box.approach=e.b;box.until=time+.24
      }
      return Math.max(0,Math.min(space*1.45,Math.sqrt(Math.max(0,9*space))))
    }
    if(space<2.4&&gate===Infinity&&other!==c){
      if(box.next&&box.next!==c&&space>=-1.35)return Math.max(0,space*1.45)
      release(c)
      if(other)release(other)
      box.next=null
      c.admitted=time;c.box=box;active.set(box,c)
    }
    return Infinity
  }
  function clear(){
    for(const c of active.values())c.box=null
    active.clear();groups=new WeakMap()
  }
  return {limit,release,clear}
}

// The compact street graph stores geometry but no one-way tags. Infer a
// divided avenue only where two substantial, parallel, same-named road
// segments run side by side. Keep the other carriageway on the right.
// A separate motorway running over local streets is not a paired lane.
export function carriageways(city){
  const cache=new WeakMap()
  return function direction(edge){
    if(!edge.name||edge.width<13||edge.length<18)return 0
    if(cache.has(edge))return cache.get(edge)
    const x=edge.start.x+edge.dx*.5,z=edge.start.z+edge.dz*.5
    const dx=edge.dx/edge.length,dz=edge.dz/edge.length
    let best=0
    for(const other of city.nearby(x,z,20)){
      if(other===edge||other.name!==edge.name||other.width<13||other.length<18)continue
      if(Math.abs(dx*other.dx+dz*other.dz)<.975*other.length)continue
      const u=other.start.x-x,v=other.start.z-z
      const along=-(u*other.dx+v*other.dz)/other.length,side=u*dz-v*dx
      if(along<0||along>other.length||Math.abs(side)<5||Math.abs(side)>18)continue
      if(!best||Math.abs(side)<Math.abs(best))best=side
    }
    const dir=best?-Math.sign(best):0
    cache.set(edge,dir)
    return dir
  }
}
