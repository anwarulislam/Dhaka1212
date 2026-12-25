import * as T from 'three'
import {Batch} from './streetlife-geometry.js'
import {random} from './city-build-plots.js'

const white=0xfff6de,china=0xe7e5ce,gold=0xc8933e,green=0x205445
const ceramic=new T.MeshStandardMaterial({vertexColors:true,roughness:.46,side:T.DoubleSide})
const cache=new Map()
function disc(b,x,y,z,r,h,tint,n=24){
  b.loft(x,y,z,[[0,0,0],[0,r,r],[h,r,r],[h,0,0]],tint,n)
}
function band(b,x,y,z,r,h,tint){
  const p=t=>[x+r*Math.cos(t),y,z+r*Math.sin(t)]
  for(let j=0;j<22;j++)b.tube(p(j*Math.PI/11),p((j+1)*Math.PI/11),h,tint,4)
}
function garnish(b,x,y,z,h){
  for(let i=0;i<4;i++){
    const a=i*1.57
    const vx=Math.sin(a)*h,vz=Math.cos(a)*h
    b.quad([x,y,z],[x+.65*vx-.32*vz,y+.24*h,z+.65*vz+.32*vx],[x+vx,y+h*.47,z+vz],
      [x+.65*vx+.32*vz,y+.19*h,z+.65*vz-.32*vx],i%2?0x4e9129:0x77ae2f)
  }
}
function bowl(b){
  b.loft(0,0,0,[[-.042,0,0],[-.042,.066,.066],[-.034,.073,.073],[-.006,.118,.118],
    [.005,.126,.126],[.012,.126,.126],[.012,.112,.112],[.001,.102,.102],[-.019,.081,.081],[-.018,0,0]],china,28)
  band(b,0,.012,0,.118,.002,green)
  band(b,0,.011,0,.124,.001,gold)
}
function rice(b,item,r){
  const pale=item.id==='fish'
  const hues=pale?[0xfff9da,0xf2d698,white]:item.id==='khichuri'?[0xffb12a,0xfbe35d,0xc98830]:[0xf2d696,0xf2bc48,0xd7872f]
  b.oval(-.014,.016,.004,.087,.037,.094,hues[0],12)
  for(let i=0;i<74;i++){
    const angle=r()*Math.PI*2,d=Math.sqrt(r()),x=Math.cos(angle)*.087*d,z=Math.sin(angle)*.093*d
    b.oval(x-.014,.053-.024*d*d,z,.007,.004,.004,hues[i%3],4)
  }
  if(pale){
    b.oval(.024,.049,-.011,.027,.014,.077,0xc9732a)
    b.oval(.021,.062,-.009,.013,.006,.031,0xffbc67)
    for(let k=-1;k<=1;k++)b.tube([0,.061,k*.031-.012],[.044,.061,k*.031+.006],.002,0x803d17,4)
  }else if(item.id==='khichuri'){
    b.oval(-.009,.061,.012,.049,.006,.043,white)
    b.oval(-.004,.067,.013,.021,.009,.021,0xff9718)
  }else{
    for(let k=0;k<3;k++){
      const x=.031+.019*Math.sin(k*2),z=-.058+k*.044
      b.oval(x,.041,z,.024,.019,.022,k===2?0xa14616:0x74301a,6)
    }
    if(item.id==='kacchi')b.oval(-.052,.056,-.032,.028,.022,.025,0xf0a830)
  }
  for(let j=0;j<3;j++)b.oval(-.033+j*.019,.053,.054,.017,.004,.018,j===1?0xcc3734:0x85b853)
  b.tube([-.059,.066,.021],[-.043,.061,-.028],.006,0x42712b,5,.001,true)
  garnish(b,.003,.074,-.024,.021)
}
function pastry(b,item){
  if(item.id==='singara'){
    for(const s of [-1,1]){
      const x=.048*s
      b.loft(x,.001,0,[[0,.037,.041],[.021,.057,.061],[.054,.035,.031],[.093,0,0,0,.012*s]],0xd3802b,5)
      b.tube([x-.014*s,.017,.057],[x+.014*s,.087,.002],.006,0xdca039,4)
    }
  }else if(item.id==='pitha'){
    for(let i=-1;i<=1;i++){
      b.tube([.039*i,.021,-.071],[.039*i,.021,.071],.019,0xf0c97e,8,.018,true)
      b.oval(.039*i,.021,.071,.014,.014,.003,0x775020,6)
    }
    for(let i=0;i<4;i++)b.tube([-.061,.04,-.05+.023*i],[.059,.04,-.035+.023*i],.002,0x915623,4)
  }else for(let i=0;i<3;i++){
    const y=.012*i
    disc(b,-.017,y,0,.087,.012,i===2?0xf1ba55:0xc4832e,14)
    for(let j=0;j<9;j++){
      const a=j*2.4
      b.oval(-.017+Math.cos(a)*.054,y+.012,Math.sin(a)*.058,.011,.001,.007,0xae5f21,5)
    }
  }
  b.oval(.019,.013,-.073,.027,.011,.022,0x932713,7)
  garnish(b,.015,.027,-.072,.021)
}
function drink(b,item,empty){
  const mug=item.kind==='coffee'
  const color=mug?green:0x8ab2ad
  const full={coffee:0xcb8848,cha:0xb66623,lassi:0xfdd99a,juice:0xffa81d,lemon:0xc7cf5d,cold:0xac633a}[item.id]
  const r=mug?.042:.032
  const layers=[[-.046,0,0],[-.046,.024,.024],[-.039,.026,.026],[-.035,.026,.026,0,0,mug||empty?color:full],
    [.021,r,r,0,0,mug||empty?color:full],[.026,r,r],[.039,r,r],[.041,r-.002,r-.002,0,0,white],[.036,r-.004,r-.004],[.012,r-.006,r-.006],[-.036,.017,.017],[-.036,0,0]]
  b.loft(0,0,0,layers,color,20)
  if(mug){
    const p=t=>[0,.003+.029*Math.cos(t),-.032-.026*Math.sin(t)]
    for(let i=0;i<8;i++)b.tube(p(Math.PI*i/8),p(Math.PI*(i+1)/8),.006,color,6)
    band(b,0,.029,0,.041,.0014,gold)
  }
  if(empty)return
  disc(b,0,.025,0,r-.003,.004,full)
  if(item.kind==='iced'){
    if(item.id==='lemon'||item.id==='juice')garnish(b,.002,.032,-.007,.016)
    for(let k=0;k<3;k++)b.box(Math.cos(2*k)*.014,.029,Math.sin(2*k)*.014,.015,.008,.014,item.id==='cold'?0xefbc89:0xffefb1)
  }else{
    band(b,0,.029,0,r-.007,.002,0xffd693)
    if(mug)for(let k=0;k<4;k++)b.oval(0,.03,-.012+.008*k,.019-.002*k,.001,.005,white,7)
  }
}
export function tableware(item,empty=false){
  const key=item.id+(empty?'-used':'')
  if(!cache.has(key)){
    const b=new Batch()
    if(item.drink)drink(b,item,empty)
    else{
      bowl(b)
      if(!empty){
        if(item.kind==='rice'||item.kind==='fish')rice(b,item,random(773))
        else pastry(b,item)
      }else for(let i=-1;i<=1;i++)b.oval(.054*i,-.014,.022*i,.012,.005,.01,gold)
    }
    cache.set(key,b.mesh(ceramic))
  }
  const mesh=cache.get(key).clone()
  mesh.name='Table service · '+item.name
  return mesh
}

export function servingTray(){
  if(!cache.has('tray')){
    const b=new Batch()
    b.loft(0,0,0,[[0,0,0],[0,.246,.189],[.032,.263,.21],[.032,.252,.2],[.013,.238,.187],[.013,0,0]],0x753f23,24)
    cache.set('tray',b.mesh(ceramic))
  }
  return cache.get('tray').clone()
}
