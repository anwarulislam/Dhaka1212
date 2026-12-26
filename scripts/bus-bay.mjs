import {closestPier} from '../src/metro-corridor.js'
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v))
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const position=(e,s,n=0)=>({x:e.a.x+s*e.dx+n*e.dz,z:e.a.z+s*e.dz-n*e.dx})
export function bay(city,segments,place,after){
  let best,cost=Infinity
  for(const e of segments){
    if(e.at+e.l<after||e.l<13)continue
    const near=clamp((place.x-e.a.x)*e.dx+(place.z-e.a.z)*e.dz,6.3,e.l-6.3)
    const radius=e.edge.width/2
    if(dist(place,position(e,near,radius-1.85))>=cost)continue
    const seen=new Set()
    for(const offset of [0,6,-6,13,-13,22,-22,35,-35,54,-54,80,-80]){
      const s=clamp(near+offset,6.3,e.l-6.3)
      if(seen.has(s)||e.at+s<after)continue
      seen.add(s)
      const point=position(e,s,radius-1.85)
      const d=dist(point,place)
      let score=d+(e.edge.width<12?22:0)+(/flyover/i.test(e.edge.name)?55:0)
      if(score>=cost||closestPier(point.x,point.z,4))continue
      const kerb=position(e,s,radius+.92),pole=position(e,s+3.4,radius+.92)
      const safe=q=>!city.surface(q.x,q.z,.08)&&!city.isWater(q.x,q.z)
      if(!safe(kerb)||!safe(pole)){
        let fee=180
        for(let a=1.66;a<23;a+=.74){
          const q=position(e,s,radius+a)
          if(!city.surface(q.x,q.z,2.38))break
          if(safe(q)&&safe(position(e,s+3.4,radius+a))){fee=25+1.4*a;break}
        }
        score+=fee
      }
      if(score>=cost)continue
      cost=score
      best={...place,...point,kerb,yaw:Math.atan2(-e.dx,-e.dz),dx:e.dx,dz:e.dz,
        segment:e.i,edgeId:e.edge.id,at:e.at+s,station:s,transit:true}
    }
  }
  if(!best)throw Error('Bus stop has no bay at '+place.name)
  // The source map represents each carriageway as a two-way street.
  // Walk outward from the median to the actual pavement, and only accept
  // a pull-in if the whole path across overlapping asphalt is navigable.
  const e=segments.find(v=>v.i===best.segment),r=e.edge.width/2
  const clear=p=>!city.surface(p.x,p.z,.03)&&!!city.surface(p.x,p.z,2.38)&&!city.isWater(p.x,p.z)
  for(const shift of [0,3,-3,6,-6,10,-10,15,-15,21,-21,30,-30]){
    const s=best.station+shift
    if(s<5.6||s>e.l-5.6||e.at+s<after)continue
    for(let add=.92;add<23;add+=.74){
      const kerb=position(e,s,r+add),pole=position(e,s+3.4,r+add)
      if(!city.surface(kerb.x,kerb.z,2.38))break
      if(!clear(kerb)||!clear(pole))continue
      const point=position(e,s,r+add-2.77)
      if(!city.surface(point.x,point.z,-1.22))continue
      return {...best,...point,kerb,station:s,at:e.at+s,drawOut:add-.92}
    }
  }
  // At braided intersections, the nearest free pavement can lie a few
  // metres beyond the stop projection or not follow the bend exactly.
  for(let r=1;r<=120;r++){
    for(let i=0;i<=200;i++){
      const a=(i%2?1:-1)*Math.ceil(i/2)*.032
      const q={x:best.kerb.x+r*(e.dx*Math.sin(a)+e.dz*Math.cos(a)),z:best.kerb.z+r*(e.dz*Math.sin(a)-e.dx*Math.cos(a))}
      if(!clear(q))continue
      const x=q.x-e.dz*2.77,z=q.z+e.dx*2.77
      if(city.surface(x,z,-1.22))return {...best,x,z,kerb:q}
    }
  }
  throw Error('No usable curb at '+place.id)
}
