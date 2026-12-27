import {districtStyle as districtAt,zoneAt} from './district.js'
import {rows,stands} from './district-kerbs.js'
// Measurements in metres. A parcel's origin is the centre of its shopfront.
// +Z in local space points into the street, local +X follows the footpath.
export const CELL=80
export const hash=(x,z)=>{
  let n=Math.imul(Math.round(x*11),73856093)^Math.imul(Math.round(z*11),19349663)
  n=Math.imul(n^(n>>>16),0x7feb352d)
  n=Math.imul(n^(n>>>15),0x846ca68b)
  return (n^(n>>>16))>>>0
}
export function random(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
export function districtStyle(name){
  if(/old dhaka|sadarghat|islampur|lalbagh|chaw[kb]|bangshal|w[aá]ri|sutrapur|kotwali|ahsan|shankhari|keraniganj/i.test(name))return 'historic'
  if(/gulshan|banani|karw[aá]n|kawran|motijheel|paltan|dilkusha|mohakhali/i.test(name))return 'office'
  if(/tejgaon|shyampur|gazipur|tongi|industrial|demra/i.test(name))return 'mills'
  if(/dhanmondi|uttara|baridhara|cantonment|ramna|hatirjheel|bashundhara/i.test(name))return 'garden'
  return 'mixed'
}

// Project the safe corridor of a road onto a proposed building frontage.
// Clipping to the local rectangle and the street's normal protects skew
// junctions, curves and closely-spaced parallel carriageways.
function fit(a,roads,d,strip){
  let left=-a.w*.5,right=-left
  for(const e of roads){
    const r=e.width*.5+strip
    const dx=e.start.x-a.x,dz=e.start.z-a.z
    const y0=-(dx*a.fx+dz*a.fz)
    const ex=e.end.x-a.x,ez=e.end.z-a.z
    const y1=-(ex*a.fx+ez*a.fz)
    if((y0<=-r&&y1<=-r)||(y0>d+r&&y1>d+r))continue
    const x0=dx*a.fz-dz*a.fx,x1=ex*a.fz-ez*a.fx
    let from=Math.min(x0,x1)-r,to=Math.max(x0,x1)+r
    if(from>=right||to<=left)continue
    const dy=y1-y0
    if(Math.abs(dy)>.0001){
      const k=(x1-x0)/dy,b=x0-y0*k
      const shoulder=r*Math.sqrt(1+k*k)
      from=Math.max(from,b-shoulder+Math.min(0,k*d))
      to=Math.min(to,b+shoulder+Math.max(0,k*d))
    }
    if(from>=right||to<=left)continue
    if(from-left>right-to)right=from
    else left=to
    if(right-left<4.74)return
  }
  const move=(left+right)*.5
  return {...a,x:a.x+move*a.fz,z:a.z-move*a.fx,w:right-left,d}
}

// Rear neighbours can share a party wall, but the openings on an adjacent
// street must remain exposed. Clip the depth against their frontage lines.
function depthAgainstNeighbours(a,sites) {
  let back=a.d
  for(const n of sites){
    if(n===a)continue
    const dx=n.x-a.x,dz=n.z-a.z
    if(dx*dx+dz*dz>34*34)continue
    const cs=n.fx*a.fx+n.fz*a.fz
    if(cs>.95)continue
    const q=dx*a.fz-dz*a.fx,h=-(dx*a.fx+dz*a.fz)
    const half=n.w*.5,b=n.fx*a.fz-n.fz*a.fx
    if(h+Math.abs(b)*half<0||h-Math.abs(b)*half>back)continue
    let l=-half,r=half
    if(Math.abs(cs)<.001){
      if(Math.abs(q)>a.w*.5)continue
    }else{
      const y=-q/cs,x=a.w*.5/Math.abs(cs)
      l=Math.max(l,y-x);r=Math.min(r,y+x)
      if(l>=r)continue
    }
    const deep=h+Math.max(b*l,b*r)
    if(deep<0)continue
    const limit=h+Math.min(b*l,b*r)-.27
    if(limit<3.48&&n.priority<a.priority)continue
    back=Math.min(back,limit)
  }
  return back
}
function forbidden(city,p){
  const blocked=(x,z)=>city.isWater(x,z)||city.isPark?.(x,z)
  if(blocked(p.x,p.z)||blocked(p.x-p.fx*p.d,p.z-p.fz*p.d))return true
  const u=p.w*.46
  for(const s of [-u,u]){
    const x=p.x+p.fz*s,z=p.z-p.fx*s
    if(blocked(x,z)||blocked(x-p.fx*p.d,z-p.fz*p.d))return true
  }
  return false
}

// Poles, trees and planters at the kerb in front of a plot, as [x, half
// length] in its own metres, so that a yard can put its gate between them.
function kerbBefore(a,{edge:e,side}){
  const row=rows[zoneAt((e.start.x+e.end.x)/2,(e.start.z+e.end.z)/2)]
  if(!row?.slots)return
  const tx=(e.end.x-e.start.x)/e.length,tz=(e.end.z-e.start.z)/e.length
  const at=(a.x-e.start.x)*tx+(a.z-e.start.z)*tz
  return stands(e,row).map(([t,r])=>[(at-t)*side,r]).filter(([x,r])=>Math.abs(x)<a.w/2+r)
}

// The strip between the two carriageways of a big street is no building
// ground. True for the side of this street that faces its twin close by.
// The map writes the same highway with and without spaces.
const twins=new WeakMap(),plain=name=>(name||'').replace(/[^\p{L}\p{N}]/gu,'')
function facesTwin(city,e,fx,fz,side){
  let found=twins.get(e)
  if(!found){
    twins.set(e,found={})
    const x=(e.start.x+e.end.x)/2,z=(e.start.z+e.end.z)/2,ax=e.end.x-e.start.x,az=e.end.z-e.start.z
    const name=plain(e.name)
    for(const o of city.nearby(x,z,e.width+26)){
      if(o===e||plain(o.name)!==name||o.length<12||o.width<9)continue
      const bx=o.end.x-o.start.x,bz=o.end.z-o.start.z
      if(Math.abs(ax*bx+az*bz)<.97*Math.hypot(ax,az)*Math.hypot(bx,bz))continue
      const along=((x-o.start.x)*bx+(z-o.start.z)*bz)/(bx*bx+bz*bz)
      if(along<-.1||along>1.1)continue
      const u=o.start.x+bx*along-x,v=o.start.z+bz*along-z,away=Math.hypot(u,v),strip=away-(e.width+o.width)/2
      // Which side it lies on, for the lots that look away from the median.
      if(strip>.5&&strip<16)found[u*fx*side+v*fz*side<0?1:-1]=true
    }
  }
  return found[side]
}

export function frontages(city,ix,iz) {
  const cx=(ix+.5)*CELL,cz=(iz+.5)*CELL
  const nearby=Array.from(city.nearby(cx,cz,CELL*.71+95))
  const sites=[],street=new Map()
  for(const e of nearby){
    if(e.length<4.95||e.bridge||e.kind==='motorway'||e.tunnel)continue
    const dx=e.end.x-e.start.x,dz=e.end.z-e.start.z
    const length=Math.hypot(dx,dz)
    const tx=dx/length,tz=dz/length
    const arterial=e.width>=11
    for(const side of [-1,1]){
      const fx=tz*side,fz=-tx*side
      if(arterial&&e.name&&facesTwin(city,e,fx,fz,side))continue
      const jitter=random(hash(e.start.x+fx,e.start.z+fz))
      const n=Math.max(1,Math.round(length/(arterial?13+jitter()*8:8.8+jitter()*5)))
      const span=length/n
      // Visit only the portion of a long road which can touch this tile.
      const p=((cx-e.start.x)*tx+(cz-e.start.z)*tz)/span
      const window=Math.ceil((CELL*.71+50)/span)
      for(let i=Math.max(0,Math.floor(p)-window);i<Math.min(n,Math.ceil(p)+window);i++){
        const t=(i+.5)/n,x=e.start.x+dx*t,z=e.start.z+dz*t
        const seed=hash(x-fx*7,z-fz*7)
        const rng=random(seed)
        const offset=e.width*.5+3.55+rng()**3*.82
        const a={x:x-fx*offset,z:z-fz*offset,fx,fz,w:span-.19-rng()**5*.91,seed,arterial,priority:e.width+rng()}
        if(Math.abs(a.x-cx)>CELL*.5+34||Math.abs(a.z-cz)>CELL*.5+34)continue
        const owner=Math.floor(a.x/CELL)===ix&&Math.floor(a.z/CELL)===iz
        const depth=arterial?12+rng()*6:8+rng()*4
        let best,score=0
        for(const d of [depth,depth*.65,4]){
          const lot=fit(a,nearby,d,3.27)
          if(!lot)continue
          const value=lot.w*d**.26
          if(value>score&&!forbidden(city,lot)){
            best=lot;score=value
            if(lot.w>a.w*.94)break
          }
        }
        if(best){
          best.owner=owner
          sites.push(best)
          if(owner)street.set(best,{edge:e,side})
        }
      }
    }
  }
  const result=[]
  for(const a of sites){
    if(!a.owner)continue
    const d=depthAgainstNeighbours(a,sites)
    if(d<3.48)continue
    const style=districtStyle(city.district(a))
    const district=districtAt(a.x,a.z)
    let commons=0
    if(district==='mirpur'&&d>7)for(const sign of [-1,1]){
      const u=sign*(a.w*.5+3)
      if(city.isPark?.(a.x+a.fz*u-a.fx*d*.5,a.z-a.fx*u-a.fz*d*.5))commons=sign
    }
    // The zone only shapes what is drawn. It never enters a random sequence.
    const zone=zoneAt(a.x,a.z),kerb=zone&&kerbBefore(a,street.get(a))
    result.push({...a,d,style,district,commons,zone,...(kerb&&{kerb})})
  }
  return result
}
