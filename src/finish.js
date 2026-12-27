import * as T from 'three'
import {renderProfile} from './render-profile.js'
import {lampSlots,localLightShader,asphaltRayShader} from './render-contacts.js'
import {createRenderBudget} from './render-budget.js'

// Composite in linear light, before the display transform. Performance mode
// bypasses all offscreen targets. The reflection camera never runs this pass.
export function createFinish(renderer,scene,cam){
  let target,glare,level
  const budget=createRenderBudget()
  const screen=new T.Scene(),projection=new T.OrthographicCamera(-1,1,1,-1,0,1)
  const lamps=lampSlots()
  const sun=new T.Vector3(),size=new T.Vector2(),u={
    image:{value:null},depthMap:{value:null},bloom:{value:null},
    pixel:{value:new T.Vector2()},sunUV:{value:new T.Vector3()},
    lens:{value:new T.Vector2()},planes:{value:new T.Vector2(cam.near,cam.far)},
    focusDistance:{value:0},night:{value:0},rain:{value:0},
    streetLamp:{value:lamps.lights},streetCount:{value:0},traceSteps:{value:0},roadSteps:{value:0},sunView:{value:new T.Vector4()},
    haze:{value:new T.Vector4()},worldY:{value:new T.Vector4()}
  }
  const vertexShader='varying vec2 tc; void main(){tc=uv;gl_Position=vec4(position.xy,0.,1.);}'
  const prelude=`
    varying vec2 tc;
    uniform sampler2D image,depthMap,bloom;
    uniform vec2 pixel,lens,planes;
    uniform vec3 sunUV;
    uniform float night,rain,focusDistance;
    float hash(vec2 xy){return fract(52.982*.99993*fract(dot(xy,vec2(.06711056,.00583715))));}
    float distanceAt(vec2 uv){
      return planes.x*planes.y / (planes.y - texture2D(depthMap,uv).r*(planes.y-planes.x));
    }
  `
  const shader=fragment=>new T.ShaderMaterial({uniforms:u,vertexShader,fragmentShader:prelude+fragment,depthWrite:false,depthTest:false})
  const highlights=shader(`
    void main(){
      vec3 color=vec3(0.);
      for(int i=0;i<4;i++){
        vec2 offset=vec2(float(i/2),float(i-2*(i/2)))*2.-1.;
        vec3 s=texture2D(image,tc+offset*pixel).rgb;
        float light=max(s.r,max(s.b,s.g));
        color+=min(s,vec3(5.))*smoothstep(.9,2.65,light);
      }
      color*=.25;
      vec2 dir=sunUV.xy-tc;
      float falloff=1.-smoothstep(.02,.57,length(dir*vec2(1.5,1.)));
      if(sunUV.z*falloff>.002){
        float sum=0.;
        float jitter=hash(gl_FragCoord.xy);
        for(int i=0;i<16;i++){
          float f=(float(i)+jitter)*.056;
          sum+=step(185.,distanceAt(tc+dir*f))*(1.-f);
        }
        color+=vec3(1.,.51,.195)*sum*.109*sunUV.z*falloff;
      }
      gl_FragColor=vec4(color,1.);
    }`)
  const display=shader(`
    uniform vec4 haze,worldY;
    vec3 pointAt(vec2 uv){float d=distanceAt(uv);return vec3((uv*2.-1.)*lens,-1.)*d;}
    ${localLightShader}
    ${asphaltRayShader}
    float occlusion(vec3 p,vec3 n){
      if(p.z< -45.||p.z>-.4)return 0.;
      vec2 radius=min(vec2(.03),vec2(-.31/p.z)/lens);
      vec2 d=vec2(.91,.41);
      float ambient=0.;
      for(int k=0;k<10;k++){
        float f=(float(k)+1.)*.097;
        vec3 v=pointAt(tc+d*radius*(.082+f*f))-p;
        float len=length(v)+.0001;
        ambient+=max(0.,dot(n,v)/len-.083-.004/len)*(1.-smoothstep(.12,.82,len));
        d=mat2(-.7374,.6755,-.6755,-.7374)*d;
      }
      return min(.46,ambient*.134)*smoothstep(-45.,-16.,p.z);
    }
    void main(){
      vec4 layer=texture2D(image,tc);
      vec3 rgb=layer.rgb;
      vec3 soft=texture2D(bloom,tc).rgb*.18;
      for(int k=0;k<8;k++){
        float a=float(k)*.785398;
        vec2 tap=vec2(cos(a),sin(a))*pixel;
        soft+=texture2D(bloom,tc+tap*5.2).rgb*.071;
        soft+=texture2D(bloom,tc+tap*13.).rgb*.0315;
      }
      vec3 p=pointAt(tc);
      vec3 n=normalize(cross(dFdx(p),dFdy(p)));
      rgb=traceRoad(p,rgb,1.-layer.a);
      rgb=cityLight(p,n,rgb);
      rgb*=1.-occlusion(p,n);
      if(focusDistance>0.){
        // Depth-aware disk blur. Reject near taps behind silhouette boundaries
        // so a passing bike retains crisp edges against bright shop windows.
        float z=-p.z;
        float coc=clamp(1.-focusDistance/z-.135,0.,1.);
        vec2 radius=coc*pixel*min(18.,.005/pixel.y)*clamp(.334/lens.y,.7,2.1);
        if(coc>.04){
          vec2 offset=vec2(.8,.6);
          float weight=1.;
          for(int i=0;i<32;i++){
            vec2 p=tc+radius*offset*sqrt((float(i)+.5)/32.);
            float w=smoothstep(focusDistance*1.15,focusDistance*1.45,distanceAt(p));
            rgb+=texture2D(image,p).rgb*w;
            weight+=w;
            offset=mat2(-.7374,.6755,-.6755,-.7374)*offset;
          }
          rgb/=weight;
        }
      }
      // Thin street-level mist. Reuse the existing depth reconstruction
      // and sample the air halfway along the ray, leaving the sky, distant
      // Exp2 fog, reading range and nearby faces alone.
      if(haze.w>0.001){
        float height=worldY.w+.5*dot(worldY.xyz,p);
        float layer=(1.-smoothstep(1.8,8.,height))*smoothstep(14.,64.,-p.z);
        rgb=mix(rgb,haze.rgb,layer*haze.w*(1.-smoothstep(72.,165.,-p.z)));
      }
      rgb+=soft*(.135+.2*night);
      float lum=dot(rgb,vec3(.2126,.7152,.0722));
      rgb=mix(vec3(lum),rgb,1.054);
      rgb*=mix(vec3(.94,1.018,1.068),vec3(1.04,1.,.967),smoothstep(.056,.63,lum));
      vec2 edge=tc*(1.-tc);
      rgb*=.79+.21*pow(16.*edge.x*edge.y,.39);
      gl_FragColor=vec4(max(vec3(0.),rgb),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      gl_FragColor.rgb+=(hash(gl_FragCoord.xy)-.5)*.009;
    }`)
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),display)
  quad.frustumCulled=false;screen.add(quad)
  return function render(g,focusDistance=0){
    u.focusDistance.value=focusDistance
    renderer.getDrawingBufferSize(size)
    const quality=g.settings.quality
    const adaptive=g.city&&quality==='High'&&!g.photo?.active&&!globalThis.document?.hidden
    const scale=budget(adaptive,performance.now())
    const w=Math.max(1,Math.round(size.x*scale)),h=Math.max(1,Math.round(size.y*scale))
    if(level!==quality||target&&(w!==target.width||h!==target.height)){
      target?.dispose();glare?.dispose();target=glare=null
      level=quality
      if(quality!=='Performance'){
        target=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,depthTexture:new T.DepthTexture(w,h),samples:quality==='Ultra'?4:g.city?0:2})
        glare=new T.WebGLRenderTarget(Math.ceil(w/4),Math.ceil(h/4),{type:T.HalfFloatType,depthBuffer:false})
        u.image.value=target.texture;u.depthMap.value=target.depthTexture;u.bloom.value=glare.texture
        u.pixel.value.set(1/w,1/h)
      }
    }
    if(!target)return renderer.render(scene,cam)
    renderer.setRenderTarget(target);renderer.render(scene,cam)
    const f=Math.tan(cam.fov*Math.PI/360)
    u.lens.value.set(f*cam.aspect,f)
    u.planes.value.set(cam.near,cam.far)
    const solar=scene.userData.solar
    const e=cam.matrixWorld.elements
    u.worldY.value.set(e[1],e[5],e[9],e[13])
    const factor=g.blackout||g.room?0:solar?.night||0
    u.streetCount.value=lamps.update(scene.userData.streetLamps,cam,factor)
    const profile=renderProfile(g.settings)
    u.traceSteps.value=g.room?0:profile.contact
    // The tiles of the TSC hall mirror people and chairs like a wet road.
    u.roadSteps.value=g.city&&(!g.room||g.room.polished)&&!g.flight?.active&&g.settings.road!=='Off'?profile.roadSteps:0
    if(solar?.groundMist&&scene.fog&&!g.room){
      const {r,g:green,b}=scene.fog.color
      u.haze.value.set(r,green,b,solar.groundMist)
    }else u.haze.value.w=0
    if(solar)sun.copy(solar.direction)
    else sun.set(-.027,.172,-1)
    sun.transformDirection(cam.matrixWorldInverse)
    u.sunView.value.set(sun.x,sun.y,sun.z,solar?.direct??0)
    // Fade shafts as the sun leaves the frame. Projecting a side-on sun
    // divides by zero, and put a flash across the lens when turning.
    if(sun.z<-.5){
      const x=.5-.5*sun.x/(sun.z*f*cam.aspect),y=.5-.5*sun.y/(sun.z*f)
      const edge=Math.max(Math.abs(x-.5),Math.abs(y-.5))
      u.sunUV.value.set(x,y,1-T.MathUtils.smoothstep(edge,.47,.61))
    }else u.sunUV.value.set(.5,.5,0)
    u.night.value+=((+g.night)-u.night.value)*.076
    u.rain.value+=((+g.rain)-u.rain.value)*.076
    u.sunUV.value.z*=solar?.shafts??(1-u.night.value)*(1-u.rain.value)*(1-(g.daylight||0))
    renderer.setRenderTarget(glare);quad.material=highlights;renderer.render(screen,projection)
    renderer.setRenderTarget(null);quad.material=display;renderer.render(screen,projection)
  }
}
