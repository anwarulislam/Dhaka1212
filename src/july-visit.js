// Puts the July museum in the city: walls and garden on approach, the rooms
// only for somebody who is close to the house, everything in small steps.
// It also keeps the camera inside the room the player is in.
import * as T from 'three'
import {ahead,linked,rush,underway} from './build-ahead.js'
import {frame,fromWorld,rooms,roomById,roomAt,doors,screens,props,ceilings,levels,wells,porch,indoors} from './july-map.js'
import {shell,interior,plates,leaf} from './july-house.js'
import {ground,trees,shore,lilies,mound,mounds,lamp,lampPosts,rows,haze} from './july-grounds.js'
import {mortar,clock as rain} from './sangsad-mason.js'
import {grove as grow,nearest} from './sangsad-grounds.js'
import {createLake} from './sangsad-water.js'
import {createPanels} from './july-panels.js'
import {createJulyDay} from './july-day.js'

const near=250,gone=345,outer='july-garden',within='july-rooms'
const {hypot,max,min,abs,PI}=Math
const beyond=(u,v,[a,b,p,q])=>hypot(max(a-u,0,u-p),max(b-v,0,v-q))
const all=[-325,-100,68,90],home=[-41.2,-18.2,41.9,20.8]

// May somebody, or the camera, be at (u,v) on this floor? Walls are not free,
// open doors are.
export function freeAt(u,v,f){
  for(const d of doors){
    if(d.f!==f||d.deep>1)continue
    const a=d.along==='u'?abs(u-d.u):abs(v-d.v),b=d.along==='u'?abs(v-d.v):abs(u-d.u)
    if(a<d.w/2-.16&&b<.6)return true
  }
  const {u:cu,v:cv,r}=roomById.theatre.drum
  if(!f&&(hypot(u-cu,v-cv)<r-.3||u>-6.6&&u<cu&&abs(v-cv)<1))return true
  for(const s of screens)if(s.f===f&&abs(u-s.u)<s.w/2+.2&&abs(v-s.v)<s.d/2+.2)return false
  return rooms.some(({f:k,box:[a,b,p,q],drum})=>k===f&&!drum&&u>a+.22&&u<p-.22&&v>b+.22&&v<q-.22)
}
export const floorOf=y=>y>3.4?1:0
// The room somebody stands in, doorways included.
export const roomOf=(u,v,y)=>roomAt(u,v,y)||roomAt(u,v,y,.45)

export function createJuly(g,scene,cam){
  const day=createJulyDay(g)
  let node,house,park,pond,inside,glass,tree,panels,grove,leaves=[],ready=false,filled=false,cover=0,quality='',swing=0,last=1,from=[1e9,0]
  const at=()=>fromWorld(g.pos.x,g.pos.z)
  const mesh=(geometry,material=mortar(haze))=>{const m=new T.Mesh(geometry,material);m.receiveShadow=true;return m}
  function* build(){
    const made=new T.Group(),low=g.settings.quality==='Performance'
    made.position.set(frame.x,0,frame.z);made.rotation.y=frame.yaw;made.name='July museum'
    const parts=[]
    for(const make of [ground,shell]){
      const job=make();let step
      while(!(step=job.next()).done)yield
      const m=mesh(step.value.geometry());parts.push(m);made.add(m);yield
    }
    made.add(mesh(lilies()));made.add(rows(mound(),mounds(low)));made.add(rows(lamp(),lampPosts().map(([u,v],i)=>[u,v,i])))
    yield
    // Every outer door has two leaves with their hinges at the sides.
    const hinged=[]
    for(const d of doors)if(d.out){
      const shape=leaf(d.w/2-.01,d.h-.04)
      for(const s of [-1,1]){
        const m=mesh(shape);m.position.set(d.u+s*(d.w/2),.31,d.v+(d.out==='north'?.02:-.02));m.userData={s,into:d.out==='north'?1:-1};m.rotation.y=s<0?0:PI;made.add(m);hinged.push(m)
      }
    }
    const boards=createPanels(g);yield* boards.build()
    made.add(boards.node);made.updateMatrixWorld(true)
    // The house stands upside down in the pond, as it does in the still water.
    const lake=createLake(shore,parts[1],cam,{color:[.27,.33,.2],height:.24});made.add(lake.water);lake.water.updateMatrixWorld()
    yield* linked(g.shadersReady,made)
    scene.add(made)
    node=made;pond=lake;[park,house]=parts;leaves=hinged;panels=boards;ready=true;swing=0;last=1;quality='';day?.attach(made)
  }
  function* fill(){
    const low=g.settings.quality==='Performance',job=interior(low);let step
    while(!(step=job.next()).done)yield
    if(!node)return
    inside=mesh(step.value.geometry());inside.name='July rooms';inside.visible=false
    glass=new T.Mesh(plates(),new T.MeshStandardMaterial({color:0xc4d8d9,transparent:true,opacity:.17,roughness:.06,metalness:0,depthWrite:false}))
    // A young tree stands in the last room.
    const {planter:p}=props;tree=grow(quality||g.settings.quality,{palms:[],trees:[[0,0,2.9]]});for(const o of tree.children){o.receiveShadow=true;if(o.instanceColor)o.setColorAt(0,new T.Color(0x7fa562))}tree.position.set(p.u,levels[1]+p.h-.06,p.v)
    node.add(inside,glass,tree);for(const m of [inside,glass,tree])m.updateMatrixWorld(true)
    filled=true
  }
  function empty(){
    if(!inside)return
    for(const m of [inside,glass,tree])m.removeFromParent();for(const o of tree.children){o.geometry.dispose();o.dispose()}
    inside.geometry.dispose();glass.geometry.dispose();glass.material.dispose();inside=glass=tree=null;filled=false
  }
  function clear(){if(!grove)return;grove.removeFromParent();for(const o of grove.children){o.geometry.dispose();o.dispose()}grove=null}
  function drop(){
    if(!node)return
    day?.detach();clear();empty();panels.dispose();pond.dispose();node.removeFromParent()
    node.traverse(o=>{if(o.isMesh&&o!==pond.water){o.geometry.dispose();o.dispose?.()}})
    node=house=park=panels=pond=null;leaves=[];ready=false;cover=0;quality=''
  }
  const mine=()=>{const [u,v]=at();return beyond(u,v,home)<.5&&g.type==='foot'?[u,v]:null}
  const here=()=>{const p=mine();return p&&(indoors(...p)||roomOf(p[0],p[1],g.pos.y))?p:null}
  return {
    day,
    get node(){return node},get ready(){return filled},get inside(){return !!here()},
    // 2 in a room with nothing but walls and frosted windows, 1 behind the
    // garden wall. The Parliament need not be drawn in full for either.
    get cover(){return node?cover:0},
    update(dt){
      const [u,v]=at(),far=beyond(u,v,all)
      if(far>near&&!node||g.landmarks?.remote){if(node)drop();return}
      if(far>gone)return drop()
      if(!ready){
        ahead(outer,build,far<90)
        if(!underway())rush(outer)
        if(!ready)return
      }
      if(quality!==g.settings.quality){
        // The rooms are cut finer on High and Ultra.
        if(quality&&(quality==='Performance')!==(g.settings.quality==='Performance'))empty()
        quality=g.settings.quality;clear();grove=trees(quality);node.add(grove);from[0]=1e9
      }
      if(hypot(u-from[0],v-from[1])>4){from[0]=u;from[1]=v;nearest(grove,u,v)}
      const close=beyond(u,v,home),room=here()&&roomOf(u,v,g.pos.y)
      if(close<78&&!filled){ahead(within,fill,close<34);if(!underway()||room)rush(within)}
      else if(close>125)empty()
      rain.value=g.time%600
      // Doors stand open while the museum does, and for whoever is still in.
      const open=filled&&(day?.doors||!!room)?1:0
      swing+=(open-swing)*min(1,dt*2.4);if(abs(open-swing)<.004)swing=open
      if(swing!==last){last=swing;for(const m of leaves){const {s,into}=m.userData,a=swing*1.74*into;m.rotation.y=s<0?-a:PI+a}}
      cover=room&&room.id!=='atrium'?2:far<.5?1:0
      const show=filled&&(!!room||swing>0&&close<48)
      if(inside){inside.visible=glass.visible=show;tree.visible=room?.id==='after'||room?.id==='counted'}
      panels.rooms(show);panels.update(dt,u,v,g.pos.y)
      // From most rooms the garden cannot be seen.
      grove.visible=!room||room.id==='hall'||room.id==='atrium'||room.id==='bridge'
      pond.water.visible=!room&&close<150;if(pond.water.visible)pond.update(scene,g,quality)
      house.castShadow=close<72
      for(const o of grove.children)o.castShadow=!room&&far<40
      day?.update(dt)
    },
    // The camera steps outward from the player until this says no.
    sees(x,z){
      const p=here();if(!p||!roomOf(p[0],p[1],g.pos.y))return undefined
      return freeAt(...fromWorld(x,z),floorOf(g.pos.y))
    },
    camera(c){
      if(!node||g.photo?.active||g.type!=='foot')return
      const p=mine()||(()=>{const [u,v]=at(),[a,b,q,e]=porch.box;return u>a&&u<q&&v>b-1&&v<e?[u,v]:null})()
      if(!p)return
      const [u,v]=p,f=floorOf(g.pos.y),well=wells.some(([a,b,q,e])=>u>a&&u<q&&v>b&&v<e)
      if(indoors(u,v)){
        // The picture is taken over one shoulder. Next to a wall or a door post
        // it slides back behind the player.
        const {x,y,z,w}=c.quaternion,rx=1-2*(y*y+z*z),rz=2*(x*z-w*y),side=(c.position.x-g.pos.x)*rx+(c.position.z-g.pos.z)*rz
        let k=0
        while(k<1&&!freeAt(...fromWorld(c.position.x-rx*side*k,c.position.z-rz*side*k),f))k+=.125
        if(k){c.position.x-=rx*side*k;c.position.z-=rz*side*k;c.updateMatrixWorld()}
      }
      const top=!indoors(u,v)?porch.h-.35:(well?ceilings[1]:ceilings[f])-.32
      if(c.position.y>top){c.position.y=top;c.updateMatrixWorld()}
    },
    levels,
    reset(){day?.reset();drop()}
  }
}
