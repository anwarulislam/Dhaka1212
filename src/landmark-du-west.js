// Kala Bhaban with Aparajeyo Bangla, and the Central Library. Local metres,
// fronts face +Z, see landmark-du.js.
import {path,lawn,bench,crowd,flag,lattice,statue,stone,ivory,charcoal,bronze,steel,glass} from './landmark-du-kit.js'
const pi=Math.PI, sides=[-1,1]

export function arts(b){
  lawn(b,0,34,161,70)
  path(b,0,10,160,7)
  path(b,0,37,18,59)
  for(const s of sides){
    path(b,s*23,36.32,5.6,67,-s*pi/4)
    b.solid(s*34.5,0,-31,57,15.86,58,0xe7e6dc)
    b.solid(s*66,0,-1,15,15.86,8,0xe2e0d9)
    b.box(s*34.5,15.86,-31,58,.38,58.8,0xb7b4a8,'stone')
    b.box(s*66,15.86,-1,15.65,.38,8.52,stone,'stone')
    for(let j=0;j<4;j++){
      const y=j*4
      for(let k=0;k<10;k++){
        const x=s*(8.62+k*5.2)
        b.box(x,y+.75,-1.88,4.58,2.8,.28,glass,'darkglass')
        b.box(x,y+.76,-1.62,4.64,.66,.22,0xa2a49a,'metal')
        for(let l=-2;l<3;l++)b.box(x+l*.81,y+1.35,-1.71,.064,2.22,.17,0xc8c7bd)
        if((j+k)%4===2){
          b.box(x+1.07,y+1.34,-1.46,.98,.68,.58,0xdbd7cb)
          for(let l=0;l<4;l++)b.box(x+1.07,y+1.45+l*.13,-1.15,.82,.05,.06,charcoal,'metal')
        }
        b.box(x+.78*s,y+.4,-60.13,3.8,2.8,.27,glass,'darkglass')
        b.box(s*63.2,y+.65,-6-k*5.38,.41,2.83,4.19,glass,'darkglass')
        b.box(s*5.98,y+.88,-6-k*5.38,.17,2.51,3.82,glass,'darkglass')
      }
      b.box(s*32.49,y+3.66,-1.38,53,.34,1.97,0xc3c2b9)
      b.box(s*65,y+1.02,3.09,8,2.18,.19,0x7e837d,'darkglass')
      lattice(b,s*65,y+1.01,3.19,8.03,2.18)
    }
    for(let j=0;j<=10;j++)b.solid(s*(6+j*5.2),0,-.74,.31,16.1,.97,0xd7d9d5)
    b.box(s*5.83,0,1.3,.51,16,10.7,0xddddd8)
    b.solid(s*5.77,0,3.6,.6,16,6.1,0xe3e2dc)
    b.solid(s*4.38,0,6.22,.48,4.16,.49,0xc2c4c0)
    for(const z of [16,29,49])b.tree(s*33,z,13.9)
    for(const x of [16,44,58,71])b.tree(s*x,19,10.4+x%3)
    for(const z of [21,44,57])bench(b,s*11,z,s*pi*.5)

    b.sign(s*27,3.46,.12,7.32,.9,s<0?'বাংলা বিভাগ':'ইতিহাস বিভাগ',0x17473e,ivory)
  }
  path(b,0,-24,11.7,63)
  b.box(0,4.04,.8,11.8,11.86,10.9,0xdddcd2)
  for(const y of [4,8,12]){
    b.box(0,y+.7,6.27,10.64,2.73,.21,glass,'darkglass')
    lattice(b,0,y+.69,6.45,10.72,2.82)
  }
  b.box(0,4.08,5.61,14.4,.36,8.48,0xc2bfb4)
  b.sign(0,4.21,9.9,6.22,.94,'কলা ভবন',0x214b43,ivory)
  b.box(0,15.91,0,12.65,.54,14.3,0xd1cec7)
  b.with(0,16.45,0,0,()=>flag(b,0,0,5.55))
  // Aparajeyo Bangla on the south forecourt.
  b.with(0,0,31,0,()=>{
    b.cyl(0,0,0,6.5,.28,0xb8bbb4,6.5,28,'stone')
    b.cyl(0,.28,0,5.39,.28,0xb8bbb4,5.39,28,'stone')
    b.cyl(0,.56,0,3.78,1.27,0x817764,3.16,8,'stone')
    b.block(0,0,0,9,2.4,9)
    for(let i=-1;i<=1;i++)b.with(i*1.44,1.83,-Math.abs(i)*.41,.19*i,()=>statue(b,i===0?2.26:2.01,i+1))
    b.sign(0,.65,3.52,2.58,.78,'অপরাজেয় বাংলা',0x313333,stone)
  })
  crowd(b,[[2.5,16,.9],[3.3,16.78,-2.29],[-7,39,2],[-5.96,38.7,-1.2],[9.6,23,.12],[8.6,24,.78],[-.6,0,1.64],[-17,6,2.53],[-17.5,6.9,-.75],[-28,20,1]])
}

// West-facing library and its reading room.
export function library(b){
  const stoneWall=0xd2c8b6
  lawn(b,0,0,86,76)
  path(b,0,21,7.6,33)
  path(b,0,13,82,4)
  path(b,0,-3,74,19)
  for(const s of sides){
    for(const [x,z,h] of [[13,21,10],[30,19,11],[37,30,13],[16,33,8],[39,5,10]])b.tree(x*s,z,h)
    b.box(s*16,0,15.9,22,.78,.75,0x447328,'grass')
    bench(b,s*9,11)
    bench(b,s*23,11)
    b.solid(s*35,0,-3,1,13.83,18,stoneWall)
    b.solid(s*19.2,0,5.38,31.1,4.5,.66,stoneWall)
    for(let i=0;i<7;i++){
      const x=s*(6.2+i*4.35)
      b.box(x,.7,5.39,3.68,3.2,.95,glass,'darkglass')
      lattice(b,x,.71,5.85,3.78,3.11)
    }
    for(let j=0;j<3;j++){
      const x=s*(8+j*9.6)
      b.solid(x,0,-3,6.52,.83,1.25,0x916341,'wood')
      for(let i=-2;i<=2;i++){
        const pos=x+i*1.29
        if(i===0)bench(b,pos,-4.29,pi)
        b.box(pos,.83,-3,.47,.078,.31,i%2?0xb34d39:0x456369,'wood')
        b.box(pos,.91,-3,.45,.03,.3,ivory)
      }
      b.solid(x,0,-9,6.83,2.94,.79,bronze,'wood')
      for(let i=0;i<5;i++){
        b.box(x,.54+i*.51,-8.61,6.72,.06,.13,0x865a3f,'wood')
        for(let k=0;k<18;k++){
          const col=[0xaa6839,0x385547,0x252e38,0xa33930,0x423d53][(k*37+i*31+j)%5]
          b.box(x+(k-8.5)*.36,.09+i*.51,-8.69,.34,.39-.04*((k+i)%3),.27,col,'wood')
        }
      }
    }
  }
  b.solid(0,0,-12.28,71,4.7,.71,stoneWall)
  b.solid(0,4.5,-3.45,71,9.21,17.6,0xa4a091)
  b.box(0,4.06,-1,72,.44,22,stoneWall,'stone')
  for(const y of [4.52,9.13]){
    b.box(0,y+.2,5.45,70,3.74,.2,0x60706f,'glass')
    b.box(0,y+.01,5.99,71,.68,1.55,0xaba190,'stone')
    b.box(0,y+4.18,6.3,72,.37,2.27,stoneWall,'stone')
    for(let i=-10;i<=10;i++){
      b.box(i*3.44,y,6.41,.23,4.58,1.43,stoneWall)
      for(let j=0;j<6;j++)b.box(i*3.44+(j-2.5)*.53,y+.65,5.64,.052,3.55,.13,0x988c78)
    }
  }
  b.box(0,13.72,-2.68,72,.35,20.8,0xcac9bf,'stone')
  for(const s of sides){
    b.solid(s*3.08,0,5.59,1.2,3.45,1.21,bronze,'wood')
    for(let i=0;i<4;i++)b.box(s*(2.19-i*.25),0,5.43,.045,3.07,.06,steel,'metal')
  }
  b.box(0,3,5.59,7.25,.93,1.23,bronze,'wood')
  b.sign(0,3.08,6.24,6.98,.79,'ঢাকা বিশ্ববিদ্যালয় গ্রন্থাগার',bronze,ivory)
  b.sign(0,4.22,10.03,7.4,.81,'DHAKA UNIVERSITY LIBRARY',0x254041,ivory)
  crowd(b,[[-2.8,10,1.23],[-1.81,10.41,-1.89],[6,13,.58],[6.7,14,-2.52],[10,-7,pi],[-16.7,-7.4,pi],[18,0,.5]])
}
