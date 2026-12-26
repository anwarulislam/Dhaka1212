import {PI,TAU,sin,cos,smooth,rng,skin,glass,groom,hair,metal,cloth} from './human-geometry.js'

const kinds={skin,groom,hair,metal,cloth}
// Head bones by the names used in the packs. L is the wearer's own left.
const joint=(look,name)=>({
  head:2,face:2,jaw:look.jaw,
  lidL:look.lids[0],lidR:look.lids[1],lowerLidL:look.lowerLids[0],lowerLidR:look.lowerLids[1],
  browL:look.brows[0],browR:look.brows[1],tie:look.tail?.[0]??2
})[name]??2

// Copy one part of a pack into the growing mesh, normals and all.
export function append(b,look,part,{tone,uv,bind}={}){
  const first=b.p.length/3,{count,position:p,normal:n,rgb,weight,index}=part
  const kind=kinds[part.kind]??cloth,bone=joint(look,part.joint)
  b.kind=kind
  for(let i=0;i<count;i++){
    const j=i*3,x=p[j],y=p[j+1],z=p[j+2]
    b.joint=bone;b.blend=null
    if(weight)b.blend=()=>[2,weight[i]/255]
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
  append(b,look,part,{uv:(x,y)=>[.5-x/sx/190,20+Math.max(0,(y-y0)/sy+132)/236],
    bind:(x,y,z)=>{const w=neckWeight(y,z,y0,z0);if(w>.001)b.blend=()=>[1,w]}})
}
// The throat stays with the clothes, so hiding the head never opens the collar.
export function addNeck(b,look,parts){
  for(const part of pack(parts,'neck'))addSkin(b,look,part)
  b.joint=1;b.blend=null
}
const pack=(parts,name)=>parts.filter(p=>p.part===name)

export function addPortrait(b,look,parts,style='hair'){
  const {y0,z0,scale}=frame(look)
  const seams=[]
  const face=pack(parts,'skin')[0]
  addSkin(b,look,face)
  seams.push(...face.seam)
  look.seams=seams
  eyes(b,look,scale,y0,z0)
  for(const name of ['lid','lash','brow'])for(const part of pack(parts,name))append(b,look,part,part.kind==='skin'?{uv:()=>[0,0]}:{})
  jewellery(b,look,scale,y0,z0)
  look.hairStart=b.p.length/3
  for(const part of pack(parts,style))append(b,look,part)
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
      const lid=.42*smooth(-1,5.4,y)+.16*smooth(6,12,Math.abs(x))+.1*smooth(-2,-5,y)
      const q=(1-lid)*(.985+.03*rand())
      b.point(...p(ex+x,ey+y,z),[200*q,186*q*(1-.03*smooth(7,12,Math.abs(x))),174*q],x/r,5+y/r)
      face(x,y,z)
    },true,true)
    b.joint=look.gaze[s<0?1:0]
    const R=woman?6.55:6.3,rings=[0,.33,.42,.68,.9,1]
    b.grid(22,5,(u,t,i,j)=>{
      const a=TAU*u,q=rings[j],x=R*q*cos(a),y=R*q*sin(a),z=Math.sqrt(r*r-x*x-y*y)+.36+.16*(1-q*q)
      const c=j<2?[7,5,4]:j===5?[26,18,15]:iris.map(v=>v*(j===2?.8:1.12)*(1-.34*smooth(-1.5,4.5,y)))
      b.point(...p(ex+x,ey+y,z),c,x/R,2+y/R)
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
    // One arch per jaw. Shallow dips in its edge separate the teeth.
    b.grid(30,3,(u,v)=>{
      const x=(u-.5)*(low?35:39),a=Math.abs(x),w=low?5.8:7.4
      const gap=Math.abs(((a/w)%1)-.02)<.09?1:0,edge=low?-2.6:-2.2
      const y=lipsY+edge+(low?-1:1)*(v*6.4+.36*gap*(1-v)+.018*a)
      const z=(low?23.2:24.2)-.0145*x*x-.5*gap
      const q=(low?.52:.76)*(1-.013*a)*(1-.34*gap)*(1-.24*v)
      b.point(...p(x,y,z),[232*q,217*q,196*q],.5,7+v)
    },false,!!low)
  }
  b.joint=look.tongue
  bowl(0,lipsY-6.9,15.8,14.5,4.6,5.9,[112,52,54],9,5)
  b.joint=2
}

// Small metal keeps to the ear of the sculpt it hangs from.
function jewellery(b,look,[sx,sy,sz],y0,z0){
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
    }
  }
}
