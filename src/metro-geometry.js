// Arithmetic of a railway, shared by the map script and the game so that both
// put a pier, a platform and a train on exactly the same metre.
const hypot=Math.hypot
export const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
export const lerp=(a,b,t)=>a+(b-a)*t
export const smooth=t=>t*t*(3-2*t)

export function measure(line){
  const at=[0]
  for(let i=1;i<line.length;i++)at.push(at[i-1]+hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]))
  return at
}
export function resample(line,gap){
  const at=measure(line),length=at.at(-1),n=Math.round(length/gap),out=[]
  for(let i=0,j=0;i<=n;i++){
    const s=length*i/n
    while(j<at.length-2&&at[j+1]<s)j++
    const t=(s-at[j])/(at[j+1]-at[j])
    out.push([lerp(line[j][0],line[j+1][0],t),lerp(line[j][1],line[j+1][1],t)])
  }
  return out
}
// Closest point of a polyline, with the distance along it and the side.
export function project(line,at,x,z){
  let best=null
  for(let i=0;i<line.length-1;i++){
    const [a,b]=line[i],dx=line[i+1][0]-a,dz=line[i+1][1]-b,l=dx*dx+dz*dz
    const t=l?clamp(((x-a)*dx+(z-b)*dz)/l,0,1):0,px=a+dx*t,pz=b+dz*t,d=hypot(x-px,z-pz)
    if(!best||d<best.d)best={d,x:px,z:pz,at:at[i]+Math.sqrt(l)*t,i,side:Math.sign((x-px)*dz-(z-pz)*dx)*d}
  }
  return best
}
// One coordinate for everything on the line: metres from the depot end in
// Uttara, growing towards Motijheel. +u is to the left of that direction.
// The points are evenly spaced, so a place is found without a search. `out`
// lets callers in the frame loop keep one object.
export function railway(line){
  const at=measure(line),length=at.at(-1),n=line.length-1
  // One more point beyond each end keeps the spacing even up to the last metre.
  const before=[2*line[0][0]-line[1][0],2*line[0][1]-line[1][1]],after=[2*line[n][0]-line[n-1][0],2*line[n][1]-line[n-1][1]]
  function place(s,out={}){
    const f=clamp(s/length,0,1)*n,i=Math.min(n-1,Math.floor(f)),t=f-i
    const a=i?line[i-1]:before,b=line[i],c=line[i+1],d=i+2>n?after:line[i+2]
    const ax=c[0]-a[0],bx=2*a[0]-5*b[0]+4*c[0]-d[0],cx=3*(b[0]-c[0])+d[0]-a[0]
    const az=c[1]-a[1],bz=2*a[1]-5*b[1]+4*c[1]-d[1],cz=3*(b[1]-c[1])+d[1]-a[1]
    const dx=ax+t*(2*bx+3*t*cx),dz=az+t*(2*bz+3*t*cz),l=hypot(dx,dz)
    out.at=s
    out.x=b[0]+.5*t*(ax+t*(bx+t*cx));out.z=b[1]+.5*t*(az+t*(bz+t*cz))
    out.dx=dx/l;out.dz=dz/l;out.yaw=Math.atan2(dx,dz)
    return out
  }
  return {line,length,place,find:(x,z)=>project(line,at,x,z)}
}
// Do two rectangles touch? Each has a centre, the direction of its first side
// and half its sizes: {x, z, ux, uz, hu, hv}.
export function touch(a,b){
  const dx=b.x-a.x,dz=b.z-a.z
  const apart=(r,s,ax,az,h)=>Math.abs(dx*ax+dz*az)>h+s.hu*Math.abs(s.ux*ax+s.uz*az)+s.hv*Math.abs(s.ux*az-s.uz*ax)
  return !(apart(a,b,a.ux,a.uz,a.hu)||apart(a,b,-a.uz,a.ux,a.hv)||apart(b,a,b.ux,b.uz,b.hu)||apart(b,a,-b.uz,b.ux,b.hv))
}
export const beside=(p,u)=>({x:p.x+p.dz*u,z:p.z-p.dx*u})
// Height between knots [metres, height], with a level start and end to each
// grade so that no train and no passenger meets a kink.
export function profile(knots){
  return s=>{
    let i=1
    while(i<knots.length-1&&knots[i][0]<s)i++
    const [a,h]=knots[i-1],[b,k]=knots[i]
    return h+(k-h)*smooth(clamp((s-a)/(b-a),0,1))
  }
}
