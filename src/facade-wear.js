// Levels 1–15 fit alongside the material ID in the existing coating byte.
// A zero upper nibble is reserved for unassigned backdrop geometry.
import {hash} from './city-build-plots.js'

export function wearLevel(lot){
  const {look,glass,factory,old,historic,upscale,x,z}=lot
  // The same fresh paint parameter also controls balcony and render details.
  // Fixed Story lots have no plan, so use their centre on both corner faces.
  const fresh=look?.fresh??hash(x,z)/4294967296
  const exposure=(old||historic) ? .24 : (factory||look?.mix==='mills') ? .14 : upscale ? -.13 : 0
  const age=.12+exposure+(1-fresh)*.73-(glass ? .13 : 0)
  return Math.max(1,Math.min(15,Math.round(15*age)))
}
