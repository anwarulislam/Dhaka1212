// The inside of the planetarium. The lobby follows a photograph of 2018: a
// white ceiling of deep squares, a round balcony on white columns, a striped
// lift shaft and glass that goes up in steps. Nobody has published an open
// picture of the seating hall, so that one is our own: rows of seats in the
// dark, all of them facing north, under a white dome 23 metres across.
import {mason,straight,round as arc,hole} from './sangsad-mason.js'
import {bar,globe,path,stairs} from './novotheatre-parts.js'
import {deck,wing,wingAt,door,ceiling,hall,lobby,balcony,desk,board,rows,projector,seating} from './novotheatre-plan.js'

const {PI,abs,atan2,cos,hypot,max,min,sin}=Math,TAU=PI*2
const cream=0xd8d3c4,white=0xe9e8e2,floorTile=0xb4bcc2,dark=0x15181d,steel=0xb9bec2
const ringAt=(r,b,y)=>[-r*cos(b),y,r*sin(b)]                // b runs from the lobby towards the front

// Planets that stand along the glass, from the Sun outwards. Their sizes are
// true to each other, the gaps are not.
export const planets=[['বুধ','Mercury',.38,0x9a8f84],['শুক্র','Venus',.95,0xd9c08a],['পৃথিবী','Earth',1,0x4a86c6],['মঙ্গল','Mars',.53,0xb5603c],['বৃহস্পতি','Jupiter',11.2,0xc9a57f],['শনি','Saturn',9.45,0xd8c493],['ইউরেনাস','Uranus',4,0x9fd0d6],['নেপচুন','Neptune',3.88,0x4c73c9]]
export const table=planets.map(([bn,en,size,col],i)=>{const r=size*.05,x=[0,.75,1.5,2.2,3.45,5.15,6.5,7.55][i];return {bn,en,r,col,at:wingAt(-1,22.6-x,wing.wall-1.15)}})

export function* lobbyRoom(){
  const m=mason(),F=deck,H=ceiling,top=H+.44,[p0,p1,p2,p3,p4,p5]=lobby
  // Daylight through the stepped glass, lamps in the ceiling: brighter near
  // the glass, a little darker under the balcony and far from the windows.
  const glassy=(p,n)=>{
    const deep=max(0,-(p[0]-p0[0])*.7009-(p[2]-p0[1])*.7133),under=hypot(p[0],p[2])<balcony.outer&&p[1]<balcony.y&&p[0]<-14?.15:0
    return min(1,max(.3,.7-.013*deep-under+.1*n[1]+.05*(n[2]+n[0])))
  }
  // Walls of the room run the other way round than the faces outside, and
  // their openings are counted from the same corners.
  const face=straight(p0,p1),L=face.length,flank=straight(p1,p2),rim={kind:'plain',col:cream}
  // Floor and ceiling both go up to the round wall of the hall.
  const along=r=>{const from=atan2(p5[1],-p5[0]),to=atan2(p0[1],-p0[0]);return Array.from({length:11},(_,i)=>{const q=ringAt(r,from+(to-from)*i/10,0);return [q[0],q[2]]})}
  m.lit(glassy,()=>{
    // Pale polished tiles, up to the round wall and on into its doorway.
    m.sheet([p0,p1,p2,p3,p4,...along(hall.wall)],F+.006,'marble',floorTile)
    const doorway=hole(door.t+1.1,F,door.w,door.h);doorway.open=true
    m.wall(face,F,top,{kind:'plain',col:cream,thick:.02,rim,holes:[doorway,...stairs([[18.2,13.4,5.7],[13.4,8.9,7.9],[8.9,4.4,10.3],[4.4,0,H]].map(([a,b,h])=>[L-a,L-b,h]),3.95)]})
    m.wall(flank,F,top,{kind:'plain',col:cream,thick:.02,rim,holes:stairs([[0,5.2,H],[5.2,9.6,10.3],[9.6,13.9,7.9],[13.9,17.6,5.8]],3.95)})
  })
  yield
  m.lit(glassy,()=>{
    const far=atan2(p0[1],-p0[0]),end=ringAt(hall.wall,far,0)
    for(const [a,b,col] of [[p2,p3,cream],[p3,p4,cream],[p4,p5,white],[[end[0],end[2]],p0,cream]])if(hypot(a[0]-b[0],a[1]-b[1])>.05)m.wall(straight(a,b),F,top,{kind:'plain',col})
    // The round wall of the hall with its one door.
    const from=PI-atan2(p5[1],-p5[0]),to=PI-atan2(p0[1],-p0[0]),gap=hole((from-(PI-hall.door))*hall.wall,F,hall.doorW,2.35)
    gap.open=true
    m.wall(arc(0,0,hall.wall,from,to,.09),F,top,{kind:'plain',col:0x9fb0bf,holes:[gap],thick:.3,rim:{kind:'plain',col:dark}})
    // Skirting, so that floor and wall do not run into each other.
    for(const [a,b] of [[p1,p2],[p2,p3],[p3,p4],[p4,p5]]){const l=straight(a,b),n=l.normal(0),q=(p,y)=>[p[0]+n[0]*.03,y,p[1]+n[1]*.03];m.quad(q(a,F),q(b,F),q(b,F+.16),q(a,F+.16),'plain',0x6f7a80)}
  })
  yield
  // The ceiling: squares between deep white ribs, with round lamps in some.
  const inside=(x,z)=>{let k=false;for(let i=0,j=5;i<6;j=i++){const [a,b]=lobby[i],[c,d]=lobby[j];if(b>z!==d>z&&x<(c-a)*(z-b)/(d-b)+a)k=!k}return k&&hypot(x,z)>hall.wall}
  m.lit((p,n)=>.5+.12*n[1],()=>{
    m.sheet([p0,p1,p2,p3,p4,...along(hall.wall-.05)],H+.42,'plain',white,{down:true})
    const cell=1.56,runs=(from,to,at)=>{const list=[];let open=null;for(let t=from;t<=to;t+=.12){const on=inside(...at(t));if(on&&open===null)open=t;if(!on&&open!==null){list.push([open,t]);open=null}}if(open!==null)list.push([open,to]);return list}
    for(let x=-38.6;x<-14;x+=cell)for(const [a,b] of runs(-10,23.6,t=>[x,t])){m.quad([x-.07,H,a],[x+.07,H,a],[x+.07,H,b],[x-.07,H,b],'plain',white,{n:[0,-1,0]});m.quad([x+.07,H,b],[x+.07,H,a],[x+.07,H+.42,a],[x+.07,H+.42,b],'plain',white,{shade:.86});m.quad([x-.07,H,a],[x-.07,H,b],[x-.07,H+.42,b],[x-.07,H+.42,a],'plain',white,{shade:.86})}
    for(let z=-9.8;z<23.4;z+=cell)for(const [a,b] of runs(-39,-14,t=>[t,z])){m.quad([a,H,z-.07],[b,H,z-.07],[b,H,z+.07],[a,H,z+.07],'plain',white,{n:[0,-1,0]});m.quad([a,H,z+.07],[b,H,z+.07],[b,H+.42,z+.07],[a,H+.42,z+.07],'plain',white,{shade:.8});m.quad([b,H,z-.07],[a,H,z-.07],[a,H+.42,z-.07],[b,H+.42,z-.07],'plain',white,{shade:.8})}
  })
  for(let i=0;i<16;i++)for(let j=0;j<21;j++){
    const x=-38.6+1.56*(i+.5),z=-9.8+1.56*(j+.5)
    if((i*3+j*5)%7||!inside(x,z)||!inside(x+.6,z+.6)||!inside(x-.6,z-.6))continue
    m.sheet(Array.from({length:10},(_,k)=>[x+.27*cos(k/10*TAU),z+.27*sin(k/10*TAU)]),H+.4,'lamp',0xfff1d6,{down:true,glow:1})
  }
  yield
  const {inner,outer,from,to}=balcony,B=balcony.y
  m.lit(glassy,()=>{
    // The balcony round the hall, with a steel rail and a row of white columns.
    const n=16,at=i=>from+(to-from)*i/n
    for(let i=0;i<n;i++){
      const a=at(i),b=at(i+1),q=(r,k,y)=>ringAt(r,k,y),N=k=>[-cos(k),0,sin(k)]
      m.quad(q(outer,a,B),q(outer,b,B),q(outer,b,B+.62),q(outer,a,B+.62),'plain',white,{n:[N(a),N(b),N(b),N(a)]})
      m.quad(q(outer,a,B),q(inner,a,B),q(inner,b,B),q(outer,b,B),'plain',0xd5d3cc,{n:[0,-1,0]})
      m.quad(q(outer,b,B+.62),q(inner,b,B+.62),q(inner,a,B+.62),q(outer,a,B+.62),'plain',0xb9b6ad,{n:[0,1,0]})
    }
    const end=ringAt(inner,to,0),tip=ringAt(outer,to,0),l=straight([tip[0],tip[2]],[end[0],end[2]]);m.wall(l,B,B+.62,{kind:'plain',col:white})
    for(const k of balcony.columns)m.tube(...ringAt(balcony.at,k,F),.42,H-F,'plain',0xe6e3d8,{n:14,cap:false})
    for(const h of [.98,1.28,1.58])path(m,Array.from({length:n+1},(_,i)=>ringAt(outer-.08,at(i),B+h)),h>1.5?.032:.02,'metal',steel,{n:5})
    for(let i=0;i<=n;i+=2)bar(m,ringAt(outer-.08,at(i),B+.62),ringAt(outer-.08,at(i),B+2.2),.024,'metal',steel,{n:5})
    // The shaft of the lift: bands of black and white stone, glass in front.
    const sx=-32.1,sz=-8.1
    for(let i=0;i<18;i++)m.box(sx,F+i*.5,sz,2.7,.5,2.7,'glass',i%2?0xc9c7bf:0x1b1d20,{top:false})
    m.quad([sx-.85,F+.05,sz+1.36],[sx+.85,F+.05,sz+1.36],[sx+.85,H,sz+1.36],[sx-.85,H,sz+1.36],'glass',0x35515c)
    m.quad([sx-.72,F+.1,sz+1.38],[sx+.72,F+.1,sz+1.38],[sx+.72,F+2.2,sz+1.38],[sx-.72,F+2.2,sz+1.38],'metal',0x9aa2a6)
    for(const x of [-.85,0,.85])m.box(sx+x,F,sz+1.4,.06,x?H-F:2.2,.05,'metal',0x3a4044)
    // The information desk below the balcony.
    m.with(desk.a+4.2,F,desk.c+1.2,0,()=>{
      m.box(0,0,0,desk.w,1.02,.62,'plain',0x2f5f9e);m.box(0,1.02,0,desk.w+.14,.05,.76,'marble',0xe6e3d8);m.box(0,.1,.32,desk.w-.3,.72,.02,'plain',0xe9e6dc)
      m.box(-1.05,1.07,-.1,.5,.36,.05,'plain',0x1d2023);m.box(.8,1.07,.05,.34,.05,.24,'plain',0xe9e6dc)
    })
    // The board of shows stands on two feet before the wall.
    m.box(board.a,F+.62,board.c-.02,board.w+.24,board.h+.24,.1,'metal',0x22282c);for(const s of [-1,1])m.box(board.a+s*(board.w/2-.4),F,board.c,.12,.7,.5,'metal',0x22282c)
    // A low table with the planets, along the glass.
    const [a0,c0]=table[0].at,[a1,c1]=table.at(-1).at,mx=(a0+a1)/2,mz=(c0+c1)/2
    m.with(mx,F,mz,atan2(.7009,.7133),()=>{m.box(0,0,0,9.4,.5,.9,'plain',0x2a3036);m.box(0,.5,0,9.6,.05,1,'marble',0xe4e1d7)})
  })
  for(const p of table){
    const [a,c]=p.at
    bar(m,[a,F+.55,c],[a,F+1.22-p.r,c],.018,'metal',0x9aa0a4,{n:5,glow:.5})
    globe(m,a,F+1.22,c,p.r,'plain',p.en==='Jupiter'||p.en==='Saturn'?t=>[p.col,0xb08a66,p.col,0xe0cfae,0xb9906a][Math.floor(t*8.9)%5]:p.col,{n:p.r>.1?18:8,k:p.r>.1?10:5,glow:.62})
    if(p.en==='Saturn')for(let i=0;i<24;i++){const t=i/24*TAU,u=(i+1)/24*TAU,q=(k,r)=>[a+cos(k)*r,F+1.22+cos(k)*r*.32,c+sin(k)*r*.95],o={glow:.55,n:[0,1,0]},r0=p.r*1.24,r1=p.r*2.1;m.quad(q(u,r0),q(t,r0),q(t,r1),q(u,r1),'plain',0xd0bd92,o);m.quad(q(t,r0),q(u,r0),q(u,r1),q(t,r1),'plain',0xb9a67c,{glow:.4,n:[0,-1,0]})}
  }
  // Steel benches with blue seats, back to back.
  m.lit(glassy,()=>{for(const [x,z] of seating)m.with(x,F,z,PI/2,()=>{m.box(0,.4,0,2.3,.08,.5,'plain',0x2d62ad);for(const s of [-.95,.95])m.box(s,0,0,.07,.4,.42,'metal',0x8f979b)})})
  return m
}

// ----- the hall -----
// Nothing in here is lit by the game's lights. Shade is painted on, and one
// number from the show makes all of it bright or dark.
const shape=(n,k=1)=>k*(.52+.34*max(0,n[1])+.1*abs(n[0])+.06*max(0,-n[2]))
const wide=c=>Math.sqrt(max(0,hall.r**2-c*c))
export const tribune=11.75                                  // half the width of the stepped floor
export function* hallRoom(low=false){
  const m=mason(),F=deck,rim=hall.y,n=low?36:60,carpet=0x2c2e38,wallCol=0x3b3f4b
  const tone=(...q)=>{const [a,b,,d]=q,x=b.map((v,i)=>v-a[i]),y=d.map((v,i)=>v-a[i]),k=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]],l=hypot(...k)||1;return shape(k.map(v=>v/l))}
  const face=(q,kind,col,k=1)=>m.quad(...q,kind,col,{shade:tone(...q)*k})
  // The round wall below the dome, the way in, and the ledge that hides the
  // lamps for the screen.
  const wall=arc(0,0,hall.r,-PI/2,PI*1.5,TAU/n),s=(PI-hall.door+PI/2)*hall.r,gap=hole(s,F,hall.doorW,2.35);gap.open=true
  m.wall(wall,F,rim+.25,{kind:'plain',col:wallCol,holes:[gap],thick:.3,rim:{kind:'plain',col:0x25272e},shade:.62})
  for(let i=0;i<n;i++){
    const a=i/n*TAU,b=(i+1)/n*TAU,P=(r,q,y)=>[r*cos(q),y,r*sin(q)]
    face([P(hall.r,a,rim+.2),P(hall.r,b,rim+.2),P(hall.screen-.1,b,rim-.32),P(hall.screen-.1,a,rim-.32)],'plain',0x2c2f38,.9)
    face([P(hall.screen-.1,a,rim-.32),P(hall.screen-.1,b,rim-.32),P(hall.screen-.1,b,rim+.02),P(hall.screen-.1,a,rim+.02)],'plain',0x8b94ab,1.1)
  }
  // The short way through the wall, lined with dark cloth against the light.
  const b=hall.door,deep=hall.wall-hall.r+.04,h=hall.doorW/2
  m.with(-hall.r*cos(b),F,hall.r*sin(b),PI/2+b,()=>{
    face([[-h,.012,.1],[h,.012,.1],[h,.012,-deep],[-h,.012,-deep]],'plain',carpet,.9);face([[-h,2.35,-deep],[h,2.35,-deep],[h,2.35,0],[-h,2.35,0]],'plain',0x1f2127)
    face([[-h,0,0],[-h,0,-deep],[-h,2.35,-deep],[-h,2.35,0]],'plain',0x25272e);face([[h,0,-deep],[h,0,0],[h,2.35,0],[h,2.35,-deep]],'plain',0x25272e)
  })
  yield
  // Flat floor all round, and a stepped one in the middle that climbs to the
  // south, one row of seats a step.
  const round=[];for(let i=0;i<n;i++)round.push([hall.r*cos(-i/n*TAU),hall.r*sin(-i/n*TAU)])
  m.sheet(round,F,'plain',carpet,{shade:.62})
  for(const [i,r] of rows.entries()){
    const f=r.c+.6,b=i===rows.length-1?-9.4:r.c-.6,w=min(tribune,wide(min(f,b))-.6),y=r.y
    if(!i)continue
    face([[-w,y,f],[w,y,f],[w,y,b],[-w,y,b]],'plain',carpet)
    face([[-w,rows[i-1].y,f],[w,rows[i-1].y,f],[w,y,f],[-w,y,f]],'plain',0x363841)
    face([[w,F,f],[w,F,b],[w,y,b],[w,y,f]],'plain',wallCol,.8);face([[-w,F,b],[-w,F,f],[-w,y,f],[-w,y,b]],'plain',wallCol,.8)
    for(const e of [-1,1])bar(m,[e*w,y+.9,f],[e*w,y+.9+(i<rows.length-1?.17:0),b],.025,'metal',0x9aa1ad,{n:4,shade:.6})
    for(const e of [-1,1])bar(m,[e*w,y,f],[e*w,y+.9,f],.02,'metal',0x9aa1ad,{n:4,shade:.6})
  }
  const last=rows.at(-1),wb=min(tribune,wide(-9.4)-.6);face([[wb,F,-9.4],[-wb,F,-9.4],[-wb,last.y+1,-9.4],[wb,last.y+1,-9.4]],'plain',wallCol,.7);face([[-wb,F,-9.38],[wb,F,-9.38],[wb,last.y+1,-9.38],[-wb,last.y+1,-9.38]],'plain',wallCol,.8)
  yield
  // The star ball: two globes full of lenses on a frame, in a round pit rail.
  const [pa,pc]=projector
  m.with(pa,F,pc,0,()=>{
    m.tube(0,0,0,1.15,.34,'plain',0x3d4048,{n:20,shade:.8});m.tube(0,.34,0,.5,.5,'plain',0x23283a,{n:14,top:.34,shade:.8})
    for(const s of [-1,1]){bar(m,[s*.62,.3,0],[s*.62,1.6,0],.07,'metal',0x565e70,{n:6,shade:.8});bar(m,[s*.62,1.5,0],[s*.36,1.5,0],.06,'metal',0x565e70,{n:6,shade:.8})}
    globe(m,0,1.5,-.44,.42,'plain',(t,u)=>(Math.floor(t*6)+Math.floor(u*14))%3?0x1f2126:0x9aa3b4,{n:14,k:8,shade:.9});globe(m,0,1.5,.44,.42,'plain',(t,u)=>(Math.floor(t*6)+Math.floor(u*14))%3?0x1f2126:0x9aa3b4,{n:14,k:8,shade:.9})
    m.tube(0,1.36,0,.3,.28,'metal',0x4a5164,{n:12,shade:.8})
    for(let i=0;i<14;i++){const q=i/14*TAU,r=(i+1)/14*TAU;bar(m,[1.7*cos(q),.85,1.7*sin(q)],[1.7*cos(r),.85,1.7*sin(r)],.024,'metal',0x9aa1ad,{n:4,shade:.6});bar(m,[1.7*cos(q),0,1.7*sin(q)],[1.7*cos(q),.85,1.7*sin(q)],.018,'metal',0x9aa1ad,{n:4,shade:.6})}
  })
  // The desk of the presenter behind the last row.
  m.with(0,last.y,-7.4,PI,()=>{m.box(0,0,0,2.6,.92,.7,'plain',0x2b3040,{shade:.6});for(const x of [-.7,.1,.8])m.box(x,.92,-.1,.5,.32,.05,'plain',0x14171f,{shade:.6})})
  return m
}
// Little lights that stay on in the dark: the edges of the middle steps, the
// sign over the way out and the screens of the presenter.
export function glimmer(){
  const m=mason(),F=deck,put=(x,y,z,w,h,col,yaw=0)=>m.with(x,y,z,yaw,()=>m.quad([-w/2,0,0],[w/2,0,0],[w/2,h,0],[-w/2,h,0],'plain',col))
  for(const [i,r] of rows.entries())if(i)for(const s of [-1,1])put(s*.42,r.y-.05,r.c+.612,.34,.022,0x3d6dd6)
  for(const x of [-.7,.1,.8])put(-x,rows.at(-1).y+.95,-7.27,.44,.26,0x1d3f5c,0)
  const b=hall.door,r=hall.r-.06;m.with(-r*cos(b),F+2.42,r*sin(b),PI/2+b,()=>m.quad([-.5,0,0],[.5,0,0],[.5,.26,0],[-.5,.26,0],'plain',0x0f5a34))
  return m.geometry()
}
export function seat(low=false){
  const m=mason(),c=0x4b5469,d=0x24262c,q=(a,k,o=1)=>m.quad(...a,'plain',k,{shade:o})
  // It faces +z and leans back, as one looks up in here.
  q([[-.26,.44,.26],[.26,.44,.26],[.26,.4,-.2],[-.26,.4,-.2]],c,.95);q([[-.26,.3,.26],[.26,.3,.26],[.26,.44,.26],[-.26,.44,.26]],c,.6)
  q([[-.26,.42,-.18],[.26,.42,-.18],[.25,1.04,-.42],[-.25,1.04,-.42]],c,.8);q([[.26,.3,-.3],[-.26,.3,-.3],[-.25,1.04,-.5],[.25,1.04,-.5]],d,.9);q([[-.25,1.04,-.42],[.25,1.04,-.42],[.25,1.04,-.5],[-.25,1.04,-.5]],c,1)
  if(!low)for(const s of [-1,1]){const x=s*.29;q(s>0?[[x,0,.2],[x,0,-.3],[x,.62,-.3],[x,.62,.2]]:[[x,0,-.3],[x,0,.2],[x,.62,.2],[x,.62,-.3]],d,.7);q(s>0?[[x-.05,0,-.3],[x-.05,0,.2],[x-.05,.62,.2],[x-.05,.62,-.3]]:[[x+.05,0,.2],[x+.05,0,-.3],[x+.05,.62,-.3],[x+.05,.62,.2]],d,.5);q([[x-.04,.62,.22],[x+.04,.62,.22],[x+.04,.62,-.3],[x-.04,.62,-.3]],0x474b55,.9)}
  return m.geometry()
}
export const seats=rows.flatMap(r=>[-1,1].flatMap(s=>{const out=[];for(let a=r.from+.02;a<=r.to+.01;a+=.6)out.push({a:s*a,c:r.c-.12,y:r.y,row:r.i});return out}))

// One half of the door between lobby and hall, hinged at x 0, with a round pane.
export function hallLeaf(){
  const m=mason(),w=hall.doorW/2-.015,h=2.31,col=0x5b3626
  for(const e of [1,-1]){
    const z=e*.03,q=(x0,x1,y0,y1,c,k,d=0)=>m.quad(...(e>0?[[x0,y0,z+d],[x1,y0,z+d],[x1,y1,z+d],[x0,y1,z+d]]:[[x1,y0,z-d],[x0,y0,z-d],[x0,y1,z-d],[x1,y1,z-d]]),'plain',c,{shade:k})
    q(0,w,0,h,col,.8);q(.09,w-.09,.12,.98,0x6d4430,.8,.012);q(.09,w-.09,1.98,2.2,0x6d4430,.8,.012);q(w-.075,w-.035,.98,1.42,0xb9a36a,1,.03)
    const n=14,r=.19,cx=w/2,cy=1.5,P=(a,k)=>[cx+k*cos(a)*e,cy+k*sin(a),z+e*.014]
    for(let i=0;i<n/2-1;i++){const a=(i+1)/n*TAU,c=(i+2)/n*TAU;m.quad(P(0,r),P(a,r),P(c,r),P(c,r),'plain',0x1c2836,{n:[0,0,e]})}
    for(let i=n/2;i<n-1;i++){const a=i/n*TAU,c=(i+1)/n*TAU;m.quad(P(0,r),P(a,r),P(c,r),P(c,r),'plain',0x1c2836,{n:[0,0,e]})}
  }
  m.quad([w,0,.03],[w,0,-.03],[w,h,-.03],[w,h,.03],'plain',0x3a2319)
  return m.geometry()
}
// Glass in a steel frame, half of the sliding door to the lobby, `w` wide.
export function glassLeaf(w,h){
  const m=mason(),c=0x4a5458
  for(const [x,y,a,b] of [[-w/2+.04,0,.08,h],[w/2-.04,0,.08,h],[0,0,w,.14],[0,h-.09,w,.09],[0,1.02,w,.05]])m.box(x,y,0,a,b,.05,'metal',c)
  return m.geometry()
}
