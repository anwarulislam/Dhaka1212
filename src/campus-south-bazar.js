// The pavement across from Curzon Hall, in front of the children's academy:
// eight stalls with clay, cane, masks, lamps, jute and pictures, and a row of
// plants. Ittefaq (11 October 2022) puts them on "the footpaths from Doyel
// Chattar to the High Court crossing". Wall, gate, lawn and the order of the
// stalls are our reading. What lies on the tables is in campus-south-goods.js.
import * as T from 'three'
import {ahead} from './build-ahead.js'
import {createGround} from './campus-surface.js'
import {createPen,disposeMesh} from './campus-pen.js'
import {disposeSigns,paintSigns} from './campus-signs.js'
import {createTrees} from './campus-trees.js'
import {plainPaint} from './old-lane-craft.js'
import {goodsSteps,shadeSteps} from './campus-south-goods.js'
import {bazar,rear,slope,spot,stall,stalls} from './campus-south-plan.js'

const {hypot,max,min}=Math
const {academy,gate}=bazar
const trees=[[52,3527,0,1.0],[63,3519,4,.95],[80,3529,2,.85],[96,3522,0,.92],[112,3514,3,1],[128,3524,2,.8],[143,3529,0,.95],[158,3518,4,1],[172,3527,0,1],[181,3512,3,.9],[70,3500,0,1],[104,3496,4,.9],[135,3500,0,.95],[165,3496,2,.9],
  [14,3541,2,.8],[3,3531,4,.9],[24,3528,0,.85],[36,3521,4,.9]]
// Nothing that the city makes up itself may stand here.
const clear=[[-12,3452,193,3543]]
export const inYard=(x,z,r=0)=>clear.some(([a,b,c,d])=>x>a-r&&x<c+r&&z>b-r&&z<min(d,rear(x)+.4)+r)

export function createBazar(g,scene,lamps){
  const node=new T.Group(),paint=plainPaint()
  let ground=null,open=null,shut=null,shades=null,wood=null,release=null,state='',few=null,lit=null,shine=null,late=0
  node.name='Doyel Chattar stalls'

  // ---- what never changes: earth, lawn, wall, gate, trees
  function* yard(){
    const made=new T.Group(),floor=createGround(),pen=createPen('shell'),sphere=new T.Sphere(new T.Vector3(92,2,3500),118),{x0,x1,z0,z1}=academy
    const line=[];for(let x=-12;x<=195;x+=9)line.push([min(195,x),(x<71?3545.2:rear(x)+.02)])
    floor.polygon([[-12,3452],...line,[195,rear(195)],[195,3452]],-.056,'earth')
    for(const [a,b] of [[58,gate[0]-1.2],[gate[1]+1.2,177]])floor.polygon([[a,3466],[a,3526],[b,3526],[b,3466]],-.034,'lawn')
    floor.strip([[117.95,3543],[117.95,3462]],4.6,-.02,'brick')
    yield
    // The stalls stand on a strip of old concrete behind the slabs.
    for(let x=bazar.from;x<bazar.to;x+=5){
      const e=min(bazar.to,x+5),p=(q,o,y)=>[q,y,rear(q)+o]
      floor.face([p(x,.03,.128),p(e,.03,.128),p(e,-1.16,.128),p(x,-1.16,.128)],'concrete',0xcfc5b2)
      pen.with((x+e)/2,0,rear((x+e)/2)-1.18,slope((x+e)/2),()=>pen.box(0,-.06,0,e-x+.02,.19,.06,0xa9a08e,'stone'))
    }
    for(const x of [bazar.from,bazar.to])pen.box(x,-.06,rear(x)-.55,.06,.19,1.24,0xa9a08e,'stone')
    yield
    // Cream wall with a red band and iron above, its gate opposite the lawn.
    const post=(x,h,w=.5)=>pen.box(x,-.06,rear(x)-1.5,w,h,w,0xe8dcc0,'plaster')
    for(let x=x0;x<x1-.1;){
      const e=x<gate[0]&&x+3.8>gate[0]?gate[0]:min(x1,x+3.8)
      if(x>=gate[0]-.01&&x<gate[1]){x=gate[1];continue}
      const m=(x+e)/2,l=e-x
      pen.with(m,0,rear(m)-1.5,slope(m),()=>{
        pen.box(0,-.06,0,l,1.25,.22,0xe8dcc0,'plaster');pen.box(0,1.19,0,l+.02,.1,.32,0xb4553d,'stone');pen.box(0,.1,0,l+.01,.16,.25,0xb4553d,'plaster')
        for(const y of [1.42,1.98])pen.box(0,y,0,l,.04,.04,0x2f5f55,'metal')
        for(let i=0;i<l/.24-1;i++)pen.box(-l/2+.24*(i+.7),1.28,0,.024,.82,.024,0x2f5f55,'metal')
      })
      post(x,2.1,.34);x=e
    }
    post(x1,2.1,.34)
    for(const x of gate){post(x,3.5,.7);pen.box(x,3.44,rear(x)-1.5,.86,.14,.86,0xb4553d,'stone')}
    const mid=(gate[0]+gate[1])/2,back=rear(mid)-1.5
    pen.box(mid,3.58,back,gate[1]-gate[0]+.9,.72,.34,0xb4553d,'plaster')
    pen.sign(mid,3.63,back+.16,4.7,.6,'বাংলাদেশ শিশু একাডেমি',0xb4553d,0xfff3d8)
    // Both wings stand open towards the garden, a guard's hut beside them.
    for(const s of [-1,1])for(let i=0;i<9;i++)pen.box(s<0?gate[0]+.35:gate[1]-.35,.05,back-.35-i*.26,.03,2.3,.03,0x2f5f55,'metal')
    for(const s of [-1,1])for(const y of [.2,1.2,2.3])pen.box(s<0?gate[0]+.35:gate[1]-.35,y,back-1.4,.045,.05,2.4,0x2f5f55,'metal')
    pen.box(gate[1]+1.9,-.05,back-2.1,1.9,2.4,1.7,0xe8dcc0,'plaster');pen.box(gate[1]+1.9,2.35,back-2.1,2.2,.12,2,0xb4553d,'stone');pen.box(gate[1]+.94,.9,back-2.1,.04,.9,.8,0x26383c,'darkglass')
    for(const [id,text,bg] of [['clay','মাটির জিনিসপত্র',0xf2dfae],['plants','চারা গাছ ও টব',0x2e6a3c],['lamps','বাতি ঘর',0x7c2230],['cane','বাঁশ ও বেতের দোকান',0xd9b36c]]){
      const s=stall(id),[x,z]=spot(s,id==='plants'?-3.4:0,id==='plants'?-.7:.94)
      pen.sign(x,.128+(id==='plants'?2.02:id==='lamps'?2.4:2.12),z,min(2.3,s.w*.5),.32,text,bg,bg===0x2e6a3c||bg===0x7c2230?0xfff3d8:0x6b2a1c,s.yaw)
    }
    yield
    const mesh=floor.mesh(sphere);if(mesh)made.add(mesh)
    yield* pen.meshes(made,sphere)
    const signs=yield* paintSigns(pen.signs)
    if(signs){signs.name='Stall signs';made.add(signs);made.userData.signs=signs}
    wood??=createTrees(scene,trees.flatMap(([x,z,k,s])=>[x*10,z*10,k,s*100]))
    yield* wood.prepare()
    if(ground)return void drop(made)
    ground=made;node.add(made)
    // Stalls, wall and trunks for whoever walks. The gate stays open.
    const rings=[],slab=(xa,xb,o0,o1)=>rings.push([[xa,rear(xa)+o0],[xb,rear(xb)+o0],[xb,rear(xb)+o1],[xa,rear(xa)+o1]])
    slab(x0,gate[0]+.35,-1.7,-1.3);slab(gate[1]-.35,x1,-1.7,-1.3)
    for(const s of stalls)slab(s.x-s.w/2-.05,s.x+s.w/2+.05,-1.3,.32)
    rings.push(...wood.trunks(()=>true))
    release=g.city?.footpaths?.register([],rings.map(r=>r.map(([x,y])=>({x,y}))))||(()=>{})
  }
  function drop(made){
    for(const m of [...made.children])if(m===made.userData.signs)disposeSigns(m);else disposeMesh(m)
    made.removeFromParent()
  }
  const mesh=(geometry,name)=>{
    const m=new T.Mesh(geometry,paint)
    m.name=name;m.position.set(bazar.x,.13,bazar.z);m.receiveShadow=true;m.castShadow=!few;m.visible=false;node.add(m)
    return m
  }
  function* tables(){
    const a=yield* goodsSteps({few});yield
    const b=yield* goodsSteps({few,covered:true});yield
    const c=yield* shadeSteps(few)
    if(open){for(const g of [a,b,c])g.dispose();return}
    open=mesh(a,'Stalls open');shut=mesh(b,'Stalls covered');shades=mesh(c,'Lamp shades');shades.castShadow=false
  }
  const toss=m=>{m?.geometry.dispose();m?.removeFromParent()}
  function clearTables(){toss(open);toss(shut);toss(shades);open=shut=shades=null;state='';lamps.set('south-bazar',null);lit=null}

  return {
    node,
    // d: metres from the player to the row. `hidden`: nobody sees a change.
    update(dt,d,{selling,dark,hidden}){
      const now=g.settings?.quality==='Performance'
      if(few!==now){few=now;clearTables()}
      if(d<250&&!ground)ahead('south yard',yard,d<60)
      if(ground&&!node.parent)scene.add(node)
      if(ground&&d<(few?90:130)&&!open)ahead('south stalls',tables,d<40)
      if(d>330&&ground){clearTables();release?.();release=null;drop(ground);ground=null;wood?.dispose();node.removeFromParent()}
      else if(d>170&&open)clearTables()
      if(wood&&ground&&d<250)wood.update(g.pos.x,g.pos.z,g.settings.quality)
      if(ground?.userData.signs)ground.userData.signs.visible=d<150
      if(!open)return
      const want=selling?'open':'shut'
      late=want===state?0:late+dt
      // Vendors do not make a table full in front of one's eyes.
      if(want!==state&&(!state||hidden||late>30)){state=want;late=0}
      const on=state==='open',shining=on&&(dark>.3||g.clock?.rain&&dark>.12)
      open.visible=on&&d<170;shut.visible=!on&&d<170;shades.visible=on&&d<120
      if(lit!==shining){
        lit=shining
        shades.material=shining?shine??=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}):paint
        const at=(id,a,o,y,k)=>{const [x,z]=spot(stall(id),a,o);return [x,y,z,k]}
        lamps.set('south-bazar',shining?[at('lamps',-1.2,.3,2,.75),at('lamps',1.2,.3,2,.75),...['clay','cane','toys','pots','jute','frames'].map(id=>at(id,0,.25,2.05,.42)),at('plants',-3,0,2.1,.4),at('plants',2.4,0,2.1,.4)]:null)
      }
    },
    get open(){return state==='open'},get ready(){return !!open},get built(){return !!ground},
    dispose(){clearTables();release?.();release=null;if(ground)drop(ground);ground=null;wood?.dispose();node.removeFromParent()}
  }
}
export const nearRow=(x,z)=>{const a=min(bazar.to,max(bazar.from,x));return hypot(x-a,z-rear(a))}
