// Things that come and go at Kala Bhaban, the library, Charukala and Hakim
// Chattar: papers on the boards, bicycles, chairs, bags that keep a place in
// the line, pots and the wheel, everything that is painted before Boishakh,
// cloths for iftar, and the lamps after dark. The buildings stand on their
// own without any of it. Each site is made when the player comes near and
// thrown away when they are gone.
import * as T from 'three'
import {ahead,complete,linked,underway} from './build-ahead.js'
import {plainPaint} from './old-lane-craft.js'
import {Batch} from './streetlife-geometry.js'
import {boards,charukala,hakim,library,arts} from './campus-west-plan.js'
import {boardOf,notices} from './campus-west-lines.js'
import {animalWall,blackboard,bookWall,coverCells,coverSheet,maskCells,maskSheet,noticeCells,noticeSheet,plaqueStone} from './campus-west-paint.js'
import {dayOf,hours,libraryOpen} from './campus-west-day.js'
import {makeGrille} from './campus-west-door.js'

// Where no street is drawn, as in a test, everything is made at once.
const make=(key,job,urgent)=>underway()?ahead(key,job,urgent):complete(job())
const {PI,abs,ceil,cos,floor,hypot,max,min,sin}=Math,TAU=PI*2
const noise=n=>{const x=sin(n*127.1+311.7)*43758.5453;return x-floor(x)}

// Flat pictures out of one sheet, as a single mesh. Each is [middle x,y,z,
// width, height, turn, cell x, cell y, cells wide, cells high, roll].
export function pictures(list,cells){
  const pos=[],uv=[],index=[],v=new T.Vector3(),q=new T.Quaternion(),e=new T.Euler()
  list.forEach(([x,y,z,w,h,yaw=0,i=0,j=0,di=1,dj=1,roll=0,tilt=0],n)=>{
    q.setFromEuler(e.set(tilt,yaw,roll,'YXZ'))
    for(const [a,b] of [[0,0],[1,0],[1,1],[0,1]]){v.set((a-.5)*w,(b-.5)*h,0).applyQuaternion(q);pos.push(x+v.x,y+v.y,z+v.z);uv.push((i+a*di)/cells[0],1-(j+dj-b*dj)/cells[1])}
    const k=n*4;index.push(k,k+1,k+2,k,k+2,k+3)
  })
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index);g.computeVertexNormals();g.computeBoundingSphere()
  return g
}
function picture(canvas,{glow=.12,cut=false,both=false}={}){
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  return new T.MeshStandardMaterial({map,roughness:.88,emissive:0xffffff,emissiveMap:map,emissiveIntensity:glow,...cut&&{alphaTest:.5},side:both?T.DoubleSide:T.FrontSide})
}

// ---- shapes ----------------------------------------------------------------
const rubber=0x1c1d1f,chrome=0xb9bec0,seatBlack=0x201d1b
// A roadster as students ride it: rod brakes, a carrier, a full chain case.
export function bicycle(few){
  const b=new Batch(),n=few?10:14,paint=0xffffff,wheel=z=>{
    for(let i=0;i<n;i++){const a=i*TAU/n,c=(i+1)*TAU/n;b.tube([0,.345+.33*sin(a),z+.33*cos(a)],[0,.345+.33*sin(c),z+.33*cos(c)],.019,rubber,4)}
    for(let i=0;i<(few?4:7);i++){const a=i*PI/(few?4:7);b.tube([0,.345+.32*sin(a),z+.32*cos(a)],[0,.345-.32*sin(a),z-.32*cos(a)],.0025,chrome,3)}
    b.tube([-.045,.345,z],[.045,.345,z],.02,chrome,5)
    for(let i=0;i<4;i++){const a=.35+i*.62,c=a+.62;b.tube([0,.345+.37*sin(a),z+.37*cos(a)],[0,.345+.37*sin(c),z+.37*cos(c)],.022,paint,4)}
  }
  wheel(-.53);wheel(.53)
  const crank=[0,.3,.1],post=[0,.82,.3],top=[0,.86,-.3],head=[0,.68,-.36]
  for(const [p,q,r] of [[crank,post,.015],[post,top,.014],[crank,head,.016],[top,head,.018],[head,[0,.345,-.53],.012]])b.tube(p,q,r,paint,5)
  for(const s of [-1,1]){b.tube([s*.05,.345,.53],[s*.02,.8,.31],.008,paint,4);b.tube([s*.05,.345,.53],[s*.03,.3,.12],.008,paint,4);b.tube([s*.05,.345,-.53],[s*.03,.66,-.37],.01,paint,4);b.tube([s*.03,1.0,-.3],[s*.25,1.0,-.2],.011,chrome,4);b.tube([s*.25,1.0,-.2],[s*.26,.985,-.08],.016,seatBlack,5);b.tube([s*.05,.4,.53],[s*.06,.74,.6],.006,chrome,3)}
  b.box(.05,.33,.31,.02,.1,.5,paint);b.tube(top,[0,1.0,-.3],.012,chrome,5);b.tube(post,[0,.9,.32],.012,chrome,5)
  b.oval(0,.93,.34,.095,.035,.13,seatBlack,7);b.box(0,.755,.62,.14,.012,.34,chrome);b.tube([-.03,.33,.12],[-.17,.02,.2],.008,chrome,4)
  b.tube([0,.3,.1],[.09,.17,.02],.009,chrome,4);b.box(.13,.165,.02,.08,.02,.05,seatBlack);b.tube([0,.3,.1],[-.09,.43,.18],.009,chrome,4);b.box(-.13,.435,.18,.08,.02,.05,seatBlack)
  b.oval(0,.93,-.44,.04,.04,.035,chrome,6)
  return b.geometry()
}
function chair(b,x,z,yaw){
  const c=cos(yaw),s=sin(yaw),at=(u,v)=>[x+u*c+v*s,z-u*s+v*c],wood=0x7a4f30,post=(u,v,y0,y1,r=.017)=>{const [a,e]=at(u,v);b.tube([a,y0,e],[a,y1,e],r,wood,4)}
  for(const u of [-.19,.19]){post(u,-.18,0,.45);post(u,.2,0,.9)}
  const [p,q]=at(0,0);b.box(p,.46,q,abs(c)>.5?.44:.42,.035,abs(c)>.5?.42:.44,0x8b5c39)
  for(const h of [.66,.82]){const [a,e]=at(-.19,.2),[d,f]=at(.19,.2);b.tube([a,h,e],[d,h,f],.026,wood,4)}
}
function satchel(b,x,z,i){
  const col=[0x2c3c5e,0x7c2a34,0x2f5b48,0x3a3b42,0x6a5a3a,0x4b3a63][i%6]
  b.loft(x,0,z,[[0,.15,.085],[.03,.17,.1],[.26,.165,.09],[.36,.12,.06],[.4,.03,.02]],col,8)
  b.box(x,.13,z+.1,.2,.15,.03,col);b.tube([x-.05,.38,z],[x+.05,.38,z],.012,0x1e1d1f,4)
}
const pot=(b,x,y,z,s,col,kind=0)=>b.loft(x,y,z,[[[0,.5,.5],[.06,.62,.62],[.5,1,1],[.95,.62,.62],[1.15,.42,.42],[1.3,.5,.5]],[[0,.4,.4],[.4,.9,.9],[.62,1.05,1.05],[.6,.9,.9],[.2,.4,.4]],[[0,.5,.5],[.9,.42,.42],[1.5,.7,.7],[1.9,.5,.5],[2.2,.58,.58]]][kind].map(([h,w,d])=>[h*s,w*s,d*s]),col,10)
// Old books on a mat and magazines on a stand, each with a cover to look at.
// Returns the blocks of paper as geometry and the covers as a list of pictures.
export function bookMat(few){
  const b=new Batch(),covers=[],cell=k=>[k%coverCells[0],floor(k/coverCells[0])]
  const lie=(x,y,z,w,d,h,k,roll)=>{b.box(x,y+h/2,z,w*.97,h,d*.97,0xe4dac0);covers.push([x,y+h+.003,z,w,d,0,...cell(k),1,1,roll,-PI/2])}
  const [x,z]=hakim.books,cols=few?11:17,[u,v]=hakim.papers
  for(let j=0;j<6;j++)for(let i=0;i<cols;i++){
    const n=i+j*23;if(noise(n*3)<.09)continue
    // One, or a pile of up to five with the best on top.
    lie(x-2.55+(i+.14*noise(n))*(5.75/cols),.02,z+.4+j*.4+.05*noise(n*5),.19,.27,.026*(1+floor(noise(n*7)**2*5)),floor(noise(n*11)*8),0)
  }
  for(let j=0;j<2;j++)for(let i=0;i<(few?6:10);i++){const n=i+j*19+300;lie(u-1.55+i*(3.1/(few?5:9)),.82,v+.02+j*.3,.23,.3,.012*(1+floor(noise(n)*4)),floor(noise(n*7)*8),0)}
  return [b.geometry(),covers]
}
// The clay corner: wheel, stool, what dries on the table, heads to practise.
function clayCorner(few){
  const b=new Batch(),[x,z]=charukala.clay.wheel,[u,v]=charukala.clay.at,raw=0x8b7f72,dry=0xa8998a,fired=0xb0573a
  b.tube([x,0,z],[x,.36,z],.05,0x4a4c4d,8);b.tube([x,.36,z],[x,.4,z],.19,0x6f7476,14,.19,true);b.loft(x,.4,z,[[0,.1,.1],[.05,.11,.11],[.15,.085,.085],[.19,.1,.1],[.17,.07,.07]],raw,12)
  b.box(x-.02,.29,z+.55,.36,.04,.34,0x7a5132);for(const a of [-1,1])for(const c of [-1,1])b.tube([x+a*.14,0,z+.55+c*.12],[x+a*.12,.29,z+.55+c*.1],.016,0x6b4429,4)
  b.loft(x+.5,0,z-.1,[[0,.13,.13],[.24,.17,.17],[.25,.155,.155],[.2,.14,.14]],0x3f6f9a,10);b.oval(x+.62,.12,z+.45,.2,.14,.17,raw,8)
  // The table of the kit lies at .78 behind the potter.
  const top=.785,back=v-1.7
  for(let i=0;i<(few?6:11);i++)pot(b,u-3+i*(few?.95:.5),top,back-.2+.2*(i%3),.085+.03*noise(i),[raw,dry,fired][floor(noise(i*3)*3)],i%3)
  for(const [i,q] of [[0,1.5],[1,2.05]]){const y=top;b.box(u+q,y+.04,back+.05,.2,.08,.2,0x6b4a30);b.tube([u+q,y+.08,back+.05],[u+q,y+.2,back+.05],.05,dry,7);b.oval(u+q,y+.33,back+.05,.095,.135,.115,i?raw:dry,10);b.box(u+q,y+.32,back+.16,.024,.05,.04,i?raw:dry);b.oval(u+q,y+.4,back+.01,.1,.08,.11,i?0x6f6459:0x8f8173,9)}
  const [a,c]=charukala.clay.kiln;for(let i=0;i<5;i++)pot(b,a-1.9-.42*(i%3),0,c+1.6+.45*floor(i/3),.15+.04*noise(i*5),fired,i%2)
  return b.geometry()
}
// ---- before Boishakh
// Rings along the long axis of a bird: how far along, height of the middle,
// half height, half width.
const rings=[[-1.75,1.62,.16,.12],[-1.45,1.66,.36,.3],[-1.0,1.6,.62,.56],[-.45,1.5,.8,.74],[.15,1.48,.84,.78],[.7,1.58,.74,.68],[1.15,1.86,.56,.5],[1.45,2.2,.42,.38],[1.68,2.55,.4,.36],[1.98,2.72,.34,.3],[2.22,2.68,.12,.11]]
const onRing=(r,k,n)=>{const [x,y,h,w]=rings[r],a=k*TAU/n;return [x,y+h*cos(a),w*sin(a)]}
function birdFrame(){
  // Split bamboo tied to hoops, on a cart that four people can push.
  const b=new Batch(),cane=0xc49a56,n=12
  rings.forEach((_,r)=>{for(let k=0;k<n;k++)b.tube(onRing(r,k,n),onRing(r,k+1,n),.013,cane,3)})
  for(let k=0;k<n;k+=2)for(let r=0;r<rings.length-1;r++)b.tube(onRing(r,k,n),onRing(r+1,k,n),.012,cane,3)
  for(const x of [-1,-.2,.7])for(const s of [-1,1])b.tube([x,.42,s*.52],[x*.9,.95,s*.42],.026,cane,5)
  b.box(-.1,.36,0,2.9,.09,1.3,0x7a5535);for(const x of [-1.1,.9])for(const s of [-1,1]){b.tube([x,.17,s*.62],[x,.17,s*.7],.17,0x3a2a1d,12,.17,true)}
  // Ribs of a fan tail.
  for(let i=-3;i<=3;i++)b.tube([-1.6,1.62,0],[-2.75,1.75+.62*cos(i*.36),1.15*sin(i*.42)],.014,cane,3)
  return b.geometry()
}
function birdSkin(level){
  const b=new Batch(),n=16,done=min(rings.length-1,ceil(level*(rings.length+1))),bare=level<.62
  const bands=[0xc8322b,0xf0a81e,0x1f7a5a,0xf6efdc,0x2b62a8,0xc8322b,0xf0a81e,0xf6efdc,0xc8322b,0xe0622a]
  for(let r=0;r<done;r++)for(let k=0;k<n;k++){
    const col=bare?0xefe7d2:k%8===4&&r<7?0xf6efdc:(k%4===0&&r%2?0x1f7a5a:bands[r])
    const [p,q,s,t]=[onRing(r,k,n),onRing(r,k+1,n),onRing(r+1,k+1,n),onRing(r+1,k,n)].map(([x,y,z],i)=>{const [cx,cy]=rings[r+(i>1?1:0)];return [x,cy+(y-cy)*1.03,z*1.03]})
    b.quad(p,q,s,t,col)
  }
  if(level>.45)for(let i=-3;i<3;i++){const p=j=>[-2.75,1.75+.62*cos(j*.36),1.15*sin(j*.42)],col=bare?0xefe7d2:[0xc8322b,0xf0a81e][abs(i)%2];b.quad([-1.6,1.6,0],p(i),p(i+1),[-1.6,1.64,0],col)}
  if(level>.7){
    // Wings of paper feathers, eyes, a beak.
    for(const s of [-1,1]){for(let i=0;i<6;i++){const x=.55-i*.3;b.quad([x,1.75-.03*i,s*(.8-.02*i)],[x-.34,1.72-.03*i,s*(.79-.02*i)],[x-.75,1.0,s*(.92+.02*i)],[x-.36,.96,s*(.94+.02*i)],[0xf0a81e,0xc8322b,0x1f7a5a][i%3])}
      b.oval(1.92,2.82,s*.31,.1,.1,.04,0xf6efdc,10);b.oval(1.93,2.82,s*.345,.05,.05,.03,0x1d1816,9)}
    b.loft(2.22,2.6,0,[[0,.02,.02],[.05,.13,.1],[.1,.02,.02]],0xe0a92c,8,);b.tube([2.2,2.68,0],[2.62,2.56,0],.09,0xe0a92c,8,.012,true)
    for(let i=0;i<5;i++)b.oval(1.75+.02*i,3.0+.05*(i%2),-.16+.08*i,.05,.12,.03,0xc8322b,6)
  }
  return b.geometry()
}
// Trestles, buckets, brushes, wet masks in rows, and a rope of paper birds.
function paintTables(level){
  const b=new Batch(),pigment=[0xc8322b,0xf0b523,0x2b62a8,0x1f7a5a,0xe0622a,0xf6efdc,0x1d1816]
  for(const [t,[x,z]] of charukala.tables.entries()){
    b.box(x,.78,z,3,.04,.92,0x8a6038);b.box(x,.803,z,2.94,.006,.88,0xe6dfca)
    for(const s of [-1,1])for(const k of [-1,1]){b.tube([x+s*1.25,0,z+k*.38],[x+s*1.12,.77,z+k*.1],.025,0x6b4429,4)}
    for(let i=0;i<9;i++){const u=x-.95+.24*i+.05*noise(i+t*9),v=z+(i%2?.1:-.12)+.06*noise(i*3+t);b.tube([u,.805,v],[u,.93,v],.055,0xd8d3c6,9,.06);b.tube([u,.905,v],[u,.912,v],.053,pigment[(i*3+t)%7],9,.053,true);if(i%2)b.tube([u,.9,v],[u+.05,1.08,v-.03],.006,0xb58b4e,4)}
    for(let i=0;i<7;i++){const a=i*2.1+t;b.oval(x+1.35*sin(a),.808,z+.36*cos(a*1.7),.05,.003,.035,pigment[i%7],7)}
  }
  // Birds folded from one sheet, on threads under the slab.
  const n=floor(12+level*40)
  for(let i=0;i<n;i++){
    const row=i%5,x=-13+floor(i/5)*2.35+.6*noise(i),z=1.4+row*3,y=3.05+.5*noise(i*3),s=.85+.4*noise(i*5),a=noise(i*7)*TAU,c=cos(a),e=sin(a),p=(u,h,v)=>[x+(u*c+v*e)*s,y+h*s,z+(-u*e+v*c)*s],col=[0xc8322b,0xf0b523,0x2b62a8,0x1f7a5a,0xf6efdc,0xe0622a,0xd6568c][i%7]
    b.tube(p(0,.04,0),[x,4.24,z],.0022,0x3a3532,3)
    for(const w of [-1,1])b.quad(p(0,0,-.07),p(0,0,.08),p(w*.2,.13,.05),p(w*.17,.12,-.03),col)
    b.quad(p(0,.0,-.07),p(.015,-.05,0),p(0,.02,.26),p(-.015,.05,.06),col);b.quad(p(-.01,0,-.06),p(.01,0,-.06),p(.004,.09,-.18),p(-.004,.09,-.18),col)
  }
  // The rack for the masks on sticks.
  const [r0,r1,rz]=[-14,-5.2,16.35];for(const y of [.42,.86])b.tube([r0,y,rz],[r1,y,rz],.022,0xc49a56,5);for(let i=0;i<4;i++)b.tube([r0+(r1-r0)*i/3,0,rz],[r0+(r1-r0)*i/3,.95,rz],.026,0xc49a56,5)
  return b.geometry()
}
const sticks=level=>Array.from({length:floor(3+level*11)},(_,i)=>({x:-13.7+i*.62,z:16.35,h:1.62+.24*noise(i*3),kind:(i*3+floor(i/8))%8,s:.52+.1*noise(i*7)}))
function maskPlaces(level){
  const out=[],cell=k=>[k%4,floor(k/4)]
  for(const {x,z,h,kind,s} of sticks(level))out.push([x,h,z+.035,s,s,0,...cell(kind),1,1,.06*sin(x*9)])
  // On the tables they lie to dry, and some already hang along the slab.
  for(const [t,[x,z]] of charukala.tables.entries())for(let i=0;i<4;i++)if(noise(i+t*4)<level+.35)out.push([x-1.14+i*.76,.816+.002*i,z+(i%2?.2:-.22),.42,.42,.3*sin(i*5+t),...cell((i*5+t*3)%8),1,1,0,-PI/2])
  for(let i=0;i<floor(level*7);i++)out.push([-13.1+i*1.62,3.42-.05*(i%2),15.05,.62,.62,0,...cell((i*3+1)%8),1,1,.05*sin(i*4)])
  return out
}
// Cloth, plates and bottles for those who break the fast on the ground.
function iftar(){
  const b=new Batch()
  for(const [i,x] of [-4.3,4.3].entries()){
    const z=.2;b.box(x,.012,z,2.5,.012,2.5,i?0x2f6b72:0xb6423a);for(const s of [-1,1]){b.box(x+s*1.12,.02,z,.09,.004,2.44,0xf3e6c8);b.box(x,.02,z+s*1.12,2.44,.004,.09,0xf3e6c8)}
    b.tube([x,.02,z],[x,.035,z],.24,0xd9dcd9,14,.27);b.oval(x,.05,z,.2,.05,.2,0xe9ddb8,10)
    for(let k=0;k<4;k++){const a=k*TAU/4+(i?.7:.2)+.38,u=x+.62*sin(a),v=z+.62*cos(a);b.tube([u,.02,v],[u,.03,v],.12,0xf2f2ee,10,.135);for(let j=0;j<5;j++){const q=j*2.4;b.oval(u+.055*cos(q),.045,v+.055*sin(q),.026,.018,.026,[0xb9742f,0x6b3a22,0xd9952f,0xc8322b,0x8fae4a][j],6)}b.tube([u+.17,.02,v+.05],[u+.17,.2,v+.05],.03,0xbfe0ea,7,.026);b.tube([u+.17,.2,v+.05],[u+.17,.225,v+.05],.014,0x2b62a8,6,.014,true)}
  }
  return b.geometry()
}

// ---- where the light is after dark ------------------------------------------
export const lampsAt={
  arts:[[0,3.7,-4,.9],[0,4.2,9.6,.9],[20.4,3.6,-4.6,.7],[45.8,3.6,-4.6,.7],[-20.4,3.6,-4.6,.7],[-45.8,3.6,-4.6,.7],[25.4,3.2,28.4,.6]],
  library:[[-4.6,3.9,8.7,.8],[7.8,3.9,8.7,1],[0,2.9,6.6,.8],[13.2,3.9,8.7,.6]],
  charukala:[[0,3.5,12,.9],[-9,3.6,9,.9],[-9,3.6,3,.8],[0,3.4,2,.8],[-6,7.7,7,.6],[0,3.8,-19,.9],[0,3,36.6,.7]],
  hakim:[[0,2.45,-7.6,1],[-6.6,2.9,-1,.75],[6.6,2.9,-1,.75],[10.6,2.7,-9,.8],[-10.5,2.3,-8.6,.7],[-10.4,3.3,8.6,.8]]
}
const lit={arts:[1080,1350],library:[1080,60],charukala:[1080,1320],hakim:[1080,1350]}
const within=(m,[a,b])=>a<b?m>=a&&m<b:m>=a||m<b

export function createThings(g,scene,{site,lamps}){
  const kits=new Map(),shown=new Map(),low=()=>g.settings?.quality==='Performance'
  let sheets={}
  // The same sheet of books serves the library and the stall.
  const share=(name,make,set)=>sheets[name]??={material:picture(make(),set),by:new Set()}
  const paint=(id,name,make,set)=>{const s=share(name,make,set);s.by.add(id);return s.material}
  function* bookSheet(id){const canvas=sheets.books?null:yield* bookWall();return paint(id,'books',()=>canvas)}
  const mesh=(kit,name,geometry,material,{shadow=false}={})=>{const m=new T.Mesh(geometry,material);m.name='Campus west · '+name;m.castShadow=shadow&&!low();m.receiveShadow=true;kit.group.add(m);kit.parts[name]=m;return m}
  const makers={
    *arts(kit){
      const list=[]
      for(const [name,ids] of Object.entries(boardOf))if(boards[name]){
        const [x,y,z,w,h,yaw]=boards[name],c=cos(yaw),s=sin(yaw),step=(w-.2)/ids.length
        ids.forEach((id,i)=>{const n=notices.findIndex(o=>o.id===id),u=-w/2+.1+(i+.5)*step,q=min(.54,step-.06);list.push([x+u*c+.095*s,y+h/2+.05*sin(i*3+x),z-u*s+.095*c,q,q*1.33,yaw,n%5,floor(n/5),1,1,.05*sin(i*7+z)])})
      }
      mesh(kit,'notices',pictures(list,noticeCells),paint('arts','notices',noticeSheet))
      yield
      mesh(kit,'blackboard',pictures([[arts.room.from+.1,1.55+.675,-10.3,4.18,1.33,PI/2]],[1,1]),picture(blackboard(),{glow:.2}))
      yield
      const [x,z]=arts.banyan.at,k=.9;mesh(kit,'plaque',pictures([[x-6.4+.116*sin(k),.5,z-2.9+.116*cos(k),.64,.8,k]],[1,1]),picture(plaqueStone(),{glow:.16}))
    },
    *library(kit){
      const {cycles:[from,to,v]}=library,room=low()?4:9,bikes=new T.InstancedMesh(bicycle(low()),plainPaint(),room),m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),one=new T.Vector3(1,1,1),at=new T.Vector3()
      bikes.name='Campus west · bicycles';bikes.castShadow=!low();bikes.receiveShadow=true
      kit.bikes=Array.from({length:room},(_,i)=>({u:from+.4+(to-from-.8)*(i+.12*sin(i*5))/(room-1),v:v+.1*sin(i*3)}))
      kit.bikes.forEach((p,i)=>{m.compose(at.set(p.u,0,p.v),q.setFromEuler(e.set(0,.09*sin(i*7),-.12-.03*sin(i*4))),one);bikes.setMatrixAt(i,m);bikes.setColorAt(i,new T.Color([0x23272b,0x1f4a38,0x7a2027,0x1f3a66,0x2b2b2d,0x3a5a2c,0x6d1f3a][i%7]))})
      bikes.computeBoundingSphere();bikes.count=0;kit.group.add(bikes);kit.parts.bikes=bikes
      yield
      kit.door=makeGrille((name,geometry)=>mesh(kit,name,geometry,plainPaint()));kit.group.add(kit.door.rods)
      yield
      const b=new Batch();for(const [s,j,list] of [[-1,0,[.5,-.8,1.9,-2.2]],[1,0,[-.4,1.4,-1.9,2.5]],[-1,1,[0,1.6,-1.7]],[1,1,[.6,-.9,2]],...low()?[]:[[-1,2,[.8,-1]],[1,2,[-.8,1.2]]]])for(const d of list)chair(b,s*(8+j*9.6)+d,library.chairs+.06,0)
      mesh(kit,'chairs',b.geometry(),plainPaint(),{shadow:true})
      yield
      const books=Array.from({length:6},(_,i)=>{const [u,z]=library.shelf(i);return [u,.03+1.275,z+.03,6.7,2.55,0,0,0,1,1]})
      mesh(kit,'books',pictures(books,[1,1]),yield* bookSheet('library'))
      yield
      const bags=new Batch();for(let i=0;i<7;i++)satchel(bags,library.line[1][0]+.2+i*.62,library.line[1][1]+.05*sin(i*4),i);mesh(kit,'bags',bags.geometry(),plainPaint(),{shadow:true})
      const n=notices.findIndex(o=>o.id===boardOf.library[0]),cellsOf=id=>{const k=notices.findIndex(o=>o.id===id);return [k%5,floor(k/5)]}
      if(n>=0)mesh(kit,'notices',pictures(boardOf.library.map((id,i)=>[-6.2+i*.6,1.71+.03*sin(i*5),8.95+.1,.5,.66,0,...cellsOf(id),1,1,.05*sin(i*7)]),noticeCells),paint('library','notices',noticeSheet))
    },
    *charukala(kit){
      const z=charukala.road+.158,list=[];for(const s of [-1,1])for(let i=0;i<4;i++){const w=9.25;list.push([s*(3.9+w*(i+.5)),.625,z,w-.52,.98,0,0,(i+(s>0?0:1))%2,1,1])}
      mesh(kit,'wall',pictures(list,[1,2]),picture(animalWall(),{glow:.1}))
      yield
      mesh(kit,'clay',clayCorner(low()),plainPaint(),{shadow:true})
    },
    *hakim(kit){
      const [x,z]=hakim.books;mesh(kit,'books',pictures([[x,.14+.96,z-1.42,6.3,1.92,0,0,0,1,4]],[1,5]),yield* bookSheet('hakim'))
      yield
      const [blocks,covers]=bookMat(low());mesh(kit,'mat',blocks,plainPaint());mesh(kit,'covers',pictures(covers,coverCells),picture(coverSheet(),{glow:.1}))
      yield
      mesh(kit,'iftar',iftar(),plainPaint())
    }
  }
  // Masks and the bird change from day to day, so they are remade when the
  // day does.
  function *festive(kit,level){
    const clear=name=>{const m=kit.parts[name];if(m){m.removeFromParent();m.geometry.dispose();for(const c of m.children)c.geometry.dispose();if(name==='masks'){m.material.map.dispose();m.material.dispose()}delete kit.parts[name]}}
    for(const n of ['tables','birdFrame','birdSkin','masks'])clear(n)
    if(!level){kit.level=0;return}
    mesh(kit,'tables',paintTables(level),plainPaint(),{shadow:true})
    yield
    const [x,z]=charukala.bird,frame=mesh(kit,'birdFrame',birdFrame(),plainPaint(),{shadow:true}),skin=mesh(kit,'birdSkin',birdSkin(level),plainPaint(),{shadow:true})
    for(const m of [frame,skin]){m.position.set(x,0,z);m.rotation.y=-.42}
    yield
    const poles=sticks(level),b=new Batch();for(const {x,z,h} of poles)b.tube([x,.03,z+.02],[x,h,z],.011,0xc49a56,4)
    for(const [x,y,z,,h] of maskPlaces(level))if(y>3)for(const s of [-1,1])b.tube([x+s*.14,y+h*.36,z-.01],[x+s*.05,4.24,z-.01],.003,0x3a3532,3)
    const m=mesh(kit,'masks',pictures(maskPlaces(level),maskCells),picture(maskSheet(),{glow:.1,cut:true,both:true}),{shadow:true});m.add(new T.Mesh(b.geometry(),plainPaint()))
    kit.level=level
  }
  function wake(id){
    const s=site(id),kit={id,group:new T.Group(),parts:{},ready:false,low:low()}
    kit.group.name='Campus west · '+id;kit.group.position.set(s.x,0,s.z);kit.group.rotation.y=s.yaw
    return kit
  }
  function drop(id){
    const kit=kits.get(id);if(!kit)return
    kits.delete(id);kit.gone=true;kit.group.removeFromParent()
    kit.group.traverse(o=>{if(!o.isMesh)return;o.geometry.dispose();o.dispose?.()
      if(o.material!==plainPaint()&&!Object.values(sheets).some(s=>s.material===o.material)){o.material.map?.dispose();o.material.dispose()}})
    for(const [name,s] of Object.entries(sheets)){s.by.delete(id);if(!s.by.size){s.material.map.dispose();s.material.dispose();delete sheets[name]}}
    light(id,false)
  }
  function light(id,on){
    if(!!shown.get(id)===on)return
    shown.set(id,on)
    const s=site(id);lamps.set('west-'+id,on?lampsAt[id].map(([u,y,v,k])=>{const p=s.world([u,v]);return [p.x,y,p.z,k]}):null)
  }
  const show=(kit,name,on)=>{const m=kit.parts[name];if(m)m.visible=on}
  return {
    // `gaps` are metres to each of the sites, `late` says that the library is
    // open and lit after the election and brings its own chairs.
    update(clock,gaps,late){
      const day=dayOf(clock),m=clock.minute
      for(const id of Object.keys(makers)){
        const gap=gaps[id],kit=kits.get(id)
        if(kit&&(gap>150||kit.low!==low())){drop(id);continue}
        const dark=(clock.dark||0)>.25&&!clock.blackout&&!g.blackout&&!clock.eid
        light(id,gap<170&&dark&&!(id==='library'&&late)&&(within(m,id==='library'&&!day.exams?[1080,1320]:id==='charukala'&&day.masks?[1080,1440]:lit[id])||m<420&&m>300))
        if(!kit){
          if(gap<105)make('west '+id,function*(){const k=wake(id);yield* makers[id](k);yield* linked(g.shadersReady,k.group);if(kits.has(id))return;kits.set(id,k);k.ready=true;scene.add(k.group)},gap<12)
          continue
        }
        if(id==='library'){
          // Most come by bicycle in the morning and leave before it is dark.
          const n=kit.bikes.length,part=clock.eid||day.holiday?0:libraryOpen(clock,day)?.45+.55*max(0,1-abs(m-720)/300):m>hours.line[0]&&m<480||m>=1320&&m<1380?.4:day.exams&&(m>=1320||m<60)?.5:.12
          kit.parts.bikes.count=min(n,Math.round(n*part*(day.friday?.55:1)))
          show(kit,'chairs',!late);show(kit,'bags',!day.holiday&&!clock.eid&&!clock.rain&&m>=330&&m<hours.line[0])
        }
        if(id==='charukala'){const level=day.feast?0:day.masks;if(kit.level!==level)make('west masks',()=>festive(kit,level),gap<12)}
        if(id==='hakim'){const sunset=clock.sunset||1080;show(kit,'iftar',!!clock.ramadan&&!clock.rain&&m>=sunset-60&&m<sunset+60)}
      }
    },
    // Local metres of a site, for the player only.
    solid(id,u,v){
      const kit=kits.get(id);if(!kit)return false
      if(id==='library')return kit.bikes.slice(0,kit.parts.bikes.count).some(p=>abs(p.u-u)<.36&&abs(p.v-v)<1.02)
      if(id!=='charukala')return false
      const [x,z]=charukala.clay.wheel;if(abs(u-x)<.45&&abs(v-z-.2)<.7)return true
      if(!kit.level)return false
      if(charukala.tables.some(([a,b])=>abs(u-a)<1.7&&abs(v-b)<.68)||u>-14.3&&u<-4.9&&abs(v-16.35)<.36)return true
      const [a,b]=charukala.bird;return hypot(u-a,v-b)<1.75||hypot(u-a+1.4,v-b+.6)<1
    },
    dispose(){for(const id of [...kits.keys()])drop(id);for(const id of shown.keys())light(id,false)},
    get kits(){return kits},get sheets(){return Object.keys(sheets)}
  }
}
export {birdFrame,birdSkin,clayCorner,iftar,maskPlaces,paintTables}
