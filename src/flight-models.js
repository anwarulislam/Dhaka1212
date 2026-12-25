import * as T from 'three'
import {cockpit} from './flight-cockpit.js'
import {ground,socks} from './flight-runway.js'
import {Batch} from './streetlife-geometry.js'
import {createWalker} from './streetlife-people.js'

const white=0xfff8e6,cream=0xdfdfd1,teal=0x086058,emerald=0x269186,red=0xcf342d,orange=0xf87c31
const glass=0x90c6d4,blue=0x1d3e57,ink=0x18222d,rubber=0x1b1d22,silver=0x9ba6a5,steel=0x485461
const sides=[-1,1],tau=2*Math.PI
const paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.34,metalness:.17,side:T.DoubleSide})
const chrome=new T.MeshStandardMaterial({vertexColors:true,roughness:.23,metalness:.68,side:T.DoubleSide})
const glassMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.132,metalness:.23,transparent:true,opacity:.41,depthWrite:false,side:T.DoubleSide})
const glow=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})
const blur=new T.MeshBasicMaterial({color:0xc8dce5,depthWrite:false,side:T.DoubleSide,transparent:true,opacity:.092})

// Axial fuselage stations. Coloured beltlines and windows follow every
// contour, including the taper into the tail, instead of flat side panels.
function station(r,theta,offset=0){
  const [z,y,w,h]=r
  return [(w+offset)*Math.cos(theta),y+(h+offset)*Math.sin(theta),z]
}
function shell(b,sections,light){
  const {body,pane,metal}=b,n=40
  for(let i=1;i<sections.length;i++){
    const a=sections[i-1],d=sections[i],window=d[4]
    for(let j=0;j<n;j++){
      const t=tau*j/n,q=t+tau/n,v=Math.sin((q+t)*.5)
      const canopy=window&&v>(light?-.07:-.18)&&v<(light?.844:.966)
      const target=canopy?pane:body
      const paint=canopy?glass:v<-.51?(light?teal:blue):v<-.36?(light?emerald:orange):v<-.22?(light?red:white):
        light?white:cream
      target.quad(station(a,t),station(a,q),station(d,q),station(d,t),paint)
      if(canopy&&window===1)metal.tube(station(a,t),station(a,q),.021,steel,5)
      if(canopy&&window===2)body.tube(station(d,t),station(d,q),.039,light?teal:blue,5)
    }
    if(window)for(const s of sides){
      const trim=light?.963:1.208
      const u=s===1?trim:Math.PI-trim
      const base=s===1?(light?0:-.157):Math.PI+(light?0:.157)
      body.tube(station(a,u),station(d,u),.039,light?teal:blue,6)
      metal.tube(station(a,base),station(d,base),.03,steel,7)
    }
  }
}
function foil(b,stations,col,accent){
  for(const s of sides)for(let i=1;i<stations.length;i++){
    const first=stations[i-1],last=stations[i]
    for(let j=0;j<18;j++){
      const v=(r,k)=>{
        const a=tau*k/18
        return [s*r[0],r[1]+Math.sin(a)*r[4]*(1+.37*Math.cos(a)),r[2]+Math.cos(a)*r[3]]
      }
      const tint=i===stations.length-1?accent:i===stations.length-3?red:col
      b.quad(v(first,j),v(first,j+1),v(last,j+1),v(last,j),tint)
    }
  }
}
function tail(b,points,width,col){
  for(const s of sides){
    const [a,c,d,e]=points.map(([z,y])=>[width*s,y,z])
    b.quad(a,c,d,e,col)
    b.quad(a,[-a[0],a[1],a[2]],[-c[0],c[1],c[2]],c,col)
    b.quad(c,[-c[0],c[1],c[2]],[-d[0],d[1],d[2]],d,col)
  }
}
function decal(node,text,x,y,z,width,height,yaw,colour){
  if(typeof document==='undefined')return
  const c=document.createElement('canvas')
  c.width=768;c.height=144
  const ctx=c.getContext('2d')
  ctx.fillStyle=colour;ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.font='800 113px "Noto Sans Bengali Variable","Noto Sans Bengali","Arial",sans-serif'
  ctx.fillText(text,384,78,752)
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const plate=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map,alphaTest:.21}))
  plate.position.set(x,y,z);plate.rotation.y=yaw
  node.add(plate)
}
function propeller(main,r,blades,vertical=false){
  const pivot=new T.Group(),vanes=new Batch()
  const point=(a,l,t,h)=>vertical?[l*Math.sin(a)+t*Math.cos(a),l*Math.cos(a)-t*Math.sin(a),h]:[l*Math.sin(a)+t*Math.cos(a),h,l*Math.cos(a)-t*Math.sin(a)]
  for(let i=0;i<blades;i++){
    const a=tau*i/blades
    const segments=[[.041,.047,0],[.214,.109,.012],[.814,.082,.009],[.91,.079,0],[.979,.074,0],[1,.043,-.015]]
    for(let k=1;k<segments.length;k++){
      const v=(j,s)=>point(a,segments[j][0]*r,segments[j][1]*s+segments[j][0]*.059,segments[j][2]*r+.017*s)
      const col=k===4?orange:k===5?white:ink
      vanes.quad(v(k-1,1),v(k-1,-1),v(k,-1),v(k,1),col)
      vanes.tube(v(k-1,1),v(k,1),.017,col,5)
    }
  }
  const bladesMesh=vanes.mesh(paint,false)
  const disc=new T.Mesh(new T.RingGeometry(r*.11,r,66),blur)
  if(!vertical)disc.rotation.x=Math.PI/2
  disc.visible=false
  pivot.add(bladesMesh,disc);main.add(pivot)
  return {pivot,spin(value,rpm){
    if(vertical)pivot.rotation.z=value
    else pivot.rotation.y=value
    disc.visible=rpm>.39
  }}
}
function cabin(k,isPlane){
  const {body,metal,lights}=k,base=isPlane?.642:.581,z=isPlane?.047:-.894
  for(const s of sides){
    const x=.332*s
    body.loft(x,base,z,[[.258,.13,.126],[.365,.266,.296],[.453,.267,.278],[.474,.221,.238]],ink,16)
    body.loft(x,base,z,[[.396,.24,.092,.265],[.891,.282,.091,.336],[1.086,.207,.067,.363],[1.128,.17,.037,.373]],steel,16)
    body.loft(x,base,z,[[1.15,.171,.067,.373],[1.311,.175,.077,.387],[1.372,.127,.042,.39]],ink,12)
    body.box(x,base+.536,z-.742,.619,.377,.227,ink)
    body.box(x,base+.649,z-.647,.38,.175,.057,blue)
    lights.box(x,base+.65,z-.613,.323,.141,.017,0x488a93)
    for(let j=0;j<3;j++){
      const u=x+.12*(j-1)
      metal.tube([u,base+.467,z-.623],[u,base+.467,z-.575],.054,steel,12,.052,true)
      lights.tube([u,base+.467,z-.574],[u,base+.467,z-.563],.041,0x2b4751,12,.041,true)
      lights.tube([u,base+.466,z-.56],[u-.024+j*.032,base+.491,z-.557],.004,0xffc26d,5)
    }
    if(isPlane){
      metal.tube([x,base+.48,z-.587],[x,base+.49,z-.367],.021,rubber,8)
      for(const k of sides){
        body.tube([x,base+.49,z-.367],[x+k*.139,base+.484,z-.358],.023,ink,7)
        body.tube([x+k*.139,base+.484,z-.358],[x+k*.158,base+.593,z-.348],.025,steel,7)
      }
    }else metal.tube([x,base+.1,z-.37],[x,base+.656,z-.306],.019,steel,7)
  }
  body.box(0,base+.753,z-.754,1.184,.064,.331,rubber)
  body.box(0,base+.24,z-.331,.142,.447,.837,ink)
  return {seat:[-.332,base,z],eye:[-.332,base+1.117,z-.179]}
}
function airplane(k){
  const {node,body,metal,lights}=k
  shell(k,[[-2.437,1.341,.217,.249],[-2.354,1.335,.431,.398],[-2,1.336,.533,.461],
    [-1.24,1.401,.669,.529],[-.73,1.489,.748,.797,1],[-.42,1.509,.769,.863,2],
    [.429,1.506,.78,.867,2],[1.146,1.536,.701,.742,2],[1.622,1.597,.623,.561],
    [2.411,1.694,.449,.422],[4.09,1.751,.227,.245],[4.774,1.764,.117,.149],[4.94,1.77,.02,.057]],true)
  for(const s of sides){
    metal.tube([0,1.411,-1.247],[0,2.28,-.43],.031,steel,7)
    body.tube([s*.742,1.29,-.583],[s*.742,1.29,.322],.021,teal,6)
    metal.tube([s*.787,1.413,.13],[s*.779,1.413,.29],.019,chromeColor,8)
    metal.tube([s*.499,.944,.235],[s*1.16,.278,.44],.073,steel,9,.042)
    body.tube([s*.5,.984,-.429],[s*3.624,2.288,.103],.057,white,8)
    body.tube([s*.621,.984,.66],[s*3.624,2.288,.181],.048,white,8)
    wheel(k,s*1.171,.438,.278)
    lights.oval(5.833*s,2.553,.128,.059,.044,.09,s>0?0x2bffac:0xff3b27)
    body.oval(5.619*s,2.544,.345,.238,.098,.63,teal,12)
    body.tube([s*1.24,2.311,.704],[s*5.18,2.463,.788],.017,steel,6)
    // Red roundel on the green tail, paired registration beneath.
    body.tube([s*.081,2.686,4.234],[s*.088,2.686,4.234],.222,red,28,.222,true)
    decal(node,'S2-MGH',s*.095,2.124,4.083,.827,.209,s*Math.PI/2,'#fff5df')
    decal(node,'মেঘনা',s*.786,1.239,-.008,.68,.178,s*Math.PI/2,'#103b45')
    for(let i=0;i<6;i++)metal.tube([s*.523,1.307+i*.038,-1.931],[s*.556,1.316+i*.037,-1.75],.009,rubber,4)
  }
  wheel(k,0,-1.592,.207)
  metal.tube([0,.206,-1.592],[0,.989,-1.673],.052,silver,9)
  body.tube([0,2.28,.689],[0,2.817,.86],.027,white,6,.009)
  foil(body,[[0,2.257,.059,.972,.151],[1.184,2.265,.059,.94,.153],[4.62,2.452,.219,.734,.103],
    [5.101,2.495,.247,.682,.087],[5.31,2.521,.269,.65,.073],[5.62,2.549,.289,.612,.071],[5.802,2.556,.31,.54,.036]],white,teal)
  foil(body,[[0,1.901,4.025,.689,.086],[1.319,1.954,4.181,.476,.055],[1.572,1.98,4.244,.386,.046],[1.749,1.99,4.275,.346,.041]],white,teal)
  tail(body,[[2.857,1.817],[4.111,3.338],[4.622,3.337],[4.853,1.781]],.079,teal)
  body.tube([0,3.346,4.039],[0,3.353,4.637],.054,white,8)
  lights.oval(0,3.407,4.577,.045,.067,.046,red)
  body.tube([0,1.342,-2.402],[0,1.342,-2.539],.197,teal,16,.113)
  body.tube([0,1.342,-2.539],[0,1.342,-2.681],.113,white,16,.015)
  for(const s of sides){
    lights.oval(.277*s,1.31,-2.354,.098,.083,.07,0xffedb3,10)
  }
  const prop=propeller(node,1.131,3,true)
  prop.pivot.position.set(0,1.342,-2.483)
  return {spin:(v,t)=>prop.spin(v,t),...cabin(k,true)}
}
const chromeColor=0xdce5e6
function wheel({body,metal},x,z,r){
  body.tube([x-.116,r,z],[x+.116,r,z],r,rubber,24,r,true)
  metal.tube([x-.12,r,z],[x+.12,r,z],r*.611,silver,16,r*.611,true)
  body.tube([x-.124,r,z],[x+.124,r,z],r*.267,ink,16,r*.267,true)
}
function helicopter(k){
  const {node,metal,body,lights}=k
  shell(k,[[-3.031,1.422,.033,.041],[-2.806,1.445,.682,.592,1],[-2.207,1.477,.897,.914,2],
    [-1.559,1.507,.96,.989,2],[-.351,1.503,1.003,1.042,2],[.63,1.52,.917,.969,2],
    [1.184,1.573,.771,.723],[1.734,1.652,.484,.466],[2.217,1.769,.253,.275],
    [5.46,2.23,.142,.164],[6,2.32,.046,.09]],false)
  for(const s of sides){
    const x=s*.965
    for(const z of [-.978,.876])metal.tube([s*.468,.693,z],[x,.127,z],.059,steel,9)
    body.tube([x,.078,1.78],[x,.078,-1.998],.073,blue,9)
    body.tube([x,.078,-1.998],[x,.246,-2.442],.073,blue,9,.063,true)
    body.tube([x,.149,.654],[x,.149,-1.989],.031,orange,7)
    metal.tube([x*.99,1.289,-.757],[x*.99,1.292,-.574],.027,steel,8)
    body.tube([s*.759,.541,-1.239],[s*.938,.36,-1.239],.043,ink,7)
    body.tube([s*.938,.36,-1.428],[s*.938,.36,-.836],.046,ink,7)
    body.oval(s*.367,2.342,.507,.431,.396,1.411,blue,17)
    metal.tube([s*.413,2.361,1.519],[s*.51,2.34,1.915],.217,steel,16,.172,true)
    body.tube([s*.51,2.34,1.914],[s*.513,2.34,1.92],.131,rubber,16,.131,true)
    for(let n=0;n<7;n++)metal.tube([s*.747,2.251,.312+n*.108],[s*.687,2.601,.39+n*.108],.027,blackVent,6)
    decal(node,'S2-M12',s*.991,1.18,-.816,.824,.182,s*Math.PI/2,'#0a365b')
    lights.oval(s*.972,1.2,.293,.056,.06,.049,s<0?red:0x16db8a)
    body.tube([s*.618,.88,-2.161],[s*.518,.59,-2.417],.017,steel,5)
    body.tube([s*.532,.881,-2.638],[s*.688,2.084,-2.403],.029,blue,7)
  }
  body.tube([0,1.24,-3.039],[0,2.372,-2.21],.042,blue,8)
  body.tube([0,.71,-2.266],[0,.402,-2.567],.013,ink,6)
  for(let j=0;j<3;j++){
    const f=j*.347
    body.tube([0,1.993+f*.141,3.78+f],[0,2.015+f*.141,3.939+f],.22-f*.025,j%2?white:orange,18)
  }
  tail(body,[[4.74,2.135],[5.77,3.656],[6.152,3.615],[5.738,1.937]],.105,blue)
  body.tube([0,3.635,5.698],[0,3.667,6.185],.064,orange,8)
  lights.oval(0,3.756,6.083,.063,.067,.061,red)
  foil(body,[[0,2.081,4.224,.431,.081],[1.16,2.134,4.387,.333,.043],[1.462,2.152,4.391,.277,.029]],blue,orange)
  body.tube([0,2.589,0],[0,3.177,0],.123,ink,12)
  for(const y of [2.812,2.926,3.106])metal.tube([0,y,0],[0,y+.073,0],.239,silver,12,.227,true)
  for(let i=0;i<5;i++){
    const a=i*tau/5,dx=Math.sin(a),dz=Math.cos(a)
    metal.tube([dx*.104,2.792,dz*.104],[dx*.498,3.127,dz*.498],.029,steel,6)
  }
  const main=propeller(node,5.369,4),rear=propeller(node,.847,4,true)
  main.pivot.position.y=3.152
  rear.pivot.position.set(.241,2.456,5.732)
  rear.pivot.rotation.order='YXZ';rear.pivot.rotation.y=Math.PI*.5
  return {spin:(v,t)=>{main.spin(v,t);rear.spin(v*4,t)},...cabin(k,false)}
}
const blackVent=0x252f37

export function aircraft(kind){
  const k={node:new T.Group(),body:new Batch(),metal:new Batch(),pane:new Batch(),lights:new Batch()}
  const {node}=k,plane=kind==='plane'
  const rig=plane?airplane(k):helicopter(k)
  node.name=plane?'Meghna M12 • S2-MGH':'Shalik H7 • S2-M12'
  for(const [b,m] of [[k.body,paint],[k.metal,chrome],[k.pane,glassMat],[k.lights,glow]])node.add(b.mesh(m,m===paint||m===chrome))
  const exterior=new T.Group(),eye=new T.Vector3(...rig.eye)
  exterior.add(...node.children);node.add(exterior)
  let pilot,index,panel,angle=0
  node.rotation.order='YXZ'
  function update(a,dt,persona,inside){
    node.position.set(a.x,ground+a.h,a.z)
    node.rotation.set(a.pitch,a.yaw,a.bank,'YXZ')
    angle=(angle+dt*a.rpm*(plane?46.7:22.78))%tau
    rig.spin(angle,a.rpm)
    if(inside&&!panel){
      panel=cockpit(plane,eye)
      node.add(panel.node)
    }
    exterior.visible=!inside
    if(panel)panel.node.visible=inside
    if(inside)panel.update(a,dt)
    if(persona!=null&&typeof document!=='undefined'&&!inside&&index!==persona){
      pilot?.removeFromParent()
      index=persona
      pilot=createWalker(index)
      pilot.position.set(...rig.seat);pilot.scale.setScalar(.888)
      for(let i=0;i<5;i++){
        pilot.userData.idle(0)
        pilot.userData.activity?.({time:0,dt:.1,seat:.443})
      }
      node.add(pilot)
    }
    if(pilot)pilot.visible=persona!=null&&!inside
  }
  return {node,eye,update}
}

// A tapered fabric sleeve with a swivelling support ring. The same local
// wind direction is used at each end, with a little flutter per sleeve.
export function windsocks(node){
  const b=new Batch()
  for(let i=0;i<5;i++){
    const z=.42+i*.54,r=.437-i*.049
    b.tube([0,0,z],[0,0,z+.544],r,i%2?white:orange,16,r-.049)
  }
  for(const y of [-.434,.434])b.tube([0,0,0],[0,y,.432],.017,steel,6)
  const base=b.mesh(paint,false)
  const sleeves=socks.map(([x,z])=>{
    const m=base.clone()
    m.position.set(x,5.983,z);node.add(m)
    return m
  })
  return t=>sleeves.forEach((m,i)=>{
    m.rotation.set(.23+.095*Math.sin(3.68*t+i)+.031*Math.sin(t*7.4+i*1.1),
      -2.81+.49*Math.sin(t*.327)+.188*Math.cos(t*1.24+i*.3),0,'YXZ')
  })
}

// Emissive fixtures are visible up close. Add small, distance-attenuated
// haloes after dusk so pilots can pick out the thresholds on a long final.
export function approachLights(node){
  const vertices=[],colours=[],tint=new T.Color()
  function point(x,y,z,col){
    vertices.push(x,y,z)
    tint.set(col);colours.push(tint.r,tint.g,tint.b)
  }
  for(const side of sides){
    for(let j=-36;j<48;j++){
      if(j===(side===1?29:2))continue
      point(18.94*side,.39,j*21,Math.abs(j-5)>34?0xff8c2c:0xc2e4ff)
    }
    for(const end of sides)for(let n=0;n<7;n++)point(side*(1+n*2.55),.178,120+end*862,0x48ff8c)
  }
  for(let j=0;j<22;j++)point(-76+Math.sin(j*tau/22)*11,.203,40+Math.cos(j*tau/22)*11,0x66ffe5)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colours,3))
  const intensity={value:0}
  const mat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true,
    uniforms:{intensity},
    vertexShader:`
      uniform float intensity;
      varying vec3 tint;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*p;
        gl_PointSize=clamp(940./max(1.,-p.z),3.2,30.);
        tint=color*intensity*(1.-smoothstep(480.,1190.,-p.z));
      }
    `,
    fragmentShader:`
      varying vec3 tint;
      void main(){
        vec2 d=gl_PointCoord-.5;
        float r=dot(d,d);
        gl_FragColor=vec4(tint*(exp(-r*130.)+exp(-r*24.)*.31),1.);
        #include <colorspace_fragment>
      }
    `
  })
  const lights=new T.Points(geo,mat)
  lights.name='Meghna · runway edge lights'
  node.add(lights)
  return dark=>{intensity.value=dark;lights.visible=dark>.052}
}
