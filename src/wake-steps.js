// Waking a place of a district, its crowd, ways, stalls and cars, takes several
// times what one frame can spare. Their builders are generators that pause
// between the parts; this runs them one part a frame. Where no frames are
// drawn, as in tests and behind the map, everything is made at once.
import {complete,underway} from './build-ahead.js'

export function createWaking(){
  let steps=null,mark=null
  const end=s=>{steps=mark=null;return s}
  return {
    // Who is being woken: whatever `start` was told, or null.
    get mark(){return mark},
    // Both return the place once it is finished.
    start(who,job){steps=job;mark=who;return underway()?null:end(complete(job))},
    step(){
      let s
      try{s=steps.next()}catch(error){end();throw error}
      return s.done?end(s.value):null
    },
    // Half a place cannot be taken down again, so the rest is made first.
    stop(){return steps?end(complete(steps)):null}
  }
}
