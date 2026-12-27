// What stands out of doors at the Military Museum: soldiers of scrap metal and
// a mural on the lawn, a silver jet on the wall, armour on the ring of grass
// and ships on the round lake. The counts follow the museum's own gallery page,
// the shapes are drawn after photographs. No type or battle is claimed.
import {mason} from './sangsad-mason.js'
import {bar,facet,globe,path} from './novotheatre-parts.js'
import {hedgeRow} from './novotheatre-grounds.js'
import {carrier,gunner,hull,oval,slab,tank,tanks,wheel} from './military-museum-armour.js'
import {around,barrier,board,bollards,face,faceYaw,front2,jet,kiosk,lake,mural,promenade,relics,ring,ships,sign,soldiers} from './military-museum-plan.js'

const {PI,abs,cos,max,min,round,sin,hypot}=Math,TAU=PI*2,deg=PI/180
const wobble=(i,k=0)=>abs(sin(i*12.9898+k*78.233)*43758.5453%1)
const silver=0xb7bdbf,navy=0x8b98a3,black=0x16181a

// ----- on the ring of grass -----
function cannon(m,fine){
  const col=0x505c40
  for(const s of [-1,1]){wheel(m,s*.92,.5,0,.5,.24,s,0x474f38);bar(m,[s*.3,.55,-.2],[s*1.15,.12,-3.1],.07,'plain',col,{n:5});m.box(s*1.17,0,-3.15,.12,.4,.36,'plain',col)}
  bar(m,[-.9,.5,0],[.9,.5,0],.08,'plain',col,{n:6});m.box(0,.62,-.1,.5,.36,1.1,'plain',col);bar(m,[0,1.02,-.9],[0,1.34,3.5],.075,'plain',col,{n:8});bar(m,[0,.88,-.3],[0,1.08,1.5],.09,'plain',0x465139,{n:6});bar(m,[0,1.31,3.1],[0,1.345,3.6],.12,'plain',col,{n:7})
  m.box(0,.9,-.95,.36,.34,.5,'plain',0x3d4633)
  for(const s of [-1,1]){const q=[[s*.12,.5,.42],[s*1.0,.55,.3],[s*.95,1.5,.12],[s*.12,1.62,.2]];m.quad(...(s>0?q:[q[1],q[0],q[3],q[2]]),'plain',col);m.quad(...(s>0?[q[1],q[0],q[3],q[2]]:q),'plain',col,{shade:.75})}
}
function missiles(m,fine){
  // Three missiles on one grey stand: a long green one above two in blue.
  const grey=0x6a7074
  for(const s of [-1,1]){bar(m,[s*1.1,0,-1.5],[0,1.95,-.9],.1,'plain',grey,{n:5});bar(m,[s*1.1,0,1.5],[0,1.95,.9],.1,'plain',grey,{n:5});bar(m,[s*1.7,1,-1],[0,1.5,-1],.07,'plain',grey,{n:4});bar(m,[s*1.7,1,1],[0,1.5,1],.07,'plain',grey,{n:4})}
  const rocket=(x,y,l,r,col,nose,fins)=>{
    const n=fine?9:6;hull(m,[[-.5,.7],[-.44,1],[.26,1],[.4,.72],[.5,.06]].map(([t,k])=>oval(y*0+t*l,y,r*k,r*k,n).map(([a,b,c])=>[a+x,b,c])),'plain',(j)=>j>2?nose:col,{round:true})
    for(let i=0;i<4;i++){const a=i*PI/2+PI/4,u=[cos(a),sin(a)];for(const [z,s,c] of [[-l*.43,r*1.9,.42*l*.4],[l*.06,r*1.5,.3*l*.4]]){const q=[[x+u[0]*r*.9,y+u[1]*r*.9,z-c/2],[x+u[0]*r*.9,y+u[1]*r*.9,z+c/2],[x+u[0]*(r+s),y+u[1]*(r+s),z],[x+u[0]*(r+s),y+u[1]*(r+s),z-c/2]];m.quad(...q,'plain',fins);m.quad(q[1],q[0],q[3],q[2],'plain',fins)}}
  }
  rocket(0,2.42,6.2,.36,0x4c6350,0x57705a,0x4c6350);for(const s of [-1,1])rocket(s*1.7,1.34,3.7,.2,0x3f8fc4,0xe6e9ea,0xe6e9ea)
}

// ----- ships -----
// `y` is the water. The hull is wider on deck than at the waterline and the
// bow leans forward.
function ship(m,{l,w,h,col,deck,foot=0xa3342e,sheer=.4,n=12}){
  const at=i=>{
    const t=i/n,k=t<.62?.84+.16*sin(min(1,t/.35)*PI/2):max(.015,cos((t-.62)/.38*PI/2)**.72),z=-l/2+l*t,y=h*(1+sheer*max(0,t-.45)**2/.3)
    return {deck:[w/2*k,y,z+(t>.8?(t-.8)*2:0)],line:[w/2*k*(t<.62?.9:.9-.45*(t-.62)/.38),0,z],mark:[w/2*k*(t<.62?.92:.92-.4*(t-.62)/.38),.22,z+(t>.8?(t-.8)*.25:0)]}
  }
  for(let i=0;i<n;i++){
    const a=at(i),b=at(i+1)
    for(const s of [-1,1]){
      const f=([x,y,z])=>[s*x,y,z],side=(p,q,r,o,c,sh)=>m.quad(...(s>0?[q,p,o,r]:[p,q,r,o]).map(f),'plain',c,{shade:sh})
      side([...a.line.slice(0,1),-.5,a.line[2]],[...b.line.slice(0,1),-.5,b.line[2]],b.mark,a.mark,foot,1);side(a.mark,b.mark,b.deck,a.deck,col,.9+.1*wobble(i,7))
    }
    m.quad([-b.deck[0],b.deck[1],b.deck[2]],[b.deck[0],b.deck[1],b.deck[2]],[a.deck[0],a.deck[1],a.deck[2]],[-a.deck[0],a.deck[1],a.deck[2]],'plain',deck,{n:[0,1,0]})
  }
  const e=at(0);m.quad([e.line[0],-.5,e.line[2]],[-e.line[0],-.5,e.line[2]],[-e.deck[0],e.deck[1],e.deck[2]],[e.deck[0],e.deck[1],e.deck[2]],'plain',col,{n:[0,0,-1],shade:.8})
  // How far out the plating lies at a height and a place along the ship.
  at.skin=(z,y)=>{let last;for(let i=0;i<=n;i++){const {mark:p,deck:q}=at(i),k=(y-p[1])/(q[1]-p[1]),c=[p[0]+(q[0]-p[0])*k,p[2]+(q[2]-p[2])*k];if(c[1]>=z&&last)return last[0]+(c[0]-last[0])*(z-last[1])/(c[1]-last[1]);last=c}return 0}
  return at
}
const windows=(m,y,z,w,h,d,rows=1)=>{for(let r=0;r<rows;r++){const Y=y+r*1.1;m.quad([-w/2,Y,z+d/2+.02],[w/2,Y,z+d/2+.02],[w/2,Y+h,z+d/2+.02],[-w/2,Y+h,z+d/2+.02],'glass',0x1d2a30);for(const s of [-1,1]){const x=s*(w/2+.02),q=[[x,Y,z+d/2],[x,Y,z-d/2],[x,Y+h,z-d/2],[x,Y+h,z+d/2]];m.quad(...(s>0?q:[q[1],q[0],q[3],q[2]]),'glass',0x1d2a30)}}}
function turret(m,x,y,z,r,l,col,back=1){m.tube(x,y,z,r,r*.9,'plain',col,{n:9,top:r*.72});for(const s of r>.3?[-.12,.12]:[0])bar(m,[x+s,y+r*.6,z+back*r*.6],[x+s,y+r*.95,z+back*(r+l)],.035,'plain',0x59636b,{n:5})}
// Rails on a deck: posts and two wires.
function rails(m,at,from,to,h=.5){for(const s of [-1,1])for(let i=from;i<to;i++){const a=at(i).deck,b=at(i+1).deck,A=[s*a[0]*.96,a[1],a[2]],B=[s*b[0]*.96,b[1],b[2]];bar(m,A,[A[0],A[1]+h,A[2]],.018,'plain',0xb9c1c6,{n:3});for(const k of [.55,1])bar(m,[A[0],A[1]+h*k,A[2]],[B[0],B[1]+h*k,B[2]],.012,'plain',0xb9c1c6,{n:3})}}
function chopper(m,y,z){
  m.with(0,y,z,PI,()=>{
    hull(m,[[-1.5,.05,.1],[-1,.16,.2],[-.3,.42,.44],[.3,.46,.46],[.8,.36,.36],[1.15,.1,.12]].map(([t,a,b])=>oval(t,.62+(t<-.8?.18:0),a,b,8)),'plain',(j,i)=>j>3&&i>0&&i<3?0x23323a:0x99a5ad,{round:true})
    bar(m,[0,.82,-1.2],[0,.92,-2.6],.07,'plain',0x99a5ad,{n:5});m.box(0,.9,-2.62,.05,.62,.34,'plain',0x99a5ad)
    m.tube(0,1.02,.1,.05,.3,'plain',0x3b4347,{n:5});for(let i=0;i<4;i++){const a=i*PI/2+.5;m.quad([.09*sin(a),1.32,.1-.09*cos(a)],[1.9*cos(a)+.09*sin(a),1.28,.1+1.9*sin(a)-.09*cos(a)],[1.9*cos(a)-.09*sin(a),1.28,.1+1.9*sin(a)+.09*cos(a)],[-.09*sin(a),1.32,.1+.09*cos(a)],'plain',0x40484c,{n:[0,-1,0]});m.quad([-.09*sin(a),1.31,.1+.09*cos(a)],[1.9*cos(a)-.09*sin(a),1.27,.1+1.9*sin(a)+.09*cos(a)],[1.9*cos(a)+.09*sin(a),1.27,.1+1.9*sin(a)-.09*cos(a)],[.09*sin(a),1.31,.1-.09*cos(a)],'plain',0x40484c,{n:[0,1,0]})}
    for(const s of [-1,1]){bar(m,[s*.4,.05,-.6],[s*.4,.05,.8],.03,'plain',0x40484c,{n:4});bar(m,[s*.4,.05,0],[s*.25,.35,0],.025,'plain',0x40484c,{n:3})}
  })
}
function lattice(m,x,y,z,r,h,col){for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]){bar(m,[x+i*r,y,z+j*r],[x+i*r*.25,y+h,z+j*r*.25],.04,'plain',col,{n:4});for(let k=0;k<4;k++){const t=k/4,u=(k+1)/4,R=q=>r*(1-.75*q);bar(m,[x+i*R(t),y+h*t,z+j*R(t)],[x-j*R(u),y+h*u,z+i*R(u)],.02,'plain',col,{n:3})}}}
const digits={1:[[.22,0,.38,1]],4:[[0,.36,.16,1],[.16,.36,.6,.5],[.44,0,.6,1]],F:[[0,0,.16,1],[.16,.84,.6,1],[.16,.44,.5,.58]],2:[[0,.84,.6,1],[.44,.5,.6,.84],[0,.42,.6,.56],[0,.16,.16,.42],[0,0,.6,.16]],5:[[0,.84,.6,1],[0,.56,.16,.84],[0,.42,.6,.56],[.44,.16,.6,.42],[0,0,.6,.16]],0:[[0,0,.16,1],[.44,0,.6,1],[.16,.84,.44,1],[.16,0,.44,.16]],6:[[0,0,.16,1],[.16,.84,.6,1],[.16,.42,.6,.56],[.44,.16,.6,.42],[.16,0,.44,.16]]}
// Figures of flat strokes on the side of a hull. `to` places a point.
const write=(m,text,to,col)=>[...text].forEach((c,i)=>{for(const [a,b,p,q] of digits[c]||[])m.quad(to(a+i*.78,b),to(p+i*.78,b),to(p+i*.78,q),to(a+i*.78,q),'plain',col)})
function frigate(m,fine){
  const l=27,h=1.75,at=ship(m,{l,w:4.3,h,col:navy,deck:0x737e86,sheer:.42,n:fine?14:9}),B=(x,z,w,d,y,k,c=navy)=>m.box(x,y,z,w,k,d,'plain',c)
  B(0,-3.2,3.3,6.2,h,1.5);B(0,-3.8,2.4,3.4,h+1.5,1);B(0,3.6,3.2,5,h,1.6);B(0,3.9,2.7,3.2,h+1.6,1.1);windows(m,h+1.95,3.9,2.7,.42,3.2)
  slab(m,[[1.4,h+1.6],[3.2,h+1.6],[2.7,h+4.4],[1.9,h+4.4]],-.55,.55,'plain',navy);slab(m,[[-.4,h],[.9,h],[.6,h+2.5],[-.5,h+2.5]],-.75,.75,'plain',0x7e8b96)
  if(!fine){bar(m,[0,h+4.4,2.3],[0,h+6.6,2.2],.08,'plain',navy,{n:4});return}
  turret(m,0,h+.12,8.4,.62,1.5,navy);turret(m,0,h+1.5,-6,.5,1.1,navy,-1);turret(m,0,h+2.6,-4.8,.42,.9,navy,-1)
  bar(m,[0,h+4.4,2.3],[0,h+6.5,2.2],.05,'plain',0x6f7b84,{n:4});m.box(0,h+4.4,2.3,1.9,.1,.16,'plain',0x6f7b84);m.box(0,h+5.1,2.3,1.2,.42,.1,'plain',0x55616a);lattice(m,0,h+2.5,-3.6,.5,1.8,0x6f7b84);m.tube(0,h+4.3,-3.6,.36,.24,'plain',0x55616a,{n:8,top:.1})
  for(const s of [-1,1]){m.box(s*1.75,h+.35,.6,.5,.42,2,'plain',0xe3e4df);bar(m,[s*1.8,h+.2,-7.2],[s*1.8,h+.75,-7.2],.03,'plain',navy,{n:3});m.box(s*1.1,h+.05,6.3,.34,.3,1.2,'plain',0x7e8b96)}
  chopper(m,h+.02,-10.6);for(let i=0;i<14;i++){const a=i/14*TAU,b=(i+1)/14*TAU,p=(q,r)=>[r*cos(q),h+.02,-10.8+r*sin(q)];m.quad(p(b,1.35),p(a,1.35),p(a,1.25),p(b,1.25),'plain',0xd9dcda,{n:[0,1,0]})}
  rails(m,at,0,4);rails(m,at,9,14)
  for(const s of [-1,1])write(m,'F25',(a,b)=>{const z=s>0?9.4-a*.95:7.2+a*.95,y=.78+b*.62;return [s*(at.skin(z,y)+.02),y,z]},0xdfe4e6)
}
function patrol(m,fine){
  const h=1.5,at=ship(m,{l:17,w:4,h,col:0x76838c,deck:0x41695a,sheer:.5,n:fine?11:7})
  m.box(0,h,.6,2.6,1.4,4.6,'plain',0x80909a);m.box(0,h+1.4,1.2,2.2,1,2.4,'plain',0x80909a);windows(m,h+1.7,1.2,2.2,.42,2.4);bar(m,[0,h+2.4,.6],[0,h+4.6,.5],.07,'plain',0x6a7780,{n:5})
  if(!fine)return
  turret(m,0,h+.1,5.2,.5,1.2,0x80909a);lattice(m,0,h+1.4,-1.1,.5,2.2,0x6a7780);m.box(0,h+3.5,.55,1.7,.1,.18,'plain',0x56626a);for(const s of [-1,1]){m.tube(s*.9,h,-3.6,.32,.9,'plain',0x9aa6ad,{n:8});m.box(s*1.3,h,-5.6,.5,.35,1.4,'plain',0x3a5a4e)}
  const p=[[-1.7,-7.8],[1.7,-7.8],[1.7,-4.6]];for(const [x,z] of p)bar(m,[x,h,z],[x,h+1.5,z],.03,'plain',0x7f6a5b,{n:3});path(m,p.map(([x,z])=>[x,h+1.5,z]),.03,'plain',0x7f6a5b,{n:3});rails(m,at,0,11)
}
function launch(m,fine){
  ship(m,{l:8.6,w:2.4,h:.9,col:0x2f6fa8,deck:0xdfe3e2,foot:0xe6e8e6,sheer:.6,n:fine?9:6});slab(m,[[-1.6,.9],[1.5,.9],[.9,1.9],[-1.4,1.95]],-.85,.85,'plain',0xe8eae8);windows(m,1.3,-.2,1.72,.36,2.2)
  if(fine){bar(m,[0,1.95,-.6],[0,3.1,-.7],.035,'plain',0x8b979d,{n:4});m.box(0,2.6,-.66,.6,.07,.12,'plain',0x8b979d)}
}
function submarine(m,fine){
  const l=19,n=fine?10:7;hull(m,[[-.5,.1],[-.42,.45],[-.25,.9],[.3,1],[.44,.72],[.5,.2]].map(([t,k])=>oval(t*l,.06,1.15*k,1.0*k,n)),'plain',0x24282b,{shade:j=>.95+.1*wobble(j*3),round:true})
  slab(m,[[-.9,.9],[1.6,.9],[1.3,2.6],[-.7,2.6]],-.32,.32,'plain',0x24282b);m.box(0,.99,0,.7,.06,l*.6,'plain',0x33383b)
  if(!fine)return
  bar(m,[0,2.6,.5],[0,3.5,.5],.05,'plain',0x3b4246,{n:5});bar(m,[.1,2.6,-.1],[.1,3.2,-.1],.035,'plain',0x3b4246,{n:5});m.box(0,1.9,.9,1.7,.06,.5,'plain',0x2b3033);m.box(0,.1,-l*.45,.08,1.7,.9,'plain',0x2b3033)
}

// ----- the jet -----
// `mark` is the number on the body, `tip` the colour of the tip of the fin.
function plane(m,fine,{mark='006',skin=silver,tip=0x1f6b45,red=true}={}){
  // A fighter with a cone in its nose.
  const n=fine?12:8,R=[[-5.9,.5,.5,0],[-5.2,.62,.62,0],[-2,.64,.68,0],[1.4,.62,.72,.02],[3.4,.58,.62,0],[5,.5,.52,0],[6,.42,.42,0]]
  hull(m,R.map(([z,a,b,y])=>oval(z,y,a,b,n)),'metal',skin,{shade:j=>.95+.07*wobble(j,2),ends:false,round:true})
  hull(m,[oval(5.9,0,.34,.34,n),oval(7.1,0,.03,.03,n)],'plain',0x1f6b45,{round:true});for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU,P=(q,r,z)=>[r*cos(q),r*sin(q),z];facet(m,P(0,0,-5.75),P(b,.44,-5.75),P(a,.44,-5.75),'plain',red?0xc0392f:0x3a3e40,{n:[0,0,-1]});m.quad(P(b,.5,-5.9),P(a,.5,-5.9),P(a,.44,-5.75),P(b,.44,-5.75),'plain',0x5a5f60,{n:[0,0,-1]});m.quad(P(a,.42,6),P(b,.42,6),P(b,.32,5.92),P(a,.32,5.92),'plain',0x24292b,{n:[0,0,1]})}
  hull(m,[oval(.8,.6,.1,.08,8),oval(1.7,.62,.33,.36,8),oval(2.8,.6,.36,.36,8),oval(3.9,.48,.12,.08,8)],'glass',0x3a4c55,{round:true})
  hull(m,[oval(-3.6,.6,.08,.1,6),oval(-1,.6,.2,.22,6),oval(1,.62,.24,.24,6)],'metal',skin,{ends:false,round:true})
  const thin=(q,c,k=1,d=.035)=>{const v=q.map(p=>[...p]),u=[v[1][0]-v[0][0],v[1][1]-v[0][1],v[1][2]-v[0][2]],w=[v[3][0]-v[0][0],v[3][1]-v[0][1],v[3][2]-v[0][2]],o=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=hypot(...o)||1,a=v.map(p=>p.map((c,x)=>c+o[x]/l*d)),b=v.map(p=>p.map((c,x)=>c-o[x]/l*d));m.quad(...a,'metal',c,{shade:k});m.quad(b[1],b[0],b[3],b[2],'metal',c,{shade:k*.9});if(fine)for(let i=0;i<4;i++){const j=(i+1)%4;m.quad(b[i],b[j],a[j],a[i],'metal',c,{shade:k*.95})}}
  for(const s of [-1,1]){
    const f=p=>[s*p[0],p[1],p[2]],q=[[.5,-.1,-2.9],[3.58,-.16,-2.7],[3.55,-.16,-2.2],[.55,-.06,2.5]].map(f);thin(s>0?q:[q[1],q[0],q[3],q[2]],skin)
    const t=[[.4,.02,-6.2],[1.85,-.02,-6.6],[1.8,-.02,-6.1],[.45,.05,-4.4]].map(f);thin(s>0?t:[t[1],t[0],t[3],t[2]],skin)
    if(!fine)continue
    // Marks of the air force: a red disc in green, on wing and body.
    for(const [r,c,e] of [[.42,0x1b6b45,.05],[.26,0xc8322c,.058]])for(let i=0;i<12;i++){const a=i/12*TAU,b=(i+1)/12*TAU,P=q=>[s*2.05+r*cos(q),-.13-e,-1.75+r*sin(q)];facet(m,[s*2.05,-.13-e,-1.75],P(a),P(b),'plain',c,{n:[0,-1,0]});const Q=q=>[s*(.63+e*.3),.02+r*.78*sin(q),-3.1+r*.78*cos(q)];facet(m,[s*(.63+e*.3),.02,-3.1],...(s>0?[Q(b),Q(a)]:[Q(a),Q(b)]),'plain',c,{n:[s,0,0]})}
    write(m,mark,(a,b)=>[s*.565,-.1+b*.42,s>0?5-a*.42:4.1+a*.42],0x1d2123)
  }
  const fin=[[0,.45,-5.9],[0,2.35,-6.6],[0,2.35,-5.7],[0,.5,-2.6]];thin(fin,skin);thin([[0,2.05,-6.5],[0,2.36,-6.62],[0,2.36,-5.68],[0,2.05,-5.38]],tip,1,.045)
  if(fine){thin([[0,1.1,-5.7],[0,1.62,-5.7],[0,1.62,-5],[0,1.1,-5]],0x1b6b45,1,.05);thin([[0,1.24,-5.46],[0,1.48,-5.46],[0,1.48,-5.2],[0,1.24,-5.2]],0xc8322c,1,.056);thin([[0,-.5,-5.4],[0,-1.05,-5.3],[0,-.95,-4.4],[0,-.5,-3.6]],skin)}
  bar(m,[0,.2,6.1],[0,.34,8.5],.022,'plain',0x3d4447,{n:4})
}

// A second jet stands on its wheels between the tanks, blue and grey.
function parked(m,fine){
  m.with(0,2,0,0,()=>plane(m,fine,{mark:'421',skin:0x7d98a5,tip:0x7d98a5,red:false}))
  for(const [x,z,r] of [[0,4.2,.26],[-1.35,-1.4,.4],[1.35,-1.4,.4]]){bar(m,[x,r,z],[x*.8,1.8,z],.055,'plain',0x6a7378,{n:5});wheel(m,x,r,z,r,.16,1,0x7d8a90);m.box(x,0,z,.8,.03,.9,'plain',0x9c9a92)}
}
// A twin gun from a ship.
function naval(m,fine){
  const col=0x70878a;m.tube(0,0,0,1.25,.35,'plain',0x8a8f8e,{n:14});m.box(0,.35,-.1,2.1,1.5,2.3,'plain',col);slab(m,[[1,.5],[1.55,.9],[1.4,1.75],[1,1.85]],-.85,.85,'plain',col)
  for(const s of [-1,1]){bar(m,[s*.36,1.35,1.2],[s*.36,2.55,3.9],.085,'plain',0x2a3032,{n:7});if(fine){bar(m,[s*.36,1.35,1.2],[s*.36,1.62,1.8],.13,'plain',col,{n:7});m.box(s*1.1,.8,-.2,.12,.6,1.4,'plain',0x62777a)}}
}
// ----- the lawn -----
// People welded together from chains, bolts and springs, gold and brown.
const scrap=[0x8d7440,0x5a4526,0xa8905a,0x3d301e,0x6f5c33,0x9a7f49]
function limb(m,p,q,r0,r1,seed,fine,wide=1){
  // Rings of odd bits in gold and brown, so that an arm looks put together
  // and not poured. `wide` makes a chest broader than it is deep.
  const l=hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2])||1,d=q.map((v,x)=>(v-p[x])/l),n=fine?max(3,round(l/.09)):1,k=fine?6:5
  let a=[1-d[0]*d[0],-d[0]*d[1],-d[0]*d[2]];const al=hypot(...a);a=al>.2?a.map(v=>v/al):[0,0,1]
  const b=[d[1]*a[2]-d[2]*a[1],d[2]*a[0]-d[0]*a[2],d[0]*a[1]-d[1]*a[0]]
  const at=(j,i)=>{const t=j/n,c=i%k/k*TAU,r=(r0+(r1-r0)*t+.012*sin(t*PI)*(l>.3?1:0))*(fine?.9+.24*wobble(j*7+i%k,seed):1);return p.map((v,x)=>v+(q[x]-v)*t+r*(a[x]*cos(c)*wide+b[x]*sin(c)))}
  for(let j=0;j<n;j++)for(let i=0;i<k;i++)m.quad(at(j,i),at(j,i+1),at(j+1,i+1),at(j+1,i),'metal',scrap[Math.floor(wobble(j*5+i*3,seed+3)*6)],{shade:.62+.6*wobble(i+j*4,seed+6)})
  // Both ends are closed, or one looks through the knees.
  if(fine)for(let i=0;i<k;i++){facet(m,p,at(0,i+1),at(0,i),'metal',scrap[i%6],{shade:.7});facet(m,q,at(n,i),at(n,i+1),'metal',scrap[(i+2)%6],{shade:.7})}
}
function figure(m,pose,seed,fine){
  // Joints of each pose: hips, chest, head, elbows, hands, knees, feet.
  const P={
    signal:{hip:[0,.95,0],top:[0,1.45,.04],head:[0,1.68,.06],arms:[[[-.2,1.42,.04],[-.46,1.2,.02],[-.42,.95,.18]],[[.2,1.42,.04],[.5,1.24,.06],[.78,1.06,.16]]],legs:[[[-.1,.92,0],[-.22,.5,.06],[-.3,.05,-.04]],[[.1,.92,0],[.3,.52,.1],[.5,.05,.02]]]},
    kneel:{hip:[0,.55,-.05],top:[0,1.05,.06],head:[0,1.27,.14],arms:[[[-.2,1.02,.08],[-.26,.86,.36],[-.04,1.0,.56]],[[.2,1.02,.08],[.3,.84,.2],[.12,1.04,.3]]],legs:[[[-.1,.52,-.05],[-.16,.55,.42],[-.16,.05,.44]],[[.1,.52,-.05],[.16,.08,.02],[.16,.07,-.5]]],gun:[[.06,1.08,.02],[-.02,1.12,1.02]]},
    stand:{hip:[0,.92,-.04],top:[0,1.38,.08],head:[0,1.6,.18],arms:[[[-.2,1.36,.1],[-.26,1.2,.4],[-.04,1.34,.6]],[[.2,1.36,.1],[.32,1.16,.22],[.12,1.36,.34]]],legs:[[[-.1,.9,-.04],[-.18,.5,.24],[-.2,.05,.2]],[[.1,.9,-.04],[.2,.5,-.12],[.26,.05,-.36]]],gun:[[.06,1.4,.04],[-.02,1.44,1.06]]},
    crawl:{hip:[0,.36,-.32],top:[0,.5,.24],head:[0,.72,.46],arms:[[[-.2,.5,.26],[-.4,.12,.36],[-.2,.1,.7]],[[.2,.5,.26],[.42,.12,.3],[.3,.1,.62]]],legs:[[[-.1,.34,-.34],[-.2,.12,-.02],[-.3,.08,-.5]],[[.1,.34,-.34],[.14,.14,-.8],[.18,.08,-1.24]]],gun:[[.3,.16,.4],[-.1,.18,1.16]]}}[pose]
  const mid=P.hip.map((v,x)=>v+(P.top[x]-v)*.45),neck=P.top.map((v,x)=>v+(P.head[x]-v)*.3);limb(m,P.hip,mid,.125,.13,seed,fine,1.3);limb(m,mid,P.top,.135,.15,seed+1,fine,1.42);limb(m,P.top,neck,.15,.07,seed+15,false,1.35)
  limb(m,P.top,P.head,.08,.07,seed+2,false);globe(m,...P.head,.115,'metal',(t,u)=>t<.5&&u>.1&&u<.4?0x7a5b34:scrap[1],{n:8,k:5});globe(m,P.head[0],P.head[1]+.035,P.head[2]-.012,.138,'metal',(t,u)=>t<.45?scrap[3]:scrap[Math.floor(wobble(round(t*9)+round(u*9)*3,seed)*6)],{n:9,k:6});if(fine)for(const e of [-.035,.035])bar(m,[P.head[0]+e,P.head[1]+.12,P.head[2]+.1],[P.head[0]+e,P.head[1]+.15,P.head[2]+.21],.026,'metal',scrap[3],{n:5,cap:true})
  m.box(P.top[0],mid[1]+.02,(mid[2]+P.top[2])/2-.21,.27,P.top[1]-mid[1]-.02,.14,'metal',scrap[4],{shade:.8})
  for(const [i,a] of [...P.arms,...P.legs].entries()){const leg=i>1;limb(m,a[0],a[1],leg?.1:.066,leg?.078:.054,seed+4+i,fine);limb(m,a[1],a[2],leg?.078:.052,leg?.05:.038,seed+8+i,fine);if(leg)m.box(a[2][0],0,a[2][2]+.05,.11,.1,.27,'metal',scrap[3]);else globe(m,...a[2],.055,'metal',scrap[1],{n:5,k:4})}
  if(!P.gun)return
  const [a,b]=P.gun,G=t=>a.map((v,x)=>v+(b[x]-v)*t);bar(m,G(0),G(.3),.05,'metal',0x54432a,{n:5,cap:fine});bar(m,G(.28),G(.72),.036,'metal',0x3a3021,{n:5,cap:fine});bar(m,G(.7),G(1),.018,'metal',0x2c2519,{n:4,cap:fine});const c=G(.42);m.box(c[0],c[1]-.2,c[2],.04,.2,.07,'metal',0x3a3021)
}
// A fighter with one arm raised, cut in black across a row of upright blades.
// Our own drawing of the idea. The points are in metres from the middle.
const fighter=[
  [[-.75,4.2],[-.48,5.3],[-.25,5.95],[.2,5.85],[.06,5.2],[.1,4.45]],
  [[-.28,5.85],[-.44,6.3],[-.3,6.36],[-.17,6.15],[-.13,6.8],[.04,6.83],[.07,6.25],[.17,6.74],[.32,6.7],[.27,6.15],[.44,6.36],[.54,6.24],[.24,5.75]],
  [[.28,4.8],[.36,5.12],[.6,5.3],[.88,5.28],[1.1,5.08],[1.16,4.78],[1.06,4.46],[.82,4.28],[.56,4.3],[.36,4.48]],
  [[-.85,4.35],[.2,4.45],[1.05,4.2],[1.25,3.7],[1,2.9],[.75,2.3],[-.55,2.2],[-.75,3],[-.95,3.8]],
  [[1,4.2],[1.36,4.02],[1.95,3.1],[1.8,2.85],[1,2.6],[.95,2.9],[1.48,3.12],[.95,3.7]],
  [[1.25,2.85],[2.02,4.95],[2.15,4.9],[1.5,2.75]],[[.85,1.85],[1.22,2.95],[1.58,2.8],[1.25,1.7]],
  [[-.55,2.35],[.15,2.3],[-.15,1.45],[-.6,.45],[-1.25,.35],[-1.3,.55],[-1,.66],[-.85,1.5]],
  [[.05,2.35],[.75,2.35],[1.05,1.5],[1.15,.55],[1.55,.42],[1.5,.25],[.7,.28],[.6,1.3]]]
function relief(m,fine){
  const {w,h}=mural,n=fine?40:14,step=w/n,half=step*.41,cream=0xc9c4a4
  m.box(0,0,0,w+.9,.42,1.5,'plain',0x1b1d1f)
  for(let i=0;i<n;i++){
    const x=-w/2+step*(i+.5),d=.12+.05*(i%2);m.box(x,.42,0,half*2,h-.42,d*2,'plain',cream,{shade:.88+.2*wobble(i,2)})
    // Where the blade meets the drawing, on its front and on its back.
    for(const shape of fighter){
      const ys=[];for(let k=0;k<shape.length;k++){const [a,b]=shape[k],[p,q]=shape[(k+1)%shape.length];if(a>x!==p>x)ys.push(b+(q-b)*(x-a)/(p-a))}
      ys.sort((a,b)=>a-b)
      for(let k=0;k+1<ys.length;k+=2)for(const s of [1,-1]){const q=[[x-half,ys[k]+.42,s*(d+.006)],[x+half,ys[k]+.42,s*(d+.006)],[x+half,ys[k+1]+.42,s*(d+.006)],[x-half,ys[k+1]+.42,s*(d+.006)]];m.quad(...(s>0?q:[q[1],q[0],q[3],q[2]]),'plain',0x17181a)}
    }
  }
}

// ----- small things -----
export const benches=[62,96,128,160,192,224].map(a=>a*deg),pennants=[52,84,112,140,172,204,236].map(a=>a*deg)
function bench(m,col){for(const s of [-.7,.7])m.box(s,0,0,.08,.42,.42,'plain',0x3a3d3f);for(let i=0;i<4;i++)m.box(0,.42,-.18+i*.12,1.8,.05,.1,'timber',col);for(let i=0;i<2;i++)m.box(0,.62+i*.16,-.24,1.8,.1,.04,'timber',col)}
function fittings(m,fine){
  // Round the water: benches, planters and slim white pennants without a word.
  const {from,y}=promenade
  for(const [i,a] of benches.entries()){const [u,v]=around(ring.from-.75,a);m.with(u,y,v,-PI/2-a,()=>bench(m,i%2?0x6d4a34:0xb9b4a6))}
  for(const a of pennants){const [u,v]=around(from+.9,a),[p,q]=around(from+.5,a+.4*deg);bar(m,[u,y,v],[p,y+4.4,q],.035,'plain',0xc9cdcc,{n:5});const w=[-sin(a)*.5,cos(a)*.5],A=[u+(p-u)*.3,y+1.4,v+(q-v)*.3],B=[p,y+4.3,q],C=[p+w[0],y+4,q+w[1]],D=[A[0]+w[0]*.5,y+1.7,A[2]+w[1]*.5];m.quad(A,D,C,B,'plain',0xe4e4df);m.quad(D,A,B,C,'plain',0xe4e4df)}
  if(fine)for(const [a,b] of [[66,92],[100,124],[132,156],[164,188],[196,220]]){const list=[];for(let q=a;q<=b;q+=4)list.push(around(ring.from+.05,q*deg));m.with(0,y,0,0,()=>hedgeRow(m,list,{w:.7,h:.6,step:1.3,col:0x44522f}))}
  // A white wall with small signs cut into it stands behind the ring.
  const white=0xaaa79e,r=ring.to+1.1,s0=203*deg,s1=258*deg,n=fine?26:9
  for(let i=0;i<n;i++){
    const a=s0+(s1-s0)*i/n,b=s0+(s1-s0)*(i+1)/n,P=(q,y,k=0)=>{const [u,v]=around(r+k,q);return [u,y,v]};m.quad(P(a,0),P(b,0),P(b,5.7),P(a,5.7),'plain',white,{shade:.88});m.quad(P(b,0),P(a,0),P(a,5.7),P(b,5.7),'plain',white,{shade:.95})
    if(fine)for(let j=0;j<5;j++)for(let k=0;k<2;k++){const t=(k+.5)/2,q=a+(b-a)*t,e=(b-a)*(.08+.07*wobble(i*3+k,j)),Y=3.3+j*.46,H=.1+.09*wobble(i+k*5,j+4);m.quad(P(q-e,Y,-.02),P(q+e,Y,-.02),P(q+e,Y+H*2,-.02),P(q-e,Y+H*2,-.02),'plain',0x4b4d4c)}
  }
  // The way in: steel posts, a guard's box of glass, a board and a low wall.
  for(const [u,v] of bollards)m.tube(u,0,v,.11,.86,'metal',0xa5abad,{n:8})
  m.with(kiosk.u,0,kiosk.v,.1,()=>{
    const {w,d}=kiosk;m.box(0,0,0,w,.95,d,'plain',0x6e7476);m.box(0,.95,0,w-.12,1.35,d-.12,'glass',0x3d565c,{glow:-.3});m.box(0,2.3,0,w+.9,.16,d+.9,'plain',0xdad9d2)
    for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]])m.box(i*(w/2-.05),.95,j*(d/2-.05),.1,1.35,.1,'metal',0x3a4043)
  })
  m.box(sign.u,0,sign.v,sign.w+.5,1.75,.5,'glass',0x25282a);m.box(sign.u,0,sign.v+.4,sign.w+1,.3,1.3,'plain',0x6e7476)
  m.with(board.u,0,board.v,board.yaw,()=>{for(const s of [-1.32,1.32])m.box(s,0,0,.12,2.42,.12,'metal',0x3a4043);m.box(0,.7,0,2.54,1.64,.1,'plain',0x2a2d2f)})
  // Cars turn in elsewhere, past a striped arm.
  m.with(barrier.u,0,barrier.v,0,()=>{m.box(-4.3,0,-.4,1.9,2.4,1.9,'plain',0xc9c7bf);m.box(-4.3,2.4,-.4,2.4,.14,2.4,'plain',0x6e7476);m.quad([-3.33,1,-1],[-3.33,1,.2].map(v=>v),[-3.33,2,.2],[-3.33,2,-1],'glass',0x33464b,{n:[1,0,0]});m.box(-3,0,0,.3,1.1,.3,'plain',0xd9a62a);for(let i=0;i<8;i++)m.box(-2.6+i*.72,.98,0,.72,.1,.07,'plain',i%2?0xc93a30:0xeeeeea);m.box(3.2,0,0,.2,1,.2,'plain',0x6e7476)})
  if(!fine)return
  // Small lamps in the grass light the soldiers from below.
  for(const [i,[,u,v]] of soldiers.entries())for(const s of [-1,1]){const x=u+s*1.9+.4*wobble(i),z=v+1.7*(i%2?1:-1);m.box(x,.06,z,.3,.03,.18,'plain',0xa5a59e);m.tube(x,.09,z,.03,.1,'plain',black,{n:5});m.box(x,.18,z,.13,.11,.12,'plain',black);m.box(x,.288,z,.1,.006,.09,'lamp',0xfff0cf)}
}

// Half of the low gate on the bridge: a frame of steel with upright bars.
export function leaf(w=6.6,h=1.15){
  const m=mason(),col=0x7f898d
  for(const y of [.1,h-.05])m.box(0,y,0,w,.06,.07,'metal',col);for(const x of [-w/2+.04,0,w/2-.04])m.box(x,.04,0,.08,h,.09,'metal',col)
  for(let i=1;i<26;i++)if(i!==13)m.box(-w/2+w*i/26,.14,0,.026,h-.2,.026,'metal',col)
  for(const x of [-w/2+.5,w/2-.5])m.tube(x,0,0,.07,.1,'plain',0x2a2d2e,{n:8})
  return m.geometry()
}
// `only` leaves out whatever cannot be seen from the avenue.
export function* things(fine=true,only=false){
  const m=mason()
  if(!only)fittings(m,fine);yield
  m.with(mural.u,.05,mural.v,mural.yaw,()=>relief(m,fine));yield
  if(!only)for(const [i,[pose,u,v,yaw]] of soldiers.entries()){m.with(u,.06,v,yaw,()=>figure(m,pose,i*17+3,fine));yield}
  {const [u,v]=face(jet.t,front2.out-.9),y=jet.y+.35;m.with(u,y,v,faceYaw(jet.t)+PI/2+jet.yaw,()=>plane(m,fine));m.box(u,front2.high-.2,v-.2,.7,y-front2.high-.2,1.6,'plain',0x7c8285,{yaw:faceYaw(jet.t)})}
  yield
  for(const {kind,a,r,turn} of relics){
    const [u,v]=around(r,a)
    m.with(u,ring.y,v,-a+turn,()=>{
      if(tanks[kind])tank(m,tanks[kind],fine,round(a*9))
      else ({gunner,carrier,cannon,missiles,fighter:parked,naval})[kind](m,fine)
    });yield
  }
  if(only)return m
  for(const {kind,u,v,yaw} of ships){m.with(u,lake.y,v,yaw,()=>({frigate,patrol,launch,submarine})[kind](m,fine));yield}
  return m
}
