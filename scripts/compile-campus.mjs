// Builds the University of Dhaka campus out of open map data and evidence.
//
//   node scripts/compile-campus.mjs          write everything
//   node scripts/compile-campus.mjs --check  only report, write nothing
//
// Reads   tmp/osm/*.pbf (OpenStreetMap tiles, see campus-geometry.mjs)
//         docs/living-dhaka/campus-evidence.json (names, façades, sources)
//         docs/living-dhaka/campus-design.json (walls, trees: our reading)
//         the road graph and the landmark plots of the game itself
// Writes  public/dhaka/overlay/campus.json and parks.json, src/campus-land.js,
//         and, through campus-inventory.mjs, docs/du-campus-inventory.md with
//         docs/living-dhaka/campus-inventory.json and campus-map.svg
//
// The street network stays as it is. Buildings give way to playable roads and
// to the landmark plots, never the other way round, and each cut is listed.
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs'
import * as G from './campus-geometry.mjs'
import {readCity,projection} from '../src/city.js'
import {sitesFor} from '../src/landmarks.js'
import {compileSite} from '../src/landmark-kit.js'
import {sites as own} from '../src/landmark-campus.js'
import {footpathWidth} from '../src/ride-footpaths.js'
import {takeInventory,writeInventory} from './campus-inventory.mjs'
import {plantParks} from './campus-parks.mjs'
import {area,bounds,cut,doorways,edges,flanks,inside,onCampus,pack,toLine,toSegment,treeTrunk} from '../src/campus-plan.js'
import {createPen} from '../src/campus-pen.js'
import {building} from '../src/campus-facades.js'
import {monuments as statues,toron} from '../src/campus-monuments.js'
import {gate as drawGate,halfOf,postOf} from '../src/campus-gates.js'

// The railway says which ground its deck, halls and entrances need.
const {metroGround}=await import('../src/metro-ground.js').catch(()=>({metroGround:()=>false}))
const {abs,atan2,ceil,cos,floor,hypot,max,min,PI,round,sin}=Math
const json=path=>JSON.parse(readFileSync(path,'utf8'))
const check=process.argv.includes('--check')
const evidence=json('docs/living-dhaka/campus-evidence.json')
const design=existsSync('docs/living-dhaka/campus-design.json')?json('docs/living-dhaka/campus-design.json'):{}
const city=readCity(json('public/dhaka/streets.json'))
const box=[-2100,2380,620,4010]
const near=(b,m=0)=>b[2]>box[0]-m&&b[0]<box[2]+m&&b[3]>box[1]-m&&b[1]<box[3]+m
const middle=ps=>G.centroid(ps)
const one=v=>+v.toFixed(1)

// 1. The land. The mapped university relation, the Teacher-Student Centre,
// the central playground and the annexe beside it are separate polygons.
// `land` in the design file adds university houses that stand outside of them.
// `beside` is no campus at all: ground between its parts that everybody walks
// past on the way. It is drawn, or shops would stand there, but not counted.
const parts={204081183:'University of Dhaka',2252342212:'Teacher-Student Centre',2968155402:'Central playground',14784913172:'Annex Area'}
const ground=G.polygons('landuse',{within:box}).filter(s=>parts[s.id]&&s.p.class!=='residential')
const land=[...ground.map(s=>G.tidy(s.rings[0],.3)),...(design.land||[]).map(l=>l.ring)],aside=(design.beside||[]).map(l=>l.ring)
const onLand=(x,z)=>land.some(r=>inside(r,x,z))
const onAny=(x,z)=>onLand(x,z)||aside.some(r=>inside(r,x,z))

// 2. What the game already has there.
const everyPlot=sitesFor(city).filter(s=>!s.remote&&near([s.x-s.radius,s.z-s.radius,s.x+s.radius,s.z+s.radius])).map(s=>{
  const w=s.w/2,d=s.d/2
  return {id:s.id,site:s,ring:[[-w,-d],[w,-d],[w,d],[-w,d]].map(p=>{const q=s.world(p);return [q.x,q.z]})}
})
// Our own sites lie on this ground and share its buildings, walls and trees.
// Everything else on the campus was there first and keeps its plot.
const ours=new Set(own.map(s=>s.id)),plots=everyPlot.filter(p=>!ours.has(p.id)),ownPlots=everyPlot.filter(p=>ours.has(p.id))
const roads=city.segments.filter(e=>near([min(e.start.x,e.end.x),min(e.start.z,e.end.z),max(e.start.x,e.end.x),max(e.start.z,e.end.z)],30))
const kerb=footpathWidth+.12
// Signed room between a point and the nearest pavement. Negative is on it.
const roadGap=(x,z,reach=40)=>{
  let best=Infinity
  for(const e of city.nearby(x,z,reach)){const g=projection(x,z,e).distance-e.width/2-kerb;if(g<best)best=g}
  return best
}
const segmentGap=(ps,a,b)=>{
  let d=Infinity
  for(let i=0,j=ps.length-1;i<ps.length;j=i++){
    if(G.crossing(a,b,ps[j],ps[i]))return 0
    d=min(d,toSegment(...ps[i],a,b).d,toSegment(...a,ps[j],ps[i]).d,toSegment(...b,ps[j],ps[i]).d)
  }
  return inside(ps,...a)?0:d
}
const touches=(p,q)=>p.some(v=>inside(q,...v))||q.some(v=>inside(p,...v))||p.some((a,i)=>q.some((c,j)=>G.crossing(a,p[(i+1)%p.length],c,q[(j+1)%q.length])))

// 3. Structures.
const storeys={4:1,8:2,11:3,15:4,19:5,22:6,26:7,30:8,33:9,37:10,41:11,44:12,48:13,52:14,55:15,59:16,63:17,66:18,70:19,74:20}
const groups=evidence.groups
const structures=G.polygons('building',{within:box}).map(s=>{
  const q=G.squared(s.rings),[x,z]=middle(q.rings[0]),turn=q.turn
  const u=q.rings[0].map(p=>p[0]*cos(turn)+p[1]*sin(turn)),v=q.rings[0].map(p=>p[1]*cos(turn)-p[0]*sin(turn))
  const l=max(...u)-min(...u),w=max(...v)-min(...v)
  return {rings:q.rings,x,z,turn,size:[max(l,w),min(l,w)].map(one),area:q.rings.reduce((n,r,i)=>n+(i?-1:1)*abs(area(r)),0),mapped:storeys[s.p.render_height],height:s.p.render_height,colour:s.p.colour}
}).filter(b=>onAny(b.x,b.z)&&b.area>6)
for(const b of structures)b.beside=!onLand(b.x,b.z)
const covers=(b,x,z)=>inside(b.rings[0],x,z)&&!b.rings.slice(1).some(r=>inside(r,x,z))
const problems=[]
for(const e of evidence.structures){
  const b=structures.filter(b=>covers(b,...e.at)).sort((p,q)=>p.area-q.area)[0]
  if(!b){problems.push(['evidence without a footprint',e.id]);continue}
  if(b.e)problems.push(['two entries for one footprint',b.e.id+' and '+e.id])
  b.e=e
}
let anonymous=0
for(const b of structures){
  if(!b.e){
    const place=b.beside?{g:'beside'}:evidence.places.find(p=>inside(p.ps,b.x,b.z))
    if(!place)problems.push(['no group for a footprint',one(b.x)+', '+one(b.z)])
    b.e={id:(place?.g||'other')+'-'+ ++anonymous,g:place?.g||'other',en:'',bn:'',conf:'low',src:['OSM'],plain:true}
  }
  const e=b.e,group=groups[e.g]
  b.id=e.id;b.group=e.g;b.cluster=group.c;b.access=e.acc||group.acc
  const small=b.area<95
  b.family=e.f||(e.plain&&small?'plain':group.f)
  if(e.lv){b.levels=e.lv;b.known=e.lvBy}
  else if(b.mapped){b.levels=b.mapped;b.known='map'}
  else{
    // Five metres is what the tiles say when nobody mapped the storeys.
    b.levels=['shed','kiosk','platform','stalls'].includes(b.family)||b.area<120?1:2;b.known='guess'
  }
  if(e.plain&&b.levels===1&&b.area>150&&b.size[0]>b.size[1]*2.6)b.family='shed'
  b.confidence=e.conf||'low'
  // Two courts with only a covered walk between them are one court here. The
  // walk is drawn as what it is, open on both sides.
  if(design.joins?.some(j=>j.b===b.id)){
    const [p,q]=b.rings.slice(1)
    let best={d:Infinity}
    p.forEach((a,i)=>{
      const c=p[(i+1)%p.length]
      q.forEach((v,j)=>{const w=q[(j+1)%q.length],d=hypot((a[0]+c[0]-v[0]-w[0])/2,(a[1]+c[1]-v[1]-w[1])/2)+hypot(a[0]-w[0],a[1]-w[1])+hypot(c[0]-v[0],c[1]-v[1]);if(d<best.d)best={d,i,j}})
    })
    const from=(r,i)=>r.map((_,k)=>r[(i+1+k)%r.length])
    b.rings=[b.rings[0],[...from(p,best.i),...from(q,best.j)],...b.rings.slice(3)]
  }
  if(e.site&&!e.dropped){const plot=everyPlot.find(p=>p.id===e.site);if(plot&&!plot.site.contains(b.x,b.z,2))problems.push(['stands outside the plot that should show it',b.id+' '+e.site])}
}

// 4. Give way to the roads of the game and to landmark plots.
const cuts=[]
for(const b of structures){
  if(b.e.site){b.shown=b.e.site;continue}
  let rings=[b.rings[0]]
  const full=abs(area(b.rings[0])),why=[]
  const slice=(side,label)=>{
    const before=rings.reduce((n,r)=>n+abs(area(r)),0)
    const next=rings.flatMap(r=>cut(r,side)),after=next.reduce((n,r)=>n+abs(area(r)),0)
    if(before-after<.4)return
    rings=next
    // Two pieces of one street count once.
    const same=why.find(w=>w[0]===label)
    if(same)same[1]=one(same[1]+before-after);else why.push([label,one(before-after)])
  }
  for(const e of city.nearby(b.x,b.z,b.size[0]*.75+12)){
    const a=[e.start.x,e.start.z],c=[e.end.x,e.end.z],reach=e.width/2+kerb
    if(!rings.length||rings.every(r=>segmentGap(r,a,c)>reach))continue
    const u=e.dx/e.length,v=e.dz/e.length
    const across=(b.x-a[0])*v-(b.z-a[1])*u,s=Math.sign(across)||1
    slice(p=>s*((p[0]-a[0])*v-(p[1]-a[1])*u)-reach,'road '+(e.name||e.kind))
  }
  for(const {id,site} of plots){
    const corners=plots.find(p=>p.id===id).ring
    if(!rings.some(r=>touches(r,corners)))continue
    const w=site.w/2+.35,d=site.d/2+.35
    const u=p=>site.local(p[0],p[1])
    const options=[p=>u(p)[0]-w,p=>-w-u(p)[0],p=>u(p)[1]-d,p=>-d-u(p)[1]]
      .map(side=>[side,rings.flatMap(r=>cut(r,side)).reduce((n,r)=>n+abs(area(r)),0)]).sort((p,q)=>q[1]-p[1])
    slice(options[0][0],'plot '+id)
  }
  rings.sort((p,q)=>abs(area(q))-abs(area(p)))
  const left=rings.length?abs(area(rings[0])):0
  if(why.length){
    cuts.push({b,why,left:left/full})
    const [x0,z0,x1,z1]=rings.length?bounds(rings[0].map(([x,z])=>[x*cos(b.turn)+z*sin(b.turn),z*cos(b.turn)-x*sin(b.turn)])):[0,0,0,0]
    if(left<full*.42||min(x1-x0,z1-z0)<3.2){b.dropped=why.map(w=>w[0]).join(', ');continue}
  }
  b.outline=[why.length?G.tidy(rings[0],.12):b.rings[0],...b.rings.slice(1).filter(r=>r.every(p=>inside(rings[0],...p)))]
  b.cut=why.length?why:null
}

// 5. Lanes and paths. A mapped way that only repeats a street of the game is
// left out, and every other one starts at the edge of the asphalt.
const widths={service:4.2,minor:5.4,driveway:3.2,footway:2,path:2,pedestrian:3.4,corridor:2.4,steps:2.4}
const length=ps=>ps.slice(1).reduce((n,p,i)=>n+hypot(p[0]-ps[i][0],p[1]-ps[i][1]),0)
function thin(ps,e=.22){
  if(ps.length<3)return ps
  let far=0,k=0
  for(let i=1;i<ps.length-1;i++){const d=toSegment(...ps[i],ps[0],ps.at(-1)).d;if(d>far){far=d;k=i}}
  return far<e?[ps[0],ps.at(-1)]:[...thin(ps.slice(0,k+1),e).slice(0,-1),...thin(ps.slice(k),e)]
}
// Walk along a line and keep the stretches that pass the test.
function stretches(ps,keep,step=.5){
  const out=[]
  let run=[]
  const end=()=>{if(run.length>1&&length(run)>1.2)out.push(run);run=[]}
  for(let i=1;i<ps.length;i++){
    const [a,b]=[ps[i-1],ps[i]],l=hypot(b[0]-a[0],b[1]-a[1]),n=max(1,ceil(l/step))
    for(let k=i===1?0:1;k<=n;k++){
      const p=[a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n]
      if(keep(...p,[(b[0]-a[0])/(l||1),(b[1]-a[1])/(l||1)]))run.push(p);else end()
    }
  }
  end()
  return out
}
const names=new Map(G.lines('transportation_name').map(l=>[l,l.p.name]))
const nameOf=ps=>{
  const m=ps[floor(ps.length/2)]
  let best=9,name
  for(const [l,n] of names){const d=toLine(...m,l.ps,false).d;if(d<best&&d<1.2){best=d;name=n}}
  return name
}
const onDeck=(x,z,[u,v])=>city.nearby(x,z,16).some(e=>{
  const q=projection(x,z,e),gap=q.distance-e.width/2
  return gap<.02||gap<2.2&&abs(u*e.dx+v*e.dz)/e.length>.9
})
// The map draws the hall road of Jagannath Hall through the ends of the wings
// beside it. A line may be pushed aside by a few metres, eased at both ends.
const nudge=ps=>{
  for(const {box:[x0,z0,x1,z1],by,fade=10} of design.nudges||[]){
    if(!ps.some((p,i)=>i&&[0,.25,.5,.75,1].some(t=>{const x=ps[i-1][0]+(p[0]-ps[i-1][0])*t,z=ps[i-1][1]+(p[1]-ps[i-1][1])*t;return x>x0&&x<x1&&z>z0&&z<z1})))continue
    const dense=[ps[0]]
    for(let i=1;i<ps.length;i++){const [a,b]=[ps[i-1],ps[i]],n=max(1,ceil(hypot(b[0]-a[0],b[1]-a[1])/3));for(let k=1;k<=n;k++)dense.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n])}
    ps=dense.map(p=>{const q=min(p[0]-x0,x1-p[0],p[1]-z0,z1-p[1])/fade,t=max(0,min(1,q)),k=t*t*(3-2*t);return [p[0]+by[0]*k,p[1]+by[1]*k]})
  }
  return ps
}
const ways=[]
for(const l of G.lines('transportation',{pick:p=>['service','minor','path'].includes(p.class)})){
  if(!l.ps.some(p=>onAny(...p)))continue
  const kind=l.p.class==='path'?l.p.subclass:l.p.service==='driveway'?'driveway':l.p.class
  const w=widths[kind]||2
  for(const run of stretches(nudge(l.ps),(x,z,d)=>!onDeck(x,z,d)&&(onAny(x,z)||land.some(r=>toLine(x,z,r).d<9)))){
    const ps=thin(run)
    if(length(ps)<2)continue
    const m=ps[floor(ps.length/2)],a=ps[floor(ps.length/2)-1]
    ways.push({id:l.id,ps,w,kind,beside:!onLand((m[0]+a[0])/2,(m[1]+a[1])/2)&&aside.some(r=>inside(r,(m[0]+a[0])/2,(m[1]+a[1])/2)),surface:l.p.surface==='unpaved'?'earth':w>2.9&&kind!=='pedestrian'?'lane':kind==='corridor'?'corridor':'walk',name:nameOf(l.ps)})
  }
}
for(const w of ways)if(w.kind==='service'&&w.name)w.w=5.2

// 6. Lawns, fields, gardens and water, as mapped.
const surface={grass:'lawn',grassland:'lawn',garden:'lawn',park:'lawn',flowerbed:'bed',recreation_ground:'lawn',wood:'wood',pitch:'field',playground:'field',garages:'yard'}
const fields=[]
for(const layer of ['landcover','landuse'])for(const s of G.polygons(layer,{within:box})){
  const k=surface[s.p.subclass]||surface[s.p.class],ring=G.tidy(s.rings[0],.2),[x,z]=middle(ring),a=abs(area(ring))
  if(!k||parts[s.id]||!onAny(x,z)||a<25||a>4e4)continue
  if(fields.some(f=>f.k===k&&hypot(f.x-x,f.z-z)<3&&abs(f.a-a)<a*.1))continue
  fields.push({k,ring,x,z,a,id:s.id,beside:!onLand(x,z)})
}
for(const f of design.fields||[]){const [x,z]=middle(f.ring);fields.push({k:f.k,ring:f.ring,x,z,a:abs(area(f.ring)),drawn:true,beside:!onLand(x,z)})}
const ponds=G.polygons('water',{within:box}).map(s=>{
  const ring=G.tidy(s.rings[0],.25),[x,z]=middle(ring)
  return {id:s.id,kind:s.p.class,ring,x,z,a:abs(area(ring)),beside:!onLand(x,z)}
}).filter(p=>onAny(p.x,p.z))

// 7. The ground. Mapped outline and playable streets do not meet by
// themselves: ours are wider, or leave a strip of nobody's land. The campus
// reaches to the pavement wherever less than ten metres lie between.
const drawn=structures.filter(b=>b.outline)
const gx=floor(box[0]),gz=floor(box[1]),nx=ceil(box[2]-gx)+1,nz=ceil(box[3]-gz)+1
const street=new Float32Array(nx*nz).fill(99)
const each=(x0,z0,x1,z1,make)=>{
  for(let j=max(0,floor(z0-gz));j<=min(nz-1,ceil(z1-gz));j++)for(let i=max(0,floor(x0-gx));i<=min(nx-1,ceil(x1-gx));i++)make(gx+i,gz+j,j*nx+i)
}
for(const e of roads){
  const r=e.width/2+kerb+14
  each(min(e.start.x,e.end.x)-r,min(e.start.z,e.end.z)-r,max(e.start.x,e.end.x)+r,max(e.start.z,e.end.z)+r,(x,z,k)=>{
    const g=projection(x,z,e).distance-e.width/2-kerb
    if(g<street[k])street[k]=g
  })
}
function reachOf(rings){
  const inland=new Float32Array(nx*nz).fill(-99),out=new Float32Array(nx*nz)
  for(const ring of rings){
    const away=new Map()
    ring.forEach((a,i)=>{
      const b=ring[(i+1)%ring.length],r=12
      each(min(a[0],b[0])-r,min(a[1],b[1])-r,max(a[0],b[0])+r,max(a[1],b[1])+r,(x,z,k)=>{
        const d=toSegment(x,z,a,b).d
        if(d<r&&d<(away.get(k)??99))away.set(k,d)
      })
    })
    const b=bounds(ring)
    each(b[0]-12,b[1]-12,b[2]+12,b[3]+12,(x,z,k)=>{
      const d=away.get(k),v=inside(ring,x,z)?d??12:-(d??99)
      if(v>inland[k])inland[k]=v
    })
  }
  for(let k=0;k<out.length;k++){
    let v=inland[k]+.6
    if(v<.6&&inland[k]>-10.5&&street[k]>-1&&street[k]<11){
      const x=gx+k%nx,z=gz+floor(k/nx)
      let q={d:99},ring
      for(const r of rings){const p=toLine(x,z,r);if(p.d<q.d){q=p;ring=r}}
      const a=ring[q.i],b=ring[(q.i+1)%ring.length],l=hypot(b[0]-a[0],b[1]-a[1])||1
      if(city.nearby(q.x,q.z,34).some(e=>projection(q.x,q.z,e).distance-e.width/2-kerb<10.5&&abs((b[0]-a[0])*e.dx+(b[1]-a[1])*e.dz)/l/e.length>.86))v=3
    }
    out[k]=min(street[k],v)
  }
  return out
}
// Once for the university alone and once for everything that is drawn.
const campus=reachOf(land),ground2=aside.length?reachOf([...land,...aside]):campus
// Lines of equal height through such a field, found square by square.
function contour(field,level){
  const at=new Map(),segments=[]
  const key=(i,j,s)=>(j*nx+i)*2+s
  for(let j=0;j<nz-1;j++)for(let i=0;i<nx-1;i++){
    const v=[field[j*nx+i],field[j*nx+i+1],field[(j+1)*nx+i+1],field[(j+1)*nx+i]].map(q=>q-level)
    if(v.every(q=>q>0)||v.every(q=>q<=0))continue
    const cross=(a,b)=>v[a]>0!==v[b]>0?v[a]/(v[a]-v[b]):null
    const pts=[]
    const put=(k,x,z)=>{if(!at.has(k))at.set(k,[gx+x,gz+z]);pts.push(k)}
    let t
    if((t=cross(0,1))!==null)put(key(i,j,0),i+t,j)
    if((t=cross(1,2))!==null)put(key(i+1,j,1),i+1,j+t)
    if((t=cross(3,2))!==null)put(key(i,j+1,0),i+t,j+1)
    if((t=cross(0,3))!==null)put(key(i,j,1),i,j+t)
    for(let q=0;q+1<pts.length;q+=2)segments.push([pts[q],pts[q+1]])
  }
  const next=new Map()
  for(const [a,b] of segments)for(const [p,q] of [[a,b],[b,a]]){if(!next.has(p))next.set(p,[]);next.get(p).push(q)}
  const seen=new Set(),out=[]
  for(const begin of next.keys()){
    if(seen.has(begin))continue
    const run=[begin];seen.add(begin)
    for(let v=begin;;){const n=next.get(v).find(q=>!seen.has(q));if(n===undefined)break;seen.add(n);run.push(n);v=n}
    if(run.length>7)out.push(run.map(k=>at.get(k)))
  }
  return out
}
const heightAt=(field,x,z)=>{
  const i=floor(x-gx),j=floor(z-gz),u=x-gx-i,v=z-gz-j,k=j*nx+i
  if(i<0||j<0||i>=nx-1||j>=nz-1)return -99
  return (field[k]*(1-u)+field[k+1]*u)*(1-v)+(field[k+nx]*(1-u)+field[k+nx+1]*u)*v
}
const closed=ps=>[...ps,ps[0]]
const blocksOf=field=>contour(field,0).filter(r=>abs(area(r))>60).map(r=>{
  const ring=thin(closed(r),.14).slice(0,-1),positive=area(ring)>0?ring:[...ring].reverse()
  // A loop with campus on its outside is an island in it.
  const [a,b]=positive,l=hypot(b[0]-a[0],b[1]-a[1])||1,x=(a[0]+b[0])/2-(b[1]-a[1])/l*.5,z=(a[1]+b[1])/2+(b[0]-a[0])/l*.5
  return heightAt(field,x,z)>0?positive:[...positive].reverse()
})
const blocks=blocksOf(ground2),campusBlocks=aside.length?blocksOf(campus):blocks
const islands=blocks.filter(r=>area(r)<0)
if(islands.length)problems.push(['holes in the ground',islands.map(r=>r[0].map(round).join(',')).join(' ')])
const onGround=(x,z)=>heightAt(ground2,x,z)>0
// A neighbour's lane ends where an older site draws the ground itself.
const theirs=(w,x,z)=>w.beside&&plots.some(p=>p.site.contains(x,z,0))
for(const w of ways.splice(0))for(const run of stretches(w.ps,(x,z)=>(onGround(x,z)||heightAt(street,x,z)<.6)&&!theirs(w,x,z),.5)){
  const ps=thin(run,.15)
  if(length(ps)>2)ways.push({...w,ps})
}

// 8. Boundary walls. The map has none, so this is our reading: along the
// campus outline, at the mapped edge of a hall or housing compound, and along
// a few lines set by mapped gates. Everything a way crosses stays open.
const open=(design.open||[]).map(o=>o.ring)
const compounds=G.polygons('landuse',{within:box}).filter(s=>s.p.class==='residential'&&abs(area(s.rings[0]))<9e4&&onLand(...middle(s.rings[0])))
const groupAt=(x,z)=>{
  // The compound of the nearest building decides the kind of wall, also when
  // a landmark site shows that building.
  let best=70,g=null
  for(const b of structures){if(b.dropped)continue;const q=toLine(x,z,b.rings[0]).d;if(q<best){best=q;g=b.group}}
  return g
}
// Houses drawn by our own sites count here as well.
const standing=[...drawn,...structures.filter(b=>ours.has(b.shown))]
const shape=b=>b.outline||b.rings
const inBuilding=(x,z,m)=>standing.some(b=>abs(b.x-x)<b.size[0]+m&&abs(b.z-z)<b.size[0]+m&&(inside(shape(b)[0],x,z)&&!shape(b).slice(1).some(r=>inside(r,x,z)&&toLine(x,z,r).d>m)||toLine(x,z,shape(b)[0]).d<m))
const inPlot=(x,z,m)=>plots.some(p=>p.site.contains(x,z,m))
const inPond=(x,z,m)=>ponds.some(p=>inside(p.ring,x,z)||toLine(x,z,p.ring).d<m)
const wayGap=(x,z)=>{let d=99;for(const w of ways)d=min(d,toLine(x,z,w.ps,false).d-w.w/2);return d}
const corridors=plots.filter(p=>!design.detours?.includes(p.id)).map(({site:s})=>({ps:[[s.entry.x,s.entry.z],[s.road.x,s.road.z]],w:2*(s.access||2.3)}))
const corridorGap=(x,z)=>{let d=99;for(const c of corridors)d=min(d,toSegment(x,z,...c.ps).d-c.w/2);return d}
// First all the lines, then the holes in them.
const outline=contour(campus,.42).filter(r=>abs(area(r))>2600).map(r=>thin(closed(r),.1))
if(aside.length)for(const r of contour(ground2,.42).filter(r=>abs(area(r))>2600))for(const run of stretches(closed(r),(x,z)=>!outline.some(ps=>toLine(x,z,ps,false).d<1.6),.5))if(length(run)>3)outline.push(thin(run,.1))
const beside=(x,z,[u,v],list,m)=>list.some(ps=>{
  const q=toLine(x,z,ps,false)
  if(q.d>m)return false
  const a=ps[q.i],b=ps[q.i+1],l=hypot(b[0]-a[0],b[1]-a[1])||1
  return abs(u*(b[0]-a[0])+v*(b[1]-a[1]))/l>.86
})
const hand=(design.lines||[]).map(l=>l.ps),inner=[]
for(const c of compounds){
  const ring=closed(c.rings[0])
  for(const run of stretches(ring,(x,z,d)=>heightAt(ground2,x,z)>1.6&&!beside(x,z,d,outline,14)&&!beside(x,z,d,hand,5)&&!beside(x,z,d,inner,3.4),.5))inner.push(thin(run,.12))
}
const fences=[...outline,...hand,...inner]
// A mapped gate opens the nearest wall. Most are drawn on the pavement of
// the wider street we have.
const gates=G.points('poi').filter(p=>p.p.subclass==='gate'&&(onLand(p.x,p.z)||land.some(r=>toLine(p.x,p.z,r).d<14))).map(p=>{
  let best={d:Infinity}
  for(const ps of fences){const q=toLine(p.x,p.z,ps,false);if(q.d<best.d)best={...q,ps}}
  return {x:p.x,z:p.z,name:p.p.name||'',at:best.d<11?[best.x,best.z]:null,off:best.d}
})
const walls=[],holes=gates.filter(g=>g.at).map(g=>[...g.at,1.9])
for(const g of design.gates||[])holes.push([...g.at,halfOf({w:4.4,...g})-.12],...g.clear||[])
const clear=(x,z)=>onGround(x,z)&&!open.some(r=>inside(r,x,z))&&!inPlot(x,z,.5)&&!inBuilding(x,z,.35)&&!inPond(x,z,1)&&!metroGround(x,z,.2,city)&&
  wayGap(x,z)>.75&&corridorGap(x,z)>.5&&!holes.some(h=>hypot(h[0]-x,h[1]-z)<h[2])
function wall(ps,style,why){
  for(const run of stretches(ps,clear,.5)){
    const line=thin(run,.12)
    if(length(line)<1.6)continue
    // One style per stretch, from whatever stands behind its middle.
    let from=0
    const pieces=[]
    for(let i=1;i<line.length;i++)if(i===line.length-1||length(line.slice(from,i+1))>38){pieces.push(line.slice(from,i+1));from=i}
    for(const piece of pieces){
      const k=floor((piece.length-1)/2),m=piece[k],n=piece[k+1]||m,g=groupAt((m[0]+n[0])/2,(m[1]+n[1])/2)
      walls.push({ps:piece,b:bounds(piece),style:style||design.styles?.[g]||'wall',group:g,why})
    }
  }
}
function build(){
  walls.length=0
  for(const line of outline)wall(line,null,'outline')
  for(const l of design.lines||[])wall(l.ps,l.style,'gates')
  for(const line of inner)wall(line,null,'compound')
}
build()

// 9. Doors face the nearest way, and a path leads there where none is mapped.
const links=[]
const lines=[...ways.map(w=>({ps:w.ps,h:w.w/2})),...roads.filter(e=>near([min(e.start.x,e.end.x),min(e.start.z,e.end.z),max(e.start.x,e.end.x),max(e.start.z,e.end.z)])).map(e=>({ps:[[e.start.x,e.start.z],[e.end.x,e.end.z]],h:e.width/2,road:true}))]
const wallHit=(a,b)=>walls.some(w=>w.ps.some((p,i)=>i&&G.crossing(a,b,w.ps[i-1],p)))
const blocked=(a,b,self)=>drawn.some(o=>o!==self&&o.outline[0].some((p,i,r)=>G.crossing(a,b,p,r[(i+1)%r.length])))||ponds.some(o=>o.ring.some((p,i,r)=>G.crossing(a,b,p,r[(i+1)%r.length])))
for(const b of drawn){
  if(b.area<45||b.e.door===false||['platform','kiosk','stalls'].includes(b.family))continue
  const ring=area(b.outline[0])>0?b.outline[0]:[...b.outline[0]].reverse()
  let best=null
  for(let i=0;i<ring.length;i++){
    const p=ring[i],q=ring[(i+1)%ring.length],l=hypot(q[0]-p[0],q[1]-p[1])
    if(l<3)continue
    const n=[(q[1]-p[1])/l,-(q[0]-p[0])/l]
    for(const t of l>24?[.5,.3,.7]:[.5]){
      const x=p[0]+(q[0]-p[0])*t,z=p[1]+(q[1]-p[1])*t,ox=x+n[0]*1.7,oz=z+n[1]*1.7
      if(!onGround(ox,oz)||inBuilding(ox,oz,1)||inPond(ox,oz,1)||inPlot(ox,oz,.2)||roadGap(ox,oz)<.3)continue
      const wish=b.e.door&&hypot(b.e.door[0]-x,b.e.door[1]-z)
      for(const w of lines){
        const h=toLine(ox,oz,w.ps,false),d=max(0,h.d-w.h)
        if(d>75)continue
        const ahead=((h.x-ox)*n[0]+(h.z-oz)*n[1])/(h.d||1)
        const cost=wish!==undefined?wish+d*.01:d+(ahead<.3?14*(1-ahead):0)-min(l,30)*.24+(t===.5?0:2.5)+(w.road?9:0)+(wallHit([ox,oz],[h.x,h.z])?22:0)+(blocked([ox,oz],[h.x,h.z],b)?18:0)
        if(!best||cost<best.cost)best={cost,x,z,n,l,to:h,d,w}
      }
    }
  }
  if(!best){problems.push(['no way to a door',b.id]);continue}
  b.door=[best.x,best.z,...best.n,best.l]
  holes.push([best.x+best.n[0]*1.2,best.z+best.n[1]*1.2,1.9])
  const from=[best.x+best.n[0]*.2,best.z+best.n[1]*.2],out=[best.x+best.n[0]*1.7,best.z+best.n[1]*1.7]
  const to=best.to,l=best.d,back=[to.x-(to.x-out[0])*(best.w.h*.8)/(to.d||1),to.z-(to.z-out[1])*(best.w.h*.8)/(to.d||1)]
  if(best.w.road&&!blocked(out,back,b)&&l<34){
    // Only the street serves it, so the wall opens in front of the door.
    for(const w of walls)w.ps.forEach((p,i)=>{const q=i&&G.crossing(out,back,w.ps[i-1],p);if(q)holes.push([q.x,q.z,1.7])})
    const stop=stretches([out,back],(x,z)=>roadGap(x,z)>.1,.3)[0]?.at(-1)||out
    links.push({ps:thin([from,out,stop],.1),w:b.area>400?2.6:1.7,surface:'walk',kind:'link',to:b.id,beside:b.beside});b.street=true;continue
  }
  if(best.w.road||wallHit(out,back)||blocked(out,back,b)){b.apart=true;continue}
  const ps=l>1.2?[from,out,back]:[from,out]
  if(ps.some(p=>inPlot(...p,0)))continue
  links.push({ps:thin(ps,.1),w:b.area>400?2.6:1.7,surface:'walk',kind:'link',to:b.id,beside:b.beside})
}
// A mapped way may lead under a building or into its court. There the ground
// floor gets a passage. A way that ends inside a building is an entrance.
for(const b of drawn){
  b.passes=[]
  const within=(x,z)=>inside(b.outline[0],x,z)&&!b.outline.slice(1).some(r=>inside(r,x,z))
  const add=(ps,w)=>{if(!b.passes.some(p=>toLine(...ps[0],p.ps,false).d<1.5&&toLine(...ps.at(-1),p.ps,false).d<1.5))b.passes.push({ps,w})}
  for(const w of ways){
    if(design.closed?.includes(b.id))break
    if(!w.ps.some((p,i)=>i&&b.outline.some(r=>r.some((q,k)=>G.crossing(w.ps[i-1],p,q,r[(k+1)%r.length])))))continue
    const all=stretches(w.ps,()=>true,.25)[0]||[],on=all.map(p=>within(...p))
    for(let i=0;i<on.length;i++)if(on[i]){
      let j=i;while(j<on.length&&on[j])j++
      const run=thin(all.slice(max(0,i-1),min(all.length,j+1)),.3)
      if(i>0&&j<on.length&&length(run)>1.4&&length(run)<30&&run.length===2){
        add(run,design.wide?.[b.id]||min(3.6,w.w+.4))
        // The passage is the way in, so a door beside it goes, also one that
        // would stand behind a gate tower.
        const beside=['towers','drumtowers'].includes(b.e.look)?7:w.w/2+1.8
        if(b.door&&toLine(b.door[0],b.door[1],run,false).d<beside){b.door=null;b.apart=false;const k=links.findIndex(l=>l.to===b.id);if(k>=0)links.splice(k,1)}
      }
      else if(i>0&&j<on.length&&length(run)>1.4)problems.push(['mapped way through a building stays closed',b.id+' '+run.length+' '+length(run).toFixed(0)+' m'])
      i=j
    }
  }
  for(const p of design.passages||[])if(p.b===b.id)add(p.ps,p.w||3)
  if(b.e.door===false&&!b.passes.length&&b.outline.length>1)problems.push(['a court without a way in',b.id])
}
const passRing=({ps:[a,b],w})=>{const l=hypot(b[0]-a[0],b[1]-a[1])||1,u=(b[0]-a[0])/l,v=(b[1]-a[1])/l,h=w/2;return [[a[0]-v*h-u*.4,a[1]+u*h-v*.4],[b[0]-v*h+u*.4,b[1]+u*h+v*.4],[b[0]+v*h+u*.4,b[1]-u*h+v*.4],[a[0]+v*h-u*.4,a[1]-u*h-v*.4]]}
for(const l of design.paths||[])links.push({ps:l.ps,w:l.w||2.2,surface:l.surface||'walk',kind:'path',beside:!onLand(...l.ps[1])})
build()

// 10. Openings: two posts wherever a way or a mapped gate passes a wall.
const mouths=[]
const outward=(x,z,u,v)=>{
  for(const field of [campus,ground2]){const a=heightAt(field,x-v*2.4,z+u*2.4),b=heightAt(field,x+v*2.4,z-u*2.4);if(max(a,b)>0&&abs(a-b)>.05)return a>b?[v,-u]:[-v,u]}
  return [-v,u]
}
function opening(x,z,w,ps,i,extra){
  // No posts where a house closes the line instead of a wall.
  if(open.some(r=>inside(r,x,z))||inPlot(x,z,.5)||!onGround(x,z)||!extra.style&&inBuilding(x,z,.9))return
  const a=ps[i],b=ps[i+1],l=hypot(b[0]-a[0],b[1]-a[1])||1,u=(b[0]-a[0])/l,v=(b[1]-a[1])/l
  const same=mouths.find(m=>hypot(m.x-x,m.z-z)<4.4)
  if(same){if(w>same.w){same.w=w;same.x=x;same.z=z}Object.assign(same,extra);return}
  // Posts need a wall to hold, at least on one side.
  const n=outward(x,z,u,v)
  mouths.push({x,z,n,w,...extra})
}
for(const ps of fences)ps.forEach((p,i)=>{
  if(!i)return
  for(const w of [...ways,...links])w.ps.forEach((q,k)=>{
    const c=k&&G.crossing(ps[i-1],p,w.ps[k-1],q)
    if(!c)return
    const l=hypot(p[0]-ps[i-1][0],p[1]-ps[i-1][1])||1,m=hypot(q[0]-w.ps[k-1][0],q[1]-w.ps[k-1][1])||1
    const sine=abs((p[0]-ps[i-1][0])*(q[1]-w.ps[k-1][1])-(p[1]-ps[i-1][1])*(q[0]-w.ps[k-1][0]))/l/m
    opening(c.x,c.z,(w.w+1.5)/max(.45,sine),ps,i-1,{lane:w.surface==='lane'||w.surface==='earth'})
  })
})
for(const g of gates)if(g.at)for(const ps of fences){const q=toLine(...g.at,ps,false);if(q.d<.05){opening(...g.at,3.8,ps,q.i,{mapped:true});break}}
for(const g of design.gates||[]){
  let best={d:Infinity}
  for(const ps of fences){const q=toLine(...g.at,ps,false);if(q.d<best.d)best={...q,ps}}
  const m=mouths.find(m=>hypot(m.x-g.at[0],m.z-g.at[1])<7)
  const words={style:g.style,label:g.label,sub:g.sub,en:g.en}
  if(m)Object.assign(m,words,{w:g.w||m.w})
  else if(best.d<6)opening(best.x,best.z,g.w||4.4,best.ps,best.i,{...words,mapped:true})
  else problems.push(['no wall for a gate',g.en])
}
// What the drawings add to the plain outlines: gate towers, porch columns,
// statues, the posts of a covered walk. The pen that draws them in the game
// also tells here where nobody can walk.
const nameBoard=b=>b.e.board??(b.e.plain?'':b.e.bn)??''
// Stalls and kiosks look at the way that passes them, a stand for spectators
// at its playing field.
const counter=b=>{
  let best={d:60}
  if(b.family==='stand'){for(const f of fields)if(f.k==='field'){const q=toLine(b.x,b.z,f.ring,true);if(q.d<best.d)best={d:q.d,x:q.x-b.x,z:q.z-b.z}}}
  else if(['kiosk','stalls'].includes(b.family))for(const w of lines){const q=toLine(b.x,b.z,w.ps,false);if(q.d-w.h<best.d)best={d:q.d-w.h,x:q.x-b.x,z:q.z-b.z}}
  const l=hypot(best.x,best.z)
  return l>.2?[one(best.x/l*10),one(best.z/l*10)].map(round):null
}
for(const b of drawn)b.v=counter(b)
const inGame=b=>({i:b.id,...b.v&&{v:b.v},f:b.family,k:b.e.look,l:b.levels,g:b.group,area:abs(area(b.outline[0])),b:nameBoard(b),
  r:b.outline.map((r,i)=>area(r)>0===!i?r:[...r].reverse()),
  ...b.door&&{d:{x:b.door[0],z:b.door[1],nx:b.door[2],nz:b.door[3],l:b.door[4]}},
  p:b.passes.map(p=>({a:p.ps[0],b:p.ps.at(-1),w:p.w}))})
const points=(evidence.points||[]).map(p=>{const [x,z,yaw]=p.stand||[...p.at,p.yaw||0];return {...p,x,z,yaw}})
const posts=[]
{
  const pen=createPen('shell')
  for(const m of mouths)drawGate(pen,m)
  for(const b of drawn)building(pen,inGame(b))
  for(const m of points)if(m.draw){if(!statues[m.draw])problems.push(['no drawing for a point',m.id]);pen.with(m.x,0,m.z,m.yaw,()=>statues[m.draw]?.(pen,m))}
  for(const m of mouths){const h=postOf(m)/2,yaw=atan2(m.n[0],m.n[1]);for(const s of [-1,1])pen.pen.with(m.x-m.n[1]*s*(m.w/2+h),0,m.z+m.n[0]*s*(m.w/2+h),yaw,()=>pen.block(0,0,2*h,2*h))}
  for(const r of pen.blocks)posts.push({ring:r,b:bounds(r)})
}
const postGap=(x,z)=>{let d=30;for(const p of posts)if(p.b[0]-8<x&&p.b[2]+8>x&&p.b[1]-8<z&&p.b[3]+8>z)d=min(d,inside(p.ring,x,z)?0:toLine(x,z,p.ring).d);return d}
// The kerb along the pavement, lowered where wheels go in.
const kerbs=[]
for(const r of blocks)for(const run of stretches(closed(r),(x,z)=>roadGap(x,z)<.45,.5))kerbs.push(thin(run,.1))

// 11. Trees and lamps. Single trees are not mapped. Rain trees line Fuller
// Road, Nilkhet Road and the lanes in every photograph, so rows go there, and
// the open ground gets looser groups. Interpretation, not a survey.
let seed=1921
const random=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}
const trees=[],lamps=[]
const spots=new Map(),spotKey=(x,z)=>floor(x/16)+','+floor(z/16)
const nearTree=(x,z,m)=>{
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const t of spots.get(floor(x/16)+i+','+(floor(z/16)+j))||[])if(hypot(t.x-x,t.z-z)<m)return true
  return false
}
const buildingGap=(x,z)=>{
  let d=30
  for(const b of standing){if(abs(b.x-x)>b.size[0]*.75+30||abs(b.z-z)>b.size[0]*.75+30)continue;const o=shape(b);if(inside(o[0],x,z)&&!o.slice(1).some(r=>inside(r,x,z)))return -1;for(const r of o)d=min(d,toLine(x,z,r).d)}
  return min(d,postGap(x,z)+.6)
}
const wallGap=(x,z)=>{let d=30;for(const w of walls)if(w.b[0]-8<x&&w.b[2]+8>x&&w.b[1]-8<z&&w.b[3]+8>z)d=min(d,toLine(x,z,w.ps,false).d);return d}
const linkGap=(x,z)=>{let d=99;for(const w of links)d=min(d,toLine(x,z,w.ps,false).d-w.w/2);return d}
const inField=(x,z,ks,m=0)=>fields.some(f=>ks.includes(f.k)&&(inside(f.ring,x,z)||m&&toLine(x,z,f.ring).d<m))
// Older sites lay their lawns as flat slabs with a straight cut. Outside of
// it the game draws a frayed rim of grass wherever open ground follows.
const lawns=plots.flatMap(({site:s})=>{
  const list=[];let depth=0
  compileSite({...s,layout:undefined,build(b){
    const {box,with:into}=b
    b.box=(x,y,z,w,h,d,col,tex,yaw)=>{if(tex==='grass'&&!depth&&!yaw&&y+h<.1&&min(w,d)>8)list.push([x,z,w/2,d/2]);return box(x,y,z,w,h,d,col,tex,yaw)}
    b.with=(...a)=>{depth++;try{return into(...a)}finally{depth--}}
    s.build(b,s)
  }},false)
  return list.map(([x,z,w,d])=>{
    const ring=[[-w,-d],[w,-d],[w,d],[-w,d]].map(([a,b])=>{const p=s.world([x+a,z+b]);return [p.x,p.z]})
    return area(ring)>0?ring:ring.reverse()
  })
})
const rims=[]
for(const ring of lawns){
  // Start in the middle of a side, so that no corner is torn apart.
  const half=[(ring[0][0]+ring[3][0])/2,(ring[0][1]+ring[3][1])/2]
  const open=(x,z,[u,v])=>[.5,1.7].every(o=>{const p=[x+v*o,z-u*o];return onGround(...p)&&!inField(...p,['lawn','bed','wood','field','yard'])&&!lawns.some(r=>inside(r,...p))})
  for(const run of stretches(closed([half,...ring]),open,.5))if(length(run)>2.5)rims.push(thin(run,.05))
}
const keepClear=(design.clear||[]).map(o=>o.ring)
const ghats=design.ghats||[]
// Benches, beds and people of our own plots, in circles a trunk keeps out of.
const things=ownPlots.flatMap(({site:s})=>{
  const {blocks,people}=compileSite({...s,layout:undefined},false),spots=people.map(p=>[p.x,p.z,1.2])
  for(const e of blocks.elements)if(e.y+e.h>.29){
    const long=e.w>=e.d,half=max(e.w,e.d),r=min(e.w,e.d),n=max(1,ceil(half/max(r,.5)))
    for(let i=0;i<n;i++){const t=((i+.5)/n*2-1)*half,[a,b]=long?[t,0]:[0,t];spots.push([e.x+e.c*a+e.s*b,e.z-e.s*a+e.c*b,r+1])}
  }
  return spots.map(([u,v,r])=>{const p=s.world([u,v]);return [p.x,p.z,r]})
})
// Nothing grows in front of a statue, on a gate or where a visitor arrives.
const rooms=[...things,...points.filter(p=>p.draw).map(p=>[p.x+sin(p.yaw)*3,p.z+cos(p.yaw)*3,{smriti:15,sangram:12,toron:15,buddha:7.5,swoparjito:9,jhmemorial:9,hedges:27}[p.draw]||6]),
  ...ownPlots.flatMap(({site:s})=>[[s.entry.x,s.entry.z,3.4],[s.host.x,s.host.z,2],...(s.clear||[]).map(([u,v,r])=>{const p=s.world([u,v]);return [p.x,p.z,r]})]),
  ...mouths.filter(m=>m.style).map(m=>[m.x-m.n[0]*3,m.z-m.n[1]*3,m.w/2+3.4])]
// Whoever is sent to one of our plots walks straight from the street.
const arrivals=ownPlots.map(({site:s})=>[[s.entry.x,s.entry.z],[s.road.x,s.road.z]]),onArrival=(x,z,m)=>arrivals.some(a=>toSegment(x,z,...a).d<m)
// Whoever walks up to a gate or to an opening through a house sees it free.
const openingsThrough=drawn.flatMap(b=>b.passes.map(({ps:[a,c],w})=>{const l=hypot(c[0]-a[0],c[1]-a[1])||1;return {x:(a[0]+c[0])/2,z:(a[1]+c[1])/2,u:(c[0]-a[0])/l,v:(c[1]-a[1])/l,l,w}}))
  .concat(mouths.map(m=>({x:m.x,z:m.z,u:m.n[0],v:m.n[1],l:-6,w:m.w})))
const beforeOpening=(x,z)=>openingsThrough.some(q=>abs((x-q.x)*q.v-(z-q.z)*q.u)<q.w/2+.6&&abs((x-q.x)*q.u+(z-q.z)*q.v)<q.l/2+8)
function room(x,z,way=1,chosen=false){
  if(heightAt(ground2,x,z)<1.1||inPlot(x,z,1.5)||inPond(x,z,1.3)||metroGround(x,z,.6,city)||!chosen&&keepClear.some(r=>inside(r,x,z)))return 0
  if(ghats.some(g=>hypot(g.at[0]-x,g.at[1]-z)<g.w/2+3.5)||!chosen&&rooms.some(r=>hypot(r[0]-x,r[1]-z)<r[2]))return 0
  if(wayGap(x,z)<way||linkGap(x,z)<.8||corridorGap(x,z)<1.4||onArrival(x,z,2)||beforeOpening(x,z)||wallGap(x,z)<.8||mouths.some(m=>hypot(m.x-x,m.z-z)<m.w/2+1.4))return 0
  return buildingGap(x,z)
}
// Kinds: 0 rain tree, 1 mast tree, 2 krishnachura, 3 palm, 4 mahogany,
// 5 shrub, 6 areca palm.
function plant(x,z,kind,gap,way,chosen){
  if(nearTree(x,z,gap))return false
  const r=room(x,z,way,chosen)
  if(r<(kind===6?1.1:kind===1||kind===3?1.9:kind===5?.9:3.1))return false
  const k=kind!==1&&kind!==3&&kind!==5&&kind!==6&&r<4.4?1:kind,size=k===5?.8+random()*.5:k===6?.9+random()*.24:k===1||k===3?.8+random()*.4:min(1.15,.5+r*.09)*(.82+random()*.36)
  const t={x:one(x),z:one(z),k,s:+size.toFixed(2),g:gap}
  trees.push(t)
  const key=spotKey(x,z);if(!spots.has(key))spots.set(key,[])
  spots.get(key).push(t)
  return true
}
const pick=(...of)=>of[floor(random()*of.length)]
// Along a line: a tree every few metres on the given sides.
function row(ps,offset,every,kinds,gap,way=.6){
  let left=every*random()
  for(let i=1;i<ps.length;i++){
    const [a,b]=[ps[i-1],ps[i]],l=hypot(b[0]-a[0],b[1]-a[1]);if(l<.01)continue
    const u=(b[0]-a[0])/l,v=(b[1]-a[1])/l
    let t=left
    for(;t<l;t+=every*(.85+random()*.3)){
      const o=offset+(random()-.5)*.5
      plant(a[0]+u*t+v*o,a[1]+v*t-u*o,pick(...kinds),gap,way)
    }
    left=t-l
  }
}
for(const t of design.trees||[])if(!plant(t[0],t[1],t[2]??0,t[2]===6?1.6:3,.4,true))problems.push(['no room for a chosen tree',t.join(', ')])
for(const {ps,every,kind} of design.rows||[])for(let i=1;i<ps.length;i++){const [a,b]=[ps[i-1],ps[i]],n=max(1,round(hypot(b[0]-a[0],b[1]-a[1])/every));for(let k=i>1?1:0;k<=n;k++)plant(a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n,kind,every*.6,.3,true)}
for(const r of blocks)if(area(r)>2600)row(closed(r).filter(Boolean),-3.1,12.5,[0,0,4,4,2],8)
for(const w of ways)if((w.surface==='lane'||w.kind==='pedestrian')&&length(w.ps)>16)for(const s of [-1,1])row(w.ps,s*(w.w/2+1.9),11.5,[0,4,4,2,1],7.4)
for(const p of ponds)if(p.a>400)row(closed(area(p.ring)>0?p.ring:[...p.ring].reverse()),2.9,8.5,[3,3,1,0],5)
for(const f of fields)if(f.k==='field')row(closed(area(f.ring)>0?f.ring:[...f.ring].reverse()),2.4,12,[1,4,0],7)
for(const f of fields)if(f.k==='wood'){const b=bounds(f.ring);for(let x=b[0];x<b[2];x+=4.6)for(let z=b[1];z<b[3];z+=4.6){const u=x+random()*3.4,v=z+random()*3.4;if(inside(f.ring,u,v))plant(u,v,pick(0,4,4,2,3,5),4.2,1)}}
for(let i=0;i<30000;i++){
  const x=box[0]+random()*(box[2]-box[0]),z=box[1]+random()*(box[3]-box[1])
  if(heightAt(ground2,x,z)<2||inField(x,z,['field','yard'],1))continue
  const lawn=inField(x,z,['lawn','bed'])
  plant(x,z,lawn?pick(0,2,4):pick(0,4,4,2,1,3,5,5),lawn?17:9.5,1.6)
}
for(const w of ways){
  if(w.surface==='earth'||length(w.ps)<14)continue
  let side=1,left=9
  for(let i=1;i<w.ps.length;i++){
    const [a,b]=[w.ps[i-1],w.ps[i]],l=hypot(b[0]-a[0],b[1]-a[1]);if(l<.01)continue
    const u=(b[0]-a[0])/l,v=(b[1]-a[1])/l
    let t=left
    for(;t<l;t+=29){
      for(const s of [side,-side]){
        const o=s*(w.w/2+.65),x=a[0]+u*t+v*o,z=a[1]+v*t-u*o
        if(nearTree(x,z,.9)||lamps.some(q=>hypot(q[0]-x,q[1]-z)<15)||rooms.some(r=>hypot(r[0]-x,r[1]-z)<r[2]*.6)||postGap(x,z)<.9||heightAt(ground2,x,z)<.6||inPlot(x,z,1)||inPond(x,z,.8)||metroGround(x,z,.4,city)||wayGap(x,z)<.35||linkGap(x,z)<.3||corridorGap(x,z)<.4||onArrival(x,z,.8)||beforeOpening(x,z)||buildingGap(x,z)<.7||wallGap(x,z)<.35)continue
        lamps.push([one(x),one(z),+atan2(-v*s,u*s).toFixed(2)]);break
      }
      side=-side
    }
    left=t-l
  }
}

// 12. Can everything really be reached? The ground fills with water from the
// streets, half a metre at a time, with the size of a walking person.
const f2=2,wx=(nx-1)*f2+1,wz=(nz-1)*f2+1,body=.27
let wet,reach
const state=(x,z)=>{const i=round((x-gx)*f2),j=round((z-gz)*f2);return i<0||j<0||i>=wx||j>=wz?0:wet[j*wx+i]}
function flood(){
  wet=new Uint8Array(wx*wz)
  const paint=(b,m,test)=>{
    for(let j=max(0,floor((b[1]-m-gz)*f2));j<=min(wz-1,ceil((b[3]+m-gz)*f2));j++)for(let i=max(0,floor((b[0]-m-gx)*f2));i<=min(wx-1,ceil((b[2]+m-gx)*f2));i++)if(test(gx+i/f2,gz+j/f2))wet[j*wx+i]=2
  }
  for(const b of drawn){
    const passes=b.passes.map(p=>passRing({ps:p.ps,w:p.w-2*body}))
    paint(bounds(b.outline[0]),body,(x,z)=>(inside(b.outline[0],x,z)&&!b.outline.slice(1).some(r=>inside(r,x,z)&&toLine(x,z,r).d>body)||toLine(x,z,b.outline[0]).d<body)&&!passes.some(p=>inside(p,x,z)))
  }
  for(const p of posts)paint(p.b,body,(x,z)=>inside(p.ring,x,z)||toLine(x,z,p.ring).d<body)
  for(const w of walls)paint(w.b,body+.13,(x,z)=>toLine(x,z,w.ps,false).d<body+.13)
  for(const p of ponds)paint(bounds(p.ring),body,(x,z)=>inside(p.ring,x,z)||toLine(x,z,p.ring).d<body)
  for(const t of trees)if(t.k!==5)paint([t.x,t.z,t.x,t.z],body+.4,(x,z)=>hypot(x-t.x,z-t.z)<body+.32)
  const queue=[]
  const visit=(i,j)=>{
    const k=j*wx+i
    if(i<0||j<0||i>=wx||j>=wz||wet[k])return
    const x=gx+i/f2,z=gz+j/f2
    if(heightAt(ground2,x,z)<=0&&heightAt(street,x,z)>0&&!inPlot(x,z,0))return
    wet[k]=1;queue.push(i,j)
  }
  for(const e of roads){const x=(e.start.x+e.end.x)/2,z=(e.start.z+e.end.z)/2;if(x>gx&&z>gz&&x<gx+nx-1&&z<gz+nz-1)visit(round((x-gx)*f2),round((z-gz)*f2))}
  for(let q=0;q<queue.length;q+=2){const i=queue[q],j=queue[q+1];visit(i+1,j);visit(i-1,j);visit(i,j+1);visit(i,j-1)}
  reach={door:[],way:[],plot:[],pocket:[]}
  for(const b of drawn)if(b.door){const [x,z,u,v]=b.door;if(![.8,1.1,1.5].some(d=>state(x+u*d,z+v*d)===1))reach.door.push(b.id)}
  for(const w of [...ways,...links]){let bad=0,n=0;for(const p of stretches(w.ps,()=>true,2)[0]||[]){if(inPlot(...p,.6)||inBuilding(...p,.3))continue;n++;if(state(...p)!==1)bad++}if(bad>1&&bad>n*.12)reach.way.push((w.to||w.kind)+' '+w.ps[0].map(round).join(',')+' '+bad+'/'+n)}
  for(const p of everyPlot){const {entry:e}=p.site;if(onGround(e.x,e.z)&&state(e.x,e.z)!==1)reach.plot.push(p.id)}
  // Ground nobody can get to.
  const seen=new Uint8Array(wet.length)
  for(let j=0;j<wz;j++)for(let i=0;i<wx;i++){
    const k=j*wx+i
    if(wet[k]||seen[k]||heightAt(ground2,gx+i/f2,gz+j/f2)<.6)continue
    const cells=[i,j];seen[k]=1
    let n=0,sx=0,sz=0
    for(let q=0;q<cells.length;q+=2){
      const a=cells[q],b=cells[q+1];n++;sx+=a;sz+=b
      for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){const c=a+u,d=b+v,m=d*wx+c;if(c<0||d<0||c>=wx||d>=wz||wet[m]||seen[m]||heightAt(ground2,gx+c/f2,gz+d/f2)<.6)continue;seen[m]=1;cells.push(c,d)}
    }
    if(n/f2/f2<16)continue
    const x=gx+sx/n/f2,z=gz+sz/n/f2,court=drawn.find(b=>b.outline.slice(1).some(r=>inside(r,x,z)))
    reach.pocket.push({x:round(x),z:round(z),area:round(n/f2/f2),court:court?.id,cells:new Set(Array.from({length:cells.length/2},(_,q)=>cells[2*q+1]*wx+cells[2*q]))})
  }
}
flood()
// A sealed corner behind a wall gets a small door in that wall.
let wickets=0
for(const p of reach.pocket){
  if(p.court)continue
  let best=null
  for(const w of walls)for(let i=1;i<w.ps.length;i++){
    const [a,b]=[w.ps[i-1],w.ps[i]],l=hypot(b[0]-a[0],b[1]-a[1]);if(l<2.6)continue
    const u=(b[0]-a[0])/l,v=(b[1]-a[1])/l
    for(let t=1.2;t<l-1;t+=.5)for(const s of [-1,1]){
      const x=a[0]+u*t,z=a[1]+v*t,on=(d)=>[round((x-v*d*s-gx)*f2),round((z+u*d*s-gz)*f2)]
      const [i1,j1]=on(1),[i2,j2]=on(-1)
      if(p.cells.has(j1*wx+i1)&&wet[j2*wx+i2]===1){const c=abs(t-l/2);if(!best||c<best.c)best={c,x,z}}
    }
  }
  if(best){holes.push([best.x,best.z,1.1]);wickets++}
}
if(wickets){build();flood()}

// 13. What the game needs, as flat lists of whole decimetres.
const flat=ps=>pack(ps),dm=v=>round(v*10)
const surfaces=['lane','walk','earth','corridor'],grounds=['lawn','bed','wood','field','yard']
const sitesHere=new Set(everyPlot.map(p=>p.id))
const looked=src=>(src||[]).some(s=>/photograph/.test(evidence.sources[s]?.kind||''))
const reviewed=new Set(design.reviewed||[])
const monuments=points.map(p=>{
  // A point is modelled when its drawing follows a photograph.
  const made=p.site?sitesHere.has(p.site):!!p.draw,status=!made?'located':reviewed.has(p.id)?'reviewed':p.site||looked(p.src)?'modelled':'blocked out'
  return {...p,status}
})
const forGame={
  about:'University of Dhaka: ground, ways, walls and buildings in decimetres, x east, z south. Made by scripts/compile-campus.mjs. Walls, trees, lamps and doors are interpretation.',
  source:'OpenStreetMap contributors through OpenFreeMap tiles, planet 20261220_080001',licence:'ODbL 1.0',
  surfaces,grounds,
  kerbs:kerbs.map(flat),rims:rims.map(flat),patches:(design.patches||[]).map(p=>flat(p.ring)),
  fields:fields.map(f=>[grounds.indexOf(f.k),flat(f.ring)]),
  ponds:ponds.filter(p=>!inPlot(p.x,p.z,0)).map(p=>{
    const steps=ghats.filter(g=>inside(p.ring,...g.at)||toLine(...g.at,p.ring).d<4).map(g=>[dm(g.at[0]),dm(g.at[1]),dm(g.w),...g.red?[1]:[]])
    return [p.kind==='swimming_pool'||p.a<900&&p.kind!=='pond'?1:0,flat(p.ring),...steps.length?[steps]:[]]
  }),
  // A last 1 marks ways of a neighbour, where no student strolls.
  ways:[...ways,...links].map(w=>[surfaces.indexOf(w.surface),dm(w.w),flat(w.ps),...w.beside?[1]:[]]),
  walls:walls.map(w=>[w.style,flat(w.ps)]),
  mouths:mouths.map(m=>({x:dm(m.x),z:dm(m.z),n:m.n.map(v=>+v.toFixed(3)),w:dm(m.w),...m.lane&&{lane:1},...m.mapped&&{mapped:1},...m.style&&{style:m.style},...m.label&&{label:m.label},...m.sub&&{sub:m.sub},...m.en&&{en:m.en}})),
  trees:trees.flatMap(t=>[dm(t.x),dm(t.z),t.k,round(t.s*100)]),
  lamps:lamps.flatMap(l=>[dm(l[0]),dm(l[1]),round(l[2]*100)]),
  points:monuments.filter(m=>m.draw).map(m=>({id:m.id,x:dm(m.x),z:dm(m.z),...m.yaw&&{yaw:round(m.yaw*100)},draw:m.draw,bn:m.bn})),
  buildings:drawn.map(b=>({i:b.id,f:b.family,...b.e.look&&{k:b.e.look},...b.v&&{v:b.v},l:b.levels,g:b.group,r:b.outline.map(flat),...b.door&&{d:[dm(b.door[0]),dm(b.door[1]),round(b.door[2]*1000),round(b.door[3]*1000),dm(b.door[4])]},...b.passes.length&&{p:b.passes.map(p=>[...flat(p.ps),dm(p.w)])},...nameBoard(b)&&{b:nameBoard(b)}}))
}
// What stands on the plots of landmark-campus.js, as slabs [x, z, width, depth,
// height, yaw] in decimetres and hundredths of a radian. A player inside a
// plot walks by the plan of that site, so it has to know the same walls.
const plans={}
for(const {id,site} of ownPlots){
  // Long walls are cut where they leave the plot. Outside it the walls of the
  // campus count, and the straight way in from the street has to stay free.
  const slabs=[],put=(x,z,w,d,h,yaw)=>{
    const half=max(w,d)/2,[u,v]=w>=d?[cos(yaw),-sin(yaw)]:[sin(yaw),cos(yaw)],a=site.local(x-u*half,z-v*half),b=site.local(x+u*half,z+v*half)
    let from=0,to=1
    for(const [k,edge] of [[0,site.w/2+.4],[1,site.d/2+.4]]){
      const run=b[k]-a[k]
      if(abs(run)<1e-6){if(abs(a[k])>edge)return;continue}
      const t=[(-edge-a[k])/run,(edge-a[k])/run]
      from=max(from,min(...t));to=min(to,max(...t))
    }
    if(to<=from)return
    const m=(from+to-1)*half,l=2*half*(to-from)
    slabs.push([dm(x+u*m),dm(z+v*m),max(1,dm(w>=d?l:w)),max(1,dm(w>=d?d:l)),dm(h),round(atan2(sin(yaw),cos(yaw))*100)])
  }
  for(const b of drawn){
    if(hypot(b.x-site.x,b.z-site.z)>site.radius+b.size[0])continue
    const passes=b.passes.map(p=>({a:p.ps[0],b:p.ps.at(-1),w:p.w})),h=b.levels*3.4
    b.outline.forEach((r,i)=>{
      for(const e of edges(area(r)>0===!i?r:[...r].reverse(),!!i)){
        let from=-e.l/2
        // Half a metre thick, from the wall face inward.
        for(const [p,q] of [...doorways(e,passes),[e.l/2,e.l/2]]){if(p-from>.05){const m=(from+p)/2;put(e.x+e.nz*m-e.nx*.25,e.z-e.nx*m-e.nz*.25,p-from,.5,h,e.yaw)}from=q}
      }
    })
    for(const p of passes){
      const l=hypot(p.b[0]-p.a[0],p.b[1]-p.a[1]),u=(p.b[0]-p.a[0])/l,v=(p.b[1]-p.a[1])/l,yaw=atan2(u,v)
      for(const [s,from,to] of flanks(p,passes)){const t=(from+to)/2,o=s*(p.w/2+.25);put((p.a[0]+p.b[0])/2+u*t+v*o,(p.a[1]+p.b[1])/2+v*t-u*o,.5,to-from,h,yaw)}
    }
  }
  for(const w of walls)for(let i=1;i<w.ps.length;i++){const a=w.ps[i-1],b=w.ps[i],l=hypot(b[0]-a[0],b[1]-a[1]);if(l>.05)put((a[0]+b[0])/2,(a[1]+b[1])/2,l,.28,1.9,atan2(-(b[1]-a[1]),b[0]-a[0]))}
  for(const {ring:[a,b,c]} of posts)put((a[0]+c[0])/2,(a[1]+c[1])/2,hypot(b[0]-a[0],b[1]-a[1]),hypot(c[0]-b[0],c[1]-b[1]),2.7,atan2(-(b[1]-a[1]),b[0]-a[0]))
  for(const p of ponds)if(!inPlot(p.x,p.z,0))for(const e of edges(area(p.ring)>0?p.ring:[...p.ring].reverse()))put(e.x-e.nx*.4,e.z-e.nz*.4,e.l,.8,1,e.yaw)
  for(const t of trees)if(t.k!==5){const q=treeTrunk(t.k);put(t.x,t.z,2*q,2*q,3,0)}
  plans[id]=slabs.flat()
}

// 14. The inventory. Status says what the game shows, not what we wish for.
// A building counts as modelled when its colour, storeys or special parts were
// read from a photograph or a text about this very building.
const special=new Set(['gurdwara','dome','musa','mosque','minaret','temple','portico','open','stand','hip'])
const statusOf=b=>{
  if(b.shown)return sitesHere.has(b.shown)?'modelled':'located'
  if(b.dropped)return 'located'
  const read=looked(b.e.src)||b.known==='measured',made=b.e.look||special.has(b.family)||b.known==='photograph'
  return !(read&&made)?'blocked out':reviewed.has(b.id)?'reviewed':'modelled'
}
for(const id of reviewed){
  const b=structures.find(b=>b.id===id)
  if(!b&&!points.some(p=>p.id===id)||b&&statusOf(b)!=='reviewed')problems.push(['reviewed without being modelled',id])
}
const university=list=>list.filter(v=>!v.beside),neighbours=structures.filter(b=>b.beside)
const inventory=takeInventory({evidence,groups,structures:university(structures),walls,links,statusOf})
// Nothing of ours may stand on railway ground, except what crosses the road.
for(const b of drawn)if(b.outline[0].some(p=>metroGround(...p,0,city)))problems.push(['stands on railway ground',b.id])
for(const m of points)if(m.draw&&metroGround(m.x,m.z,2.6,city))problems.push(['stands on railway ground',m.id])
const parks=plantParks(city,{metroGround,onCampus}),parksText='{\n"about":'+JSON.stringify('Trees and paths of two parks in decimetres, x east, z south. Made by scripts/campus-parks.mjs. Paths of Ramna Park © OpenStreetMap contributors, ODbL 1.0. Every tree and the walks of Chandrima Udyan are interpretation.')+',\n"parks":[\n'+parks.map(p=>JSON.stringify(p)).join(',\n')+'\n]\n}\n'
if(!check){
  mkdirSync('public/dhaka/overlay',{recursive:true})
  // One item a line, so a change of the map stays readable in a diff.
  const text='{\n'+Object.entries(forGame).map(([k,v])=>JSON.stringify(k)+':'+(Array.isArray(v)&&typeof v[0]==='object'?'[\n'+v.map(x=>JSON.stringify(x)).join(',\n')+'\n]':JSON.stringify(v))).join(',\n')+'\n}\n'
  JSON.parse(text);writeFileSync('public/dhaka/overlay/campus.json',text)
  // Its outer piers stand on the pavement, so the street leaves them free too.
  const arch=points.find(p=>p.draw==='toron'),span=arch?[[0,2*toron.pier],[1,toron.half-toron.axis-toron.r],[-1,toron.half-toron.axis-toron.r]].map(([side,w])=>{
    const u=side*(toron.half-w/2);return [arch.x+cos(arch.yaw)*u,arch.z-sin(arch.yaw)*u,w,toron.deep,arch.yaw]
  }):[]
  writeFileSync('src/campus-land.js',`// Made by scripts/compile-campus.mjs from open map data. Do not edit by hand.
// The ground of the University of Dhaka between the pavements of the game, in
// decimetres. Map data © OpenStreetMap contributors, ODbL 1.0.
export const land=[
${blocks.map(r=>'  '+JSON.stringify(flat(r))).join(',\n')}
]
// The pavement in front of a gate, x, z and radius. Stalls and lamps of the
// street leave it free.
export const fronts=[
${mouths.filter(m=>m.style||m.mapped||m.lane).map(m=>{let t=0;while(t<6&&heightAt(ground2,m.x+m.n[0]*t,m.z+m.n[1]*t)>0)t+=.2;return '  '+JSON.stringify([dm(m.x+m.n[0]*(t+1.4)),dm(m.z+m.n[1]*(t+1.4)),dm(min(3.6,m.w/2)+.4)])}).concat(span.slice(1).map(([x,z])=>'  '+JSON.stringify([dm(x),dm(z),26]))).join(',\n')}
]
// Piers of the arch over Nilkhet Road: x, z, width, depth in metres and yaw.
// No vehicle drives through them.
export const piers=[${span.map(v=>JSON.stringify(v.map(q=>+q.toFixed(3)))).join(',')}]
// Walls, posts, trunks and banks on the plots of landmark-campus.js, six
// numbers each: x, z, width, depth, height in decimetres, yaw in 1/100 rad.
export const plans={
${Object.entries(plans).map(([k,v])=>'  '+k+':'+JSON.stringify(v)).join(',\n')}
}
`)
  console.log('campus.json',(text.length/1024).toFixed(0)+' KB')
  // Two parks nearby get their trees from here too, in a file of their own.
  writeFileSync('public/dhaka/overlay/parks.json',parksText)
  const totals=writeInventory({evidence,design,inventory,structures:university(structures),neighbours,points:monuments,ways:university(ways),links:university(links),walls,gates,mouths,fields:university(fields),ponds:university(ponds),trees,lamps,cuts:cuts.filter(c=>!c.b.beside),problems,reach,land,blocks:campusBlocks,all:blocks,ours,plots,ownPlots,roads})
  console.table(Object.fromEntries(totals.map(t=>[t.id,{buildings:t.buildings,named:t.named,points:t.points,unlocated:t.unlocated,located:t.located,'blocked out':t['blocked out'],modelled:t.modelled,reviewed:t.reviewed}])))
}
console.log('blocks',blocks.length,'points',blocks.reduce((n,r)=>n+r.length,0),'area',round(blocks.reduce((n,r)=>n+area(r),0)),'mapped land',round(land.reduce((n,r)=>n+abs(area(r)),0)))
console.log('structures',structures.length,'drawn',drawn.length,'ways',ways.length,'walls',walls.length,round(walls.reduce((n,w)=>n+length(w.ps),0))+' m','links',links.length,'gates',gates.length,'placed',gates.filter(g=>g.at).length,'mouths',mouths.length,'kerbs',kerbs.length,'lawn rims',rims.length,round(rims.reduce((n,r)=>n+length(r),0))+' m')
console.log('trees',trees.length,[0,1,2,3,4,5,6].map(k=>trees.filter(t=>t.k===k).length).join('/'),'lamps',lamps.length,'wickets',wickets)
for(const p of parks)console.log(p.name,p.ha,'ha',p.trees.length/4,'trees',p.ways.length,'ways')
console.log('passages',drawn.flatMap(b=>b.passes.map(p=>b.id+' '+p.ps.flat().map(round).join(',')+' w'+p.w.toFixed(1))).join(' | '))
console.log(problems.map(p=>p.join(': ')).join('\n'))
console.log('unreached doors',reach.door.join(' '));console.log('unreached ways',reach.way.join(' | '));console.log('unreached plots',reach.plot.join(' '));console.log('pockets',reach.pocket.map(p=>p.x+','+p.z+' '+p.area+(p.court?' court of '+p.court:'')).join(' | '))
export {structures,ways,links,walls,trees,lamps,fields,ponds,land,blocks,mouths,kerbs,plots,roads,city,roadGap,onLand,design,gates as doors}
