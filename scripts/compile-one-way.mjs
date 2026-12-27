// The compact street graph has no one-way tags, and dhaka-junctions.js infers
// them only where two equally named carriageways run side by side. Round the
// Bijoy Sarani crossing that misses the links inside the crossing and turns
// one of them the wrong way. This reads the real tags from the cached map
// tiles and writes the links where the two differ, in the direction of travel.
//   node scripts/compile-one-way.mjs          writes src/one-way.json
// Reads tmp/osm/*.pbf (see compile-dhaka.mjs) and public/dhaka/streets.json
// and changes neither. The same input always gives the same file.
// Map data: OpenFreeMap / OpenMapTiles, © OpenStreetMap contributors, ODbL 1.0.
import {readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {VectorTile} from '@mapbox/vector-tile'
import {PbfReader} from 'pbf'
import {readCity} from '../src/city.js'
import * as junctions from '../src/dhaka-junctions.js'

// Old Airport Road from Jahangir Gate to Farmgate, and Bijoy Sarani from
// the metro station in the west to the link road to Tejgaon.
const areas=[[-1830,-1080,-880,340]]
const root=new URL('../',import.meta.url),tiles=new URL('tmp/osm/',root)
const φ=23.76*Math.PI/180,scale=40075016.686*Math.cos(φ)/16384
const x0=(90.4+180)*16384/360,z0=(1-Math.asinh(Math.tan(φ))/Math.PI)*8192
const X=x=>(x-x0)*scale,Z=z=>(z-z0)*scale
const city=readCity(JSON.parse(readFileSync(new URL('public/dhaka/streets.json',root),'utf8'))),guess=(junctions.inferred||junctions.carriageways)(city)

export function compile(){
  const links=[]
  for(const [ax,az,bx,bz] of areas){
    const lines=[]
    for(const file of readdirSync(tiles).filter(f=>/^\d+-\d+\.pbf$/.test(f)).sort()){
      const [x,y]=file.slice(0,-4).split('-').map(Number)
      if(X(x+1.05)<ax||X(x-.05)>bx||Z(y+1.05)<az||Z(y-.05)>bz)continue
      const roads=new VectorTile(new PbfReader(readFileSync(new URL(file,tiles)))).layers.transportation
      for(let i=0;i<(roads?.length||0);i++){
        const f=roads.feature(i),p=f.properties
        if(!/^(motorway|trunk|primary|secondary|tertiary|minor)/.test(p.class))continue
        for(const line of f.loadGeometry())lines.push({way:p.oneway||0,pts:line.map(v=>[X(x+v.x/4096),Z(y+v.y/4096)])})
      }
    }
    const inside=p=>p.x>ax&&p.x<bx&&p.z>az&&p.z<bz
    for(const e of city.nearby((ax+bx)/2,(az+bz)/2,Math.max(bx-ax,bz-az)/2)){
      if(!inside(e.start)||!inside(e.end))continue
      const way=tag(e,lines)
      if(way&&way!==guess(e)){
        const [a,b]=way>0?[e.start,e.end]:[e.end,e.start]
        links.push([a.x,a.z,b.x,b.z])
      }
    }
  }
  return links.sort((a,b)=>a[1]-b[1]||a[0]-b[0]||a[3]-b[3])
}
// The tag of the mapped line that runs along this link, 1 or -1 against the
// link's own direction, 0 without one. Nine points vote, so a crossing road
// or the other carriageway cannot win.
function tag(e,lines){
  const u=e.dx/e.length,v=e.dz/e.length,votes=new Map()
  for(let k=.1;k<.95;k+=.1){
    const x=e.start.x+e.dx*k,z=e.start.z+e.dz*k
    let near=3,way
    for(const l of lines)for(let i=1;i<l.pts.length;i++){
      const [ax,az]=l.pts[i-1],dx=l.pts[i][0]-ax,dz=l.pts[i][1]-az,len=dx*dx+dz*dz
      if(!len)continue
      const t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/len)),d=Math.hypot(x-ax-t*dx,z-az-t*dz)
      const along=(dx*u+dz*v)/Math.sqrt(len)
      if(d<near-.01&&Math.abs(along)>.8){near=d;way=l.way*Math.sign(along)}
    }
    if(way!==undefined)votes.set(way,(votes.get(way)||0)+1)
  }
  return [...votes].sort((a,b)=>b[1]-a[1])[0]?.[0]||0
}

if(process.argv[1]===new URL(import.meta.url).pathname){
  const links=compile()
  writeFileSync(new URL('src/one-way.json',root),JSON.stringify({source:'OpenFreeMap / OpenMapTiles tiles of 20 December 2026, © OpenStreetMap contributors, ODbL 1.0. Written by scripts/compile-one-way.mjs',links}).replaceAll('],[','],\n[')+'\n')
  console.log(links.length+' links')
}
