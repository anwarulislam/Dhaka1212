// The lake round the Assembly building. Its picture upside down in the water is
// what most people remember of the place, so on the lake this is a true
// reflection. Only the building, drawn plainly in a small picture, goes into
// it. The sky is worked out in the shader.
import * as T from 'three'
import {weather} from './landmark-surfaces.js'
import {noise} from './sangsad-mason.js'
import {haze} from './sangsad-grounds.js'

export const level=-.018
const sizes={Performance:[256,144],High:[640,360],Ultra:[1024,576]}

// Sunlit stone and shade, without shadows or lamps. It is seen through ripples.
function plain(shared){
  return new T.ShaderMaterial({vertexColors:true,uniforms:shared,vertexShader:`
    attribute vec2 sort;
    varying vec3 vTint,vFace;varying float vDeep,vGlow;varying vec2 vSpan;
    void main(){
      vTint=color;vFace=normalize(mat3(modelMatrix)*normal);vSpan=vec2(sort.x,uv.y);vGlow=max(0.,-sort.y);
      vec4 p=viewMatrix*modelMatrix*vec4(position,1.);vDeep=-p.z*${haze};gl_Position=projectionMatrix*p;
    }`,fragmentShader:`
    uniform vec3 uSun,uSunlight,uSky,uWeather,uAir;uniform float uDense;
    varying vec3 vTint,vFace;varying float vDeep,vGlow;varying vec2 vSpan;
    void main(){
      vec3 c=vTint;
      // The marble lines still count: they lighten the wall and show close by.
      if(abs(vSpan.x-1.)<.4){float f=fract(vSpan.y/1.524),a=fwidth(vSpan.y/1.524);
        c*=mix(vec3(.262,.258,.247),vec3(.68,.665,.63),clamp(mix(1.-step(.0984,f),.0984,smoothstep(.1,.6,a)),0.,1.));}
      vec3 light=uSky*(.55+.45*vFace.y)+uSunlight*max(0.,dot(vFace,uSun));
      c=c*light+c*vec3(1.,.84,.62)*vGlow*uWeather.x*uWeather.z;
      float fog=1.-exp(-uDense*uDense*vDeep*vDeep);
      gl_FragColor=vec4(mix(c,uAir,fog),1.);
    }`})
}

// `rim` {color,height} is for a small pond: low rays meet the trees and houses
// round it, not the open sky.
export function createLake(outline,building,cam,rim){
  const shape=new T.Shape(outline.map(([x,z])=>new T.Vector2(x,-z)))
  const geometry=new T.ShapeGeometry(shape);geometry.rotateX(-Math.PI/2)
  const shared={uSun:{value:new T.Vector3(0,1,0)},uSunlight:{value:new T.Color()},uSky:{value:new T.Color()},
    uWeather:weather,uAir:{value:new T.Color()},uDense:{value:.004}}
  const uniforms={...shared,uTime:{value:0},uGrain:{value:noise()},uPicture:{value:null},uPlace:{value:new T.Matrix4()},uHas:{value:0},uRain:{value:0},uRim:{value:new T.Vector4(...rim?.color||[0,0,0],rim?.height||0)}}
  const water=new T.Mesh(geometry,new T.ShaderMaterial({uniforms,vertexShader:`
    uniform mat4 uPlace;varying vec4 vPlace;varying vec3 vWorld;varying float vDeep;
    void main(){
      vec4 w=modelMatrix*vec4(position,1.);vWorld=w.xyz;vPlace=uPlace*w;
      vec4 p=viewMatrix*w;vDeep=-p.z*${haze};gl_Position=projectionMatrix*p;
    }`,fragmentShader:`
    uniform sampler2D uGrain,uPicture;uniform vec3 uSun,uSunlight,uSky,uAir,uWeather;uniform float uTime,uDense,uHas,uRain;uniform vec4 uRim;
    varying vec4 vPlace;varying vec3 vWorld;varying float vDeep;
    vec2 slope(vec2 p){
      vec2 a=texture2D(uGrain,p*.031+vec2(uTime*.0061,uTime*.0043)).rg-.5;
      vec2 b=texture2D(uGrain,p*.113+vec2(-uTime*.0127,uTime*.0092)).gr-.5;
      vec2 c=texture2D(uGrain,p*.52+vec2(uTime*.041,-uTime*.033)).rg-.5;
      return a*.55+b*.5+c*(.16+.7*uRain);
    }
    void main(){
      vec3 ray=normalize(cameraPosition-vWorld);
      float near=1./(1.+vDeep*.05);
      vec2 s=slope(vWorld.xz);
      vec3 n=normalize(vec3(s.x*.11,1.,s.y*.11));
      float face=clamp(dot(n,ray),0.,1.),mirrorness=.035+.965*pow(1.-face,4.2);
      vec3 back=reflect(-ray,n);
      // Sky: the haze of the horizon, clearing upwards.
      vec3 sky=mix(uAir,uSky*vec3(.34,.44,.62),smoothstep(.02,.62,back.y));
      if(uRim.w>0.){
        float way=atan(back.z,back.x),top=uRim.w*(.4+1.2*texture2D(uGrain,vec2(way*.8,.37)).r);
        sky=mix(uRim.rgb*(uSky*.8+uSunlight*.3)*(.7+.6*texture2D(uGrain,vec2(way*2.1,back.y*2.4)).g),sky,smoothstep(top*.75,top*1.2,back.y));
      }
      vec2 at=vPlace.xy/vPlace.w+s*vec2(.02,.055)*(.35+near);
      vec4 picture=texture2D(uPicture,at);
      sky=mix(sky,picture.rgb,picture.a*uHas);
      // Green, still water with the light going down into it.
      vec3 deep=vec3(.052,.071,.046)*(uSky*.8+uSunlight*max(0.,uSun.y)*.5);
      vec3 c=mix(deep,sky,mirrorness*.94);
      float glint=pow(max(0.,dot(normalize(ray+uSun),n)),420.);
      c+=uSunlight*glint*.8*(1.-uRain);
      c+=vec3(.05,.055,.06)*uRain*(texture2D(uGrain,vWorld.xz*1.7+uTime*.37).r-.4)*near;
      float fog=1.-exp(-uDense*uDense*vDeep*vDeep);
      gl_FragColor=vec4(mix(c,uAir,fog),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`}))
  water.position.y=level;water.name='Sangsad lake'
  const double=new T.Scene(),twin=new T.Mesh(building.geometry,plain(shared)),eye=new T.PerspectiveCamera()
  twin.matrixAutoUpdate=false;double.add(twin)
  let target,size='',busy=false,ticks=0,share=1
  const p=new T.Vector3(),q=new T.Vector3(),turn=new T.Matrix4(),old=new T.Color()
  water.onBeforeRender=(renderer,scene,camera)=>{
    // Only for the player's own picture, never for the road's reflection.
    if(camera!==cam||busy||!target||!share)return
    ticks++
    if(size==='Performance'&&ticks%2&&uniforms.uHas.value)return
    busy=true
    const y=water.getWorldPosition(p).y
    // The same picture taken from as far below the water as we stand above.
    camera.getWorldPosition(eye.position);eye.position.y=2*y-eye.position.y
    turn.extractRotation(camera.matrixWorld)
    q.set(0,0,-1).applyMatrix4(turn);q.y=-q.y;q.add(eye.position)
    eye.up.set(0,1,0).applyMatrix4(turn);eye.up.y=-eye.up.y;eye.up.negate()
    eye.lookAt(q);eye.updateMatrixWorld()
    eye.projectionMatrix.copy(camera.projectionMatrix);eye.projectionMatrixInverse.copy(camera.projectionMatrixInverse)
    uniforms.uPlace.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(eye.projectionMatrix).multiply(eye.matrixWorldInverse)
    const last=renderer.getRenderTarget(),alpha=renderer.getClearAlpha(),shadows=renderer.shadowMap.autoUpdate
    renderer.getClearColor(old);renderer.shadowMap.autoUpdate=false
    renderer.setClearColor(0,0);renderer.setRenderTarget(target);renderer.clear();renderer.render(double,eye)
    renderer.setRenderTarget(last);renderer.setClearColor(old,alpha);renderer.shadowMap.autoUpdate=shadows
    uniforms.uHas.value=share;busy=false
  }
  return {water,
    // `away` is how far the player is from the shore. Seen from a long way off
    // the water is a thin line, which needs no second picture of the building.
    update(scene,g,quality,away=0){
      share=Math.min(1,Math.max(0,(135-away)/30));if(!share)uniforms.uHas.value=0
      const want=sizes[quality]?quality:'High'
      if(want!==size){
        size=want;target?.dispose();target=new T.WebGLRenderTarget(...sizes[want],{type:T.HalfFloatType})
        uniforms.uPicture.value=target.texture;uniforms.uHas.value=0
      }
      twin.matrix.copy(building.matrixWorld);twin.matrixWorld.copy(building.matrixWorld)
      uniforms.uTime.value=g.time;uniforms.uRain.value=weather.value.y
      const sun=scene.userData.solar
      if(sun)shared.uSun.value.copy(sun.direction)
      if(scene.fog){shared.uAir.value.copy(scene.fog.color);shared.uDense.value=scene.fog.density}
      const day=1-weather.value.x,clear=sun?sun.direct:1
      shared.uSunlight.value.setRGB(1.55,1.4,1.18).multiplyScalar(clear*day)
      shared.uSky.value.copy(shared.uAir.value).lerp(old.setRGB(.8,.84,.9),.4).multiplyScalar(.28+.72*day)
    },
    dispose(){geometry.dispose();water.material.dispose();twin.material.dispose();target?.dispose()}}
}
