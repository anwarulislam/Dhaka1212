// The gardens at Lalbagh, and the river-facing elevation of Ahsan Manzil.
// Repeated axes preserve the walkways and visual alignment of the porticoes.
import {palaceGallery} from './landmark-rooms.js'
import {panel,flag,crowd,bench} from './landmark-old.js'
const pi=Math.PI,sides=[-1,1],terra=0xc97259,light=0xdf9377,dark=0x93523e,red=0xab5848,
  pink=0xe9889b,petal=0xf6a2ae,rose=0xc33957,shade=0x92455d,
  ivory=0xfff2e3,leaf=0x617744,ash=0xa99b86,ink=0x30292e,brass=0xb5945d

function palm(b,x,z,h){
  b.cyl(x,0,z,.23,h,0x957354,.15,8,'wood')
  b.block(x,0,z,.36,h,.36)
  for(let i=1;i<11;i++)b.cyl(x,h*i/11,z,.264-.007*i,.138,0x75604b,.243-.007*i,8,'wood')
  for(let i=0;i<14;i++){
    const t=i*2.4,r=2.16+.417*(i%4),v=i%3*.76,col=[0x57712a,0x3c612b,0x769144,0x6e782d][i%4]
    const tip=(f,o)=>[x+f*r*Math.cos(t)-Math.sin(t)*o,h+f*(2.94+v)-4.11*f*f-Math.abs(o)*.81,z+f*r*Math.sin(t)+Math.cos(t)*o]
    for(let j=0;j<7;j++){
      const u=j/7
      for(const s of sides)b.tri(tip(u,0),tip(u+.215,.421*s*Math.sin(.28+u*2.88)),tip(u+.147,0),col)
      b.beam(...tip(u,0),...tip(u+.143,0),.022,col)
    }
  }
}
function cap(b,x,y,z,r,col){
  b.cyl(x,y,z,r*.38,r*.49,col,r*.38,8)
  b.ball(x,y+r*.412,z,r*.59,r*.619,r*.59,col)
  b.cyl(x,y+r*1.4,z,r*.211,r*.93,col,.001,8)
}
function bulb(b,x,y,z,r,col){
  const outline=[[0,.88],[.26,.99],[.53,.925],[.79,.742],[.96,.51],[1.14,.25],[1.31,.064]]
  for(let i=1;i<outline.length;i++){
    const [h,a]=outline[i-1],[v,t]=outline[i]
    b.cyl(x,y+h*r,z,a*r,(v-h)*r,col,t*r,20)
  }
  cap(b,x,y+1.27*r,z,.12*r,brass)
}
// Pointed recess with a thick moulded edge and an inset glazed fanlight.
function recess(b,x,y,z,w,h,tint=ivory){
  const crown=h-w*.5
  b.box(x,y,z,w,crown,.068,ink,'darkglass')
  for(const s of sides){
    b.box(x+s*(w*.5+.082),y,z+.04,.186,crown,.214,tint)
    const point=(j,f)=>[x+s*(w*.5+f)*(1-(j/8)**1.77),y+crown+(w*.5+f)*j/8,z+.036+f*.5]
    for(let i=0;i<8;i++){
      b.tri([x,y+crown,z+.036],point(i,0),point(i+1,0),ink)
      panel(b,point(i,0),point(i,.184),point(i+1,.184),point(i+1,0),tint)
    }
  }
}
function pari(b){
  // Central dark dome surrounded by four octagonal pavilions.
  b.solid(0,0,0,22,8.63,22,terra)
  b.box(0,0,0,26,.231,26,light,'stone')
  b.box(0,8.52,0,22.5,.346,22.5,light)
  b.cyl(0,8.84,0,4.42,2.87,red,4.41,8)
  b.cyl(0,11.54,0,4.63,.41,dark,4.63,8)
  bulb(b,0,11.92,0,4.13,0x4c5256)
  for(let i=0;i<4;i++)b.with(0,0,0,i*pi*.5,()=>{
    b.box(0,.2,11.42,7.93,9.71,1.03,light)
    b.box(0,9.64,11.68,8.36,.41,.86,terra)
    b.box(0,.26,11.94,6.49,6.44,.066,ivory)
    recess(b,0,.235,12.066,3.32,5.49,ivory)
    for(const s of sides){
      const x=s*7.29
      b.box(x,1.16,11.06,3.68,5.53,.1,light)
      recess(b,x,.27,11.17,1.94,5.67)
      b.box(x,4.44,11.28,2.31,.19,.19,ivory)
      b.box(3.912*s,0,12,.274,10.72,.23,terra)
      cap(b,3.912*s,10.69,12,.38,terra)
      for(let j=0;j<7;j++)b.box(x-1.11+.369*j,7.21,11.123,.17,.78,.13,light)
      for(const j of [4.8,9.31])b.box(s*j,.35,11.16,.295,7.83,.32,light)
    }
    for(const y of [.156,.708,6.93,8.23])b.box(0,y,11.26,22.28,.17,.62,y<1?dark:light)
    for(let j=0;j<9;j++)b.box(-3.051+j*.774,8.355,11.97,.37,.853,.16,terra)
  })
  for(const x of sides)for(const z of sides){
    b.cyl(x*11,.21,z*11,1.42,10.33,terra,1.42,8)
    for(const h of [.34,.87,6.38,8.5,10.32])b.cyl(11*x,h,z*11,1.55,.24,light,1.55,8)
    b.cyl(x*11,10.41,z*11,1.76,.27,dark,1.76,8)
    bulb(b,11*x,10.65,11*z,1.57,0xae7760)
    b.block(x*11,0,z*11,2.5,10,2.5)
  }
}
function fortGarden(b,x,z,w,d){
  b.box(x,.078,z,w,.12,d,0x846953,'stone')
  b.box(x,.16,z,w-.4,.047,d-.4,leaf,'grass')
  for(const s of sides){
    b.solid(x+s*(w/2-.6),.151,z,1.17,.583,d-.33,0x425d33,'grass')
    b.solid(x,.151,z+s*(d/2-.59),w-1.81,.58,1.02,0x5a6e31,'grass')
  }
  for(let i=0;i<12;i++){
    for(const s of sides){
      const y=0x789749-(i%3)*0x0b1302
      b.ball(x+(w-3)*(i/11-.5),.34,z+s*(d/2-.566),.99,.56,.599,y)
      b.ball(x+s*(w/2-.61),.35,z+(d-3)*(i/11-.5),.72,.54,.768,y)
    }
  }
}
export function lalbagh(b){
  b.box(0,-.084,0,225.87,.154,174.9,0x859254,'grass')
  b.box(0,.07,7,21,.018,160.87,0xba8062,'brick')
  b.box(0,.072,-12,207,.025,17,0xab7962,'brick')
  b.with(0,0,-13,0,()=>pari(b))
  for(const s of sides){
    for(const z of [15,50,-42])fortGarden(b,s*33,z,36,26)
    for(let i=0;i<8;i++)b.tree(s*(100.53+(i*3)%6),-68+19*i,8.6+(i%4)*1.7)
    for(let j=0;j<3;j++){
      const x=33*s+j*18*s
      b.tree(x,-70.64,11+j)
      palm(b,x,71,7.6+j)
    }
    b.solid(s*110.96,0,0,2.4,5.17,171.56,red,'brick')
    b.solid(s*58.71,0,68,97.9,2.24,.88,terra)
    for(let j=0;j<12;j++)b.box(s*(10+8.15*j),0,68,1.11,2.72,1.23,light)
    for(const z of [-61,0,32,64])bench(b,s*12.51,z,red)
    b.solid(s*6.72,0,68,6.28,6.53,3.37,terra)
    b.box(s*6.72,6.54,68,6.68,.23,3.71,light)
    b.cyl(9.37*s,0,69.44,1,7.49,red,1,8)
    bulb(b,9.37*s,7.44,69.44,1.11,light)
    recess(b,s*6.44,.124,69.77,1.86,3.84,light)
    b.cyl(3.68*s,0,69.65,.32,8.73,red,.32,8)
    cap(b,3.68*s,8.66,69.65,.51,terra)
  }
  b.arch(0,.17,68,8.34,7.28,.77,3.32,light)
  b.box(0,6.4,68,7.97,1.7,3.26,terra)
  b.box(0,7.98,68,8.33,.291,3.71,light)
  b.sign(0,6.39,69.72,6.07,1.281,'লালবাগ কেল্লা',0x853a30,ivory)
  b.solid(0,0,-84,223,4.51,2.31,terra,'brick')
  b.solid(0,0,32.32,6.72,.35,42,red,'stone')
  b.box(0,.35,32.32,6.23,.09,41.51,0x589d9d,'glass')
  for(let j=0;j<6;j++){
    b.cyl(0,.441,16+j*6.45,.27,.52,dark,.18,8)
    b.ball(0,.884,16+j*6.45,.22,.24,.22,light)
  }
  b.solid(71,0,-11,19,8.59,37.66,terra)
  for(let j=-1;j<=1;j++){
    const z=-11+11.64*j
    b.cyl(71,8.52,z,5.35,1.46,red,5.35,12)
    bulb(b,71,9.84,z,j===0?6.2:4.86,0xb29570)
    b.with(61.47,0,z,-pi*.5,()=>{
      recess(b,0,.23,.11,3.29,6.78)
      for(const s of sides)b.box(4.1*s,0,.21,.5,8.84,.56,light)
    })
  }
  // Two storey audience hall on the east side.
  b.solid(-73,0,-9,19.2,11.77,38.7,terra)
  b.box(-73,6.16,-9,20.8,.51,40.1,light)
  b.box(-73,11.73,-9,20.6,.63,39.7,light)
  for(let j=0;j<7;j++)b.with(-63.34,0,-24.9+j*5.31,pi*.5,()=>{
    recess(b,0,.35,.09,3.16,5.12,light)
    recess(b,0,7.08,.09,1.97,3.37,light)
  })
  for(const s of sides)for(let i=0;i<3;i++)b.tree(s*(62.82+i*12.31),51.83,12.11+.69*i)
  crowd(b,[[5,74,-.91],[-3,60,.29],[7,51,3.11],[-6,38,2.12],[4.5,18,-1.3],[-4.5,19,1.58],[-3,7,pi],[14,-6,-.58],[-25,-7,1.69],[29,-9,1.12]])
}
function palaceWindow(b,x,y,z){
  recess(b,x,y,z,2.16,3.39,petal)
  b.box(x,y-.176,z+.06,2.65,.18,.461,rose)
  for(let j=0;j<7;j++)b.box(x,y+.24+j*.295,z+.049,1.93,.107,.05,0x503637,'wood')
  b.box(x,y+2.147,z+.069,2.23,.14,.09,0xc89256)
}
export function ahsan(b){
  b.box(0,-.09,0,106.98,.16,77.89,0x809753,'grass')
  b.box(0,.07,23.83,21.3,.023,30.24,0xc4ab8b,'stone')
  b.box(0,.071,6.93,85,.028,10.17,0xac866c,'brick')
  palaceGallery(b)
  for(const s of sides){
    b.solid(s*28.31,0,-.04,41.11,11.42,10.24,pink)
    b.solid(s*43.14,0,-5.32,11.51,11.9,25.34,petal)
    for(const y of [.25,5.12,5.83,10.52,11.12]){
      b.box(s*23.22,y,5.18,30.64,.26,.49,y===5.12?shade:petal)
      b.box(s*43.19,y,7.65,11.87,.21,.67,rose)
    }
    for(let j=0;j<7;j++){
      const x=s*(10.32+j*4.124)
      for(const y of [1.18,6.58])palaceWindow(b,x,y,5.171)
      b.box(x+2.04*s,.3,5.31,.47,10.35,.42,rose)
      for(const y of [.36,5.52,10.15])b.box(x+2.03*s,y,5.33,.68,.27,.65,petal)
      b.box(x,11.29,5.38,4.12,.81,.49,petal)
      for(let i=0;i<4;i++)b.box(x+(i-1.5)*.98,11.44,5.65,.58,.38,.061,shade)
    }
    for(let j=0;j<3;j++){
      const x=s*(40+j*3.29)
      for(const y of [1.06,6.49])palaceWindow(b,x,y,7.39)
    }
    for(const j of [37.66,48.49]){
      b.cyl(j*s,0,7.49,.421,13.11,pink,.421,8)
      cap(b,j*s,12.98,7.49,.844,petal)
    }
    b.box(43.13*s,11.92,7.44,12.03,.98,.59,pink)
    for(let i=0;i<6;i++)b.ball((38.18+i*1.96)*s,12.76,7.41,.441,.456,.434,rose)
    palm(b,16.4*s,13.1,9.56)
    palm(b,38*s,18.79,11.42)
    b.tree(46.22*s,25.67,11.4)
    fortGarden(b,26.91*s,16.74,14,6.01)
    b.solid(s*7.65,0,.99,.46,12.57,8.64,petal)
    b.solid(s*6.91,0,5.74,1.75,5.63,6.64,rose)
    b.box(s*7.1,5.6,4.42,.98,8.02,1.13,pink)
  }
  // Landing opens into a shaded gallery under the central dome.
  b.solid(0,0,3.22,15.31,5.45,11.64,pink)
  b.box(0,5.41,3.47,15.86,.38,11.19,petal)
  b.floor(0,5.79,3.47,15.86,11.19)
  b.stairs(0,0,15.24,12.51,5.79,12.43,ash)
  b.box(0,12.39,.09,16.48,1.04,15.66,pink)
  b.cyl(0,13.43,0,7.7,2.67,pink,7.7,8)
  b.cyl(0,15.93,0,7.87,.453,rose,7.87,8)
  bulb(b,0,16.36,0,6.79,petal)
  b.arch(0,5.75,4.66,6.37,6.36,.74,.99,pink)
  b.sign(0,10.89,-1.63,8.73,1.26,'আহসান মঞ্জিল',shade,ivory)
  for(const s of sides){
    for(let i=0;i<4;i++){
      const x=(3.02+i*1.32)*s
      b.cyl(x,5.68,5.53,.338,6.98,petal,.361,10)
      for(const y of [5.81,6.58,11.37,12.09])b.cyl(x,y,5.53,.47,.28,rose,.47,10)
    }
    b.beam(s*6.32,6.66,9.11,s*6.32,1.01,21.44,.127,shade)
    for(let j=0;j<18;j++){
      const t=j/17
      b.cyl(6.32*s,5.63*(1-t),9.11+12.33*t,.082,1.01,ink,.082,8)
    }
    b.solid(6.41*s,5.79,7,.27,.88,4.76,rose)
  }
  for(let i=0;i<16;i++){
    const a=i*pi/8
    b.cyl(Math.sin(a)*7.34,13.31,Math.cos(a)*7.34,.157,2.84,rose,.157,8)
  }
  flag(b,-13,16.9)
  crowd(b,[[4,28,-1.3],[-4,24,.27],[9.13,18.97,1.51],[10.51,19,-1.57],[7.91,22.6,-.45],[-9.91,9.09,-1.75],[17,8,pi],[-15,7,2.11]])
  b.person(1.61,7.88,0,5.79)
}
