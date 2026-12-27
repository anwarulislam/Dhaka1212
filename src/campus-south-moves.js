// How people sit on the steps of the Shaheed Minar, sweep them, take pictures,
// water plants and sell clay horses, and what they hold while they do it. The
// clips are baked by street-crowd.js.
import {P,createPose,grass,sit,stand} from './hall-poses.js'
import {gear} from './human-campus.js'
import {things,touch} from './old-lane-craft.js'
import {moves} from './street-crowd.js'
import {Batch} from './streetlife-geometry.js'

const {abs,cos,max,min,PI,sin}=Math,TAU=PI*2
const smooth=t=>{t=min(1,max(0,t));return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t
const put=(p,i,...v)=>{for(let k=0;k<v.length;k++)p[i+k]=v[k]}
const mouth=(u,t)=>u.talk?.(max(0,.35+.35*sin(t*17)*sin(t*7.3)),t)
// A step of 15 cm: the feet rest two steps further down.
function step(p,k,lean=-.1){
  sit(p,.3)
  put(p,P.footL,-.13,.235,-.56,.16,0);put(p,P.footR,.12,.235,-.52,-.12,0)
  p[P.chest]=lean+.012*sin(k*TAU);p[P.head]=.06+.03*sin(k*TAU);p[P.head+1]=.16*sin(k*TAU+.6)
  touch(p,P.handL,-.13,.62,-.3);touch(p,P.handR,.14,.61,-.3);p[P.curl]=.35
  return p
}
const tellHands=(p,k,y,z)=>{const a=sin(k*TAU),b=sin(k*TAU*3);touch(p,P.handR,.22+.05*a,y+.08*b,z);touch(p,P.handL,-.14,y-.08+.04*sin(k*TAU*2),z+.03);p[P.curl]=.12;p[P.smile]=.3;p[P.head+1]=.26*a}
const book=(p,y,z)=>{touch(p,P.handL,-.12,y,z);touch(p,P.handR,.13,y,z);p[P.curl]=.6;p[P.head]=-.36}
const seat=(p,h,k)=>{sit(p,h);p[P.chest]=-.04+.012*sin(k*TAU);p[P.head+1]=.22*sin(k*TAU+.8);p[P.head]=.03*sin(k*TAU*2)}
// Both hands on a long broom that swings from one side to the other.
function broom(p,k){
  const w=sin(k*TAU)
  stand(p);p[P.chest]=-.3;p[P.chest+1]=.16*w;p[P.head]=-.24
  touch(p,P.handR,.16+.1*w,.98,-.34);touch(p,P.handL,.02+.12*w,1.18,-.22);p[P.curl]=.85
}
const clips={
  idle:moves.idle,walk:moves.walk,slow:moves.slow,hurry:moves.hurry,talk:moves.talk,listen:moves.listen,phone:moves.phone,umbrella:moves.umbrella,
  umbrellaStand:{seconds:7,frames:14,arms:hand=>hand(1,[.19,1.2,-.24],.9)},
  // ---- sitting
  step:{seconds:7.6,frames:16,pose:(p,k)=>{step(p,k)}},
  stepTalk:{seconds:5.8,frames:32,act:mouth,pose(p,k){step(p,k,-.06);tellHands(p,k,.86,-.3)}},
  stepReads:{seconds:9,frames:14,pose(p,k){step(p,k,-.2);book(p,.78,-.34)}},
  kerb:{seconds:7.2,frames:16,pose(p,k){seat(p,.3,k);touch(p,P.handL,-.3,.42,.02);touch(p,P.handR,.12,.6,-.28)}},
  kerbTalk:{seconds:5.6,frames:32,act:mouth,pose(p,k){seat(p,.3,k);tellHands(p,k,.9,-.28)}},
  kerbReads:{seconds:9,frames:14,pose(p,k){seat(p,.3,k);p[P.chest]=-.2;book(p,.8,-.32)}},
  bench:{seconds:7.4,frames:16,pose(p,k){seat(p,.47,k)}},
  benchTalk:{seconds:5.7,frames:32,act:mouth,pose(p,k){seat(p,.47,k);tellHands(p,k,1.06,-.28)}},
  floor:{seconds:7.4,frames:18,pose(p,k){grass(p,k*TAU);p[P.chest+1]=.07*sin(k*TAU);p[P.head+1]=.3*sin(k*TAU+.6);p[P.head]=.1+.05*sin(2*k*TAU)}},
  tells:{seconds:5.6,frames:32,act:mouth,pose(p,k){
    const a=sin(k*TAU),b=sin(k*TAU*3)
    grass(p,k*TAU);p[P.chest]=-.2;p[P.chest+1]=.1*a;p[P.head+1]=.26*a;p[P.head]=.12+.04*b
    p[P.handR]=.24+.05*a;p[P.handR+1]=1.2+.09*b;p[P.handR+2]=-.36;p[P.handL]=-.2;p[P.handL+1]=1.12;p[P.handL+2]=-.34;p[P.curl]=.12;p[P.smile]=.5
  }},
  reads:{seconds:9,frames:14,pose(p,k){grass(p,k*TAU);p[P.chest]=-.22;p[P.head]=-.32+.04*sin(k*TAU);p[P.handL]=-.13;p[P.handR]=.13;p[P.handL+1]=p[P.handR+1]=1.09;p[P.handL+2]=p[P.handR+2]=-.34;p[P.curl]=.6}},
  // Lunch on the grass, out of a box.
  snack:{seconds:4.6,frames:26,pose(p,k){
    const u=smooth(sin(k*TAU)*1.6)
    grass(p,k*TAU);p[P.head]=-.12+.12*u;p[P.handL]=-.1;p[P.handL+1]=1.04;p[P.handL+2]=-.34
    p[P.handR]=mix(.1,.03,u);p[P.handR+1]=mix(1.06,1.5,u);p[P.handR+2]=mix(-.36,-.19,u);p[P.curl]=.55
  }},
  // ---- at the monument
  bow:{seconds:7,frames:14,pose(p,k){stand(p);p[P.chest]=-.07+.01*sin(k*TAU);p[P.head]=-.3;touch(p,P.handL,-.04,.93,-.2);touch(p,P.handR,.05,.94,-.21);p[P.curl]=.4}},
  shoe:{seconds:3.2,frames:24,pose(p,k){
    const u=smooth(k/.25)*(1-smooth((k-.75)/.25)),r=.03*sin(k*TAU*3)*u
    stand(p);put(p,P.hip,0,mix(.895,.66,u),mix(0,.1,u));p[P.chest]=-.75*u;p[P.head]=-.1*u
    touch(p,P.handL,mix(-.25,-.12,u),mix(.82,.2,u)+r,mix(-.05,-.2,u));touch(p,P.handR,mix(.25,.13,u),mix(.82,.21,u)-r,mix(-.05,-.2,u));p[P.curl]=.5
  }},
  flowers:{seconds:6.4,frames:14,pose(p,k){stand(p);p[P.chest]=-.03;p[P.head]=-.14+.03*sin(k*TAU);touch(p,P.handL,-.05,1.05,-.27);touch(p,P.handR,.05,1.03,-.28);p[P.curl]=.6}},
  slowFlowers:{gait:.8,frames:24,arms(hand){hand(-1,[-.05,1.05,-.27],.6);hand(1,[.05,1.03,-.28],.6)}},
  // Down with the flowers, one breath, up again.
  lay:{seconds:7,frames:34,pose(p,k){
    const u=smooth(k/.24)*(1-smooth((k-.72)/.24))
    stand(p);put(p,P.hip,0,mix(.895,.42,u),mix(0,.12,u));put(p,P.footL,-.12,.084,mix(0,-.2,u),.1,0);put(p,P.footR,.12,.1,mix(0,.2,u),-.1,mix(0,-.7,u))
    p[P.chest]=-.55*u;p[P.head]=mix(-.14,-.3,u);touch(p,P.handL,-.08,mix(1.05,.2,u),mix(-.27,-.46,u));touch(p,P.handR,.08,mix(1.03,.2,u),mix(-.28,-.46,u));p[P.curl]=mix(.6,.1,smooth((k-.3)/.2))
  }},
  usher:{seconds:5.2,frames:26,pose(p,k){const u=smooth(sin(k*TAU)*1.5);stand(p);p[P.head+1]=.3*sin(k*TAU);touch(p,P.handL,-.24,.86,-.05);touch(p,P.handR,mix(.25,.42,u),mix(.86,1.12,u),mix(-.05,-.3,u));p[P.curl]=.1}},
  watching:{seconds:8,frames:16,pose(p,k){stand(p);p[P.head+1]=.6*sin(k*TAU);p[P.chest+1]=.12*sin(k*TAU);touch(p,P.handL,-.08,.9,.17);touch(p,P.handR,.08,.92,.17);p[P.curl]=.5}},
  watch:{gait:.85,frames:24,arms:hand=>hand(1,[.24,1.02,-.3],.9)},
  paint:{seconds:3.4,frames:26,pose(p,k){
    const a=k*TAU
    stand(p);put(p,P.hip,0,.34,.14);put(p,P.footL,-.17,.084,-.12,.25,0);put(p,P.footR,.17,.1,.02,-.25,-.4)
    p[P.chest]=-.62;p[P.head]=-.06;touch(p,P.handL,-.24,.42,-.2);touch(p,P.handR,.1+.12*sin(a),.17,-.5+.04*cos(a));put(p,P.flareL,.3,.2);p[P.curl]=.8
  }},
  // ---- pictures
  posed:{seconds:7.5,frames:16,pose(p,k){stand(p);p[P.hip]=.03;p[P.smile]=.9;p[P.head]=.04+.02*sin(k*TAU);p[P.head+1]=.05*sin(k*TAU);touch(p,P.handL,-.06,.96,-.19);touch(p,P.handR,.05,.95,-.2);p[P.curl]=.35}},
  cheer:{seconds:4.2,frames:26,pose(p,k){const u=smooth(sin(k*TAU)*2.2);stand(p);p[P.smile]=1;p[P.head]=.08*u;p[P.chest]=.03*u;touch(p,P.handL,-.24,.86,-.04);touch(p,P.handR,mix(.25,.24,u),mix(.86,1.98,u),mix(-.04,-.1,u));put(p,P.flareL,.1,.35*u);p[P.curl]=.7}},
  snap:{seconds:6,frames:18,pose(p,k){stand(p);const y=1.45+.02*sin(k*TAU);p[P.chest]=-.02;p[P.head]=-.04;touch(p,P.handL,-.075,y,-.35);touch(p,P.handR,.075,y,-.35);put(p,P.flareL,.25,.25);p[P.curl]=.5}},
  stretch:{seconds:6,frames:26,pose(p,k){const u=.5-.5*cos(k*TAU);stand(p);touch(p,P.handL,mix(-.3,-.12,u),mix(.84,1.95,u),-.05);touch(p,P.handR,mix(.3,.12,u),mix(.84,1.95,u),-.05);put(p,P.flareL,.5*u,.5*u);p[P.chest]=.05*u}},
  // ---- work
  sweep:{seconds:1.7,frames:20,pose:broom},
  sweepOn:{gait:.45,frames:20,arms(hand,k){const w=sin(k*TAU);hand(1,[.16+.08*w,.99,-.33],.85);hand(-1,[.02+.1*w,1.18,-.23],.85)}},
  water:{seconds:3.6,frames:18,pose(p,k){const w=sin(k*TAU);stand(p);p[P.chest]=-.22;p[P.chest+1]=.1*w;p[P.head]=-.24;touch(p,P.handR,.16+.09*w,.86,-.36);touch(p,P.handL,-.2,.84,-.08);p[P.curl]=.85}},
  carryOn:{gait:.8,frames:24,arms:hand=>hand(1,[.27,.8,-.08],.9)},
  dust:{seconds:2.2,frames:22,pose(p,k){const w=sin(k*TAU*2);stand(p);p[P.chest]=-.34;p[P.head]=-.12;touch(p,P.handR,.2+.12*w,1.02,-.42);touch(p,P.handL,-.14,.98,-.34);p[P.curl]=.4}},
  // On a cane stool between the goods.
  seller:{seconds:8,frames:18,pose(p,k){sit(p,.4);p[P.chest]=-.06;p[P.head+1]=.4*sin(k*TAU);p[P.head]=.02}},
  sells:{seconds:5.2,frames:32,act:mouth,pose(p,k){sit(p,.4);tellHands(p,k,1.0,-.34);p[P.head]=.1}},
  wants:{seconds:8.4,frames:24,pose(p,k){const u=smooth(sin(k*TAU)*1.7);stand(p);p[P.chest]=mix(-.1,-.24,u);p[P.head]=mix(-.16,-.28,u);p[P.head+1]=.2*sin(k*TAU);touch(p,P.handL,-.2,.9,-.12);touch(p,P.handR,mix(.2,.16,u),mix(.9,.98,u),mix(-.12,-.44,u));p[P.curl]=.35}}
}
// What a standing person does while they speak, by what they did before.
export const speaking={step:'stepTalk',kerb:'kerbTalk',bench:'benchTalk',floor:'tells',seller:'sells',listen:'talk',idle:'talk',wants:'talk',posed:'talk',watching:'talk',umbrellaStand:'umbrellaStand',usher:'talk'}

const student=['idle','walk','slow','talk','listen','phone','umbrella','umbrellaStand','step','stepTalk','stepReads','kerb','kerbTalk','kerbReads','bench','benchTalk','floor','tells','reads','snack','bow','shoe','flowers','slowFlowers','lay','usher','paint','posed','cheer','snap','wants','seller','sells']
const worker=['idle','walk','slow','hurry','talk','listen','watching','watch','stretch','sweep','sweepOn','water','carryOn','dust','seller','sells','flowers','slowFlowers','lay','posed','wants','umbrellaStand','umbrella']
// Whom a name of campus-south-day.js stands for. Performance has fewer faces.
// Potters, gardeners and sweepers are people of the street, without a bag or
// a card. The guard wears one on a ribbon.
const faces={f1:{body:4,campus:true,only:student},m1:{body:3,campus:true,only:student},elder:{body:12,only:worker},aunt:{body:8,only:worker},
  f2:{body:8,campus:true,only:student},m2:{body:10,campus:true,only:student},big:{body:5,campus:true,only:worker},m3:{body:6,campus:true,cut:2,only:student},f3:{body:11,campus:true,cut:2,only:student}}
const stand_in={m3:'m1',f3:'f1'}
export function facesFor(quality){
  const names=Object.keys(faces).filter(n=>quality!=='Performance'||!stand_in[n])
  return {kinds:names.map(n=>faces[n]),kindOf:who=>names.indexOf(names.includes(who)?who:stand_in[who])}
}
export const women=new Set(['f1','f2','f3','aunt'])

// ---- what they hold --------------------------------------------------------
// Drawn on the resting body: the right fist is at x .25, y .735, the thumb in
// front.
const R=.247,fist=.735,made=new Map()
const own=(name,bone,build)=>{
  if(!made.has(name)){const b=new Batch();build(b);made.set(name,b.geometry())}
  return {geometry:made.get(name),bone}
}
const flower=[0xf08a1c,0xe8b32a,0xd8322e,0xf6f1e4]
export const holdsFor=()=>({
  bagRed:gear('bag',0x8c2a3a),bagBlue:gear('bag',0x2f4f7d),bagGreen:gear('bag',0x3a6b4b),brolly:gear('umbrella',0x2e374c),brollyRed:gear('umbrella',0x9c2338),
  torch:{...things.torch()},
  // Long stiff broom of palm ribs, bound to a stick. Across the fist, so that
  // it meets the ground in front of somebody who bends forward.
  broom:own('broom','rightHand',b=>{b.tube([R,fist+.05,.42],[R,fist-.18,-.42],.013,0xb58b4e,6);b.loft(R,fist-.5,-.62,[[0,.16,.05,-.1],[.18,.09,.035,.04],[.33,.03,.02,.2]],0x9c7a3f,8)}),
  can:own('can','rightHand',b=>{
    b.loft(R,fist-.36,-.04,[[0,.09,.12],[.02,.1,.13],[.2,.1,.13],[.22,.07,.09]],0x3f8a54,10);b.tube([R,fist-.28,-.15],[R,fist-.1,-.36],.016,0x3f8a54,6,.012);b.tube([R,fist-.1,-.36],[R,fist-.12,-.4],.035,0x2f6d42,8,.04,true)
    b.tube([R,fist-.15,.06],[R,fist,.03],.01,0x2f6d42,5);b.tube([R,fist,.03],[R,fist-.14,-.12],.01,0x2f6d42,5)
  }),
  brush:own('brush','rightHand',b=>{b.tube([R,fist+.02,.06],[R-.01,fist-.05,-.14],.008,0xb58b4e,5);b.tube([R-.01,fist-.05,-.14],[R-.012,fist-.075,-.2],.016,0xc9352c,6,.006,true)}),
  // Marigolds and tuberoses, held in front of the chest.
  bunch:own('bunch','chest',b=>{
    b.tube([0,.95,-.3],[0,1.12,-.33],.02,0x4c6b35,6,.035)
    for(let i=0;i<17;i++){const a=i*2.4,r=.022*Math.sqrt(i);b.oval(r*cos(a),1.16+.035*cos(i*1.7),-.335+r*sin(a)*.7,.03,.026,.03,flower[i%7===3?2:i%4===1?3:i%2],6)}
  }),
  // Black gown and square cap of a convocation.
  gown:own('gown','chest',b=>{
    b.loft(0,.36,.012,[[0,.3,.25],[.02,.29,.24],[.5,.235,.185],[.86,.225,.16],[1.02,.215,.13],[1.1,.13,.1],[1.13,.075,.08]],0x17181c,16)
    for(const s of [-1,1]){b.quad([s*.05,.4,-.232],[s*.1,.4,-.228],[s*.105,1.36,-.15],[s*.06,1.36,-.152],0x8c1f2e);b.loft(s*.27,.86,-.01,[[0,.1,.12],[.03,.1,.12],[.34,.07,.085],[.5,.045,.06]],0x17181c,9)}
  }),
  cap:own('cap','head',b=>{b.loft(0,1.66,.005,[[0,.108,.12],[.07,.112,.124]],0x17181c,12);b.box(0,1.742,0,.29,.012,.29,0x1d1f25);b.tube([0,1.75,0],[.135,1.75,-.12],.004,0xc9a24b,4);b.tube([.135,1.75,-.12],[.14,1.62,-.125],.006,0xc9a24b,4,.011)})
})
export {clips,createPose}
