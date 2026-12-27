// Ponds of the halls. The game draws water level with the ground. On campus
// the banks are what one remembers, so a pond is sunk here without cutting
// the ground: bank, steps and water are drawn first, then a lid that nobody
// sees keeps everything flat, ground and city water, out of the opening.
import * as T from 'three'
import {area,bounds,edges} from './campus-plan.js'
import {createGround} from './campus-surface.js'

const {abs,hypot,max,min}=Math
export const waterLine=-.78
let lid,fallback
const cover=()=>lid??=new T.MeshBasicMaterial({colorWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-6})
// The city's own water moves already. Share its material when it is there.
function water(scene){
  let root=scene;while(root.parent)root=root.parent
  for(const o of root.children)if(o.isMesh&&o.material?.normalMap&&o.material.color?.getHex()===0x315755)return o.material
  return fallback??=new T.MeshStandardMaterial({color:0x2f5148,metalness:.3,roughness:.2})
}
// Outline moved inward by d, corner by corner.
export function inset(ring,d){
  const n=ring.length
  return ring.map((b,i)=>{
    const a=ring[(i+n-1)%n],c=ring[(i+1)%n],l=hypot(b[0]-a[0],b[1]-a[1])||1,m=hypot(c[0]-b[0],c[1]-b[1])||1
    const p=[-(b[1]-a[1])/l,(b[0]-a[0])/l],q=[-(c[1]-b[1])/m,(c[0]-b[0])/m],k=max(.4,1+p[0]*q[0]+p[1]*q[1])
    return [b[0]+(p[0]+q[0])*d/k,b[1]+(p[1]+q[1])*d/k]
  })
}
export function createPonds({ring:shape,ghats=[]},scene){
  const ring=area(shape)>0?shape:[...shape].reverse(),ground=createGround(),b=bounds(ring)
  const sphere=new T.Sphere(new T.Vector3((b[0]+b[2])/2,-.5,(b[1]+b[3])/2),hypot(b[2]-b[0],b[3]-b[1])/2+2)
  const lip=inset(ring,.34),foot=inset(ring,2.7),n=ring.length,at=(p,y)=>[p[0],y,p[1]]
  for(let i=0;i<n;i++){
    const j=(i+1)%n
    // A low brick wall holds the edge, below it an earth bank runs down.
    ground.face([at(ring[i],-.02),at(ring[j],-.02),at(lip[j],-.03),at(lip[i],-.03)],'step',0xd8c6b4)
    ground.face([at(lip[i],-.03),at(lip[j],-.03),at(lip[j].map((v,k)=>v+(foot[j][k]-lip[j][k])*.04),-.36),at(lip[i].map((v,k)=>v+(foot[i][k]-lip[i][k])*.04),-.36)],'step')
    ground.face([at(lip[i].map((v,k)=>v+(foot[i][k]-lip[i][k])*.04),-.34),at(lip[j].map((v,k)=>v+(foot[j][k]-lip[j][k])*.04),-.34),at(foot[j],-1.15),at(foot[i],-1.15)],'earth',0xc9d2ad)
  }
  // Steps down to the water, wide enough to sit on in the evening. The one on
  // the east bank in Jagannath Hall is of red brick, with two pylons.
  for(const [x,z,w,red] of ghats){
    let best=null
    for(const e of edges(ring)){const d=abs((x-e.x)*e.nx+(z-e.z)*e.nz)+max(0,abs((x-e.x)*e.nz-(z-e.z)*e.nx)-e.l/2);if(!best||d<best.d)best={d,e}}
    const {e}=best,half=min(w,e.l-.6)/2,s=max(-e.l/2+half,min(e.l/2-half,(x-e.x)*e.nz-(z-e.z)*e.nx)),mx=e.x+e.nz*s,mz=e.z-e.nx*s
    const p=(u,d,y)=>[mx+e.nz*u-e.nx*d,y,mz-e.nx*u-e.nz*d],count=8,run=.46,rise=.15
    for(let i=0;i<count;i++){
      const y=-.015-i*rise,d=i*run
      ground.face([p(-half,d,y),p(half,d,y),p(half,d+run,y),p(-half,d+run,y)],red?'brick':'stone',red?i%2?0xf2d6c8:0xffffff:i%2?0xd9d2c4:0xe6dfd1)
      ground.upright(p(-half,d+run,0),p(half,d+run,0),y-rise,y,[-e.nx,-e.nz],'step',red?0xffffff:0xe0c9b6)
    }
    for(const k of [-1,1]){
      const u=k*(half+.22)
      ground.face([p(u-.24,-.1,.34),p(u+.24,-.1,.34),p(u+.24,count*run,.34),p(u-.24,count*run,.34)],'concrete',0xe2dccd)
      for(const o of [-.24,.24])ground.upright(p(u+o,-.1,0),p(u+o,count*run,0),-1.2,.34,[e.nz*Math.sign(o),-e.nx*Math.sign(o)],'step')
      ground.upright(p(u-.24,-.1,0),p(u+.24,-.1,0),-.05,.34,[e.nx,e.nz],'step')
      ground.upright(p(u-.24,count*run,0),p(u+.24,count*run,0),-1.2,.34,[-e.nx,-e.nz],'step')
    }
  }
  const bank=ground.mesh(sphere)
  bank.renderOrder=-10;bank.name='Campus pond bank'
  const flat=(r,y)=>{
    const g=new T.BufferGeometry(),xyz=[],uv=[],normal=[],index=[]
    for(const [x,z] of r){xyz.push(x,y,z);uv.push(x/342,z/342);normal.push(0,1,0)}
    for(const [i,j,k] of T.ShapeUtils.triangulateShape(r.map(([x,z])=>new T.Vector2(x,z)),[]))index.push(i,k,j)
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('normal',new T.Float32BufferAttribute(normal,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index)
    g.boundingSphere=sphere.clone();return g
  }
  const surface=new T.Mesh(flat(inset(ring,.3),waterLine),water(scene))
  surface.renderOrder=-10;surface.name='Campus pond water'
  const top=new T.Mesh(flat(ring,-.012),cover())
  top.renderOrder=-9;top.name='Campus pond opening';top.layers.set(1)
  return [bank,surface,top]
}
