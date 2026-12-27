// The finished inside of the TSC auditorium. The city draws a plain hall with
// the same floors, walls and doors (tsc-hall.js). When a visitor comes near,
// this one is fetched and takes its place. If that fails, the plain one stays.
import {hall,seatById,toHall} from './du-plan.js'
import {weather} from './landmark-surfaces.js'
import {lampsFor,scenes,sceneOf,states} from './tsc-model-lamps.js'

const from=62                                         // metres from the walls
const plain='tsc-hall'                                // the mechanism it replaces
let live=null

const lowOf=quality=>quality==='Performance'
export function gap(x,z){
  return Math.hypot(Math.max(0,Math.abs(x)-hall.radius),Math.max(0,z-hall.gable,hall.stage.back-z))
}

// Same contract as the NSU campus: called for a site at full detail, with
// `ready`, which resolves once its shaders are linked.
export function prepareHall(chunk,ready,load=quality=>import('./tsc-model-parts.js').then(m=>m.loadHall(quality))){
  const release=chunk.dispose
  const visit={chunk,model:null,closed:false,busy:false,tries:0,last:0,quality:null,near:false}
  visit.show=on=>{
    for(const m of chunk.node.children)if(m.userData.mechanism===plain)m.visible=!on
    // The last pass may mirror what stands on these floors (finish.js).
    for(const r of chunk.rooms||[])if(!gap(...toHall(r.center[0],r.center[2])))r.polished=on
  }
  async function fetchIt(quality){
    visit.busy=true
    let model
    try{
      model=await load(quality)
      model.root.traverse?.(m=>{if(m.isMesh)m.onBeforeRender=(renderer,scene,camera)=>draw(visit,camera,renderer.info.render.frame)})
      // The plain hall stays up until the new one can be drawn at once.
      await ready?.(model.root)
      if(visit.closed||!visit.near)return model.dispose()
      visit.model?.dispose()
      visit.model=model;visit.low=lowOf(quality)
      model.step(0,want(null));chunk.node.add(model.root);visit.show(true);live=visit
    }catch(error){
      visit.tries++
      model?.dispose()
      console.warn('TSC hall model unavailable',error)
    }finally{
      visit.busy=false
      // The quality may have changed meanwhile.
      if(!visit.closed&&visit.near&&visit.model&&visit.low!==lowOf(visit.quality)&&visit.tries<3)fetchIt(visit.quality)
    }
  }
  chunk.focus=([u,v],quality)=>{
    const d=gap(...toHall(u,v))
    visit.quality=quality;visit.near=d<(visit.model?from+16:from)
    if(!visit.near)return drop(visit)
    if(visit.model&&visit.low===lowOf(quality))return visit.model.quality(quality)
    if(!visit.busy&&visit.tries<3)fetchIt(quality)
  }
  chunk.dispose=()=>{visit.closed=true;drop(visit);release()}
  chunk.hall=visit
}
function drop(visit){
  if(!visit.model)return
  visit.model.dispose();visit.model=null;visit.show(false)
  if(live===visit)live=null
}
export function disposeHall(chunk){
  const visit=chunk?.hall
  if(visit){visit.closed=true;drop(visit)}
}

let told=null,toldAt=-1e9,forced=null,cloth=null
const want=env=>({kind:env?.state?.slot?.item.kind||null,act:!!env?.act,speaking:!!env?.speaking,scene:forced,curtain:cloth??undefined,air:weather.value})
// Nobody may be running the programme, for instance in a photo of the street.
// The lamps then follow the clock of the city alone.
function draw(visit,camera,frame){
  const {model}=visit,now=performance.now()
  // Once for each camera: on Ultra the street is drawn from below as well, in
  // the middle of the main picture.
  if(!model||visit.drawn===frame&&visit.seen===camera)return
  visit.drawn=frame;visit.seen=camera
  if(now-toldAt>400){model.step(Math.min(.1,(now-(visit.stepped||now))/1000),want(null));visit.stepped=now}
  model.look(camera)
}

// What tsc.js and others may use. Everything is safe to call at any time.
export const hallModel={
  get ready(){return !!live?.model},
  // Once a frame. `state` is that of programme-clock.js, `at` where the
  // visitor stands in the hall frame, `people` other walkers as [x,y,z].
  update(dt,g,env={}){
    told=env;toldAt=performance.now()
    const model=live?.model
    if(!model)return
    const item=env.state?.slot?.item
    if(!model.met){model.met=true;model.settle()}
    model.step(Math.min(.25,dt),want({...env,act:item&&!['changeover','welcome','night'].includes(item.kind)}))
    model.show(env.state)
    model.feet(env.people)
    // Walkers and speakers are lit by the sky of the city. They get the light
    // of this room instead, or that of the stage lamps while those are on.
    if(g.room?.polished){const {people,key}=model.lamps;g.room.light=Math.max(people,Math.min(1,key[0]*1.5))}
  },
  // 'day', 'programme' or 'dark', a name from `scenes`, or null for automatic.
  lights(state=null){forced=state?states[state]||(scenes[state]?state:null):null},
  // 0 open, 1 closed, null for automatic.
  curtain(t=null){cloth=t==null?null:Math.min(1,Math.max(0,t))},
  title(state){live?.model?.show(state)},
  // Share of the usual light on people inside, from .3 in the dark to 1.
  get level(){return live?.model?.lamps.people??1},
  seat(id){const s=seatById.get(id);return s?{x:s.x,y:0,z:s.z,yaw:0}:null},
  get anchors(){return live?.model?.anchors||null},
  get model(){return live?.model||null}
}
export {lampsFor,sceneOf}
