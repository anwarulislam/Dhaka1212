import * as T from 'three'

// Shared by every instanced structure, including sites streamed mid-frame.
// X is darkness, Y surface wetness, Z mains power. No draw-call changes.
export const weather={value:new T.Vector3(0,0,1)}
export function updateLandmarkLight(g){
  weather.value.set(g.clock?.dark??+!!g.night,g.clock?.wet??+!!g.rain,g.blackout?0:1)
}

// One periodic, mipmapped sample carries fine grit, cement mottling, narrow
// runoff and wide weathered patches. Keep the channels in linear data space.
// Streaks remain vertical on side walls regardless of the building's heading.
function patina(){
  const n=256,bytes=new Uint8Array(n*n*4)
  let seed=1212
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  function layer(channel,w,h,amount){
    const grid=Float32Array.from({length:w*h},random)
    for(let y=0;y<n;y++){
      const v=y*h/n,j=Math.floor(v),b=v-j,t=b*b*(3-2*b)
      const a=j*w,c=(j+1)%h*w
      for(let x=0;x<n;x++){
        const u=x*w/n,i=Math.floor(u),q=(i+1)%w,f=u-i,s=f*f*(3-2*f)
        const top=grid[a+i]+s*(grid[a+q]-grid[a+i])
        const base=grid[c+i]+s*(grid[c+q]-grid[c+i])
        bytes[4*(y*n+x)+channel]+=Math.floor(amount*(top+t*(base-top)))
      }
    }
  }
  layer(0,256,256,255)
  layer(1,32,32,112);layer(1,70,70,85);layer(1,128,128,58)
  layer(2,58,3,125);layer(2,188,5,79);layer(2,23,4,51)
  layer(3,6,6,142);layer(3,14,14,74);layer(3,27,27,39)
  const map=new T.DataTexture(bytes,n,n)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter
  map.generateMipmaps=true;map.needsUpdate=true
  return map
}

const varying=`
  varying vec4 vMetric;  // horizontal, vertical, world Y, finish
  varying vec4 vPanel;   // face span, stable variation, face normal Y
  varying vec3 vEye;     // view vector in the local pane's axes
  varying vec3 vInterior;
  flat varying vec4 vRoom;
`
const coord=`
  #include <begin_vertex>
  vec3 dims=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
  vec3 local=position*dims;
  bool top=abs(normal.y)>.85,side=!top&&abs(normal.x)>.75;
  vec2 span=top?dims.xz:(side?dims.zy:dims.xy);
  vec2 uv=top?local.xz:(side?local.zy:local.xy);
  vec3 world=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
  vRoom=roomSize;
  vInterior=vec3(0.);
  if(roomSize.w>0.){
    vec3 rel=(instanceMatrix*vec4(position,1.)).xyz-roomCenter.xyz;
    float c=cos(roomCenter.w),s=sin(roomCenter.w);
    vInterior=vec3(rel.x*c-rel.z*s,rel.y,rel.z*c+rel.x*s);
  }
  vMetric=vec4(uv+.5*span,world.y,finish);
  float variation=fract(dot(instanceMatrix[3].xyz,vec3(.411,.877,.713)));
  vPanel=vec4(span,variation,normal.y);
  vEye=vec3(0.,0.,1.);
  if(finish>6.5&&finish<9.5&&abs(finish-8.)>.45){
    vec3 ray=cameraPosition-world;
    vec3 axis=normalize(mat3(modelMatrix)*(side?instanceMatrix[2].xyz:instanceMatrix[0].xyz));
    vEye=vec3(dot(ray,axis),ray.y,abs(dot(ray,cross(axis,vec3(0.,1.,0.)))));
  }
`
const declarations=`
  uniform vec3 uSiteWeather;
  uniform sampler2D uSitePatina;
  float lhash(vec2 p){
    vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));
    a+=dot(a,a.yzx+33.33);
    return fract((a.x+a.y)*a.z);
  }
`
const finish=`
  #include <color_fragment>
  float t=vMetric.w,seed=vPanel.z;
  vec2 p=vMetric.xy,span=max(vPanel.xy,vec2(.001));
  float night=uSiteWeather.x,power=uSiteWeather.z;
  bool pane=abs(t-7.)<.45||abs(t-9.)<.45;
  float floorMask=step(.85,vPanel.w);
  float wall=1.-step(.5,abs(vPanel.w));
  vec4 wear=texture2D(uSitePatina,p*.135+vec2(seed,seed*.43));
  float speck=wear.r-.5,mottle=wear.g-.5,trace=wear.b-.5,stain=wear.a-.5;
  float wet=0.,oxide=0.,exposed=0.;
  vec3 roomLight=vec3(0.);
  vec3 clearance=vRoom.xyz-abs(vInterior);
  float depth=min(clearance.x,clearance.z);
  float indoors=step(.1,vRoom.w)*smoothstep(-.17,.12,min(depth,clearance.y+.15));
  bool aged=vRoom.w<-.5;
  if(t>.5&&t<6.5){
    // A faded patch at the base of street walls, rain drips from the
    // cornice, and low-contrast mineral dust on rough masonry.
    float scale=smoothstep(.32,1.24,min(span.x,span.y));
    float drip=max(0.,.74*trace+.36*stain+.28*mottle);
    float recess=1.-smoothstep(.02,.37+drip*1.87,span.y-p.y);
    float foot=1.-smoothstep(.06,.58+.84*wear.a,vMetric.z);
    float marks=scale*wall*(recess*(.146+.82*drip)+foot*(.19+.47*drip));
    float variation=.955+speck*.137+mottle*.153+stain*.124;
    diffuseColor.rgb*=variation*mix(vec3(1.),vec3(.31,.32,.253),marks);
    // At a flaked edge reveal individual courses of underlying brick.
    // Use metric, panel-local coordinates so mortar wraps arbitrary streets.
    if(t<1.5&&wall>.5&&scale>.1){
      vec2 course=p*vec2(3.85,10.);
      course.x+=.5*mod(floor(course.y),2.);
      vec2 edge=min(fract(course),1.-fract(course));
      vec2 fw=fwidth(course);
      vec2 joints=smoothstep(vec2(0.),fw+vec2(.027,.065),edge);
      float damaged=(.71*wear.a+.21*wear.g+.08*wear.r)+.12*foot+(aged?.079:0.);
      exposed=scale*smoothstep(.761,.799,damaged)*(1.-indoors);
      vec3 clay=vec3(.345,.102,.051)*(.79+.34*lhash(floor(course)));
      diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.31,.257,.183),clay,min(joints.x,joints.y)),exposed);
      float seam=abs(fract(p.x*.375+.06*trace+.128*mottle+.036*sin(p.y*3.7)+seed)-.5);
      float crack=(1.-smoothstep(.0012,.003+fwidth(seam),seam))*smoothstep(.55,.78,wear.a);
      diffuseColor.rgb*=1.-.55*crack*(1.-smoothstep(.08,.26,fw.x));
    }
    if(abs(t-6.)<.45){
      oxide=smoothstep(.681,.824,wear.b*.4+wear.a*.32+wear.r*.1+wear.g*.18+.096*foot)
        *(.2+.8*scale)*(1.-.9*indoors);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.284,.074,.028)*(.76+.56*wear.r),oxide);
    }
    if(t<4.5){
      diffuseColor.rgb*=1.-wall*scale*max(0.,trace+.45*stain)*.156;
      if(aged&&scale>.1){
        // Sodium salts wick into the lower courses and brighten the torn
        // edge above a darker, mossy base. Use local metres and a second
        // frequency to avoid repeating the same outline on adjacent bays.
        vec4 grime=texture2D(uSitePatina,p*.296+vec2(seed*.41,seed+.29));
        float level=1.-smoothstep(.0,1.24,vMetric.z+(grime.a-.5)*.53+stain*.68);
        float line=1.-smoothstep(.046,.13,abs(level-.29));
        float streaks=clamp(trace*1.27+grime.b*.54,0.,1.);
        vec3 tone=mix(vec3(.54,.49,.47),vec3(.32,.389,.27),grime.a);
        vec3 dirt=mix(vec3(.91),tone,wall*level);
        dirt*=1.-wall*(.66*recess+.24*streaks+.23*grime.g+.26*level);
        dirt*=.83+.23*grime.a+.18*stain+.24*mottle+.175*speck;
        diffuseColor.rgb*=mix(vec3(1.),max(dirt,vec3(.15)),scale);
        diffuseColor.rgb+=wall*scale*line*vec3(.052,.043,.028)*grime.g;
      }
      wet=uSiteWeather.y*(.19+.72*floorMask)*(.66+.46*wear.a)*(1.-indoors);
      diffuseColor.rgb*=1.-.27*wet;
    }
    if(t>1.5&&t<4.5){
      bool brick=t<2.5;
      vec2 v=p*(brick?vec2(3.9,11.):(t<3.5?vec2(1.6):vec2(.9,2.)));
      if(brick)v.x+=mod(floor(v.y),2.)*.5;
      vec2 gap=min(fract(v),1.-fract(v));
      vec2 aa=max(fwidth(v),vec2(.0001));
      vec2 q=smoothstep(vec2(.0),aa+vec2(.024,.042),gap);
      float joint=(1.-min(q.x,q.y))*(1.-smoothstep(.12,.96,max(aa.x,aa.y)));
      float grain=lhash(floor(v)+vec2(seed,0.))-.5;
      diffuseColor.rgb*=1.+(brick?.34:.143)*grain;
      vec3 mortar=brick?vec3(.245,.179,.119):diffuseColor.rgb*.28;
      diffuseColor.rgb=mix(diffuseColor.rgb,mortar,joint*.72);
    }
    if(t>4.5&&t<5.5){
      // Cut timber, including the endgrain and board joints on wide spans.
      vec2 plank=span.x>span.y?p:p.yx;
      float ring=plank.y*85.+mottle*.7+sin(plank.x*2.+seed)*2.;
      float grain=sin(ring)*(1.-smoothstep(.65,4.,fwidth(ring)));
      float seam=min(fract(plank.y*5.),1.-fract(plank.y*5.));
      diffuseColor.rgb*=.96+.3*trace+.14*speck+.097*grain;
      diffuseColor.rgb*=1.-.42*scale*(1.-smoothstep(.008,.035+fwidth(plank.y),seam))*(1.-smoothstep(.025,.15,fwidth(plank.y)));
    }
  }
  if(abs(t-8.)<.4){
    vec4 soil=texture2D(uSitePatina,p*.043+vec2(.817,seed));
    diffuseColor.rgb*=.78+.54*speck+.51*mottle+.39*stain;
    diffuseColor.rgb*=mix(vec3(.61,.74,.64),vec3(1.08,.92,.55),smoothstep(.23,.73,soil.a));
    diffuseColor.rgb*=.96+.45*(soil.g-.5);
    wet=uSiteWeather.y*.45;
    diffuseColor.rgb*=mix(vec3(.87,.95,.92),vec3(1.09,.987,.82),wear.a);
  }
  if(pane){
    vec3 ray=normalize(vEye);
    float sky=smoothstep(-.14,.72,-ray.y);
    float grazing=pow(1.-abs(ray.z),2.);
    diffuseColor.rgb*=.72+.32*sky+.19*stain+.11*trace;
    if(wall>.5&&span.x>.64&&span.y>.71){
      // Split a ribbon window into bays. Recessed reveals, blinds and light
      // strips shift slightly behind the glass as the camera moves.
      vec2 bays=max(vec2(1.),floor(span/vec2(2.92,3.48)+.5));
      vec2 grid=p/span*bays,uv=fract(grid);
      vec2 room=floor(grid)+vec2(seed*41.,seed*71.);
      float populated=lhash(room),shutter=lhash(room+vec2(7.,19.));
      vec2 back=uv-ray.xy*.228;
      vec2 edge=min(back,1.-back);
      float inside=smoothstep(-.033,.073,min(edge.x,edge.y));
      float blind=smoothstep(.946-.432*shutter,.973-.432*shutter,back.y);
      float strip=smoothstep(.85,.883,back.y)*(1.-smoothstep(.908,.933,back.y));
      float frame=smoothstep(.003,.023,min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y)));
      float width=span.x/bays.x;
      float mullion=1.-smoothstep(.014,.033,abs(uv.x-.5)*width);
      float crossbar=1.-smoothstep(.007,.017,abs(uv.y-.727));
      frame*=1.-max(mullion,crossbar)*smoothstep(1.78,2.9,width)*.88;
      float drape=smoothstep(.58,.8,shutter)*smoothstep(.644,.709,back.x+.053*back.y);
      float office=lhash(room+vec2(11.,7.));
      float desk=smoothstep(.069,.1,back.x)*(1.-smoothstep(.61,.63,back.x))*
        (1.-smoothstep(.216,.245,back.y));
      float locker=smoothstep(.65,.671,back.x)*(1.-smoothstep(.31+.29*office,.354+.29*office,back.y));
      float furnishing=max(desk,locker)*smoothstep(.26,.55,office)*inside;
      float shades=1.-.35*blind-.42*drape;
      float skyline=lhash(floor(vec2(ray.x*13.,0.)));
      float reflected=smoothstep(.14*skyline+.02,.14*skyline+.063,-ray.y+stain*.04);
      diffuseColor.rgb*=mix(.395,1.,frame)*(.63+.37*inside)*(.79+.39*populated)*(1.-.29*furnishing);
      diffuseColor.rgb+=vec3(.046,.063,.091)*sky*(.59+grazing)*(.36+.64*reflected)*(1.-night)*frame;
      float glow=(.148+.45*inside+.38*back.y)*shades+strip*.487;
      glow*=1.-.76*furnishing;
      vec3 lamp=mix(vec3(.98,.589,.267),vec3(.565,.756,.89),smoothstep(.39,.86,shutter));
      roomLight=lamp*glow*frame*smoothstep(.57,.76,populated)*night*power*.62;
    }
  }
  if(indoors>0.){
    // Keep the light pools fixed in room space, across walls, furniture
    // and floor. Occlusion deepens where planes meet. Power is live.
    float pitch=floor(vRoom.w)*.1,temperature=fract(vRoom.w)*2.;
    vec2 offset=fract(vInterior.xz/pitch+.5)-.5;
    float ceiling=vRoom.y-vInterior.y;
    float falloff=1./(1.+dot(offset,offset)*8.+ceiling*.29);
    float corner=wall>.5?min(clearance.y,max(clearance.x,clearance.z)):depth;
    float contact=.59+.41*smoothstep(-.015,.87,corner);
    vec3 bulb=mix(vec3(.79,.94,1.),vec3(1.,.686,.398),temperature);
    vec3 albedo=diffuseColor.rgb;
    diffuseColor.rgb*=mix(1.,contact*(.54-.24*smoothstep(0.,5.,depth)),indoors);
    roomLight+=indoors*albedo*contact*(vec3(.022,.026,.036)+
      bulb*power*(.133+falloff*1.38)*(1.-.22*night));
  }
`

export function surfaces(){
  const material=new T.MeshStandardMaterial({roughness:.79,metalness:.015})
  const texture=patina()
  material.onBeforeCompile=s=>{
    s.uniforms.uSitePatina={value:texture}
    s.uniforms.uSiteWeather=weather
    s.vertexShader='attribute float finish;attribute vec4 roomCenter,roomSize;'+varying+s.vertexShader.replace('#include <begin_vertex>',coord)
    s.fragmentShader=varying+declarations+s.fragmentShader
      .replace('#include <color_fragment>',finish)
      .replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        roughnessFactor=mix(roughnessFactor+.08*exposed,.265,clamp(wet,0.,1.));
        if(pane)roughnessFactor=.19;
        if(abs(t-6.)<.45)roughnessFactor=mix(.41,.89,oxide);
      `)
      .replace('#include <metalnessmap_fragment>',`
        #include <metalnessmap_fragment>
        if(pane)metalnessFactor=.327;
        if(abs(t-6.)<.45)metalnessFactor=mix(.51,.017,oxide);
      `)
      .replace('#include <emissivemap_fragment>',`
        #include <emissivemap_fragment>
        totalEmissiveRadiance+=roomLight;
        if(t>9.5)totalEmissiveRadiance+=diffuseColor.rgb*(.53+.7*night)*power;
      `)
  }
  return material
}
