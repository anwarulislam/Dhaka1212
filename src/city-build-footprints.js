import {ShapeUtils,Vector2} from 'three'
import {assetUrl} from './assets.js'
import {CELL,hash,random,districtStyle,plotsAt} from './city-build-plots.js'
import {areaOf,centreOf,cutBack,samples,within} from './city-build-cut.js'
import {inMedian} from './median.js'
import {trackDistance} from './metro-corridor.js'
import {zoneAt} from './district.js'
import {storeyLimit} from './district-kits.js'

// Keep the original packed rings in memory. The hot path visits just the
// footprint offsets in each loaded cell, rather than half a million objects.
let loading,data,index
export function loadFootprints(){
  return loading??=fetch(assetUrl('dhaka/buildings.bin')).then(async response=>{
    if(!response.ok)throw Error('Could not load the Dhaka building outlines')
    const view=new DataView(await response.arrayBuffer())
    if(view.getUint32(0)!==0x44484b31)throw Error('Unsupported version of Dhaka building data')
    const cells=new Map()
    for(let i=4;i<view.byteLength;){
      const tag=view.getUint8(i)
      const x=Math.floor(view.getInt16(i+2,true)/(2*CELL))
      const z=Math.floor(view.getInt16(i+4,true)/(2*CELL))
      const key=z*10000+x
      if(!cells.has(key))cells.set(key,[])
      cells.get(key).push(i)
      i+=6+(tag&127)*(tag>=128?4:2)
    }
    data=view;index=cells
  })
}
// Blocks behind the street share the wall strips of the main frontages.
// Most rear faces were never painted, so raw cement and brick lead the mix.
const cement=[0xd9d5ca,0xc9c6bd,0xe2ddd0,0xbfbeb8],brick=0xf1e4d8
const paint={
  historic:[0xe8d3a4,0xe3cdb8,0xcfdcdc,0xe9c7b2,0xe6dcc3],
  office:[0xf1ede2,0xe6e6e0,0xe9dcc0,0xd3dde0],
  mills:[0xd3d8d6,0xc8d9cc,0xe2d5bb,0xd9d2c4],
  garden:[0xf6ecd6,0xf4f0e4,0xf2d9bb,0xdfe5d0,0xecd2c4],
  mixed:[0xf3e7cd,0xc9e2d2,0xeac8bb,0xcfe0e6,0xf1e2ab,0xeceae2]
}
const mixes={
  historic:['townhouse','townhouse','cement','redbrick','flats','gallery'],
  office:['offices','cement','flats','offices','gallery'],
  mills:['works','works','cement','redbrick','flats'],
  garden:['flats','gallery','redbrick','gallery','cement'],
  mixed:['flats','gallery','cement','redbrick','flats','cement']
}
const roof=[0xb3ada0,0xa79a88,0xbab6ab,0xa5a7a2,0xc0b8a7]

// The main street is remodelled for playable widths and footpaths, so retain
// surveyed outlines only where they cannot intersect it.
const crowds=(x,z,radius,e)=>{
  const u=x-e.start.x,v=z-e.start.z
  const t=Math.min(1,Math.max(0,(u*e.dx+v*e.dz)/(e.length*e.length)))
  const dx=u-t*e.dx,dz=v-t*e.dz
  return dx*dx+dz*dz<(radius+e.width*.5+5.1)**2
}
// A passenger of the metro looks over the first row of houses. Within sight of
// the line a house in the way of a street or a plot is cut back instead of left
// out, or whole blocks would be bare ground.
const sight=430
function* remains(city,ring,x,z,r,roads){
  yield
  const close=roads.filter(e=>crowds(x,z,r,e)),plots=[]
  const from=v=>Math.floor((v-r-20)/CELL),to=v=>Math.floor((v+r+20)/CELL)
  for(let i=from(x);i<=to(x);i++)for(let j=from(z);j<=to(z);j++){
    if(!plotsAt(city,i,j,true))yield
    for(const l of plotsAt(city,i,j))if((l.x-x)**2+(l.z-z)**2<(r+20)**2)plots.push(l)
  }
  const p=cutBack(ring,close,plots)
  if(!p)return
  yield
  for(const [u,v] of samples(p))if(city.isWater(u,v)||city.isPark?.(u,v)||city.reserved?.(u,v,1.2))return
  const c=centreOf(p)
  return within(p,c.x,c.z)&&!inMedian(city,c.x,c.z,close)?p:undefined
}

export function* backdropSteps(b,city,ix,iz,rings){
  const entries=index?.get(iz*10000+ix)
  if(!entries)return
  const cx=(ix+.5)*CELL,cz=(iz+.5)*CELL
  const roads=city.nearby(cx,cz,CELL*.71+95)
  const style=districtStyle(city.district({x:cx,z:cz}))
  const business=style==='office',historic=style==='historic'
  b.face(0,0)
  const seen=trackDistance(cx,cz,sight)<sight
  let step=0
  for(const i of entries){
    if(++step%10===0)yield
    const tag=data.getUint8(i),height=data.getUint8(i+1)
    const n=tag&127,wide=tag>=128
    let x=data.getInt16(i+2,true)*.5,z=data.getInt16(i+4,true)*.5
    let pts=[],r2=0,cursor=i+6
    for(let k=0;k<n;k++){
      const dx=(wide?data.getInt16(cursor,true):data.getInt8(cursor))*.5
      const dz=(wide?data.getInt16(cursor+2,true):data.getInt8(cursor+1))*.5
      pts.push(new Vector2(x+dx,z+dz))
      r2=Math.max(r2,dx*dx+dz*dz)
      cursor+=wide?4:2
    }
    const size=Math.sqrt(r2),seed=hash(x,z),rnd=random(seed)
    if(city.reserved?.(x,z,size)||city.isWater(x,z)||city.isPark?.(x,z))continue
    if(roads.some(e=>crowds(x,z,size,e))){
      if(!seen||size<6||size>90||areaOf(pts)<90)continue
      pts=yield* remains(city,pts,x,z,size,roads)
      if(!pts)continue
      const c=centreOf(pts)
      x=c.x;z=c.z;r2=c.r**2
    }
    // Most footprints have only the tile provider's fallback height.
    // Keep supplied multistorey heights. Infer the others by neighbourhood.
    const floors=Math.min(storeyLimit(zoneAt(x,z)),height>6?Math.min(40,Math.round(height/3.17)):
      1+Math.floor(rnd()**1.3*Math.min(size,business?12:historic?5:8)))
    const glass=floors>=7&&business&&seed%5<2,h=floors*3.17
    const strip=glass?'facade'+(26+seed%6):mixes[style][seed%mixes[style].length]
    const raw=strip==='cement'||seed%7===0,colours=raw?cement:paint[style]
    const pigment=glass?0xdfe6e6:strip==='redbrick'?brick:colours[(seed>>>5)%colours.length]
    const flat=roof[(seed>>>8)%roof.length],flank=strip==='redbrick'?'redbrick':'party'
    const sides=pts.length
    for(let j=0;j<sides;j++){
      const a=pts[j],p=pts[(j+1)%sides]
      const len=a.distanceTo(p)
      if(len<.1)continue
      // One strip of windows covers about eleven metres of a storey. Party
      // walls stretch theirs over two. The last one rises into a parapet.
      const ornament=len>4.5&&(glass||rnd()>.37)
      const levels=ornament?Math.min(13,floors):Math.ceil(Math.min(12,floors)/2)
      const columns=ornament?Math.min(4,Math.max(1,Math.round(len/11))):1
      for(let k=0;k<levels;k++){
        const bottom=k===0?-.12:h*k/levels,top=h*(k+1)/levels+(k===levels-1?.72:0)
        for(let col=0;col<columns;col++){
          const vertex=(s,y)=>[a.x+(p.x-a.x)*s/columns,y,a.y+(p.y-a.y)*s/columns]
          b.quad(vertex(col+1,bottom),vertex(col,bottom),vertex(col,top),vertex(col+1,top),
            pigment,ornament?strip:flank,ornament?.96:.9,k===0?.55:.95)
        }
      }
    }
    rings?.push(pts)
    const tri=ShapeUtils.triangulateShape(pts,[])
    for(const [p,q,r] of tri){
      const pos=k=>[pts[k].x,h,pts[k].y]
      b.quad(pos(p),pos(r),pos(q),pos(q),flat,'plaster')
      b.index.length-=3
    }
    if(sides>8||r2<28)continue
    // Stair heads and tanks sit along the longer axis of the roof.
    const far=pts.reduce((m,p)=>Math.hypot(p.x-x,p.y-z)>Math.hypot(m.x-x,m.y-z)?p:m)
    const u=(far.x-x)*.32,v=(far.y-z)*.32
    if(seed%3!==2)b.box(x+u,h,z+v,2.7,2.5,2.7,pigment,'render')
    if(seed%2===0){
      b.box(x-u,h+.9,z-v,1.7,1.2,1.5,seed%5===0?0x3c6f9c:0xcac6ba,'render')
      b.box(x-u,h,z-v,1,.9,.9,0x9a958a,'render')
    }
  }
}

// Offline scene exporters still consume a whole tile synchronously.
export function cityBackdrop(...args){
  const steps=backdropSteps(...args)
  while(!steps.next().done){}
}

// Draw in local metres. Caller owns clipping, fill style and world transform.
// Keep path batches small on the tightly packed Old Dhaka map.
export function drawBlocks(ctx,x,z,r){
  if(!index||r<=0)return
  const maxI=Math.floor((x+r)/CELL),maxJ=Math.floor((z+r)/CELL)
  let count=0
  ctx.beginPath()
  for(let j=Math.floor((z-r)/CELL);j<=maxJ;j++){
    for(let k=Math.floor((x-r)/CELL);k<=maxI;k++){
      const entries=index.get(j*10000+k)
      if(!entries)continue
      for(const i of entries){
        const px=.5*data.getInt16(i+2,true),pz=.5*data.getInt16(i+4,true)
        if((px-x)**2+(pz-z)**2>r*r)continue
        const tag=data.getUint8(i),wide=tag>=128
        let cursor=i+6
        for(let n=0;n<(tag&127);n++){
          const u=px+(wide?data.getInt16(cursor,true):data.getInt8(cursor))*.5
          const v=pz+(wide?data.getInt16(cursor+2,true):data.getInt8(cursor+1))*.5
          if(n)ctx.lineTo(u,v)
          else ctx.moveTo(u,v)
          cursor+=wide?4:2
        }
        ctx.closePath()
        if(++count%128===0){ctx.fill();ctx.beginPath()}
      }
    }
  }
  if(count%128)ctx.fill()
}
