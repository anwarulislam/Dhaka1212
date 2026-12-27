// The plants of the museum that stand in rows: lilies along the lawn, and
// heliconias with orange beaks in the bed beside the plaza. Each is three
// upright pictures that cross, drawn here, over a low heap of earth. Creepers
// hang from the ramp and from the ring over the brick.
import * as T from 'three'
import {beds,ring,ramp,rampAt,around} from './military-museum-plan.js'

const {PI,abs,cos,hypot,max,min,round,sin}=Math,deg=PI/180
const wobble=(i,k=0)=>abs(sin(i*12.9898+k*78.233)*43758.5453%1)

// Creepers from above: a thick mat, and strands of all lengths out of it. What
// leaves the paper on one side comes in again on the other.
function mat(c,W,H){
  const leaf=(x,y,l,w,a,col)=>{for(const k of x<l?[0,W]:x>W-l?[0,-W]:[0]){
    c.save();c.translate(x+k,y);c.rotate(a);c.fillStyle=col;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(w,l*.42,0,l);c.quadraticCurveTo(-w,l*.42,0,0);c.fill();c.restore()}}
  const tint=(q,k)=>k<.16?`rgb(${70+34*q|0},${50+22*q|0},${26+12*q|0})`:`rgb(${44+42*q|0},${46+44*q|0},${20+20*q|0})`
  c.fillStyle='rgba(60,58,30,.012)';c.fillRect(0,0,W,H)
  c.fillStyle='#24230f';c.fillRect(0,0,W,H*.2)
  for(let i=0;i<620;i++){const d=wobble(i,21),y=H*.56*d*wobble(i,22)+H*.12*d;leaf(wobble(i,23)*W,y,11+7*wobble(i,24),6+4*wobble(i,25),(wobble(i,26)-.5)*1.7,tint(.05+.4*wobble(i,27),wobble(i,28)))}
  for(let i=0;i<120;i++){
    const x=(i+wobble(i,31))/120*W,l=H*(.42+.56*wobble(i,32)**1.5),q=wobble(i,33),sway=(wobble(i,34)-.5)*16,at=t=>x+sway*sin(t*2.4)*t
    c.strokeStyle='#332c15';c.lineWidth=1.6;c.beginPath();c.moveTo(x,H*.1);for(let j=1;j<=6;j++)c.lineTo(at(j/6),H*.1+(l-H*.1)*j/6);c.stroke()
    for(let y=H*.14,j=0;y<l;y+=7.5+4*wobble(i,j+40),j++)leaf(((at((y-H*.1)/(l-H*.1))%W)+W)%W,y,9+5*wobble(j,i),5+2*wobble(j,i+7),(j%2?1:-1)*(.5+.5*wobble(j,i+3)),tint(.25+.5*q+.2*wobble(j,i+5),wobble(j,i+11)))
  }
  // New green on top, where the sun reaches it.
  for(let i=0;i<230;i++)leaf(wobble(i,51)*W,H*.17*wobble(i,52)**1.4,11+6*wobble(i,53),6+3*wobble(i,54),(wobble(i,55)-.5)*2,`rgb(${84+38*wobble(i,56)|0},${94+36*wobble(i,56)|0},${42+16*wobble(i,56)|0})`)
}
// Lilies on the left half of the paper, heliconias on the right, creepers below.
let drawn
function paper(){
  if(drawn)return drawn
  const page=document.createElement('canvas'),S=256;page.width=page.height=S*2
  const c=page.getContext('2d')
  // A leaf that rises from x, leans over and lets its tip hang.
  const leaf=(x,l,lean,w,drop,root,tip)=>{
    const P=t=>[x+lean*(t*.35+t*t*.65),S-l*(1.32*t-(.32+drop)*t*t*t)],left=[],right=[]
    for(let i=0;i<=12;i++){const t=i/12,[a,b]=P(t),[p,q]=P(Math.min(1,t+.02)),[r,s]=P(max(0,t-.02)),d=hypot(p-r,q-s)||1,k=w/2*Math.min(1,.45+t*2)*Math.pow(1-t,.55);left.push([a-(q-s)/d*k,b+(p-r)/d*k]);right.push([a+(q-s)/d*k,b-(p-r)/d*k])}
    const g=c.createLinearGradient(0,S,0,S-l);g.addColorStop(0,root);g.addColorStop(.45,tip[0]);g.addColorStop(1,tip[1])
    c.fillStyle=g;c.beginPath();[...left,...right.reverse()].forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.closePath();c.fill()
    // The rib in the middle of the blade.
    c.strokeStyle='rgba(30,38,14,.28)';c.lineWidth=max(1,w*.09);c.beginPath();for(let i=0;i<10;i++){const [a,b]=P(i/10);i?c.lineTo(a,b):c.moveTo(a,b)}c.stroke()
  }
  // Clear pixels still have a green, or the far pictures get a dark seam.
  c.fillStyle='rgba(86,98,48,.012)';c.fillRect(0,0,S*2,S)
  const half=(k,make)=>{c.save();c.beginPath();c.rect(S*k+3,0,S-6,S);c.clip();c.translate(S*(k+.5),0);make();c.restore()}
  half(0,()=>{
    // Short ones first: they close the foot of the clump.
    for(let i=0;i<40;i++){const s=(i+.5)/40-.5;leaf(s*S*.8,S*(.24+.2*wobble(i,11)),(wobble(i,12)-.5)*S*.2+s*S*.2,12,.2+.3*wobble(i,13),'#232b12',[`rgb(${62+30*wobble(i,14)|0},${74+30*wobble(i,14)|0},30)`,`rgb(${88+36*wobble(i,14)|0},${100+34*wobble(i,14)|0},42)`])}
    for(let i=0;i<46;i++){const f=i/45,s=wobble(i)-.5,y=.5+.5*f;leaf(s*S*.62,S*(.95-.3*f*wobble(i,2)-.12*abs(s)),(wobble(i,3)-.5)*S*.5+s*S*.42,10+4*wobble(i,4),.1+.3*wobble(i,5),'#1f290f',[`rgb(${74+34*y|0},${88+34*y|0},${34+12*y|0})`,`rgb(${112+50*y|0},${122+46*y|0},${50+22*y|0})`])}})
  half(1,()=>{
    for(let i=0;i<22;i++){const s=(i+.5)/22-.5;leaf(s*S*.78,S*(.26+.2*wobble(i,15)),(wobble(i,16)-.5)*S*.24+s*S*.2,21,.2+.3*wobble(i,17),'#1c2410',[`rgb(${46+24*wobble(i,18)|0},${62+26*wobble(i,18)|0},30)`,`rgb(${66+30*wobble(i,18)|0},${84+30*wobble(i,18)|0},42)`])}
    for(let i=0;i<19;i++){const f=i/18,s=wobble(i,6)-.5;leaf(s*S*.6,S*(.86-.28*f*wobble(i,7)),(wobble(i,8)-.5)*S*.44+s*S*.4,24+9*wobble(i,9),.12+.2*wobble(i,1),'#1c2811',[`rgb(${50+30*f|0},${68+32*f|0},${32+12*f|0})`,`rgb(${76+36*f|0},${94+36*f|0},${46+14*f|0})`])}
    for(const [x,l,s] of [[-46,.98,1],[-8,.9,-1],[34,.96,1],[58,.8,-1]]){
      c.strokeStyle='#5d6b36';c.lineWidth=4;c.beginPath();c.moveTo(x*.7,S);c.lineTo(x,S*(1-l));c.stroke()
      for(let k=0;k<5;k++){const y=S*(1-l)+k*11+2,d=k%2?s:-s,w=25-k*2;c.fillStyle=k%2?'#c4622a':'#ad4c26';c.beginPath();c.moveTo(x-d*2,y+7);c.lineTo(x+d*w,y-7);c.lineTo(x+d*3,y-4);c.closePath();c.fill();c.fillStyle='#d9a23c';c.fillRect(x+d*w*.55-1,y-5,3,2)}
    }
  })
  c.save();c.translate(0,S);c.beginPath();c.rect(0,2,S*2,S-2);c.clip();mat(c,S*2,S);c.restore()
  drawn=new T.CanvasTexture(page);drawn.colorSpace=T.SRGBColorSpace;drawn.anisotropy=4;drawn.wrapS=T.RepeatWrapping
  return drawn
}
function crossed(k,w,h){
  const p=[],n=[],uv=[],index=[]
  for(let i=0;i<3;i++){
    const a=i*PI/3,x=cos(a)*w/2,z=sin(a)*w/2,o=i*4
    p.push(-x,0,-z,x,0,z,x,h,z,-x,h,-z);for(const s of [-1,1,1,-1])n.push(cos(a)*s*.25,.94,sin(a)*s*.25);uv.push(k/2+.004,.504,k/2+.496,.504,k/2+.496,1,k/2+.004,1);index.push(o,o+1,o+2,o,o+2,o+3)
  }
  const g=new T.BufferGeometry();for(const [name,v,s] of [['position',p,3],['normal',n,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(v,s))
  g.setIndex(index);return g
}
// Over the edge of a wall and down its face. A second mat before the first,
// moved along a little, gives it depth.
function creepers(low){
  const p=[],n=[],uv=[],index=[],put=(g=new T.BufferGeometry())=>{for(const [name,v,s] of [['position',p,3],['normal',n,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(v,s));g.setIndex(index);return g}
  const hang=(r,a0,a1,top,out,drop,shift)=>{
    const k=round((a1-a0)*r/1.15)
    for(let i=0;i<=k;i++){
      const a=a0+(a1-a0)*i/k,y=top(a),l=min(drop*min(1,.35+min(i,k-i)*.33),y-.15),c=cos(a),s=sin(a),x=a*r/2.4+shift,o=p.length/3
      for(const [d,h,v,q] of [[-.2,.03,.497,.05],[out*.6,.07,.44,.5],[out,-.1,.38,.8],[out*.75,-l,.38-.375*l/1.05,.9]]){const [u,w]=around(r+d,a);p.push(u,y+h,w);n.push(c*q,Math.sqrt(1-q*q),s*q);uv.push(x,v)}
      if(i)for(let j=0;j<3;j++)index.push(o-4+j,o+j,o+j+1,o-4+j,o+j+1,o-3+j)
    }
  }
  for(const [out,drop,shift] of low?[[.12,1.05,0]]:[[.1,1.05,0],[.2,.8,.37]]){
    hang(ramp.to+.12,ramp.start+5*deg,ramp.landing,a=>rampAt(a)+.95,out,drop,shift)
    hang(ring.to,ramp.landing+.4*deg,200*deg,()=>ring.y+.1,out,drop,shift)
  }
  return put()
}
const edge=[[-47,43.9],[-28.6,39.6],[-15.6,33.2],[-11.9,29],[-10.9,22.8],[-7.6,15],[-3.4,8.8]]
const [bed,far]=beds
// Where they stand: [u,v,turn,size].
export function rows(quality){
  const out={lily:[],flower:[]},k=quality==='Performance'?1.8:1
  const row=(list,to,step,w)=>{for(let i=1;i<list.length;i++){const [a,b]=list[i-1],[p,q]=list[i],l=hypot(p-a,q-b),n=round(l/step);for(let j=0;j<n;j++){const t=(j+.5)/n,s=(wobble(j,i)-.5)*w,o=(wobble(j,i+4)-.5)*step;to.push([a+(p-a)*t+(-(q-b)/l)*s+(p-a)/l*o,b+(q-b)*t+(p-a)/l*s+(q-b)/l*o,j*2.1+i,.86+.3*wobble(j,i+9)])}}}
  row(edge,out.lily,.5*k,.5);row(edge.map(([u,v])=>[u-.75,v-.65]),out.lily,.5*k,.5)
  for(const x of [.85,2.1])row([[bed[0][0]+x,bed[0][1]+.8],[bed[0][0]+x,bed[2][1]-.8]],out.flower,.62*k,.5)
  row([[far[0][0]-.8,far[0][1]+1.6],[far[2][0]+.8,far[2][1]-1.6]],out.lily,.62*k,1.3)
  return out
}
const one=new T.Color(1,1,1),cooler=new T.Color(.84,.98,.86)
export function plants(quality){
  const group=new T.Group(),lists=rows(quality),ob=new T.Object3D(),tone=new T.Color()
  const material=new T.MeshLambertMaterial({map:paper(),alphaTest:.42,side:T.DoubleSide})
  // Light goes through a leaf, so its two sides are lit alike.
  material.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')}
  material.customProgramCacheKey=()=>'museum plants'
  for(const [k,[name,list]] of Object.entries(lists).entries()){
    const m=new T.InstancedMesh(crossed(k,k?1.25:1.45,k?1.35:1.2),material,list.length)
    for(const [i,[u,v,turn,size]] of list.entries()){ob.position.set(u,k?.2:.06,v);ob.rotation.set(0,turn,0);ob.scale.setScalar(size);ob.updateMatrix();m.setMatrixAt(i,ob.matrix);m.setColorAt(i,tone.setScalar(.82+.3*wobble(i,k+3)).multiply(k?one:cooler))}
    m.name='Museum '+name;m.receiveShadow=true;m.computeBoundingSphere();group.add(m)
  }
  const hung=new T.Mesh(creepers(quality==='Performance'),material);hung.name='Museum creepers';hung.receiveShadow=true;group.add(hung)
  return {group,dispose(){for(const m of group.children){m.geometry.dispose();m.dispose?.()}material.dispose();group.removeFromParent()}}
}
// Earth and dead leaves heaped up low between them, in the mesh of the ground.
export function undergrowth(m,hedgeRow,fine){
  const o={h:.2,col:0x3a371f,step:fine?1.6:6}
  hedgeRow(m,edge.map(([u,v])=>[u-.38,v-.33]),{...o,w:.9})
  hedgeRow(m,[[bed[0][0]+1.5,bed[0][1]+.5],[bed[0][0]+1.5,bed[2][1]-.5]],{...o,w:1.4,h:.34})
  hedgeRow(m,[[far[0][0]-.6,far[0][1]+1.6],[far[2][0]+.6,far[2][1]-1.6]],{...o,w:1.4})
}
