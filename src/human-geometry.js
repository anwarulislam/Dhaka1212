import * as T from 'three'
import { Batch } from './streetlife-geometry.js'
import {skinMap} from './human-skin.js'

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
    this.blend=this.skin=this.fit=null;this.carved=[]
  }
  // Give the newest vertex the direction of a more detailed surface.
  carve(x,y,z){this.carved.push(this.p.length/3-1,x,y,z)}
  point(x,y,z,col,u=0,v=0) {
    // Details drawn for one shape of garment can be carried over to another.
    if(this.fit)[x,y,z]=this.fit(x,y,z)
    this.p.push(x,y,z)
    if(typeof col==='number')this.c.push(table[(col>>16)&255],table[(col>>8)&255],table[col&255])
    else this.c.push(linear(col[0]),linear(col[1]),linear(col[2]))
    this.uv.push(u,v);this.surface.push(this.kind+(this.dye?16*Number(this.dye):0))
    if(this.skin){
      const s=this.skin
      this.bones.push(s[0],s[1],s[2],s[3]);this.weights.push(s[4],s[5],s[6],s[7])
    }else if(this.blend) {
      const [other,t]=this.blend(x,y,z)
      this.bones.push(this.joint,other,0,0);this.weights.push(1-t,t,0,0)
    } else {
      this.bones.push(this.joint,0,0,0);this.weights.push(1,0,0,0)
    }
  }
  *assemble(){
    const g=yield* super.assemble()
    const {normal}=g.attributes,{carved}=this
    for(let i=0;i<carved.length;i+=4)normal.setXYZ(carved[i],carved[i+1],carved[i+2],carved[i+3])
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
  const pattern=typeof document==='undefined'?null:prints()
  const dermis=skinMap()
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
    shader.uniforms.dermis={value:dermis}
    shader.uniforms.outfitDye={value:new T.Color(0)};shader.uniforms.printAtlas={value:pattern};shader.uniforms.tailoringGrain={value:grain}
    const common='uniform vec4 actorCloth; uniform vec4 actorTraits; uniform vec4 actorWind; varying float surfaceId; varying vec3 textile; varying vec2 textileUV; varying float hiddenHead;\n'
    for(const name of ['actorCloth','actorTraits','actorWind'])shader.uniforms[name]={value:new T.Vector4(0,0,0,0)}
    shader.vertexShader=common+'attribute float surface;\n'+shader.vertexShader
      .replace('#include <begin_vertex>',`
        #include <begin_vertex>
        surfaceId=surface; textile=position; textileUV=uv;
        // Keep the full actor in the shadow pass. Only this wearer's
        // colour pass cuts the skull and its attached accessories.
        hiddenHead=actorCloth.x>0. && float(gl_VertexID)>=actorCloth.x ? 1. : 0.;
        float textileKind=mod(surface,16.);
        if(textileKind==1. && uv.y>9. && actorTraits.w>0.){
          // Route-specific cheekbones and jaw. Keep teeth and moving lid
          // seams registered by tapering off near the eye and mouth centres.
          float cheek=smoothstep(.024,.055,abs(position.x))*(1.-smoothstep(.058,.088,abs(position.x)));
          float height=smoothstep(1.49,1.545,position.y)*(1.-smoothstep(1.564,1.602,position.y));
          float relief=cheek*height*(1.-smoothstep(-.048,.012,position.z));
          transformed.x+=sign(position.x)*relief*.012*(actorTraits.w-.45);
          transformed.z+=relief*.008*(actorTraits.y-.4);
        }
        float stride=actorWind.w;
        float loose=1.-.69*actorCloth.y;
        if(textileKind==9. && actorCloth.w>0.){
          float tips=smoothstep(.22,1.,textileUV.y>1.5?textileUV.y-2.:textileUV.y);
          float drift=sin(actorCloth.w*3.1+3.*textileUV.x);
          transformed.x+=tips*loose*(.0018*drift+.009*actorWind.y);
          transformed.z+=tips*loose*(.005*actorWind.x+.0017*sin(stride+drift)*actorWind.z);
        }else if(textileKind==0. || textileKind>=6.){
          float hem=smoothstep(.66,.92,position.y)*(1.-smoothstep(.92,1.18,position.y));
          float phase=2.*stride-8.*position.y+6.*position.x;
          float air=loose*hem*actorWind.x;
          transformed.z+=air*(.012+.008*sin(phase)+.006*actorWind.z);
          transformed.x+=air*(.007*cos(phase)+.021*actorWind.y);
        }
      `)
    shader.fragmentShader=common+'uniform vec3 outfitDye; uniform sampler2D printAtlas; uniform sampler2D tailoringGrain;\n'+shader.fragmentShader
      .replace('#include <common>','#include <common>\nuniform sampler2D dermis;')
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        if(hiddenHead>.5)discard;
        float strand=0.;
        if(textileUV.y>1.5 && textileUV.y<3.5 && (abs(mod(surfaceId,16.)-9.)<.45 || abs(mod(surfaceId,16.)-4.)<.45)){
          // Each column of a ribbon is one lock with its own length. Below
          // a pixel, average the locks and dither what is left.
          float along=textileUV.y-2.,lock=floor(textileUV.x);
          float chance=fract(sin(lock*91.17)*4375.85);
          float root=.2*fract(chance*7.31);
          float half_=.56*(1.-smoothstep(.3+.42*chance,.62+.38*chance,along))*smoothstep(root-.04,root+.1,along);
          float wide=max(fwidth(textileUV.x),.001);
          float cover=clamp((half_-abs(fract(textileUV.x)-.5))/wide+.5,0.,1.);
          cover=mix(cover,min(1.,2.*half_),smoothstep(.7,1.6,wide));
          float dither=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
          if(cover<.37+.26*dither)discard;
          strand=chance-.5;
          diffuseColor.rgb*=1.+.34*strand;
        }
        float sculpted=step(19.,textileUV.y)*(1.-step(.45,abs(mod(surfaceId,16.)-1.)));
        // Sculpted skin wraps its pores round the head. The flat projection
        // of the older parts smears into streaks on a cheek or a temple.
        vec2 grainCoord=sculpted>.5?vec2(.15*atan(textile.x,.05-textile.z),textile.y):
          vec2(textile.x + textile.z*.62, textile.y-textile.z*.69);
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
        float iris=glassMask*step(.9,textileUV.y)*(1.-step(3.1,textileUV.y));
        float sclera=glassMask*step(3.9,textileUV.y);
        float enamel=skinMask*step(6.99,textileUV.y)*step(textileUV.y,8.1);
        float portrait=skinMask*step(9.,textileUV.y)*(1.-smoothstep(-.066,.01,textile.z));
        vec4 skinDetail=vec4(0.);
        if(portrait>.001){
          skinDetail=texture2D(dermis,textileUV-vec2(0.,sculpted>.5?20.:10.))-.5;
          diffuseColor.rgb*=1.+portrait*(skinDetail.b*.19+skinDetail.a*vec3(.17,-.08,-.12));
        }
        if(enamel>.5){
          float front=abs(sin(textileUV.x*3.14159));
          diffuseColor.rgb*=.5+.5*smoothstep(.02,.34,front);
          float ivory=1.-smoothstep(7.63,7.99,textileUV.y);
          diffuseColor.rgb*=vec3(1.23,1.22,1.18)*(.82+.18*front);
          diffuseColor.rgb+=vec3(.058,.052,.048)*front*ivory;
        }
        if(iris>.5){
          vec2 disk=textileUV-vec2(0.,2.);
          float radius=length(disk);
          float visible=smoothstep(.43,.56,radius)*(1.-smoothstep(.78,.97,radius));
          float a=atan(disk.y,disk.x+.00001);
          float fibre=sin(51.*a+4.*radius)+.58*cos(79.*a-radius);
          float detail=1.-smoothstep(.055,.13,length(fwidth(disk)));
          diffuseColor.rgb*=1.+visible*(.18+fibre*.29*detail);
          diffuseColor.rgb+=visible*vec3(.026,.013,.004);
          diffuseColor.rgb*=1.-.45*smoothstep(.82,1.,radius);
          diffuseColor.rgb+=vec3(.048,.021,.006)*visible*smoothstep(.09,.68,-disk.y);
        }
        if(sclera>.5){
          float corner=smoothstep(.38,.87,abs(textileUV.x));
          diffuseColor.rgb*=1.23+vec3(-.024,-.23,-.2)*corner;
        }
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
        float person=actorTraits.w;
        if(person>0.){
          float wardrobe=cotton*step(.85,textile.y)*step(surfaceId,15.5);
          vec3 ink=actorTraits.rgb*actorTraits.rgb;
          float value=dot(diffuseColor.rgb,vec3(.24,.61,.15));
          diffuseColor.rgb=mix(diffuseColor.rgb,ink*(.09+value*1.64),wardrobe*.66);
          diffuseColor.rgb*=1.+skinMask*(person-.5)*vec3(.44,.51,.52);
          diffuseColor.rgb+=hairMask*vec3(.087,.079,.066)*smoothstep(.84,1.,person);
        }
        // Water collects first at the shoulders, crown and ankles. The
        // drying front and mud spatters follow bind positions through IK.
        float wet=actorCloth.y;
        float soaked=wet*clamp(.59+.24*smoothstep(1.12,1.41,textile.y)+.2*(1.-smoothstep(.12,.44,textile.y))+.34*coarse.g,0.,1.);
        diffuseColor.rgb*=1.-soaked*(.48*cotton+.28*hairMask+.16*leatherMask+.087*skinMask);
        float spatter=(1.-smoothstep(.026,.198,textile.y))*(.48+.48*coarse.r+.39*fine.b);
        float mud=actorCloth.z*clamp(spatter,0.,.88);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.111,.064,.033)*(1.+coarse.r-.38*wet),mud);
        vec2 yarn=grainCoord*vec2(2875.,3040.);
        vec2 band=1.-smoothstep(vec2(.8),vec2(2.1),fwidth(yarn));
        vec2 thread=band*sin(yarn+coarse.rg*.46);
        float warp=cotton*dot(thread,vec2(.126,.117));
        diffuseColor.rgb*=1.+warp;
        float strands=0.;
        if(groomMask>.5){
          strands=textileUV.y>1.5?.42*strand:texture2D(tailoringGrain,vec2(textileUV.x,textileUV.y*.08)).b-.5;
          diffuseColor.rgb*=1.24+1.18*strands;
        }
        diffuseColor.rgb*=1.+(grain*.29+coarse.r*.094)*(1.+1.34*leatherMask-.71*glassMask)+denimMask*(.61*coarse.a+.24*coarse.g);
        diffuseColor.rgb*=1.+skinMask*vec3(.064,-.075,-.103)*coarse.g;
        // Neck tendon shadows taper into the collar and under the chin.
        float throat=(1.-sculpted)*skinMask*(1.-smoothstep(.072,.102,abs(textile.x)))*
          smoothstep(1.363,1.423,textile.y)*(1.-smoothstep(1.492,1.534,textile.y));
        float tendon=abs(abs(textile.x)-.019-.243*(textile.y-1.429));
        diffuseColor.rgb*=1.-throat*(.21+.155*smoothstep(1.446,1.507,textile.y)-.165*(1.-smoothstep(.0,.014,tendon)));
        // Skin oil favours the brow and bridge. Use bind-space positions
        // so fine pigment and roughness never slide over the moving skin.
        float face=skinMask*smoothstep(1.476,1.553,textile.y)*(1.-smoothstep(-.081,-.041,textile.z));
        float bridge=(1.-smoothstep(.012,.044,abs(textile.x)));
        float oil=face*max(.8*smoothstep(1.627,1.663,textile.y),bridge);
        float flush=(1.-sculpted)*face*smoothstep(.017,.04,abs(textile.x))*(1.-smoothstep(.007,.026,abs(textile.y-1.588)));
        diffuseColor.rgb*=1.+vec3(.054,-.024,-.051)*flush+vec3(.025,.014,-.006)*oil;
        // A little chromatic scattering keeps the eye sockets, philtrum
        // and ears warm in shadow without bleaching the skin pigment.
        float lum=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(lum),face*.054);
        float mouth=face*(1.-smoothstep(.015,.026,abs(textile.x)))
          *(1.-smoothstep(.005,.012,abs(textile.y-1.542)))
          *(1.-smoothstep(-.109,-.096,textile.z));
        float freckles=(1.-.8*sculpted)*face*smoothstep(.27,.48,coarse.r)*smoothstep(.31,.48,fine.g);
        // Directional lip grooves, mottled sun exposure and small pores.
        // Attenuate beyond the portrait range so skin does not sparkle.
        float pores=face*(1.-smoothstep(.0012,.0025,length(fwidth(textile))));
        float ridges=mouth*sin(4400.*textile.x+1.7*fine.g)*pores;
        float stain=pores*smoothstep(.09,.37,coarse.b)*smoothstep(.14,.44,fine.b);
        diffuseColor.rgb*=1.-(freckles+.55*stain)*vec3(.27,.34,.32)+.043*ridges;
      `)
      .replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        roughnessFactor=clamp(.83-skinMask*.254-metalMask*.59-glassMask*.69-leatherMask*.31-hairMask*.18-oil*.107+grain*.143+coarse.r*.115-strands*.343-mouth*.201,.13,.94);
        roughnessFactor=max(.105,roughnessFactor-soaked*(.29*cotton+.32*hairMask+.16*skinMask+.22*leatherMask)+.042*ridges+.13*mud);
        roughnessFactor=clamp(roughnessFactor+portrait*(.17*skinDetail.b-.04)+.063*groomMask,.1,.94);
        roughnessFactor=mix(roughnessFactor,.26,enamel);
        roughnessFactor=mix(roughnessFactor,.105,iris);
      `).replace('#include <metalnessmap_fragment>',`
        #include <metalnessmap_fragment>
        metalnessFactor=metalMask*.72+glassMask*.26*(1.-iris-sclera);
      `).replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        vec3 fibre=vec3(fine.rg+coarse.rg*.49+portrait*skinDetail.rg*3.72,0.);
        normal=normalize(normal+(fibre-normal*dot(fibre,normal))*(.084+.109*leatherMask+.09*denimMask-.039*face+.032*pores+warp-.077*glassMask));
      `).replace('#include <opaque_fragment>',`
        // A soft warm bounce in the skin's grazing angles keeps lower lids,
        // ears and fingers readable under the cool light of shop windows.
        float contour=1.-abs(dot(normal,normalize(vViewPosition)));
        float wrap=contour*contour;
        outgoingLight.rgb+=skinMask*diffuseColor.rgb*(.094+vec3(.31,.126,.076)*wrap);
        outgoingLight.rgb+=face*sqrt(max(diffuseColor.rgb,vec3(0.)))*vec3(.023,.014,.011)*(1.+.9*wrap);
        // Soft directional highlight along the brushed strands rather than
        // a plastic specular lobe across an entire lock.
        if(groomMask>.5){
          float fibreBand=sin(11.*textileUV.y+normal.y*2.+strands*.48);
          float glimmer=smoothstep(.45,.995,fibreBand)*(.48+.51*strands);
          outgoingLight.rgb+=vec3(.023,.019,.014)*glimmer*(.5+smoothstep(.0,.7,normal.y));
        }
        // Soft grazing sheen catches cotton and the edge of individual
        // hair ribbons. Keep it tied to incoming light in dark interiors.
        outgoingLight.rgb*=1.+wrap*(cotton*.14+groomMask*(.33+.21*strands));
        // Glossy corneas and sunglass lenses carry a sky reflection that
        // shifts with viewing direction, even in a scene without an HDR map.
        if(glassMask>.5 && textile.y>1.526){
          vec3 reflection=reflect(-normalize(vViewPosition),normal);
          float sky=smoothstep(-.11,.36,reflection.y);
          float glint=pow(max(0.,dot(reflection,normalize(vec3(.37,.4,.82)))),18.);
          float catchlight=pow(max(0.,dot(reflection,normalize(vec3(-.29,.47,.84)))),168.);
          outgoingLight+=vec3(.022,.033,.044)*sky+glint*vec3(.17,.15,.12)+catchlight*vec3(.85,.79,.67);
          if(iris>.5){
            float window=1.-smoothstep(.03,.16,length(textileUV-vec2(.275,2.237)));
            outgoingLight+=vec3(.78,.82,.87)*window;
          }
        }
        // The sky does not reach into a mouth or a nostril. Shade painted on
        // the sculpt closes reflections there as well.
        outgoingLight*=mix(vec3(1.),vec3(.66,.57,.5),enamel);
        // Only the colour that light brings through the skin remains there.
        float closed=sculpted*(1.-smoothstep(.012,.05,dot(vColor.rgb,vec3(.3,.6,.1))));
        outgoingLight=mix(outgoingLight,diffuseColor.rgb*vec3(.62,.44,.42),closed);
        #include <opaque_fragment>
      `)
  }
  material.customProgramCacheKey=()=> 'human-tailoring-v14'
  return material
}

// Each wearer owns at most one dye uniform. All poses share the geometry,
// atlas textures and shader program, including undyed copies in the garage.
export function outfitControl(mesh,state) {
  const base=mesh.material
  let dyed
  const pigment=new T.Color()
  const sync=()=>{
    if(!pigment.getHex()&&!state?.cloth.x&&!state?.cloth.y&&!state?.cloth.z&&!state?.traits.w&&!state?.cloth.w){
      mesh.material=base
      return
    }
    if(!dyed){
      dyed=base.clone()
      dyed.onBeforeCompile=shader=>{
        base.onBeforeCompile(shader)
        shader.uniforms.outfitDye={value:pigment}
        if(state){
          shader.uniforms.actorCloth={value:state.cloth}
          shader.uniforms.actorTraits={value:state.traits}
          shader.uniforms.actorWind={value:state.wind}
        }
      }
      dyed.customProgramCacheKey=base.customProgramCacheKey
    }
    mesh.material=dyed
  }
  pigment.setHex(0)
  const set=value=>{
    pigment.setHex(value==null?0:(value||0x010101))
    sync()
  }
  set.sync=sync
  set.dispose=()=>dyed?.dispose()
  return set
}
