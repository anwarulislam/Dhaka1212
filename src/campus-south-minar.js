// What comes and goes at the Central Shaheed Minar: the red cloth in the steel
// ring, the painted floor, the flowers of 21 February, and the shoes of those
// who are up at the altar. The building itself is in landmark-du-south.js.
//
// Paint and flowers follow photographs of 2011, 2013, 2017, 2020 and 2023.
// The patterns are drawn here and copy none of them.
import * as T from 'three'
import {createPen,disposeMesh} from './campus-pen.js'
import {plainPaint} from './old-lane-craft.js'
import {Batch} from './streetlife-geometry.js'
import {rng} from './rng.js'
import {minar,minarFloor,shoes} from './campus-south-plan.js'

const {PI,cos,floor,max,min,sin,sqrt}=Math,TAU=PI*2
// Round patterns of আলপনা: petals, leaves, dots and waves in rings.
function paintRing(size,white){
  const page=document.createElement('canvas');page.width=page.height=size
  const c=page.getContext('2d'),h=size/2,R=h*.98,ink=white?['#f3efe6','#f3efe6','#f3efe6','#f3efe6']:['#fbf6ea','#f2b233','#d63a2f','#2f8f6b']
  c.translate(h,h);c.lineCap='round'
  const each=(n,fn,turn=0)=>{for(let i=0;i<n;i++){c.save();c.rotate((i+turn)*TAU/n);fn(i);c.restore()}}
  const petal=(r,l,w,fill)=>{c.beginPath();c.moveTo(0,-r);c.bezierCurveTo(w,-r-l*.3,w*.8,-r-l*.8,0,-r-l);c.bezierCurveTo(-w*.8,-r-l*.8,-w,-r-l*.3,0,-r);c.fillStyle=fill;c.fill()}
  const hoop=(r,w,col)=>{c.beginPath();c.arc(0,0,r,0,TAU);c.lineWidth=w;c.strokeStyle=col;c.stroke()}
  const dot=(r,q,col)=>{c.beginPath();c.arc(0,-r,q,0,TAU);c.fillStyle=col;c.fill()}
  // The middle: a flower with many leaves.
  each(16,()=>petal(R*.05,R*.2,R*.045,ink[0]));each(8,()=>petal(R*.03,R*.13,R*.045,ink[2]),.5);c.beginPath();c.arc(0,0,R*.05,0,TAU);c.fillStyle=ink[1];c.fill()
  hoop(R*.29,R*.012,ink[0]);each(36,()=>dot(R*.32,R*.009,ink[1]));hoop(R*.35,R*.02,ink[2])
  // Twining leaves.
  each(12,i=>{petal(R*.39,R*.18,R*.06,ink[i%2?3:0]);petal(R*.42,R*.11,R*.03,ink[i%2?0:2]);for(const s of [-1,1]){c.save();c.translate(0,-R*.43);c.rotate(s*.95);petal(0,R*.11,R*.028,ink[0]);c.restore()}})
  hoop(R*.61,R*.014,ink[1]);hoop(R*.635,R*.007,ink[0])
  c.beginPath();for(let i=0;i<=360;i++){const a=i*PI/180,r=R*(.7+.035*sin(a*24));c[i?'lineTo':'moveTo'](r*cos(a),r*sin(a))}c.lineWidth=R*.02;c.strokeStyle=ink[0];c.stroke()
  each(24,i=>{dot(R*(i%2?.665:.735),R*.017,ink[i%2?2:1])},.25);hoop(R*.775,R*.01,ink[3])
  // The outer ring: broad lotus leaves, each with a smaller one in it.
  each(28,i=>{petal(R*.79,R*.18,R*.085,ink[0]);petal(R*.81,R*.12,R*.05,ink[i%2?2:3]);petal(R*.82,R*.07,R*.022,ink[1])});each(28,()=>dot(R*.955,R*.012,ink[1]),.5);hoop(R*.985,R*.012,ink[0])
  // Thousands of feet have been here.
  c.globalCompositeOperation='destination-out'
  const dice=rng(white?3:9);for(let i=0;i<(white?520:70);i++){const a=dice()*TAU,r=R*sqrt(dice());c.globalAlpha=.25+.5*dice();c.beginPath();c.ellipse(r*cos(a),r*sin(a),size*(.004+.016*dice()),size*(.003+.008*dice()),dice()*PI,0,TAU);c.fill()}
  const map=new T.CanvasTexture(page);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  return map
}
function words(){
  const page=document.createElement('canvas');page.width=1024;page.height=208
  const c=page.getContext('2d');c.fillStyle='#17171a';c.fillRect(0,0,1024,208);c.strokeStyle='#c8202a';c.lineWidth=10;c.strokeRect(9,9,1006,190)
  c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.font='700 118px "Noto Sans Bengali Variable","Noto Sans Bengali",sans-serif';c.fillText('অমর একুশে',512,112)
  const map=new T.CanvasTexture(page);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map
}
function sandals(){
  const b=new Batch()
  for(const x of [-.062,.062]){
    b.loft(x,0,0,[[0,.043,.125],[.02,.045,.128],[.021,0,0]],0xffffff,8)
    b.tube([x-.04,.02,.0],[x,.055,-.045],.008,0x777777,4);b.tube([x+.04,.02,.0],[x,.055,-.045],.008,0x777777,4);b.tube([x,.055,-.045],[x,.022,-.095],.007,0x777777,4)
  }
  return b.geometry()
}
function wreath(few){
  const b=new Batch(),n=few?12:22
  for(let i=0;i<n;i++){const a=i*TAU/n;for(const [r,q,c] of [[.36,.055,0x3f6e33],[.42,.06,i%2?0xf0881c:0xf2b526],[.3,.05,i%3?0xd5303a:0xf6f0e2]])b.oval(r*cos(a),.52+r*sin(a),0,q,q,.045,c,5)}
  for(const s of [-1,1])b.tube([s*.26,0,.1],[s*.05,.95,-.05],.012,0xa9844c,4);b.tube([0,0,-.34],[0,.9,-.06],.012,0xa9844c,4)
  return b.geometry()
}

// Light of the flood lamps on the floor: no real lamp, a soft pool that makes
// what is under it brighter and keeps its colour. Black does nothing.
function pool(){
  const page=document.createElement('canvas');page.width=page.height=128
  const c=page.getContext('2d'),fade=c.createRadialGradient(64,64,4,64,64,64)
  for(const [at,k] of [[0,.85],[.35,.55],[.7,.17],[1,0]])fade.addColorStop(at,'rgba(255,238,206,'+k+')')
  c.fillStyle='#000';c.fillRect(0,0,128,128);c.fillStyle=fade;c.fillRect(0,0,128,128)
  const map=new T.CanvasTexture(page);map.colorSpace=T.SRGBColorSpace;return map
}

export function createMinar(g,scene,site){
  const node=new T.Group(),floors=[],m4=new T.Matrix4(),q=new T.Quaternion(),up=new T.Vector3(0,1,0),at=new T.Vector3(),scale=new T.Vector3(1,1,1),tone=new T.Color()
  const world=(u,v)=>{const p=site.world([u,v]);return [p.x,p.z]}
  let disc=null,paper=null,pair=null,offering=null,key='',flowers='',built=false,few=false,pen=null,flood=null
  node.name='Shaheed Minar'
  node.position.set(site.x,0,site.z);node.rotation.y=site.yaw
  function* wake(){
    few=g.settings?.quality==='Performance'
    // Marble that leans is drawn once more here, in the light of the facades.
    pen=createPen('shell')
    const {v,bend,high,lean}=minar.frames,y=minar.plinth.y,marble=0xf7f1ee,l=lean/(high-bend)
    for(const x of [-3.2,0,3.2])pen.beam(x,y+bend-.12,v-.12*l,x,y+high-.02,v+lean-.02*l,.79,marble,'plain',.745)
    pen.box(0,y+high-.55,v+lean-.03,7.2,.6,.93,marble,'plain')
    yield* pen.meshes(node,new T.Sphere(new T.Vector3(0,8,-20),24))
    const cloth=new T.CircleGeometry(minar.disc.r-.05,few?28:56),p=cloth.attributes.position,c=new Float32Array(p.count*3)
    // Eight panels of cloth sewn together, a little slack in between.
    for(let i=0;i<p.count;i++){const a=Math.atan2(p.getY(i),p.getX(i)),r=Math.hypot(p.getX(i),p.getY(i))/minar.disc.r;p.setZ(i,.07*r*sin(a*8));const k=.9+.1*sin(a*8+1);c.set([k,k,k],i*3)}
    cloth.setAttribute('color',new T.BufferAttribute(c,3));cloth.computeVertexNormals()
    disc=new T.Mesh(cloth,new T.MeshStandardMaterial({color:0xc01824,roughness:.92,side:T.DoubleSide,vertexColors:true,emissive:0x3a0508}))
    disc.name='Red sun';disc.position.set(0,y+minar.disc.y,v+minar.disc.v+.05);disc.castShadow=!few;disc.visible=false;node.add(disc)
    yield
    pair=new T.InstancedMesh(sandals(),plainPaint(),shoes.most);pair.name='Shoes';pair.count=0;pair.receiveShadow=true;pair.frustumCulled=false
    const colours=[0x3a2a22,0x8a5a34,0x1f1f24,0x9c2f3f,0x3f5f7a,0xc9a06a,0x4a3a30,0x6e2f2a,0x2f3a34,0xb58a5a]
    for(let i=0;i<shoes.most;i++){
      const turn=PI+.12*sin(i*5.3)
      pair.setMatrixAt(i,m4.compose(at.set(shoes.u-i*shoes.gap+.02*sin(i*3),.022,shoes.v+.03*sin(i*7)),q.setFromAxisAngle(up,turn),scale.setScalar(.92+.1*((i*3)%4)/3)));pair.setColorAt(i,tone.setHex(colours[i]))
    }
    scale.setScalar(1);node.add(pair)
    flood=new T.Group();flood.name='Flood light';flood.visible=false
    const heads=new T.InstancedMesh(new T.PlaneGeometry(.42,.32),new T.MeshBasicMaterial({color:0xfff2d0,side:T.DoubleSide}),12),{masts}=minar;let n=0
    for(const s of [-1,1])for(const x of [-.62,0,.62])for(const h of [11.1,11.7]){
      const t=s*masts.turn,z=-.285;heads.setMatrixAt(n++,m4.compose(at.set(s*masts.u+cos(t)*x+sin(t)*z,h,masts.v-sin(t)*x+cos(t)*z),q.setFromAxisAngle(up,t),scale))
    }
    heads.frustumCulled=false;flood.add(heads)
    const light=new T.MeshBasicMaterial({map:pool(),transparent:true,blending:T.CustomBlending,blendSrc:T.DstColorFactor,blendDst:T.OneFactor,depthWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6})
    // One round pool over three floors: plinth, altar and terrace.
    for(const [from,to,half] of [[minar.plinth.from-.02,minar.plinth.to,minar.plinth.half],[-9.52,minar.plinth.from+.02,20],[.45,-7.18,20]]){
      const v=(from+to)/2,plane=new T.PlaneGeometry(half*2,from-to).rotateX(-PI/2),{position:p,uv}=plane.attributes
      for(let i=0;i<p.count;i++)uv.setXY(i,.5+p.getX(i)/42,.5+(p.getZ(i)+v+15)/38)
      const m=new T.Mesh(plane,light);m.position.set(0,minarFloor(0,v)+.03,v);m.renderOrder=2;flood.add(m)
    }
    node.add(flood);built=true
  }
  // Paint: five rings. The big one is made anew, the others keep to white.
  function floorPaint(day){
    const now=[day.painting,day.paint.toFixed(2)].join()
    if(now===key)return
    key=now
    paper??=[paintRing(few?512:1024,false),paintRing(few?256:512,true)]
    for(const m of floors.splice(0)){m.geometry.dispose();m.material.dispose();m.removeFromParent()}
    const fresh=day.paint>.44
    for(const [i,[u,v,r]] of minar.alpana.entries()){
      const share=i===0&&day.painting?day.paint:1
      const put=(map,opacity,part,lift)=>{
        const m=new T.Mesh(new T.CircleGeometry(r,few?24:48,0,TAU*part).rotateX(-PI/2),new T.MeshStandardMaterial({map,transparent:true,opacity,roughness:.95,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}))
        m.position.set(u,minarFloor(u,v)+(minarFloor(u,v)<.1?.034:.022)+lift,v);m.receiveShadow=true;m.renderOrder=1;m.name='Alpana';node.add(m);floors.push(m)
      }
      if(!fresh||day.painting)put(paper[1],.34,1,0)
      if(fresh)put(paper[0],i&&day.painting?day.paint:min(.96,day.paint),share,.004)
    }
  }
  // Marigolds, wreaths on both sides of a board with two words. They grow with the day.
  function lay(amount){
    const step=floor(amount*8+.001),now=step+'/'+few
    if(now===flowers)return
    flowers=now
    if(offering){offering.traverse(o=>{o.geometry?.dispose();if(o.material?.map){o.material.map.dispose();o.material.dispose()}});offering.removeFromParent();offering=null}
    if(!step)return
    offering=new T.Group();offering.name='Flowers of 21 February'
    const dice=rng(21),n=Math.round((few?420:1500)*step/8),petal=new T.InstancedMesh(new T.IcosahedronGeometry(.062,0),new T.MeshStandardMaterial({roughness:.9}),n)
    const tones=[0xf08a1c,0xf08a1c,0xf2b526,0xd5303a,0xf6f0e2,0xe05a7a]
    for(let i=0;i<n;i++){
      // Most of them on the kerb and in front of it, thinner towards the steps.
      const near=dice()<.62,u=near?(dice()-.5)*17:(dice()-.5)*21,v=near?-14.2-1.5*dice()*dice():-13.4-1*dice()+.0
      if(!near&&u>2&&u<6)continue
      const y=minarFloor(u,v)+.02+.05*dice()*(near?1.8:1)
      m4.compose(at.set(u,y,v),q.setFromAxisAngle(up,dice()*TAU),scale.set(1,.7,1));petal.setMatrixAt(i,m4);petal.setColorAt(i,tone.setHex(tones[floor(dice()*tones.length)]))
    }
    scale.setScalar(1)
    petal.name='Marigolds';petal.receiveShadow=true;petal.frustumCulled=false;offering.add(petal)
    const count=few?4:8,ring=new T.InstancedMesh(wreath(few),plainPaint(),count)
    for(let i=0;i<count;i++){const u=(i%2?1:-1)*(3.1+1.7*floor(i/2));m4.compose(at.set(u,minar.plinth.y,-15.5-.35*(i%2)),q.setFromAxisAngle(up,.12*sin(i*4)),scale);ring.setMatrixAt(i,m4)}
    ring.name='Wreaths';ring.castShadow=!few;ring.frustumCulled=false;offering.add(ring)
    const board=new T.Mesh(new T.PlaneGeometry(4.6,.93),new T.MeshStandardMaterial({map:words(),roughness:.8}))
    board.position.set(0,minar.plinth.y+.56,-17.6);board.rotation.x=-.2;board.name='Amar Ekushe';offering.add(board)
    node.add(offering)
  }
  function sleep(){
    for(const m of [...node.children])if(m.isInstancedMesh&&m.name.startsWith('Campus'))disposeMesh(m)
    for(const m of floors.splice(0)){m.geometry.dispose();m.material.dispose();m.removeFromParent()}
    lay(0)
    if(disc){disc.geometry.dispose();disc.material.dispose();disc.removeFromParent()}
    if(flood){flood.traverse(o=>{o.geometry?.dispose();o.dispose?.();o.material?.map?.dispose();o.material?.dispose()});flood.removeFromParent()}
    if(pair){pair.geometry.dispose();pair.dispose();pair.removeFromParent()}
    for(const m of paper||[])m.dispose()
    disc=pair=paper=pen=flood=null;key=flowers='';built=false;node.removeFromParent()
  }
  return {
    node,wake,sleep,
    get built(){return built},get few(){return few},
    // `barefoot`: how many are up there without their shoes.
    update(day,clock,d,barefoot=0){
      if(!built)return
      if(!node.parent)scene.add(node)
      disc.visible=day.sun
      // Lit until the guard walks his round, and all night around 21 February.
      const dark=clock.dark||0,m=clock.minute
      flood.visible=dark>.3&&!clock.blackout&&(m>=960&&m<1410||day.at>=220&&day.at<=222)
      if(flood.visible)flood.children[1].material.color.setScalar(min(1,(dark-.3)*2)*2.6)
      const close=d<95
      if(close)floorPaint(day)
      for(const m of floors)m.visible=close
      const want=day.at===221?.25+.75*min(1,clock.minute/600):day.flowers
      if(d<140)lay(want)
      pair.visible=d<45;pair.count=min(shoes.most,max(0,barefoot))
    },
    world,get state(){return {disc:!!disc?.visible,lit:!!flood?.visible,shoes:pair?.count||0,floors:floors.length,flowers}}
  }
}
