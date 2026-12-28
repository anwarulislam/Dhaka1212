// Campus life, the march and the districts share one place in the game loop.
// Each part is a module of its own with the same optional hooks. A part does
// nothing, and costs next to nothing, while the player is far from it.
//
//   update(dt)          every street frame, after the player has moved
//   prompt()/interact() E and the touch button. Return [key,label] or nothing
//   input(code)         a key press. Return true when it was used here
//   blocked(x,z)        obstacles on foot that no landmark knows
//   solid(x,z,r)        the same for wheels: may a vehicle not go there? See
//                       createWheelRoom in make-room.js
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
import {unpack} from './iftar-bag.js'
import {createCampus} from './campus-ground.js'
import {keepGround} from './living-ground.js'
// What a part needs is fetched when the player is this close to it, in metres.
// That is half a minute in a fast car, and a player elsewhere never loads it.
// The list of activities asks for all parts, since each may have a card there.
const near=900
// The campus tells the city from the start which ground it takes, and fetches
// the ground itself when somebody comes near.
const always={campus:createCampus}
const makers={
  tsc:[()=>import('./tsc.js').then(m=>m.createTsc),[-428,3112]],
  march:[()=>import('./march.js').then(m=>m.createMarch),[-448,2750]],
  election:[()=>import('./election.js').then(m=>m.createElection),[-330,3010]],
  bijoySarani:[()=>import('./bijoy-sarani.js').then(m=>m.createBijoySarani),[-1118,-495]],
  // The museum shares its visitors and their voices with the planetarium.
  novotheatre:[()=>import('./novotheatre.js').then(m=>m.createNovotheatre),[-1299,-422]],
  militaryMuseum:[()=>import('./military-museum.js').then(m=>m.createMilitaryMuseum),[-1299,-422]],
  pierArt:[()=>import('./pier-art.js').then(m=>m.createPierArt),[-412,3060],[-1316,105],[762,3337],[1941,3557],[-3238,-5384],[-3641,-7367]],
  campusSouth:[()=>import('./campus-south.js').then(m=>m.createCampusSouth),[-140,3480],[-300,3700]],
  campusWest:[()=>import('./campus-west.js').then(m=>m.createCampusWest),[-560,2900],[-466,2620]],
  july:[()=>import('./july-museum.js').then(m=>m.createJulyMuseum),[-2672,-585],[-2185,-262]],
  oldLanes:[()=>import('./old-lanes.js').then(m=>m.createOldLanes),[890,5400],[-510,4878],[854,5098]],
  gulshanBanani:[()=>import('./gulshan-banani.js').then(m=>m.createGulshanBanani),[57,-3498],[1132,-3334],[1500,-3000],[1300,-4600]],
  uttaraNikunja:[()=>import('./uttara-nikunja.js').then(m=>m.createUttaraNikunja),[-160,-11950],[2039,-7394],[1896,-8158]],
  arrivals:[()=>import('./airport-arrivals.js').then(m=>m.createArrivals),[1251,-9587],[900,-10200]]
}

export function createLiving(g,scene,cam,panel=()=>{},walkable){
  const parts=[],sheet=createSheet(g,panel),lamps=createLamps(scene),feet=createFooting(g,parts,walkable)
  const waiting=Object.entries(makers).map(([name,[load,...at]],order)=>({name,load,at,order,asked:null,retry:0}))
  g.living={sheet}
  keepGround(g)
  for(const [name,make] of Object.entries(always)){
    const part=make(g,scene,cam)||{}
    part.name=name;part.order=-1;parts.push(part);g[name]=part
  }
  // A part joins in its fixed place: the first one with an offer gets the key.
  const fetch=w=>w.asked??=w.load().then(make=>{
    const part=make(g,scene,cam)||{}
    part.name=w.name;part.order=w.order;g[w.name]=part
    parts.push(part);parts.sort((a,b)=>a.order-b.order);waiting.splice(waiting.indexOf(w),1)
  }).catch(error=>{console.warn('Could not load '+w.name,error);w.asked=null;w.retry=performance.now()+8000})
  let looked=0,bag=0
  function look(){
    if(!waiting.length||performance.now()<looked)return
    looked=performance.now()+400
    for(const w of [...waiting])if(performance.now()>w.retry&&w.at.some(([x,z])=>Math.hypot(g.pos.x-x,g.pos.z-z)<near))fetch(w)
  }
  const find=test=>{for(const p of parts){const v=test(p);if(v)return v}}
  return {
    parts,sheet,
    get complete(){return !waiting.length},
    all:()=>Promise.all(waiting.map(fetch)),
    prompt:()=>find(p=>p.prompt?.()),
    interact:()=>parts.find(p=>p.prompt?.())?.interact(),
    input:code=>!!find(p=>p.input?.(code)),
    blocked:feet.blocked,
    solid(x,z,r){for(const p of parts)if(p.solid?.(x,z,r))return true;return false},
    ground(x,z){for(const p of parts){const v=p.ground?.(x,z);if(v!==undefined)return v}},
    sees(x,z){for(const p of parts){const v=p.sees?.(x,z);if(v!==undefined)return v}},
    clears:person=>!!find(p=>p.clears?.(person)),
    camera(...a){for(const p of parts)p.camera?.(...a)},
    update(dt){
      // The campus cycle starts on the first day this save sees it.
      const book=g.ledger?.living
      if(book&&!book.base&&g.clock)book.base=g.clock.ordinal
      if((bag-=dt)<=0){bag=.5;if(g.clock)unpack(g)}
      if(g.mixer)g.mixer.lightRoom=g.settings.quality==='Performance'
      look()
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
