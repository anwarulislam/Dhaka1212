import * as T from 'three'

// One small tiling texture holds everything the road needs besides the grain
// of the asphalt itself. It is drawn here at start-up, from sums of smooth
// random waves and a net of cells, so nothing is downloaded or photographed.
//   r  broad staining    g  fine ragged noise
//   b  hairline cracks   a  shallow basins
// r, g and a are spread evenly over 0..1. A threshold in the shader is then
// also the share of the road it covers.
const mix32=(x,y,s)=>{
  let h=Math.imul(x+1,0x9e3779b1)^Math.imul(y+1,0x85ebca6b)^Math.imul(s+1,0xc2b2ae35)
  h=Math.imul(h^(h>>>15),0x2c1b3c6d);h=Math.imul(h^(h>>>13),0x297a2d39)
  return ((h^(h>>>16))>>>0)/4294967296
}
function waves(size,layers,seed){
  const out=new Float32Array(size*size)
  layers.forEach(([cells,gain],n)=>{
    // A random slope at every grid corner. Unlike random heights, slopes
    // leave no trace of the square grid in the finished stain.
    const gx=new Float32Array(cells*cells),gy=new Float32Array(cells*cells)
    for(let i=0;i<gx.length;i++){
      const a=mix32(i%cells,i/cells|0,seed+n*31)*Math.PI*2
      gx[i]=Math.cos(a)*gain;gy[i]=Math.sin(a)*gain
    }
    const left=new Uint16Array(size),right=new Uint16Array(size),part=new Float32Array(size),blend=new Float32Array(size)
    for(let i=0;i<size;i++){
      const u=(i+.5)*cells/size,k=u|0,f=u-k
      left[i]=k;right[i]=(k+1)%cells;part[i]=f;blend[i]=f*f*f*(f*(f*6-15)+10)
    }
    for(let j=0;j<size;j++){
      const top=left[j]*cells,low=right[j]*cells,v=blend[j],y=part[j],row=j*size
      for(let i=0;i<size;i++){
        const u=blend[i],x=part[i],a=left[i],b=right[i]
        const p=gx[top+a]*x+gy[top+a]*y,q=gx[top+b]*(x-1)+gy[top+b]*y
        const r=gx[low+a]*x+gy[low+a]*(y-1),s=gx[low+b]*(x-1)+gy[low+b]*(y-1)
        const m=p+(q-p)*u
        out[row+i]+=m+(r+(s-r)*u-m)*v
      }
    }
  })
  return out
}
function even(values){
  let lo=Infinity,hi=-Infinity
  for(const v of values){if(v<lo)lo=v;if(v>hi)hi=v}
  const bins=new Float64Array(2049),scale=2047/(hi-lo)
  for(const v of values)bins[((v-lo)*scale|0)+1]++
  for(let i=1;i<bins.length;i++)bins[i]+=bins[i-1]
  for(let i=0;i<values.length;i++){
    const u=(values[i]-lo)*scale,k=u|0
    values[i]=(bins[k]+(bins[k+1]-bins[k])*(u-k))/values.length
  }
  return values
}
// Distance to the nearest border between two cells, as a thin dark line.
function net(size,cells,seed,bend){
  const px=new Float32Array(cells*cells),py=new Float32Array(cells*cells),out=new Float32Array(size*size)
  for(let i=0;i<px.length;i++){px[i]=.12+.76*mix32(i%cells,i/cells|0,seed);py[i]=.12+.76*mix32(i%cells,i/cells|0,seed+9)}
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
    const w=bend[j*size+i]*.55
    const u=(i*cells/size+w+cells)%cells,v=(j*cells/size-w+cells)%cells,ci=u|0,cj=v|0
    let a=9,b=9
    for(let y=-1;y<2;y++)for(let x=-1;x<2;x++){
      const k=(cj+y+cells)%cells*cells+(ci+x+cells)%cells
      const dx=ci+x+px[k]-u,dy=cj+y+py[k]-v,d=dx*dx+dy*dy
      if(d<a){b=a;a=d}else if(d<b)b=d
    }
    const gap=Math.sqrt(b)-Math.sqrt(a)
    out[j*size+i]=Math.max(0,1-gap*11)
  }
  return out
}
export function wearPixels(size=512){
  const broad=even(waves(size,[[4,1],[9,.62],[19,.36],[41,.2]],3))
  const fine=even(waves(size,[[15,.8],[33,.7],[71,.6],[143,.42]],17))
  const basin=even(waves(size,[[7,1],[15,.5],[37,.24]],41))
  const crack=net(size,15,71,waves(size,[[11,1],[29,.6],[67,.4]],57))
  const data=new Uint8Array(size*size*4)
  for(let i=0;i<size*size;i++){
    data[i*4]=broad[i]*255;data[i*4+1]=fine[i]*255;data[i*4+2]=crack[i]*255;data[i*4+3]=basin[i]*255
  }
  return data
}
let shared
export function wearTexture(){
  if(shared)return shared
  const size=512
  shared=new T.DataTexture(wearPixels(size),size,size,T.RGBAFormat,T.UnsignedByteType,T.UVMapping,
    T.RepeatWrapping,T.RepeatWrapping,T.LinearFilter,T.LinearMipmapLinearFilter,4)
  shared.generateMipmaps=true;shared.needsUpdate=true
  shared.name='Road wear • stains, grit, cracks and basins'
  return shared
}
