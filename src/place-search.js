import {places,projection} from './city.js'
import {districtAliases,searchKinds,shopAliases,siteAliases,streetAliases,streetNames} from './navigation-search-names.js'
import {areaName} from './nikunja-names.js'

// Keep destination IDs and the exact original stop (including airport spots,
// shop doors and campus gates) shared by search, pins and the dropdown.
export function mapDestinations(city,shops,landmarks,extras=new Map()){
  const rows=new Map()
  function add(id,kind,point,name,bn,aliases=[],district=city.district(point)){
    rows.set(id,{id,kind,point,name,bn,aliases,district})
  }
  for(const p of places){
    const [bn,...aliases]=districtAliases(p.name)
    add(String(p.id),'district',city.spawn(p.id),p.name,bn,aliases,p.name)
  }
  for(const s of shops)add(s.id,'shop',s.stop,s.name,s.bn,shopAliases(s),areaName(s.stop.x,s.stop.z)||places[s.district].name)
  for(const s of landmarks){
    const kind=s.civic||(s.dining?'dining':s.university?'university':s.id.endsWith('-rail')?'rail':s.gateway?'airport':'landmark')
    const bn=kind==='rail'&&s.bn&&!s.bn.includes('স্টেশন')?s.bn+' রেলওয়ে স্টেশন':s.bn
    // The campus relay is in Bashundhara, even where the nearest
    // district spawn is across the interchange in Kuril.
    const campus=['nsu','iub','aiub'].includes(s.id)&&'Bashundhara'
    add('visit-'+s.id,kind,s.target,s.name,bn,siteAliases(s),s.district||s.region||campus||city.district(s.target))
  }
  for(const [id,p] of extras){
    const kind=p.flight?'flight':p.dock?'cycle':'airport'
    add(id,kind,p,p.name,p.bn,kind==='airport'?[id.slice(6)]:[])
  }
  return rows
}

function normalize(value){
  return value.normalize().toLowerCase().replace(/[০-৯]/g,d=>d.charCodeAt(0)-0x09e6)
    .replace(/[\u200b-\u200d\ufeff]/g,'').replace(/[^\p{L}\p{M}\p{N}]+/gu,' ').trim()
    .replace(/\b(?:rd|road)\s*(?:no|number)?\s*(?=\d)/g,'road ')
    .replace(/(?:রোড|সড়ক)\s*(?:নং|নম্বর)?\s*(?=\d)/g,'road ')
}
const keys=labels=>[...new Set(labels.filter(Boolean).map(normalize).filter(Boolean))]
const compact=text=>text.replaceAll(' ','')
function index(row){
  const names=keys([row.name,row.bn]),aliases=keys(row.aliases)
  const words=[...names,...aliases,...keys(searchKinds[row.kind])].join(' ').split(' ')
  const region=keys([row.district,...districtAliases(row.district)]).join(' ').split(' ')
  const short=[...names,...aliases].map(compact)
  return {row,names,aliases,words,region,short}
}

// Cache only static road geometry. Keep same-named roads in different
// districts separate, and pick a reachable point near the player at query time.
const roadCache=new WeakMap()
function roadIndex(city){
  if(roadCache.has(city))return roadCache.get(city)
  const roads=new Map()
  for(const edge of city.segments){
    if(!edge.name||!edge.length)continue
    const x=edge.start.x+edge.dx*.5,z=edge.start.z+edge.dz*.5,district=areaName(x,z)||city.district({x,z})
    const {bn,en}=streetNames(edge.name)
    const key=(en||edge.name)+'|'+district
    if(!roads.has(key)){
      roads.set(key,{kind:'street',id:'street-'+edge.id,name:en||edge.name,bn,district,edges:[],aliases:streetAliases(edge.name)})
    }
    roads.get(key).edges.push(edge)
  }
  const rows=Array.from(roads.values(),index)
  roadCache.set(city,rows)
  return rows
}
function roadPoint(row,pos){
  let nearest
  for(const edge of row.edges){
    const p=projection(pos.x,pos.z,edge)
    if(!nearest||p.distance<nearest.distance)nearest=p
  }
  // Keep the pin a few metres inside this segment at a junction.
  const {edge,t}=nearest,pad=Math.min(.5,5/edge.length),f=Math.max(pad,Math.min(1-pad,t))
  return {x:edge.start.x+edge.dx*f,z:edge.start.z+edge.dz*f,name:row.name,bn:row.bn}
}

function score({names,aliases,words,region,short},query,tokens,flat){
  if(names.includes(query))return 0
  if(aliases.includes(query)||short.includes(flat))return 1
  if(names.some(s=>s.startsWith(query))||aliases.some(s=>s.startsWith(query)))return 2
  // A district can qualify another term in either order, but should not
  // match every shop in the area all by itself.
  let hits=0
  for(const token of tokens){
    if(words.some(w=>w.startsWith(token)))hits++
    else if(!region.some(w=>w.startsWith(token)))return -1
  }
  return hits?3:-1
}

export function createPlaceSearch(city,destinations){
  const entries=[...destinations.values()].filter(row=>row.kind!=='street').map(index)
  return (text,pos,limit=8)=>{
    const query=normalize(text),tokens=query.split(' '),flat=compact(query),results=[]
    if(!query&&text.trim())return results
    function collect(item){
      const row=item.row
      if(!query&&row.kind==='district')return
      const rank=query?score(item,query,tokens,flat):0
      if(rank<0)return
      const point=row.point||roadPoint(row,pos)
      const distance=Math.hypot(point.x-pos.x,point.z-pos.z)
      results.push({...row,point,rank,distance})
    }
    entries.forEach(collect)
    if(query)roadIndex(city).forEach(collect)
    return results.sort((a,b)=>a.rank-b.rank||a.distance-b.distance).slice(0,limit)
  }
}
