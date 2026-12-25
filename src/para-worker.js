import {simulate} from './para-simulation.js'
self.onmessage=({data})=>self.postMessage({id:data.id,values:simulate(data)})
