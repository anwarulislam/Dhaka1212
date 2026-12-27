// A visit to the July memorial museum at the former Ganabhaban, and to the
// Parliament precinct across the canal.
import {createSangsad} from './sangsad-visit.js'
import {createJuly} from './july-visit.js'
import {fromWorld as precinct} from './sangsad-map.js'
import {fromWorld as garden} from './july-map.js'
import {laid as avenue} from './sangsad-grounds.js'
import {paved as street} from './july-grounds.js'
import './july-museum.css'

export function createJulyMuseum(g,scene,cam){
  const sangsad=createSangsad(g,scene,cam),museum=createJuly(g,scene,cam),days=[sangsad.day,museum.day].filter(Boolean)
  const find=ask=>{for(const d of days){const v=ask(d);if(v)return v}}
  return {sangsad,museum,
    update(dt){sangsad.update(dt,museum.cover);museum.update(dt)},
    prompt:()=>find(d=>d.prompt?.()),
    interact:()=>days.find(d=>d.prompt?.())?.interact(),
    input:code=>find(d=>d.input?.(code)),
    blocked:(x,z)=>find(d=>d.blocked?.(x,z)),
    // The paving outside the fences runs on to the city's footpath, and the lawn
    // to Mirpur Road, further than the plots do. There only we know the height.
    ground(x,z){
      if(!(sangsad.node&&avenue(...precinct(x,z))||museum.node&&street(...garden(x,z)))||g.pos.y>.6)return
      if(g.landmarks.height(x,z)===undefined&&!g.city.surface(x,z,2.44)&&g.city.footpaths.canStand(x,z))return 0
    },
    clears:p=>find(d=>d.clears?.(p)),
    sees:(x,z)=>museum.sees(x,z),
    camera(cam){museum.camera(cam)},
    get help(){return find(d=>d.help)},
    // Lawns and rooms where nobody races, fights or rings.
    get calm(){return !!find(d=>d.calm)},
    rows:()=>days.flatMap(d=>d.rows?.()||[]),
    act:id=>find(d=>d.act?.(id)),
    reset(){sangsad.reset();museum.reset()}
  }
}
