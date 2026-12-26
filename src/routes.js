import {northBank,southBank} from './shoreline.js'
// X/Z ground coordinates. Each edge is a two-way street with left-hand traffic.
export const axes=[-160,-80,0,80,160]
export const edges=[]
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export const routeMetres=path=>path.reduce((sum,p,i)=>sum+(i?dist(p,path[i-1]):0),0)
export const distanceLabel=d=>d>=1000?(d/1000).toFixed(1)+' km':Math.round(d)+' m'
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
export const pt=(x,z)=>({x,z})
export const lerp=(a,b,k)=>a+(b-a)*k
export const delta=(from,to)=>Math.atan2(Math.sin(to-from),Math.cos(to-from))
const nodes=new Map()
function node(x,z){
  const key=[x,z].join('/')
  if(!nodes.has(key))nodes.set(key,{x,z,id:nodes.size})
  return nodes.get(key)
}
function edge(x,z,a,b) {
  const start=node(x,z),end=node(a,b)
  edges.push({start,end,length:dist(start,end),id:edges.length})
}
for(const a of axes)for(let i=0;i<4;i++){
  edge(a,axes[i],a,axes[i+1]);edge(axes[i],a,axes[i+1],a)
}
edge(-80,-160,-80,-240);edge(80,-160,80,-240);edge(-80,-240,80,-240)
edge(0,160,0,340);edge(0,340,160,340);edge(0,340,-160,340)
const gridSize=edges.length
for(const line of [northBank,southBank]){
  for(let i=1;i<line.length;i++){
    const a=line[i-1],b=line[i]
    edge(a.x,a.z,b.x,b.z)
    edges.at(-1).bank=true
  }
}
edge(160,0,362,0)
edges.at(-1).bank=true
export const blocks=[
  {id:edges.find(e=>e.start.x===-80&&e.start.z===0&&e.end.x===0).id,x:-40,z:0,kind:'Hartal'},
  {id:edges.find(e=>e.start.x===80&&e.start.z===0&&e.end.z===80).id,x:80,z:39,kind:'Flood'}
]
export function closest(p){
  let best=Infinity,result
  const scan=p.x<=160?gridSize:edges.length
  for(let i=0;i<scan;i++){
    const e=edges[i],a=e.start,b=e.end
    const dx=b.x-a.x,dz=b.z-a.z
    const t=clamp(((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz),0,1)
    const x=a.x+dx*t,z=a.z+dz*t
    const d=(x-p.x)**2+(z-p.z)**2
    if(d<best){result={x,z,edge:e};best=d}
  }
  return result
}
export function accessible(x,z,r=7.6){
  const p=closest({x,z})
  const width=(z>169&&z<330)?Math.min(r,7.8):r
  if(p.edge.bank)return (x-p.x)**2+(z-p.z)**2<=Math.min(width,9.13)**2
  return Math.abs(x-p.x)<=width&&Math.abs(z-p.z)<=width
}
export function obstructed(x,z,closed,radius=.5){
  return closed.find(b=>b.kind==='Flood'?Math.abs(x-b.x)<8+radius&&Math.abs(z-b.z)<10+radius:Math.abs(x-b.x)<.8+radius&&Math.abs(z-b.z)<8+radius)
}
// Split edges at the player, destination, and any closure. Even a player
// already on a closed street can navigate out from either side.
export function legalWaypoint(point,closed=[]){
  const p=closest(point)
  const block=obstructed(p.x,p.z,closed,1.6)
  if(block?.kind==='Hartal')p.x=block.x+(point.x>block.x?4:-4)
  if(block?.kind==='Flood')p.z=block.z+(point.z>block.z?13:-13)
  return p
}
export function route(from,to,closed=[]){
  if(obstructed(to.x,to.z,closed,1.6))to=legalWaypoint(to,closed)
  const start=closest(from),finish=closest(to),s=nodes.size,f=s+1
  const points=[...nodes.values(),start,finish]
  const adj=points.map(()=>[])
  for(const e of edges){
    const via=[e.start,e.end]
    if(e===start.edge)via.push({...start,id:s})
    if(e===finish.edge)via.push({...finish,id:f})
    via.sort((a,b)=>dist(a,e.start)-dist(b,e.start))
    for(let i=1;i<via.length;i++){
      const a=via[i-1],b=via[i],len=dist(a,b)
      if(closed.some(c=>e.id===c.id&&dist(a,c)+dist(b,c)<=len+.001))continue
      adj[a.id].push([b.id,len]);adj[b.id].push([a.id,len])
    }
  }
  const d=points.map(()=>Infinity),prev=[],seen=new Set()
  d[s]=0
  while(true){
    let best=-1
    for(let i=0;i<d.length;i++)if(!seen.has(i)&&d[i]<Infinity&&(best<0||d[i]<d[best]))best=i
    if(best<0||best===f)break
    seen.add(best)
    for(const [id,len] of adj[best])if(d[best]+len<d[id]){prev[id]=best;d[id]=d[best]+len}
  }
  const out=[to]
  if(d[f]!==Infinity)for(let k=f;k!==undefined;k=prev[k])out.unshift(points[k])
  out.unshift(from)
  return out
}
export function district({x,z}){
  if(x>169&&z<160)return 'Hatirjheel'
  if(z<-182)return 'Gazipur'
  if(z>320)return x>70?'Cox’s Bazar':x< -70?'Sundarbans':'Padma Village'
  if(z>172)return 'Padma Bridge'
  if(z>116)return 'Sadarghat'
  if(z< -36)return x< -40?'Gulshan':x>40?'Mirpur':'Banani'
  if(x>95)return 'Hatirjheel'
  if(x< -110)return 'Farmgate'
  return 'Old Dhaka'
}
