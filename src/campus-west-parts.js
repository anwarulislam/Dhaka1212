// Small things that Kala Bhaban, the library, Charukala and Hakim Chattar
// share. All are drawn with the landmark kit, x to the right and z towards
// whoever stands in front.
import {Color} from 'three'

const {PI,abs,cos,hypot,max,min,sin,sqrt}=Math,TAU=PI*2,sides=[-1,1]
export {sides}
export const quad=(b,a,c,d,e,col)=>{b.tri(a,c,d,col);b.tri(a,d,e,col)}
// Free triangles only get the light of the sky and the sun, walls also that of
// everything around them. This lifts the colour of the former to match.
const lifted=new Map()
export function lift(hex,k=1.9){
  const key=hex+'/'+k
  if(!lifted.has(key))lifted.set(key,new Color(hex).multiplyScalar(k))
  return lifted.get(key)
}
export const paper=0xf3efe2,soil=0x94805c,moss=0x6f8f45

// A flat bar in an upright plane: its face and the two sides one can see.
// A third of the price of a box, and it can lean.
export function bar(b,[x,y],[u,v],z,w,d,col){
  const l=hypot(u-x,v-y);if(l<.02)return
  const a=-(v-y)/l*w/2,e=(u-x)/l*w/2,n=z-d
  const A=[x+a,y+e,z],B=[x-a,y-e,z],C=[u-a,v-e,z],D=[u+a,v+e,z]
  quad(b,B,C,D,A,col)
  quad(b,A,D,[D[0],D[1],n],[A[0],A[1],n],col);quad(b,C,B,[B[0],B[1],n],[C[0],C[1],n],col)
}
// The part of an endless line inside a convex outline.
function inside(p,[dx,dy],shape){
  let a=-1e9,e=1e9
  for(let i=0;i<shape.length;i++){
    const [x,y]=shape[i],[u,v]=shape[(i+1)%shape.length],nx=-(v-y),ny=u-x,at=nx*(p[0]-x)+ny*(p[1]-y),by=nx*dx+ny*dy
    if(abs(by)<1e-9){if(at<0)return null;continue}
    if(by>0)a=max(a,-at/by);else e=min(e,-at/by)
  }
  return e-a>.03?[[p[0]+a*dx,p[1]+a*dy],[p[0]+e*dx,p[1]+e*dy]]:null
}
// An opening `w` wide and `h` high, foot at the middle, with a round head.
export function opening(w,h,rise=0,n=8){
  const out=[[-w/2,0],[w/2,0]]
  if(!rise)return [...out,[w/2,h],[-w/2,h]]
  for(let i=0;i<=n;i++)out.push([w/2*cos(i*PI/n),h-rise+rise*sin(i*PI/n)])
  return out
}
// The pierced slabs of Kala Bhaban: six-pointed stars between hexagons. Three
// families of bars in which only two ever meet make exactly that pattern.
export function stars(b,x,y,z,shape,step,w,d,col,back){
  const place=([u,v])=>[x+u,y+v],top=max(...shape.map(p=>p[1])),wide=max(...shape.map(p=>abs(p[0])))
  if(back!==undefined){
    const o=place([0,top*.4])
    for(let i=0;i<shape.length;i++){const p=place(shape[i]),q=place(shape[(i+1)%shape.length]);b.tri([...p,z-d-.03],[...q,z-d-.03],[...o,z-d-.03],back)}
  }
  const run=(dx,dy,from)=>{
    const reach=wide+top,n=Math.ceil(reach/step)+1
    for(let i=-n;i<=n;i++){const o=(i+from)*step,l=inside([-dy*o,top/2+dx*o],[dx,dy],shape);if(l)bar(b,place(l[0]),place(l[1]),z,w,d,col)}
  }
  run(1,0,.5);run(.5,sqrt(3)/2,0);run(-.5,sqrt(3)/2,0)
}
export function frame(b,x,y,z,shape,w,d,col){
  for(let i=0;i<shape.length;i++){const p=shape[i],q=shape[(i+1)%shape.length];bar(b,[x+p[0],y+p[1]],[x+q[0],y+q[1]],z,w,d,col)}
}

// A fig tree with roots that hang from its limbs, and room for sixty people
// in its shade.
export function banyan(b,x,z,h,spread){
  const bark=0x857a69,dark=0x6c6153,r=h*.05
  b.block(x,0,z,r*2.6,3,r*2.6)
  if(b.distant){
    b.box(x,0,z,r*2,h*.5,r*2,bark,'wood')
    for(const a of [.3,2.4,4.5])b.foliage(x+cos(a)*spread*.45,h*.64,z+sin(a)*spread*.45,spread*.62,h*.36,spread*.62,0x4c7440,a)
    return
  }
  b.cyl(x,-.05,z,r*1.1,h*.36,bark,r*.75,12,'wood')
  // Old roots have grown together with the trunk and give it its folds.
  for(let i=0;i<9;i++){
    const a=i*TAU/9+.2*sin(i*3),q=r*(1.05+.25*sin(i*2.3))
    b.beam(x+cos(a)*q*1.25,-.1,z+sin(a)*q*1.25,x+cos(a+.5)*r*.6,h*(.33+.05*(i%3)),z+sin(a+.5)*r*.6,r*(.2+.09*(i%3)),i%3?bark:dark)
  }
  for(let i=0;i<8;i++){
    // Each limb rises, levels out and forks.
    const a=i*TAU/8+.3*sin(i*5),c=cos(a),e=sin(a),l=spread*(.42+.13*(i%3)),y=h*(.44+.035*(i%3)),m=[x+c*l*.5,h*.4,z+e*l*.5],p=[x+c*l,y,z+e*l]
    b.beam(x+c*r*.4,h*.27,z+e*r*.4,...m,r*.36,bark);b.beam(...m,...p,r*.27,dark)
    for(const j of sides)b.beam(...p,x+cos(a+j*.2)*spread*(.78+.08*(i%2)),h*(.52+.03*(i%4)),z+sin(a+j*.2)*spread*(.78+.08*(i%2)),r*.13,dark)
    // Some have reached the ground and turned into props, most still hang.
    if(i%4===1){for(const [d,w] of [[0,.15],[.22,.09],[-.17,.1]])b.beam(p[0]+d,y,p[2]-d*.6,p[0]+d*2.1,-.04,p[2]-d,r*w,d?dark:bark);b.block(p[0],0,p[2],.55,2.4,.4)}
    for(let k=0;k<4;k++){const q=.45+.16*k,l0=h*(.1+.05*((i+k)%3)+.03*(k%2)),j=.12*sin(i*7+k*3);b.box(x+cos(a+j)*l*q*1.15,h*(.36+.09*q)-l0,z+sin(a+j)*l*q*1.15,.03,l0,.03,dark,'wood')}
  }
  const green=[0x5d8a4c,0x6c9850,0x4f7d46,0x78a257,0x608c4a]
  for(let i=0;i<34;i++){
    const a=i*2.4,q=sqrt((i+.6)/34),s=spread*(.27+.06*sin(i*1.9))
    b.foliage(x+cos(a)*spread*q*.95,h*(.9-.38*q*q+.05*sin(i*3.1)),z+sin(a)*spread*q*.95,s,h*(.17+.03*sin(i*1.3)),s,green[i%5],a)
  }
}
// Betel palms, thin and in groups, as they stand beside the walls.
export function palm(b,x,z,h){
  b.block(x,0,z,.24,2.4,.24)
  const lean=sin(x*3.1+z)*.35,top=[x+lean,h,z+cos(x+z*2)*.3]
  b.beam(x,-.05,z,top[0],h*.86,top[2],.075,0xa29b87)
  if(b.distant)return
  b.beam(top[0],h*.85,top[2],top[0],h,top[2],.09,0x7dab52)
  for(let i=0;i<10;i++){
    // A frond rises out of the crown, bends and hangs. The leaflets close to a
    // blade near the rib and end in teeth.
    const a=i*TAU/10+x,c=cos(a),s=sin(a),l=1.7+.25*(i%3),up=.95-.35*(i%2),at=t=>[top[0]+c*l*t*(1-.12*t),h+up*t*2.3-2.6*t*t-.1*t,top[2]+s*l*t*(1-.12*t)]
    for(let k=1;k<7;k++){
      const p=at(k/7),q=at((k+1)/7),w=.5*sin((k+.5)*PI/8),v=.5*sin((k+1.5)*PI/8),col=lift((i+k)%2?0x6d9b45:0x588239,2)
      for(const j of sides){
        const o=[p[0]-s*w*.55*j,p[1]-.09,p[2]+c*w*.55*j],e=[q[0]-s*v*.55*j,q[1]-.09,q[2]+c*v*.55*j]
        quad(b,p,q,e,o,col);b.tri(o,e,[e[0]+c*.12-s*v*.6*j,e[1]-.16,e[2]+s*.12+c*v*.6*j],col)
      }
    }
  }
}
// Clipped bushes in a row.
export function hedge(b,x,z,w,d,h=.7,yaw=0,col=0x4d7a35){
  b.box(x,-.05,z,w,h+.02,d,col,'grass',yaw);b.block(x,0,z,w,h,d*.9,yaw)
  if(b.distant)return
  const n=max(1,Math.round(w/1.15)),c=cos(yaw),s=sin(yaw)
  for(let i=0;i<n;i++){const u=(i+.5-n/2)*w/n;b.foliage(x+u*c,h*.86,z-u*s,.72,h*.42,d*.72,[0x54823a,0x628f44,0x4a7434][i%3],i*1.9)}
}
// Cork behind a wooden frame. What is pinned to it hangs in front, see
// campus-west-paint.js.
export function noticeBoard(b,x,y,z,w,h,yaw=0){
  b.with(x,y,z,yaw,()=>{
    b.box(0,0,.03,w+.12,h+.12,.05,0x6b442a,'wood');b.box(0,.06,.045,w,h,.05,0x3f6b52)
  })
}
// A long classroom bench with its desk, for whoever faces -z.
export function deskRow(b,x,y,z,w,yaw=0){
  b.with(x,y,z,yaw,()=>{
    b.box(0,.7,-.22,w,.045,.36,0x9a6a3f,'wood');b.box(0,.42,.32,w,.045,.28,0x8d5f38,'wood')
    for(const s of sides)b.box(s*(w/2-.09),0,.04,.05,.7,.8,0x6d4a2d,'wood')
    b.block(0,0,.04,w,.74,.76)
  })
}
