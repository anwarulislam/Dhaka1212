import * as T from 'three'

// Keep the directional map stable as the camera crosses fractional metres.
// Quantise the target in the sun's own XY plane so fixed surfaces continue to
// occupy the same texels, even when walking diagonally to the light.
const right=new T.Vector3(),up=new T.Vector3()
export function frameSun(light,axis,position,resolution){
  const {shadow,target}=light
  if(shadow.mapSize.x!==resolution){
    shadow.map?.dispose()
    shadow.map=null
    shadow.mapSize.set(resolution,resolution)
    shadow.needsUpdate=true
  }
  const texel=(shadow.camera.right-shadow.camera.left)/resolution
  right.set(axis.z,0,-axis.x).normalize()
  up.crossVectors(axis,right)
  target.position.set(position.x,0,position.z)
  for(const basis of [right,up]){
    const projection=target.position.dot(basis)
    target.position.addScaledVector(basis,Math.round(projection/texel)*texel-projection)
  }
  light.position.copy(target.position).addScaledVector(axis,116)
}

// Project up to four existing street lamps into view space. Their world
// coordinates come from the actual streamed columns. No new Three lights,
// shadow passes, shader permutations or separate scene draws.
export function lampSlots(){
  const lights=Array.from({length:4},()=>new T.Vector4())
  const pos=new T.Vector3(),distance=new Float32Array(4)
  function update(source,cam,power){
    if(!source?.visible||power<.002)return 0
    // A bulb may be weaker than a street lamp, see living-lamps.js.
    const geometry=source.geometry,points=geometry.attributes.position,share=geometry.attributes.strength
    const count=Math.min(geometry.drawRange.count,points.count)
    source.updateWorldMatrix(true,false)
    let n=0
    distance.fill(26*26)
    for(let i=0;i<count;i++){
      pos.fromBufferAttribute(points,i).applyMatrix4(source.matrixWorld).applyMatrix4(cam.matrixWorldInverse)
      const d=pos.lengthSq()
      if(pos.z>11||d>=distance[3])continue
      let j=3
      while(j>0&&d<distance[j-1]){
        distance[j]=distance[j-1]
        lights[j].copy(lights[j-1])
        j--
      }
      distance[j]=d
      lights[j].set(pos.x,pos.y,pos.z,(share?share.getX(i):1)*power*(1-T.MathUtils.smoothstep(d,12*12,26*26)))
      n=Math.min(4,n+1)
    }
    return n
  }
  return {lights,update}
}

export const localLightShader=`
  uniform int streetCount;
  uniform vec4 streetLamp[4],sunView;
  uniform int traceSteps;
  // A short ray from the visible surface towards its strongest source fills
  // gaps beneath shoes, panel seams and wheels, even outside the shadow map.
  float contactShade(vec3 p,vec3 normal,vec3 towards){
    if(traceSteps<1||p.z< -27.||p.z>-.41)return 0.;
    float front=dot(normal,towards);
    if(front<=.014)return 0.;
    float shadow=0.;
    vec3 origin=p+normal*(.016-.0018*p.z);
    float start=.46+.28*hash(gl_FragCoord.xy);
    for(int i=0;i<14;i++){
      if(i>=traceSteps)break;
      float fraction=(float(i)+start)/float(traceSteps);
      vec3 q=origin+towards*(.038+.69*fraction*fraction);
      if(q.z>-.18)break;
      vec2 uv=.5-.5*q.xy/(q.z*lens);
      if(any(lessThan(uv,vec2(.002)))||any(greaterThan(uv,vec2(.998))))break;
      float gap=-q.z-distanceAt(uv);
      float hit=smoothstep(.006,.024,gap)*(1.-smoothstep(.095,.22,gap));
      shadow=max(shadow,hit*(1.-fraction*.56));
    }
    return shadow*smoothstep(.015,.26,front)*smoothstep(-27.,-13.,p.z);
  }
  vec3 cityLight(vec3 p,vec3 n,vec3 color){
    if(p.z< -42.||p.z>-.29)return color;
    vec3 dir=sunView.xyz;
    float strength=sunView.w;
    vec3 fill=vec3(0.);
    float scatter=0.;
    for(int i=0;i<4;i++){
      if(i>=streetCount)break;
      vec4 bulb=streetLamp[i];
      vec3 v=bulb.xyz-p;
      float d2=dot(v,v)+.01;
      vec3 l=v*inversesqrt(d2);
      float cone=smoothstep(.26,.91,dot(worldY.xyz,l));
      float power=bulb.w*cone*(1.-smoothstep(44.,171.,d2));
      if(power>strength){
        dir=l;
        strength=power;
      }
      float wrap=clamp(.22+.78*dot(l,n),0.,1.);
      float diffuse=power*wrap*57./(d2+15.);
      vec3 tint=vec3(1.,.561,.214);
      fill+=tint*diffuse;
      // Airlight at the closest point on this view ray. Clip the shaft
      // to visible depth so signs and passing vehicles interrupt it.
      vec3 nearest=p*clamp(dot(p,bulb.xyz)/dot(p,p),0.,1.);
      vec3 fromBulb=nearest-bulb.xyz;
      float drop=-dot(worldY.xyz,fromBulb);
      vec3 radial=fromBulb+drop*worldY.xyz;
      float w=.68+.49*max(drop,0.);
      float band=1.-smoothstep(.01,1.,dot(radial,radial)/(w*w));
      scatter+=band*bulb.w*smoothstep(-.29,.51,drop)*(1.-smoothstep(1.,7.5,drop));
    }
    float shade=0.;
    if(strength>.02)shade=contactShade(p,n,dir)*min(1.,strength);
    color=color*(1.+fill*.93)+fill*.052;
    color*=1.-shade*.317;
    return color+vec3(1.,.59,.284)*scatter*(.052+.081*rain);
  }
`

// Hit test a short view-space ray against the opaque street depth. The
// projected camera already captures traffic outside the frame. This second
// pass restores nearby details excluded from that camera, e.g. feet, spokes
// and wheel arches. A miss, an edge or a disocclusion keeps the first pass.
export const asphaltRayShader=`
  uniform int roadSteps;
  vec3 traceRoad(vec3 p,vec3 rgb,float reflectance){
    if(roadSteps==0||reflectance<.012||p.z< -31.||p.z>-.4)return rgb;
    vec3 up=worldY.xyz;
    if(abs(dot(up,p)+worldY.w)>.045)return rgb;
    vec3 ray=reflect(normalize(p),up);
    if(dot(ray,up)<.035)return rgb;
    vec3 start=p+.023*up;
    float prev=0.;
    float jitter=.2*hash(gl_FragCoord.xy);
    for(int k=0;k<18;k++){
      if(k>=roadSteps)break;
      float stepSize=(float(k)+.83+jitter)/float(roadSteps);
      float t=.037+10.*stepSize*stepSize;
      vec3 samplePoint=start+ray*t;
      if(samplePoint.z>-.21)break;
      vec2 uv=.5-.5*samplePoint.xy/(samplePoint.z*lens);
      if(any(greaterThan(abs(uv-.5),vec2(.498))))break;
      float delta=-samplePoint.z-distanceAt(uv);
      if(delta>.006){
        // Refine the first crossing without reading a second depth buffer.
        for(int j=0;j<3;j++){
          float mid=.5*(prev+t);
          vec3 test=start+ray*mid;
          vec2 tap=.5-.5*test.xy/(test.z*lens);
          float gap=-test.z-distanceAt(tap);
          if(gap>0.){uv=tap;t=mid;delta=gap;}
          else prev=mid;
        }
        float confidence=1.-smoothstep(.08,.33,delta);
        confidence*=smoothstep(.015,.088,.5-max(abs(uv.x-.5),abs(uv.y-.5)));
        confidence*=smoothstep(.04,.14,t)*(1.-smoothstep(4.,10.,t))*smoothstep(-31.,-14.,p.z);
        vec2 blur=vec2(.39,1.)*pixel*min(4.,1.+.62*t);
        vec3 hit=.5*texture2D(image,uv).rgb+
                 .25*(texture2D(image,uv+blur).rgb+texture2D(image,uv-blur).rgb);
        return mix(rgb,min(hit,vec3(2.4)),confidence*min(.32,.91*reflectance));
      }
      prev=t;
    }
    return rgb;
  }
`
