// Visual cues from the public exterior photographs in docs/universities.md.
// Art displays and workspaces are original, fictional public spaces.
import {pave,wing,rail,bench,garden,column,people,half,teak,ivory,iron,gold,stone,clay,ink} from './uni-court.js'

const sides=[-1,1],white=0xe5e6df,leaf=0x547644
function vines(b,x,y,z){
  b.box(x,y,z,4,.34,.78,white,'stone')
  for(let j=-3;j<=3;j++){
    b.ball(x+j*.52,y+.27,z,.43,.28,.49,j%3?leaf:0x638a4c)
    const length=1+(j*j+Math.floor(y))%4
    for(let k=0;k<length;k++)b.ball(x+j*.55,y+.13-.21*k,z+.38,.16,.21,.18,k%3?leaf:0x7e9341)
  }
}
function artwork(b,x,z,n){
  b.box(x,.54,z,2.48,2.41,.16,teak,'wood')
  b.box(x,.66,z+.091,2.25,2.17,.05,n%2?0x284a48:0xf1ddb7)
  b.ball(x+.34,1.53,z+.14,.57,.57,.02,n%2?0xe8a14f:0xaa3b26)
  for(let j=0;j<5;j++){
    const k=x-.93+j*.41
    b.tri([k,.78,z+.19],[k+.4,.78,z+.19],[k+.2,1.09+Math.abs(j-n)*.22,z+.19],j%2?0x3b6d5d:0x7e963b)
  }
}
function studio(b,x,z,paint){
  b.with(x,0,z,0,()=>{
    b.solid(0,.07,0,4.24,.83,1.54,teak,'wood')
    b.box(0,.9,0,4.36,.079,1.61,ivory,'stone')
    if(paint){
      for(let j=0;j<5;j++){
        b.cyl(-1.38+j*.36,.98,.31,.13,.31,[clay,leaf,ink,gold,iron][j])
        b.cyl(-1.38+j*.36,1.29,.31,.14,.055,iron)
      }
      b.box(1.1,.98,.19,1.46,.03,.98,0xfff5df)
    }else{
      for(let i=-1;i<=1;i++){
        b.box(i*1.34,1,0,.93,.05,.42,iron,'metal')
        b.box(i*1.34,1.04,0,.12,.21,.15,iron,'metal')
        b.box(i*1.34,1.23,0,1.16,.75,.11,iron,'metal')
        b.box(i*1.34,1.28,.061,1.07,.65,.02,0x6799b5,'light')
      }
    }
    bench(b,0,1.41)
    b.box(0,3.74,0,3.94,.11,.36,0xffdba1,'light')
  })
}

// Continuous white balcony bands, planted sunshades, rooftop frames and
// an open student exhibition below the two taller classroom blocks.
export function smuct(b){
  pave(b,66,57)
  const lime=0x285a54,front=-3.4
  for(const s of sides){
    const x=s*13.7,h=s===1?8:6
    wing(b,x,-14.2,24.3,16,h,'glass',4.5)
    for(let j=0;j<h;j++){
      const y=4.5+j*3.6
      b.box(x,y,front-1,24.9,1.04,2.51,white,'stone')
      b.box(x,y+1.04,front+.19,24.9,.25,.38,ivory,'stone')
      b.box(x,y+3.25,front-.5,24.9,.38,1.82,white,'stone')
      vines(b,x+(j%3-1)*5.7,y+1.19,front+.11)
      for(const side of sides)b.box(x+side*12,y,front-.4,.8,3.6,2.2,white,'stone')
    }
    for(let i=-3;i<=3;i++){
      b.box(x+i*3.52,h*3.6+4.5,-9.5,.36,3.5,.44,white,'stone')
      b.box(x+i*3.52,h*3.6+8,-12,.36,.3,7.4,white,'stone')
    }
    b.box(x,h*3.6+7.69,-9.5,22,.42,.55,white,'stone')
    b.solid(x,-.04,-21.7,24.4,4.6,.54,stone,'stone')
    b.solid(s*25.54,.04,-13.2,.56,4.51,17,ivory,'stone')
    for(let i=0;i<4;i++){
      column(b,s*(4.35+i*6.84),front-1.25,4.48,.4)
      artwork(b,s*(5.6+i*5.66),-21.24,i)
    }
    for(const i of [8,18])studio(b,s*i,-13,true)
    garden(b,s*20.4,14.6,15,18,2)
    for(const z of [10,16,22])bench(b,s*11,z,half)
    b.box(s*4.64,.068,9,.25,.024,36,clay,'tile')
    vines(b,s*8,.09,4.6)
  }
  b.box(0,4.2,-12.58,52,.38,18.9,white,'stone')
  b.solid(0,.02,-21.72,4,4.44,.55,lime,'metal')
  b.solid(0,4.5,-14.2,5,21.6,16,0x376370,'glass')
  b.sign(0,1.83,-21.41,3.91,.88,'চারুকলা প্রদর্শনী',lime,ivory)
  b.room(0,.08,-12.79,50,4.17,18,4,.72)
  b.box(0,3.3,-2.7,32,2.63,.68,lime,'metal')
  b.sign(0,4.6,-2.34,29.1,1.18,'Shanto-Mariam University of Creative Technology',lime,ivory)
  b.sign(0,3.44,-2.34,23,1.06,'শান্ত-মারিয়াম সৃজনশীল প্রযুক্তি বিশ্ববিদ্যালয়',lime,gold)
  people(b,[[1,-16,.45],[-4,11,1.4],[7,9,1.1],[-9,-8,2.41],[16,-19,2.98]])
}

// A low unfinished concrete academic block with exposed starter bars,
// open laboratories, a first-floor walkway and a bamboo footbridge.
export function sonargaon(b){
  pave(b,59,56)
  const blue=0x1c477a,concrete=0xbfbcb0
  b.box(0,.04,9,56,.079,5,0x3a6167,'glass')
  for(let j=0;j<=31;j++){
    const z=4.9+j*.26
    b.box(0,.13,z,6.4,.11,.24,j%3?0xb28654:0x987347,'wood')
  }
  for(const s of sides){
    b.block(s*15.62,0,9,24.84,.37,5)
    const x=s*3.21
    rail(b,x,.19,8.9,8.4,half)
    b.beam(x,1.21,4.72,x,1.21,13.11,.075,teak)
    for(const z of [5.2,7.6,10,12.4])b.cyl(x,.05,z,.091,1.5,teak)
    for(const z of [-4.3,-19.5])for(let i=0;i<=3;i++){
      const k=s*(3.5+5.92*i)
      b.solid(k,.04,z,.51,9.2,.51,concrete,'stone')
      for(const p of sides)b.cyl(k+.13*p,9.18,z,.038,1.97,0x67402c)
    }
    b.solid(s*21.41,0,-12,.56,8.83,15.64,clay,'brick')
    b.box(s*21.07,.9,-12,.16,2.49,13,0x38576a,'glass')
    for(let j=0;j<3;j++)studio(b,s*(6+5.26*j),-13,false)
    garden(b,s*16.4,19,17,11,3)
    bench(b,s*6.9,19,half)
    b.sign(s*8.8,2.17,-19.42,6,.72,'কম্পিউটার ল্যাব',ink,white)
    b.box(s*13,4.36,-15,17,4.36,9,clay,'brick')
    b.box(s*13,5.41,-10.4,15,2.56,.22,0x344b56,'darkglass')
    b.block(s*13,4.36,-15,17,4.36,9)
    for(let k=-3;k<=3;k++)b.box(s*13+2*k,5.42,-10.2,.13,2.54,.19,white,'metal')
    rail(b,s*12.32,4.39,-3,18.65)
    rail(b,s*21.54,4.39,-6.93,8,half)
    b.beam(s*2.9,1,6,s*2.9,5.4,-2.67,.083,iron)
    b.block(s*2.9,0,1.66,.11,5.37,8.67)
    for(let j=0;j<8;j++)b.box(s*2.9,j*.548,6-j*1.08,.11,1,.11,iron,'metal')
  }
  b.solid(0,0,-19.87,43.4,8.87,.61,concrete,'stone')
  b.box(0,4.01,-11.66,43.55,.38,18,concrete,'stone')
  b.floor(0,4.39,-11.66,43.55,18)
  b.box(0,8.68,-11.66,43.55,.46,18,concrete,'stone')
  b.stairs(0,0,1.67,5.8,4.39,8.66,stone)
  b.room(0,.05,-12,42,3.98,15,4,.42)
  b.sign(0,5.81,-19.52,8.1,1.16,'সোনারগাঁও ইউনিভার্সিটি',blue,white)
  b.box(0,7.1,-2.37,24,1.95,.71,blue,'metal')
  b.sign(0,7.23,-1.99,23.72,1.73,'Sonargaon University (SU) · স্থায়ী ক্যাম্পাস',blue,white)
  people(b,[[-4.5,18,1.36],[8,-9,2.11],[-8,-7,1.36,4.39],[6,-7,-1.24,4.39]])
}
