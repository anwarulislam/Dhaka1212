// The surfaces of the finished TSC auditorium. Its light was baked in five
// layers (art/du/bake.py): the day outside, the house lamps, and three groups
// of stage lamps. They are added here with the strength they have right now,
// so day, dusk, a poetry night and a power cut share one set of pictures.
import * as T from 'three'
import {hall} from './du-plan.js'

const shared=`
  uniform sampler2D uDayMap,uHouseMap,uStageMap;
  uniform vec3 uDay,uHouse,uKey,uWashA,uWashB,uLow;
`
// Which lamp a face belongs to and how it shines, see art/du/hall.py.
const code=`
  int lamp=int(mod(floor(fx+.5),16.));
  vShine=floor(floor(fx+.5)/16.);
  vGlow=uGlow[lamp];
`
const place=`
  vec4 world=modelMatrix*vec4(point,1.);
  vAt=(uHall*world).xyz;
  vec4 mvPosition=viewMatrix*world;
  gl_Position=projectionMatrix*mvPosition;
  #include <fog_vertex>
  #ifdef USE_FOG
    // Rain and mist hang outside: from the eye to the front, not indoors.
    if(vAt.z<GATE)vFogDepth*=min(1.,max(0.,uEye.z-GATE)/max(.01,uEye.z-vAt.z));
  #endif
`
const finish=`
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
`

const roomVertex=`
  attribute vec2 uv1;
  attribute float fx;
  uniform vec3 uGlow[16];
  uniform mat4 uHall;
  uniform vec3 uEye;
  varying vec2 vPaint,vLight;
  varying vec3 vTint,vAt;
  flat varying vec3 vGlow;
  flat varying float vShine,vWindow;
  #include <fog_pars_vertex>
  void main(){
    vec3 point=position;
    vPaint=uv;vLight=uv1;vTint=color.rgb;
    ${code}
    vWindow=lamp==1?1.:0.;
    ${place}
  }
`
// Polished tiles mirror the windows, the doors and the bright stage. The hall
// is a simple room, so each is found where the ray leaves it.
const mirror=`
  uniform vec3 uEye,uPane,uGate,uScene,uTubes;
  uniform vec4 uFeet[8];
  float band(float v,float half_,float soft){return 1.-smoothstep(half_-soft,half_+soft,abs(v));}
  vec3 mirrored(vec3 at,vec3 ray,float shine){
    vec3 sum=vec3(0.);
    if(shine<1.5){
      float side=ray.x<0.?-1.:1.,t=(side*10.3-at.x)/(abs(ray.x)<.001?.001*side:ray.x);
      float z=at.z+ray.z*t,y=at.y+ray.y*t,soft=.06+t*.05;
      sum+=uPane*band(y-.94,.48,soft)*(band(z+3.,1.7,soft)+band(z-1.4,1.7,soft)+band(z-5.8,1.7,soft));
      float w=ray.z<0.?-9.6:13.1;
      t=(w-at.z)/(abs(ray.z)<.001?-.001:ray.z);
      float x=at.x+ray.x*t;y=at.y+ray.y*t;soft=.08+t*.045;
      if(ray.z<0.)sum+=uScene*band(x,6.4,soft)*band(y-3.4,2.3,soft);
      else sum+=uGate*band(y-1.2,1.4,soft)*(band(x,1.4,soft)+band(abs(x)-8.4,.8,soft));
      // Ten tubes under the vault, five on each side.
      t=(7.5-at.y)/max(ray.y,.02);vec2 up=at.xz+ray.xz*t;soft=.12+t*.035;
      sum+=uTubes*band(abs(up.x)-6.4,.12,soft)*band(mod(up.y+9.5,4.4)-2.2,.6,soft)*band(up.y-1.4,10.5,.4);
    }else if(shine<2.5&&ray.z>0.){
      float t=(18.6-at.z)/max(ray.z,.001),x=at.x+ray.x*t,y=at.y+ray.y*t,soft=.05+t*.05;
      float bars=smoothstep(.02,.1+soft*.4,.5-abs(fract(x/1.94)-.5));
      sum+=uGate*band(y-1.9,1.4,soft)*band(x,9.6,.1)*bars;
    }
    return sum;
  }
`
const roomFragment=`
  uniform sampler2D uPaint;
  ${shared}
  varying vec2 vPaint,vLight;
  varying vec3 vTint,vAt;
  flat varying vec3 vGlow;
  flat varying float vShine,vWindow;
  #ifdef RICH
    ${mirror}
  #endif
  #ifdef SHOW
    uniform sampler2D uShow;
    uniform float uShowing;
    uniform vec4 uFrame;
  #endif
  #include <fog_pars_fragment>
  void main(){
    vec3 base=texture2D(uPaint,vPaint).rgb*vTint,stage=texture2D(uStageMap,vLight).rgb;
    vec3 light=texture2D(uDayMap,vLight).rgb*uDay+texture2D(uHouseMap,vLight).rgb*uHouse+
      stage.r*uKey+stage.g*uWashA+stage.b*uWashB+uLow;
    float open=1.;
    #ifdef RICH
      // Soft shade under everybody who walks here.
      if(vAt.y<1.04)for(int i=0;i<8;i++){
        vec4 f=uFeet[i];
        if(f.w<.01||abs(vAt.y-f.y)>.05)continue;
        vec2 d=vAt.xz-f.xz;
        light*=1.-.6*f.w*exp(-dot(d,d)*15.);
      }
    #endif
    // A window keeps its garden for the day. After dark it is a dull mirror.
    if(vWindow>.5){
      base=mix(vec3(.5,.56,.62)*dot(base,vec3(.33)),base,min(1.,vGlow.g*2.2));light*=.17;
    }
    #ifdef SHOW
      // The cloth hangs behind the light of the front lamps.
      light*=mix(.2,.035,min(1.,uShowing*4.));
    #endif
    vec3 rgb=base*(light+vGlow);
    #ifdef SHOW
      rgb+=texture2D(uShow,(vAt.xy-uFrame.xy)/uFrame.zw).rgb*uShowing;
    #endif
    #ifdef RICH
      if(vShine>.5){
        vec3 view=normalize(vAt-uEye);
        if(vShine<2.5){
          float gloss=smoothstep(.015,.11,dot(base,vec3(.3,.5,.2))),up=max(.02,-view.y);
          float f=(.03+.5*pow(1.-up,4.5))*gloss;
          rgb+=mirrored(vAt,vec3(view.x,up,view.z),vShine)*f;
          // The last pass traces what stands on a surface with alpha under one.
          open=1.-min(.34,f*1.25);
        }else{
          vec3 n=normalize(cross(dFdx(vAt),dFdy(vAt)));
          rgb+=light*pow(1.-abs(dot(n,view)),4.)*.11;
        }
      }
    #endif
    gl_FragColor=vec4(rgb,open);
    ${finish}
  }
`

// Chairs and blades are the same shape many times over, so they cannot have
// baked light of their own. Six small probes at every seat and fan hold it.
const pieceVertex=`
  attribute float fx;
  attribute vec4 piece;                 // probe, tone, lost slat, mended slat
  ${shared}
  uniform vec3 uEye;
  uniform mat4 uHall;
  uniform float uSpin;
  uniform ivec3 uProbe;                 // corner, texels for each probe
  varying vec2 vPaint;
  varying vec3 vTint,vLit,vSheen,vAt;
  #include <fog_pars_vertex>
  vec3 probe(int i,int side){
    ivec2 p=ivec2(uProbe.x+(side*24+i-24*(i/24))*uProbe.z,uProbe.y-(i/24)*uProbe.z);
    vec3 s=texelFetch(uStageMap,p,0).rgb;
    return texelFetch(uDayMap,p,0).rgb*uDay+texelFetch(uHouseMap,p,0).rgb*uHouse+s.r*uKey+s.g*uWashA+s.b*uWashB+uLow;
  }
  vec3 felt(int i,vec3 n){
    vec3 q=n*n;
    return q.x*probe(i,n.x>0.?0:1)+q.y*probe(i,n.y>0.?2:3)+q.z*probe(i,n.z>0.?4:5);
  }
  void main(){
    vec3 point=position,n=normal;
    int i=int(piece.x+.5);
    #ifdef SPIN
      float a=uSpin*piece.z+piece.w,c=cos(a),s=sin(a);
      point.xz=mat2(c,-s,s,c)*point.xz;n.xz=mat2(c,-s,s,c)*n.xz;
    #endif
    point=(instanceMatrix*vec4(point,1.)).xyz;
    n=normalize(mat3(instanceMatrix)*n);
    vPaint=uv;vTint=color.rgb*piece.y;
    #ifndef SPIN
      // Slats are numbered from one. A lost one folds away, a mended one is
      // of paler, newer wood.
      float slat=floor(fx/16.+.5);
      if(slat>.5&&abs(slat-piece.z)<.5)point=vec3(0.,-50.,0.);
      if(slat>.5&&abs(slat-piece.w)<.5)vTint*=vec3(2.5,2.6,2.5);
    #endif
    #ifndef SPIN
      // The back is bowed, but built of three flat pieces.
      if(abs(normal.z)>.7)n=normalize(mat3(instanceMatrix)*vec3(sign(normal.z)*.58*position.x,normal.yz));
    #endif
    // Leaning the question upwards keeps the far side of a chair out of the dark.
    vLit=felt(i,normalize(n+vec3(0.,.6,0.)));
    ${place}
    #ifdef SPIN
      vSheen=vec3(0.);
    #else
      // Shade gathers low down between the rows.
      vLit*=mix(.5,1.,smoothstep(.02,.6,position.y));
      vec3 view=normalize(vAt-uEye);
      float f=pow(1.-abs(dot(n,view)),4.);
      vSheen=felt(i,normalize(reflect(view,n)))*(.03+.2*f);
    #endif
  }
`
const pieceFragment=`
  uniform sampler2D uPaint;
  varying vec2 vPaint;
  varying vec3 vTint,vLit,vSheen,vAt;
  #include <fog_pars_fragment>
  void main(){
    vec3 base=texture2D(uPaint,vPaint).rgb*vTint;
    gl_FragColor=vec4(base*vLit+vSheen,1.);
    ${finish}
  }
`

// Frosted glass in the doors.
const paneVertex=`
  uniform mat4 uHall;
  uniform vec3 uEye;
  varying vec2 vPaint;
  varying vec3 vAt;
  #include <fog_pars_vertex>
  void main(){
    vec3 point=position;
    vPaint=uv;
    ${place}
  }
`
const paneFragment=`
  uniform sampler2D uPaint;
  uniform vec3 uPaneLight;
  uniform float uVeil;
  varying vec2 vPaint;
  varying vec3 vAt;
  #include <fog_pars_fragment>
  void main(){
    gl_FragColor=vec4(texture2D(uPaint,vPaint).rgb*uPaneLight,uVeil);
    ${finish}
  }
`

// The street windows from outside. The plain building has solid dark panes
// there, so the foyer behind them is worked out for each point of the glass: a
// box of known size, with its posters, boards, doors and tubes in place. The
// real rooms show through the open doors between the panes, and must match.
// Posters, boards and tubes stand where foyer() in art/du/hall.py puts them.
const n=v=>v.toFixed(3),[middle,,aside]=hall.doors.inner,lintel=hall.doors.innerHeight
const foyerFragment=`
  const float WALL=${n(hall.inner+.14)},CEILING=${n(hall.foyer-.04)},STAGE=${n(hall.stage.front)};
  uniform sampler2D uPaint;
  uniform vec3 uPaneLight,uEye;
  uniform float uVeil;                  // how much of the pane behind it covers
  varying vec2 vPaint;
  varying vec3 vAt;
  float under(float v,float limit,float e){return 1.-smoothstep(limit-e,limit+e,v);}
  float inside(vec2 p,vec2 lo,vec2 hi,float e){
    vec2 a=smoothstep(lo-e,lo+e,p)*(1.-smoothstep(hi-e,hi+e,p));
    return a.x*a.y;
  }
  // A cell of the atlas on the wall, with the lower left corner and the size.
  void hang(inout vec3 c,vec2 p,vec2 lo,vec2 size,vec4 cell,float e,float wide){
    float on=inside(p,lo-.03,lo+size+.03,e);
    if(on<.001)return;
    vec2 q=clamp((p-lo)/size,.01,.99);
    float lod=max(0.,log2(wide*cell.z*float(textureSize(uPaint,0).x)/size.x));
    c=mix(mix(c,vec3(.06,.03,.02),on),textureLod(uPaint,cell.xy+vec2(q.x,1.-q.y)*cell.zw,lod).rgb,inside(p,lo,lo+size,e));
  }
  void main(){
    vec3 ray=normalize(vAt-uEye);
    float go=max(.04,-ray.z);
    vec3 run=ray/go;                    // sideways and up for each metre inwards
    float t=vAt.z-WALL,wide=fwidth(vAt.x+run.x*t),e=.004+wide*.6;
    vec3 p=vAt+run*t;
    // The wall with the doors.
    vec3 c=mix(vec3(.15,.055,.028),vec3(.8,.73,.57),smoothstep(1.07-e,1.07+e,p.y));
    c=mix(c,vec3(.27,.12,.065),inside(p.xy,vec2(-20.,1.04),vec2(20.,1.1),e));
    float i=floor((p.x-1.825)/.75);
    if(i>-.5&&i<4.5)hang(c,p.xy,vec2(1.92+.75*i,1.28),vec2(.56,.79),vec4(i*.10546875,.5,.10546875,.1484375),e,wide);
    else hang(c,p.xy,vec2(5.91,1.2),vec2(1.42,.89),vec4(.6328125,.5,.25,.15625),e,wide);
    hang(c,p.xy,vec2(-6.3,1.25),vec2(.56,.79),vec4(.52734375,.5,.10546875,.1484375),e,wide);
    // The programme board of the game hangs here.
    c=mix(c,mix(vec3(.02,.075,.055),vec3(.5,.04,.04),smoothstep(2.42-e,2.42+e,p.y)),inside(p.xy,vec2(-5.6,1.05),vec2(-3.1,2.75),e));
    float light=.55+.9/(1.+.35*pow(abs(mod(p.x,4.)-2.),2.)+.45*(3.6-p.y)*(3.6-p.y));
    // Open doors, frosted lights over them, and the hall far behind.
    float door=min(abs(p.x)-${n(middle.w/2)},abs(abs(p.x)-${n(Math.abs(aside.x))})-${n(aside.w/2)}),low=under(p.y,3.36,e);
    c=mix(c,vec3(.1,.036,.02),under(door,.1,e)*low);
    float hole=under(door,0.,e)*low;
    if(hole>.001){
      vec3 q=vAt+run*(vAt.z-STAGE),far=vec3(.6,.58,.5);
      if(abs(q.x)<6.6&&q.y<6.8)far=abs(q.x)>5.3||q.y>6.?vec3(.32,.02,.03):q.y>2.5?vec3(.1,.16,.3):vec3(.07,.05,.05);
      if(q.y<1.)far=abs(vAt.x+run.x*(vAt.z-5.))<1.05?vec3(.36,.13,.06):vec3(.12,.05,.035);
      c=mix(c,mix(far*.7,vec3(.62,.62,.58),smoothstep(${n(lintel)}-e,${n(lintel)}+e,p.y)),hole);
      c=mix(c,vec3(.1,.036,.02),hole*inside(p.xy,vec2(-20.,${n(lintel)}),vec2(20.,${n(lintel+.08)}),e));
    }
    float down=run.y<0.?-vAt.y/run.y:99.,up=run.y>0.?(CEILING-vAt.y)/run.y:99.,soft=.012+wide+fwidth(vAt.y)*3.;
    if(down<t){
      p=vAt+run*down;
      vec2 f=abs(fract((p.xz+vec2(.36,0.))/1.2)-.5);
      c=mix(vec3(.66,.6,.46),vec3(.2,.055,.03),smoothstep(.425-soft,.425+soft,max(f.x,f.y)));light=.8;
    }else if(up<t){
      p=vAt+run*up;
      c=vec3(.8,.73,.58);light=.55+.75*exp(-1.3*(p.z-15.9)*(p.z-15.9));
    }
    // Four tubes along the middle of the ceiling, and the beam at the glass.
    vec3 m=vAt+run*(vAt.z-15.9);
    float tube=under(abs(m.y-3.6),.04,e)*under(abs(mod(m.x,4.)-2.),.62,e);
    c=mix(c*light,vec3(3.4),tube);
    if(vAt.y+run.y*(vAt.z-18.3)>3.28)c=vec3(.3,.27,.2);
    // Glass gives back the sky where one looks along it.
    c*=(1.-.96*pow(1.-go,5.))*(.86+.12*texture2D(uPaint,vPaint).g);
    gl_FragColor=vec4(c*uPaneLight,uVeil);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`

// The glow of a lamp in the eye, and the light of the stage lamps in the dust.
const haloVertex=`
  attribute vec4 lamp;                  // place, size
  attribute float code;
  uniform vec3 uGlow[16];
  varying vec2 vAcross;
  varying vec3 vLit;
  void main(){
    vec4 centre=modelViewMatrix*vec4(lamp.xyz,1.);
    float far=length(centre.xyz);
    vAcross=position.xy;
    vLit=uGlow[int(code+.5)]*smoothstep(.4,2.,far);
    vec4 at=centre;at.xy+=position.xy*lamp.w;
    gl_Position=projectionMatrix*at;
    // Test the depth a little in front of the lamp, or the vault cuts it.
    vec4 near=projectionMatrix*(centre+vec4(0.,0.,min(.5,far*.5),0.));
    gl_Position.z=near.z/near.w*gl_Position.w;
  }
`
const haloFragment=`
  uniform float uHalo;
  varying vec2 vAcross;
  varying vec3 vLit;
  void main(){
    float d=max(0.,1.-length(vAcross));
    #ifndef RICH
      // Without the last pass light is added after the tone curve, where the
      // same glow would be a white blob.
      d=d*sqrt(d);
    #endif
    gl_FragColor=vec4(vLit*uHalo*(d*d*d+.6*pow(d,9.)),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`
const beamVertex=`
  attribute vec3 along;                 // share of the length, group, side
  uniform vec3 uKey,uWashA,uWashB,uEye;
  uniform float uHaze,uShowing;
  varying vec3 vLit;
  varying vec2 vRun;
  void main(){
    vec3 view=normalize(position-uEye);
    vRun=vec2(along.x,abs(dot(view,normal)));
    vLit=(along.y<.5?uKey:along.y<1.5?uWashA:along.y<2.5?uWashB:vec3(.8,.9,1.)*uShowing)*uHaze;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }
`
const beamFragment=`
  varying vec3 vLit;
  varying vec2 vRun;
  void main(){
    float body=vRun.y*vRun.y*(1.-vRun.x)*(1.-vRun.x)*smoothstep(0.,.03,vRun.x);
    gl_FragColor=vec4(vLit*body,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`
// Adds light and leaves the alpha of the picture alone, which the last pass
// reads as how wet a street is.
const adds={transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor}
const veils={...adds,blendDst:T.OneMinusSrcAlphaFactor}

export function hallPaint({atlas,day,house,stage,corner,sheet,rich}){
  const v=(...a)=>({value:new T.Vector3(...a)}),step=day.image.width/sheet*2
  const u={
    uPaint:{value:atlas},uDayMap:{value:day},uHouseMap:{value:house},uStageMap:{value:stage},
    uDay:v(),uHouse:v(),uKey:v(),uWashA:v(),uWashB:v(),uLow:v(),
    uGlow:{value:Array.from({length:16},()=>new T.Vector3())},
    uHall:{value:new T.Matrix4()},uEye:v(),uSpin:{value:0},
    uPane:v(),uGate:v(),uScene:v(),uTubes:v(),uFeet:{value:Array.from({length:8},()=>new T.Vector4())},
    uShow:{value:null},uShowing:{value:0},uFrame:{value:new T.Vector4(0,0,1,1)},
    // Blender counts rows from below, a texture from above.
    uProbe:{value:new T.Vector3(corner[0]*step/2,(sheet-1-corner[1])*step/2,step)}
  }
  const make=(vertexShader,fragmentShader,{defines={},own={},...rest}={})=>new T.ShaderMaterial({
    vertexShader,fragmentShader,fog:true,vertexColors:true,defines:{GATE:hall.gable.toFixed(2),...(rich&&{RICH:1}),...defines},
    uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),...u,...own},...rest})
  // Everything here floats a little above the lawn and the plain shell.
  const lift={polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-4}
  const pane=(fragment,light,veil,more)=>make(paneVertex,fragment,{own:{uPaneLight:light,uVeil:veil},transparent:true,depthWrite:false,vertexColors:false,...more})
  const glassLight=v(),glowLight=v(),veil={value:0},haze={value:0},name=v()
  // The sun lights the front. After dark its letters have a lamp of their own.
  const front=new T.MeshStandardMaterial({map:atlas,vertexColors:true,roughness:.86,metalness:0,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2})
  front.onBeforeCompile=s=>{
    s.uniforms.uName=name
    s.vertexShader='attribute float fx;varying float vName;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n  vName=step(14.5,fx);')
    s.fragmentShader='uniform vec3 uName;varying float vName;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n  totalEmissiveRadiance+=diffuseColor.rgb*uName*vName;')
  }
  front.customProgramCacheKey=()=>'tsc-hall-front'
  return {
    u,glassLight:glassLight.value,glowLight:glowLight.value,veil,
    room:make(roomVertex,roomFragment,lift),
    screen:make(roomVertex,roomFragment,{defines:{SHOW:1}}),
    chair:make(pieceVertex,pieceFragment,{side:T.DoubleSide}),
    blade:make(pieceVertex,pieceFragment,{defines:{SPIN:1},side:T.DoubleSide}),
    glass:pane(paneFragment,glassLight,{value:.42},{side:T.DoubleSide}),
    glow:pane(foyerFragment,glowLight,veil,{fog:false,...veils}),
    halo:make(haloVertex,haloFragment,{own:{uHalo:{value:rich?.085:.02}},fog:false,vertexColors:false,...adds}),
    beam:make(beamVertex,beamFragment,{own:{uHaze:haze},fog:false,vertexColors:false,side:T.DoubleSide,...adds}),haze,
    front,name:name.value,
    dispose(){for(const m of Object.values(this))if(m?.isMaterial)m.dispose();for(const t of [atlas,day,house,stage]){t?.dispose();t?.image?.close?.()}}
  }
}
