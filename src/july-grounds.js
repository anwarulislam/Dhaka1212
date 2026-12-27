// The grounds of the July museum: walls, lawns, the brick path, the memorial,
// the stage, the pond, the cells and the trees. That the memorial, the cells,
// the pond and the sculptures lie south of the path is published. Where
// exactly they lie, and what is drawn here in their place, is ours.
import * as T from 'three'
import {inside as within,skirts} from './sangsad-map.js'
import {mason,straight,outline,mortar} from './sangsad-mason.js'
import {grove,haze} from './sangsad-grounds.js'
import {path,garden,memorial,stage,pond,cells,mirpur,lakeRoad,wallU,southWall,northWall,sides,boards,boardSize,gate,gateU,
  porch,poles,poleSign,streetWalls,gardenWalls,gardenBenches,indoors,plinth} from './july-map.js'

const {PI,hypot,sin,cos,abs,min,max}=Math
const turf=0x55693a,brickway=0x725142,kerb=0xa39d90,tile=0x8a8172,red=0x7a5142,stone=0xb0a899,steel=0x2c3032
const wobble=(i,k)=>sin(i*12.9898+k*78.233)*43758.5453%1
export function distanceTo(line,u,v){
  let best=1e9
  for(let i=1;i<line.length;i++){
    const [a,b]=line[i-1],[p,q]=line[i],x=p-a,z=q-b,t=max(0,min(1,((u-a)*x+(v-b)*z)/(x*x+z*z||1)))
    best=min(best,hypot(u-a-x*t,v-b-z*t))
  }
  return best
}
// Low mounds in rows stand for the graves.
export function mounds(low=false){
  const list=[]
  for(let u=-290;u<-242;u+=low?4.4:2.9)for(let v=13;v<47;v+=low?3.4:2.25)if(u>wallU(v)+5&&v<southWall(u)-3.4&&distanceTo(garden,u,v)>4)list.push([u,v])
  return list
}
let plants
export function planting(){
  if(plants)return plants
  const trees=[],palms=[]
  // Old trees along both sides of the drive, fruit trees on the lawn beside it.
  for(let u=-296;u<30;u+=11.5)for(const s of [-1,1])trees.push([u+3*wobble(u,s),-52+s*8.6+2*wobble(u,s+4)-(u>-60?(u+60)*-.12:0),8.6+2.4*wobble(u,s+7)])
  for(let i=0;i<150;i++)trees.push([-292+350*abs(wobble(i,1)),-84+168*abs(wobble(i,2)),7+3.4*abs(wobble(i,3))])
  for(let u=-290;u<60;u+=13)trees.push([u,northWall(u)+3.4,9+2*wobble(u,9)])
  for(let v=-80;v<50;v+=12)if(abs(v-gate.v)>12)trees.push([wallU(v)+4,v,9.4+2*wobble(v,5)])
  for(const [u,v] of [[-46,30],[-50,40],[20,30],[26,40],[-46,58],[24,58]])palms.push([u,v,7.2+wobble(u,2)])
  const clear=([u,v])=>v>northWall(u)+2&&v<southWall(u)-2&&u<sides[1]-2&&u>wallU(v)+2.4&&
    distanceTo(path,u,v)>4.6&&distanceTo(garden,u,v)>3.4&&!indoors(u,v)&&!near(u,v)&&
    hypot(u-memorial.u,v-memorial.v)>memorial.r+4&&hypot(u-stage.u,v-stage.v)>stage.r+2.4&&
    ((u-pond.u)/(pond.a+3))**2+((v-pond.v)/(pond.b+3))**2>1&&hypot(u-cells.u,v-cells.v)>9.5&&
    !(u>-124&&u<-68&&v>-40&&v<26)&&!boards.some(b=>!b.room&&hypot(u-b.u,v-b.v)<5)
  // Nothing grows against the house or where the graves are.
  function near(u,v){return u>-49&&u<50&&v>-27&&v<29||u>-292&&u<-238&&v>12&&v<48||u>-14&&u<4&&v<-14}
  const kept=[]
  for(const t of trees.filter(clear))if(!kept.some(k=>hypot(k[0]-t[0],k[1]-t[1])<6.4))kept.push(t)
  return plants={trees:kept,palms:palms.filter(clear)}
}
export const trees=quality=>grove(quality,planting())

// A way of even width along a line, with a kerb on both sides.
function ribbon(m,line,w,y,kind,col,edge=true){
  const side=line.map((p,i)=>{
    const a=line[max(0,i-1)],b=line[min(line.length-1,i+1)],l=hypot(b[0]-a[0],b[1]-a[1]);let x=-(b[1]-a[1])/l,z=(b[0]-a[0])/l
    if(i&&i<line.length-1){const q=line[i-1],k=hypot(p[0]-q[0],p[1]-q[1]),n=[-(p[1]-q[1])/k,(p[0]-q[0])/k],c=max(.5,x*n[0]+z*n[1]);x/=c;z/=c}
    return [x,z]
  })
  const P=(i,d,h)=>[line[i][0]+side[i][0]*d,h,line[i][1]+side[i][1]*d]
  let run=0
  for(let i=1;i<line.length;i++){
    const l=hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]),h=w/2,o={n:[0,1,0]}
    m.quad(P(i-1,h,y),P(i,h,y),P(i,-h,y),P(i-1,-h,y),kind,col,{...o,uv:[[run,h],[run+l,h],[run+l,-h],[run,-h]]})
    if(edge)for(const s of [-1,1]){
      const a=s*h,b=s*(h+.16),t=y+.045
      m.quad(...(s>0?[P(i-1,b,t),P(i,b,t),P(i,a,t),P(i-1,a,t)]:[P(i-1,a,t),P(i,a,t),P(i,b,t),P(i-1,b,t)]),'plain',kerb,{...o,shade:.8})
      m.quad(...(s>0?[P(i,a,y),P(i-1,a,y),P(i-1,a,t),P(i,a,t)]:[P(i-1,a,y),P(i,a,y),P(i,a,t),P(i-1,a,t)]),'plain',kerb,{shade:.55})
      m.quad(...(s>0?[P(i-1,b,0),P(i,b,0),P(i,b,t),P(i-1,b,t)]:[P(i,b,0),P(i-1,b,0),P(i-1,b,t),P(i,b,t)]),'plain',kerb,{shade:.6})
    }
    run+=l
  }
}
const oval=(u,v,a,b,n=44)=>Array.from({length:n},(_,i)=>{const t=i/n*PI*2;return [u+a*cos(t),v+b*sin(t)]})
function rampart(m,a,b,h=3.4){
  const t=.2,line=straight(a,b),back=straight(b,a),off=(l,d)=>({...l,point:s=>{const [x,z]=l.point(s),n=l.normal(s);return [x+n[0]*d,z+n[1]*d]}})
  for(const l of [off(line,t),off(back,t)])m.wall(l,0,h,{kind:'brick',col:red})
  const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,l=line.length,yaw=Math.atan2(-(b[1]-a[1]),b[0]-a[0])
  m.with(x,0,z,yaw,()=>{
    m.box(0,h,0,l+.1,.13,.56,'plain',stone);m.box(0,0,0,l,.34,.47,'plain',stone,{shade:.8})
    const n=max(1,Math.round(l/5.2));for(let i=0;i<=n;i++)m.box(-l/2+l*i/n,0,0,.46,h+.02,.56,'brick',0x694538,{top:false})
  })
}
const v0=-86.6,v1=southWall(wallU(53.6))
// The public pavement on Mirpur Road and on Lake Road. It ends under the city's
// own footpath, not on the road beyond.
const off=(v,d)=>[mirpur(v)-d,v],down=(u,d)=>[u,lakeRoad(u)+d]
export const kerbs=[down(sides[1],1.9),down(-42,1.6),down(-192,4),down(-292,5.4),[-299.6,66.4],off(v1+8,1),off(50,1.4),off(0,1.8),off(-60,2.2),off(v0-5,2)]
const line=streetWalls(),pavement=[
  [[wallU(v0-5)+2.4,v0-5],...line[0],line[1][1],[gateU+3.2,gate.v],...line[2],line[3][1],[wallU(v1)+.4,v1+8],...kerbs.slice(5)],
  [[-299.6,60],[wallU(v1)-2,southWall(wallU(v1)-2)-.15],[sides[1],southWall(sides[1])-.15],...kerbs.slice(0,5)]]
export const paved=(u,v)=>pavement.some(p=>within(p,u,v))
// Grass north of the wall as far as the next houses and down to the canal, and
// on the other bank up to the park. It runs on under the walls and the water,
// so no line of bare earth shows between them.
const around=[
  [[-343.6,-180],[103,-180],[96,-110],[92.2,-70],[89.2,-40],[85.2,0],[81.4,40],[77.4,80],[76.5,95.5],[sides[1]-1,95.5],[sides[1]-1,northWall(sides[1])+1],[-262,northWall(-262)+1],[wallU(v0)+1,v0+1],[mirpur(v0)-1,v0+1]],
  [[68.9,95.9],[116.4,100.3],[116.9,95.8],[115.5,91.6],[115.1,89.6],[117.3,87.2],[151.8,79.2],[189.6,72.7],[189.8,70.3],[103.5,85.3],[105.4,56.6],[139.6,-280.7],[121.9,-282.4],[85.7,88.9],[69.7,87.4]]]
export function* ground(){
  const m=mason()
  const inside=[[wallU(v0),v0],[-262,northWall(-262)],[sides[1],northWall(sides[1])],[sides[1],southWall(sides[1])],[wallU(v1),v1]]
  // One floor below the lawn, so that no bare strip is left beside the walls.
  m.sheet(inside,0,'grass',turf,{holes:[oval(pond.u,pond.v,pond.a,pond.b),oval(memorial.u,memorial.v,memorial.r-.6,memorial.r-.6)]})
  for(const [i,p] of pavement.entries())m.sheet(p,.012+.002*i,'paving',tile)
  for(const p of skirts(kerbs,paved))m.sheet(p,-.035,'paving',tile)
  for(const p of around)m.sheet(p,-.045,'grass',0x5b6b39)
  yield
  ribbon(m,[...path.slice(0,-2),[-24,-41],[-13.4,-36.4]],5,.03,'paving',brickway);ribbon(m,garden,2.6,.028,'paving',brickway)
  // Forecourt of the house, the terrace path round it to the garden door.
  m.sheet([[-13.6,-38.6],[-6,-38.6],[3,-33],[3,-24.4],[-13.6,-24.4]],.034,'paving',brickway)
  ribbon(m,[[-13.8,-28.6],[-45.6,-25.4],[-46.6,0],[-47.4,22],[-52,29.6]],2.4,.022,'paving',brickway)
  // Where they meet, bricks take the place of the kerbs.
  m.sheet([[-52.9,33],[-55.6,28.1],[-50.2,26.1],[-46.9,32.2]],.079,'paving',brickway)
  for(const [u,v,w,d,yaw] of [[-13.6,-22.4,5.6,1.5,0],[3.6,-22.4,5.6,1.5,0],[-300,-53.6,7,1.6,-.1],[-300,-66.4,7,1.6,-.1]]){m.box(u,0,v,w,.18,d,'soil',0x5b4a35,{yaw});m.box(u,.18,v,w-.2,.34,d-.2,'flowers',0xffffff,{yaw})}
  yield
  // The memorial: a ring of white marble with names that cannot be read here.
  const {u,v,r}=memorial,n=72,P=(i,k,y)=>{const a=i/n*PI*2;return [u+k*cos(a),y,v+k*sin(a)]}
  for(let i=0;i<n;i++){
    const j=i+1,a=i/n*PI*2*r,b=j/n*PI*2*r
    m.quad(P(j,r+.1,0),P(i,r+.1,0),P(i,r+.1,.56),P(j,r+.1,.56),'marble',0xa9a599,{glow:-.35})
    m.quad(P(j,r+.1,.56),P(i,r+.1,.56),P(i,r-1.5,.97),P(j,r-1.5,.97),'names',0xa9a599,{uv:[[-b,0],[-a,0],[-a,1.65],[-b,1.65]],glow:-.45})
    m.quad(P(i,r-1.6,.2),P(j,r-1.6,.2),P(j,r-1.6,.97),P(i,r-1.6,.97),'marble',0xa9a599,{shade:.8});m.quad(P(j,r-1.5,.97),P(i,r-1.5,.97),P(i,r-1.6,.97),P(j,r-1.6,.97),'marble',0xa9a599)
    // Grass rises inside the ring.
    const h=k=>.3+1.25*cos(min(1,k/(r-1.6))*PI/2)**1.4
    for(const [p,q] of [[r-1.6,8.4],[8.4,5],[5,2.2],[2.2,0]]){
      const g=k=>{const d=.12,s=(h(k+d)-h(max(0,k-d)))/(2*d);return a=>{const l=hypot(1,s);return [-s*cos(a)/l,1/l,-s*sin(a)/l]}},x=i/n*PI*2,y=j/n*PI*2
      m.quad(P(j,p,h(p)),P(i,p,h(p)),P(i,q,h(q)),P(j,q,h(q)),'grass',0x64803d,{n:[g(p)(y),g(p)(x),g(q)(x),g(q)(y)],uv:[[P(j,p,0)[0],P(j,p,0)[2]],[P(i,p,0)[0],P(i,p,0)[2]],[P(i,q,0)[0],P(i,q,0)[2]],[P(j,q,0)[0],P(j,q,0)[2]]]})
    }
  }
  yield
  // The stage stands on the round where helicopters used to land.
  const s=stage
  for(let i=0;i<60;i++){
    const a=i/60*PI*2,b=(i+1)/60*PI*2,Q=(t,k,y)=>[s.u+k*cos(t),y,s.v+k*sin(t)]
    m.quad(Q(b,s.r,0),Q(a,s.r,0),Q(a,s.r,.3),Q(b,s.r,.3),'plain',stone,{shade:.8});m.quad(Q(b,s.r-2.2,.306),Q(a,s.r-2.2,.306),Q(a,s.r-2.6,.306),Q(b,s.r-2.6,.306),'plain',0xc8c3b4,{n:[0,1,0]})
  }
  m.sheet(oval(s.u,s.v,s.r,s.r,60),.3,'plain',0x8b8679)
  for(const [x,z,w,d] of [[-2,0,.62,6.4],[2,0,.62,6.4],[0,0,3.4,.62]])m.quad([s.u+x-w/2,.307,s.v+z+d/2],[s.u+x+w/2,.307,s.v+z+d/2],[s.u+x+w/2,.307,s.v+z-d/2],[s.u+x-w/2,.307,s.v+z-d/2],'plain',0xb6b1a2)
  // The pond with its brick edge and three broad steps on the house side.
  const rim=oval(pond.u,pond.v,pond.a,pond.b),big=oval(pond.u,pond.v,pond.a+.5,pond.b+.5)
  for(let i=0;i<rim.length;i++){
    const j=(i+1)%rim.length,[a,b,c,d]=[rim[i],rim[j],big[j],big[i]]
    m.quad([a[0],.16,a[1]],[b[0],.16,b[1]],[c[0],.16,c[1]],[d[0],.16,d[1]],'brick',0x74503f,{n:[0,1,0],shade:.9,uv:[[i*1.6,0],[i*1.6+1.6,0],[i*1.6+1.6,.5],[i*1.6,.5]]});m.quad([c[0],0,c[1]],[d[0],0,d[1]],[d[0],.16,d[1]],[c[0],.16,c[1]],'brick',0x74503f,{shade:.7})
    m.quad([a[0],-.2,a[1]],[b[0],-.2,b[1]],[b[0],.16,b[1]],[a[0],.16,a[1]],'plain',0x5c574b,{shade:.7})
  }
  for(const [i,[x,z,h]] of poles.entries()){m.tube(x,0,z,.055,h,'metal',0x6b4a35,{n:7,top:.04});m.tube(x,h,z,.05,.09,'lamp',i===35?0xffc089:0xfff0cf,{n:7});m.tube(x,0,z,.16,.05,'plain',stone,{n:9})}
  yield
  // Four small empty cells with their doors standing open.
  m.with(cells.u,0,cells.v,cells.yaw,()=>{
    const w=2.9,grey=0x8f8a80,D=3,H=2.7
    for(let i=0;i<=4;i++)m.box((i-2)*w,0,0,.3,H,D,'plain',grey,{top:false})
    m.box(0,0,-D/2,4*w+.3,H,.3,'plain',grey);m.box(0,H,0,4*w+.7,.24,D+.8,'plain',0xa39d91)
    m.quad([-2*w,H-.01,-D/2],[2*w,H-.01,-D/2],[2*w,H-.01,D/2],[-2*w,H-.01,D/2],'plain',0x3a3834)
    for(let i=0;i<4;i++){
      const x=(i-1.5)*w
      for(const k of [-1,1])m.box(x+k*1.05,0,D/2-.05,.8,H,.24,'plain',grey);m.box(x,2.06,D/2-.05,1.32,H-2.06,.24,'plain',grey)
      m.quad([x-1.3,.02,D/2],[x+1.3,.02,D/2],[x+1.3,.02,-D/2+.15],[x-1.3,.02,-D/2+.15],'plain',0x57534b)
      // The iron door, swung all the way round against the wall.
      m.with(x+.66,0,D/2+.1,-.16,()=>{m.box(.6,.05,0,1.18,2,.05,'metal',0x3d464a);m.box(.6,1.5,.04,.3,.16,.03,'metal',0x171a1c);for(const y of [.35,1,1.8])m.box(.6,y,.035,1.1,.05,.02,'metal',0x2b3235)})
      m.box(x,H+.24,-D/2+.3,.5,.12,.3,'plain',0x2a2c2d)
    }
  })
  // The boards along the path stand under small roofs.
  const {w,h,low}=boardSize
  for(const b of boards)if(!b.room)m.with(b.u,0,b.v,b.yaw+PI,()=>{
    m.box(0,low-.05,-.045,w+.12,h+.1,.07,'metal',steel)
    for(const x of [-1,1])m.box(x*(w/2+.09),0,-.045,.1,low+h+.2,.1,'metal',steel)
    m.box(0,low+h+.2,.06,w+.6,.06,.76,'metal',0x3a4043);m.box(0,low+h+.12,.12,w,.05,.06,'lamp',0xffe7c0)
  })
  // A small board says what the poles are.
  m.with(poleSign.u,0,poleSign.v,poleSign.yaw+PI,()=>{m.box(0,.7,-.03,1.7,.6,.05,'metal',steel);for(const x of [-.6,.6])m.box(x,0,-.03,.06,.72,.05,'metal',steel)})
  for(const [x,z,yaw] of gardenBenches)m.with(x,0,z,yaw,()=>{for(let i=0;i<4;i++)m.box(0,.41,-.18+i*.12,1.84,.045,.1,'timber',0x8c6540);for(const k of [-.72,.72])m.box(k,0,0,.08,.41,.42,'plain',stone)})
  yield
  for(const [a,b] of [...streetWalls(),...gardenWalls()])rampart(m,a,b)
  return m
}
export const shore=oval(pond.u,pond.v,pond.a+.05,pond.b+.05)
// A few floating leaves near the bank.
export function lilies(){
  const m=mason()
  for(let i=0;i<46;i++){const t=wobble(i,1)*PI,k=.72+.22*abs(wobble(i,2)),a=pond.u+pond.a*k*cos(t),b=pond.v+pond.b*k*sin(t),r=.16+.12*abs(wobble(i,3));m.sheet(oval(a,b,r,r,7),-.008+i*.00005,'plain',[0x4f7a3a,0x638b45,0x47702f][i%3])}
  return m.geometry()
}
// One grave: a low mound of grass with a white stone at its head.
export function mound(){
  const m=mason(),n=10,P=(i,k)=>{const a=i/n*PI*2,h=.34*cos(k*PI/2);return [k*.42*cos(a),h,k*.92*sin(a)]},N=(i,k)=>{const a=i/n*PI*2;return [k*.9*cos(a),1-.5*k,k*.42*sin(a)]}
  for(let i=0;i<n;i++)for(const [p,q] of [[1,.62],[.62,.01]])m.quad(P(i+1,p),P(i,p),P(i,q),P(i+1,q),'grass',0x5f7c3b,{n:[N(i+1,p),N(i,p),N(i,q),N(i+1,q)],uv:[[P(i+1,p)[0],P(i+1,p)[2]],[P(i,p)[0],P(i,p)[2]],[P(i,q)[0],P(i,q)[2]],[P(i+1,q)[0],P(i+1,q)[2]]]})
  m.box(0,0,-.98,.34,.46,.07,'marble',0xece9e1)
  return m.geometry()
}
export function lampPosts(){
  const list=[]
  for(const [line,step,off] of [[path,17,3.3],[garden,21,2.1]]){
    let run=4,k=0
    for(let i=1;i<line.length;i++){
      const [a,b]=line[i-1],[p,q]=line[i],l=hypot(p-a,q-b)
      for(;run<l;run+=step){const t=run/l,s=k++%2?1:-1,u=a+(p-a)*t-(q-b)/l*off*s,v=b+(q-b)*t+(p-a)/l*off*s;if(!(u>-17&&u<7&&v<-24&&v>-45)&&!boards.some(o=>!o.room&&hypot(o.u-u,o.v-v)<3))list.push([u,v])}
      run-=l
    }
  }
  return list
}
export function lamp(){
  const m=mason()
  m.tube(0,0,0,.055,3.5,'metal',steel,{n:7,top:.04});m.tube(0,0,0,.13,.12,'metal',steel,{n:8})
  m.tube(0,3.42,0,.2,.05,'lamp',0xffe9c4,{n:10,top:.2,cap:false});m.tube(0,3.47,0,.26,.09,'metal',steel,{n:10,top:.06})
  m.quad([-.17,3.42,-.17],[.17,3.42,-.17],[.17,3.42,.17],[-.17,3.42,.17],'lamp',0xffe9c4)
  return m.geometry()
}
// Many of one thing, at a list of [u,v,turn,size].
export function rows(geometry,list){
  const mesh=new T.InstancedMesh(geometry,mortar(haze),list.length),ob=new T.Object3D()
  for(const [i,[x,z,turn=0,k=1]] of list.entries()){ob.position.set(x,0,z);ob.rotation.set(0,turn,0);ob.scale.setScalar(k);ob.updateMatrix();mesh.setMatrixAt(i,ob.matrix)}
  mesh.computeBoundingSphere();mesh.receiveShadow=true
  return mesh
}
export {haze,outline,plinth}
