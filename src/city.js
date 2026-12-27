import {inArea,island} from './bijoy-plan.js'
import {closestPier} from './metro-corridor.js'
import {assetUrl} from './assets.js'
import {playerRouter} from './navigation-routing.js'
import {createReservations} from './road-reservations.js'
// All game queries, map markers and road meshes use metres in the same
// local projection. See scripts/compile-dhaka.mjs for the OSM data import.
export const places=[
  ['Old Dhaka',817,4870],['Hatirjheel',1575,-164],['Gulshan',1665,-3290],
  ['Dhanmondi',-2630,1410],['Sadarghat',1103,5860],['Farmgate',-1210,274],
  ['Shahbag',-400,2520],['Banani',784,-3376],['Badda',3108,-2696],
  ['Uttara',-745,-12175],['Mirpur',-3659,-5830],['Motijheel',2160,3644],
  ['Tejgaon',-690,-1120],['Mohammadpur',-3745,-409],['Lalbagh',-1565,4666],
  ['Ramna',231,2242],['Kawran Bazar',-627,919],['Paltan',1163,3144],
  ['Bashundhara',3550,-6520],['Airport',411,-9820],['Agargaon',-2450,-1850],
  ['Khilgaon',4100,1400],['Kuril',2000,-6510],['Kamalapur',2700,3350],
  ['Azimpur',-1685,3863],['Cantonment',-750,-6150],['Keraniganj',-1230,6880],
  ['Jatrabari',3540,5070],['Pallabi',-4100,-8380],['Khilkhet',2420,-7910]
].map(([name,x,z],id)=>({name,x,z,id}))
const sqr=(a,b)=>a*a+b*b
function index(items,bounds,unit){
  const map=new Map()
  for(const item of items){
    const [x,z,r,b]=bounds(item)
    for(let j=Math.floor(z/unit);j<=Math.floor(b/unit);j++)
      for(let i=Math.floor(x/unit);i<=Math.floor(r/unit);i++){
        const key=j*10000+i
        if(!map.has(key))map.set(key,[])
        map.get(key).push(item)
      }
  }
  return (x,z,r=0)=>{
    const i=Math.floor((x-r)/unit),j=Math.floor((z-r)/unit)
    const right=Math.floor((x+r)/unit),bottom=Math.floor((z+r)/unit)
    if(i===right&&j===bottom)return map.get(j*10000+i)||[]
    const found=new Set()
    for(let row=j;row<=bottom;row++)for(let col=i;col<=right;col++){
      const list=map.get(row*10000+col)
      if(list)for(const item of list)found.add(item)
    }
    return [...found]
  }
}
export function polygonIndex(polys){
  return index(polys,ps=>{
    let x=Infinity,z=Infinity,r=-Infinity,b=-Infinity
    for(let i=0;i<ps.length;i+=2){x=Math.min(x,ps[i]);z=Math.min(z,ps[i+1]);r=Math.max(r,ps[i]);b=Math.max(b,ps[i+1])}
    return [x,z,r,b]
  },192)
}
function inside(list,x,z){
  for(const ps of list){
    let hit=false
    for(let i=2;i<ps.length;i+=2){
      const a=ps[i-2],b=ps[i-1],c=ps[i],d=ps[i+1]
      if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)hit=!hit
    }
    if(hit)return true
  }
  return false
}
function bbox({start:a,end:b}){return [Math.min(a.x,b.x),Math.min(a.z,b.z),Math.max(a.x,b.x),Math.max(a.z,b.z)]}
export function projection(x,z,edge){
  const {start:a,dx,dz,length}=edge
  const t=Math.min(1,Math.max(0,((x-a.x)*dx+(z-a.z)*dz)/(length*length)))
  const u=a.x+t*dx,v=a.z+t*dz
  return {x:u,z:v,distance:Math.sqrt(sqr(x-u,z-v)),edge,t}
}
export function readCity(data){
  const nodes=[],segments=[],widths=[7,10,13,16,18,17]
  for(let i=0;i<data.nodes.length;i+=2)nodes.push({id:i/2,x:data.nodes[i],z:data.nodes[i+1],links:[]})
  for(let i=0;i<data.edges.length;i+=4){
    const a=nodes[data.edges[i]],b=nodes[data.edges[i+1]],rank=data.edges[i+2]
    const dx=b.x-a.x,dz=b.z-a.z
    const edge={id:i/4,start:a,end:b,dx,dz,length:Math.sqrt(sqr(dx,dz)),width:widths[rank],rank,kind:data.types[rank],name:data.streets[data.edges[i+3]]}
    segments.push(edge);a.links.push(edge);b.links.push(edge)
  }
  const nearby=index(segments,bbox,75),waterAt=polygonIndex(data.water),parkAt=polygonIndex(data.green)
  function nearest(x,z){
    let best=null,d=Infinity
    for(let r=18;r<=36864;r*=2){
      const candidates=r>=2048?segments:nearby(x,z,r)
      for(const edge of candidates){
        const p=projection(x,z,edge)
        if(p.distance<d){d=p.distance;best=p}
      }
      if(d<=r||candidates===segments)break
    }
    return best
  }
  // The middle of a street may be taken by a pier of the metro. Whoever is put
  // down there gets the lane beside it, on the side that has room.
  function standing(a,yaw,r){
    if(surface(a.x,a.z,-r))return a
    const lane=a.edge.width*.258
    for(const side of [1,-1]){
      const x=a.x-side*lane*Math.cos(yaw),z=a.z+side*lane*Math.sin(yaw)
      if(surface(x,z,-r))return {...a,x,z}
    }
    return a
  }
  // Pavement can widen a rideable strip, never the gap through a metro pier.
  function surface(x,z,extra=0,clearance=Math.max(0,-extra)){
    if(closestPier(x,z,1.32+clearance)||island(x,z,clearance))return null
    let best=null,d=Infinity
    for(const edge of nearby(x,z,15)){
      const p=projection(x,z,edge)
      const gap=p.distance-edge.width/2
      if(gap<=extra&&gap<d){best=p;d=gap}
    }
    return best
  }
  function district({x,z}){
    let d=Infinity,name='Dhaka'
    for(const p of places){
      const a=sqr(x-p.x,z-p.z)
      if(a<d){d=a;name=p.name}
    }
    return name
  }
  function spawn(id=0){
    const p=places[id]||places[0]
    if(p.name==='Hatirjheel'){
      const x=889.2,z=-127.55
      return {x,z,yaw:-2.115,name:p.name,edge:nearest(x,z).edge}
    }
    // Frame the first view along a market lane or the metro corridor.
    // Anchor by location and road name, never by a version-specific edge ID.
    if(p.name==='Old Dhaka'||p.name==='Mirpur'){
      const [ax,az,street,dir]=p.name==='Mirpur'
        ?[-3353,-5803,'Begum Rokeya Sharani',-1]:[850,5260,'Tatibazar',-1]
      const target=nearby(ax,az,48).filter(e=>e.name===street&&e.length>60)
        .map(e=>projection(ax,az,e)).sort((a,b)=>a.distance-b.distance)[0]
      if(target){
        const {x,z,edge}=target
        const yaw=Math.atan2(-edge.dx,-edge.dz)+(Math.sign(edge.dz)!==dir?Math.PI:0)
        return {x:x-edge.width*.258*Math.cos(yaw),z:z+edge.width*.258*Math.sin(yaw),yaw,name:p.name,edge}
      }
    }
    let pick,cost=Infinity
    for(const edge of nearby(p.x,p.z,375)){
      const {start:a,end:b,length:l,dx,dz}=edge
      if(l<18)continue
      const x=(a.x+b.x)*.5,z=(a.z+b.z)*.5
      const v=Math.hypot(p.x-x,p.z-z)-Math.min(l,98)*.62-Math.min(3,edge.rank)*69-(edge.name?25:0)
      if(v>=cost)continue
      cost=v
      const yaw=Math.atan2(-dx,-dz)+(dz>0?Math.PI:0),lane=edge.width*.258
      pick={x:x-lane*Math.cos(yaw),z:z+lane*Math.sin(yaw),yaw,name:p.name,edge}
    }
    return pick
  }
  // People who have part of a street to themselves for a while. Empty most of
  // the time, and always empty again soon after they are gone.
  const reservations=createReservations()
  // Some crossings bring their own paint, see bijoy-street.js.
  const city={ownPaint:inArea,data,nodes,segments,nearby,nearest,waterAt,parkAt,district,surface,standing,spawn,reservations,
    isWater:(x,z)=>inside(waterAt(x,z),x,z),isPark:(x,z)=>inside(parkAt(x,z),x,z)}
  // Fixed routes and existing two-argument callers retain their old path.
  let player
  city.route=(from,to,options)=>{
    const mode=options?.mode
    if(mode!=='car'&&mode!=='rickshaw'&&mode!=='foot')return navigate(city,from,to)
    player??=playerRouter(city)
    return player(from,to,mode)
  }
  return city
}
export async function loadCity(){
  const [data,context]=await Promise.all(['streets','context'].map(async name=>{
    const res=await fetch(assetUrl('dhaka/'+name+'.json'))
    if(!res.ok)throw Error('The local Dhaka street data could not be read.')
    return res.json()
  }))
  data.context=context
  return readCity(data)
}

// A* on the linked road network, splitting only the first and last streets.
function navigate(city,from,to){
  const s=city.nearest(from.x,from.z),t=city.nearest(to.x,to.z)
  const point=({x,z})=>({x,z})
  if(s.edge===t.edge)return [point(from),point(s),point(t),point(to)]
  const heap=[],seen=new Map()
  function push(node,cost,parent){
    if(cost>=(seen.get(node)?.cost??Infinity))return
    const item={node,cost,parent,score:cost+Math.hypot(node.x-t.x,node.z-t.z)}
    seen.set(node,item)
    let i=heap.length
    while(i>0){
      const j=(i-1)>>1
      if(heap[j].score<=item.score)break
      heap[i]=heap[j];i=j
    }
    heap[i]=item
  }
  for(const p of [s.edge.start,s.edge.end])push(p,Math.hypot(s.x-p.x,s.z-p.z),null)
  while(heap.length){
    let current=heap[0],last=heap.pop()
    if(heap.length){
      let i=0
      while(true){
        let j=2*i+1
        if(j>=heap.length)break
        if(heap[j+1]?.score<heap[j].score)j++
        if(heap[j].score>=last.score)break
        heap[i]=heap[j];i=j
      }
      heap[i]=last
    }
    const p=current.node
    if(seen.get(p)!==current)continue
    if(p===t.edge.start||p===t.edge.end){
      const path=[point(to),point(t)]
      for(let it=current;it;it=it.parent)path.push(point(it.node))
      return path.concat(point(s),point(from)).reverse()
    }
    for(const e of p.links)if(!city.flooded?.(e)&&!city.strikeBlocked?.(e)&&!city.constructionBlocked?.(e))push(p===e.start?e.end:e.start,current.cost+e.length*(1+Math.max(0,2-e.rank)*.09),current)
  }
  return []
}
