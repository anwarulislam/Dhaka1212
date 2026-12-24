import * as T from 'three'
import {roomKit} from './shop-interior-kit.js'

const pi=Math.PI
const white=0xfffae0,steel=0xc5cec9
const ingredients=[0x337032,0xf7e7ca,0xae6735,0x558b2c,0xd39a45,0xb14224,0xe195ad]
const seed=i=>(.5+.5*Math.sin(i*177.423+2.71))
function dish(k,r){
  k.cyl(0,.008,0,r,.026,white)
  k.cyl(0,.02,0,r*.983,.012,0x255769)
  k.cyl(0,.027,0,r*.941,.009,white)
  k.shadow(0,-.01,0,r*3.4,r*3.4)
}
function garnish(k,x,y,z,size,count){
  for(let j=0;j<count;j++){
    const r=size*Math.sqrt((j+.25)/count),a=j*2.4+x*55
    k.box(x+r*Math.cos(a),y+.004*seed(4*j),z+r*Math.sin(a),.006+.013*seed(j),.005,.006,
      ingredients[j%7],undefined,a,.18*Math.sin(3*j))
  }
}
function fuchka(k){
  dish(k,.259)
  // Model the crack in the puri and vary the fry colour across the crust.
  // A single perforated mesh is reused in slightly different orientations.
  const shell=k.own(new T.SphereGeometry(1,42,25,0,pi*2,.666,pi-.666))
  const p=shell.attributes.position,colors=[]
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    const r=seed(x*683+y*329+z*447),bump=.97+.063*r
    p.setXYZ(i,x*bump,y*bump,z*bump)
    const col=new T.Color(0xe49031).multiplyScalar(.57+.54*r+.136*seed(x+z))
    colors.push(col.r,col.g,col.b)
  }
  shell.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  shell.computeVertexNormals()
  const toasted=k.own(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.77}))
  for(let i=0;i<7;i++){
    const a=i*pi/3,x=i===6?0:.151*Math.cos(a),z=i===6?0:.151*Math.sin(a)
    const puri=k.mesh(shell,toasted,x,.09,z)
    puri.scale.set(.074,.061,.069);puri.rotation.y=a
    k.shadow(x,.033,z,.207,.207)
    k.oval(x,.126,z,.05,.016,.045,0x753c16)
    for(let j=0;j<9;j++){
      const r=.035*seed(i+j),b=j*2.4+i
      k.oval(x+r*Math.cos(b),.137+.003*seed(j),z+r*Math.sin(b),.009,.009,.01,
        ingredients[(j+2*i)%7])
    }
    garnish(k,x,.147,z,.039,21)
  }
}

function chotpoti(k) {
  dish(k,.25)
  const curve=[[0,.032],[.129,.032],[.158,.043],[.186,.07],[.207,.108],[.207,.119],[.196,.119],[.183,.065],[0,.032]]
  const bowl=k.own(new T.LatheGeometry(curve.map(([x,y])=>new T.Vector2(x,y)),60))
  const pewter=k.own(new T.MeshStandardMaterial({color:steel,roughness:.27,metalness:.26}))
  k.mesh(bowl,pewter,0,0,0)
  k.cyl(0,.1,0,.195,.024,0x924721)
  for(let i=0;i<118;i++){
    const a=i*2.4,r=.181*Math.sqrt(i/118)
    k.oval(r*Math.cos(a),.114+.004*seed(i),r*Math.sin(a),.017,.013,.016,
      [0xc7803c,0xe7bb74,0x974619,0xcb8a3d][i%4])
  }
  garnish(k,0,.127,0,.18,172)
  for(const s of [-1,1]){
    k.oval(-.034,.134,.058*s,.064,.015,.041,white)
    k.oval(-.034,.146,.058*s,.028,.009,.024,0xfccc41)
  }
  k.oval(.101,.131,-.089,.041,.011,.063,steel,k.metal)
  k.box(.136,.18,-.21,.019,.011,.202,steel,k.metal,-.265,.519)
}

function sherbet(k) {
  dish(k,.184)
  k.cyl(0,.052,0,.104,.042,0xc3e1d6,k.glass)
  k.cyl(0,.233,0,.096,.352,0xd33952)
  k.cyl(0,.218,0,.104,.378,0xdff8ff,k.glass)
  k.cyl(0,.407,0,.104,.006,0xc6ebe6)
  k.cyl(0,.409,0,.098,.005,0xd95f67)
  for(let j=0;j<10;j++){
    const a=j*2.4,r=.063*seed(j)
    k.box(r*Math.cos(a),.402+.014*seed(j+1),r*Math.sin(a),.046,.048,.046,
      0xfdcec6,k.glass,a,a)
  }
  k.box(.029,.424,-.059,.013,.199,.014,0x278d81,undefined,0,-.26)
  for(let j=0;j<5;j++){
    const a=j*1.257
    k.oval(.051+.032*Math.cos(a),.414+.006*Math.sin(a),.032+.029*Math.sin(a),.038,.009,.024,
      j%2?0x397e32:0x6b9b37)
  }
  const lime=k.own(new T.CylinderGeometry(.06,.06,.011,32))
  const fresh=k.own(new T.MeshStandardMaterial({color:0xe0e46f}))
  k.mesh(lime,fresh,-.077,.396,.083).rotation.z=pi/2
  for(let j=0;j<8;j++)k.box(-.085,.396,.083,.006,.118,.002,white,undefined,0,j*pi/8)
}

export function makePlatter() {
  const group=new T.Group(),disposers=[]
  group.visible=false
  group.position.set(7.9,1,3)
  const orders={fuchka,chotpoti,sherbet}
  for(const [key,make] of Object.entries(orders)){
    const service=new T.Group(),k=roomKit(service)
    service.name=key;group.add(service)
    k.feet.visible=false
    make(k);k.finish()
    disposers.push(k.dispose)
    service.visible=key==='fuchka'
  }
  let current='fuchka'
  group.userData.setSnack=key=>{
    if(key===current || !Object.hasOwn(orders,key))return
    current=key
    for(const order of group.children)order.visible=order.name===key
  }
  group.userData.dispose=()=>disposers.forEach(dispose=>dispose())
  return group
}
