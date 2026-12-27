// The ফুচকা van and the tea tong on the pavement in front of TSC, drawn from
// code so they are there from the first frame. In both, +Z faces the people
// who are waiting and X runs along the counter. Metres, see du-plan.js.
import * as T from 'three'
import {Batch} from './streetlife-geometry.js'
import {complete} from './build-ahead.js'
import {cart,tong} from './du-plan.js'
import {bangla} from './programme-clock.js'
import {createLamps} from './living-lamps.js'

const {sin,cos,PI,sqrt}=Math,sides=[-1,1]
const seed=i=>{const n=sin(i*127.1+11.7)*43758.5453;return n-Math.floor(n)}
const face='"Noto Sans Bengali Variable","Noto Sans Bengali",sans-serif'
const wood=0x6d4327,teal=0x1a6d69,gold=0xf0b23c,red=0xb3322a,steel=0xb8bfbd,dark=0x24221f,cream=0xf4e6c8

function heap(b,x,y,z,w,d,rows,colours,r=.029){
  // Puris slide outwards, so every layer is smaller than the one below.
  let n=0
  for(let k=0;k<rows;k++){
    const a=w*(1-k/rows*.62),c=d*(1-k/rows*.62),step=r*1.72
    for(let i=-a/2;i<=a/2;i+=step)for(let j=-c/2;j<=c/2;j+=step){
      if((2*i/a)**2+(2*j/c)**2>1.15)continue
      const s=seed(n++)
      b.oval(x+i+(s-.5)*.014,y+k*r*1.28+s*.009,z+j+(seed(n+90)-.5)*.014,r*(.9+.2*s),r*(.8+.2*s),r*(.9+.2*seed(n+7)),colours[Math.floor(s*colours.length)],6)
    }
  }
}
const ring=(b,x,y,z,r,col,h=.02,n=14)=>b.tube([x,y,z],[x,y+h,z],r,col,n,r,true)
function pot(b,x,y,z,r,h,fill){
  b.loft(x,y,z,[[0,r*.72,r*.72],[h*.18,r*.97,r*.97],[h*.6,r,r],[h*.94,r*.9,r*.9],[h,r*1.06,r*1.06],[h*1.03,r*1.06,r*1.06],[h*1.03,r*.92,r*.92],[h*.84,r*.88,r*.88]],steel,16)
  b.tube([x,y+h*.83,z],[x,y+h*.84,z],r*.89,fill,16,r*.89,true)
}

function wheel(b,x,z,r=.33){
  for(let i=0;i<20;i++){
    const at=k=>[x+r*sin(k*PI/10),r+r*cos(k*PI/10),z]
    b.tube(at(i),at(i+1),.022,dark)
    if(i%2)b.tube([x,r,z],at(i),.0035,steel,4)
  }
  b.tube([x,r,z-.05],[x,r,z+.05],.03,steel,8,.03,true)
}
export function van(b){
  const {l,w}=cart,top=.8
  b.box(0,top-.03,0,l,.05,w,wood)
  for(let i=-3;i<=3;i++)b.box(i*l/7,top-.001,0,.006,.006,w,0x4a2c19)
  for(const s of sides){
    wheel(b,.32,s*(w/2+.045))
    b.box(-.7,.39,s*(w/2-.09),.055,.76,.055,0x4f5a57)
    b.box(0,.7,s*(w/2-.03),l,.05,.05,0x4f5a57)
  }
  b.tube([.32,.33,-w/2-.04],[.32,.33,w/2+.04],.018,steel,6)
  // Handle at the end where the seller pushes home at night.
  for(const s of sides)b.tube([l/2,.74,s*.31],[l/2+.36,.94,s*.31],.018,0x4f5a57,6)
  b.tube([l/2+.36,.94,-.31],[l/2+.36,.94,.31],.021,red,8)
  // Painted boards around the tray, with a scalloped cloth on the queue side.
  for(const s of sides){
    b.box(0,top+.055,s*(w/2-.012),l,.13,.024,teal)
    b.box(s*(l/2-.012),top+.055,0,.024,.13,w-.04,teal)
    b.box(0,top+.127,s*(w/2-.012),l+.01,.014,.032,gold)
  }
  for(let i=0;i<14;i++){
    const x=-l/2+(i+.5)*l/14,col=[red,cream,0xe39a2b,0x1f6d58][i%4],z=w/2+.012
    for(let k=0;k<4;k++){
      const h=.3+.05*sin(PI*(k+.5)/4)
      b.quad([x-l/28+k*l/56,top-.02-h,z+.02*sin(i*2+k)],[x-l/28+(k+1)*l/56,top-.02-h,z+.02*sin(i*2+k+1)],[x-l/28+(k+1)*l/56,top+.01,z],[x-l/28+k*l/56,top+.01,z],col)
    }
  }
  // Case for the puris. Its glass is a mesh of its own.
  const x=-.43,a=.41,c=.3
  for(const s of sides)for(const t of sides)b.box(x+s*a,top+.33,t*c,.022,.66,.022,0x8d6a3e)
  for(const y of [.012,.66]){for(const t of sides)b.box(x,top+y,t*c,2*a+.02,.024,.024,0x8d6a3e);for(const s of sides)b.box(x+s*a,top+y,0,.024,.024,2*c+.02,0x8d6a3e)}
  b.box(x,top+.68,0,2*a+.09,.022,2*c+.09,0x9c2f27)
  heap(b,x,top+.05,.01,2*a-.07,2*c-.06,9,[0xd9902f,0xe6a848,0xc87a26,0xefbd63,0xb96c22])
  // Peas on a low fire, tamarind water, and everything that goes on top.
  pot(b,.24,top+.05,-.13,.19,.2,0xcf9a35)
  for(let i=0;i<60;i++){const r=.155*sqrt(seed(i)),t=i*2.4;b.oval(.24+r*cos(t),top+.223,-.13+r*sin(t),.013,.01,.013,[0xdfae4c,0xc58a2c,0xe9c46b,0x7a4a21][i%4],5)}
  ring(b,.24,top+.0,-.13,.16,dark,.05)
  pot(b,.63,top,-.17,.145,.23,0x5a2d13)
  b.tube([.63,top+.16,-.17],[.7,top+.42,-.1],.008,steel,6)
  const bowls=[[.1,.24,0xb7d17c,0x3f7f2d],[.27,.27,0xd36a8a,0xe9b9c8],[.44,.24,0x3e7b2a,0x6da53a],[.6,.2,0xf3d25b,0xfff3cf]]
  for(const [bx,bz,p,q] of bowls){
    b.loft(bx,top,bz,[[0,.045,.045],[.05,.073,.073],[.055,.075,.075],[.05,.066,.066]],0xf2efe6,12)
    for(let i=0;i<16;i++){const r=.054*sqrt(seed(i+bx*90)),t=i*2.4;b.oval(bx+r*cos(t),top+.052+.008*seed(i),bz+r*sin(t),.012,.007,.01,i%3?p:q,5)}
  }
  // Plates and small bowls for the টক, a tin of spoons, eggs.
  for(let i=0;i<9;i++)ring(b,.76,top+.013*i,.13,.082-.0006*i,i%2?0xf7f4ea:0xe3ded0,.011)
  for(let i=0;i<7;i++)ring(b,.77,top+.02*i,.31,.043,i%2?0x2f8f8a:0x39a39d,.018,10)
  b.tube([.05,top,-.33],[.05,top+.13,-.33],.045,0xc8322b,10,.05,true)
  for(let i=0;i<5;i++)b.tube([.05+.02*cos(i*2),top+.1,-.33+.02*sin(i*2)],[.05+.06*cos(i*2),top+.23,-.33+.05*sin(i*2)],.004,steel,4)
  for(let i=0;i<8;i++)b.oval(.44+.052*(i%4),top+.035,-.35+.055*Math.floor(i/4),.022,.029,.022,0xf0dcc0,7)
  // Umbrella: eight panels on a pole that leans with the wind of the road.
  const pole=[.03,top,-.36],tip=[.06,2.52,-.2],R=1.34,drop=.36
  b.tube(pole,tip,.019,0xc9ccc8,8)
  for(let i=0;i<8;i++){
    const at=(k,r,y)=>[tip[0]+r*sin(k*PI/4+.39),y,tip[2]+r*cos(k*PI/4+.39)],col=[red,cream,0x176a5b,gold][i%4]
    const p=at(i,R,tip[1]-drop),q=at(i+1,R,tip[1]-drop),m=at(i,R*.55,tip[1]-.12),n=at(i+1,R*.55,tip[1]-.12)
    b.quad(m,n,q,p,col);b.quad(m,n,[tip[0]+.01,tip[1],tip[2]],[tip[0],tip[1],tip[2]],col)
    b.quad([p[0],p[1]-.11,p[2]],[q[0],q[1]-.11,q[2]],q,p,col)
    b.tube([tip[0],tip[1]-.42,tip[2]],m,.005,steel,4);b.tube([tip[0],tip[1]-.02,tip[2]],p,.005,steel,4)
  }
  // A bucket to wash plates in, and a sack of puris for later.
  b.loft(1.17,0,-.08,[[0,.12,.12],[.27,.165,.165],[.285,.172,.172],[.27,.15,.15],[.22,.146,.146]],0x2c6fae,14)
  b.tube([1.17,.215,-.08],[1.17,.22,-.08],.146,0x9fb7b4,14,.146,true)
  b.loft(-1.14,0,-.2,[[0,.17,.15],[.2,.21,.18],[.42,.19,.17],[.52,.09,.08],[.58,.12,.1]],0xd9c79d,10)
}
export function vanGlass(b){
  const x=-.43,a=.41,c=.3,y=.8
  for(const t of sides)b.quad([x-a,y+.02,t*c],[x+a,y+.02,t*c],[x+a,y+.65,t*c],[x-a,y+.65,t*c],0xdff1ee)
  for(const s of sides)b.quad([x+s*a,y+.02,-c],[x+s*a,y+.02,c],[x+s*a,y+.65,c],[x+s*a,y+.65,-c],0xdff1ee)
}

export function tea(b){
  const {l,w}=tong,h=.82
  // Counter with worn green planks, open towards the seller.
  b.box(0,h-.02,.18,l,.045,w-.34,0x7d5433)
  for(let i=0;i<9;i++)b.box(-l/2+(i+.5)*l/9,h/2-.02,w/2-.03,l/9-.012,h-.06,.03,i%3===1?0x2c7a5e:0x256b53)
  for(const s of sides)for(let i=0;i<3;i++)b.box(s*(l/2-.015),h/2-.02,w/2-.2-i*.24,.03,h-.06,.22,0x256b53)
  // Bamboo posts and a tin roof with real ridges.
  for(const s of sides)for(const t of sides){
    const high=t>0?2.42:2.14
    b.tube([s*(l/2+.05),0,t*(w/2+.06)],[s*(l/2+.05),high,t*(w/2+.06)],.03,0xb48d4e,8,.027)
    for(const y of [.55,1.15,1.75])ring(b,s*(l/2+.05),y,t*(w/2+.06),.032,0x8a6733,.012,8)
  }
  const ribs=26,rl=l+.72,rw=w+.9
  const roof=(i,t)=>[-rl/2+i*rl/ribs,2.32+t*.17+(i%2?.028:0),t*rw/2+.14]
  for(let i=0;i<ribs;i++)b.quad(roof(i,-1),roof(i+1,-1),roof(i+1,1),roof(i,1),[0x9b9d98,0xa9aaa3,0x8f7a66,0x9b9d98][Math.floor(seed(i)*4)])
  for(const t of [-.8,0,.8])b.tube([-rl/2+.1,2.29+t*.17,t*rw/2+.14],[rl/2-.1,2.29+t*.17,t*rw/2+.14],.021,0xb48d4e,6)
  for(const [x,z] of [[-.6,.3],[.75,-.1],[.1,.72]])b.box(x,2.41+z*.21,z,.2,.07,.1,0x9b4c33)      // bricks against the storm
  // Stove, kettle, milk pan.
  b.loft(.66,h,.12,[[0,.15,.15],[.16,.17,.17],[.17,.13,.13]],0x9a5a3c,12)
  b.loft(.66,h+.17,.12,[[0,.12,.12],[.05,.15,.15],[.13,.14,.14],[.19,.07,.07],[.215,.05,.05],[.24,.022,.022],[.27,.02,.02]],0x8f948f,14)
  b.tube([.53,h+.25,.12],[.4,h+.36,.12],.022,0x8f948f,8,.013)
  for(let i=0;i<8;i++){const p=k=>[.66+.13*cos(k*PI/8),h+.33+.14*sin(k*PI/8),.12];b.tube(p(i),p(i+1),.007,dark,5)}
  pot(b,.24,h+.02,.05,.12,.12,0xe7cfa6)
  // Glasses upside down on a tray, a tin of condensed milk, ginger, lemon.
  b.box(-.13,h+.012,.33,.4,.018,.27,steel)
  for(let i=0;i<12;i++)b.tube([-.28+.1*(i%4),h+.025,.24+.09*Math.floor(i/4)],[-.28+.1*(i%4),h+.105,.24+.09*Math.floor(i/4)],.031,0xcfe0dc,9,.026,true)
  for(let i=0;i<3;i++)b.tube([-.44+.09*i,h,.02],[-.44+.09*i,h+.11,.02],.037,[0xd8d2c4,0xc33a2f,0xe5d6ab][i],10,.037,true)
  // Jars: toast, nankhatai, chanachur. Buns under glass.
  for(let i=0;i<4;i++){
    const x=-.9+.2*i,z=.4
    b.tube([x,h,z],[x,h+.21,z],.078,[0xd6a55a,0xe8c98d,0xbb6a2a,0xcf9b56][i],12,.078,true)
    b.tube([x,h+.21,z],[x,h+.245,z],.081,[red,0x2a6d9c,gold,red][i],12,.081,true)
    for(let k=0;k<8;k++)b.oval(x+.07*cos(k*2.4),h+.03+.023*k,z+.07*sin(k*2.4),.02,.014,.02,[0xe9c784,0xb9752f][k%2],5)
  }
  // Bananas and strips of small packets on the front beam.
  b.tube([-l/2-.05,2.1,w/2+.06],[l/2+.05,2.1,w/2+.06],.02,0xb48d4e,6)
  for(let i=0;i<9;i++){
    const t=i*.7,x=-.62+.075*sin(t),y=1.93-.032*i,z=w/2+.06+.06*cos(t)
    b.tube([x,y+.05,z],[x+.05*sin(t),y-.06,z+.05*cos(t)],.019,i%4?0xe8c43a:0xb8b63a,6,.012)
  }
  b.tube([-.62,2.1,w/2+.06],[-.62,1.62,w/2+.06],.006,0x8a7b3b,4)
  for(let s=0;s<6;s++)for(let k=0;k<5;k++){
    const x=-.18+.19*s,y=2.0-.115*k,z=w/2+.075+.008*seed(s*9+k)
    b.box(x,y,z,.105,.1,.018,[0xd13a2c,0x2b63a8,0xf1b92e,0x2f8a4b,0xe36a25,0x7a3b91][(s+(k>2?1:0))%6]);b.box(x,y+.008,z+.011,.07,.034,.004,cream)
  }
  // Bench made from one plank.
  b.box(.1,.42,w/2+.55,1.7,.045,.25,0x8b5e38);for(const s of sides)b.box(.1+s*.7,.2,w/2+.55,.05,.4,.2,0x6f482a)
}
export function stool(b){
  // The moulded kind, one shape, coloured per copy.
  b.loft(0,0,0,[[.43,0,0],[.432,.13,.13],[.42,.146,.146],[.4,.15,.15]],0xffffff,14)
  for(let i=0;i<4;i++){
    const a=i*PI/2+PI/4,x=cos(a),z=sin(a)
    b.quad([x*.17-z*.05,0,z*.17+x*.05],[x*.17+z*.05,0,z*.17-x*.05],[x*.135+z*.045,.41,z*.135-x*.045],[x*.135-z*.045,.41,z*.135+x*.045],0xe4e4e4)
  }
  b.tube([0,.16,0],[0,.18,0],.15,0xd8d8d8,14,.15)
}

function board(w,h,paint){
  const c=document.createElement('canvas');c.width=1024;c.height=Math.round(1024*h/w)
  const ctx=c.getContext('2d');paint(ctx,c.width,c.height)
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  return new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,roughness:.85}))
}
const label=(c,text,x,y,size,color,edge,width)=>{
  c.font='800 '+size+'px '+face;c.textAlign='center';c.textBaseline='middle'
  if(edge){c.strokeStyle=edge;c.lineWidth=size*.14;c.lineJoin='round';c.strokeText(text,x,y,width)}
  c.fillStyle=color;c.fillText(text,x,y,width)
}

// Yields between the pieces, so that they can be made one a frame.
export function* stallSteps(scene,site,price){
  const solid=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.72}),
    glass=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.2,roughness:.1,depthWrite:false}),
    glow=new T.MeshBasicMaterial({color:0xffe9b4,toneMapped:false}),shade=new T.MeshBasicMaterial({color:0x120d0a,transparent:true,opacity:.32,depthWrite:false})
  const made=[]
  const mesh=function*(build,mat){const b=new Batch();build(b);yield;const m=new T.Mesh(yield* b.assemble(),mat);made.push(m.geometry);return m}
  const root=new T.Group();root.name='TSC pavement'
  const at=(plan,node)=>{const p=site.world([plan.u,plan.v]);node.position.set(p.x,0,p.z);node.rotation.y=site.yaw+plan.yaw;root.add(node);return node}
  const food=at(cart,new T.Group()),shop=at(tong,new T.Group())
  const blob=(node,w,d)=>{const m=complete(mesh(b=>b.oval(0,.012,0,1,.002,1,0xffffff,18),shade));m.scale.set(w,1,d);node.add(m)}
  const body=yield* mesh(van,solid);yield
  const panes=yield* mesh(vanGlass,glass);yield
  const stall=yield* mesh(tea,solid);yield
  body.castShadow=stall.castShadow=true;body.receiveShadow=stall.receiveShadow=true
  food.add(body,panes);shop.add(stall)
  blob(food,1.25,.75);blob(shop,1.5,.95)
  const paint=board(1.62,.3,(c,w,h)=>{
    c.fillStyle='#0f5b52';c.fillRect(0,0,w,h);c.strokeStyle='#f2b53b';c.lineWidth=9;c.strokeRect(9,9,w-18,h-18)
    label(c,'টিএসসি ফুচকা',w*.36,h*.46,h*.46,'#ffe6a3','#7c1f18',w*.6)
    label(c,'ঝাল · টক',w*.79,h*.33,h*.25,'#ffd6b0','',w*.34)
    label(c,'প্লেট ৳'+bangla(price),w*.79,h*.68,h*.3,'#fff7de','#7c1f18',w*.34)
  })
  paint.position.set(-.02,1.63,.35);paint.rotation.x=-.05;food.add(paint);yield
  const tin=board(1.5,.34,(c,w,h)=>{
    c.fillStyle='#9d2b22';c.fillRect(0,0,w,h);c.fillStyle='#e9b949';c.fillRect(0,h*.87,w,h*.05)
    label(c,'মামার চা',w*.32,h*.47,h*.52,'#fff3d2','#4d120d',w*.55)
    label(c,'দুধ · আদা · লেবু',w*.76,h*.45,h*.24,'#ffe1a0','',w*.42)
  })
  tin.position.set(.05,2.3,tong.w/2+.6);tin.rotation.x=.1;shop.add(tin);yield
  const bulbs=[[food,.06,2.02,-.18],[shop,-.2,2.12,.1]].map(([node,x,y,z])=>{
    const m=complete(mesh(b=>{b.oval(0,0,0,.045,.06,.045,0xffffff,10);b.tube([0,.05,0],[0,.13,0],.018,0xffffff,8)},glow))
    m.position.set(x,y,z);m.visible=false;node.add(m);return m
  })
  // Their light on the food and the faces, see living-lamps.js.
  const lamps=createLamps(scene),shine=[[food,.06,1.98,-.18],[shop,-.2,2.08,.1]].map(([node,x,y,z])=>{
    const c=Math.cos(node.rotation.y),s=Math.sin(node.rotation.y)
    return [node.position.x+x*c+z*s,y,node.position.z-x*s+z*c,.4]
  })
  let lit=false
  const stools=new T.InstancedMesh((()=>{const b=new Batch();stool(b);const g=b.geometry();made.push(g);return g})(),solid,cart.stools.length+tong.stools.length)
  const ob=new T.Object3D(),tint=new T.Color()
  for(const [i,[u,v]] of [...cart.stools,...tong.stools].entries()){
    const p=site.world([u,v])
    ob.position.set(p.x,0,p.z);ob.rotation.y=seed(i)*6;ob.updateMatrix()
    stools.setMatrixAt(i,ob.matrix);stools.setColorAt(i,tint.set([0xc8352c,0x2a62ab,0xd97b22,0x2f8a55][Math.floor(seed(i+3)*4)]))
  }
  stools.castShadow=true;stools.receiveShadow=true;stools.computeBoundingSphere();root.add(stools)
  scene.add(root)
  return {root,food,shop,
    ground(y){root.position.y=y},
    light(on){
      if(on===lit)return
      lit=on;for(const m of bulbs)m.visible=on
      lamps.set('stalls',on?shine:null)
    },
    dispose(){
      root.removeFromParent();lamps.dispose()
      for(const m of [paint,tin]){m.material.map.dispose();m.material.dispose();m.geometry.dispose()}
      for(const v of [...made,solid,glass,glow,shade])v.dispose();stools.dispose()
    }}
}
