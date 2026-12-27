// How people at Gulshan 2, in front of the school and in Banani move, and what
// they carry: a card at the reader, a salute at the boom, a paddle and a
// whistle, a plate eaten standing, the box on a rider's back. The clips are
// baked by street-crowd.js. They go into the shared lists of uttara-craft.js,
// from which uttara-life.js takes them, all with a `gb` in front so that no
// name meets another one.
import {P,sit,stand} from './hall-poses.js'
import {gear} from './human-campus.js'
import {touch} from './old-lane-craft.js'
import {Batch} from './streetlife-geometry.js'
import {clips as sharedClips,things as sharedThings} from './uttara-craft.js'

const {cos,max,min,PI,sin}=Math,TAU=PI*2
const smooth=t=>{t=min(1,max(0,t));return t*t*(3-2*t)}
const mix=(a,b,t)=>a+(b-a)*t,put=(p,i,...v)=>{for(let k=0;k<v.length;k++)p[i+k]=v[k]}
const mouth=(u,t)=>u.talk?.(max(0,.35+.35*sin(t*17)*sin(t*7.3)),t)
function along(list,k){
  for(let i=1;i<list.length;i++)if(k<=list[i][0]){
    const a=list[i-1],b=list[i],t=smooth((k-a[0])/(b[0]-a[0]))
    return [mix(a[1],b[1],t),mix(a[2],b[2],t),mix(a[3],b[3],t)]
  }
  return list.at(-1).slice(1)
}
// Low plastic stools, the saddle of a parked motorbike, café chairs.
export const stoolHeight=.4,bikeHeight=.79
// One bite: down to the plate, up to the mouth, and a while to chew.
const bites=[[0,.09,1.13,-.33],[.12,.03,1.1,-.35],[.3,.03,1.5,-.17],[.42,.03,1.5,-.17],[.6,.09,1.13,-.33],[1,.09,1.13,-.33]]

export const clips={
  gbSalute:{seconds:2.2,frames:26,pose(p,k){
    const u=smooth(k/.18)*(1-smooth((k-.72)/.2))
    stand(p);p[P.chest]=.03*u;p[P.head]=.05*u
    touch(p,P.handL,-.24,.84,-.03);touch(p,P.handR,mix(.25,.15,u),mix(.84,1.68,u),mix(-.04,-.13,u));put(p,P.flareL,.1,.1+.55*u);p[P.curl]=.2*(1-u)
  }},
  // Card to the reader beside the lane, on the right.
  gbTap:{seconds:1.5,frames:22,pose(p,k){
    const u=smooth(k/.3)*(1-smooth((k-.62)/.3))
    stand(p);p[P.chest]=-.05*u;p[P.chest+1]=-.12*u;p[P.head]=-.16*u;p[P.head+1]=-.2*u
    touch(p,P.handL,-.2,.95,-.16);touch(p,P.handR,mix(.22,.36,u),mix(.9,1.06,u),mix(-.1,-.38,u));p[P.curl]=.7
  }},
  // Wrong pocket, other pocket, back to the first one.
  gbSearch:{seconds:3.4,frames:34,pose(p,k){
    const a=k*TAU,w=sin(a*2)
    stand(p);p[P.chest]=-.14;p[P.chest+1]=.12*sin(a);p[P.head]=-.34+.06*w;p[P.head+1]=.2*sin(a)
    touch(p,P.handL,-.2+.05*w,.92+.05*sin(a*3),-.12);touch(p,P.handR,.21+.04*w,.92-.06*sin(a*3),-.12);p[P.curl]=.6
  }},
  gbPhone:{seconds:6.5,frames:26,pose(p,k){
    const a=k*TAU
    stand(p);p[P.hip]=.03*sin(a);p[P.head]=-.28+.05*sin(a*2);p[P.head+1]=.06*sin(a);p[P.chest]=-.03
    touch(p,P.handR,.07,1.19,-.29);touch(p,P.handL,-.03+.02*sin(a*5),1.17,-.29);p[P.curl]=.65
  }},
  // At the kerb: looks up the road for the bus, and back to nothing.
  gbLookout:{seconds:8,frames:28,pose(p,k){
    const a=k*TAU,u=smooth(sin(a)*2)
    stand(p);p[P.hip+2]=-.03*u;p[P.chest+1]=.45*u;p[P.head+1]=.75*u-.12;p[P.head]=.03
    touch(p,P.handL,-.24,.86,-.04);touch(p,P.handR,mix(.24,.2,u),mix(.86,1.02,u),-.12);p[P.curl]=.4
  }},
  gbWave:{seconds:2.4,frames:28,act:mouth,pose(p,k){
    const u=smooth(k/.2)*(1-smooth((k-.8)/.2)),w=sin(k*TAU*4)
    stand(p);p[P.chest]=.03;p[P.smile]=.9*u;p[P.head]=.06*u
    touch(p,P.handL,-.24,.86,-.04);touch(p,P.handR,mix(.25,.34+.09*w,u),mix(.86,1.86,u),mix(-.04,-.14,u));put(p,P.flareL,.1,.35);p[P.curl]=.1
  }},
  // ---- the crossing: a paddle in one hand, the whistle in the other
  gbGuard:{seconds:7,frames:22,pose(p,k){
    const a=k*TAU
    stand(p);p[P.head+1]=.5*sin(a);p[P.chest+1]=.12*sin(a);p[P.head]=.03
    touch(p,P.handR,.3,1.2,-.22);touch(p,P.handL,-.24,.86,-.05);p[P.curl]=.8
  }},
  gbStop:{seconds:2.6,frames:26,pose(p,k){
    const a=k*TAU
    stand(p);p[P.chest]=.04;p[P.head]=.04+.03*sin(a*3);p[P.head+1]=.12*sin(a)
    touch(p,P.handR,.3,1.2,-.22);touch(p,P.handL,-.03,1.53,-.17);p[P.curl]=.8
  }},
  gbCome:{seconds:2.2,frames:28,act:mouth,pose(p,k){
    const w=max(0,sin(k*TAU*2))
    stand(p);p[P.head+1]=.4;p[P.smile]=.4
    touch(p,P.handR,.3,1.2,-.22);touch(p,P.handL,-.46+.22*w,1.12+.1*w,-.3+.06*w);p[P.curl]=.35
  }},
  // ---- food. The plate hangs on the chest where the left hand holds it.
  gbEat:{seconds:4.6,frames:36,act:(u,t)=>u.talk?.(t%4.6>1.9&&t%4.6<3.9?.16+.14*sin(t*9):0,t),pose(p,k){
    const [x,y,z]=along(bites,k),u=smooth((k-.12)/.18)*(1-smooth((k-.42)/.18))
    stand(p);p[P.chest]=-.05;p[P.head]=-.2+.17*u;p[P.head+1]=.1*sin(k*TAU)
    touch(p,P.handL,-.1,1.1,-.3);touch(p,P.handR,x,y,z);p[P.curl]=.55
  }},
  // A cup, standing: a sip, a look round, and the other hand hangs.
  gbSip:{seconds:6.2,frames:30,pose(p,k){
    const a=k*TAU,u=smooth((sin(a)-.4)*2.6)
    stand(p);p[P.chest]=.02*u;p[P.head]=-.06+.1*u;p[P.head+1]=.3*sin(a*.99+1.2)*(1-u);p[P.smile]=.2
    touch(p,P.handL,-.25,.85,-.05);touch(p,P.handR,mix(.17,.05,u),mix(1.12,1.415,u),mix(-.3,-.215,u));p[P.curl]=.6
  }},
  gbStool:{seconds:4.6,frames:36,act:(u,t)=>u.talk?.(t%4.6>1.9&&t%4.6<3.9?.16+.14*sin(t*9):0,t),pose(p,k){
    const [x,y,z]=along(bites,k),u=smooth((k-.12)/.18)*(1-smooth((k-.42)/.18))
    sit(p,stoolHeight);p[P.chest]=-.1;p[P.head]=-.16+.15*u;p[P.head+1]=.12*sin(k*TAU)
    touch(p,P.handL,-.1,.72,-.3);touch(p,P.handR,x,y-.4,z);p[P.curl]=.55
  }},
  gbStooltalk:{seconds:6.8,frames:40,act:mouth,pose(p,k){
    const a=k*TAU,v=max(0,sin(a)),w=max(0,sin(a*2+.8))
    sit(p,stoolHeight);p[P.chest]=-.06;p[P.chest+1]=.12*sin(a);p[P.head+1]=.3*sin(a+.6);p[P.head]=.05*sin(a*3)
    touch(p,P.handL,-.14-.04*w,.66+.16*w,-.3);touch(p,P.handR,.16+.08*v,.68+.34*v,-.3-.08*v);p[P.curl]=.2;p[P.smile]=.5
  }},
  // On a café chair at a table: a cup, or only the elbows.
  gbTable:{seconds:7.6,frames:30,pose(p,k){
    const a=k*TAU,u=smooth((sin(a)-.55)*3)
    sit(p,.45);p[P.chest]=-.14;p[P.head]=-.04;p[P.head+1]=.34*sin(a*.99+1)
    touch(p,P.handL,-.14,.8,-.32);touch(p,P.handR,mix(.13,.03,u),mix(.82,1.12,u),mix(-.33,-.2,u));p[P.curl]=.5
  }},
  gbTabletalk:{seconds:6.4,frames:38,act:mouth,pose(p,k){
    const a=k*TAU,v=max(0,sin(a)),w=max(0,sin(a*2+.8))
    sit(p,.45);p[P.chest]=-.1;p[P.chest+1]=.1*sin(a);p[P.head+1]=.24*sin(a+.6);p[P.head]=.05*sin(a*3)
    touch(p,P.handL,-.16-.05*w,.82+.12*w,-.34);touch(p,P.handR,.17+.08*v,.84+.26*v,-.36);p[P.curl]=.2;p[P.smile]=.45
  }},
  // Turns the skewers one after the other, close to the coals.
  gbGrill:{seconds:4.2,frames:32,pose(p,k){
    const a=k*TAU,s=sin(a),t=sin(a*4)
    stand(p);p[P.chest]=-.16;p[P.chest+1]=.14*s;p[P.head]=-.2+.04*t;p[P.head+1]=.12*s
    touch(p,P.handL,-.17+.12*s,1.0,-.42+.02*t);touch(p,P.handR,.19+.12*s,1.02+.03*max(0,t),-.42);put(p,P.flareL,.2+.2*t,.2-.2*t);p[P.curl]=.8
  }},
  // A long ladle round the pot, then a bowl.
  gbStir:{seconds:4.8,frames:34,pose(p,k){
    const a=k*TAU*2
    stand(p);p[P.chest]=-.16;p[P.head]=-.22;p[P.chest+1]=.06*sin(a)
    touch(p,P.handL,-.2,.98,-.3);touch(p,P.handR,.1+.13*cos(a),1.16,-.42+.08*sin(a));p[P.curl]=.85
  }},
  // ---- riders
  gbBike:{seconds:8,frames:22,pose(p,k){
    const a=k*TAU
    sit(p,bikeHeight);put(p,P.footL,-.3,.09,-.1,.25,0);put(p,P.footR,.3,.09,-.12,-.25,0)
    p[P.chest]=-.08;p[P.head]=-.3+.05*sin(a*2);p[P.head+1]=.08*sin(a)
    touch(p,P.handR,.07,1.12,-.27);touch(p,P.handL,-.13,.92,-.24);p[P.curl]=.6
  }},
  gbBikewatch:{seconds:8,frames:22,pose(p,k){
    const a=k*TAU
    sit(p,bikeHeight);put(p,P.footL,-.3,.09,-.1,.25,0);put(p,P.footR,.3,.09,-.12,-.25,0)
    p[P.chest]=-.04;p[P.head]=.02;p[P.head+1]=.6*sin(a);p[P.chest+1]=.15*sin(a)
    touch(p,P.handR,.17,.9,-.22);touch(p,P.handL,-.17,.9,-.22);p[P.curl]=.4
  }},
  gbRide:{seconds:3,frames:8,pose(p,k){
    sit(p,bikeHeight);put(p,P.footL,-.17,.3,-.18,.1,0);put(p,P.footR,.17,.3,-.18,-.1,0)
    p[P.chest]=-.2+.01*sin(k*TAU);p[P.head]=.1;touch(p,P.handL,-.31,1.0,-.44);touch(p,P.handR,.31,1.0,-.44);put(p,P.flareL,.35,.35);p[P.curl]=.85
  }},
  // Two people look at the same water and one of them points.
  gbPoint:{seconds:5.2,frames:34,act:mouth,pose(p,k){
    const u=smooth(sin(k*TAU)*2)
    sit(p,.5);p[P.chest]=-.03;p[P.chest+1]=-.12*u;p[P.head+1]=-.2*u+.1;p[P.smile]=.5
    touch(p,P.handL,-.13,.74,-.28);touch(p,P.handR,mix(.15,.3,u),mix(.75,1.24,u),mix(-.28,-.6,u));p[P.curl]=mix(.4,.1,u)
  }},
  // Covers the flasks and sits with folded hands until the prayer is over.
  gbStill:{seconds:9,frames:14,pose(p,k){
    sit(p,.36);p[P.chest]=-.1+.01*sin(k*TAU);p[P.head]=-.2;touch(p,P.handL,-.05,.66,-.26);touch(p,P.handR,.05,.67,-.26);p[P.curl]=.4
  }},
  // Tea from a flask, sitting low.
  gbFlask:{seconds:5.6,frames:34,pose(p,k){
    const a=k*TAU,u=smooth((sin(a)+.1)*2)
    sit(p,.36);p[P.chest]=-.18;p[P.head]=-.14;p[P.head+1]=.16*sin(a)
    touch(p,P.handL,-.12,.72,-.4);touch(p,P.handR,.06,mix(.66,.96,u),-.38);p[P.curl]=.8
  }}
}

// ---- things ---------------------------------------------------------------
// Drawn on the resting body: fists at x .247, y .735, thumb towards -z. What is
// held in front hangs on the chest, where a turning wrist cannot spill it.
const R=.247,fist=.735,steel=0xb4bdbf,ink=0x20262a
const made=new Map()
const own=(name,bone,build,set)=>()=>{
  if(!made.has(name)){const b=new Batch();build(b);made.set(name,{geometry:b.geometry(),bone,...set})}
  return made.get(name)
}
const strap=(b,c,w=.012)=>{for(const s of [-1,1])b.tube([s*.075,1.49,-.05],[s*.012,1.23,-.172],w*.42,c,4)}
const box=(b,c,edge)=>{b.box(0,1.27,.33,.43,.42,.36,c);b.box(0,1.49,.33,.45,.03,.38,edge);b.box(0,1.27,.512,.3,.16,.006,0xf3efe2);b.box(0,1.27,.517,.2,.03,.005,edge);for(const s of [-1,1])b.tube([s*.13,1.45,.13],[s*.14,1.2,-.165],.013,ink,4)}
const helmet=c=>b=>{
  b.loft(0,1.585,.0,[[0,.118,.135],[.08,.138,.155],[.16,.128,.146],[.225,.085,.1],[.25,0,0]],c,14)
  b.box(0,1.68,-.138,.2,.085,.03,0x141a1d)
}
const poncho=(c,edge)=>b=>b.loft(0,0,0,[[.74,.33,.26,.01,0,edge],[.78,.325,.255,.01],[1.1,.3,.225,.01],[1.36,.24,.17,.006],[1.46,.15,.125,.006],[1.5,.085,.085,.008]],c,14)
const parcel=(b,s,y,c)=>{b.box(s*R,y,-.06,.13,.26,.2,c);b.box(s*R+s*.067,y,-.06,.004,.1,.1,0xf6efdc);for(const z of [-.12,0])b.tube([s*R,y+.13,z],[s*R,fist,-.06],.004,0x8a6a45,3)}
// Cloth that only covers the front of the body: sections of height, half width,
// half depth and how far round it goes to either side.
const front=(b,sections,col)=>{
  const n=8;let prev
  for(const [y,w,d,reach] of sections){
    const k=b.p.length/3
    for(let j=0;j<=n;j++){const t=-PI/2-reach+2*reach*j/n;b.point(w*cos(t),y,d*sin(t),col);if(prev!==undefined&&j<n){b.tri(prev+j,k+j,prev+j+1);b.tri(prev+j+1,k+j,k+j+1)}}
    prev=k
  }
}
// Paper is pale and clay is red, or nobody would see it in a brown hand.
// The arm hangs in the shape these are drawn on. Whoever walks carries the cup
// upright beside him; on a raised arm the thumb is on top, so there the cup
// stands towards the thumb.
const mug=(b,c,rim,up)=>{
  const at=up?t=>[R-.012,.722,.02-t]:t=>[R-.012,.69+t,-.05]
  b.tube(at(0),at(.082),.024,c,10,.032,true);b.tube(at(.078),at(.086),.034,rim,10,.034,true);b.tube(at(.0862),at(.087),.028,0x8a5230,10,.028,true)
}
export const things={
  gbCard:own('gbCard','chest',b=>{strap(b,0x1f4f8a);b.box(0,1.185,-.178,.062,.088,.006,0xf4f3ec);b.box(0,1.215,-.182,.06,.022,.004,0x1f4f8a);b.box(-.012,1.18,-.182,.022,.028,.004,0x8a6a55)}),
  gbCardRed:own('gbCardRed','chest',b=>{strap(b,0xa22c35);b.box(0,1.185,-.178,.062,.088,.006,0xf4f3ec);b.box(0,1.215,-.182,.06,.022,.004,0xa22c35);b.box(-.012,1.18,-.182,.022,.028,.004,0x6d4f3e)}),
  // A laptop bag on the right hip, its strap across to the other shoulder.
  gbLaptop:own('gbLaptop','chest',b=>{b.box(.3,.86,.03,.085,.27,.38,0x262b30);b.box(.345,.83,.03,.006,.15,.3,0x353c42);b.tube([.29,.99,-.1],[-.11,1.475,-.03],.011,0x1c2023,4);b.tube([.29,.99,.15],[-.11,1.475,.05],.011,0x1c2023,4)}),
  gbBag:()=>gear('bag',0x33383d),
  gbPhone:own('gbPhone','chest',b=>{b.box(.045,1.225,-.325,.072,.145,.01,0x15191c);b.box(.045,1.226,-.3185,.062,.128,.003,0xbfd9e6)}),
  gbCup:own('gbCup','rightHand',b=>mug(b,0xf6f2e8,0xffffff)),gbClay:own('gbClay','rightHand',b=>mug(b,0xc4622f,0xd87a42)),
  gbCupUp:own('gbCupUp','rightHand',b=>mug(b,0xf6f2e8,0xffffff,true)),gbClayUp:own('gbClayUp','rightHand',b=>mug(b,0xc4622f,0xd87a42,true)),
  gbPlate:own('gbPlate','chest',b=>{
    b.loft(-.03,1.115,-.36,[[0,.06,.06],[.01,.105,.105],[.022,.118,.118],[.016,.105,.105]],0xf1efe8,14)
    for(let i=0;i<7;i++){const a=i*2.4;b.oval(-.03+.05*cos(a),1.137,-.36+.05*sin(a),.026,.018,.026,[0xb5652c,0xd8a24a,0x8a3f22,0x6f9a45][i%4],6)}
  }),
  gbPlateLow:own('gbPlateLow','chest',b=>{
    b.loft(-.03,1.165,-.33,[[0,.06,.06],[.01,.105,.105],[.022,.118,.118],[.016,.105,.105]],0xf1efe8,14)
    for(let i=0;i<7;i++){const a=i*2.4;b.oval(-.03+.05*cos(a),1.187,-.33+.05*sin(a),.026,.018,.026,[0xb5652c,0xd8a24a,0x8a3f22,0x6f9a45][i%4],6)}
  }),
  gbParcel:own('gbParcel','leftHand',b=>parcel(b,-1,.5,0xb98d5a)),gbParcelR:own('gbParcelR','rightHand',b=>parcel(b,1,.5,0xb98d5a)),
  gbBottle:own('gbBottle','leftHand',b=>{b.tube([-R,.48,-.05],[-R,.66,-.05],.036,0x3f93c4,9,.036,true);b.tube([-R,.66,-.05],[-R,.7,-.05],.024,0xf0efe8,8,.022,true);b.tube([-R,.69,-.08],[-R,fist,-.05],.005,0xd8462e,3)}),
  gbBottlePink:own('gbBottlePink','leftHand',b=>{b.tube([-R,.5,-.05],[-R,.66,-.05],.036,0xd8628f,9,.036,true);b.tube([-R,.66,-.05],[-R,.7,-.05],.024,0xf4e06a,8,.022,true);b.tube([-R,.69,-.08],[-R,fist,-.05],.005,0x3f93c4,3)}),
  gbPaddle:own('gbPaddle','chest',b=>{
    b.tube([.3,1.0,-.22],[.3,1.74,-.22],.014,0xe9e6da,6,.014,true)
    for(const [r,c,d] of [[.16,0xf4f1e6,0],[.143,0xc62f2f,.004]])for(const s of [-1,1])b.tube([.3,1.88,-.22+s*(.004+d)],[.3,1.88,-.22+s*(.009+d)],r,c,14,r,true)
    for(const s of [-1,1])b.box(.3,1.88,-.22+s*.016,.18,.035,.004,0xf4f1e6)
  }),
  gbVest:own('gbVest','chest',b=>b.loft(0,0,0,[[.98,.19,.135],[1.04,.196,.14,0,0,0xe9efe4],[1.1,.196,.142],[1.3,.2,.14],[1.42,.16,.125],[1.475,.1,.1]],0xd6e23c,14)),
  gbBoxGreen:own('gbBoxGreen','chest',b=>box(b,0x1f7f5c,0x155a41)),gbBoxOrange:own('gbBoxOrange','chest',b=>box(b,0xdf6b25,0xa84a14)),
  gbHelmet:own('gbHelmet','head',helmet(0x25323c)),gbHelmetRed:own('gbHelmetRed','head',helmet(0xa52c2c)),
  gbRain:own('gbRain','chest',poncho(0x2f6f9a,0x24577a)),gbRainYellow:own('gbRainYellow','chest',poncho(0xd9b52e,0xb08f1c)),
  // The shirt of a security firm that nobody has heard of, whatever is under it.
  gbUniform:own('gbUniform','chest',b=>{
    b.loft(0,0,0,[[.9,.194,.144],[1.1,.198,.144],[1.3,.203,.143],[1.42,.172,.133],[1.485,.108,.108]],0x24344f,14)
    b.box(.085,1.32,-.147,.075,.03,.012,0xd8b84a);b.box(-.09,1.315,-.147,.08,.022,.012,0xf0ece0);b.loft(0,0,0,[[.93,.198,.148],[.97,.198,.148]],0x1c2024,14)
  }),
  gbApron:own('gbApron','chest',b=>{front(b,[[.7,.205,.168,1.15],[.99,.2,.152,1.2],[1.02,.2,.15,.74],[1.36,.198,.147,.6]],0x7a1f28);front(b,[[.8,.209,.17,.5],[.93,.207,.163,.5]],0x5f1720);for(const s of [-1,1])b.tube([s*.1,1.35,-.135],[s*.07,1.5,-.02],.008,0x4f141a,3)}),
  gbCook:own('gbCook','head',b=>b.loft(0,1.66,-.01,[[0,.103,.12],[.07,.106,.123],[.08,.1,.115],[.085,0,0]],0xf2efe6,12)),
  gbRoses:own('gbRoses','leftHand',b=>{b.loft(-R,.56,-.05,[[0,.05,.05],[.12,.1,.1],[.13,.09,.09]],0xa9773c,10);for(let i=0;i<13;i++){const a=i*2.4,r=.02*Math.sqrt(i*2);b.tube([-R,.6,-.05],[-R+r*cos(a),.78+.02*(i%3),-.05+r*sin(a)],.004,0x3f7437,3);b.oval(-R+r*cos(a),.79+.02*(i%3),-.05+r*sin(a),.022,.02,.022,i%4?0xb8223a:0xf4eee0,6)}}),
  gbSteel:own('gbSteel','rightHand',b=>{b.tube([R,.5,-.06],[R,.62,-.06],.05,steel,10,.055,true)})
}
for(const [list,mine] of [[sharedClips,clips],[sharedThings,things]])for(const [name,v] of Object.entries(mine))list[name]??=v
