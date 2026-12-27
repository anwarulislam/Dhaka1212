import * as T from 'three'
import {networkSurface} from './city-road-surface.js'
import {renderProfile} from './render-profile.js'
import {frameSun} from './render-contacts.js'
import {assetUrl} from './assets.js'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {buildArchitecture} from './architecture.js'
import {buildStreetlife} from './streetlife.js'
import {buildLake} from './lake.js'
import {buildRiver} from './river.js'
import {buildIndustry} from './industry.js'

const V=T.Vector3
const uniform=value=>({value})
const smooth=(a,b,k)=>a+(b-a)*k
export function decalTexture(color,falloff=.6) {
  const c=document.createElement('canvas');c.width=c.height=128
  const ctx=c.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64)
  g.addColorStop(0,color+'ff');g.addColorStop(falloff,color+'88');g.addColorStop(1,color+'00')
  ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace
  return tex
}
export function roads(scene,diff,norm,rough,metro=false) {
  // The mirror camera supplies projective reflections. Ground lighting and markings
  // remain in the main pass so sunlit asphalt and shaded gutters stay distinct.
  for(const tex of [diff,norm,rough]){
    tex.wrapS=tex.wrapT=T.RepeatWrapping
    tex.repeat.set(73,73);tex.anisotropy=8
  }
  diff.colorSpace=T.SRGBColorSpace
  const road=new Reflector(new T.PlaneGeometry(342,342),{textureWidth:640,textureHeight:360,multisample:0})
  road.rotation.x=-Math.PI/2
  road.receiveShadow=true
  const u=road.material.uniforms
  const wet=uniform(.15),ref=uniform(1),clock=uniform(0)
  const renderReflection=road.onBeforeRender.bind(road)
  const oldPosition=new T.Vector3(Infinity,0,0),oldTurn=new T.Quaternion()
  let last=-1,full=false,oldLens=0
  road.onBeforeRender=(r,s,c)=>{
    if(ref.value<=0){last=-1;return}
    // A stationary camera can reuse the projected reflection between
    // updates. Never reuse a projection during riding or photo orbits.
    if(metro&&!full&&clock.value>=last&&clock.value-last<.072&&
      c.projectionMatrix.elements[5]===oldLens&&c.position.distanceToSquared(oldPosition)<.0004&&1-Math.abs(c.quaternion.dot(oldTurn))<.0000005)return
    last=clock.value;oldLens=c.projectionMatrix.elements[5];oldPosition.copy(c.position);oldTurn.copy(c.quaternion)
    // The view that contains this road has just placed every object, and
    // nothing moves while it draws. Do not work it all out again.
    const {matrixWorldAutoUpdate}=s
    s.matrixWorldAutoUpdate=false
    try{renderReflection(r,s,c)}finally{s.matrixWorldAutoUpdate=matrixWorldAutoUpdate}
  }
  road.material=new T.MeshLambertMaterial({map:diff,normalMap:norm,normalScale:new T.Vector2(.31,.31),color:0x898485})
  road.material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{mirror:u.tDiffuse,proj:u.textureMatrix,wet,ref,clock,tar:rough})
    shader.vertexShader='uniform mat4 proj; varying vec4 mirrorUv; varying vec2 street;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n mirrorUv=proj*vec4(position,1.);street=vec2(position.x,-position.y);')
    shader.fragmentShader=`
      varying vec4 mirrorUv;varying vec2 street;uniform float wet,ref,clock;
      uniform sampler2D mirror;uniform sampler2D tar;
    `+shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      vec2 r=abs(mod(street+40.,80.)-40.);
      float across=min(r.x,r.y),along=max(r.x,r.y);
      float grain=texture2D(tar,vMapUv).r;
      float wear=smoothstep(.39,.83,grain);
      float lane=1.-smoothstep(.062,.11,abs(across-3.92));
      float dashes=step(.5,fract((along-.45)/5.));
      float side=1.-smoothstep(.04,.125,abs(across-7.39));
      float line=1.-smoothstep(.044,.09,abs(across-.14));
      float crossing=step(8.6,along)*step(along,11.)*step(.4,fract((across+.15)/.85))*step(across,6.8);
      float stopline=1.-smoothstep(.14,.2,abs(along-11.98));
      float painted=max(line,max(side,lane*dashes))*step(12.7,along);
      float paint=max(painted,max(crossing,stopline*.75))*(.14+wear*.65);
      vec3 stripe=mix(vec3(.8,.75,.62),vec3(.89,.49,.075),max(side,line)*step(12.7,along));
      diffuseColor.rgb=mix(diffuseColor.rgb,stripe,paint);
      diffuseColor.rgb*=1.-.42*smoothstep(6.8,8.1,across);
      float damp=texture2D(tar,vMapUv*.34).r+texture2D(tar,vMapUv*.107).r;
      float pool=smoothstep(1.32,1.56,damp+wet*.184);
      diffuseColor.rgb*=1.-pool*.34;
    `).replace('#include <opaque_fragment>',`
      if(ref>.5){
        vec2 sampleUv=mirrorUv.xy/mirrorUv.w;
        vec2 ripple=texture2D(normalMap,vMapUv).rg-.5;
        vec2 raindrop=(texture2D(normalMap,vMapUv*.83+clock*vec2(.056,.031)).gr-.5)*wet;
        vec2 rr=ripple*mix(.1,.015,pool)+raindrop*.024;
        vec3 reflected=texture2D(mirror,clamp(sampleUv+rr,0.,1.)).rgb;
        reflected=min(reflected,vec3(2.7,2.1,1.6));
        float grazing=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.);
        float alpha=(.026+pool*.205+grazing*.159+wet*.187)*(1.-paint*.71);
        outgoingLight=mix(outgoingLight,reflected,alpha);
      }
      #include <opaque_fragment>
    `)
  }
  const network=metro?networkSurface(diff,norm,rough,u,wet,clock):null
  scene.add(road)
  const tick=(t,w,quality,plus=false,rain=w,mode,height=0)=>{
    wet.value=w;clock.value=t;ref.value=quality==='Performance'||mode==='Off'?0:1;full=quality==='Ultra'
    if(network){
      const layer=network(quality,w,rain,plus,height>22?'Off':mode)
      road.material=layer.material
      ref.value=+layer.mirror
    }
    const rt=road.getRenderTarget()
    const width=renderProfile({quality,ultraPlus:plus}).reflectionWidth
    if(rt.width!==width){
      rt.setSize(width,width*9/16)
      last=-1
    }
  }
  tick.road=road
  return tick
}
function pavement(scene){
  const c=document.createElement('canvas');c.width=c.height=512
  const a=c.getContext('2d')
  a.fillStyle='#564f47';a.fillRect(0,0,512,512)
  let seed=9921
  const rand=()=>((seed=seed*16807%2147483647)/2147483647)
  for(let i=0;i<8;i++)for(let j=-1;j<4;j++){
    const lum=45+Math.floor(rand()*10)
    a.fillStyle='hsl(31,11%,'+lum+'%)';a.fillRect(1+j*128+(i%2)*64,1+i*64,125,61)
  }
  for(let i=0;i<26000;i++){
    a.fillStyle=rand()>.5?'#ffffff25':'#210d053d'
    a.fillRect(rand()*512,rand()*512,rand()*4,rand()*4)
  }
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace
  tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=8
  const mats=new T.MeshLambertMaterial({map:tex})
  const chunks=[],paint=[]
  function box(x,y,z,w,h,l,color){
    const geo=new T.BoxGeometry(w,h,l)
    geo.translate(x,y,z)
    if(color!==undefined){
      const v=new T.Color(color),arr=[]
      for(let i=0;i<24;i++)arr.push(v.r,v.g,v.b)
      geo.setAttribute('color',new T.Float32BufferAttribute(arr,3));paint.push(geo)
    }else{
      const p=geo.attributes.position,uv=geo.attributes.uv
      for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/3.5,p.getZ(i)/3.5)
      chunks.push(geo)
    }
  }
  for(let x=-200;x<=200;x+=80)for(let z=-200;z<=120;z+=80){
    if(Math.abs(x)>160&&z===-200)continue
    if(x===200)box(170,-.26,z,4,.78,64)
    else box(x,-.26,z,64,.78,64)
    for(let j=0;j<32;j++){
      const col=j%2?0xb6b1a4:0x323735
      if(Math.abs(x)<160)box(x-31+j*2,.069,z+31.935,1.98,.144,.159,col)
      if(Math.abs(x)<160&&z>-200)box(x-31+j*2,.069,z-31.935,1.98,.144,.159,col)
      if(z>-200)for(const k of (x===200?[-1]:[-1,1]))box(x+31.935*k,.069,z-31+j*2,.159,.144,1.98,col)
    }
  }
  for(const x of [-120,-40,40,120])box(x,-.26,169.5,64,.78,3)
  for(const x of [-160,-80,80,160])box(x,-.26,169.5,16,.78,3)
  // Newspaper scraps and fragments trapped by the curb.
  const palette=[0x75695c,0x92826d,0x9e704f,0xb5aea3,0xa26738,0x544538,0xd4ba82]
  for(let n=0;n<1440;n++){
    const x=(Math.floor(rand()*5)-2)*80+(rand()<.5?-1:1)*(7.95-rand()**3*2.5)
    const z=(Math.floor(rand()*4)-2)*80+10+rand()*60
    const w=.024+rand()**4*.16
    box(n%2?x:z,.009,n%2?z:x,w,.012,w*.58,palette[Math.floor(rand()*7)])
    const g=paint.at(-1),p=g.attributes.position
    const m=new T.Vector3().fromBufferAttribute(p,0)
    g.translate(-m.x,0,-m.z).rotateY(rand()*5).translate(m.x,0,m.z)
  }
  for(const [list,mat] of [[chunks,mats],[paint,new T.MeshLambertMaterial({vertexColors:true})]]){
    const obj=new T.Mesh(mergeGeometries(list),mat);obj.receiveShadow=true;scene.add(obj)
    for(const geo of list)geo.dispose()
  }
}
export function atmosphere(scene,env){
  scene.environment=env;env.mapping=T.EquirectangularReflectionMapping
  scene.fog=new T.FogExp2(0xffc69a,.009)
  // The disc, warm scattering, cast shadows and the optional post pass all
  // share the same solar direction. No additional shells or shadow maps.
  const sunDirection=new V(-.027,.172,-1).normalize(),targetSun=new V()
  const solar=scene.userData.solar={direction:sunDirection,shafts:0,groundMist:0,direct:1,night:0}
  const u={hdr:uniform(env),weather:uniform(0),night:uniform(0),clearDay:uniform(0),
    solarAxis:uniform(sunDirection),horizon:uniform(scene.fog.color),mist:uniform(0)}
  const sky=new T.Mesh(new T.SphereGeometry(425,48,32),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,uniforms:u,
    vertexShader:'varying vec3 dir; void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`
    uniform sampler2D hdr;
    uniform float weather,night,clearDay,mist;
    uniform vec3 solarAxis,horizon;
    varying vec3 dir;
    void main(){
      vec3 n=normalize(dir);
      vec2 uv=vec2(atan(n.z,n.x)*.159155+.5,asin(n.y)*.31831+.5);
      vec3 clouds=min(vec3(1.7),texture2D(hdr,uv).rgb);
      float low=1.-smoothstep(.04,.67,n.y);
      float d=distance(n,solarAxis);
      float scatter=max(0.,1.-d*.79);
      vec3 air=mix(vec3(.13,.25,.49),vec3(1.12,.59,.41)+vec3(.68,.22,.015)*scatter,low);
      vec3 day=air*(.62+clouds*.92)+vec3(1.,.48,.12)*(.076/(d+.01)+.21*max(0.,1.-d*1.5));
      vec3 midday=mix(vec3(.055,.253,.585),vec3(1.19,1.41,1.61),pow(low,3.))*(.62+clouds*.83);
      day=mix(day,midday+vec3(.82,.74,.51)*(.042/(d+.016)),clearDay);
      // Bright cloud base along a rainy horizon, darker overhead.
      vec3 rain=mix(vec3(.116,.172,.225),vec3(.33,.435,.54),low)*(.66+clouds*.39);
      vec3 dusk=vec3(.017,.032,.087)*(.3+low*1.7+clouds*.32);
      if(night>.01&&n.y>.025){
        float separation=distance(n,normalize(vec3(.275,.368,-.813)));
        float veil=1.-smoothstep(.27,1.72,clouds.r*.8);
        vec3 silver=vec3(.62,.784,1.);
        dusk+=silver*veil*(.041/(.021+separation*4.)+.269*exp(-separation*12.));
        dusk+=silver*(1.-smoothstep(.019,.021,separation))*2.8*veil;
        dusk=mix(dusk,vec3(.087,.102,.16)*(.49+clouds*.33),weather);
      }
      vec3 sky=mix(mix(day,rain,weather),dusk,night);
      float veil=1.-smoothstep(-.035,.095+mist*.36+weather*.095,n.y);
      sky=mix(sky,horizon,veil*(.72+.22*mist));
      float disc=1.-smoothstep(.015,.018,d);
      sky+=mix(vec3(7.5,4.3,1.5),vec3(8.,7.1,5.7),clearDay)*disc*(1.-mist*.83)*(1.-weather)*(1.-smoothstep(.18,.36,night));
      gl_FragColor=vec4(sky,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
  }))
  sky.renderOrder=-100;sky.frustumCulled=false;scene.add(sky)
  const hemi=new T.HemisphereLight(0xfff4e0,0x92817a,1.9)
  const light=new T.DirectionalLight(0xffbd7c,3.2)
  light.castShadow=true
  Object.assign(light.shadow.camera,{left:-42,right:42,top:42,bottom:-42,near:1,far:230})
  light.shadow.mapSize.set(2048,2048);light.shadow.normalBias=.027;light.shadow.bias=-.000094
  light.shadow.radius=1.55
  scene.add(hemi,light,light.target)
  const bulb=new T.SpotLight(0xffdaad,0,29,.43,.76,1.5)
  scene.add(bulb,bulb.target)
  const geo=new T.BufferGeometry(),drops=new Float32Array(6*1800)
  for(let i=0;i<drops.length;i+=6){
    drops[i]=(Math.random()-.5)*38;drops[i+1]=Math.random()*21;drops[i+2]=(Math.random()-.5)*38
    drops[i+3]=drops[i]+.048;drops[i+4]=drops[i+1]-.49;drops[i+5]=drops[i+2]
  }
  geo.setAttribute('position',new T.BufferAttribute(drops,3))
  const lines=new T.LineSegments(geo,new T.LineBasicMaterial({transparent:true,opacity:.29,color:0xc4e8ff,depthWrite:false}))
  scene.add(lines)
  const warm=new T.Color(0xffc494),cloud=new T.Color(0x9cb2c1),dark=new T.Color(0x182843)
  const clearSky=new T.Color(0xd4e5ed),bounce=new T.Color(0xb1d0fa),sunlit=new T.Color(0xffebce)
  const milk=new T.Color(0xe5ded1),blue=new T.Color(0x88a1d5),overcast=new T.Color(0xd2deee)
  let rain=0,night=0,clear=0,mist=0
  return (dt,g)=>{
    const p=g.pos,k=dt===0?1:1-Math.exp(-dt*1.6)
    rain=smooth(rain,+g.rain,k);night=smooth(night,g.clock?.dark??+g.night,k)
    const sun=g.clock?.clear??+(g.settings.weather==='Daylight'||g.settings.weather==='After rain')
    clear=smooth(clear,sun,k)
    const clock=g.clock
    let haze=0
    if((g.exposure||g.settings.weather)==='Dynamic'&&Number.isFinite(clock?.sunset)){
      // Same symmetric solar day as dhaka-calendar.js. In map axes +X is
      // east, +Z south. Winter sun follows a lower arc across the city.
      const rise=1440-clock.sunset,age=clock.minute-rise
      const arc=Math.PI*T.MathUtils.clamp(age/(clock.sunset-rise),0,1)
      const winter=(1125-clock.sunset)/90
      targetSun.set(Math.cos(arc),.132+Math.sin(arc),.04+winter*.72).normalize()
      const fogSeason=clock.season==='Winter'?1:clock.season==='Late autumn'?.42:0
      haze=fogSeason*T.MathUtils.smoothstep(age,-130,-15)*(1-T.MathUtils.smoothstep(age,30,172))
      haze=Math.max(haze,(clock.wet||0)*.32)*(1-rain)
    }else{
      // Fixed postcard views also serve story camera and photo tasks.
      targetSun.set(-.027+.64*sun,.172+.713*sun,-1+.33*sun).normalize()
    }
    sunDirection.lerp(targetSun,k).normalize()
    mist=smooth(mist,haze,k)
    u.mist.value=mist
    solar.shafts=(1-T.MathUtils.smoothstep(night,.18,.36))*(1-rain)*(1-.77*clear)*(1-.56*mist)
    solar.groundMist=(mist*.24+rain*.088)*(1-.58*night)
    u.weather.value=rain;u.night.value=night;u.clearDay.value=clear
    g.daylight=clear
    sky.position.copy(p);scene.fog.color.copy(warm).lerp(clearSky,clear).lerp(milk,mist*.86).lerp(cloud,rain).lerp(dark,night)
    // Exp2 leaves the shop and first junction clear even at peak fog.
    scene.fog.density=(g.city?.00675:.0081)-clear*.0021+rain*.006+night*.0019+mist*.0085
    hemi.color.set(0xfff3e4).lerp(bounce,clear*.83).lerp(overcast,mist*.6).lerp(cloud,rain).lerp(blue,night)
    const sunlight=(1-night)*(1-rain)*(1-.67*mist)*clear
    hemi.intensity=1.84-.51*sunlight+.38*rain+.24*mist-.65*night-(g.blackout?.62:0)
    light.color.set(0xffbd7c).lerp(sunlit,clear).lerp(overcast,rain).lerp(blue,night)
    light.intensity=(3.8+clear*.19+sunlight*1.32-rain*3.33)*(1-night*.912)*(1-.56*mist)
    solar.direct=(1-night)*(1-rain*.91)*(1-mist*.68)
    solar.night=night
    const resolution=renderProfile(g.settings).shadows
    const span=!g.city||g.settings.quality==='Performance'?42:g.settings.quality==='Ultra'?66:53
    if(light.shadow.camera.right!==span){
      Object.assign(light.shadow.camera,{left:-span,right:span,top:span,bottom:-span})
      light.shadow.camera.updateProjectionMatrix()
    }
    light.shadow.radius=1.67*(resolution/2048)*(53/span)
    frameSun(light,sunDirection,p,resolution)
    scene.environmentIntensity=Math.max(.19,.78-rain*.32-night*.48-mist*.06)
    // A hall with lamps of its own, see tsc-model.js. By night it is brighter
    // in there than under the sky, and dark in a power cut.
    const lamp=g.room?.light
    if(lamp!==undefined){
      const shade=Math.min(1,lamp)
      hemi.intensity=Math.max(hemi.intensity,1.55)*shade;light.intensity*=shade
      hemi.color.lerp(warm,.5*night)
      scene.environmentIntensity=Math.max(scene.environmentIntensity,.55)*shade
    }
    const lamps=g.body?.obj?.userData?.headlights
    bulb.intensity=g.type==='foot'||g.type==='cycle'||g.flight?.active||lamps==='off'?0:(lamps==='on'?54:4)+rain*32+night*137
    const sx=Math.sin(g.yaw),sz=Math.cos(g.yaw)
    const nose=(g.body?.l??2)*.53
    bulb.position.set(p.x-sx*nose,1.05,p.z-sz*nose)
    bulb.target.position.set(p.x-sx*13,0,p.z-sz*13)
    lines.visible=rain>.03&&!g.room
    if(lines.visible){
      lines.position.set(p.x,p.y-2,p.z);lines.material.opacity=.32*rain
      for(let j=1;j<drops.length;j+=6){
        drops[j]=(drops[j]+21-dt*18)%21;drops[j+3]=drops[j]-.49
      }
      geo.attributes.position.needsUpdate=true
    }
    return rain
  }
}

export async function buildWorld(scene,report){
  await report('Waiting out the rain',15)
  const loader=new T.TextureLoader()
  const [sky,...maps]=await Promise.all([new HDRLoader().loadAsync(assetUrl('texture/sky.hdr')),...['diff','nor_gl','rough'].map(k=>loader.loadAsync(assetUrl('texture/road_'+k+'.jpg')))])
  const air=atmosphere(scene,sky),asphalt=roads(scene,...maps)
  pavement(scene)
  await report('Opening the shutters',34)
  const city=buildArchitecture(scene)
  await report('Brewing the first tea',56)
  const street=buildStreetlife(scene)
  await report('Crossing the river',73)
  const river=buildRiver(scene),industry=buildIndustry(scene),lake=buildLake(scene,...maps)
  const updateWorld=(dt,g)=>{
    const w=air(dt,g)
    asphalt(g.time,g.settings.weather==='After rain'?.84:w,g.settings.quality,g.settings.ultraPlus,w,g.settings.road)
    for(const update of [city,street,river,industry,lake])update?.(dt,g.time,g.blackout,g.pos,g.eid?2:1,g.night)
  }
  updateWorld.walkers=street.walkers
  updateWorld.kerbBlocked=street.kerbBlocked
  return updateWorld
}
