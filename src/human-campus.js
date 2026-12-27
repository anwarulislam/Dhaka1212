// Small rigid objects attach to the chest bone so they share the actor's
// breathing and follow their turn. Batch uses centred dimensions in metres.
import * as T from 'three'
import {Batch} from './streetlife-geometry.js'

const pool=new Map(),both=[-1,1]
const steel=0xb5bfc2,ink=0x282528,linen=0xede9d9
const regular=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.82})
function mesh(tag,build){
  if(!pool.has(tag)){
    const b=new Batch()
    build(b); pool.set(tag,b.geometry())
  }
  const m=new T.Mesh(pool.get(tag),regular)
  m.castShadow=true;m.receiveShadow=true
  return m
}
function strap(b,points,r,c){
  for(let i=1;i<points.length;i++)b.tube(points[i-1],points[i],r,c,6,r,true)
}
function badge(b,s,blue){
  const x=s*.092
  b.box(x,.237,-.175,.064,.086,.007,linen)
  b.box(x,.27,-.179,.064,.016,.005,blue)
  b.box(x,.24,-.18,.034,.03,.004,0xd78964)
  for(let i=0;i<2;i++)b.box(x,.214-i*.008,-.18,.04-i*.012,.003,.004,ink)
}
function medic(b){
  for(const s of both){
    const hose=[[.012*s,.476,.04],[.078*s,.446,-.054],[.085*s,.408,-.151],[.075*s,.299,-.199],[.061*s,.21,-.217]]
    strap(b,hose,.008,0x225961)
    const end=hose.at(-1)
    if(s<0){
      for(const k of both){
        const x=end[0]+k*.036
        strap(b,[end,[x,.177,-.22],[x,.123,-.208],[x-.011*k,.101,-.207]],.0048,steel)
        b.oval(x-.013*k,.104,-.209,.008,.011,.008,ink)
      }
    }else{
      b.tube(end,[.062,.179,-.23],.01,ink,8)
      b.tube([.062,.175,-.23],[.062,.175,-.244],.028,steel,12,.028,true)
      b.tube([.062,.175,-.243],[.062,.175,-.246],.022,0x5d676e,12,.022,true)
    }
  }
  badge(b,1,0x078673)
}
function backpack(b,color){
  const dark=0x252529
  b.loft(0,.193,.174,[[-.221,.112,.063],[-.202,.159,.1],[-.165,.178,.109],[.106,.167,.096],[.181,.135,.067],[.201,.091,.049],[.213,0,0]],color,14)
  b.box(0,.128,.287,.244,.17,.051,dark)
  b.box(0,.121,.307,.233,.15,.025,color)
  b.box(0,.178,.32,.218,.009,.007,0x92806d)
  b.box(.068,.165,.327,.009,.025,.006,steel)
  b.box(0,.294,.276,.065,.043,.012,0xd29652)
  for(const s of both){
    strap(b,[[s*.12,.309,.141],[s*.13,.435,.074],[s*.127,.448,-.026],[s*.147,.404,-.105],[s*.16,.28,-.161],[s*.189,.152,-.112],[s*.188,.022,.05],[s*.13,-.006,.175]],.023,dark)
    b.box(s*.164,.245,-.163,.045,.027,.016,0x655a52)
    b.box(s*.164,.245,-.173,.028,.015,.006,ink)
  }
}
function market(b,saffron){
  for(const s of both){
    const path=[[s*.117,.455,.061],[s*.11,.449,-.06],[s*.116,.385,-.157],[s*.138,.207,-.194]]
    strap(b,path,.019,saffron)
    for(const dx of [-.009,.009])strap(b,path.map(([x,y,z])=>[x+dx,y,z-.016]),.0025,linen)
  }
  b.box(0,.019,-.19,.314,.465,.014,saffron)
  for(const s of both)b.box(s*.075,.068,-.204,.132,.135,.014,0x713825)
  b.box(0,.161,-.205,.273,.017,.008,linen)
  b.box(0,.18,-.204,.273,.006,.008,linen)
}
function book(b,col){
  for(const s of both){
    const page=(u,v,t)=>[s*(.009+.152*u),.088+.038*u+.178*v+t,-.33-.093*v]
    b.quad(page(0,0,0),page(1,0,0),page(1,1,0),page(0,1,0),col)
    b.quad(page(0,0,.01),page(1,0,.01),page(1,1,.01),page(0,1,.01),linen)
    for(let i=0;i<8;i++){
      const v=.19+i*.095,w=i%3===1?.68:.93
      b.quad(page(.08,v,.011),page(w,v,.011),page(w,v+.016,.011),page(.08,v+.016,.011),0x606260)
    }
  }
  b.tube([0,.088,-.33],[0,.263,-.423],.008,col,6)
}
function umbrella(b,col){
  const x=.222,z=-.248
  b.tube([x,.106,z],[x,1.175,z],.009,steel,7)
  b.tube([x,.09,z],[x,.227,z],.022,0x46342e,8,.018,true)
  b.tube([x,1.132,z],[x,1.232,z],.015,ink,8,.008,true)
  const n=10
  for(let i=0;i<n;i++){
    const p=(s,t)=>{
      const a=(i+s)*Math.PI*2/n, r=t*.735
      return [x+Math.cos(a)*r-.176*t,1.163-.315*t*t+.038*t*Math.sin(s*Math.PI),z+Math.sin(a)*r+.16*t]
    }
    const color=i%5===0?0xdcb975:col
    for(let j=0;j<3;j++){
      const a=j/3,c=(j+1)/3
      b.quad(p(0,a),p(0,c),p(.5,c),p(.5,a),color)
      b.quad(p(.5,a),p(.5,c),p(1,c),p(1,a),color)
      b.tube(p(0,a),p(0,c),.003,ink,4)
    }
    b.tube(p(.5,.883),p(.5,.983),.002,linen,3)
  }
}

// The same things for crowds that draw many people at once, in chest space.
const things={bag:backpack,book,umbrella}
export function gear(kind,color){
  const {geometry,material}=mesh(kind+color,b=>things[kind](b,color))
  return {geometry,material,bone:'chest',at:[0,1,0]}
}

const bags=[0x5a4142,0x2f4358,0x335645,0x815027]
const rain=[0x2e374c,0x66577f,0x9c2338,0x337781,0x343234]
export function campusGear(actor,identity){
  const {role,seed}=identity
  const torso=actor.children[0].skeleton.getBoneByName('chest')
  let apparel,canopy,reader
  const pigment=bags[seed%bags.length],raincoat=rain[seed%rain.length]
  function attach(...args){
    const m=mesh(...args)
    m.layers.mask=actor.children[0].layers.mask
    m.name=args[0]
    torso.add(m)
    return m
  }
  if(role==='medic')apparel=attach('medic',medic)
  if(role==='seller')apparel=attach('seller',b=>market(b,0xa14c31))
  if(role==='student')apparel=attach('bag'+pigment,b=>backpack(b,pigment))
  if(role==='staff')apparel=attach('staff',b=>badge(b,1,0x224f88))
  return function updateGear(near,read,wet){
    if(apparel)apparel.visible=near
    if(read&&!reader)reader=attach('book'+pigment,b=>book(b,pigment))
    if(reader)reader.visible=read
    if(wet&&!canopy)canopy=attach('umbrella'+raincoat,b=>umbrella(b,raincoat))
    if(canopy)canopy.visible=wet
  }
}
