// The strip between the two carriageways of a divided road. The map only has
// the two streets, so the strip is whatever lies between their inner kerbs.
// Side 1 of an edge lies towards (-dz, dx), as in city-road.js and for the
// plots. The kerb props count their sides the other way round.
const {abs,hypot,max,min}=Math
// The map writes the same highway with and without spaces.
const plain=name=>(name||'').replace(/[^\p{L}\p{N}]/gu,'')
const twins=new WeakMap(),pairs=new WeakMap()

// Whether the other carriageway runs beside the middle of this one. No houses
// are built on that side.
export function facesTwin(city,e,side){
  let found=twins.get(e)
  if(!found){
    twins.set(e,found={})
    const x=(e.start.x+e.end.x)/2,z=(e.start.z+e.end.z)/2,ax=e.end.x-e.start.x,az=e.end.z-e.start.z
    const name=plain(e.name)
    for(const o of city.nearby(x,z,e.width+26)){
      if(o===e||plain(o.name)!==name||o.length<12||o.width<9)continue
      const bx=o.end.x-o.start.x,bz=o.end.z-o.start.z
      if(abs(ax*bx+az*bz)<.97*hypot(ax,az)*hypot(bx,bz))continue
      const along=((x-o.start.x)*bx+(z-o.start.z)*bz)/(bx*bx+bz*bz)
      if(along<-.1||along>1.1)continue
      const u=o.start.x+bx*along-x,v=o.start.z+bz*along-z,strip=hypot(u,v)-(e.width+o.width)/2
      if(strip>.5&&strip<16)found[u*az-v*ax<0?1:-1]=true
    }
  }
  return found[side]
}

// Streets of the same name that run beside any part of this one.
function beside(city,e){
  let list=pairs.get(e)
  if(list)return list
  pairs.set(e,list=[])
  if(e.width<9||e.kind==='motorway'||e.bridge||e.tunnel)return list
  const name=plain(e.name)
  for(const o of city.nearby((e.start.x+e.end.x)/2,(e.start.z+e.end.z)/2,e.length/2+e.width/2+26))
    if(o!==e&&o.width>=9&&o.length>3&&!o.bridge&&plain(o.name)===name&&abs(e.dx*o.dx+e.dz*o.dz)>.97*e.length*o.length)list.push(o)
  return list
}
// Metres from the inner kerb, `s` metres along the edge, to the inner kerb of
// the other carriageway. 0 where there is none. Ten metres are too narrow for a
// house, a wider strip counts only where the plots keep off it on both sides.
export function medianAt(city,e,side,s){
  const list=beside(city,e)
  if(!list.length)return 0
  const u=e.dx/e.length,v=e.dz/e.length,nx=-v*side,nz=u*side,w=e.width/2,x=e.start.x+u*s+nx*w,z=e.start.z+v*s+nz*w
  let best=0
  for(const o of list){
    const p=o.dx/o.length,q=o.dz/o.length,ax=o.start.x-x,az=o.start.z-z,turn=nx*q-nz*p
    if(abs(turn)<.9)continue
    const away=(ax*q-az*p)/turn,wide=away-o.width/2/abs(turn)
    if(wide<.3||wide>16||best&&wide>=best)continue
    if(wide>10&&!(e.name&&min(e.width,o.width)>=11&&facesTwin(city,e,side)&&facesTwin(city,o,nx*q-nz*p>0?1:-1)))continue
    // A little beyond its ends as well, or a bend would leave a gap.
    const k=-(ax*p+az*q)+away*(nx*p+nz*q)
    if(k>-1.6&&k<o.length+1.6)best=wide
  }
  return best
}
// Streets out of a list that have a median at all, and whether a point lies on
// one of them.
export const divided=(city,roads)=>roads.filter(e=>e.width>=9&&(facesTwin(city,e,1)||facesTwin(city,e,-1)))
export const inMedian=(city,x,z,roads)=>roads.some(e=>{
  const u=e.dx/e.length,v=e.dz/e.length,X=x-e.start.x,Z=z-e.start.z,s=X*u+Z*v,out=Z*u-X*v,away=abs(out)-e.width/2
  return s>0&&s<e.length&&away>0&&away<16&&away<medianAt(city,e,out>0?1:-1,s)
})
// Whether anything at this place of the kerb would stand on a median.
export const onMedian=(city,e,side,s)=>medianAt(city,e,side,s)>0||!!e.name&&e.width>=11&&!!facesTwin(city,e,side)

// A walker stands on the kerb up to 2.44 m from the asphalt and on the ground
// beyond (game.js), so the bed is a raised rim with lower grass inside.
const rim=2.44,slope=.3,high=.126,low=-.016
// Half a median, from the kerb of one carriageway to the middle. The other
// half comes with the other street. `put` takes four corners and the kind of
// ground from campus-surface.js.
export function medianBed(put,pt,s,e,t,side,from,to,kind){
  const at=(q,o,y)=>pt(q,t+side*o,y)
  const strip=(a,b,c,d,y,h)=>side>0?put(at(s,a,y),at(s,b,h),at(e,d,h),at(e,c,y),kind):put(at(e,c,y),at(e,d,h),at(s,b,h),at(s,a,y),kind)
  const kerb=.18,p=max(kerb,min(rim,from)),q=max(kerb,min(rim,to))
  strip(kerb,p,kerb,q,high,high)
  if(from<=rim&&to<=rim)return
  const g=max(p,min(rim+slope,from)),h=max(q,min(rim+slope,to))
  strip(p,g,q,h,high,low)
  if(from>rim+slope||to>rim+slope)strip(g,max(g,from),h,max(h,to),low,low)
}
