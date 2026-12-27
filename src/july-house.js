// The house of the July museum. The outside is a reading of the map outline
// and of published descriptions: two storeys of red brick with large round
// openings and tall slits. Inside, the rooms follow the plan in july-map.js.
// Lamps are baked into the corners of the walls, so there are no point lights.
import {mason,outline,straight,round,circle,hole} from './sangsad-mason.js'
import {levels,ceilings,roof,parapet,outline as shape,plinth,rooms,roomById,doors,wells,flights,landings,rails,screens,props,chairs,
  benches,boards,boardSize,windows,sill,porch,fins,finSize,fields,route} from './july-map.js'

const {PI,hypot,cos,sin,min,max,abs,exp,round:near}=Math
const red=0x84503d,dark=0x583527,stone=0xaaa294,steel=0x2c3032,timber=0x6b4a31,brass=0xb98f4a,paper=0xdcd6c9,ink=0x17191b
const wobble=(i,k)=>abs(sin(i*12.9898+k*78.233)*43758.5453%1)

// ----- pieces that both sides use -----
// Fills an opening with a flat face, `deep` metres behind the wall.
function fill(m,line,o,deep,kind,col,options={}){
  const list=[...new Set(o.cuts)].sort((a,b)=>a-b),P=(s,y)=>{const [x,z]=line.point(s),n=line.normal(s);return [x-n[0]*deep,y,z-n[1]*deep]}
  for(let i=1;i<list.length;i++){
    const a=list[i-1],b=list[i],[pa,qa]=o.span(a),[pb,qb]=o.span(b),n=line.normal(a)
    m.quad(P(a,pa),P(b,pb),P(b,qb),P(a,qa),kind,col,{n:[n[0],0,n[1]],...options})
  }
}
// A raised ring round a circle on a wall.
function ring(m,line,s,y,r,w,out,kind,col,n=26,options={}){
  const P=(a,q,d)=>{const k=s+q*cos(a),[x,z]=line.point(k),v=line.normal(k);return [x+v[0]*d,y+q*sin(a),z+v[1]*d]}
  for(let i=0;i<n;i++){
    const a=i/n*PI*2,b=(i+1)/n*PI*2,uv=[[0,a*r],[w,a*r],[w,b*r],[0,b*r]]
    m.quad(P(a,r,out),P(a,r+w,out),P(b,r+w,out),P(b,r,out),kind,col,{uv,...options})
    m.quad(P(a,r+w,out),P(a,r+w,0),P(b,r+w,0),P(b,r+w,out),kind,col,{shade:.8,...options})
    m.quad(P(a,r,-.02),P(a,r,out),P(b,r,out),P(b,r,-.02),kind,col,{shade:.62,...options})
  }
}
// A bar from a to b, w wide and h high.
function bar(m,a,b,w,h,kind,col,options){
  const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=hypot(dx,dz)||1e-6,x=-dz/l*w/2,z=dx/l*w/2
  const up=l<1e-3?[0,0,h/2]:[0,h/2,0],p=(q,i,j)=>[q[0]+x*i+(l<1e-3?w/2*i:0),q[1]+up[1]*j,q[2]+z*i+up[2]*j]
  const A=[p(a,-1,-1),p(a,1,-1),p(a,1,1),p(a,-1,1)],B=[p(b,-1,-1),p(b,1,-1),p(b,1,1),p(b,-1,1)]
  // Seen from outside every face runs anticlockwise.
  for(let i=0;i<4;i++){const j=(i+1)%4;m.quad(A[j],A[i],B[i],B[j],kind,col,options)}
  m.quad(A[0],A[1],A[2],A[3],kind,col,options);m.quad(B[1],B[0],B[3],B[2],kind,col,options)
}

// ----- outside -----
const sideOf=(a,b)=>abs(a[1]-b[1])<.01?(b[0]>a[0]?'s':'n'):(b[1]>a[1]?'w':'e')
export function facade(){
  // Every straight piece of the outer wall with its openings.
  return outline(shape).map(([a,b])=>{
    const line=straight(a,b),n=line.normal(0),side=abs(n[0])>.5?(n[0]>0?'e':'w'):(n[1]>0?'s':'n'),flat=side==='n'||side==='s'
    const s=at=>abs(at-(flat?a[0]:a[1])),has=at=>{const [p,q]=flat?[a[0],b[0]]:[a[1],b[1]];return at>min(p,q)&&at<max(p,q)}
    return {a,b,line,side,flat,s,has,list:windows.filter(w=>w.side===side&&has(w.at)),
      doors:doors.filter(d=>d.out&&{north:'n',south:'s'}[d.out]===side&&has(flat?d.u:d.v)&&abs((flat?d.v:d.u)-(flat?a[1]:a[0]))<1)}
  })
}
const slits=(s,y)=>[-1,0,1].map(i=>hole(s+i*sill.pitch,y,sill.w,sill.h))
const crest=([u,v])=>u<-40||v>20||u>41?11.35:v<-18?10.9:parapet
export function* shell(){
  const m=mason(),wash=y=>y<.4?-.3:-.42*exp(-y/3.4)-.03
  let run=0
  for(const {a,b,line,list,s,flat,doors:ways} of facade()){
    const holes=[]
    for(const d of ways)holes.push(Object.assign(hole(s(flat?d.u:d.v),.3,d.w,d.h),{open:true,way:true}))
    for(const w of list){
      const at=s(w.at),one=w.r?[circle(at,sill.round[w.f],w.r,20)]:slits(at,sill.slit[w.f])
      for(const o of one){o.open=true;o.blind=w.blind;holes.push(o)}
    }
    m.wall(line,0,roof,{holes,kind:'brick',col:red,thick:.4,start:run,rim:{kind:'brick',col:dark,shade:.7},wash})
    for(const o of holes)if(o.open&&!o.way)fill(m,line,o,.3,'glass',0x39474a,{glow:!o.blind&&wobble(run+o.from,3)>.45?-.55:-.1})
    for(const w of list){
      const at=s(w.at),y=w.r?sill.round[w.f]:sill.slit[w.f]
      if(w.r){
        ring(m,line,at,y,w.r,.26,.07,'brick',dark)
        // Steel bars in the glass.
        const P=(k,h,d)=>{const [x,z]=line.point(k),n=line.normal(k);return [x-n[0]*d,h,z-n[1]*d]}
        for(const k of w.r>1.3?[-.4,.4]:[0]){const h=w.r*Math.sqrt(1-k*k)-.02;bar(m,P(at+k*w.r,y-h,.25),P(at+k*w.r,y+h,.25),.05,.05,'metal',steel);bar(m,P(at-h,y+k*w.r,.25),P(at+h,y+k*w.r,.25),.05,.05,'metal',steel)}
      }else{
        const P=(k,h,d)=>{const [x,z]=line.point(k),n=line.normal(k);return [x+n[0]*d,h,z+n[1]*d]},l=sill.pitch+sill.w/2+.2
        // Bricks on end above the slits, a stone sill below.
        const band=(y0,y1,d,kind,col,turn)=>{
          m.quad(P(at-l,y0,d),P(at+l,y0,d),P(at+l,y1,d),P(at-l,y1,d),kind,col,turn?{uv:[[y0,-l],[y0,l],[y1,l],[y1,-l]]}:{})
          m.quad(P(at-l,y1,d),P(at+l,y1,d),P(at+l,y1,0),P(at-l,y1,0),kind,col)
          m.quad(P(at+l,y0,d),P(at-l,y0,d),P(at-l,y0,0),P(at+l,y0,0),kind,col,{shade:.5})
          m.quad(P(at-l,y0,0),P(at-l,y0,d),P(at-l,y1,d),P(at-l,y1,0),kind,col,{shade:.8});m.quad(P(at+l,y0,d),P(at+l,y0,0),P(at+l,y1,0),P(at+l,y1,d),kind,col,{shade:.8})
        }
        band(y+sill.h+.02,y+sill.h+.3,.05,'brick',dark,true);band(y-.14,y-.02,.09,'plain',stone)
      }
    }
    // A thin line of concrete where the upper floor begins.
    const P=(k,h,d)=>{const [x,z]=line.point(k),n=line.normal(k);return [x+n[0]*d,h,z+n[1]*d]},L=line.length
    if(!ways.some(w=>w.out==='north')||true){m.quad(P(-.03,4.56,.035),P(L+.03,4.56,.035),P(L+.03,4.82,.035),P(-.03,4.82,.035),'plain',stone,{shade:.92});m.quad(P(-.03,4.82,.035),P(L+.03,4.82,.035),P(L+.03,4.82,0),P(-.03,4.82,0),'plain',stone);m.quad(P(L+.03,4.56,.035),P(-.03,4.56,.035),P(-.03,4.56,0),P(L+.03,4.56,0),'plain',stone,{shade:.45})}
    // The parapet climbs towards some of the corners.
    const ha=crest(a),hb=crest(b),low=10.15,reach=min(5,L*.42),marks=[[0,ha],[reach,low],[L-reach,low],[L,hb]]
    for(let i=1;i<4;i++){
      const [p,h]=marks[i-1],[q,k]=marks[i];if(q-p<.02)continue
      m.quad(P(p,roof,0),P(q,roof,0),P(q,k,0),P(p,h,0),'brick',red,{uv:[[run+p,roof],[run+q,roof],[run+q,k],[run+p,h]]})
      m.quad(P(q,roof,-.34),P(p,roof,-.34),P(p,h,-.34),P(q,k,-.34),'brick',red,{shade:.8})
      m.quad(P(p,h+.12,.06),P(q,k+.12,.06),P(q,k+.12,-.4),P(p,h+.12,-.4),'plain',stone,{n:[0,1,0]})
      m.quad(P(p,h,.06),P(q,k,.06),P(q,k+.12,.06),P(p,h+.12,.06),'plain',stone,{shade:.86})
      m.quad(P(q,k,-.4),P(p,h,-.4),P(p,h+.12,-.4),P(q,k+.12,-.4),'plain',stone,{shade:.8})
    }
    // A face the sun cannot pass, inside the thickness of the wall.
    let from=0
    const lining=(p,q,y0,y1)=>q-p>.01&&m.quad(P(q,y0,-.2),P(p,y0,-.2),P(p,y1,-.2),P(q,y1,-.2),'plain',ink)
    for(const o of holes.filter(o=>o.way).sort((x,y)=>x.from-y.from)){lining(from,o.from,0,roof);lining(o.from,o.to,o.high,roof);from=o.to}
    lining(from,L,0,roof)
    run+=L
    yield
  }
  for(const [u,v,side,h] of fins){
    const turn={s:0,e:PI/2,n:PI,w:-PI/2}[side],{w,d}=finSize,a=w/2,top=.3
    m.with(u,0,v,turn,()=>{
      m.quad([-a,0,d],[a,0,d],[a,h,top],[-a,h,top],'brick',red,{glow:[-.3,-.3,-.05,-.05]})
      m.quad([a,0,d],[a,0,0],[a,h+.5,0],[a,h,top],'brick',red,{shade:.9});m.quad([-a,0,0],[-a,0,d],[-a,h,top],[-a,h+.5,0],'brick',red,{shade:.9})
      m.quad([-a-.04,h,top+.04],[a+.04,h,top+.04],[a+.04,h+.52,0],[-a-.04,h+.52,0],'plain',stone)
    })
  }
  yield
  // Roof, lantern over the court, tanks and the head of the stairs.
  const light=[-12.7,-.5,-7.6,13.7],[l0,l1,l2,l3]=light,box=([a,b,p,q])=>[[a,b],[p,b],[p,q],[a,q]]
  m.sheet(shape,roof,'plain',0x8d887d,{holes:[box(light)]});m.sheet(shape,roof-.06,'plain',ink,{down:true})
  const mid=(l0+l2)/2
  for(const [a,b] of outline(box(light))){const g=straight(a,b);m.wall(g,roof,roof+.5,{kind:'plain',col:stone,thick:.2})}
  m.quad([l0,roof+.5,l3],[mid,roof+1.5,l3-1],[mid,roof+1.5,l1+1],[l0,roof+.5,l1],'glass',0x6f8488,{glow:-.5});m.quad([l2,roof+.5,l1],[mid,roof+1.5,l1+1],[mid,roof+1.5,l3-1],[l2,roof+.5,l3],'glass',0x6f8488,{glow:-.5})
  for(const [z,w] of [[l3,1],[l1,-1]])m.quad(...(w>0?[[l0,roof+.5,z],[l2,roof+.5,z],[mid,roof+1.5,z-1],[mid,roof+1.5,z-1]]:[[l2,roof+.5,z],[l0,roof+.5,z],[mid,roof+1.5,z+1],[mid,roof+1.5,z+1]]),'glass',0x6f8488)
  for(let v=l1+1.4;v<l3-.8;v+=1.55){bar(m,[l0,roof+.53,v],[mid,roof+1.53,v],.07,.07,'metal',steel);bar(m,[l2,roof+.53,v],[mid,roof+1.53,v],.07,.07,'metal',steel)}
  m.box(-27.4,roof,-10.7,6.8,2.6,7.6,'brick',red);m.box(-27.4,roof+2.6,-10.7,7.2,.16,8,'plain',stone)
  for(const [u,v] of [[25,-7],[27.6,-7],[30.2,-7]]){m.box(u,roof,v,2,.5,2,'plain',stone);m.tube(u,roof+.5,v,.82,1.5,'plain',0x202628,{n:14,top:.78});m.tube(u,roof+2,v,.3,.12,'plain',0x202628,{n:10})}
  yield
  // The platform the house stands on.
  for(const [a,b] of outline(plinth))m.wall(straight(a,b),0,.3,{kind:'plain',col:stone})
  m.sheet(plinth,.3,'paving',0x9a8f80,{holes:[shape]})
  const [a,b,p,q]=porch.box,e=porch.pier
  m.sheet([[a-.4,b-1.2],[p+.4,b-1.2],[p+.4,-19.6],[a-.4,-19.6]],.3,'paving',0x9a8f80)
  for(const [s,t] of outline([[a-.4,b-1.2],[p+.4,b-1.2],[p+.4,-19.6],[a-.4,-19.6]]))if(abs(s[1]-t[1])>.1||s[1]<-20)m.wall(straight(s,t),0,.3,{kind:'plain',col:stone})
  m.box((a+p)/2,0,b-1.55,p-a+.8,.15,.7,'plain',stone)
  for(const [u,face] of [[a,-1],[p,1]]){
    // Side walls with a round opening one can look through.
    const mid=(b+q)/2,o=()=>[circle(abs(mid-(face<0?b:q)),2.05,1.15,18)]
    const out=face<0?straight([a,b],[a,q]):straight([p,q],[p,b]),inn=face<0?straight([a+.4,q],[a+.4,b]):straight([p-.4,b],[p-.4,q])
    m.wall(out,0,porch.h+1,{holes:o(),kind:'brick',col:red,thick:.4,rim:{kind:'brick',col:dark},wash});m.wall(inn,.3,porch.h,{holes:o(),kind:'brick',col:red,thick:.001,rim:{kind:'brick',col:dark},wash})
    ring(m,out,abs(mid-(face<0?b:q)),2.05,1.15,.24,.06,'brick',dark)
  }
  // Piers in front, the beam over them and the slab.
  for(const u of [a+e/2,p-e/2])m.box(u,0,b+.2,e,porch.h,.4,'brick',red,{glow:-.16})
  m.box((a+p)/2,porch.h-.55,b+.2,p-a,.55,.42,'plain',stone);m.box((a+p)/2,porch.h,b+.2,p-a,1,.4,'brick',red)
  m.quad([a+.4,porch.h-.02,b+.4],[p-.4,porch.h-.02,b+.4],[p-.4,porch.h-.02,q],[a+.4,porch.h-.02,q],'plain',0xc9c2b4,{glow:-.9})
  m.sheet(box([a+.3,b+.3,p-.3,q]),porch.h+.3,'plain',0x8d887d);m.quad([p-.3,porch.h+.24,b+.3],[a+.3,porch.h+.24,b+.3],[a+.3,porch.h+.24,q],[p-.3,porch.h+.24,q],'plain',ink)
  for(const [s,t] of outline([[a-.05,b-.05],[p+.05,b-.05],[p+.05,q],[a-.05,q]]))if(s[1]<q-.1||t[1]<q-.1){const g=straight(s,t);m.wall(g,porch.h+1,porch.h+1.12,{kind:'plain',col:stone});const n=g.normal(0);m.quad([s[0],porch.h+1.12,s[1]],[t[0],porch.h+1.12,t[1]],[t[0]-n[0]*.5,porch.h+1.12,t[1]-n[1]*.5],[s[0]-n[0]*.5,porch.h+1.12,s[1]-n[1]*.5],'plain',stone,{n:[0,1,0]})}
  for(const u of [-7.4,-5,-2.6])m.box(u,porch.h-.1,-21,.5,.07,.5,'lamp',0xffe6bf)
  // A lamp over the garden door, rain pipes on the long walls.
  m.box(-10,3.62,21.1,1,.12,.5,'lamp',0xffe0b0);m.box(-10,3.74,21.05,3.6,.12,1.1,'plain',stone)
  for(const [u,v] of [[-27.4,-18.27],[26.4,-18.27],[40.9,-18.27],[-40.3,20.87],[13.5,20.87],[24.4,-2.53]]){m.tube(u,.3,v,.055,9,'metal',0x4b4a46,{n:6,cap:false});for(const y of [1.6,4.2,7.2])m.box(u,y,v,.17,.06,.13,'metal',0x3a3a37)}
  return m
}
// One leaf of a door, hinged at its left edge.
export function leaf(w,h){
  const m=mason()
  m.box(w/2,.02,0,w-.02,h-.04,.07,'timber',timber)
  for(const z of [-.045,.045]){m.box(w/2,.12,z,w-.3,.9,.02,'timber',0x5b3e29);m.box(w/2,1.16,z,w-.3,h-1.36,.02,'glass',0x4c5a5c)}
  m.box(w-.14,1,.1,.04,.5,.05,'metal',brass);m.box(w-.14,1,-.1,.04,.5,.05,'metal',brass)
  return m.geometry()
}

// ----- inside -----
// A wall of a room as people inside see it: from the left to the right.
export function inner(r,side){
  const [a,b,p,q]=r.box
  const f={n:{o:[a,b],d:[1,0],n:[0,1],l:p-a},s:{o:[p,q],d:[-1,0],n:[0,-1],l:p-a},w:{o:[a,q],d:[0,-1],n:[1,0],l:q-b},e:{o:[p,b],d:[0,1],n:[-1,0],l:q-b}}[side]
  f.flat=side==='n'||side==='s'
  f.s=at=>f.flat?(at-f.o[0])*f.d[0]:(at-f.o[1])*f.d[1]
  f.p=(s,y,out=0)=>[f.o[0]+f.d[0]*s+f.n[0]*out,y,f.o[1]+f.d[1]*s+f.n[1]*out]
  // The same line for walls and rings, whose face looks into the room.
  f.line={length:f.l,cuts:[],point:s=>[f.o[0]+f.d[0]*s,f.o[1]+f.d[1]*s],normal:()=>f.n}
  return f
}
export const waysOf=(r,side)=>doors.filter(d=>{
  if(d.f!==r.f||(d.along==='u')!==(side==='n'||side==='s'))return false
  const [a,b,p,q]=r.box,flat=side==='n'||side==='s',at={n:b,s:q,w:a,e:p}[side]
  return abs((flat?d.v:d.u)-at)<.35&&(flat?d.u:d.v)>(flat?a:b)&&(flat?d.u:d.v)<(flat?p:q)
})
const outside=(r,side)=>{
  // Does this wall of the room have the garden behind it?
  const [a,b,p,q]=r.box
  return side==='n'?b<-17:side==='s'?q>20:side==='w'?a<-40:p>41||p>13.8&&p<14&&b>-4
}
function cut([a,b,p,q],[c,d,r,s]){
  const x=max(a,c),y=max(b,d),z=min(p,r),w=min(q,s)
  if(x>=z||y>=w)return [[a,b,p,q]]
  return [[a,b,p,y],[a,w,p,q],[a,y,x,w],[z,y,p,w]].filter(k=>k[2]-k[0]>.01&&k[3]-k[1]>.01)
}
// Every part of the visit has a colour of its own, so that people know where
// they are. The days get darker towards 19 July, and light comes back after.
const tones={white:['plain',paper],sage:['plain',0xa9b09f],blue:['plain',0x55656e],moss:['plain',0x5a6457],slate:['plain',0x3b4449],rust:['plain',0x7b4636],sand:['plain',0xc9b693],
  ash:['plain',0x2c3032],brick:['brick',0x7d4031],worn:['worn',0x87483a],black:['plain',0x1a1d20]}
const pastel=['white','sage','sand','worn'],plain=r=>r.wall!=='brick'&&r.wall!=='worn'&&r.wall!=='black'
export const isLight=r=>pastel.includes(r.wall)
const floorsOf={stone:['marble',0x8b8477],timber:['plank',0x7d5a3a],dark:['marble',0x24282b]}
// Lamps in a grid under the ceiling, and a brighter spot on every panel.
function lampsOf(r){
  const [a,b,p,q]=r.box,y=ceilings[r.f]-.24,list=[],nx=max(1,near((p-a)/3.4)),nz=max(1,near((q-b)/3.4)),dim=r.wall==='black'
  const opened=wells.filter(w=>r.f===0||r.id==='bridge'||r.id==='landing')
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
    const u=a+(i+.5)*(p-a)/nx,v=b+(j+.5)*(q-b)/nz
    if(r.open&&opened.some(([c,d,e,f])=>u>c-.3&&u<e+.3&&v>d-.3&&v<f+.3)){if(!r.f||r.id==='landing')list.push([u,ceilings[1]-.2,v,.9,1]);continue}
    list.push([u,y,v,dim?0:r.wall==='worn'?.3:pastel.includes(r.wall)?.36:.5,0])
  }
  if(r.id==='bridge')for(let v=.4;v<14;v+=2.6)list.push([-10.15,8.7,v,.55,1])
  return list
}
export function lightOf(r){
  const lamps=lampsOf(r),y0=levels[r.f],y1=ceilings[r.f],[a,b,p,q]=r.box,dim=r.wall==='black'
  const spots=boards.filter(k=>k.room===r.id),base=dim?.085:.13
  return ([x,y,z],[i,j,k])=>{
    let sum=base+(j<-.5?dim?0:.12:0)
    for(const [u,h,v,power] of lamps){
      const dx=u-x,dy=h-y,dz=v-z,l=dx*dx+dy*dy+dz*dz,c=dx*i+dy*j+dz*k
      if(c>0)sum+=power*c/Math.sqrt(l)/(1+l*.16)
    }
    for(const s of spots){
      const l=(s.u-x)**2+(s.v-z)**2,h=y-s.y-1.7
      sum+=.86*exp(-l/2.7-h*h/2.4)*(j>.5?.5:1)
    }
    // A little less light in every corner.
    const corner=(d,n)=>abs(n)>.7?1:1-.36*exp(-max(0,d)/.38)
    return sum*corner(y-y0,j)*corner(y1-y,j)*corner(min(x-a,p-x),i)*corner(min(z-b,q-z),k)
  }
}
function* room(m,r,pitch){
  const y0=levels[r.f],y1=ceilings[r.f],[kind,col]=tones[r.wall],edge=.7
  m.lit(lightOf(r),()=>{
    for(const side of 'nesw'){
      const f=inner(r,side),gaps=waysOf(r,side).map(d=>{const s=f.s(f.flat?d.u:d.v);return [s-d.w/2,s+d.w/2,y0+d.h]}).sort((x,y)=>x[0]-y[0])
      const piece=(a,b,p,q)=>b-a>.01&&q-p>.01&&m.patch(f.p(a,p),f.p(b,p),f.p(b,q),f.p(a,q),kind,col,pitch,{edge})
      // One band runs over all the doors, so the light has no seam above them.
      const head=gaps.length?max(...gaps.map(g=>g[2])):y1
      let t=0
      for(const [a,b] of gaps){piece(t,a,y0,head+.003);if(plain(r))skirt(t,a);t=b}
      piece(t,f.l,y0,head===y1?y1:head+.003);if(plain(r))skirt(t,f.l);piece(0,f.l,head,y1)
      function skirt(a,b){if(b-a>.05){m.quad(f.p(a,y0,.016),f.p(b,y0,.016),f.p(b,y0+.12,.016),f.p(a,y0+.12,.016),'plain',0x4a4640,{shade:.8});m.quad(f.p(a,y0+.12,.016),f.p(b,y0+.12,.016),f.p(b,y0+.12),f.p(a,y0+.12),'plain',0x4a4640)}}
      // Windows on the garden side, with a cloth that lets daylight through.
      if(r.wall!=='black'&&outside(r,side))for(const w of windows)if(!w.blind&&w.f===r.f&&w.side===side){
        const [a,b,p,q]=r.box;if(!(f.flat?w.at>a&&w.at<p:w.at>b&&w.at<q))continue
        const s=f.s(w.at),cloth={glow:0,shade:1}
        if(w.r){fill(m,f.line,circle(s,sill.round[w.f],w.r-.02,14),-.012,'scrim',0xffffff,cloth);ring(m,f.line,s,sill.round[w.f],w.r-.04,.15,.075,r.wall==='worn'?'metal':'timber',r.wall==='worn'?steel:timber,24)
          for(const k of [-.36,.36]){const h=w.r*Math.sqrt(1-k*k);bar(m,f.p(s+k*w.r,sill.round[w.f]-h,.03),f.p(s+k*w.r,sill.round[w.f]+h,.03),.05,.05,'metal',steel);bar(m,f.p(s-h,sill.round[w.f]+k*w.r,.03),f.p(s+h,sill.round[w.f]+k*w.r,.03),.05,.05,'metal',steel)}}
        else for(const o of slits(s,sill.slit[w.f])){
          fill(m,f.line,o,-.012,'scrim',0xffffff,cloth)
          for(const [x,y,ww,h] of [[o.from-.04,o.low,.08,sill.h],[o.to+.04,o.low,.08,sill.h],[(o.from+o.to)/2,o.low-.08,sill.w+.16,.08],[(o.from+o.to)/2,o.high,sill.w+.16,.08]]){
            const [u,,v]=f.p(x,0,.035);m.box(u,y,v,f.flat?ww:.07,h,f.flat?.07:ww,'timber',timber)
          }
        }
      }
    }
    // Floor and ceiling, without the places where the stairs come through.
    const [fk,fc]=floorsOf[r.floor]
    let list=[r.box],over=[r.box]
    for(const w of wells){if(r.f)list=list.flatMap(k=>cut(k,w));else over=over.flatMap(k=>cut(k,w))}
    if(r.id==='call')list=cut(r.box,props.glass.box)
    if(r.id==='bridge')over=cut(r.box,[-12.7,-.5,-7.6,13.7])
    const e=.7
    for(const [a,b,p,q] of list)m.patch([a,y0,q],[p,y0,q],[p,y0,b],[a,y0,b],fk,fc,pitch,{edge:e})
    const above=r.wall==='black'?0x101214:isLight(r)?0xb9b4a8:r.wall==='brick'?0x9c978c:0x4a4c4b
    for(const [a,b,p,q] of over)m.patch([a,y1,b],[p,y1,b],[p,y1,q],[a,y1,q],'plain',above,pitch*1.3,{edge:e})
    // The lamps themselves.
    if(r.wall!=='black')for(const [u,y,v,,high] of lampsOf(r)){
      if(high)continue
      m.box(u,y+.04,v,.15,.2,.15,'metal',0x1c1f20,{shade:.8});m.quad([u-.055,y+.036,v-.055],[u+.055,y+.036,v-.055],[u+.055,y+.036,v+.055],[u-.055,y+.036,v+.055],'plain',0xffffff,{glow:3.4})
    }
  })
}
// The lining of a door between two rooms.
function frames(m){
  for(const d of doors){
    if(d.out){
      // Only the threshold. The outer wall brings its own sides.
      const a=d.u-d.w/2,p=d.u+d.w/2,[v0,v1]=d.out==='north'?[-18.2,-17.8]:[20.4,20.8]
      m.quad([a,.3,v1],[p,.3,v1],[p,.3,v0],[a,.3,v0],'marble',0x8f887b,{glow:.42});continue
    }
    if(d.deep>1)continue
    const y=levels[d.f],h=y+d.h,k=d.w/2,t=.17,col=0x34302c,o={glow:.5}
    m.with(d.u,0,d.v,d.along==='u'?0:PI/2,()=>{
      m.quad([-k,y,t],[-k,y,-t],[-k,h,-t],[-k,h,t],'timber',timber,o);m.quad([k,y,-t],[k,y,t],[k,h,t],[k,h,-t],'timber',timber,o)
      m.quad([-k,h,-.2],[k,h,-.2],[k,h,.2],[-k,h,.2],'timber',timber,{glow:.3});m.quad([-k,y,t],[k,y,t],[k,y,-t],[-k,y,-t],'metal',col,{glow:.5})
      for(const z of [-1,1])for(const [x,w,b,g] of [[-k-.05,.1,y,d.h+.1],[k+.05,.1,y,d.h+.1],[0,2*k,h,.1]])m.box(x,b,z*(t+.005),w,g,.05,'timber',timber,{glow:.45})
    })
  }
}
function stairs(m){
  for(const f of flights){
    m.with(f.u,0,f.v,f.turn?PI:0,()=>{
      const h=f.run/2,w=f.w/2,g={glow:.46}
      m.lit(()=>.62,()=>m.flight(0,f.y,h,f.w-.08,f.rise,f.run,'timber',0x8a6844))
      // Soffit and the two steel strings.
      m.quad([-w,f.y-.3,h],[-w,f.y+f.rise-.3,-h],[w,f.y+f.rise-.3,-h],[w,f.y-.3,h],'plain',0xb7b1a4,{glow:.24})
      for(const s of [-1,1])bar(m,[s*(w-.03),f.y-.06,h],[s*(w-.03),f.y+f.rise-.06,-h],.06,.42,'metal',steel,g)
    })
  }
  for(const [a,b,p,q,y] of landings){
    m.lit(()=>.6,()=>m.box((a+p)/2,y-.3,(b+q)/2,p-a,.3,q-b,'timber',0x8a6844))
    m.quad([a,y-.301,b],[p,y-.301,b],[p,y-.301,q],[a,y-.301,q],'plain',0xb7b1a4,{glow:.24})
  }
  for(const [a,b,p,q] of wells){
    // The edge of the upper floor, seen from below.
    for(const [s,t] of [[[a,b],[p,b]],[[p,b],[p,q]],[[p,q],[a,q]],[[a,q],[a,b]]])
      m.quad([s[0],4.5,s[1]],[t[0],4.5,t[1]],[t[0],4.9,t[1]],[s[0],4.9,s[1]],'plain',0xc9c3b6,{glow:.5})
  }
  for(const [a,b,p,q,y0,y1] of rails){
    const l=hypot(p-a,q-b,y1-y0),n=max(1,near(hypot(p-a,q-b)/.15)),g={glow:.5}
    bar(m,[a,y0+1,b],[p,y1+1,q],.07,.05,'timber',timber,g);bar(m,[a,y0+.1,b],[p,y1+.1,q],.035,.035,'metal',steel,g)
    for(let i=0;i<=n;i++){const t=i/n,wide=i===0||i===n?.05:.014;m.box(a+(p-a)*t,y0+(y1-y0)*t+.03,b+(q-b)*t,wide,.96,wide,'metal',steel,{...g,top:false})}
  }
}

// ----- things to look at -----
const table=(m,x,y,z,w,h,d,col=0xc9c2b3)=>{m.box(x,y+.06,z,w,h-.06,d,'plain',col);m.box(x,y,z,w-.14,.06,d-.14,'plain',ink)}
// Lights on a dark table. One light, one person.
function field(m,t){
  const y=levels[t.f],rows=Math.ceil(t.all/t.columns),pitch=min((t.w-.24)/t.columns,(t.d-.24)/rows),s=min(.05,pitch*.44),half=s/2
  table(m,t.u,y,t.v,t.w,.56,t.d,0x23272a)
  for(let i=0;i<t.all;i++){
    const x=t.u+(i%t.columns-(t.columns-1)/2)*pitch,z=t.v+(Math.floor(i/t.columns)-(rows-1)/2)*pitch,lit=i<t.lit,h=y+.565
    m.quad([x-half,h,z+half],[x+half,h,z+half],[x+half,h,z-half],[x-half,h,z-half],'plain',lit?0xffe2ae:0x6b7478,{glow:lit?2.6:.34})
  }
}
function umbrella(m,x,y,z){
  // Open, lying on its rim, as it was put down.
  m.with(x,y,z,.5,()=>{
    const r=.56,n=8,tilt=1.02,ct=cos(tilt),st=sin(tilt),turn=([a,b,c])=>[a,b*ct-c*st+.44,b*st+c*ct]
    const rib=(i,k)=>{const a=(i+(k===2?0:0))/n*PI*2,q=k/3,s=r*q;return turn([s*cos(a),.24*(1-q*q),s*sin(a)])}
    for(let i=0;i<n;i++)for(let k=0;k<3;k++){
      const A=rib(i,k),B=rib(i+1,k),C=rib(i+1,k+1),D=rib(i,k+1),tone=i%2?0x20272c:0x262e33
      m.quad(B,A,D,C,'plain',tone);m.quad(A,B,C,D,'plain',0x14181b)
    }
    bar(m,turn([0,.3,0]),turn([0,-.52,0]),.018,.018,'metal',0x9ba1a0);bar(m,turn([0,-.52,0]),turn([.05,-.6,0]),.03,.03,'timber',timber)
  })
}
const cells=(m,x,z,y,many,lots)=>{
  // A hundred posts as a hundred cubes, each group in its own colour.
  let k=0
  for(const [count,col] of lots)for(let i=0;i<count;i++,k++){
    const a=Math.floor(k/5),b=k%5;m.box(x+(a-9.5)*.235,y+b*.235,z,.205,.205,.205,'plain',col)
  }
}
function* things(m,low){
  // The hall: desk, the lit globe and the red telephone.
  m.lit(lightOf(roomById.hall),()=>{
    const {desk:d,globe:g,phone:t}=props
    table(m,d.u,.3,d.v,d.w,d.h,d.d,0x7a5a3e);m.box(d.u,.3+d.h,d.v,d.w+.12,.045,d.d+.1,'plain',0xe2ddd0);m.box(d.u-.6,.3+d.h+.045,d.v+.1,.5,.34,.05,'plain',ink);m.box(d.u+.5,.3+d.h+.045,d.v,.34,.03,.24,'plain',0xf1ece0)
    m.tube(g.u,.3,g.v,.9,.32,'plain',0x2b2f31,{n:24,top:.8})
    table(m,t.u,.3,t.v,t.w,t.h,t.d,0xd6d0c2)
    m.with(t.u,.3+t.h,t.v,.5,()=>{m.box(0,0,0,.24,.07,.2,'plain',0xa31715);m.box(0,.07,-.02,.2,.035,.13,'plain',0xa31715);m.box(0,.13,-.02,.26,.035,.05,'plain',0xb01b18);for(const s of [-1,1])m.box(s*.105,.095,-.02,.05,.045,.07,'plain',0xb01b18);m.box(0,.072,.055,.11,.012,.07,'plain',0xe9e2d2)})
  })
  yield
  // Quotas as cubes, and shelves of tied files.
  m.lit(lightOf(roomById.east),()=>{
    const {before:a,now:b,files,more}=props
    for(const p of [a,b])table(m,p.u,.3,p.v,p.w,p.h,p.d,0x2b2f31)
    const merit=0xc6c0b2
    cells(m,a.u,a.v,.72,100,[[30,0x9b4a2e],[10,0xc08a35],[10,0x4f6f73],[5,0x6f7d3f],[1,0x5b4a78],[44,merit]])
    cells(m,b.u,b.v,.72,100,[[5,0x9b4a2e],[1,0x6f7d3f],[1,0x5b4a78],[93,merit]])
    for(const [k,p] of ['caseA','caseB','caseC'].map(id=>props[id]).entries()){
      // Papers under glass, too small and too plain to be anybody's.
      const y=.3+p.h
      table(m,p.u,.3,p.v,p.w,p.h-.1,p.d,0x3a3f41);m.quad([p.u-p.w/2+.05,y-.09,p.v+p.d/2-.05],[p.u+p.w/2-.05,y-.09,p.v+p.d/2-.05],[p.u+p.w/2-.05,y-.09,p.v-p.d/2+.05],[p.u-p.w/2+.05,y-.09,p.v-p.d/2+.05],'plain',0x6d1f1c)
      for(const sx of [-1,1])for(const sz of [-1,1])m.box(p.u+sx*(p.w/2-.012),y-.1,p.v+sz*(p.d/2-.012),.024,.16,.024,'metal',brass)
      for(const sz of [-1,1])m.box(p.u,y+.05,p.v+sz*(p.d/2-.012),p.w,.02,.024,'metal',brass);for(const sx of [-1,1])m.box(p.u+sx*(p.w/2-.012),y+.05,p.v,.024,.02,p.d,'metal',brass)
      for(let i=0;i<7;i++){
        const u=p.u-.92+i*.3+.04*wobble(i,k),v=p.v+.14*(wobble(i,k+3)-.5),w=.2+.05*wobble(i,k+5)
        m.with(u,y-.086+i*.0006,v,.3*(wobble(i,k+7)-.5),()=>{
          m.box(0,0,0,w,.006,w*1.38,'plain',[0xe9e0c8,0xdfd2b0,0xf0ead8,0xcdb98e][(i+k)%4])
          for(let j=0;j<8;j++)m.quad([-w*.38,.0075,w*(.5-j*.14)+.004],[w*(.38-.3*wobble(i,j)),.0075,w*(.5-j*.14)+.004],[w*(.38-.3*wobble(i,j)),.0075,w*(.5-j*.14)-.004],[-w*.38,.0075,w*(.5-j*.14)-.004],'plain',0x6f675a)
        })
      }
    }
    for(const [k,p] of [files,more].entries()){
      const n=5
      for(const s of [-1,1])m.box(p.u,.3,p.v+s*p.d/2,p.w,p.h,.05,'metal',0x3b4346)
      m.box(p.u-p.w/2+.01,.3,p.v,.02,p.h,p.d,'metal',0x2f3639)
      for(let i=0;i<=n;i++)m.box(p.u,.3+i*(p.h-.04)/n,p.v,p.w,.035,p.d,'metal',0x3b4346)
      const few=low?9:15
      for(let i=0;i<n;i++)for(let j=0;j<few;j++){
        const s=k*97+i*17+j,h=.24+.16*wobble(s,1),w=(p.d-.2)/few
        if(wobble(s,4)<.1)continue
        m.box(p.u+.03*wobble(s,2),.335+i*(p.h-.04)/n,p.v-p.d/2+.14+(j+.5)*w,.32,h,w*(.74+.2*wobble(s,3)),'plain',[0xb49a6c,0xc9b48a,0x9b8760,0xa86f4a,0xbfb39a][Math.floor(wobble(s,5)*5)])
        m.box(p.u+.03*wobble(s,2)+.005,.335+i*(p.h-.04)/n+h*.45,p.v-p.d/2+.14+(j+.5)*w,.326,.018,w*(.75+.2*wobble(s,3)),'plain',0x8c1f1a)
      }
    }
  })
  yield
  // The call room: broken bricks below a glass floor.
  m.lit(lightOf(roomById.call),()=>{
    const [a,b,p,q]=props.glass.box
    m.patch([a,.035,q],[p,.035,q],[p,.035,b],[a,.035,b],'soil',0x756a5b,1.4)
    for(const [s,t] of [[[a,b],[p,b]],[[p,b],[p,q]],[[p,q],[a,q]],[[a,q],[a,b]]])m.quad([s[0],.03,s[1]],[t[0],.03,t[1]],[t[0],.3,t[1]],[s[0],.3,s[1]],'plain',0x4b463e,{shade:.7})
    const many=low?90:210
    for(let i=0;i<many;i++){
      const u=a+.25+(p-a-.5)*wobble(i,1),v=b+.25+(q-b-.5)*wobble(i,2),kind=wobble(i,3)
      m.with(u,.04+.05*wobble(i,7),v,wobble(i,4)*PI,()=>{
        if(kind<.56)m.box(0,0,0,.12+.13*wobble(i,5),.07,.115,'plain',[0x8f4630,0x7d3d2a,0xa05740][i%3])
        else if(kind<.8)m.box(0,0,0,.2+.4*wobble(i,5),.035,.16+.3*wobble(i,6),'plain',[0xb9b2a2,0xa8a191][i%2])
        else if(kind<.9)m.box(0,0,0,.7+.5*wobble(i,5),.045,.06,'timber',0x6a5138)
        else m.box(0,.02,0,.24,.014,.2,'glass',0x7c9294)
      })
    }
    for(let u=a;u<=p+.01;u+=(p-a)/7)m.box(u,.262,(b+q)/2,.05,.044,q-b,'metal',0x565c5e)
    for(let v=b;v<=q+.01;v+=(q-b)/5)m.box((a+p)/2,.26,v,p-a,.044,.05,'metal',0x565c5e)
    // Two places where the wall was broken through, left open to the brick.
    for(const [side,at,y,r,seed] of [['w',-1.6,2.1,.82,3],['s',-33.2,1.75,1.02,8],['n',-37.2,2.3,.7,5]]){
      const f=inner(roomById.call,side),s=f.s(at),n=17,edge=i=>r*(.72+.46*wobble(i%n,seed)),P=(i,k,d)=>{const t=i/n*PI*2;return f.p(s+cos(t)*edge(i)*k,y+sin(t)*edge(i)*k*1.05,d)}
      for(let i=0;i<n;i++){
        m.quad(P(i,.0,.004),P(i,.86,.004),P(i+1,.86,.004),P(i,.0,.004),'brick',0x5a2c1f,{n:[f.n[0],0,f.n[1]],shade:.5})
        m.quad(P(i,.86,.006),P(i,1.12,.05),P(i+1,1.12,.05),P(i+1,.86,.006),'brick',0x9a5038,{n:[f.n[0],0,f.n[1]],shade:.95})
      }
    }
  })
  yield
  m.lit(lightOf(roomById.office),()=>{
    // A white model of the house and its garden.
    const t=props.model,s=.0235,y=.3+t.h
    table(m,t.u,.3,t.v,t.w,t.h,t.d,0x6b4a31);m.box(t.u,y,t.v,t.w-.12,.02,t.d-.12,'plain',0xb9b59b)
    m.with(t.u,y+.02,t.v,0,()=>{
      const small=list=>list.map(([u,v])=>[u*s,v*s])
      for(const [k,h] of [[plinth,.012],[shape,.235]]){for(const [a,b] of outline(small(k)))m.wall(straight(a,b),0,h,{kind:'plain',col:0xf2eee4});m.sheet(small(k),h,'plain',0xf2eee4)}
      m.box(-10.15*s,.235,6.6*s,5*s,.03,14*s,'plain',0xb9c9cc);m.box(-5*s,0,-20.8*s,10*s,.1,5.2*s,'plain',0xf2eee4)
      for(let i=0;i<34;i++){const u=-1.42+2.84*wobble(i,1),v=-.84+1.68*wobble(i,2);if(u>-1.1&&u<1.15&&v>-.6&&v<.62)continue;m.tube(u,0,v,.008,.06,'plain',0x8a7a5c,{n:5,cap:false});m.tube(u,.05,v,.05,.09,'plain',0x7f9460,{n:7,top:.012})}
    })
  })
  // Lamps on long cords in the court, and the book on its stand.
  m.lit(lightOf(roomById.bridge),()=>{
    for(let i=0;i<13;i++){const u=-8.9+1.7*wobble(i,2),v=.6+i*1.02,y=4.9+2.7*wobble(i,3);m.box(u,y,v,.012,9.1-y,.012,'metal',ink,{top:false});ball(m,u,y-.1,v,.15,'plain',0xfff2d8,1.9)}
    for(let v=-.2;v<13.6;v+=1.72)m.box(-10.15,8.94,v,5.1,.2,.1,'metal',0xcfc9bc)
    m.quad([-12.7,9.26,-.5],[-7.6,9.26,-.5],[-7.6,9.26,13.7],[-12.7,9.26,13.7],'scrim',0xffffff,{shade:1})
  })
  m.lit(lightOf(roomById.atrium),()=>{
    const b=props.book
    m.box(b.u,.3,b.v,.16,.9,.16,'timber',timber);m.box(b.u,.3,b.v,.6,.05,.44,'timber',timber)
    m.with(b.u,1.2,b.v,PI/2,()=>{m.quad([-.44,0,.3],[.44,0,.3],[.44,.16,-.3],[-.44,.16,-.3],'timber',timber);m.quad([-.44,-.05,.3],[-.44,.11,-.3],[.44,.11,-.3],[.44,-.05,.3],'timber',0x4c3524);m.quad([-.44,-.05,.3],[.44,-.05,.3],[.44,0,.3],[-.44,0,.3],'timber',timber)
      for(const s of [-1,1]){m.quad([s*.17-.165,.022,.21],[s*.17+.165,.022,.21],[s*.17+.165,.134,-.21],[s*.17-.165,.134,-.21],'plain',0xf6f1e4);for(let i=0;i<7;i++){const t=.16-.05*i,y=.03+(.21-t)*.267;m.quad([s*.17-.12,y,t+.004],[s*.17+.12*(i%3?1:.6),y,t+.004],[s*.17+.12*(i%3?1:.6),y+.002,t-.004],[s*.17-.12,y+.002,t-.004],'plain',0x6f7a86)}}
    })
  })
  yield
  // Memory: three plinths, and a dark wall of marks nobody can read.
  m.lit(lightOf(roomById.memory),()=>{
    for(const k of ['umbrella','bottle','notebook']){const p=props[k];table(m,p.u,4.9,p.v,p.w,p.h,p.d,0xcdc6b7)}
    umbrella(m,props.umbrella.u,4.9+props.umbrella.h,props.umbrella.v)
    m.with(props.bottle.u,4.9+props.bottle.h,props.bottle.v,0,()=>{m.tube(0,0,0,.034,.17,'glass',0xbcd6dc,{n:12,top:.036,cap:false,glow:.5});m.tube(0,.17,0,.036,.05,'glass',0xbcd6dc,{n:12,top:.014,cap:false,glow:.5});m.tube(0,.22,0,.015,.022,'plain',0x3f7fa8,{n:10});m.tube(0,.075,0,.0365,.05,'plain',0xdfe8ea,{n:12,cap:false})})
    m.with(props.notebook.u,4.9+props.notebook.h,props.notebook.v,.3,()=>{m.box(0,0,0,.44,.012,.3,'plain',0x2d4a58);for(const s of [-1,1]){m.box(s*.106,.012,0,.2,.014,.27,'plain',0xf4eede);for(let i=0;i<9;i++)m.quad([s*.106-.085,.0275,.112-i*.027],[s*.106+.085,.0275,.112-i*.027],[s*.106+.085,.0275,.109-i*.027],[s*.106-.085,.0275,.109-i*.027],'plain',0x9fb2bd)}m.box(.16,.03,.1,.13,.008,.008,'plain',0x22303a,{yaw:.7})})
    const f=inner(roomById.memory,'s'),a=f.s(-24.4),b=f.s(-37)
    m.patch(f.p(a,5.15,.07),f.p(b,5.15,.07),f.p(b,8.6,.07),f.p(a,8.6,.07),'names',0x24282b,1)
    m.quad(f.p(a,8.6,.07),f.p(b,8.6,.07),f.p(b,8.6),f.p(a,8.6),'plain',0x24282b);m.quad(f.p(a,5.15),f.p(a,5.15,.07),f.p(a,8.6,.07),f.p(a,8.6),'plain',0x24282b);m.quad(f.p(b,5.15,.07),f.p(b,5.15),f.p(b,8.6),f.p(b,8.6,.07),'plain',0x24282b)
  })
  // Screens without a signal.
  m.lit(lightOf(roomById.dark),()=>{
    const f=inner(roomById.dark,'n')
    for(let i=0;i<11;i++)for(let j=0;j<4;j++){
      const s=2.2+i*1.12,y=5.35+j*.82,o=.05+.05*wobble(i,j)
      const [u,,v]=f.p(s,0,o/2);m.box(u,y,v,1.02,.7,o,'plain',0x1e2225,{glow:.16})
      m.quad(f.p(s-.46,y+.05,o+.004),f.p(s+.46,y+.05,o+.004),f.p(s+.46,y+.65,o+.004),f.p(s-.46,y+.65,o+.004),'glass',0x1b2228,{glow:.05+.05*wobble(i,j+9)})
      m.quad(f.p(s+.4,y+.018,o+.006),f.p(s+.42,y+.018,o+.006),f.p(s+.42,y+.034,o+.006),f.p(s+.4,y+.034,o+.006),'plain',0xff4a33,{glow:2.4})
    }
  })
  // The two free hours of the first day under curfew, on a dial of 24.
  m.lit(lightOf(roomById.third),()=>{
    const s=screens.find(k=>k.f===1&&k.u>30),x=s.u+s.w/2+.012,P=(a,r,d=0)=>[x+d,7.1+r*cos(a),s.v-r*sin(a)]
    for(let i=0;i<48;i++){
      const a=i/48*PI*2,b=(i+1)/48*PI*2,free=i>=24&&i<28
      m.quad(P(b,0),P(b,1.02),P(a,1.02),P(a,0),'plain',free?0xffdf9c:0x2b3033,{n:[1,0,0],glow:free?1.5:0})
      m.quad(P(b,1.02,.01),P(b,1.08,.01),P(a,1.08,.01),P(a,1.02,.01),'plain',0x8f897b,{n:[1,0,0]})
    }
    for(let i=0;i<24;i++){const a=i/24*PI*2,l=i%6?.08:.16,w=.012;const p=P(a,1),q=P(a,1-l),t=[0,-sin(a)*w,-cos(a)*w];m.quad([q[0]+.006,q[1]+t[1],q[2]+t[2]],[p[0]+.006,p[1]+t[1],p[2]+t[2]],[p[0]+.006,p[1]-t[1],p[2]-t[2]],[q[0]+.006,q[1]-t[1],q[2]-t[2]],'plain',0xd9d2c0,{n:[1,0,0]})}
  })
  yield
  // A classroom nobody sits in, and what people carried when the halls emptied.
  m.lit(lightOf(roomById.first),()=>{
    const f=inner(roomById.first,'e'),s=f.s(-8.1)
    for(const [w,h,o,col] of [[3.5,1.42,.03,timber],[3.34,1.26,.045,0x24382f]]){const y=6.9-h/2;m.quad(f.p(s-w/2,y,o),f.p(s+w/2,y,o),f.p(s+w/2,y+h,o),f.p(s-w/2,y+h,o),'plain',col)
      m.quad(f.p(s-w/2,y+h,o),f.p(s+w/2,y+h,o),f.p(s+w/2,y+h),f.p(s-w/2,y+h),'plain',col);m.quad(f.p(s-w/2,y),f.p(s-w/2,y,o),f.p(s-w/2,y+h,o),f.p(s-w/2,y+h),'plain',col);m.quad(f.p(s+w/2,y,o),f.p(s+w/2,y),f.p(s+w/2,y+h),f.p(s+w/2,y+h,o),'plain',col)}
    const [u,,v]=f.p(s,0,.07);m.box(u,6.14,v,.12,.03,3.3,'timber',timber)
    for(const [i,[u,v]] of chairs.entries())m.with(u,4.9,v,-PI/2+.12*(wobble(i,2)-.5),()=>{
      for(const x of [-.18,.18])for(const z of [-.17,.17])m.box(x,0,z,.032,z>0?.86:.44,.032,'metal',0x3a3f42)
      m.box(0,.44,0,.42,.03,.4,'timber',0x8a6038);m.box(0,.62,.18,.4,.24,.02,'timber',0x8a6038)
    })
  })
  m.lit(lightOf(roomById.second),()=>{
    const t=props.trunks,y=4.9
    const trunk=(u,h,v,w,g,d,col,yaw)=>m.with(t.u+u,y+h,t.v+v,yaw,()=>{m.box(0,0,0,w,g,d,'metal',col);for(const x of [-w/2+.03,0,w/2-.03])m.box(x,-.004,0,.05,g+.012,d+.012,'metal',0x8d8a7e);m.box(0,g*.62,d/2,w+.01,.02,.02,'metal',0x2a2d2e);m.box(0,g*.5,d/2+.012,.09,.09,.02,'metal',brass)})
    trunk(-.9,0,0,.92,.42,.54,0x2f4d5e,.08);trunk(.25,0,.1,.84,.38,.5,0x4d5a34,-.12);trunk(-.86,.42,.02,.78,.34,.46,0x7a2f29,-.1);trunk(1.12,0,-.12,.7,.32,.44,0x2b2f31,.3)
    for(const [u,h,v,r,col] of [[.3,.52,.08,.14,0xb9a98a],[1.14,.45,-.1,.13,0x8a9aa0]]){for(let i=0;i<10;i++){const a=i/10*PI*2,b=(i+1)/10*PI*2,x=t.u+u,P=(q,s)=>[x+s*.36,y+h+r*sin(q),t.v+v+r*cos(q)];m.quad(P(a,-1),P(a,1),P(b,1),P(b,-1),'plain',col,{n:[[0,sin(a),cos(a)],[0,sin(a),cos(a)],[0,sin(b),cos(b)],[0,sin(b),cos(b)]]});m.quad(P(a,1),[x+.36,y+h,t.v+v],[x+.36,y+h,t.v+v],P(b,1),'plain',col,{shade:.7});m.quad([x-.36,y+h,t.v+v],P(a,-1),P(b,-1),[x-.36,y+h,t.v+v],'plain',col,{shade:.7})}
      for(const k of [-.2,.2])m.box(t.u+u+k,y+h-r-.006,t.v+v,.03,2*r+.012,2*r+.012,'plain',0x6e5a3e)}
  })
  // Closed shutters for the days of non-cooperation.
  m.lit(lightOf(roomById.august),()=>{
    const f=inner(roomById.august,'w')
    for(let i=0;i<4;i++){
      const s=1.5+i*2.9,w=2.5,h=2.5,y=4.9,col=[0x5f6d70,0x6d6a5c,0x55686a,0x746f66][i]
      for(let j=0;j<16;j++){const a=y+.12+j*h/16,b=a+h/16,m1=(a+b)/2;m.quad(f.p(s-w/2,a,.03),f.p(s+w/2,a,.03),f.p(s+w/2,m1,.075),f.p(s-w/2,m1,.075),'metal',col,{shade:.72});m.quad(f.p(s-w/2,m1,.075),f.p(s+w/2,m1,.075),f.p(s+w/2,b,.03),f.p(s-w/2,b,.03),'metal',col)}
      for(const k of [-1,1]){const [u,,v]=f.p(s+k*(w/2+.05),0,.06);m.box(u,y,v,.12,h+.14,.1,'metal',steel)}
      const [u,,v]=f.p(s,0,.14);m.box(u,y+h+.12,v,.28,.3,w+.2,'metal',steel);const [p,,q]=f.p(s,0,.1);m.box(p,y+.14,q,.06,.09,.12,'metal',brass)
    }
  })
  // Profile pictures turned red, as plain squares.
  m.lit(lightOf(roomById.corridor),()=>{
    const f=inner(roomById.corridor,'n')
    for(let i=0;i<22;i++)for(let j=0;j<5;j++){
      if(wobble(i,j+3)<.2)continue
      const s=f.s(12.6+i*.56),y=5.55+j*.54,o=.02+.03*wobble(i,j),[u,,v]=f.p(s,0,o/2);m.box(u,y,v,.46,.46,o,'plain',[0x9e1f1c,0x8c1a19,0xb0302a,0x7a1716][Math.floor(4*wobble(i*3,j))])
    }
  })
  // A ring of earth for the tree in the last room.
  m.lit(lightOf(roomById.after),()=>{const p=props.planter;m.tube(p.u,4.9,p.v,.7,p.h,'plain',0xb8b1a2,{n:28,top:.75,cap:false});m.tube(p.u,4.9,p.v,.66,p.h-.05,'soil',0x5b4a35,{n:28})})
  yield
  // Red cloth along the passage.
  m.lit(lightOf(roomById.corridor),()=>{
    const n=low?40:84,P=(i,k)=>{const t=i/n,u=11.4+t*25;return [u,8.5+.24*sin(t*21)+.1*sin(t*47+k)-.16*(k?0:1),-5.65+(k-.5)*1.05+.2*sin(t*13)]}
    for(let i=0;i<n;i++)for(const s of [0,1]){
      const a=P(i,0),b=P(i,1),c=P(i+1,1),d=P(i+1,0),shade=.72+.28*cos(i/n*21)
      s?m.quad(a,b,c,d,'plain',0x9c1d1b,{shade,n:[0,1,0]}):m.quad(d,c,b,a,'plain',0xa8211e,{shade,n:[0,-1,0],glow:.62})
    }
  })
  yield
  // 5 August: strokes that stand closer and closer, a crowd without faces.
  m.lit(lightOf(roomById.fifth),()=>{
    const f=inner(roomById.fifth,'n'),tones=[0x7f6a55,0x59666b,0xa08a68,0x6f4a3b,0x4c5a4e,0x8c8375,0x3f474b,0xb09a7c],many=low?190:430
    for(let i=0;i<many;i++){
      const s=.5+13*Math.sqrt(wobble(i,1)),r=wobble(i,2);if(f.l-s<.2)continue
      const q=f.l-s,h=.42+.5*wobble(i,3)+.25*(1-q/f.l),y=5.25+2.5*r*r,out=.03+.09*(1-r),w=.05+.05*wobble(i,4)
      const door=waysOf(roomById.fifth,'n').some(d=>abs(f.s(d.u)-q)<d.w/2+.25);if(door&&y<8)continue
      const [u,,v]=f.p(q,0,out/2);m.box(u,y,v,w,h,out,'plain',tones[i%8])
    }
  })
  yield
  for(const s of screens){
    const r=rooms.find(r=>r.f===s.f&&s.u>r.box[0]&&s.u<r.box[2]&&s.v>r.box[1]&&s.v<r.box[3])
    m.lit(lightOf(r),()=>{
      const y=levels[s.f],[a,b]=[s.w/2,s.d/2],col=r.id==='memory'?0x8c4a37:0xd2ccbe,kind=r.id==='memory'?'brick':'plain'
      m.with(s.u,y,s.v,0,()=>{
        m.patch([-a,0,b],[a,0,b],[a,s.h,b],[-a,s.h,b],kind,col,1.1,{edge:.3});m.patch([a,0,-b],[-a,0,-b],[-a,s.h,-b],[a,s.h,-b],kind,col,1.1,{edge:.3})
        m.patch([a,0,b],[a,0,-b],[a,s.h,-b],[a,s.h,b],kind,col,1.1,{edge:.3});m.patch([-a,0,-b],[-a,0,b],[-a,s.h,b],[-a,s.h,-b],kind,col,1.1,{edge:.3})
        m.quad([-a,s.h,b],[a,s.h,b],[a,s.h,-b],[-a,s.h,-b],'plain',col)
      })
    })
  }
  for(const t of fields){yield;m.lit(lightOf(rooms.find(r=>r.f&&t.u>r.box[0]&&t.u<r.box[2]&&t.v>r.box[1]&&t.v<r.box[3])),()=>field(m,t))}
  yield
  for(const s of benches){
    const r=rooms.find(r=>r.f===s.f&&s.u>r.box[0]&&s.u<r.box[2]&&s.v>r.box[1]&&s.v<r.box[3]),y=levels[s.f]
    m.lit(lightOf(r),()=>m.with(s.u,y,s.v,s.yaw,()=>{for(let i=0;i<4;i++)m.box(0,.41,-.18+i*.12,1.84,.045,.1,'timber',r.wall==='black'?0x4a382a:0x9a7146);for(const x of [-.72,.72])m.box(x,0,0,.06,.41,.42,'metal',steel)}))
  }
}
const ball=(m,x,y,z,r,kind,col,glow)=>{
  const n=10,rows=6,P=(i,j)=>{const a=i/n*PI*2,b=PI/2-j/rows*PI,c=cos(b);return [cos(a)*c,sin(b),-sin(a)*c]}
  for(let j=0;j<rows;j++)for(let i=0;i<n;i++){const l=[P(i,j+1),P(i+1,j+1),P(i+1,j),P(i,j)];m.quad(...l.map(([p,q,s])=>[x+p*r,y+q*r,z+s*r]),kind,col,{n:l,glow})}
}
// The round room at the end of the visit. No pictures, only falling light.
function theatre(m){
  const {u,v,r}=roomById.theatre.drum,gap=Math.asin(1.2/r),y=.3,top=4.5,h=3.05
  m.lit(()=>.05,()=>{
    m.wall(round(u,v,r,-PI+gap,PI-gap,.13),y,top,{kind:'rain',col:0x0b0d10,thick:.1})
    m.wall(round(u,v,r,PI-gap,PI+gap,.13),h,top,{kind:'rain',col:0x0b0d10,thick:.1})
    const disc=Array.from({length:40},(_,i)=>{const a=i/40*PI*2;return [u+r*cos(a),v+r*sin(a)]})
    m.sheet(disc,top,'plain',0x090a0c,{down:true})
  })
  // Rings of floor, lighter in the middle, so that people find their way.
  const n=40
  for(const [a,b,glow,col] of [[0,1.5,.42,0x3b444a],[1.5,3.2,.26,0x343b40],[3.2,6,.14,0x2b3135],[6,r,.1,0x24292c]])for(let i=0;i<n;i++){
    const p=i/n*PI*2,q=(i+1)/n*PI*2,P=(t,k)=>[u+k*cos(t),y,v+k*sin(t)]
    m.quad(P(p,a),P(q,a),P(q,b),P(p,b),'marble',col,{n:[0,1,0],glow})
  }
  // The passage from the court, and a faint line of light at its foot.
  const x0=-6,x1=u-r*cos(gap)+.02,a=v-1.2,b=v+1.2
  m.quad([x1,y,b],[x0,y,b],[x0,h,b],[x1,h,b],'plain',0x1b1f22,{glow:[.08,.3,.2,.05]});m.quad([x0,y,a],[x1,y,a],[x1,h,a],[x0,h,a],'plain',0x1b1f22,{glow:[.3,.08,.05,.2]})
  m.quad([x0-.3,y,b],[x1+.2,y,b],[x1+.2,y,a],[x0-.3,y,a],'marble',0x2c3236,{glow:[.36,.12,.12,.36]});m.quad([x0-.3,h,a],[x1,h,a],[x1,h,b],[x0-.3,h,b],'plain',0x101214,{glow:.1})
  for(const [z,d] of [[a+.012,1],[b-.012,-1]])m.quad(...(d>0?[[x0,y+.03,z],[x1,y+.03,z],[x1,y+.06,z],[x0,y+.06,z]]:[[x1,y+.03,z],[x0,y+.03,z],[x0,y+.06,z],[x1,y+.06,z]]),'plain',0xffe0b0,{glow:1.3})
  m.box(-6.02,h,v,.06,.1,2.6,'timber',timber,{glow:.4});for(const z of [a,b])m.box(-6.02,.3,z,.1,2.75,.1,'timber',timber,{glow:.4})
}
// A thin line of brass shows the way round.
function guide(m){
  // Corners are cut twice, which turns the plan's straight lines into a curve.
  const smooth=l=>{const out=[l[0]];for(let i=1;i<l.length;i++){const [a,b]=l[i-1],[p,q]=l[i];out.push([a*.75+p*.25,b*.75+q*.25],[a*.25+p*.75,b*.25+q*.75])}out.push(l.at(-1));return out}
  for(const {f,line:raw} of route)for(let line=smooth(smooth(raw)),i=1;i<line.length;i++){
    const [a,b]=line[i-1],[p,q]=line[i],l=hypot(p-a,q-b),x=(q-b)/l*.018,z=-(p-a)/l*.018,y=levels[f]+.006
    m.quad([a-x,y,b-z],[p-x,y,q-z],[p+x,y,q+z],[a+x,y,b+z],'metal',brass,{n:[0,1,0],glow:.6})
  }
}
export function* interior(low=false){
  const m=mason(),pitch=low?2.4:1.15
  for(const r of rooms){if(r.drum)continue;yield* room(m,r,pitch);yield}
  frames(m);stairs(m);yield
  yield* things(m,low);yield
  theatre(m);guide(m)
  // Frames of the panels on the walls.
  const {w,h,low:foot}=boardSize
  for(const b of boards)if(b.room)m.with(b.u,b.y+foot,b.v,b.yaw+PI,()=>{m.box(0,-.035,-.035,w+.07,h+.07,.05,'metal',0x24282a,{glow:.35})})
  return m
}
// Clear plates over the broken bricks.
export function plates(){
  const [a,b,p,q]=props.glass.box,m=mason()
  m.quad([a,.304,q],[p,.304,q],[p,.304,b],[a,.304,b],'plain',0xffffff)
  return m.geometry()
}
export {sideOf}
