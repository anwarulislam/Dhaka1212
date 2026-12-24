// Run in the project root after scripts/compile-dhaka.mjs. The input is
// the same set of local vector tiles. Footprints retain their map projection,
// source height and exterior ring. Courtyards, annexes below 26 m² and tiny
// facade notches are discarded for the distance meshes.
// © OpenStreetMap contributors, ODbL 1.0. OpenFreeMap / OpenMapTiles.
import {readFileSync,writeFileSync} from 'node:fs'
import {VectorTile} from '@mapbox/vector-tile'
import {PbfReader} from 'pbf'

const phi=23.76*Math.PI/180
const scale=40075016.686*Math.cos(phi)/16384
const x0=(90.4+180)*16384/360,z0=(1-Math.asinh(Math.tan(phi))/Math.PI)*8192
const buffer=Buffer.alloc(32*1024*1024)
buffer.write('DHK1')
let n=4,buildings=0,vertices=0

for(let x=12303;x<=12308;x++)for(let z=7071;z<=7081;z++){
  const file='tmp/osm/'+x+'-'+z+'.pbf'
  const layer=new VectorTile(new PbfReader(readFileSync(file))).layers.building
  if(!layer)continue
  for(let i=0;i<layer.length;i++){
    const f=layer.feature(i)
    if(f.type!==3||f.properties.render_min_height>1)continue
    for(const ring of f.loadGeometry()){
      if(ring.length<4)continue
      ring.pop()
      const pts=[]
      let area=0,l=Infinity,r=-Infinity,b=Infinity,t=-Infinity
      for(let k=0;k<ring.length;k++){
        const p=ring[k],q=ring[(k+1)%ring.length]
        area+=p.x*q.y-p.y*q.x
        const x2=Math.round((x+p.x/layer.extent-x0)*scale*2)
        const z2=Math.round((z+p.y/layer.extent-z0)*scale*2)
        pts.push({x:x2,z:z2})
        l=Math.min(l,x2);r=Math.max(r,x2);t=Math.max(t,z2);b=Math.min(b,z2)
      }
      if(area*(scale/layer.extent)**2<52||r-l<6||t-b<6)continue
      const px=Math.round((l+r)/2),pz=Math.round((t+b)/2)
      // Avoid duplicated polygons in the overlap margin of adjacent tiles.
      if(Math.floor(x0+px/(2*scale))!==x||Math.floor(z0+pz/(2*scale))!==z)continue
      for(let k=pts.length-1;k>=0&&pts.length>3;k--){
        const p=pts[k],s=pts[(k+pts.length-1)%pts.length],e=pts[(k+1)%pts.length]
        const dx=e.x-s.x,dz=e.z-s.z
        const d=dx*(p.z-s.z)-dz*(p.x-s.x)
        if(d*d<=(dx*dx+dz*dz)*.95)pts.splice(k,1)
      }
      if(pts.length>126)continue
      const wide=(r-l>=253||t-b>=253)
      buffer[n++]=pts.length+(wide?128:0)
      buffer[n++]=Math.max(3,Math.min(180,Math.round(f.properties.render_height||5)))
      n=buffer.writeInt16LE(px,n)
      n=buffer.writeInt16LE(pz,n)
      for(const p of pts){
        if(wide){
          n=buffer.writeInt16LE(p.x-px,n)
          n=buffer.writeInt16LE(p.z-pz,n)
        }else{
          n=buffer.writeInt8(p.x-px,n)
          n=buffer.writeInt8(p.z-pz,n)
        }
      }
      buildings++;vertices+=pts.length
    }
  }
}
writeFileSync('public/dhaka/buildings.bin',buffer.subarray(0,n))
console.log({buildings,vertices,bytes:n})
