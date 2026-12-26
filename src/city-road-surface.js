import * as T from 'three'
import {describeRoad,kerbTable} from './road-realism-frame.js'
import {wearTexture} from './road-realism-wear.js'
import {roadVertex,roadVertexBody,roadDeclarations,roadSurface,roadDrops,roadRoughness,roadNormal,roadReflection,roadSheen} from './road-realism-shader.js'

// laneDist is signed distance to the centre line and half the width. UVs
// are continuous world coordinates, including over the junction fans. The
// street frame adds distance along the street and where its kerbs are real.
export function networkSurface(diff,norm,rough,projection,wet,clock){
  const strength={value:0},polish={value:0},rain={value:0},plus={value:false}
  const wear={value:wearTexture()},kerbs=kerbTable()
  const lite=new T.MeshLambertMaterial({map:diff,color:0x898485})
  const physical=new T.MeshStandardMaterial({
    map:diff,normalMap:norm,normalScale:new T.Vector2(.442,.442),
    color:0x898485,metalness:0,roughness:.91,envMapIntensity:.328
  })
  // The road mesh is replaced as the city streams in. Remember which mesh
  // draws this surface, then describe each new geometry before its first
  // upload. A geometry without the description draws as plain old asphalt.
  let road=null
  const remember=(renderer,scene,camera,geometry,object)=>{road=object}
  for(const material of [lite,physical]){
    const glossy=material===physical
    material.name=glossy?'Asphalt • repairs, polished tracks and shallow water':'Asphalt • reduced reflections'
    material.customProgramCacheKey=()=>glossy?'asphalt-pbr-3':'asphalt-lite-2'
    material.onBeforeRender=remember
    material.onBeforeCompile=shader=>{
      Object.assign(shader.uniforms,{roadWet:wet,raining:rain,tar:{value:rough},wearMap:wear,kerbMap:{value:kerbs.texture},kerbStep:kerbs.step})
      shader.vertexShader=roadVertex+shader.vertexShader
        .replace('#include <begin_vertex>','#include <begin_vertex>'+roadVertexBody)
      shader.fragmentShader=roadDeclarations+shader.fragmentShader.replace('#include <map_fragment>',roadSurface(!glossy))
      if(!glossy){
        shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',roadSheen)
        return
      }
      Object.assign(shader.uniforms,{timeNow:clock,filmReflection:strength,dryPolish:polish,desktopDetail:plus,
        roadMirror:projection.tDiffuse,mirrorMatrix:projection.textureMatrix})
      shader.vertexShader='uniform mat4 mirrorMatrix;varying vec4 mirrorCoord;\n'+shader.vertexShader
        .replace('#include <begin_vertex>','#include <begin_vertex>\n mirrorCoord=mirrorMatrix*vec4(position,1.);')
      shader.fragmentShader=`
        varying vec4 mirrorCoord;
        uniform sampler2D roadMirror;
        uniform float timeNow,filmReflection,dryPolish;
        uniform bool desktopDetail;
        ${roadDrops}
      `+shader.fragmentShader
        .replace('#include <roughnessmap_fragment>',roadRoughness)
        .replace('#include <normal_fragment_maps>',roadNormal)
        .replace('#include <opaque_fragment>',roadReflection)
    }
  }
  return (quality,amount,fall,desktop,mode='Polished')=>{
    polish.value=mode==='Polished'?1:mode==='Natural'?.43:0
    strength.value=quality==='Performance'||mode==='Off'?0:
      polish.value>0?1:T.MathUtils.smoothstep(amount,.018,.14)
    rain.value=fall
    plus.value=desktop
    if(road)describeRoad(road.geometry,kerbs)
    return {material:quality==='Performance'?lite:physical,mirror:strength.value>0}
  }
}
