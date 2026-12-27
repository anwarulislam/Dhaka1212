// Fit MRT Line 6 to the cached map tiles and write src/metro-track.json.
//   node scripts/compile-dhaka-overlays.mjs [report.md]
// Reads tmp/osm/*.pbf (see compile-dhaka.mjs) and public/dhaka/streets.json,
// and changes neither. The same input always gives the same file.
// Map data: OpenFreeMap / OpenMapTiles, © OpenStreetMap contributors, ODbL 1.0.
import {existsSync,readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {VectorTile} from '@mapbox/vector-tile'
import {PbfReader} from 'pbf'
import {beside,clamp,lerp,measure,profile,project,railway,resample} from '../src/metro-geometry.js'
import {box,entry,flight,floorUnder,landingAt} from '../src/metro-plan.js'
import {lanes,leap} from './metro-lanes.mjs'

const root=new URL('../',import.meta.url),tiles=new URL('tmp/osm/',root),target=new URL('src/metro-track.json',root)
const φ=23.76*Math.PI/180,scale=40075016.686*Math.cos(φ)/16384
const x0=(90.4+180)*16384/360,z0=(1-Math.asinh(Math.tan(φ))/Math.PI)*8192
const hypot=Math.hypot,round=(n,d=2)=>+n.toFixed(d)
const step=10

// Every bridge rail of the metro, in game metres. Tiles overlap by a few
// metres, so a piece can come twice. The fit is not biased by an exact copy.
export function readTiles(){
  const rails=[],points=[]
  for(const file of readdirSync(tiles).filter(f=>/^1230[3-7]-70[67]\d\.pbf$/.test(f)).sort()){
    const [tx,ty]=file.slice(0,-4).split('-').map(Number)
    const layers=new VectorTile(new PbfReader(readFileSync(new URL(file,tiles)))).layers
    const at=v=>[(tx+v.x/4096-x0)*scale,(ty+v.y/4096-z0)*scale]
    for(let i=0;i<(layers.transportation?.length||0);i++){
      const f=layers.transportation.feature(i),p=f.properties
      if(p.subclass!=='subway'||p.brunnel!=='bridge'||p.service)continue
      for(const line of f.loadGeometry())rails.push({file,layer:p.layer,line:line.map(at)})
    }
    for(let i=0;i<(layers.poi?.length||0);i++){
      const f=layers.poi.feature(i),p=f.properties
      if(p.subclass!=='subway'&&p.subclass!=='subway_entrance')continue
      const [x,z]=at(f.loadGeometry()[0][0])
      points.push({x,z,entrance:p.subclass==='subway_entrance',name:p['name:en']||p.name_en||''})
    }
  }
  // The same point comes from every tile that shows it.
  return {rails,points:points.filter((p,i)=>!points.slice(0,i).some(q=>q.entrance===p.entrance&&hypot(p.x-q.x,p.z-q.z)<1.5))}
}
// The two running tracks, north to south. Left out: the link and the
// crossovers to the depot at Diabari, and the Kamalapur extension, which was
// still being built in December 2026. Neither carries passengers.
const depot=l=>l.some(p=>p[1]<-12960)||l.every(p=>p[1]<-12300)
const extension=l=>l.some(p=>p[0]>2100)
export function tracks(rails){
  const down=[],up=[]
  for(const {line} of rails){
    if(depot(line)||extension(line))continue
    const south=line.at(-1)[1]>line[0][1]
    ;(south?down:up).push(south?line:[...line].reverse())
  }
  return [chain(down),chain(up)]
}
// Join pieces in order. The part of the next tile that repeats the last
// metres of this one is cut where it passes the end of the line so far.
function chain(pieces){
  pieces.sort((a,b)=>a[0][1]-b[0][1])
  const out=[...pieces[0]]
  for(const piece of pieces.slice(1)){
    const [x,z]=out.at(-1),[a,b]=out.at(-2),l=hypot(x-a,z-b),dx=(x-a)/l,dz=(z-b)/l
    for(const p of piece)if((p[0]-x)*dx+(p[1]-z)*dz>1)out.push(p)
  }
  return out
}
// One line in the middle of both. Tile coordinates are rounded to 0.55 m and
// curves are drawn as chords, so a Gaussian of 14 m rounds the corners off.
export function centreline([down,up]){
  const a=resample(down,2),atUp=measure(up)
  let line=a.map(([x,z])=>{const p=project(up,atUp,x,z);return p.d<14?[(x+p.x)/2,(z+p.z)/2]:[x,z]})
  for(let pass=0;pass<2;pass++)line=smooth(line,5)
  return resample(line,step)
}
function smooth(line,σ){
  const r=Math.ceil(σ*3),w=Array.from({length:r+1},(_,i)=>Math.exp(-i*i/(2*σ*σ)))
  return line.map((p,i)=>{
    // The window shrinks at both ends, which keeps the end points in place.
    const k=Math.min(r,i,line.length-1-i);let x=0,z=0,sum=0
    for(let j=-k;j<=k;j++){const v=w[Math.abs(j)];x+=line[i+j][0]*v;z+=line[i+j][1]*v;sum+=v}
    return [x/sum,z/sum]
  })
}
// Straight track through every platform. A least-squares line replaces 124 m
// at each stop and eases back into the fitted curve over the next 90 m.
export function straighten(rail,stops){
  const line=rail.line.map(p=>[...p]),report=[]
  for(const s of stops){
    const pts=[]
    for(let d=-62;d<=62;d+=2)pts.push(rail.place(s.at+d))
    const cx=pts.reduce((n,p)=>n+p.x,0)/pts.length,cz=pts.reduce((n,p)=>n+p.z,0)/pts.length
    let xx=0,xz=0,zz=0
    for(const p of pts){xx+=(p.x-cx)**2;xz+=(p.x-cx)*(p.z-cz);zz+=(p.z-cz)**2}
    const a=.5*Math.atan2(2*xz,xx-zz),dx=Math.cos(a),dz=Math.sin(a)
    report.push({...s,bend:Math.max(...pts.map(p=>Math.abs((p.x-cx)*dz-(p.z-cz)*dx)))})
    line.forEach((p,i)=>{
      const d=Math.abs(i*rail.length/(line.length-1)-s.at)
      if(d>152)return
      const k=(p[0]-cx)*dx+(p[1]-cz)*dz,t=clamp((d-62)/90,0,1),w=1-t*t*(3-2*t)
      p[0]=lerp(p[0],cx+dx*k,w);p[1]=lerp(p[1],cz+dz*k,w)
    })
  }
  return {line,report}
}

// How a pier of radius r at (x,z) sits in the street. 'lane' would stand in
// the way of traffic. 'verge' takes the outer strip of a carriageway, beyond
// its driving line and the widest bus, and 'centre' parts the two flows of an
// undivided street. The game decides at run time which carriageways are
// one-way, so both driving lines of every road have to stay open.
// Where two carriageways are drawn on top of each other neither rule can hold.
// 'tight' keeps 3.75 m from the lane centre. Drivers already swing 1.53 m clear
// of a pier (city-life.js), which leaves a 2.5 m bus inside its own half.
const tight=3.75,driving=w=>w>=12.8?w*.165:Math.min(w/2-1.64,Math.max(1.21,w*.18))
export function footing(roads,p,x,z,r=1.32){
  let kind='median',bite=0
  for(const e of roads.nearby(x,z,14)){
    const l=e.length,ex=e.dx/l,ez=e.dz/l
    const along=(x-e.start.x)*ex+(z-e.start.z)*ez,t=clamp(along,0,l)
    const d=hypot(x-e.start.x-ex*t,z-e.start.z-ez*t),into=e.width/2+r-d
    if(into<=0)continue
    // The rounded end of a road that stops here is paving, not a lane.
    if(Math.max(-along,along-l)>e.width*.25)continue
    if(Math.abs(ex*p.dx+ez*p.dz)<.9)return {kind:'lane',edge:e.id,bite:into}
    if(d>=driving(e.width)+1.25+.2+r)kind=kind==='median'?'verge':kind
    else if(d<=.6&&e.width>=10)kind='centre'
    else if(d>=tight&&e.width>=12)kind='tight'
    else return {kind:'lane',edge:e.id,bite:into}
    bite=Math.max(bite,into)
  }
  return {kind,bite}
}
// Where the middle of the avenue lies, measured across the track. Two
// parallel carriageways have it halfway between their inner edges.
export function median(p,roads,reach=24){
  const list=[]
  for(const e of roads.nearby(p.x,p.z,reach+4)){
    if(e.width<10)continue
    const l=e.length,ex=e.dx/l,ez=e.dz/l,cos=ex*p.dx+ez*p.dz
    const along=(p.x-e.start.x)*ex+(p.z-e.start.z)*ez
    if(Math.abs(cos)<.95||along<-1||along>l+1)continue
    const u=((e.start.x-p.x)*ez-(e.start.z-p.z)*ex)/cos
    if(Math.abs(u)<reach)list.push({u,w:e.width,name:e.name})
  }
  list.sort((a,b)=>a.u-b.u)
  let best
  for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){
    const a=list[i],b=list[j],apart=b.u-a.u
    if(apart<7||apart>25||(a.name!==b.name&&a.name&&b.name&&a.w!==b.w))continue
    const u=(a.u+a.w/2+b.u-b.w/2)/2
    if(best===undefined||Math.abs(u)<Math.abs(best))best=u
    break
  }
  // One undivided street right below carries the piers on its centre line.
  if(best===undefined)for(const a of list)if(Math.abs(a.u)<5&&(best===undefined||Math.abs(a.u)<Math.abs(best)))best=a.u
  return best
}
// The mapped tracks and the mapped roads do not agree everywhere. South of
// Farmgate and at Shahbag the tracks are drawn 8 to 13 m beside the median,
// while the outline of Shahbag station lies right on it. The piers really
// stand on the median, so the whole line is eased over to the game's own.
export function settle(rail,roads){
  const n=Math.ceil(rail.length/5),raw=[]
  for(let i=0;i<=n;i++){
    const u=median(rail.place(rail.length*i/n),roads)
    raw.push(u!==undefined&&Math.abs(u)<=13.5?u:undefined)
  }
  // A window of 90 m drops the jumps at junctions. Gaps are bridged evenly.
  const calm=raw.map((_,i)=>{
    const w=raw.slice(Math.max(0,i-9),i+10).filter(v=>v!==undefined).sort((a,b)=>a-b)
    return w.length>6?w[w.length>>1]:undefined
  })
  for(let i=0,last=-1;i<=n;i++){
    if(calm[i]===undefined)continue
    if(i-last>1)for(let k=last+1;k<i;k++){
      const a=last<0?calm[i]:calm[last],far=(i-last)*5>260
      // Over open ground, away from any avenue, trust the mapped track.
      const t=(k-last)/(i-last),ease=v=>v*v*(3-2*v)
      calm[k]=far?a*ease(clamp(1-(k-last)*5/120,0,1))+calm[i]*ease(clamp(1-(i-k)*5/120,0,1)):lerp(a,calm[i],ease(t))
    }
    last=i
  }
  for(let i=n;i>=0&&calm[i]===undefined;i--)calm[i]=0
  let shift=calm.map(v=>[v,0]);for(let k=0;k<3;k++)shift=smooth(shift,6)
  return {line:resample(shift.map(([u],i)=>{const q=beside(rail.place(rail.length*i/n),u);return [q.x,q.z]}),step),shift:shift.map(v=>v[0])}
}
// Documented pier numbers with the place the source gives, and the distance
// along the fitted line that belongs to it. The rest are counted in between.
export const anchors=[
  {number:1,at:4},
  {number:433,near:'just west of Farmgate station',x:-1410,z:112},
  {number:541,near:'behind the Raju sculpture',x:-412.5,z:3060.7}
]
export function placePiers(rail,roads,taken=()=>false,nuisance=()=>0){
  const n=Math.floor(rail.length),known=[],best=[]
  // Every offset from the middle of the deck at which a pier may stand.
  const choices=s=>known[s]??=[0,.4,-.4,.8,-.8,1.2,-1.2,1.6,-1.6,2,-2].flatMap(u=>{
    const p=rail.place(s),q=beside(p,u),f=footing(roads,p,q.x,q.z)
    return f.kind==='lane'||taken(q.x,q.z)?[]:[{cost:u*u*.8+f.bite*.55+(f.kind==='centre'?5:f.kind==='tight'?7:0),u,...f}]
  })
  const rate=s=>{const all=choices(s);best[s]=all.length?all.reduce((a,b)=>b.cost<a.cost?b:a):portal(rail.place(s))}
  for(let s=0;s<=n;s++)rate(s)
  const marks=anchors.map(a=>({...a,at:a.at??Math.round(rail.find(a.x,a.z).at)}))
  const mean=(marks.at(-1).at-marks[0].at)/(marks.at(-1).number-marks[0].number)
  const tail=Math.round((n-4-marks.at(-1).at)/mean)
  marks.push({number:marks.at(-1).number+tail,at:n-4})
  // Following all the drivers takes time, so it is only done for the piers of
  // a finished row, and for 16 m around each one that is in somebody's way.
  // Then the row is laid again, until nobody has anything new to say.
  const asked=new Set(),worry=(s,u)=>{const q=beside(rail.place(s),u);return nuisance(q.x,q.z)}
  let piers,again=true
  while(again){
    piers=lay();again=false
    for(const p of piers)if(!p.legs&&!asked.has(p.at)&&worry(p.at,p.u))
      for(let s=Math.max(0,p.at-16);s<=Math.min(n,p.at+16);s++)if(!asked.has(s)){
        asked.add(s);again=true
        for(const c of choices(s))c.cost+=worry(s,c.u)
        rate(s)
      }
  }
  return {piers,marks}
  function portal(p){
    // Two legs carry a beam across the street. Each stands on the first clear
    // ground outside the deck, on a median, a verge or a pavement.
    const legs=[]
    for(const side of [1,-1]){
      let found
      for(let u=5.2;u<=20&&found===undefined;u+=.2){
        const q=beside(p,u*side),f=footing(roads,p,q.x,q.z,.95)
        if(f.kind==='median'&&!taken(q.x,q.z))found=u*side
      }
      // Between two roads that touch there is only the strip along their edges.
      for(let u=5.2;u<=20&&found===undefined;u+=.2){
        const q=beside(p,u*side)
        if(footing(roads,p,q.x,q.z,.95).kind==='verge')found=u*side
      }
      if(found===undefined)return null
      legs.push(found)
    }
    return {cost:14+(legs[0]-legs[1])*.25,u:0,kind:'portal',legs,bite:0}
  }
  function lay(){
    const out=[]
    for(let i=1;i<marks.length;i++){
      const a=marks[i-1],b=marks[i],count=b.number-a.number
      const chosen=route(best,i===1?a.at:out.at(-1).at,b.at,count)
      chosen.forEach((s,k)=>{if(k||i===1)out.push({number:a.number+k,at:s,...best[s]})})
    }
    // Neighbours stand in one row where they can. Without this, two equally
    // good offsets could alternate from pier to pier.
    const rows=out.map(p=>p.kind==='portal'?[p]:choices(p.at)),sums=[]
    rows.forEach((row,i)=>sums.push(row.map(c=>{
      let best={sum:0,from:-1}
      if(i){best={sum:Infinity};rows[i-1].forEach((b,j)=>{const v=sums[i-1][j].sum+(c.u-b.u)**2*1.6;if(v<best.sum)best={sum:v,from:j}})}
      return {sum:best.sum+c.cost,from:best.from}
    })))
    let j=sums.at(-1).reduce((b,c,k,all)=>c.sum<all[b].sum?k:b,0)
    for(let i=out.length-1;i>=0;i--){const {number,at}=out[i],from=sums[i][j].from;out[i]={...rows[i][j],number,at};j=from}
    return out
  }
}
// Cheapest way to get from a to b with exactly n spans. Spans near the mean
// cost little, everything between 18 and 46 m is allowed.
function route(best,a,b,n){
  const mean=(b-a)/n,reach=150,cost=[],from=[]
  const span=d=>((d-mean)/4.6)**2
  const near=s=>{for(let d=0;d<=40;d++)for(const v of [s+d,s-d])if(best[v])return v;return s}
  const start=near(a),end=near(b)
  cost.push(new Map([[start,0]]));from.push(new Map())
  for(let k=1;k<=n;k++){
    const mid=a+mean*k,now=new Map(),back=new Map()
    const lo=k===n?end:Math.ceil(mid-reach),hi=k===n?end:Math.floor(mid+reach)
    for(let s=Math.max(start,lo);s<=Math.min(end,hi);s++){
      if(!best[s])continue
      let c=Infinity,f
      for(let d=18;d<=46;d++){
        const p=cost[k-1].get(s-d)
        if(p===undefined)continue
        const v=p+span(d)
        if(v<c){c=v;f=s-d}
      }
      if(f!==undefined){now.set(s,c+best[s].cost);back.set(s,f)}
    }
    if(!now.size)throw Error('Row of piers stops at span '+k+' near '+Math.round(mid)+' m')
    cost.push(now);from.push(back)
  }
  if(!cost[n].has(end))throw Error('No row of piers from '+a+' to '+b)
  const out=[end]
  for(let k=n;k>0;k--)out.unshift(from[k].get(out[0]))
  return out
}
// Height of the rails above the street. The map gives no figures, only that
// the line passes above the other bridges from Bijoy Sarani on (layer 6,
// against 2 and 3 before it). So the profile is an interpretation: rails at
// 12.6 m in the stations, up to 1.5 m more between Bijoy Sarani and Karwan
// Bazar, and a shallow dip between stops that are far apart.
const railLevel={'bijoy-sarani':13.8,farmgate:14.1,'karwan-bazar':13.5,shahbag:12.9},standard=12.6
export function heights(length,stops){
  const knots=[[0,standard-.6]]
  for(const [i,s] of stops.entries()){
    const h=railLevel[s.id]||standard,next=stops[i+1]
    knots.push([round(s.at-75,1),h],[round(s.at+75,1),h])
    if(!next)continue
    const gap=next.at-s.at,low=Math.min(h,railLevel[next.id]||standard)
    if(gap>900)knots.push([round(s.at+gap/2,1),round(low-clamp((gap-700)/1500,.1,.6))])
  }
  knots.push([round(length,1),standard])
  return knots
}

// A place for the way in from the street, one on each side of the station.
// The gate opens on the back line of the pavement. Its stairs climb along the
// road inside the building line, and a bridge crosses over to the concourse.
function segment(x,z,e){
  const t=clamp(((x-e.start.x)*e.dx+(z-e.start.z)*e.dz)/(e.length*e.length),0,1)
  return hypot(x-e.start.x-e.dx*t,z-e.start.z-e.dz*t)
}
const verge=(city,x,z)=>Math.min(...city.nearby(x,z,16).map(e=>segment(x,z,e)-e.width/2),16)
export function placeGates(rail,city,stops,{sites,shops,bays,mapped,piers,level,free=()=>true}){
  const legs=piers.flatMap(p=>(p.legs||[p.u]).map(u=>beside(rail.place(p.at),u))),missing=[]
  const clear=(x,z)=>!city.isWater(x,z)&&free(x,z)&&verge(city,x,z)>2.44&&
    !sites.some(a=>a.contains(x,z,1.5)||a.path(x,z,1))&&!shops.some(a=>hypot(a.wall.x-x,a.wall.z-z)<9)&&
    legs.every(p=>hypot(p.x-x,p.z-z)>1.6)
  const out=stops.map(s=>{
    const c=rail.place(s.at),floor=level(s.at)-floorUnder,{run}=flight(floor),top=landingAt(floor)
    const from=-entry.left,to=entry.hall+run+entry.landing
    const local=(x,z)=>[(x-c.x)*c.dz-(z-c.z)*c.dx,(x-c.x)*c.dx+(z-c.z)*c.dz]
    // Mapped entrances draw the gate towards them. The one at the university
    // belongs beside the Student Centre, facing it.
    const wish=s.id==='dhaka-university'?[{x:-366,z:3130}]:mapped.filter(p=>hypot(p.x-c.x,p.z-c.z)<260)
    const found={}
    for(const e of city.nearby(c.x,c.z,95)){
      const l=e.length,ex=e.dx/l,ez=e.dz/l
      if(e.width<7||Math.abs(ex*c.dx+ez*c.dz)<.93)continue
      for(const side of [1,-1]){
        // Out: from the track over this road to its far pavement.
        const flip=(ez*c.dz+ex*c.dx)*side>0?1:-1,ox=ez*flip,oz=-ex*flip
        const line=e.width/2+entry.front,far=local(e.start.x+e.dx/2+ox*line,e.start.z+e.dz/2+oz*line)[0]*side
        if(far<box.wall+4||far>box.wall+30)continue
        for(let t=1;t<l;t+=1.5)for(const dir of [1,-1]){
          const gx=e.start.x+ex*t+ox*line,gz=e.start.z+ez*t+oz*line
          const world=(a,b)=>[gx+ex*dir*a+ox*b,gz+ez*dir*a+oz*b],[u,v]=local(...world(top,0))
          const reach=Math.abs(u)-box.wall
          let ok=true,cover=0
          for(let a=from;ok&&a<=to+.01;a+=(to-from)/15)for(const b of [0,entry.deep/2,entry.deep])if(!clear(...world(a,b))){ok=false;break}
          // People step out on a real pavement, not beside a bus stop.
          for(const a of [0,top]){
            const [x,z]=world(a,-1.15),q=verge(city,x,z)
            ok&&=q>.2&&q<2.3&&bays.every(p=>hypot(p.x-x,p.z-z)>5)
          }
          const props=[]
          for(let b=1;ok&&b<reach;b+=1){
            const [x,z]=world(top,-b),q=verge(city,x,z)
            if(sites.some(a=>a.contains(x,z,2.5)))ok=false
            if(q>3.3)cover++
            if(q>.9&&b>6&&b<reach-4)props.push(b)
          }
          if(!ok)continue
          const near=wish.length?Math.min(...wish.map(p=>hypot(p.x-gx,p.z-gz))):0
          for(const end of [1,-1]){
            // Bridges arrive in the open half of the concourse, past the gates.
            const w=v*end
            if(w<12||w>46)continue
            const cost=reach*.35+Math.abs(w-16)*.08+cover*.95+Math.min(near,120)*(s.id==='dhaka-university'&&side<0?.5:.12)+(e.width<10?6:0)
            const best=found[end]?.[side]
            if(best&&best.cost<=cost)continue
            const ax=ex*dir,az=ez*dir
            ;(found[end]??={})[side]={cost,side,x:gx,z:gz,yaw:Math.atan2(ax,az),hand:az*ox-ax*oz>0?1:-1,
              road:e.name||'',w,reach,prop:reach>18&&props.length?props[props.length>>1]:0,
              plot:[[from,0],[to,0],[to,entry.deep],[from,entry.deep]].map(p=>world(...p)),link:[world(top,0),world(top,-reach-.6)]}
          }
        }
      }
    }
    // Both entrances use the same half of the concourse.
    const total=f=>f?(f[1]?.cost??60)+(f[-1]?.cost??60):Infinity
    const end=total(found[1])<=total(found[-1])?1:-1,pair=found[end]||{}
    for(const side of [1,-1])if(!pair[side])missing.push(s.id+(side>0?' east of the southbound track':' west of it'))
    return {...s,end,floor,gates:[pair[1],pair[-1]].filter(Boolean)}
  })
  return {stations:out,missing}
}

const names=[['uttara-north',/Uttara North/],['uttara-center',/Uttara Center/],['uttara-south',/Uttara South/],['pallabi',/Pallabi/],
  ['mirpur-11',/Mirpur 11/],['mirpur-10',/Mirpur 10/],['kazipara',/Kazipara/],['shewrapara',/Shewrapara/],['agargaon',/Agargaon/],
  ['bijoy-sarani',/Bijoy Sar/],['farmgate',/^Farmgate/],['karwan-bazar',/Karwan/],['shahbag',/Shahbag/],
  ['dhaka-university',/Dhaka University/],['secretariat',/Secretariat/],['motijheel',/Motijheel/]]
export async function compile(){
  // city.js asks the finished line where its piers are, so there has to be one
  // to start from. Nothing below looks at the old piers.
  if(!existsSync(target))writeFileSync(target,JSON.stringify({line:[0,0,2000,0,2000,0],levels:[[0,standard],[40,standard]],piers:[],stations:[]}))
  const {readCity}=await import('../src/city.js'),{sitesFor}=await import('../src/landmarks.js')
  const {cornerEdge,forecourt}=await import('../src/du-plan.js')
  const {shopSites}=await import('../src/shop-stock.js'),{onRail}=await import('../src/gateway-network.js'),{createBusNetwork}=await import('../src/bus-network.js')
  const city=readCity(JSON.parse(readFileSync(new URL('public/dhaka/streets.json',root))))
  const {rails,points}=readTiles(),pair=tracks(rails),drawn=railway(centreline(pair))
  // A label can come from two tiles, and Farmgate has two. The one closest to
  // the line counts for each station, the rest are only reported.
  const labels=[],stops=names.map(([id,re])=>{
    const all=points.filter(p=>!p.entrance&&re.test(p.name)).map(p=>({...p,off:drawn.find(p.x,p.z).d})).sort((a,b)=>a.off-b.off)
    if(!all.length)throw Error('No label for '+id)
    labels.push({id,used:all[0],spare:all.slice(1)})
    return {id,x:all[0].x,z:all[0].z}
  })
  const place=rail=>stops.map(s=>({id:s.id,at:rail.find(s.x,s.z).at}))
  const eased=settle(drawn,city)
  let rail=railway(eased.line)
  const flat=straighten(rail,place(rail))
  // The game keeps a point every 20 m, in whole centimetres. Everything below
  // is measured on exactly that line.
  rail=railway(resample(flat.line,20).map(p=>p.map(n=>round(n))))
  const at=place(rail).map(s=>({...s,at:round(s.at,1)}))
  const sites=sitesFor(city).filter(a=>!a.remote),mapped=points.filter(p=>p.entrance)
  // Landmark grounds stay free. The square of the Student Centre also covers
  // the public junction round Raju, so there only its paved yard counts.
  // So does a bus stop: the kerb where passengers wait, and the bay of a bus
  // of eleven metres beside it.
  const calls=createBusNetwork(city).runs.flatMap(r=>r.stops),bays=calls.map(s=>s.kerb)
  const close=calls.filter(s=>rail.find(s.x,s.z).d<14),aboard=(x,z)=>close.some(s=>{
    const t=clamp((x-s.x)*s.dx+(z-s.z)*s.dz,-13,7)
    return hypot(s.kerb.x-x,s.kerb.z-z)<2.9||hypot(s.x+s.dx*t-x,s.z+s.dz*t-z)<2.9
  })
  const taken=(x,z)=>aboard(x,z)||sites.some(a=>{
    if(!a.contains(x,z,1.6))return false
    if(a.id!=='tsc')return true
    const [u,v]=a.local(x,z),[left,right]=cornerEdge(Math.max(0,v))
    return v<forecourt.to+1.5&&u>left-1.5&&u<right+1.5
  })
  // What the traffic thinks of a place, on the scale of the other costs. To be
  // sent over the kerb or thrown to the other side of the pier counts most.
  const drivers=lanes(city),nuisance=(x,z)=>{
    const h=drivers(x,z)
    return (h.over?8+h.over*3:0)+(h.jump>leap?6+h.jump*1.5:0)+(h.touch>.02?1+h.touch*20:0)
  }
  const {piers,marks}=placePiers(rail,city,taken,nuisance),knots=heights(rail.length,at),level=profile(knots)
  const {stations,missing}=placeGates(rail,city,at,{sites,shops:shopSites(city),bays,mapped,piers,level,free:(x,z)=>!onRail(x,z,1)})
  return {city,rail,drawn,pair,labels,bends:flat.report,piers,marks,knots,level,stations,missing,sites,mapped,drivers}
}
export function pack({rail,piers,knots,stations,mapped}){
  const cm=n=>Math.round(n*100),line=[]
  rail.line.forEach(([x,z],i)=>{const [a,b]=i?rail.line[i-1]:[0,0];line.push(cm(x)-cm(a),cm(z)-cm(b))})
  return {
    source:'OpenFreeMap / OpenMapTiles z14, © OpenStreetMap contributors',licence:'ODbL 1.0',
    made:'node scripts/compile-dhaka-overlays.mjs',
    line,levels:knots,
    // [number, metres along, metres to the left, kind, legs of a portal]
    piers:piers.map(p=>[p.number,p.at,p.u,p.kind,...p.legs?[p.legs.map(n=>round(n,1))]:[]]),
    stations:stations.map(s=>({id:s.id,at:s.at,end:s.end,gates:s.gates.map(g=>({x:round(g.x),z:round(g.z),yaw:round(g.yaw,4),hand:g.hand,...g.prop?{prop:g.prop}:{}}))})),
    entrances:mapped.map(p=>[round(p.x,1),round(p.z,1)])
  }
}
export function report({rail,drawn,pair,labels,bends,piers,marks,stations,missing,mapped,level,drivers},bytes){
  const out=[],say=(...v)=>out.push(...v),list=xs=>xs.length?xs.join(', '):'none'
  const mean=xs=>xs.reduce((a,b)=>a+b,0)/xs.length,f=(n,d=1)=>n.toFixed(d)
  // Distance of the finished line from the middle of the two mapped tracks.
  const off=[];for(let s=0;s<=rail.length;s+=10){const p=rail.place(s),q=drawn.find(p.x,p.z);off.push({s,x:p.x,z:p.z,d:q.d})}
  const worst=off.reduce((a,b)=>b.d>a.d?b:a),raw=pair.flatMap(t=>resample(t,10)).map(p=>drawn.find(...p).d)
  say('# MRT Line 6, fitted to the map','')
  say('Source: OpenFreeMap / OpenMapTiles vector tiles (z14), © OpenStreetMap contributors, ODbL 1.0. Written by scripts/compile-dhaka-overlays.mjs.','')
  say(`- Length ${f(rail.length/1000,2)} km, ${rail.line.length} points, ${bytes} bytes.`)
  say(`- The two mapped tracks lie ${f(mean(raw),2)} m from the line drawn through their middle on average, ${f(Math.max(...raw),2)} m at most (half the track spacing is about 2.3 m).`)
  say(`- The finished line follows the median of the game's roads. It differs from the mapped middle by ${f(mean(off.map(o=>o.d)),2)} m on average and ${f(worst.d,1)} m at most, at ${worst.s} m near (${f(worst.x,0)}, ${f(worst.z,0)}).`)
  for(const lim of [3,6,9])say(`- Within ${lim} m of the mapped middle: ${f(100*off.filter(o=>o.d<=lim).length/off.length,0)} % of the line.`)
  say('','## Stations','','| id | metres | rail height | bend over 124 m | from the mapped label | gates |','| --- | --- | --- | --- | --- | --- |')
  for(const [i,s] of stations.entries()){
    const p=rail.place(s.at),l=labels[i].used
    say(`| ${s.id} | ${f(s.at,0)} | ${f(level(s.at))} | ${f(bends[i].bend,2)} | ${f(hypot(p.x-l.x,p.z-l.z))} | ${s.gates.map(g=>`(${f(g.x,0)}, ${f(g.z,0)}) ${g.road||'unnamed road'}, bridge ${f(g.reach)} m`).join('; ')} |`)
  }
  say('',`Sides without an entrance: ${list(missing)}.`)
  say(`Second labels left out: ${list(labels.flatMap(l=>l.spare.map(p=>`${p.name} (${f(p.x,0)}, ${f(p.z,0)})`)))}.`)
  say(`Mapped entrances: ${list(mapped.map(p=>`(${f(p.x,1)}, ${f(p.z,1)})`))}.`)
  const spans=piers.slice(1).map((p,i)=>p.at-piers[i].at),kinds={};for(const p of piers)kinds[p.kind]=(kinds[p.kind]||0)+1
  const where=p=>{const q=rail.place(p.at);return `${p.number} (${f(q.x,0)}, ${f(q.z,0)})`}
  say('','## Piers','',`${piers.length} piers, ${Object.entries(kinds).map(([k,n])=>n+' '+k).join(', ')}. Spans ${Math.min(...spans)} to ${Math.max(...spans)} m, ${f(mean(spans))} m on average.`)
  say(`Counted from the documented numbers ${marks.map(m=>m.number+' at '+f(m.at,0)+' m').join(', ')}.`,'')
  say(`- Portal frames over the road: ${list(piers.filter(p=>p.kind==='portal').map(p=>where(p)+' legs '+p.legs.map(n=>f(n)).join(' / ')+' m'))}.`)
  say(`- On the centre line of an undivided street: ${list(piers.filter(p=>p.kind==='centre').map(where))}.`)
  say(`- Between carriageways that overlap on the map, 3.75 m or more from the middle of each: ${list(piers.filter(p=>p.kind==='tight').map(where))}.`)
  say(`- More than 1 m off the middle of the deck: ${list(piers.filter(p=>Math.abs(p.u)>1).map(p=>where(p)+' '+f(p.u)+' m'))}.`)
  say(`- Spans over 40 m: ${list(piers.slice(1).filter((p,i)=>p.at-piers[i].at>40).map(p=>where(p)))}.`)
  const met=piers.filter(p=>!p.legs).map(p=>{const q=beside(rail.place(p.at),p.u);return {p,...drivers(q.x,q.z)}})
  const those=(k,least,unit)=>list(met.filter(m=>m[k]>least).map(m=>where(m.p)+' '+f(m[k],2)+' '+unit))
  say(`- Drivers who pass (scripts/metro-lanes.mjs). A long bus grazes the column: ${those('touch',.02,'m')}. Sent over a kerb: ${those('over',0,'m')}. Thrown to the other side: ${those('jump',leap,'m')}.`)
  return out.join('\n')+'\n'
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const all=await compile(),json=JSON.stringify(pack(all)).replaceAll('],[','],\n[').replaceAll('{"id"','\n{"id"')+'\n'
  writeFileSync(target,json)
  const text=report(all,Buffer.byteLength(json))
  if(process.argv[2])writeFileSync(process.argv[2],text)
  else console.log(text)
}
