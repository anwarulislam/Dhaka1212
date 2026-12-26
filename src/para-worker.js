import {simulate} from './para-simulation.js'
import {simulateServices} from './line-demand.js'
self.onmessage=({data})=>self.postMessage({id:data.id,values:simulate(data),buses:simulateServices(data)})
