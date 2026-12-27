// The things of Gulshan 2 and Banani that come and go or move: the stalls of
// the night, tables one stands at, stools, strings of bulbs, a generator, the
// boom at the gate, card readers, a flask seller's crate, a rickshaw in a queue.
// One small mesh each in vertex colours, so a stall costs one drawing. In the
// frame of a stall the customers stand at +z and whoever cooks at -z.
import * as T from 'three'
import {plainPaint} from './old-lane-craft.js'
import {Batch} from './streetlife-geometry.js'

const {PI,cos,floor,max,sin,sqrt}=Math,TAU=PI*2,sides=[-1,1]
const noise=n=>{const x=sin(n*127.1+311.7)*43758.5453;return x-floor(x)}
const iron=0x33393b,steel=0xb4bdbf,wood=0x7f5534,cream=0xf0e8d6,coal=0x1d1b1a
const made=new Map()
export function shape(name){
  if(!made.has(name)){const b=new Batch();draw[name](b);const g=b.geometry();g.computeBoundingSphere();made.set(name,g)}
  return made.get(name)
}
export function thing(name,{shadow=true}={}){
  const m=new T.Mesh(shape(name),plainPaint());m.name=name;m.castShadow=shadow;m.receiveShadow=true
  return m
}
// A box on its foot, as the builders of the city have it.
const put=(b,x,y,z,w,h,d,c)=>b.box(x,y+h/2,z,w,h,d,c)
const cup=(b,x,y,z,r,h,c,n=8)=>b.loft(x,y,z,[[0,r*.75,r*.75],[h,r,r],[h*.92,r*.86,r*.86],[h*.3,r*.6,r*.6]],c,n)
const plate=(b,x,y,z,food,seed=1)=>{b.loft(x,y,z,[[0,.055,.055],[.012,.1,.1],[.02,.112,.112],[.014,.1,.1],[.008,0,0]],0xf3f1ea,12);for(let i=0;i<6;i++){const a=i*2.4+seed;b.oval(x+.045*cos(a),y+.03,z+.045*sin(a),.026,.016,.026,food[i%food.length],6)}}
const heap=(b,x,y,z,r,n,colours,s,seed=1)=>{for(let i=0;i<n;i++){const a=i*2.4,q=r*sqrt(i/n),k=.85+.3*noise(seed+i);b.oval(x+q*cos(a),y+(r-q)*.5+s*.6,z+q*sin(a),s*k,s*k*.8,s*k,colours[floor(noise(seed*3+i)*colours.length)],6)}}
const wheel=(b,x,y,z,r)=>{b.tube([x-.03,y,z],[x+.03,y,z],r,0x17191b,14,r,true);b.tube([x-.036,y,z],[x+.036,y,z],r*.55,0x8a9290,10,r*.55,true)}
// Four poles and a cloth in stripes with a scalloped edge.
function canopy(b,w,d,y,c1,c2,z=0,rise=.28){
  for(const s of sides)for(const q of sides)b.tube([s*w/2,0,z+q*d/2],[s*w/2,y+(q<0?rise:0),z+q*d/2],.018,0x6f7a78,6)
  const n=Math.round(w/.3)
  for(let i=0;i<n;i++){
    const l=-w/2-.1+(w+.2)*i/n,r=l+(w+.2)/n,c=i%2?c1:c2,f=[z+d/2+.22,y-.05],k=[z-d/2-.12,y+rise+.03]
    b.quad([l,f[1],f[0]],[r,f[1],f[0]],[r,k[1],k[0]],[l,k[1],k[0]],c);b.quad([l,k[1]-.012,k[0]],[r,k[1]-.012,k[0]],[r,f[1]-.012,f[0]],[l,f[1]-.012,f[0]],c)
    b.quad([l,f[1]-.17,f[0]+.01],[r,f[1]-.17,f[0]+.01],[r,f[1],f[0]],[l,f[1],f[0]],c);b.quad([r,f[1]-.17,f[0]],[l,f[1]-.17,f[0]],[l,f[1],f[0]-.01],[r,f[1],f[0]-.01],c)
  }
}
const lampOn=(b,x,y,z,top)=>{b.tube([x,y+.1,z],[x,top,z],.005,iron,4);b.loft(x,y+.02,z,[[0,.11,.11],[.07,.04,.04],[.1,.02,.02]],iron,10)}
const quadStool=(b,x,z,c,y=.4)=>{put(b,x,y-.035,z,.3,.035,.3,c);for(const s of sides)for(const q of sides)b.tube([x+s*.14,0,z+q*.14],[x+s*.11,y-.03,z+q*.11],.017,c,5)}

const draw={
  // Kebab over charcoal, luchi in a pan of oil beside it.
  grill(b){
    put(b,-.25,0,0,1.7,.86,.72,0x7b2b25);put(b,-.25,.86,0,1.76,.05,.78,steel);for(const s of sides)wheel(b,-.25+s*.6,.2,.42,.2)
    put(b,-.55,.91,.02,1.0,.13,.34,iron);put(b,-.55,1.0,.02,.94,.03,.28,coal);heap(b,-.75,1.0,.02,.12,14,[0xd8431b,0xff8a2a,0x3a2f2b],.026,3);heap(b,-.38,1.0,.02,.12,14,[0xe2551b,0xffa030,0x3a2f2b],.026,9)
    for(let i=0;i<8;i++){const x=-.98+i*.122;b.tube([x,1.075,-.28],[x,1.075,.3],.004,0xd6d9d8,4);for(let k=0;k<4;k++)b.oval(x,1.08,-.11+k*.075,.024,.02,.034,[0x7a3a1f,0x94471f,0x65301b][(i+k)%3],6)}
    // The pan, and what has just come out of it.
    put(b,.95,0,0,.62,.7,.6,0x596164);b.loft(.95,.72,0,[[0,.08,.08],[.06,.2,.2],[.13,.27,.27],[.125,.25,.25],[.09,.2,.2],[.085,0,0]],0x2a2c2d,14);for(let i=0;i<4;i++)b.oval(.95+.1*cos(i*1.6),.83,.1*sin(i*1.6),.06,.02,.06,0xe9c06a,8)
    b.loft(.3,.91,-.02,[[0,.14,.14],[.03,.2,.2],[.035,.18,.18],[.02,0,0]],steel,12);heap(b,.3,.93,-.02,.13,12,[0xe6bd68,0xd9a850,0xf0cd80],.055,5)
    for(let i=0;i<5;i++)put(b,-1.0+.01*i,.91+i*.012,.29,.2,.01,.16,cream);cup(b,.38,.91,.28,.06,.08,0x7a9a3a);cup(b,.2,.91,.3,.06,.08,0xb0321f);b.oval(.38,.985,.28,.05,.012,.05,0x5f8a34,8);b.oval(.2,.985,.3,.05,.012,.05,0xc8492a,8)
    canopy(b,2.5,1.3,2.16,0xb5272d,0xf3ead2);lampOn(b,-.55,1.75,.05,2.35);lampOn(b,.8,1.75,.05,2.35);put(b,-1.05,0,-.15,.34,.55,.34,0x2c2e30)
  },
  // Crisp shells behind glass, chickpeas, tamarind water.
  fuchka(b){
    put(b,0,.28,0,1.6,.56,.78,0x1f6f9a);put(b,0,.84,0,1.68,.05,.86,steel);for(const s of sides)wheel(b,s*.55,.28,.44,.28);for(let i=0;i<5;i++)put(b,-.6+i*.3,.36,.393,.2,.34,.012,[0xf2c230,0xd8412f,0xf3ead2,0x2f8a5a,0xe07b22][i])
    for(const s of sides)for(const q of sides)b.tube([-.36+s*.4,.89,q*.3],[-.36+s*.4,1.42,q*.3],.012,steel,5);put(b,-.36,1.42,0,.84,.03,.64,steel);heap(b,-.52,.9,0,.22,46,[0xdca95a,0xe6bb6d,0xcf9a48],.045,3);heap(b,-.18,.9,.02,.2,38,[0xdca95a,0xe6bb6d,0xcf9a48],.045,11)
    b.loft(.32,.89,-.12,[[0,.13,.13],[.22,.15,.15],[.21,.135,.135],[.17,.13,.13],[.17,0,0]],0x8a3b24,12);b.loft(.62,.89,-.1,[[0,.12,.12],[.16,.14,.14],[.15,.12,.12],[.1,0,0]],steel,12);heap(b,.62,1.0,-.1,.1,16,[0xc9a54a,0xb98a3a],.024,5)
    for(let i=0;i<4;i++)cup(b,.22+i*.15,.89,.28,.05,.06,[0x6f9a3a,0xb0321f,0xf0e8d6,0x9a5a2a][i]);for(let i=0;i<4;i++)plate(b,.05,1.45+i*.02,0,[0xf3f1ea],i)
    canopy(b,1.7,1.05,2.12,0xe0b52c,0x1f6f9a);lampOn(b,.1,1.72,.1,2.3)
  },
  // Haleem and khichuri in pots as big as a child.
  pot(b){
    put(b,0,.62,0,2.1,.05,.8,wood);for(const s of sides)for(const q of sides)put(b,s*.98,0,q*.34,.06,.62,.06,wood)
    for(const [x,c] of [[-.55,0x8a5426],[.42,0xd8a63a]]){b.loft(x,.67,-.08,[[0,.2,.2],[.1,.3,.3],[.3,.33,.33],[.44,.29,.29],[.46,.32,.32],[.44,.27,.27],[.38,.27,.27],[.38,0,0]],0xa8aeab,16);b.loft(x,1.055,-.08,[[0,.26,.26],[.012,0,0]],c,14);b.tube([x+.1,1.05,-.05],[x+.3,1.42,-.24],.012,steel,5)}
    for(let i=0;i<5;i++)cup(b,-.05,.67+i*.05,.26,.085,.06,cream);for(let i=0;i<4;i++)cup(b,.86,.67+i*.05,.2,.085,.06,cream)
    heap(b,-.86,.67,.26,.1,12,[0xb8c94a,0xa9bd3a],.032,3);cup(b,-.55,.67,.3,.07,.05,0xe9e2cf);heap(b,-.55,.7,.3,.05,9,[0x3f7a34,0x5a9a40],.018,7);cup(b,.12,.67,.3,.07,.05,0xe9e2cf);heap(b,.12,.7,.3,.05,9,[0xb5702c,0xc98a3e],.018,2)
    canopy(b,2.2,1.15,2.14,0x2f7f5a,0xf3ead2);lampOn(b,0,1.74,.1,2.32)
  },
  // A folding table behind a family car: chips, cans, small burgers.
  boot(b){
    put(b,0,.7,0,1.5,.04,.62,0x2b2f33);for(const s of sides){b.tube([s*.66,0,-.24],[s*.6,.7,.24],.014,steel,5);b.tube([s*.66,0,.24],[s*.6,.7,-.24],.014,steel,5)}
    put(b,0,.2,.312,1.44,.5,.012,0xf2c230);put(b,-.42,.74,-.08,.44,.05,.34,steel);heap(b,-.42,.78,-.08,.17,34,[0xf0c04a,0xe8a83a,0xf7d573],.034,3)
    for(let i=0;i<6;i++){const x=.0+.13*(i%3),z=-.14+.17*floor(i/3);b.loft(x,.74,z,[[0,.045,.045],[.02,.05,.05],[.022,.052,.052,0,0,0x5a3324],[.036,.052,.052,0,0,0x7aa03a],[.045,.05,.05],[.075,.035,.035],[.082,0,0]],0xd9973f,10)}
    for(let i=0;i<4;i++)b.tube([.46+.1*(i%2),.74,-.16+.12*floor(i/2)],[.46+.1*(i%2),.9,-.16+.12*floor(i/2)],.022,[0xd8412f,0xf2c230,0x7a4a2a,0xf0e8d6][i],7,.018,true)
    put(b,.62,.74,.16,.16,.2,.12,0x1f7f6a);for(let i=0;i<5;i++)put(b,-.05+i*.004,.74+i*.012,.2,.15,.01,.12,cream);b.tube([-.68,.74,-.2],[-.68,1.02,-.2],.012,iron,5);b.loft(-.68,1.0,-.2,[[0,.05,.05],[.06,.07,.07],[.075,0,0]],0xffe6b0,9)
  },
  // Kulfi in an ice box, tea that is poured over a clay cup from the fire.
  sweet(b){
    put(b,.32,.0,0,.72,.74,.62,0xd8628f);put(b,.32,.74,0,.76,.05,.66,cream);b.loft(.2,.79,0,[[0,.12,.12],[.02,.13,.13],[.03,.05,.05]],0xb0bab8,12);b.loft(.5,.79,0,[[0,.12,.12],[.02,.13,.13],[.03,.05,.05]],0xb0bab8,12);for(let i=0;i<4;i++)put(b,.1+i*.15,.2,.312,.09,.36,.01,[0xf4ead8,0x9ac07a,0xf0c04a,0xc97a4a][i])
    put(b,-.42,.0,0,.62,.6,.56,0x6a4a35);b.loft(-.52,.6,-.06,[[0,.16,.16],[.12,.18,.18],[.1,.15,.15],[.06,0,0]],0x3a2f2b,12);heap(b,-.52,.68,-.06,.11,14,[0xe2551b,0xff9a30,0x2b2524],.024,5)
    b.loft(-.24,.6,-.08,[[0,.1,.1],[.16,.12,.12],[.2,.07,.07],[.21,0,0]],steel,12);b.tube([-.24,.76,.03],[-.24,.82,.1],.014,steel,5)
    for(let i=0;i<10;i++)cup(b,-.66+.1*(i%5),.6+.065*floor(i/5),.2,.04,.07,0xb0653d);b.tube([.62,.79,-.2],[.62,2.1,-.2],.016,iron,5)
    for(let i=0;i<8;i++){const a=i*PI/4,c=(i+1)*PI/4,m=i%2?0xd8628f:cream,p=k=>[.1+.95*sin(k),1.98,.95*cos(k)];b.quad([.1,2.32,0],p(a),p(c),[.1,2.32,0],m);b.quad([.1,2.31,0],p(c),p(a),[.1,2.31,0],m);b.quad(p(a),[p(a)[0],1.86,p(a)[2]],[p(c)[0],1.86,p(c)[2]],p(c),m);b.quad(p(c),[p(c)[0],1.86,p(c)[2]],[p(a)[0],1.86,p(a)[2]],p(a),m)}
    b.tube([.1,.7,-.28],[.1,2.32,0],.018,steel,6);lampOn(b,-.2,1.66,.1,2.1)
  },
  highTable(b){b.tube([0,0,0],[0,.03,0],.24,iron,14,.24,true);b.tube([0,.03,0],[0,1.04,0],.03,iron,8);b.tube([0,1.04,0],[0,1.075,0],.34,0xb07a48,18,.34,true);b.tube([.12,1.075,.04],[.12,1.17,.04],.032,0xc23a2f,8,.022,true);put(b,-.12,1.075,-.06,.11,.07,.08,cream)},
  lowTable(b){put(b,0,.6,0,.78,.035,.78,0x2f6fae);for(const s of sides)for(const q of sides)b.tube([s*.36,0,q*.36],[s*.33,.6,q*.33],.025,0x285f95,6);b.tube([.1,.635,.1],[.1,.75,.1],.034,0xc23a2f,8,.024,true);b.loft(-.14,.635,.1,[[0,.04,.04],[.1,.045,.045],[.12,.02,.02]],0xd3e0db,8)},
  stoolRed(b){quadStool(b,0,0,0xc4392f)},stoolBlue(b){quadStool(b,0,0,0x2f6fae)},
  generator(b){
    put(b,0,.16,0,.95,.5,.52,0xc8492a);put(b,0,.66,0,.9,.07,.47,iron);b.tube([-.25,.73,0],[-.25,.86,0],.05,iron,8,.05,true);for(let i=0;i<6;i++)put(b,.08+i*.06,.24,.262,.025,.34,.012,iron)
    for(const s of sides){wheel(b,s*.36,.12,.24,.12);b.tube([s*.46,.3,-.24],[s*.46,.92,-.24],.014,steel,5)};b.tube([-.46,.92,-.24],[.46,.92,-.24],.014,steel,5);b.tube([.47,.42,0],[.62,.5,.08],.03,0x5a5048,7);b.tube([-.46,.5,.27],[-.46,.05,.6],.012,0x22252a,5);b.loft(-.75,0,.35,[[0,.12,.09],[.26,.12,.09],[.3,.05,.04],[.33,.03,.03]],0x2f6fae,8)
  },
  // ---- the tower
  arm(b){for(let i=0;i<9;i++)b.box(.29+i*.57,0,0,.572,.1,.05,i%2?0xf4f1e6:0xc62f2f);b.box(-.35,0,0,.5,.2,.14,iron);b.box(5.1,0,-.02,.05,.14,.08,0xffc060)},
  // Two short wings of glass, shut across a lane of 1.2 metres.
  wing(b){b.box(.26,0,0,.5,.62,.022,0x9fc6cf);b.box(.26,.33,0,.5,.03,.03,steel)},
  // ---- the side of a road
  rickshaw(b){
    for(const [x,z] of [[0,-.98],[-.42,.55],[.42,.55]]){for(let i=0;i<14;i++){const a=i/14*TAU,c=(i+1)/14*TAU;b.tube([x,.36+.35*sin(a),z+.35*cos(a)],[x,.36+.35*sin(c),z+.35*cos(c)],.02,0x1b1e20,5)}for(let i=0;i<6;i++){const a=i/6*PI;b.tube([x,.36+.33*sin(a),z+.33*cos(a)],[x,.36-.33*sin(a),z-.33*cos(a)],.004,0xaab1af,3)}}
    b.tube([-.42,.36,.55],[.42,.36,.55],.02,steel,6);b.tube([0,.36,-.98],[0,1.0,-.82],.02,0x23272a,6);b.tube([-.28,1.04,-.72],[.28,1.04,-.72],.014,steel,6);b.tube([0,.92,-.84],[0,.55,-.2],.022,0x1f5d3a,6);b.tube([0,.55,-.2],[0,.45,.5],.022,0x1f5d3a,6);b.oval(0,.93,-.22,.09,.04,.14,0x2a2320,8);b.tube([0,.55,-.2],[0,.92,-.22],.018,0x23272a,6)
    // The seat, its painted back, and the hood folded down.
    put(b,0,.5,.55,.86,.1,.62,0x9c2f2b);put(b,0,.6,.5,.82,.13,.5,0xc8323c);put(b,0,.66,.8,.86,.5,.06,0x1f6f9a);for(let i=0;i<5;i++)put(b,-.32+i*.16,.74,.836,.1,.3,.01,[0xf2c230,0xd8412f,0x2f8a5a,0xf3ead2,0xe07b22][i])
    for(let i=0;i<4;i++)b.tube([-.44,1.12+.05*i,.72+.05*i],[.44,1.12+.05*i,.72+.05*i],.035,i%2?0x2f8a5a:0xc83a6a,6);put(b,0,.36,.1,.6,.04,.34,wood)
    for(let i=0;i<9;i++)b.tube([-.4+i*.1,.5,.87],[-.4+i*.1,.38,.87],.012,[0xf2c230,0xd8412f,0x2f8a5a][i%3],4)
  },
  // ---- the lake: a crate with flasks, a kettle, biscuits, and his own stool.
  flasks(b){
    put(b,0,0,0,.72,.34,.42,wood);for(let i=0;i<3;i++)put(b,0,.05+i*.11,.216,.74,.05,.012,0x966b45);for(const [x,c] of [[-.2,0x2f6fae],[.02,0xc4392f],[.22,0x3f7a56]]){b.tube([x,.34,-.04],[x,.66,-.04],.07,c,10,.065,true);b.tube([x,.66,-.04],[x,.74,-.04],.05,steel,9,.045,true);b.tube([x+.07,.46,-.04],[x+.12,.6,-.04],.008,0x22252a,4)}
    for(let i=0;i<6;i++)cup(b,-.26+i*.1,.34,.14,.033,.07,cream);b.tube([.45,0,.1],[.45,.26,.1],.09,0xd3c08a,10,.09,true);b.tube([.45,.26,.1],[.45,.29,.1],.095,0xc4392f,10,.09,true)
    quadStool(b,0,-.62,0x3f7a56,.36)
  },
  roses(b){b.loft(0,0,0,[[0,.14,.14],[.32,.19,.19],[.31,.17,.17],[.28,0,0]],0x2f6fae,12);for(let i=0;i<26;i++){const a=i*2.4,r=.028*sqrt(i*2);b.tube([.5*r*cos(a),.28,.5*r*sin(a)],[r*cos(a),.5+.05*noise(i),r*sin(a)],.005,0x3f7437,3);b.oval(r*cos(a),.52+.05*noise(i),r*sin(a),.028,.024,.028,i%5?0xb8223a:0xf4eee0,6)}},
  // A cart in the rain: everything under a blue sheet, a rope round it.
  cover(b){
    b.loft(0,.12,0,[[0,1.02,.5],[.25,.98,.47],[.8,.94,.45],[1.02,.8,.38],[1.12,.5,.26],[1.14,0,0]],0x2f6faa,14);for(const y of [.42,.86])for(let i=0;i<14;i++){const a=i/14*TAU,c=(i+1)/14*TAU,r=y<.5?1:.955;b.tube([r*cos(a),y,.485*r*sin(a)],[r*cos(c),y,.485*r*sin(c)],.012,0xe8dcc0,4)}
    for(const s of sides)wheel(b,s*.55,.2,.4,.2);for(let i=0;i<4;i++)b.oval(-.6+i*.4,1.2,.05*(i%2?1:-1),.18,.035,.12,0x3f80ba,7)
  },
  // Paper bags on the counter, one for each order that is ready.
  bag(b){b.box(0,.14,0,.2,.28,.14,0xb98d5a);b.box(0,.16,.072,.09,.09,.004,0xd2492f);b.box(0,.285,0,.2,.02,.02,0xa57b4a)},
  box(b){b.box(0,.04,0,.2,.08,.2,0xf3efe2);b.box(0,.083,0,.12,.006,.12,0xd2492f)},
  phone(b){b.box(0,0,0,.075,.15,.01,0x15191c);b.box(0,0,.006,.066,.135,.002,0xbfe0ee)}
}

// ---- bulbs on a line between poles ------------------------------------------
// The wire and the bulbs are two drawings; the bulbs glow by themselves and are
// off when nobody cooks.
export function createBulbs(root,runs,{gap=.62,name='Bulbs',color=0xffd894}={}){
  const line=new Batch(),dots=new Batch()
  for(const [[ax,ay,az],[bx,by,bz],sag=.5] of runs){
    const l=Math.hypot(bx-ax,bz-az),n=max(3,Math.round(l/gap)),at=t=>[ax+(bx-ax)*t,ay+(by-ay)*t-4*sag*t*(1-t),az+(bz-az)*t]
    for(let i=0;i<n;i++)line.tube(at(i/n),at((i+1)/n),.009,0x20262a,4)
    for(let i=0;i<n;i++){const [x,y,z]=at((i+.5)/n);dots.oval(x,y-.075,z,.04,.055,.04,i%7===3?0xffb45a:0xffffff,7)}
  }
  const wire=new T.Mesh(line.geometry(),plainPaint()),paint=new T.MeshBasicMaterial({vertexColors:true,color,fog:true}),bulbs=new T.Mesh(dots.geometry(),paint)
  wire.name=name+' · wire';bulbs.name=name;root.add(wire,bulbs)
  return {wire,bulbs,show(on,lit=true){wire.visible=on;bulbs.visible=on;paint.color.setHex(lit?color:0x6f6a5e)},dispose(){for(const m of [wire,bulbs]){m.removeFromParent();m.geometry.dispose()}paint.dispose()}}
}
// ---- written boards of things that come and go --------------------------------
// One sheet for a whole market: [x,y,z,yaw,w,h,[lines],ground,ink].
export function createBoards(root,list,name='Boards'){
  const n=list.length,cols=2,rows=Math.ceil(n/cols),W=512,H=256,c=document.createElement('canvas'),x=c.getContext('2d'),css=v=>'#'+v.toString(16).padStart(6,'0')
  c.width=W*cols;c.height=H*rows
  const pos=[],uv=[],idx=[]
  for(const [i,[px,y,z,yaw,w,h,lines,bg,fg]] of list.entries()){
    const u=(i%cols)*W,v=floor(i/cols)*H,k=w/h*H>W?W/(w/h*H):1,ww=k<1?W:w/h*H,hh=H*k                       // the cell keeps the shape of the board
    x.fillStyle=css(bg);x.fillRect(u,v,W,H);x.strokeStyle=css(fg);x.lineWidth=5*k;x.strokeRect(u+9*k,v+9*k,ww-18*k,hh-18*k);x.fillStyle=css(fg);x.textAlign='center';x.textBaseline='middle'
    const big=lines.length>1?1.25:1,unit=hh/(lines.length-1+big+.45);let ty=unit*.3
    lines.forEach((t,j)=>{const s=j?1:big;x.font='700 '+floor(unit*s*.7)+'px "Noto Sans Bengali Variable","Noto Sans Bengali","DM Sans Variable",sans-serif';x.fillText(t,u+ww/2,v+ty+unit*s*.5,ww*.88);ty+=unit*s})
    const cs=cos(yaw),sn=sin(yaw),b=pos.length/3
    for(const [p,q] of [[-.5,0],[.5,0],[.5,1],[-.5,1]]){pos.push(px+p*w*cs,y+q*h,z-p*w*sn);uv.push((u+(p+.5)*ww)/c.width,1-(v+(1-q)*hh)/c.height)}
    idx.push(b,b+1,b+2,b,b+2,b+3)
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const mat=new T.MeshLambertMaterial({map,side:T.DoubleSide,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.12}),m=new T.Mesh(g,mat);m.name=name;root.add(m)
  return {mesh:m,light(v){mat.emissiveIntensity=v},dispose(){m.removeFromParent();g.dispose();mat.dispose();map.dispose()}}
}
