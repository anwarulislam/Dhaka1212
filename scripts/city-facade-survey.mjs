// Shared survey tools for the facade checks. Works on any copy of src, so a
// saved baseline and the working tree can be measured the same way.
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'

// Paint an atlas on a canvas that ignores every stroke, which leaves the real
// tile table and surface classes for use outside a browser.
export async function load(root='.'){
  const at=file=>import(pathToFileURL(resolve(root,'src',file)).href)
  const [{readCity,places},{CELL,frontages},{design,shell,trim},{CityBlock,districtAtlas},{makeAtlas},{shopSites}]=await Promise.all(
    ['city.js','city-build-plots.js','city-build-facades.js','city-build-textures.js','arch-atlas.js','shop-stock.js'].map(at))
  const ink=new Proxy({},{get:(o,k)=>k in o?o[k]:(...args)=>
    k==='getImageData'?{data:[0,0,0,255]}:k==='createImageData'?{data:new Uint8ClampedArray(args[0]*args[1]*4)}:
    k==='measureText'?{width:10}:{addColorStop(){}},set:(o,k,v)=>{o[k]=v;return true}})
  const canvas=()=>({width:0,height:0,style:{},getContext:()=>ink,addEventListener(){}})
  const before=globalThis.document
  globalThis.document={createElement:canvas,createElementNS:canvas}
  let atlas
  try{
    let seed=5
    atlas=districtAtlas(makeAtlas(()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)))
  }finally{globalThis.document=before}
  const city=readCity(JSON.parse(readFileSync('public/dhaka/streets.json','utf8')))
  return {city,places,CELL,frontages,design,shell,trim,CityBlock,atlas,shops:shopSites(city)}
}

// The 3 by 3 tiles around each of the 30 starting points, as in the audit.
export function* sample({city,places,CELL,frontages}){
  const seen=new Set()
  for(const place of places){
    const p=city.spawn(place.id)
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
      const ix=Math.floor(p.x/CELL)+i,iz=Math.floor(p.z/CELL)+j,key=ix+','+iz
      if(seen.has(key))continue
      seen.add(key)
      for(const [n,lot] of frontages(city,ix,iz).entries())yield {id:key+'/'+n,lot,place:place.name}
    }
  }
}
// Every plot that hosts a playable shop, wherever it is on the map.
export function* hosts({city,shops,CELL,frontages}){
  for(const store of shops){
    const {x,z}=store.wall
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)
      for(const lot of frontages(city,Math.floor(x/CELL)+i,Math.floor(z/CELL)+j))
        if(Math.abs(lot.x-x)<.1&&Math.abs(lot.z-z)<.1)yield {store,lot}
  }
}
// Mirror how the game prepares a plot, including the split around a store.
export function build(kit,plot){
  const {design,shell,trim,CityBlock,atlas,shops}=kit
  const a=design({...plot})
  if(shops.some(({wall})=>Math.abs(wall.x-a.x)<.1&&Math.abs(wall.z-a.z)<.1)){
    a.storeWidth=4.9
    if(!a.upscale)for(const s of a.shops){s.sw=(a.w-4.9)/2;s.x=Math.sign(s.x)*(4.9+s.sw)/2}
  }
  const body=new CityBlock(atlas.tiles),detail=new CityBlock(atlas.tiles),goods=new CityBlock(atlas.tiles)
  shell(body,a);trim(detail,goods,a)
  return {a,body,detail,goods}
}
// Triangles in shopfront space: X along the wall, Y up, Z towards the road.
export function* triangles(a,...blocks){
  for(const b of blocks)for(let i=0;i<b.index.length;i+=3){
    const t=[]
    for(let k=0;k<3;k++){
      const n=b.index[i+k]*3,x=b.pos[n]-a.x,z=b.pos[n+2]-a.z
      t.push([x*a.fz-z*a.fx,b.pos[n+1],x*a.fx+z*a.fz])
    }
    // The high four bits hold weathering, independent of surface relief.
    yield {t,finish:b.finish[b.index[i]]&15}
  }
}
// How far the front stands forward or sits back, in 25 cm cells above the
// shops, with close detail in place. Grilles, washing, plants and colour do
// not count.
export function relief({a,body,detail},cell=.25){
  const top=a.h+3.4,cols=Math.max(1,Math.floor(a.w/cell)),rows=Math.ceil((top-4.6)/cell)
  const map=new Float32Array(cols*rows).fill(-9)
  for(const {t,finish} of triangles(a,body,detail)){
    if(finish===2||finish===7||finish===10||finish===13)continue
    const [p,q,r]=t,area=(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0])
    if(area<1e-6)continue
    const x0=Math.max(0,Math.floor((Math.min(p[0],q[0],r[0])+a.w/2)/cell)),x1=Math.min(cols-1,Math.floor((Math.max(p[0],q[0],r[0])+a.w/2)/cell))
    const y0=Math.max(0,Math.floor((Math.min(p[1],q[1],r[1])-4.6)/cell)),y1=Math.min(rows-1,Math.floor((Math.max(p[1],q[1],r[1])-4.6)/cell))
    for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){
      const x=(i+.5)*cell-a.w/2,y=(j+.5)*cell+4.6
      const u=((q[0]-x)*(r[1]-y)-(q[1]-y)*(r[0]-x))/area,v=((r[0]-x)*(p[1]-y)-(r[1]-y)*(p[0]-x))/area
      if(u<0||v<0||u+v>1)continue
      const z=u*p[2]+v*q[2]+(1-u-v)*r[2],n=j*cols+i
      if(z>map[n])map[n]=z
    }
  }
  return map
}
// Share of the elevation that moved by more than a hand's width.
export function moved(m,n){
  let changed=0,total=0
  for(let i=0;i<m.length;i++){
    const p=Math.max(-3,m[i]),q=Math.max(-3,n[i])
    if(p===-3&&q===-3)continue
    total++;if(Math.abs(p-q)>.12)changed++
  }
  return total?changed/total:0
}
