// Trees for two parks beside the places of this map that had none: Ramna Park
// next to the campus and Chandrima Udyan next to the parliament. Run at the end
// of compile-campus.mjs with random numbers of its own, so nothing of the campus
// moves. The outlines come from the map of the game. The paths of Ramna Park are
// those of OpenStreetMap. Our tiles end before Chandrima Udyan, so its loop and
// walks are our reading, and so is the place of every single tree.
import {area,bounds,centroid,inside,lines,polygons,toLine,toSegment} from './campus-geometry.mjs'
import {sitesFor} from '../src/landmarks.js'
import {footpathWidth} from '../src/ride-footpaths.js'

const {cos,floor,hypot,PI,round,sin,min}=Math
const parks=[
  {id:'ramna',name:'Ramna Park',at:[117,2475],seed:1610,mapped:true},
  {id:'chandrima',name:'Chandrima Udyan',at:[-2143,-750],seed:1981}
]
const pairs=flat=>{const ps=[];for(let i=0;i<flat.length;i+=2)ps.push([flat[i],flat[i+1]]);return ps}
const dm=v=>round(v*10)
const widths={pedestrian:4.6,footway:2.6,steps:2.4}

// Points every few metres along a line, `off` metres beside it.
function* along(ps,every,off=0){
  let t=every/2
  for(let i=1;i<ps.length;i++){
    const [a,b]=[ps[i-1],ps[i]],l=hypot(b[0]-a[0],b[1]-a[1]);if(l<.01)continue
    const u=(b[0]-a[0])/l,v=(b[1]-a[1])/l
    for(;t<l;t+=every)yield [a[0]+u*t+v*off,a[1]+v*t-u*off]
    t-=l
  }
}
// Points on a straight line between their neighbours say nothing.
function thin(ps,e){
  const keep=[ps[0]];let from=0
  for(let i=2;i<=ps.length;i++){
    if(i<ps.length&&ps.slice(from+1,i).every(p=>toSegment(p[0],p[1],ps[from],ps[i]).d<e))continue
    keep.push(ps[i-1]);from=i-1
  }
  return keep
}
// A loop inside the railing, a round place and walks between the two.
function walks(ring,edge){
  const [x,z]=centroid(ring),n=72;let loop=[]
  for(let i=0;i<n;i++){
    const a=i*2*PI/n;let r=4
    while(edge(x+cos(a)*(r+1),z+sin(a)*(r+1))>19)r++
    loop.push([x+cos(a)*r,z+sin(a)*r])
  }
  // Smooth the ragged rays into a line somebody would walk.
  for(let k=0;k<3;k++)loop=loop.map((p,i)=>{const a=loop[(i+n-1)%n],b=loop[(i+1)%n];return [(a[0]+2*p[0]+b[0])/4,(a[1]+2*p[1]+b[1])/4]})
  const place=[...Array(17)].map((_,i)=>[x+cos(i*PI/8)*15,z+sin(i*PI/8)*15])
  return [{ps:[...loop,loop[0]],w:3.2},{ps:place,w:3.4},...[4,16,27,40,52,63].map(i=>{const [u,v]=loop[i],l=hypot(u-x,v-z);return {ps:[[x+(u-x)/l*15,z+(v-z)/l*15],[u,v]],w:3}})]
}

export function plantParks(city,{metroGround,onCampus}){
  const sites=sitesFor(city).filter(s=>!s.remote)
  return parks.map(({id,name,at:[cx,cz],seed,mapped})=>{
    const random=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}
    const pick=(...of)=>of[floor(random()*of.length)]
    const ring=city.parkAt(cx,cz).map(pairs).find(r=>inside(r,cx,cz))
    while(hypot(ring[0][0]-ring.at(-1)[0],ring[0][1]-ring.at(-1)[1])<.01)ring.pop()
    const box=bounds(ring),size=Math.abs(area(ring)),closed=[...ring,ring[0]],turn=area(ring)>0?1:-1
    const touches=ps=>ps.some(([x,z])=>x>box[0]-5&&x<box[2]+5&&z>box[1]-5&&z<box[3]+5)
    const edge=(x,z)=>inside(ring,x,z)?toLine(x,z,ring).d:-1
    const round8=(x,z,r,test)=>test(x,z)||[0,1,2,3,4,5,6,7].some(i=>test(x+cos(i*PI/4)*r,z+sin(i*PI/4)*r))
    // Small ponds, houses and courts that only the map tiles know.
    const solid=!mapped?[]:['water','building','landuse','landcover'].flatMap(layer=>polygons(layer,{within:box}).filter(p=>layer==='landuse'?['pitch','playground'].includes(p.p.class):layer!=='landcover'||p.p.class==='sand'))
      .map(p=>({ring:p.rings[0],b:bounds(p.rings[0])})).filter(p=>touches(p.ring))
    const onSolid=(x,z,m)=>solid.some(p=>x>p.b[0]-m&&x<p.b[2]+m&&z>p.b[1]-m&&z<p.b[3]+m&&(inside(p.ring,x,z)||toLine(x,z,p.ring).d<m))
    const barred=(x,z,r)=>round8(x,z,r,(u,v)=>city.isWater(u,v))||!!city.surface(x,z,footpathWidth+r)||onSolid(x,z,r)||onCampus(x,z)||metroGround(x,z,r,city)||sites.some(s=>s.contains(x,z,r)||s.path(x,z,r))
    // The ways as they are walked: only where they lie dry inside the park.
    const drawn=mapped?lines('transportation').filter(l=>['path','service'].includes(l.p.class)&&!['tunnel','bridge'].includes(l.p.brunnel)&&touches(l.ps)).map(l=>({ps:l.ps,w:l.p.class==='service'?3.4:widths[l.p.subclass]||1.7,earth:l.p.subclass==='path'})):walks(ring,edge)
    const ways=[]
    for(const l of drawn){
      let run=[]
      const end=()=>{if(run.length>3)ways.push({...l,ps:thin(run,.2)});run=[]}
      for(const [x,z] of along(l.ps,1.5))if(edge(x,z)>.6&&!barred(x,z,l.w/2+.3))run.push([x,z]);else end()
      end()
    }
    const wayGap=(x,z)=>ways.reduce((d,w)=>min(d,toLine(x,z,w.ps,false).d-w.w/2),99)
    const trees=[],spots=new Map(),key=(x,z)=>floor(x/16)+','+floor(z/16)
    const near=(x,z,m)=>{for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const t of spots.get(key(x+i*16,z+j*16))||[])if(hypot(t.x-x,t.z-z)<m)return true;return false}
    function plant(x,z,k,gap,way=1.1){
      if(edge(x,z)<2.4||near(x,z,gap)||wayGap(x,z)<way||barred(x,z,k===5?1.2:2.2))return
      const s=k===5?.8+random()*.5:k===1||k===3?.8+random()*.4:.86+random()*.36,t={x,z,k,s},q=key(x,z)
      trees.push(t);if(!spots.has(q))spots.set(q,[]);spots.get(q).push(t)
    }
    // Two rows inside the railing, trees along the wider ways, then groups with
    // open lawn between them, thirty to the hectare as in Suhrawardy Udyan.
    for(const [o,every] of [[4.4,8.5],[11.5,11]])for(const [x,z] of along(closed,every,-turn*o))plant(x+(random()-.5)*2,z+(random()-.5)*2,pick(4,4,0,2,1),6.4)
    for(const w of ways)if(w.w>2.2)for(const s of [-1,1])for(const [x,z] of along(w.ps,13,s*(w.w/2+1.9)))plant(x,z,pick(4,4,2,1,3),8)
    for(let i=0;i<14000&&trees.length<size/1e4*30;i++){
      const x=box[0]+random()*(box[2]-box[0]),z=box[1]+random()*(box[3]-box[1])
      if(sin(x*.052+1)+sin(z*.047+x*.017)>-.9)plant(x,z,pick(0,4,4,2,1,3,5,5),9.5,1.6)
    }
    return {id,name,ha:+(size/1e4).toFixed(1),box:box.map(round),ways:ways.map(w=>[w.earth?1:0,dm(w.w),w.ps.flatMap(p=>p.map(dm))]),trees:trees.flatMap(t=>[dm(t.x),dm(t.z),t.k,round(t.s*100)])}
  })
}
