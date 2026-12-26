import {PI,TAU,sin,cos,mix,smooth,rng,shade,skin,glass,groom,hair,metal,cloth} from './human-geometry.js'
import {headwear} from './human-uniforms.js'
import {complete} from './build-ahead.js'

const kinds={skin,groom,hair,metal,cloth}
// Head bones by the names used in the packs. L is the wearer's own left.
const joint=(look,name)=>({
  head:2,face:2,jaw:look.jaw,
  lidL:look.lids[0],lidR:look.lids[1],lowerLidL:look.lowerLids[0],lowerLidR:look.lowerLids[1],
  browL:look.brows[0],browR:look.brows[1],tie:look.tail?.[0]??2
})[name]??2

// Copy one part of a pack into the growing mesh, normals and all.
export function append(b,look,part,{tone,uv,bind,kind=kinds[part.kind]??cloth}={}){
  const first=b.p.length/3,{count,position:p,normal:n,rgb,weight,index}=part
  const bone=joint(look,part.joint)
  b.kind=kind
  for(let i=0;i<count;i++){
    const j=i*3,x=p[j],y=p[j+1],z=p[j+2]
    b.joint=bone;b.blend=null
    // Lids share their weight with the head, long hair with the chest and
    // the loose end of a ponytail with its second joint.
    if(weight)b.blend=()=>[part.joint==='tie'?look.tail?.[1]??2:bone===2?1:2,weight[i]/255]
    if(bind)bind(x,y,z,i)
    const c=tone?tone(i,x,y,z):[rgb[j],rgb[j+1],rgb[j+2]]
    if(uv){const [u,v]=uv(x,y,z,i);b.point(x,y,z,c,u,v)}
    else b.point(x,y,z,c,part.uv?.[i*2]??0,part.uv?.[i*2+1]??0)
    b.carve(n[j],n[j+1],n[j+2])
  }
  for(let i=0;i<index.length;i+=3)b.tri(first+index[i],first+index[i+1],first+index[i+2])
  b.joint=2;b.blend=null
  return first
}

// The head turns on the neck. Everything above the jaw follows it completely
// and the throat eases into the collarbones, which belong to the chest.
function neckWeight(y,z,y0,z0){
  const up=(y-y0)*930,forward=(z0-z)*950
  const jaw=-96+Math.min(130,Math.max(0,24-forward))*.45
  return smooth(6,86,jaw-up)
}
const frame=({woman,large})=>({y0:woman?1.61:1.617,z0:woman?-.083:-.091,
  scale:[(woman?1.092:large?1.169:1.103)*.001,(woman?1.076:1.064)*.001,(woman?1.052:1.044)*.001]})
// Art skin is marked by v above 20, which selects the portrait shading.
function addSkin(b,look,part){
  const {y0,z0,scale:[sx,sy]}=frame(look)
  append(b,look,part,{uv:(x,y)=>[.5-x/sx/190,20+Math.abs((y-y0)/sy+132)/236],
    bind:(x,y,z)=>{const w=neckWeight(y,z,y0,z0);if(w>.001)b.blend=()=>[1,w]}})
}
// The throat stays with the clothes, so hiding the head never opens the collar.
export function addNeck(b,look,parts){
  if(look.wear)b.fit=look.fit.skin
  for(const part of pack(parts,'neck'))addSkin(b,look,part)
  b.fit=null
  b.joint=1;b.blend=null
}
const pack=(parts,name)=>parts.filter(p=>p.part===name)

// Two people behind a counter or in later life share a number, not a face.
export const faceOf=({id,woman,senior})=>id===6&&woman?14:id===4&&senior?15:id
export const addPortrait=(b,look,parts)=>complete(portraitHead(b,look,parts))
export function* portraitHead(b,look,parts){
  const {y0,z0,scale}=frame(look),{id,style,uniform}=look
  const face=pack(parts,'skin')[0]
  addSkin(b,look,face)
  yield
  look.seams=[...face.seam]
  eyes(b,look,scale,y0,z0)
  yield
  for(const name of ['lid','lash','brow','beard'])for(const part of pack(parts,name))append(b,look,part,part.kind==='skin'?{uv:()=>[0,0]}:{})
  yield
  jewellery(b,look,scale,y0,z0,face)
  if(id===4||id===13)spectacles(b,look,scale,y0,z0)
  if(id===2)sunglasses(b,scale,y0,z0)
  look.hairStart=b.p.length/3
  yield
  const cap=uniform&&id===9?1.672:9
  for(const part of pack(parts,style?'hair'+style:'hair'))append(b,look,cap<9?below(part,cap):part)
  yield
  if(uniform)headwear(b,id)
  else for(const part of pack(parts,'tupi'))append(b,look,part)
}
// Hair under a cap stops at its rim.
function below(part,y){
  const {index:f,position:p}=part,index=[]
  for(let i=0;i<f.length;i+=3)if(Math.max(p[f[i]*3+1],p[f[i+1]*3+1],p[f[i+2]*3+1])<y)index.push(f[i],f[i+1],f[i+2])
  return {...part,index}
}

function eyes(b,look,[sx,sy,sz],y0,z0){
  const {woman,id}=look,rand=rng(id*97+11)
  const p=(x,y,z)=>[-x*sx,y0+y*sy,z0-z*sz]
  const eyeX=woman?28.46:29.56,ey=woman?-.48:-1.437,r=woman?14.47:14.944
  const lipsY=woman?-61.46:-71.34
  // Near-black browns, a little different from person to person.
  const iris=[[46,25,15],[40,22,14],[52,28,15],[36,21,14]][id%4]
  const face=(x,y,z)=>b.carve(-x/r,y/r,-z/r)
  for(const s of [-1,1]){
    const ex=s*eyeX
    b.kind=glass;b.joint=2
    // Only the front of the globe can ever be seen.
    b.grid(18,9,(u,t)=>{
      const a=TAU*u,h=t*1.24,x=r*sin(h)*cos(a),y=r*sin(h)*sin(a),z=r*cos(h)
      const lid=.5*smooth(-1.5,5,y)+.24*smooth(5,12,Math.abs(x))+.12*smooth(-2,-5,y)
      const q=(1-lid)*(.985+.03*rand())
      b.point(...p(ex+x,ey+y,z),[172*q,156*q*(1-.07*smooth(6,12,Math.abs(x))),144*q*(1-.08*smooth(6,12,Math.abs(x)))],x/r,5+y/r)
      face(x,y,z)
    },true,true)
    b.joint=look.gaze[s<0?1:0]
    const R=woman?6.55:6.3,rings=[0,.33,.42,.68,.9,1]
    b.grid(22,5,(u,t,i,j)=>{
      // Relaxed eyes look a little apart, not at the tip of the nose.
      const a=TAU*u,q=rings[j],x=R*q*cos(a)+s*(woman?.35:.85),y=R*q*sin(a),z=Math.sqrt(r*r-x*x-y*y)+.36+.16*(1-q*q)
      const c=j<2?[7,5,4]:j===5?[26,18,15]:iris.map(v=>v*(j===2?.8:1.12)*(1-.34*smooth(-1.5,4.5,y)))
      b.point(...p(ex+x,ey+y,z),c,q*cos(a),2+y/R)
      face(x*.9,y*.9,z)
    },true,true)
  }
  look.oralStart=b.p.length/3
  mouth(b,look,p,lipsY)
  look.oralEnd=b.p.length/3
  while(look.seams.length<b.p.length/3-look.faceBase)look.seams.push(NaN)
}

// A dark mouth, two rows of teeth and a tongue, out of sight until speech.
function mouth(b,look,p,lipsY){
  b.kind=skin
  const bowl=(x,y,z,w,h,d,c,nu,nv)=>b.grid(nu,nv,(u,t)=>{
    const a=TAU*u,q=PI*t
    b.point(...p(x+w*sin(q)*cos(a),y+h*cos(q),z+d*sin(q)*sin(a)),c)
  },true)
  b.joint=2
  bowl(0,lipsY-4,11.8,22,13.4,7.3,[40,17,20],10,5)
  for(const low of [0,1]){
    b.joint=low?look.jaw:2
    // One arch per jaw. The shader draws the gaps, one tooth to each unit of u.
    b.grid(22,3,(u,v)=>{
      const x=(u-.5)*(low?35:39),a=Math.abs(x),w=low?5.8:7.6
      const bite=.5*Math.abs(cos(PI*a/w)),edge=low?-2.7:-2.2
      const y=lipsY+edge+(low?-1:1)*(v*6.4+.3*(1-bite)*(1-v)+.018*a)
      const z=(low?23.2:24.2)-.0145*x*x
      const q=(low?.56:.78)*(1-.013*a)*(1-.24*v)
      b.point(...p(x,y,z),[232*q,217*q,196*q],a/w,7+v)
    },false,!!low)
  }
  b.joint=look.tongue
  bowl(0,lipsY-6.9,15.8,14.5,4.6,5.9,[112,52,54],9,5)
  b.joint=2
}

// Small metal keeps to the ear of the sculpt it hangs from.
function jewellery(b,look,[sx,sy,sz],y0,z0,face){
  const {id,woman}=look
  if(!woman)return
  const p=([x,y,z])=>[-x*sx,y0+y*sy,z0-z*sz],ear=[72,-45,-61]
  b.joint=2;b.kind=metal
  const silver=id===4||id===8,colour=silver?0xc2c9cb:0xefbb62
  for(const s of [-1,1]){
    const [x,y,z]=[ear[0]*s,ear[1],ear[2]]
    b.oval(...p([x,y,z]),.0033,.0035,.003,colour,7)
    if(silver){
      const hoop=id===4?7.9:9.6
      b.path(Array.from({length:17},(_,i)=>p([x+s*hoop*cos(i*TAU/16)*.35,y-hoop+hoop*sin(i*TAU/16),z+hoop*cos(i*TAU/16)*.94])),.0007,colour,5)
      if(id===8)b.oval(...p([x,y-2*hoop-3,z]),.0033,.0042,.0033,0xb0332f,8)
    }else{
      // Small gold jhumka: a stem, a bell and beads round its rim.
      b.tube(p([x,y,z]),p([x,-55,z]),.0007,0xdeaf51,5)
      b.tube(p([x,-55,z]),p([x,-61,z]),.0014,0xc39a55,9,.0058,true)
      for(let k=0;k<7;k++)b.oval(...p([x+cos(k*TAU/7)*4.9,-62,z+sin(k*TAU/7)*4.9]),.0011,.0016,.0011,0xe2d1a8,4)
    }
  }
  if(silver)return
  // A stud in the wing of the nose, found on this person's own sculpt.
  const {position:q}=face
  let best=9,pin=null
  for(let i=0;i<q.length;i+=3){
    const d=Math.hypot(q[i]+12.4*sx,q[i+1]-y0+35.4*sy)
    if(q[i+2]<z0-.012&&d<best){best=d;pin=i}
  }
  if(pin!=null)b.oval(q[pin]-.0004,q[pin+1],q[pin+2]-.0006,.0012,.0012,.0011,0xf3c67c,8)
}

function spectacles(b,{id},[sx,sy,sz],y0,z0){
  const p=([x,y,z])=>[-x*sx,y0+y*sy,z0-z*sz],square=id===13
  b.joint=2;b.kind=metal
  for(const s of [-1,1]){
    const lens=Array.from({length:29},(_,i)=>{
      const q=i*TAU/28,shape=x=>Math.sign(x)*Math.abs(x)**(square?.66:.94)
      return p([s*(31+22*shape(cos(q))),14*shape(sin(q))-2,30-6*cos(q)])
    })
    b.path(lens,square?.0011:.0015,square?0x887054:0x2c2520,6)
    // The arm bends out to clear the cheek, then hooks behind the ear.
    const arm=[[52,4,24],[61,4,22],[71,5,8],[76,5,-21],[78,3,-53],[74,-5,-71],[72,-18,-80]]
    b.path(arm.map(([x,y,z])=>p([s*x,y,z])),t=>.0013+.0006*t*t,0x342825,5,12)
    b.oval(...p([53*s,4,24]),.0025,.0018,.0014,square?0xac8e65:0x514032,6)
    b.oval(...p([10*s,-5,25]),.0016,.0038,.0017,square?0xac8e65:0x514032,6)
  }
  b.path([p([-10,1,31]),p([0,3,32.5]),p([10,1,31])],.0014,0x382a20,5,6)
}
function sunglasses(b,[sx,sy,sz],y0,z0){
  const p=([x,y,z])=>[-x*sx,y0+y*sy,z0-z*sz],power=(v,k)=>Math.sign(v)*Math.abs(v)**k
  b.joint=2
  for(const s of [-1,1]){
    const rim=t=>{
      const x=33+25*power(cos(t),.67)*(1+sin(t)*.064),y=17*power(sin(t),.682)-2
      return [x*s,y,35-(x-30)*.33+y*.089]
    }
    b.kind=glass
    b.grid(26,4,(u,t)=>{
      const [x,y,z]=rim(u*TAU)
      b.point(...p([mix(33*s,x,t),mix(-2,y,t),mix(36,z,t**1.32)]),shade(0x29312d,.68+.032*y*t))
    },true)
    b.kind=hair
    b.path(Array.from({length:27},(_,i)=>p(rim(i*TAU/26))),.0021,0x151413,6)
    b.path([[s*57,8,25],[s*68,9,17],[s*78,5,-33],[s*75,2,-84]].map(p),.0021,0x191917,6,10)
    b.kind=metal
    b.oval(...p([s*58,9,27]),.0015,.0013,.0014,0xe6bc73,6)
  }
  b.kind=hair
  b.path([p([-10,6,41]),p([0,8,42.5]),p([10,6,41])],.0024,0x181718,7,6)
}
