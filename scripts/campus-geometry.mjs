// Reading the cached OpenStreetMap tiles for the University of Dhaka campus.
// The tiles repeat everything within 35 m of their edges and cut long shapes
// there, so each building, pond or path is put together once, in game metres.
// Shared by scripts/compile-campus.mjs and test/campus-ground.test.js.
import {readFileSync} from 'node:fs'
import {VectorTile} from '@mapbox/vector-tile'
import {PbfReader} from 'pbf'

const {PI,abs,atan2,asinh,cos,hypot,max,min,round,sin,tan}=Math
const latitude=23.76*PI/180
// Same projection as scripts/compile-dhaka.mjs: metres round 23.76 N, 90.40 E.
export const tileSize=40075016.686*cos(latitude)/16384
const x0=(90.4+180)*16384/360,z0=(1-asinh(tan(latitude))/PI)*8192
export const tiles=[[12305,7079],[12306,7079],[12305,7080],[12306,7080]]
// One unit of a tile. Mapped corners are only known to this, about 55 cm.
export const grain=tileSize/4096
export const toMetres=(x,y,p)=>[(x+p.x/4096-x0)*tileSize,(y+p.y/4096-z0)*tileSize]
export const fromLatLon=(lat,lon)=>[((lon+180)*16384/360-x0)*tileSize,((1-asinh(tan(lat*PI/180))/PI)*8192-z0)*tileSize]
export const seamX=(12306-x0)*tileSize,seamZ=(7080-z0)*tileSize

export const area=ps=>{let a=0;for(let i=0,j=ps.length-1;i<ps.length;j=i++)a+=ps[j][0]*ps[i][1]-ps[i][0]*ps[j][1];return a/2}
export const bounds=ps=>{
  const b=[1e9,1e9,-1e9,-1e9]
  for(const [x,z] of ps){b[0]=min(b[0],x);b[1]=min(b[1],z);b[2]=max(b[2],x);b[3]=max(b[3],z)}
  return b
}
export function centroid(ps){
  let a=0,x=0,z=0
  for(let i=0,j=ps.length-1;i<ps.length;j=i++){
    const k=ps[j][0]*ps[i][1]-ps[i][0]*ps[j][1]
    a+=k;x+=(ps[j][0]+ps[i][0])*k;z+=(ps[j][1]+ps[i][1])*k
  }
  return abs(a)<1e-6?ps[0]:[x/(3*a),z/(3*a)]
}
export function inside(ps,x,z){
  let hit=false
  for(let i=0,j=ps.length-1;i<ps.length;j=i++){
    const [a,b]=ps[i],[c,d]=ps[j]
    if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)hit=!hit
  }
  return hit
}
export function toSegment(x,z,a,b){
  const dx=b[0]-a[0],dz=b[1]-a[1],t=max(0,min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)))
  return {t,x:a[0]+dx*t,z:a[1]+dz*t,d:hypot(a[0]+dx*t-x,a[1]+dz*t-z)}
}
export function toLine(x,z,ps,closed=true){
  let best={d:Infinity}
  for(let i=closed?0:1,j=closed?ps.length-1:0;i<ps.length;j=i++){
    const p=toSegment(x,z,ps[j],ps[i])
    if(p.d<best.d)best={...p,i:j}
  }
  return best
}
export function crossing(a,b,c,d){
  const ux=b[0]-a[0],uz=b[1]-a[1],vx=d[0]-c[0],vz=d[1]-c[1],k=ux*vz-uz*vx
  if(abs(k)<1e-9)return null
  const s=((c[0]-a[0])*vz-(c[1]-a[1])*vx)/k,t=((c[0]-a[0])*uz-(c[1]-a[1])*ux)/k
  return s>=0&&s<=1&&t>=0&&t<=1?{s,t,x:a[0]+ux*s,z:a[1]+uz*s}:null
}
// Keep the side of a straight cut where the test is positive.
function clip(ps,side){
  const out=[]
  for(let i=0,j=ps.length-1;i<ps.length;j=i++){
    const a=ps[j],b=ps[i],u=side(a),v=side(b)
    if((u<0)!==(v<0)){const t=u/(u-v);out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}
    if(v>=0)out.push(b)
  }
  return out
}
const same=(a,b,e=.02)=>hypot(a[0]-b[0],a[1]-b[1])<e
export function tidy(ps,e=.02){
  const out=[]
  for(const p of ps)if(!out.length||!same(out.at(-1),p,e))out.push(p)
  while(out.length>1&&same(out[0],out.at(-1),e))out.pop()
  // A corner on the straight line between its neighbours is no corner.
  for(let i=0;i<out.length&&out.length>3;){
    const a=out.at(i-1),b=out[i],c=out[(i+1)%out.length]
    const l=hypot(c[0]-a[0],c[1]-a[1]),k=abs((c[0]-a[0])*(b[1]-a[1])-(c[1]-a[1])*(b[0]-a[0]))/(l||1)
    if(k<e)out.splice(i,1);else i++
  }
  return out
}

export function* features(layer,root='tmp/osm/'){
  for(const [x,y] of tiles){
    const l=new VectorTile(new PbfReader(readFileSync(root+x+'-'+y+'.pbf'))).layers[layer]
    for(let i=0;i<(l?.length||0);i++){
      const f=l.feature(i)
      yield {tile:[x,y],type:f.type,id:f.id,p:f.properties,parts:f.loadGeometry()}
    }
  }
}

// Polygons with their holes. A copy is complete unless it reaches the end of
// the repeated strip, and its own tile is the one that holds its middle.
export function polygons(layer,{pick=()=>true,within}={}){
  const whole=[],cut=[]
  for(const f of features(layer)){
    if(f.type!==3||!pick(f.p,f))continue
    const groups=[]
    for(const ring of f.parts){
      const ps=tidy(ring.map(v=>[v.x,v.y]),.01)
      if(ps.length<3)continue
      // Outer rings and holes run in opposite directions.
      if(area(ps)>0)groups.push([ps])
      else groups.at(-1)?.push(ps)
    }
    for(const rings of groups){
      const m=([x,y])=>toMetres(...f.tile,{x,y}),shape={id:f.id,p:f.p,rings:rings.map(r=>r.map(m))}
      const b=bounds(shape.rings[0])
      if(within&&(b[2]<within[0]||b[0]>within[2]||b[3]<within[1]||b[1]>within[3]))continue
      const reach=rings[0].some(([x,y])=>x<=-64||y<=-64||x>=4160||y>=4160)
      const [cx,cy]=centroid(rings[0]),own=cx>=0&&cy>=0&&cx<4096&&cy<4096
      if(!reach){if(own)whole.push(shape)}
      else cut.push({...shape,tile:f.tile})
    }
  }
  // What is longer than the repeated strip gets cut at the seam and joined.
  const halves=cut.map(s=>{
    const [x,y]=s.tile,a=(x-x0)*tileSize,b=(y-z0)*tileSize
    const rings=s.rings.map(r=>[p=>p[0]-a,p=>a+tileSize-p[0],p=>p[1]-b,p=>b+tileSize-p[1]].reduce(clip,r)).map(r=>tidy(r)).filter(r=>r.length>2)
    return {...s,rings}
  }).filter(s=>s.rings.length&&abs(area(s.rings[0]))>1)
  for(let i=0;i<halves.length;i++)for(let j=i+1;j<halves.length;j++){
    const joined=join(halves[i].rings,halves[j].rings)
    if(!joined)continue
    halves[i]={...halves[i],rings:joined};halves.splice(j,1);j=i
  }
  // A half whose other tile already gave the complete shape says nothing new.
  const known=whole.map(s=>[s,bounds(s.rings[0])])
  const extra=halves.filter(s=>{
    const [x,z]=centroid(s.rings[0])
    return !known.some(([w,b])=>x>b[0]&&x<b[2]&&z>b[1]&&z<b[3]&&w.p.class===s.p.class&&inside(w.rings[0],x,z))
  })
  return whole.concat(extra.map(s=>({id:s.id,p:s.p,rings:s.rings,seam:s.rings[0].some((a,i,r)=>onSeam(a,r[(i+1)%r.length]))})))
}
export const onSeam=(a,b)=>abs(a[0]-seamX)<.03&&abs(b[0]-seamX)<.03&&abs(a[1]-b[1])>.3||abs(a[1]-seamZ)<.03&&abs(b[1]-seamZ)<.03&&abs(a[0]-b[0])>.3
// Two outlines that share exactly one stretch of the seam become one.
function join(p,q){
  const a=p[0],b=q[0]
  for(let i=0;i<a.length;i++){
    const u=a[i],v=a[(i+1)%a.length]
    if(!onSeam(u,v))continue
    for(let j=0;j<b.length;j++){
      const s=b[j],t=b[(j+1)%b.length]
      if(!same(u,t,.9)||!same(v,s,.9))continue
      const ring=[...a.slice(i+1),...a.slice(0,i+1)],other=[...b.slice(j+1),...b.slice(0,j+1)]
      return [tidy([...ring,...other.slice(1,-1)],.05),...p.slice(1),...q.slice(1)]
    }
  }
}

// Corners sit on the 55 cm grid of the tiles, so true right angles arrive
// slightly bent. Walls within a few degrees of the main direction are set
// straight again. No corner moves further than that grid explains.
export function squared(rings){
  const turn=rings.flat().length?mainAngle(rings[0]):0,c=cos(turn),s=sin(turn)
  let straight=0,total=0
  const out=rings.map(r=>{
    const ps=r.map(([x,z])=>[x*c+z*s,z*c-x*s]),n=ps.length
    const group=[ps.map((_,i)=>i),ps.map((_,i)=>i)]
    const find=(g,i)=>{while(g[i]!==i)i=g[i]=g[g[i]];return i}
    for(let i=0;i<n;i++){
      const a=ps[i],b=ps[(i+1)%n],dx=abs(b[0]-a[0]),dz=abs(b[1]-a[1]),l=hypot(dx,dz)
      total+=l
      const axis=dx<dz?0:1,off=min(dx,dz)
      if(off>l*.16&&off>.62||off>1.2)continue
      straight+=l
      group[axis][find(group[axis],i)]=find(group[axis],(i+1)%n)
    }
    return {ps,group,find}
  }).map(({ps,group,find},k)=>{
    const values=group.map((g,axis)=>{
      const sum=new Map()
      ps.forEach((p,i)=>{
        const id=find(g,i),e=sum.get(id)||[0,0],w=1+hypot(p[0]-ps.at(i-1)[0],p[1]-ps.at(i-1)[1])
        e[0]+=p[axis]*w;e[1]+=w;sum.set(id,e)
      })
      return i=>{const e=sum.get(find(g,i));return e[0]/e[1]}
    })
    const fixed=ps.map((p,i)=>[values[0](i),values[1](i)])
    return fixed.every((p,i)=>hypot(p[0]-ps[i][0],p[1]-ps[i][1])<1.3)?tidy(fixed.map(([x,z])=>[x*c-z*s,z*c+x*s]),.12):rings[k]
  })
  return {rings:out.map((r,i)=>r.length>2&&abs(area(r))>abs(area(rings[i]))*.7?r:rings[i]),turn,square:straight/(total||1)}
}
export function mainAngle(ps){
  // Every wall votes for its direction, whichever of the four it faces.
  let x=0,z=0
  for(let i=0,j=ps.length-1;i<ps.length;j=i++){
    const a=atan2(ps[i][1]-ps[j][1],ps[i][0]-ps[j][0])*4,l=hypot(ps[i][0]-ps[j][0],ps[i][1]-ps[j][1])**2
    x+=cos(a)*l;z+=sin(a)*l
  }
  return atan2(z,x)/4
}

// Lines have no ids that survive the seam either: take each tile's own part.
export function lines(layer,{pick=()=>true}={}){
  const out=[]
  for(const f of features(layer)){
    if(f.type!==2||!pick(f.p))continue
    for(const part of f.parts){
      let run=[]
      const push=()=>{if(run.length>1)out.push({id:f.id,p:f.p,ps:run.map(([x,y])=>toMetres(...f.tile,{x,y}))});run=[]}
      for(let i=1;i<part.length;i++){
        const seg=cutLine([part[i-1].x,part[i-1].y],[part[i].x,part[i].y])
        if(!seg){push();continue}
        if(!run.length||!same(run.at(-1),seg[0],.5)){push();run=[seg[0]]}
        run.push(seg[1])
      }
      push()
    }
  }
  // Join the two halves of a line that was cut at a seam.
  for(let i=0;i<out.length;i++)for(let j=0;j<out.length;j++){
    if(i===j||out[i].id!==out[j].id||out[i].p.class!==out[j].p.class)continue
    const a=out[i].ps.at(-1),b=out[j].ps[0]
    if(!same(a,b,.9)||abs(a[0]-seamX)>.1&&abs(a[1]-seamZ)>.1)continue
    out[i].ps=[...out[i].ps.slice(0,-1),...out[j].ps];out.splice(j,1)
    if(j<i)i--
    j=-1
  }
  return out
}
function cutLine(a,b){
  let s=0,t=1
  for(const k of [0,1]){
    const d=b[k]-a[k]
    if(abs(d)<1e-9){if(a[k]<0||a[k]>4096)return null;continue}
    const u=(0-a[k])/d,v=(4096-a[k])/d
    s=max(s,min(u,v));t=min(t,max(u,v))
  }
  return s<t?[[a[0]+(b[0]-a[0])*s,a[1]+(b[1]-a[1])*s],[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]]:null
}
export function points(layer,{pick=()=>true}={}){
  const out=[],seen=new Set()
  for(const f of features(layer)){
    if(f.type!==1||!pick(f.p))continue
    for(const part of f.parts)for(const v of part){
      if(v.x<0||v.y<0||v.x>=4096||v.y>=4096)continue
      const [x,z]=toMetres(...f.tile,v),key=f.id+'/'+round(x)+'/'+round(z)
      if(!seen.has(key)){seen.add(key);out.push({id:f.id,p:f.p,x,z})}
    }
  }
  return out
}
