// Player routes are world position, projection, street nodes, projection,
// destination. The first and last links cross the pavement and should
// never announce a turn onto or off the road.
import {banglaDigits,streetNames} from './navigation-search-names.js'

const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const dot=(a,b)=>a.dx*b.dx+a.dz*b.dz
const arrival=10
function cue(turn,metres,name){
  const {bn,en}=streetNames(name)
  return {turn,metres:Math.round(metres),street:{bn:bn||en,en:en||bn}}
}

// Query half way along the leg. The corner itself usually belongs to
// several streets and a nearest-road lookup there can give a cross street.
function edge(city,leg){
  const {a,b}=leg
  return city?.nearest?.((a.x+b.x)/2,(a.z+b.z)/2)?.edge
}

export function nextTurn(city,path){
  if(!Array.isArray(path)||path.length<2||path.some(p=>!Number.isFinite(p?.x)||!Number.isFinite(p?.z)))return null
  if(path.length<4){
    const remaining=distance(path[0],path.at(-1))
    return cue(remaining<=arrival?'arrive':'straight',remaining)
  }
  const legs=[]
  let along=0
  for(let i=2;i<path.length-1;i++){
    const a=path[i-1],b=path[i],len=distance(a,b)
    if(len<.01)continue
    legs.push({a,b,dx:(b.x-a.x)/len,dz:(b.z-a.z)/len,along})
    along+=len
  }
  // An off-street start and the goal can project to the very same kerb.
  // A driver on the other side of the plaza has not arrived yet.
  const remaining=Math.max(along+distance(path.at(-2),path.at(-1)),distance(path[0],path.at(-1)))
  if(remaining<=arrival)return cue('arrive',remaining)

  for(let i=1;i<legs.length;i++){
    const incoming=legs[i-1],first=legs[i]
    if(dot(incoming,first)>.97)continue
    // Read through a short island or a cluster of digitised points inside
    // a junction. A dogleg that rejoins the same heading is not two turns.
    let j=i
    while(j+1<legs.length&&legs[j+1].along-first.along<=7)j++
    let exit=legs[j]
    // The two arms of a divided street can be further apart. Announce a
    // single U-turn at the crossing, not a pair of successive right turns.
    for(let k=j+1;k<legs.length&&legs[k].along-first.along<=22;k++){
      if(dot(incoming,legs[k])<-.87){
        const name=edge(city,incoming)?.name
        if(name&&name===edge(city,legs[k])?.name)exit=legs[k]
        break
      }
    }
    const alignment=dot(incoming,exit)
    i=j
    if(alignment>.84||along-first.along<3)continue
    const road=edge(city,exit)
    // A bend on a single street, with no choice of exits.
    const joint=road&&[road.start,road.end].find(n=>n&&distance(n,exit.a)<.01)
    if(joint?.links?.length===2&&alignment>0&&joint.links[0].name===joint.links[1].name)continue
    // +X points east and +Z south. A clockwise change is a right turn.
    const turn=alignment<-.87?'uturn':incoming.dx*exit.dz-incoming.dz*exit.dx>0?'right':'left'
    return cue(turn,first.along,road?.name)
  }
  // With no further turns, the sign and the pin both describe the entire
  // remaining route. Count the first kerb link too, including on long rides.
  const total=distance(path[0],path[1])+along+distance(path.at(-2),path.at(-1))
  return cue('straight',total,legs.length?edge(city,legs[0])?.name:'')
}

const labels={
  left:['Left','বাঁয়ে'],right:['Right','ডানে'],uturn:['U-turn','ইউ-টার্ন']
}
export function formatTurn(next,bn=false){
  if(!next)return ''
  if(next.turn==='arrive')return bn?'পৌঁছে গেছেন':'Arrived'
  const m=Math.round(next.metres)
  const n=m>=1000?(m/1000).toFixed(1):String(m)
  const range=bn?banglaDigits(n)+(m>=1000?' কিমি':' মিটার'):n+(m>=1000?' km':' m')
  if(next.turn==='straight')return bn?range+' সোজা যান':'Continue '+range
  const action=labels[next.turn][bn?1:0]
  if(m<=8)return bn?'এখন '+action:action+' now'
  return bn?range+' পরে '+action:action+' in '+range
}
