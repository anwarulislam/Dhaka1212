// Hakim Chattar, the shaded corner behind the Central Library. Two friends,
// Hakim and Nannu Miah, sold tea here from the 1980s on, and a makeshift
// canteen under the big trees still does (The Daily Star, notes in
// tmp/living-dhaka/notes/campus-west.md). The round seats, the books on their
// mats, the carrom board and how it all stands are our reading.
import {hakim as plan} from './campus-west-plan.js'
import {lift,quad,sides,soil} from './campus-west-parts.js'

const {PI,cos,floor,sin}=Math
const milk=0xf4ebd5,clay=0xaa533a,red=0x983721,wood=0x794b33,plank=0x8f6844,amber=0xf0ad31,green=0x1b6a55,iron=0x384449,stone=0xc7b7a2,blue=0x286779,orange=0xd66d32,brick=0xa35b41

function path(b,x,z,w,d,yaw=0){b.box(x,-.012,z,w,.05,d,brick,'brick',yaw)}
function cup(b,x,y,z,i){
  // A small glass, tea with milk or without.
  b.cyl(x,y,z,.03,.078,i%2?0xc98a4c:0x9c4f24,.037,8);b.cyl(x,y+.078,z,.037,.018,0xdfe8e4,.039,8)
}
function bench(b,x,z,l,yaw=0){
  b.with(x,0,z,yaw,()=>{
    b.box(0,.41,0,l,.05,.32,plank,'wood');for(const s of sides){b.box(s*(l/2-.16),0,0,.07,.41,.28,wood,'wood')}
    b.block(0,0,0,l,.46,.32)
  })
}
// A stove, a kettle, jars of biscuits, a case with shingara, and a tin roof
// that has been mended more than once.
function canteen(b){
  const [x,z]=plan.counter
  b.with(x,0,z,0,()=>{
    b.solid(0,.04,0,5.34,.93,1.15,wood,'wood');b.box(0,.97,0,5.51,.08,1.26,0xb9a98c,'metal')
    for(let i=0;i<9;i++)b.box(-2.4+i*.6,.1,.585,.55,.82,.03,i%2?0x2f7a63:green,'wood')
    b.solid(0,0,-3.1,6.4,2.7,.14,0x5f7f86,'metal');b.solid(-3.1,0,-2.3,.12,2.7,1.6,0x6d8a8f,'metal')
    b.solid(1.5,0,-2.6,2.9,1.55,.45,plank,'wood')
    if(b.distant)return
    for(let j=0;j<3;j++)for(let i=0;i<6;i++)b.box(.35+i*.46,.32+j*.44,-2.35,.32,.26,.2,[amber,red,milk,blue,orange,green][(i*5+j)%6])
    // The case: glass over a tray, a pile of shingara inside.
    b.box(1.75,1.05,.05,1.5,.05,.7,iron,'metal');b.box(1.75,1.62,.05,1.5,.04,.7,iron,'metal')
    for(const i of sides)for(const j of sides)b.box(1.75+i*.73,1.05,.05+j*.33,.03,.6,.03,iron,'metal')
    for(let i=0;i<15;i++){const u=1.2+(i%5)*.27,v=-.12+floor(i/5)*.2,c=lift([0xc98a45,0xb97a38,0xd69a55][i%3],1.5),y=1.1,t=y+.17;const p=[[u-.1,y,v-.07],[u+.1,y,v-.07],[u,y,v+.1]];for(let k=0;k<3;k++)b.tri(p[k],p[(k+1)%3],[u,t,v],c)}
    // Stove and kettle.
    b.cyl(-1.35,1.05,-.05,.3,.22,0x4b4f50,.3,12,'metal');b.cyl(-1.35,1.27,-.05,.27,.3,0xaeb4b2,.17,12,'metal');b.cyl(-1.35,1.57,-.05,.17,.05,0x8d9391,.06,12,'metal');b.beam(-1.1,1.4,-.05,-.86,1.56,-.05,.035,0xaeb4b2)
    b.box(-.42,1.05,.16,.74,.018,.42,0xb9c1c2,'metal')
    for(let i=0;i<10;i++)cup(b,-.7+(i%5)*.14,1.066,.27-.2*floor(i/5),i)
    for(let i=0;i<3;i++){b.cyl(.3+i*.24,1.05,-.32,.1,.27,[0xc98b46,0xd9b066,0xa9643a][i],.1,12);b.cyl(.3+i*.24,1.32,-.32,.105,.04,red,.105,12)}
    b.box(-2.2,1.05,.1,.6,.36,.45,0xd8d2c2);b.box(-2.2,1.41,.1,.5,.02,.36,0xc9bfa8)
    // Water filter and a bucket beside it.
    b.cyl(3.15,0,.1,.24,.95,0x3a6ea5,.24,12);b.cyl(3.15,.95,.1,.2,.32,0xdfe5e6,.2,12);b.block(3.15,0,.1,.5,1.2,.5)
    b.box(0,2.5,-.2,1.2,.05,.1,0xffefcf,'light')
  })
  for(const s of sides){b.solid(s*3.25,0,z+1.25,.1,2.95,.1,wood,'wood');b.solid(s*3.25,0,z-3.05,.1,2.75,.1,wood,'wood')}
  // Sheets of tin, one of them newer, and a tarpaulin in front.
  for(let i=0;i<6;i++){
    const u=-3.75+i*1.25,c=lift([0x7f8b8c,0x8f9a99,0x768384,0xb1583c,0x87928f,0x95a09d][i],1.5)
    quad(b,[u,2.98,z+1.35],[u+1.3,2.98,z+1.35],[u+1.3,2.72,z-3.4],[u,2.72,z-3.4],c)
  }
  const sheet=lift(0x2f6fa8,1.6);quad(b,[-3.6,2.92,z+1.3],[3.6,2.92,z+1.3],[3.75,2.42,z+3],[-3.75,2.42,z+3],sheet)
  for(const s of sides)b.solid(s*3.7,0,z+3,.07,2.45,.07,plank,'wood')
  b.sign(0,2.96,z+1.42,6.4,.56,'হাকিম চত্বর  •  চা ও নাশতা',red,milk)
  if(!b.distant){
    b.sign(0,.34,z+.62,4.5,.42,'লেবু চা  •  মালাই চা  •  শিঙাড়া  •  খিচুড়ি',0x1b6a55,milk)
    for(const [u,v] of plan.tables){b.solid(u,.68,v,1.5,.05,.62,plank,'wood');b.box(u,0,v,.1,.68,.5,wood,'wood');for(const s of sides)bench(b,u,v+s*.66,1.7);cup(b,u-.3,.73,v+.1,0);cup(b,u+.35,.73,v-.12,1)}
    for(let i=0;i<4;i++)b.cyl(-4.35,.0+i*.13,z+.9,.19,.12,[0xc23b2e,0x2f6fa8][i%2],.16,10,'plain')
  }
}
// Old books: a shelf under a sheet, and more on a mat before it.
function books(b){
  const [x,z]=plan.books
  b.box(x,-.01,z+1.4,6.8,.03,2.6,0xb49a70,'wood')
  b.solid(x,0,z-1.7,6.4,2.05,.42,wood,'wood')
  const sheet=lift(0x7a8f58,1.5);quad(b,[x-3.6,2.55,z-2.2],[x+3.6,2.55,z-2.2],[x+3.6,2.2,z+.5],[x-3.6,2.2,z+.5],sheet)
  for(const s of sides)b.solid(x+s*3.5,0,z+.4,.07,2.2,.07,plank,'wood')
  b.sign(x,2.12,z+.52,3.6,.5,'পুরোনো বই',0x2f5a3c,milk)
  if(b.distant)return
  // The books themselves are laid out by campus-west-things.js.
  for(let j=0;j<4;j++)b.box(x,.16+j*.48,z-1.5,6.3,.04,.3,plank,'wood')
  b.solid(x-3,0,z-.6,.42,.42,.42,plank,'wood')
}
// A carrom board on its stand under a lamp, benches for those who wait.
function games(b){
  const [x,z]=plan.carrom
  b.solid(x,.76,z,.98,.09,.98,wood,'wood');b.box(x,.845,z,.84,.012,.84,0xe2c390,'wood')
  for(const s of sides){b.beam(x+s*.42,0,z+.3,x-s*.1,.76,z+.05,.03,wood);b.beam(x+s*.42,0,z-.3,x-s*.1,.76,z-.05,.03,wood)}
  bench(b,x-2.1,z+.4,1.8,PI/2);bench(b,x+2.1,z-.4,1.8,PI/2)
  const [u,v]=plan.papers
  b.solid(u,0,v,3.6,.82,.9,wood,'wood');b.sign(u,1.3,v-.36,3.2,.46,'পত্রিকা ও সাময়িকী',blue,milk);for(const s of sides)b.box(u+s*1.5,.8,v-.4,.05,1,.05,wood,'wood')
  if(b.distant)return
  for(const s of sides)for(const t of sides)b.cyl(x+s*.37,.858,z+t*.37,.045,.004,0x15110e,.045,8,'plain')
  for(let i=0;i<9;i++){const a=i*.7,r=i?.07+.02*(i%3):0;b.cyl(x+r*cos(a),.858,z+r*sin(a),.022,.014,i?(i%2?0x1b1715:0xf1e6cc):0xc2252d,.022,8,'plain')}
}
export function hakim(b){
  b.box(0,-.064,0,47.83,.05,37.94,0x7a8a52,'grass')
  path(b,0,6.2,2.8,25);path(b,0,12.4,46.1,2.3)
  b.box(0,-.028,-5.6,30,.035,10.4,soil,'grass')
  for(const [i,ring] of plan.rings.entries()){
    const [x,z]=ring,{r,top}=plan
    b.cyl(x,-.035,z,r+1.9,.05,soil,r+1.9,b.distant?10:26,'grass')
    b.tree(x,z,15.4)
    // A circular brick seat under a spreading canopy. Two openings let one walk to the trunk.
    for(let j=0;j<24;j++){
      if(j%12===2||j%12===3)continue
      const a=j*PI/12+PI/24,u=x+r*sin(a),v=z+r*cos(a)
      b.solid(u,0,v,1.24,top-.085,.6,clay,'brick',a);b.box(u,top-.085,v,1.25,.085,.7,stone,'stone',a)
    }
    if(!b.distant&&i){const a=plan.chess;b.box(x+r*sin(a),top,z+r*cos(a),.44,.03,.44,wood,'wood',a);for(let k=0;k<16;k++)b.box(x+r*sin(a)+((k%4)-1.5)*.1*cos(a)+(floor(k/4)-1.5)*.1*sin(a),top+.03,z+r*cos(a)-((k%4)-1.5)*.1*sin(a)+(floor(k/4)-1.5)*.1*cos(a),.1,.004,.1,(k+floor(k/4))%2?0x2c211a:0xe9dcbc,'plain',a)}
  }
  for(const [x,z,h] of [[-21.1,12.4,12.5],[21.1,12.4,12.5],[-19.4,-9.7,14.8],[20.6,-6.4,14],[-5.6,-16.4,13.6],[6.8,-16.2,14.2]])b.tree(x,z,h)
  canteen(b);books(b);games(b)
  if(b.distant)return
  // Bulbs on a wire from tree to tree.
  const wire=(p,q,sag,n)=>{let o=p;for(let i=1;i<=n;i++){const t=i/n,at=[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t-sag*4*t*(1-t),p[2]+(q[2]-p[2])*t];b.beam(...o,...at,.009,0x201e21);if(i<n)b.box(at[0],at[1]-.13,at[2],.07,.11,.07,0xffe2a6,'light');o=at}}
  wire([-10.4,4.3,4.4],[-3.25,2.95,-6.96],.5,6);wire([10.4,4.3,4.4],[3.25,2.95,-6.96],.5,6);wire([3.25,2.95,-6.96],[13.4,3.4,-9.4],.35,5);wire([-3.25,2.95,-6.96],[-13.9,2.6,-9],.35,5)
}
