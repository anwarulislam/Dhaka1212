import {simulate} from './para-simulation.js'
import {simulateServices} from './line-demand.js'
import {places} from './city.js'

export function scheduler(g){
  let worker,request,values={},seq=0,stamp=''
  const areas=places.map(v=>v.name)
  const fallback=()=>{
    worker?.terminate();worker=null
    if(request){values=simulate(request);g.busPulse=simulateServices(request)}
  }
  try{
    worker=new Worker(new URL('./para-worker.js',import.meta.url),{type:'module'})
    worker.onmessage=({data})=>{if(data.id===seq){values=data.values;g.busPulse=data.buses}}
    worker.onerror=e=>{e.preventDefault();fallback()}
  }catch{fallback()}
  function step(){
    const c=g.clock,zone=g.city.district(g.pos)
    const key=[c.ordinal,Math.floor(c.minute/10),c.festival].join('.')
    if(key!==stamp){
      stamp=key
      request={id:++seq,clock:{...c},areas,zones:g.ledger.zones}
      if(worker)worker.postMessage(request)
      else fallback()
    }
    const previous=g.districtPulse,p=values[zone]
    if(previous?.area===zone&&p&&previous.crew!==p.crew)
      g.post(zone+' · '+p.crew+' take over the local routes from '+previous.crew+'.')
    g.districtPulse=p?{...p,area:zone}:null
  }
  return {step,reset(){seq++;stamp='';values={};request=null;g.districtPulse=g.busPulse=null}}
}
