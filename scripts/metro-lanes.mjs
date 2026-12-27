// How the traffic gets past a pier. Lets the drivers of the game pass a column
// at some place, on every street beside it, in every lane they keep and with
// every way in and out, and tells what the column does to them.
// compile-dhaka-overlays.mjs asks before it puts a pier down, and the tests ask
// again for every pier that stands.
import {readFileSync} from 'node:fs'
import {clamp} from '../src/metro-geometry.js'

// city-life.js keeps the line of a driver to itself, so this part is cut out of
// its text: whatever changes there counts here at once. It gets the imports it
// uses, except for the piers. The only one that anybody sees is the one that is
// being tried.
const at=name=>new URL('../src/'+name,import.meta.url).href
const text=readFileSync(new URL(at('city-life.js')),'utf8'),imports=/^import \{(.+)\} from '\.\/(.+)'$/gm
const part=text.slice(0,Math.max(0,text.indexOf('export function createCityLife'))).replace(/^import .*$/gm,'').replace(/^export /gm,'')
if(!/^function network\(city\)\{/m.test(part)||!/^function project\(c\)\{/m.test(part))
  throw Error('metro-lanes.mjs does not find network() and project() in city-life.js any more')
const uses=[...text.matchAll(imports)].map(([,names,file])=>
  [names.split(',').filter(n=>n!=='closestPier'&&new RegExp('\\b'+n+'\\b').test(part)),file]).filter(([names])=>names.length)
const {network,project,stand}=await import('data:text/javascript,'+encodeURIComponent(`
${uses.map(([names,file])=>`import {${names}} from '${at(file)}'`).join('\n')}
let pier
const closestPier=(x,z,r)=>pier&&(pier.x-x)**2+(pier.z-z)**2<r*r?pier:undefined
export const stand=p=>{pier=p}
${part}
export {network,project}`))

const hypot=Math.hypot
// Widths and lengths from traffic.js. `curb` is for those who stay beside the
// kerb, which all rickshaws and CNGs do, and some of the others.
const fleet=[['bus',2.42,9.6],['sedan',1.84,4.55],['bike',.8,2.1],['sedan',1.84,4.55,true],['cng',1.37,2.68,true],['rickshaw',1.26,2.72,true],['bike',.8,2.1,true]]
// The body of a column with its painted stripes, without the low collar.
export const shaft=1.1
// How far around a pier people make room for it, with something to spare.
const reach=12
// Metres to the side within one metre of the way. Whoever swings around a pier
// stays below 1, whoever changes sides is thrown by 2 to 5.
export const leap=1.2

export function lanes(roads){
  const graph=network(roads),known=new Map(),wide=(e,type)=>e.width>=(type==='bus'?8.5:4.5)
  const open=(edge,back)=>{const f=graph.direction(edge);return !f||f===(back?-1:1)}
  const follows=(p,q)=>p.dx*q.dx+p.dz*q.dz>=-.59
  const put=(c,t)=>{c.station=t;project(c)}
  // Everybody who can come along a street, with the line they keep where
  // nothing is in the way: x and z for each metre.
  function ways(edge){
    if(known.has(edge))return known.get(edge)
    const all=[]
    stand(null)
    for(const back of [false,true])if(edge.width>=4.5&&open(edge,back)){
      const e=graph.lane(edge,back)
      const ins=graph.links(e.a).filter(q=>q!==edge).map(q=>graph.lane(q,q.start===e.a)).filter(q=>open(q.edge,q.a===q.edge.end)&&follows(q,e))
      const outs=graph.links(e.b).filter(q=>q!==edge).map(q=>graph.lane(q,q.end===e.b)).filter(q=>open(q.edge,q.a===q.edge.end)&&follows(e,q))
      for(const [type,w,l,curb=false] of fleet)if(wide(edge,type)){
        const into=ins.filter(q=>wide(q.edge,type)),on=outs.filter(q=>wide(q.edge,type))
        // On a long street the two corners do not reach each other.
        const pairs=e.l>30?[...into.map(a=>[a,null]),...on.map(b=>[null,b]),...into.length||on.length?[]:[[null,null]]]:
          (into.length?into:[null]).flatMap(a=>(on.length?on:[null]).map(b=>[a,b]))
        for(const [previous,next] of pairs){
          const c={type,w,l,curb,segment:e,previous,next,terminal:false,pos:{x:0,z:0,set(x,y,z){this.x=x;this.z=z}},rig:{rotation:{}}}
          const line=new Float32Array((Math.ceil(e.l)+1)*2)
          for(let i=0;i<line.length/2;i++){put(c,Math.min(i,e.l));line[i*2]=c.pos.x;line[i*2+1]=c.pos.z}
          all.push({c,line,back})
        }
      }
    }
    known.set(edge,all)
    return all
  }
  // Metres from the closest edge of a carriageway, negative on the asphalt.
  function kerb(near,x,z){
    let d=9
    for(const e of near){
      const t=clamp(((x-e.start.x)*e.dx+(z-e.start.z)*e.dz)/(e.length*e.length),0,1)
      d=Math.min(d,hypot(x-e.start.x-e.dx*t,z-e.start.z-e.dz*t)-e.width/2)
    }
    return d
  }
  // The worst a column at (x, z) does to anybody: metres of a body inside it,
  // metres over a kerb, and metres to the side at once, for whoever is on one
  // side of the column before a bend and on the other after it.
  return function harm(x,z,radius=shaft){
    const worst={touch:0,over:0,jump:0},near=roads.nearby(x,z,24),pier={x,z,radius}
    const lists=near.map(edge=>{
      const a=((x-edge.start.x)*edge.dx+(z-edge.start.z)*edge.dz)/edge.length
      return a<-reach||a>edge.length+reach?null:{a,l:edge.length,list:ways(edge)}
    })
    stand(pier)
    for(const {a,l,list} of lists.filter(Boolean))for(const {c,line,back} of list){
      const mid=back?l-a:a,first=Math.max(0,Math.floor(mid-reach)),last=Math.min(line.length/2-1,Math.ceil(mid+reach))
      let close=false
      for(let i=first;i<=last&&!close;i++)close=(line[i*2]-x)**2+(line[i*2+1]-z)**2<81
      if(!close)continue
      let u,v
      for(let i=first;i<=last;i++){
        put(c,Math.min(i,l))
        const X=c.pos.x,Z=c.pos.z,px=X-line[i*2],pz=Z-line[i*2+1],away=hypot(px,pz)
        if(u!==undefined)worst.jump=Math.max(worst.jump,hypot(px-u,pz-v))
        u=px;v=pz
        const dx=-Math.sin(c.yaw),dz=-Math.cos(c.yaw),along=Math.abs((x-X)*dx+(z-Z)*dz),cross=Math.abs((x-X)*dz-(z-Z)*dx)
        worst.touch=Math.max(worst.touch,radius-hypot(Math.max(0,along-c.l/2),Math.max(0,cross-c.w/2)))
        if(away>.25){
          const off=kerb(near,X,Z)+c.w/2
          if(off>worst.over&&off>.1&&off>kerb(near,line[i*2],line[i*2+1])+c.w/2+.1)worst.over=off
        }
      }
    }
    stand(null)
    return worst
  }
}
