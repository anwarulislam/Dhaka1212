// Gulshan and Banani as places people work, wait, eat and walk in: the tower and
// the side lane at Gulshan 2, a school on Road 45, a piece of Banani Road 11 and
// the path by the lake. What stands there are sites (landmark-lakeside.js and
// `gulshan` in landmark-districts.js); this part wakes the place the player
// comes near and puts it to sleep behind them. Who is there and when:
// gulshan-places.js, gulshan-hours.js. How it runs: uttara-life.js. Nothing is
// saved but the day of the last visit.
import {fleetAhead} from './arrivals-fleet.js'
import {unpack} from './gulshan-food.js'
import {statusOf} from './gulshan-hours.js'
import {places,titles} from './gulshan-places.js'
import {createStreetSound} from './living-sound.js'
import {createLineVoice} from './living-voice.js'
import {away,placeSteps} from './uttara-life.js'
import {createWaking} from './wake-steps.js'

const {abs}=Math,row='gulshan-banani-'
// The resident of the tower stands on the forecourt out of everybody's way.
const own=new Set(['gulshan-lane',...places.map(p=>p.plot)]);own.delete('gulshan')

export function createGulshanBanani(g,scene,cam){
  let place=null,sound=null,voice=null,look=0,near=null,gap=Infinity
  const waking=createWaking()
  const heard=new Map(),site=def=>g.landmarks?.byId?.get(def.plot)          // `heard`: what was used up today
  const metres=def=>{const s=site(def);return s?away(def.areas,...s.local(g.pos.x,g.pos.z)):Infinity}
  const few=()=>g.settings?.quality==='Performance',range=()=>few()?52:70
  function wake(def){
    sound??=createStreetSound(g,{channels:4});voice??=createLineVoice(g,'audio/gulshan-banani/')
    place=waking.start({id:def.id,few:few()},placeSteps(g,scene,cam,def,site(def),{sound,voice,heard}))
  }
  function sleep(){
    place??=waking.stop();place?.dispose();place=null
    voice?.dispose();sound?.dispose();voice=sound=null
  }
  return {
    update(dt){
      if((look-=dt)<=0){
        look=.5;near=null;gap=Infinity
        if(g.clock)unpack(g)
        if(g.pos)for(const def of places){
          // Far away this is one comparison for each of the four.
          const s=site(def)
          if(!s||abs(g.pos.x-s.x)>230||abs(g.pos.z-s.z)>230)continue
          const d=metres(def);if(d<gap){gap=d;near=def}
        }
        if(near)fleetAhead()
        // Another graphics setting means another number of people.
        const here=place||waking.mark
        if(here&&(here.few!==few()||near?.id!==here.id&&gap<range()||(near?.id===here.id?gap:Infinity)>range()+22))sleep()
        if(!place&&!waking.mark&&near&&gap<range())wake(near)
      }else if(waking.mark)place=waking.step()
      if(!place||dt<=0)return
      if(near?.id===place.id)gap=metres(near)
      const awake=place
      place.update(dt,g.pos.x,g.pos.z,gap)
      if(place!==awake)return
      voice.update(dt);sound.update(dt)
      if(gap===0&&g.ledger?.living){
        const book=g.ledger.living.visits??={},key='gb-'+place.id
        if(book[key]!==g.clock.ordinal){book[key]=g.clock.ordinal;g.saveWallet?.()}
      }
    },
    prompt(){return g.type==='foot'&&!g.seat?place?.prompt():undefined},
    interact(){place?.interact()},
    input:code=>!!place?.input(code),
    clears:person=>!!person.host&&own.has(person.a?.id),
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
