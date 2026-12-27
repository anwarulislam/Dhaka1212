// Old Dhaka, lane by lane: Shankhari Bazar, a goldsmiths' side lane beside
// Tatibazar Road and a wholesale side lane at Chawk. The plans say what is
// measured and what is made up; src/old-lanes.js brings them to life.
import {lanes} from './old-lane-plan.js'
import {shankhari} from './shankhari-plan.js'
import {silverLane} from './old-lane-silver.js'
import {chawkLane} from './chawk-lane.js'
import {shankhariBazar} from './shankhari-bazar.js'

export const sites=[
  {...shankhari.plot,build:shankhariBazar},
  {...lanes['tatibazar-lane'].plot,build:silverLane},
  {...lanes['chawk-lane'].plot,build:chawkLane}
]
