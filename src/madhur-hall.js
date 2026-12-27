// The yellow hall that Dhaka University calls Modhur Canteen, drawn from the
// measures in madhur-plan.js. The old counter spot, the two benches, the host
// and the people who talk stay where other systems expect them.
import * as plan from './madhur-plan.js'

const {PI,sin,cos,max}=Math,sides=[-1,1]
const {F}=plan
const yellow=0xe3b048,light=0xf0cd7e,cream=0xf3ecd9,green=0x1f6b4a,leaf=0x2f8a5f,iron=0x35433f,red=0xb3302a,white=0xf4f0e4,
  stone=0xb9ae98,slab=0xa49a86,tile=0xb1b1a8,wood=0x7a4a2c,brown=0x8a5633,dark=0x3a2a20,marble=0x2c2f31,steel=0xb4bab8,tin=0x3e7f63,lamp=0xfff1cc,
  pave=0xa7604c,grey=0x9b978c,earth=0x8d8265,grass=0x708247

function chair(b,c,y=F){
  b.with(c.u,y,c.v,c.yaw,()=>{
    if(c.kind==='plastic'){
      const col=[0x2866a8,0xc03a2e,0x2f8a5f][(c.table+c.i)%3]
      // As deep as a real one: a scarf hangs down between back and chair.
      b.box(0,.41,.04,.42,.035,.49,col,'plain');b.box(0,.45,.3,.4,.24,.028,col,'plain');b.box(0,.68,.318,.41,.18,.028,col,'plain')
      for(const s of sides){for(const z of [-.17,.25])b.box(s*.18,0,z,.035,.42,.035,col,'plain');b.box(s*.2,.6,.06,.04,.03,.48,col,'plain')}
      return
    }
    // Bent steel tube with a brown board to sit on and one for the back.
    b.box(0,.42,.03,.4,.025,.44,brown,'wood');b.box(0,.68,.3,.38,.17,.022,brown,'wood')
    for(const s of sides){b.box(s*.19,0,-.17,.024,.42,.024,steel,'metal');b.box(s*.19,0,.29,.024,.86,.024,steel,'metal');b.box(s*.19,.02,.06,.022,.022,.46,steel,'metal')}
  })
}
function table(b,t){
  const h=.74
  b.solid(t.u,F+h-.04,t.v,t.size,.045,t.size,leaf,'plain');b.block(t.u,F,t.v,t.size-.12,h-.05,t.size-.12)
  b.box(t.u,F+h-.075,t.v,t.size-.06,.035,t.size-.06,green,'metal')
  for(const s of sides)for(const k of sides)b.box(t.u+s*(t.size/2-.05),F,t.v+k*(t.size/2-.05),.035,h-.05,.035,green,'metal')
}
// A round moulding: two legs and a half circle of short rods. The kit's own
// arch is made of triangles, which stay dark beside plaster in the shade.
function ring(b,x,y,z,w,h,r,col,n=12){
  const R=w/2,low=h-R
  if(low>0)for(const s of sides)b.box(x+s*R,y,z,r*2,low,r*2,col)
  const p=i=>[x+R*cos(i*PI/n),y+low+R*sin(i*PI/n),z]
  for(let i=0;i<n;i++)b.beam(...p(i),...p(i+1),r,col)
}
// A bay of the arcade seen from outside. +Z looks away from the wall.
function bay(b,u,v,yaw,w,kind){
  b.with(u,0,v,yaw,()=>{
    const aw=w-.86,ah=2.95
    ring(b,0,F+.02,.05,aw+.16,ah+.1,.075,light)
    // Paired pilasters with a plain cap and foot between two arches.
    for(const s of sides){
      b.box(s*(w/2-.11),0,.07,.17,3.62,.15,light);b.box(s*(w/2-.11),0,.09,.21,F+.16,.2,yellow);b.box(s*(w/2-.11),3.42,.09,.23,.14,.21,light)
    }
    // Small vents high in the wall.
    for(const s of [-.42,0,.42])b.box(s,3.52,.03,.24,.24,.04,dark,'plain')
    if(kind==='window'){
      const ww=aw-.5,y=F+.92,h=1.35
      b.box(0,y,.03,ww,h,.03,0x24312d,'glass');b.box(0,y-.09,.1,ww+.24,.08,.2,stone,'stone')
      for(const s of sides){b.box(s*ww/2,y,.07,.07,h,.07,green,'wood');b.box(s*(ww/2+.2),y+.02,.16,.42,h-.06,.03,leaf,'wood',-s*.55)}
      for(const s of [0,1])b.box(0,y+s*h-.03,.07,ww+.06,.07,.07,green,'wood')
      for(let i=1;i<9;i++)b.box(-ww/2+i*ww/9,y,.08,.016,h,.016,iron,'metal')
      for(const k of [.3,.6])b.box(0,y+h*k,.08,ww,.018,.018,iron,'metal')
    }
  })
}
function wall(b,along,at,from,to,holes,t,top){
  const put=(p,q,low,high)=>{if(q-p<.02||high<.02)return;const m=(p+q)/2;along==='u'?b.solid(m,low,at,q-p,high,t,yellow):b.solid(at,low,m,t,high,q-p,yellow)}
  let a=from
  for(const o of [...holes].sort((p,q)=>p.at-q.at)){put(a,o.at-o.w/2,0,top);put(o.at-o.w/2,o.at+o.w/2,F+o.h,top-F-o.h);a=o.at+o.w/2}
  put(a,to,0,top)
}
function openDoor(b,u,v,yaw,w,h){
  b.with(u,F,v,yaw,()=>{
    for(const s of sides){
      b.box(s*w/2,0,0,.09,h,.34,green,'wood')
      b.box(s*(w/2+.02),.03,-.36,.05,h-.12,w*.44,leaf,'wood')
      for(const y of [.3,1.2])b.box(s*(w/2-.02),y,-.36,.02,.62,w*.3,green,'wood')
    }
    b.box(0,h-.09,0,w+.06,.09,.34,green,'wood')
    for(let i=0;i<7;i++)b.box(-w/2+(i+.5)*w/7,h,0,.018,.44,.02,iron,'metal')
  })
}
function fan(b,u,v,a){
  const y=plan.hall.ceiling
  b.cyl(u,y-1.05,v,.013,1.05,white,.013,6,'metal');b.cyl(u,y-1.15,v,.1,.11,white,.08,10,'metal')
  for(let i=0;i<3;i++){const t=a+i*2.0944;b.box(u+sin(t)*.42,y-1.12,v+cos(t)*.42,.13,.012,.66,0xe9e7dc,'metal',t)}
}

function roof(b){
  // Hipped corrugated iron, repainted green, on a deep eave.
  const e=.72,[u0,u1]=[plan.hall.u[0]-e,plan.hall.u[1]+e],[v0,v1]=[plan.hall.v[0]-e,plan.hall.v[1]+e],y=4.72,t=6.6,k=5
  const A=[u0,y,v0],B=[u1,y,v0],C=[u1,y,v1],D=[u0,y,v1],P=[0,t,v0+k],Q=[0,t,v1-k]
  b.tri(D,C,Q,tin);b.tri(B,A,P,tin);b.tri(A,D,Q,tin);b.tri(A,Q,P,tin);b.tri(C,B,P,tin);b.tri(C,P,Q,tin)
  b.box(0,4.56,(v0+v1)/2,u1-u0-.1,.14,v1-v0-.1,white)
  b.beam(...P,...Q,.07,0x2f6a52)
  for(const [p,q] of [[A,P],[B,P],[C,Q],[D,Q]])b.beam(...p,...q,.06,0x2f6a52)
  if(b.distant)return
  const n=34
  for(const s of sides)for(let i=1;i<n;i++){
    const v=v0+i*(v1-v0)/n,in0=Math.min(1,(v-v0)/k),in1=Math.min(1,(v1-v)/k),m=Math.min(in0,in1)
    b.beam(s*u1,y+.02,v,s*u1*(1-m),y+(t-y)*m+.02,v,.02,i%5?0x46896c:0x376f57)
  }
  for(const s of sides){const z=s>0?v1:v0;for(let i=1;i<18;i++){const u=u0+i*(u1-u0)/18,m=1-Math.abs(u)/u1;b.beam(u,y+.02,z,u,y+(t-y)*m+.02,z-s*k*m,.02,i%4?0x46896c:0x376f57)}}
}

function outerWalls(b){
  const {u:[u0,u1],v:[v0,v1]}=plan.hall,mid=(v0+v1)/2,len=v1-v0
  const south=plan.southDoors.map(k=>({at:plan.bays[k],w:1.2,h:2.35}))
  wall(b,'v',u1-.15,v0,v1,south,.3,4.6);wall(b,'v',u0+.15,v0,v1,[],.3,4.6)
  wall(b,'u',v1-.15,u0,u1,[{at:0,w:1.55,h:2.5}],.3,4.6);wall(b,'u',v0+.15,u0,u1,[],.3,4.6)
  for(const [k,v] of plan.bays.entries()){
    bay(b,u1,v,PI/2,2.83,plan.southDoors.includes(k)?'door':'window');bay(b,u0,v,-PI/2,2.83,'window')
  }
  for(const u of [-3.1,3.1])bay(b,u,v1,0,3.1,'window')
  bay(b,0,v1,0,3.1,'door');for(const u of [-3.1,0,3.1])bay(b,u,v0,PI,3.1,'blind')
  for(const y of [4.36,4.48]){b.box(0,y,mid,u1-u0+.3+(y-4.36),.1,len+.3+(y-4.36),light)}
  for(const s of south)openDoor(b,u1-.15,s.at,PI/2,s.w,s.h)
  openDoor(b,0,v1-.15,0,1.55,2.5)
  // Four white steps, and the sign above them.
  b.stairs(0,0,v1+.62,2.5,F,1.24,white)
  for(const s of sides){b.solid(s*1.42,0,v1+.55,.26,F+.12,1.1,yellow);b.box(s*1.42,F+.12,v1+.55,.32,.06,1.16,white)}
  b.box(0,3.28,v1+.17,3.5,1.04,.07,0x6d2f22,'wood')
  b.sign(0,3.94,v1+.22,3.3,.33,'মধুদার স্মৃতি স্মরণে',0xf3e7c4,0x7a231b)
  b.sign(0,3.53,v1+.22,3.3,.41,'মধুর রেস্তোরাঁ',0xf3e7c4,0x1a4a37)
  b.sign(0,3.33,v1+.22,3.3,.2,'ঢাকা বিশ্ববিদ্যালয় কেন্দ্রীয় ছাত্র সংসদ',0xf3e7c4,0x3a3328)
  b.sign(u1+.16,3.82,plan.bays[3],3.1,.42,'মধুর ক্যান্টিন',0xf3e7c4,0x7a231b,PI/2)
  // Old paper on the west wall and between the windows, faded and torn.
  for(let i=0;i<11;i++){
    const s=i%2?1:-1,u=s*(1.62+.17*(i%4)),y=F+.95+.31*Math.floor(i/4)
    b.box(u,y,v1+.022,.23,.31,.006,[white,0xefdcae,0xd8e2d8,0xe9c9bd][i%4],'plain')
  }
}

function terrace(b){
  const {u:[a,c],v:[v0,v1]}=plan.terrace,w=c-a
  b.box((a+c)/2,0,(v0+v1)/2,w,F-.05,v1-v0,slab,'stone');b.floor((a+c)/2,F,(v0+v1)/2,w,v1-v0)
  for(let i=0;i<14;i++)for(let j=0;j<3;j++)b.box(a+(j+.5)*w/3,F-.05,v0+(i+.5)*(v1-v0)/14,w/3-.016,.05,(v1-v0)/14-.016,[stone,0xc4baa6,0xaea38d,0xb5a993][(i*5+j*3)%4],'stone')
  for(const k of plan.southDoors)b.stairs(c+.42,0,plan.bays[k],2.1,F,.84,stone,PI/2)
  // The bust of Madhusudan Dey on its column, with a garland. A likeness is
  // not attempted: this is a quiet stand-in for the work of 1995.
  const {u,v}=plan.bust
  b.with(u,F,v,PI/2,()=>{
    b.block(0,0,0,.46,1.9,.46)
    b.cyl(0,0,0,.27,.09,0xd9d5c8,.27,16);b.cyl(0,.09,0,.19,.96,0xe4e0d4,.18,16);b.cyl(0,1.05,0,.25,.07,0xd9d5c8,.25,16)
    const clay=0xb3b0a5,hair=0x97948a
    // Chest and shoulders cut off above the elbow, neck, head and ears.
    b.cyl(0,1.12,0,.13,.13,clay,.185,14);b.ball(0,1.17,0,.24,.088,.118,clay);b.ball(0,1.13,.05,.15,.1,.09,clay)
    b.cyl(0,1.31,.004,.062,.12,clay,.054,12);b.ball(0,1.385,.018,.079,.118,.098,clay);b.ball(0,1.372,.05,.056,.062,.06,clay)
    b.ball(0,1.47,-.018,.086,.066,.1,hair);b.ball(0,1.42,-.05,.081,.075,.07,hair)
    b.beam(0,1.525,.108,0,1.482,.13,.012,clay);b.box(0,1.545,.1,.1,.01,.02,hair);b.box(0,1.452,.108,.05,.008,.016,hair)
    for(const s of sides){b.ball(s*.08,1.475,.01,.011,.026,.018,clay);b.beam(s*.13,1.3,.06,s*.03,1.2,.135,.013,hair)}
    for(let i=0;i<22;i++){const a=i*PI/11;b.ball(.15*sin(a),1.29-.13*max(0,cos(a))+(cos(a)<0?.05:0),.02+.135*cos(a),.019,.019,.019,i%3?0xf0a11d:0xe2641c)}
    b.box(0,.42,.2,.3,.2,.02,0x26282a,'stone')
  })
  b.sign(u+.215,F+.44,v,.27,.15,'মধুসূদন দে',0x26282a,0xe9dfc0,PI/2)
}

function pavilion(b,{u,v},seed){
  const r=plan.radius
  b.cyl(u,0,v,r+.4,.28,stone,r+.4,24,'stone');b.cyl(u,.28,v,r,5.1,cream,r,24)
  for(const [y,k,h] of [[.28,.09,.3],[4.55,.1,.12],[5.1,.22,.18],[5.28,.3,.12],[5.4,.12,.5]])b.cyl(u,y,v,r+k,h,y>5?0xe8dfc8:0xeee6d2,r+k,24)
  for(let i=0;i<4;i++)b.block(u,0,v,2*(r+.1),5,2*r*.41,i*PI/4)
  if(b.distant)return
  for(let i=0;i<8;i++){
    const a=i*PI/4+seed,x=u+sin(a)*r,z=v+cos(a)*r
    b.with(x,0,z,a,()=>{
      // Pointed green windows between pairs of thin half columns.
      b.box(0,1.15,.0,1.02,1.75,.12,0xf6f0df);b.box(0,1.22,.05,.86,1.6,.06,0x20302a,'glass')
      const p=[[-.46,2.82,.08],[.46,2.82,.08],[0,3.5,.08]];b.tri(...p,green);for(const s of sides)b.beam(s*.52,2.8,.07,0,3.62,.07,.045,0xf6f0df)
      for(const s of sides){b.box(s*.24,1.22,.09,.4,1.56,.04,leaf,'wood');b.box(s*.24,1.4,.115,.28,.5,.012,green,'wood');b.box(s*.24,2.05,.115,.28,.5,.012,green,'wood')}
      b.box(0,1.04,.09,1.16,.1,.18,0xe8dfc8,'stone')
      for(const s of sides)for(const k of [0,.2]){const w=s*(.86+k);b.cyl(w,.58,-.1+.02*k,.07,3.05,0xf6f0df,.062,8);b.box(w,3.62,-.08,.19,.12,.2,0xe8dfc8)}
      ring(b,0,3.68,.02,1.9,.95,.055,0xf6f0df,10)
      for(let j=-3;j<=3;j++){b.box(j*.3,4.72,-.03+.004*j*j,.15,.2,.1,0xcdbf9d);b.tri([j*.3-.075,4.92,.03],[j*.3+.075,4.92,.03],[j*.3,5.02,.03],0xcdbf9d)}
    })
  }
}

function inside(b){
  const {u:[u0,u1],v:[v0,v1],ceiling}=plan.hall,mid=(v0+v1)/2
  b.box(0,F-.05,mid,u1-u0-.5,.05,v1-v0-.5,tile,'tile');b.floor(0,F,mid,u1-u0-.1,v1-v0-.1)
  b.room(0,F,mid,u1-u0-.4,ceiling-F,v1-v0-.4,2.8,.86)
  // Green boards overhead, and the red disc that fills the middle of them.
  b.box(0,ceiling,mid,u1-u0-.5,.06,v1-v0-.5,0x2f7d5b,'plain')
  for(let i=1;i<15;i++)b.box(0,ceiling-.012,v0+i*(v1-v0)/15,u1-u0-.6,.014,.035,0x1b4f38,'plain')
  b.cyl(0,ceiling-.035,-1.2,2.05,.03,0xb92d27,2.05,32,'plain')
  for(let i=0;i<5;i++)for(const s of [-3.3,-1.1,1.1,3.3])b.cyl(s,ceiling-.05,6.4-i*2.9,.11,.03,lamp,.11,12,'light')
  for(const [i,v] of [5.1,2.2,-3.6].entries())for(const s of sides)fan(b,s*2.2,v,i+s)
  // Cream arches on the inner faces of the long walls.
  for(const s of sides)for(const [k,v] of plan.bays.entries()){
    if(k>5)continue
    const door=s>0&&plan.southDoors.includes(k)
    b.with(s*(u1-.31),0,v,-s*PI/2,()=>{
      if(!door){b.box(0,F,0,2.83,ceiling-F,.02,cream);b.box(0,F+.92,.03,1.47,1.35,.03,0xb9cfc6,'glass');for(let i=1;i<8;i++)b.box(-.735+i*.184,F+.92,.05,.016,1.35,.016,iron,'metal');for(const y of [F+.85,F+2.24])b.box(0,y,.05,1.6,.08,.06,green,'wood')}
      else for(const t of sides)b.box(t*1.02,F,0,.8,ceiling-F,.02,cream)
      if(door)b.box(0,F+2.44,0,1.3,ceiling-F-2.44,.02,cream)
      ring(b,0,F,.05,2.2,3.1,.06,0xfbf6e8)
      for(const t of sides)b.box(t*1.29,F,.06,.2,3.25,.1,0xfbf6e8)
    })
  }
  b.box(0,F,v1-.31,u1-u0-.6,.02,.02,cream)
  for(const s of sides){b.box(s*2.7,F,v1-.312,3.7,ceiling-F,.02,cream);b.box(s*3.1,F+.92,v1-.33,1.74,1.35,.02,0xb9cfc6,'glass');ring(b,s*3.1,F,v1-.35,2.2,3.1,.06,0xfbf6e8)}
  b.box(0,F+2.62,v1-.312,1.7,ceiling-F-2.62,.02,cream)
  for(const t of plan.tables)table(b,t)
  for(const c of plan.chairs)chair(b,c)
  // The counter: dark stone, a glass case for shingara, a fridge, and the
  // kitchen wall behind it.
  const c=plan.counter
  b.solid(c.u,F,c.v,c.w,.94,.62,0x55514a,'stone');b.box(c.u,F+.94,c.v,c.w+.1,.06,.78,marble,'stone')
  for(let i=0;i<9;i++)b.box(c.u-c.w/2+(i+.5)*c.w/9,F+.12,c.v+.32,c.w/9-.05,.72,.02,0x6b6459,'stone')
  b.with(c.u-1.75,F+1,c.v+.02,0,()=>{
    for(const s of sides)for(const k of sides)b.box(s*.5,0,k*.22,.025,.44,.025,steel,'metal')
    b.box(0,.44,0,1.06,.025,.5,steel,'metal');b.box(0,0,0,1.02,.02,.46,steel,'metal');b.box(0,.22,0,1,.012,.42,0xbdd3d0,'plain')
    for(let j=0;j<2;j++)for(let i=0;i<14;i++)b.cyl(-.42+.14*(i%7),.03+j*.21,-.09+.17*Math.floor(i/7),.062,.085,[0xc9812f,0xb9702a,0xd79440][(i+j)%3],.004,4,'plain')
  })
  for(let i=0;i<9;i++)b.cyl(c.u+.55+.1*(i%3)+.02,F+1,c.v-.12+.1*Math.floor(i/3),.034,.085,0xcfdedb,.03,9)
  b.cyl(c.u+1.35,F+1,c.v,.17,.25,0xa9afab,.15,14,'metal');b.cyl(c.u+1.35,F+1.25,c.v,.05,.06,0x2a2a2a,.03,8)
  b.beam(c.u+1.5,F+1.1,c.v,c.u+1.72,F+1.23,c.v,.022,0xa9afab)
  b.cyl(c.u+2.05,F+1,c.v+.05,.14,.34,0xd7c6a0,.14,12);b.box(c.u+2.55,F+1,c.v,.3,.05,.2,white,'plain',.2)
  b.with(-4.02,F,-7.75,PI/2,()=>{b.solid(0,0,0,.72,1.85,.68,0xd8dedb,'metal');b.box(0,.95,.35,.62,.8,.02,0x4d6a72,'glass');b.box(.3,.3,.37,.03,.45,.04,steel,'metal')})
  const back=-9
  b.solid(-1.45,F,back,6.3,ceiling-F,.16,cream);b.box(-1.45,F,back+.09,6.3,1.1,.02,0xc9d6c4,'tile')
  b.box(1.15,F,back+.1,.95,2.1,.05,leaf,'wood');b.box(1.15,F+.1,back+.13,.75,.8,.02,green,'wood')
  for(const [i,w] of [.42,.5,.42].entries()){b.box(-4.1+i*.62+(i>1?.02:0),F+2.55,back+.1,w,.4,.03,dark,'wood');b.box(-4.1+i*.62+(i>1?.02:0),F+2.59,back+.12,w-.08,.32,.01,[0xe2d5b2,0xcfd8cd,0xe7cfa9][i],'plain')}
  // The way past the counter ends at a basin and a closed kitchen door.
  b.solid(3.1,F,back,2.9,ceiling-F,.16,cream);b.box(2.75,F,back+.1,.95,2.1,.05,0x6d7f78,'wood')
  b.solid(4.18,F+.74,-8.35,.5,.14,.62,white,'plain');b.cyl(4.36,F+.95,-8.35,.014,.2,steel,.014,6,'metal');b.box(4.44,F+1.25,-8.35,.03,.55,.42,0xaac4c4,'glass')
}

function yard(b){
  b.box(.3,-.07,0,40.6,.085,29.9,earth);b.box(-13,-.05,-1,13.4,.07,26,grass,'grass')
  // The campus road along the west edge, red and grey pavers up to the steps.
  b.box(.3,-.05,13.94,40.56,.088,1.96,0x5d5c57)
  b.box(0,-.04,10.75,17.6,.072,4.5,pave,'brick');b.box(12.6,-.04,-1.6,15.8,.07,20,grey,'tile')
  for(let i=0;i<13;i++)b.box(8.4+.5*(i%2),.012,8-i*1.55,1.1,.024,.62,pave,'brick',.02*(i%3))
  for(const s of sides){
    b.with(s*7.69,0,8.85,0,()=>{b.block(0,0,0,2.7,.48,.58);for(const k of sides)b.box(k*1.02,.006,0,.21,.39,.49,0x9f8870,'stone');b.box(0,.38,0,2.7,.14,.61,0xd1bda7,'stone')})
  }
  b.tree(12.4,-3.2,12.6);b.tree(-9.6,-4.6,11);b.tree(-13.8,4.8,11.8);b.tree(-15.5,-10.4,10.4);b.tree(18.2,8.4,9.6)
  if(b.distant)return
  // A brick ring to sit on round the mango tree, black plaques beside it.
  for(let i=0;i<12;i++){const a=i*PI/6;b.solid(12.4+1.45*cos(a),0,-3.2+1.45*sin(a),.8,.42,.3,0xa8523e,'brick',PI/2-a);b.box(12.4+1.45*cos(a),.42,-3.2+1.45*sin(a),.84,.06,.36,stone,'stone',PI/2-a)}
  for(const k of sides)b.with(9.4+k*.75,0,-12.2,-PI/2+.1,()=>{b.solid(0,0,0,.92,1.25,.12,0x232527,'stone');b.box(0,1.25,0,1,.07,.2,stone,'stone');for(let i=0;i<7;i++)b.box(-.05+.03*(i%3),.25+i*.12,.064,.6-.06*(i%3),.02,.006,0x9c9680,'plain')})
}

export function madhur(b){
  yard(b);roof(b)
  for(const [i,p] of plan.pavilions.entries())pavilion(b,p,i*.3)
  if(b.distant){
    const {u:[a,c],v:[d,e]}=plan.hall
    b.box(0,0,(d+e)/2,c-a,4.6,e-d,yellow);b.box((plan.terrace.u[0]+plan.terrace.u[1])/2,0,-2,2.75,F,20.2,slab)
    return
  }
  outerWalls(b);terrace(b);inside(b)
  // Residents who can be spoken to. The first one keeps the counter.
  b.person(-.6,-7.55,0,F);b.person(-3.7,-5.35,.5,F)
  b.person(2.7,10.6,-.7);b.person(3.6,11.3,2.2);b.person(9.5,2.1,1.1);b.person(-6.9,11.6,2.6);b.person(6.6,1.9,.4,F)
}
