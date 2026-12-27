// The buildings of a metro station, drawn from its plan (metro-plan.js), so
// that walls, stairs and doors stand where a person can or cannot walk.
// Layout and trim are an interpretation: sixteen elevated stations with a
// concourse under the tracks and side platforms, an entrance on each pavement.
import * as T from 'three'
import {Batch} from './streetlife-geometry.js'
import {box as shell,climb,entry,gateLine,lift,pavement,pitch,square as ground} from './metro-plan.js'
import {doorways} from './metro-models.js'
import {tile} from './metro-signs.js'

const white=0xe3e4dc,cream=0xd9d6c9,grey=0x9aa09d,steel=0xb6bfbd,iron=0x4a565a,ink=0x24363a,jade=0x14815e,red=0xc23a2a
const floorTone=0xb9b4a8,tactile=0xe9b93a,pane=0x9cc3c4,roofTone=0xcfd5d2,step=0xa9a59b
const HALF=shell.half,W=shell.wall

// Batches by finish. `inner` is for ceilings and rooms, which have lamps.
// Entrances are built in their own frame and moved over.
const finishes=['solid','inner','glass','lit','sign']
// Headroom. The camera follows a person up the stairs and needs it too.
const stairRoom=3.3,hallRoom=3.1,bridgeRoom=2.78
const kit=()=>Object.fromEntries(finishes.map(f=>[f,new Batch()]))
function merge(to,from,yaw,x,z){
  const c=Math.cos(yaw),s=Math.sin(yaw)
  for(const f of finishes){
    const a=to[f],b=from[f],k=a.p.length/3
    for(let i=0;i<b.p.length;i+=3)a.p.push(x+b.p[i]*c+b.p[i+2]*s,b.p[i+1],z-b.p[i]*s+b.p[i+2]*c)
    for(const v of b.c)a.c.push(v)
    for(const v of b.uv)a.uv.push(v)
    for(const v of b.i)a.i.push(v+k)
  }
}
// A lettered board. `yaw` is the direction it faces.
function board(b,x,y,z,w,yaw,name,back=0x33413f){
  const t=tile[name],h=w*t[3]/t[2],c=Math.cos(yaw)*w/2,s=Math.sin(yaw)*w/2,e=.035,X=x+Math.sin(yaw)*e,Z=z+Math.cos(yaw)*e
  b.sign.quad([X-c,y-h/2,Z+s],[X+c,y-h/2,Z-s],[X+c,y+h/2,Z-s],[X-c,y+h/2,Z+s],0xffffff,t)
  const across=Math.abs(Math.sin(yaw))>.7
  if(back!==null)b.solid.box(x-Math.sin(yaw)*.03,y,z-Math.cos(yaw)*.03,across?.08:w+.08,h+.08,across?w+.08:.08,back)
  return h
}
// Long pieces with gaps for doors: [from, to] pairs that remain.
function rest(from,to,gaps){
  const out=[];let a=from
  for(const [g,h] of [...gaps].sort((p,q)=>p[0]-q[0])){if(g>a)out.push([a,g]);a=Math.max(a,h)}
  if(to>a)out.push([a,to])
  return out
}

// What anyone sees from the street and from the platforms. `squares` has the
// ranges beside each entrance where no house stands, see metro-ground.js.
export function* stationShell(plan,level,lite=false,squares=[]){
  const b=kit(),{floor:F,platform:P,columns,gates,near,far}=plan,U=level-1.885,eave=level+4.52
  const {solid,glass,lit}=b
  // Concourse floor on a beam at every pier.
  solid.box(0,F-.22,0,17.2,.42,HALF*2,cream)
  for(const s of [-1,1])solid.box(s*4.4,F-.5,0,.5,.2,HALF*2,grey)
  for(const c of columns)if(Math.abs(c.w)<HALF-1){
    solid.box(c.p,F-.9,c.w,3.4,1,1.9,cream)
    for(const s of [-1,1])solid.quad([c.p+s*1.7,F-1.4,c.w-.8],[c.p+s*1.7,F-1.4,c.w+.8],[c.p+s*8,F-.44,c.w+.8],[c.p+s*8,F-.44,c.w-.8],grey),
      solid.quad([c.p+s*1.7,F-1.4,c.w-.8],[c.p+s*8,F-.44,c.w-.8],[c.p+s*8,F-.43,c.w-.8],[c.p+s*1.7,F-.43,c.w-.8],cream),
      solid.quad([c.p+s*1.7,F-1.4,c.w+.8],[c.p+s*8,F-.44,c.w+.8],[c.p+s*8,F-.43,c.w+.8],[c.p+s*1.7,F-.43,c.w+.8],cream)
  }
  yield
  // Long walls: parapet, window band, blind band. The public part has clear
  // glass, the rooms behind it dark glass.
  const doorTop=2.55
  for(const s of [-1,1]){
    const gaps=gates.filter(g=>g.side===s).map(g=>[g.mouth-entry.bridge/2,g.mouth+entry.bridge/2])
    for(const [a,c] of rest(-HALF,HALF,gaps)){
      solid.box(s*(W+.06),F-.12,(a+c)/2,.24,.62,c-a,jade)
      solid.box(s*W,F+.42,(a+c)/2,.18,.98,c-a,white)
      solid.box(s*W,F+.95,(a+c)/2,.26,.09,c-a,steel)
      for(const [u,v,open] of [[a,Math.min(c,near),false],[Math.max(a,near),Math.min(c,far),true],[Math.max(a,far),c,false]])if(v>u+.05){
        if(open)glass.quad([s*W,F+.98,u],[s*W,F+.98,v],[s*W,F+2.4,v],[s*W,F+2.4,u],pane)
        else solid.box(s*W,F+1.7,(u+v)/2,.1,1.46,v-u,0x2b454d)
      }
      const n=Math.max(1,Math.round((c-a)/3.1))
      for(let i=0;i<=n;i++)solid.box(s*(W+.02),F+1.68,a+(c-a)*i/n,.16,1.5,.09,steel)
    }
    solid.box(s*W,(F+2.4+U)/2+.04,0,.2,U-F-2.4+.08,HALF*2,white)
    for(const [a,c] of gaps){
      // The belt runs on below the floor of the bridge, not across it.
      solid.box(s*(W+.06),F-.24,(a+c)/2,.24,.4,c-a,jade)
      solid.box(s*W,F+doorTop+.03,(a+c)/2,.3,.1,c-a+.2,jade)
      for(const w of [a,c])solid.box(s*W,F+1.28,w,.3,2.56,.1,steel)
    }
    // Edge of the platforms: a plain band with the colours of the line.
    solid.box(s*(W+.1),(U+P)/2,0,.12,P-U,HALF*2+.2,white)
    solid.box(s*(W+.18),P-.34,0,.06,.34,HALF*2+.2,jade)
    solid.box(s*(W+.18),P-.6,0,.06,.09,HALF*2+.2,red)
    if(!lite)for(let w=-HALF+3.1;w<HALF;w+=3.1)solid.box(s*(W+.165),(U+P)/2-.32,w,.012,P-U-.66,.03,grey)
  }
  yield
  for(const e of [-1,1]){
    solid.box(0,F+.45,e*HALF,17.1,1.05,.2,white)
    solid.box(0,F+1.66,e*HALF,17.1,1.4,.1,0x2b454d)
    for(let i=-4;i<=4;i++)solid.box(i*1.95,F+1.66,e*(HALF+.03),.1,1.4,.14,steel)
    solid.box(0,(F+2.36+U)/2,e*HALF,17.1,U-F-2.36,.2,white)
    solid.box(0,F-.12,e*(HALF+.06),17.3,.62,.24,jade)
    // Two boards, because a pier stands in front of the middle.
    for(const s of [-1,1])board(b,s*4.5,F+1.72,e*(HALF+.16),7.7,e>0?0:Math.PI,'name')
    for(const s of [-1,1])solid.box(6.3*s,(U+P)/2,e*HALF,4.6,P-U,.3,white)
  }
  // Platforms. The slab leaves out the wells of the stairs.
  const {foot,top,lo,hi}=climb,well=[top-.05,foot+.05]
  for(const s of [-1,1]){
    const slab=(x0,x1,z0,z1)=>solid.box(s*(x0+x1)/2,(U+P)/2-.004,(z0+z1)/2,x1-x0,P-U-.008,z1-z0,floorTone)
    slab(3.98,W,-HALF,well[0]);slab(3.98,W,well[1],HALF);slab(3.98,lo-.12,...well);slab(hi+.12,W,...well)
    solid.box(s*4.47,P+.006,0,.16,.02,118,tactile)
    solid.box(s*4.02,P-.12,0,.1,.3,HALF*2,tactile)
    for(const x of [4.82,4.9,4.98])solid.box(s*x,P+.008,0,.05,.026,116,tactile)
    if(!lite)for(let w=-58;w<=58;w+=2.9)solid.box(s*5.9,P+.003,w,2.9,.004,.02,0x9b978c)
    // Wall behind the platform, open above the glass.
    solid.box(s*W,P+.55,0,.14,1.1,HALF*2,white)
    glass.quad([s*W,P+1.12,-HALF],[s*W,P+1.12,HALF],[s*W,P+2.3,HALF],[s*W,P+2.3,-HALF],pane)
    solid.box(s*W,P+2.34,0,.12,.09,HALF*2,steel)
    for(let i=-10;i<=10;i++)solid.box(s*(W-.02),(P+eave)/2,i*6.1,.2,eave-P,.2,cream)
    solid.box(s*(W+.5),eave+.02,0,.24,.34,HALF*2+1,white)
    solid.box(s*(W+.64),eave+.02,0,.05,.16,HALF*2+1,jade)
  }
  yield
  // Vaulted roof with a light strip along the crown.
  const arc=(i,z)=>[9.28*Math.sin(i*.12),eave+3.96*Math.cos(i*.12),z]
  for(let k=-13;k<13;k++){
    const A=arc(k,-HALF-.6),B=arc(k,HALF+.6),C=arc(k+1,HALF+.6),D=arc(k+1,-HALF-.6)
    if(k===-1||k===0)glass.quad(A,B,C,D,0xc7dcda)
    else solid.quad(A,B,C,D,k%2?roofTone:0xc3cac7)
  }
  for(let j=-5;j<=5;j++){
    const z=j*(HALF+.3)/5,r=Math.abs(j)===5?.17:.085
    for(let k=-13;k<13;k+=lite?2:1)solid.tube(arc(k,z),arc(Math.min(13,k+(lite?2:1)),z),r,Math.abs(j)===5?white:steel,5)
    if(Math.abs(j)<5)solid.box(0,eave+1.1,z,17.9,.09,.09,steel)
  }
  for(const s of [-1,1]){
    lit.box(s*6.1,eave+.98,0,.16,.07,HALF*2-6,0xfff0d0)
    solid.box(s*6.1,eave+1.05,0,.24,.08,HALF*2-6,iron)
    // The wires hang from the roof here instead of from masts.
    for(let j=-4;j<=4;j++)solid.tube([s*2.08,eave+1.1,j*12.4],[s*2.08,level+4.8,j*12.4],.03,iron,4)
  }
  yield
  // Platform furniture: gate fence, benches, name boards, lifts, stair rails.
  for(const s of [-1,1]){
    const face=-s*Math.PI/2
    for(let k=0;k<6;k++)for(let d=0;d<4;d++){
      // One bay between this pair of doors and the next.
      const z=(2.5-k)*pitch-doorways[d],next=d<3?z-(doorways[d+1]-doorways[d]):k<5?(1.5-k)*pitch-doorways[0]:-58.4
      const a=next+.98,c=z-.98
      solid.box(s*4.19,P+.16,(a+c)/2,.13,.32,c-a,steel)
      glass.quad([s*4.19,P+.32,a],[s*4.19,P+.32,c],[s*4.19,P+1.32,c],[s*4.19,P+1.32,a],pane)
      solid.box(s*4.19,P+1.36,(a+c)/2,.14,.09,c-a,jade)
      for(const w of [a,c])solid.box(s*4.19,P+.71,w,.17,1.42,.13,iron)
      for(const w of [z-.62,z+.62])solid.box(s*5.35,P+.009,w,1.3,.012,.09,tactile)
    }
    for(const z of [-50,-38,-10.2,8,20,33,46]){
      solid.box(s*7.82,P+.43,z,.52,.08,2.3,0x2f7566);solid.box(s*8.1,P+.78,z,.07,.5,2.3,0x2f7566)
      for(const w of [-.9,.9])solid.box(s*7.82,P+.2,z+w,.44,.4,.08,iron)
    }
    for(const z of [-44,14,39])board(b,s*8.36,P+1.78,z,3.6,face,'plate')
    for(const z of [-31,26])board(b,s*8.36,P+1.75,z,1.02,face,'mind')
    board(b,s*8.36,P+1.74,1.6,1.25,face,'info')
    // Lift shaft.
    const z=(lift.from+lift.to)/2,d=lift.to-lift.from
    solid.box(s*7.35,P+1.45,z,1.9,2.9,d,0x7f8f92);solid.box(s*7.35,P+2.94,z,2,.1,d+.1,jade)
    solid.box(s*(lift.face+.08),P+1.08,z,.05,2.12,1.2,steel);solid.box(s*(lift.face+.05),P+1.08,z,.05,2.12,.03,iron)
    board(b,s*(lift.face+.04),P+2.5,z,1.8,face,'lift',null)
    // Rails around the stairwell, open at the top of the flight.
    solid.box(s*(lo-.06),P+.55,(top+foot)/2,.08,1.1,foot-top,white);solid.box(s*(lo-.06),P+1.13,(top+foot)/2,.1,.07,foot-top,steel)
    solid.box(s*7.45,P+.55,foot+.1,1.6,1.1,.1,white);solid.box(s*7.45,P+1.13,foot+.1,1.6,.07,.12,steel)
    // Boards that hang across the platform, readable both ways.
    for(const [v,t] of [[foot+1.4,'way'],[top-3.4,'way'],[34,'way']])for(const yaw of [0,Math.PI])board(b,s*6.1,P+2.92,v+(yaw?-.05:.05),3.1,yaw,t,yaw?null:0x33413f)
  }
  yield
  for(const [i,g] of gates.entries()){
    const e=kit()
    entrance(e,g,plan,level,lite)
    for(const range of squares[i]||[])square(e,g,range,lite)
    merge(b,e,g.yaw-plan.hub.yaw,...plan.hub.local(g.x,g.z))
    yield
  }
  // Names along the avenue, once towards each end.
  for(const s of [-1,1])for(const z of [-24,31])board(b,s*(W+.24),(U+P)/2-.28,z,15,s*Math.PI/2,'name')
  return b
}

// One entrance in its own frame: x away from the road, z along the pavement
// and up the stairs, both already mirrored by `hand`.
function entrance(b,g,plan,level,lite){
  const {solid,inner,glass,lit}=b,h=g.hand,F=plan.floor,{n,first,rise,one,run}=plan.stairs,s0=entry.hall,top=g.top,end=s0+run+entry.landing
  const X=v=>v*h,box=(x,y,z,w,k,d,c)=>solid.box(X(x),y,z,w,k,d,c)
  // A ceiling between two places, seen from below.
  const soffit=(x0,x1,z0,z1,y0,y1=y0)=>inner.quad([X(x0),y0,z0],[X(x0),y1,z1],[X(x1),y1,z1],[X(x1),y0,z0],0xe6e3d8)
  const pane4=(x,z,y0,y1,x2,z2,y2,y3)=>glass.quad([X(x),y0,z],[X(x2),y2,z2],[X(x2),y3,z2],[X(x),y1,z],pane)
  const G=pavement
  // New paving from the kerb to the wall, with a path for people who feel
  // their way: along the pavement, in at the door and on to the lift.
  const from=-entry.left-.9,to=end+.9,long=to-from,mid0=(from+to)/2
  box(-1.24,G-.05,mid0,2.5,.12,long,0xaca79b);box(-2.42,G-.02,mid0,.2,.1,long,0xc9c5b8)
  if(!lite)for(let z=from+1.2;z<to;z+=1.2)box(-1.16,G+.0105,z,2.3,.002,.02,0x8a857a)
  box(-1.72,G+.012,mid0,.3,.012,long,tactile);box(-.86,G+.012,-.3,1.72,.012,.3,tactile);box(-.9,G+.012,top,1.62,.012,.3,tactile)
  // Floor of the street hall, with a lip against rain.
  box(2.2,G-.06,-.5,4.4,.16,4.4,floorTone);box(.06,G-.02,-.5,.2,.1,4.4,grey)
  for(const x of [-.2,.1])box(x+1.2,G+.024,-.4,.06,.02,3.6,tactile)
  // Walls of the hall and its roof.
  box(4.35,1.9,-.5,.14,3.6,4.4,white);box(2.2,1.9,-2.64,4.4,3.6,.14,white);box(3.42,1.9,1.72,1.86,3.6,.12,white)
  box(4.27,1.05,-.5,.05,.12,4.3,jade);box(2.2,1.05,-2.56,4.3,.12,.05,jade)
  box(2.2,3.86,-.5,5,.2,4.9,white);box(-.32,3.86,-.5,.08,.34,4.9,jade);soffit(-.2,4.4,-2.7,1.72,3.74)
  for(const z of [-2.55,1.62])box(.1,1.9,z,.2,3.6,.2,steel)
  lit.box(X(2),3.68,-.6,2.6,.04,.16,0xfff0d0)
  // The flight, step by step, between two walls that rise with it.
  const roof=a=>Math.max(3.75,plan.stairs.height(a-s0)+stairRoom)
  for(let i=0;i<n;i++){
    const z=s0+(i<first?i*entry.tread:one+entry.rest+(i-first)*entry.tread),y=G+(i+1)*rise
    box(1.4,y-rise/2,z+entry.tread/2,1.84,rise,entry.tread+.02,i%2?step:0xa29e94)
    if(!lite)box(1.4,y+.004,z+.03,1.84,.012,.05,tactile)
  }
  box(1.4,G+first*rise-.09,s0+one+entry.rest/2,1.84,.18,entry.rest+.04,step)
  const marks=[s0,s0+one,s0+one+entry.rest,s0+run]
  for(const x of [.34,2.46])for(let i=0;i<3;i++){
    const a=marks[i],c=marks[i+1],ya=plan.stairs.height(a-s0),yc=plan.stairs.height(c-s0)
    const panel=(u,v,col)=>solid.quad([X(x),u[0],a],[X(x),u[1],c],[X(x),v[1],c],[X(x),v[0],a],col)
    panel([Math.max(0,ya-.5),Math.max(0,yc-.5)],[ya+.95,yc+.95],white)
    panel([ya+.95,yc+.95],[ya+1.05,yc+1.05],jade)
    if(x<1)pane4(x,a,ya+1.05,roof(a),x,c,yc+1.05,roof(c))
    else panel([ya+1.05,yc+1.05],[roof(a),roof(c)],0xc9cec9)
    solid.tube([X(x+(x<1?.12:-.12)),ya+.9,a],[X(x+(x<1?.12:-.12)),yc+.9,c],.03,steel,6)
    const k=Math.max(1,Math.round((c-a)/2.1))
    for(let j=0;j<=k;j++){const z=a+(c-a)*j/k,y=plan.stairs.height(z-s0);box(x,(y+1+roof(z))/2,z,.09,roof(z)-y-1,.09,steel)}
  }
  for(let i=0;i<3;i++){
    const a=marks[i],c=marks[i+1]
    solid.quad([X(.05),roof(a),a],[X(.05),roof(c),c],[X(2.75),roof(c),c],[X(2.75),roof(a),a],roofTone)
    solid.quad([X(.05),roof(a)+.14,a],[X(.05),roof(c)+.14,c],[X(2.75),roof(c)+.14,c],[X(2.75),roof(a)+.14,a],white)
    solid.quad([X(.03),roof(a)-.03,a],[X(.03),roof(c)-.03,c],[X(.03),roof(c)+.2,c],[X(.03),roof(a)+.2,a],jade)
    soffit(.05,2.7,a,c,roof(a)-.02,roof(c)-.02)
    lit.quad([X(1.32),roof(a)-.05,a+.3],[X(1.32),roof(c)-.05,c-.3],[X(1.48),roof(c)-.05,c-.3],[X(1.48),roof(a)-.05,a+.3],0xfff0d0)
  }
  // Closed underside, so nobody looks through the steps from the pavement.
  for(const x of [.34,2.46])solid.quad([X(x),0,s0],[X(x),0,s0+run],[X(x),F-.5,s0+run],[X(x),.25,s0],0xcfd0c6)
  // Upper landing with the lift behind it and the bridge in front.
  const mid=s0+run+entry.landing/2
  box(1.3,F-.16,mid,2.5,.32,entry.landing,floorTone);box(1.3,F-.4,mid,2.3,.18,entry.landing,grey)
  box(1.3,F+hallRoom/2,end,2.5,hallRoom,.12,white);box(1.3,F+hallRoom+.2,mid,2.9,.16,entry.landing+.3,white);box(-.14,F+hallRoom+.14,mid,.06,.36,entry.landing+.3,jade)
  soffit(-.1,2.7,s0+run-.05,end,F+hallRoom+.1)
  for(const z of [mid-1.48,mid+1.48])box(.08,F+hallRoom/2,z,.14,hallRoom,.14,steel)
  box(.34,F/2,mid,.12,F,entry.landing,0xcfd0c6);box(2.46,F/2,s0+run+.2,.12,F,.4,0xcfd0c6);box(1.4,F/2,end-.05,2.2,F,.1,0xcfd0c6)
  lit.box(X(1.3),F+hallRoom+.06,mid,1.8,.04,.14,0xfff0d0)
  // Lift shaft from the pavement to the landing, lettered above the roofs.
  const ls=F+3.7
  box(3.4,ls/2,top,2.04,ls,2.3,0xb9c4c4);box(3.4,ls+.1,top,2.2,.2,2.46,jade)
  for(const y of [2.7,5.2,F+.1])if(y<ls-1)box(3.4,y,top,2.08,.1,2.34,iron)
  box(2.37,F+1.08,top,.05,2.12,1.2,steel);box(2.34,F+1.08,top,.05,2.12,.03,iron)
  // Its door on the pavement.
  box(.24,1.24,top,.1,2.2,1.34,iron);box(.17,1.2,top,.05,2.1,1.16,steel);box(.14,1.2,top,.05,2.1,.03,iron)
  box(-.12,2.56,top,.62,.07,1.9,steel);box(-.44,2.56,top,.04,.13,1.94,jade)
  const front=-h*Math.PI/2
  board(b,X(-.4),4.42,-.5,4.6,front,'gate',jade)
  board(b,X(.1),2.98,top,1.6,front,'lift',null)
  board(b,X(2.2),2.55,-2.5,2.3,0,'line6')
  board(b,X(4.2),2.35,.9,1.25,front,'machine')
  board(b,X(4.2),2.3,-1.2,1.35,front,'fares')
  board(b,X(4.45),ls-1.9,top,1.1,h*Math.PI/2,'tower',null)
  board(b,X(2.35),ls-1.35,top,1,front,'tower',null)
  board(b,X(3.4),ls-1.9,top+1.17,1.2,0,'tower',null)
  board(b,X(3.4),ls-1.9,top-1.17,1.2,Math.PI,'tower',null)
  board(b,X(1.4),3.3,s0-.04,1.7,Math.PI,'tickets')
  // Ticket machine and a plan in the street hall.
  box(4.05,1,.9,.5,2,.95,0x2f5058);box(4.05,2.04,.9,.56,.08,1.01,jade)
  // Bridge to the concourse.
  const r=g.reach-.1,cx=(.1-r)/2,len=r+.1
  box(cx,F-.17,top,len,.34,2.8,floorTone)
  for(const e of [-1,1]){
    const z=top+e*1.36
    box(cx,F-.42,z,len,.5,.16,cream);box(cx,F+.5,z,len,1,.1,white);box(cx,F+.04,z+e*.07,len,.3,.05,jade)
    glass.quad([X(.1),F+1,z],[X(-r),F+1,z],[X(-r),F+bridgeRoom-.2,z],[X(.1),F+bridgeRoom-.2,z],pane)
    box(cx,F+bridgeRoom-.12,z,len,.18,.12,steel);box(cx,F+1.04,z,len,.08,.14,steel)
    const k=Math.max(1,Math.round(len/2.4))
    for(let i=0;i<=k;i++)box(.1-len*i/k,F+1.9,z,.09,1.7,.09,steel)
  }
  box(cx,F+bridgeRoom+.05,top,len,.12,3.1,white);soffit(.1,-r,top-1.3,top+1.3,F+bridgeRoom-.02)
  lit.box(X(cx),F+bridgeRoom-.05,top,len-.8,.04,.12,0xfff0d0)
  if(g.prop){
    solid.tube([X(-g.prop),-.1,top],[X(-g.prop),F-.9,top],.48,0xaaa69d,14)
    solid.tube([X(-g.prop),-.1,top],[X(-g.prop),.5,top],.62,0x585450,14)
    box(-g.prop,F-.78,top,1,.4,3,0xaaa69d)
  }
}

// The square beside and behind an entrance, on ground where houses had to go.
// It lies at street level, a step below the pavement. Where the shops moved
// back, they stand in front of the wall and hide it.
function square(b,g,[from,to,deep],lite){
  const {solid}=b,h=g.hand,X=v=>v*h,box=(x,y,z,w,k,d,c)=>solid.box(X(x),y,z,w,k,d,c)
  const paved=Math.min(ground.shops,deep),mid=(from+to)/2,long=to-from,end=g.top+entry.landing/2
  box(paved/2,-.062,mid,paved,.1,long,0xa39d90)
  box(.32,.05,mid,.14,.13,long,0xc3bfb2)
  if(!lite){
    for(let z=Math.ceil(from/2.4)*2.4;z<to;z+=2.4)box(paved/2,-.011,z,paved,.004,.03,0x7f796d)
    for(let x=2.4;x<paved;x+=2.4)box(x,-.011,mid,.03,.004,long,0x7f796d)
  }
  if(deep>paved+.5)solid.quad([X(paved),-.03,from],[X(paved),-.03,to],[X(deep),-.03,to],[X(deep),-.03,from],0x5f6f42)
  if(deep>ground.wall+1){
    const x=ground.wall,n=Math.max(1,Math.round(long/3.2))
    box(x+.1,1.1,mid,.16,2.3,long,0xd3ccb8);box(x+.1,.32,mid,.2,.75,long,0x2b6b58);box(x+.1,2.3,mid,.28,.1,long,0xb9b2a0)
    for(let i=0;i<=n;i++){const z=from+.14+(long-.28)*i/n;box(x+.06,1.2,z,.34,2.5,.28,0xc4bca6);box(x+.06,2.5,z,.42,.1,.36,0xdfd8c6)}
    // The line on the longer free side, hours on the other.
    const sides=[[from,-entry.left-1],[end+1,to]].filter(([a,c])=>c-a>5.4).sort((p,q)=>q[1]-q[0]-p[1]+p[0])
    for(const [i,[a,c]] of sides.entries())board(b,X(x-.12),1.48,(a+c)/2,Math.min(9,c-a-1),-h*Math.PI/2,i?'hours':'map')
  }
  // Greenery and a place to lock a cycle, clear of the way to the door.
  const planter=z=>{
    box(1.35,.2,z,1,.44,2.1,0x8f8a7d);box(1.35,.43,z,.86,.04,1.96,0x4a3f30)
    // Blades of a border plant, each a folded leaf that leans outwards.
    for(let i=0;i<(lite?14:34);i++){
      const t=i*2.399,r=.1+.28*((i*7)%10)/10,u=1.35+Math.cos(t)*r*.8,w=z-.86+1.72*((i*13)%34)/33,q=.5+.34*((i*5)%7)/7,o=Math.cos(t)*.3,v=Math.sin(t)*.3
      solid.quad([X(u),.43,w],[X(u+o*.5+v*.26),.43+q*.7,w+v*.5-o*.26],[X(u+o),.43+q,w+v],[X(u+o*.5-v*.26),.43+q*.6,w+v*.5+o*.26],[0x35602f,0x4a7a3a,0x5f8c45][i%3])
    }
  }
  for(const z of [from+1.8,-entry.left-2.6,end+2,to-1.8])if(z>from+1.2&&z<to-1.2&&(z<-entry.left-1.4||z>end+1.2))planter(z)
  for(const [a,c] of [[from+3.4,-entry.left-4.2],[end+3.4,to-3.2]])if(c-a>1.6)
    for(let z=a;z<Math.min(c,a+4.6);z+=.9){
      solid.tube([X(3),-.02,z],[X(3),.8,z],.03,steel,5);solid.tube([X(3.9),-.02,z],[X(3.9),.8,z],.03,steel,5);solid.tube([X(3),.8,z],[X(3.9),.8,z],.03,steel,5)
    }
}

// The public hall inside: gates, machines, lifts and stairs.
export function* stationHall(plan,level,lite=false){
  const b=kit(),{solid,glass,lit}=b,{floor:F,platform:P,columns,near,far,line,gates}=plan,U=level-1.885,ceil=U-.05
  const I=shell.inner
  // Floor tiles, a yellow path for people who feel their way, and a ceiling.
  solid.box(0,F+.004,(near+far)/2,I*2,.012,far-near,0xc9c5b8)
  if(!lite)for(let z=Math.ceil(near);z<far;z+=2)solid.box(0,F+.012,z,I*2,.004,.025,0xa7a296)
  if(!lite)for(let x=-8;x<=8;x+=2)solid.box(x,F+.012,(near+far)/2,.025,.004,far-near,0xa7a296)
  solid.box(0,ceil,(near+far)/2,13.2,.05,far-near,0xeceadf)
  for(const s of [-1,1]){
    // The ceiling leaves the wells of the stairs open.
    for(const [a,c] of rest(near,far,[[climb.top-.1,climb.foot+.1]]))solid.box(s*7.4,ceil,(a+c)/2,1.62,.05,c-a,0xeceadf)
    solid.box(s*3,F+.016,(near+line-2)/2,.34,.012,line-2-near,tactile)
  }
  solid.box(0,F+.016,(line+far)/2+.8,.34,.012,far-line-1.6,tactile)
  for(let z=near+2;z<far-1;z+=3.6)for(const x of [-4.6,0,4.6])lit.box(x,ceil-.04,z,1.5,.03,.24,0xfff2d8)
  yield
  // Ends of the public part.
  for(const [z,yaw] of [[near,0],[far,Math.PI]]){
    solid.box(0,(F+U)/2,z-(yaw?-.06:.06),17,U-F,.14,cream)
    solid.box(0,F+1.06,z+(yaw?-.03:.03),16.6,.1,.05,jade)
    for(const x of [-5.6,5.6]){solid.box(x,F+1.05,z+(yaw?-.04:.04),1.1,2.1,.07,0x6e7f82);solid.box(x+.42,F+1.02,z+(yaw?-.09:.09),.05,.14,.06,steel)}
  }
  board(b,0,F+1.72,far-.08,8.6,Math.PI,'map')
  // For whoever leaves: the buses at every exit, above the map and over both ways out.
  board(b,0,F+2.66,far-.08,5.8,Math.PI,'change')
  for(const g of gates)board(b,g.side*(I-.1),F+2.74,g.mouth,3.8,-g.side*Math.PI/2,'change')
  board(b,-3.2,F+1.45,near+.08,1.35,0,'fares');board(b,3.2,F+1.62,near+.08,2.1,0,'info')
  // Tiles and plaster around the piers, whose heads are inside the room.
  for(const c of columns)if(c.w>near&&c.w<far){
    const head=level-1.92-2.1,w=2.19+Math.abs(c.p)*.5,o=-c.p*.5
    solid.tube([c.p,F,c.w],[c.p,head,c.w],1.09,0x2d6f5d,20)
    solid.loft(c.p,head,c.w,[[0,1.09,1.09],[.62,1.28+Math.abs(c.p)*.2,1.14,0,o*.3],[1.42,w,1.26,0,o],[1.72,w+.05,1.28,0,o]],0xdedbd0,18)
  }
  // Gate line with a glass fence to both walls.
  const {lanes,deep}=gateLine
  for(let i=0;i<=lanes.length;i++){
    const x=i===0?lanes[0]-.65:i===lanes.length?lanes.at(-1)+.65:(lanes[i-1]+lanes[i])/2
    if(columns.some(c=>Math.abs(c.w-line)<1.7&&Math.abs(c.p-x)<1.1))continue
    solid.box(x,F+.49,line,.3,.98,1.7,steel);solid.box(x,F+1,line,.34,.06,1.76,ink)
    solid.box(x,F+1.05,line+.62,.2,.05,.26,jade);solid.box(x,F+1.05,line-.62,.2,.05,.26,jade)
    lit.box(x,F+.86,line+.86,.16,.08,.02,0x7dffb0);lit.box(x,F+.86,line-.86,.16,.08,.02,0x7dffb0)
  }
  for(const s of [-1,1]){
    const a=lanes.at(-1)+.8,c=I
    glass.quad([s*a,F+.1,line],[s*c,F+.1,line],[s*c,F+1.5,line],[s*a,F+1.5,line],pane)
    solid.box(s*(a+c)/2,F+1.54,line,c-a,.08,.09,jade);solid.box(s*(a+c)/2,F+.08,line,c-a,.12,.09,steel)
    for(let k=0;k<=3;k++)solid.box(s*(a+(c-a)*k/3),F+.8,line,.08,1.5,.08,iron)
  }
  // Signs over the gates, for people coming in and people going out.
  solid.box(0,F+2.62,line,8.6,.08,.12,iron)
  const sgn=plan.end
  for(const s of [-1,1])board(b,s*2.3,F+2.42,line+.12,4,0,s*sgn>0?'south':'north')
  // Whoever leaves looks the other way: the side with positive p is on the left.
  for(const s of [-1,1])if(gates.some(g=>g.side===s))board(b,s*1.6,F+2.44,line-.12,2.7,Math.PI,s>0?'exitA':'exitB')
  yield
  // Machines along the free side, and a counter.
  for(const s of [-1,1])for(let i=0;i<2;i++){
    const z=line+3.4+i*1.35
    if(gates.some(g=>g.side===s&&Math.abs(g.mouth-z)<2.4))continue
    solid.box(s*(I-.32),F+1,z,.6,2,1.1,ink);board(b,s*(I-.66),F+1.32,z,.86,-s*Math.PI/2,'machine',null)
    solid.box(s*(I-.32),F+2.03,z,.66,.08,1.16,jade)
  }
  for(const s of [-1,1])if(!gates.some(g=>g.side===s&&Math.abs(g.mouth-line-4)<3))board(b,s*(I-.12),F+2.42,line+4.1,2.2,-s*Math.PI/2,'tickets')
  // Lifts and stairs to both platforms.
  for(const s of [-1,1]){
    const z=(lift.from+lift.to)/2,d=lift.to-lift.from,yaw=-s*Math.PI/2
    solid.box(s*7.35,(F+U)/2,z,1.9,U-F,d,0x7f8f92);solid.box(s*(lift.face+.08),F+1.08,z,.05,2.12,1.2,steel);solid.box(s*(lift.face+.05),F+1.08,z,.05,2.12,.03,iron)
    board(b,s*(lift.face+.04),F+2.52,z,1.7,yaw,'lift',null)
    const n=Math.ceil((P-F)/.17),rise=(P-F)/n,run=(climb.foot-climb.top)/n
    for(let i=0;i<n;i++){
      const y=F+(i+1)*rise,w=climb.foot-i*run
      solid.box(s*7.5,y-rise/2,w-run/2,1.56,rise,run+.01,i%2?step:0xa29e94)
      if(!lite)solid.box(s*7.5,y+.004,w-.03,1.56,.012,.05,tactile)
    }
    // Stringer, handrails and the sign at the foot.
    solid.quad([s*6.74,F,climb.foot],[s*6.74,F+1,climb.foot],[s*6.74,P+1,climb.top],[s*6.74,P-.9,climb.top],white)
    solid.quad([s*6.74,F,climb.foot],[s*6.74,P-.9,climb.top],[s*8.2,P-.9,climb.top],[s*8.2,F,climb.foot],cream)
    for(const x of [6.86,8.12])solid.tube([s*x,F+.92,climb.foot+.1],[s*x,P+.92,climb.top],.03,steel,6)
    solid.box(s*6.74,F+.5,climb.foot-.02,.12,1.04,.12,jade)
    board(b,s*6.3,F+2.56,climb.foot+.7,3.3,0,s*sgn>0?'south':'north')
  }
  // Seats and plants in the corners.
  for(const s of [-1,1]){
    for(const z of [-9,-12])if(!columns.some(c=>Math.abs(c.w-z)<2)){solid.box(s*1.9,F+.44,z,.5,.07,1.8,0x2f7566);for(const w of [-.7,.7])solid.box(s*1.9,F+.21,z+w,.42,.42,.07,iron)}
    if(!lite)for(const z of [far-.7,near+.7]){
      solid.tube([s*7.6,F,z],[s*7.6,F+.5,z],.26,0x9b5a3c,8,.33)
      for(let k=0;k<7;k++){const a=k*.9;solid.quad([s*7.6,F+.45,z],[s*7.6+Math.cos(a)*.16,F+.8,z+Math.sin(a)*.16],[s*7.6+Math.cos(a)*.42,F+1.25,z+Math.sin(a)*.42],[s*7.6+Math.cos(a+.4)*.17,F+.85,z+Math.sin(a+.4)*.17],k%2?0x3f7a45:0x58924f)}
    }
  }
  return b
}
export const finishNames=finishes
