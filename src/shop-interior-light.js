import * as T from 'three'

// Room-local lighting for the fixed shelves and merchandise. Baking a small
// occupancy volume from the instance transforms lets us shade a thousand
// objects in their existing batches. R8 storage is 1 MiB per regular shop.
// The mip chain represents successively more distant obstructions.
export function roomVolume(market=false){
  const n=market?256:128,ny=market?96:64,metres=market?25.6:9.6
  const cell=metres/n,low=-cell*2
  const bytes=new Uint8Array(n*ny*n)
  const map=new T.Data3DTexture(bytes,n,ny,n)
  map.format=T.RedFormat
  map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
  map.generateMipmaps=true;map.needsUpdate=true
  const scale=new T.Vector3(1/metres,1/(ny*cell),1/metres)
  const offset=new T.Vector3(.5,-low*scale.y,.5)
  function block(matrix,round){
    const m=matrix.elements
    const cx=m[12],cy=m[13],cz=m[14]
    // Three's cylinders and spheres have unit radius. Boxes have unit width.
    const width=round?1:.5,height=round===2?1:.5
    const rX=(Math.abs(m[0])+Math.abs(m[8]))*width+Math.abs(m[4])*height
    const rY=(Math.abs(m[1])+Math.abs(m[9]))*width+Math.abs(m[5])*height
    const rZ=(Math.abs(m[2])+Math.abs(m[10]))*width+Math.abs(m[6])*height
    // Ignore fine trim and diagonals whose bounding box would fill a void.
    if(Math.min(rX,rY,rZ)<.008)return
    if(Math.max(rX,rY,rZ)>.65&&Math.abs(m[9])>.31&&Math.abs(m[10])>.31)return
    const x0=Math.max(0,Math.floor((cx-rX)/cell+n/2)),x1=Math.min(n,Math.ceil((cx+rX)/cell+n/2))
    const y0=Math.max(0,Math.floor((cy-rY-low)/cell)),y1=Math.min(ny,Math.ceil((cy+rY-low)/cell))
    const z0=Math.max(0,Math.floor((cz-rZ)/cell+n/2)),z1=Math.min(n,Math.ceil((cz+rZ)/cell+n/2))
    if(x1<=x0)return
    for(let z=z0;z<z1;z++)for(let y=y0;y<y1;y++){
      const i=(z*ny+y)*n
      bytes.fill(255,i+x0,i+x1)
    }
  }
  return {map,cell,scale,offset,block}
}

// A seamless set of fine grain, pore mottling and varnished wood. Data rather
// than a canvas keeps it reproducible even when changing device pixel ratio.
export function surfaceGrain(){
  const n=256,bytes=new Uint8Array(n*n*4),t=2*Math.PI/n
  let seed=948272
  const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const i=(y*n+x)*4
    const u=x*t,v=y*t
    const fleck=r()-.5
    const bands=v*22+1.7*Math.sin(u+.38*Math.sin(v*4))+.64*Math.sin(7*v+3*u)
    bytes[i]=127+243*fleck
    bytes[i+1]=128+29*Math.sin(5*u+4*v)+22*Math.sin(u*3-2*v)+25*Math.cos(v*16+Math.sin(u*14))+41*fleck
    bytes[i+2]=149+28*Math.cos(bands)+12*Math.sin(2*bands)+16*Math.sin(v*81+u)+42*fleck
    bytes[i+3]=255
  }
  const tex=new T.DataTexture(bytes,n,n)
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter
  tex.generateMipmaps=true;tex.anisotropy=2;tex.needsUpdate=true
  return tex
}

const vertex=`
  vRoomP=(mvPosition.xyz-viewMatrix[3].xyz)*mat3(viewMatrix);
  vRoomN=normalize(transformedNormal*mat3(viewMatrix));
`
// Project a broad, rough reflection of the actual light strips onto the
// polished floor. It moves with the eye and costs no secondary scene pass.
const polish=`
  vec3 sight=roomP-cameraPosition;
  float grazing=1.0-clamp(-normalize(sight).y,0.,1.);
  float lampY=3.2;
  #ifdef IN_ARCADE
    lampY=roomP.y>3.?7.68:3.34;
  #endif
  vec2 reflected=roomP.xz+sight.xz*((lampY-roomP.y)/max(.12,-sight.y));
  reflected+=.085*(grain.rg-.5);
  #ifdef IN_ARCADE
    float zs=abs(mod(reflected.y-.45+2.87,5.74)-2.87);
    vec2 lamp=vec2(abs(reflected.x)-6.11,max(0.,zs-.68));
    vec2 windowUV=roomP.xz+sight.xz*((7.84-roomP.y)/max(.12,-sight.y));
    float sky=(1.-smoothstep(3.55,5.25,abs(windowUV.x)))*(1.-smoothstep(7.,8.6,abs(windowUV.y+1.)));
    sky*=.72+.22*cos(windowUV.x*4.)+.06*cos((windowUV.y+1.)*3.14159);
    totalSpecular+=vec3(.82,.93,1.)*sky*(.025+.13*grazing);
  #else
    vec2 lamp=vec2(abs(reflected.x)-2.78,max(0.,abs(reflected.y-.41)-2.71));
    // Light through the glazed entrance and the horizontal push rails.
    float distanceToDoor=4.5-roomP.z;
    float pane=abs(roomP.x+.61*distanceToDoor);
    float paneH=distanceToDoor*.81;
    float grille=abs(mod(pane+.305,.61)-.305);
    float rail=min(abs(paneH-1.12),abs(paneH-2.48));
    float softness=.017+.024*distanceToDoor;
    float sun=(1.-smoothstep(1.21-softness,1.21+softness,pane))*
      (1.-smoothstep(2.71,2.94,paneH))*smoothstep(.007,softness+.031,min(rail,grille));
    totalDiffuse*=1.+vec3(.62,.59,.49)*sun;
    totalSpecular+=vec3(.115,.108,.086)*sun;
  #endif
  totalSpecular+=vec3(1.,.92,.74)*(.065+.18*grazing)/(1.+dot(lamp,lamp)*13.);
`
const materials=`
  vec3 roomP=vRoomP;
  vec3 faceN=normalize(vRoomN);
  vec3 grid=roomP*volumeScale+volumeOffset;
  vec3 cell=volumeScale*cellWidth;
  // Cone samples outside the face. The near sample picks up the contact edge,
  // the far samples shade the insides of the bays and the backs of shelves.
  float nearBlock=textureLod(roomField,grid+1.3*cell*faceN,1.).r;
  float midBlock=textureLod(roomField,grid+2.45*cell*faceN,2.).r;
  float farBlock=textureLod(roomField,grid+4.25*cell*faceN,3.).r;
  float ao=clamp(1.065-.54*nearBlock-.46*midBlock-.31*farBlock,.4,1.);
  vec2 grainUV=vec2(roomP.x+roomP.z*.87,roomP.y+roomP.z*.69);
  vec3 grain=texture2D(roomGrain,grainUV*1.4).rgb;
  float textureLight=.987+.155*(grain.r-.5)+.21*(grain.g-.5);
  #ifdef VARNISH
    vec2 panelUV=vec2(roomP.x+roomP.z*.64,roomP.y+roomP.z*.61);
    textureLight*=.74+.39*texture2D(roomGrain,panelUV*vec2(.65,2.7)).b;
  #endif
  #ifdef IN_ARCADE
    // The arcade's exterior glazing lights the gallery. At ground level
    // the overhang shelters the shopfronts from direct sky.
    float outside=smoothstep(3.25,5.8,abs(roomP.x));
    float overhang=(1.-smoothstep(2.25,4.65,roomP.y))*outside;
    textureLight*=1.04-.245*overhang;
  #endif
  totalDiffuse*=vec3(ao,ao*.99,.975*ao)*textureLight;
  totalSpecular*=ao*(.73+.51*grain.r);
`

export function finishSurface(material,field,grain,style='plain',market=false){
  material.defines={...material.defines,ROOM_SURFACE:1}
  if(style==='wood')material.defines.VARNISH=1
  if(market)material.defines.IN_ARCADE=1
  material.customProgramCacheKey=()=> 'dhaka-room-'+style
  material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{
      roomField:{value:field.map},roomGrain:{value:grain},cellWidth:{value:field.cell},
      volumeOffset:{value:field.offset},volumeScale:{value:field.scale}
    })
    const varying='varying vec3 vRoomP;varying vec3 vRoomN;\n'
    const stage='#include <project_vertex>'
    shader.vertexShader=varying+shader.vertexShader.replace(stage,stage+vertex)
    shader.fragmentShader=varying+`
      uniform highp sampler3D roomField;
      uniform sampler2D roomGrain;
      uniform vec3 volumeScale,volumeOffset;
      uniform float cellWidth;
    `+shader.fragmentShader.replace('#include <transmission_fragment>',
      materials+(style==='floor'?polish:'')+'\n#include <transmission_fragment>')
  }
  return material
}

// The outdoor renderer updates shadows on demand. Indoors the only moving
// casters are the people. Keep one small shadow atlas and let the room own it.
export function shadowKey(k,scene,key,market=false){
  const radius=market?14.15:5.8
  key.castShadow=true
  key.shadow.mapSize.setScalar(market?1536:1024)
  Object.assign(key.shadow.camera,{left:-radius,right:radius,top:radius,bottom:-radius,near:.1,far:market?54:28})
  key.shadow.camera.updateProjectionMatrix()
  key.shadow.normalBias=market?.014:.006
  key.shadow.bias=-.00032
  key.shadow.radius=market?2.7:2
  k.own(key.shadow)
  key.shadow.autoUpdate=false
  let next=0
  scene.onBeforeRender=renderer=>{
    const now=performance.now()
    if(now>=next||!key.shadow.map){
      key.shadow.needsUpdate=true
      renderer.shadowMap.needsUpdate=true
      next=now+1000/30-1
    }
  }
}
