// What stands and what is painted at the Bijoy Sarani crossing: lanes, stop
// lines, zebras, planted medians, masts with lamps, the police box with the
// controller, direction boards and the footbridge towards Farmgate. Everything
// is drawn from bijoy-plan.js, in world metres.
import * as T from 'three'
import {Batch} from './streetlife-geometry.js'
import {set as withdrawn} from './bijoy-plots.js'
import {arms,area,boxes,clearance,facing,flood,islands,kerb,masts,medians,order,podium,posts,zebra} from './bijoy-plan.js'

const {atan2,cos,hypot,max,min,PI,sin}=Math
const white=0xe9e7dc,yellow=0xe9b43c,black=0x23262a,steel=0x9ea7aa,dark=0x2b3135,concrete=0xaaa69b,turf=[0x627b3d,0x5d7439,0x687f42,0x5f773b,0x667a44],blue=0x1d4f8c,green=0x17614a
const face='"Noto Sans Bengali Variable","Noto Sans Bengali",sans-serif',latin='"Barlow Condensed","Noto Sans Bengali",sans-serif'

// ---- Paint -----------------------------------------------------------------
// Lanes as the game drives them: [points in the direction of travel, offsets
// of the lines, positive to the left]. 's' is solid, 'd' dashed.
const roads=[
  {way:[[-1111,-690],[-1113,-629],[-1116,-570],[-1112.9,-518]],to:arms.n.stop,lines:{'8.5':'s','5.05':'d','1':'d','-3.2':'s'},arrows:[[7,'l'],[3,'s'],[-1.1,'s']]},
  {way:[[-1127.1,-528],[-1128,-541],[-1127,-583],[-1126,-652],[-1123,-715]],lines:{'5.05':'d','1':'d','-3.2':'s'}},
  {way:[[-1137.6,-528],[-1135,-583],[-1126,-652]],lines:{'7.5':'s'}},
  {way:[[-1105,-234],[-1123,-449]],to:arms.s.stop,lines:{'8.5':'s','5.05':'d','1':'d','-3.1':'s'},arrows:[[7,'l'],[3,'s'],[-1.1,'r']]},
  {way:[[-1109.7,-436],[-1109,-407],[-1090,-209]],lines:{'8.5':'s','5.05':'d','1':'d','-3.1':'s'}},
  {way:[[-1290,-517.3],[-1224,-505],[-1180,-502],[-1126,-503]],to:arms.w.stop,lines:{'4.4':'d','0.9':'d','-2.6':'d','-7.4':'s'},arrows:[[6.1,'s'],[2.6,'s'],[-.9,'r'],[-5,'r']]},
  {way:[[-1248,-516],[-1200,-510],[-1150,-512]],to:arms.w.stop,lines:{'7.5':'s','4.4':'d','0.7':'d'},arrows:[[6,'l'],[2.5,'l']]},
  {way:[[-1160,-478.2],[-1187,-483],[-1290,-501.8]],lines:{'7.5':'s','4.4':'d','0.9':'d','-7.4':'s'}},
  {way:[[-972,-498],[-1063,-487],[-1124,-477]],to:arms.e.stop,lines:{'4.4':'d','0.9':'d','-2.6':'d','-7.4':'s'},arrows:[[2.6,'s'],[-.9,'s'],[-5,'r']]},
  {way:[[-972,-498],[-1063,-487],[-1094,-474]],to:arms.e.stop,lines:{'7.5':'s'},arrows:[[5.6,'l']]},
  {way:[[-1084,-500.8],[-1063,-499],[-987,-508]],lines:{'7.5':'s','4.4':'d','0.9':'d','-7.4':'s'}}
]
function path(points){
  const legs=[];let length=0
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],dx=points[i][0]-x,dz=points[i][1]-z,l=hypot(dx,dz)
    legs.push({x,z,u:dx/l,v:dz/l,l,s:length});length+=l
  }
  // Lines meet in the bends: the offset runs along the mean of both normals.
  const bend=i=>{
    const a=legs[max(0,i-1)],b=legs[min(legs.length-1,i)],nx=a.v+b.v,nz=-a.u-b.u,q=2/(nx*nx+nz*nz)
    return [nx*q,nz*q]
  }
  const joints=points.map((p,i)=>bend(i))
  return {length,at(s,o,y){
    let i=0;while(i<legs.length-1&&s>legs[i].s+legs[i].l)i++
    const g=legs[i],t=(s-g.s)/g.l,k=max(0,min(1,t)),a=joints[i],b=joints[i+1]
    return [g.x+g.u*(s-g.s)+o*(a[0]+(b[0]-a[0])*k),y,g.z+g.v*(s-g.s)+o*(a[1]+(b[1]-a[1])*k)]
  }}
}
const y=.0145
function paint(b){
  const strip=(w,s,e,o,r,col)=>b.quad(w.at(s,o-r,y),w.at(s,o+r,y),w.at(e,o+r,y),w.at(e,o-r,y),col)
  const inside=([x,,z])=>x>area[0]&&x<area[2]&&z>area[1]&&z<area[3]
  for(const r of roads){
    const w=path(r.way),end=r.to?crossing(w,r.to):w.length
    for(const [key,kind] of Object.entries(r.lines)){
      const o=+key,step=kind==='d'?7.2:4
      for(let s=end;s>0;s-=step){
        // Solid for the last stretch before the line: choose your lane by now.
        const near=r.to&&end-s<21,from=max(0,s-(kind==='s'||near?step:3)),m=w.at((s+from)/2,o,0)
        if(!inside(m))continue
        strip(w,from,s-(r.to&&s===end?.6:0),o,kind==='s'?.075:.06,kind==='s'&&o<0?yellow:white)
      }
    }
    for(const [o,kind] of r.arrows||[])for(const back of [11,37])if(end-back>4&&inside(w.at(end-back,o,0)))arrow(b,w,end-back,o,kind)
  }
  for(const id of order){
    const {stop,dir,entry,exit}=arms[id],[p,q]=stop,[u,v]=dir
    b.quad([p[0]-u*.24,y,p[1]-v*.24],[q[0]-u*.24,y,q[1]-v*.24],[q[0]+u*.24,y,q[1]+v*.24],[p[0]+u*.24,y,p[1]+v*.24],white)
    for(const [a,c] of [entry,exit]){
      const l=hypot(c[0]-a[0],c[1]-a[1]),i=(c[0]-a[0])/l,j=(c[1]-a[1])/l,first=id==='e'?.8:1.6
      for(let s=first;s<l-.5;s+=1.02){
        const x=a[0]+i*s,z=a[1]+j*s
        b.quad([x-j*zebra,y,z+i*zebra],[x-j*zebra+i*.52,y,z+i*zebra+j*.52],[x+j*zebra+i*.52,y,z-i*zebra+j*.52],[x+j*zebra,y,z-i*zebra],white)
      }
    }
  }
}
// Metres along a path up to a stop line.
function crossing(w,[p,q]){
  const side=s=>{const [x,,z]=w.at(s,0,0);return (x-p[0])*(q[1]-p[1])-(z-p[1])*(q[0]-p[0])}
  let a=0,b=w.length
  if(side(a)*side(b)>0)return b
  for(let i=0;i<30;i++){const m=(a+b)/2;if(side(a)*side(m)<=0)b=m;else a=m}
  return a
}
// A long flat arrow, read from a car. 'l' left, 's' straight on, 'r' right.
function arrow(b,w,s,o,kind){
  const at=(along,across)=>w.at(s+along,o+across,y),flat=(...p)=>b.quad(...p,white)
  flat(at(-2.2,-.09),at(-2.2,.09),at(kind==='s'?.9:.35,.09),at(kind==='s'?.9:.35,-.09))
  if(kind==='s')flat(at(.8,-.42),at(.8,.42),at(2.4,.02),at(2.4,-.02))
  else{
    const k=kind==='l'?1:-1
    flat(at(.35,-.09*k),at(.95,-.09*k),at(.95,.5*k),at(.55,.5*k))
    flat(at(.1,.45*k),at(1.4,.45*k),at(.78,1.12*k),at(.72,1.12*k))
  }
}

// ---- Medians ---------------------------------------------------------------
export const plants=[]                        // [x, z, kind, scale], see campus-trees.js
function median(b,m,index){
  const long=m.length>2,at=z=>{
    let i=1;while(i<m.length-1&&z>m[i][0])i++
    const [z0,x0,w0]=m[i-1],[z1,x1,w1]=m[i],t=(z-z0)/(z1-z0)
    return [x0+(x1-x0)*t,w0+(w1-w0)*t]
  }
  const from=m[0][0],to=m.at(-1)[0],n=Math.round((to-from)/1.15),step=(to-from)/n,rim=.2
  for(let i=0;i<n;i++){
    const a=from+i*step,c=a+step,[x0,w0]=at(a),[x1,w1]=at(c)
    for(const s of [-1,1]){
      const o0=x0+s*w0,o1=x1+s*w1,i0=o0-s*rim,i1=o1-s*rim,col=(i+index)%2?black:yellow
      b.quad([o0,0,a],[o1,0,c],[o1,kerb,c],[o0,kerb,a],col)
      b.quad([o0,kerb,a],[o1,kerb,c],[i1,kerb,c],[i0,kerb,a],col)
    }
    const l=w0-rim,r=w1-rim,top=long&&i>2&&i<n-3
    b.quad([x0-l,kerb-.02,a],[x0+l,kerb-.02,a],[x1+r,kerb-.02,c],[x1-r,kerb-.02,c],top?turf[(i*7+index)%turf.length]:concrete)
  }
  // The round ends, one sector of a circle each.
  for(const [z,s] of [[from,-1],[to,1]]){
    const [x,w]=at(z)
    for(let i=0;i<8;i++){
      const p=a=>[x+cos(a)*w,z+s*sin(a)*min(w,1.6)],q=a=>[x+cos(a)*(w-rim),z+s*sin(a)*(min(w,1.6)-rim)]
      const [a,c]=[i*PI/8,(i+1)*PI/8],col=i%2?black:yellow,[A,B,C,D]=[p(a),p(c),q(c),q(a)]
      b.quad([A[0],0,A[1]],[B[0],0,B[1]],[B[0],kerb,B[1]],[A[0],kerb,A[1]],col)
      b.quad([A[0],kerb,A[1]],[B[0],kerb,B[1]],[C[0],kerb,C[1]],[D[0],kerb,D[1]],col)
      b.quad([D[0],kerb-.02,D[1]],[C[0],kerb-.02,C[1]],[x,kerb-.02,z],[x,kerb-.02,z],concrete)
    }
    // A bollard with bands warns where the median begins.
    const e=z+s*.5
    b.tube([x,kerb,e],[x,1.05,e],.075,yellow,10,.075,true)
    for(const h of [.45,.8])b.tube([x,h,e],[x,h+.13,e],.08,black,10,.08)
  }
  if(!long)return
  // A railing down the middle: whoever wants to cross does so at the lights.
  const start=from+3.6,stop=to-3.6,posts=Math.round((stop-start)/2.1),gap=(stop-start)/posts
  let last
  for(let i=0;i<=posts;i++){
    const z=start+i*gap,x=at(z)[0]
    if(bridged(x,z)){last=null;continue}
    b.box(x,.62,z,.07,.95,.07,green)
    b.box(x,1.12,z,.1,.05,.1,white)
    if(last){
      for(const h of [.36,.66,.98])b.tube([last[0],h,last[1]],[x,h,z],.02,green,5)
      for(let k=1;k<6;k++){const t=k/6,u=last[0]+(x-last[0])*t,w=last[1]+(z-last[1])*t;b.tube([u,.36,w],[u,.98,w],.011,steel,4)}
    }
    last=[x,z]
  }
  for(let z=start+1,i=0;z<stop;z+=1.55,i++){
    const [x,w]=at(z),s=i%2?1:-1,o=max(.55,w*.55)
    if(bridged(x,z))continue
    if(i%6===3)plants.push([x+s*min(.7,w*.4),z,(i*5+index)%4===1?2:1,.62+.16*sin(i*3.7)])
    else plants.push([x+s*o,z,5,.62+.22*sin(i*2.3)])
  }
}
// The two islands of the cross street: paving where people wait and walk, a
// planted bed with a rim behind it.
function paving(b){
  const at=(m,x)=>{let i=1;while(i<m.length-1&&x>m[i][0])i++;const [x0,a0,c0]=m[i-1],[x1,a1,c1]=m[i],t=(x-x0)/(x1-x0);return [a0+(a1-a0)*t,c0+(c1-c0)*t]}
  const slabs=[0x857b6f,0x81776b,0x8a7f72,0x7f766b]
  for(const [k,m] of islands.entries()){
    const from=m[0][0],to=m.at(-1)[0],n=Math.round((to-from)/1.3),step=(to-from)/n
    for(let i=0;i<n;i++){
      const x0=from+i*step,x1=x0+step,[a0,c0]=at(m,x0),[a1,c1]=at(m,x1),inset=(a,c)=>min(.2,(c-a)/2)
      const p0=inset(a0,c0),p1=inset(a1,c1),bed=!k&&x1< -1162&&x0>-1207
      b.quad([x0,.138,a0+p0],[x0,.138,c0-p0],[x1,.138,c1-p1],[x1,.138,a1+p1],slabs[(i*3+k)%4])
      if(!bed||c0-a0<2.2)continue
      const r=.85,h=.3
      for(const [z0,z1,s] of [[a0+r,a1+r,1],[c0-r,c1-r,-1]]){
        b.quad([x0,.13,z0],[x1,.13,z1],[x1,h,z1],[x0,h,z0],concrete)
        b.quad([x0,h,z0],[x1,h,z1],[x1,h,z1+s*.14],[x0,h,z0+s*.14],0xc9c4b5)
      }
      b.quad([x0,h-.05,a0+r+.14],[x0,h-.05,c0-r-.14],[x1,h-.05,c1-r-.14],[x1,h-.05,a1+r+.14],turf[(i*5)%turf.length])
      if(i%2===0)plants.push([x0,(a0+c0)/2+.9*sin(i*2.1)*min(1,(c0-a0-3)/3),i%8===4?2:5,i%8===4?.74:.7+.2*sin(i*1.7)])
    }
  }
}
// Where a house has made room for the stairs the pavement reaches up to it.
function aprons(b){
  const slabs=[0x857b6f,0x81776b,0x8a7f72,0x7f766b]
  for(const {x,z,fx,fz,w,by} of withdrawn){
    const n=Math.round(w/1.3),at=(u,o)=>[x+fz*u+fx*o,.112,z-fx*u+fz*o]
    for(let i=0;i<n;i++){const p=w*(i/n-.5),q=p+w/n;b.quad(at(p,1.3-by),at(p,2.1),at(q,2.1),at(q,1.3-by),slabs[i%4])}
  }
}
// The middle pillar of the footbridge stands on the median.
const bridged=(x,z)=>Math.abs(z-bridge.z)<1.7

// ---- Lights ----------------------------------------------------------------
export const lamps=[]                         // {arm, x, y, z, yaw, colour} for the runtime
const housing=[.36,1.06,.2]
function head(b,arm,x,h,z){
  const yaw=facing(arm),u=sin(yaw),v=cos(yaw),r=cos(yaw),q=-sin(yaw)   // u,v towards the driver
  const at=(a,up,out)=>[x+a*r+out*u,h+up,z+a*q+out*v]
  const plate=(w,t,l,k,out,col)=>b.quad(at(w,t,out),at(l,t,out),at(l,k,out),at(w,k,out),col)
  // Backboard with a pale rim, then the housing in front of it.
  plate(-.29,-.64,.29,.64,-.03,dark);plate(.29,-.64,-.29,.64,-.035,dark)
  for(const s of [-1,1]){
    plate(s*.29,-.64,s*.265,.64,-.026,white)
    plate(-.29,s*.64,.29,s*.615,-.026,white)
  }
  const [w,t,d]=housing.map((n,i)=>i<2?n/2:n)
  b.quad(at(-w,-t,d),at(w,-t,d),at(w,t,d),at(-w,t,d),black)
  for(const s of [-1,1]){b.quad(at(s*w,-t,0),at(s*w,-t,d),at(s*w,t,d),at(s*w,t,0),black);b.quad(at(-w,s*t,0),at(w,s*t,0),at(w,s*t,d),at(-w,s*t,d),black)}
  for(const [i,colour] of ['red','amber','green'].entries()){
    const up=.34-i*.34
    lamps.push({arm,colour,x:x+u*(d+.012),y:h+up,z:z+v*(d+.012),yaw})
    // A hood over each lamp against the sun.
    for(let k=0;k<6;k++){
      const a=k*PI/6,c=(k+1)*PI/6,o=.15
      b.quad(at(cos(a)*o,up+sin(a)*o,d),at(cos(c)*o,up+sin(c)*o,d),at(cos(c)*o,up+sin(c)*o,d+.2),at(cos(a)*o,up+sin(a)*o,d+.2),dark)
    }
  }
}
function lights(b){
  for(const m of masts){
    const [dx,dz]=arms[m.arm].dir,l=[dz,-dx],top=6.95,end=[m.x+l[0]*m.reach,top+.25,m.z+l[1]*m.reach]
    b.loft(m.x,0,m.z,[[.0,.3,.3],[.42,.3,.3],[.46,.24,.24]],concrete,12)
    b.tube([m.x,.4,m.z],[m.x,top+.45,m.z],.135,steel,12,.1,true)
    for(let i=0;i<4;i++)b.tube([m.x,.5+i*.32,m.z],[m.x,.66+i*.32,m.z],.142,i%2?black:yellow,12,.142)
    b.tube([m.x,top,m.z],end,.085,steel,10,.055,true)
    b.tube([m.x+l[0]*.1,top-1.1,m.z+l[1]*.1],[m.x+l[0]*2.4,top+.05,m.z+l[1]*2.4],.04,steel,8)
    for(const t of [.46,.93]){
      const x=m.x+l[0]*m.reach*t,z=m.z+l[1]*m.reach*t,h=top+.25*t
      b.tube([x,h,z],[x,h-.16,z],.03,dark,6)
      head(b,m.arm,x,h-.72,z)
    }
    head(b,m.arm,m.x-dx*.16,3.25,m.z-dz*.16)
    // Two cameras look along the lanes, over a small white box.
    const cx=m.x+l[0]*m.reach*.7,cz=m.z+l[1]*m.reach*.7,ch=top+.36
    b.tube([cx,ch-.15,cz],[cx,ch+.1,cz],.03,steel,6)
    b.tube([cx+dx*.16,ch+.16,cz+dz*.16],[cx-dx*.24,ch+.1,cz-dz*.24],.07,white,10,.06,true)
    b.oval(m.x+l[0]*m.reach*.25,top-.1,m.z+l[1]*m.reach*.25,.1,.1,.1,white,10)
  }
  for(const p of posts){
    const [dx,dz]=arms[p.arm].dir
    b.tube([p.x,0,p.z],[p.x,3.5,p.z],.07,steel,10,.06,true)
    b.loft(p.x,0,p.z,[[.12,.16,.16],[.24,.16,.16],[.26,.08,.08]],concrete,10)
    head(b,p.arm,p.x-dx*.1,2.85,p.z-dz*.1)
  }
}

function mast(b){
  const {x,z,h}=flood
  b.loft(x,0,z,[[.1,.55,.55],[.5,.55,.55],[.54,.34,.34]],concrete,14)
  b.tube([x,.5,z],[x,h,z],.24,steel,12,.11,true)
  for(let i=0;i<5;i++)b.tube([x,.7+i*.3,z],[x,.85+i*.3,z],.246,i%2?black:yellow,12,.246)
  b.tube([x,h-.1,z],[x,h+.12,z],.95,dark,16,.95,true)
  for(let i=0;i<8;i++){
    const a=i*PI/4,u=cos(a),v=sin(a),c=[x+u*1.05,h-.1,z+v*1.05]
    b.box(c[0],c[1],c[2],.46,.2,.46,dark)
    b.box(c[0]+u*.05,c[1]-.12,c[2]+v*.05,.36,.03,.36,0xf5ecd0)
  }
}

// ---- Police box, controller, podium ----------------------------------------
export const plates=[]                        // [tile, x, y, z, yaw, width, height]
function kiosk(b,k){
  const u=cos(k.yaw),v=-sin(k.yaw),at=(a,h,c)=>[k.x+a*u-c*v,h,k.z+a*v+c*u]  // +c is the open side
  const block=(a,h,c,w,t,d,col)=>{
    const p=(i,j,l)=>at(a+i*w/2,h+j*t/2,c+l*d/2)
    for(const s of [-1,1]){
      b.quad(p(s,-1,-1),p(s,-1,1),p(s,1,1),p(s,1,-1),col);b.quad(p(-1,s,-1),p(1,s,-1),p(1,s,1),p(-1,s,1),col);b.quad(p(-1,-1,s),p(1,-1,s),p(1,1,s),p(-1,1,s),col)
    }
  }
  const s=1.08,glass=0x4b6470
  block(0,.09,0,2.4,.18,2.4,concrete)
  block(0,.62,0,2.16,.9,2.16,blue)
  block(0,1.1,0,2.18,.07,2.18,white)
  for(const i of [-1,1])for(const j of [-1,1])block(i*(s-.06),1.65,j*(s-.06),.12,1.1,.12,white)
  for(const i of [-1,1]){block(i*(s-.03),1.62,0,.02,1.0,1.94,glass);block(i*(s-.02),1.62,0,.05,1.0,.06,white)}
  block(0,1.62,-s+.03,1.94,1.0,.02,glass)
  // The open side has a counter window and the door stands beside it.
  block(-.45,1.62,s-.03,1,1.0,.02,glass);block(.58,1.2,s-.0,.8,2,.05,0xd8dedc);block(.88,1.2,s+.04,.05,.12,.05,steel)
  block(0,2.36,0,2.2,.42,2.2,white);block(0,2.62,0,2.6,.1,2.6,blue)
  for(const [a,c,turn] of [[0,1.12,0],[0,-1.12,PI]]){const [x,h,z]=at(a,2.36,c);plates.push(['police',x,h,z,k.yaw+turn,2.1,.4])}
  b.tube(at(.8,2.6,-.8),at(.8,3.7,-.8),.02,steel,6)
  if(k.id!=='control')return
  // The signal controller: a green cabinet with four buttons.
  block(-1.62,.72,.55,.42,1.15,.62,0x3d6f5a);block(-1.62,1.32,.55,.48,.05,.68,0x2f5747)
  block(-1.62,.98,.87,.32,.42,.02,0xdfe3df)
  for(const [i,col] of [0xc23a2c,0xd8a02a,0x2e8b57,0x2e8b57].entries())block(-1.72+(i%2)*.2,1.07-(i>1)*.17,.89,.08,.08,.04,col)
}
function stand(b){
  const {x,z,r,h}=podium
  for(let i=0;i<16;i++){
    const a=i*PI/8,c=(i+1)*PI/8,p=(t,y,q=r)=>[x+cos(t)*q,y,z+sin(t)*q]
    b.quad(p(a,0),p(c,0),p(c,h),p(a,h),i%2?black:yellow)
    b.quad(p(a,h),p(c,h),[x,h,z],[x,h,z],concrete)
  }
  // A large umbrella against sun and rain, a little behind the officer.
  const px=x-.95,pz=z+.6,top=2.75
  b.tube([px,h,pz],[px,top+.12,pz],.026,steel,8)
  for(let i=0;i<8;i++){
    const a=i*PI/4,c=(i+1)*PI/4,p=(t,q,y)=>[px+cos(t)*q,y,pz+sin(t)*q],col=i%2?0xf0efe8:blue
    b.quad(p(a,1.35,top-.42),p(c,1.35,top-.42),p(c,.7,top-.08),p(a,.7,top-.08),col)
    b.quad(p(a,.7,top-.08),p(c,.7,top-.08),[px,top+.05,pz],[px,top+.05,pz],col)
    b.quad(p(a,1.35,top-.42),p(c,1.35,top-.42),p(c,1.35,top-.56),p(a,1.35,top-.56),col)
  }
}

// ---- Boards ----------------------------------------------------------------
// Direction boards some way before the line: a post at the left kerb, clear of
// the shops behind the pavement, and the plate on two arms over the lane, so
// high that every bus passes below. `x` and `z` are the middle of the plate. A
// small sign leads people on foot to the metro.
export const boards=[
  {tile:'n',x:-1108.1,z:-579.79,post:[-1106.14,-579.91],yaw:facing('n')},{tile:'s',x:-1125.65,z:-392.3,post:[-1127.62,-392.13],yaw:facing('s')},
  {tile:'w',x:-1215.93,z:-518.43,post:[-1215.97,-520.4],yaw:facing('w')},{tile:'e',x:-1050.56,z:-482.08,post:[-1050.24,-480.14],yaw:facing('e')}]
export const plate={w:3.04,h:1.9,y:clearance+1}
export const metroSigns=[{x:-1176,z:-468.4,yaw:2.75,tile:'metroR'},{x:-1158.6,z:-521.9,yaw:0,tile:'metroL'}]
const tiles={n:[0,0,512,320],s:[512,0,512,320],w:[0,320,512,320],e:[512,320,512,320],police:[0,640,512,98],metroL:[512,640,512,150],metroR:[512,800,512,150],noright:[0,740,150,150],camera:[160,740,340,150]}
function signs(b){
  for(const s of boards){
    const u=cos(s.yaw),v=-sin(s.yaw),{w,h,y}=plate,[x,z]=s.post,at=(o,up,k)=>[s.x+u*o+sin(s.yaw)*k,y+up,s.z+v*o+cos(s.yaw)*k]
    b.tube([x,0,z],[x,y+h/2+.15,z],.11,steel,10,.085,true);b.tube([x,0,z],[x,.42,z],.17,concrete,10,.15,true)
    for(const up of [-.55,.6])b.tube([x,y+up,z],at(w/2-.1,up,0),.05,steel,8,.05,true)
    // Bare metal on the back, for those who drive the other way.
    b.quad(at(w/2,-h/2,.055),at(-w/2,-h/2,.055),at(-w/2,h/2,.055),at(w/2,h/2,.055),0x8b9396)
    plates.push([s.tile,...at(0,0,.07),s.yaw,w,h])
  }
  for(const s of metroSigns){
    b.tube([s.x,0,s.z],[s.x,2.75,s.z],.045,steel,8,.045,true)
    plates.push([s.tile,s.x+sin(s.yaw)*.05,2.45,s.z+cos(s.yaw)*.05,s.yaw,1.75,.52])
  }
  const n=masts[0],[dx,dz]=arms.n.dir,yaw=facing('n')
  plates.push(['noright',n.x-dx*.18,4.4,n.z-dz*.18,yaw,.8,.8])
  for(const m of masts){const [ex,ez]=arms[m.arm].dir;plates.push(['camera',m.x-ex*.17,2.25,m.z-ez*.17,facing(m.arm),.75,.33])}
}
function draw(){
  const c=document.createElement('canvas');c.width=1024;c.height=960
  const g=c.getContext('2d')
  const board=(key,col=`#125a45`)=>{const [x,y,w,h]=tiles[key];g.save();g.translate(x,y);g.fillStyle=col;g.fillRect(0,0,w,h);return [w,h]}
  const text=(s,x,y,size,font=face,col='#fff',align='left',wide=999)=>{g.fillStyle=col;g.textAlign=align;g.textBaseline='middle';g.font=`700 ${size}px ${font}`;g.fillText(s,x,y,wide)}
  const pointer=(x,y,turn,col='#fff')=>{
    g.save();g.translate(x,y);g.rotate(turn);g.fillStyle=col
    g.beginPath();g.moveTo(0,-27);g.lineTo(22,-1);g.lineTo(8,-1);g.lineTo(8,27);g.lineTo(-8,27);g.lineTo(-8,-1);g.lineTo(-22,-1);g.closePath();g.fill();g.restore()
  }
  const rows={
    n:[[0,'ফার্মগেট','Farmgate'],[-PI/2,'তেজগাঁও','Tejgaon'],[null,'ডানে মোড় নিষেধ','No right turn']],
    s:[[0,'জাহাঙ্গীর গেট','Jahangir Gate'],[-PI/2,'বিজয় সরণি · আগারগাঁও','Bijoy Sarani · Agargaon'],[PI/2,'তেজগাঁও','Tejgaon']],
    w:[[0,'তেজগাঁও','Tejgaon'],[-PI/2,'জাহাঙ্গীর গেট · মহাখালী','Jahangir Gate · Mohakhali'],[PI/2,'ফার্মগেট','Farmgate']],
    e:[[0,'বিজয় সরণি · আগারগাঁও','Bijoy Sarani · Agargaon'],[-PI/2,'ফার্মগেট','Farmgate'],[PI/2,'জাহাঙ্গীর গেট','Jahangir Gate']]}
  for(const [key,list] of Object.entries(rows)){
    const [w,h]=board(key)
    g.strokeStyle='#fff';g.lineWidth=5;g.strokeRect(9,9,w-18,h-18)
    list.forEach(([turn,bn,en],i)=>{
      const y=62+i*98
      if(i){g.fillStyle='#ffffff66';g.fillRect(26,y-49,w-52,2)}
      if(turn===null){g.fillStyle='#b3261e';g.fillRect(14,y-46,w-28,94);forbidden(62,y,34)}
      else pointer(62,y,turn)
      text(bn,118,y-14,39,face,'#fff','left',w-140);text(en,118,y+25,29,latin,'#ffffffd0','left',w-140)
    })
    g.restore()
  }
  function forbidden(x,y,r){
    g.save();g.translate(x,y)
    g.fillStyle='#fff';g.beginPath();g.arc(0,0,r,0,7);g.fill();g.strokeStyle='#c9271d';g.lineWidth=r*.2;g.beginPath();g.arc(0,0,r*.88,0,7);g.stroke()
    g.strokeStyle='#1c1c1c';g.lineWidth=r*.17;g.beginPath();g.moveTo(-r*.28,r*.55);g.lineTo(-r*.28,-r*.05);g.quadraticCurveTo(-r*.28,-r*.3,0,-r*.3);g.lineTo(r*.18,-r*.3);g.stroke()
    g.fillStyle='#1c1c1c';g.beginPath();g.moveTo(r*.5,-r*.3);g.lineTo(r*.12,-r*.6);g.lineTo(r*.12,0);g.fill()
    g.strokeStyle='#c9271d';g.lineWidth=r*.16;g.beginPath();g.moveTo(-r*.58,-r*.6);g.lineTo(r*.58,r*.6);g.stroke();g.restore()
  }
  board('police','#f3f4f0');text('ট্রাফিক পুলিশ বক্স',256,34,42,face,'#1d4f8c','center');text('TRAFFIC POLICE BOX  ·  BIJOY SARANI',256,76,25,latin,'#1d4f8c','center');g.restore()
  for(const s of [-1,1]){
    board(s<0?'metroL':'metroR','#0f6a51');pointer(s<0?54:458,74,s*PI/2)
    const x=s<0?104:408,side=s<0?'left':'right'
    text('মেট্রো স্টেশন',x,48,44,face,'#fff',side);text('Bijoy Sarani metro · 640 m',x,104,33,latin,'#fff',side);g.restore()
  }
  g.save();g.translate(75,815);forbidden(0,0,70);g.restore()
  board('camera','#f2c230');text('ক্যামেরা চালু',170,46,44,face,'#1b1b1b','center');text('CAMERA IN USE',170,106,38,latin,'#1b1b1b','center');g.restore()
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  return map
}
function plateMesh(map){
  const xyz=[],uv=[],index=[]
  for(const [tile,x,h,z,yaw,w,t] of plates){
    const [a,b,c,d]=tiles[tile],r=[cos(yaw)*w/2,-sin(yaw)*w/2],k=xyz.length/3
    const u=[a/1024,(a+c)/1024],v=[1-b/960,1-(b+d)/960]
    for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]){xyz.push(x+r[0]*i,h+j*t/2,z+r[1]*i);uv.push(u[(i+1)/2],v[(1-j)/2])}
    index.push(k,k+1,k+2,k,k+2,k+3)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index);g.computeVertexNormals()
  return new T.Mesh(g,new T.MeshLambertMaterial({map,side:T.DoubleSide,transparent:true,alphaTest:.5}))
}

// ---- Footbridge ------------------------------------------------------------
// Mapped as a deck with stairs both ways on either pavement. The roads of the
// game are wider than the real ones, so the deck is longer: 33.8 instead of 24 m.
export const bridge={z:-359.4,w:2.2,deck:5.95,from:-1126.9,to:-1093.1,stair:1.8,run:13.6,pier:-1109.9}
export function bridgeHeight(x,z,before=0){
  const {deck,from,to,stair,run,w}=bridge,dz=Math.abs(z-bridge.z)
  if(x<from-.05||x>to+.05||dz>run+w/2+.4)return undefined
  const onStair=x<from+stair||x>to-stair
  if(dz<=w/2)return onStair||before>deck-1.2?before>deck-1.4?deck:undefined:undefined
  if(!onStair)return undefined
  const h=deck*(1-(dz-w/2)/run)
  return h<=.14?undefined:Math.abs(h-before)<.75?h:undefined
}
// Under the lower steps nobody can walk.
export function bridgeSolid(x,z,before=0){
  const {deck,from,to,stair,run,w,pier}=bridge,dz=Math.abs(z-bridge.z)
  if(hypot(x-pier,z-bridge.z)<.62&&before<deck-1)return true
  if(x<from-.3||x>to+.3||dz>run+w/2+.3)return false
  const left=x<from+stair+.3,right=x>to-stair-.3
  if(before>deck-1.2&&dz<=w/2+.3)return dz>w/2-.24&&!(left||right)||x<from+.22||x>to-.22
  if(!left&&!right||dz<=w/2)return false
  const h=deck*(1-(dz-w/2)/run)
  if(Math.abs(h-before)<.75)return left?x<from+.22||x>from+stair-.22:x>to-.22||x<to-stair+.22
  return h<2.1&&h>.14                          // the stair is in the way, not above
}
function footbridge(b){
  const {deck,from,to,stair,run,w,z,pier}=bridge,rail=0x3f7f93
  b.box((from+to)/2,deck-.09,z,to-from,.18,w,concrete)
  for(const s of [-1,1]){
    b.box((from+to)/2,deck-.36,z+s*(w/2-.12),to-from,.42,.16,rail)
    const inner=[from+stair+.1,to-stair-.1],n=22
    for(let i=0;i<=n;i++){const x=inner[0]+(inner[1]-inner[0])*i/n;b.tube([x,deck,z+s*(w/2-.08)],[x,deck+1.12,z+s*(w/2-.08)],.025,rail,6)}
    for(const h of [.38,.75,1.12])b.tube([inner[0],deck+h,z+s*(w/2-.08)],[inner[1],deck+h,z+s*(w/2-.08)],.028,rail,6)
  }
  b.loft(pier,0,z,[[0,.62,.62],[.5,.62,.62],[.56,.4,.4],[deck-.9,.4,.4],[deck-.45,.5,1]],concrete,14)
  for(const side of [from,to-stair])for(const s of [-1,1]){
    const steps=34,x=side+stair/2
    for(let i=0;i<steps;i++){
      const h=deck*(1-i/steps),a=z+s*(w/2+run*i/steps),c=run/steps
      b.box(x,h-.045,a+s*c/2,stair-.12,.09,c+.05,i%2?0xb4afa3:concrete)
    }
    for(const o of [.05,stair-.05]){
      const at=t=>[side+o,deck*(1-t),z+s*(w/2+run*t)],lift=(p,h)=>[p[0],p[1]+h,p[2]]
      b.quad(lift(at(0),-.34),lift(at(1),-.1),lift(at(1),.06),lift(at(0),.06),rail)
      for(let i=0;i<=8;i++){const p=at(i/8);b.tube(p,lift(p,1.02),.024,rail,6)}
      for(const h of [.52,1.02])b.tube(lift(at(0),h),lift(at(1),h),.027,rail,6)
    }
    for(const t of [.02,.5]){
      const h=deck*(1-t)-.3,p=z+s*(w/2+run*t)
      if(h>1)b.tube([x,0,p],[x,h,p],.13,concrete,10)
    }
  }
}

// Everything in one go, in a few steps so the game can spread the work.
export function* buildStreet(materials){
  plants.length=lamps.length=plates.length=0
  const group=new T.Group();group.name='Bijoy Sarani crossing'
  const flat=new Batch();paint(flat);yield
  const marks=new T.Mesh(flat.geometry(),materials.paint);marks.name='Road paint';marks.renderOrder=1;marks.receiveShadow=true;group.add(marks);yield
  const b=new Batch()
  medians.forEach((m,i)=>median(b,m,i));paving(b);aprons(b);yield
  lights(b);mast(b);yield
  for(const k of boxes)kiosk(b,k)
  stand(b);signs(b);yield
  const solid=b.mesh(materials.solid);solid.name='Crossing';group.add(solid);yield
  const f=new Batch();footbridge(f)
  const over=f.mesh(materials.solid);over.name='Footbridge';group.add(over);yield
  const signsMesh=plateMesh(materials.signs??=draw());signsMesh.name='Signs';group.add(signsMesh)
  return group
}
