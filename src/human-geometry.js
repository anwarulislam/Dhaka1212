import * as T from 'three'
import { Batch } from './streetlife-geometry.js'

export const PI=Math.PI,TAU=2*PI, sin=Math.sin,cos=Math.cos
export const mix=(a,b,t)=>a+(b-a)*t
export const sat=x=>Math.min(1,Math.max(0,x))
export const smooth=(a,b,x)=>{const t=sat((x-a)/(b-a));return t*t*(3-2*t)}
export const rng=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
export const shade=(c,q,r=q,g=q)=>[
  ((c>>>16)&255)*q,((c>>>8)&255)*r,(c&255)*g
]
const table=Array.from({length:256},(_,n)=>new T.Color().setRGB(n/255,0,0,T.SRGBColorSpace).r)
const linear=x=>table[Math.max(0,Math.min(255,Math.floor(x)))]
export const cloth=0,skin=1,metal=2,leather=3,hair=4,glass=5,print=6,jamdani=7,khadi=8,groom=9,patch=10,check=11,denim=12
export const kantha=13,alpana=14,brocade=15

// A single skinned draw has a per-vertex material channel. This keeps a
// whole crowd cheap while allowing distinct metal, leather and skin response.
export class HumanMesh extends Batch {
  constructor(hero){
    super(true)
    this.hero=hero;this.kind=cloth;this.surface=[]
    this.blend=null
  }
  point(x,y,z,col,u=0,v=0) {
    this.p.push(x,y,z)
    if(typeof col==='number')this.c.push(table[(col>>16)&255],table[(col>>8)&255],table[col&255])
    else this.c.push(linear(col[0]),linear(col[1]),linear(col[2]))
    this.uv.push(u,v);this.surface.push(this.kind+(this.dye?16*Number(this.dye):0))
    if(this.blend) {
      const [other,t]=this.blend(x,y,z)
      this.bones.push(this.joint,other,0,0);this.weights.push(1-t,t,0,0)
    } else {
      this.bones.push(this.joint,0,0,0);this.weights.push(1,0,0,0)
    }
  }
  geometry(){
    const g=super.geometry()
    g.setAttribute('surface',new T.Float32BufferAttribute(this.surface,1))
    return g
  }
  grid(nx,ny,sample,wrap=false,invert=false){
    const stride=nx+(wrap?0:1),first=this.p.length/3
    for(let j=0;j<=ny;j++)for(let i=0;i<stride;i++){
      sample(i/nx,j/ny,i,j)
      if(j===ny||i===nx)continue
      const a=first+j*stride+i,b=first+j*stride+(i+1)%stride
      if(invert){this.tri(a,a+stride,b);this.tri(b,a+stride,b+stride)}
      else{this.tri(a,b,a+stride);this.tri(b,b+stride,a+stride)}
    }
  }
  path(points,r,c,sides=5,steps=points.length-1,closed=false) {
    const pts=points.map(v=>new T.Vector3(...v))
    const curve=new T.CatmullRomCurve3(pts,closed)
    const centers=curve.getPoints(steps)
    let across=new T.Vector3()
    this.grid(sides,steps,(u,t,i,j)=>{
      const pos=centers[j]
      const tangent=new T.Vector3().subVectors(centers[Math.min(j+1,steps)],centers[Math.max(j-1,0)]).normalize()
      if(i===0) {
        if(j===0)across.set(Math.abs(tangent.x)>.8?0:1,0,Math.abs(tangent.x)>.8?1:0)
        across.addScaledVector(tangent,-across.dot(tangent)).normalize()
      }
      const q=typeof r==='function'?r(t):r
      const top=new T.Vector3().crossVectors(tangent,across).normalize()
      const v=pos.clone().addScaledVector(across,q*cos(u*TAU)).addScaledVector(top,q*sin(u*TAU))
      this.point(v.x,v.y,v.z,c)
    },true)
  }
}

// The print atlas repeats via local garment UVs and stays attached as the
// skin deforms. Patterns are drawn at startup and shared across the cast.
function prints(){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=1536
  const c=canvas.getContext('2d'),rand=rng(393)
  const tile=(index,bg,draw)=>{
    c.save()
    c.translate((index%3)*512,Math.floor(index/3)*512)
    c.beginPath();c.rect(0,0,512,512);c.clip()
    c.fillStyle=bg;c.fillRect(0,0,512,512)
    draw()
    c.restore()
  }
  tile(0,'#153934',()=>{
    // Overlapping copper and muted green fronds for Babu's camp shirt.
    for(let j=0;j<4;j++)for(let i=0;i<4;i++){
      const x=(i+.5+rand()*.48)*128,y=(j+.25+rand()*.43)*128
      const rot=rand()*Math.PI*2,scale=.54+rand()*.6
      const ink=['#cdb07a','#799078','#657867','#ccb283','#cf9964'][Math.floor(rand()*5)]
      for(let m=-1;m<=1;m++)for(let n=-1;n<=1;n++){
        c.save();c.translate(x+m*512,y+n*512);c.rotate(rot);c.scale(scale,scale)
        c.fillStyle=c.strokeStyle=ink;c.lineWidth=2.7
        c.beginPath();c.moveTo(0,69);c.bezierCurveTo(-14,-3,-5,-41,21,-81);c.stroke()
        for(let k=0;k<12;k++){
          const t=k/12,y=44-120*t,x=-5-6*t+26*t*t
          const span=46*Math.sin(.39+2.56*t)
          for(const side of [-1,1]){
            const d=span*side
            c.beginPath();c.moveTo(x,y)
            c.quadraticCurveTo(x+d*.51,y-19,x+d+8*t,y-19-12*t)
            c.quadraticCurveTo(x+d*.52,y-9,x,y+1)
            c.fill()
          }
        }
        c.restore()
      }
    }
  })
  const rhombus=(x,y,r,h,col)=>{
    c.fillStyle=col;c.beginPath();c.moveTo(x,y-h);c.lineTo(x+r,y)
    c.lineTo(x,y+h);c.lineTo(x-r,y);c.closePath();c.fill()
  }
  // Jamdani-inspired staggered floral buti with a narrow woven border.
  for(let i=1;i<=2;i++)tile(i,i===1?'#951729':'#f2e7cd',()=>{
    const dark=i===1,ink=dark?'#efc87c':'#b89667',thread=dark?'#c04839':'#d8c5a4'
    for(let j=0;j<8;j++)for(let k=0;k<5;k++){
      const x=77+k*87+(j%2)*37,y=31+j*64
      const size=dark?1:.8
      c.save();c.translate(x,y);c.scale(size,size)
      for(let h=0;h<4;h++){
        c.rotate(Math.PI*.5)
        rhombus(0,-11,4,9,thread)
        rhombus(0,-10,2,4.5,ink)
        rhombus(9,-9,2.1,2.3,ink)
      }
      rhombus(0,0,4,4,ink)
      c.restore()
    }
    for(let k=0;k<2;k++){
      c.save();c.translate(k*512,0);c.scale(k?-1:1,1)
      c.fillStyle=thread;c.fillRect(0,0,41,512)
      c.fillStyle=ink
      for(const x of [2,6,11,35,40,46])c.fillRect(x,0,2,512)
      for(let j=0;j<16;j++){
        rhombus(23,16+j*32,8,13,ink)
        rhombus(23,16+j*32,4,7,thread)
      }
      c.restore()
    }
  })
  tile(4,'#d74d1c',()=>{
    c.fillStyle='#f8e8c2'
    for(let i=0;i<3;i++){
      const x=23+i*50
      c.beginPath();c.moveTo(x,111);c.lineTo(x+39,111);c.lineTo(x+104,254)
      c.lineTo(x+39,401);c.lineTo(x,401);c.lineTo(x+64,254);c.fill()
    }
    c.font='italic 900 106px sans-serif';c.fillText('1212',222,284,262)
    c.font='bold 41px sans-serif';c.fillText('D H A K A',221,360,244)
  })
  tile(5,'#ffffff',()=>{
    for(let j=0;j<2;j++){
      c.fillStyle='#201d2577'
      for(let i=0;i<8;i++)c.fillRect(i*64+7,0,23,512)
      for(let i=0;i<8;i++)c.fillRect(i*64+42,0,3,512)
      c.fillStyle='#dfc99499'
      for(let i=0;i<4;i++)c.fillRect(i*128+35,0,4,512)
      c.translate(512,0);c.rotate(PI*.5)
    }
  })
  // The lower row of the existing print atlas holds the tailor's fabrics.
  // Stagger the rows so that each block wraps neatly at the sleeve seam.
  tile(6,'#133666',()=>{
    c.strokeStyle='#89c5d6';c.lineWidth=2.2;c.setLineDash([5,3])
    for(let j=0;j<8;j++)for(let i=-1;i<4;i++){
      const x=(i+.5)*128+(j%2)*64,y=j*64+32
      c.beginPath()
      c.moveTo(x-64,y);c.lineTo(x,y-32);c.lineTo(x+64,y);c.lineTo(x,y+32);c.closePath()
      c.stroke()
      for(const side of [-1,1]){
        rhombus(x+side*18,y,14,6,'#498eaf')
        rhombus(x,y+side*11,5,8,'#dcd0aa')
      }
      rhombus(x,y,4,4,'#f9e7b1')
    }
  })
  tile(7,'#f4e4c5',()=>{
    for(let j=0;j<4;j++)for(let i=-1;i<4;i++){
      c.save();c.translate((i+.5)*128+(j%2)*64,j*128+64)
      for(let k=0;k<8;k++){
        c.rotate(PI*.25)
        c.fillStyle=k%2?'#c34132':'#932f2d'
        c.beginPath();c.moveTo(0,-36)
        c.quadraticCurveTo(13,-23,0,-9);c.quadraticCurveTo(-13,-23,0,-36);c.fill()
        rhombus(0,-44,2.5,5,'#9d422d')
      }
      c.fillStyle='#ce9039';c.beginPath();c.arc(0,0,7,0,TAU);c.fill()
      c.restore()
    }
  })
  tile(8,'#0c443e',()=>{
    for(let j=0;j<4;j++)for(let i=-1;i<4;i++){
      c.save();c.translate((i+.5)*128+(j%2)*64,j*128+64)
      for(let a=0;a<2;a++){
        c.scale(a?-1:1,1)
        c.strokeStyle='#397160';c.lineWidth=3.5;c.beginPath();c.moveTo(0,-64)
        c.bezierCurveTo(0,-8,117,-51,0,64);c.stroke()
        c.fillStyle='#b69152';c.beginPath();c.moveTo(0,27)
        c.bezierCurveTo(14,14,24,15,20,-8);c.quadraticCurveTo(5,-3,0,27);c.fill()
        rhombus(29,-24,2.8,5,'#8bb69d')
      }
      rhombus(0,-8,6,16,'#fad091');rhombus(0,-29,3,4,'#ead49d')
      c.restore()
    }
  })
  const tex=new T.CanvasTexture(canvas)
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  return tex
}

let material
export function tailoredMaterial(){
  if(material)return material
  material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.86})
  if(typeof document==='undefined')return material
  const pattern=prints()
  const pixels=new Uint8Array(256*256*4),rand=rng(1728)
  const hairs=Float32Array.from({length:256},()=>rand()*147+34)
  for(let j=0;j<256;j++)for(let i=0;i<256;i++){
    const k=(j*256+i)*4,n=rand()
    pixels[k]=n*255
    pixels[k+1]=rand()*255
    pixels[k+2]=hairs[i]+n*63
    pixels[k+3]=105+49*cos(TAU*(i+j)*.25)+68*n
  }
  const grain=new T.DataTexture(pixels,256,256)
  grain.wrapS=grain.wrapT=T.RepeatWrapping
  grain.magFilter=T.LinearFilter;grain.minFilter=T.LinearMipmapLinearFilter;grain.generateMipmaps=true;grain.needsUpdate=true
  material.onBeforeCompile=shader=>{
    shader.uniforms.outfitDye={value:new T.Color(0)};shader.uniforms.printAtlas={value:pattern};shader.uniforms.tailoringGrain={value:grain}
    shader.vertexShader='attribute float surface; varying float surfaceId; varying vec3 textile; varying vec2 textileUV;\n'+shader.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\n surfaceId=surface; textile=position; textileUV=uv;')
    shader.fragmentShader='uniform vec3 outfitDye; uniform sampler2D printAtlas; uniform sampler2D tailoringGrain; varying float surfaceId; varying vec3 textile; varying vec2 textileUV;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 grainCoord=vec2(textile.x + textile.z*.62, textile.y-textile.z*.69);
        vec4 coarse=texture2D(tailoringGrain,grainCoord*.67)-.5;
        vec4 fine=texture2D(tailoringGrain,grainCoord*5.8)-.5;
        float grain=fine.r;
        float fabric=mod(surfaceId,16.);
        float leatherMask=1.-step(.45,abs(fabric-3.));
        float skinMask=1.-step(.45,abs(fabric-1.));
        float metalMask=1.-step(.45,abs(fabric-2.));
        float glassMask=1.-step(.45,abs(fabric-5.));
        float groomMask=1.-step(.45,abs(fabric-9.));
        float hairMask=1.-step(.45,abs(fabric-4.))+groomMask;
        float denimMask=1.-step(.45,abs(fabric-12.));
        if((fabric>5.5 && fabric<11.5 && groomMask<.5)||fabric>12.5){
          float tile=floor(fabric+.5)-(fabric>12.5?7.:6.);
          vec2 uv=(fract(textileUV)*.986+.007+vec2(mod(tile,3.),2.-floor(tile/3.)))/3.;
          diffuseColor.rgb*=textureGrad(printAtlas,uv,dFdx(textileUV)/3.,dFdy(textileUV)/3.).rgb;
        }
        // The tagged panels alone accept pigment. Use luminance to retain
        // the original leather wear, shadowing and woven print beneath it.
        if(surfaceId>=16. && dot(outfitDye,vec3(1.))>0.){
          float value=dot(diffuseColor.rgb,vec3(.24,.61,.15));
          float clothShade=fabric==13.||fabric==15.?min(1.25,value*18.):
            fabric==3.?min(.91,value*18.):fabric==6.?min(1.35,value*5.6):
            fabric==7.?min(1.18,value*3.72):value;
          vec3 color=outfitDye*clothShade;
          // Uniform dye on campus actors covers every sewn panel. The
          // heroes retain visible embroidery on lighter cloth.
          float preserve=fabric==13.||fabric==15.?1.:1.-step(7.5,fabric);
          diffuseColor.rgb=surfaceId>=32. ? outfitDye*value*1.19 :
            mix(color,diffuseColor.rgb,smoothstep(.11,.46,value)*preserve*.85);
        }
        // Woven cotton has a fine cross grain, unlike smooth bare skin.
        // Fade the waves below two pixels per thread to avoid moire in
        // the moving street camera. No extra texture or material binding.
        float cotton=1.-clamp(skinMask+leatherMask+metalMask+glassMask+hairMask,0.,1.);
        vec2 yarn=grainCoord*vec2(2875.,3040.);
        vec2 band=1.-smoothstep(vec2(1.2),vec2(3.14),fwidth(yarn));
        vec2 thread=band*sin(yarn+coarse.rg*.46);
        float warp=cotton*dot(thread,vec2(.069,.061));
        diffuseColor.rgb*=1.+warp;
        float strands=0.;
        if(groomMask>.5){
          strands=texture2D(tailoringGrain,vec2(textileUV.x,textileUV.y*.08)).b-.5;
          diffuseColor.rgb*=1.+1.03*strands;
        }
        diffuseColor.rgb*=1.+(grain*.29+coarse.r*.094)*(1.+1.34*leatherMask)+denimMask*(.61*coarse.a+.24*coarse.g);
        diffuseColor.rgb*=1.+skinMask*vec3(.064,-.075,-.103)*coarse.g;
        // Skin oil favours the brow and bridge. Use bind-space positions
        // so fine pigment and roughness never slide over the moving skin.
        float face=skinMask*smoothstep(1.476,1.553,textile.y)*(1.-smoothstep(-.081,-.041,textile.z));
        float bridge=(1.-smoothstep(.012,.044,abs(textile.x)));
        float oil=face*max(.8*smoothstep(1.627,1.663,textile.y),bridge);
        float flush=face*smoothstep(.017,.04,abs(textile.x))*(1.-smoothstep(.007,.026,abs(textile.y-1.588)));
        diffuseColor.rgb*=1.+vec3(.054,-.024,-.051)*flush+vec3(.025,.014,-.006)*oil;
        // A little chromatic scattering keeps the eye sockets, philtrum
        // and ears warm in shadow without bleaching the skin pigment.
        float lum=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(lum),face*.054);
        float mouth=face*(1.-smoothstep(.015,.026,abs(textile.x)))
          *(1.-smoothstep(.005,.012,abs(textile.y-1.542)))
          *(1.-smoothstep(-.109,-.096,textile.z));
        float freckles=face*smoothstep(.27,.48,coarse.r)*smoothstep(.31,.48,fine.g);
        diffuseColor.rgb*=1.-freckles*vec3(.27,.34,.32);
      `)
      .replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        roughnessFactor=clamp(.83-skinMask*.254-metalMask*.59-glassMask*.69-leatherMask*.31-hairMask*.18-oil*.107+grain*.143+coarse.r*.115-strands*.343-mouth*.201,.13,.94);
      `).replace('#include <metalnessmap_fragment>',`
        #include <metalnessmap_fragment>
        metalnessFactor=metalMask*.72+glassMask*.26;
      `).replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        vec3 fibre=vec3(fine.rg+coarse.rg*.49,0.);
        normal=normalize(normal+(fibre-normal*dot(fibre,normal))*(.084+.109*leatherMask+.09*denimMask-.039*face+warp));
      `).replace('#include <opaque_fragment>',`
        // A soft warm bounce in the skin's grazing angles keeps lower lids,
        // ears and fingers readable under the cool light of shop windows.
        float contour=1.-abs(dot(normal,normalize(vViewPosition)));
        float wrap=contour*contour;
        outgoingLight.rgb+=skinMask*diffuseColor.rgb*(.094+vec3(.31,.126,.076)*wrap);
        outgoingLight.rgb+=face*sqrt(max(diffuseColor.rgb,vec3(0.)))*vec3(.025,.018,.016)*(1.+.9*wrap);
        // Soft grazing sheen catches cotton and the edge of individual
        // hair ribbons. Keep it tied to incoming light in dark interiors.
        outgoingLight.rgb*=1.+wrap*(cotton*.14+groomMask*(.33+.21*strands));
        // Glossy corneas and sunglass lenses carry a sky reflection that
        // shifts with viewing direction, even in a scene without an HDR map.
        if(glassMask>.5 && textile.y>1.526){
          vec3 reflection=reflect(-normalize(vViewPosition),normal);
          float sky=smoothstep(-.11,.36,reflection.y);
          float glint=pow(max(0.,dot(reflection,normalize(vec3(.37,.4,.82)))),18.);
          outgoingLight+=vec3(.032,.051,.068)*sky+glint*vec3(.28,.247,.217);
        }
        #include <opaque_fragment>
      `)
  }
  material.customProgramCacheKey=()=> 'human-tailoring-v10'
  return material
}

// Each wearer owns at most one dye uniform. All poses share the geometry,
// atlas textures and shader program, including undyed copies in the garage.
export function outfitControl(mesh) {
  const base=mesh.material
  let dyed
  const pigment=new T.Color()
  return value=>{
    if(value==null){mesh.material=base;return}
    if(!dyed){
      dyed=base.clone()
      dyed.onBeforeCompile=shader=>{
        base.onBeforeCompile(shader)
        shader.uniforms.outfitDye={value:pigment}
      }
      dyed.customProgramCacheKey=base.customProgramCacheKey
    }
    pigment.setHex(value||0x010101)
    mesh.material=dyed
  }
}
