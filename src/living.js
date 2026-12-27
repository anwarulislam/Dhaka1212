// Campus life, the march and the districts share one place in the game loop.
// Each part is a module of its own with the same optional hooks. A part does
// nothing, and costs next to nothing, while the player is far from it.
//
//   update(dt)          every street frame, after the player has moved
//   prompt()/interact() E and the touch button. Return [key,label] or nothing
//   input(code)         a key press. Return true when it was used here
//   blocked(x,z)        obstacles on foot that no landmark knows
//   ground(x,z)         how high one stands here, where a part has steps or a
//                       kerb of its own. Undefined everywhere else
//   holding             true while the player must not walk
//   camera(cam,tilt,actor) take over the picture after the normal camera
//   clears(person)      true hides a standing resident who is in the way
//   help                the hint line under the map
//   rows()              cards {id,name,info,tag} for the activity menu, see outings.js
//   act(id)             a card was pressed. Return true when it was one of ours
//   sees(x,z)           inside a hall: may the camera stand here? See game.js
//   reset()             a new game or a loaded one
// `g.living.sheet` opens a board, a menu or a panel, see living-sheet.js.
import {createSheet} from './living-sheet.js'
import {createLamps} from './living-lamps.js'
import {createFooting} from './make-room.js'
import {createCampus} from './campus-ground.js'
import {createTsc} from './tsc.js'
import {createMarch} from './march.js'
import {createElection} from './election.js'
import {createBijoySarani} from './bijoy-sarani.js'
import {createNovotheatre} from './novotheatre.js'
import {createMilitaryMuseum} from './military-museum.js'
import {createPierArt} from './pier-art.js'
import {createCampusSouth} from './campus-south.js'
import {createCampusWest} from './campus-west.js'
import {createJulyMuseum} from './july-museum.js'
import {createOldLanes} from './old-lanes.js'
import {createGulshanBanani} from './gulshan-banani.js'
import {createUttaraNikunja} from './uttara-nikunja.js'
import {createArrivals} from './airport-arrivals.js'

const makers={campus:createCampus,tsc:createTsc,march:createMarch,election:createElection,bijoySarani:createBijoySarani,
  // The museum asks the planetarium for its visitors and its voice.
  novotheatre:createNovotheatre,militaryMuseum:createMilitaryMuseum,
  pierArt:createPierArt,campusSouth:createCampusSouth,campusWest:createCampusWest,july:createJulyMuseum,oldLanes:createOldLanes,gulshanBanani:createGulshanBanani,
  uttaraNikunja:createUttaraNikunja,arrivals:createArrivals}

export function createLiving(g,scene,cam,panel=()=>{},walkable){
  const parts=[],sheet=createSheet(g,panel),lamps=createLamps(scene),feet=createFooting(g,parts,walkable)
  g.living={sheet}
  for(const [name,make] of Object.entries(makers)){
    const part=make(g,scene,cam)||{}
    part.name=name;parts.push(part);g[name]=part
  }
  const find=test=>{for(const p of parts){const v=test(p);if(v)return v}}
  return {
    parts,sheet,
    prompt:()=>find(p=>p.prompt?.()),
    interact:()=>parts.find(p=>p.prompt?.())?.interact(),
    input:code=>!!find(p=>p.input?.(code)),
    blocked:feet.blocked,
    ground(x,z){for(const p of parts){const v=p.ground?.(x,z);if(v!==undefined)return v}},
    sees(x,z){for(const p of parts){const v=p.sees?.(x,z);if(v!==undefined)return v}},
    clears:person=>!!find(p=>p.clears?.(person)),
    camera(...a){for(const p of parts)p.camera?.(...a)},
    update(dt){
      // The campus cycle starts on the first day this save sees it.
      const book=g.ledger?.living
      if(book&&!book.base&&g.clock)book.base=g.clock.ordinal
      if(g.mixer)g.mixer.lightRoom=g.settings.quality==='Performance'
      for(const p of parts)p.update?.(dt)
      feet.update(dt,!!find(p=>p.holding))
      lamps.update()
    },
    reset(){for(const p of parts)p.reset?.()},
    rows:()=>parts.flatMap(p=>p.rows?.()||[]),
    act:id=>!!find(p=>p.act?.(id)),
    get holding(){return !!find(p=>p.holding)},
    // A place of remembrance: no fists, no jokes and no offers there.
    get calm(){return !!find(p=>p.calm)},
    get help(){return find(p=>p.help)}
  }
}
