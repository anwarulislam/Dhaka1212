// The things that move or are touched in Uttara and Nikunja: the vegetable
// van, a cat, doves, a shuttlecock, a taped tennis ball, fish, the coins of a
// carrom board, shutters. Each is one small mesh in vertex colours, so a scene
// costs one drawing per thing. All of it is drawn here.
import * as T from 'three'
import {plainPaint} from './old-lane-craft.js'
import {Batch} from './streetlife-geometry.js'

const {PI,abs,cos,floor,sin,sqrt}=Math,TAU=PI*2,sides=[-1,1]
const noise=n=>{const x=sin(n*127.1+311.7)*43758.5453;return x-floor(x)}
const made=new Map()
// Shapes are made once and kept: they are small and every visit needs them.
export function shape(name){
  if(!made.has(name)){const b=new Batch();draw[name](b);const g=b.geometry();g.computeBoundingSphere();made.set(name,g)}
  return made.get(name)
}
export function thing(name,{shadow=true}={}){
  const m=new T.Mesh(shape(name),plainPaint());m.name=name;m.castShadow=shadow;m.receiveShadow=true
  return m
}
const heap=(b,x,y,z,r,n,colours,s,seed=1)=>{
  for(let i=0;i<n;i++){const a=i*2.4,q=r*sqrt(i/n),k=.85+.3*noise(seed+i);b.oval(x+q*cos(a),y+(r-q)*.55+s*.6,z+q*sin(a),s*k,s*k*.9,s*k,colours[floor(noise(seed*3+i)*colours.length)],6)}
}
const ring=(b,x,z,r,y,col)=>{for(let i=0;i<14;i++){const a=i/14*TAU,c=(i+1)/14*TAU;b.tube([x,y+r*sin(a),z+r*cos(a)],[x,y+r*sin(c),z+r*cos(c)],.022,col,5)}for(let i=0;i<7;i++){const a=i/7*PI;b.tube([x,y+r*sin(a),z+r*cos(a)],[x,y-r*sin(a),z-r*cos(a)],.005,0xb9bfbe,4)}}
const veg={green:[0x4f8a3a,0x6fa346,0x3b6f30],white:[0xf1eee0,0xe5e0cc],red:[0xcf3a2c,0xdc5a35],violet:[0x4b2f55,0x5c3a66],brown:[0xb98a5a,0xa87a4c],bean:[0x86b04a,0x9cc05e]}

const draw={
  // Three wheels, a flat bed, the seller pushes at the end −x.
  van(b){
    for(const s of sides)ring(b,.42,s*.56,.33,.33,0x23272a),ring(b,-.62,s*.0,.27,.27,0x23272a)
    b.tube([.42,.33,-.56],[.42,.33,.56],.02,0x8a9290,6);b.box(-.62,.3,0,.05,.12,.16,0x3f5a57)
    b.box(0,.69,0,1.9,.06,1.06,0x7a5133);for(const s of sides){b.box(0,.6,s*.44,1.8,.09,.06,0x5d3f26);b.box(0,.76,s*.52,1.92,.1,.03,s>0?0x1f7a5c:0x2f6fa8);b.box(s*.95,.76,0,.03,.1,1.04,0xc8412f)}
    for(const s of sides)b.tube([.42,.36,s*.5],[.42,.64,s*.5],.02,0x4f5a57,5)
    b.tube([-.62,.3,0],[-.72,.66,0],.025,0x4f5a57,6);for(const s of sides)b.tube([-.92,.72,s*.3],[-1.26,.98,s*.3],.018,0x4f5a57,5);b.tube([-1.26,.98,-.34],[-1.26,.98,.34],.02,0x23272a,6)
    // Cauliflower, tomatoes, beans, aubergines, potatoes, greens, one gourd.
    for(let i=0;i<9;i++){const x=.62+.17*((i%3)-1),z=-.26+.18*floor(i/3);b.oval(x,.79,z,.095,.05,.095,0x5f8f3a,7);b.oval(x,.84,z,.078,.06,.078,0xf1eee0,8)}
    heap(b,.14,.72,-.28,.2,26,veg.red,.045,3);heap(b,.14,.72,.24,.21,24,veg.brown,.05,7);heap(b,-.32,.72,-.27,.19,16,veg.violet,.055,5)
    for(let i=0;i<26;i++)b.tube([-.5+.36*noise(i),.75+.05*noise(i+4),.1+.32*noise(i+9)],[-.42+.36*noise(i),.77+.05*noise(i+4),.13+.32*noise(i+9)],.013,veg.bean[i%2],4)
    for(let i=0;i<9;i++){const x=-.78+.05*(i%3),z=-.36+.09*i;b.oval(x,.82,z,.09,.07,.06,veg.green[i%3],6);b.tube([x,.76,z],[x+.12,.77,z],.02,0xe7e2d2,5)}
    b.oval(.86,.83,.34,.07,.09,.2,0xa9c77a,8);b.oval(.7,.82,.4,.065,.08,.19,0x9cbd6c,8)
    // Scales with two pans on a hook, bags of thin paper.
    b.tube([-.12,.74,-.5],[-.12,1.32,-.5],.014,0x8a9290,5);b.tube([-.4,1.28,-.5],[.16,1.28,-.5],.01,0xc99a3a,5)
    for(const s of sides){for(const q of sides)b.tube([-.12+s*.27,1.28,-.5],[-.12+s*.27+q*.08,1.02,-.5],.003,0x3a3f40,3);b.loft(-.12+s*.27,1,-.5,[[0,.04,.04],[.02,.1,.1],[.024,.1,.1]],0xc9a54a,10)}
    b.box(-.86,.8,.4,.12,.16,.16,0xe9e2cf)
  },
  // Lies in the gate as if it owned the road.
  cat(b){
    const c=0xd98a3f,d=0xb4682a,w=0xf4ead8
    b.loft(0,0,.02,[[0,.1,.19],[.05,.125,.225],[.1,.12,.21],[.15,.085,.16],[.175,.02,.06]],c,12)
    for(let i=0;i<4;i++)b.box(0,.135-.012*abs(i-1.5),-.1+.075*i,.17,.012,.022,d)
    b.oval(0,.05,-.21,.075,.045,.06,w,8);for(const s of sides){b.oval(s*.05,.025,-.27,.022,.022,.06,w,6)}
  },
  catHead(b){
    const c=0xd98a3f,w=0xf4ead8
    b.oval(0,0,0,.062,.055,.058,c,10);b.oval(0,-.018,-.046,.03,.022,.022,w,7);b.oval(0,-.008,-.066,.008,.006,.006,0xc47a6a,5)
    for(const s of sides){b.loft(s*.036,.036,.004,[[0,.024,.012],[.045,.002,.002]],c,5);b.oval(s*.024,.012,-.05,.008,.01,.006,0x22301c,6)}
  },
  catTail(b){for(let i=0;i<5;i++){const a=i*.42,c=(i+1)*.42;b.tube([.16*sin(a),.03,.16*(1-cos(a))],[.16*sin(c),.03,.16*(1-cos(c))],.021-.002*i,i%2?0xd98a3f:0xb4682a,6)}},
  // The rest of the bird does not move. Wings are drawn apart.
  dove(b){
    b.loft(0,.055,.01,[[0,.03,.06],[.025,.045,.095],[.06,.042,.09],[.085,.022,.05]],0xb9a596,9);b.oval(0,.165,-.075,.026,.027,.03,0xa9a0a6,8);b.tube([0,.12,-.05],[0,.155,-.07],.025,0xb39c98,7,.02)
    b.tube([0,.163,-.1],[0,.158,-.122],.006,0x4a4440,4,.002);b.box(0,.105,.14,.05,.012,.11,0x7e6f63);for(const s of sides){b.tube([s*.016,.06,0],[s*.018,.0,-.005],.004,0xb5524a,4);b.box(s*.043,.115,.02,.012,.045,.13,0x9a8678)}
    b.box(0,.146,-.055,.04,.012,.03,0x3f3a3c)
  },
  wing(b){b.quad([0,0,-.05],[.17,.01,-.03],[.15,.01,.06],[0,0,.07],0x9a8678);b.quad([0,-.004,.07],[.15,.006,.06],[.17,.006,-.03],[0,-.004,-.05],0x857264)},
  shuttle(b){b.oval(0,0,0,.014,.014,.014,0xe9dcc0,6);b.loft(0,.008,0,[[0,.012,.012],[.06,.032,.032]],0xfbfaf4,8)},
  ball(b){b.oval(0,0,0,.034,.034,.034,0xc9d13a,8);b.box(0,0,0,.012,.071,.071,0xd23c33)},
  // Three sticks in the grass and two on top, across the pitch.
  stumps(b){for(const s of [-1,0,1])b.tube([s*.105,-.02,0],[s*.105,.7,0],.018,0xd9b27c,7);for(const s of sides)b.tube([s*.105-.055,.71,0],[s*.105+.055,.71,0],.011,0xc99a5b,5)},
  // Jhalmuri: a tray on a folding stand, a tin of puffed rice, small jars.
  muri(b){
    const iron=0x4a5254,tin=0xb9c0bf
    for(const s of sides){b.tube([s*.3,0,-.24],[-s*.3,.72,-.2],.014,iron,5);b.tube([s*.3,0,.24],[-s*.3,.72,.2],.014,iron,5);b.tube([s*.3,.72,-.2],[s*.3,.72,.2],.014,iron,5)}
    b.loft(0,.73,0,[[0,.4,.36],[.02,.43,.39],[.07,.44,.4],[.066,.42,.38],[.02,.4,.36]],0xc8452f,18)
    b.loft(-.16,.76,.02,[[0,.16,.16],[.3,.165,.165],[.29,.15,.15]],tin,14);b.oval(-.16,1.05,.02,.15,.06,.15,0xf4ecd6,12)
    for(let i=0;i<16;i++)b.oval(-.16+.1*cos(i*2.4)*sqrt(i/16),1.095+.012*noise(i),.02+.1*sin(i*2.4)*sqrt(i/16),.018,.012,.014,0xfaf5e6,5)
    for(let i=0;i<5;i++){const a=.1+i*.075,z=i%2?.18:-.2;b.tube([a,.76,z],[a,.88,z],.03,[0xc7772d,0x8f2f22,0xe0b64a,0x5f7f3a,0xd8c7a0][i],8);b.tube([a,.88,z],[a,.9,z],.031,0xc83a2f,8)}
    heap(b,.2,.76,0,.09,14,[0xb5527a,0x9b4268],.03,2);heap(b,.32,.76,.05,.06,8,[0x5f9a3a,0x3f7a30],.022,5)
    b.tube([.36,.76,-.1],[.36,1.02,-.1],.034,0xe3b22e,8);b.tube([.36,1.02,-.1],[.36,1.07,-.1],.014,0xc83a2f,6)
    // Cones of newspaper, one inside the other.
    for(let i=0;i<4;i++)b.loft(.06,.78+i*.03,.27,[[0,.004,.004],[.15,.042,.042]],i%2?0xd9d4c4:0xe9e4d6,8)
    b.tube([-.4,.78,.2],[-.4,1.95,.2],.012,iron,5);b.quad([-.72,1.92,-.3],[-.72,1.92,.7],[.5,2.02,.7],[.5,2.02,-.3],0x2f6fa8);b.quad([.5,2.018,-.3],[.5,2.018,.7],[-.72,1.918,.7],[-.72,1.918,-.3],0x255a88)
  },
  // A line of dashes that shows where the striker would go.
  aim(b){for(let i=0;i<8;i++)b.box(0,.001,-.05-i*.05,.006-.0004*i,.002,.028,0xfff2b0)},
  // Cloth in front of a stall that serves nobody before sunset.
  curtain(b){for(let i=0;i<14;i++){const x=i/14,y=(i+1)/14,k=.05*sin(x*22),q=.05*sin(y*22),c=i%2?0x3f6f8f:0x4a7fa3;b.quad([k,0,x],[q,0,y],[q*.4,1,y],[k*.4,1,x],c);b.quad([q,0,y],[k,0,x],[k*.4,1,x],[q*.4,1,y],c)}},
  // The back of a fish that comes up for a grain of puffed rice, and rings.
  fish(b){
    const c=0x3a4640,d=0x55665a
    b.oval(0,-.01,0,.055,.035,.2,c,8);b.oval(0,.004,-.05,.036,.026,.12,d,8);b.quad([0,0,.17],[.07,0,.29],[0,.01,.25],[-.07,0,.29],c);b.quad([-.07,-.004,.29],[0,.006,.25],[.07,-.004,.29],[0,-.004,.17],c)
    b.quad([0,.025,-.05],[0,.075,.02],[0,.03,.08],[0,.02,.02],d);b.quad([.002,.02,.02],[.002,.03,.08],[.002,.075,.02],[.002,.025,-.05],d)
  },
  float(b){b.oval(0,.03,0,.018,.03,.018,0xe23c2c,7);b.oval(0,.0,0,.017,.02,.017,0xf6f1e4,7);b.tube([0,.05,0],[0,.1,0],.003,0x2c2f30,4)},
  coinBlack(b){coin(b,0x2a211c,0x4a3a30)},coinWhite(b){coin(b,0xe6c591,0xc9a46a)},coinRed(b){coin(b,0xc12a2f,0xe05a50)},
  striker(b){coin(b,0xf3efe2,0x2f6fa8,.0205)},
  // A rolling shutter one metre wide and one high, stretched to its shop.
  shutter(b){
    b.box(0,.5,0,1,1,.02,0x87938f)
    for(let i=0;i<12;i++)b.box(0,(i+.5)/12,.014,1,.036,.02,i%2?0x7b8783:0x95a19c)
    b.box(0,.02,.02,1,.04,.03,0x59635f);b.box(0,.1,.028,.1,.03,.03,0xc9a54a)
  },
  // Thin plastic over the goods when it rains.
  plastic(b){
    const at=(u,v)=>[(u-.5)*2.3,1.02+.1*sin(u*9)*sin(v*7)-.42*Math.max(0,abs(v-.5)*2-.75)*2.2-.25*Math.max(0,abs(u-.5)*2-.86)*4,(v-.5)*1.36]
    for(let i=0;i<8;i++)for(let k=0;k<6;k++){const p=at(i/8,k/6),q=at((i+1)/8,k/6),r=at((i+1)/8,(k+1)/6),s=at(i/8,(k+1)/6),c=(i+k)%2?0x9fb9c6:0x8fabba;b.quad(p,s,r,q,c)}
  },
  // Puffed rice in the hand of whoever feeds the fish, one grain.
  grain(b){b.oval(0,0,0,.011,.008,.016,0xfaf5e6,5)},
  leaf(b){b.quad([0,0,-.06],[.035,.01,0],[0,0,.07],[-.035,.01,0],0x9a8a3a);b.quad([-.035,.006,0],[0,-.004,.07],[.035,.006,0],[0,-.004,-.06],0x86762f)}
}
function coin(b,c,d,r=.0158){
  b.loft(0,0,0,[[0,r*.94,r*.94],[.002,r,r],[.007,r,r],[.009,r*.9,r*.9],[.0092,.001,.001]],c,14)
  b.loft(0,.0088,0,[[0,r*.62,r*.62],[.0008,r*.6,r*.6],[.001,.001,.001]],d,12)
}
// Rings that open on the water, a handful shared by everything that touches it.
export function createRipples(root,y,n=8){
  const geo=new T.RingGeometry(.86,1,22),mat=new T.MeshBasicMaterial({color:0xdfeeee,transparent:true,opacity:.5,depthWrite:false}),mesh=new T.InstancedMesh(geo,mat,n),list=Array.from({length:n},()=>({t:9})),m=new T.Matrix4(),turn=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-PI/2),at=new T.Vector3(),size=new T.Vector3(),tint=new T.Color()
  mesh.name='Rings on the water';mesh.frustumCulled=false;mesh.count=0;root.add(mesh);let next=0
  return {
    ring(x,z,r=.6,life=2.2){Object.assign(list[next++%n],{x,z,r,life,t:0})},
    update(dt){
      let k=0
      for(const q of list){
        if((q.t+=dt)>=q.life)continue
        const a=q.t/q.life
        mesh.setMatrixAt(k,m.compose(at.set(q.x,y,q.z),turn,size.set(.06+q.r*sqrt(a),.06+q.r*sqrt(a),1)));mesh.setColorAt(k++,tint.setScalar((1-a)*.9))
      }
      if(k||mesh.count){mesh.count=k;mesh.visible=k>0;mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true}
    },
    dispose(){mesh.removeFromParent();mesh.dispose();geo.dispose();mat.dispose()}
  }
}
