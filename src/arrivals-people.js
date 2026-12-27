// The people at the arrivals rail: who may be drawn, in which clothes, and
// every movement they know, from leaning on the rail to touching the feet of
// a father. All of them are invented. Bodies and clothes are the ordinary
// pedestrians of street-crowd.js.
import * as T from 'three'
import {P,sit as seated,stand} from './hall-poses.js'
import {moves} from './street-crowd.js'

const {PI,abs,cos,max,min,sin}=Math,TAU=PI*2
const ease=t=>{t=min(1,max(0,t));return t*t*(3-2*t)}
// 0 before a, 1 from b on.
const ramp=(k,a,b)=>ease((k-a)/(b-a)),pulse=(k,a,b,c,d)=>ramp(k,a,b)*(1-ramp(k,c,d))
const mix=(a,b,t)=>a+(b-a)*t

// Hands where they are wanted in the frame of the feet, whatever the back
// does. The pose itself counts from the chest.
const hips=new T.Quaternion(),chest=new T.Quaternion(),angle=new T.Euler(),v=new T.Vector3()
function hand(p,side,x,y,z){
  hips.setFromEuler(angle.set(p[P.turn],p[P.turn+1],p[P.turn+2])).invert()
  chest.setFromEuler(angle.set(p[P.chest],p[P.chest+1],p[P.chest+2])).invert()
  v.set(x-p[P.hip],y-p[P.hip+1],z-p[P.hip+2]).applyQuaternion(hips);v.y-=.09
  v.applyQuaternion(chest)
  const at=side<0?P.handL:P.handR
  p[at]=v.x;p[at+1]=v.y+1;p[at+2]=v.z
}
const both=(p,x,y,z)=>{hand(p,-1,-x,y,z);hand(p,1,x,y,z)}
const head=(p,down,yaw=0,roll=0)=>{p[P.head]=-down;p[P.head+1]=yaw;p[P.head+2]=roll}
const lean=(p,a,b=0)=>{p[P.turn]=-a;p[P.chest]=-b}
const feet=(p,s,x,z,y=.084,yaw=0,pitch=0)=>{const at=s<0?P.footL:P.footR;p[at]=x;p[at+1]=y;p[at+2]=z;p[at+3]=yaw;p[at+4]=pitch}
const flare=(p,a,b=a)=>{p[P.flareL]=a;p[P.flareR]=b}
// Weight on one leg, breathing.
function easy(p,k,side=1){
  stand(p)
  p[P.hip]=.028*side;p[P.hip+1]=.892+.003*sin(k*TAU*2)
  p[P.turn+2]=-.035*side;p[P.chest+2]=.05*side
  feet(p,side,.1*side,0,.084,-.12*side);feet(p,-side,-.13*side,-.05,.084,.25*side)
}
// On one knee. `down` is how far.
function knee(p,down,s=1){
  stand(p)
  p[P.hip+1]=mix(.892,.485,down);p[P.hip+2]=mix(0,.1,down)
  feet(p,-s,-.12*s,mix(0,-.27,down));feet(p,s,.12*s,mix(0,.42,down),mix(.084,.115,down),0,mix(0,-1.15,down))
}

const gaits={
  walk:moves.walk,
  trot:{gait:2.5,frames:22},
  push:{gait:1.05,frames:24,arms(h){h(-1,[-.25,1.0,-.47],.85);h(1,[.25,1.0,-.47],.85)}},
  wheel:{gait:.85,frames:24,arms(h){h(-1,[-.22,.97,-.42],.85);h(1,[.22,.97,-.42],.85)}},
  pull:{gait:1.25,frames:24,arms(h){h(1,[.27,.86,.24],.9)}},
  bag:{gait:1.15,frames:24,arms(h){h(1,[.3,.79,-.03],.9)}},
  umbrella:{gait:1.15,frames:24,arms(h){h(1,[.17,1.18,-.25],.9)}},
  // A child on the left arm.
  carry:{gait:1.05,frames:24,arms(h){h(-1,[-.02,1.1,-.31],.35);h(1,[.13,1.2,-.33],.35)}}
}
const talkface=(u,t)=>u.talk?.(max(0,.32+.35*sin(t*17)*sin(t*7.3)),t)
const still={
  idle:moves.idle,talk:{...moves.talk,frames:34},listen:{...moves.listen,frames:18},tea:{...moves.tea,frames:26},
  // Hands on the rail, looking along the way out.
  rail:{seconds:9,frames:30,pose(p,k){
    easy(p,k,1);lean(p,.09,.05)
    head(p,.02+.05*sin(k*TAU),.34*sin(k*TAU)+.16*sin(k*TAU*3),.03*sin(k*TAU*2))
    both(p,.25,1.045,-.43);p[P.curl]=.75;flare(p,.28)
  }},
  // On tiptoe to see over somebody.
  stretch:{seconds:6,frames:28,pose(p,k){
    const up=pulse(k,.1,.24,.62,.78)
    stand(p);p[P.hip+1]=.892+.055*up
    for(const s of [-1,1])feet(p,s,.09*s,0,.084+.055*up,-.08*s,-.42*up)
    head(p,-.1*up,.4*sin(k*TAU*2)*(1-.4*up))
    hand(p,-1,-.24,1.05,-.4);hand(p,1,mix(.25,.1,up),mix(1.05,1.66,up),mix(-.4,-.19,up));p[P.curl]=.35;flare(p,.2,.2+.22*up)
  }},
  wave:{seconds:1.9,frames:22,pose(p,k){
    const w=sin(k*TAU*3)
    easy(p,k,-1);p[P.hip+1]=.9+.012*abs(sin(k*TAU*3))
    head(p,-.05,.05*w);p[P.smile]=1
    hand(p,1,.31+.13*w,1.87,-.16);hand(p,-1,-.25,1.03,-.38);p[P.curl]=.05;flare(p,.2,.55)
  }},
  phone:{seconds:7,frames:20,act:talkface,pose(p,k){
    easy(p,k,-1);head(p,.08,-.12+.1*sin(k*TAU),.12)
    // The hand holds the lower end, so that the elbow can hang down.
    hand(p,1,.14,1.45,-.1);hand(p,-1,-.24+.05*sin(k*TAU),.9+.12*max(0,sin(k*TAU*2)),-.2);p[P.curl]=.62;flare(p,.12,-.06)
  }},
  // A name on a sheet of card, chest high.
  board:{seconds:8,frames:18,pose(p,k){
    easy(p,k,1);head(p,.02,.26*sin(k*TAU));both(p,.215,1.16,-.3);p[P.curl]=.8;flare(p,.2)
  }},
  flowers:{seconds:7,frames:18,pose(p,k){
    easy(p,k,-1);head(p,.03+.05*sin(k*TAU),.2*sin(k*TAU));p[P.smile]=.35
    hand(p,1,.085,1.13,-.3);hand(p,-1,-.02,1.02,-.27);p[P.curl]=.75;flare(p,.2)
  }},
  // Face to face, about a hand's breadth apart. Slow pats on the back.
  hug:{seconds:5.2,frames:30,pose(p,k){
    const pat=max(0,sin(k*TAU*3)),rock=sin(k*TAU)
    stand(p);lean(p,.085,.05);p[P.hip+2]=.02;p[P.hip]=.012*rock
    feet(p,-1,-.13,-.05,.084,.12);feet(p,1,.13,.05,.084,-.2)
    head(p,.16,.42,.17);p[P.smile]=.5
    hand(p,-1,-.07,1.21,-.45);hand(p,1,.1,1.335+.01*rock,-.44+.05*pat);p[P.curl]=.12;flare(p,.42,.5)
  }},
  // Held close and crying into a shoulder.
  weep:{seconds:4.6,frames:28,pose(p,k){
    const sob=.012*max(0,sin(k*TAU*5))
    stand(p);lean(p,.11,.1);p[P.hip+1]=.885-sob;p[P.hip+2]=.03
    head(p,.42,.3,.2)
    hand(p,-1,-.08,1.18-sob,-.42);hand(p,1,.12,1.28-sob,-.42);p[P.curl]=.2;flare(p,.35)
  }},
  // The end of an orna or a sleeve at the eyes.
  tears:{seconds:5.5,frames:30,pose(p,k){
    const up=pulse(k,.04,.18,.68,.86),dab=.012*sin(k*TAU*6)
    easy(p,k,1);head(p,.12+.2*up,-.1*up);p[P.smile]=.3
    hand(p,1,mix(.16,.035,up),mix(1.08,1.6+dab,up),mix(-.3,-.155,up));hand(p,-1,-.1,1.05,-.27);p[P.curl]=.7;flare(p,.15,.35)
  }},
  // To the feet of an elder, fingertips to the forehead, and up again.
  salam:{seconds:4.2,frames:44,pose(p,k){
    const down=pulse(k,.04,.28,.6,.86),touch=pulse(k,.3,.36,.4,.46)+pulse(k,.48,.52,.55,.6)
    stand(p);p[P.hip+1]=mix(.892,.6,down);p[P.hip+2]=mix(0,.27,down)
    lean(p,1.02*down,.5*down);head(p,mix(0,-.25,down))
    feet(p,-1,-.1,-.06*down);feet(p,1,.11,.12*down,.084+.02*down,0,-.25*down)
    const lift=pulse(k,.41,.45,.47,.5)
    hand(p,-1,mix(-.25,-.12,down),mix(.82,.15,down),mix(-.05,-.5,down))
    hand(p,1,mix(.25,.12,down),mix(mix(.82,.15,down),.62,lift),mix(mix(-.05,-.5,down),-.42,lift)+.02*touch);p[P.curl]=.15;flare(p,.2)
  }},
  // A hand on the head of whoever bends down, then on the shoulder.
  bless:{seconds:4.2,frames:34,pose(p,k){
    const on=pulse(k,.14,.3,.72,.92),rise=ramp(k,.56,.8)
    easy(p,k,-1);lean(p,.14*on,.08*on);head(p,.4*on*(1-.5*rise)+.05);p[P.smile]=.4*on
    hand(p,1,mix(.25,.03,on),mix(mix(.82,.93,on),1.3,rise*on),mix(-.05,-.46,on));hand(p,-1,-.22,.95,-.2);p[P.curl]=.08;flare(p,.12,.3)
  }},
  // Down on one knee with open arms for a child, and the same with the child.
  kneel:{seconds:4,frames:18,pose(p,k){
    knee(p,1);p[P.chest]=-.06+.02*sin(k*TAU);head(p,-.02,.05*sin(k*TAU));p[P.smile]=1
    both(p,.42+.03*sin(k*TAU*2),.86,-.38);p[P.curl]=.05;flare(p,.55)
  }},
  cuddle:{seconds:5,frames:20,pose(p,k){
    knee(p,1);lean(p,.1,.08);head(p,.2,-.35,-.12);p[P.smile]=.7
    hand(p,-1,-.1,.8,-.38);hand(p,1,.08,.62+.02*sin(k*TAU*2),-.38);p[P.curl]=.12;flare(p,.4)
  }},
  // Give and take, for keys, a bouquet or a bag.
  give:{seconds:2.6,frames:24,pose(p,k){
    const on=pulse(k,.1,.36,.62,.9)
    easy(p,k,1);lean(p,.05*on,.04*on);head(p,.06);p[P.smile]=.6
    hand(p,1,mix(.24,.09,on),mix(.86,1.12,on),mix(-.08,-.46,on));hand(p,-1,mix(-.24,-.08,on),mix(.86,1.08,on),mix(-.08,-.42,on));p[P.curl]=.4;flare(p,.2)
  }},
  shake:{seconds:2.4,frames:24,pose(p,k){
    const on=pulse(k,.06,.24,.72,.94)
    easy(p,k,-1);lean(p,.04*on);head(p,.03);p[P.smile]=.7
    hand(p,1,mix(.25,.05,on),mix(.82,1.09+.025*sin(k*TAU*4),on),mix(-.05,-.44,on));p[P.curl]=.35;flare(p,.1)
  }},
  // Right hand to the brow, a greeting from a few steps away.
  adab:{seconds:1.8,frames:20,pose(p,k){
    const on=pulse(k,.08,.34,.56,.9)
    easy(p,k,1);head(p,.12*on);p[P.smile]=.5
    hand(p,1,mix(.25,.075,on),mix(.82,1.64,on),mix(-.05,-.15,on));p[P.curl]=.1;flare(p,.1,.1+.4*on)
  }},
  // A phone held out for a picture.
  photo:{seconds:5,frames:14,pose(p,k){
    easy(p,k,1);head(p,.02,.04*sin(k*TAU));both(p,.075,1.47,-.41);p[P.curl]=.55;flare(p,.35)
  }},
  // From the trolley on the right into the boot on the left.
  load:{seconds:3.1,frames:38,pose(p,k){
    const t=lift(k),yaw=-.75+1.5*t.over,bend=t.bend
    stand(p);p[P.hip+1]=mix(.89,.79,bend);p[P.hip+2]=.1*bend
    lean(p,.36*bend,.3*bend);p[P.turn+1]=.35*yaw;p[P.chest+1]=.5*yaw;head(p,.1+.1*bend,.2*yaw)
    feet(p,-1,-.17,-.03,.084,.2);feet(p,1,.17,.03,.084,-.2)
    // Both hands stay on the piece while it travels round the body.
    const {x,y,z}=t,c=cos(yaw)*.2,s=sin(yaw)*.2
    hand(p,-1,x-c,y,z+s);hand(p,1,x+c,y,z-s);p[P.curl]=.5;flare(p,.25)
  }},
  sit:{seconds:7,frames:14,pose:p=>seated(p,.46)},
  doze:{seconds:9,frames:16,pose(p,k){
    seated(p,.46);p[P.chest]=-.14-.02*sin(k*TAU);head(p,.5+.05*sin(k*TAU),.12,.2);hand(p,-1,-.08,.72,-.24);hand(p,1,.05,.76,-.26)
  }},
  // On the luggage, chin in hand, for whoever has waited since the evening.
  tired:{seconds:8,frames:16,pose(p,k){
    seated(p,.36);p[P.chest]=-.5;head(p,-.1,.12*sin(k*TAU));hand(p,1,.045,.93,-.4);hand(p,-1,-.1,.6,-.38);p[P.curl]=.8;flare(p,.1,.06)
  }},
  // In a wheelchair, hands on the arm rests, later held out.
  chair:{seconds:7,frames:16,pose(p,k){
    seated(p,.5);head(p,.05+.04*sin(k*TAU),.14*sin(k*TAU));p[P.smile]=.4;hand(p,-1,-.27,.78,-.2);hand(p,1,.27,.78,-.2)
  }},
  // Both hands held out to somebody who kneels in front of the chair.
  reach:{seconds:6,frames:14,pose(p,k){
    seated(p,.5);p[P.chest]=-.12;head(p,.24,.03*sin(k*TAU));p[P.smile]=.8;both(p,.11,.83,-.47);p[P.curl]=.35;flare(p,.1)
  }},
  // Standing with a child on the arm.
  cradle:{seconds:5,frames:16,pose(p,k){
    easy(p,k,-1);lean(p,-.03);head(p,.05,.16+.1*sin(k*TAU));p[P.smile]=.7;hand(p,-1,-.02,1.1,-.31);hand(p,1,.13,1.2+.015*sin(k*TAU*2),-.33);p[P.curl]=.35;flare(p,.2)
  }},
  // The marshal: come on, come on. And: stop here.
  onward:{seconds:2.2,frames:26,pose(p,k){
    const t=k*TAU*2
    easy(p,k,1);head(p,0,-.3)
    hand(p,1,.36+.13*cos(t),1.2+.17*sin(t),-.36);hand(p,-1,-.2,1.36,-.42);p[P.curl]=.05;flare(p,.4,.5)
  }},
  whistle:{seconds:2.4,frames:22,pose(p,k){
    easy(p,k,-1);head(p,-.02,-.2);hand(p,-1,-.02,1.53,-.17);hand(p,1,.5,1.42+.05*sin(k*TAU*4),-.24);p[P.curl]=.25;flare(p,.3,.6)
  }},
  // Under an umbrella, standing.
  shelter:{seconds:8,frames:16,pose(p,k){easy(p,k,1);head(p,.02,.25*sin(k*TAU));hand(p,1,.17,1.18,-.25);p[P.curl]=.8;flare(p,.1,.2)}},
  wheelstand:{seconds:6,frames:12,pose(p,k){easy(p,k,1);head(p,.1,.15*sin(k*TAU));both(p,.22,.97,-.4);p[P.curl]=.8;flare(p,.2)}}
}
// The way of a piece from the trolley to the boot, in the frame of the feet
// of whoever lifts it: right, up and forward. Shared with the luggage.
export function lift(k){
  const grab=pulse(k,.02,.16,.24,.4),put=pulse(k,.55,.7,.78,.94),over=ramp(k,.3,.62)*(1-ramp(k,.84,1))
  const yaw=-.95+1.75*over,far=.44+.12*grab+.14*put
  return {x:-sin(yaw)*far,z:-cos(yaw)*far,y:mix(mix(1.0,.62,grab),.86,put),bend:max(grab,.55*put),over,held:k>.17&&k<.76}
}

// Children are the same bodies, smaller and with a head that has not caught
// up yet, see grow(). They have steps and moods of their own.
const small={
  walk:{gait:1.25,frames:22},trot:{gait:2.3,frames:20},
  idle:moves.idle,
  // Behind somebody's leg, one eye out.
  cling:{seconds:7,frames:34,pose(p,k){
    const peek=pulse(k,.25,.36,.58,.72)
    stand(p);p[P.hip]=.06*peek;p[P.turn+2]=-.1*peek;lean(p,.06,.05)
    head(p,.06-.05*peek,-.5+.75*peek,-.14*peek)
    hand(p,-1,-.05,1.24,-.27);hand(p,1,.15,1.12,-.27);p[P.curl]=.55;flare(p,.2)
  }},
  wave:{seconds:1.5,frames:20,pose(p,k){
    const w=sin(k*TAU*3)
    stand(p);p[P.hip+1]=.9+.03*abs(w);head(p,-.14);p[P.smile]=1;hand(p,1,.26+.12*w,1.84,-.12);hand(p,-1,-.28,.85,-.05);flare(p,.1,.5)
  }},
  // Arms round the neck of somebody who kneels.
  hug:{seconds:4,frames:16,pose(p,k){
    stand(p);lean(p,.12,.05);p[P.hip+2]=.03;head(p,.05,.45,.2);p[P.smile]=.8
    hand(p,-1,-.13,1.5,-.4);hand(p,1,.16,1.44,-.4);p[P.curl]=.15;flare(p,.5)
  }},
  // On somebody's arm.
  carried:{seconds:6,frames:16,pose(p,k){
    seated(p,.62);p[P.hip+2]=.1;feet(p,-1,-.27,-.2,.42,.3,-.3);feet(p,1,.27,-.2,.42,-.3,-.3);lean(p,.1)
    head(p,.02,.3+.3*sin(k*TAU));p[P.smile]=.6;hand(p,-1,-.2,1.32,-.36);hand(p,1,.17,1.3,-.38);p[P.curl]=.3;flare(p,.4)
  }},
  sit:{seconds:7,frames:12,pose:p=>{seated(p,.62);head(p,.05)}}
}

const everyday=['idle','walk','talk','listen','trot','bag','sit','umbrella','shelter','stretch','rail','wave','hug','load','phone','carry']
const sons=[...everyday,'push','salam','kneel','cuddle','cradle','give','pull','flowers','shake','photo','board','tired']
const women=[...everyday,'push','tears','weep','give','flowers','pull','kneel','cuddle','photo','board','tired','adab']
// Index of each part in the list of kinds that the crowd bakes. The first
// ones are all that Performance gets.
const wardrobe=[
  ['worker',{body:3,campus:true,only:sons}],
  ['wife',{body:4,campus:true,only:[...women,'chair','reach']}],
  ['father',{body:12,campus:true,cut:2,only:[...everyday,'bless','tears','give','doze','adab']}],
  ['staff',{body:13,campus:true,only:[...everyday,'push','pull','wheel','wheelstand','board','give','shake','doze','onward','whistle','tea','adab']}],
  ['girl',{body:4,campus:true,cut:1,scale:.67,only:Object.keys(small)}],
  ['mother',{body:11,campus:true,only:[...everyday,'bless','tears','weep','chair','reach']}],
  ['brother',{body:6,campus:true,cut:2,only:sons}],
  ['clerk',{body:10,campus:true,only:[...sons,'doze','adab']}],
  ['sister',{body:7,campus:true,only:women}],
  ['boy',{body:3,campus:true,scale:.69,only:Object.keys(small)}]
]
const stands={mother:'father',brother:'worker',clerk:'staff',sister:'wife',boy:'girl'}
export const rooms={Performance:20,High:40,Ultra:40}
export function roster(quality){
  const few=quality==='Performance',list=few?wardrobe.slice(0,5):wardrobe,index={}
  for(const [i,[name]] of list.entries())index[name]=i
  // On a phone the mother is played by a woman, not by the old man.
  if(few)Object.assign(index,{mother:index.wife,brother:index.worker,clerk:index.staff,sister:index.wife,boy:index.girl})
  return {kinds:list.map(([,k])=>k),index,room:rooms[quality]||40}
}
export {stands}
const childish=Object.fromEntries(Object.entries(small).map(([k,c])=>['kid.'+k,c]))
export const clips={...gaits,...still,...childish}
for(const [name,k] of wardrobe)if(name==='girl'||name==='boy')k.only=Object.keys(childish)
export const clothes={
  worker:[0x3b6ea5,0x9a4a3a,0x4d7a4f,0xb98a3c,0x55606b,0x7a5aa0,0xc9c2ad],
  shirt:[0xe6e3d6,0x8fb0c9,0xb9c4a7,0xc98f6b,0x6e7f8d,0xd8c79a],
  panjabi:[0xf2efe4,0xe9dfc6,0xcfdcd6,0xe7d2b5,0xd5dbe6],
  women:[0xc23b5a,0x2b7f86,0xd98a2b,0x6b4a8f,0x3f8a4f,0xb54a8a,0x2f5fa8,0xe0b33c,0x934030],
  children:[0xf0a22e,0xe45a6b,0x43a6b0,0x7fb24a,0xf3d24f,0x9a6bc0]
}
export const uniform={marshal:0xe8f04a,porter:0x2f6ea8,guard:0x2d3f57,clerk:0xf2f2ee,tea:0xb8c7b0,crew:0x23355a,helper:0x4a8f86}

// Children have large heads. The crowd keeps every joint of every frame, so
// the head and all that hangs on it can be enlarged about the neck once.
const face=/^(head|jaw|tongue|upperLip|lowerLip|.*(Lid|Eye|Brow|LipCorner|Cheek))$/
export function grow(data,by=1.34){
  const {joints,bones,count,texture}=data||{}
  if(!joints||!bones||!texture?.image?.data||data.grown)return false
  const which=bones.map((name,i)=>face.test(name)?i:-1).filter(i=>i>=0),h=bones.indexOf('head')
  if(h<0)return false
  const rows=joints.length/(count*12),half=texture.image.data,size=.97
  for(let row=0;row<rows;row++){
    const at=(row*count+h)*12,neck=[0,1.5*size,-.015*size],p=[0,1,2].map(r=>joints[at+r*4]*neck[0]+joints[at+r*4+1]*neck[1]+joints[at+r*4+2]*neck[2]+joints[at+r*4+3])
    for(const b of which){
      const o=(row*count+b)*12
      for(let r=0;r<3;r++){
        for(let c=0;c<3;c++)joints[o+r*4+c]*=by
        joints[o+r*4+3]=p[r]+(joints[o+r*4+3]-p[r])*by
        for(let c=0;c<4;c++)half[o+r*4+c]=T.DataUtils.toHalfFloat(joints[o+r*4+c])
      }
    }
  }
  texture.needsUpdate=true;data.grown=true
  return true
}
// The skull under the hair is painted black. In the two older men it comes
// through their thin grey hair like a hole, so in this crowd it lies a little
// deeper. The shape is shared with every other pedestrian: the points are
// copied, once for good, and the copy is lent out like the original.
const deeper=new WeakMap()
export function comb(shape,by=.95){
  const {position:p,surface,color}=shape?.attributes||{}
  if(!p||!surface||!color)return 0
  let q=deeper.get(p)
  if(!q){
    q=p.clone();q.sunk=0
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i)-1.62,z=p.getZ(i)
      if(surface.getX(i)!==1||y<-.03||color.getX(i)+color.getY(i)+color.getZ(i)>.06)continue
      // Not the brows, the lashes or the inside of an ear.
      if(z<-.02&&y<.08||y<.035&&(x>.07||x<-.07))continue
      q.setXYZ(i,x*by,1.62+y*by,z*by);q.sunk++
    }
    deeper.set(p,q)
  }
  shape.setAttribute('position',q)
  return q.sunk
}
