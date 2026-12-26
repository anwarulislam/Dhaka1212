import {ShapeUtils,Vector2} from 'three'
import {assetUrl} from './assets.js'
import {CELL,hash,random,districtStyle} from './city-build-plots.js'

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
const walls=[0xb2b8b6,0xb7aa94,0xd9d4bd,0xcc9b76,0xc5b6a6,0xa4b7a8,0xa0b9bd,0xcbbb9b,0xb0b4b4]
const roof=[0x748484,0x887a69,0x8b8580,0x8d8581,0x798686]
const brick=0xae9281

function visible(x,z,radius,roads){
  for(const e of roads){
    const u=x-e.start.x,v=z-e.start.z
    const t=Math.min(1,Math.max(0,(u*e.dx+v*e.dz)/(e.length*e.length)))
    const dx=u-t*e.dx,dz=v-t*e.dz
    // The main street is remodelled for playable widths and footpaths,
    // so retain surveyed outlines only where they cannot intersect it.
    if(dx*dx+dz*dz<(radius+e.width*.5+5.1)**2)return false
  }
  return true
}

export function* backdropSteps(b,city,ix,iz,rings){
  const entries=index?.get(iz*10000+ix)
  if(!entries)return
  const cx=(ix+.5)*CELL,cz=(iz+.5)*CELL
  const roads=city.nearby(cx,cz,CELL*.71+95)
  const style=districtStyle(city.district({x:cx,z:cz}))
  const business=style==='office',historic=style==='historic'
  b.face(0,0)
  let step=0
  for(const i of entries){
    if(++step%10===0)yield
    const tag=data.getUint8(i),height=data.getUint8(i+1)
    const n=tag&127,wide=tag>=128
    const x=data.getInt16(i+2,true)*.5,z=data.getInt16(i+4,true)*.5
    const pts=[]
    let r2=0,cursor=i+6
    for(let k=0;k<n;k++){
      const dx=(wide?data.getInt16(cursor,true):data.getInt8(cursor))*.5
      const dz=(wide?data.getInt16(cursor+2,true):data.getInt8(cursor+1))*.5
      pts.push(new Vector2(x+dx,z+dz))
      r2=Math.max(r2,dx*dx+dz*dz)
      cursor+=wide?4:2
    }
    if(city.reserved?.(x,z,Math.sqrt(r2))||!visible(x,z,Math.sqrt(r2),roads)||city.isWater(x,z)||city.isPark?.(x,z))continue
    const seed=hash(x,z),rnd=random(seed)
    // Most footprints have only the tile provider's fallback height.
    // Keep supplied multistorey heights. Infer the others by neighbourhood.
    const floors=height>6?Math.min(40,Math.round(height/3.17)):
      1+Math.floor(rnd()**1.3*Math.min(Math.sqrt(r2),business?12:historic?5:8))
    const glass=floors>=7&&business||floors>=10
    const h=floors*3.17
    const pigment=glass?0x9baaaa:walls[seed%walls.length],flat=roof[seed%roof.length]
    for(let j=0;j<n;j++){
      const a=pts[j],p=pts[(j+1)%n]
      const len=a.distanceTo(p)
      if(len<.1)continue
      const ornament=len>4.5&&(glass||rnd()>.37)
      const levels=ornament?Math.min(13,floors):1
      const columns=ornament?Math.min(4,Math.max(1,Math.round(len/10))):1
      for(let k=0;k<levels;k++){
        const bottom=k===0?-.12:h*k/levels,top=h*(k+1)/levels
        const tex=ornament?'facade'+(glass?26+seed%6:(seed+7*k)%21):seed%5===0?'brick':'concrete'
        for(let col=0;col<columns;col++){
          const vertex=(s,y)=>[a.x+(p.x-a.x)*s/columns,y,a.y+(p.y-a.y)*s/columns]
          b.quad(vertex(col+1,bottom),vertex(col,bottom),vertex(col,top),vertex(col+1,top),
            tex==='brick'?brick:pigment,tex,.91,k===0?.55:.93)
        }
      }
    }
    rings?.push(pts)
    const tri=ShapeUtils.triangulateShape(pts,[])
    for(const [p,q,r] of tri){
      const pos=k=>[pts[k].x,h,pts[k].y]
      b.quad(pos(p),pos(r),pos(q),pos(q),flat,'concrete')
      b.index.length-=3
    }
    if(n===4&&r2>32&&seed%3===0){
      b.box(x,h,z,3.14,2.58,3.15,pigment,'concrete')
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
