// Work done by hand in the old lanes: how a goldsmith taps, how a conch is
// sawn and rubbed, how a bale goes up on a rope, and the things people carry.
// The clips are baked by street-crowd.js. A clip with `tape` is exactly as
// long as that sound of living-sound.js, and its strokes fall on the same
// moments, so one ring per round keeps the hand and the ear together.
//
// Which tool belongs to which trade follows the articles in the notes of this
// task. The movements themselves are drawn after how such work is done in
// general, not after a film of a particular workshop.
import * as T from 'three'
import {P,grass,sit,stand} from './hall-poses.js'
import {gear} from './human-campus.js'
import {soundKinds} from './living-sound.js'
import {moves} from './street-crowd.js'
import {Batch} from './streetlife-geometry.js'

const {sin,cos,abs,min,max,PI,floor}=Math,TAU=PI*2
const smooth=t=>{t=min(1,max(0,t));return t*t*(3-2*t)}
const put=(p,i,...v)=>{for(let k=0;k<v.length;k++)p[i+k]=v[k]}
const mouth=(u,t)=>u.talk?.(max(0,.35+.35*sin(t*17)*sin(t*7.3)),t)

// A wrist at a real place: x to the right, y above the floor, z behind the
// person. The rig wants it in the frame of the chest, which leans.
export function touch(p,at,x,y,z){
  const lean=p[P.turn]+p[P.chest],s=sin(lean),c=cos(lean),dy=y-p[P.hip+1]-.09,dz=z-p[P.hip+2]
  put(p,at,x,1+dy*c+dz*s,-dy*s+dz*c)
}
// Beats of the tapes in seconds, copied from living-sound.js. The test keeps
// both in step.
export const beats={hammer:[4.3,[0,.31,.62,.94,1.6,1.9,2.21,2.86,3.15,3.47]],anvil:[5.2,[0,.55,1.1,1.66,3.05,3.6]],saw:[4,[0,.54,1.04,1.58,2.08],.42]}
// Shell is rubbed on a wet stone in the rhythm of the saw, and sounds like it as
// long as living-sound.js has no tape of its own for that.
beats.rub=beats.saw
const rub=soundKinds.includes('rub')?'rub':'saw'
// 0 at rest above the work, 1 when the hammer meets it.
function blow(tape,t){
  const [round,list]=beats[tape];let v=0
  for(const at of list)for(const b of [at,at+round]){
    const d=t-b
    if(d<=0&&d>-.17)v=max(v,smooth(1+d/.17)**2);else if(d>0&&d<.16)v=max(v,1-smooth(d/.16))
  }
  return v
}
// Where a saw or a file is on its way: 0 near the body, 1 far out.
function stroke(t,pitch=1){
  const [round,list,long]=beats.saw;t=(t*pitch)%round
  for(const [i,at] of list.entries())if(t>=at&&t<at+long){const k=smooth((t-at)/long);return i%2?1-k:k}
  const next=list.findIndex(at=>at>t)
  if(next>0)return next%2?1:0
  return 1-smooth((t-list.at(-1)-long)/.5)
}
const taps=(tape,pitch=1)=>{
  const seconds=beats[tape][0]/pitch
  return {seconds,tape,pitch,frames:Math.round(seconds*14)}
}

// Behind a low table, legs crossed, the lamp in front of the hands.
function floorwork(p,k,lean=-.24){
  grass(p,k*TAU);p[P.turn]=0;p[P.chest]=lean+.012*sin(k*TAU);p[P.head]=-.3+.03*sin(k*TAU*2)
}
export const clips={
  // Tatibazar
  chase:{...taps('hammer'),pose(p,k){
    const v=blow('hammer',k*beats.hammer[0])
    floorwork(p,k);p[P.head+1]=.05*sin(k*TAU)
    touch(p,P.handL,-.055,.47,-.43);touch(p,P.handR,.2,.585+.12*(1-v),-.3);p[P.curl]=.85
  }},
  // A bigger hammer on a plate, both feet on the floor.
  forge:{...taps('anvil'),pose(p,k){
    const v=blow('anvil',k*beats.anvil[0])
    floorwork(p,k,-.2)
    p[P.chest]-=.05*v
    touch(p,P.handL,-.1,.47,-.44);touch(p,P.handR,.22,.52+.27*(1-v),-.31);p[P.curl]=.85
  }},
  // At the turning felt wheel, forward from a stool.
  hone:{seconds:5.6,frames:26,pose(p,k){
    const a=k*TAU
    sit(p,.32);p[P.chest]=-.4+.02*sin(a);p[P.head]=-.1+.03*sin(a*2)
    touch(p,P.handL,-.05+.012*sin(a*3),.74+.012*cos(a*3),-.5);touch(p,P.handR,.07+.012*sin(a*3),.75+.012*cos(a*3),-.5);p[P.curl]=.8
  }},
  melt:{seconds:6.2,frames:26,pose(p,k){
    const a=k*TAU
    stand(p);p[P.chest]=-.24+.03*sin(a);p[P.head]=-.22
    touch(p,P.handL,-.16,1.02,-.24);touch(p,P.handR,.1+.05*sin(a*2),.98+.03*cos(a*2),-.34);p[P.curl]=.85
  }},
  // The long arm of the screw press, from one side to the other and back.
  press:{seconds:4.8,frames:44,pose(p,k){
    const w=swing(k),x=.62*sin(w),z=-.8+.62*cos(w)
    stand(p);p[P.chest+1]=-.5*w;p[P.chest]=-.06-.06*abs(w);p[P.head]=.04;p[P.hip]=.05*sin(w)
    touch(p,P.handL,x-.05,1.63,z+.02);touch(p,P.handR,x+.05,1.63,z+.02)
    // The chest has turned, so bring the hands back into its frame.
    for(const at of [P.handL,P.handR]){const s=sin(p[P.chest+1]),c=cos(p[P.chest+1]),a=p[at],b=p[at+2];p[at]=a*c-b*s;p[at+2]=a*s+b*c}
    p[P.curl]=.9
  }},
  // Shankhari Bazar
  saw:{...taps('saw'),pose(p,k){
    const v=stroke(k*beats.saw[0])
    floorwork(p,k,-.26);p[P.chest]-=.05*v
    touch(p,P.handL,-.07,.37,-.46);touch(p,P.handR,.11,.415,-.2-.18*v);p[P.curl]=.85
  }},
  file:{...taps(rub,1.3),pose(p,k){
    const v=stroke(k*beats.saw[0])
    floorwork(p,k,-.2);p[P.head+1]=.1
    touch(p,P.handL,-.08,.52,-.36);touch(p,P.handR,.17-.02*v,.57-.03*v,-.2-.1*v);p[P.curl]=.8
  }},
  // Flowers on a string, one after another.
  string:{seconds:3.4,frames:26,pose(p,k){
    const a=k*TAU
    floorwork(p,k,-.16)
    touch(p,P.handL,-.09,.5,-.3);touch(p,P.handR,.06+.17*(.5-.5*cos(a)),.5+.09*sin(a),-.3-.06*sin(a));p[P.curl]=.6
  }},
  tune:{...taps('hammer',.8),pose(p,k){
    const v=blow('hammer',k*beats.hammer[0])
    floorwork(p,k,-.14);p[P.head+1]=.34
    touch(p,P.handL,-.16,.4,-.36);touch(p,P.handR,.14,.5+.1*(1-v),-.33);p[P.curl]=.8
  }},
  // Chawk
  haul:{seconds:1.9,frames:26,pose(p,k){
    const a=k*TAU,up=v=>.5+.5*sin(v),l=up(a),r=up(a+PI)
    stand(p);p[P.chest]=.05+.05*cos(a*2);p[P.head]=.3;put(p,P.footL,-.13,.084,-.12,.1,0);put(p,P.footR,.13,.084,.14,-.2,0)
    touch(p,P.handL,-.035,1.1+.62*l,-.3);touch(p,P.handR,.035,1.1+.62*r,-.3);p[P.curl]=.95
  }},
  // Both arms out in front, at the sides of a box that goes on or off the cart.
  lift:{seconds:2.4,frames:14,arms(hand){hand(-1,[-.23,1.1,-.43],.25);hand(1,[.23,1.1,-.43],.25)}},
  // Leans into the shafts, one hand at each.
  pull:{gait:.86,frames:24,arms(hand){hand(-1,[-.3,.98,-.1],.95);hand(1,[.3,.98,-.1],.95)}},
  thali:{gait:.95,frames:24,arms(hand){hand(-1,[-.13,1.13,-.3],.15);hand(1,[.13,1.13,-.3],.15)}},
  // Everywhere
  sell:{seconds:7.6,frames:44,act:mouth,pose(p,k){
    const a=k*TAU,show=smooth(sin(a)*2.2)
    stand(p);p[P.chest]=-.1-.05*show;p[P.chest+1]=.14*sin(a);p[P.head]=-.12+.16*show;p[P.head+1]=.2*sin(a+.7)
    touch(p,P.handL,-.21,.98,-.32);touch(p,P.handR,.16+.05*sin(a*2),1+.16*show,-.34-.05*show);p[P.curl]=.3;p[P.smile]=.4
  }},
  browse:{seconds:6.6,frames:34,pose(p,k){
    const a=k*TAU,l=max(0,sin(a)),r=max(0,-sin(a))
    stand(p);p[P.chest]=-.13;p[P.chest+1]=.1*sin(a);p[P.head]=-.24+.06*sin(a*2);p[P.head+1]=-.22*sin(a)
    touch(p,P.handL,-.17,.84+.19*l,-.14-.3*l);touch(p,P.handR,.17,.84+.19*r,-.14-.3*r);p[P.curl]=.35
  }},
  fold:{seconds:8,frames:14,arms(hand){hand(-1,[.11,1.19,-.2],.4);hand(1,[-.09,1.15,-.24],.4)}},
  brew:{seconds:4.6,frames:34,pose(p,k){
    // One hand pours from high up, the other holds the glass.
    const a=k*TAU,v=smooth(1.4*sin(a))
    stand(p);p[P.chest]=-.12;p[P.head]=-.2;p[P.head+1]=.12*sin(a)
    touch(p,P.handL,-.13,1.03,-.36);touch(p,P.handR,.08,1.12+.24*v,-.36);p[P.curl]=.7
  }},
  // In the back of a rickshaw, feet on the board.
  ride:{seconds:7,frames:14,pose(p,k){sit(p,.24);p[P.head+1]=.3*sin(k*TAU)}},
  // Both palms together in front of the shrine.
  pranam:{seconds:6,frames:16,pose(p,k){
    const a=k*TAU
    stand(p);p[P.chest]=-.07;p[P.head]=-.2+.05*sin(a)
    touch(p,P.handL,-.035,1.2,-.24);touch(p,P.handR,.035,1.2,-.24);p[P.curl]=0
  }},
  chat:{seconds:7,frames:42,act(u,t){u.tea(t,1);u.talk?.(.4+.3*sin(t*17)*sin(t*7),t)}}
}
// The arm of the press at this moment, in turns either way of the middle. It
// comes down fast and goes back slowly.
export function swing(k){return .62*(k<.22?1-2*smooth(k/.22):k<.4?-1:-1+2*smooth((k-.4)/.5))}
export const strikes={press:.21}
export const clipOf=name=>clips[name]||moves[name]

// ---- what they hold --------------------------------------------------------
// Things carried at the side or on the head are drawn on the resting body: the
// right fist is at x .25, y .735, with the thumb towards the front (-z).
const R=.247,fist=.735
const wood=0x6b4429,iron=0x33383a,steel=0xb4bdbf,jute=0xb59a6c,card=0xa87d4c,cream=0xf1e6cf,brass=0xd9a945
const made=new Map()
const own=(name,bone,build,set)=>{
  if(!made.has(name)){const b=new Batch();build(b);made.set(name,{geometry:b.geometry(),bone,...set})}
  return made.get(name)
}
// A tool is drawn as it is used, x right, y up and z towards the body, around
// the fist. While somebody works the hand is turned in his movement. These two
// directions of the resting hand are then ahead and up (measured per clip).
const grip=(side,ahead,up)=>{
  const z=new T.Vector3(...ahead).normalize().negate(),y=new T.Vector3(...up)
  y.addScaledVector(z,-y.dot(z)).normalize()
  const e=new T.Euler().setFromRotationMatrix(new T.Matrix4().makeBasis(y.clone().cross(z),y,z))
  return {at:[side*R,fist,0],turn:[e.x,e.y,e.z]}
}
const grips={
  chase:[[.27,-.83,.49],[.49,-.32,-.81]],chaseL:[[-.48,-.85,-.21],[.13,.17,-.98]],forge:[[.29,-.91,.28],[.39,-.16,-.91]],
  saw:[[.55,-.81,-.19],[-.16,.1,-.98]],sawL:[[-.31,-.84,-.45],[.09,.43,-.9]],file:[[.5,-.8,.33],[.24,-.25,-.94]],fileL:[[-.59,-.81,.03],[.03,-.06,-1]],
  melt:[[.17,-.75,-.64],[-.44,.52,-.74]],string:[[-.61,-.79,.04],[.04,-.09,-.99]],brew:[[.6,-.72,.2],[-.3,-.45,-.84]],brewL:[[-.2,-.85,-.48],[.33,.4,-.86]]
}
const tool=(name,clip,build)=>own(name,clip.endsWith('L')||clip==='string'?'leftHand':'rightHand',build,grip(clip.endsWith('L')||clip==='string'?-1:1,...grips[clip]))
const pad=b=>b.oval(0,1.735,-.02,.125,.04,.125,0x9d3b33,10)
const carton=(b,x,y,z,w,h,d,c,band)=>{b.box(x,y,z,w,h,d,c);b.box(x,y+.02,z,w+.006,.05,d+.006,band);b.box(x,y+h/2+.001,z,w*.12,.004,d+.004,band)}
const fruit=[0xd8323c,0xf2b21c,0x1d9a5a,0xf07b22,0x7fae55]
export const things={
  // Both hammers reach across to the work in the middle.
  hammer:()=>tool('hammer','chase',b=>{b.tube([.05,.004,.045],[-.145,0,-.12],.008,wood,6);b.tube([-.145,.036,-.12],[-.145,-.04,-.12],.014,iron,7,.012,true)}),
  mallet:()=>tool('mallet','forge',b=>{b.tube([.06,.004,.05],[-.16,0,-.13],.011,wood,6);b.tube([-.16,.055,-.13],[-.16,-.055,-.13],.026,iron,8,.026,true)}),
  punch:()=>tool('punch','chaseL',b=>{b.tube([.03,.1,-.01],[.03,-.055,-.01],.0065,steel,6,.004,true)}),
  saw:()=>tool('saw','saw',b=>{b.box(0,0,0,.028,.04,.13,wood);b.box(0,-.012,-.24,.004,.06,.36,steel);b.box(0,.022,-.24,.013,.013,.37,iron)}),
  shell:()=>tool('shell','sawL',b=>{b.oval(.09,-.022,-.05,.062,.055,.085,0xeee4cf,9);b.tube([.09,-.02,-.12],[.105,-.01,-.19],.026,0xdccfb4,7,.008,true)}),
  file:()=>tool('file','file',b=>{b.tube([.03,.01,.045],[-.03,0,-.04],.013,wood,6,.011,true);b.tube([-.03,0,-.04],[-.155,-.015,-.21],.008,iron,5,.005,true)}),
  ring:()=>tool('ring','fileL',b=>{for(let i=0;i<12;i++){const a=i/12*TAU,c=(i+1)/12*TAU;b.tube([.045+.036*cos(a),.03+.036*sin(a),-.05],[.045+.036*cos(c),.03+.036*sin(c),-.05],.009,cream,5)}}),
  tongs:()=>tool('tongs','melt',b=>{for(const s of [-1,1])b.tube([s*.02,.02,.09],[s*.007,-.16,-.46],.006,iron,5);b.box(0,-.17,-.475,.03,.05,.03,0xff8a3c)}),
  flowers:()=>tool('flowers','string',b=>{for(let i=0;i<11;i++)b.oval(.02+.012*sin(i*2),.02-.042*i,-.02+.01*cos(i*3),.03,.024,.03,i%4===3?0xf6f1e4:0xf08a1c,6)}),
  // Milk tea is poured from high up.
  mug:()=>tool('mug','brew',b=>{b.tube([-.03,-.07,-.06],[-.06,.03,-.1],.042,steel,10,.048,false);b.tube([-.03,-.07,-.06],[-.031,-.068,-.061],.042,steel,10,.042,true);b.tube([0,.02,-.02],[.02,-.03,0],.008,steel,5)}),
  glass:()=>tool('glass','brewL',b=>{b.tube([.02,-.03,-.03],[.02,.03,-.03],.024,0xc58343,9,.028,true);b.tube([.02,.03,-.03],[.02,.055,-.03],.028,0xdfe9e6,9,.03)}),
  // Loads on the head, on a rolled cloth.
  bale:()=>own('bale','head',b=>{
    pad(b);b.loft(0,1.76,-.01,[[0,.3,.19],[.03,.36,.235],[.36,.37,.24],[.4,.31,.2]],jute,12)
    for(const x of [-.18,.18])for(const z of [-.243,.223])b.box(x,1.96,z,.02,.4,.008,0x6d5430)
    b.box(0,2.163,-.01,.02,.006,.42,0x6d5430)
  }),
  stack:()=>own('stack','head',b=>{pad(b);carton(b,0,1.9,-.01,.52,.29,.38,card,0xe0cfa2);carton(b,.02,2.185,-.02,.47,.27,.36,0x977047,0xc8452f)}),
  sack:()=>own('sack','head',b=>{pad(b);b.oval(0,1.93,-.01,.44,.17,.2,0xd6c9a4,10);for(const s of [-1,1])b.box(s*.41,1.95,-.01,.09,.09,.1,0xc3b384);b.box(0,2.02,-.2,.3,.09,.02,0x2f6c8a)}),
  basket:()=>own('basket','head',b=>{
    pad(b);b.loft(0,1.765,-.01,[[0,.2,.2],[.05,.27,.27],[.19,.36,.36],[.2,.34,.34],[.15,.3,.3]],0xa9773c,14)
    for(let i=0;i<14;i++){const a=i*2.4,r=.07+.018*i;b.oval(r*cos(a),1.965+.05*sin(i*1.7)+.07*(1-r/.3),-.01+r*sin(a),.07,.055,.07,fruit[i%5],7)}
  }),
  tubs:()=>own('tubs','head',b=>{pad(b);for(let i=0;i<6;i++)b.loft(0,1.765+i*.085,-.01,[[0,.19,.19],[.16,.29,.29],[.165,.305,.305],[.15,.28,.28]],[0xd8323c,0x1f7fc4,0xf2b21c,0x1d9a5a,0xd63f94,0x12a2a8][i],14)}),
  // In one hand.
  tiffin:()=>own('tiffin','rightHand',b=>{
    for(let i=0;i<4;i++){b.tube([R,.4+i*.075,-.06],[R,.468+i*.075,-.06],.068,i%2?steel:0xc9d0d0,12,.068,true);b.tube([R,.466+i*.075,-.06],[R,.474+i*.075,-.06],.072,0x8f999b,12,.072,true)}
    for(const z of [-.135,.015])b.box(R,.555,z,.02,.33,.006,0x8f999b);b.box(R,.72,-.06,.022,.012,.155,0x8f999b)
  }),
  kettle:()=>own('kettle','rightHand',b=>{
    b.loft(R,.46,-.06,[[0,.09,.09],[.05,.1,.1],[.13,.07,.07],[.15,.045,.045],[.17,0,0]],0xc9cbc6,12);b.tube([R,.52,-.15],[R,.6,-.23],.014,0xc9cbc6,6,.009)
    for(const s of [-1,1])b.tube([R,.58,-.06+s*.075],[R,.72,-.06+s*.04],.006,iron,5);b.tube([R,.72,-.1],[R,.72,-.02],.009,wood,6)
  }),
  glasses:()=>own('glasses','leftHand',b=>{
    b.box(-R,.5,-.06,.2,.01,.29,steel);for(const s of [-1,1])b.tube([-R,.5,-.06+s*.14],[-R,.725,-.06],.005,steel,5)
    for(let i=0;i<6;i++){const x=-R+(i%2?.055:-.055),z=-.155+floor(i/2)*.095;b.tube([x,.505,z],[x,.59,z],.026,i%3?0xc58343:0xdfe9e6,8,.031,true)}
  }),
  shopping:()=>own('shopping','rightHand',b=>{b.loft(R,.35,-.06,[[0,.05,.12],[.02,.06,.14],[.26,.055,.15],[.28,.045,.13]],0xb8325c,10);for(const z of [-.13,.01])b.tube([R,.62,z],[R,.735,-.06],.005,0xf1e6cf,4)}),
  jute:()=>own('jute','rightHand',b=>{b.loft(R,.36,-.06,[[0,.05,.13],[.02,.07,.15],[.25,.06,.16],[.27,.05,.14]],0xc9a86a,10);for(const z of [-.14,.02])b.tube([R,.62,z],[R,.735,-.06],.007,wood,4);b.box(R+.066,.49,-.06,.004,.08,.12,0x2f6b4d)}),
  thali:()=>own('thali','chest',b=>{
    b.loft(0,1.085,-.36,[[0,.1,.1],[.012,.15,.15],[.03,.162,.162],[.022,.15,.15]],brass,16)
    for(let i=0;i<7;i++){const a=i*2.4;b.oval(.075*cos(a),1.115,-.36+.075*sin(a),.028,.02,.028,[0xf08a1c,0xd8322e,0xf6f1e4][i%3],6)}
    b.tube([.02,1.1,-.34],[.02,1.135,-.34],.018,0xb56038,7,.024,true);b.oval(.02,1.15,-.34,.008,.02,.008,0xffc04d,6)
  }),
  gamcha:()=>own('gamcha','chest',b=>{
    const path=[[-.1,1.16,-.142],[-.095,1.28,-.15],[-.092,1.4,-.12],[-.075,1.478,-.045],[-.045,1.497,.045],[0,1.503,.066],[.045,1.497,.045],[.075,1.478,-.045],[.092,1.4,-.12],[.095,1.3,-.15],[.1,1.2,-.142]]
    for(let i=1;i<path.length;i++)b.tube(path[i-1],path[i],.026,i%2?0xb23a32:0xe9dcc3,7,.026,true)
  }),
  // A stick and a torch for the man who walks the lane at night.
  torch:()=>own('torch','rightHand',b=>{b.tube([R,fist,.05],[R,fist,-.13],.017,0x2b3033,8,.022,true);b.tube([R,fist,-.13],[R,fist,-.142],.024,0xfff2c4,8,.024,true)}),
  bagRed:()=>gear('bag',0x8c2a3a),bagBlue:()=>gear('bag',0x2f4f7d),bagGreen:()=>gear('bag',0x3a6b4b),
  brolly:()=>gear('umbrella',0x2e374c),brollyRed:()=>gear('umbrella',0x9c2338)
}
export const holdsFor=names=>Object.fromEntries([...new Set(names.flat())].map(n=>[n,{...things[n]()}]))

// ---- the handcart ----------------------------------------------------------
const paint=()=>new T.MeshStandardMaterial({vertexColors:true,roughness:.86,side:T.DoubleSide})
let shared
export const plainPaint=()=>shared??=paint()
// A flat bed on two spoked wheels, shafts in front. Forward is -z.
export function cartShape(){
  return own('cart','',b=>{
    for(let i=0;i<7;i++)b.box((i-3)*.145,.68,0,.135,.035,2.2,i%2?0x8a5a32:0x7a4d29)
    for(const x of [-.36,.36])b.box(x,.63,0,.07,.07,2.3,wood);for(const z of [-.95,0,.95])b.box(0,.61,z,1.02,.05,.08,wood)
    for(const x of [-.3,.3])b.tube([x,.68,-1.05],[x,.98,-1.95],.024,wood,7);b.tube([-.34,.97,-1.9],[.34,.97,-1.9],.02,wood,7)
    for(const x of [-.3,.3])b.box(x,.98,1.08,.05,.62,.05,wood);b.box(0,1.26,1.08,.7,.05,.05,wood)
    b.tube([-.56,.42,0],[.56,.42,0],.025,iron,7)
  }).geometry
}
export function wheelShape(){
  return own('cartwheel','',b=>{
    const n=16,r=.42
    for(let i=0;i<n;i++){const a=i/n*TAU,c=(i+1)/n*TAU;b.tube([0,r*cos(a),r*sin(a)],[0,r*cos(c),r*sin(c)],.03,i%2?wood:0x5a3a22,6);if(i%2)b.tube([0,0,0],[0,r*cos(a),r*sin(a)],.016,0x8a5a32,5)}
    b.tube([-.06,0,0],[.06,0,0],.06,iron,8,.06,true)
  }).geometry
}
// The middle of each box on the cart, in the order in which they are loaded:
// eight cartons and three bales on top.
export const boxes=Array.from({length:11},(_,i)=>i<8?[(i%2-.5)*.5,.92,-.8+floor(i/2)*.53]:[0,1.33,-.62+(i-8)*.6])
export function cartLoad(){
  return own('cartload','',b=>{
    for(let i=0;i<8;i++)carton(b,...boxes[i],.47,.44,.5,(floor(i/2)+i)%2?card:0xb58a55,i%3?0xe0cfa2:0xc8452f)
    for(let i=0;i<3;i++)b.box(...boxes[8+i],.92,.36,.54,[jute,0xc9b889,0xa58a5c][i])
    for(let i=0;i<3;i++)for(const s of [-1,1])b.box(s*.24,1.33,-.62+i*.6,.022,.366,.547,0x6d5430)
    for(const z of [-.5,.42])b.tube([-.52,.72,z],[-.5,1.54,z],.01,0xe9dcc3,4),b.tube([.52,.72,z],[.5,1.54,z],.01,0xe9dcc3,4),b.tube([-.5,1.54,z],[.5,1.54,z],.01,0xe9dcc3,4)
  }).geometry
}
// The same shape once more, to draw only the one that is in somebody's hands.
let single
export function cartPiece(){
  if(!single){const {attributes,index}=cartLoad();single=new T.BufferGeometry();for(const [k,a] of Object.entries(attributes))single.setAttribute(k,a);single.setIndex(index)}
  return single
}
// One bale in its sling, as it hangs on the rope. The hook is at y 0.
export function slingShape(){
  return own('sling','',b=>{
    b.box(0,-.62,0,.78,.46,.5,jute);for(const x of [-.2,.2])b.box(x,-.62,0,.026,.47,.51,0x6d5430)
    for(const x of [-.2,.2])for(const z of [-.255,.255])b.tube([0,0,0],[x,-.39,z],.009,0xc9b183,4)
    b.tube([0,.12,0],[0,-.02,0],.02,iron,6)
  }).geometry
}
export function armShape(){
  return own('pressarm','',b=>{b.tube([-.62,0,0],[.62,0,0],.028,iron,8);for(const s of [-1,1])b.oval(.62*s,0,0,.085,.085,.085,iron,9);b.tube([0,-.9,0],[0,.06,0],.045,0x8d918c,8,.045,true)}).geometry
}

// ---- who works where -------------------------------------------------------
// In the frame of the shop: x along the front, z out into the street, so
// everybody is behind z 0. `w` is the free width, `r` how deep the room is.
// yaw 0 looks into the street, minus a quarter turn along the front.
export const posts={
  smith:w=>[{x:-w*.24,z:-1.12,clip:'chase',hold:['hammer','punch']},{x:w*.24,z:-1.12,clip:'forge',hold:['mallet']}],
  die:w=>[{x:-w*.2+.8,z:-.95,yaw:-PI/2,clip:'press'},{x:w*.25,z:-1.12,clip:'chase',hold:['hammer','punch']}],
  melt:w=>[{x:w*.07,z:-1,yaw:-PI/2,clip:'melt',hold:['tongs']}],
  polish:w=>[{x:w*.23+.27,z:-1.27,clip:'hone',hum:true},{x:-w*.23+.27,z:-1.27,clip:'hone'}],
  jewel:()=>[{x:.1,z:-1.08,clip:'sell'}],scales:()=>[{x:-.2,z:-1.08,clip:'sell'}],boxes:()=>[{x:.1,z:-.98,clip:'sell'}],
  thread:()=>[{x:.2,z:-1.08,clip:'sell'}],cloth:()=>[{x:-.3,z:-1.24,clip:'sell'}],grocer:()=>[{x:.1,z:-1.02,clip:'sell'}],
  bakery:w=>[{x:w*.12,z:-1.06,clip:'sell'}],
  cartons:w=>[{x:-w*.16,z:-.36,clip:'fold',usual:'talk'}],sacks:()=>[{x:.32,z:-.42,clip:'fold',usual:'talk'}],
  toys:()=>[{x:-.2,z:-1.08,clip:'sell'}],bangles:()=>[{x:.15,z:-1.08,clip:'sell'}],plastic:()=>[{x:0,z:-.96,clip:'sell'}],perfume:()=>[{x:-.1,z:-1.08,clip:'sell'}],
  conch:w=>[{x:-w*.25,z:-1.12,clip:'saw',hold:['saw','shell']},{x:w*.25,z:-1.12,clip:'file',hold:['file','ring']}],
  shakha:(w,r)=>[{x:-w*.18,z:-r+.52,clip:'sell'}],
  brass:()=>[{x:.1,z:-1.2,clip:'sell'}],music:w=>[{x:w*.02,z:-1.12,clip:'tune',hold:['hammer']}],kite:()=>[{x:-.1,z:-1.04,clip:'sell'}],
  puja:()=>[{x:.1,z:-1.12,clip:'sell'}],garland:w=>[{x:-w*.09,z:-1.08,clip:'string',hold:['flowers']},{x:w*.27,z:-1.1,clip:'sell'}]
}
export const working=clip=>clip!=='sell'&&clip!=='fold'
