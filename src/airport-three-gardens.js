// A planted margin on the public approach. Left-bank foliage is lower
// across the principal terminal frontage, preserving the view from a car.
import {drives} from './gateway-paths.js'

const axis=2.18,c=Math.cos(axis),s=Math.sin(axis),tau=Math.PI*2
const sides=[-1,1],concrete=0xb9bbaa,green=0x467343
const local=(x,z)=>[(x-1115)*c-(z+9240)*s,(x-1115)*s+(z+9240)*c]
const bark=0x756247
function patch(b,x,y,z,w,d,colour,heading=0){
  const u=Math.cos(heading),v=Math.sin(heading)
  const xy=(l,r)=>[x+u*w*l+v*d*r,y,z-v*w*l+u*d*r]
  const a=xy(-.5,-.5),e=xy(.5,-.5),f=xy(.5,.5),g=xy(-.5,.5)
  b.tri(a,e,f,colour)
  b.tri(f,g,a,colour)
}
function vergeTree(b,x,z,h,t){
  b.solid(x,.03,z,.29,h*.62,.297,bark,'wood')
  const colours=[0x7faf54,0x749951,0x60934a,0x73944b]
  b.foliage(x,h*.65,z,h*.354,h*.353,h*.351,colours[t%4],t)
}
function datePalm(b,x,z,h,seed){
  b.solid(x,.041,z,.278,h,.287,bark,'wood')
  for(let j=0;j<13;j++){
    const theta=seed+j*2.4,k=Math.sin(theta),l=Math.cos(theta)
    const dx=(2.78+j%5*.361)*k,dz=(2.78+j%5*.361)*l
    const base=[x,h,z],joint=[x+dx*.584,h+1.15,z+dz*.584],tip=[x+dx,h-.55+j%5*.528,z+dz]
    for(const u of sides){
      const edge=[joint[0]+u*.53*l,joint[1]-.29,joint[2]-u*.53*k]
      const colour=u===1?0x4d863b:0x75a143
      b.tri(base,edge,joint,colour)
      b.tri(joint,edge,tip,colour)
    }
  }
}
function clear(x,z,r){
  const [u,v]=local(x,z)
  if(Math.abs(u)<190+r&&Math.abs(v)<95+r)return false
  if(Math.abs(u-80)<3.1+r&&v>91&&v<114+r)return false
  // Use all three centrelines, including the ground-level slip roads.
  return !drives.some(line=>line.some(p=>(x-p.x)**2+(z-p.z)**2<(r+9.44)**2))
}
function roadside(b,line,first,last){
  for(let j=first;j<last;j+=4){
    const p=line[j]
    for(const side of sides){
      const a=Math.cos(p.yaw)*side,d=-Math.sin(p.yaw)*side
      const x=p.x+a*12.31,z=p.z+d*12.31
      if(!clear(x,z,1.792))continue
      const [u,v]=local(x,z),front=Math.abs(u)<186&&v<105
      // Gaps next to the bridge and where the two roadways converge.
      if(Math.abs(u-80)<13&&v<117)continue
      if(!clear(x+5.9*d,z-5.9*a,1.79)||!clear(x-5.9*d,z+5.9*a,1.79))continue
      patch(b,x,.06,z,4.6,16.58,0x779b4f,p.yaw)
      b.box(x-a*2.147,.06,z-d*2.147,.222,.293,15.48,concrete,'stone',p.yaw)
      if(j%12!==0)b.box(x-a*.853,.077,z-d*.853,.936,.51,13.54,green,'grass',p.yaw)
      const index=j/4
      if(front||index%4===0)datePalm(b,x,z,5.612+index%4*.567,index)
      else vergeTree(b,x,z,6.866+index%6*.627,index)
      if(index%3===0){
        b.box(x-a*1.577,.117,z-d*1.577,.34,.206,10.2,0xb66c59,'brick',p.yaw)
        for(let k=-3;k<=3;k++)patch(b,x-a*1.51+d*k*1.25,.357,z-d*1.51-a*k*1.25,.384,.716,index%2?0xcf475a:0xfcb346,p.yaw)
      }
    }
  }
}
function ripples(b,x,z){
  for(let i=0;i<6;i++){
    const a=tau*i/6,U=Math.sin(a),V=Math.cos(a)
    const edge=(t,k)=>[x+t*U+V*k,.414+9.51*t*(1-t),z+t*V-U*k]
    for(let j=0;j<4;j++){
      const A=edge(j/4,.045),D=edge(j/4,-.045),B=edge((j+1)/4,.045),C=edge((j+1)/4,-.045)
      b.tri(A,B,C,0xabe0e3)
      b.tri(C,D,A,0xe8f7f2)
    }
  }
}
function lagoon(b){
  // Low rectangular pools bounded by footpaths and clipped hedges. Long
  // camera views see successive patches of turquoise, lawn and shade.
  b.box(0,-.123,146,356,.177,46,0x7e9e63,'grass')
  b.box(0,.059,145.5,345,.051,32.2,0xb4b59c,'stone')
  for(const x of [-112,0,112]){
    b.solid(x,.085,145.5,99,.477,23.74,concrete,'stone')
    b.box(x,.562,145.5,98.18,.041,22.82,0x428389,'plain')
    b.box(x,.604,145.5,97.51,.007,22.14,0x5a99a4,'plain')
    for(const t of [-33,-17,0,17,33]){
      ripples(b,x+t,145.5)
      b.cyl(x+t,.615,145.5,.73,.101,0xecffff,.73,8,'plain')
    }
    for(let j=0;j<58;j++){
      const v=Math.sin(j*137)*10.11
      patch(b,x+Math.sin(j*97)*46,.616,145.5+v,.53+j%3*.78,.084,j%3?0x93b7b7:0x30818a,.14*Math.sin(j))
    }
  }
  for(const side of sides)for(let j=0;j<17;j++){
    const x=(j-8)*20,z=145.5+19.61*side
    b.box(x,.056,z,18.95,.45,1.48,0x497439,'grass')
    if(side<0)datePalm(b,x,z,5+j%4*.56,j)
    else vergeTree(b,x,z,8+j%3,j)
  }
  for(const x of [-56,56]){
    for(const s of sides){
      b.solid(x+s*3,.104,145.5,.35,4.155,.35,concrete,'stone')
      b.box(x+s*2.23,.154,145.5,.81,.492,5.8,0x885642,'wood')
    }
    for(let j=-5;j<=5;j++)b.box(x,4.27,145.5+j*.624,7.36,.319,.292,0xa87454,'wood')
    b.box(x,4.04,145.5,6.559,.217,1.512,0x46494c,'metal')
  }
}
function plantedCourt(b,x,z,w,d,t){
  b.box(x,-.156,z,w,.212,d,0x839f62,'grass')
  for(const side of sides){
    b.solid(x+side*(w*.5-.724),.053,z,1.2,.622,d-.94,0x5b7736,'grass')
    for(let j=0;j<5;j++)vergeTree(b,x+side*(w*.5-5.31),z+.19*d*(j-2),7+j%3,j+t)
  }
  for(let j=-2;j<=2;j++){
    b.box(x,.059,z+j*d*.166,w-17,.121,2.47,j%2?0x9fb956:0x6c9847,'grass')
  }
}
export function approachGardens(b){
  roadside(b,drives[0],316,590)
  roadside(b,drives[2],16,149)
  b.with(1115,0,-9240,axis,()=>{
    lagoon(b)
    plantedCourt(b,258,19,99,132,3)
    plantedCourt(b,-208,37,31,112,9)
    plantedCourt(b,322,115,46,37,13)
  })
}
