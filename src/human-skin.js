import {DataTexture,LinearFilter,LinearMipmapLinearFilter} from 'three'

// One shared portrait map. Coordinates on the sculpt span a 190 × 236 mm
// rectangle, anchored to the eye line. RG = skin relief gradient, B = local
// pigment and A = capillary colour. Mips average the pores at street scale.
export function skinMap(){
  const size=512,n=size*size
  const relief=new Float32Array(n),pigment=new Float32Array(n),blush=new Float32Array(n)
  let seed=40412
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  function mark(map,x,y,w,h,depth){
    const minX=Math.max(0,Math.floor(x-w)),endX=Math.min(size,Math.ceil(x+w))
    const minY=Math.max(0,Math.floor(y-h)),endY=Math.min(size,Math.ceil(y+h))
    for(let j=minY;j<endY;j++)for(let i=minX;i<endX;i++){
      const r=1-((i-x)/w)**2-((j-y)/h)**2
      if(r>0)map[j*size+i]+=r*r*depth
    }
  }
  for(let i=0;i<1350;i++){
    const x=random()*size,y=random()*size,r=5+random()*24
    mark(i%2?pigment:blush,x,y,r,.76*r,random()-.5)
  }
  for(let i=0;i<20000;i++){
    const x=random()*size,y=random()*size
    const width=.6+random()**2*1.46
    mark(relief,x,y,width,width*1.28,-.4-.54*random())
    if(width>1.4)mark(pigment,x,y,width*1.43,width*1.24,-.35*random())
  }
  const mmX=x=>size*(x/190+.5),mmY=y=>size*((y+132)/236)
  // Uneven capillary branches radiate from the nose and inner cheeks.
  // Vary the density of the fine creases around each eye independently.
  for(const sign of [-1,1]){
    for(let j=0;j<68;j++){
      let x=9+random()*27,y=-11-29*random(),a=(random()-.6)*Math.PI
      for(let k=0;k<19;k++){
        x+=.37*Math.cos(a);y+=.37*Math.sin(a);a+=(random()-.5)*1.21
        mark(blush,mmX(x*sign),mmY(y),2.13,1.74,.066)
      }
    }
    for(let j=0;j<3;j++){
      const depth=.43+random()*.26,base=-6-j*2.2
      for(let k=0;k<=50;k++){
        const t=k/50,x=20+29*t,y=base-(3.4+.82*j)*Math.sin(Math.PI*t)+1.64*t
        const w=depth*Math.sin(Math.PI*t)
        mark(pigment,mmX(x*sign),mmY(y),2.5,1.46,-.37*w)
        mark(relief,mmX(x*sign),mmY(y),2,1.6,-.64*w)
      }
    }
  }
  const texture=new Uint8ClampedArray(4*n)
  for(let i=size+1;i<n-size-1;i++){
    const p=4*i
    texture[p]=128+120*(relief[i-1]-relief[i+1])
    texture[p+1]=128+120*(relief[i-size]-relief[i+size])
    texture[p+2]=128+118*pigment[i]
    texture[p+3]=128+112*blush[i]
  }
  const tex=new DataTexture(new Uint8Array(texture.buffer),size,size)
  tex.magFilter=LinearFilter;tex.minFilter=LinearMipmapLinearFilter
  tex.generateMipmaps=true;tex.needsUpdate=true
  return tex
}
