// Tatibazar, Shankhari Bazar and Chawk as living places. The houses are sites
// (landmark-old-lanes.js); this part wakes the one the player comes near and
// puts it to sleep again behind him. See old-lane-life.js.
import {createStreetSound} from './living-sound.js'
import {createLineVoice} from './living-voice.js'
import {laneSteps,placeIds,planOf} from './old-lane-life.js'
import {shopsOf} from './old-lane-plan.js'
import {statusOf} from './old-lane-hours.js'
import {createWaking} from './wake-steps.js'

const {abs,hypot,max}=Math
const titles={'tatibazar-lane':'Tatibazar · Side lane',shankhari:'Shankhari Bazar','chawk-lane':'Chawk Bazar · Side lane'}

export function createOldLanes(g,scene,cam){
  let place=null,sound=null,voice=null,look=0,near=null,gap=Infinity
  const waking=createWaking()
  const heard=new Map()                                  // the first remark of the day, by place
  const sites=()=>placeIds.map(id=>g.landmarks?.byId?.get(id)).filter(Boolean)
  // Metres to the edge of the plot, 0 on it.
  const away=site=>{
    const [u,v]=site.local(g.pos.x,g.pos.z),{w,d}=planOf(site.id).plot
    return hypot(max(0,abs(u)-w/2),max(0,abs(v)-d/2))
  }
  const few=()=>g.settings?.quality==='Performance',range=()=>few()?62:84
  function wake(site){
    sound??=createStreetSound(g,{channels:4});voice??=createLineVoice(g,'audio/old-lanes/')
    place=waking.start({id:site.id,few:few()},laneSteps(g,scene,cam,site,{sound,voice,heard}))
  }
  function sleep(){
    place??=waking.stop();place?.dispose();place=null
    voice?.dispose();sound?.dispose();voice=sound=null
  }
  return {
    update(dt){
      if((look-=dt)<=0){
        look=.5;near=null;gap=Infinity
        if(g.pos)for(const s of sites()){
          // Far away it is one comparison for each place.
          if(abs(g.pos.x-s.x)>170||abs(g.pos.z-s.z)>170)continue
          const d=away(s);if(d<gap){gap=d;near=s}
        }
        // Another graphics setting means another number of people.
        const here=place||waking.mark
        if(here&&(here.few!==few()||near?.id!==here.id&&gap<range()||(near?.id===here.id?gap:Infinity)>range()+22))sleep()
        if(!place&&!waking.mark&&near&&gap<range())wake(near)
      }else if(waking.mark)place=waking.step()
      if(!place||dt<=0)return
      if(near?.id===place.id)gap=away(near)
      place.update(dt,g.pos.x,g.pos.z,gap)
      voice.update(dt);sound.update(dt)
      if(place.inside&&g.ledger?.living){
        const book=g.ledger.living.visits??={},key='old-'+place.id
        if(book[key]!==g.clock.ordinal){book[key]=g.clock.ordinal;g.saveWallet?.()}
      }
    },
    prompt(){return g.type==='foot'&&!g.seat?place?.prompt():undefined},
    interact(){place?.interact()},
    input:code=>!!place?.input(code),
    // Every site has one resident who always stands at the same spot. Here the
    // crowd would walk through that person, and has more to say.
    clears:person=>!!person.host&&placeIds.includes(person.a?.id),
    blocked:(x,z)=>!!place&&gap<12&&place.blocked(x,z),
    solid:(x,z,r)=>!!place&&gap<12&&place.solid(x,z,r),
    camera(...a){place?.camera(...a)},
    get help(){return place?.help},
    // One line for each lane: what is going on there now.
    rows(){
      return sites().map(s=>({id:'old-lane-'+s.id,name:titles[s.id],...statusOf(s.id,shopsOf(planOf(s.id)),g.clock)}))
    },
    act(id){
      const site=sites().find(s=>'old-lane-'+s.id===id)
      if(!site)return false
      g.waypoint=g.target={...site.road,name:titles[site.id],landmark:site.id};g.pathTime=0
      g.living?.sheet?.close?.();g.alert?.(titles[site.id]+' pinned on your map')
      return true
    },
    reset(){sleep();look=0;heard.clear()},
    get place(){return place},get gap(){return gap},get heard(){return heard},sleep
  }
}
