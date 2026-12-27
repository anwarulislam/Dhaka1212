// Doyel Chattar: the painted wall of the basin, the water in it and the jets
// that rise from the rim of the dish around the two birds. Photographs of 2015
// to 2023 show village scenes between two yellow lines, and the jets on some
// evenings. The pictures on our wall are drawn here and copy none of them.
import * as T from 'three'
import {doyel} from './campus-south-plan.js'

const {PI,cos,floor,sin,abs}=Math,TAU=PI*2
const {basin,rim,water,dish}=doyel

// One long strip: river, huts, market, letters, kites, back to the river.
function mural(tall){
  const page=document.createElement('canvas'),H=tall,W=H*32;page.width=Math.min(4096,W);page.height=H
  const c=page.getContext('2d'),k=page.width/3200;c.scale(k,H/100)
  const fill=(col,fn)=>{c.beginPath();fn();c.fillStyle=col;c.fill()},line=(col,w,fn)=>{c.beginPath();fn();c.lineWidth=w;c.strokeStyle=col;c.stroke()}
  const poly=(...p)=>{p.forEach(([x,y],i)=>c[i?'lineTo':'moveTo'](x,y));c.closePath()}
  const palm=(x,y,h)=>{line('#4a3423',3,()=>{c.moveTo(x,y);c.quadraticCurveTo(x+4,y-h*.5,x+1,y-h)});for(let i=0;i<7;i++){const a=-PI*.98+i*PI*.16;line('#1f5a35',3.4,()=>{c.moveTo(x+1,y-h);c.quadraticCurveTo(x+13*cos(a),y-h+13*sin(a),x+20*cos(a),y-h+15*sin(a)+9)})}}
  const boat=(x,y,s,sail)=>{fill('#3a2417',()=>{c.moveTo(x-22*s,y-6*s);c.quadraticCurveTo(x,y+9*s,x+24*s,y-8*s);c.lineTo(x+16*s,y+2*s);c.lineTo(x-16*s,y+2*s);c.closePath()});if(sail){fill(sail,()=>poly([x,y-4*s],[x,y-46*s],[x+20*s,y-10*s]));line('#2a1a10',1.6,()=>{c.moveTo(x,y);c.lineTo(x,y-48*s)})}else fill('#a5763f',()=>c.ellipse(x,y-3*s,11*s,8*s,0,PI,TAU))}
  const hut=(x,y,s,roof)=>{fill('#c98d55',()=>c.rect(x-18*s,y-22*s,36*s,22*s));fill(roof,()=>poly([x-25*s,y-20*s],[x-13*s,y-40*s],[x+13*s,y-40*s],[x+25*s,y-20*s]));fill('#4a2d1c',()=>c.rect(x-5*s,y-16*s,10*s,16*s))}
  const person=(x,y,s,dress,load)=>{fill(dress,()=>poly([x-5*s,y],[x-4*s,y-18*s],[x+4*s,y-18*s],[x+6*s,y]));fill('#5a3520',()=>c.arc(x,y-22*s,3.6*s,0,TAU));if(load)fill(load,()=>c.ellipse(x,y-28*s,7*s,4*s,0,0,TAU))}
  // Sky and ground change from scene to scene without a hard edge.
  const sky=c.createLinearGradient(0,0,3200,0);for(const [t,col] of [[0,'#f08a3c'],[.1,'#f6b45a'],[.2,'#8cc5dd'],[.4,'#6fb1d4'],[.55,'#f3d38a'],[.7,'#7fc0c9'],[.86,'#e9a15a'],[1,'#f08a3c']])sky.addColorStop(t,col)
  c.fillStyle=sky;c.fillRect(0,0,3200,100)
  const land=(from,to,y,col)=>fill(col,()=>{c.moveTo(from,100);c.lineTo(from,y);for(let x=from;x<=to;x+=20)c.lineTo(x,y+3*sin(x*.021)+2*sin(x*.05));c.lineTo(to,100);c.closePath()})
  land(0,3200,64,'#3f7d45');land(0,560,58,'#2a7fa0');land(1580,2140,60,'#2d86a6')
  fill('#d8332a',()=>c.arc(250,46,21,0,TAU));for(let i=0;i<9;i++)line('rgba(255,214,150,.75)',2,()=>{c.moveTo(205+i*5,64+i*4);c.lineTo(295-i*5,64+i*4)})
  boat(110,78,1,'#c8402f');boat(360,72,.8,'#f0e2c0');boat(465,86,1.05)
  for(const [x,h] of [[560,44],[600,52],[930,48],[1240,40],[2170,50],[2215,42],[2860,46],[3120,52]])palm(x,82,h)
  hut(690,84,1.15,'#8a5a2c');hut(780,80,.95,'#b9853f');hut(860,86,1.1,'#7a4a26');person(735,92,1.1,'#c92f45','#b0632f');person(820,93,1,'#f0c22f');fill('#c9a23a',()=>c.ellipse(900,86,16,11,0,PI,TAU))
  // A market under umbrellas.
  for(const [i,x] of [1000,1075,1150].entries()){fill(['#d0312d','#1f7a4d','#e8a317'][i],()=>c.ellipse(x,48,30,17,0,PI,TAU));line('#3b2a1c',2.6,()=>{c.moveTo(x,46);c.lineTo(x,88)});fill('#8a5a34',()=>c.rect(x-22,78,44,10));for(let j=0;j<5;j++)fill(['#e8572f','#f2c832','#4d9a45'][j%3],()=>c.arc(x-16+j*8,76,4.4,0,TAU));person(x+32,92,1,['#4b3a8c','#c92f45','#1f6f8c'][i],i?'#caa15a':'')}
  // Letters fly up from an open book.
  fill('#f6efdc',()=>poly([1300,84],[1345,76],[1390,84],[1390,92],[1345,86],[1300,92]));c.font='700 25px "Noto Sans Bengali Variable","Noto Sans Bengali",sans-serif';c.textAlign='center'
  for(const [i,l] of ['অ','আ','ক','খ','গ','ব','ম','হ'].entries()){c.fillStyle=['#c8202a','#17171a','#1f5f3c'][i%3];c.save();c.translate(1290+i*32,56-15*abs(sin(i*1.3)));c.rotate(.3*sin(i*2));c.fillText(l,0,0);c.restore()}
  boat(1660,80,1.1,'#e8a317');boat(1800,74,.75);boat(1950,84,1.15,'#c8402f');for(let i=0;i<6;i++)line('#ffffffaa',2,()=>{const x=1610+i*88;c.moveTo(x,90);c.lineTo(x+26,90)})
  // Paddy, a bullock cart, kites.
  for(let i=0;i<64;i++)line(i%3?'#d9b13a':'#8fae3c',2.4,()=>{const x=2270+i*8;c.moveTo(x,94);c.quadraticCurveTo(x+2,80,x+5,72+4*sin(i))})
  person(2360,90,1.15,'#f0ead8','#d9b13a');person(2450,91,1.15,'#2f6f9c','#d9b13a')
  for(const [i,x] of [2330,2480,2600,2720].entries()){const y=26+10*sin(i*2);fill(['#c8202a','#f6efdc','#1f7a4d','#e86f22'][i],()=>poly([x,y-13],[x+12,y],[x,y+13],[x-12,y]));line('#5a4a3a',1,()=>{c.moveTo(x,y+13);c.quadraticCurveTo(x+16,y+34,x-6,y+52)})}
  hut(2790,86,1.05,'#a86f35');person(2750,93,1,'#c92f45');line('#3b2417',5,()=>{c.moveTo(2920,88);c.lineTo(3030,84)});for(const x of [2950,2990])line('#3b2417',4,()=>{c.arc(x,86,11,0,TAU)});fill('#e8dcc0',()=>c.ellipse(3052,78,20,9,0,0,TAU))
  for(const [y,h] of [[0,7],[93,7]]){c.fillStyle='#e0ab2f';c.fillRect(0,y,3200,h)}
  // Sun and spray have taken some of the colour.
  c.fillStyle='rgba(214,204,182,.16)';c.fillRect(0,0,3200,100)
  const map=new T.CanvasTexture(page);map.colorSpace=T.SRGBColorSpace;map.wrapS=T.RepeatWrapping;map.anisotropy=8
  return map
}

// Drops on their way from the rim of the dish up, out and down into the basin.
// Every drop knows its jet and its moment; the shader does the rest.
function jets(few){
  const n=few?16:22,per=few?26:52,info=new Float32Array(n*per*4),xyz=new Float32Array(n*per*3)
  for(let i=0;i<n*per;i++){const j=floor(i/per);info.set([(j+.5)*TAU/n,(i%per)/per,Math.random(),Math.random()],i*4)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(xyz,3));g.setAttribute('jet',new T.BufferAttribute(info,4))
  g.boundingSphere=new T.Sphere(new T.Vector3(0,2.4,0),7.5)
  const material=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{time:{value:0},power:{value:0},light:{value:1},tall:{value:900},fog:{value:new T.Color(0xb9c4c8)}},
    vertexShader:`attribute vec4 jet;uniform float time,power,tall;varying float vFade;
      void main(){
        const float life=1.34;float t=fract(jet.y+time/life+jet.z*.012)*life;
        // Up at 5.4 m/s and a little outward, back at the water after 1.3 s.
        float out1=${(dish.r-.12).toFixed(2)}+(.62+.16*jet.w)*t*1.55;
        float y=${(dish.y+dish.h).toFixed(2)}+(5.35*sqrt(power)-.35*jet.z)*t-4.9*t*t;
        float a=jet.x+(jet.z-.5)*.045*t*2.;
        vFade=smoothstep(0.,.08,power)*step(${(water+.02).toFixed(2)},y)*(.55+.45*jet.w);
        vec4 at=modelViewMatrix*vec4(sin(a)*out1,max(y,${water.toFixed(2)}),cos(a)*out1,1.);
        gl_Position=projectionMatrix*at;gl_PointSize=clamp((.035+.055*t)*tall/-at.z,1.,26.);
      }`,
    fragmentShader:`uniform float light;varying float vFade;
      void main(){vec2 p=gl_PointCoord-.5;float a=smoothstep(.5,.08,length(p*vec2(1.5,1.)))*vFade*.62;if(a<.01)discard;gl_FragColor=vec4(vec3(.92,.96,1.)*light,a);}`})
  const m=new T.Points(g,material);m.name='Doyel jets';m.renderOrder=4
  // The water itself: a thin arc for every jet, whole at the nozzle and torn
  // into drops where it turns.
  const steps=few?9:16,arc=[],at=[],index=[]
  for(let j=0;j<n;j++)for(const side of [0,1]){
    const start=arc.length/4
    for(let i=0;i<=steps;i++)for(const e of [-1,1]){arc.push((j+.5)*TAU/n,i/steps,e,side);at.push(0,0,0)}
    for(let i=0;i<steps;i++){const a=start+i*2;index.push(a,a+1,a+2,a+1,a+3,a+2)}
  }
  const h=new T.BufferGeometry();h.setAttribute('position',new T.Float32BufferAttribute(at,3));h.setAttribute('jet',new T.Float32BufferAttribute(arc,4));h.setIndex(index);h.boundingSphere=g.boundingSphere
  const water2=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:material.uniforms,
    vertexShader:`attribute vec4 jet;uniform float time,power;varying vec3 vArc;
      void main(){
        float t=jet.y*1.28,r=${(dish.r-.12).toFixed(2)}+.7*t*1.55,y=${(dish.y+dish.h).toFixed(2)}+5.2*sqrt(power)*t-4.9*t*t,w=.018+.05*t;
        vec3 p=vec3(sin(jet.x)*r,max(y,${water.toFixed(2)}),cos(jet.x)*r),a=jet.w<.5?vec3(cos(jet.x),0.,-sin(jet.x)):vec3(sin(jet.x),0.,cos(jet.x));
        vArc=vec3(t,jet.z,smoothstep(0.,.08,power));gl_Position=projectionMatrix*modelViewMatrix*vec4(p+a*jet.z*w,1.);
      }`,
    fragmentShader:`uniform float light,time;varying vec3 vArc;
      void main(){
        float t=vArc.x,run=sin(t*34.-time*24.)*.5+.5,torn=mix(1.,run*run,smoothstep(.25,.9,t));
        float a=(1.-vArc.y*vArc.y)*torn*vArc.z*mix(.7,.16,smoothstep(.1,1.2,t));gl_FragColor=vec4(vec3(.9,.95,1.)*light,a);
      }`})
  const arcs=new T.Mesh(h,water2);arcs.name='Doyel arcs';arcs.renderOrder=4;m.add(arcs)
  return m
}
function pool(few){
  const g=new T.CircleGeometry(basin-.43,few?30:52).rotateX(-PI/2),m=new T.MeshStandardMaterial({color:0x2c7f8f,roughness:.16,metalness:.05,transparent:true,opacity:.86})
  const uniforms={uTime:{value:0},uRain:{value:0}}
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,uniforms)
    s.vertexShader='varying vec2 vPool;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvPool=position.xz;')
    s.fragmentShader='varying vec2 vPool;uniform float uTime,uRain;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      {
        // Slow water that never rests, and rings that come in from the jets.
        vec2 p=vPool;float r=length(p),t=uTime;vec2 d=p/max(r,.01);
        vec2 w=vec2(sin(p.x*3.1+t*1.1)+.6*sin(p.y*5.3-t*1.7+p.x),sin(p.y*2.7-t*.9)+.6*sin(p.x*4.7+t*1.4-p.y))*.022;
        w+=d*sin(r*15.+t*6.)*uRain*.085*smoothstep(1.,5.8,r);
        normal=normalize(normal+(viewMatrix*vec4(w.x,0.,w.y,0.)).xyz);
      }`)
  }
  m.customProgramCacheKey=()=>'doyel-pool'
  const mesh=new T.Mesh(g,m);mesh.position.y=water+.012;mesh.receiveShadow=true;mesh.name='Doyel water';mesh.userData.move=uniforms
  return mesh
}

export function createDoyel(g,scene,site,{lamps}){
  const node=new T.Group()
  let wall=null,surface=null,spray=null,few=false,built=false,lit=null,power=0
  node.name='Doyel Chattar';node.position.set(site.x,0,site.z);node.rotation.y=site.yaw
  function* wake(){
    few=g.settings?.quality==='Performance'
    const h=rim-.17-.16
    wall=new T.Mesh(new T.CylinderGeometry(basin+.012,basin+.012,h,few?40:80,1,true),new T.MeshStandardMaterial({map:mural(few?64:128),roughness:.82}))
    wall.position.y=.15+h/2;wall.receiveShadow=true;wall.name='Painted wall';node.add(wall);yield
    surface=pool(few);node.add(surface);yield
    spray=jets(few);spray.visible=false;node.add(spray)
    built=true
  }
  function sleep(){
    for(const m of [wall,surface,spray,...spray?.children||[]])if(m){m.geometry.dispose();m.material.map?.dispose();m.material.dispose();m.removeFromParent()}
    wall=surface=spray=null;built=false;lit=null;power=0;lamps.set('south-doyel',null);node.removeFromParent()
  }
  return {
    wake,sleep,node,get built(){return built},get few(){return few},get playing(){return power>.25},
    update(dt,clock,d,on){
      if(!built)return
      if(!node.parent)scene.add(node)
      surface.visible=d<130
      power+=((on&&d<130?1:0)-power)*Math.min(1,dt*(on?.9:2.2));if(!on&&power<.01)power=0
      const t=(g.time||0)%4096
      surface.userData.move.uTime.value=t;surface.userData.move.uRain.value=Math.max(power,clock.rain?.7:0)
      spray.visible=power>.02&&d<130
      if(spray.visible){
        const u=spray.material.uniforms;u.time.value=t;u.power.value=power
        // White by day, in the light of the lamps by night.
        u.light.value=1-.45*(clock.dark||0)+.1*(clock.dark||0);u.tall.value=(typeof innerHeight==='number'?innerHeight:900)*1.1
      }
      const dark=(clock.dark||0)>.3&&!clock.blackout
      if(lit!==dark){lit=dark;lamps.set('south-doyel',dark?[[site.x,3.6,site.z,1],[site.x-3.4,2.2,site.z+3.4,.6],[site.x+3.4,2.2,site.z-3.4,.6]]:null)}
    }
  }
}
