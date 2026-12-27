// Things that are put up for the election and taken down again: posters and
// strings, a stage and red chairs, polling places, the table and the board of
// the count. Each set has a name and a window of time. It is built when the
// visitor is near and somebody would have put it there by now.
import * as T from 'three'
import {Builder,bakery} from './election-sets.js'
import * as art from './election-art.js'
import * as ducsu from './ducsu-plan.js'
import * as madhur from './madhur-plan.js'
import {frames,litter,polls,strings} from './election-places.js'
import {times} from './election-cycle.js'
import {chairs as readingChairs,late} from './election-library.js'
import {calls,sign} from './election-bus.js'

const {sin,cos,PI,min,max,round,hypot,floor}=Math,sides=[-1,1]
const noise=n=>{const x=sin(n*127.1+311.7)*43758.5453;return x-floor(x)}
const bamboo=0xb99654,knot=0x8f6c36,rope=0xd9c9a0,wood=0x70472c,steel=0x8b9496,black=0x1c1f21,white=0xf2efe4,red=0xb3302a,green=0x1f6b45,blue=0x1f4f8f,gold=0xe0a93a
const {F}=ducsu

export function pole(b,x,y0,y1,z,r=.035){
  b.tube([x,y0,z],[x+.02,y1,z],r,bamboo,7,r*.86)
  for(let y=y0+.42;y<y1;y+=.46)b.tube([x,y,z],[x,y+.018,z],r*1.16,knot,7,r*1.16)
}
export function monobloc(b,col){
  // The plastic chair of every meeting in the country. The back is at +Z and
  // far enough behind for the scarf that hangs down somebody's back.
  b.box(0,.43,.035,.44,.03,.49,col)
  const k=b.p.length
  b.box(0,.66,.298,.42,.4,.026,col);b.box(0,.87,.3,.44,.05,.035,col)
  for(let i=k;i<b.p.length;i+=3)b.p[i+2]+=(b.p[i+1]-.46)*.13
  for(const s of sides){b.box(s*.19,.21,-.18,.034,.43,.034,col);b.box(s*.19,.21,.25,.034,.43,.034,col);b.box(s*.215,.64,.07,.036,.026,.48,col);b.box(s*.215,.53,-.16,.03,.2,.03,col)}
}
const bundle=(b,x,y,z,yaw,k)=>b.turn(x,y,z,yaw,()=>{
  for(let i=0;i<k;i++)b.box(.004*(i%2),.014+i*.028,.003*(i%3),.15,.026,.21,[0xf6f2e2,0xe9e2c8,0xfbf8ec][i%3])
  b.box(0,k*.014+.007,0,.156,k*.028+.004,.02,[0xb3302a,0x1f6b45,0x1f4f8f][k%3])
})
function ballotBox(b,glass,lid=true){
  // A clear box with a lid that is tied at four corners, as at real polls.
  b.box(0,.235,0,.42,.47,.34,0x5c6b6e);b.box(0,.48,0,.46,.03,.38,0x4a585b)
  glass.box(0,.7,0,.42,.4,.32,0xdfeef0)
  for(let i=0;i<16;i++)b.box((noise(i)-.5)*.28,.52+.016*i,(noise(i+9)-.5)*.2,.14,.004,.1,i%3?0xf6f2e2:0xe9e2c8)
  if(!lid)return
  b.box(0,.915,0,.46,.045,.36,blue);b.box(0,.94,0,.2,.006,.03,black)
  for(const s of sides)for(const k of sides){b.box(s*.21,.88,k*.165,.03,.07,.02,red);b.tube([s*.21,.86,k*.18],[s*.215,.79,k*.186],.004,gold,4)}
}
function booth(b,cloth){
  // A table with a screen on three sides. Nobody sees what is marked.
  b.box(0,.86,0,.76,.03,.5,wood);for(const s of sides)for(const k of sides)b.box(s*.34,.43,k*.21,.04,.86,.04,0x5a3a24)
  for(const s of sides)b.box(s*.38,1.22,-.02,.018,.72,.5,cloth);b.box(0,1.22,-.26,.76,.72,.018,cloth)
  b.box(0,1.575,-.26,.8,.03,.03,white);for(const s of sides)b.box(s*.38,1.575,-.02,.03,.03,.5,white)
  b.tube([.2,.876,.02],[.24,.985,.02],.006,red,5);b.box(-.06,.88,.02,.2,.004,.14,0xfbf8ec)
}
function canopy(b,c,h=2.62,middle=true){
  // Cloth panels on bamboo, higher in the middle, with a scalloped edge.
  const cols=[0xb3302a,0xf2e6c4,0x1f6b45,0xe0a93a]
  for(const x of [-1,0,1])for(const z of sides)if(x||middle)pole(b,c.u+x*c.w/2,0,h+.12+(x?0:.28),c.v+z*c.d/2,.045)
  const n=8,top=(i,z)=>[c.u-c.w/2+i*c.w/n,h+.1+.28*sin(PI*i/n)-.05*sin(PI*(i*2/n%1)),c.v+z*c.d/2]
  for(let i=0;i<n;i++){
    const mid=k=>{const p=top(k,0);p[1]+=.16;return p}
    b.quad(top(i,-1),top(i+1,-1),mid(i+1),mid(i),cols[i%4]);b.quad(mid(i),mid(i+1),top(i+1,1),top(i,1),cols[i%4])
    for(const z of sides){
      const p=top(i,z),q=top(i+1,z),m=[(p[0]+q[0])/2,min(p[1],q[1])-.34,p[2]]
      b.tri3([p[0],p[1],p[2]],[q[0],q[1],q[2]],m,cols[(i+2)%4]);b.tube([p[0],p[1]+.02,p[2]],[q[0],q[1]+.02,q[2]],.02,bamboo,5)
    }
  }
}
function cordon(b,points,y=0){
  for(const [i,[u,v]] of points.entries()){
    b.tube([u,y,v],[u,y+.9,v],.018,steel,7);b.tube([u,y,v],[u,y+.062,v],.14,black,10,.11,true);b.oval(u,y+.92,v,.03,.03,.03,gold,8)
    if(i){const [a,c]=points[i-1];for(let k=0;k<6;k++){const f=t=>[a+(u-a)*t,y+.86-.5*t*(1-t),c+(v-c)*t];b.tube(f(k/6),f((k+1)/6),.012,red,5)}}
  }
}
const plus=(p,yaw,x,z)=>({u:p.u+x*cos(yaw)+z*sin(yaw),v:p.v-x*sin(yaw)+z*cos(yaw)})

// One polling place: a long table, screens, a box and a sign.
export function pollingPlace(k,id){
  const p=polls[id],{b,glass}=k,y=p.y,face=p.officer.yaw-PI
  // Halfway between the two officials, a step in front of them.
  const m={u:(p.officer.u+p.clerk.u)/2,v:(p.officer.v+p.clerk.v)/2},t=plus(m,face,0,.76)
  b.turn(t.u,y,t.v,face,()=>{
    b.box(0,.73,0,2.53,.04,.65,wood);b.box(0,.44,.3,2.5,.56,.02,0x1f6b45);for(const s of sides)b.box(s*1.24,.44,0,.02,.56,.6,0x1f6b45)
    for(let i=0;i<9;i++)b.box(-1.1+i*.275,.75,.302,.14,.012,.02,gold)
    b.box(.62,.77,.04,.5,.035,.34,0xf6f2e2);b.box(.62,.79,.04,.01,.006,.34,0x9c9680)
    for(const [x,n] of [[-.35,5],[-.12,7],[-.62,3]])bundle(b,x,.75,.08,.1*n,n)
    b.tube([.12,.75,-.1],[.12,.83,-.1],.028,blue,9,.028,true);b.box(.28,.765,.16,.16,.03,.1,0x3a2f55);b.tube([1,.75,.1],[1,.87,.1],.034,0xcfdedb,9,.03)
    b.box(-1.02,.8,.12,.03,.1,.24,black)
  })
  k.solid(t.u,t.v,2.5,.66,face)
  for(const q of [p.officer,p.clerk])b.turn(q.u,y,q.v,q.yaw,()=>monobloc(b,blue))
  p.booths.forEach((q,i)=>{b.turn(q.u,y,q.v,q.yaw,()=>booth(b,i%2?0x2d6f8a:0x1f5a78));k.solid(q.u,q.v,.8,.54,q.yaw)})
  b.turn(p.box.u,y,p.box.v,p.box.yaw,()=>{glass.turn(p.box.u,y,p.box.v,p.box.yaw,()=>ballotBox(b,glass))});k.solid(p.box.u,p.box.v,.46,.4,p.box.yaw)
  if(p.canopy)canopy(b,p.canopy)
  if(p.canopy)for(const x of [-1,0,1])for(const z of sides)k.solid(p.canopy.u+x*p.canopy.w/2,p.canopy.v+z*p.canopy.d/2,.12,.12,0)
  // The rules of the day on a stand, and the name of the place.
  const q=p.board
  b.turn(q.u,p.id==='ducsu'?0:0,q.v,q.yaw,()=>{for(const s of sides)b.tube([s*.4,0,-.12],[s*.36,1.92,0],.018,steel,6);b.box(0,1.24,-.01,.86,1.24,.03,0x3b4144)})
  k.board(.8,1.16,464,672,{u:q.u+.02*sin(q.yaw),y:.66,v:q.v+.02*cos(q.yaw),yaw:q.yaw},(c,W,H)=>art.howTo(c,W,H,'ভোট দেওয়ার নিয়ম','How to vote'),.28);k.solid(q.u,q.v,.9,.2,q.yaw)
  if(p.canopy){
    const c=p.canopy,front=plus({u:c.u,v:c.v},face,0,(Math.abs(cos(face))>.5?c.d:c.w)/2+.05),w=min(4.2,(Math.abs(cos(face))>.5?c.w:c.d)*.72)
    k.board(w,.62,1024,152,{u:front.u,y:2.02,v:front.v,yaw:face},(x,W,H)=>art.banner(x,W,H,'#1f6b45','#fff8e6',[['ভোটকেন্দ্র  ·  '+p.bn,.42,.5],['Polling place  ·  '+p.en,.2,.8,'#d8eadf']],'#e0a93a'),.25)
    cordon(b,p.queue.map(([u,v])=>[u+(id==='modhu'?-.75:.75),v+(id==='modhu'?0:.1)]).filter((_,i)=>i%2===0))
  }else{
    // Cloth over the sign of the cafeteria, which is a polling place today.
    k.board(2.84,.62,1100,240,{u:9.66,y:2.99,v:8.5,yaw:PI/2},(x,W,H)=>art.banner(x,W,H,'#1f6b45','#fff8e6',[['ভোটকেন্দ্র  ·  '+p.bn,.4,.52],['Polling place  ·  '+p.en,.18,.81,'#d8eadf']],'#e0a93a'),.25)
    cordon(b,[[10.4,9.35],[12.2,9.75],[14,10.35],[15.6,10.75]])
  }
}

export const posters=(list,sheet)=>{
  // Every poster is one cell of the same printed sheet. `hang` lets it move.
  const pos=[],uv=[],sway=[],index=[]
  for(const q of list){
    const k=pos.length/3,[x,y,w,h]=art.sheetCells[q.c],s=sin(q.yaw),c=cos(q.yaw),t=q.tilt||0
    for(const [a,b] of [[-.5,0],[.5,0],[.5,1],[-.5,1]]){
      // On the ground it is read from above, or lies on its face.
      const l=(a*cos(t)-(b-.5)*q.h/q.w*sin(t))*(q.over?-q.w:q.w),m=q.flat?(.5-b)*q.h:(b-1)*q.h+a*sin(t)*q.w
      if(q.flat)pos.push(q.u+l*c+m*s,q.y,q.v-l*s+m*c);else pos.push(q.u+l*c+(q.off||0)*s,q.y+m,q.v-l*s+(q.off||0)*c)
      uv.push(x+(a+.5)*w,1-y-(1-b)*h);sway.push(q.sway?(1-b)*q.sway:0)
    }
    index.push(k,k+1,k+2,k,k+2,k+3)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('sway',new T.Float32BufferAttribute(sway,1))
  g.setIndex(index);g.computeVertexNormals();g.computeBoundingSphere()
  return new T.Mesh(g,sheet)
}

const onStage=s=>s.k===0&&s.minute>=870&&s.minute<1110||s.k===1&&s.minute>=times.count&&s.minute<1335
export const sets={
  // Board in the corridor, print stall and the wall of the office.
  notice:{site:'ducsu',when:()=>true,key:s=>s.n+s.phase+s.last.winner.id,build(k,s){
    const n=ducsu.notice
    k.b.turn(n.u,F+n.y,n.v,n.yaw,()=>{k.b.box(0,n.h/2,.012,n.w+.1,n.h+.1,.04,wood)})
    k.board(n.w,n.h,1400,728,{u:n.u,y:F+n.y,v:n.v+.036,yaw:n.yaw},(c,W,H)=>art.noticeBoard(c,W,H,{plan:s.plan,last:s.last,phase:s.phase}),.34)
  }},
  kiosk:{site:'ducsu',when:()=>true,key:s=>+(s.effect==='printing'),build(k,s){
    const q=ducsu.kiosk,cheap=s.effect==='printing'
    k.b.box(q.u,.62,q.v+.62,2.06,.54,.02,0x3b4144)
    k.board(2,.48,640,154,{u:q.u,y:.38,v:q.v+.635,yaw:0},(c,W,H)=>art.kioskSign(c,W,H,cheap),.3)
    // Between copier, printer and what is there already.
    if(cheap)for(const [u,n] of [[-1.17,6],[-.1,4],[1.19,7]])bundle(k.b,q.u+u,1.11,q.v+.47,.12*u,n)
  }},
  seats:{site:'ducsu',when:s=>s.effect==='seats',key:s=>s.effectOf,build(k,s){
    const q=ducsu.seatBoard
    k.b.turn(q.u,F+q.y,q.v,q.yaw,()=>k.b.box(0,q.h/2,.01,q.w+.08,q.h+.08,.03,wood))
    k.board(q.w,q.h,900,660,{u:q.u-.03,y:F+q.y,v:q.v,yaw:q.yaw},(c,W,H)=>art.seatList(c,W,H,s.effectOf),.34)
  }},
  frames:{site:'ducsu',when:s=>s.posters,key:s=>s.few,build:(k,s)=>paperwork(k,'ducsu',s)},
  litter:{site:'ducsu',when:s=>s.litter>0,key:s=>s.few,build:(k,s)=>rubbish(k,'ducsu',s.few?46:110),update:(k,s)=>k.show(s.litter)},
  stage:{site:'ducsu',when:s=>onStage(s),key:s=>s.k,build(k,s){
    const {b}=k,q=ducsu.stage
    for(const c of q.chairs)b.turn(c.u,F,c.v,c.yaw,()=>monobloc(b,white))
    // Two loudspeakers on stands, a small table with water, cables taped down.
    for(const [u,v,yaw] of [[13.85,2.05,.2],[22.95,2.05,-.2]]){
      b.turn(u,F,v,yaw,()=>{for(let i=0;i<3;i++){const a=i*2.094;b.tube([0,.5,0],[.34*sin(a),0,.34*cos(a)],.014,black,5)}b.tube([0,.4,0],[0,1.35,0],.02,black,7);b.box(0,1.72,0,.36,.72,.32,black);b.tube([0,1.58,.16],[0,1.58,.166],.13,0x3a3f42,16,.13,true);b.tube([0,1.9,.16],[0,1.9,.166],.055,0x3a3f42,12,.055,true)})
      k.solid(u,v,.5,.5,0)
    }
    b.box(16.35,F+.6,.32,.5,.03,.42,wood);for(const s1 of sides)for(const s2 of sides)b.box(16.35+s1*.2,F+.3,.32+s2*.16,.03,.6,.03,0x5a3a24)
    for(let i=0;i<6;i++){b.tube([16.2+.08*i,F+.615,.26+.07*(i%2)],[16.2+.08*i,F+.8,.26+.07*(i%2)],.022,0xbfdbe6,8,.02);b.tube([16.2+.08*i,F+.8,.26+.07*(i%2)],[16.2+.08*i,F+.825,.26+.07*(i%2)],.011,blue,6,.011,true)}
    b.tube([13.85,F+.012,1.9],[22.9,F+.012,1.96],.009,black,4)
    const text=s.k===0?[['উন্মুক্ত ফোরাম  ·  প্রশ্ন করুন, উত্তর শুনুন',.46,.56],['Open forum',.2,.86,'#f6dfae']]:[['ভোট গণনা ও ফল ঘোষণা',.48,.56],['The count and the result',.2,.86,'#f6dfae']]
    k.board(4.66,.7,1400,210,{u:19.35,y:3.36,v:-.27,yaw:0},(c,W,H)=>art.banner(c,W,H,s.k?'#143a52':'#8c2f1c','#fff8e6',text,'#e0a93a'),s.k?.5:.25)
    if(s.k===1)lights(k,[[13.6,4.4],[22.9,4.6],[13.4,14.4],[22.9,14.4]],[18.3,1.2],0,6.5)
  },update:(k,s)=>k.glow?.(s.dark)},
  // Cloth over the stage while it rains. No pole in front of the speaker, and
  // low enough to leave the banner on the wall free.
  awning:{site:'ducsu',when:s=>!!s.clock.rain&&onStage(s),key:()=>'',build(k){
    const c={u:19.35,v:1.05,w:6.6,d:2.6}
    canopy(k.b,c,2.6,false)
    for(const x of sides)for(const z of sides)k.solid(c.u+x*c.w/2,c.v+z*c.d/2,.12,.12,0)
  }},
  rows:{site:'ducsu',when:s=>s.k===0&&s.minute>=870&&s.minute<1110,key:()=>'',build(k){
    const b=new Builder();monobloc(b,0xb8322d);k.many(b.geometry(),ducsu.audience.map((s,i)=>[s.u,0,s.v,(noise(i)-.5)*.1]))
    // Small, so that one can still squeeze along a row.
    for(const s of ducsu.audience)k.solid(s.u,s.v,.2,.2,0)
  }},
  'poll-ducsu':{site:'ducsu',when:s=>s.k===1&&s.minute>=480&&s.minute<times.seal+18,key:()=>'',build:k=>pollingPlace(k,'ducsu')},
  'poll-modhu':{site:'modhu',when:s=>s.k===1&&s.minute>=480&&s.minute<times.seal+18,key:()=>'',build:k=>pollingPlace(k,'modhu')},
  'poll-arts':{site:'arts',when:s=>s.k===1&&s.minute>=480&&s.minute<times.seal+18,key:()=>'',build:k=>pollingPlace(k,'arts')},
  'poll-library':{site:'library',when:s=>s.k===1&&s.minute>=480&&s.minute<times.seal+18,key:()=>'',build:k=>pollingPlace(k,'library')},
  count:{site:'ducsu',when:s=>s.k===1&&s.minute>=times.seal+18,key:()=>'',build(k){
    const {b,glass}=k,{table:t,board:w}=ducsu.count
    b.turn(t.u,F,t.v,0,()=>{
      b.box(0,.74,0,t.w,.05,t.d,0x3f7d63);for(const s of sides)for(const q of sides)b.box(s*(t.w/2-.08),.36,q*(t.d/2-.08),.05,.72,.05,steel)
      // Six trays, one for each name, and bundles of a hundred.
      for(let i=0;i<6;i++){const x=-t.w/2+.2+i*.4;b.box(x,.775,-.2,.3,.02,.34,[0x1f7f86,0xa8472f,0x7a5a1f,0xa8472f,0x1f7f86,0x7a5a1f][i]);bundle(b,x,.785,-.2,.06*(i%3-1),3+(i*5)%7)}
      for(let i=0;i<90;i++)b.box((noise(i)-.5)*1.7,.775+.0012*i,.2+(noise(i+4)-.5)*.3,.14,.002,.1,i%3?0xf6f2e2:0xe9e2c8)
    })
    k.solid(t.u,t.v,t.w,t.d,0)
    for(const [i,u] of [-2.35,-2.9,1.95].entries())b.turn(u,F,9.6-.5*(i%2),.2*i,()=>glass.turn(u,F,9.6-.5*(i%2),.2*i,()=>ballotBox(b,glass,i!==2)))
    b.turn(w.u,F+w.y,w.v,0,()=>b.box(0,w.h/2,-.02,w.w+.1,w.h+.1,.04,steel))
    const tally=k.board(w.w,w.h,1400,804,{u:w.u,y:F+w.y,v:w.v+.012,yaw:0},(c,W,H)=>art.tallyBoard(c,W,H,{votes:[0,0,0,0,0,0],place:0,done:false}),.36)
    cordon(b,[[-2.6,3.75],[-1.2,3.85],[.3,3.8],[1.35,3.6]],F)
    // Outside: cloth in a bamboo frame on the wall, and a projector.
    const s=ducsu.screen
    b.turn(s.u,s.y,s.v,PI/2,()=>{for(const q of sides)b.tube([q*(s.w/2+.05),-1.1,.02],[q*(s.w/2+.05),s.h+.12,.02],.04,bamboo,7);for(const q of [-.04,s.h+.05])b.tube([-s.w/2-.2,q,.02],[s.w/2+.2,q,.02],.035,bamboo,7)})
    const live=k.board(s.w,s.h,1200,713,{u:s.u+.05,y:s.y,v:s.v,yaw:PI/2},(c,W,H)=>art.screenPage(c,W,H,{phase:'seal',votes:[0,0,0,0,0,0],place:0,done:false}),.85)
    k.boards={tally,live}
  },update(k,s){
    // Redrawn only when somebody has made another stroke.
    const t=s.tally,shown=s.minute>=s.named?s.result.winner.id:'',key=t.votes.map(v=>floor(v/(t.done?1:100))).join()+t.place+s.phase+shown
    if(key===k.last||s.time-(k.since??-9)<1.3&&!shown)return
    k.last=key;k.since=s.time
    k.boards.tally.draw((c,W,H)=>art.tallyBoard(c,W,H,t))
    k.boards.live.draw((c,W,H)=>art.screenPage(c,W,H,{phase:s.minute>=times.count?'count':'seal',...t,winner:shown?s.result.winner:null,tie:s.result.lots}))
  }},
  // Badminton under four lamps, when that is what the campus voted for.
  court:{site:'ducsu',when:s=>s.effect==='sports'&&!(s.k===0&&s.minute>=840)&&!(s.k===1&&s.minute<1232),key:()=>'',build(k){
    const {b}=k,{u,v,w}=ducsu.court
    for(const s of sides){b.tube([u+s*(w/2+.12),0,v],[u+s*(w/2+.12),1.58,v],.025,steel,7);b.tube([u+s*(w/2+.12),0,v],[u+s*(w/2+.12),.05,v],.2,black,12,.18,true);k.solid(u+s*(w/2+.12),v,.3,.3,0)}
    for(let i=0;i<=30;i++){const x=u-w/2-.08+i*(w+.16)/30;b.tube([x,.78,v],[x,1.52,v],.0022,0x2a2f33,3)}
    for(let i=0;i<=9;i++)b.tube([u-w/2-.1,.78+i*.082,v],[u+w/2+.1,.78+i*.082,v],.0022,0x2a2f33,3)
    b.box(u,1.54,v,w+.2,.06,.012,white)
    k.solid(u,v,w,.16,0)
    lights(k,[[13.4,6.4],[21.9,6.4],[13.4,14.4],[21.9,14.4]],[u,v],0,6.3)
    b.box(23.1,.24,11.6,.42,.48,1.8,0x8d7a55);for(let i=0;i<3;i++)b.box(23.1,.5+.03*(i%2),11+i*.5,.3,.05,.3,[red,blue,green][i])
  },update:(k,s)=>k.glow?.(s.dark&&(s.minute<1300||s.k===1&&s.minute<1340)?s.dark:0)},
  strings:{site:'modhu',when:s=>s.posters,key:s=>s.few,build:(k,s)=>paperwork(k,'modhu',s)},
  scraps:{site:'modhu',when:s=>s.litter>0,key:s=>s.few,build:(k,s)=>rubbish(k,'modhu',s.few?20:46),update:(k,s)=>k.show(s.litter)},
  // The timetable of the late bus, on a pole at the kerb of TSC.
  'bus-sign':{site:'tsc',when:s=>s.effect==='buses',key:()=>'',build(k){
    const [u,v]=sign,yaw=Math.atan2(.7904,-.6126)
    k.b.tube([u,0,v],[u,2.72,v],.032,steel,8);k.b.tube([u,0,v],[u,.05,v],.15,black,10,.13,true)
    k.b.turn(u,1.98,v,yaw,()=>k.b.box(0,0,0,.84,1.22,.034,0x3b4144));k.solid(u,v,.2,.2,0)
    for(const s of sides)k.board(.8,1.18,520,767,{u:u+.021*s*sin(yaw),y:1.39,v:v+.021*s*cos(yaw),yaw:yaw+(s<0?PI:0)},(c,W,H)=>art.busTimes(c,W,H,calls),.42)
  }},
  // More chairs, lamps on the tables and the new hours beside the door.
  'library-late':{site:'library',when:s=>s.effect==='library',key:s=>s.few,build(k,s){
    const c=new Builder(),{b}=k,lamp=new Builder(),oak=0x84562f,dark=0x5f3c21
    c.box(0,.43,0,.42,.035,.42,oak);c.box(0,.74,.2,.4,.09,.025,oak);c.box(0,.9,.21,.42,.1,.028,oak)
    for(const s of sides){c.box(s*.19,.47,.2,.035,.94,.035,dark);c.box(s*.19,.21,-.19,.035,.43,.035,dark);c.box(s*.19,.2,.005,.02,.025,.37,dark)}
    k.many(c.geometry(),readingChairs.map((q,i)=>[q.u,0,q.v,q.yaw+(noise(i)-.5)*.12]))
    for(const q of readingChairs)k.solid(q.u,q.v,.2,.2,0)
    for(const t of [0,1,2])for(const s of sides){
      const x=s*(8+t*9.6)
      for(const d of sides){
        b.tube([x+d*1.94,.83,-3],[x+d*1.94,.85,-3],.075,0x7d6434,12,.07,true);b.tube([x+d*1.94,.85,-3],[x+d*1.94,1.17,-3],.011,0xb08d43,6)
        b.box(x+d*1.94,1.2,-3,.34,.07,.15,0x20573d);lamp.box(x+d*1.94,1.163,-3,.31,.008,.13,0xfff0c0)
        for(const z of [-1.4,-4.7]){b.box(x+d*1.6,4.045,z,1.36,.035,.15,white);lamp.box(x+d*1.6,4.015,z,1.26,.03,.06,0xffffff)}
      }
    }
    k.beams(lamp,[],[],[],[])
    k.board(1.12,.82,760,556,{u:3.08,y:1.18,v:6.206,yaw:0},(x,W,H)=>art.libraryHours(x,W,H),.62)
  },update:(k,s)=>k.glow?.(late({minute:s.minute})?s.dark:0)},
  // The promised board over the counter. Before that there is only chalk.
  price:{site:'modhu',when:()=>true,key:s=>+(s.effect==='canteen'),build(k,s){
    const q=madhur.priceBoard
    if(s.effect==='canteen'){
      k.b.turn(q.u,q.y,q.v,0,()=>k.b.box(0,q.h/2,-.02,q.w+.12,q.h+.12,.05,wood))
      k.board(q.w,q.h,1024,541,{u:q.u,y:q.y,v:q.v+.02,yaw:0},(c,W,H)=>art.priceBoard(c,W,H),.42)
    }else k.board(1.15,.42,512,188,{u:q.u,y:q.y+.42,v:q.v+.01,yaw:0},(c,W,H)=>art.banner(c,W,H,'#6b5c40','#efe3c2',[['চা · শিঙাড়া · ভাত',.4,.5],['দাম মামাকে জিজ্ঞাসা করুন',.2,.82,'#d8c99c']]),.2)
  }},
  tableware:{site:'modhu',when:s=>s.canteen,key:s=>s.tables,build(k,s){
    // Glasses and plates in front of everybody who has a chair with a name.
    for(const id of s.tables.split(',').filter(Boolean)){
      const [n,...who]=id.split('.').map(Number),t=madhur.tables[n],y=madhur.F+.75
      for(const i of who){
        const c=t.chairs[i],a=(c.u-t.u)*.52,d=(c.v-t.v)*.52
        k.b.loft(t.u+a+.09,y,t.v+d+.07,[[0,.024,.024],[.075,.032,.032],[.072,.028,.028],[.05,.026,.026],[.05,0,0]],0xb87a45,9)
        k.b.loft(t.u+a-.08,y,t.v+d-.05,[[0,0,0],[0,.06,.06],[.012,.085,.085],[.008,.07,.07],[.006,0,0]],0xe7e5ce,12)
        if(i%2===0)for(const q of [0,1])k.b.loft(t.u+a-.1+.045*q,y+.01,t.v+d-.05,[[0,.024,.02],[.03,.012,.01],[.045,0,0]],0xc9812f,4)
      }
      k.b.tube([t.u+.03,y,t.v],[t.u+.03,y+.16,t.v],.028,0xb3302a,8,.022,true);k.b.box(t.u-.08,y+.006,t.v+.02,.1,.012,.07,white)
      if(s.effect==='canteen'&&n%2===0){k.b.loft(t.u-.02,y,t.v-.14,[[0,.05,.05],[.05,.08,.08],[.045,.07,.07],[.042,0,0]],0xe8c24a,12)}
    }
  }}
}
// Bamboo frames with six names on them and strings from tree to tree.
export const bothSides=p=>[p,{...p,yaw:p.yaw+PI,sway:-p.sway,tilt:-p.tilt}]
function paperwork(k,site,s){
  const {b}=k,list=[]
  let c=site==='ducsu'?0:3
  for(const f of frames.filter(f=>f.site===site)){
    const w=f.n*.78+.2
    b.turn(f.u,0,f.v,f.yaw,()=>{for(const q of sides)pole(b,q*w/2,0,2.1,0);for(const y of [.72,1.92])b.tube([-w/2-.12,y,.01],[w/2+.12,y,.01],.022,bamboo,6)})
    for(let i=0;i<f.n;i++){const p=plus(f,f.yaw,(i-(f.n-1)/2)*.78,.03);list.push({u:p.u,v:p.v,y:1.9,yaw:f.yaw,w:.72,h:1.02,c:c++%6,tilt:.02*(noise(c)-.5)})}
    k.solid(f.u,f.v,w,.16,f.yaw)
  }
  for(const l of strings.filter(l=>l.site===site)){
    const d=hypot(l.b[0]-l.a[0],l.b[2]-l.a[2]),n=max(3,floor(d/(s.few?1.6:.86))),sag=.18+d*.024,yaw=Math.atan2(-(l.b[2]-l.a[2]),l.b[0]-l.a[0])
    const at=t=>[l.a[0]+(l.b[0]-l.a[0])*t,l.a[1]+(l.b[1]-l.a[1])*t-4*sag*t*(1-t),l.a[2]+(l.b[2]-l.a[2])*t]
    for(let i=0;i<14;i++)b.tube(at(i/14),at((i+1)/14),.006,rope,4)
    if(l.pole>0){pole(b,l.b[0],0,l.b[1]+.1,l.b[2],.04);k.solid(l.b[0],l.b[2],.14,.14,0)}
    // Folded over the string, so one reads them from both sides. The other half
    // looks the other way and moves with the first.
    for(let i=0;i<n;i++){
      const [u,y,v]=at((i+.6)/(n+.2)),p={u,y:y-.01,v,yaw,w:.36,h:.51,c:c++%6,sway:.5+.5*noise(i),tilt:.05*(noise(i+c)-.5),off:.003}
      list.push(...bothSides(p))
    }
  }
  k.paper(posters(list,k.sheet()))
}
function rubbish(k,site,n){
  const mesh=posters(litter(site,n).map((p,i)=>({...p,y:.052+.0004*(i%9),w:.15,h:.21,flat:true,over:i%4===1})),k.sheet())
  k.paper(mesh);k.show=share=>mesh.geometry.setDrawRange(0,6*round(n*min(1,share)))
  k.show(0)
}
// Lamps on bamboo with a shaft of light. The picture is lit from the lamps
// themselves, see living-lamps.js. They hang as high as the street lamps:
// lower down they would bleach everybody underneath.
function lights(k,list,[tu,tv],y0,h){
  const {b}=k,lamp=new Builder(),cone=[],fade=[],spots=[],around=[]
  for(const [i,[u,v]] of list.entries()){
    const yaw=Math.atan2(tu-u,tv-v),d=hypot(tu-u,tv-v),R=min(2.6,d*.42)
    pole(b,u,y0,y0+h+.2,v,.05);k.solid(u,v,.2,.2,0)
    b.turn(u,y0+h,v,yaw,()=>{for(const q of sides)b.box(q*.36,0,.12,.6,.34,.1,black);b.box(0,-.2,.03,1.3,.05,.05,black)})
    lamp.turn(u,y0+h,v,yaw,()=>{for(const q of sides)lamp.box(q*.36,-.01,.178,.52,.27,.012,0xfff3d0)})
    // All four shine, two across from each other light the picture. More of
    // that warm light would turn hair, tar and loudspeakers brown.
    const from=[u+.2*sin(yaw),y0+h,v+.2*cos(yaw)];if(i%3===0)spots.push(from)
    const mid=[tu-(tu-u)*.35,tv-(tv-v)*.35],p=a=>[mid[0]+R*cos(a),.06,mid[1]+R*sin(a)]
    // Which way the shaft faces along the line that ends at angle a.
    const out=a=>{const q=p(a),x=-cos(a)*(q[1]-from[1]),y=cos(a)*(q[0]-from[0])+sin(a)*(q[2]-from[2]),z=-sin(a)*(q[1]-from[1]),l=hypot(x,y,z);return [x/l,y/l,z/l]}
    for(let i=0;i<18;i++){const a=i*PI/9,c=a+PI/9;cone.push(...from,...p(a),...p(c));around.push(...out(a+PI/18),...out(a),...out(c));fade.push(1,0,0)}
  }
  k.beams(lamp,cone,fade,spots,around)
}

export function createProps(g,scene){return bakery(g,scene,sets)}
