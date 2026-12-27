import * as T from 'three'

// Per-surface channels keep a whole neighborhood on one material.  Attributes
// live in the baked mesh so there is no tile-coordinate math in the shader.
const classes = new Map([
  ['concrete',1],['brick',1],['tank',1],['stripe',1],['plaster',1],['sheet',1],
  ['shopDoor',1],['plank',1],['shutter',1],['walk',1],['arcade',1],
  ['rail',2],['cloth',2],['vine',2],['fence',2],['ac',2],
  ['entry',3],['lobby',3],['passenger',3],['office',3],['showroom',3],['mill0',3],['mill1',3],
  ['lamp',4],['filament',4],['lantern',4],['bulbs',4],
  ['goods',5],['pantry',5],['sweets',5],['restaurant',5],['tailor',5],['cashier',5],
  ['kazi',6],['arcadia',6],['horizon',6],['farmgate',6],['stadium',6],['clock',6],
  ['gate',6],['cargo',6],['north',6],['south',6],['workshop',6],
  // Keep printed paper separate from cloth, foliage and light boxes.
  ['sack',10],['sari',10],['leaves',10],['film',7],['poster0',7],['poster1',7],['awning',12]
])
for(let i=0;i<40;i++){
  classes.set('sign'+i,i===39?6:11)
  classes.set('hanging'+i,11)
  // Shops 0 and 10 have rolled metal shutters. 5 and 15 have timber.
  classes.set('shop'+i,i%5?5:i%10?1:9)
  classes.set('facade'+i,i>=26?3:8)
}
export const coating = key=>classes.get(key)??(key.startsWith('paste')?7:0)

// Seamless fractal noise. Each channel captures a separate scale of flaking
// concrete, dust and vertical streaking. The same tile serves both districts.
let patina
function concreteNoise(){
  if(patina)return patina
  const size=512, bytes=new Uint8Array(size*size*4)
  let seed=78157
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const values=Float32Array.from({length:65536},rand)
  const at=(x,y,n)=>values[(x&(n-1)) + ((y&(n-1))<<8)]
  const smooth=k=>k*k*(3-2*k)
  function value(x,y,n){
    x*=n;y*=n
    const a=x|0,b=y|0,p=smooth(x-a),q=smooth(y-b)
    return (at(a,b,n)*(1-p)+at(a+1,b,n)*p)*(1-q)+(at(a,b+1,n)*(1-p)+at(a+1,b+1,n)*p)*q
  }
  const quantize=v=>Math.max(0,Math.min(255,Math.round(255*v)))
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
    const x=i/size,y=j/size,index=(i+j*size)*4
    const m=value(x,y,8)*.66+value(x,y,16)*.34
    const d=value(x,y,32)*.46+value(x,y,64)*.28+value(x,y,128)*.26
    const f=value(x,y,256)*.53+rand()*.47
    const run=value(x,y,16)*.45+value(x*4,y,32)*.24+value(x*2,y,128)*.31
    bytes[index]=quantize(.5+(m*.56+d*.31+f*.13-.5)*1.67)
    bytes[index+1]=quantize(.5+(f*.66+d*.34-.5)*1.66)
    bytes[index+2]=quantize(.5+(run-.5)*2.15)
    bytes[index+3]=quantize(.5+(f*.21+d*.52+m*.27-.5)*1.85)
  }
  patina=new T.DataTexture(bytes,size,size,T.RGBAFormat)
  patina.wrapS=patina.wrapT=T.RepeatWrapping
  patina.generateMipmaps=true
  patina.minFilter=T.LinearMipMapLinearFilter
  patina.magFilter=T.LinearFilter
  patina.needsUpdate=true
  return patina
}

export function cityMaterial(scene,map) {
  const mat=new T.MeshLambertMaterial({map,vertexColors:true,alphaTest:.32})
  mat.name='Street glass, aged plaster and shop lighting'
  const power={value:1},sky={value:.8},dusk={value:0},wet={value:0}
  const env=scene.environment?.isTexture&&!scene.environment.isCubeTexture
  const grime=concreteNoise()
  mat.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{cityPower:power,facadeNoise:{value:grime},skyStrength:sky,blueHour:dusk,wallWetness:wet})
    if(env)shader.uniforms.glassEnvironment={value:scene.environment}
    shader.vertexShader='attribute float coating; varying vec4 vSurface;\n'+shader.vertexShader
      .replace('#include <begin_vertex>',`
        #include <begin_vertex>
        vec2 wallUV = abs(normal.y)>.6 ? position.xz : vec2(position.x+position.z, position.y);
        vSurface = vec4(wallUV,position.y,coating);
      `)
    shader.fragmentShader=`
      uniform sampler2D facadeNoise;
      uniform float cityPower, skyStrength, blueHour, wallWetness;
      varying vec4 vSurface;
      ${env?'uniform sampler2D glassEnvironment;':''}
    `+shader.fragmentShader
      .replace('#include <emissivemap_fragment>',`
        #include <emissivemap_fragment>
        float tileInfo = floor(vSurface.w+.5);
        float level = floor(tileInfo/16.);
        float kind = tileInfo-16.*level;
        float wear = level<.5?.44:level/15.;
        float heightM = vSurface.z;
        float glow = clamp((1.0-diffuseColor.a)*2.0,0.0,1.0);
        vec4 marks = texture2D(facadeNoise,vSurface.xy*.132);
        vec4 grit = texture2D(facadeNoise,vSurface.xy*vec2(.321,.083)+.33);
        float ao = mix(.42,1.,smoothstep(.06,.87,heightM));
        // A shared rain path runs down the plaster, across the pasted
        // sheets and onto metal. Road splash rises unevenly from the kerb.
        float runoff = smoothstep(.54,.93,grit.b*.74+marks.r*.26);
        float splash = 1.-smoothstep(.13,.78+1.2*marks.r,heightM);
        if (kind<1.5||(kind>7.5&&kind<9.5)){
          float rough = kind<.5?.09+.48*wear:.52+.48*wear;
          float drip = runoff*(.42+.98*wear);
          float peel = smoothstep(.72,.824,marks.a*.6+grit.b*.28+grit.g*.12+.13*(wear-.42));
          vec3 aged = vec3(.97,.971,.96)-.17*wear+.21*(marks.g-.5)+.29*(marks.r-.5)+.19*(grit.g-.5);
          aged *= (1.-drip*vec3(.44,.39,.43));
          vec3 base = diffuseColor.rgb;
          diffuseColor.rgb=mix(base,mix(base*aged,vec3(.078,.059,.049),peel*.68),rough);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.155,.10,.063),wear*splash*(.22+.38*grit.g));
          float damp=wallWetness*(1.-smoothstep(.4,1.7+1.9*marks.a,heightM))*(.38+.62*marks.r);
          diffuseColor.rgb*=1.-vec3(.48,.42,.32)*damp;
          if(kind>8.5){
            float oxide=smoothstep(.69,.86,marks.a*.48+grit.b*.31+marks.g*.21+.11*damp+.14*(wear-.46));
            diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.271,.071,.026)*(.66+.47*grit.g),oxide);
          }
        }else if(abs(kind-7.)<.5||kind>10.5){
          // Pigment loss on paper, painted signs and canvas. World metres
          // keep the grain the same size on a leaflet and a full shutter.
          vec4 fine = texture2D(facadeNoise,vSurface.xy*vec2(1.31,1.78));
          float paper = kind<7.5||kind>12.5?1.:0.;
          float age = wear*(.64+.36*paper);
          float fade = age*(.18+.49*marks.r+.25*fine.r);
          float rub = smoothstep(.68,.85,fine.a*.58+marks.a*.42+.13*(age-.44));
          float dust = age*(.17+.36*grit.g+.28*fine.g+.39*splash);
          vec3 dry = diffuseColor.rgb;
          dry = mix(dry,vec3(dot(dry,vec3(.3,.59,.11)))*vec3(1.08,1.,.85),fade*.75);
          dry = mix(dry,vec3(.48,.37,.23),min(.65,.33*dust+rub*age*.68));
          dry *= max(.16,1.-age*(runoff*.49+.21*grit.r+.23*splash+.24*wallWetness));
          if(paper>.5){
            // A worn edge can expose the real wood or metal underneath.
            // Each 128 px handbill occupies 1/32 of both facade atlases.
            float seam=abs(fract(vMapUv.x*32.+.5)-.5);
            float fray=1.-smoothstep(.016,.1,seam);
            float broken=age*.29+fray*.22+fine.a*.49+marks.g*.32;
            if(broken>1.08)discard;
            dry=mix(dry,vec3(.55,.43,.29),.65*smoothstep(.99,1.08,broken));
            if(kind>12.5){
              // Same 8 px ribs as the 320 px shutter behind the paper.
              float rib=(3.+(3.25-heightM)*(314./3.1))/8.;
              float relief=1.-smoothstep(.14,.59,fwidth(rib));
              dry*=1.-relief*(.09+.14*age)*cos(6.2831853*(rib-.125));
            }
          }
          diffuseColor.rgb=dry;
        }
        diffuseColor.rgb*=ao;
        if (abs(kind-2.)<.5 || abs(kind-7.)<.5 || abs(kind-10.)<.5 || kind>11.5) glow=0.;
        if (abs(kind-4.)<.5){
          totalEmissiveRadiance+=diffuseColor.rgb*cityPower*(2.55+2.4*blueHour);
          diffuseColor.rgb*=.35;
          glow=0.;
        }
        if(abs(kind-5.)<.5){
          float spot = pow(.5+.5*cos(vSurface.x*2.6),2.)*.78+.22;
          float warm = .19+spot*exp(-abs(heightM-2.)*.89);
          totalEmissiveRadiance += cityPower * diffuseColor.rgb * vec3(1.42,1.03,.66)*warm*(1.+.55*blueHour);
          diffuseColor.rgb*=.69;
        }
        if(abs(kind-6.)<.5) glow=max(glow,.07+.36*blueHour);
        if(abs(kind-11.)<.5) glow=max(glow,.07+.36*blueHour)*(1.-.26*wear);
        totalEmissiveRadiance += cityPower*glow*diffuseColor.rgb*(1.08+.56*blueHour);
        diffuseColor.rgb*=mix(1.,.22,glow*(1.-cityPower));
      `)
      .replace('#include <envmap_fragment>',`
        #include <envmap_fragment>
        ${env?`
        if (abs(kind-3.)<.5||abs(kind-8.)<.5){
          bool office = abs(kind-3.)<.5;
          vec3 ray=normalize(vViewPosition);
          vec3 bounce=inverseTransformDirection(reflect(-ray,normal),viewMatrix);
          float fresnel=pow(1.-clamp(dot(ray,normal),0.,1.),3.);
          float mask=office ? smoothstep(.016,.083,diffuseColor.b) :
            smoothstep(.035,.18,diffuseColor.b)*(1.-smoothstep(.10,.23,diffuseColor.r));
          // Hazy rooflines cut across the lower portion of the reflected sky.
          vec2 uv=equirectUv(bounce);
          float tower=fract(sin(floor(uv.x*92.)*5.763)*975.3)*.24;
          float visibility = .12+.88*smoothstep(tower+.07,tower+.105,bounce.y);
          vec3 reflection=min(texture2D(glassEnvironment,uv).rgb,vec3(1.5));
          vec3 glaze=mix(vec3(.82,.54,.31),vec3(.34,.60,.77),smoothstep(.0,.64,bounce.y));
          outgoingLight+=mask*(office?.23:.088)*(.64+fresnel*2.6)*skyStrength*glaze*(.18+reflection)*visibility;
        }`:''}
      `)
  }
  mat.customProgramCacheKey=()=> 'dhaka-facade-v4-'+Boolean(env)
  mat.userData.lighting=(blackout,wetness=0)=>{
    wet.value=wetness
    power.value=blackout?0:1
    sky.value=scene.environmentIntensity??.8
    dusk.value=1.-Math.min(1,scene.fog?.color.r??1)
  }
  return mat
}

// A pool of light reaches onto the pavement from each uncovered doorway.
// Draw all of them in one call. Multiplication by range keeps fog from
// adding a ghost band of light along the far end of the street.
export function lightSpill(scene) {
  const loc=[],color=[],coords=[],indices=[]
  function emit(b,x,w,tint=0xffad65) {
    const base=loc.length/3
    const [r,g,blue]=new T.Color(tint).toArray()
    for(const [a,c] of [[-1,0],[1,0],[1,1],[-1,1]]) {
      loc.push(b.x+(x+a*w*.56)*b.fz+(.04+c*2.9)*b.fx,.139,b.z+(.04+c*2.9)*b.fz-(x+a*w*.56)*b.fx)
      color.push(r,g,blue)
      coords.push(a,c)
    }
    indices.push(base,base+2,base+1,base,base+3,base+2)
  }
  function finish(){
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(loc,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(color,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(coords,2))
    geo.setIndex(indices)
    const power={value:.09}
    const mat=new T.ShaderMaterial({
      transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true,
      uniforms:{power},
      vertexShader:`
        varying vec2 st;
        varying vec3 tint;
        void main(){
          vec4 p=modelViewMatrix*vec4(position,1.);
          gl_Position=projectionMatrix*p;
          tint=color*(1.-smoothstep(15.,72.,-p.z));
          st=uv;
        }
      `,
      fragmentShader:`
        varying vec2 st;
        varying vec3 tint;
        uniform float power;
        void main(){
          float falloff=1.-smoothstep(.0,1.,length(st*vec2(1.,1.03)));
          gl_FragColor=vec4(tint,power*falloff);
        }
      `
    })
    const pads=new T.Mesh(geo,mat)
    pads.name='Warm shop light on pavement'
    scene.add(pads)
    return blackout=>{
      pads.visible=!blackout
      power.value=.065+.22*(1.-Math.min(1,scene.fog?.color.r??1))
    }
  }
  return {emit,finish}
}
