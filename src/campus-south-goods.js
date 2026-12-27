// What lies on the pavement across from Curzon Hall: painted clay horses and
// elephants, pitchers, cane stools, masks, lamp shades, jute bags, pictures in
// frames, seedlings in bags and pots. One mesh for the whole row, once open
// and once under plastic sheets.
//
// A stall is drawn in its own frame: a to the right, y above the pavement, o
// out towards the street. The kinds of things follow the reports of 2018 to
// 2026 about this pavement. Every shape is made here.
import {Batch} from './streetlife-geometry.js'
import {rng} from './rng.js'
import {bazar,stalls} from './campus-south-plan.js'

const {PI,abs,cos,floor,max,min,sin}=Math,TAU=PI*2
const clay=0xb5623a,dark=0x8f4527,bamboo=0xb8965a,cane=0xc79a5b,wood=0x7a5636,black=0x2a2523,cream=0xf0e4c9
const bright=[0xc9302c,0xe8a317,0x1f7a4d,0x1d5f9e,0xd4577c,0xe86f22,0x6b3f8f,0xf0d44a]
const cloth=[0x2c6db0,0x2f7d5d,0x27608f,0x8f3a2d]

// Small things need few sides. Nobody counts them on a pot of a hand's width.
class Small extends Batch{
  constructor(few){super();this.round=few?5:7;this.thin=few?3:4}
  loft(x,y,z,rows,c,n){super.loft(x,y,z,rows,c,min(n,this.round+(rows.at(-1)[0]>.4?2:0)))}
  tube(a,b,r,c,n,s,caps){super.tube(a,b,r,c,min(n,r>.02?this.thin+(r>.1?2:0):3),s,caps&&r>.03)}
}
function into(big,small,x,z,yaw){
  const from=big.p.length/3,c=cos(yaw),s=sin(yaw)
  for(let i=0;i<small.p.length;i+=3){const a=small.p[i],o=small.p[i+2];big.p.push(x+a*c+o*s,small.p[i+1],z-a*s+o*c)}
  for(const v of small.c)big.c.push(v)
  for(const v of small.uv)big.uv.push(v)
  for(const i of small.i)big.i.push(i+from)
}

// ---- single things ---------------------------------------------------------
// A turned pot: [height, radius] from the foot up.
const turned=(b,a,y,o,s,rows,c,n=9)=>b.loft(a,y,o,rows.map(([h,r,t])=>[h*s,r*s,r*s,0,0,t??c]),c,n)
const pitcher=[[0,.12],[.05,.2],[.2,.29],[.34,.24],[.42,.11],[.47,.1],[.52,.16],[.5,.13,0x3f2015],[.44,.07,0x3f2015]]
const vase=[[0,.09],[.1,.13],[.28,.15],[.44,.07],[.54,.06],[.6,.1],[.58,.07,0x3f2015]]
const bowl=[[0,.1],[.04,.16],[.15,.24],[.2,.25],[.19,.21],[.06,.12,0x5a2f1c]]
const tub=[[0,.15],[.03,.16],[.27,.22],[.29,.24],[.32,.24],[.32,.2],[.27,.19,0x33251a],[.28,0,0x33251a]]
function animal(b,a,y,o,s,yaw,c,kind,band){
  const u=cos(yaw),v=sin(yaw),at=(x,h,z)=>[a+(x*u+z*v)*s,y+h*s,o+(z*u-x*v)*s]
  const tube=(p,q,r,t=r,col=c)=>b.tube(at(...p),at(...q),r*s,col,6,t*s,true)
  // Forward is -z, like everything that walks in this game.
  if(kind==='horse'){
    for(const x of [-.07,.07])for(const z of [-.17,.17])tube([x,0,z],[x*.85,.3,z*.9],.035,.05)
    tube([0,.36,.25],[0,.37,-.22],.115,.12);tube([0,.4,-.18],[0,.72,-.31],.085,.06);tube([0,.72,-.27],[0,.62,-.47],.062,.04)
    for(const x of [-.035,.035])tube([x,.76,-.28],[x*1.5,.87,-.29],.02,.006)
    tube([0,.4,.26],[0,.2,.36],.03,.012);tube([0,.38,-.02],[0,.37,.1],.129,.129,band);tube([0,.5,-.215],[0,.53,-.23],.087,.084,band)
  }else if(kind==='elephant'){
    for(const x of [-.11,.11])for(const z of [-.17,.17])tube([x,0,z],[x*.9,.26,z*.9],.065,.075)
    tube([0,.38,.27],[0,.4,-.2],.17,.18);tube([0,.46,-.2],[0,.45,-.42],.14,.1);tube([0,.42,-.42],[0,.1,-.5],.055,.03);tube([0,.1,-.5],[0,.13,-.6],.03,.02)
    for(const x of [-1,1])b.quad(at(x*.1,.58,-.26),at(x*.27,.52,-.2),at(x*.25,.27,-.2),at(x*.1,.32,-.28),c)
    b.quad(at(-.16,.575,.13),at(.16,.575,.13),at(.16,.585,-.1),at(-.16,.585,-.1),band)
    for(const x of [-1,1])b.quad(at(x*.182,.36,.13),at(x*.182,.36,-.1),at(x*.165,.58,-.1),at(x*.165,.58,.13),band)
  }else{
    // A bird, or a bank in the shape of one.
    b.loft(a,y,o,[[0,.05*s,.05*s],[.03*s,.07*s,.08*s],[.1*s,.12*s,.16*s],[.2*s,.1*s,.13*s],[.24*s,0,0]],c,8)
    tube([0,.18,-.08],[0,.3,-.15],.055,.05);tube([0,.3,-.18],[0,.29,-.27],.02,.004,band);tube([0,.14,.12],[0,.2,.3],.05,.02,band)
  }
}
function doll(b,a,y,o,s,c,d){
  b.loft(a,y,o,[[0,.13*s,.11*s,0,0,c],[.2*s,.09*s,.08*s,0,0,c],[.3*s,.08*s,.06*s,0,0,d],[.36*s,.04*s,.04*s,0,0,0xd79c68],[.41*s,.065*s,.06*s,0,0,0xd79c68],[.49*s,.05*s,.06*s,0,0,black],[.53*s,0,0,0,0,black]],c,8)
}
function mask(b,a,y,o,s,c,d,kind){
  const p=(x,h,z=0)=>[a+x*s,y+h*s,o+(.02+z)*s],n=8
  for(let i=0;i<n;i++){const t=i*TAU/n,q=(i+1)*TAU/n;b.quad(p(.13*cos(t),.16*sin(t)),p(.13*cos(q),.16*sin(q)),p(0,-.02,.09),p(0,-.02,.09),c)}
  for(const x of [-1,1]){
    b.quad(p(x*.03,.02,.07),p(x*.09,.02,.05),p(x*.09,.07,.05),p(x*.03,.07,.07),cream);b.quad(p(x*.045,.03,.085),p(x*.07,.03,.075),p(x*.07,.06,.075),p(x*.045,.06,.085),black)
    if(kind)b.quad(p(x*.05,.13,0),p(x*.13,.09,0),p(x*.15,.22,0),p(x*.15,.22,0),d)
  }
  b.quad(p(-.06,-.08,.07),p(.06,-.08,.07),p(.04,-.05,.09),p(-.04,-.05,.09),d)
  for(let i=-1;i<2;i++)b.quad(p(i*.05-.012,.09,.05),p(i*.05+.012,.09,.05),p(i*.04+.008,.14,.02),p(i*.04-.008,.14,.02),d)
}
function basket(b,a,y,o,r,h,c=cane,n=10){
  b.loft(a,y,o,[[0,r*.7,r*.7],[h*.5,r*.92,r*.92,0,0,0xb58548],[h*.55,r*.94,r*.94],[h*.95,r,r],[h,r*1.05,r*1.05,0,0,0xa1713a],[h*.95,r*.92,r*.92,0,0,0x7d5930],[h*.3,r*.7,r*.7,0,0,0x5f4425]],c,n)
}
// A মোড়া, the cane stool with a waist.
const stool=(b,a,y,o,s=1,top=0x9a6a37)=>{b.loft(a,y,o,[[0,.2*s,.2*s],[.03*s,.21*s,.21*s],[.2*s,.13*s,.13*s,0,0,0xd9b679],[.37*s,.2*s,.2*s],[.4*s,.21*s,.21*s,0,0,top],[.41*s,0,0,0,0,top]],cane,10)}
const lampForms=[
  [[0,.1],[.05,.16],[.2,.18],[.3,.12],[.33,.05]],
  [[0,.17],[.02,.175],[.26,.09],[.28,.04]],
  [[0,.03],[.08,.13],[.2,.16],[.3,.1],[.36,.03]],
  [[0,.11],[.34,.11],[.35,.03]]
]
// One leaf is two triangles that fold along the middle: out from a point in
// the direction t, up with `rise`, and the tip hangs by `droop`.
function leaf(b,a,y,o,t,l,w,rise,droop,c){
  const u=cos(t),v=sin(t),mx=a+u*l*.45,mz=o+v*l*.45,my=y+l*(rise*.6+.1),end=[a+u*l,y+l*(rise-droop),o+v*l]
  b.quad([a,y,o],[mx-v*w,my,mz+u*w],end,[mx+v*w,my,mz-u*w],c)
}
function blades(b,a,y,o,n,l,w,rise,greens,dice,droop=.5){
  for(let i=0;i<n;i++)leaf(b,a,y,o,i*2.4+dice(),l*(.6+.6*dice()),w*(.7+.6*dice()),rise*(.3+.9*dice()),droop,greens[floor(dice()*greens.length)])
}
const greens=[0x3f7a2e,0x53923a,0x2f6530,0x6ea044],pale=[0x8fae4c,0xb9c46a,0x5e8c3a],reds=[0xa83246,0xd06a3a,0xc9a43a,0x6d7a34]
function plant(b,a,o,k,dice,small){
  const y=0,bag=dice()<.5,s=small?.62:.85+.3*dice()
  if(bag)b.loft(a,y,o,[[0,.09*s,.09*s],[.22*s,.12*s,.12*s],[.24*s,.1*s,.1*s,0,0,0x33251a],[.23*s,0,0,0,0,0x33251a]],0x23262a,7)
  else turned(b,a,y,o,s*.62,tub,dice()<.7?clay:0xd9d4c6,8)
  const top=y+(bag?.24:.2)*s
  if(k===0){
    // A sapling: leaves all the way up a thin stem.
    b.tube([a,top-.02,o],[a+.03,top+.52*s,o],.009,0x5b4a30,3)
    for(let i=0,n=small?9:17;i<n;i++){const h=(.12+.42*i/n)*s;leaf(b,a+.05*h,top+h,o,i*2.4,(.2-.1*i/n)*s,.034*s,.35,.3,greens[i%4])}
  }
  else if(k===1)blades(b,a,top,o,small?8:15,.34*s,.02*s,1.7,pale,dice,.4)
  else if(k===2){blades(b,a,top+.02,o,small?6:9,.24*s,.045*s,.9,reds,dice);if(!small)blades(b,a,top+.14*s,o,6,.18*s,.036*s,1.4,reds,dice)}
  else{
    // Marigold, rose, periwinkle: a low green head with flowers on it.
    blades(b,a,top,o,small?7:12,.17*s,.04*s,1.2,greens,dice)
    const c=[0xf39a1d,0xd9304a,0xf2c832,0xe77fae,0xf5f0e6][floor(dice()*5)]
    for(let i=0;i<(small?3:6);i++){const t=i*2.4+dice(),r=.13*s*dice();b.loft(a+cos(t)*r,top+(.19+.1*dice())*s,o+sin(t)*r,[[0,.012,.012],[.025*s,.045*s,.045*s],[.045*s,0,0]],c,5)}
  }
}

// ---- the stand -------------------------------------------------------------
function frame(b,w,{sheet,back=2.55,front=2.2,sag=.06,out=.72}){
  const h=w/2
  for(const a of [-h,h]){b.tube([a,0,-.72],[a,back,-.72],.032,bamboo,6);b.tube([a,0,out-.05],[a,front,out-.05],.028,bamboo,6);b.tube([a,back-.03,-.74],[a,front-.03,out+.02],.022,bamboo,5)}
  for(const [y,o] of [[back,-.72],[front,out-.05]])b.tube([-h-.12,y-.02,o],[h+.12,y-.02,o],.024,bamboo,5)
  const n=max(3,Math.round(w/1.2)),row=(o,y)=>Array.from({length:n+1},(_,i)=>[-h-.16+(w+.32)*i/n,y-(i%2?sag:0)+.012,o])
  const lines=[row(-.86,back+.03),row(0,(back+front)/2-sag*.6),row(out+.16,front-.03),row(out+.2,front-.2)]
  for(let r=0;r<3;r++)for(let i=0;i<n;i++)b.quad(lines[r][i],lines[r+1][i],lines[r+1][i+1],lines[r][i+1],r===2&&i%2?cream:sheet)
}
function shelves(b,w,tiers,{from=-.7,deep=.36,lift=.05}={}){
  for(const [i,y] of tiers.entries()){b.box(0,y,from+deep/2+i*0,w-.1,.03,deep-i*lift,wood);for(const a of [-w/2+.12,0,w/2-.12])b.box(a,y/2,from+.05,.04,y,.04,wood)}
}
// How far apart things stand: a full table, and still not too many triangles.
let spread=1.25
const along=(w,step,fn)=>{const n=max(1,floor(w/step/spread));for(let i=0;i<n;i++)fn((i+.5)*w/n-w/2,i)}
// A cloth on the pavement under the things that stand there.
const rug=(b,w,from,to,c)=>b.quad([-w/2,.012,from],[-w/2,.012,to],[w/2,.012,to],[w/2,.012,from],c)
const free=(s,a,o)=>abs(a-(s.w/2-.52))>.5||o<-.28              // the vendor's stool

const draw={
  plants(b,s,dice,few,rain){
    const w=s.w,step=few?.85:.5
    for(const [r,o] of [-.62,-.24,.14,.52].entries()){
      if(few&&r===2)continue
      along(w-.3,step+r*.03,(a,i)=>{if((abs(a-4.9)>.46||o<-.1)&&dice()<.94)plant(b,a+.06*dice(),o+.05*dice(),r===3?3:r===0?0:floor(dice()*4),dice,few||r===3)})
    }
    // Money plants and orchids hang from a rail at the back.
    for(let i=0;i<5;i++)b.tube([-w/2+i*w/4,0,-.8],[-w/2+i*w/4,2.05,-.8],.03,bamboo,6)
    b.tube([-w/2-.1,2,-.8],[w/2+.1,2,-.8],.026,bamboo,6);b.tube([-w/2-.1,1.45,-.8],[w/2+.1,1.45,-.8],.018,bamboo,5)
    along(w,few?1.5:.8,(a,i)=>{
      b.tube([a,1.98,-.76],[a,1.62,-.7],.005,0xd8cfae,3);turned(b,a,1.46,-.7,.5,bowl,i%3?0x8a5b3a:0xe4ddca,7)
// Its vines hang over the rim, a leaf to the left, a leaf to the right.
      for(let k=0;k<(few?3:5);k++){
        const t=.35+k*PI/(few?2.6:4.6),l=.3+.4*dice(),u=a+cos(t)*.13,v=-.7+sin(t)*.13,n=few?4:6
        b.quad([u-.004,1.55,v],[u-.004,1.5-l,v],[u+.004,1.5-l,v],[u+.004,1.55,v],0x5e7a35)
        for(let i=0;i<n;i++)leaf(b,u,1.57-(l+.05)*i/(n-1),v,i%2?t+1.1:t-1.1,.1-.03*i/n,.034,-.35,.35,pale[(i+k)%3])
      }
    })
    if(rain)b.quad([-w/2,2.2,-.9],[-w/2,2.05,.2],[w/2,2.05,.2],[w/2,2.2,-.9],0xb9c4c4)
  },
  clay(b,s,dice,few){
    const w=s.w,k=few?1.7:1.15
    frame(b,w,{sheet:cloth[0]});shelves(b,w,[.42,.9,1.36,1.8])
    along(w-.3,.36*k,(a,i)=>animal(b,a,.435,-.5,.42,-.5+.9*dice()+PI,bright[i%8],i%2?'horse':'elephant',bright[(i+3)%8]))
    along(w-.3,.27*k,(a,i)=>animal(b,a,.915,-.52,i%3?.55:.38,PI-.4+.8*dice(),i%3?bright[(i*3+1)%8]:clay,i%3?'bird':'horse',bright[(i+5)%8]))
    along(w-.3,.21*k,(a,i)=>doll(b,a,1.375,-.52,.62,bright[(i*5)%8],bright[(i+2)%8]))
    along(w-.3,.25*k,(a,i)=>turned(b,a,1.815,-.54,.5,i%2?vase:bowl,i%3===1?bright[i%8]:clay))
    rug(b,w,-.3,.7,0x9a4a36)
    along(w-.4,.62*k,(a,i)=>{if(free(s,a,.05))animal(b,a,.02,.02,.86-.1*(i%2),PI+.35*(i%3-1),i%3===1?clay:bright[(i*3)%8],i%3===2?'elephant':'horse',bright[(i+4)%8])})
    along(w-.4,.3*k,(a,i)=>{if(free(s,a,.45))i%2?turned(b,a,.02,.52,.42,i%4===1?vase:bowl,bright[i%8]):animal(b,a,.02,.52,.6,PI+.3,bright[(i+1)%8],'bird',0xf0d44a)})
  },
  cane(b,s,dice,few){
    const w=s.w,k=few?1.5:1
    frame(b,w,{sheet:cloth[1]});shelves(b,w,[1.02,1.6])
    along(w-.3,.5*k,(a,i)=>basket(b,a,1.04,-.5,.17+.04*(i%2),.2+.1*(i%3),i%3===2?0xb0453a:cane,8))
    along(w-.3,.42*k,(a,i)=>basket(b,a,1.62,-.52,.16,.26,i%4===3?0x3f7a55:cane,8))
    // Stools one on another, baskets in stacks, mats in rolls.
    along(w-.5,.5*k,(a,i)=>{if(!free(s,a,-.05))return;for(let j=0;j<(i%2?2:1);j++)stool(b,a,.01+j*.4,-.12+.04*j,1,i%3?0x9a6a37:0x7c2f2a)})
    along(w-.5,.6*k,(a,i)=>{if(!free(s,a,.4))return;for(let j=0;j<(i%2?4:2);j++)basket(b,a,.01+j*.1,.42,.23,.2,i%3===1?0xd8b06a:cane,9)})
    for(let i=0;i<3;i++)b.tube([-w/2+.18+i*.13,.02,-.6],[-w/2+.2+i*.15,1.5,-.66],.055,0xd9c08a,7,.055,true)
    along(w,.8*k,(a,i)=>{b.tube([a,2.2,.6],[a,1.95,.6],.004,cream,3);b.loft(a,1.72,.6,[[0,.13,.13],[.1,.16,.16],[.22,.05,.05]],cane,8)})
  },
  toys(b,s,dice,few){
    const w=s.w,k=few?1.6:1
    frame(b,w,{sheet:cloth[3]});shelves(b,w,[.5,.95])
    b.quad([-w/2+.05,1.1,-.7],[w/2-.05,1.1,-.7],[w/2-.05,2.35,-.72],[-w/2+.05,2.35,-.72],0x2c4a56)
    for(let r=0;r<(few?2:3);r++)along(w-.3,.36*k,(a,i)=>mask(b,a+(r%2?.12:0),1.36+r*.38,-.66,1,bright[(i*3+r)%8],bright[(i*3+r+4)%8],(i+r)%2))
    // Wooden carts and buses, tops, and the pinwheels on their straw post.
    along(w-.3,.36*k,(a,i)=>{const c=bright[(i*3)%8];b.box(a,.62,-.5,.24,.12,.13,c);b.box(a+.05,.72,-.5,.11,.09,.12,bright[(i+2)%8]);for(const u of [-.07,.07])b.tube([a+u,.55,-.58],[a+u,.55,-.42],.035,black,7,.035,true)})
    along(w-.3,.3*k,(a,i)=>doll(b,a,.965,-.52,.55,bright[(i+1)%8],bright[(i*3)%8]))
    rug(b,w,-.3,.7,0x3c5c7a)
    along(w-.4,.34*k,(a,i)=>{
      if(!free(s,a,.1))return
      if(i%3===0){b.tube([a,.05,.1],[a,.24,.1],.09,0xb0743c,8,.1,true);b.tube([a,.2,.1],[a+.03,.82,.1],.012,bamboo,5)}       // একতারা
      else if(i%3===1){b.tube([a-.07,.14,.12],[a+.07,.14,.12],.11,bright[i%8],9,.11,true);b.tube([a,.03,.12],[a,.03,.42],.012,bamboo,4)}
      else animal(b,a,.02,.14,.5,PI,bright[(i+6)%8],'horse',cream)
    })
    along(w-.4,.26*k,(a,i)=>{if(free(s,a,.5))doll(b,a,.02,.52,.5,bright[(i*3+1)%8],bright[(i+4)%8])})
    const p=-w/2-.05
    b.tube([p,0,.45],[p,1.75,.45],.02,bamboo,5);b.tube([p,1.1,.45],[p,1.7,.45],.09,0xcaa75f,8,.09,true)
    for(let i=0;i<(few?7:13);i++){
      const t=i*2.4,y=1.16+.042*i,x=p+cos(t)*.32,z=.45+sin(t)*.32;b.tube([p,y,.45],[x,y+.08,z],.005,cream,3)
      for(let q=0;q<4;q++){const f=q*PI/2+t;b.quad([x,y+.08,z],[x+cos(f)*.1,y+.08+sin(f)*.1,z+.015],[x+cos(f+.7)*.09,y+.08+sin(f+.7)*.09,z+.03],[x,y+.08,z],bright[(i+q)%8])}
    }
  },
  lamps(b,s,dice,few){
    const w=s.w
    frame(b,w,{sheet:0x3b3d44,back:2.75,front:2.5});shelves(b,w,[.45,.9])
    along(w-.3,few?.6:.34,(a,i)=>{stool(b,a,.46,-.52,.55,bright[i%8])});along(w-.3,few?.5:.3,(a,i)=>turned(b,a,.915,-.54,.42,vase,[black,clay,0x7a2f2a][i%3]))
    rug(b,w,-.3,.7,0x4a3a30)
    along(w-.4,few?.7:.45,(a,i)=>{if(free(s,a,.2))turned(b,a,.02,.3,.75,i%2?pitcher:vase,[black,clay,dark][i%3])})
  },
  pots(b,s,dice,few){
    const w=s.w,k=few?1.5:1
    frame(b,w,{sheet:cloth[2]});shelves(b,w,[.6,1.1])
    // Terracotta plaques on the wall behind.
    for(let r=0;r<2;r++)along(w-.3,.44*k,(a,i)=>{
      const y=1.36+r*.44,c=(i+r)%3?clay:dark
      b.box(a,y+.16,-.69,.34,.34,.04,c)
      if((i+r)%2)for(let j=0;j<6;j++){const t=j*TAU/6;b.loft(a+.09*cos(t),y+.16+.09*sin(t)-.02,-.66,[[0,.03,.01],[.02,.04,.02],[.04,.03,.01]],0xc97b50,5)}
      else{b.box(a,y+.16,-.66,.2,.2,.02,0xc97b50);b.box(a,y+.16,-.645,.1,.1,.02,dark)}
    })
    along(w-.3,.32*k,(a,i)=>turned(b,a,.615,-.52,.62,i%2?bowl:vase,i%5===2?black:clay));along(w-.3,.36*k,(a,i)=>turned(b,a,1.115,-.54,.42,tub,i%3?clay:dark,8))
    along(w-.4,.56*k,(a,i)=>{if(free(s,a,-.05))turned(b,a,.0,-.08,1+.15*(i%2),i%3?pitcher:tub,i%4?clay:dark,11)})
    along(w-.4,.46*k,(a,i)=>{if(!free(s,a,.5))return;for(let j=0;j<(i%2?3:1);j++)turned(b,a,j*.12,.48,.72,i%2?bowl:tub,i%3?clay:0xc77247)})
  },
  jute(b,s,dice,few){
    const w=s.w,k=few?1.5:1
    frame(b,w,{sheet:cloth[1]});shelves(b,w,[.5])
    // Bags in two rows on the back rail, শিকা with small pots in front.
    for(let r=0;r<2;r++)along(w-.2,.42*k,(a,i)=>{const y=1.02+r*.6,c=[0xc9a86a,0xb08a4c,0x8c2f3a,0x2f6b4d,0xd7c08c][(i*2+r)%5];b.box(a,y+.15,-.62,.32,.3,.07,c);b.box(a,y+.12,-.58,.16,.12,.01,bright[(i+r)%8]);b.tube([a-.08,y+.3,-.62],[a,y+.5,-.66],.008,c,4);b.tube([a+.08,y+.3,-.62],[a,y+.5,-.66],.008,c,4)})
    along(w-.2,.55*k,(a,i)=>{
      const y=2.18,h=.62+.2*(i%2)
      for(let q=0;q<4;q++){const t=q*PI/2+.4;b.tube([a,y,.56],[a+.11*cos(t),y-h,.56+.11*sin(t)],.006,0xd9c08a,3)}
      turned(b,a,y-h-.02,.56,.42,bowl,i%2?clay:bright[i%8],7);b.tube([a,y-h,.56],[a,y-h-.25,.56],.02,0xd9c08a,5,.035)
    })
    along(w-.3,.3*k,(a,i)=>b.tube([a,.6,-.66],[a,.6,-.36],.09,[0xb23a32,0x2f5d8a,0xc9a86a,0x3f7a55][i%4],8,.09,true))
    rug(b,w,-.3,.7,0xb59a6c)
    along(w-.5,.55*k,(a,i)=>{if(!free(s,a,.2))return;for(let j=0;j<5;j++)b.box(a,.04+j*.055,.2+.02*(j%2),.42,.05,.5,[0xc9a86a,0x8c2f3a,0xe2d2a6,0x2f6b4d,0xb08a4c][(i+j)%5])})
  },
  frames(b,s,dice,few){
    const w=s.w
    frame(b,w,{sheet:cloth[0]})
    b.quad([-w/2+.05,.1,-.62],[w/2-.05,.1,-.62],[w/2-.05,2.35,-.72],[-w/2+.05,2.35,-.72],0x5d4a3a)
    const scene=(a,y,o,t,q,c)=>{
      // A river with a boat, a rickshaw plate, birds: four colours each.
      b.box(a,y,o,t,q,.035,c%3?black:0xa8772f);const z=o+.02,sky=[0xf2b35a,0x7fb7d6,0xf0dcc0,0x23405e][c%4]
      b.quad([a-t*.42,y-q*.42,z],[a+t*.42,y-q*.42,z],[a+t*.42,y+q*.42,z],[a-t*.42,y+q*.42,z],sky)
      b.quad([a-t*.42,y-q*.42,z+.003],[a+t*.42,y-q*.42,z+.003],[a+t*.42,y-q*(.1+.05*(c%3)),z+.003],[a-t*.42,y-q*.14,z+.003],[0x2f6d8c,0x3f7a3a,0xc9302c,0x12283c][c%4])
      b.quad([a-t*.2,y-q*.16,z+.006],[a+t*.12,y-q*.16,z+.006],[a+t*.18,y-q*.06,z+.006],[a-t*.26,y-q*.06,z+.006],black);b.quad([a-t*.06,y-q*.06,z+.006],[a+t*.1,y-q*.06,z+.006],[a+t*.08,y+q*.22,z+.006],[a-t*.06,y+q*.16,z+.006],bright[c%8])
      b.loft(a+t*.22,y+q*.2,z,[[0,0,0],[q*.05,q*.08,.006],[q*.16,q*.08,.006],[q*.2,0,0]],bright[(c+1)%8],8)
    }
    for(let r=0;r<3;r++)along(w-.2,few?1.1:.62,(a,i)=>scene(a,.62+r*.62,-.6-.035*r,.46+.06*((i+r)%2),.4+.1*((i*2+r)%2),i*3+r))
    along(w-.5,few?1:.64,(a,i)=>{if(free(s,a,.2))for(let j=0;j<3;j++)scene(a+.03*j,.27,.16+j*.07,.5,.5,i*2+j)})
  }
}
const cover=(b,s,dice)=>{
  // At night: the frame without its roof, and a heap under a sheet and ropes.
  const w=s.w-.2,c=cloth[s.id.length%4],n=max(4,Math.round(w/.8)),top=[0,1,2,3].map(()=>[])
  if(s.id==='plants')return draw.plants(b,s,dice,true)
  for(let i=0;i<=n;i++){
    const a=-w/2+w*i/n,h=(i===0||i===n?.55:.95)+.22*dice()
    top[0].push([a,.02,-.74]);top[1].push([a*.98,h+.12,-.56]);top[2].push([a*.98,h,.22]);top[3].push([a,.02,.6])
  }
  for(let r=0;r<3;r++)for(let i=0;i<n;i++)b.quad(top[r][i],top[r+1][i],top[r+1][i+1],top[r][i+1],i%3===1?0x3a7ab8:c)
  for(const i of [0,n])b.quad(top[0][i],top[1][i],top[2][i],top[3][i],c)
  for(let i=1;i<n;i+=2)for(let r=0;r<3;r++)b.tube(top[r][i].map((v,k)=>v+(k?.012:0)),top[r+1][i].map((v,k)=>v+(k?.012:0)),.012,cream,4)
  for(const i of [1,n-1])b.box(top[3][i][0],.08,.62,.24,.14,.12,0xa0523a)
  const h=s.w/2;for(const a of [-h,h]){b.tube([a,0,-.72],[a,2.4,-.72],.032,bamboo,6);b.tube([a,0,.67],[a,2.1,.67],.028,bamboo,6)}
}

// One geometry for the row, around bazar.x, bazar.z. Yields between stalls.
export function* goodsSteps({few=false,covered=false,rain=false}={}){
  const all=new Batch()
  for(const [i,s] of stalls.entries()){
    const b=new Small(few),dice=rng(i*37+11)
    if(covered)cover(b,s,dice)
    else{
      spread=few?1.22:s.id==='plants'?1.35:1.25
      draw[s.id](b,s,dice,few,rain)
      // The vendor's stool, and a tin for the money.
      if(s.id!=='frames'&&s.id!=='jute'&&s.id!=='toys'){const a=s.id==='plants'?4.9:s.w/2-.52;stool(b,a,0,.3,.98);b.box(a-.42,.1,.4,.2,.14,.14,0x7f8c8d)}
    }
    into(all,b,s.x-bazar.x,s.z-bazar.z,s.yaw)
    yield
  }
  const g=yield* all.assemble()
  g.deleteAttribute('uv')
  return g
}
// Lamp shades hang apart from the rest, because they shine in the evening.
export function* shadeSteps(few){
  const all=new Batch(),dice=rng(5)
  for(const s of stalls){
    if(s.id!=='lamps')continue
    const b=new Small(few)
    for(let r=0;r<(few?2:4);r++)along(s.w-.1,few?.62:.42,(a,i)=>{
      const o=-.5+r*(few?.7:.34),y=2.44-.03*r-(.5+.32*((i*3+r*2)%4)/3)-(r===0?.35:0),k=.85+.4*dice(),c=[0xff9b3d,0xff5a4a,0xffd35a,0x52c7a5,0x5a9bff,0xff78b0,0xfff0cf][(i*2+r*3)%7]
      b.tube([a,2.52-.09*r,o],[a,y+.33*k,o],.004,black,3)
      b.loft(a,y,o,lampForms[(i+r)%4].map(([h,q])=>[h*k,q*k,q*k]),c,few?7:9)
    })
    into(all,b,s.x-bazar.x,s.z-bazar.z,s.yaw)
    yield
  }
  const g=yield* all.assemble()
  g.deleteAttribute('uv')
  return g
}
