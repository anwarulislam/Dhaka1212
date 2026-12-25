import * as T from 'three'

// laneDist is signed distance to the centre line and half the width. UVs
// are continuous world coordinates, including over the junction fans.
// Sample the physical roughness map at three scales. Large patches change
// the aggregate colour, passing tyres polish two narrow strips per lane,
// and a porous, dusty shoulder borders each gutter.
const surface=`
  #include <map_fragment>
  float across=abs(laneDistMetres.x);
  float kerb=laneDistMetres.y-across;
  float laneWidth=laneDistMetres.y>5.35?laneDistMetres.y*.5:laneDistMetres.y;
  float lane=abs(mod(across,max(1.,laneWidth))-laneWidth*.5);
  vec2 baseUV=vMapUv;
  float grains=texture2D(tar,baseUV*1.683).r;
  float mottled=texture2D(tar,baseUV.yx*.214).r;
  float repaired=texture2D(tar,(baseUV.xy+baseUV.yx*vec2(-.33,.33))*.413).r;
  float edgeNoise=.023*(grains-.5)+.13*(mottled-.5);
  float track=1.-smoothstep(.07,.382,abs(lane-.746+edgeNoise));
  float shoulder=1.-smoothstep(.05,1.11,kerb+edgeNoise*4.);
  float gutter=1.-smoothstep(.016,.32,kerb+edgeNoise);
  float dust=clamp((mottled-.45)*2.4+grains*.45,0.,1.);
  vec3 tarmac=diffuseColor.rgb*vec3(1.79,1.927,2.111);
  tarmac*=.806+.217*grains+.246*repaired+.067*dust;
  tarmac*=1.-track*(.086+dust*.121);
  tarmac=mix(tarmac,tarmac*vec3(.82,.69,.63)+vec3(.036,.022,.01),shoulder*dust);
  tarmac*=1.-gutter*.41;
  float retention=repaired*.44+mottled*.32+grains*.24+shoulder*.038-track*.034;
  float puddle=smoothstep(.752,.855,retention+roadWet*.144)*smoothstep(.014,.46,roadWet);
  float film=clamp(roadWet*(.51+.24*track)+puddle*.79,0.,1.);
  diffuseColor.rgb=tarmac*(1.-roadWet*.215-puddle*.246);
`
const declarations=`
  uniform sampler2D tar;
  uniform float roadWet;
  varying vec2 laneDistMetres;
`
// Drops form expanding, fading wavefronts, world locked even during turns.
// A second offset grid breaks up the repeating pattern on Ultra+.
const drops=`
  vec2 waterRing(vec2 p){
    vec2 cell=floor(p);
    vec3 h=fract(vec3(cell.xyx)*vec3(.1031,.103,.0973));
    h+=dot(h,h.yzx+33.33);
    vec3 rnd=fract((h.xxy+h.yzz)*h.zyx);
    vec2 delta=fract(p)-.5-(rnd.xy-.5)*.38;
    float r=length(delta);
    float age=fract(timeNow*1.47+rnd.z);
    float ripple=1.-smoothstep(.008,.063,abs(r-age*.325));
    return delta*(ripple*(1.-age)*1.9);
  }
`

export function networkSurface(diff,norm,rough,projection,wet,clock){
  const strength={value:0},rain={value:0},plus={value:false}
  const lite=new T.MeshLambertMaterial({map:diff,color:0x898485})
  const physical=new T.MeshStandardMaterial({
    map:diff,normalMap:norm,normalScale:new T.Vector2(.442,.442),
    color:0x898485,metalness:0,roughness:.91,envMapIntensity:.328
  })
  for(const material of [lite,physical]){
    const glossy=material===physical
    material.name=glossy?'Asphalt • wet film and polished tyre tracks':'Asphalt • reduced reflections'
    material.customProgramCacheKey=()=>glossy?'asphalt-pbr-1':'asphalt-lite-1'
    material.onBeforeCompile=shader=>{
      Object.assign(shader.uniforms,{roadWet:wet,tar:{value:rough}})
      shader.vertexShader='attribute vec2 laneDist;varying vec2 laneDistMetres;\n'+shader.vertexShader
        .replace('#include <begin_vertex>','#include <begin_vertex>\n laneDistMetres=laneDist;')
      shader.fragmentShader=declarations+shader.fragmentShader.replace('#include <map_fragment>',surface)
      if(!glossy)return
      Object.assign(shader.uniforms,{timeNow:clock,filmReflection:strength,raining:rain,desktopDetail:plus,
        roadMirror:projection.tDiffuse,mirrorMatrix:projection.textureMatrix})
      shader.vertexShader='uniform mat4 mirrorMatrix;varying vec4 mirrorCoord;\n'+shader.vertexShader
        .replace('#include <begin_vertex>','#include <begin_vertex>\n mirrorCoord=mirrorMatrix*vec4(position,1.);')
      shader.fragmentShader=`
        varying vec4 mirrorCoord;
        uniform sampler2D roadMirror;
        uniform float timeNow,filmReflection,raining;
        uniform bool desktopDetail;
        ${drops}
      `+shader.fragmentShader
        .replace('#include <roughnessmap_fragment>',`
          #include <roughnessmap_fragment>
          float roughStone=.89-.134*track+.132*(grains-.5);
          roughnessFactor=mix(roughStone,.206+.098*grains,film);
        `)
        .replace('#include <normal_fragment_maps>',`
          vec3 smoothNormal=normal;
          #include <normal_fragment_maps>
          normal=normalize(mix(normal,smoothNormal,puddle*.912));
        `)
        .replace('#include <opaque_fragment>',`
          if(filmReflection>.001){
            vec2 addr=mirrorCoord.xy/max(.001,mirrorCoord.w);
            vec2 distortion=(texture2D(normalMap,baseUV).rg-.5)*mix(.073,.008,puddle);
            if(puddle*raining>.018&&vViewPosition.z<29.){
              vec2 rings=waterRing(baseUV*8.4);
              if(desktopDetail)rings+=waterRing(baseUV.yx*9.7+19.3).yx*.61;
              distortion+=rings*(puddle*raining*.051);
            }
            vec2 coord=clamp(addr+distortion,.001,.999);
            vec3 lightFilm=texture2D(roadMirror,coord).rgb;
            if(desktopDetail){
              float spread=.001+.006*(1.-puddle);
              lightFilm=(lightFilm*2.+texture2D(roadMirror,coord+vec2(0.,spread)).rgb+
                         texture2D(roadMirror,coord-vec2(0.,spread)).rgb)*.25;
            }
            float glancing=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.);
            float fresnel=(.134+.245*glancing)*film+puddle*.189;
            outgoingLight=mix(outgoingLight,min(lightFilm,vec3(3.58,2.97,2.66)),fresnel*filmReflection);
          }
          #include <opaque_fragment>
        `)
    }
  }
  return (quality,amount,fall,desktop)=>{
    strength.value=quality==='Performance'?0:T.MathUtils.smoothstep(amount,.018,.14)
    rain.value=fall
    plus.value=desktop
    return {material:quality==='Performance'?lite:physical,mirror:strength.value>0}
  }
}
