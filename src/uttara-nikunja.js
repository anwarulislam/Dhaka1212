// Both sides of Uttara, and Nikunja 1 and 2 as places people live in. What
// stands there are sites (landmark-north.js and the houses of Sector 7); this
// part wakes the place the player comes near and puts it to sleep behind them.
// Who is there and when: uttara-places.js, uttara-hours.js. How it runs:
// uttara-life.js. Nothing is saved but the day of the last visit.
import {createStreetSound} from './living-sound.js'
import {createLineVoice} from './living-voice.js'
import {bridgeGround} from './uttara-bridge.js'
import {statusOf} from './uttara-hours.js'
import {away,placeSteps} from './uttara-life.js'
import {places,titles} from './uttara-places.js'
import {createWaking} from './wake-steps.js'

const {abs}=Math,row='uttara-nikunja-'
const plotsOf=new Set(places.map(p=>p.plot))

export function createUttaraNikunja(g,scene,cam){
  let place=null,sound=null,voice=null,look=0,near=null,gap=Infinity
  const waking=createWaking()
  const heard=new Map(),site=def=>g.landmarks?.byId?.get(def.plot)          // `heard`: what was said or used up today
  const metres=def=>{const s=site(def);return s?away(def.areas,...s.local(g.pos.x,g.pos.z)):Infinity}
  const few=()=>g.settings?.quality==='Performance',range=()=>few()?52:70
  function wake(def){
    sound??=createStreetSound(g,{channels:4});voice??=createLineVoice(g,'audio/uttara-nikunja/')
    place=waking.start({id:def.id,few:few()},placeSteps(g,scene,cam,def,site(def),{sound,voice,heard}))
  }
  function sleep(){
    place??=waking.stop();place?.dispose();place=null
    voice?.dispose();sound?.dispose();voice=sound=null
  }
  // The overbridge at Rajlaxmi lies outside the plot of the market. Nothing of
  // the city may stand where it comes down and in the middle of the highway.
  const {city}=g,market=site({plot:'rajlaxmi'}),others=city?.reserved
  if(market&&others)city.reserved=(x,z,r=0)=>others(x,z,r)||abs(x-market.x)<130&&abs(z-market.z)<90&&bridgeGround(...market.local(x,z),r)
  return {
    update(dt){
      if((look-=dt)<=0){
        look=.5;near=null;gap=Infinity
        if(g.pos)for(const def of places){
          // Far away this is one comparison for each of the five.
          const s=site(def)
          if(!s||abs(g.pos.x-s.x)>170||abs(g.pos.z-s.z)>170)continue
          const d=metres(def);if(d<gap){gap=d;near=def}
        }
        // Another graphics setting means another number of people.
        const here=place||waking.mark
        if(here&&(here.few!==few()||near?.id!==here.id&&gap<range()||(near?.id===here.id?gap:Infinity)>range()+22))sleep()
        if(!place&&!waking.mark&&near&&gap<range())wake(near)
      }else if(waking.mark)place=waking.step()
      if(!place||dt<=0)return
      if(near?.id===place.id)gap=metres(near)
      const awake=place
      place.update(dt,g.pos.x,g.pos.z,gap)
      // A ride out of here ends somewhere else, in the middle of an update.
      if(place!==awake)return
      voice.update(dt);sound.update(dt)
      if(gap===0&&g.ledger?.living){
        const book=g.ledger.living.visits??={},key='un-'+place.id
        if(book[key]!==g.clock.ordinal){book[key]=g.clock.ordinal;g.saveWallet?.()}
      }
    },
    prompt(){return g.type==='foot'&&!g.seat?place?.prompt():undefined},
    interact(){place?.interact()},
    input:code=>!!place?.input(code),
    // Every site has one resident who stands on its spawn. Here the crowd would
    // walk through that person. The caretaker of the Sector 7 houses stays.
    clears:person=>!!person.host&&plotsOf.has(person.a?.id),
    blocked:(x,z)=>!!place&&gap<12&&place.blocked(x,z),
    solid:(x,z,r)=>!!place&&gap<12&&place.solid(x,z,r),
    ground:(x,z)=>place&&gap<12?place.ground(x,z):undefined,
    sees:(x,z)=>place&&gap<12?place.sees(x,z):undefined,
    camera(...a){place?.camera(...a)},
    get holding(){return !!place?.holding},
    get help(){return place?.help},
    // One line for each place: what is going on there now.
    rows(){return g.clock?places.filter(site).map(d=>({id:row+d.id,name:titles[d.id][0],...statusOf(d.id,g.clock)})):[]},
    act(id){
      const def=places.find(d=>row+d.id===id),s=def&&site(def)
      if(!s)return false
      g.waypoint=g.target={...s.road,name:titles[def.id][0],landmark:s.id};g.pathTime=0
      g.living?.sheet?.close?.();g.alert?.(titles[def.id][0]+' pinned on your map')
      return true
    },
    reset(){sleep();look=0;near=null;gap=Infinity;heard.clear()},
    get place(){return place},get gap(){return gap},get heard(){return heard},sleep
  }
}
