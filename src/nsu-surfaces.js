import * as T from 'three'
import {weather} from './landmark-surfaces.js'
import {wearMap,wearing} from './nsu-wear.js'

// The campus light volume packs sky exposure and artificial light in RG.
// Sample it in model metres, after any prototype placement but before the
// transform to Dhaka. The sun, clouds, fog and mains power belong to the city.
const vary='varying vec3 campusPoint; varying vec3 campusFace; varying float campusFinish;\n'
const details=`
  uniform highp sampler3D exposureGrid;
  uniform sampler2D contact;
  uniform vec3 boundsMin,boundsSize,siteWeather;
  float cellNoise(vec2 a){
    vec3 p=fract(vec3(a.xyx)*vec3(.1031,.1030,.0973));
    p+=dot(p,p.yzx+33.33);
    return fract((p.x+p.y)*p.z);
  }
  float joint(vec2 q,float gap){
    vec2 d=.5-abs(fract(q)-.5);
    vec2 f=max(fwidth(q),vec2(.0001));
    vec2 lines=(1.-smoothstep(vec2(gap),gap+f,d))*(1.-smoothstep(vec2(.08),vec2(.41),f));
    return max(lines.x,lines.y);
  }
`+wearing
const shade=`
  #include <color_fragment>
  vec3 p=campusPoint,n=normalize(campusFace);
  float night=siteWeather.x,wet=siteWeather.y,power=siteWeather.z;
  vec2 grid=texture(exposureGrid,clamp((p+n*.34-boundsMin)/boundsSize,vec3(.001),vec3(.999))).rg;
  float sky=smoothstep(.01,.65,grid.r);
  float lamps=min(1.,grid.g*3.5);
  float direct=clamp(.62+.48*sky,.56,1.15);
  bool flatFace=abs(n.y)>.72;
  vec2 q=flatFace?p.xz:vec2(abs(n.x)>.75?p.z:p.x,p.y);
  float t=campusFinish;
  vec3 shine=vec3(0.);
  if(t>.5&&t<1.5){
    vec2 brick=q*vec2(3.92,11.95);
    brick.x+=.5*mod(floor(brick.y),2.);
    float grain=cellNoise(floor(brick));
    float farFade=smoothstep(.15,1.25,length(fwidth(brick)));
    diffuseColor.rgb*=mix(.82+.28*grain,.96,farFade);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.41,.354,.30),.74*joint(brick,.026));
    diffuseColor.rgb*=.95+.06*cellNoise(floor(q*2.));
  }else if(t>1.5&&t<2.5||t>8.5&&t<9.5){
    // Paint is laid over the same slabs and joints as the bare court.
    bool painted=t>8.5;
    vec3 pigment=diffuseColor.rgb;
    if(painted)diffuseColor.rgb=courtTone;
    vec2 tile=q*1.71;
    float jointMask=joint(tile,.008),slabId=cellNoise(floor(tile));
    diffuseColor.rgb*=.91+.09*slabId-.17*jointMask;
    if(abs(p.y)<.021&&flatFace){
      float radius=length(p.xz-vec2(39.2,-13.3));
      if(radius<13.72){
        float rim=step(1.78,mod(radius+.44,2.65));
        diffuseColor.rgb*=mix(vec3(1.),vec3(.40,.37,.36),rim);
        if(abs(radius-7.)<.18)diffuseColor.rgb*=.44;
      }else{
        vec2 motif=abs(fract(q/4.68)-.5);
        float band=step(.392,max(motif.x,motif.y));
        diffuseColor.rgb*=1.-.29*band;
      }
    }
    float open=max(smoothstep(.1,.6,grid.r),p.y<-3.2?.45:0.);
    if(flatFace&&open>0.){
      vec2 gap=.5-abs(fract(tile)-.5);
      vec3 aged=worn(diffuseColor.rgb,pigment,painted,q,slabId,min(gap.x,gap.y)/1.71,jointMask,open);
      diffuseColor.rgb=mix(diffuseColor.rgb,aged,min(1.,open*1.6));
    }
    diffuseColor.rgb*=1.-.22*wet*sky;
  }else if(t>2.5&&t<3.5){
    float pane=cellNoise(floor(vec2(q.x*.55,p.y*.315)));
    float slat=.5+.5*sin(q.y*48.);
    diffuseColor.rgb*=.71+.37*pane+.12*slat;
    float rim=pow(1.-abs(dot(normalize(vViewPosition),normalize(vNormal))),3.);
    shine=vec3(.07,.11,.14)*(.39+rim)*(.49+.51*sky)*(1.-night);
    shine+=vec3(1.,.69,.38)*smoothstep(.48,.89,pane)*power*night*(.34+.11*slat);
  }else if(t>3.5&&t<4.5){
    shine=diffuseColor.rgb*(.36+night)*power;
  }else if(t>4.5&&t<5.5){
    float id=cellNoise(floor(vec2(q.x*19.,p.y*3.1)));
    diffuseColor.rgb=.025+.22*(1.+cos(vec3(0.,1.7,3.)+id*13.));
    diffuseColor.rgb*=.68+.32*smoothstep(.025,.14,fract(q.x*19.));
    if(fract(p.y*3.1)<.09)diffuseColor.rgb+=.25;
  }else if(t>5.5&&t<6.5){
    diffuseColor.rgb*=.88+.12*sin(q.x*18.+sin(q.y*2.))+.06*cos(q.y*123.);
  }else if(t>9.5){
    // Stone steps and copings: rain stains on the faces, dust on the treads.
    float open=max(smoothstep(.1,.6,grid.r),.3);
    vec4 stain=texture(wearMap,q*.21+n.xz*.3);
    vec4 broad=texture(wearMap,p.xz*.049+vec2(.37,.11));
    float age=stain.g*.6+broad.a*.4;
    diffuseColor.rgb*=1.-open*(.06+.3*smoothstep(.4,.95,age)+.12*(stain.r-.5));
    diffuseColor.rgb=mix(diffuseColor.rgb,dustTone,open*(flatFace?.1+.3*smoothstep(.5,.95,broad.a):.1));
  }else if(t>7.5){
    shine=diffuseColor.rgb*.11*sky*(1.-night);
  }
  bool library=p.x>47.&&p.x<78.7&&p.z>-.95&&p.z<25.3&&p.y>1.02&&p.y<8.25&&p.x*.743+p.z*.669>41.9;
  if(library){
    vec2 d=fract(p.xz/3.6)-.5;
    lamps=max(lamps,.47-.47*dot(d,d));
    direct*=.86;
    if(flatFace&&abs(p.y-1.05)<.055){
      vec2 uv=(p.xz-vec2(46.,-2.))/32.;
      float shadow=texture(contact,uv).r;
      direct*=shadow;
      lamps*=shadow;
    }
  }
  shine+=diffuseColor.rgb*lamps*vec3(.88,.79,.68)*power;
  diffuseColor.rgb*=direct;
`

// Bake soft contact under each desk and chair once. The study hall's
// ceiling blocks direct sun, so these would otherwise appear to float.
function studyShadows(props){
  const page=document.createElement('canvas')
  page.width=page.height=512
  const ctx=page.getContext('2d')
  ctx.fillStyle='#fff';ctx.fillRect(0,0,512,512)
  const shade=ctx.createRadialGradient(0,0,0,0,0,1)
  shade.addColorStop(0,'rgba(0,0,0,.49)')
  shade.addColorStop(.5,'rgba(0,0,0,.27)')
  shade.addColorStop(1,'rgba(0,0,0,0)')
  ctx.fillStyle=shade
  for(const id of ['table','chair'])for(const [x,,z,yaw,s] of props[id]){
    ctx.save()
    ctx.translate((x-46)*16,(z+2)*16)
    ctx.rotate(-yaw)
    ctx.scale(s*(id==='chair'?8:28),s*(id==='chair'?8:17))
    ctx.fillRect(-1,-1,2,2)
    ctx.restore()
  }
  const map=new T.CanvasTexture(page)
  map.flipY=false
  return map
}

export function campusFinish(bytes,{sky,props},court){
  const shadows=studyShadows(props),wear=wearMap()
  const [w,h,d]=sky.n
  if(bytes.length!==2*w*h*d)throw Error('Invalid NSU light grid')
  const grid=new T.Data3DTexture(bytes,w,h,d)
  grid.format=T.RGFormat
  grid.magFilter=grid.minFilter=T.LinearFilter
  grid.needsUpdate=true
  const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{siteWeather:weather,exposureGrid:{value:grid},contact:{value:shadows},
      wearMap:{value:wear},courtTone:{value:new T.Color(court)},
      boundsMin:{value:new T.Vector3(...sky.min)},boundsSize:{value:new T.Vector3(...sky.size)}})
    s.vertexShader='attribute float finish;'+vary+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      campusPoint=position;campusFace=normal;campusFinish=finish;
      #ifdef USE_INSTANCING
        campusPoint=(instanceMatrix*vec4(position,1.)).xyz;
        campusFace=mat3(instanceMatrix)*normal;
      #endif
    `)
    s.fragmentShader=vary+details+s.fragmentShader.replace('#include <color_fragment>',shade)
      .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=shine;')
  }
  m.addEventListener('dispose',()=>{grid.dispose();shadows.dispose();wear.dispose()})
  return m
}
