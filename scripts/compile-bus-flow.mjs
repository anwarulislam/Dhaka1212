// The bus lines of compile-bus-lines.mjs run over the same streets both ways.
// Where the map says which carriageway goes where (src/one-way.json), this
// puts both directions on their own side: a line that would run against the
// real traffic gets a new stretch between the last and the first street it
// can keep, past the places where it stops if there is such a way. The way
// back is then a list of its own, "<line>-back".
// Stops on a new stretch move to a kerb of it, away from the lights. Nothing
// else changes. Run it again after compile-bus-lines.mjs.
// node scripts/compile-bus-flow.mjs [folder with src]
import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const root=resolve(process.argv[2]||'.'),load=p=>import(pathToFileURL(root+'/'+p))
const {readCity}=await load('src/city.js'),{lines,busStops}=await load('src/dhaka-lines.js'),{bay}=await load('scripts/bus-bay.mjs')
const {centre}=await load('src/bijoy-plan.js'),{metroStations}=await load('src/metro-corridor.js'),{carriageways}=await load('src/dhaka-junctions.js')
const read=f=>JSON.parse(fs.readFileSync(root+'/src/'+f)),city=readCity(JSON.parse(fs.readFileSync('public/dhaka/streets.json')))
const paths=read('bus-paths.json'),bays=read('bus-bays.json')
const {hypot,min,max,abs,sign}=Math,reach=14

// Only here is the direction of every street known from the map itself.
const area=[-1830,-1080,-880,340],known=carriageways(city)
const inside=p=>p.x>area[0]&&p.x<area[2]&&p.z>area[1]&&p.z<area[3]
const flow=e=>inside(e.start)&&inside(e.end)?known(e):0
const edge=id=>city.segments[abs(id)-1],from=id=>id>0?edge(id).start:edge(id).end,to=id=>id>0?edge(id).end:edge(id).start
const against=id=>(flow(edge(id))||sign(id))!==sign(id)
const rank=[12,2.65,1.38,1.08,1,3]
const price=(before,id)=>{
  const e=edge(id),a=from(id),b=to(id)
  let steering=0
  if(before){
    const p=edge(before),q=from(before)
    const turn=((a.x-q.x)*(b.x-a.x)+(a.z-q.z)*(b.z-a.z))/(p.length*e.length)
    steering=turn<-.74?1100:turn<-.45?510:turn<.06?38:turn<.7?15:0
  }
  return steering+e.length*rank[e.rank]
}
// Where a stop may be. Buses on Rokeya Sarani call at the metro station that
// has the same name as the crossing 600 m further east.
const spots=id=>[busStops[id],...metroStations.filter(m=>m.id===(id==='bijoy'?'bijoy-sarani':''))]
function passes(id,places){
  const a=from(id),b=to(id),l=edge(id).length
  return places.some(p=>{const k=max(0,min(1,((p.x-a.x)*(b.x-a.x)+(p.z-a.z)*(b.z-a.z))/l/l));return hypot(a.x+(b.x-a.x)*k-p.x,a.z+(b.z-a.z)*k-p.z)<170})
}
const visits=(ids,calls)=>{let n=0;for(const id of ids)if(n<calls.length&&passes(id,calls[n]))n++;return n}
// The cheapest way from the end of one street to the start of another, never
// against a known direction, and past `calls` in their order.
function way(first,last,calls){
  const goal=from(last),open=[{id:first,cost:0,n:0}],best=new Set()
  while(open.length){
    open.sort((a,b)=>b.cost-a.cost)
    const p=open.pop()
    if(best.has(p.id*8+p.n))continue
    best.add(p.id*8+p.n)
    if(p.cost>9000)break
    if(to(p.id)===goal&&p.id!==first&&p.n===calls.length){
      const out=[];for(let q=p;q.id!==first;q=q.from)out.unshift(q.id)
      return {ids:out,cost:p.cost+price(p.id,last)}
    }
    for(const e of to(p.id).links){
      const id=(e.start===to(p.id)?1:-1)*(e.id+1)
      if(id===-p.id||against(id)||best.has(id*8+p.n)||id===last)continue
      open.push({id,cost:p.cost+price(p.id,id),from:p,n:p.n+(p.n<calls.length&&passes(id,calls[p.n]))})
    }
  }
  return null
}
const cost=(ids,i,j)=>{let c=0;for(let k=i;k<=j;k++)c+=price(ids[k-1],ids[k]);return c}
function repair(ids,calls){
  const wrong=ids.map((id,i)=>against(id)?i:-1).filter(i=>i>=0)
  if(!wrong.length)return null
  const quick=search(ids,wrong,[])
  return !calls.length||visits(quick.list,calls)===calls.length?quick:search(ids,wrong,calls)||quick
}
function search(ids,wrong,calls){
  const a=wrong[0],b=wrong.at(-1);let best=null
  for(let i=a-1;i>=max(0,a-reach);i--)for(let j=b+1;j<=min(ids.length-1,b+reach);j++){
    if(against(ids[i])||against(ids[j]))continue
    const w=way(ids[i],ids[j],calls);if(!w)continue
    const whole=w.cost-cost(ids,i+1,j)
    if(!best||whole<best.whole-1)best={i,j,whole,ids:w.ids}
  }
  if(!best){if(calls.length)return null;throw Error('No way with the traffic')}
  return {list:[...ids.slice(0,best.i+1),...best.ids,...ids.slice(best.j)],i:best.i,j:best.j,shift:best.ids.length-(best.j-best.i-1),fresh:best.ids.length}
}
function run(ids){
  let at=0
  return ids.map((id,i)=>{const e=edge(id),a=from(id),b=to(id),l=e.length,s={a,edge:e,i,at,l,dx:(b.x-a.x)/l,dz:(b.z-a.z)/l};at+=l;return s})
}
const lights=(x,z)=>hypot(x-centre[0],z-centre[1])
for(const line of lines){
  const key=line.variant,out=paths[key],back=paths[key+'-back']??out.map(id=>-id).reverse()
  for(const [k,ids] of [[0,out],[1,back]]){
    const name=k?key+'-back':key,calls=k?[...line.calls].reverse():line.calls
    const fixed=repair(ids,calls.map(spots).filter(s=>s.some(inside)));if(!fixed)continue
    const {list,i,j,shift,fresh}=fixed,segments=run(list)
    let last=0
    bays[key][k]=bays[key][k].map(([n,s,x,z],c)=>{
      // A stop keeps its place if the line still passes it.
      const same=n<=i?n:n>=j?n+shift:list.indexOf(ids[n])
      if(same>=0){last=segments[same].at+s+40;return [same,s,x,z]}
      // A new kerb on the way up to the lights, or behind them.
      const [first,...others]=spots(calls[c]),next=bays[key][k][c+1]
      const place=[...others,first].find(p=>list.some(id=>passes(id,[p])))||first
      const some=segments.filter(e=>e.i>=i&&e.i<=i+fresh+1&&e.l>30&&lights(e.a.x+e.dx*e.l/2,e.a.z+e.dz*e.l/2)>62&&(!next||e.i<=(next[0]<=i?next[0]:next[0]+shift)))
      const stop=bay(city,some,place,last)
      last=stop.at+40
      console.log(name,calls[c],'moves from',x.toFixed(0),z.toFixed(0),'to',stop.x.toFixed(1),stop.z.toFixed(1),'on',stop.edgeId,stop.segment)
      return [stop.segment,...[stop.station,stop.x,stop.z].map(v=>Number(v.toFixed(4)))]
    })
    paths[name]=list
    if(!k&&!paths[key+'-back'])paths[key+'-back']=back
    console.log(name,'streets',ids.slice(i,j+1).map(v=>v).join(' '),'→',list.slice(i,i+fresh+2).join(' '),'left against the flow:',list.filter(against).length)
  }
}
fs.writeFileSync(root+'/src/bus-paths.json',JSON.stringify(paths)+'\n')
fs.writeFileSync(root+'/src/bus-bays.json',JSON.stringify(bays)+'\n')
