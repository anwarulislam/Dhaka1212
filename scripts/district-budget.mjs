// Count what the buildings cost around every fixed camera of district-views,
// without a browser: triangles for the shells in sight, the close detail and
// the goods, and the tallest sign canvas. Works on any copy of src.
//   node scripts/district-budget.mjs [root of the copy] [ids,with,commas]
import {load,build} from './city-facade-survey.mjs'
import {views} from './district-views.mjs'
import {visibility,blockDistance} from '../src/city-build-stream.js'
import {zoneAt} from '../src/district.js'

const [root='.',only]=process.argv.slice(2)
const kit=await load(root),{CELL,city,frontages}=kit
const cache=new Map()
function tile(ix,iz){
  const key=ix+','+iz
  if(!cache.has(key)){
    const sum={lots:0,shell:0,near:0,goods:0,boards:0,zones:{},forms:{}}
    for(const lot of frontages(city,ix,iz)){
      if(city.reserved?.(lot.x-lot.fx*lot.d/2,lot.z-lot.fz*lot.d/2,Math.max(lot.d,lot.w)*.55))continue
      const {a,body,detail,goods}=build(kit,lot)
      sum.lots++;sum.shell+=body.index.length/3;sum.near+=detail.index.length/3;sum.goods+=goods.index.length/3
      const zone=zoneAt(lot.x,lot.z)??'-'
      sum.zones[zone]=(sum.zones[zone]??0)+1
      for(const h of a.look?.houses??[a]){const f=h.look?.form??a.special;(sum.forms[f]??=[0,0])[0]++}
    }
    cache.set(key,sum)
  }
  return cache.get(key)
}
const {radius,trim,goods}=visibility('High')
for(const [id,{at:[x,z]}] of Object.entries(views)){
  if(only&&!only.split(',').includes(id))continue
  const u=Math.floor(x/CELL),v=Math.floor(z/CELL),n=Math.ceil(radius/CELL)
  const sum={lots:0,shell:0,near:0,goods:0},zones={},forms={}
  for(let ix=u-n;ix<=u+n;ix++)for(let iz=v-n;iz<=v+n;iz++){
    const d=blockDistance(x,z,ix,iz)
    if(d>radius)continue
    const t=tile(ix,iz)
    sum.lots+=t.lots;sum.shell+=t.shell
    if(d<=trim)sum.near+=t.near
    if(d<=goods)sum.goods+=t.goods
    for(const [k,m] of Object.entries(t.zones))zones[k]=(zones[k]??0)+m
    for(const [k,[m]] of Object.entries(t.forms))forms[k]=(forms[k]??0)+m
  }
  console.log(id.padEnd(20),'lots',String(sum.lots).padStart(4),'shell',String(sum.shell).padStart(7),'per lot',String(Math.round(sum.shell/sum.lots)).padStart(4),'near',String(sum.near).padStart(6),'goods',String(sum.goods).padStart(6),JSON.stringify(zones),process.argv.includes('--forms')?JSON.stringify(forms):'')
}
