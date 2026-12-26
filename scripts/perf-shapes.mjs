// Build every detailed person and vehicle outside the browser, then time and
// fingerprint each mesh. Two checkouts that print the same digest build the
// same bytes in the same order.
// EACH=1 node scripts/perf-shapes.mjs [source root]
import {createHash} from 'node:crypto'
import {readFileSync,existsSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'

const root=resolve(process.argv[2]||'.'),load=f=>import(pathToFileURL(resolve(root,'src',f)).href)
const noop=()=>{},pen=new Proxy({},{get:(o,k)=>k in o?o[k]:k==='measureText'?()=>({width:9}):/^create/.test(k)?()=>({addColorStop:noop}):k==='getImageData'?(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)}):noop,set:(o,k,v)=>(o[k]=v,true)})
globalThis.document={createElement:()=>({getContext:()=>pen})}

const {createWalker}=await load('streetlife-people.js'),{createVehicle}=await load('vehicles.js')
const {installPortrait}=await load('portrait-art.js'),{portraitPacks}=await load('portrait-packs.js')
const all=createHash('sha256'),out=[]
const attributes=geo=>[...Object.entries(geo.attributes),...geo.index?[['index',geo.index]]:[],
  ...Object.entries(geo.morphAttributes).flatMap(([k,list])=>list.map((a,i)=>[k+i,a]))].sort(([a],[b])=>a<b?-1:1)
function digest(geo){
  const h=createHash('sha256')
  for(const [name,a] of attributes(geo))h.update(name+a.itemSize+a.array.constructor.name).update(new Uint8Array(a.array.buffer,a.array.byteOffset,a.array.byteLength))
  const s=geo.boundingSphere
  if(s)h.update([...s.center.toArray(),s.radius].join())
  // Ranges and counts that later code reads back.
  h.update(JSON.stringify(geo.userData.ranges??null)+geo.userData.headStart)
  return h.digest('hex').slice(0,16)
}
function note(name,make){
  const t=performance.now(),object=make(),ms=performance.now()-t,parts=[]
  let vertices=0
  object.traverse?.(o=>{if(o.isMesh){parts.push(digest(o.geometry));vertices+=o.geometry.attributes.position.count}})
  const mark=createHash('sha256').update(parts.join()).digest('hex').slice(0,16)
  all.update(name+mark);out.push({name,ms,vertices,mark})
  return object
}
const types=['bike','cng','rickshaw','sedan','police','ambulance','bus','cycle']
for(const type of types)for(const hero of [false,true])note(type+(hero?' near':' far'),()=>createVehicle(type,0x2a597d,hero))
// Art replaces one shared body per drawn frame, so give every build its own.
const frame=()=>new Promise(r=>setTimeout(r,18))
const people=async label=>{
  const show=async(name,make)=>{await frame();note(label+' '+name,make)}
  for(let id=0;id<3;id++)for(const [style,cut,stitch] of [[0,0,null],[1,0,null],[2,3,'blue'],[0,1,'red'],[0,2,null]])
    await show(`hero ${id} ${style}${cut}${stitch||''}`,()=>{const w=createWalker(id);w.userData.setTailoring(cut,style,stitch);return w})
  for(let id=3;id<14;id++){
    await show(`street ${id}`,()=>createWalker(id))
    await show(`close ${id}`,()=>{const w=createWalker(id);w.userData.detail(true);return w})
    await show(`portrait ${id}`,()=>createWalker(id,{portrait:true}))
  }
  for(let id=3;id<14;id++)for(const senior of [false,true])await show(`campus ${id}${senior?' senior':''}`,()=>{
    const w=createWalker(id,{campus:true,senior});w.userData.detail(true);w.userData.setTailoring(1+id%3);return w})
}
await people('generated')
const packs=resolve(root,'public/art/portraits')
if(existsSync(packs))for(const name of portraitPacks){
  const file=readFileSync(resolve(packs,name+'.bin'))
  await installPortrait(name,file.buffer.slice(file.byteOffset,file.byteOffset+file.length))
}
await people('sculpted')
if(process.env.EACH)for(const o of out)console.log(o.mark,o.ms.toFixed(1).padStart(7),String(o.vertices).padStart(7),o.name)
const sum=f=>out.filter(o=>f(o.name)).reduce((s,o)=>s+o.ms,0).toFixed(0)
console.log(`${out.length} meshes  near vehicles ${sum(n=>n.endsWith(' near'))} ms  far vehicles ${sum(n=>n.endsWith(' far'))} ms  generated people ${sum(n=>n.startsWith('generated'))} ms  sculpted people ${sum(n=>n.startsWith('sculpted'))} ms`)
console.log('digest',all.digest('hex'))
