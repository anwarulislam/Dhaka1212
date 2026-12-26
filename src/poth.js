import {automobile} from './traffic.js'
import {createRoadShift} from './poth-roads.js'
import {createRescue} from './poth-rescue.js'
import {createStreetPhotos} from './poth-photo.js'
import {createFare} from './poth-fare.js'
import {createCalls} from './poth-calls.js'
import {pocket} from './poth-state.js'

export function createPoth(g,scene,renderer){
  const roads=createRoadShift(g,scene),photos=createStreetPhotos(g,scene,renderer)
  const rescue=createRescue(g,scene,photos,automobile),fare=createFare(g,scene,photos),calls=createCalls(g)
  function update(dt){
    if(!g.clock||!g.ledger?.poth||g.story)return
    roads.update(dt)
    rescue.update(dt)
    fare.update(dt,!!rescue.event)
    calls.update(!!rescue.event||photos.active)
    photos.update()
  }
  function reset(){
    for(const feature of [roads,rescue,fare,calls,photos])feature.reset()
  }
  function prompt(){
    if(g.story||g.landmarks?.remote||g.takeover?.busy||g.footTalk?.active)return
    return rescue.prompt()||fare.prompt()||calls.prompt()
  }
  function interact(){
    return rescue.interact()||fare.interact()||calls.interact()
  }
  function portrait(walker){
    g.yaw=Math.atan2(g.pos.x-walker.position.x,g.pos.z-walker.position.z)
    return photos.request(walker,g.pos,'A familiar face in the neighbourhood.',true)
  }
  function heard(index){
    if(!Number.isInteger(index)||index<0||index>2)return
    const area=g.city.district(g.pos)
    const state=pocket(g.ledger.poth,area)
    if(state.story===7)return
    state.story|=1<<index
    if(state.story===7){
      g.rep+=5
      g.alap?.news(area+' · Heard all three neighbourhood stories. +5 followers.')
    }
    g.saveWallet?.()
  }
  return {update,reset,prompt,interact,heard,portrait,photoCard:photos.photoCard,crash:rescue.crash,
    limit(car){return Math.min(roads.limit(car),rescue.limit(car))},
    get carrying(){return rescue.carrying},
    get incident(){return rescue.event},get fare(){return fare.current},
    get junction(){return roads.post},get closure(){return roads.site}}
}
