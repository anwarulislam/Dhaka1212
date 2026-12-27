// The surface of the three sculptures: cast cement with whitewash, rain
// streaks and moss, the black and white paint of the two birds, and the stone
// chip tiles and ribbed cement of the bases. The file brings form, shade and
// two measures per point; the grain comes from one small picture made here,
// laid on from three sides in metres.
import * as T from 'three'
import {complete} from './build-ahead.js'
import {weather} from './landmark-surfaces.js'

// R fine grit, G mottling, B runs of rain (long in the vertical), A pits
// A pattern a step, as the whole takes longer than a frame. The numbers are
// kept, the picture is not.
let pattern=null
export function* grainSteps(){
  if(pattern)return pattern
  const n=256,bytes=new Uint8Array(n*n*4),sum=new Float32Array(n*n)
  let seed=7731
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const layer=(w,h,amount,sharp=false)=>{
    const grid=Float32Array.from({length:w*h},random)
    for(let y=0;y<n;y++){
      const v=y*h/n,j=Math.floor(v),b=v-j,t=sharp?b:b*b*(3-2*b),a=j*w,c=(j+1)%h*w
      for(let x=0;x<n;x++){
        const u=x*w/n,i=Math.floor(u),q=(i+1)%w,f=u-i,s=f*f*(3-2*f)
        const top=grid[a+i]+s*(grid[a+q]-grid[a+i]),low=grid[c+i]+s*(grid[c+q]-grid[c+i])
        sum[y*n+x]+=amount*(top+t*(low-top)-.5)
      }
    }
  }
  const write=(channel,gain,shape=v=>v)=>{for(let i=0;i<n*n;i++)bytes[i*4+channel]=Math.max(0,Math.min(255,Math.round(255*shape(.5+gain*sum[i]))));sum.fill(0)}
  layer(256,256,.5);layer(150,150,.5);yield;layer(74,74,.42);write(0,.95);yield
  layer(9,9,.55);layer(21,21,.5);yield;layer(47,47,.36);layer(110,110,.2);write(1,1.05);yield
  layer(26,2,.55);layer(71,3,.55);yield;layer(160,5,.35);layer(12,4,.4);write(2,1);yield
  layer(96,96,1);layer(190,190,.6);yield;write(3,1,v=>Math.max(0,v-.72)*3.6)
  return pattern=bytes
}
function makeGrain(){
  const n=256,map=new T.DataTexture(complete(grainSteps()),n,n)
  map.wrapS=map.wrapT=T.RepeatWrapping;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter
  map.anisotropy=4;map.generateMipmaps=true;map.needsUpdate=true
  return map
}
// One picture for all three, made when the first one comes and freed with the last.
let grain=null,users=0
const take=()=>{users++;return grain??=makeGrain()}
const give=()=>{if(!--users){grain.dispose();grain=null}}
export const grainInUse=()=>users

const head=`
  uniform sampler2D uGrain;uniform vec3 uAir;uniform float uFine;
  varying vec3 vPlace,vFacing;varying vec2 vMeasure;
  vec4 around(vec3 p,vec3 w,float k){
    return texture2D(uGrain,p.zy*k)*w.x+texture2D(uGrain,p.xz*k)*w.y+texture2D(uGrain,p.xy*k)*w.z;
  }
  // the same from the one side that faces the point most
  vec4 facing(vec3 p,vec3 w,float k){
    return texture2D(uGrain,(w.x>w.y&&w.x>w.z?p.zy:w.y>w.z?p.xz:p.xy)*k);
  }
  float grain=0.,soaked=0.,sheen=0.;
`
const common=`
  #include <color_fragment>
  vec3 up=normalize(vFacing),side=pow(abs(up),vec3(4.));side/=side.x+side.y+side.z;
  vec4 broad=around(vPlace,side,.41),near=uFine>.5?around(vPlace+7.3,side,1.93):facing(vPlace+7.3,side,1.93);
  float seen=1.-smoothstep(.0016,.012,fwidth(vPlace.x)+fwidth(vPlace.y)+fwidth(vPlace.z));
  float flat_=smoothstep(.25,.85,up.y),under=smoothstep(.15,-.7,up.y),run=(broad.b-.5)*(1.-abs(up.y));
`
const birds=`
  // The paint: a clean brush line, a little worn, over rough cement.
  float edge=vMeasure.x-.5+(near.g-.5)*.012,w=max(fwidth(vMeasure.x)*.8,.0028),white=smoothstep(-w,w,edge),dust=clamp(vMeasure.y,0.,1.);
  vec3 black=mix(vec3(.0165,.0168,.0185),vec3(.135,.128,.115),clamp(dust*(.62+.75*broad.g)+flat_*.16+max(run,0.)*.35,0.,1.));
  vec3 pale=vec3(.62,.60,.55)*(1.-.34*max(0.,broad.g-.42)-.55*max(0.,run-.03)-.14*under);
  vec3 coat=mix(black,pale,white);
  // small chips and scratches let the cement through
  float worn=smoothstep(.775,.83,near.g*.62+broad.g*.50+near.a*.16+dust*.03-white*.03);
  coat=mix(coat,vec3(.27,.26,.235)*(.8+.4*near.r),worn*.8);
  diffuseColor.rgb*=coat*(1.+(near.r-.5)*mix(.22,.13,white)*seen);
  grain=1.;sheen=(1.-white)*(1.-worn)*(1.-dust);
`
const cement=`
  // x how much old whitewash is left, y moss in what holds water. The two tones
  // lie close together and run into each other, or the pattern hides the form.
  float moss=clamp(vMeasure.y,0.,1.),lack=broad.g*.62+near.g*.38+.12*max(run,0.)-vMeasure.x;
  float left_=.82*smoothstep(.20,-.20,lack)+.18*smoothstep(.02,-.02,lack);
  vec3 stone=mix(vec3(.330,.280,.214),vec3(.500,.458,.380),left_)*(.90+.20*broad.g);
  stone*=1.-.50*max(0.,run+.02);
  float green=smoothstep(.34,.95,moss*.72+broad.g*.40+run*.45);
  stone=mix(stone,vec3(.150,.140,.098)*(.75+.6*near.g),green*.72);
  stone*=1.-.45*near.a*seen;
  diffuseColor.rgb*=stone*(1.+(near.r-.5)*.26*seen);
  grain=1.;
`
// The measures of a base: x counts tiles or ribs along a side, y the courses.
// Below -5 it is a plaque, x and y from 0 to 1 across it.
const base=`
  vec2 cell=vMeasure,wide_=max(fwidth(cell),1e-4),gap=vec2(uJoint);
  bool plaque=cell.x<-5.;
  vec4 chip=uFine>.5?around(vPlace,side,5.3):facing(vPlace,side,5.3);
  float id=fract(sin(dot(floor(cell)+floor(atan(up.x,up.z)*1.2732+8.)*7.,vec2(12.9898,78.233)))*43758.5453);
  vec3 stone;
  if(plaque){
    vec2 q=vec2(cell.x+10.,cell.y),e=min(q,1.-q)*vec2(1.15,1.12);float in_=min(e.x,e.y),w=max(fwidth(in_),.002);
    stone=mix(vec3(.45,.43,.385),vec3(.50,.475,.415)*(.90+.20*broad.g),step(.1,in_));
    stone*=1.-.55*(1.-smoothstep(.004,.004+w,abs(in_-.105)));
    stone*=1.-.35*max(0.,run+.05);
  }else{
    vec2 d=.5-abs(fract(cell)-.5),line=(1.-smoothstep(gap,gap+wide_*1.2,d))*min(vec2(1.),gap*2.5/wide_);
    float joint=max(line.x,line.y*uCourse);
    stone=mix(uTone[0],uTone[1],smoothstep(.22,.80,chip.r*.75+near.g*.25))*(.91+.18*id)*(.86+.28*broad.g);
    stone*=1.-.45*max(0.,run);
    stone=mix(stone,vec3(.150,.140,.098),.45*smoothstep(.50,.9,broad.g*.6+(1.-min(1.,cell.y*.45))*.5));
    stone=mix(stone,vec3(.050,.045,.038),joint*.85);
  }
  diffuseColor.rgb*=stone;grain=plaque?.15:1.2;
`
const wetness=`
  soaked=uAir.y*(.42+.5*flat_)*(1.-.6*under)*(.75+.5*broad.g);
  diffuseColor.rgb*=1.-.42*soaked;
`
const relief=`
  #include <normal_fragment_maps>
  if(uFine>.5){
    // The grit as a relief of less than a millimetre, read on the side that
    // faces the point most, gone at a distance.
    vec3 a=abs(up);bool ax=a.x>a.y&&a.x>a.z,ay=!ax&&a.y>a.z;
    vec2 q=(ax?vPlace.zy:ay?vPlace.xz:vPlace.xy)*2.7;const float e=.0055;const vec3 k=vec3(.55,.75,0.);
    float h=dot(texture2D(uGrain,q).rga,k);
    vec2 g=vec2(dot(texture2D(uGrain,q+vec2(e,0.)).rga,k)-h,dot(texture2D(uGrain,q+vec2(0.,e)).rga,k)-h)*(.55*grain*seen);
    vec3 s=ax?vec3(0.,g.y,g.x):ay?vec3(g.x,0.,g.y):vec3(g,0.);
    normal=normalize(normalMatrix*normalize(up-(s-up*dot(s,up))))*faceDirection;
  }
`
// tone: the two colours of the chips. joint: half a gap in parts of a cell.
export const bases={
  raju:{tone:[[.112,.086,.060],[.350,.292,.214]],joint:.014,course:1},
  aparajeyo:{tone:[[.300,.268,.212],[.440,.398,.322]],joint:.055,course:0}
}
// What the photographs show against the same cement in both groups: Raju is
// browner and darker than Aparajeyo Bangla. Linear, for the plain shapes too.
export const tones={raju:[.84,.775,.68],aparajeyo:[.94,.90,.83],doyel:[1,1,1]}
export function sculptureSurface(name,foot=null){
  const kind=foot?'base':name==='doyel'?'paint':'cement',m=new T.MeshStandardMaterial({vertexColors:true,roughness:.93,metalness:0})
  const fine={value:1},map=take()
  m.name=name;if(!foot)m.color.setRGB(...tones[name])
  m.onBeforeCompile=s=>{
    s.uniforms.uGrain={value:map};s.uniforms.uAir=weather;s.uniforms.uFine=fine
    if(foot){s.uniforms.uTone={value:foot.tone.map(c=>new T.Vector3(...c))};s.uniforms.uJoint={value:foot.joint};s.uniforms.uCourse={value:foot.course}}
    s.vertexShader='varying vec3 vPlace,vFacing;varying vec2 vMeasure;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvPlace=position;vFacing=normal;vMeasure=uv;')
    s.fragmentShader=(foot?'uniform vec3 uTone[2];uniform float uJoint,uCourse;\n':'')+'uniform mat3 normalMatrix;\n'+head+s.fragmentShader
      .replace('#include <color_fragment>',common+{paint:birds,cement,base}[kind]+wetness)
      .replace('#include <normal_fragment_maps>',relief)
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(mix(roughnessFactor,.36,sheen*.85),.30,soaked);')
  }
  m.customProgramCacheKey=()=>'sculpture-'+kind
  return {material:m,fine,free(){m.dispose();give()}}
}

// scene: what the loader made of the file. One mesh, one material, one draw call.
export function assembleSculpture(name,scene){
  let mesh=null
  scene.traverse(o=>{if(o.isMesh)mesh??=o})
  if(!mesh)throw Error('No mesh in the file of '+name)
  mesh.material?.dispose?.()
  const surface=sculptureSurface(name)
  mesh.removeFromParent();mesh.material=surface.material;mesh.name=name;mesh.castShadow=mesh.receiveShadow=true
  let gone=false
  return {
    root:mesh,
    // On Performance the grit is flat and read from one side only.
    quality(q){surface.fine.value=q==='Performance'?0:1},
    dispose(){if(gone)return;gone=true;mesh.removeFromParent();mesh.geometry.dispose();surface.free()}
  }
}
