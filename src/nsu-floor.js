// NSU uses local metres and stacked levels, including a court below the plaza.
// The pedestrian polygons don't include the steps between them. Use the same
// triangles that form the treads, ramps and landings, indexed in XZ once.
const cell=n=>Math.floor(n/3)
const key=(x,z)=>x*65536+z
const up=.43,down=.53,seam=.014

export function createNsuFloor(data){
  const grid=new Map(),elements=[]
  function index(group,face,x0,z0,x1,z1){
    for(let i=cell(x0);i<=cell(x1);i++)for(let j=cell(z0);j<=cell(z1);j++){
      const k=key(i,j)
      let bucket=grid.get(k)
      if(!bucket)grid.set(k,bucket={floor:[],walls:[]})
      bucket[group].push(face)
    }
  }
  function barrier(x,y,z,w,h,d,c,s){
    const wall={x,y,z,w,h,d,c,s,kind:0}
    elements.push(wall)
    const dx=Math.abs(c*w)+Math.abs(s*d)+.6,dz=Math.abs(c*d)+Math.abs(s*w)+.6
    index('walls',wall,x-dx,z-dz,x+dx,z+dz)
  }
  function box({c:[x,y,z],h:[w,h,d],q=[0,0,0,1]}){
    // NSU's boxes are upright aside from the tilted handrails. Project
    // each rail's long axis and thickness into a single oriented footprint.
    const [i,j,k,l]=q
    const angle=Math.atan2(2*(j*l-i*k),1-2*(j*j+k*k))
    const c=Math.cos(angle),s=Math.sin(angle)
    if(i||k){
      const cos=Math.abs(1-2*(i*i+k*k)),sin=Math.sqrt(Math.max(0,1-cos*cos))
      const length=w
      w=w*cos+h*sin
      h=h*cos+length*sin
    }
    barrier(x,y-h,z,w,h*2,d,c,s)
  }
  const edges=new Set()
  function mesh({v:vertices,i,s}){
    for(let j=0;j<i.length;j+=3){
      const a=i[j]*3,b=i[j+1]*3,c=i[j+2]*3
      const x=vertices[a],y=vertices[a+1],z=vertices[a+2]
      const bx=vertices[b],by=vertices[b+1],bz=vertices[b+2]
      const cx=vertices[c],cy=vertices[c+1],cz=vertices[c+2]
      const dx=bx-x,dz=bz-z,ex=cx-x,ez=cz-z
      const det=dx*ez-ex*dz
      if(s==='wall'&&Math.abs(det)<1e-6){
        // Pairs of vertical triangles share a projected segment. Retain
        // pillars and walls but let a walker clear individual stair risers.
        const base=Math.min(y,by,cy),top=Math.max(y,by,cy)
        if(top-base<=up)continue
        const x0=Math.min(x,bx,cx),x1=Math.max(x,bx,cx),z0=Math.min(z,bz,cz),z1=Math.max(z,bz,cz)
        const width=x1-x0,depth=z1-z0,len=Math.hypot(width,depth)
        if(len<.001)continue
        const sign=dx*dz+ex*ez<0?-1:1
        const id=[x0,x1,z0,z1,sign,base,top].join(',')
        if(edges.has(id))continue
        edges.add(id)
        barrier((x0+x1)/2,base,(z0+z1)/2,len/2,top-base,.01,width/len,-sign*depth/len)
      }else if(Math.abs(det)>1e-8){
        // The north stair treads have reversed winding. Only the wall mesh
        // represents undersides. Measure edge tolerance in metres to bridge
        // hairline seams where curved theatre treads meet the upper landing.
        const u=ez/det,v=-ex/det,p=-dz/det,q=dx/det
        const floor={x,y,z,u,v,p,q,dy:by-y,ey:cy-y,overhead:s==='wall',
          minU:-seam*Math.hypot(u,v),minV:-seam*Math.hypot(p,q),maxSum:1+seam*Math.hypot(u+p,v+q)}
        index('floor',floor,Math.min(x,bx,cx)-seam,Math.min(z,bz,cz)-seam,
          Math.max(x,bx,cx)+seam,Math.max(z,bz,cz)+seam)
      }
    }
  }
  for(const shape of data.colliders){
    if(shape.t==='box')box(shape)
    else mesh(shape)
  }

  function height(x,z,previous=0,r=.24){
    const bucket=grid.get(key(cell(x),cell(z)))
    if(!bucket)return null
    let floor=-Infinity,ceiling=Infinity
    for(const t of bucket.floor){
      const dx=x-t.x,dz=z-t.z
      const u=dx*t.u+dz*t.v,v=dx*t.p+dz*t.q
      if(u<t.minU||v<t.minV||u+v>t.maxSum)continue
      const h=t.y+u*t.dy+v*t.ey
      if(h>previous+up)ceiling=Math.min(ceiling,h)
      else if(!t.overhead)floor=Math.max(floor,h)
    }
    if(previous-floor>down||ceiling-floor<1.8)return null
    for(const w of bucket.walls){
      if(w.y+w.h<=floor+.29||w.y>=floor+1.8)continue
      const dx=x-w.x,dz=z-w.z
      if(Math.abs(dx*w.c-dz*w.s)<w.w+r&&Math.abs(dx*w.s+dz*w.c)<w.d+r)return null
    }
    return floor
  }
  return {height,elements}
}
