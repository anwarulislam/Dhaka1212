// The library and plaza sit above the court. Align the lowest public level
// with the street and keep one uniform scale for the mesh, cast and stairs.
import plan from './nsu-plan.json' with {type:'json'}
import {createNsuFloor} from './nsu-floor.js'
import {alpona} from './nsu-alpona.js'
import {study} from './nsu-study.js'
import {wayfinding} from './nsu-signs.js'
import {garden,bench,ink,ivory,gold} from './uni-court.js'

const scale=.94
const X=x=>(x-12)*scale,Y=y=>(y+3.3)*scale,Z=z=>z*scale+5.7
const point=(x,y,z)=>[X(x),Y(y)+.035,Z(z)]
const mid=-17.2,door=3.6
let surface

function layout(blocks){
  // Open a passage to the south street in the retaining wall at ground
  // level. Its two remaining pieces are built with the portico below.
  surface??=createNsuFloor({colliders:plan.colliders.filter(c=>!(
    c.c?.[0]===-8.4&&c.c[2]===15.6&&c.h[0]===22.4))})
  const base=blocks.height
  blocks.elements.push(...surface.elements.map(v=>({...v,x:X(v.x),y:Y(v.y),z:Z(v.z),
    w:v.w*scale,h:v.h*scale,d:v.d*scale})))
  blocks.height=(u,v,prev=0,r=.24)=>{
    const x=u/scale+12,z=(v-5.7)/scale
    // The central doors lead under SAC. Outside the campus walls keep the
    // city's ground available, including the footpath to the nearby road.
    if(prev<.55){
      const ground=base(u,v,prev,r)
      if(ground===null||z>=44||z>=15.32&&Math.abs(x-mid)<=door||x< -74||x>98||
         z< -72.6||z< -36.4&&x<46||z>30&&x>46||z>40.9&&x>22.6||
         x< -59.95&&(z>20.4||z< -12.05))return ground
    }
    const y=surface.height(x,z,prev/scale-3.3,r/scale)
    return y===null?null:Y(y)
  }
}

function entrance(b){
  const brick=0xd7bea4,frame=0x46565a
  for(const [a,k] of [[-30.8,mid-door],[mid+door,14]]){
    b.solid(X((a+k)*.5),0,Z(15.6),(k-a)*scale,Y(-.42),.4*scale,brick,'brick')
  }
  // Street-facing side of the block. The inner campus asset terminates at
  // the back of the south wing, so give it a plinth and a finished facade.
  for(const [a,k] of [[-59.6,mid-door],[mid+door,22.4]]){
    b.solid(X((a+k)*.5),0,Z(42.95),(k-a)*scale,3,2.02,0x938778,'stone')
  }
  for(const s of [-1,1]){
    b.solid(X(mid+s*(door+.18)),0,Z(29.7),.34,Y(-.45),27.1,brick,'brick')
    b.box(X(mid+s*3.25),.022,Z(33),.22,.008,33,0xcda453,'tile')
    b.solid(X(mid+s*4.26),0,Z(44.6),1.3,5.1,1.94,brick,'brick')
    garden(b,X(mid+s*13.6),Z(52),12,10,3)
    bench(b,X(mid+s*6.7),Z(50),-s*Math.PI/2)
    for(let i=0;i<7;i++){
      b.box(X(mid+s*3.43),0,Z(17+i*4),.24,2.63,.55,0xa68c6e,'stone')
      b.box(X(mid+s*2.95),.62,Z(17+i*4),.17,.16,.43,0xffdc90,'light')
    }
  }
  b.box(X(mid),-.095,Z(39),9,.113,44,0xc9bda7,'tile')
  b.box(X(mid),Y(-.48),Z(29.6),6.94,.3,27,0x908377,'stone')
  b.room(X(mid),0,Z(30),6.65,2.68,26.74,3.8,.61)
  for(let i=0;i<7;i++)b.box(X(mid),2.57,Z(17+4*i),2.2,.055,.24,0xffefcd,'light')
  b.box(X(mid),3.42,Z(45.5),13.86,1.65,.56,ink,'metal')
  b.box(X(mid),5.07,Z(45.5),14.02,.09,.66,gold,'metal')
  b.sign(X(mid),3.55,Z(45.83),13.49,1.42,'NORTH SOUTH UNIVERSITY',ink,ivory)
  b.sign(X(mid),2.75,Z(45.84),7.2,.75,'নর্থ সাউথ বিশ্ববিদ্যালয়',ink,gold)
  const wall=X(-18.6)
  b.box(wall,2.75,Z(44),77.1,28.9,.4,brick,'brick')
  for(let n=0;n<9;n++){
    const y=4.12+n*3.05
    b.box(wall,y,Z(44.28),75.9,1.52,.09,0x57717a,'glass')
    b.box(wall,y-.13,Z(44.35),76.4,.13,.26,0xe4cdb0,'stone')
  }
  for(let i=-8;i<=8;i++){
    b.box(wall+i*4.51,3.2,Z(44.45),.48,28.35,.41,brick,'brick')
    if(i!==8)b.box(wall+i*4.51+2.255,3.6,Z(44.37),.085,27.51,.12,frame,'metal')
  }
}

// The authored views stop at the roof edges on the street side. Close
// those open edges without placing any solids across the study hall, the
// auditorium approach or the sunken court beneath the academic wings.
function perimeter(b){
  b.box(0,-.108,0,198,.112,126,0xb4ad9a,'tile')
  const brick=0xc9b198
  function facade(x,z,w,top,angle=0,base=0,col=brick){
    const width=w*scale,h=Y(top)
    b.with(X(x),0,Z(z),angle,()=>{
      b.solid(0,0,0,width,h,.38,col,'brick')
      b.box(0,h-.3,0,width+.22,.36,.65,ivory,'stone')
      b.box(0,0,.18,width,1.17,.1,0x8a8076,'stone')
      if(width<4)return
      const bays=Math.max(1,Math.round(width/5.1))
      for(let y=Y(base)+1;y<h-1.94;y+=3.05){
        b.box(0,y,.23,width-2.3,1.4,.12,0x59717a,'glass')
        b.box(0,y-.13,.29,width-2,.13,.32,0xded1bd,'stone')
      }
      for(let i=1;i<bays;i++)
        b.box(width*(i/bays-.5),Y(base),.33,.54,h-Y(base),.36,col,'brick')
    })
  }
  const west=-Math.PI/2,east=Math.PI/2
  facade(-6.8,-36.1,105.6,30.4,Math.PI)
  facade(-59.7,-23.9,24.3,30.4,west)
  facade(-59.7,32.1,23.9,30.4,west)
  facade(-73.6,4.2,32,27,west,2.5)
  facade(-66.6,-11.8,14,27,Math.PI)
  facade(-66.6,20.2,14,27)
  facade(34.26,40.65,23.8,30.4)
  facade(46.05,28.55,23.9,30.4,east,6)
  facade(22.4,42.22,3.55,30.4,east)
  facade(71.3,30,50.4,24)
  facade(96.5,12.5,35,24,east)
  facade(98,-39.5,45,22.9,east,0,0xba8745)
  facade(80.25,-62,35.5,22.9,Math.PI,0,0xba8745)
  // Broad parapets hide the service areas beneath the upper walks.
  for(const [x,z,w,d] of [[80,-39.4,35.25,45],[71.22,12.63,50.28,34.8],[56.6,-43,11.7,57]]){
    b.box(X(x),-.1,Z(z),w*scale,Y(1.04),d*scale,0xae9477,'brick')
  }
  b.box(X(-66.79),0,Z(4.2),12.94,Y(2.95),30.25,brick,'brick')
  for(const [x,z,w,d,n] of [[-23,-47,79,12,7],[47,52,81,6,9],[-87,3,7,84,9],[-52,52,27,5,3],[10,52,26,5,3]]) {
    garden(b,X(x),Z(z),w,d,n)
  }
}

function shell(b){
  // Keep the south passage open while the full model is loading.
  for(const [x,z,w,d,h,base=0] of [[-18,-23,82,26,30.4],[-18,31,82,25,30.4,Y(-.48)],[-66,4,14,32,27],
    [71,13,46,31,24],[80,-40,35,43,25.7],[34,30,23,22,30],[32,-23,29,26,30]]){
    b.box(X(x),base,Z(z),w*scale,Y(h)-base,d*scale,0xcbb49a,'brick')
    for(const s of [-1,1])for(let y=1.27;y<h-1;y+=3.24)
      b.box(X(x),Y(y),Z(z+s*d*.5),(w-2)*scale,1.34,.12,0x526d76,'glass')
  }
  b.box(X(8.7),Y(9.9),Z(4),3.3,3.8,28.5,0x59808d,'glass')
}

function build(b,site){
  if(site?.road){
    const [x,z]=site.local(site.road.x,site.road.z)
    const dx=x-site.spawn[0],dz=z-site.spawn[1],yaw=Math.atan2(dx,dz)
    const len=Math.hypot(dx,dz)-4.5
    if(len>0)b.with(site.spawn[0],0,site.spawn[1],yaw,()=>{
      b.box(0,-.07,len/2,4.6,.083,len,0xbfb4a1,'tile')
      for(const side of [-1,1])b.box(side*2.22,.014,len/2,.14,.016,len,0x826d52,'stone')
    })
  }
  perimeter(b)
  entrance(b)
  b.moving('nsu-shell',()=>shell(b))
  if(b.distant)return
  // The paint and type share the game's existing instanced landmark kit.
  const local={
    tri:(a,c,d,color)=>b.tri(point(...a),point(...c),point(...d),color),
    person:(x,z,yaw,y)=>b.person(X(x),Z(z),yaw,Y(y)),
    sign:(x,y,z,w,h,...args)=>b.sign(...point(x,y,z),w*scale,h*scale,...args),
    box:(x,y,z,w,h,d,...args)=>b.box(...point(x,y,z),w*scale,h*scale,d*scale,...args),
    beam:(x,y,z,a,c,d,r,col)=>b.beam(...point(x,y,z),...point(a,c,d),r*scale,col)
  }
  alpona(local)
  wayfinding(local)
  study(local,plan)
  b.room(X(64),Y(1.05),Z(10),25.3,6.75,19.5,3.4,.3)
  b.room(X(-40),0,Z(5),15.6,5.3,21.5,4,.64)
  b.room(X(5),0,Z(5),17.4,2.68,17.8,4,.61)
  for(const [i,[x,y,z]] of plan.peopleSpawns.entries()){
    // Leave a clear view between the arrival point and the follow camera.
    b.person(X(x),Z(x===-28&&z===4?-2:z),i*2.4,Y(y))
  }
}

function prepare(chunk,ready){
  const release=chunk.dispose
  let closed=false,model,source,focus
  // The streamer calls this only after a move or quality change. Repack
  // nearby prototypes from their immutable transforms, never from a prior
  // partial set. Chairs, rail posts and trees stay in sync with their parts.
  chunk.focus=([u,v],quality)=>{
    if(!model){focus=[[u,v],quality];return}
    const x=u/scale+12,z=(v-5.7)/scale,low=quality==='Performance'
    for(const [i,m] of model.children.entries()){
      if(!m.name.startsWith('PROTO_'))continue
      const name=m.name.slice(6).split('/')[0]
      const big=/^tree|palm/.test(name)
      const small=/litter|marigold|tufts|bracket/.test(name)
      const limit=big?(low?43:73):small?(low?14:30):low?29:49
      const origin=source.children[i].instanceMatrix.array
      let count=0
      for(const [j,[a,,b]] of plan.props[name].entries()){
        if((x-a)**2+(z-b)**2>limit*limit)continue
        m.instanceMatrix.array.set(origin.subarray(j*16,j*16+16),16*count++)
      }
      m.count=count
      m.visible=count>0
      m.instanceMatrix.needsUpdate=true
      m.boundingSphere=null
    }
  }
  chunk.dispose=()=>{
    closed=true
    model?.removeFromParent()
    model?.traverse(m=>{if(m.isInstancedMesh)m.dispose()})
    release()
  }
  // Stream the compressed building on approach. A visit can end while the
  // Draco workers are decoding, in which case nothing is attached.
  import('./nsu-model.js').then(m=>m.loadCampus(plan)).then(async template=>{
    // The simple campus stays up until the new one can be drawn at once.
    await ready?.(template)
    if(closed)return
    source=template
    model=source.clone()
    model.scale.setScalar(scale)
    model.position.set(X(0),Y(0)+.035,Z(0))
    for(const m of chunk.node.children)if(m.userData.mechanism==='nsu-shell')m.visible=false
    if(focus)chunk.focus(...focus)
    chunk.node.add(model)
  }).catch(error=>console.warn('NSU campus unavailable',error))
}

export const northSouth={build,layout,prepare,spawn:[X(mid),54],meet:[X(mid),Z(12.4)],
  arrival:[X(-27),Z(4.4)],arrivalYaw:-Math.PI/2}
