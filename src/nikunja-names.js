// Nikunja 1 and 2 by name. The city has thirty districts whose numbers are in
// saves, shops and tests, and both Nikunjas lie between the middles of Kuril
// and Khilkhet, so whoever stands there reads one of those two names. The
// outlines of the two areas exist already as zones (district.js, from the map
// data © OpenStreetMap contributors, ODbL). This gives them their names without
// touching the thirty.
import {zoneAt} from './district.js'

const names={'nikunja-1':'Nikunja 1','nikunja-2':'Nikunja 2'}
// Undefined in the rest of the city: `areaName(x,z)??city.district({x,z})`.
export const areaName=(x,z)=>names[zoneAt(x,z)]
// For the map: where the two names stand, [x,z,name].
export const areaLabels=[[1840,-7180,'Nikunja 1'],[1745,-8030,'Nikunja 2']]
