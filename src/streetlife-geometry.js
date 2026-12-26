import * as T from 'three'
import {vertexNormals} from './mesh-math.js'
import {complete} from './build-ahead.js'

const colors = new Map()
function color(c) {
  if (!colors.has(c)) colors.set(c, new T.Color(c))
  return colors.get(c)
}

// Compact world-space batches. Street pieces are authored along +Z, with
// the road on the -X side, then reflected and turned into place per block.
export class Batch {
  constructor(skinned = false) {
    this.p = []; this.c = []; this.i = []; this.uv = []
    this.skinned = skinned
    this.bones = []; this.weights = []
    this.joint = 0
    this.place(0,0,1,false)
  }
  place(x,z,side,across) {
    this.x = x; this.z = z; this.s = side; this.across = across
    this.flip = (side === -1) !== across
  }
  point(x,y,z,c,u=.998,v=.002) {
    if(this.across) this.p.push(z+this.x,y,x*this.s+this.z)
    else this.p.push(x*this.s+this.x,y,z+this.z)
    const col = color(c)
    this.c.push(col.r,col.g,col.b)
    this.uv.push(u,v)
    if (this.skinned) {
      this.bones.push(this.joint,0,0,0)
      this.weights.push(1,0,0,0)
    }
  }
  tri(a,b,c) {
    if(this.flip) this.i.push(c,b,a)
    else this.i.push(a,b,c)
  }
  quad(a,b,c,d,col,tile=null,reverse=false) {
    const k = this.p.length/3
    if(tile !== null) {
      const [x,y,w,h]=tile
      const u = x/2048, v = 1-y/2048, u2 = u+w/2048, v2 = v-h/2048
      this.point(...a,col,reverse?u2:u,v2); this.point(...b,col,reverse?u:u2,v2)
      this.point(...c,col,reverse?u:u2,v); this.point(...d,col,reverse?u2:u,v)
    } else {
      this.point(...a,col); this.point(...b,col); this.point(...c,col); this.point(...d,col)
    }
    this.tri(k,k+1,k+2); this.tri(k,k+2,k+3)
  }
  box(x,y,z,w,h,d,col) {
    const l=x-w/2,r=x+w/2,a=y-h/2,b=y+h/2,n=z-d/2,f=z+d/2
    const A=[l,a,n],B=[r,a,n],C=[r,a,f],D=[l,a,f]
    const E=[l,b,n],F=[r,b,n],G=[r,b,f],H=[l,b,f]
    this.quad(B,A,E,F,col); this.quad(C,B,F,G,col); this.quad(D,C,G,H,col)
    this.quad(A,D,H,E,col); this.quad(H,G,F,E,col); this.quad(A,B,C,D,col)
  }
  sign(x,y,z,w,h,tile,col=0xffffff) {
    const a=y-h/2,b=y+h/2,n=z-w/2,f=z+w/2
    this.quad([x,a,n],[x,a,f],[x,b,f],[x,b,n],col,tile,this.flip)
  }
  tube(a,b,r,col,N=5,s=r,caps=false) {
    const k=this.p.length/3
    let dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2]
    const L=Math.hypot(dx,dy,dz) || 1
    dx/=L; dy/=L; dz/=L
    const l=Math.hypot(dx,dz)
    const x=l>1e-6?dz/l:1,z=l>1e-6?-dx/l:0
    const i=-z*dy,j=z*dx-x*dz,h=x*dy
    for(let q=0;q<N;q++){
      const theta=q*2*Math.PI/N,cs=Math.cos(theta),sn=Math.sin(theta)
      const X=x*cs+i*sn,Y=j*sn,Z=z*cs+h*sn
      this.point(a[0]+r*X,a[1]+r*Y,a[2]+r*Z,col)
      this.point(b[0]+s*X,b[1]+s*Y,b[2]+s*Z,col)
      const p=k+q*2,t=k+(q+1)%N*2
      this.tri(p,p+1,t); this.tri(t,p+1,t+1)
      if(caps && q>0 && q<N-1){
        this.tri(k,p,t); this.tri(k+1,t+1,p+1)
      }
    }
  }
  // Elliptical body cross-sections [height, half width, half depth, z, x].
  loft(x,y,z,sections,col,N=10) {
    let prev
    for(const [height,w,d,oz=0,ox=0,tint=col] of sections){
      const k=this.p.length/3
      for(let j=0;j<N;j++){
        const t=j*2*Math.PI/N
        this.point(x+ox+w*Math.cos(t),y+height,z+oz+d*Math.sin(t),tint)
        if(prev!==undefined) {
          const l=(j+1)%N
          this.tri(prev+j,k+j,prev+l); this.tri(prev+l,k+j,k+l)
        }
      }
      prev=k
    }
  }
  oval(x,y,z,w,h,d,c,n=8) {
    this.loft(x,y,z,[[-h,0,0],[-h*.65,w*.78,d*.78],[0,w,d],[h*.65,w*.78,d*.78],[h,0,0]],c,n)
  }
  geometry() {return complete(this.assemble())}
  *assemble() {
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(this.p,3))
    g.setAttribute('color',new T.Float32BufferAttribute(this.c,3))
    yield
    g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2))
    if(this.skinned){
      g.setAttribute('skinIndex',new T.Uint16BufferAttribute(this.bones,4))
      g.setAttribute('skinWeight',new T.Float32BufferAttribute(this.weights,4))
    }
    yield
    g.setIndex(this.i)
    yield
    vertexNormals(g)
    yield
    g.computeBoundingSphere()
    return g
  }
  mesh(material, cast=true) {
    const m=new T.Mesh(this.geometry(),material)
    m.castShadow=cast; m.receiveShadow=true
    return m
  }
}
