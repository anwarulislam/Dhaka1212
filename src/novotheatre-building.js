// The planetarium from outside: the blue dome with the pale frame round it,
// two pointed wings on seven columns each, and the broad steps between them.
// `fine` false is the picture from the avenue and the crossing: the same
// shapes without joints, glazing bars and plates.
import {mason,straight,hole} from './sangsad-mason.js'
import {bar,domeSkin,kerb,panes,path,run,stairs} from './novotheatre-parts.js'
import {deck,dome,roof,steps,wing,wingAt,wingYaw,columns,body,drum,truss,door,hall} from './novotheatre-plan.js'

const {PI,abs,cos,exp,hypot,max,min,sin,sqrt}=Math,sides=[-1,1]
export const colours={panel:0x6f818f,side:0x6a7b8a,base:0x567a8e,white:0xd9d6cc,soffit:0xc6c3ba,steel:0x969fa4,joint:0x4b5459,rib:0x35455a,frame:0xaab3b1,stone:0xada79a,riser:0x928b7e,line:0x3b3a38,teal:0x43707d,glass:0x2b5360}
const {panel,side,base,white,soffit,steel,joint,rib,frame,stone,riser,line,teal,glass}=colours
export const haze=.42                                      // see mortar() in sangsad-mason.js
// The dome is cobalt below and has bleached to a pale grey blue on top.
const wobble=i=>abs(sin(i*12.9898)*43758.5453%1)
export function domePaint(i,y){
  const t=min(1,max(0,(y-7)/13.5)),k=.93+.13*wobble(i)
  const c=[[0x38,0x64,0xae],[0x56,0x7e,0xb6],[0x82,0x9f,0xbf]],s=t<.55?t/.55:(t-.55)/.45,[a,b]=t<.55?c:c.slice(1)
  const [r,g,q]=a.map((v,x)=>min(255,Math.round((v+(b[x]-v)*s)*k)))
  return r<<16|g<<8|q
}
// Floodlights stand on the platform and shine up at the dome.
const flood=y=>-.62*exp(-max(0,y-deck)/7)-.05

function wings(m,fine){
  const {soffit:lo,top:hi}=roof,W=(s,t,d,y)=>{const [a,c]=wingAt(s,t,d);return [a,y,c]}
  for(const s of sides){
    const wash=-.34,corner=[s*body.side,body.corner],tip=wingAt(s,wing.l,0),start=wingAt(s,0,0)
    // Columns clad in metal, each from the water to the roof.
    for(const [i,t] of columns.entries()){
      const [a,c]=wingAt(s,t,wing.column),foot=t<wing.from-.6?deck:0,n=fine?18:9
      m.tube(a,foot,c,wing.r,lo-foot,'metal',steel,{n,cap:false,glow:-.12})
      if(fine)for(let y=foot+1.55;y<lo-.3;y+=1.55)m.tube(a,y,c,wing.r+.006,.05,'metal',joint,{n,cap:false})
    }
    // The deep white edge of the roof: along the columns, round the sharp
    // corner and back over the side of the house.
    const edge=[start,tip,corner,[s*body.side,1.2]]
    for(let i=1;i<edge.length;i++)m.wall(run(s,edge[i-1],edge[i]),i<3?lo:lo+.75,hi,{kind:'plain',col:white,wash:()=>-.1})
    m.wall(run(s,wingAt(s,0,-2.3),start),lo,hi,{kind:'plain',col:white});m.wall(run(-s,edge[2],edge[3]),roof.body,hi,{kind:'plain',col:soffit})
    m.sheet([start,tip,corner,wingAt(s,wing.l-9.2,-2.3),wingAt(s,0,-2.3)],hi,'plain',white)
    // Underneath: a flat soffit behind the edge, then open beams to the wall.
    m.sheet([start,tip,corner,wingAt(s,wing.l-9.2,-2.3),wingAt(s,0,-2.3)],lo,'plain',soffit,{down:true,glow:wash})
    m.wall(run(-s,wingAt(s,0,-2.3),wingAt(s,wing.l-9.2,-2.3)),lo,hi,{kind:'plain',col:soffit,wash:()=>wash*.6})
    for(let t=1.4;t<wing.l-10;t+=fine?3.05:6.1){
      const at=[...wingAt(s,t,-4.55)]
      m.with(at[0],0,at[1],wingYaw(s),()=>{m.box(0,lo+.55,0,.42,.95,4.5,'plain',white);m.quad([-.21,lo+.55,-2.25],[.21,lo+.55,-2.25],[.21,lo+.55,2.25],[-.21,lo+.55,2.25],'plain',soffit,{n:[0,-1,0],glow:wash})})
    }
    // The wall behind the columns and the side of the house. Its glass goes up
    // to the corner in steps, as if the panels had been pushed back.
    const face=run(s,wingAt(s,-1.1,wing.wall),corner),L=face.length,flip=list=>s>0?list.map(([a,b,h])=>[L-b,L-a,h]).reverse():list
    const glow=-.3,opening={kind:'plain',thick:.3,rim:{kind:'plain',col:joint}}
    const inFront=stairs(flip([[.44,4.4,lo],[4.4,8.9,10.3],[8.9,13.4,7.9],[13.4,18.2,5.7]]),3.95)
    const way=door.t+1.1,entrance=hole(s>0?way:L-way,deck,door.w,door.h)
    entrance.open=true
    m.wall(face,deck,roof.body,{...opening,col:panel,holes:[...inFront,...(s<0?[entrance]:[])],wash:()=>-.05})
    panes(m,face,inFront,{col:glass,glow,bars:fine,back:s<0})
    if(s>0){
      // The west wing holds offices. Its door is only glass and stays shut.
      const d=hole(way,deck,door.w,door.h);panes(m,face,[d],{deep:-.03,col:glass,w:1.6,h:2.7,glow})
    }
    const flank=run(s,corner,[s*body.side,1.2]),F=flank.length,turn=list=>s>0?list:list.map(([a,b,h])=>[F-b,F-a,h]).reverse()
    const beside=stairs(turn([[.44,5.2,lo],[5.2,9.6,10.3],[9.6,13.9,7.9],[13.9,17.6,5.8]]),3.95)
    m.wall(flank,deck,lo+.75,{...opening,col:side,holes:beside});panes(m,flank,beside,{col:glass,glow,bars:fine,back:s<0})
    // The white band at the level of the floor and the blue base below it. The
    // band stands out and goes on until both sides meet in a point.
    const [n1,n2]=[face.normal(0),flank.normal(0)],bend=n1[0]*n2[0]+n1[1]*n2[1],point=.16*sqrt((1-bend)/(1+bend))
    for(const l of [face,flank]){
      const from=l===face?(s>0?wing.from+1.1:-point):s>0?-point:0,to=l===face?(s>0?L+point:L-wing.from-1.1):l.length+(s>0?0:point)
      const P=(x,y,d)=>{const [a,b]=l.point(x),n=l.normal(x);return [a+n[0]*d,y,b+n[1]*d]}
      m.quad(P(from,deck,.16),P(to,deck,.16),P(to,deck+.92,.16),P(from,deck+.92,.16),'plain',white,{glow:-.1})
      m.quad(P(from,deck+.92,.16),P(to,deck+.92,.16),P(to,deck+.92,0),P(from,deck+.92,0),'plain',white)
      m.quad(P(from,deck,0),P(to,deck,0),P(to,deck,.16),P(from,deck,.16),'plain',soffit,{n:[0,-1,0]})
      const own=max(0,from),end=min(l.length,to);m.quad(P(own,0,0),P(end,0,0),P(end,deck,0),P(own,deck,0),'plain',base)
      // The glass of both sides ends at one dark post: the corner is so sharp
      // that the reveals would come out on the other side.
      const post=(l===face)===(s>0)?l.length-.42:-point/16;m.quad(P(post,3.95,.01),P(post+.42+point/16,3.95,.01),P(post+.42+point/16,lo,.01),P(post,lo,.01),'plain',joint)
    }
    // Between the dome and the first column the wall closes the gap.
    const near=[s*(hall.wall-.9),3.4],far=wingAt(s,-1.1,wing.wall),long=hypot(far[0]-near[0],far[1]-near[1]),dir=[(far[0]-near[0])/long,(far[1]-near[1])/long]
    m.wall(run(s,near,far),deck,roof.body,{kind:'plain',col:panel})
    // Higher up the dome leaves this wall, which follows it into the roof.
    const seam=y=>{const r=sqrt(dome.r**2-(y-dome.y)**2)-.25,b=near[0]*dir[0]+near[1]*dir[1],q=max(0,b-sqrt(max(0,b*b-(near[0]**2+near[1]**2-r*r))));return [near[0]-dir[0]*q,y,near[1]-dir[1]*q]}
    for(let i=0,h=(roof.body-6)/4;i<4;i++){const y=6+h*i,a=seam(y),b=seam(y+h),c=[near[0],y+h,near[1]],e=[near[0],y,near[1]];m.quad(...(s>0?[a,e,c,b]:[e,a,b,c]),'plain',panel)}
  }
}

// A slanted drum at the side of either wing, open on top like a wheel.
function drums(m,fine){
  const {a:x,c:z,r,low,high}=drum
  for(const s of sides)m.with(s*x,0,z,s>0?0:PI,()=>{
    // Here +x points away from the house on both sides.
    const n=fine?28:14,h=q=>(low+high)/2-(high-low)/2*cos(q),P=(q,k,y)=>[k*cos(q),y,k*sin(q)]
    for(let i=0;i<n;i++){
      const a=i/n*PI*2,b=(i+1)/n*PI*2,N=[a,b].map(q=>[cos(q),0,sin(q)]),ring=(k,y0,y1,kind,col,o={})=>m.quad(P(b,k,y0(b)),P(a,k,y0(a)),P(a,k,y1(a)),P(b,k,y1(b)),kind,col,{n:[N[1],N[0],N[0],N[1]],...o})
      ring(r,()=>0,q=>h(q)-1.35,'plain',teal,{glow:-.08});ring(r+.05,q=>h(q)-1.35,h,'plain',white,{glow:-.12})
      m.quad(P(b,r-.02,h(b)-1.35),P(a,r-.02,h(a)-1.35),P(a,r+.05,h(a)-1.35),P(b,r+.05,h(b)-1.35),'plain',soffit)
      m.quad(P(b,r+.05,h(b)),P(a,r+.05,h(a)),P(a,r-.75,h(a)),P(b,r-.75,h(b)),'plain',white)
      const down=(k,o)=>m.quad(P(a,k,h(a)-1.1),P(b,k,h(b)-1.1),P(b,k,h(b)),P(a,k,h(a)),'plain',soffit,{n:[N[0],N[1],N[1],N[0]].map(v=>v.map(c=>-c)),...o})
      down(r-.75)
      m.quad(P(b,r-.75,h(b)-1.1),P(a,r-.75,h(a)-1.1),P(a,0,h(a)-1.1),P(b,0,h(b)-1.1),'plain',0x2c4048)
      ring(1.75,q=>h(q)-1.1,h,'plain',white);m.quad(P(b,1.75,h(b)),P(a,1.75,h(a)),P(a,1.5,h(a)),P(b,1.5,h(b)),'plain',white);down(1.5)
    }
    if(!fine)return
    for(let i=0;i<12;i++){
      const q=i*PI/6,p=[-sin(q)*.1,cos(q)*.1],A=(k,e,y)=>[k*cos(q)+e*p[0],y,k*sin(q)+e*p[1]]
      const at=k=>(low+high)/2-(high-low)/2*k/r*cos(q)
      m.quad(A(1.7,1,at(1.7)-.02),A(r-.7,1,at(r-.7)-.02),A(r-.7,-1,at(r-.7)-.02),A(1.7,-1,at(1.7)-.02),'plain',white,{n:[0,1,0]})
      for(const e of sides)m.quad(...(e>0?[A(r-.7,1,at(r)-1),A(1.7,1,at(1.7)-1),A(1.7,1,at(1.7)),A(r-.7,1,at(r-.7))]:[A(1.7,-1,at(1.7)-1),A(r-.7,-1,at(r)-1),A(r-.7,-1,at(r-.7)),A(1.7,-1,at(1.7))]),'plain',soffit)
    }
    // Two dark lattices on the side that people see from the garden.
    for(const [y,t] of [[4.2,3.6],[8.9,3.1]])for(let i=0;i<4;i++){
      const w=.155,a=(i-2)*w,b=a+w,k=r+.03
      m.quad(P(b,k,y),P(a,k,y),P(a,k,y+t),P(b,k,y+t),'plain',0x27343a)
      for(let j=0;j<=t/.45;j++)m.quad(P(b,k+.03,y+j*.45),P(a,k+.03,y+j*.45),P(a,k+.03,y+j*.45+.07),P(b,k+.03,y+j*.45+.07),'plain',0x8c9aa0)
      m.quad(P(a+.02,k+.03,y),P(a,k+.03,y),P(a,k+.03,y+t),P(a+.02,k+.03,y+t),'plain',0x8c9aa0)
    }
  })
}

// Everything behind the dome: one long block, a waist and a tail to the south.
function back(m,fine){
  const {soffit:lo,body:top,top:hi}=roof,{side:x,back:z,cut,waist,tail}=body
  for(const s of sides){
    const at=([a,c])=>[s*a,c],list=[[x,-7.8],[x,z],cut,waist].map(at)
    for(let i=1;i<list.length;i++){
      const l=run(s,list[i-1],list[i]),n=l.length,g=i===1?stairs((s>0?[[2.6,6.6,5.8],[6.6,10.6,7.9],[10.6,14.6,5.8]]:[[n-14.6,n-10.6,5.8],[n-10.6,n-6.6,7.9],[n-6.6,n-2.6,5.8]]),3.95):[]
      m.wall(l,0,deck,{kind:'plain',col:base});m.wall(l,deck,deck+.9,{kind:'plain',col:white});m.wall(l,deck+.9,lo+.75,{kind:'plain',col:side,holes:g,thick:.3});m.wall(l,lo+.75,hi,{kind:'plain',col:white});m.wall(run(-s,list[i-1],list[i]),top,hi,{kind:'plain',col:soffit})
      if(g.length)panes(m,l,g,{col:glass,glow:-.12,bars:fine})
    }
    const low=[waist,...tail,[0,tail[1][1]]].map(at)
    for(let i=1;i<low.length;i++){const l=run(s,low[i-1],low[i]);m.wall(l,0,9.6,{kind:'plain',col:side});m.wall(l,9.6,10.8,{kind:'plain',col:white})}
  }
  // Above the roof of the tail the wall of the main block goes straight on.
  const over=straight([waist[0],waist[1]],[-waist[0],waist[1]]);m.wall(over,9.6,lo+.75,{kind:'plain',col:side});m.wall(over,lo+.75,hi,{kind:'plain',col:white});m.wall(straight([-waist[0],waist[1]],[waist[0],waist[1]]),top,hi,{kind:'plain',col:soffit})
  const ring=[],r=sqrt(dome.r**2-(top-dome.y)**2)-.1
  for(const s of sides){const list=[[s*2,-r+.2],[s*8,-sqrt(r*r-64)],[s*13,-sqrt(max(0,r*r-169))],[s*r,-1],[s*(hall.wall-.9),3.4],wingAt(s,-1.1,wing.wall),[s*x,body.corner],[s*x,z],[s*cut[0],cut[1]]];ring.push(s>0?list:list.reverse())}
  m.sheet([...ring[1],...ring[0]],top,'plain',0x8d8b84)
  m.sheet([[-waist[0],waist[1]],...tail.map(([a,c])=>[-a,c]),...[...tail].reverse(),waist],10.2,'plain',0x8d8b84)
}

// The light steel frame that runs round the front of the dome.
function ring(m,fine){
  const {inner,outer,low,high,half,posts,at}=truss,n=fine?18:12,k=fine?.062:.075,sidesOf=fine?5:3,o={n:sidesOf,glow:-.22}
  const P=(i,r,y)=>{const q=-half+2*half*i/n;return [r*sin(q),y,r*cos(q)]},b=(p,q,r=k)=>bar(m,p,q,r,'metal',frame,o)
  for(let i=0;i<=n;i++){
    const a=P(i,inner,high),e=P(i,outer,high),u=P(i,outer-1.2,low),v=P(i,inner+.7,low)
    b(a,e);b(u,v)
    if(fine||i%2===0){b(a,v);b(e,u)}
    if(i===n)break
    const j=i+1
    for(const [r,y] of [[inner,high],[outer,high],[outer-1.2,low],[inner+.7,low]])b(P(i,r,y),P(j,r,y),k*1.25)
    b(i%2?P(i,outer,high):P(i,outer-1.2,low),i%2?P(j,outer-1.2,low):P(j,outer,high))
    if(!fine)continue
    b(i%2?P(i,inner,high):P(i,inner+.7,low),i%2?P(j,inner+.7,low):P(j,inner,high))
    b(i%2?P(i,inner,high):P(i,outer,high),i%2?P(j,outer,high):P(j,inner,high))
    b(P(i,(inner+outer)/2,high+.0),P(j,(inner+outer)/2-.25,low),k*.8)
  }
  for(const s of sides)for(const q of posts){
    const x=s*at*sin(q),z=at*cos(q),c=fine?14:8
    m.tube(x,deck,z,.52,low-deck,'metal',steel,{n:c,cap:false,glow:-.2})
    if(fine)for(let y=deck+1.5;y<low;y+=1.5)m.tube(x,y,z,.525,.05,'metal',joint,{n:c,cap:false})
  }
}

// ----- the way up -----
export const rise=deck/steps.n
// How far along the wing's line the steps end at a given distance from the dome.
export function sideAt(r){
  const [a,c]=wingAt(1,0,wing.rim),d=[.7133,.7009],b=a*d[0]+c*d[1]
  return -b+sqrt(max(0,b*b-(a*a+c*c-r*r)))
}
const slots=[-.733,-.524,-.314,-.105,.105,.314,.524,.733]
function flight(m,fine){
  const n=fine?steps.n:6,H=deck/n,D=(steps.foot-steps.top)/(n-1)
  for(let k=0;k<n;k++){
    const r=steps.foot-k*D,next=k<n-1?r-D:r,y=k*H,a0=edgeAngle(r),a1=edgeAngle(next)
    // Dark lines run up the steps like the hours of a sundial.
    const marks=[-1]
    for(const q of slots)marks.push((q-.011)/a0,(q+.011)/a0)
    marks.push(1)
    for(let i=1;i<marks.length;i++){
      const dark=i%2===0,cut=dark?1:max(1,Math.round((marks[i]-marks[i-1])*a0/.075))
      for(let j=0;j<cut;j++){
        const f=marks[i-1]+(marks[i]-marks[i-1])*j/cut,g=marks[i-1]+(marks[i]-marks[i-1])*(j+1)/cut
        const P=(t,q,ang,h)=>[q*sin(t*ang),h,q*cos(t*ang)]
        m.quad(P(f,r,a0,y),P(g,r,a0,y),P(g,r,a0,y+H),P(f,r,a0,y+H),'plain',dark?line:riser,{n:[sin((f+g)/2*a0),0,cos((f+g)/2*a0)]})
        if(k<n-1)m.quad(P(f,r,a0,y+H),P(g,r,a0,y+H),P(g,next,a1,y+H),P(f,next,a1,y+H),'plain',dark?line:stone,{n:[0,1,0],shade:.96+.07*wobble(i*7+k*3+j)})
      }
    }
    // The cheeks of the steps, towards the basins.
    if(k<n-1)for(const s of sides){
      const p=wingAt(s,sideAt(r),wing.rim),q=wingAt(s,sideAt(next),wing.rim),A=[p[0],0,p[1]],B=[q[0],0,q[1]],up=(v,h)=>[v[0],h,v[2]]
      m.quad(...(s>0?[A,B,up(B,y+H),up(A,y+H)]:[B,A,up(A,y+H),up(B,y+H)]),'plain',0xb4aea2)
    }
  }
}
export const edgeAngle=r=>{const [a,c]=wingAt(1,sideAt(r),wing.rim);return Math.atan2(a,c)}

function platform(m,fine){
  const out=[],n=fine?30:14,q=edgeAngle(steps.top),r0=sqrt(dome.r**2-(deck-dome.y)**2)-.4
  for(let i=0;i<=n;i++){const a=-q+2*q*i/n;out.push([steps.top*sin(a),steps.top*cos(a)])}
  const wall=s=>[wingAt(s,wing.from,wing.rim),wingAt(s,wing.from,wing.wall-.06),wingAt(s,-1.1,wing.wall-.06),[s*(hall.wall-.9),3.4]]
  out.push(...wall(1))
  for(let i=0;i<=12;i++){const a=1.37-2.74*i/12;out.push([r0*sin(a),r0*cos(a)])}
  out.push(...wall(-1).reverse())
  m.sheet(out,deck,'marble',0xc5bfb2)
  for(const s of sides){
    // Faces above the basins.
    m.wall(run(s,wingAt(s,sideAt(steps.top),wing.rim),wingAt(s,wing.from,wing.rim)),0,deck,{kind:'plain',col:0xb4aea2})
    m.wall(run(s,wingAt(s,wing.from,wing.rim),wingAt(s,wing.from,wing.wall)),0,deck,{kind:'plain',col:0xa8a297})
  }
  if(!fine)return
  // Steel rails beside the steps and round the platform, and up the middle of
  // each half, where school classes are counted.
  const post=(p,h)=>bar(m,p,[p[0],p[1]+h,p[2]],.028,'metal',steel,{n:5})
  const rail=(list,every=1.7)=>{
    for(const h of [.36,.68,1])path(m,list.map(p=>[p[0],p[1]+h,p[2]]),h>.9?.03:.02,'metal',steel,{n:5})
    let left=0
    for(let i=1;i<list.length;i++){
      const p=list[i-1],t=list[i],l=hypot(t[0]-p[0],t[2]-p[2])
      for(let s=left;s<=l;s+=every)post(p.map((v,x)=>v+(t[x]-v)*s/l),1)
      left=every-(l-left)%every
    }
    post(list.at(-1),1)
  }
  for(const s of sides){
    const at=(t,d,y)=>{const [a,c]=wingAt(s,t,d);return [a,y,c]},d=wing.rim-.16
    rail([at(sideAt(steps.foot),d,0),at(sideAt(steps.top),d,deck),at(wing.from+.12,d,deck),at(wing.from+.12,wing.column+.75,deck)])
    rail([at(wing.from+.12,wing.column-.75,deck),at(wing.from+.12,wing.wall+.1,deck)])
  }
  // White blocks with bronze plates step down in the middle and to the west.
  for(const [q,w] of [[0,2.1],[.42,1.7]])m.with(0,0,0,q,()=>{
    for(const [z,h,l] of [[steps.top+.6,3.75,1.7],[steps.top+2.4,2.9,2.1],[steps.top+4.6,1.95,2.5]]){
      m.box(0,0,z,w,h,l,'plain',0xe3dfd5);m.box(0,h-1.02,z+l/2+.02,w*.55,.62,.03,'plain',0x5f665f)
    }
  })
}

// The shallow basins the columns stand in.
export const basin=s=>[wingAt(s,wing.from,wing.rim),wingAt(s,36.5,wing.rim),[s*46,32.8],[s*41.9,28],[s*body.side,24.4],wingAt(s,wing.from,wing.wall)]
function basins(m){
  for(const s of sides){
    const b=basin(s),line=s>0?b.slice(0,5):b.slice(0,5).reverse()
    kerb(m,line.slice().reverse(),.75,0,.5,'plain',0xdcd8cd,{closed:false})
  }
}

export function* building(fine=true){
  const m=mason()
  domeSkin(m,{...dome,foot:deck,f:6,paint:domePaint,rib,bone:'plain',plate:.24,glow:flood},fine)
  yield
  wings(m,fine);yield
  drums(m,fine);back(m,fine);yield
  ring(m,fine);yield
  flight(m,fine);platform(m,fine);basins(m)
  return m
}
