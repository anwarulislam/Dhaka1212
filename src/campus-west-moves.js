// What people do with their hands at Kala Bhaban, the library, Charukala and
// Hakim Chattar: teach, take notes, draw, print, throw clay, play carrom and
// guitar. Sitting, sweeping, watering and watching come from Curzon Hall. The
// clips are baked by street-crowd.js.
import * as T from 'three'
import {P,createPose,grass,sit,stand} from './hall-poses.js'
import {clips as south,holdsFor as southHolds} from './campus-south-moves.js'
import {clipOf,things,touch} from './old-lane-craft.js'
import {moves} from './street-crowd.js'
import {Batch} from './streetlife-geometry.js'

const {cos,hypot,max,min,PI,sin}=Math,TAU=PI*2
const smooth=t=>{t=min(1,max(0,t));return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t
const put=(p,i,...v)=>{for(let k=0;k<v.length;k++)p[i+k]=v[k]}
const mouth=(u,t)=>u.talk?.(max(0,.35+.35*sin(t*17)*sin(t*7.3)),t)
const from=names=>Object.fromEntries(names.map(n=>[n,south[n]]))
// Low, one knee forward, as one looks through books that lie on a mat.
function squat(p,lean=-.5){
  stand(p);put(p,P.hip,0,.34,.14);put(p,P.footL,-.17,.084,-.12,.25,0);put(p,P.footR,.17,.1,.02,-.25,-.4)
  p[P.chest]=lean;put(p,P.flareL,.3,.2);return p
}
function chair(p,k,h=.47){sit(p,h);p[P.chest]=-.04+.012*sin(k*TAU);p[P.head+1]=.2*sin(k*TAU+.8);p[P.head]=.03*sin(k*TAU*2);return p}
// The board lies to one side: s is -1 on the left, 1 on the right.
function chess(p,k,s){
  const u=smooth(sin(k*TAU)*2-.7)
  chair(p,k,.47);p[P.turn+1]=-s*.2;p[P.chest+1]=-s*.42;p[P.head+1]=-s*(.5-.12*sin(k*TAU*2));p[P.head]=-.3;p[P.chest]=-.14
  const near=s<0?P.handL:P.handR,far=s<0?P.handR:P.handL
  touch(p,far,-s*.02,.74,-.34);touch(p,near,s*mix(.16,.3,u),mix(.76,.66,u),mix(-.32,-.28,u));p[P.curl]=mix(.35,.7,u)
}

// Writes a line, looks up at the board, writes on. `top` is how high the table
// is above the ground.
function writes(p,k,top){
  const u=smooth(sin(k*TAU)*2.4),x=mix(.02,.2,(k*3)%1)
  sit(p,.42);p[P.chest]=mix(-.36,-.2,u);p[P.head]=mix(-.34,.06,u);p[P.head+1]=.07*sin(k*TAU*2)
  touch(p,P.handL,-.17,top+.15,-.44);touch(p,P.handR,mix(x,.14,u),top+.16,-.46);p[P.curl]=.6
}

export const clips={
  ...from(['idle','walk','slow','hurry','talk','listen','phone','umbrella','umbrellaStand','step','stepTalk','stepReads','bench','benchTalk','floor','tells','reads','snack','watching','watch','posed','snap','stretch','sweep','sweepOn','water','carryOn','dust','seller','sells','wants']),
  tea:moves.tea,teaTalk:clipOf('chat'),brew:clipOf('brew'),browse:clipOf('browse'),
  // ---- in class
  write:{seconds:5.4,frames:34,pose(p,k){
    // Chalk on a board at the height of the eyes, from left to right.
    const x=mix(-.16,.3,k),a=k*TAU*7
    stand(p);p[P.head]=.12;p[P.head+1]=-.3*(x-.05);p[P.hip]=.4*x-.03
    touch(p,P.handR,x+.06,1.52+.035*sin(a),-.4);touch(p,P.handL,-.2,1.06,-.24);p[P.curl]=.7
  }},
  explain:{seconds:6.8,frames:44,act:mouth,pose(p,k){
    const a=k*TAU,u=smooth(sin(a)*1.8),v=smooth(sin(a+2.4)*1.8)
    stand(p);p[P.chest]=-.04;p[P.chest+1]=.16*sin(a);p[P.head+1]=.42*sin(a+.5);p[P.head]=.03
    touch(p,P.handR,mix(.22,.34,u),mix(1.02,1.3,u),mix(-.24,-.4,u));touch(p,P.handL,mix(-.2,-.32,v),mix(1.0,1.18,v),mix(-.22,-.38,v));p[P.curl]=.12
  }},
  notes:{seconds:7.4,frames:34,pose:(p,k)=>writes(p,k,.69)},
  hears:{seconds:8.2,frames:22,pose(p,k){
    sit(p,.42);p[P.chest]=-.22+.012*sin(k*TAU);p[P.head]=.02;p[P.head+1]=.2*sin(k*TAU);p[P.head+2]=.06
    touch(p,P.handL,-.17,.84,-.44);touch(p,P.handR,.1,.85,-.46);p[P.curl]=.4
  }},
  // The tables of the reading room are higher than the desks of the class.
  studies:{seconds:8.6,frames:36,pose:(p,k)=>writes(p,k,.78)},
  thinks:{seconds:9.8,frames:24,pose(p,k){
    // Cheek on one fist, the other hand keeps the page.
    sit(p,.42);p[P.chest]=-.3;p[P.head]=-.2+.03*sin(k*TAU);p[P.head+1]=-.1+.05*sin(k*TAU+1);p[P.head+2]=.12
    touch(p,P.handL,-.2,.93,-.42);touch(p,P.handR,.11,1.06,-.33);put(p,P.flareL,.2,.5);p[P.curl]=.55
  }},
  // Up at a notice board, one finger along the lines.
  notice:{seconds:6.4,frames:30,pose(p,k){
    const u=smooth(sin(k*TAU)*1.8)
    stand(p);p[P.chest]=-.06;p[P.head]=.05;p[P.head+1]=.16*sin(k*TAU*2)
    touch(p,P.handR,mix(.25,.2+.08*sin(k*TAU*3),u),mix(.84,1.46,u),mix(-.04,-.46,u));touch(p,P.handL,-.24,.86,-.04);p[P.curl]=mix(.3,.55,u)
  }},
  serve:{seconds:6.6,frames:30,pose(p,k){
    const u=smooth(sin(k*TAU)*1.6)
    stand(p);p[P.chest]=-.12-.05*u;p[P.chest+1]=.18*sin(k*TAU);p[P.head]=-.14;p[P.head+1]=.24*sin(k*TAU+.6)
    touch(p,P.handL,-.2,1.12,-.34);touch(p,P.handR,mix(.24,.12,u),1.12+.06*u,mix(-.3,-.44,u));p[P.curl]=.4
  }},
  // ---- drawing, printing, clay
  draws:{seconds:6.2,frames:36,pose(p,k){
    // A board on the knees. The pencil works, then the eyes go up to compare.
    const u=smooth(sin(k*TAU)*2-.4),a=k*TAU*5
    grass(p,k*TAU);p[P.chest]=mix(-.24,-.12,u);p[P.head]=mix(-.36,.08,u);p[P.head+1]=mix(0,.18,u)
    touch(p,P.handL,-.23,.42,-.4);touch(p,P.handR,.06+.07*sin(a)*(1-u),.5+.03*cos(a*.6),-.42);p[P.curl]=.65
  }},
  paints:{seconds:5.6,frames:36,pose(p,k){
    const a=k*TAU,u=smooth(sin(a)*2-.6)
    stand(p);p[P.chest]=.02+.04*u;p[P.head]=.02;p[P.head+1]=.12*sin(a);p[P.hip]=.03*sin(a)
    touch(p,P.handR,.12+.13*sin(a*3)*(1-u),mix(1.32+.12*cos(a*2),1.05,u),mix(-.46,-.26,u));touch(p,P.handL,-.16,1.02,-.26);p[P.curl]=.65
  }},
  dabs:{seconds:3.8,frames:28,pose(p,k){
    // Over a table, a mask under the left hand and a brush in the right.
    const a=k*TAU
    stand(p);p[P.chest]=-.4;p[P.head]=-.2;p[P.head+1]=.08*sin(a)
    touch(p,P.handL,-.17,.94,-.42);touch(p,P.handR,.1+.09*sin(a*2),.99+.03*cos(a*2),-.44+.03*cos(a));p[P.curl]=.65
  }},
  rolls:{seconds:2.8,frames:26,pose(p,k){
    const w=sin(k*TAU)
    stand(p);p[P.chest]=-.34+.05*w;p[P.head]=-.2;put(p,P.footL,-.12,.084,-.14,.1,0);put(p,P.footR,.12,.1,.16,-.2,-.2)
    touch(p,P.handL,-.09,1.02,-.4+.12*w);touch(p,P.handR,.09,1.02,-.4+.12*w);p[P.curl]=.9
  }},
  throws:{seconds:4.6,frames:28,pose(p,k){
    // Both palms on the clay while the wheel turns.
    const a=k*TAU,u=.5+.5*sin(a)
    sit(p,.3);put(p,P.footL,-.24,.084,-.36,.4,0);put(p,P.footR,.24,.084,-.36,-.4,0);p[P.chest]=-.42;p[P.head]=-.14+.03*sin(a*2)
    touch(p,P.handL,-.085-.015*u,.52+.09*u,-.47);touch(p,P.handR,.085+.015*u,.52+.09*u,-.47);put(p,P.flareL,.35,.35);p[P.curl]=.3
  }},
  // ---- beneath the trees
  digs:{seconds:7,frames:34,pose(p,k){
    const u=smooth(sin(k*TAU)*1.7)
    squat(p,mix(-.52,-.3,u));p[P.head]=mix(-.12,-.3,u);p[P.head+1]=.14*sin(k*TAU*2)
    touch(p,P.handL,mix(-.16,-.1,u),mix(.24,.56,u),mix(-.46,-.4,u));touch(p,P.handR,mix(.18,.1,u),mix(.24,.58,u),mix(-.48,-.38,u));p[P.curl]=.5
  }},
  carrom:{seconds:4.4,frames:44,pose(p,k){
    // Bent over the frame. A finger flicks once a round.
    const f=smooth((k-.6)/.03)*(1-smooth((k-.68)/.2))
    stand(p);p[P.chest]=-.46;p[P.head]=-.08;p[P.head+1]=.1*sin(k*TAU);put(p,P.footR,.13,.1,.18,-.2,-.3)
    touch(p,P.handL,-.3,.92,-.36);touch(p,P.handR,.05+.03*sin(k*TAU),.92,-.38-.07*f);p[P.curl]=mix(.75,.3,f)
  }},
  chessL:{seconds:9.4,frames:40,pose(p,k){chess(p,k,-1)}},
  chessR:{seconds:10.6,frames:40,pose(p,k){chess(p,k,1)}},
  strum:{seconds:3.2,frames:40,pose(p,k){
    const a=k*TAU*4,c=smooth(sin(k*TAU)*3)
    chair(p,k);p[P.chest]=-.1;p[P.head]=-.14;p[P.head+1]=.24+.06*sin(k*TAU);p[P.smile]=.2;p[P.footR+1]=.084+.02*max(0,sin(a))
    touch(p,P.handR,.13,.74+.05*sin(a),-.33);touch(p,P.handL,mix(-.36,-.3,c),mix(.85,.83,c),-.31);put(p,P.flareL,.15,.4);p[P.curl]=.5
  }},
  seatReads:{seconds:9,frames:16,pose(p,k){chair(p,k);p[P.chest]=-.2;p[P.head]=-.34+.03*sin(k*TAU);p[P.head+1]=0;touch(p,P.handL,-.12,.94,-.32);touch(p,P.handR,.13,.94,-.32);p[P.curl]=.6}},
  // Joins in with soft claps.
  claps:{seconds:1.6,frames:24,pose(p,k){
    const u=smooth(.5+.5*cos(k*TAU*2))
    chair(p,k);p[P.head]=.05*sin(k*TAU*2);p[P.smile]=.7;p[P.hip]=.012*sin(k*TAU)
    touch(p,P.handL,mix(-.17,-.03,u),.86,-.3);touch(p,P.handR,mix(.17,.03,u),.87,-.3);p[P.curl]=.05
  }},
  sip:{seconds:8.6,frames:44,pose(p,k){
    const u=smooth(sin(k*TAU)*2.2-.6)
    chair(p,k);p[P.head]=mix(-.02,.12,u);touch(p,P.handL,-.2,.66,-.24);touch(p,P.handR,mix(.17,.035,u),mix(.78,1.13,u),mix(-.3,-.24,u));p[P.curl]=.7
  }},
  stepSip:{seconds:8.2,frames:44,pose(p,k){
    const u=smooth(sin(k*TAU)*2.2-.6)
    sit(p,.3);put(p,P.footL,-.13,.235,-.56,.16,0);put(p,P.footR,.12,.235,-.52,-.12,0);p[P.chest]=-.1;p[P.head]=mix(0,.12,u);p[P.head+1]=.14*sin(k*TAU+.6)
    touch(p,P.handL,-.13,.62,-.3);touch(p,P.handR,mix(.16,.035,u),mix(.68,.96,u),mix(-.32,-.25,u));p[P.curl]=.7
  }}
}
// What somebody does while they say something, by what they did before.
export const speaking={step:'stepTalk',stepSip:'stepTalk',stepReads:'stepTalk',seatReads:'benchTalk',bench:'benchTalk',sip:'benchTalk',claps:'benchTalk',floor:'tells',draws:'tells',seller:'sells',listen:'talk',idle:'talk',wants:'talk',posed:'talk',watching:'talk',notice:'talk',browse:'talk',serve:'talk',brew:'talk',tea:'teaTalk',dabs:'talk',rolls:'talk',explain:'explain',write:'explain',digs:'digs',umbrellaStand:'umbrellaStand'}

const student=['idle','walk','talk','listen','phone','umbrella','umbrellaStand','step','stepTalk','stepReads','seatReads','stepSip','bench','benchTalk','floor','tells','reads','snack','posed','snap','tea','teaTalk','notes','hears','studies','thinks','notice','browse','draws','paints','dabs','rolls','throws','digs','carrom','chessL','chessR','strum','claps','sip','wants']
const worker=['idle','walk','slow','hurry','talk','listen','watching','watch','stretch','sweep','sweepOn','water','carryOn','dust','seller','sells','brew','serve','explain','write','umbrella','umbrellaStand','posed','throws','rolls','bench','benchTalk']
const faces={f1:{body:4,campus:true,only:student},m1:{body:3,campus:true,only:student},elder:{body:12,only:worker},aunt:{body:8,only:worker},
  f2:{body:8,campus:true,only:student},m2:{body:10,campus:true,only:student},big:{body:5,campus:true,only:worker},m3:{body:6,campus:true,cut:2,only:student},f3:{body:11,campus:true,cut:2,only:student}}
const stand_in={m3:'m1',f3:'f1'}
export function facesFor(quality){
  const names=Object.keys(faces).filter(n=>quality!=='Performance'||!stand_in[n])
  return {kinds:names.map(n=>faces[n]),kindOf:who=>names.indexOf(names.includes(who)?who:stand_in[who]),only:who=>faces[who]?.only}
}
export const women=new Set(['f1','f2','f3','aunt'])

// ---- what they hold --------------------------------------------------------
// Drawn on the resting body: the right fist is at x .25, y .735, thumb ahead.
const R=.247,fist=.735,made=new Map()
const own=(name,bone,build,set)=>{
  if(!made.has(name)){const b=new Batch();build(b);made.set(name,b.geometry())}
  return {geometry:made.get(name),bone,...set}
}
// A thing that is drawn around the fist as it stands in the world while
// somebody uses it. The two directions of the resting hand are ahead and up
// at that moment, measured by test/campus-west.test.js.
const held=(ahead,up)=>{
  const z=new T.Vector3(...ahead).normalize().negate(),y=new T.Vector3(...up);y.addScaledVector(z,-y.dot(z)).normalize()
  const e=new T.Euler().setFromRotationMatrix(new T.Matrix4().makeBasis(y.clone().cross(z),y,z))
  return {at:[R,fist,0],turn:[e.x,e.y,e.z]}
}
export const grips={sip:[[.45,-.86,-.13],[-.13,.02,-.99]],write:[[.44,-.78,.44],[-.08,-.64,-.76]],notes:[[.4,-.9,-.17],[-.15,.1,-.98]],dabs:[[.22,-.92,-.32],[-.32,.22,-.92]]}
export const holdsFor=()=>{
  const {bagRed,bagBlue,bagGreen,brolly,brollyRed,torch,broom,can}=southHolds()
  return {bagRed,bagBlue,bagGreen,brolly,brollyRed,torch,broom,can,mug:{...things.mug()},cup:{...things.glass()},
    // Tea in a small glass.
    glass:own('glass','rightHand',b=>{b.tube([-.01,-.035,-.035],[-.01,.03,-.035],.024,0xb9702f,9,.029,true);b.tube([-.01,.03,-.035],[-.01,.052,-.035],.029,0xdfe9e6,9,.031)},held(...grips.sip)),
    chalk:own('chalk','rightHand',b=>{b.tube([0,.02,-.03],[-.02,.045,-.095],.0075,0xf7f6f0,6,.0075,true)},held(...grips.write)),
    pencil:own('pencil','rightHand',b=>{b.tube([.03,.09,.03],[-.035,-.055,-.07],.0055,0xe0a92c,5,.0055,true);b.tube([-.035,-.055,-.07],[-.042,-.07,-.08],.005,0x2a2320,5,.001,true)},held(...grips.notes)),
    brush:own('brush','rightHand',b=>{b.tube([.03,.1,.06],[-.02,-.025,-.09],.0065,0xb58b4e,5,.008,true);b.tube([-.02,-.025,-.09],[-.032,-.052,-.124],.012,0x8c2f2a,6,.004,true)},held(...grips.dabs)),
    // A drawing board, leaning on the knees of somebody on the ground.
    sketch:own('sketch','chest',b=>{
      const p=(u,v,o=0)=>[u,1.12+v*.8+o*.6,-.53-v*.6+o*.8]
      const [w,h]=[.25,.19]
      b.quad(p(-w,-h),p(w,-h),p(w,h),p(-w,h),0x8a6038);b.quad(p(w,-h,-.012),p(-w,-h,-.012),p(-w,h,-.012),p(w,h,-.012),0x7b5432)
      b.quad(p(-w+.03,-h+.03,.004),p(w-.03,-h+.03,.004),p(w-.03,h-.03,.004),p(-w+.03,h-.03,.004),0xf4efe2)
      const line=(a,c,e,f)=>b.quad(p(a,c,.007),p(a+.008,c-.004,.007),p(e+.008,f-.004,.007),p(e,f,.007),0x4a4541)
      line(-.1,-.1,-.08,.1);line(-.08,.1,.06,.12);line(.06,.12,.1,-.09);line(-.1,-.1,.1,-.09);line(-.02,-.1,.01,.05);line(-.16,-.05,-.1,-.02)
    }),
    guitar:own('guitar','chest',b=>{
      // The body lies on the right thigh, the neck points up to the left.
      const l=hypot(-.95,.3),d=[-.95/l,.3/l],c=[.13,1.0],z=-.27,at=(t,s=0)=>[c[0]+d[0]*t-d[1]*s,c[1]+d[1]*t+d[0]*s]
      const lower=at(0),upper=at(.23),hole=at(.13),end=at(.36),nut=at(.7),head=at(.86),bridge=at(-.05)
      b.oval(lower[0],lower[1],z,.185,.175,.05,0xb9742f,12);b.oval(upper[0],upper[1],z,.14,.135,.048,0xb9742f,12)
      b.tube([...at(.02),z],[...at(.24),z],.045,0xa9662a,8,.045,true)
      b.oval(hole[0],hole[1],z-.049,.043,.043,.004,0x1c120c,9)
      b.tube([...at(.2),z-.035],[...nut,z-.028],.026,0x4a2f1c,6,.021,true);b.tube([...nut,z-.028],[...head,z-.01],.03,0x3a2416,6,.036,true)
      b.tube([...at(-.05,.05),z-.052],[...at(-.05,-.05),z-.052],.009,0x2c1b10,5,.009,true)
      for(const s of [-1,1])for(const t of [.74,.8])b.tube([...at(t,s*.03),z-.02],[...at(t,s*.055),z-.02],.008,0xd6d2c4,5,.008,true)
    }),
    // Open between two hands, for whoever sits and reads.
    open:own('open','chest',b=>{for(const s of [-1,1]){b.quad([0,1.235,-.335],[s*.115,1.25,-.33],[s*.115,1.35,-.42],[0,1.335,-.425],0xf4efe2);b.quad([0,1.23,-.34],[s*.12,1.245,-.335],[s*.12,1.35,-.428],[0,1.33,-.43],0x31536b)}}),
    book:own('book','leftHand',b=>{b.box(-R,.67,-.03,.035,.24,.17,0x7a2f2a);b.box(-R+.004,.67,-.03,.028,.225,.174,0xf1ead9)})
  }
}
export {createPose}
