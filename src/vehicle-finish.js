import * as T from 'three'

// An urban reflection strip supplements the sky HDR. Parallax comes from the
// world-space hit on a distant vertical wall, no second scene render needed.
let city
function reflectionStrip(){
  const canvas=document.createElement('canvas')
  canvas.width=2048;canvas.height=512
  const c=canvas.getContext('2d')
  let seed=42755
  const random=()=>(seed=Math.imul(48271,seed)>>>0)/4294967296
  const rect=(t,x,y,w,h)=>{c.fillStyle=t;c.fillRect(x,y,w,h)}
  const grad=c.createLinearGradient(0,0,0,512)
  grad.addColorStop(0,'#86acbf');grad.addColorStop(.39,'#ffe9cb');grad.addColorStop(.65,'#ffeed2')
  grad.addColorStop(.72,'#a78f7d');grad.addColorStop(1,'#2b2a2d')
  rect(grad,0,0,2048,512)
  for(let i=0;i<24;i++){
    const x=i*85+7,w=54+30*random(),h=68+205*random()
    rect(i%2?'#514746':'#333945',x,332-h,w,h)
    for(let j=0;j<h-64;j+=22) {
      rect('#938676',x,332-h+j,w,4)
      for(let k=3;k<w-13;k+=16){
        const color=random()<.05?'#eed2a2':random()<.66?'#111729':'#8596a4'
        rect(color,x+k,338-h+j,11,12)
        rect('#332d30',x+k,343-h+j,11,1)
      }
    }
    rect(['#aa4633','#a77449','#338785','#333344'][i%4],x,282,w,16)
    for(let k=4;k<w-16;k+=16)rect('#ffdcb2',x+k,286,12,6)
    rect('#161920',x,302,w,29)
    rect('#ffde9c',x+7,305,w-15,3)
    for(let j=0;j<12;j++)rect('#a2836b',x+random()*w,311,2,16)
    if(i%3===0){
      rect('#19161a',x,174,5,189)
      rect('#473530',x-19,191,43,3)
    }
    for(let j=0;j<11;j++)rect('#ffefd1',x+random()*w,339+random()*72,5+random()*15,1.3)
  }
  c.strokeStyle='#292734';c.lineWidth=1.4
  for(let k=0;k<5;k++){
    c.beginPath()
    for(let x=0;x<=2048;x+=8)c.lineTo(x,184+k*7+(22+k*1.61)*Math.abs(Math.sin((x-7)*Math.PI/255)))
    c.stroke()
  }
  city=new T.CanvasTexture(canvas)
  city.colorSpace=T.SRGBColorSpace
  city.wrapS=T.RepeatWrapping
  city.anisotropy=4
  return city
}

// The same shader is shared by the polished cars and the street traffic.
// Both read an atlas finish ID, which keeps paint, decals and fabric batched.
export function streetReflections(shader){
  shader.uniforms.cityStrip={value:city||reflectionStrip()}
  shader.vertexShader='varying vec3 bodyPoint;\n'+shader.vertexShader.replace('#include <project_vertex>',`
    #include <project_vertex>
    bodyPoint=(modelMatrix * vec4(transformed,1.)).xyz;
  `)
  shader.fragmentShader='varying vec3 bodyPoint; uniform sampler2D cityStrip;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    bool enamel=matID==21.||matID==22.||matID==15.;
    bool glazed=matID==31.||matID==19.||matID==11.||(matID>=32.&&matID<=35.);
    bool alloy=matID==16.||matID==28.||matID==26.;
    if(enamel||glazed||alloy){
      vec3 viewDir=normalize(vViewPosition);
      vec3 ray=(vec4(reflect(-viewDir,normal),0.) * viewMatrix).xyz;
      vec2 hit=bodyPoint.xz+ray.xz*(12./max(.44,length(ray.xz)));
      float horizon=0.352+ray.y*.65+bodyPoint.y*.027;
      vec2 cityUV=vec2((hit.x+hit.y*.837)*.012,horizon);
      vec3 across=texture2D(cityStrip,cityUV,enamel?1.82:.35).rgb;
      float glassAngle=pow(1.-abs(dot(viewDir,normal)),3.);
      float intensity=(glazed?.195:alloy?.265:.068)+glassAngle*.28;
      float daylight=1.;
      #ifdef USE_ENVMAP
        daylight=smoothstep(.25,.78,envMapIntensity);
      #endif
      across*=mix(vec3(.16,.22,.32),vec3(1.,.964,.915),daylight);
      float rim=1.-smoothstep(.64,.98,ray.y);
      // A vertex-coloured edge tint keeps the diffuse base visible under highlights.
      outgoingLight*=1.-rim*(glazed?.33:enamel?.19:.12);
      outgoingLight+=across*intensity*rim;
      #ifdef GLASS_INTERIOR
        diffuseColor.a=clamp(.56+glassAngle*.52+across.r*.09,.53,.94);
      #endif
    }
    #include <opaque_fragment>
  `)
}

// The window panes have a separate translucent pass so seats, occupants,
// dashboard and the far window frames occlude one another from every angle.
let panes
export function cabinGlass(stock){
  if(panes)return panes
  panes=new T.MeshPhysicalMaterial({vertexColors:true,map:stock.map,roughness:.161,metalness:.13,transparent:true,depthWrite:false,
    side:T.DoubleSide,clearcoat:1,clearcoatRoughness:.116,envMapIntensity:.61,opacity:.65})
  panes.defines={...panes.defines,GLASS_INTERIOR:1}
  panes.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      float matID=31.;
    `)
    streetReflections(shader)
  }
  return panes
}
