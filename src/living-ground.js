// Ground beside the plots of Living Dhaka that the city keeps free of houses,
// poles, trees and carts of its own. The places themselves are fetched when
// the player comes near, and by then the streets around them may be standing.
// So the city learns this at the start, from the plans alone.
import {crossingGround} from './bijoy-plan.js'
import {inYard} from './campus-south-plan.js'
import {beyond,frame,fromWorld} from './sangsad-map.js'
import {bridgeGround} from './uttara-plan.js'

const {abs}=Math
export function keepGround({city,landmarks}){
  const taken=city?.reserved,site=id=>landmarks?.byId?.get(id)
  if(!taken)return
  const parts=[],market=site('rajlaxmi')
  parts.push(crossingGround)
  // The yard of the children's academy behind the stalls at Doyel Chattar.
  if(site('doyel'))parts.push((x,z,r)=>z>3440&&z<3552&&x>-24&&x<206&&inYard(x,z,r*.7))
  // The grounds of the Parliament reach further than its two plots.
  if(site('sangsad'))parts.push((x,z,r)=>abs(x-frame.x)<800&&abs(z-frame.z)<700&&beyond(...fromWorld(x,z),r))
  // So does the footbridge at Rajlaxmi, down to the middle of the highway.
  if(market)parts.push((x,z,r)=>abs(x-market.x)<130&&abs(z-market.z)<90&&bridgeGround(...market.local(x,z),r))
  city.reserved=(x,z,r=0)=>taken(x,z,r)||parts.some(f=>f(x,z,r))
}
