import {laneOffset} from './transit-traffic.js'
import real from './one-way.json' with {type:'json'}

// Several short OSM links can represent the middle of a single junction.
// If each link owns a separate stop line a bus can block its own exit.
const stream=6.5                             // seconds for one street
// Where lights decide (`signal`), nobody works it out at the bumper.
export function junctions(signal=()=>null){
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
    if(signal()?.covers(e.b)){release(c);return Infinity}
    const box=group(e.b)
    if(box.includes(e.a))return Infinity
    // Leave clear the full footprint of the intersecting road, including
    // the opposite carriageway beyond the first node of a divided avenue.
    let depth=5.6
    for(const node of box){
      const toward=(e.b.x-node.x)*e.dx+(e.b.z-node.z)*e.dz
      for(const road of node.links){
        const way=(road.start===node?1:-1)/road.length,x=road.dx*way,z=road.dz*way,along=e.dx*x+e.dz*z
        if(Math.abs(along)>=.84)continue
        depth=Math.max(depth,toward+road.width*.5+.95)
        if(along>-.2)continue
        // It comes back beside this street at a sharp angle. Who turns into it
        // from the junction passes close to the bumper of whoever waits here,
        // so the line is further up, where the two streets really part.
        const across=e.dx*z-e.dz*x,side=Math.sign(across),lane=laneOffset(c,e.edge)+(c.shift||0)-side*c.w*.5
        const apart=((e.b.x-node.x)*z-(e.b.z-node.z)*x+lane*along)*side
        depth=Math.max(depth,Math.min(19,(road.width*.5+.4+apart)/Math.abs(across)))
      }
    }
    const setback=Math.min(e.l-1,depth+.5*c.l)
    const space=left-setback
    const other=active.get(box)
    // Who comes up right behind the first one of a street goes along with it,
    // the way a constable waves a stream through. After that it is the turn of
    // whoever has waited longest.
    const follows=box.from===e.edge&&time-box.open<stream&&time>=box.open
    // Give the longest waiting driver a chance to get rolling. Ignore a
    // stale request from a vanished driver, or one held by the constable.
    if(box.next&&(!box.next.active||box.next.segment?.b!==box.approach||time>box.until||
        box.next===c&&gate!==Infinity))box.next=null
    // Somebody who only rocks to and fro in there does not hold it for ever.
    if(other&&other!==c&&other.active&&other.segment&&!follows&&!(other.stuck>6&&time>other.admitted+6)&&(other.wait<2.8||time<other.admitted+2.8)){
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
      if(box.next&&box.next!==c&&space>=-1.35&&!follows)return Math.max(0,space*1.45)
      release(c)
      if(other)release(other)
      box.next=null
      if(!follows){box.from=e.edge;box.open=time}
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
// Round some crossings the tags themselves are known, see one-way.json. They
// come first.
const known=new WeakMap()
function tagged(city){
  let map=known.get(city)
  if(map)return map
  known.set(city,map=new Map())
  const is=(p,x,z)=>p.x===x&&p.z===z
  for(const [x,z,u,v] of real.links)for(const e of city.nearby((x+u)/2,(z+v)/2,4)){
    if(is(e.start,x,z)&&is(e.end,u,v))map.set(e,1)
    else if(is(e.end,x,z)&&is(e.start,u,v))map.set(e,-1)
  }
  return map
}
export function carriageways(city){
  const own=inferred(city),real=tagged(city)
  return edge=>real.get(edge)??own(edge)
}
export function inferred(city){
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

// Round an island everybody drives clockwise, because Dhaka keeps left. The
// map only has the short links of the circle, so walk along them and take the
// sharpest right each time: if that leads back to the start after one full
// turn, it was a circle. 1 when the link runs that way, -1 when it runs
// against it, 0 when it is an ordinary street.
export function circles(city){
  const cache=new Map(),small=e=>e.length<=26&&e.width>=6.5
  function closes(first,reverse){
    const start=reverse?first.end:first.start
    let node=reverse?first.start:first.end,e=first,all=first.length,turn=0
    let dx=(node.x-start.x)/e.length,dz=(node.z-start.z)/e.length
    const fx=dx,fz=dz
    for(let k=0;k<13&&all<210;k++){
      if(node===start)return k>2&&Math.abs(turn+Math.atan2(dx*fz-dz*fx,dx*fx+dz*fz)-2*Math.PI)<.6
      let best=null,sharp=-.35,x=0,z=0
      for(const o of node.links){
        if(o===e||!small(o))continue
        const to=o.start===node?o.end:o.start,u=(to.x-node.x)/o.length,v=(to.z-node.z)/o.length
        const right=Math.atan2(dx*v-dz*u,dx*u+dz*v)
        if(right>sharp&&right<2.2){sharp=right;best=o;x=u;z=v}
      }
      if(!best)return false
      node=best.start===node?best.end:best.start
      e=best;dx=x;dz=z;turn+=sharp;all+=e.length
    }
    return false
  }
  return function circle(edge){
    if(!small(edge))return 0
    let way=cache.get(edge)
    if(way===undefined)cache.set(edge,way=Number(closes(edge,false))-Number(closes(edge,true)))
    return way
  }
}
