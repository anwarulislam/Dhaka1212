// Seat axes match the local plans in landmark-du, landmark-du-public and
// landmark-old. A regression test checks each one against its collision box.
const benches=new Map()
function seat(id,x,z,yaw=0){
  if(!benches.has(id))benches.set(id,[])
  benches.get(id).push({x,z,yaw})
}
for(const s of [-1,1]){
  const turn=s*Math.PI/2
  seat('curzon',s*22,6.3,Math.PI)
  seat('curzon',s*4,24,-turn)
  seat('tsc',s*8,18,turn)
  seat('tsc',s*13,13,Math.PI)
  seat('tsc',-15+s*7,-20)
  seat('tsc',-15+s*7,-47,Math.PI)
  for(const z of [21,44,57])seat('arts',s*11,z,turn)
  for(const x of [9,23])seat('library',s*x,11)
  for(const x of [8,17.6,27.2])seat('library',s*x,-4.29,Math.PI)
  seat('modhu',s*7.69,8.85)
  for(let i=0;i<3;i++){
    seat('charukala',s*(7+5*i),24.35,Math.PI)
    seat('dmc',s*(7.78+i*3.71),16.7)
    if(s<0||i!==1)seat('dmc',s*8.58,-2.38+3.72*i)
  }
  for(const z of [.97,5.14])seat('alia',s*4.6,z)
}
export const benchPlan=id=>benches.get(id)||[]

export function nearbySeat(g){
  if(!g.landmarks||Math.abs(g.pos.y)>.41)return
  const site=g.landmarks.find?.(g.pos.x,g.pos.z)
  if(!site||!benches.has(site.id))return
  const [x,z]=site.local(g.pos.x,g.pos.z)
  const backed=site.id==='alia'||site.id==='dmc'
  const ground=site.id==='alia'?.091:site.id==='dmc'?.09:.036
  const top=site.id==='modhu'||site.id==='charukala'?.52:.51
  let best=1.32,choice
  for(const b of benchPlan(site.id)){
    const c=Math.cos(b.yaw),s=Math.sin(b.yaw)
    const u=(x-b.x)*c-(z-b.z)*s,v=(x-b.x)*s+(z-b.z)*c
    // Keep the exit in the original legal standing cell. A wide bench
    // lets the visitor sit at the nearest end instead of snapping to centre.
    const along=Math.max(-1,Math.min(1,u))
    const d=Math.hypot(u-along,v)
    if(d>=best)continue
    const sign=backed||v>0?1:-1
    const place=site.world([b.x+c*along+.048*s*sign,b.z-s*along+.048*c*sign])
    const yaw=(site.yaw||0)+b.yaw+(sign===1?Math.PI:0)
    if(g.landmarks.people?.some(a=>Math.abs(a.y||0)<.6&&Math.hypot(a.x-place.x,a.z-place.z)<.5))continue
    const y=site.id==='dmc'&&b.z>14?.258:ground
    choice={bench:true,site,...place,y,yaw,height:top-y,start:g.time}
    best=d
  }
  return choice
}
