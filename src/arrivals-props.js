// Things that people push, carry and wait for: airport trolleys, taped boxes,
// blankets in their plastic bags, suitcases, a wheelchair, flowers and boards
// with names. Everything is drawn from numbers here. Whatever stands on the
// ground is instanced and put down anew every frame, whatever is held belongs
// to the hands of street-crowd.js.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const {PI,cos,sin}=Math
const paint=new T.Color(),m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),at=new T.Vector3(),size=new T.Vector3()
// One piece in one colour. All of them share a vertex-coloured material.
function part(g,colour,x=0,y=0,z=0,rx=0,ry=0,rz=0){
  g=g.index?g.toNonIndexed():g
  g.deleteAttribute('uv')
  g.applyMatrix4(m.compose(at.set(x,y,z),q.setFromEuler(e.set(rx,ry,rz)),size.set(1,1,1)))
  const n=g.attributes.position.count,c=new Float32Array(n*3);paint.setHex(colour)
  for(let i=0;i<n;i++)paint.toArray(c,i*3)
  g.setAttribute('color',new T.BufferAttribute(c,3))
  return g
}
const box=(w,h,d,colour,...at)=>part(new T.BoxGeometry(w,h,d),colour,...at)
const tube=(r,l,colour,n,...at)=>part(new T.CylinderGeometry(r,r,l,n),colour,...at)
// A round bar between two points.
function bar(r,a,b,colour,n=5){
  const d=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),l=d.length()
  const g=new T.CylinderGeometry(r,r,l,n,1,true).toNonIndexed();g.deleteAttribute('uv')
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()))
  return part(g,colour,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2)
}
// A box with soft edges, bulging a little: bags and bundles.
function pillow(w,h,d,colour,puff=.5,n=4,...at){
  const g=new T.BoxGeometry(1,1,1,n,n,n),p=g.attributes.position,v=new T.Vector3()
  for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i)
    const l=Math.max(Math.abs(v.x),Math.abs(v.y),Math.abs(v.z)),r=v.length()||1
    v.multiplyScalar(1+puff*(l/r-1))
    p.setXYZ(i,v.x*w,v.y*h,v.z*d)
  }
  g.computeVertexNormals()
  return part(g,colour,...at)
}
const white=0xffffff,steel=0xaab4b6,dark=0x23292c,rubber=0x1b1d1e

// Everything looks along -z like the people. The pusher stands at +.85.
const flowers=()=>[
  part(new T.ConeGeometry(.095,.3,9,1,true),0xe9f3ee,0,-.02,0,PI,0,0),tube(.026,.12,0x3f7d46,6,0,-.2,0),
  ...[0,1,2,3,4,5,6].map(i=>part(new T.IcosahedronGeometry(i?.043:.05,0),[0xd7263d,0xf46036,0xf9d8dc,0xd7263d,0xfff1c9,0xe2395a,0xf46036][i],i?.062*cos(i):0,.15+.018*(i%2),i?.062*sin(i):0)),
  ...[0,1,2].map(i=>part(new T.ConeGeometry(.03,.13,4),0x4d8f4e,.085*cos(i*2.1+.4),.11,.085*sin(i*2.1+.4)))
]
const makers={
  trolley:()=>[
    ...[-1,1].flatMap(s=>[bar(.016,[s*.25,.2,-.46],[s*.25,.2,.4],steel),bar(.016,[s*.25,.2,.4],[s*.25,1,.5],steel),
      bar(.012,[s*.25,.2,-.46],[s*.21,.36,-.5],steel),box(.05,.05,.06,dark,s*.24,.13,.3),box(.045,.05,.05,dark,s*.17,.13,-.36)]),
    box(.5,.025,.84,0x7d898c,0,.205,-.03),box(.46,.13,.02,0x0d6663,0,.29,-.49),
    bar(.021,[-.29,1.0,.5],[.29,1.0,.5],0x15803d,7),box(.46,.2,.018,0x0d6663,0,.62,.455,-.12),box(.3,.05,.022,0xf6bd2f,0,.62,.443,-.12),
    box(.44,.015,.2,steel,0,.78,.38),box(.44,.07,.012,steel,0,.81,.28)
  ],
  wheel:()=>[tube(.066,.034,rubber,12,0,0,0,0,0,PI/2),tube(.03,.038,steel,6,0,0,0,0,0,PI/2),box(.04,.09,.014,0x8c9598)],
  // Lying on its back, handle to the front.
  case:()=>[
    pillow(.44,.24,.66,white,.16,3,0,.125,0),...[-.12,0,.12].map(x=>box(.022,.012,.6,0xc8c8c8,x,.247,0)),
    box(.16,.03,.035,dark,0,.15,-.34),...[-.17,.17].map(x=>tube(.032,.04,dark,8,x,.05,.335,0,0,PI/2)),box(.446,.018,.664,0x8e8e8e,0,.125,0)
  ],
  // A carton with two rounds of brown tape and a name in marker.
  box:()=>[
    box(.5,.4,.42,white,0,.2,0),box(.07,.405,.425,0xd9bd92,-.13,.2,0),box(.07,.405,.425,0xd9bd92,.13,.2,0),box(.505,.405,.06,0xd9bd92,0,.2,0),
    box(.2,.09,.004,0x4b3a28,0,.29,.214),box(.17,.018,.004,0xf5ead2,0,.31,.216),box(.13,.018,.004,0xf5ead2,-.02,.275,.216)
  ],
  // A mink blanket in its clear bag with a zip and a handle.
  bundle:()=>[
    pillow(.54,.3,.44,white,.42,4,0,.15,0),...[-.17,0,.17].map(x=>pillow(.09,.306,.446,0xf2c9c9,.42,4,x,.15,0)),
    box(.1,.02,.02,dark,0,.31,-.02),box(.36,.012,.452,0xdfe6e8,0,.235,0)
  ],
  duffel:()=>[
    part(new T.CapsuleGeometry(.155,.32,3,10),white,0,.155,0,0,0,PI/2),...[-.14,.14].map(x=>tube(.159,.03,0x3b3b3b,10,x,.155,0,0,0,PI/2)),
    bar(.012,[-.14,.31,-.02],[-.05,.4,-.02],0x3b3b3b,4),bar(.012,[-.05,.4,-.02],[.05,.4,-.02],0x3b3b3b,4),bar(.012,[.05,.4,-.02],[.14,.31,-.02],0x3b3b3b,4)
  ],
  // A cabin bag pulled by its handle, which points at the hand.
  cabin:(colour=white)=>[
    pillow(.35,.52,.23,colour,.14,3,0,.34,0),...[-.08,.08].map(x=>box(.02,.5,.01,0xbdbdbd,x,.34,-.118)),
    ...[-.075,.075].map(x=>bar(.008,[x,.58,.06],[x,1.02,.06],steel,4)),box(.19,.03,.03,dark,0,1.03,.06),
    ...[-.13,.13].map(x=>tube(.035,.035,rubber,8,x,.036,.09,0,0,PI/2))
  ],
  bouquet:()=>flowers(),
  chair:()=>[
    ...[-1,1].flatMap(s=>[part(new T.TorusGeometry(.29,.018,5,18),rubber,s*.29,.3,.12,0,PI/2),tube(.03,.03,steel,8,s*.29,.3,.12,0,0,PI/2),
      ...[0,1,2].map(i=>bar(.006,[s*.29,.3-.28*cos(i*PI/3),.12-.28*sin(i*PI/3)],[s*.29,.3+.28*cos(i*PI/3),.12+.28*sin(i*PI/3)],steel,3)),
      part(new T.TorusGeometry(.07,.016,4,10),rubber,s*.22,.086,-.36,0,PI/2),bar(.014,[s*.24,.46,.26],[s*.24,.98,.3],steel),bar(.014,[s*.24,.98,.3],[s*.24,.98,.42],dark),
      bar(.014,[s*.24,.46,.26],[s*.24,.46,-.24],steel),bar(.014,[s*.24,.46,-.24],[s*.2,.05,-.46],steel),bar(.013,[s*.25,.69,.24],[s*.25,.69,-.16],dark)]),
    box(.46,.04,.46,0x26456b,0,.47,0),box(.46,.44,.03,0x26456b,0,.72,.27,.06),box(.36,.02,.2,steel,0,.035,-.5)
  ]
}
// What stands on a stack of returned trolleys is only their frame.
const rooms={trolley:44,wheel:176,case:30,box:26,bundle:20,duffel:16,cabin:14,chair:3,bouquet:6}
const rough={case:.42,bundle:.35,trolley:.45}

// p=createProps(group,{shadow});p.begin();p.put('box',x,y,z,yaw,{colour});p.end()
export function createProps(parent,{shadow=false}={}){
  const group=new T.Group(),slots={},made=[]
  group.name='Arrivals luggage';parent.add(group)
  function slot(kind){
    const geometry=mergeGeometries(makers[kind]()),material=new T.MeshStandardMaterial({vertexColors:true,roughness:rough[kind]??.78,metalness:kind==='trolley'?.25:0})
    geometry.computeBoundingSphere()
    const mesh=new T.InstancedMesh(geometry,material,rooms[kind])
    mesh.name='Arrivals · '+kind;mesh.count=0;mesh.visible=false;mesh.frustumCulled=false
    mesh.castShadow=shadow&&kind!=='wheel';mesh.receiveShadow=true
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(rooms[kind]*3).fill(1),3);mesh.instanceColor.setUsage(T.DynamicDrawUsage)
    group.add(mesh);made.push(mesh)
    return slots[kind]={mesh,n:0}
  }
  return {
    group,
    begin(){for(const s of Object.values(slots))s.n=0},
    put(kind,x,y,z,yaw=0,{pitch=0,roll=0,scale=1,colour=white}={}){
      const s=slots[kind]||slot(kind)
      if(s.n>=rooms[kind])return
      m.compose(at.set(x,y,z),q.setFromEuler(e.set(pitch,yaw,roll,'YXZ')),size.set(scale,scale,scale)).toArray(s.mesh.instanceMatrix.array,s.n*16)
      paint.setHex(colour).toArray(s.mesh.instanceColor.array,s.n*3);s.n++
    },
    end(){for(const {mesh,n} of Object.values(slots)){mesh.count=n;mesh.visible=n>0;if(n)mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true}},
    triangles:()=>made.reduce((a,o)=>a+o.count*o.geometry.attributes.position.count/3,0),
    dispose(){for(const o of made){o.geometry.dispose();o.material.dispose();o.dispose()}group.removeFromParent()}
  }
}
e.order='YXZ'

// ---- In somebody's hands -------------------------------------------------
// Names are invented. Bangla above, English below, as drivers write them.
// The third entry says that a woman is expected.
export const names=[['জনাব রাফিউল বারী','MR. RAFIUL BARI'],['লি ওয়েই','MR. LI WEI'],['ডা. নাফিসা হক','DR. NAFISA HOQUE',true],
  ['মার্তা বেলুনি','MS. MARTA BELLUNI',true],['জনাব তপন সাহা','MR. TAPAN SAHA'],['অর্পিতা সেন','MS. ARPITA SEN',true]]
export const welcomes=[['স্বাগতম, নাঈম!'],['ফিরে এলি, দোস্ত!'],['ঈদ মোবারক, ভাইয়া!']]
const bn='"Noto Sans Bengali Variable","Noto Sans Bengali",sans-serif',en='"DM Sans Variable",sans-serif'
function sheet(){
  const c=document.createElement('canvas');c.width=1024;c.height=512
  const g=c.getContext('2d')
  g.textAlign='center';g.textBaseline='middle'
  for(const [i,[a,b]] of names.entries()){
    const x=(i%3)*341,y=(i/3|0)*150
    g.fillStyle=['#fdfcf6','#fdfcf6','#fff7cf'][i%3];g.fillRect(x,y,341,150)
    g.fillStyle='#161a1c';g.font='800 40px '+bn;g.fillText(a,x+170,y+50,320)
    g.font='700 33px '+en;g.fillText(b,x+170,y+108,318)
  }
  g.fillStyle='#efe9db';g.fillRect(512,408,512,104)
  for(const [i,[a]] of welcomes.entries()){
    const x=(i%2)*512,y=304+(i/2|0)*104
    g.fillStyle=['#f4efe2','#e8f1ee','#f7e6cf'][i];g.fillRect(x,y,512,104)
    g.fillStyle=['#b3261e','#0c6a58','#7a3e9d'][i];g.font='800 58px '+bn;g.fillText(a,x+256,y+55,480)
    for(let k=0;k<12;k++){g.fillStyle=['#e4572e','#f3a712','#2e86ab','#5c946e'][k%4];g.fillRect(x+k*43,y,43,7);g.fillRect(x+k*43,y+97,43,7)}
  }
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  return map
}
// The front shows the writing, seen by whoever faces the person. The back is
// plain paper.
function card(x,y,w,h,wide,high){
  const front=new T.PlaneGeometry(wide,high),back=front.clone(),uv=front.attributes.uv;front.rotateY(PI)
  for(let i=0;i<4;i++){uv.setXY(i,(x+uv.getX(i)*w)/1024,1-(y+(1-uv.getY(i))*h)/512);back.attributes.uv.setXY(i,768/1024,1-460/512)}
  return mergeGeometries([front,back])
}
export function createHeld(){
  const plain=new T.MeshStandardMaterial({vertexColors:true,roughness:.8,side:T.DoubleSide}),map=sheet()
  const paper=new T.MeshStandardMaterial({map,roughness:.9}),mine=[]
  const own=list=>{const g=Array.isArray(list)?mergeGeometries(list):list;mine.push(g);return g}
  const satchel=own([pillow(.36,.26,.17,0x6b3f2a,.3,3,0,-.23,0),bar(.01,[0,-.1,-.08],[0,.02,0],dark,4),bar(.01,[0,-.1,.08],[0,.02,0],dark,4)])
  const trolleyBag=own(makers.cabin(0x2b3440))
  const holds={
    phone:{geometry:own([box(.075,.15,.011,dark),box(.066,.13,.012,0x5aa7c8,0,0,-.001)]),material:plain,bone:'head',at:[.093,1.572,-.042],turn:[.16,1.35,.12]},
    camera:{geometry:own([box(.155,.078,.011,dark),box(.14,.068,.012,0x9fd4e8,0,0,.001)]),material:plain,bone:'chest',at:[0,1.5,-.43]},
    flowers:{geometry:own(flowers()),material:plain,bone:'chest',at:[.035,1.17,-.31],turn:[-.42,0,-.12]},
    umbrella:{geometry:own([
      part(new T.ConeGeometry(.5,.24,8,1,true),0x24435f,0,.87,0),part(new T.ConeGeometry(.475,.215,8,1,true),0x182b3b,0,.865,0),bar(.008,[0,-.05,0],[0,.99,0],steel,4),bar(.014,[0,-.1,0],[0,.04,0],dark,5)
    ]),material:plain,bone:'chest',at:[.17,1.19,-.25]},
    pack:{geometry:own([pillow(.29,.4,.15,0x37474f,.35,3),pillow(.21,.18,.06,0x4e636d,.3,3,0,-.07,.09),bar(.012,[-.1,.19,-.05],[-.1,.1,-.2],dark,4),bar(.012,[.1,.19,-.05],[.1,.1,-.2],dark,4)]),material:plain,bone:'chest',at:[0,1.21,.185]},
    // On its wheels behind whoever pulls it, and upright beside whoever stands.
    cabin:{geometry:trolleyBag,material:plain,bone:'pelvis',at:[.28,0,.66],turn:[-.42,0,0]},
    cabinup:{geometry:trolleyBag,material:plain,bone:'pelvis',at:[.38,0,.04],turn:[0,PI/2,0]},
    bag:{geometry:satchel,material:plain,bone:'rightHand',at:[.247,.735,-.06],turn:[0,PI/2,0]},
    bagleft:{geometry:satchel,material:plain,bone:'leftHand',at:[-.247,.735,-.06],turn:[0,PI/2,0]},
    // The same one on the ground, beside the feet of whoever needs that hand.
    bagdown:{geometry:satchel,material:plain,bone:'pelvis',at:[.36,.365,.02],turn:[0,PI/2-.2,0]}
  }
  for(const i of names.keys())holds['name'+i]={geometry:own(card((i%3)*341+2,(i/3|0)*150+2,337,146,.5,.217)),material:paper,bone:'chest',at:[0,1.285,-.335]}
  for(const i of welcomes.keys())holds['welcome'+i]={geometry:own(card((i%2)*512+1,304+(i/2|0)*104+1,510,102,1.02,.21)),material:paper,bone:'chest',at:[.4,1.22,-.345]}
  return {holds,dispose(){for(const g of mine)g.dispose();plain.dispose();paper.dispose();map.dispose()}}
}

// ---- How it is piled up --------------------------------------------------
// Places on a trolley, in its own frame: heavy and flat first, blanket on
// top. Whoever pushes can still see over it.
export const heights={case:.25,box:.4,bundle:.29,duffel:.31}
const colours={case:[0x27303a,0x243f63,0x7d2430,0x5b5f63,0x1f5b57],box:[0xa87a48,0x98703f,0xb58a58],bundle:[0xb5305c,0x2f6da8,0x8a4fa3,0xd0793b,0x2e8b6f],duffel:[0x2c3e50,0x6a2f2f,0x3d5a3a],cabin:[0x2a2f36,0x7a2632,0x2e5e7e]}
export function pile(kinds,dice){
  const flat=kinds.filter(k=>k==='case'),rest=kinds.filter(k=>k!=='case'),list=[]
  let y=.22
  for(const [i,kind] of [...flat,...rest].entries()){
    list.push({kind,x:(dice()-.5)*.05,y,z:-.06+(dice()-.5)*.06,yaw:kind==='box'||kind==='duffel'?(dice()-.5)*.16:0,colour:colours[kind][Math.floor(dice()*colours[kind].length)],where:'trolley',no:i})
    y+=heights[kind]
  }
  return list
}
