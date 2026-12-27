// How people in Uttara and Nikunja move and what they wear or carry: a
// laughter club in step, a child at the wicket, an angler, somebody bent over
// a carrom board, shawls and woollen caps on a winter morning. The clips are
// baked by street-crowd.js; what the old lanes already have (selling, pouring
// tea, looking through goods) is taken from old-lane-craft.js.
import {P,sit,stand} from './hall-poses.js'
import {clips as lane,things as lanes,touch} from './old-lane-craft.js'
import {moves} from './street-crowd.js'
import {Batch} from './streetlife-geometry.js'

const {sin,cos,abs,max,min,PI}=Math,TAU=PI*2
const smooth=t=>{t=min(1,max(0,t));return t*t*(3-2*t)}
const mix=(a,b,t)=>a+(b-a)*t
const put=(p,i,...v)=>{for(let k=0;k<v.length;k++)p[i+k]=v[k]}
const mouth=(u,t)=>u.talk?.(max(0,.35+.35*sin(t*17)*sin(t*7.3)),t)
// Between the points [k,x,y,z] of a hand's path.
function along(list,k){
  for(let i=1;i<list.length;i++)if(k<=list[i][0]){
    const a=list[i-1],b=list[i],t=smooth((k-a[0])/(b[0]-a[0]))
    return [mix(a[1],b[1],t),mix(a[2],b[2],t),mix(a[3],b[3],t)]
  }
  return list.at(-1).slice(1)
}
function squat(p){
  p.fill(0)
  put(p,P.hip,0,.3,.13);p[P.turn]=-.1;p[P.chest]=-.3;p[P.head]=.26
  put(p,P.footL,-.17,.084,-.13,.25,0);put(p,P.footR,.17,.084,-.13,-.25,0)
  put(p,P.flareL,.35,.35);p[P.curl]=.3
  return p
}
// Moments within a clip that a ball or a shuttlecock waits for.
export const beats={release:.6,hit:.42,throw:.46,smash:.5}
export const benchHeight=.5,chairHeight=.43

export const clips={
  jog:{gait:2.25,frames:22},stroll:{gait:.95,frames:24},
  // ---- the park at half past six
  laugh:{seconds:6,frames:46,act:mouth,pose(p,k){
    stand(p)
    if(k<.46){
      const c=abs(sin(k/.46*PI*5))
      p[P.hip+1]=.895-.02*c;p[P.chest]=-.05;p[P.smile]=.6;p[P.curl]=0
      touch(p,P.handL,-.045-.13*c,1.17,-.35);touch(p,P.handR,.045+.13*c,1.17,-.35)
    }else{
      const u=sin((k-.46)/.54*PI),s=.02*sin(k*TAU*9)*u
      p[P.chest]=.17*u+s;p[P.head]=.26*u;p[P.smile]=.6+.4*u;p[P.curl]=.05
      touch(p,P.handL,-.12-.32*u,1.17+.72*u,-.35+.27*u);touch(p,P.handR,.12+.32*u,1.17+.72*u,-.35+.27*u)
    }
  }},
  stretch:{seconds:7,frames:30,pose(p,k){
    const a=sin(k*TAU),l=max(0,a),r=max(0,-a)
    stand(p);p[P.chest+2]=.3*a;p[P.head+2]=.12*a
    touch(p,P.handL,-.27-.1*r+.32*l,.86+1.02*r,-.05);touch(p,P.handR,.27+.1*l-.32*r,.86+1.02*l,-.05)
    // Whichever arm is up reaches over the head to the other side.
  }},
  // ---- a guard, day and night
  guard:{seconds:9,frames:18,pose(p,k){
    const a=k*TAU
    sit(p,chairHeight);p[P.chest]=.05;p[P.head]=.02;p[P.head+1]=.55*sin(a);p[P.chest+1]=.1*sin(a)
    touch(p,P.handL,-.19,.62,-.3);touch(p,P.handR,.21,.62,-.3)
  }},
  doze:{seconds:7,frames:14,pose(p,k){
    const a=k*TAU
    sit(p,chairHeight);p[P.chest]=-.16+.02*sin(a);p[P.head]=-.5+.05*sin(a);p[P.head+1]=.14
    touch(p,P.handL,-.06,.66,-.16);touch(p,P.handR,.08,.68,-.17)
  }},
  // ---- on a bench
  bench:{seconds:8,frames:16,pose(p,k){sit(p,benchHeight);p[P.head+1]=.3*sin(k*TAU);p[P.head]=.04*sin(k*TAU*2)}},
  benchtalk:{seconds:7.4,frames:44,act:mouth,pose(p,k){
    const a=k*TAU,v=max(0,sin(a)),w=max(0,sin(a*2+.8))
    sit(p,benchHeight);p[P.chest]=-.07;p[P.chest+1]=.1*sin(a);p[P.head+1]=.22*sin(a*.99+.6);p[P.head]=.05*sin(a*3)
    touch(p,P.handL,-.13-.05*w,.73+.2*w,-.3-.05*w);touch(p,P.handR,.15+.07*v,.75+.32*v,-.3-.08*v);p[P.curl]=.2;p[P.smile]=.35
  }},
  // ---- cricket with a taped tennis ball. The batter stands side on, so his
  // left shoulder and his eyes point at the bowler.
  bat:{seconds:3,frames:18,pose(p,k){
    const tap=max(0,sin(k*TAU*2))**6
    stand(p);put(p,P.hip,0,.84,.02);p[P.chest]=-.24;p[P.chest+1]=.34;p[P.head]=.1;p[P.head+1]=.85
    put(p,P.footL,-.2,.084,-.02,.1,0);put(p,P.footR,.2,.084,.02,-.1,0)
    touch(p,P.handL,.1,.73-.03*tap,-.27);touch(p,P.handR,.16,.66-.03*tap,-.25);p[P.curl]=.95
  }},
  hit:{seconds:1,frames:26,pose(p,k){
    stand(p);put(p,P.hip,0,.86,.01);put(p,P.footL,-.27,.084,-.05,.2,0);put(p,P.footR,.21,.084,.03,-.1,0)
    const [x,y,z]=along([[0,.16,.66,-.25],[.2,.36,1.12,.02],[.36,.18,.72,-.34],[.5,-.24,.86,-.42],[.72,-.46,1.42,-.12],[1,.16,.66,-.25]],k)
    p[P.chest]=-.2;p[P.chest+1]=mix(-.2,.75,smooth((k-.15)/.4))*(k>.8?1-smooth((k-.8)/.2)*.5:1);p[P.head+1]=.7;p[P.head]=.06
    touch(p,P.handL,x-.05,y+.06,z);touch(p,P.handR,x+.02,y,z);p[P.curl]=.95
  }},
  bowl:{seconds:1.5,frames:30,pose(p,k){
    stand(p)
    const [x,y,z]=along([[0,.25,.95,-.1],[.25,.3,.95,.32],[.48,.22,1.96,.06],[.6,.14,1.72,-.42],[.78,-.12,.86,-.4],[1,.25,.95,-.1]],k),lean=smooth((k-.4)/.3)*(1-smooth((k-.85)/.15))
    p[P.chest]=.1-.42*lean;p[P.chest+1]=mix(-.35,.35,smooth((k-.35)/.3));p[P.head]=.2*lean;p[P.hip+2]=-.05*lean
    const s=smooth((k-.3)/.25)*(1-smooth((k-.85)/.15));put(p,P.footL,-.1,.084,-.34*s,0,0);put(p,P.footR,.1,.084+.1*s*(1-lean),.3*s,0,0);p[P.hip+1]=.895-.05*s
    touch(p,P.handL,-.2,1.5-.6*lean,-.3+.1*lean);touch(p,P.handR,x,y,z);p[P.curl]=.6
  }},
  throw:{seconds:1.2,frames:24,pose(p,k){
    stand(p)
    const [x,y,z]=along([[0,.25,.95,-.1],[.28,.36,1.6,.24],[.46,.18,1.72,-.4],[.66,-.05,.95,-.36],[1,.25,.95,-.1]],k)
    p[P.chest+1]=mix(-.3,.3,smooth((k-.2)/.3))*(1-smooth((k-.8)/.2));p[P.chest]=-.16*smooth((k-.3)/.2)*(1-smooth((k-.8)/.2))
    touch(p,P.handL,-.25,1,-.24);touch(p,P.handR,x,y,z);p[P.curl]=.5
  }},
  keep:{seconds:3,frames:12,pose(p,k){
    squat(p);p[P.hip+1]=.42;p[P.chest]=-.42;p[P.head]=.42;p[P.hip+1]+=.02*sin(k*TAU)
    touch(p,P.handL,-.05,.36,-.44);touch(p,P.handR,.05,.36,-.44);p[P.curl]=.1
  }},
  ready:{seconds:4,frames:14,pose(p,k){
    stand(p);put(p,P.hip,0,.8,.12);p[P.chest]=-.55;p[P.head]=.48;p[P.head+1]=.12*sin(k*TAU)
    put(p,P.footL,-.2,.084,0,.1,0);put(p,P.footR,.2,.084,0,-.1,0);touch(p,P.handL,-.17,.6,-.2);touch(p,P.handR,.17,.6,-.2);p[P.curl]=.4
  }},
  cheer:{seconds:1.6,frames:22,act:mouth,pose(p,k){
    const u=sin(k*PI)
    stand(p);p[P.hip+1]=.895+.05*abs(sin(k*TAU));p[P.chest]=.06*u;p[P.smile]=1;p[P.curl]=.7
    touch(p,P.handL,-.25-.06*u,.95+.85*u,-.1);touch(p,P.handR,.25+.06*u,.95+.85*u,-.1)
  }},
  // ---- badminton under a bulb: one stroke in every round
  rally:{seconds:2.4,frames:40,pose(p,k){
    stand(p);const s=smooth((k-.34)/.16)*(1-smooth((k-.56)/.2)),sway=sin(k*TAU)
    const [x,y,z]=along([[0,.26,1.05,-.3],[.3,.34,1.45,.12],[.5,.2,1.98,-.22],[.62,-.02,1.1,-.42],[.8,.26,1.05,-.3],[1,.26,1.05,-.3]],k)
    p[P.hip+1]=.84+.05*s;p[P.hip]=.05*sway;p[P.chest]=-.14+.1*s;p[P.head]=.12+.2*s;p[P.chest+1]=mix(-.3,.3,smooth((k-.4)/.2))*(1-smooth((k-.75)/.25))
    put(p,P.footL,-.18+.05*sway,.084,-.1,.1,0);put(p,P.footR,.18+.05*sway,.084,.1,-.1,0)
    touch(p,P.handL,-.27,1.15,-.28);touch(p,P.handR,x,y,z);p[P.curl]=.8
  }},
  // ---- a bicycle, in the measures of cycle-rider.js
  pedal:{seconds:1,frames:20,pose(p,k){
    const a=k*TAU
    p.fill(0);put(p,P.hip,0,.954,.206);p[P.chest]=-.42;p[P.head]=.38
    for(const [s,at] of [[-1,P.footL],[1,P.footR]])put(p,at,s*.148,.404+s*.168*cos(a),.155-s*.168*sin(a),-s*.08,0)
    touch(p,P.handL,-.272,1.124,-.249);touch(p,P.handR,.272,1.124,-.249);p[P.curl]=.8
  }},
  // ---- the high street
  shout:{seconds:4.6,frames:40,act:mouth,pose(p,k){
    const a=k*TAU,w=sin(a*2)
    stand(p);p[P.chest]=.03;p[P.chest+1]=.18*sin(a);p[P.head]=.08;p[P.head+1]=.35*sin(a)
    touch(p,P.handL,-.11,1.5,-.2);touch(p,P.handR,.32+.06*w,1.42+.2*abs(w),-.3);p[P.curl]=.55
  }},
  beckon:{seconds:3.6,frames:34,act:mouth,pose(p,k){
    const a=k*TAU,w=sin(a*3)
    stand(p);p[P.chest+1]=-.2+.08*sin(a);p[P.head+1]=.4*sin(a);p[P.head]=.06
    touch(p,P.handL,-.12,1.12,-.26);touch(p,P.handR,.5-.1*max(0,w),1.3+.22*max(0,w),-.26);p[P.curl]=.35
  }},
  selfie:{seconds:7,frames:20,pose(p,k){
    const a=k*TAU
    stand(p);p[P.head]=.1;p[P.head+1]=-.2+.1*sin(a);p[P.head+2]=.1*sin(a);p[P.smile]=.9;p[P.chest]=.04
    touch(p,P.handR,.26,1.55+.02*sin(a*2),-.46);touch(p,P.handL,-.25,.84,-.05);p[P.curl]=.6
  }},
  rail:{seconds:9,frames:18,pose(p,k){
    const a=k*TAU
    stand(p);p[P.hip+2]=.1;p[P.chest]=-.36;p[P.head]=.2+.06*sin(a*2);p[P.head+1]=.5*sin(a)
    touch(p,P.handL,-.13,1.12,-.36);touch(p,P.handR,.13,1.12,-.36);p[P.curl]=.3
  }},
  // On the driver's saddle of a parked rickshaw, waiting.
  saddle:{seconds:8,frames:16,pose(p,k){
    sit(p,.78);p[P.chest]=-.2;p[P.head]=.1;p[P.head+1]=.45*sin(k*TAU)
    put(p,P.footL,-.2,.38,-.24,.1,0);put(p,P.footR,.2,.38,-.24,-.1,0)
    touch(p,P.handL,-.12,.98,-.22);touch(p,P.handR,.12,.98,-.22);p[P.curl]=.5
  }},
  // ---- the kitchen market, everybody low behind their goods
  low:{seconds:7.6,frames:36,act:mouth,pose(p,k){
    const a=k*TAU,v=smooth(sin(a)*2)
    sit(p,.2);p[P.chest]=-.16;p[P.chest+1]=.16*sin(a);p[P.head]=.1;p[P.head+1]=.3*sin(a)
    touch(p,P.handL,-.2,.5,-.34);touch(p,P.handR,.22+.06*v,.5+.22*v,-.42);p[P.curl]=.35
  }},
  cut:{seconds:3.2,frames:28,pose(p,k){
    const a=k*TAU,v=.5+.5*sin(a*2)
    sit(p,.16);p[P.chest]=-.36-.06*v;p[P.head]=-.1
    touch(p,P.handL,-.09,.4,-.34-.12*v);touch(p,P.handR,.09,.4,-.34-.12*v);p[P.curl]=.8
  }},
  // ---- the lake. The rod hangs on the chest, so the chest keeps still.
  angle:{seconds:10,frames:20,pose(p,k){
    sit(p,.42);p[P.chest]=-.12;p[P.head]=-.02+.04*sin(k*TAU);p[P.head+1]=.12*sin(k*TAU*2)
    put(p,P.footL,-.13,.1,-.34,.12,0);put(p,P.footR,.13,.06,-.36,-.12,0)
    touch(p,P.handL,-.02,.66,-.36);touch(p,P.handR,.05,.6,-.2);p[P.curl]=.9
  }},
  toss:{seconds:1.6,frames:22,pose(p,k){
    const [x,y,z]=along([[0,.12,.72,-.24],[.3,.24,.8,-.1],[.5,.2,1.02,-.6],[.7,.18,.9,-.5],[1,.12,.72,-.24]],k)
    sit(p,benchHeight);p[P.chest]=-.08-.12*sin(k*PI);touch(p,P.handR,x,y,z);p[P.curl]=.2;p[P.smile]=.5
  }},
  // ---- the tea corner
  strike:{seconds:6,frames:30,pose(p,k){
    // A long look along the line, then one finger.
    const f=max(0,sin((k-.82)*PI/.1))*(k>.82&&k<.92?1:0)
    stand(p);put(p,P.hip,0,.84,.16);p[P.chest]=-.62;p[P.head]=.2;p[P.head+1]=.06*sin(k*TAU*2)
    put(p,P.footL,-.17,.084,-.06,.1,0);put(p,P.footR,.17,.084,.14,-.1,0)
    touch(p,P.handL,-.3,.87,-.36);touch(p,P.handR,.04,.89,-.46-.05*f);p[P.curl]=.5-.4*f
  }},
  watch:{seconds:8,frames:22,pose(p,k){
    const a=k*TAU
    stand(p);p[P.hip+2]=.05;p[P.chest]=-.2;p[P.head]=-.14;p[P.head+1]=.22*sin(a);p[P.smile]=.3
    touch(p,P.handL,-.13,.87,.17);touch(p,P.handR,.13,.86,.17);p[P.curl]=.5
  }},
  // Long strokes over a shirt on a table that is .87 high.
  iron:{seconds:3.8,frames:26,pose(p,k){
    const a=k*TAU,u=sin(a),v=cos(a)
    stand(p);p[P.chest]=-.24;p[P.chest+1]=.1*u;p[P.head]=-.12
    touch(p,P.handL,-.24,.95,-.34);touch(p,P.handR,.06+.24*u,.98+.02*max(0,v),-.42);p[P.curl]=.8
  }},
  cook:{seconds:5.4,frames:32,pose(p,k){
    const a=k*TAU,v=smooth(sin(a)*2)
    sit(p,.17);p[P.chest]=-.22;p[P.head]=-.12;p[P.head+1]=.15*sin(a)
    touch(p,P.handL,-.2,.46,-.38);touch(p,P.handR,.14,.47+.2*v,-.44+.05*v);p[P.curl]=.6
  }},
  // Two hands round a hot glass.
  warm:{seconds:9,frames:16,pose(p,k){
    const a=k*TAU
    sit(p,benchHeight);p[P.chest]=-.12;p[P.head]=-.05+.05*sin(a);p[P.head+1]=.12*sin(a*2)
    touch(p,P.handL,-.045,.9,-.27);touch(p,P.handR,.045,.9,-.27);p[P.curl]=.6
  }}
}
export const clipOf=name=>clips[name]||lane[name]||moves[name]

// ---- clothes and things ----------------------------------------------------
// Drawn on the resting body: the right fist is at x .247, y .735, the thumb
// towards -z, the top of the head at 1.74.
const R=.247,fist=.735,wood=0x9a6a3c,cream=0xf1e6cf,iron=0x33383a
const made=new Map()
const own=(name,bone,build,set)=>{
  if(!made.has(name)){const b=new Batch();build(b);made.set(name,{geometry:b.geometry(),bone,...set})}
  return made.get(name)
}
// A shawl lies on both shoulders and hangs to the elbows.
const shawl=(name,c,edge)=>()=>own(name,'chest',b=>{
  b.loft(0,0,0,[[1.02,.285,.19,.005],[1.06,.29,.195,.005,0,edge],[1.09,.292,.196,.005],[1.27,.275,.182,.004],[1.385,.232,.155,.004],[1.45,.15,.118,.006],[1.492,.088,.088,.008],[1.5,.066,.07,.008]],c,16)
  // The end that is thrown over one shoulder.
  b.box(-.13,1.24,-.187,.13,.34,.016,edge);b.box(-.13,1.075,-.196,.125,.02,.014,c)
})
const cap=(name,c,roll)=>()=>own(name,'head',b=>b.loft(0,1.632,-.012,[[0,.1,.118,0,0,roll],[.034,.105,.122,0,0,roll],[.04,.1,.116],[.078,.084,.098],[.1,.05,.06],[.107,0,0]],c,14))
export const things={
  ...lanes,
  bat:()=>own('bat','chest',b=>{
    // Low beside the right leg while he waits, see `bat`.
    b.tube([.14,1.03,-.2],[.2,.86,-.16],.017,iron,7,.015,true)
    for(let i=0;i<5;i++){const t=i/5,y=.86-.5*t,x=.2+.13*t;b.box(x+.013,y-.05,-.16+.02*t,.1,.115,.03,i?0xd8b073:0xc99a5b)}
  }),
  racket:()=>own('racket','rightHand',b=>{
    b.tube([R,fist,.02],[R,fist,-.36],.011,0x2b2f3a,6,.007)
    for(let i=0;i<12;i++){const a=i/12*TAU,c=(i+1)/12*TAU;b.tube([R+.1*cos(a),fist,-.48+.125*sin(a)],[R+.1*cos(c),fist,-.48+.125*sin(c)],.006,0xc23a3a,4)}
    for(let i=-2;i<3;i++){b.tube([R+i*.034,fist,-.59],[R+i*.034,fist,-.37],.0018,cream,3);b.tube([R-.09,fist,-.48+i*.04],[R+.09,fist,-.48+i*.04],.0018,cream,3)}
  }),
  rod:()=>own('rod','chest',b=>{b.tube([.09,1.02,-.12],[-.03,1.1,-.46],.017,0x6d4a2c,7,.013,true);b.tube([-.03,1.1,-.46],[-.34,1.98,-2.35],.011,0xa8895a,6,.004)},{range:70}),
  shawlRed:shawl('shawlRed',0x7e2f38,0xc79a5a),shawlGrey:shawl('shawlGrey',0x6d6f6c,0xb9b2a0),shawlGreen:shawl('shawlGreen',0x3f5a49,0xcdbb8a),shawlBrown:shawl('shawlBrown',0x7a5a40,0xd9c49c),
  woolCap:cap('woolCap',0x394a63,0x9e3b34),woolGrey:cap('woolGrey',0x55575a,0x3b3d40),
  guardCap:()=>own('guardCap','head',b=>{b.loft(0,1.64,-.01,[[0,.1,.118],[.045,.103,.12],[.05,.12,.135],[.085,.125,.142],[.098,.09,.1],[.1,0,0]],0x27415c,14);b.box(0,1.652,-.142,.15,.012,.075,0x1d2733);b.box(0,1.685,-.137,.03,.028,.006,0xd9b45a)}),
  tee:()=>own('tee','rightHand',b=>{b.box(R,.5,-.05,.05,.42,.36,0xd84a3a);b.box(R,.66,-.05,.056,.13,.56,0xd84a3a);b.box(R+.03,.5,-.05,.004,.14,.16,cream)}),
  notes:()=>own('notes','leftHand',b=>{for(let i=0;i<4;i++)b.box(-R,.745+.008*i,-.09-.01*i,.05,.004,.14,[0xb98a96,0x8ca58c,0xc9a36a,0xa9a0b8][i])}),
  greens:()=>own('greens','rightHand',b=>{
    b.loft(R,.34,-.06,[[0,.05,.1],[.03,.085,.14],[.2,.095,.15],[.27,.07,.12]],0xe7e2d2,10)
    for(let i=0;i<7;i++)b.tube([R+.03*cos(i*2),.58,-.06+.05*sin(i*2)],[R+.09*cos(i*2),.74,-.06+.12*sin(i*2)],.02,i%2?0x4f8a3a:0x6fa346,5,.006)
    b.tube([R,.6,-.13],[R,fist,-.06],.005,cream,4);b.tube([R,.6,.01],[R,fist,-.06],.005,cream,4)
  }),
  wicker:()=>own('wicker','leftHand',b=>{b.loft(-R,.4,-.05,[[0,.09,.13],[.16,.13,.18],[.17,.135,.185],[.12,.115,.165]],0xb8874a,12);for(let i=0;i<5;i++)b.oval(-R+.05*cos(i*2.4),.55,-.05+.09*sin(i*2.4),.045,.035,.045,[0xd8462e,0x6fa346,0xe8d9b8][i%3],7);b.tube([-R,.56,-.2],[-R,fist,-.05],.006,0x8a5f30,4);b.tube([-R,.56,.1],[-R,fist,-.05],.006,0x8a5f30,4)}),
  bagPink:()=>lanes.bagRed()
}
export const holdsFor=names=>Object.fromEntries([...new Set(names.flat().filter(Boolean))].map(n=>[n,{...things[n]()}]))
export const shawls=['shawlRed','shawlGrey','shawlGreen','shawlBrown'],caps=['woolCap','woolGrey']
