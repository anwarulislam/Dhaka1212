// Campus life, the march and the districts share one place in the game loop.
// Each part is a module of its own with the same optional hooks. A part does
// nothing, and costs next to nothing, while the player is far from it.
//
//   update(dt)          every street frame, after the player has moved
//   prompt()/interact() E and the touch button. Return [key,label] or nothing
//   input(code)         a key press. Return true when it was used here
//   blocked(x,z)        moving obstacles on foot
//   holding             true while the player must not walk
//   camera(cam,tilt,actor) take over the picture after the normal camera
//   clears(person)      true hides a standing resident who is in the way
//   help                the hint line under the map
//   rows()              cards for the activity menu, see outings.js
//   act(id)             a card was pressed. Return true when it was one of ours
//   reset()             a new game or a loaded one
import {createTsc} from './tsc.js'
import {createMarch} from './march.js'
import {createElection} from './election.js'
import {createBijoySarani} from './bijoy-sarani.js'
import {createJulyMuseum} from './july-museum.js'
import {createOldLanes} from './old-lanes.js'
import {createGulshanBanani} from './gulshan-banani.js'
import {createUttaraNikunja} from './uttara-nikunja.js'
import {createArrivals} from './airport-arrivals.js'

const makers={tsc:createTsc,march:createMarch,election:createElection,bijoySarani:createBijoySarani,
  july:createJulyMuseum,oldLanes:createOldLanes,gulshanBanani:createGulshanBanani,
  uttaraNikunja:createUttaraNikunja,arrivals:createArrivals}

export function createLiving(g,scene,cam){
  const parts=[]
  for(const [name,make] of Object.entries(makers)){
    const part=make(g,scene,cam)||{}
    part.name=name;parts.push(part);g[name]=part
  }
  const find=test=>{for(const p of parts){const v=test(p);if(v)return v}}
  return {
    parts,
    prompt:()=>find(p=>p.prompt?.()),
    interact:()=>parts.find(p=>p.prompt?.())?.interact(),
    input:code=>!!find(p=>p.input?.(code)),
    blocked:(x,z)=>!!find(p=>p.blocked?.(x,z)),
    clears:person=>!!find(p=>p.clears?.(person)),
    camera(...a){for(const p of parts)p.camera?.(...a)},
    update(dt){for(const p of parts)p.update?.(dt)},
    reset(){for(const p of parts)p.reset?.()},
    rows:()=>parts.flatMap(p=>p.rows?.()||[]),
    act:id=>!!find(p=>p.act?.(id)),
    get holding(){return !!find(p=>p.holding)},
    get help(){return find(p=>p.help)}
  }
}
