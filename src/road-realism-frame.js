import * as T from 'three'

// The streamed road mesh is a run of flat pieces that overlap at every node:
// one rectangle per street segment, one fan per node. Each piece knows its
// distance from its own centre line and nothing about its neighbours, so a
// shader alone draws gutters across junctions and through dual carriageways.
//
// Read the finished mesh once and describe every vertex in street terms:
//   roadPath  metres across, metres along, segment length, repair seed
//   roadTone  overlay age at each end, the joint between them, kerb table start
//   roadCut   utility trench offsets at each end and where it starts and stops
// The kerb table is a strip of texels per piece, one per metre. It holds the
// distance along the street, in tenths of a metre, to the nearest place where
// another street covers the left kerb (r) or the right kerb (g), or where a
// street or a node fan touches any of the left half (b) or the right half (a).
// Positions, indices, UVs and laneDist stay as they were. All choices hash the
// node's own coordinates, so a street looks the same however it is approached.

const LONG=1e5,NONE=99
const names=['roadPath','roadTone','roadCut']
export const TABLE=256

export function placeHash(x,z,salt=0){
  let h=Math.imul(Math.round(x*4)+salt*7919,0x45d9f3b)^Math.imul(Math.round(z*4)-salt*104729,0x27d4eb2d)
  h=Math.imul(h^(h>>>15),0x2c1b3c6d)
  h=Math.imul(h^(h>>>12),0x297a2d39)
  return ((h^(h>>>15))>>>0)/4294967296
}

// Where a line runs inside a street of the given radius. A street with its
// round ends is convex, so the answer is at most one interval.
export function insideStreet(px,pz,dx,dz,q,radius){
  let from=Infinity,to=-Infinity
  const ex=px-q.x,ez=pz-q.z
  // Rectangle, clipped in the street's own axes.
  let a=-Infinity,b=Infinity
  const ahead=dx*q.ux+dz*q.uz,o=ex*q.ux+ez*q.uz,sideways=dz*q.ux-dx*q.uz,p=ez*q.ux-ex*q.uz
  if(Math.abs(ahead)<1e-9){if(o<0||o>q.l)a=Infinity}
  else{const s=-o/ahead,e=(q.l-o)/ahead;a=Math.min(s,e);b=Math.max(s,e)}
  if(Math.abs(sideways)<1e-9){if(p<-radius||p>radius)a=Infinity}
  else{const s=(-radius-p)/sideways,e=(radius-p)/sideways;a=Math.max(a,Math.min(s,e));b=Math.min(b,Math.max(s,e))}
  if(a<=b){from=a;to=b}
  for(const end of [0,q.l]){
    const ox=ex-q.ux*end,oz=ez-q.uz*end,m=ox*dx+oz*dz,c=ox*ox+oz*oz-radius*radius,k=m*m-c
    if(k<=0)continue
    const root=Math.sqrt(k)
    from=Math.min(from,-m-root);to=Math.max(to,-m+root)
  }
  return from<to?[from,to]:null
}

// Stretches of a line beside the crown that lie inside other streets.
function coveredLine(edge,across,others){
  const x=edge.x-edge.uz*across,z=edge.z+edge.ux*across,list=[]
  for(const q of others){
    const hit=insideStreet(x,z,edge.ux,edge.uz,q,q.w+.36)
    if(hit&&hit[1]>0&&hit[0]<edge.l)list.push(hit)
  }
  return list
}
// The same intervals in order, with touching ones joined.
function joined(list){
  list.sort((a,b)=>a[0]-b[0])
  const out=[]
  for(const [a,b] of list){
    const last=out.at(-1)
    if(last&&a<=last[1]+1)last[1]=Math.max(last[1],b)
    else out.push([a,b])
  }
  return out
}
// The longest stretch between a and b that none of these intervals touch.
function clearRun(a,b,...lists){
  let best=[a,a],cursor=a
  for(const [from,to] of [...lists.flat().sort((p,q)=>p[0]-q[0]),[b,b]]){
    if(Math.min(from,b)-cursor>best[1]-best[0])best=[cursor,Math.min(from,b)]
    cursor=Math.max(cursor,to)
  }
  return best
}
// Intervals are in order, so the first one ahead ends the search.
function gapTo(list,s){
  let d=25.5
  for(let i=0;i<list.length;i++){
    const hit=list[i]
    if(s<hit[0])return Math.min(d,hit[0]-s)
    if(s<=hit[1])return 0
    if(s-hit[1]<d)d=s-hit[1]
  }
  return d
}

export function readStreets(position,lane){
  const edges=[],nodes=[],cells=new Map()
  const x=i=>position.getX(i),z=i=>-position.getY(i)
  const key=(i,j)=>i*1048583+j
  for(let k=0;k+3<position.count;k+=4){
    if(lane.getX(k)!==0||lane.getX(k+1)!==0)continue
    const last=nodes.at(-1)
    if(last&&last.x===x(k)&&last.z===z(k)){last.fans.push(k);continue}
    const node={x:x(k),z:z(k),r:lane.getY(k),fans:[k],links:[]}
    nodes.push(node)
    cells.set(key(Math.floor(node.x),Math.floor(node.z)),[...(cells.get(key(Math.floor(node.x),Math.floor(node.z)))||[]),node])
  }
  // Rounding moves a segment end by about a millimetre, 14 km from the origin.
  const nodeAt=(px,pz)=>{
    let best=null,d=.04
    for(const i of new Set([Math.floor(px-.2),Math.floor(px+.2)]))for(const j of new Set([Math.floor(pz-.2),Math.floor(pz+.2)]))
      for(const n of cells.get(key(i,j))||[]){
        const gap=(n.x-px)**2+(n.z-pz)**2
        if(gap<d){d=gap;best=n}
      }
    return best
  }
  for(let k=0;k+3<position.count;k+=4){
    const w=lane.getX(k+1)
    if(!(w>0)||lane.getX(k)!==-w)continue
    const ax=(x(k)+x(k+1))/2,az=(z(k)+z(k+1))/2,bx=(x(k+2)+x(k+3))/2,bz=(z(k+2)+z(k+3))/2
    const a=nodeAt(ax,az),b=nodeAt(bx,bz),l=Math.hypot(bx-ax,bz-az)
    if(!a||!b||a===b||l<.01)continue
    const edge={k,a,b,w,l,x:a.x,z:a.z,ux:(bx-ax)/l,uz:(bz-az)/l,
      seed:Math.floor(placeHash(a.x+b.x*.5,a.z+b.z*.5,1)*2039),rank:placeHash(a.x-b.x*.5,a.z-b.z*.5,2)}
    edges.push(edge);a.links.push(edge);b.links.push(edge)
  }
  return {edges,nodes}
}

const away=(edge,node)=>edge.a===node?1:-1
// The street that carries on through a node keeps its wear, its trench and its
// far kerb. Everything else meeting there is a side street.
function carryOn(node){
  const list=[...node.links].sort((p,q)=>p.rank-q.rank),wide=Math.max(0,...list.map(e=>e.w))
  let best=null,score=.8
  for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){
    const p=list[i],q=list[j]
    if(p.w!==wide||q.w!==wide)continue
    const s=-(p.ux*q.ux+p.uz*q.uz)*away(p,node)*away(q,node)
    if(s>score){score=s;best=[p,q]}
  }
  return best
}

export function streetFrame(position,lane){
  const {edges,nodes}=readStreets(position,lane)
  for(const n of nodes){
    n.pair=carryOn(n)
    n.next=n.pair?new Map([[n.pair[0],n.pair[1]],[n.pair[1],n.pair[0]]]):new Map()
  }
  for(const e of edges){
    // The two streets ahead and the two behind belong to this same road.
    const own=new Set([e])
    for(const start of [e.a,e.b]){
      let node=start,street=e
      for(let i=0;i<2;i++){
        street=node.next.get(street)
        if(!street||own.has(street))break
        own.add(street);node=street.a===node?street.b:street.a
      }
    }
    const reach=e.w+e.l/2,cx=e.x+e.ux*e.l/2,cz=e.z+e.uz*e.l/2,others=[]
    for(const q of edges){
      const far=reach+q.l/2+q.w+1,dx=q.x+q.ux*q.l/2-cx
      if(dx>far||dx<-far)continue
      const dz=q.z+q.uz*q.l/2-cz
      if(dz<=far&&dz>=-far&&!own.has(q))others.push(q)
    }
    // Index 0 is the negative side of the centre line.
    e.others=others
    const crown=coveredLine(e,0,others),kerbs=[-1,1].map(side=>coveredLine(e,side*e.w,others))
    e.covered=kerbs.map(joined)
    e.crowded=kerbs.map((list,i)=>joined([...crown,...list,...coveredLine(e,(i-.5)*e.w,others)].map(hit=>[...hit])))
    const hidden=e.covered.map(list=>list.reduce((n,[p,q])=>n+Math.min(q,e.l)-Math.max(p,0),0)/e.l)
    e.kerbs=hidden.map(h=>h<.6)
  }
  for(const n of nodes)n.views=n.pair?n.pair.map((e,i)=>({e,flip:(e.a===n)===(i===1)?1:-1})):[]
  // Overlay age. A joint needs room between two fans, so nodes on a short
  // segment share one overlay. Junctions always show the common old surface.
  const root=n=>{while(n.up)n=n.up;return n}
  for(const n of nodes){n.up=null;n.plain=!n.pair||n.links.length>2}
  for(const e of edges){
    const a=root(e.a),b=root(e.b)
    if(!e.kerbs[0]||!e.kerbs[1])a.plain=b.plain=true
    if(a===b||e.l>e.a.r+e.b.r+3)continue
    const [p,q]=placeHash(a.x,a.z,3)<placeHash(b.x,b.z,3)?[a,b]:[b,a]
    q.up=p;p.plain||=q.plain
  }
  for(const n of nodes){
    const p=root(n),h=placeHash(p.x,p.z,4)
    n.tone=p.plain?0:h<.27?-.55-h*1.5:h>.8?(h-.8)*2.4+.3:0
    // Trenches run beside the traffic, nearer a kerb than the crown.
    // On a dual carriageway only the outer side has a kerb to follow.
    const g=placeHash(n.x,n.z,5)
    const [left,right]=[0,1].map(i=>n.views.every(({e,flip})=>e.kerbs[flip>0?i:1-i]))
    const side=left&&right?(g<.5?-1:1):left?-1:right?1:0
    n.trench=n.pair&&n.links.length===2&&placeHash(n.x,n.z,6)<.5?side*n.r*(.3+.34*((g*2)%1)):0
  }
  // No trench where another street is drawn over its line.
  const buried=(e,at)=>coveredLine(e,at,e.others).some(([p,q])=>Math.min(q,e.l-e.b.r)-Math.max(p,e.a.r)>1.4)
  for(const n of nodes)if(n.trench&&n.views.some(({e,flip})=>buried(e,n.trench*flip)))n.trench=0
  for(const e of edges){
    const h=i=>placeHash(e.a.x+e.b.x*.5,e.a.z+e.b.z*.5,i)
    const [lo,hi]=clearRun(e.a.r+.6,e.l-e.b.r-.6,...e.covered.map(l=>l.map(([p,q])=>[p-.6,q+.6])))
    e.joint=e.a.tone===e.b.tone?LONG:hi-lo>.5?lo+(hi-lo)*(e.a.tone===0?h(11)*.35:e.b.tone===0?1-h(11)*.35:h(11)):e.l/2
    const local=n=>{
      if(!n.trench)return 0
      const v=n.views.find(v=>v.e===e)
      return v?n.trench*v.flip:0
    }
    const s=local(e.a),t=local(e.b),room=hi-lo
    // The trench is present before the first figure and after the second. A
    // negative second figure means between the two instead.
    if(s&&t&&s*t>0)e.cut=[s,t,LONG,LONG]
    else if((s||t)&&room>1)e.cut=[s||t,t||s,s?lo+room*(.15+.3*h(12)):-1,t?hi-room*(.15+.3*h(13)):LONG]
    else if(s||t)e.cut=[s||t,t||s,s?Math.max(e.a.r+.3,e.l*.5):-1,t?Math.min(e.l-e.b.r-.3,e.l*.5):LONG]
    else if(room>7&&h(14)<.62){
      // A run dug and filled between two junctions, often on one side only.
      const side=!e.kerbs[0]?1:!e.kerbs[1]?-1:h(15)<.5?-1:1
      const from=lo+room*h(16)*.4,to=hi-room*h(17)*.4,at=side*e.w*(.3+.36*h(18))
      e.cut=buried(e,at)?[NONE,NONE,LONG,LONG]:[at,at,from,-to]
    }else e.cut=[NONE,NONE,LONG,LONG]
  }
  return {edges,nodes}
}

export function frameArrays(position,lane){
  const {edges,nodes}=streetFrame(position,lane)
  const out=Object.fromEntries(names.map(n=>[n,new Float32Array(position.count*4)]))
  const put=(name,i,a,b,c,d)=>{const v=out[name];i*=4;v[i]=a;v[i+1]=b;v[i+2]=c;v[i+3]=d}
  // Two spare texels per strip keep a sample at either end inside its street.
  const room=TABLE*TABLE-8,texels=step=>4+edges.reduce((n,e)=>n+Math.ceil(e.l/step)+3,0)+nodes.reduce((n,p)=>n+(p.pair?Math.ceil(p.r*2/step)+3:0),0)
  let step=1
  while(texels(step)>room)step*=1.5
  const table=new Uint8Array(TABLE*TABLE*4)
  let cursor=4
  // One texel for a point s metres along a street, seen from either direction.
  const write=(i,e,s,flip,fan)=>{
    const a=flip?1:0
    i*=4
    table[i]=gapTo(e.covered[a],s)*10;table[i+1]=gapTo(e.covered[1-a],s)*10
    table[i+2]=Math.min(gapTo(e.crowded[a],s),fan)*10;table[i+3]=Math.min(gapTo(e.crowded[1-a],s),fan)*10
  }
  const streetStrip=e=>{
    const start=cursor,n=Math.ceil(e.l/step)+3
    for(let i=0;i<n;i++){
      const s=Math.min(i*step,e.l)
      write(start+i,e,s,false,Math.max(0,Math.min(s-e.a.r,e.l-s-e.b.r)))
    }
    cursor+=n
    return start
  }
  const fanStrip=node=>{
    const start=cursor,n=Math.ceil(node.r*2/step)+3
    for(let i=0;i<n;i++){
      const q=Math.min(i*step,node.r*2)-node.r,{e,flip}=node.views[q<0?0:1],d=Math.min(e.l,Math.abs(q))
      write(start+i,e,e.a===node?d:e.l-d,flip<0,0)
    }
    cursor+=n
    return start+node.r/step
  }
  for(const e of edges){
    const base=streetStrip(e)
    for(let i=0;i<4;i++){
      const v=e.k+i
      put('roadPath',v,i===1||i===2?e.w:-e.w,i>1?e.l:0,e.l,e.seed)
      put('roadTone',v,e.a.tone,e.b.tone,e.joint,base)
      put('roadCut',v,...e.cut)
    }
  }
  for(const n of nodes){
    const cut=n.trench||NONE
    // Without a street that carries on, point at the empty first texels.
    const base=n.pair?fanStrip(n):1
    for(const k of n.fans)for(let i=0;i<4;i++){
      const v=k+i
      let across=0,along=0
      if(i&&n.pair){
        const ox=position.getX(v)-n.x,oz=-position.getY(v)-n.z
        const [p,q]=n.views.map(({e,flip})=>{
          const u=away(e,n)
          return {ahead:(ox*e.ux+oz*e.uz)*u,side:(oz*e.ux-ox*e.uz)*flip}
        })
        across=p.ahead>q.ahead?p.side:q.side
        along=p.ahead>q.ahead?-p.ahead:q.ahead
      }
      put('roadPath',v,across,along,LONG,-1)
      put('roadTone',v,n.tone,n.tone,LONG,base)
      put('roadCut',v,cut,cut,LONG,LONG)
    }
  }
  return {...out,table,step}
}

export function kerbTable(){
  const texture=new T.DataTexture(new Uint8Array(TABLE*TABLE*4),TABLE,TABLE)
  texture.name='Road frame • distance to covered kerbs'
  return {texture,step:{value:1},geometry:null}
}
// Call before a new road mesh is first drawn. One table serves one road.
export function describeRoad(geometry,kerbs){
  if(kerbs.geometry===geometry)return true
  const {position,laneDist}=geometry.attributes
  if(!position||!laneDist||laneDist.count!==position.count)return false
  const {table,step,...arrays}=frameArrays(position,laneDist)
  for(const name of names)geometry.setAttribute(name,new T.Float32BufferAttribute(arrays[name],4))
  kerbs.texture.image.data.set(table);kerbs.texture.needsUpdate=true
  kerbs.step.value=step;kerbs.geometry=geometry
  return true
}
