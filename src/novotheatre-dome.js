// The screen of the planetarium with the sky on it. Stars are drawn where a
// line from the seat to the real star meets the dome, so the heights and
// bearings are right from every seat.
import * as T from 'three'
import {hall} from './novotheatre-plan.js'
import {stars,names,sages,star,lines,dust,skyMatrix,sunside,rad} from './novotheatre-sky.js'
import {settle,spot} from './novotheatre-names.js'

const {cos,exp,max,min,PI,sin,sqrt}=Math
const R=hall.screen-.12
const project=`
  uniform mat3 uSky;uniform vec3 uEye;uniform float uR;
  // From the seat along the direction d to the dome.
  vec3 onDome(vec3 d){float b=dot(uEye,d),c=dot(uEye,uEye)-uR*uR;return uEye+d*(-b+sqrt(max(0.,b*b-c)));}
`
const finish='#include <tonemapping_fragment>\n#include <colorspace_fragment>'
const tint=t=>{const c=new T.Color();if(t<.3)return c.setRGB(.76+.6*max(0,t),.85+.4*max(0,t),1);return c.setRGB(1,1.02-.2*min(1.6,t),1.06-.42*min(1.8,t))}

// Names and signs share one picture, five to a row.
const marks={arrow:null,n:['উত্তর','N'],e:['পূর্ব','E'],s:['দক্ষিণ','S'],w:['পশ্চিম','W']}
const cells=[...Object.entries(names),...Object.entries(sages),...Object.entries(marks)],index=new Map(cells.map(([id],i)=>[id,i])),columns=5,W=256,H=96
function atlas(){
  const paper=document.createElement('canvas'),lines=Math.ceil(cells.length/columns)
  paper.width=W*columns;paper.height=H*lines
  const c=paper.getContext('2d'),wide=new Map();c.textAlign='center';c.textBaseline='middle'
  for(const [i,[id,text]] of cells.entries()){
    const x=i%columns*W,y=Math.floor(i/columns)*H
    if(id==='arrow'){
      // The arrow of light that a presenter moves over the sky.
      c.fillStyle='#fff';c.beginPath();for(const [k,[a,b]] of [[128,4],[156,40],[138,34],[136,90],[120,90],[118,34],[100,40]].entries())c[k?'lineTo':'moveTo'](x+a,y+b);c.fill();continue
    }
    c.fillStyle='#fff';c.font='600 42px "Noto Sans Bengali Variable","Noto Sans Bengali",sans-serif';c.fillText(text[0],x+W/2,y+32,W-8)
    let most=c.measureText?.(text[0])?.width||text[0].length*14
    c.globalAlpha=.8;c.font='500 27px "DM Sans Variable",sans-serif';most=Math.max(most,c.measureText?.(text[1])?.width||text[1].length*16);wide.set(id,Math.min(most,W-8)/W);c.fillText(text[1],x+W/2,y+72,W-8);c.globalAlpha=1
  }
  const map=new T.CanvasTexture(paper);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  return {map,wide,rows:lines}
}

export function createDome(low=false){
  const node=new T.Group(),sky=new T.Matrix3(),eye=new T.Vector3(),shared={uSky:{value:sky},uEye:{value:eye},uR:{value:R}}
  node.name='Planetarium sky'
  // ----- the screen itself, white in the light and black-blue after it -----
  const screenLight={uHouse:{value:1},uDark:{value:0},uDusk:{value:new T.Vector4()},uDawn:{value:new T.Vector4()},uEye:shared.uEye}
  const bowl=new T.SphereGeometry(hall.screen,low?40:64,low?12:20,0,PI*2,0,PI/2)
  const screen=new T.Mesh(bowl,new T.ShaderMaterial({side:T.BackSide,uniforms:screenLight,vertexShader:`varying vec3 vAt;void main(){vAt=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
    uniform float uHouse,uDark;uniform vec4 uDusk,uDawn;uniform vec3 uEye;varying vec3 vAt;
    float cell(float x){return fract(sin(floor(x)*78.233)*43758.5453);}
    void main(){
      vec3 n=normalize(vAt),d=normalize(vAt-uEye);
      // Light comes from a groove behind the rim and fades upwards. The seams
      // of the metal sheets only show then.
      float turn=atan(n.x,n.z)*7.639,seam=smoothstep(.012,.004,abs(fract(turn)-.5))*.05+smoothstep(.02,.006,abs(fract(n.y*7.)-.5))*.035;
      vec3 lit=vec3(.74,.78,.86)*(.16+.62*exp(-2.6*n.y))*(1.-seam);
      float high=clamp(d.y,0.,1.),low=exp(-high*5.5);
      vec3 night=mix(vec3(.0035,.0055,.013),vec3(.012,.017,.03),low);
      vec2 way=normalize(d.xz+1e-5);
      night+=vec3(.62,.23,.07)*uDusk.w*exp(-high*9.)*pow(max(0.,dot(way,uDusk.xz)),3.)+vec3(.05,.07,.15)*uDusk.w*exp(-high*3.);
      night+=vec3(.7,.33,.13)*uDawn.w*exp(-high*7.)*pow(max(0.,dot(way,uDawn.xz)),2.5)+vec3(.1,.15,.28)*uDawn.w*exp(-high*2.);
      // Roofs of the city along the horizon, with a few windows awake.
      float a=atan(d.x,-d.z)*57.2958,roof=2.6+2.6*cell(a*.21+3.)*cell(a*.53)+1.5*cell(a*.9+9.)*step(.55,cell(a*.31)),up=asin(clamp(d.y,-1.,1.))*57.2958;
      float house=smoothstep(roof+.12,roof-.12,up);
      vec2 pane=vec2(a*2.1,up*2.6);
      float wake=step(.86,fract(sin(dot(floor(pane),vec2(12.9898,78.233)))*43758.5453))*step(.25,fract(pane.x))*step(.35,fract(pane.y))*step(up,roof-.35);
      night=mix(night,vec3(.002,.0025,.004)+vec3(.3,.2,.09)*wake*.5,house);
      gl_FragColor=vec4(lit*uHouse+night*uDark,1.);
      ${finish}
    }`}))
  screen.name='Planetarium screen';node.add(screen)
  // ----- the stars -----
  const all=[...stars,...dust(low?900:2200)],g=new T.BufferGeometry(),at=new Float32Array(all.length*3),col=new Float32Array(all.length*3),size=new Float32Array(all.length)
  for(const [i,s] of all.entries()){
    at.set(s.at,i*3);const c=tint(s.tone),b=min(3.4,.17*10**(.4*(4.6-s.mag))*.36+.16)
    col.set([c.r*b,c.g*b,c.b*b],i*3);size[i]=1.7+max(0,3.4-s.mag)*1.9
  }
  g.setAttribute('position',new T.BufferAttribute(at,3));g.setAttribute('tone',new T.BufferAttribute(col,3));g.setAttribute('size',new T.BufferAttribute(size,1));g.boundingSphere=new T.Sphere(new T.Vector3(),hall.screen)
  const starLight={...shared,uLight:{value:0},uScale:{value:1}}
  const points=new T.Points(g,new T.ShaderMaterial({uniforms:starLight,transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:`
    attribute vec3 tone;attribute float size;uniform float uLight,uScale;varying vec3 vTone;${project}
    void main(){
      vec3 d=uSky*position;vTone=tone*uLight*smoothstep(.02,.16,d.y);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(onDome(d),1.);gl_PointSize=size*uScale;
      if(d.y<.02)gl_Position=vec4(2.,2.,2.,1.);
    }`,fragmentShader:`varying vec3 vTone;void main(){float r=length(gl_PointCoord-.5)*2.,a=max(0.,1.-r);gl_FragColor=vec4(vTone*(a*a*1.5+.6*smoothstep(.5,.25,r)),1.);
      ${finish}}`}))
  points.name='Planetarium stars';points.frustumCulled=false;points.renderOrder=3;node.add(points)
  // ----- lines of a figure -----
  const figures={}
  for(const [id,list] of Object.entries(lines)){
    const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(list.flatMap(([a,b])=>[...a.at,...b.at]),3));q.boundingSphere=g.boundingSphere
    const m=new T.LineSegments(q,new T.ShaderMaterial({uniforms:{...shared,uLight:{value:0}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:`varying float vUp;${project}void main(){vec3 d=uSky*position;vUp=d.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(onDome(d),1.);}`,
      fragmentShader:`uniform float uLight;varying float vUp;void main(){gl_FragColor=vec4(vec3(.3,.42,.62)*uLight*smoothstep(.0,.08,vUp),1.);
      ${finish}}`}))
    m.frustumCulled=false;m.visible=false;m.renderOrder=2;node.add(m);figures[id]=m
  }
  // ----- names, compass and the arrow -----
  const {map,wide,rows}=atlas(),count=16,plates=new T.BufferGeometry(),xyz=new T.BufferAttribute(new Float32Array(count*12),3),uv=new T.BufferAttribute(new Float32Array(count*8),2),shade=new T.BufferAttribute(new Float32Array(count*16),4)
  plates.setAttribute('position',xyz);plates.setAttribute('uv',uv);plates.setAttribute('color',shade)
  plates.setIndex(Array.from({length:count},(_,i)=>[0,1,2,0,2,3].map(k=>k+i*4)).flat());plates.boundingSphere=g.boundingSphere
  const words=new T.Mesh(plates,new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,vertexColors:true,blending:T.AdditiveBlending,fog:false,toneMapped:false,side:T.DoubleSide}))
  words.frustumCulled=false;words.renderOrder=4;words.name='Planetarium names';node.add(words)
  const v=new T.Vector3(),right=new T.Vector3(),up=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),arrow=new T.Vector3(0,.4,-1).normalize(),aim=new T.Vector3()
  const throwTo=d=>{const s=eye.dot(d),c=eye.lengthSq()-R*R;return v.copy(d).multiplyScalar(-s+sqrt(max(0,s*s-c))).add(eye)}
  let used=0
  // Letters hang a little in front of the screen, or its curve would cut off
  // their ends. Sizes are for one metre away, so names look equally large.
  function plate(id,d,w,h,dx,dy,light,tone,spin=0){
    if(used>=count||light<.01)return
    const i=used++,k=index.get(id),x=k%columns/columns,y=1-Math.floor(k/columns)/rows,p=throwTo(d).sub(eye).multiplyScalar(.8),far=p.length(),c=cos(spin),s=sin(spin)
    p.add(eye);w*=far;h*=far;dx*=far;dy*=far
    a.copy(right).multiplyScalar(c).addScaledVector(up,s);b.copy(up).multiplyScalar(c).addScaledVector(right,-s)
    for(const [j,[m,n]] of [[-1,-1],[1,-1],[1,1],[-1,1]].entries()){
      const q=i*4+j,mx=dx+m*w/2,my=dy+n*h/2
      xyz.setXYZ(q,p.x+a.x*mx+b.x*my,p.y+a.y*mx+b.y*my,p.z+a.z*mx+b.z*my)
      uv.setXY(q,x+(m+1)/2/columns,y-(1-n)/2/rows);shade.setXYZW(q,tone[0]*light,tone[1]*light,tone[2]*light,1)
    }
  }
  // Names keep a free side of their star. Looked over twice a second or so, and
  // whenever another name comes in. A name that has to change sides goes dark
  // for a moment and comes back over there.
  const front=new T.Vector3(),flat=new T.Vector3();let ways=new Map(),places=new Map(),look=0,held='',big=1
  function arrange(s,dt,tall){
    const list=[],key=[...lit.keys()].join(),crowded=lit.size>4&&s.draw?.8:1
    big+=(crowded-big)*(lit.size>1?1-exp(-dt*5):1);look-=dt
    const seen=(d,put)=>{const c=d.dot(front);if(c>.3)put(d.dot(right)/c,d.dot(up)/c,1/c)}
    for(const id of lit.keys())flat.copy(direction(id)),flat.y>.02&&seen(flat,(x,y,k)=>list.push({id,x,y,w:wide.get(id)*.15*crowded*k,h:.045*crowded*k,k}))
    if(key!==held||look<0){
      held=key;look=.4
      // The caption, the compass and the arrow of light have their own room.
      const fixed=[tall?{x:0,y:-.3,w:.5,h:.24}:{x:0,y:-.55,w:.75,h:.35}],figure=[]
      for(const [x,z] of [[0,-1],[1,0],[0,1],[-1,0]])seen(flat.set(x,.15,z).normalize(),(x,y)=>fixed.push({x,y,w:.05,h:.036}))
      if(s.arrow>.05)seen(arrow,(x,y)=>fixed.push({x:x-.05,y,w:.045,h:.022}))
      for(const [p,q] of lines[s.draw]||[])seen(flat.copy(direction(p.id)),(x,y)=>seen(flat.copy(direction(q.id)),(m,n)=>figure.push([x,y,m,n])))
      const next=settle(list,fixed,figure,ways)
      for(const [id,way] of next)if(ways.has(id)&&ways.get(id)!==way)lit.set(id,0)
      ways=next
    }
    places=new Map(list.map(q=>[q.id,spot(q,ways.get(q.id)??0).map(v=>v/q.k)]))
  }
  const lit=new Map(),direction=id=>a.set(...star[id].at).applyMatrix3(sky).clone()
  return {
    node,screen,
    // `s` holds the universal time, the light in the hall and on the screen,
    // the names and the figure that are talked about, and where the seat is.
    set(s,cam,dt=1){
      const m=skyMatrix(s.ms);sky.set(...m.flat());eye.copy(s.eye)
      screenLight.uHouse.value=.05+.95*s.house;screenLight.uDark.value=1-s.house
      const side=sunside(s.ordinal),glow=(u,az,k)=>u.value.set(sin(az*rad),0,-cos(az*rad),k)
      glow(screenLight.uDusk,side.set,s.dusk);glow(screenLight.uDawn,side.rise,s.dawn)
      starLight.uLight.value=s.stars;starLight.uScale.value=s.scale||1
      points.visible=s.stars>.01
      const ease=1-exp(-dt*2.2)
      for(const [id,f] of Object.entries(figures)){const u=f.material.uniforms.uLight;u.value+=((s.draw===id?s.stars:0)-u.value)*ease;f.visible=u.value>.01}
      cam.updateMatrixWorld();right.setFromMatrixColumn(cam.matrixWorld,0);up.setFromMatrixColumn(cam.matrixWorld,1);cam.getWorldDirection(front)
      const turnBack=node.rotation.y;if(turnBack){right.applyAxisAngle(T.Object3D.DEFAULT_UP,-turnBack);up.applyAxisAngle(T.Object3D.DEFAULT_UP,-turnBack);front.applyAxisAngle(T.Object3D.DEFAULT_UP,-turnBack)}
      used=0
      for(const id of s.show||[])if(!lit.has(id))lit.set(id,0)
      arrange(s,dt,cam.aspect<.8)
      for(const [id,k] of lit){
        const want=s.show?.includes(id)?s.stars:0,now=k+(want-k)*ease
        if(now<.01&&!want){lit.delete(id);continue}
        lit.set(id,now);const d=direction(id)
        const [x,y]=places.get(id)||[0,.074]
        plate(id,d,.3*big,.112*big,x,y,now*min(1,max(0,(d.y-.02)*9)),[.72,.8,.95])
      }
      for(const [id,x,z] of [['n',0,-1],['e',1,0],['s',0,1],['w',-1,0]])plate(id,v.set(x,.15,z).normalize().clone(),.23,.086,0,0,s.stars*.85,[.9,.5,.26])
      if(s.look){aim.copy(direction(s.look));if(aim.y<.03)aim.y=.03;arrow.lerp(aim,1-exp(-dt*1.9)).normalize()}
      if(s.arrow>.01)plate('arrow',arrow,.2,.075,0,-.05,s.arrow,[.55,1,.5],-1.5)
      xyz.needsUpdate=uv.needsUpdate=shade.needsUpdate=true;plates.setDrawRange(0,used*6);words.visible=used>0
    },
    get count(){return all.length},
    dispose(){node.removeFromParent();node.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});map.dispose()}
  }
}
