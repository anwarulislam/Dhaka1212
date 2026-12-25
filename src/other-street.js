import {lakeSky} from './gulshan-interiors.js'
// Walking markets. Shops are assembled in local coordinates so the camera sees
// the stock on both sides of each lane, including through the corner passages.
import {deliveryTruck,grainSacks,loadingYard} from './kawran-truck.js'
import {wire,windows,bench,crowd,panel,fan,bed,flag} from './landmark-old.js'
const cream=0xf3e5c8,coal=0x2e383c,rose=0xb04141,orange=0xe9ab48,green=0x0a5648,
  chalk=0xf8f8e8,ash=0x9e978c,iron=0x45464a,brown=0x754532,wood=0xb48357,
  brass=0xb9915d,blue=0x213957,glass=0x57829b,light=0xffedb8,pi=Math.PI,sides=[-1,1]
const dyes=[0x922636,0x28675b,0xbca77d,0x974338,0x224968,0xd58438,0x63567a,0x486a48,0xb86a52]
const papers=[0x8a263a,0xebddbe,0x487b71,0xbd8446,0xc55234,0xc8beb1,0x233b56,0xc9a75d,0x786152,0x407091,0x2e8562]
const shops=['জ্ঞানকোষ','পুরাতন বই','বিজ্ঞান লাইব্রেরি','কলম বুকস','আজাদ বুক হাউস','নিউ ঢাকা প্রকাশনী','মানিক বাঁধাই ঘর','ভাষা বিতান','মা বুক স্টল','মেঘনা লাইব্রেরি']
function library(b,i){
  const c=dyes[i%dyes.length]
  b.solid(0,0,-3.12,5.7,3.8,4.27,0x544037,'wood')
  b.box(0,3.79,-2.1,5.73,.21,6.6,ash,'metal')
  b.solid(-2.8,0,-.37,.13,3.79,1.55,brown,'wood')
  b.box(0,2.96,.49,5.73,.89,.19,c)
  b.sign(0,2.99,.614,5.64,.81,shops[i%shops.length],c,chalk)
  b.box(0,2.85,.6,3.01,.063,.165,0xfff5df,'light')
  b.solid(-.72,.05,.04,3.9,1.04,1.02,0xb59165,'wood')
  b.box(-.72,1.08,.04,4.12,.084,1.12,brown,'wood')
  b.sign(-.76,.33,.56,3.51,.52,i%3===0?'ফটোকপি  •  প্রিন্ট':i%3===1?'বই ক্রয়-বিক্রয়':'স্কুল কলেজ ও বিশ্ববিদ্যালয়',cream,c)
  for(let j=0;j<4;j++){
    const x=-2.22+j*.94,count=(i*7+j*5)%8+2
    for(let k=0;k<count;k++){
      b.box(x,1.16+k*.067,.04,.618,.049,.76,papers[(i*4+j+k)%11],'plain',Math.sin(i+j+k)*.073)
      b.box(x,1.209+k*.067,.04,.648,.018,.76,cream)
    }
  }
  for(let j=0;j<4;j++){
    b.box(0,.94+j*.462,-.84,5.64,.043,.43,wood,'wood')
    for(let k=0;k<25;k++){
      const a=(i*11+j*5+k*23+k*j)%17
      b.box(-2.61+k*.215,.993+j*.462,-.784,.202,.32+.006*a,.32,papers[(j*3+a+k)%11],'plain')
      if(k%4===0)b.box(-2.61+k*.215,1.22+j*.462,-.619,.189,.045,.019,cream)
    }
  }
}
export function nilkhet(b){
  b.box(0,-.06,0,51.94,.135,33.91,0xb38872,'tile')
  b.box(0,.076,0,5.82,.004,33.8,0x9c7964,'tile')
  for(const s of sides){
    for(let i=0;i<5;i++){
      const z=-12+i*5.75
      b.with(3.53*s,0,z,-s*pi/2,()=>library(b,i+(s===1?5:0)))
      b.with(15.23*s,0,z,s*pi/2,()=>{
        b.solid(0,0,-1.85,5.73,8.45,3.8,cream)
        windows(b,0,5,.21,3.92,1.98)
        b.box(0,3.61,.44,5.76,.21,1.78,ash)
        b.box(0,.17,.12,5.13,2.47,.11,brown,'wood')
        b.sign(0,2.6,.23,4.89,.84,shops[(i+1)%10],green,cream)
        for(let j=0;j<6;j++)b.box(0,.32+j*.376,.22,5.09,.041,.184,brass)
      })
      b.box(3*s,0,z-2.87,.093,4.19,.14,iron,'metal')
    }
    for(const z of [-13.9,-5.3,3.9,12.1]){
      wire(b,-2.98,4.48,z,2.98,4.55,z+3,.43)
      b.beam(3*s,3.82,z,0,5.97,z,.074,coal)
      b.beam(3*s,3.82,z,0,3.82,z,.046,iron)
    }
    for(let i=0;i<36;i++){
      const z=-14.7+i*.798
      if(i%8===1)continue
      panel(b,[3.22*s,3.92,z],[.24*s,5.82,z],[.24*s,5.82,z+.798],[3.22*s,3.92,z+.798],i%2?0x8d8980:0x9c9991)
    }
    b.sign(5.92*s,1.22,14.09,4.96,1.16,s===1?'বইয়ের বাজার':'বাঁধাই ও প্রিন্ট',s===1?rose:green,cream)
    for(let j=0;j<3;j++)wire(b,3*s,4.25+j*.2,-14.82,3*s,4.56+j*.16,14.07,.81)
  }
  for(let i=0;i<4;i++){
    b.box(0,3.72,-13.9+8.6*i,2.03,.081,.132,light,'light')
    b.solid((i-1.5)*6.7,0,-15.58,6.68,8.7,1.94,[0xaa8463,0x996e5d,0x889e9d,0xb49370][i])
  }
  b.sign(0,3.22,-14.59,7.17,1.21,'নীলক্ষেত বই মার্কেট',green,cream)
  b.sign(0,3.31,6.83,5.42,.8,'পুরাতন ও নতুন বই',rose,cream)
  b.box(0,3.29,6.714,5.77,.87,.2,brown)
  crowd(b,[[-2,9,-1.29],[1.3,4.5,1.39],[-1.42,1.7,-1.54],[1.75,-4.57,.92],[-.43,-4.6,-1.31],[-1.2,-10.31,2.75],[1.26,-10.2,-1.12],[3.53,6.8,-1.3],[-1.94,12.71,1.15],[20,3,.73],[-19,-1,2.19]])
}
const clothing=['রূপসী শাড়ি','নকশা','স্বর্ণ নীড়','তন্দ্রা ফ্যাশন','কাশ্মীর হাউস','কাপড় ঘর','ঢাকা পোশাক','নীল শাড়ি']
function textiles(b,i){
  const trim=dyes[i%9]
  b.solid(0,0,-4,6.76,4.36,7.75,0xb99972)
  b.box(0,0,-.069,6.2,3,.174,coal)
  b.box(0,3.86,1.32,6.83,.21,3.4,cream)
  b.box(0,4.16,2.86,6.86,.68,.15,ash)
  b.solid(-3.28,0,2.77,.25,4.03,.27,cream)
  b.sign(0,2.71,.09,6.25,.92,clothing[i%8],trim,chalk)
  b.solid(0,.11,.49,5,.87,.97,wood,'wood')
  b.box(0,.99,.46,5.14,.08,1.09,ash,'metal')
  for(let j=0;j<7;j++){
    const x=j*.791-2.34
    b.box(x,.69,.176,.752,1.96,.153,dyes[(i+j)%9])
    for(let k=0;k<3;k++)b.box(x,1.71+.31*k,.272,.748,.031,.07,k===2?chalk:brass)
    for(let k=0;k<3;k++)b.box(x,1.081+.115*k,.65,.732,.109,.51,dyes[(k*3+j+i)%9])
  }
}
function gateway(b){
  b.with(0,0,34.8,0,()=>{
    for(const s of sides){
      b.solid(s*14.8,0,0,19.55,6.53,5.76,cream,'stone')
      b.box(s*14.8,6.52,0,19.69,.22,5.95,stone)
      b.cyl(8.42*s,0,3.04,.32,7.46,brown,.34,8,'brick')
      b.cyl(8.42*s,7.18,3.04,.42,.33,brown,.42,8)
      b.ball(8.42*s,7.42,3.04,.29,.6,.29,brass)
      const letters=s===1?['DHAKA','NEW','MARKET','GATE NO 1']:['ঢাকা','নিউ','মার্কেট','গেট নং ১']
      b.box(s*6.68,1.51,2.935,3.01,4.91,.13,0xe3cfaf)
      for(const [j,l] of letters.entries())b.sign(s*6.685,5.13-1.048*j,3.03,2.83,.958,l,0xe3cfaf,0x7e2b24)
      for(let i=0;i<3;i++){
        const x=s*(11.36+5.47*i)
        windows(b,x,3.04,2.973,2.13,1.19)
        b.box(x,4.3,3.21,2.55,.267,1.06,0xa57557,'brick')
      }
      for(let i=0;i<14;i++){
        const pt=(k,z)=>[s*5*(1-(k/14)**1.84),5.6+4.36*k/14,z]
        panel(b,pt(i,-3),pt(i+1,-3),pt(i+1,3),pt(i,3),cream)
        b.beam(...pt(i,3),...pt(i+1,3),.138,ash)
        b.beam(...pt(i,-3),...pt(i+1,-3),.138,ash)
      }
      b.box(5.15*s,0,0,.33,5.68,6,ash)
      for(let i=0;i<3;i++)b.tree((s*(14+i*16)),11+i,9+i*.7)
    }
    b.sign(0,4.28,-15.66,9,.93,'ঢাকা নিউ মার্কেট',green,chalk)
    b.box(0,4.17,-15.8,9.45,1.23,.24,iron)
  })
}
const stone=0xc7b599
export function newmarket(b){
  b.box(0,-.09,0,109.89,.16,121.91,0xaa9782,'stone')
  gateway(b)
  for(const s of sides){
    for(let i=0;i<8;i++)b.with(s*(15.18+.416*i*6.8),0,-38+i*6.18,-s*1.17,()=>textiles(b,i+(s>0?1:0)))
    for(let i=0;i<3;i++)b.with(s*(29.47+i*6.79),0,34,0,()=>textiles(b,i+3))
    for(let i=0;i<3;i++)b.with(s*(6.9*i+24.93),0,24.58,pi,()=>textiles(b,i+4))
    for(const z of [-23,-4,13]){
      bed(b,s*5.32,z,3.78,7.99)
      b.tree(s*5.32,z,8.61)
      bench(b,s*8.83,z-.8,iron)
    }
    b.solid(s*5.35,0,19.03,.19,5.21,.21,iron)
    b.beam(s*5.35,5.14,19.03,0,5.14,19.03,.084,iron)
    for(let i=0;i<4;i++)b.with(s*(3.44+i*6.8),0,-52,0,()=>textiles(b,i))
    for(let i=0;i<3;i++)wire(b,-41,6.72+i*.381,31.32,41,7.45+i*.17,31.33,1.54)
  }
  crowd(b,[[2,51,-.32],[-4,45,2.84],[2.41,42.15,1.59],[3.7,42,-1.42],[3,33,pi],[-2,31,-.57],[2,23,2.54],[14,8,2.38],[-16,7,1.39],[19,45,-1.17],[-33,44,.23],[-1.44,-4,-1.25]])
}
function produce(b,x,z,i){
  const colors=[0x407431,0xeeb644,0x4c3244,0xc03c29,0x63893a,0x96493e,0xe6c77d]
  b.solid(x,.1,z,2.53,.27,1.73,brown,'wood')
  for(let j=0;j<3;j++){
    const a=x+(j-1)*.81,tint=colors[(j+3*i)%7]
    b.cyl(a,.344,z,.39,.43,0xaa7343,.545,9,'wood')
    for(let k=0;k<3;k++)b.cyl(a,.42+k*.117,z,.46+.04*k,.04,wood,.46+.04*k,9,'wood')
    b.ball(a,.62,z,.524,.245,.514,tint)
    for(let k=0;k<12;k++){
      const angle=k*2.4,r=k*.037
      b.ball(a+r*Math.cos(angle),.96-.018*k,z+r*Math.sin(angle),.123,i%2?.143:.126,.158,colors[(j+3*i+(k===4?1:0))%7])
    }
  }
}
function handcart(b,x,z,a){
  b.with(x,0,z,a,()=>{
    b.solid(0,.669,0,1.41,.17,2.19,brown,'wood')
    for(const s of sides){
      b.box(s*.586,.55,1.56,.083,.09,3.57,wood,'wood')
      b.ball(s*.733,0,.17,.082,.407,.407,coal)
      b.ball(s*.75,.088,.17,.083,.316,.316,ash)
      b.box(s*.65,0,-.97,.085,.69,.086,iron)
    }
    for(let k=0;k<3;k++){
      b.box(0,.855+.39*k,0,1.16,.363,1.24,dyes[k+1])
      for(let v=0;v<2;v++)b.box(0,.911+.39*k+v*.15,0,1.21,.041,1.26,coal)
    }
  })
}
export function kawran(b){
  deliveryTruck(b)
  loadingYard(b)
  b.box(0,-.1,0,47.95,.171,40.91,0x84705c,'plaster')
  for(const s of sides){
    for(let i=0;i<5;i++){
      const z=11-i*6.61
      b.with(s*11.23,0,z,-s*pi/2,()=>{
        b.solid(0,0,-5,6.64,4.71,4.02,i%2?0x685646:0x999082,'brick')
        b.box(0,.11,-2.91,6.43,3.23,.118,0x40352b,'wood')
        for(let j=0;j<13;j++){
          const x=j*.51-3.38
          panel(b,[x,4.8,-5.3],[x+.523,4.8,-5.3],[x+.523,3.2,6.3],[x,3.2,6.3],j%2?0x939089:0x858482)
        }
        b.beam(-3.29,3.19,6.26,-3.29,4.79,-5.31,.079,brown)
        b.cyl(-3.29,0,5.53,.071,3.41,brown,.071,8,'wood')
        b.sign(0,2.13,-2.794,5.31,.931,['তাজা সবজি','মায়ের দোয়া আড়ত','আলু পেঁয়াজ','শাহী মশলা','ফলের আড়ত'][i],dyes[i],chalk)
        for(let j=0;j<2;j++){
          if(s<0&&i===4&&j===1)b.solid(1.4,0,4.97,2.53,.76,1.73,brown,'wood')
          else produce(b,-1.38+j*2.78,4.97,i+j)
        }
        grainSacks(b,i,s<0&&i===4?-.91:1.49)
        b.person(s<0&&i===4?-1.67:1.52,2.54)
        b.box(-.04,3.33,3.17,1.13,.089,.18,light,'light')
      })
    }
    b.tree(s*19.93,13.48,13)
    b.solid(s*18.7,0,-3,8.34,3.66,32,0x776254,'brick')
    for(let i=0;i<3;i++)wire(b,s*5.82,3.55+.16*i,14,s*5.82,4.14+.28*i,-18.73,.37)
  }
  for(const s of sides)b.cyl(5.75*s,0,10.65,.106,4.68,iron,.106,8)
  b.sign(0,3.29,10.72,10.95,1.26,'কারওয়ান বাজার  •  কাঁচা বাজার',green,chalk)
  b.box(0,3.19,10.65,11.64,1.42,.14,coal)
  handcart(b,-3.1,9.5,.356)
  handcart(b,2.88,-6,-.25)
  crowd(b,[[4,9,1.2],[-4,14,-1.2],[2.2,3.54,1],[-1.8,-5,1.73]])
}
export function farmgate(b){
  b.box(0,-.08,0,47.9,.153,47.9,0x9d998f,'stone')
  // Ananda's distinctive three framed displays are fictional film posters.
  b.solid(0,4.42,-8.4,36,12.1,29.24,0xf0e8d7)
  b.solid(0,0,-22.48,35.9,4.53,.64,iron)
  b.box(0,16.48,-8.48,36.74,.28,29.64,ash)
  b.box(0,0,-10.61,22,.08,22.72,0x5e2f36,'plain')
  b.box(0,.57,-21.98,18.24,3.79,.23,coal)
  b.sign(0,.85,-21.81,16.88,3.14,'ঢাকা ১২১২',0x302534,orange)
  b.box(0,7.21,6.46,27.47,6.66,.6,0x615960)
  b.box(0,7,6.45,28,.21,.91,ash)
  b.box(0,13.85,6.47,28.24,.27,1.31,ash)
  for(const [i,title] of ['মধ্যরাত','ঢাকা ১২১২','বৃষ্টির দিনে'].entries()){
    const x=8.94*(i-1),col=[blue,coal,green][i]
    b.box(x,7.48,6.85,8.72,6.16,.27,col)
    b.sign(x,8.13,7.015,8.42,1.71,title,col,i===1?orange:chalk)
    for(let j=0;j<16;j++){
      const h=.62+1.87*Math.abs(Math.cos(j*5.16+i*4.64))
      b.box(x-3.93+j*.526,10.13,7.03,.482,h,.028,i===1?0x975435:0x386165)
      for(let k=0;k<3;k++)b.box(x-3.91+j*.526,10.27+h*k*.33,7.049,.23,.08,.018,0xcdb984,'light')
    }
    b.ball(x+1.59,11.51,7,1.02,1.02,.051,i===0?cream:0xe4824b)
  }
  b.box(0,16.74,4.94,9,1.88,.13,cream)
  b.sign(0,16.74,5.019,8.83,1.87,'আনন্দ',cream,rose)
  b.sign(0,5.1,6.55,8.6,1.47,'আনন্দ সিনেমা',cream,rose)
  b.box(0,4.15,7.79,33.76,.44,4.95,ash)
  b.box(0,4.36,10.23,33.83,.31,.24,rose)
  b.sign(0,3.53,10.32,6.1,.67,'প্রবেশপথ',rose,chalk)
  for(const s of sides){
    b.solid(s*16.43,0,-8.4,3.14,4.51,29.2,ash)
    b.solid(s*9.36,0,5.33,13.29,4.41,1.81,cream)
    for(let j=0;j<4;j++){
      const x=s*(4.45+j*3.48)
      b.solid(x,.08,6.92,2.54,1.04,1.33,ash,'tile')
      b.box(x,1.12,6.49,2.32,1.95,.46,coal)
      for(let k=0;k<9;k++)b.box(x+.23*(k-4),1.12,6.79,.043,1.92,.07,brass)
      b.sign(x,2.47,6.91,2.31,.56,j<2?'টিকিট':'অগ্রিম',green,chalk)
      b.solid(x+s*1.49,0,9.75,.31,4.16,.32,ash)
      b.box(x,4.01,8.24,1.84,.12,.32,light,'light')
    }
    for(let j=0;j<6;j++)for(let k=0;k<3;k++)b.with(s*(3.47+3.23*k),0,-.72-j*2.87,pi,()=>bench(b,0,0,0xad3f41))
    for(let j=0;j<6;j++){
      b.box(s*14.65,.22,-1.87-j*3.72,.43,3.84,3.78,0x6f333f,'plain')
      b.box(s*14.29,2.21,-1.87-j*3.72,.17,1.03,.32,orange,'light')
    }
    b.tree(s*18.36,12.72,10.14)
    wire(b,-20,5+s*.3,13,20,6.7+s*.71,13,.86)
  }
  for(const p of [-5,3,11])b.box(p,.082,20.3,5.72,.012,.128,cream)
  crowd(b,[[-5,9.2,pi],[4.9,9,pi],[5.21,10.86,3.3],[-2,12,.83],[8,13.22,1.92],[-8.6,14.12,.5],[2.36,4.21,-1.8],[-5,2.12,.8],[1,-7.92,pi]])
}
function tower(b,w,d,h,n,tint,trim){
  const step=h/n
  b.solid(0,0,0,w,h,d,tint,'glass')
  for(let j=0;j<=n;j++){
    b.box(0,step*j-.23,0,w+.28,.35,d+.34,trim,'metal')
    if(j<n){
      for(let k=0;k<6;k++){
        const x=w*(k-2.5)/6
        b.box(x,j*step+.36,d*.5+.09,w/6-.12,step-.81,.23,(j+k*3)%5===1?0x849c96:tint,'glass')
      }
    }
  }
  for(let i=0;i<13;i++)b.box(w*(i/12-.5),0,d*.5+.22,.096,h,.16,iron,'metal')
  for(const s of sides)for(let j=0;j<8;j++)b.box(s*(w*.5+.06),0,d*(j/8-.5),.18,h,.18,trim,'metal')
  b.box(0,h,0,w*.67,3.8,d*.68,stone)
  for(let j=0;j<4;j++)b.box(w*(-.27+.18*j),h+3.74,0,1.84,2.7,3.64,iron)
  b.cyl(0,h+3.64,0,.14,7,iron,.05,8)
  b.ball(0,h+10.61,0,.196,.21,.196,rose)
}
export function gulshan(b){
  b.box(0,-.09,0,71.9,.17,81.92,0xc9bdb0,'tile')
  lakeSky(b)
  b.with(0,16.31,-17,0,()=>tower(b,31.56,41,56.71,14,0x558699,iron))
  b.solid(0,0,-35.68,31.55,8.22,3.64,0x76766f)
  b.box(0,0,-13,31.63,.092,33.01,0xe2ddce,'tile')
  // From the lobby climb the right hand stair to a terrace overlooking the avenue.
  b.box(0,4.29,-20.29,31.39,.26,27.4,ash,'tile')
  b.floor(0,4.55,-20.29,31.39,27.4)
  b.stairs(11.77,0,-2.67,4.1,4.55,7.92,ash)
  b.solid(0,0,-20.45,8.2,3.4,1.3,brown,'wood')
  b.sign(0,1.4,-19.76,7.64,1.22,'LAKE & SKY',brown,cream)
  b.solid(0,0,-14.31,9.7,1.16,1.74,0x836953,'wood')
  b.box(0,1.14,-14.31,9.96,.16,1.86,stone,'tile')
  b.box(0,7.33,5.93,28.2,.57,10.13,ash,'metal')
  b.box(0,7.71,10.96,28.42,.29,.27,brass,'metal')
  b.sign(0,5.58,11.09,12.94,1.8,'L A K E   &   S K Y',coal,light)
  for(const s of sides){
    b.with(s*26.46,0,-15,-s*.167,()=>tower(b,14.11,39.35,s===1?42.23:58.72,s===1?11:15,s===1?0x3f5461:0x538885,s===1?ash:0x826952))
    b.solid(s*15.63,0,-15,.33,8.22,37,0xb3a08b,'tile')
    b.solid(s*9.98,0,3.56,11.36,7.72,.23,0x446976,'darkglass')
    for(let k=0;k<6;k++)b.box(s*(4.45+2.12*k),0,3.76,.115,7.67,.21,brass,'metal')
    for(let k=0;k<2;k++){
      b.solid(s*10.83,0,5.14+4.74*k,.46,7.68,.48,iron,'metal')
      b.box(s*10.83,.38,5.14+4.74*k,.58,.139,.62,brass,'metal')
      b.box(s*7.93,7.21,4.99+4.73*k,2.71,.126,.156,light,'light')
    }
    for(let k=0;k<3;k++){
      const x=s*(16.28+6.93*k)
      bed(b,x,14.91,6.87,11.68)
      b.tree(x,14.91,8.58+1.48*k)
      b.tree(x,32.65,9.33)
      bench(b,x,21.77,iron)
    }
    for(let k=0;k<7;k++){
      b.cyl(s*(4.82+1.26*k),0,16.5,.079,.79,iron,.079,8,'metal')
      b.box(s*(4.87+1.26*k),.094,25.14,.674,.013,6.6,cream)
    }
    for(let k=0;k<4;k++){
      b.box(s*7.56,3.09,-9.18-6.65*k,10.7,.76,.32,brass,'metal')
      b.box(s*7.56,3.84,-9.18-6.65*k,10.7,.135,.32,light,'light')
    }
    b.solid(s*11.24,4.55,-15,5.5,.72,2.33,0x746155,'wood')
    bench(b,s*10.29,-11.5,coal)
  }
  b.box(0,.085,25.28,71.89,.007,8.5,0x6d6f6f,'plaster')
  for(let j=-5;j<=5;j++)b.box(j*6,.094,25.29,2.42,.006,.092,cream)
  b.solid(-2.95,4.55,-6.75,25.54,1.14,.094,glass,'glass')
  b.box(-3,5.67,-6.75,25.56,.065,.13,brass,'metal')
  b.sign(0,4.66,-6.65,7.3,.83,'SKY LOUNGE',coal,cream)
  flag(b,-12.88,13.85)
  crowd(b,[[-6,31,1.19],[6,17,2.55],[-2.41,10,2.2],[-11,18,1.33],[8.22,12,1.7],[1,-5,pi],[2,-16,0],[-7.78,-18.6,1.44],[19,27,.61]])
  b.person(4,-9,.6,4.55)
}
