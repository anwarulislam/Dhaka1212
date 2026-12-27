// The armour on the ring of grass at the Military Museum, and the shapes that
// it is made of. The plain bodies belong to the whole site. The links of the
// tracks, wheels with rubber on them, hatches, rails and lamps are laid over
// them and only drawn for whatever stands near the player.
import {mason} from './sangsad-mason.js'
import {bar,cross,facet,path,unit} from './novotheatre-parts.js'

const {PI,abs,cos,max,min,round,sin,hypot}=Math,TAU=PI*2
const wobble=(i,k=0)=>abs(sin(i*12.9898+k*78.233)*43758.5453%1)
const olive=0x4c5a3a,moss=0x3f4d33,sand=0xb9a878,rubber=0x1d1e1d,black=0x16181a,iron=0x4d483d

// ----- shapes along a line -----
// `rings` run from the back to the front. Each is a list of points that goes
// round against the clock when one looks at the front. `round` lets the light
// run over the edges.
export function hull(m,rings,kind,col,{shade=()=>1,ends=true,open=false,round:soft=false}={}){
  const n=rings[0].length,last=rings.length-1
  const middle=rings.map(r=>r[0].map((_,x)=>r.reduce((s,p)=>s+p[x],0)/n)),less=(a,b)=>a.map((v,x)=>v-b[x])
  const N=(j,i)=>{
    const r=rings[j],v=cross(less(r[(i+1)%n],r[(i+n-1)%n]),less(rings[min(last,j+1)][i],rings[max(0,j-1)][i])),o=less(r[i],middle[j])
    return hypot(...v)<1e-6?unit(o):unit(v.map(q=>q*(v[0]*o[0]+v[1]*o[1]+v[2]*o[2]<0?-1:1)))
  }
  for(let j=1;j<rings.length;j++)for(let i=0;i<(open?n-1:n);i++){
    const a=rings[j-1],b=rings[j],k=(i+1)%n,q=[b[i],a[i],a[k],b[k]]
    if(hypot(...q[0].map((v,x)=>v-q[2][x]))<.01)continue
    m.quad(...q,kind,typeof col==='function'?col(j,i):col,{shade:shade(j,i),...(soft?{n:[N(j,i),N(j-1,i),N(j-1,k),N(j,k)]}:{})})
  }
  if(!ends)return
  for(const [r,f] of [[rings[0],-1],[rings.at(-1),1]]){
    const c=middle[f>0?last:0]
    for(let i=0;i<n;i++){const p=r[i],q=r[(i+1)%n];facet(m,...(f>0?[c,p,q]:[c,q,p]),kind,typeof col==='function'?col(f>0?rings.length-1:1,i):col,{shade:shade(f>0?rings.length-1:0,i)})}
  }
}
export const oval=(z,y,w,h,n=10,lift=0)=>Array.from({length:n},(_,i)=>{const a=(i+.5)/n*TAU;return [w*cos(a),y+h*sin(a)+(sin(a)>0?lift:0),z]})
// The same outline, seen from the side, on both sides of a body.
export function slab(m,outline,x0,x1,kind,col,o={}){
  const n=outline.length,c=[0,1].map(k=>outline.reduce((s,p)=>s+p[k],0)/n)
  let area=0;outline.forEach(([z,y],i)=>{const [a,b]=outline[(i+1)%n];area+=z*b-a*y})
  const list=area>0?outline:[...outline].reverse()
  for(let i=0;i<n;i++){
    const [z,y]=list[i],[a,b]=list[(i+1)%n]
    m.quad([x0,y,z],[x1,y,z],[x1,b,a],[x0,b,a],kind,col,{shade:o.top||1})
    facet(m,[x1,c[1],c[0]],[x1,b,a],[x1,y,z],kind,col,{shade:o.side||.9});facet(m,[x0,c[1],c[0]],[x0,y,z],[x0,b,a],kind,col,{shade:o.side||.9})
  }
}
// A disc that looks to the side, for wheels.
function disc(m,x,y,z,r,s,kind,col,n=9){for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU,p=[x,y+r*sin(a),z+r*cos(a)],q=[x,y+r*sin(b),z+r*cos(b)];facet(m,[x,y,z],...(s>0?[q,p]:[p,q]),kind,col)}}
export function wheel(m,x,y,z,r,w,s,hub){
  const n=12;for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU,P=(q,k)=>[x+k*w/2,y+r*sin(q),z+r*cos(q)];m.quad(P(a,-1),P(a,1),P(b,1),P(b,-1),'plain',rubber,{n:[[0,sin(a),cos(a)],[0,sin(a),cos(a)],[0,sin(b),cos(b)],[0,sin(b),cos(b)]]})}
  disc(m,x+s*w/2,y,z,r,s,'plain',rubber,n);disc(m,x+s*(w/2+.015),y,z,r*.56,s,'plain',hub,8);disc(m,x-s*w/2,y,z,r,-s,'plain',rubber,8)
}
// A round face that looks forward: lamps and the mouth of a gun.
const eye=(m,x,y,z,r,kind,col,n=8,o)=>{for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU;facet(m,[x,y,z],[x+r*cos(a),y+r*sin(a),z],[x+r*cos(b),y+r*sin(b),z],kind,col,o)}}

// ----- the bodies -----
export const tanks={medium:{l:6.4,w:3.1,h:1.25,tr:1.15,gun:3.6,col:olive},light:{l:5.2,w:2.6,h:1.05,tr:.9,gun:2.9,col:0x46553c,brake:1}}
const belt=({l,h})=>[[-l*.36,.02],[l*.36,.02],[l*.47,h*.38],[l*.5,h*.62],[l*.44,h*.86],[-l*.44,h*.86],[-l*.5,h*.6],[-l*.46,h*.32]]
// Where the wheels stand on the lower run: [z,y,r] of each.
const axles=({l,h},n=round(l/1.02))=>Array.from({length:n},(_,i)=>[-l*.37+l*.74*(i+.5)/n,.13+h*.29,min(h*.29,l*.36/n)])
function tracks(m,o,col,fine){
  const {l,w,h,tw}=o,loop=belt(o)
  for(const s of [-1,1]){
    slab(m,loop,s>0?w/2-tw:-w/2,s>0?w/2:-w/2+tw,'plain',0x2c2d2a,{side:.75})
    if(!fine)continue
    const x=s*(w/2+.02);for(const [z,y,r] of axles(o,o.n))disc(m,x,y,z,r,s,'plain',col,9)
    disc(m,x,h*.55,l*.43,h*.24,s,'plain',col,8);disc(m,x,h*.55,-l*.43,h*.24,s,'plain',col,8)
  }
}
// The slope of the front plate, t from its upper edge to the lower one.
const front=({l,h},t,k=0)=>[h*(1.08-.42*t)+k*.9,l*(.2+.27*t)+k*.4]
export function tank(m,{l,w,h,tr,gun,col,brake=0},fine,seed=0){
  const dirt=k=>.9+.18*wobble(k,seed);tracks(m,{l,w,h,tw:.5},moss,fine)
  slab(m,[[-l*.44,h*.45],[-l*.47,h*.8],[-l*.42,h*1.08],[l*.2,h*1.08],[l*.47,h*.66],[l*.44,h*.42]],-w/2+.42,w/2-.42,'plain',col,{side:.8,top:1})
  for(const s of [-1,1])m.box(s*(w/2-.24),h*.88,-.1,.62,.06,l*.92,'plain',col,{shade:.95})
  // A turret like an upturned bowl.
  const y=h*1.08,n=fine?16:10,q=(r,k,z=0)=>Array.from({length:n},(_,i)=>{const a=(i+.5)/n*TAU;return [r*cos(a),k,z+r*1.12*sin(a)]})
  const rings=(fine?[[1,0],[1.03,.16],[.99,.34],[.86,.55,-.05],[.66,.68,-.08],[.4,.74,-.1]]:[[1,0],[1.02,.2],[.86,.56,-.05],[.5,.72,-.1]]).map(([r,k,z])=>q(tr*r,y+k,z)),steep=[.05,.12,.4,.85,1.6,3]
  const N=(j,i)=>{const a=(i+.5)/n*TAU;return unit([cos(a),fine?steep[j]-.1:[.05,.2,.8,2][j],sin(a)])}
  for(let j=1;j<rings.length;j++)for(let i=0;i<n;i++){const a=rings[j-1],b=rings[j],k=(i+1)%n;m.quad(a[k],a[i],b[i],b[k],'plain',col,{shade:dirt(j),n:[N(j-1,k),N(j-1,i),N(j,i),N(j,k)]})}
  {const top=rings.at(-1),c=[0,top[0][1]+.02,-.1];for(let i=0;i<n;i++)facet(m,c,top[(i+1)%n],top[i],'plain',col,{n:[0,1,0]})}
  m.tube(-.36,y+.68,-.2,.27,.16,'plain',moss,{n:fine?12:8})
  m.box(0,y+.16,tr*1.02,.62,.4,.36,'plain',col);bar(m,[0,y+.38,tr],[0,y+.46,tr+gun],.075,'plain',col,{n:8,shade:.95})
  if(brake)bar(m,[0,y+.458,tr+gun-.34],[0,y+.462,tr+gun],.12,'plain',col,{n:8,shade:.85})
  if(!fine)return
  for(const s of [-1,1]){m.box(s*(w/2-.26),h*.94,-l*.28,.42,.24,1.1,'plain',col,{shade:.88});m.box(s*(w/2-.26),h*.94,l*.1,.4,.18,.8,'plain',col,{shade:.92})}
}
const priest={l:6,w:2.7,h:1.3,tw:.45,n:6}
export function gunner(m,fine){
  // A gun carrier with high sides, all green.
  const {l,w,h}=priest,col=0x4a6248;tracks(m,priest,0x3b4f3b,fine)
  slab(m,[[-l*.46,h*.4],[-l*.48,h*1.05],[l*.3,h*1.02],[l*.47,h*.74],[l*.48,h*.44]],-w/2+.36,w/2-.36,'plain',col,{side:.8})
  slab(m,[[-l*.44,h*.98],[-l*.42,h*1.55],[-l*.12,h*1.86],[l*.08,h*1.86],[l*.24,h*1.06]],-w/2+.05,w/2-.05,'plain',col,{side:.92})
  if(!fine)return
  m.box(.35,h*1.28,l*.2,.62,.36,.3,'plain',0x3e543f);m.box(-.55,h*1.24,l*.21,.5,.12,.24,'plain',0x3e543f)
  for(const s of [-1,1]){m.box(s*(w/2-.2),h*.86,l*.3,.5,.06,1.6,'plain',col);bar(m,[s*(w/2-.02),h*1.1,-l*.2],[s*(w/2+.02),h*1.5,-l*.1],.02,'plain',0x3e543f,{n:4})}
}
export function carrier(m,fine){
  // Eight wheels under a sand coloured hull that can swim.
  const sec=(z,w,lo,mid,hi,top)=>[[top,hi,z],[-top,hi,z],[-w,mid,z],[-w*.86,lo,z],[w*.86,lo,z],[w,mid,z]],rings=[sec(-3.5,1.05,.9,1.3,1.7,.8),sec(-3.2,1.35,.62,1.35,1.98,.95),sec(1.6,1.35,.62,1.35,2.04,.95),sec(2.8,1.3,.72,1.25,1.6,.98),sec(3.7,1.0,1.0,1.18,1.3,.85)]
  hull(m,rings,'plain',sand,{shade:(j,i)=>.84+.05*i*(i<3)+.08*wobble(i+j,3)})
  for(const s of [-1,1])for(const z of [-2.5,-1.15,.75,2.1])wheel(m,s*1.18,.56,z,.56,.36,s,sand)
  m.tube(.1,2.02,.5,.62,.42,'plain',sand,{n:fine?14:9,top:.42});bar(m,[.1,2.26,.9],[.1,2.32,2.1],.04,'plain',0x3a3a34,{n:5})
  if(!fine)return
  // Two black letters on each side of the bow, as on the real one. They lie
  // on the slanting plate above the wheels, in front of the door.
  for(const s of [-1,1]){const P=(z,t)=>[s*(1.35-.4*t+.012),1.35+.69*t+.006,z],k=(z0,z1,a,b,l=0)=>{const q=[P(z0,a),P(z1,a),P(z1+l,b),P(z0+l,b)];m.quad(...(s>0?[q[1],q[0],q[3],q[2]]:q),'plain',black)},f=s>0?-1:1,o=s>0?1.58:.28,z=(a,b)=>[min(o+f*a,o+f*b),max(o+f*a,o+f*b)]
    k(...z(0,.12),.2,.8);k(...z(.42,.54),.2,.8);k(...z(0,.54),.2,.34);k(...z(.76,.88),.2,.8);k(...z(1.18,1.3),.2,.8);k(...z(.76,.92),.2,.8,0);{const a=z(.8,.96),b=z(1.1,1.26),q=[P(a[0],.8),P(a[1],.8),P(b[1],.2),P(b[0],.2)];m.quad(...(s>0?q:[q[1],q[0],q[3],q[2]]),'plain',black);m.quad(...(s>0?[q[1],q[0],q[3],q[2]]:q),'plain',black)}}
  m.box(-.5,1.96,-1.6,.9,.14,1.5,'plain',0xa99a6c)
}

// ----- from close by -----
// Steel links one after another round the wheels, with a bar across each.
function links(m,o){
  const {w,tw}=o,loop=belt(o),list=[]
  loop.forEach((p,i)=>{const q=loop[(i+1)%loop.length],l=hypot(q[0]-p[0],q[1]-p[1]),n=round(l/.17),d=[(q[0]-p[0])/l,(q[1]-p[1])/l];for(let k=0;k<n;k++){const at=t=>[p[0]+d[0]*l*t,p[1]+d[1]*l*t];list.push({at:t=>at((k+t)/n),d,i,k})}})
  for(const s of [-1,1]){
    const X=s*(w/2+.012),x0=min(s*w/2,s*(w/2-tw)),x1=max(s*w/2,s*(w/2-tw))
    for(const {at,d,i,k} of list){
      // Out of the loop goes [d[1],-d[0]] in the plane of z and y.
      const P=(t,out,x)=>{const [z,y]=at(t);return [x,y-d[0]*out,z+d[1]*out]},shade=.82+.34*wobble(k+i*31,s+4)
      const q=[P(.05,0,X),P(.05,-.12,X),P(.95,-.12,X),P(.95,0,X)];m.quad(...(s>0?q:[q[3],q[2],q[1],q[0]]),'plain',iron,{shade})
      if(i===0||i===4)continue
      m.quad(P(.25,.035,x0),P(.25,.035,x1),P(.75,.035,x1),P(.75,.035,x0),'plain',iron,{shade:shade*1.1})
      m.quad(P(.25,0,x0),P(.25,0,x1),P(.25,.035,x1),P(.25,.035,x0),'plain',iron,{shade:shade*.7});m.quad(P(.75,.035,x0),P(.75,.035,x1),P(.75,0,x1),P(.75,0,x0),'plain',iron,{shade:shade*.7})
    }
  }
}
// A road wheel: rubber round a dish of steel, a hub that stands out.
function roller(m,x,y,z,r,s,col,{tyre=true,teeth=0,n=11}={}){
  const P=(a,k,d)=>[x+s*d,y+k*sin(a),z+k*cos(a)],ring=(k0,d0,k1,d1,c,shade=1)=>{for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU,q=[P(b,k0,d0),P(a,k0,d0),P(a,k1,d1),P(b,k1,d1)];m.quad(...(s>0?q:[q[1],q[0],q[3],q[2]]),'plain',c,{shade})}}
  const rim=tyre?.8:1
  if(tyre)ring(r,.05,r*rim,.05,rubber,1.3)
  ring(r*rim,.028,r*.36,.075,col);ring(r*.36,.075,r*.3,.13,col,.85)
  for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU;facet(m,P(0,0,.13),...(s>0?[P(b,r*.3,.13),P(a,r*.3,.13)]:[P(a,r*.3,.13),P(b,r*.3,.13)]),'plain',col,{shade:1.05})}
  for(let i=0;i<teeth;i++){const a=i/teeth*TAU,t=[P(a-.13,r,.05),P(a+.13,r,.05),P(a,r*1.22,.05)];facet(m,...(s>0?[t[1],t[0],t[2]]:t),'plain',iron)}
}
function running(m,o,col,drive){
  const {l,w,h}=o;links(m,o)
  for(const s of [-1,1]){
    const x=s*(w/2+.02);for(const [z,y,r] of axles(o,o.n))roller(m,x,y,z,r,s,col)
    for(const e of [-1,1])roller(m,x,h*.55,e*l*.43,h*.2,s,col,{tyre:false,teeth:e===drive?13:0,n:9})
  }
}
const lamp=(m,x,y,z,r=.09)=>{bar(m,[x,y,z-.14],[x,y,z],r,'plain',moss,{n:8});eye(m,x,y,z-.005,r*.86,'glass',0x9aa49f)}
function drum(m,x0,x1,y,z,r,col){
  bar(m,[x0,y,z],[x1,y,z],r,'plain',col,{n:11});for(const [x,s] of [[x0,-1],[x1,1]])disc(m,x,y,z,r,s,'plain',col,11)
  for(const t of [.25,.75]){const x=x0+(x1-x0)*t;bar(m,[x-.025,y,z],[x+.025,y,z],r+.014,'plain',moss,{n:11})}
}
function tankClose(m,o){
  const {l,w,h,tr,gun,col,brake}=o,y=h*1.08;running(m,{...o,tw:.5},moss,-1)
  // Front plate: a ridge against splashes, lamps, hooks, two spare links.
  for(const s of [-1,1]){
    const [y0,z0]=front(o,.62,.04),[y1,z1]=front(o,.3,.04),[ly,lz]=front(o,.55);bar(m,[0,y0,z0],[s*(w/2-.55),y1,z1],.035,'plain',col,{n:4,shade:1.1})
    lamp(m,s*(w/2-.62),ly+.16,lz+.2);path(m,[[s*(w/2-.8),ly+.02,lz+.22],[s*(w/2-.8),ly+.3,lz+.22],[s*(w/2-.46),ly+.3,lz+.22],[s*(w/2-.46),ly+.02,lz+.22]],.014,'plain',col,{n:4})
    const [hy,hz]=front(o,.95);m.box(s*.62,hy-.02,hz,.14,.16,.2,'plain',iron)
    // Straps on the boxes over the tracks, and a flap of rubber at each end.
    for(const z of [-l*.28-.32,-l*.28+.32,l*.1])m.box(s*(w/2-.26),h*.935,z,.44,.26,.05,'plain',moss)
    m.box(s*(w/2-.24),h*.66,l*.36+.35,.56,.24,.03,'plain',rubber);m.box(s*(w/2-.24),h*.6,-l*.46-.13,.56,.3,.03,'plain',rubber)
    drum(m,min(s*.1,s*.92),max(s*.1,s*.92),h*.98,-l*.47-.16,.23,col)
  }
  {const [hy,hz]=front(o,.78,.05);for(const x of [-.2,0,.2])m.box(x,hy-.05,hz,.17,.09,.2,'plain',iron)}
  m.tube(-.48,y,l*.17,.25,.06,'plain',col,{n:12,shade:1.06});m.box(-.48,y+.06,l*.17+.12,.2,.07,.07,'plain',black)
  // The deck over the engine.
  for(let i=0;i<6;i++)m.box(0,y,-l*.41+i*.17,w*.36,.045,.08,'plain',col,{shade:.86+.2*(i%2)})
  for(const s of [-1,1])m.box(s*w*.25,y,-l*.36,.34,.03,.7,'plain',col,{shade:.92})
  // Turret: hatches with handles, glass blocks, rails, a rolled sheet behind.
  m.tube(-.36,y+.84,-.2,.22,.045,'plain',col,{n:12});path(m,[[-.44,y+.88,-.2],[-.44,y+.94,-.2],[-.28,y+.94,-.2],[-.28,y+.88,-.2]],.012,'plain',iron,{n:4});for(const a of [.6,1.57,2.54])m.box(-.36+.25*cos(a),y+.82,-.2+.25*sin(a),.11,.07,.07,'plain',black)
  if(tr>1){m.tube(.38,y+.68,-.16,.24,.09,'plain',col,{n:12});m.box(.38,y+.77,-.05,.05,.03,.2,'plain',iron)}
  for(const s of [-1,1])path(m,[25,55,90,125,155].map(a=>{const q=(s>0?a:180-a)*PI/180-PI/2,r=tr*1.02+.05;return [r*cos(q),y+.4,r*1.1*sin(q)-.03]}),.016,'plain',iron,{n:4})
  bar(m,[-.55,y+.3,-tr*1.24],[.55,y+.3,-tr*1.24],.13,'plain',0x6b6547,{n:8});for(const x of [-.55,.55])disc(m,x,y+.3,-tr*1.24,.13,x>0?1:-1,'plain',0x59543b,8);for(const x of [-.3,.3])bar(m,[x-.02,y+.3,-tr*1.24],[x+.02,y+.3,-tr*1.24],.14,'plain',iron,{n:8})
  // The gun: a thicker sleeve, a ring at the mouth and its dark inside.
  const G=t=>[0,y+.38+.08*t,tr+gun*t];if(!brake)bar(m,G(.72),G(.84),.115,'plain',col,{n:10});bar(m,G(.965),G(1.002),brake?.135:.098,'plain',col,{n:10,shade:.9});eye(m,...G(1.001),brake?.13:.094,'plain',iron);eye(m,0,G(1)[1],tr+gun+.012,.055,'plain',black)
  lamp(m,.4,y+.56,tr*.86,.12)
  if(tr<1)return
  // A machine gun over the hatch.
  bar(m,[.38,y+.76,-.3],[.38,y+1.12,-.3],.028,'plain',iron,{n:5});m.box(.38,y+1.08,-.42,.1,.13,.62,'plain',iron);bar(m,[.38,y+1.16,-.1],[.38,y+1.18,1.02],.022,'plain',black,{n:6});bar(m,[.38,y+1.177,.86],[.38,y+1.18,1.02],.034,'plain',black,{n:6});m.box(.52,y+1.03,-.34,.16,.2,.24,'plain',col);for(const x of [.33,.43])bar(m,[x,y+1.12,-.72],[x,y+1.18,-.86],.014,'plain',iron,{n:4})
}
function gunnerClose(m){
  const {l,w,h}=priest,col=0x4a6248,dark=0x3e543f;running(m,priest,0x3b4f3b,1)
  // Three stands with a spring between each pair of wheels.
  const list=axles(priest,6);for(const s of [-1,1])for(let i=0;i<6;i+=2){const z=(list[i][0]+list[i+1][0])/2;m.box(s*(w/2+.06),h*.42,z,.16,h*.3,.34,'plain',dark);m.box(s*(w/2+.1),h*.38,z,.12,.09,.62,'plain',dark);m.tube(s*(w/2+.06),h*.72,z,.1,.09,'plain',iron,{n:8})}
  // Rows of bolts on the bow, lamps, and rails along the high sides.
  for(let i=0;i<13;i++){const x=(i/12-.5)*(w-.95);m.box(x,h*.72,l*.472,.045,.045,.03,'plain',dark,{shade:1.2});m.box(x,h*.985,l*.33,.045,.05,.045,'plain',dark,{shade:1.2})}
  for(const s of [-1,1]){lamp(m,s*(w/2-.55),h*.98,l*.4,.1);path(m,[[s*(w/2-.03),h*1.52,-l*.4],[s*(w/2-.03),h*1.78,-l*.4],[s*(w/2-.03),h*1.95,-l*.13],[s*(w/2-.03),h*1.86,-l*.12]],.02,'plain',dark,{n:4});m.box(s*(w/2-.01),h*1.2,-l*.24,.09,.42,.9,'plain',col,{shade:.94})}
  for(const x of [.12,.58])bar(m,[x,h*1.38,l*.2+.16],[x,h*1.5,l*.2+.16],.03,'plain',iron,{n:5});m.box(.35,h*1.4,l*.2+.16,.3,.09,.02,'plain',black)
  bar(m,[-.2,h*1.56,l*.05],[-.2,h*1.64,l*.34],.12,'plain',dark,{n:10});eye(m,-.2,h*1.64,l*.34,.115,'plain',iron,10);eye(m,-.2,h*1.64,l*.34+.012,.075,'plain',black)
}
function carrierClose(m){
  const line=0x8e8059,dark=0x2a2b27
  for(const s of [-1,1]){
    // Wheels with bolts, and a lip over each of them.
    for(const z of [-2.5,-1.15,.75,2.1]){const x=s*(1.18+.2);for(let i=0;i<8;i++){const a=i/8*TAU;m.box(x+s*.004,.56+.2*sin(a)-.018,z+.2*cos(a),.03,.036,.036,'plain',line)}bar(m,[x-.02*s,.56,z],[x+.06*s,.56,z],.085,'plain',line,{n:8});disc(m,x+.06*s,.56,z,.085,s,'plain',sand,8)
      for(let i=0;i<20;i++){const a=i/20*TAU;m.box(s*1.18,.56+.553*sin(a)-.02,z+.553*cos(a),.35,.04,.05,'plain',rubber,{shade:1.5})}
      path(m,[-.62,-.32,0,.32,.62].map((q,i)=>[s*1.36,[1.0,1.2,1.26,1.2,1.0][i],z+q]),.022,'plain',line,{n:4})}
    // The door between the wheels, a step, handles and the outlet at the back.
    const D=(z,t)=>[s*(1.35-.4*t+.014),1.35+.69*t+.008,z];path(m,[D(-.5,.92),D(-.5,.06),D(.1,.06),D(.1,.92),D(-.5,.92)],.014,'plain',line,{n:3})
    path(m,[D(-.32,.4),[D(-.32,.4)[0]+.05*s,D(-.32,.4)[1],-.32],[D(-.1,.4)[0]+.05*s,D(-.1,.4)[1],-.1],D(-.1,.4)],.012,'plain',dark,{n:3})
    m.box(s*1.0,1.72,-3.0,.3,.24,.8,'plain',line);lamp(m,s*.78,1.42,3.55,.1);m.box(s*.95,2.02,-2.4,.1,.05,1.3,'plain',line)
    // Dark panes for driver and commander, each with a flap turned up.
    m.quad([s*.46-.27,1.72,2.55],[s*.46+.27,1.72,2.55],[s*.46+.27,1.95,2.0],[s*.46-.27,1.95,2.0],'glass',0x202b30,{n:[0,.9,.42]});m.box(s*.46,1.97,1.98,.6,.05,.2,'plain',line)
  }
  for(const [x,z] of [[-.45,1.35],[.5,1.35],[-.42,-.5],[.5,-.7]]){m.tube(x,2.03,z,.27,.05,'plain',sand,{n:12,shade:1.05});m.box(x,2.08,z,.16,.03,.05,'plain',line)}
  // The board that keeps the water off the bow lies folded on it.
  m.quad([-.8,1.4,3.52],[.8,1.4,3.52],[.86,1.63,2.86],[-.86,1.63,2.86],'plain',line,{n:[0,.94,.33]});for(const x of [-.5,.5])m.box(x,1.36,3.62,.09,.12,.16,'plain',dark)
  bar(m,[.1,2.32,2.0],[.1,2.327,2.22],.055,'plain',0x3a3a34,{n:7});eye(m,.1,2.327,2.225,.03,'plain',black,6);m.box(-.24,2.3,.62,.16,.18,.2,'plain',line)
}
// What is laid over each kind, in the frame of its body.
export function* close(kind){
  const m=mason();yield
  if(tanks[kind])tankClose(m,tanks[kind]);else if(kind==='gunner')gunnerClose(m);else carrierClose(m)
  return m
}
export const detailed=['medium','light','gunner','carrier']
