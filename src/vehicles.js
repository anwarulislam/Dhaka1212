import {busShell,installBus} from './vehicle-bus.js'
import {transportArt} from './vehicle-livery.js'
import {cabinGlass} from './vehicle-finish.js'
import {autoDetails,carvedCab,threeWheelerCab} from './vehicle-public.js'
import {createWalker,prepareBody} from './streetlife-people.js'
import {sportsSedan,cabinDriver,steeringWheel,lowerCabin} from './vehicle-sedan.js'
import {ambulance,vanMarkings} from './vehicle-ambulance.js'
import * as THREE from 'three';
import {heroMaterial,body as BODY} from './vehicle-detail.js';
import {createCycleVehicle} from './cycle-model.js';
import {sportBike,alloy,stem} from './vehicle-streetbike.js';
import {buildRider,helmet} from './vehicle-rider.js';
import {driverPose} from './vehicle-occupant.js'
import {borrowLook,releaseSeat} from './ride-pose.js'
import {setEntryDoor} from './motor-controls.js'
import {vertexNormals} from './mesh-math.js'
import {ahead,complete,rush,underway} from './build-ahead.js'

// All dimensions in metres. One shared texture sheet keeps hand-painted details
// and solid surfaces in the same draw call, including on the small traffic LOD.
const WHITE = 0xffffff, NIGHT = 0x16191e, RUBBER = 0x232428, IRON = 0x484c53,
  SILVER = 0x9aabb2, CHROME = 0xd3d9d6, GLASS = 0x20303a, AMBER = 0xff9a17,
  TAIL = 0xab0917, GOLD = 0xffb839, SKIN = 0x914e34;
const sides = [-1,1], tau = Math.PI*2;
const palette = new Map(), library = new Map();
let paint;
export function vehicleMaterial() {
  if (paint) return paint;
  const canvas = document.createElement('canvas');
  canvas.width=2048;canvas.height=2560;
  const c = canvas.getContext('2d');
  function tile(n,bg) {
    c.setTransform(1,0,0,1,512*(n%4),256*Math.floor(n/4));
    c.fillStyle=bg; c.fillRect(0,0,512,256);
  }
  function label(str,x,y,h,color,max=462) {
    c.font='900 '+h+'px "Noto Sans Bengali", Arial, sans-serif';
    c.textBaseline='middle'; c.textAlign='center'; c.fillStyle=color;
    c.fillText(str,x,y,max);
  }
  function path(color,...points) {
    c.beginPath();
    for(const [x,y] of points) c.lineTo(x,y);
    c.fillStyle=color;c.fill();
  }
  for(let n=0;n<4;n++) {
    tile(n,n===0?'#f2f1e7':'#137057');
    const ink=n?'#f3efdc':'#14191d';
    c.strokeStyle=ink; c.lineWidth=6; c.strokeRect(12,12,488,232);
    label(['ঢাকা মেট্রো-ল','ঢাকা মেট্রো-গ','ঢাকা মেট্রো-ব','ঢাকা মেট্রো-থ'][n],256,72,78,ink);
    label(['৪২-১২১২','২৩-৮৮০৭','১৪-৩৩২১','১২-৭০১২'][n],256,184,110,ink);
  }
  tile(4,'#21242a');
  for (const s of sides) {
    c.save(); c.translate(256,0); c.scale(s,1);
    for(let i=0;i<3;i++) path('#dddcd4',[57,62+i*25],[213-i*38,25+i*36],[182-i*37,50+i*34],[57,81+i*25]);
    c.restore();
  }
  path('#da2838',[198,52],[314,52],[275,145],[226,145]);
  label('১২',255,106,65,'#fff');label('D H A K A   •   1 2 1 2',256,197,36,'#fff');
  tile(5,'#132a3b');label('পুলিশ',256,103,152,'#eee');label('D H A K A    P O L I C E',256,207,33,'#d3b765');
  tile(6,'#f9c434');label('মতিঝিল   •   মিরপুর',256,95,75,'#9d1225');label('গুলিস্তান   -   ফার্মগেট   -   মিরপুর ১০',256,189,46,'#131416');
  tile(7,'#093940');label('মহানগর পরিবহন',256,127,135,'#ffd961');
  tile(8,'#17342f');label('আল্লাহ ভরসা',256,85,83,'#ffd657');label('C N G',256,182,90,'#fff');
  transportArt(c,tile,label)
  tile(11,'#24404d');
  const grad=c.createLinearGradient(0,0,0,256);
  grad.addColorStop(0,'#687f8a');grad.addColorStop(.55,'#273946');grad.addColorStop(.61,'#182531');grad.addColorStop(1,'#1c2a30');
  c.fillStyle=grad;c.fillRect(0,0,512,256);
  for(let x of [42,97,380]) path('#c6e3ff0d',[x,0],[x+48,0],[x-68,256],[x-116,256]);
  tile(12,'#136046'); label('নিরাপদ দূরত্ব বজায় রাখুন',256,128,88,'#fce56a');
  tile(13,'#1c302c');label('চলো   বহুদূর',256,128,100,'#f1bc38');
  tile(14,'#9f192a');label('সিটি   এক্সপ্রেস',256,138,114,'#ffe72b');
  // Solid colours use one of several white swatches. A tiny companion
  // roughness/metalness map lets chrome, denim and lacquer share one mesh.
  for(let i=15;i<32;i++)tile(i,'#fff');
  const channels=new Uint8Array(40*4);
  const swatches={32:[.14,.16,.83],33:[.14,.16,.83],34:[.14,.16,.83],35:[.14,.16,.83],11:[.12,.3,.8],15:[.31,.2,.4],16:[.158,.93,.18],17:[.79,.01],18:[.65,.035],19:[.065,.49,1],20:[.39,.7],
    21:[.246,.42,.92],22:[.24,.218,.89],23:[.465,.015,.035],24:[.802,.016],25:[.522,.075],26:[.278,.79],27:[.43,.12],28:[.316,.826],29:[.327,.086],30:[.773,.047],31:[.106,.432,.88]};
  for(let i=0;i<40;i++){
    const [roughness,metalness,clearcoat=0]=swatches[i]||[.54,.02];
    channels.set([255*clearcoat,255*roughness,255*metalness,255],((9-Math.floor(i/4))*4+i%4)*4);
  }
  const finish=new THREE.DataTexture(channels,4,10);
  finish.needsUpdate=true;
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  paint = new THREE.MeshStandardMaterial({vertexColors:true,map,side:THREE.DoubleSide,roughness:1,metalness:1,roughnessMap:finish,metalnessMap:finish});
  return paint;
}

const V = (a)=>new THREE.Vector3(...a);
function col(c) {
  if(!palette.has(c)) palette.set(c, new THREE.Color(c));
  return palette.get(c);
}
const swatch=new Map([
  [CHROME,16],[SILVER,16],[RUBBER,18],[NIGHT,18],[GLASS,19],[IRON,20],
  ...[0x202229,0x134745,0x85332e,0x314760,0x2e3236,0xe38133,SKIN,0xaf2631].map(c=>[c,17])
]);
const power=(v,p)=>Math.sign(v)*Math.pow(Math.abs(v),p);
class Parts {
  constructor(detail=false) {
    this.hero=detail; this.pos=[];this.indices=[];this.colors=[];this.uv=[];
  }
  // Leave traffic batched. The driver can detach just these triangles from
  // the shared, already shaded body when a hinge or steering column moves.
  tag(name,start,end=this.indices.length) {
    (this.ranges??=[]).push({name,start,end})
  }
  panel(name,build) {
    const start=this.indices.length
    build()
    this.tag(name,start)
  }
  add(xyz,color,tile=15,u=.5,v=.5) {
    const slot=color>>>24;
    const i=this.pos.length/3, c=col(slot?color&0xffffff:color);
    if(slot)tile=slot;
    if(tile===15)tile=swatch.get(color)||15;
    this.pos.push(xyz[0],xyz[1],xyz[2]);this.colors.push(c.r,c.g,c.b);
    this.uv.push((tile%4+.017+.966*u)/4,1-(Math.floor(tile/4)+.974-.948*v)/10);
    return i;
  }
  // Corners start bottom left, go counterclockwise as seen from outside.
  quad(a,b,c,d,color,tile=15) {
    const i=this.add(a,color,tile,0,0);
    this.add(b,color,tile,1,0);this.add(c,color,tile,1,1);this.add(d,color,tile,0,1);
    this.indices.push(i,i+1,i+2,i,i+2,i+3);
  }
  decal(x,y,z,w,h,tile,dir=1) {
    this.quad([x-w*dir/2,y-h/2,z],[x+w*dir/2,y-h/2,z],[x+w*dir/2,y+h/2,z],[x-w*dir/2,y+h/2,z],WHITE,tile);
  }
  box(x,y,z,w,h,d,c) {
    const a=x-w/2,b=x+w/2,l=y-h/2,t=y+h/2,f=z-d/2,r=z+d/2;
    this.quad([a,l,r],[b,l,r],[b,t,r],[a,t,r],c);
    this.quad([b,l,f],[a,l,f],[a,t,f],[b,t,f],c);
    this.quad([a,l,f],[a,l,r],[a,t,r],[a,t,f],c);
    this.quad([b,l,r],[b,l,f],[b,t,f],[b,t,r],c);
    this.quad([a,t,r],[b,t,r],[b,t,f],[a,t,f],c);
    this.quad([a,l,f],[b,l,f],[b,l,r],[a,l,r],c);
  }
  // Join rings, keeping separate normals on flat end caps.
  skin(rings,c,cap=true,flip=false) {
    const n=rings[0].length,base=this.pos.length/3;
    for(let j=0;j<rings.length;j++) for(let i=0;i<n;i++) {
      const k=this.add(rings[j][i],c), l=base+j*n+(i+1)%n;
      if (j) {
        if(flip) this.indices.push(k-n,k,l,l,l-n,k-n);
        else this.indices.push(k-n,l-n,l,l,k,k-n);
      }
    }
    if(cap) for(let j of [0,rings.length-1]) {
      const i=this.pos.length/3;
      for(let p of rings[j]) this.add(p,c);
      for(let k=1;k<n-1;k++) {
        if ((j===0)!==flip) this.indices.push(i,i+k+1,i+k);
        else this.indices.push(i,i+k,i+k+1);
      }
    }
  }
  // Superellipse sections [centre x, y, z, half width, half depth/height].
  loft(axis,sections,c,n=12,p=1,cap=true) {
    this.skin(sections.map(([x,y,z,r,s])=>Array.from({length:n},(_,i)=>{
      const a=r*power(Math.cos(tau*i/n),p),b=s*power(Math.sin(tau*i/n),p);
      if(axis==='y') return [x+a,y,z+b];
      if(axis==='x') return [x,y+a,z+b];
      return [x+a,y+b,z];
    })),c,cap,axis==='y');
  }
  oval(x,y,z,w,h,d,c,n=10,m=6) {
    this.loft('y',Array.from({length:m+1},(_,j)=>{
      const t=(j/m-.5)*3.135;
      return [x,y+h*Math.sin(t),z,w*Math.cos(t),d*Math.cos(t)];
    }),c,n,1,false);
  }
  rod(a,b,r,c,n=6,s=r) {
    const v=V(b).sub(V(a)).normalize(), e=new THREE.Vector3(Math.abs(v.y)>.99?1:0,Math.abs(v.y)>.99?0:1,0);
    const u=e.cross(v).normalize(), w=v.clone().cross(u);
    this.skin([a,b].map((p,j)=>Array.from({length:n},(_,i)=>{
      const h=tau*i/n,q=j?s:r;
      return V(p).addScaledVector(u,Math.cos(h)*q).addScaledVector(w,Math.sin(h)*q).toArray();
    })),c);
  }
  bar(points,r,c,n=6) {
    for(let i=1;i<points.length;i++) this.rod(points[i-1],points[i],r,c,n);
  }
  finish() {return complete(this.assemble())}
  *assemble() {
    const geom=new THREE.BufferGeometry();
    if(this.ranges)geom.userData.ranges=this.ranges
    for(const [name,data,n] of [['position',this.pos,3],['color',this.colors,3],['uv',this.uv,2]])
      geom.setAttribute(name,new THREE.Float32BufferAttribute(data,n));
    yield;
    geom.setIndex(this.indices);
    yield;
    vertexNormals(geom);
    yield;
    geom.computeBoundingSphere();
    return geom;
  }
}

// A small ambient visibility bake. Project the model against a hemisphere,
// cache by shape, and reuse the result across all traffic paint colours.
// This keeps contact shading on the grille, rims and frame with shadows off.
const occlusion = new Map();
function* shadeModel(key,geo,res) {
  const colors=geo.attributes.color.array;
  if(!occlusion.has(key)) {
    const p=geo.attributes.position.array, ids=geo.index.array, n=p.length/3;
    const size=128, u=new Float32Array(n), v=new Float32Array(n), d=new Float32Array(n);
    const factor=new Float32Array(n).fill(1), zbuf=new Float32Array(size*size);
    const middle=geo.boundingSphere.center.y;
    const scale=size/res;
    for(let dir=0;dir<12;dir++) {
      yield;
      const a=2.4*dir,b=.025+1.24*dir/12;
      const sa=Math.sin(a),ca=Math.cos(a),sb=Math.sin(b),cb=Math.cos(b);
      for(let i=0;i<n;i++) {
        const x=p[3*i],y=p[3*i+1]-middle,z=p[3*i+2],r=x*sa+z*ca;
        u[i]=(x*ca-z*sa)*scale+size*.5;
        v[i]=(y*cb-r*sb)*scale+size*.5;
        d[i]=(y*sb+r*cb)*scale;
      }
      zbuf.fill(-1e5);
      for(let j=0;j<ids.length;j+=3) {
        const ia=ids[j],ib=ids[j+1],ic=ids[j+2];
        const ax=u[ia],bx=u[ib],cx=u[ic],ay=v[ia],by=v[ib],cy=v[ic];
        const x0=Math.ceil(Math.min(ax,bx,cx)),x1=Math.floor(Math.max(ax,bx,cx));
        const y0=Math.ceil(Math.min(ay,by,cy)),y1=Math.floor(Math.max(ay,by,cy));
        const det=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);
        if(Math.abs(det)<.1||x1<x0||y1<y0)continue;
        const sx=(by-cy)/det,sy=(cx-bx)/det,tx=(cy-ay)/det,ty=(ax-cx)/det;
        const da=d[ia],db=d[ib],dc=d[ic];
        for(let y=y0;y<=y1;y++) {
          const ra=sy*(y-cy),rb=ty*(y-cy),row=y*size;
          for(let x=x0;x<=x1;x++) {
            const wa=sx*(x-cx)+ra,wb=tx*(x-cx)+rb;
            if(wa<0||wb<0||wa+wb>1)continue;
            const z=wa*da+wb*db+(1-wa-wb)*dc;
            if(z>zbuf[row+x])zbuf[row+x]=z;
          }
        }
      }
      for(let i=0;i<n;i++) {
        const idx=Math.round(v[i])*size+Math.round(u[i]);
        if(zbuf[idx]-d[i]>1.4)factor[i]-=.059;
      }
    }
    occlusion.set(key,factor);
  }
  const shade=occlusion.get(key);
  for(let i=0;i<shade.length;i++) {
    colors[3*i]*=shade[i]; colors[3*i+1]*=shade[i]; colors[3*i+2]*=shade[i];
  }
  return geo;
}

function wheel(g,x,y,z,r,w,style='car') {
  const bike=style==='bike', pedal=style==='pedal', n=g.hero?36:16;
  if(g.wheels){
    const rim=new Parts(true)
    if(pedal)wheel(rim,0,0,0,r,w,'pedal')
    else alloy(rim,r,w*.5,x<0?-1:1,r>.43)
    g.wheels.push({x,y,z,r,geom:rim.finish()})
    return
  }
  const ring=(side,rad)=>[x+side*w*.5,y,z,r*rad,r*rad];
  if(bike||pedal) {
    if(pedal){
      g.loft('x',[ring(-.84,.88),ring(-1,.94),ring(0,1),ring(1,.94),ring(.84,.88)],RUBBER,n,1,false);
      g.loft('x',[ring(-.69,.84),ring(-.69,.88),ring(.69,.88),ring(.69,.84)],SILVER,n,1,false);
    } else {
      g.loft('x',[ring(-.74,.74),ring(-1,.84),ring(-.76,.947),ring(0,1),ring(.76,.947),ring(1,.84),ring(.74,.74),ring(-.74,.74)],RUBBER,n,1,false);
      g.loft('x',[ring(-.77,.66),ring(-.77,.76),ring(.77,.76),ring(.77,.66),ring(-.77,.66)],IRON,n,1,false);
    }
    g.rod([x-w*.58,y,z],[x+w*.58,y,z],r*.13,IRON,8);
    const spokes=pedal?14:g.hero?10:5,arm=pedal?.87:.70;
    for(let i=0;i<spokes;i++) {
      const a=tau*i/spokes,b=a+(pedal?.06:i%2?.21:-.21);
      g.rod([x,y+.11*r*Math.cos(a),z+.11*r*Math.sin(a)],[x,y+arm*r*Math.cos(b),z+arm*r*Math.sin(b)],pedal?.004:.012,pedal?SILVER:IRON,4);
    }
    if(g.hero&&bike) {
      for (let i=0;i<36;i++) for (const s of sides) {
        const a=tau*i/36+s*.04,b=a+.088;
        g.rod([x+s*.054*w,y+r*Math.cos(a),z+r*Math.sin(a)],[x+s*.405*w,y+.941*r*Math.cos(b),z+.941*r*Math.sin(b)],.002,0x0a0d11,4);
      }
      g.loft('x',[ring(.58,.24),ring(.58,.41),ring(.64,.41),ring(.64,.24)],SILVER,24,1,false);
      for(let i=0;i<10;i++) {
        const a=tau*i/10;
        g.rod([x+.32*w,y+.108*Math.cos(a),z+.108*Math.sin(a)],[x+.33*w,y+.108*Math.cos(a),z+.108*Math.sin(a)],.007,NIGHT,5);
      }
    }
    return;
  }
  const sign=x<0?-1:1;
  g.loft('x',[ring(-1,.80),ring(-.77,.99),ring(.77,.99),ring(1,.80)],RUBBER,n);
  g.loft('x',[ring(.96*sign,.66),ring(1.035*sign,.68),ring(1.043*sign,.59)].sort((a,b)=>a[0]-b[0]),SILVER,n);
  const edge=x+sign*w*.526;
  if(r>.43){
    g.rod([edge,y,z],[edge+sign*.006,y,z],r*.57,IRON,n)
    g.rod([edge,y,z],[edge+sign*.026,y,z],r*.248,SILVER,10)
    for(let i=0;i<8;i++){
      const cy=y+r*.457*Math.sin(i*tau/8),cz=z+r*.457*Math.cos(i*tau/8)
      g.rod([edge,cy,cz],[edge+sign*.013,cy,cz],r*.072,NIGHT,5)
    }
    return
  }
  g.rod([edge,y,z],[edge+sign*.006,y,z],r*.57,IRON,n);
  for(let i=0;i<6;i++) {
    const t=i*tau/6,a=t+.18;
    g.quad([edge+sign*.01,y,z],[edge+sign*.01,y+r*.64*Math.cos(t),z+r*.64*Math.sin(t)],[edge+sign*.01,y+r*.64*Math.cos(a),z+r*.64*Math.sin(a)],[edge+sign*.01,y+r*.19*Math.cos(a+.62),z+r*.19*Math.sin(a+.62)],CHROME);
  }
  g.rod([edge,y,z],[edge+sign*.025,y,z],r*.21,SILVER,8);
}

function motorcycle(g,lights,stop,body,wheels) {
  const n=g.hero?20:10;
  const rear=.697,front=-.71;
  for(let z of [rear,front]) {
    const target=g.hero?new Parts(true):g;
    wheel(target,0,g.hero?0:.31,g.hero?0:z,.31,z>0?.181:.119,'bike');
    if(g.hero) wheels.push({z,geom:target.finish()});
  }
  g.loft('y',[[0,.166,-.11,.092,.175],[0,.25,-.127,.157,.258],[0,.545,-.123,.17,.265],[0,.681,-.18,.114,.226]],IRON,n,.59);
  g.loft('z',[[0,.666,-.615,.061,.062],[0,.613,-.415,.206,.233],[0,.592,-.217,.201,.216],[0,.597,-.047,.157,.119],[0,.713,.153,.131,.056]],body,n,.68);
  g.loft('z',[[0,.824,-.52,.078,.079],[0,.83,-.359,.193,.146],[0,.886,-.213,.192,.115],[0,.819,-.065,.142,.085],[0,.803,.046,.127,.035]],body,n,.79);
  g.loft('z',[[0,.804,.03,.105,.061],[0,.761,.186,.135,.053],[0,.785,.321,.156,.067],[0,.853,.464,.166,.089],[0,.862,.682,.117,.072],[0,.873,.786,.067,.028]],NIGHT,n,.74);
  // Raised cowl, pillion seat, split LED rear lamp.
  g.loft('z',[[0,.647,.078,.111,.045],[0,.726,.283,.155,.078],[0,.806,.478,.177,.078],[0,.833,.65,.166,.064],[0,.865,.794,.086,.034]],body,n,.5);
  g.loft('z',[[0,.902,.358,.128,.019],[0,.932,.452,.155,.038],[0,.94,.583,.145,.033],[0,.921,.714,.087,.018]],RUBBER,n,.58);
  g.loft('z',[[0,.805,.664,.139,.071],[0,.829,.788,.125,.042],[0,.844,.813,.091,.037]],NIGHT,n,.7);
  for(const s of sides) {
    g.rod([s*.124,.316,.698],[s*.126,.425,.084],.038,IRON,7,.065);
    g.rod([s*.125,.32,.634],[s*.119,.756,.373],.022,CHROME);
    g.rod([s*.125,.485,.54],[s*.119,.738,.395],.036,TAIL);
    if(g.hero) for(let i=0;i<9;i++) {
      const t=i/9;
      g.rod([s*.125,.487+t*.234,.54-t*.139],[s*.125,.499+t*.234,.533-t*.139],.038,RUBBER);
    }
    g.rod([s*.119,.727,.383],[s*.152,.336,-.034],.029,NIGHT);
    g.rod([s*.12,.316,.696],[s*.133,.316,.696],.03,SILVER);
    g.rod([s*.097,.338,.177],[s*.273,.338,.177],.023,IRON);
    g.rod([s*.085,.308,front],[s*.085,.899,-.49],.021,CHROME);
    g.rod([s*.085,.577,-.61],[s*.085,.975,-.455],.029,0xca8b34);
    g.rod([0,.925,-.452],[s*.258,1.001,-.43],.019,SILVER);
    g.rod([s*.259,1.001,-.43],[s*.395,.998,-.401],.024,RUBBER);
    g.rod([s*.203,.979,-.44],[s*.396,1.211,-.478],.011,NIGHT);
    g.oval(s*.412,1.217,-.472,.073,.044,.029,NIGHT,8,4);
    g.oval(s*.412,1.217,-.459,.066,.037,.021,SILVER,8,4);
    g.rod([s*.113,.325,-.123],[s*.179,.325,-.123],.113,IRON,n);
    g.rod([s*.164,.325,-.123],[s*.183,.325,-.123],.089,NIGHT,n);
    g.quad([s*.216,.612,-.385],[s*.207,.565,-.273],[s*.205,.75,-.11],[s*.211,.702,-.263],NIGHT);
    g.quad([s*.223,.625,-.388],[s*.214,.59,-.273],[s*.211,.732,-.131],[s*.214,.655,-.303],CHROME);
    g.rod([s*.09,.714,.809],[s*.224,.714,.809],.011,NIGHT);
    g.oval(s*.209,.715,.81,.039,.018,.024,AMBER,8,4);
    stop.quad([0,.807,.833],[s*.111,.84,.819],[s*.141,.882,.809],[0,.847,.833],WHITE);
    lights.rod([s*.012,.832,.836],[s*.102,.859,.826],.006,0xff8965,5);
    if(g.hero) {
      g.rod([s*.165,.763,.382],[s*.151,.846,.687],.011,CHROME);
      g.bar([[s*.16,.873,.433],[s*.179,.929,.497],[s*.167,.933,.631],[s*.101,.902,.72]],.013,NIGHT);
      for(let j=0;j<5;j++)g.box(s*.134,.45+.029*j,-.213,.076,.01,.162,SILVER);
      g.rod([s*.087,.713,-.503],[s*.102,.949,-.449],.013,NIGHT);
    }
  }
  // Small swept front fender and headlight nacelle.
  g.loft('z',[[0,.52,-.992,.043,.009],[0,.61,-.875,.087,.019],[0,.65,-.709,.101,.02],[0,.628,-.588,.097,.023],[0,.531,-.485,.05,.024]],body,8);
  g.loft('y',[[0,.705,-.715,.067,.075],[0,.844,-.702,.175,.117],[0,.921,-.643,.172,.134],[0,1.05,-.571,.097,.036]],NIGHT,n,.7);
  lights.quad([-.05,.735,-.812],[.05,.735,-.812],[.141,.868,-.832],[-.141,.868,-.832],0xffefc4);
  // Exposed drive chain on the side opposite the muffler.
  if(g.hero) {
    g.rod([-.145,.328,.695],[-.095,.328,.695],.082,IRON,18);
    g.rod([-.149,.328,.695],[-.145,.328,.695],.059,NIGHT,14);
    g.rod([-.153,.328,.695],[-.149,.328,.695],.021,SILVER,9);
    g.rod([-.141,.407,.695],[-.151,.449,.055],.009,IRON);
    g.rod([-.141,.246,.695],[-.151,.342,.055],.009,IRON);
  }
  g.rod([.125,.206,-.221],[.211,.231,.325],.032,SILVER);
  g.rod([.206,.234,.301],[.207,.457,.809],.044,IRON,n,.077);
  g.rod([.207,.462,.811],[.207,.472,.841],.071,CHROME,n,.067);
  g.rod([.207,.472,.842],[.207,.474,.849],.049,NIGHT,n);
  g.rod([.207,.473,.85],[.207,.474,.855],.032,0x07070a,n);
  g.rod([0,.752,.689],[0,.648,.95],.033,NIGHT);
  g.box(0,.605,.961,.238,.154,.022,NIGHT);
  g.loft('z',[[0,.62,.709,.091,.015],[0,.625,.792,.096,.018],[0,.58,.918,.108,.017],[0,.522,.981,.105,.021]],RUBBER,8);
  g.decal(0,.609,.974,.218,.132,0);
  g.box(0,.525,.969,.091,.018,.015,TAIL);
}

function rider(g,persona) {
  const nila=persona==='nila', babu=persona==='babu';
  const jacket=nila?0x134745:babu?0x85332e:0x202229,
    accent=nila?0x23c4af:babu?0xfcad24:0xce172d,
    helmet=nila?0xe4dfcd:babu?0x343640:0xe42128, jeans=babu?0x2e3236:0x314760;
  const n=g.hero?24:10, wide=nila?.88:babu?1.1:1;
  g.loft('y',[[0,.805,.158,.113,.072],[0,.851,.174,.171*wide,.136],[0,.94,.164,.164*wide,.141],[0,1.02,.156,.163*wide,.134]],jeans,n,.76);
  for(const s of sides) {
    g.rod([s*.105,.897,.153],[s*.215,.69,-.241],.106,jeans,9,.086);
    g.oval(s*.215,.692,-.244,.087,.098,.09,jeans,8,5);
    g.loft('y',[[s*.205,.368,.166,.059,.076],[s*.215,.41,.124,.064,.069],[s*.22,.538,-.036,.069,.11],[s*.216,.648,-.183,.073,.107],[s*.215,.711,-.218,.081,.071]],jeans,9);
    g.loft('y',[[s*.218,.315,.054,.063,.155],[s*.218,.34,.054,.063,.155],[s*.218,.371,.061,.058,.133],[s*.218,.408,.135,.056,.07],[s*.218,.441,.15,.054,.063]],NIGHT,10,.66);
    g.loft('y',[[s*.218,.31,.054,.061,.149],[s*.218,.327,.054,.065,.157]],CHROME,10,.69);
    g.rod([s*.222,.357,.201],[s*.222,.394,.206],.018,accent);
    g.oval(s*.207,.407,.151,.067,.074,.077,jeans,8,5);
    if(g.hero) {
      for(let j=0;j<4;j++) {
        g.rod([s*.272,.373+j*.007,.046+j*.019],[s*.167,.373+j*.007,.046+j*.019],.005,IRON);
        g.rod([s*.276,.395+j*.021,.153-j*.027],[s*.169,.409+j*.021,.164-j*.027],.011,jeans);
      }
      g.bar([[s*.26,.452,.104],[s*.262,.53,.053],[s*.258,.652,-.132]],.003,0x72869b,4);
      g.rod([s*.15,.913,.261],[s*.054,.89,.311],.005,0x52647a);
    }
  }
  // Overlapping ribbed waist, reinforced shoulders and elbow guards.
  g.loft('y',[[0,.944,.161,.164*wide,.141],[0,1.009,.151,.172*wide,.144]],NIGHT,n,.65);
  g.loft('y',[[0,.973,.152,.163*wide,.152],[0,1.011,.14,.182*wide,.17],[0,1.068,.126,.179*wide,.151],[0,1.178,.069,.189*wide,.151],[0,1.329,-.016,.224*wide,.16],[0,1.397,-.06,.228*wide,.146],[0,1.441,-.084,.174*wide,.124],[0,1.475,-.089,.096,.096]],jacket,n,.7);
  g.loft('y',[[0,1.403,-.076,.163,.124],[0,1.473,-.096,.117,.113],[0,1.495,-.11,.115,.105]],NIGHT,n);
  for (const s of sides) {
    const x=.212*wide;
    g.oval(s*x,1.339,-.056,.099,.116,.113,jacket,10,6);
    g.rod([s*x,1.36,-.043],[s*.316,1.135,.033],.089,jacket,10,.073);
    g.oval(s*.316,1.135,.033,.079,.079,.085,jacket,8,5);
    g.rod([s*.318,1.135,.032],[s*.324,1.004,-.374],.074,jacket,10,.051);
    g.rod([s*.324,1.022,-.328],[s*.324,1.009,-.372],.057,NIGHT,9,.054);
    g.oval(s*.329,1.023,-.418,.06,.048,.079,0x1e1d22,9,5);
    g.rod([s*x,1.372,.046],[s*.303,1.159,.111],.014,accent);
    g.quad([s*.045,1.354,.143],[s*.193*wide,1.317,.119],[s*.213*wide,1.375,.088],[s*.047,1.378,.121],accent);
    if(g.hero) {
      for(let i=0;i<3;i++)g.rod([s*.261,1.121+i*.007,.071-i*.025],[s*.371,1.131+i*.007,.055-i*.025],.014,NIGHT,7);
      g.bar([[s*.14*wide,.989,.292],[s*.159*wide,1.202,.182],[s*.158*wide,1.317,.12]],.005,IRON);
      g.rod([s*.277,1.28,.061],[s*.301,1.212,.083],.017,CHROME);
      g.rod([s*.123,.966,.305],[s*.021,.958,.313],.007,0x34373e);
    }
  }
  if(nila || babu) {
    g.quad([-.175,.998,.291],[-.113,.993,.317],[.177,1.4,.102],[.12,1.411,.114],NIGHT);
    g.loft('y',[[.035,1.022,.325,.132,.033],[.035,1.161,.237,.129,.034]],NIGHT,10,.48);
    g.rod([-.055,1.14,.29],[.126,1.14,.29],.006,accent);
  } else {
    g.quad([-.121,1.18,.226],[.121,1.18,.226],[.121,1.325,.145],[-.121,1.325,.145],WHITE,4);
    g.quad([-.113,1.026,.318],[.113,1.026,.318],[.111,1.043,.31],[-.111,1.043,.31],accent);
  }
  if(g.hero) {
    g.bar([[0,1.006,-.039],[0,1.214,-.109],[0,1.373,-.217],[0,1.45,-.219]],.006,IRON);
    g.bar([[-.046,1.366,.136],[.046,1.366,.136]],.013,accent);
    for(const s of sides) {
      g.bar([[s*.096,1.05,.288],[s*.126,1.104,.25],[s*.176,1.157,.183]],.004,IRON);
      g.bar([[s*.107,1.369,-.19],[s*.168,1.31,-.167],[s*.188,1.272,-.136]],.009,accent);
      g.rod([s*.316,1.104,-.144],[s*.316,1.095,-.178],.069,accent,9,.065);
      g.rod([s*.314,1.075,-.229],[s*.314,1.072,-.239],.066,CHROME,9,.064);
    }
  }
  g.rod([0,1.412,-.114],[0,1.567,-.154],.083,SKIN);
  g.loft('y',[[0,1.481,-.198,.107,.176],[0,1.536,-.179,.134,.196],[0,1.652,-.173,.153,.189],[0,1.716,-.168,.143,.163],[0,1.769,-.173,.097,.114],[0,1.792,-.178,.029,.047]],helmet,n,.79);
  g.loft('y',[[0,1.475,-.198,.113,.174],[0,1.502,-.196,.125,.19]],NIGHT,n,.77);
  g.loft('y',[[0,1.538,-.282,.089,.103],[0,1.591,-.258,.14,.14],[0,1.664,-.247,.15,.126],[0,1.678,-.242,.124,.117]],GLASS,n,.68);
  for(let s of sides) {
    g.rod([s*.138,1.611,-.194],[s*.158,1.611,-.194],.037,NIGHT,10);
    g.rod([s*.158,1.611,-.194],[s*.16,1.611,-.194],.022,SILVER,10);
    g.bar([[s*.155,1.603,-.16],[s*.132,1.629,-.047],[s*.072,1.59,.006],[s*.019,1.58,.018]],.012,NIGHT);
    g.bar([[s*.122,1.665,-.04],[s*.068,1.61,.009],[s*.016,1.603,.018]],.006,CHROME);
    g.rod([s*.017,1.719,-.329],[s*.029,1.765,-.283],.006,NIGHT);
  }
  if(g.hero) {
    const curve=[[1.642,.017],[1.716,-.003],[1.765,-.05],[1.798,-.143],[1.798,-.215],[1.773,-.286],[1.712,-.336]];
    for(let i=1;i<curve.length;i++) {
      const [y,z]=curve[i-1],[Y,Z]=curve[i];
      g.quad([-.02,y,z],[.02,y,z],[.02,Y,Z],[-.02,Y,Z],NIGHT);
    }
    g.oval(0,1.66,.019,.046,.021,.009,WHITE);
    g.oval(0,1.66,.027,.035,.014,.004,NIGHT);
  }
  if(nila) {
    g.bar([[-.148,1.443,.017],[-.127,1.36,.132],[.175,1.315,.148],[.16,1.07,.251],[.188,.957,.317]],.032,0xaf2631,8);
    g.oval(0,1.461,.006,.048,.063,.06,NIGHT);
    g.loft('y',[[-.035,1.134,.343,.017,.013],[.021,1.256,.274,.064,.051],[.01,1.383,.144,.045,.051],[0,1.459,.016,.039,.033]],0x261d1a);
  }
}

function saloon(g,lamps,brakes,body,police,flash) {
  const wheelZ=1.386;
  for(let s of sides) for(let q of sides) {
    wheel(g,s*.788,.332,q*wheelZ,.332,.221);
    g.rod([s*.615,.353,q*wheelZ],[s*.702,.353,q*wheelZ],.36,NIGHT,16);
  }
  // Continuous fenders with radiused wheel cutouts and a tapered bonnet.
  const rows=[[-2.27,.674,.706],[-2.24,.763,.751],[-2.113,.86,.801],[-1.82,.9,.842],[-1.765,.901,.849],[-1.73,.905,.85],[-1.641,.91,.861],[-1.518,.912,.867],[-1.386,.915,.87],[-1.25,.912,.875],[-1.135,.911,.878],[-1.037,.9,.878],[-1.002,.9,.884],[-.972,.9,.886],[0,.905,.907],[.96,.9,.962],[1.002,.905,.965],[1.04,.912,.971],[1.13,.914,.973],[1.254,.916,.974],[1.386,.92,.972],[1.526,.919,.97],[1.641,.916,.969],[1.73,.911,.96],[1.77,.907,.954],[1.8,.906,.952],[2.136,.884,.929],[2.246,.792,.879],[2.273,.679,.856]];
  g.skin(rows.map(([z,w,t])=>{
    const d=Math.abs(Math.abs(z)-wheelZ);
    const arch=d<.381?.347+Math.sqrt(.381*.381-d*d):.176;
    const y=Math.max(.478,arch+.028);
    const right=[[w-.086,arch,z],[w-.024,arch+.014,z],[w,y,z],[w-.004,t-.118,z],[w-.011,t-.093,z],[w-.022,t-.083,z],[w-.047,t-.035,z],[w-.177,t,z]];
    return [...right,...right.slice().reverse().map(([x,y,z])=>[-x,y,z])];
  }),body);
  g.box(0,.245,0,1.294,.167,3.826,NIGHT);
  const top=police?0xf6f5e7:body;
  g.loft('z',[[0,1.372,-.61,.52,.013],[0,1.401,-.436,.669,.045],[0,1.407,.318,.674,.052],[0,1.375,.772,.601,.034],[0,1.36,.842,.494,.014]],top,12,.56);
  // Windshields, rubber seals, pillars.
  g.quad([.795,.856,-1.195],[-.795,.856,-1.195],[-.65,1.397,-.513],[.65,1.397,-.513],WHITE,11);
  g.quad([-.737,.965,1.598],[.737,.965,1.598],[.629,1.378,.757],[-.629,1.378,.757],WHITE,11);
  for(let s of sides) {
    g.rod([s*.435,.787,-2.141],[s*.635,.879,-1.217],.009,body,4);
    g.rod([s*.411,.804,-2.131],[s*.611,.876,-1.218],.005,IRON,4);
  }
  for(let s of sides) {
    g.rod([s*.811,.851,-1.196],[s*.633,1.403,-.519],.037,body,7,.044);
    g.quad([s*.817,.876,-1.112],[s*.834,.893,.135],[s*.676,1.395,.134],[s*.65,1.396,-.499],WHITE,11);
    g.quad([s*.834,.893,.135],[s*.793,.95,1.265],[s*.65,1.367,.713],[s*.676,1.395,.134],WHITE,11);
    g.quad([s*.793,.95,1.265],[s*.739,.941,1.609],[s*.622,1.397,.745],[s*.651,1.378,.714],body);
    g.rod([s*.676,1.379,.153],[s*.84,.903,.154],.047,NIGHT);
    g.rod([s*.637,1.397,-.48],[s*.663,1.39,.716],.032,body);
    g.rod([s*.812,.883,-1.164],[s*.855,.901,.154],.012,SILVER);
    g.rod([s*.855,.901,.154],[s*.801,.946,1.38],.013,SILVER);
    g.rod([s*.747,.96,1.591],[s*.623,1.372,.767],.038,body);
    g.rod([s*.812,.91,-.871],[s*.976,.917,-.834],.027,NIGHT);
    g.oval(s*.973,.946,-.838,.111,.055,.076,body,8,4);
    g.oval(s*.982,.95,-.793,.085,.042,.037,GLASS,8,4);
    for(let z of [-.99,.14,.978]) g.box(s*.9,.529,z,.015,.627,.012,IRON);
    for(let z of [-.028,.893])g.box(s*.906,.785,z,.028,.028,.155,SILVER);
    g.box(s*.891,.206,0,.042,.064,1.992,body);
    if(police) {
      g.box(s*.912,.599,.005,.018,.236,1.984,0x132d40);
      g.box(s*.912,.749,.005,.018,.047,1.996,0xe7b841);
      g.quad([s*.925,.485,s*.444],[s*.925,.485,-s*.444],[s*.925,.721,-s*.444],[s*.925,.721,s*.444],WHITE,5);
      g.rod([s*.711,1.002,1.83],[s*.712,1.631,2.042],.008,NIGHT,5);
    }
    // Lamps follow each break in the bumper instead of cutting through it.
    const head=[[.347,-2.282],[.665,-2.282],[.766,-2.254],[.864,-2.121],[.877,-2.012]];
    const tail=[[.326,2.286],[.671,2.286],[.795,2.263],[.883,2.14],[.903,2.016]];
    function wrap(strip,part,color,lo,hi,bias=0,first=0,last=4) {
      for(let k=first;k<last;k++){
        const [x,z]=strip[k],[u,v]=strip[k+1],d=Math.sign(z)*bias;
        part.quad([s*x,lo,z+d],[s*u,lo,v+d],[s*u,hi,v+d],[s*x,hi,z+d],color);
      }
    }
    wrap(head,g,NIGHT,.512,.703);
    wrap(head,lamps,0xfff4cb,.57,.658,.006,0,2);
    wrap(head,lamps,0xffe1a0,.53,.553,.006,0,3);
    wrap(head,lamps,AMBER,.563,.685,.008,2);
    wrap(tail,g,0x670b16,.584,.822);
    wrap(tail,brakes,WHITE,.711,.801,.005);
    wrap(tail,g,TAIL,.598,.634,.005);
    wrap(tail,g,CHROME,.643,.689,.007,0,1);
    wrap(tail,lamps,AMBER,.636,.682,.007,1,3);
    g.box(s*.612,.368,-2.273,.166,.074,.026,IRON);
    lamps.box(s*.616,.367,-2.29,.115,.037,.006,0xffe581);
    g.box(s*.636,.346,2.278,.16,.032,.017,TAIL);
    g.rod([s*.54,.226,2.147],[s*.54,.226,2.294],.056,SILVER,10);
    g.rod([s*.54,.226,2.294],[s*.54,.226,2.295],.041,NIGHT,10);
  }
  if(police) {
    g.box(0,1.497,0,1.014,.073,.254,NIGHT);
    g.box(0,1.568,0,.409,.078,.227,CHROME);
    for(let i=0;i<2;i++) flash[i].box(sides[i]*.339,1.576,0,.294,.113,.236,WHITE);
  } else {
    g.box(0,.963,2.132,1.588,.041,.128,body);
    for(let s of sides)g.box(s*.645,.929,2.123,.061,.052,.114,NIGHT);
  }
  g.box(0,.422,-2.266,.793,.373,.047,NIGHT);
  g.box(0,.216,-2.266,1.455,.074,.027,NIGHT);
  g.box(0,.216,2.274,1.473,.089,.029,NIGHT);
  g.box(0,.361,2.274,1.304,.013,.016,IRON);
  for(let i=0;i<4;i++)g.box(0,.517+i*.056,-2.295,.792+i*.031,.014,.014,SILVER);
  g.decal(0,.45,-2.307,.368,.163,1,-1);
  g.box(0,.629,2.277,.455,.219,.012,NIGHT);
  g.decal(0,.629,2.288,.398,.18,1);
  g.box(0,.769,2.281,.708,.024,.022,SILVER);
  brakes.box(0,.999,1.573,.382,.028,.019,WHITE);
}

function* auto(g,lamps,stop) {
  const body=g.hero?BODY:0x06844e, trim=0xfcca3e;
  wheel(g,0,.224,-1.081,.224,.132);
  for(let s of sides) wheel(g,s*.559,.224,.772,.224,.137);
  g.loft('y',[[0,.199,.109,.539,1.035],[0,.283,.101,.612,1.142],[0,.41,.137,.632,1.167],[0,.514,.138,.638,1.164]],body,16,.44);
  g.box(0,.553,.334,1.157,.243,1.802,NIGHT);
  g.loft('y',[[0,.504,.87,.609,.436],[0,.83,.891,.639,.426],[0,1.01,.9,.644,.409]],body,12,.36);
  g.loft('y',[[0,.431,-.883,.505,.238],[0,.741,-.951,.592,.276],[0,.975,-.954,.598,.236]],body,12,.56);
  if(g.hero){g.panes=new Parts();threeWheelerCab(g)} else {
  g.loft('y',[[0,.971,-.94,.597,.235],[0,1.521,-.836,.548,.194]],GLASS,12,.58);
  g.quad([.52,.989,-1.211],[-.52,.989,-1.211],[-.49,1.551,-1.059],[.49,1.551,-1.059],WHITE,11);
  }
  g.loft('y',[[0,1.004,.983,.634,.328],[0,1.557,.929,.65,.352],[0,1.754,.876,.602,.349]],RUBBER,12,.5);
  g.loft('y',[[0,1.515,.082,.655,1.243],[0,1.67,.096,.664,1.21],[0,1.784,.115,.604,1.121],[0,1.82,.116,.491,.881]],NIGHT,16,.47);
  g.loft('y',[[0,1.52,.082,.662,1.247],[0,1.557,.082,.669,1.245]],trim,16,.47);
  g.rod([0,.214,-1.081],[0,.642,-.867],.032,IRON);
  g.oval(0,.464,-1.093,.105,.054,.232,body);
  g.oval(0,.679,-1.19,.155,.152,.09,CHROME);
  lamps.oval(0,.68,-1.248,.121,.113,.053,0xfff2bd,8,4);
  g.box(0,.447,1.306,1.223,.095,.078,IRON);
  g.box(0,.974,1.31,1.18,.041,.022,trim);
  for(let k=0;k<5;k++)g.box(0,.465+k*.023,1.317,.629,.012,.013,NIGHT);
  g.decal(0,1.28,1.321,.839,.406,37);
  if(!g.hero)g.decal(0,.681,1.325,.338,.183,3);
  g.decal(0,.873,1.324,.7,.139,12);
  if(!g.hero)g.decal(0,.872,-1.227,.318,.156,3,-1);
  g.rod([-.28,.981,-1.22],[.252,1.218,-1.159],.013,NIGHT);
  yield
  autoDetails(g,lamps,stop)
  yield
  // Driver and rear seat.
  if(!g.hero){
  g.rod([0,.587,-.324],[0,1.072,-.371],.172,0x8fabb0,8);
  g.oval(0,1.211,-.396,.112,.143,.126,SKIN,8,5);
  g.oval(0,1.302,-.382,.117,.075,.125,NIGHT,8,4);
  } else {
    g.box(0,.616,-.306,.462,.092,.349,0x543326)
    g.box(0,.716,-.099,.441,.311,.091,0x4c3128)
    g.rod([0,.617,-.728],[0,.896,-.715],.018,IRON,8)
    g.panel('bar',()=>g.rod([-.302,.89,-.722],[.302,.89,-.722],.019,IRON,8))
  }
  g.box(0,.611,.514,1.119,.135,.414,0x523127);
  for(let s of sides) {
    if(!g.hero)g.rod([s*.131,1.011,-.387],[s*.238,.844,-.682],.045,SKIN);

    if(!g.hero)g.box(s*.659,.462,.772,.041,.054,.459,body);
    g.box(s*.607,.283,-.172,.116,.058,1.302,SILVER);
    g.rod([s*.604,.371,-.708],[s*.619,1.542,-.695],.03,body);
    g.rod([s*.607,.346,.081],[s*.63,1.541,.082],.036,body);
    g.rod([s*.483,.963,-1.211],[s*.459,1.539,-1.056],.029,body);
    g.rod([s*.601,.944,-.967],[s*.747,1.14,-.941],.015,IRON);
    g.oval(s*.753,1.156,-.946,.064,.085,.032,NIGHT,8,4);
    g.box(s*.624,.619,-.01,.041,.492,1.35,body);
    g.box(s*.65,.405,-.01,.015,.026,1.36,GOLD);
    g.box(s*.651,.607,.075,.019,.458,.023,NIGHT);
    g.quad([s*.651,.514,-.319+s*.308],[s*.651,.514,-.319-s*.308],[s*.651,.726,-.319-s*.308],[s*.651,.726,-.319+s*.308],WHITE,8);
    for(let z of [-.33,.373]){
      g.box(s*.643,.886,z,.031,.041,.68,trim);
      for(let i=0;i<7;i++) {
        g.rod([s*.648,.899,z-.3+i*.1],[s*.652,1.512,z-.3+i*.1],.007,IRON,4);
        g.box(s*.648,.925+i*.089,z,.012,.01,.685,IRON);
      }
    }
    stop.box(s*.469,.741,1.319,.116,.172,.049,WHITE);
    lamps.box(s*.469,.862,1.316,.114,.059,.049,AMBER);
    lamps.oval(s*.426,.771,-1.18,.072,.034,.028,AMBER,8,4);
  }
}

function pedalCab(g,stop) {
  const shell=g.hero?BODY:0xbd1a40;
  for(let s of sides)wheel(g,s*.554,.316,.669,.316,.052,'pedal');
  wheel(g,0,.316,-1.023,.316,.052,'pedal');
  g.rod([-.622,.316,.669],[.622,.316,.669],.032,SILVER);
  g.box(0,.591,.607,1.014,.086,1.164,shell);
  g.box(0,.694,.795,1.014,.152,.592,0x942239);
  g.box(0,.937,1.079,.994,.472,.113,0x174c56);
  g.box(0,.947,1.125,1.042,.683,.077,GOLD);
  g.decal(0,.959,1.169,.947,.531,9);
  g.decal(0,.642,1.199,.95,.147,10);
  g.box(0,1.314,1.184,.893,.223,.116,GOLD);
  g.decal(0,1.314,1.247,.861,.196,13);
  g.box(0,.439,1.024,.964,.24,.087,0x11837c);
  g.decal(0,.455,1.072,.729,.169,10);
  for(let s of sides) {
    g.bar([[s*.048,.31,-1.023],[s*.04,.82,-.742],[s*.036,1.052,-.812],[s*.324,1.036,-.77]],.019,SILVER);
    g.bar([[s*.038,.824,-.76],[s*.05,.284,-.243],[s*.384,.428,.369],[s*.461,.319,.67]],.023,0x0e7462);
    g.rod([s*.548,.323,.672],[s*.482,.582,.67],.022,IRON);
    g.rod([s*.554,.369,.669],[s*.557,.697,.653],.009,SILVER);
    g.rod([s*.558,.318,.668],[s*.548,.52,1.021],.009,SILVER);
    g.loft('z',[[s*.55,.482,.336,.054,.013],[s*.55,.636,.507,.062,.023],[s*.55,.663,.663,.061,.022],[s*.55,.614,.865,.062,.018],[s*.55,.455,1.025,.056,.021]],0xe84b23,8);
    stop.box(s*.417,.406,1.076,.092,.107,.019,WHITE);
    g.bar([[s*.536,.591,.103],[s*.536,.906,.096],[s*.522,.923,1.094]],.019,SILVER);
    g.quad([s*.537,.612,.128],[s*.537,.612,1.121],[s*.537,.878,1.075],[s*.537,.878,.119],WHITE,10);
    g.rod([s*.515,.974,.991],[s*.415,1.562,.381],.014,SILVER);
  }
  carvedCab(g,stop,shell)
  if(g.hero){
    g.rod([0,.229,-.224],[0,.875,-.111],.024,SILVER)
    g.oval(0,.856,-.126,.142,.036,.151,NIGHT)
    g.pedals=[]
    for(let s of sides){
      const first=g.pos.length/3,a=[s*.141,.281+s*.127,-.223]
      g.rod([0,.276,-.222],a,.012,SILVER,8)
      g.box(a[0],a[1],a[2],.116,.021,.093,NIGHT)
      g.pedals.push({s,first,end:g.pos.length/3})
    }
    return
  }
  // Pedaler in a striped vest and printed lungi.
  g.rod([0,.229,-.224],[0,.875,-.111],.024,SILVER);
  g.oval(0,.856,-.126,.142,.036,.151,NIGHT);
  g.loft('y',[[0,.626,-.278,.171,.204],[0,.791,-.229,.18,.25],[0,.953,-.154,.146,.131]],0x136275,10);
  for(let j=0;j<3;j++)g.loft('y',[[0,.657+j*.036,-.268,.183,.22],[0,.666+j*.036,-.268,.183,.22]],0xe0af3a,10);
  g.rod([0,.914,-.155],[0,1.346,-.321],.141,0xe38133,10,.183);
  for(let j=0;j<6;j++)g.rod([0,.959+j*.06,-.17-j*.023],[0,.98+j*.06,-.178-j*.023],.151+j*.006,0x922731,10);
  g.rod([0,1.322,-.32],[0,1.485,-.411],.075,SKIN);
  g.oval(0,1.555,-.416,.104,.135,.117,SKIN);
  g.oval(0,1.634,-.408,.109,.076,.127,NIGHT);
  g.rod([0,1.58,-.532],[0,1.537,-.551],.01,SKIN,6,.018);
  g.rod([-.036,1.509,-.531],[.036,1.509,-.531],.007,NIGHT);
  for(let s of sides) {
    g.oval(s*.037,1.565,-.523,.018,.006,.005,NIGHT,6,4);
    g.oval(s*.101,1.543,-.403,.016,.027,.017,SKIN,6,4);
  }
  g.rod([0,1.598,-.416],[0,1.637,-.407],.124,0xbf3927,12);
  for(let s of sides) {
    g.rod([s*.121,1.331,-.319],[s*.241,1.127,-.448],.076,0xe38133,8,.056);
    g.rod([s*.241,1.127,-.448],[s*.293,1.038,-.768],.044,SKIN,7,.028);
    g.oval(s*.297,1.036,-.77,.042,.041,.05,SKIN,8,4);
    if(!g.pedals)g.pedals=[];
    const first=g.pos.length/3;
    const a=[s*.141,.281+s*.127,-.223];
    g.rod([s*.116,.743,-.406],a,.056,SKIN,7,.037);
    g.rod([0,.276,-.222],a,.011,SILVER);
    g.oval(a[0],a[1],a[2],.044,.036,.101,NIGHT,8,4);
    g.pedals.push({s,first,end:g.pos.length/3});
  }
}

const runningLamps=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,toneMapped:false});
const redLamp=new THREE.MeshBasicMaterial({color:0xc51b21,side:THREE.DoubleSide,toneMapped:false});
const brakeLamp=new THREE.MeshBasicMaterial({color:0xff4934,side:THREE.DoubleSide,toneMapped:false});
const flashLamp=[0xff2536,0x308aff].map(color=>new THREE.MeshBasicMaterial({color,toneMapped:false}));
// Blend shapes let every rickshaw pedal at its own pace while keeping its
// frame, driver, canopy and pedals in a single batch.
function motion(geometry,...channels) {
  geometry.morphTargetsRelative=true;
  geometry.morphAttributes.position=channels.map(data=>new THREE.BufferAttribute(data,3));
  return geometry;
}
function crank(geo,parts) {
  const positions=geo.attributes.position.array;
  const y=new Float32Array(positions.length), z=new Float32Array(positions.length);
  for(const {first,end,s} of parts) for(let i=first;i<end;i++){
    const moving=Math.abs(positions[3*i])>.065 && positions[3*i+1]<.6;
    if(moving) {
      y[3*i+1]=.127*s;
      z[3*i+2]=.127*s;
    }
  }
  return motion(geo,y,z);
}
const driverCache = new Map();
function personAtWheel(id){
  if(!driverCache.has(id)&&!rush('driver '+id))complete(wheelShape(id))
  return driverCache.get(id)
}
function* wheelShape(id){
  const g=new Parts()
  cabinDriver(g,id)
  yield
  driverCache.set(id,yield* g.assemble())
}
const riderCache = new Map();
function pilot(type,hero) {
  const key='rider-'+type+'-'+hero;
  if(!riderCache.has(key)&&!rush('rider '+key))complete(pilotShape(key,type,hero));
  return riderCache.get(key);
}
function* pilotShape(key,type,hero) {
  const g=new Parts(hero);
  if(hero)yield* buildRider(g,type);else rider(g,type);
  yield;
  const geo=yield* shadeModel(key,yield* g.assemble(),2.4);
  yield;
  const positions=geo.attributes.position.array,tuck=new Float32Array(positions.length);
  for(let i=0;i<positions.length;i+=3){
    const weight=THREE.MathUtils.smoothstep(positions[i+1],1.02,1.39);
    tuck[i+1]=weight*(positions[i+2]-.147)*.18;
    tuck[i+2]=-weight*(positions[i+1]-1.028)*.18;
  }
  if(hero){
    yield;
    const planted=new Float32Array(positions.length)
    for(let i=g.bootStart;i<g.bootEnd;i+=3){
      planted.set(g.plantOffset(i),i)
    }
    // Recompute the resting and tucked poses so specular highlights follow
    // the rider's knees, seams and helmet through the transition.
    const normals=[]
    for(const offset of [tuck,planted]){
      yield;
      const shape=new THREE.BufferGeometry()
      shape.setAttribute('position',new THREE.BufferAttribute(positions.map((x,i)=>x+offset[i]),3))
      shape.setIndex(geo.index)
      vertexNormals(shape)
      const difference=shape.attributes.normal.array
      for(let i=0;i<difference.length;i++)difference[i]-=geo.attributes.normal.array[i]
      normals.push(shape.attributes.normal)
    }
    geo.morphAttributes.normal=normals
    riderCache.set(key,motion(geo,tuck,planted))
  } else riderCache.set(key,motion(geo,tuck));
}

const drivers={rickshaw:6,cng:10}
// A two-link inverse kinematics solve pins the pedaler's shoes to the crank.
// Bone names come from the same anatomical rig as the on-foot cast.
function seatedDriver(sprung,pedal) {
  let actor,limbs,phase=0,current=-1
  function pose(angle){
    phase=angle
    for(const {s,leg,knee,foot} of limbs){
      const y=pedal?.281+.127*s*Math.cos(phase):.395
      const z=pedal?-.223-.127*s*Math.sin(phase):-.737
      const forward=(pedal?-.113:-.339)-z-.055
      const down=(pedal?.935:.685)-y-.093
      const a=.404,b=.372
      const bend=Math.acos(THREE.MathUtils.clamp((forward*forward+down*down-a*a-b*b)/(2*a*b),-.999,.999))
      const upper=Math.atan2(forward,down)+Math.atan2(b*Math.sin(bend),a+b*Math.cos(bend))
      leg.rotation.set(upper,0,.057*s)
      knee.rotation.set(-bend,0,0)
      foot.rotation.set(bend-upper,s*-.027,0)
    }
  }
  function change(id){
    if(id===current)return
    current=id
    const visible=actor?.visible??true
    releaseSeat(actor)
    actor=createWalker(id)
    actor.name='Driver '+(crew[id]??'service')
    actor.visible=visible
    sprung.add(actor)
    const mesh=actor.children[0]
    mesh.scale.setScalar(.982)
    const bone=name=>mesh.skeleton.getBoneByName(name)
    actor.position.set(0,pedal?.062:-.151,pedal?-.113:-.339)
    bone('pelvis').rotation.set(0,0,0)
    bone('pelvis').position.set(0,.91,0)
    bone('chest').rotation.set(pedal?-.493:-.161,0,0)
    bone('head').rotation.set(pedal?.348:.11,0,0)
    limbs=sides.map(s=>{
      const key=s>0?'right':'left'
      bone(key+'UpperArm').rotation.set(pedal?.982:.834,s*.025,s*.136)
      bone(key+'Forearm').rotation.set(.747,0,0)
      bone(key+'Hand').rotation.set(pedal?-.192:.1,-s*.079,0)
      return {s,leg:bone(key+'Thigh'),knee:bone(key+'Shin'),foot:bone(key+'Foot')}
    })
    pose(phase)
  }
  change(drivers[pedal?'rickshaw':'cng'])
  return {change,pose,show(on){actor.visible=on},dress(source){borrowLook(actor,source)}}
}

let openCabin
function inserts(){
  if(!openCabin){
    const g=new Parts()
    lowerCabin(g)
    openCabin=g.finish()
  }
  return openCabin
}

const crew=['rafi','nila','babu'],hats=new Map()
// Hip position and sitting scale for each type of hired ride. The player
// keeps their on-foot face and clothing, with the original driver in front.
const fareSeats={
  bus:[-.912,1.512,-2.872,.934],bike:[0,1.006,.542,.955],rickshaw:[-.09,.913,.741,.982],
  cng:[-.223,.753,.317,.898],sedan:[-.374,.658,-.236,.816]
}
function addHelmet(actor,id,surface,pillion){
  if(!hats.has(id)){
    const g=new Parts()
    helmet(g,crew[id])
    hats.set(id,g.finish().translate(0,-1.527,.207))
  }
  const shell=new THREE.Mesh(hats.get(id),surface)
  shell.name=pillion?'Pillion helmet':'Rider helmet'
  shell.scale.setScalar(1.045)
  shell.castShadow=shell.receiveShadow=true
  actor.getObjectByName('head').add(shell)
}

export function seatedFare(type,id,surface,source){
  const [x,y,z,scale]=fareSeats[type],bike=type==='bike'
  const actor=createWalker(id),mesh=actor.children[0]
  const bone=name=>mesh.skeleton.getBoneByName(name)
  actor.name='Passenger '+crew[id]
  mesh.scale.setScalar(scale)
  actor.position.set(x,y-.91*scale,z)
  const chest=bone('chest'),head=bone('head')
  if(bike)addHelmet(actor,id,surface,true)
  for(const s of sides){
    const key=s>0?'right':'left'
    const thigh=bike?1.13:type==='rickshaw'?1.93:type==='sedan'?1.826:1.546
    const shin=bike?-.604:type==='rickshaw'?.685:type==='sedan'?.677:-.126
    bone(key+'Thigh').rotation.set(thigh,0,(bike?.381:.066)*s,'ZXY')
    bone(key+'Shin').rotation.x=shin-thigh
    bone(key+'Foot').rotation.x=-shin+(bike?-.28:0)
    bone(key+'UpperArm').rotation.set(bike?.378:.093,.035*s,-.049*s)
    bone(key+'Forearm').rotation.set(bike?.766:.989,.289*s,.026*s)
    bone(key+'Hand').rotation.set(-.06,.328*s,-.068*s)
    bone(key+'Knuckles').rotation.z=-s*.37
    bone(key+'Fingers').rotation.z=-s*.46
  }
  actor.userData.id=id
  actor.userData.ride=(time,speed)=>{
    borrowLook(actor,source,bike)
    const tip=(bike?-.232:-.033)+.014*Math.sin(time*2.41)
    chest.rotation.set(tip,0,Math.sin(time*3.2)*.0011*speed)
    head.rotation.set(-tip*.81+.02*Math.sin(time*4.7),.161*Math.sin(time*1.43),.028*Math.sin(time*1.17))
  }
  actor.userData.ride(0,0)
  return actor
}

function* assembly(key,type,body,hero) {
  const bike=type==='bike',police=type==='police',van=type==='ambulance';
  const g=new Parts(hero), headlights=new Parts(),brake=new Parts(), wheels=[], flash=[];
  let fork,bar;
  if(hero&&!bike)g.wheels=wheels;
  if(bike&&hero)({fork,bar}=yield* sportBike(g,headlights,brake,wheels));
  else if(bike) motorcycle(g,headlights,brake,body,wheels);
  else if(type==='cng') yield* auto(g,headlights,brake);
  else if(type==='bus') yield* busShell(g,headlights,brake,wheel);
  else if(van){
    flash.push(new Parts(),new Parts());
    if(hero)g.panes=new Parts();
    yield* ambulance(g,headlights,brake,body,flash,wheel)
    if(hero)steeringWheel(g,.472,1.308,-1.727,.172,-.406)
  }
  else if(type==='rickshaw') pedalCab(g,brake);
  else {
    if(police) flash.push(new Parts(),new Parts());
    if(hero){g.panes=new Parts();yield* sportsSedan(g,headlights,brake,body,police,flash,wheel)}else saloon(g,headlights,brake,body,police,flash);
  }
  yield;
  const shape=yield* shadeModel(type+'-'+hero,yield* g.assemble(),type==='bus'?11:van?6.3:type==='sedan'||police?5.4:3.6);
  yield;
  const frame=g.pedals?crank(shape,g.pedals):shape,lights=headlights.pos.length?headlights.finish():null;
  yield;
  library.set(key,{
    body:frame,lights,
    rear:brake.finish(),windows:g.panes?.finish(),wheels,fork,bar,flash:flash.map(f=>f.finish())
  });
}
const paintKey=(type,color,hero)=>type+'-'+(type==='bike'||type==='sedan'||type==='bus'?hero||type==='bus'?BODY:color:0)+'-'+hero;
// Everything of a detailed traffic vehicle that all of its kind share. True
// once creating one is quick, or when nothing would advance the work.
export function prepareVehicle(type,urgent=false){
  if(type==='cycle'||!underway())return true;
  const key=paintKey(type,0,true),rider=type==='bike'&&'rider-rafi-true';
  const crew=type==='bus'?3:type==='rickshaw'||type==='cng'||rider?null:0;
  if(!library.has(key))ahead('vehicle '+key,()=>assembly(key,type,type==='police'?0x20556e:BODY,true),urgent);
  else if(rider&&!riderCache.has(rider))ahead('rider '+rider,()=>pilotShape(rider,'rafi',true),urgent);
  else if(crew!==null&&!driverCache.has(crew))ahead('driver '+crew,()=>wheelShape(crew),urgent);
  else return !(type in drivers)||prepareBody(drivers[type],urgent);
  return false;
}

/** Local origin is the ground at the vehicle's center. Forward is -Z. */
export function createVehicle(type,color,hero=false) {
  if(type==='cycle')return createCycleVehicle(Parts,heroMaterial(vehicleMaterial(),color??0x10ab77))
  color??=type==='cng'?0x07814c:type==='rickshaw'?0xc8233f:0xc92327;
  const group=new THREE.Group();
  group.name='Dhaka '+type;
  const bike=type==='bike',police=type==='police',van=type==='ambulance';
  const body=police?0x20556e:hero||type==='bus'?BODY:color;
  const key=paintKey(type,color,hero);
  if(!library.has(key)&&!rush('vehicle '+key))complete(assembly(key,type,body,hero));
  const geo=library.get(key);
  const sprung=hero?new THREE.Group():group;
  if(hero)group.add(sprung);
  function mesh(geometry,material,shadow=false,parent=sprung) {
    const m=new THREE.Mesh(geometry,material);
    m.castShadow=m.receiveShadow=shadow;
    parent.add(m);return m;
  }
  const surface=hero||type==='bus'?heroMaterial(vehicleMaterial(),color):vehicleMaterial();
  const chassis=mesh(geo.body,surface,true);
  const lamps=geo.lights?mesh(geo.lights,runningLamps):null;
  const stop=mesh(geo.rear,redLamp);
  const beacons=geo.flash.map((geom,i)=>mesh(geom,flashLamp[i]));
  const wheels=geo.wheels.map(({x=0,y,z,r,geom})=>{
    const m=mesh(geom,surface,true,group);
    m.rotation.order='YXZ';m.position.set(x,y,z);return {m,r,front:z<0};
  });
  const fork=geo.fork?mesh(geo.fork,surface,true,group):null;
  const bar=geo.bar?mesh(geo.bar,surface,true):null
  if(bar){bar.name='Handlebars';bar.position.z=stem}
  if(hero||type==='bus'){
    let tone=color,dirt=0
    function refinish(){
      const finish=heroMaterial(vehicleMaterial(),tone,dirt)
      for(const part of [chassis,bar,fork,...wheels.map(w=>w.m)])if(part)part.material=finish
    }
    group.userData.setPaint=value=>{tone=value;refinish()}
    group.userData.setDirt=amount=>{
      const level=Math.round(8*THREE.MathUtils.clamp(amount,0,1))
      if(dirt!==level){dirt=level;refinish()}
    }
  }
  const driver=hero&&(type==='rickshaw'||type==='cng')?seatedDriver(sprung,type==='rickshaw'):null;
  const glass=geo.windows?mesh(geo.windows,cabinGlass(vehicleMaterial())):null
  const wheelman=geo.windows&&type!=='cng'?mesh(personAtWheel(type==='bus'?3:0),surface):null
  if(wheelman&&type==='bus'){wheelman.scale.setScalar(1.18);wheelman.position.set(.107,.397,-3.702)}
  if(van){
    sprung.add(vanMarkings())
    if(wheelman){wheelman.scale.setScalar(1.15);wheelman.position.set(.026,.214,-1.134)}
  }
  const passenger=bike?mesh(pilot('rafi',hero),surface,true):null;
  let lastTime=null,phase=0,travel=0,turn=0,dip=0;
  let rider=true,inside=false,hired=false,persona=0,fare,source,player
  function occupant(){
    const show=rider&&(!inside||hired)
    if(wheelman)wheelman.visible=show&&(!player||hired)
    if(passenger)passenger.visible=show&&(!player||hired)
    if(player)player.visible=show&&!hired
    driver?.show(show)
    if(fare)fare.visible=rider&&hired&&!inside
  }
  function assignSeats(){
    if(driver){
      driver.change(hired?(type==='rickshaw'?6:10):persona)
      if(source&&!hired)driver.dress(source)
    }
    if(source&&!driver&&!hired){
      if(!player){
        player=createWalker(persona)
        player.name='Driver '+crew[persona]
        if(bike)addHelmet(player,persona,chassis.material,false)
        player.userData.ride=driverPose(player,type)
        sprung.add(player)
      }
      borrowLook(player,source,bike)
    }else{
      if(wheelman)wheelman.geometry=personAtWheel(hired?3:persona)
      if(passenger)passenger.geometry=pilot(hired?'cholo':crew[persona],hero)
    }
    if(hired&&fare?.userData.id!==persona){
      releaseSeat(fare)
      fare=seatedFare(type,persona,chassis.material,source)
      sprung.add(fare)
    }
    occupant()
  }
  group.userData.setRider=shown=>{rider=!!shown;occupant()}
  if(hero&&(type==='sedan'||police)){
    const car={type,obj:group,l:4.55}
    group.userData.setEntryDoor=(side,fraction)=>setEntryDoor(car,side,fraction)
  }
  if(hero&&bike)group.userData.tipBike=(side,fraction)=>{
    const f=Number.isFinite(fraction)?THREE.MathUtils.clamp(fraction,0,1):0
    const a=1.265*f
    group.rotation.z=(side<0?1:-1)*a
    // The ground contact transfers from the tyre to a handlebar end.
    group.position.y=Math.max(.084*Math.sin(a),.41*Math.sin(a)-.966*Math.cos(a))
  }
  if(hero)group.userData.motor={sprung,chassis,glass,lamps,stop,fork,inserts,
    setInside(on,asPassenger){
      const hire=!!asPassenger&&!!fareSeats[type]
      if(hire!==hired){hired=hire;inside=on;assignSeats()}
      else if(inside!==on){inside=on;occupant()}
    }}
  // Ambient traffic continues to use its batched models. Only the occupied
  // vehicle borrows the player's look and owns an extra animated skeleton.
  function releaseOccupant(){
    releaseSeat(player);releaseSeat(fare)
    player=fare=source=null
    if(driver)driver.change(type==='rickshaw'?6:10)
  }
  if(hero)group.userData.releaseOccupant=releaseOccupant
  group.userData.setPersona=(name,wearer)=>{
    const next=Math.max(0,crew.indexOf(typeof name==='number'?crew[name]:String(name).toLowerCase()))
    if(persona!==next||source!==wearer)releaseOccupant()
    persona=next
    source=hero?wearer:null
    assignSeats()
  };
  const moveDoors=type==='bus'?installBus(group.userData,sprung,chassis,hero):null
  group.userData.animate=(speed=0,time=0,brake=false,steer=0,compression=0)=>{
    if(fare?.visible)fare.userData.ride(time,speed)
    stop.material=brake?brakeLamp:redLamp;
    if(police||van) for(let i=0;i<2;i++)beacons[i].material=(!group.parent?.userData.routine&&(!van||wheelman?.visible)&&(Math.floor(time*7)&1)===i)?flashLamp[i]:surface;
    const dt=lastTime==null?0:Math.max(0,Math.min(.1,time-lastTime));lastTime=time;
    moveDoors?.(dt,time,speed,steer)
    if(hero){
      travel+=speed*dt;
      const load=THREE.MathUtils.clamp(compression,-.4,1)
      const brakeForce=brake?THREE.MathUtils.clamp(Math.abs(speed)*.14,0,1):0
      const spin=THREE.MathUtils.clamp(Math.abs(speed)/5,0,1)
      turn+=(-THREE.MathUtils.clamp(steer,-1,1)*(.405-.275*spin)-turn)*(1-Math.exp(-dt*14))
      dip+=(load*.04+brakeForce*.022-dip)*(1-Math.exp(-dt*11))
      for(const {m,r,front} of wheels){
        m.rotation.x=-travel/r
        if(front)m.rotation.y=turn
      }
      if(fork){
        fork.rotation.y=turn
        fork.position.set(.708*Math.sin(turn),0,.708*(Math.cos(turn)-1))
        bar.rotation.y=turn
      }
      sprung.position.y=-dip+(.0037*Math.sin(travel*2.5)+.002*Math.sin(travel*6.9))*spin
      sprung.rotation.x=-dip*(bike?1.14:.48)
      sprung.rotation.z=bike?0:turn*spin*.1
    }
    if(type==='rickshaw') {
      phase+=speed*dt*1.46;driver?.pose(phase);
      chassis.morphTargetInfluences[0]=Math.cos(phase)-1;
      chassis.morphTargetInfluences[1]=-Math.sin(phase);
    }
    if(player?.visible){
      borrowLook(player,source,bike)
      player.userData.ride(time,speed,turn,brake,dt)
    }
    if(driver&&source&&!hired)driver.dress(source)
    if(passenger?.visible) {
      const target=THREE.MathUtils.smoothstep(speed,3,24);
      passenger.morphTargetInfluences[0]+=(target-passenger.morphTargetInfluences[0])*(1-Math.exp(-dt*4));

      if(hero){
        const plant=1-THREE.MathUtils.smoothstep(Math.abs(speed),.31,3.5)
        passenger.morphTargetInfluences[1]+=(plant-passenger.morphTargetInfluences[1])*(dt===0?1:1-Math.exp(-dt*11))
      }
      passenger.rotation.z=turn*.046;
      passenger.position.y=Math.sin(time*3.2)*.003+Math.sin(time*27)*Math.min(Math.abs(speed)*.00018,.002);
    }
  };
  return group;
}
