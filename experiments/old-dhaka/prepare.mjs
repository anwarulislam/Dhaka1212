// Produce the exact same camera track, collision raster and shop data for
// both engines from the authored game. Run after export-scene.mjs.
import {mkdirSync,readFileSync,writeFileSync,copyFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {resolve,join} from 'node:path'
import assert from 'node:assert/strict'
import {readCity} from '../../src/city.js'
import {shopSites} from '../../src/shop-stock.js'
import {sitesFor} from '../../src/landmarks.js'
import {frontages,CELL} from '../../src/city-build-plots.js'
import {design} from '../../src/city-build-facades.js'
import {cityBackdrop,loadFootprints} from '../../src/city-build-footprints.js'
import {pedestrianSpace} from '../../src/pedestrian-space.js'
import {lines} from '../../src/shop-lines.js'

const navOnly=process.argv.includes('--navigation-only')
const out=navOnly?resolve('tmp/compare12/offline-grid'):resolve(import.meta.dirname,'Unreal/Content/CompareData')
const inputs=resolve('tmp/compare12/assets')
mkdirSync(out,{recursive:true})
const city=readCity(JSON.parse(readFileSync('public/dhaka/streets.json')))
const {x,z,yaw}=city.spawn(0),sites=shopSites(city),tea=sites.find(s=>s.id==='tea')
const landmarks=sitesFor(city)
city.reserved=(x,z,r=0)=>landmarks.some(a=>a.contains(x,z,r)||a.path(x,z,r))
const prior=globalThis.fetch
try{
  globalThis.fetch=async u=>{assert.equal(u,'/dhaka/buildings.bin');return new Response(readFileSync('public/dhaka/buildings.bin'))}
  await loadFootprints()
}finally{globalThis.fetch=prior}
const space=pedestrianSpace(city)
const block={index:[],face(){},quad(){this.index.push(1,2,3,1,3,4)},box(){}}
const isShop=lot=>sites.some(({wall})=>Math.abs(wall.x-lot.x)<.1&&Math.abs(wall.z-lot.z)<.1)
let frontCount=0,backCount=0
for(let i=Math.floor(x/CELL)-1;i<=Math.floor(x/CELL)+1;i++)for(let j=Math.floor(z/CELL)-1;j<=Math.floor(z/CELL)+1;j++){
  const lots=frontages(city,i,j).filter(l=>!city.reserved(l.x-l.fx*l.d*.5,l.z-l.fz*l.d*.5,Math.max(l.d,l.w)*.55)||isShop(l)).map(design)
  const rings=[]
  cityBackdrop(block,city,i,j,rings)
  space.register(lots,rings)
  frontCount+=lots.length
  backCount+=rings.length
}
const meta=navOnly?{}:JSON.parse(readFileSync(join(inputs,'metadata.json')))
const spawn=meta.street?.player?.position??[1.17*Math.cos(yaw),0,-1.17*Math.sin(yaw)]
const door=[tea.door.x-x,tea.door.z-z],start=[spawn[0],spawn[2]]
const cars=(meta.street?.vehicles??[]).map(v=>{
  const [cx,,cz]=v.position,s=Math.sin(v.yaw),c=Math.cos(v.yaw)
  return (a,b)=>Math.abs((a-cx)*c-(b-cz)*s)<v.w/2+.19&&Math.abs((a-cx)*s+(b-cz)*c)<v.l/2+.19
})
const side=601,grid=Buffer.alloc(side*side)
for(let i=0;i<grid.length;i++){
  const a=((i%side)-300)/10,b=(Math.floor(i/side)-300)/10
  grid[i]=+(space.canStand(x+a,z+b)&&!cars.some(hit=>hit(a,b)))
}
assert.ok(!space.canStand(tea.wall.x,tea.wall.z))
assert.ok(space.canStand(tea.door.x,tea.door.z))
const price=tea.stock.find(([id])=>id==='chai')[2]
const sample={start,yaw,door,price,frontCount,backCount,cars:cars.length}
const write=(name,data)=>writeFileSync(join(out,name),data)
write('walk.bin',grid)
write('start.txt',[...start,yaw,...door,price].join(' ')+'\n')
console.log('Street clearance grid',sample)
if(!navOnly){
  // Identical camera samples for the GLB imports, independent of the live
  // game. Arrays are [eye xyz, forward xyz, vertical FOV in degrees].
  const pose=({position,forward,fovY})=>[...position,...forward,fovY]
  const street=pose(meta.street.camera),interior=pose(meta.tea.camera)
  const turn=Array.from({length:241},(_,i)=>{
    const a=i*Math.PI/120,s=Math.sin(a),c=Math.cos(a)
    const [x,y,z,u,v,w,f]=street
    return [x,y,z,u*c+w*s,v,w*c-u*s,f]
  })
  const counter=[.09,1.62,-1.03,.321*16/9-.09,-.19,-1.61,48]
  const phases=[
    {name:'street',seconds:5,poses:[street]},
    {name:'pan',seconds:5,poses:turn},
    {name:'interior',seconds:4,poses:[interior]},
    {name:'counter',seconds:4,poses:[counter]}
  ]
  for(const p of phases)for(const frame of p.poses)assert.ok(frame.length===7&&frame.every(Number.isFinite))
  write('route.json',JSON.stringify({phases}))
  for(const [label,i] of [['hello',0],['cup',6]]){
    const [from,duration]=lines.tea[i]
    write(label+'.pcm',execFileSync('ffmpeg',['-v','error','-ss',String(from),'-t',String(duration),'-i','public/audio/shops/tea.mp3','-ac','1','-ar','24000','-f','s16le','-']))
  }
  for(const f of ['dhaka/NOTICE.txt','licenses/credits.txt','humans/CREDITS.txt'])copyFileSync('public/'+f,join(out,f.replace('/','-')))
  console.log('Prepared matched views, original dialogue and credits at',out)
}
