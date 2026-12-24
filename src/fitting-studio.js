import * as T from 'three'
import {Batch} from './streetlife-geometry.js'
import {rng,TAU,PI,sin,cos} from './human-geometry.js'

const wood=0x4b2b21,brass=0xc58b54,ink=0x311d1b
const rolls=[0x8f252b,0xe2b873,0x287678,0xe29534,0x453552,0x244771,0xaf5140,0x9ca86a,0xf1d3a3,0x60344b]
const bottles=[0x13413d,0x5f261b,0x2b3442,0xa87146,0x6b4131,0x305052]
function paint(size,draw){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=size
  const ctx=canvas.getContext('2d')
  draw(ctx,size)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  return map
}

function medallion(ctx,x,y,r){
  ctx.save();ctx.translate(x,y)
  for(let j=0;j<8;j++){
    ctx.rotate(PI/4)
    ctx.beginPath();ctx.moveTo(0,0)
    ctx.bezierCurveTo(-r*.21,-r*.38,-r*.32,-r*.55,0,-r)
    ctx.bezierCurveTo(r*.32,-r*.55,r*.21,-r*.38,0,0)
    ctx.fill()
  }
  ctx.restore()
}

function backdrop(ctx,n){
  const bg=ctx.createRadialGradient(n*.5,n*.52,0,n*.5,n*.52,n*.45)
  bg.addColorStop(0,'#6fa29a');bg.addColorStop(.63,'#285255');bg.addColorStop(1,'#0e2227')
  ctx.fillStyle=bg;ctx.fillRect(0,0,n,n)
  for(let i=0;i<20;i++)for(let j=0;j<20;j++){
    ctx.fillStyle='#f7e6b51d'
    medallion(ctx,i*n/20,j*n/20,n/40)
    medallion(ctx,(i+.5)*n/20,(j+.5)*n/20,n/90)
  }
  // Painted pools of light beneath the opal bulbs.
  bulbs((x,y)=>{
    const a=(.5+x/4)*n,b=(.5+(1.2-y)/4)*n
    const glow=ctx.createRadialGradient(a,b,0,a,b,96)
    glow.addColorStop(0,'#fff4d7');glow.addColorStop(.19,'#ffd69f9f');glow.addColorStop(1,'#eda15a00')
    ctx.fillStyle=glow;ctx.fillRect(a-96,b-96,192,192)
  })
}

function bulbs(add){
  for(const s of [-1,1])for(let i=1;i<=6;i++)add(.771*s,i*.25)
  for(let j=1;j<10;j++)add(.771*cos(j*PI/10),1.5+.771*sin(j*PI/10))
}

function carpet(ctx,n){
  ctx.translate(n/2,n/2)
  ctx.fillStyle='#77362e';ctx.fillRect(-n/2,-n/2,n,n)
  for(let y=-8;y<=8;y++)for(let x=-8;x<=8;x++){
    ctx.fillStyle='#512522';medallion(ctx,x*68,y*68,32)
  }
  for(const [a,w,c] of [[488,26,'#321d19'],[453,44,'#263232'],[477,4,'#ecce90'],[427,7,'#c59762'],[412,4,'#ffce97'],[298,8,'#ba8562'],[286,3,'#ba8562']]){
    ctx.lineWidth=w;ctx.strokeStyle=c
    ctx.beginPath();ctx.arc(0,0,a,0,TAU);ctx.stroke()
  }
  for(let j=0;j<52;j++){
    ctx.rotate(TAU/52)
    ctx.fillStyle='#ffdba3';medallion(ctx,0,455,18)
    ctx.fillStyle='#c58c53';medallion(ctx,0,357,31)
    ctx.fillStyle='#ebe2bb42';ctx.fillRect(-20,489,38,22)
  }
  for(let y=-512;y<512;y+=3){ctx.fillStyle='#36322a38';ctx.fillRect(-512,y,n,1)}
  const shadow=ctx.createRadialGradient(0,0,12,0,0,337)
  shadow.addColorStop(0,'#150d0ced');shadow.addColorStop(1,'#150d0c00')
  ctx.fillStyle=shadow;ctx.fillRect(-337,-337,674,674)
}

function shelves(salon){
  const b=new Batch(),rand=rng(246)
  const box=(...args)=>b.box(...args)
  for(const s of [-1,1]){
    const x=s*1.586
    box(x,1.33,-1.176,1.32,2.66,.1,ink)
    for(const edge of [-1,1]){
      box(x+.659*edge,1.33,-.96,.066,2.66,.52,wood)
      box(x+.659*edge,1.33,-.698,.027,2.66,.01,brass)
    }
    for(let j=0;j<6;j++){
      const y=.087+j*.429
      box(x,y,-.966,1.29,.051,.52,wood)
      box(x,y,-.704,1.29,.012,.008,brass)
      if(salon){
        for(let i=0;i<8;i++){
          const ax=x-.548+i*.153,z=-.854-rand()*.13
          const h=.132+rand()*.149,r=.036+rand()*.024,shade=bottles[Math.floor(rand()*bottles.length)]
          const tube=(a,h,r,c,r2=r)=>b.tube([ax,y+a,z],[ax,y+a+h,z],r,c,12,r2,true)
          tube(.026,h,r,shade);tube(h+.026,.033,r,shade,.018);tube(h+.059,.044,.022,brass)
          tube(.064,.083,r+.001,i%3===1?0xb39260:0xdfcba3)
          tube(.094,.015,r+.002,ink)
        }
      }else{
        for(let i=-1;i<=1;i++){
          const h=3+Math.floor(rand()*3)
          for(let k=0;k<h;k++){
            const ax=x+i*.413+.021*rand(),ay=y+.059+k*.07,z=-.939+.05*rand()
            const shade=rolls[Math.floor(rand()*rolls.length)]
            box(ax,ay,z,.386,.062,.272,shade)
            b.tube([ax-.193,ay,z+.136],[ax+.193,ay,z+.136],.031,shade,9,.031,true)
            box(ax+.094,ay,z+.152,.022,.061,.033,brass)
            box(ax+.124,ay,z+.152,.006,.061,.033,0xeac784)
          }
        }
      }
    }
  }
  return b.mesh(new T.MeshStandardMaterial({vertexColors:true,roughness:.72}),false)
}

// Reuse one room, camera, shadow map and wardrobe for all fitting visits.
// The window in front of the mirror changes aspect as the UI moves on mobile.
export function fittingStudio(){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.05,12)
  scene.background=new T.Color(0x091a1c)
  const b=new Batch(),lit=new Batch()
  const floor=paint(1024,carpet)
  const rug=new T.Mesh(new T.CircleGeometry(.894,96),new T.MeshStandardMaterial({map:floor}))
  rug.rotation.x=-PI/2;rug.position.y=-.016;rug.receiveShadow=true
  const wall=new T.Mesh(new T.PlaneGeometry(4,4),new T.MeshStandardMaterial({map:paint(1024,backdrop)}))
  wall.position.set(0,1.2,-1.208)
  const rand=rng(113)
  for(let i=0;i<38;i++){
    const c=[0x855337,0x734831,0x613b2e,0x593228][Math.floor(rand()*4)]
    b.box(i*.211-4,-.043,.6,.207,.04,3.76,c)
    b.box(i*.211-4+.078,-.022,.6,.007,.001,3.76,wood)
  }
  for(const r of [.677,.703,.85,.878]){
    for(const s of [-1,1])b.box(s*r,.75,-1.148,.016,1.5,.038,brass)
    const arc=t=>[r*cos(PI*t),1.5+r*sin(PI*t),-1.148]
    for(let i=0;i<64;i++)b.tube(arc(i/64),arc((i+1)/64),.01,brass,6)
  }
  bulbs((x,y)=>{
    b.oval(x,y,-1.145,.044,.044,.029,brass,14)
    lit.oval(x,y,-1.105,.038,.038,.039,0xffebc9,16)
  })
  const frame=b.mesh(new T.MeshStandardMaterial({vertexColors:true,roughness:.71}),false)
  frame.receiveShadow=true
  const bulbsMesh=lit.mesh(new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}),false)
  const key=new T.DirectionalLight(0xffe7cd,2.27)
  key.position.set(-2.2,3.6,3.2);key.target.position.y=.94;key.castShadow=true
  Object.assign(key.shadow.camera,{left:-1.19,right:1.19,top:1.19,bottom:-1.19,near:.2,far:10})
  key.shadow.camera.updateProjectionMatrix()
  key.shadow.mapSize.set(1024,1024);key.shadow.normalBias=.003;key.shadow.bias=-.00022;key.shadow.radius=2
  const rim=new T.DirectionalLight(0xffd091,3.18)
  rim.position.set(1.53,1.56,-2.13)
  const fill=new T.HemisphereLight(0xe1efff,0xe8c39f,1.55)
  const cloth=shelves(false),salon=shelves(true)
  scene.add(wall,rug,frame,bulbsMesh,key,key.target,rim,fill,cloth,salon)
  return {scene,camera,show(mode){salon.visible=mode==='salon';cloth.visible=!salon.visible}}
}
