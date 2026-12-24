// Newer campuses in Tejgaon, Turag and Uttara. Adapted to walkable road
// blocks, using construction details and courtyard layouts as visual cues.
import {bench,wing,garden,rail,column,pave,people,half,
  stone,ivory,iron,ink,teak,gold,clay} from './uni-court.js'
const sides=[-1,1]
const concrete=0xdad6c9,white=0xe2e0d8,navy=0x163455,orange=0xe47b32

function podium(b,x,z,w,d,y){
  b.solid(x,0,z,w,y,d,concrete,'stone')
  b.floor(x,y,z,w,d)
}
function strip(b,x,y,z,w,n=4){
  b.box(x,y,z,w,.22,.52,concrete,'stone')
  b.box(x,y+.22,z,w,.37,.46,0x406c32,'grass')
  for(let i=0;i<n;i++)b.ball(x+w*((i+.5)/n-.5),y+.43,z,w/(n*1.9),.36,.43,i%2?0x698443:0x41714a)
}

// The Southeast University campus by Cubeinside is organised around a
// daylit vertical void. The street screen opens into this brick atrium.
export function southeast(b){
  pave(b,78,90,0xb9b2a6)
  const screen=0xe1dfce,depth=16,facade=17
  for(const side of sides){
    wing(b,side*26.3,-6,16.3,45,9,'brick')
    b.solid(side*21.64,0,9,25.28,6.07,depth,clay,'brick')
    b.box(side*21.64,1,17.14,23.18,3.8,.3,0x344748,'darkglass')
    for(let i=-5;i<=5;i++)b.box(side*21.64+2.07*i,.84,17.35,.24,4.2,.62,clay,'brick')
    b.box(side*21.64,4.98,17.51,25.58,.44,1.15,concrete,'stone')
    garden(b,side*26.5,29.21,14.28,18,2)
    bench(b,side*17.48,29,half)
    b.box(side*9.01,.04,26,.27,.034,32,teak,'tile')
    for(let i=0;i<5;i++)column(b,side*15.4,-23+5.6*i,31.96,.43)
    for(let i=0;i<7;i++){
      const y=5.4+3.77*i
      b.box(side*16.72,y-.41,-12,4.66,.41,29.6,concrete,'stone')
      b.box(side*14.49,y,-12,.18,.64,29.55,clay,'brick')
      b.box(side*14.5,y+1.01,-12,.08,.084,29.51,iron,'metal')
      if((i+side)%2)strip(b,side*10,y,-26,12,7)
    }
  }
  wing(b,0,-33,65,15.8,9,'brick')
  b.solid(0,6,facade-depth*.5,68.8,26.44,depth,0x424f54,'darkglass')
  // Deep white fins leave small square shadows on a dark glazed backing.
  for(let j=0;j<=14;j++)b.box(0,6+j*1.86,17.36,69.41,.58,1.37,screen,'stone')
  for(let j=-18;j<=18;j++)b.box(j*1.895,6,17.46,.57,26.55,1.28,screen,'stone')
  for(let j=-9;j<=9;j++)b.box(j*3.81,6,17.09,.093,26.41,.16,iron,'metal')
  b.box(0,32.59,8.95,69.45,.5,18.4,screen,'stone')
  b.box(0,5.71,18.3,24.64,.46,6.63,screen,'stone')
  b.box(0,4.01,20.72,17.25,1.74,.22,navy,'metal')
  b.sign(0,4.12,20.86,17.04,1.51,'SOUTHEAST UNIVERSITY',navy,ivory)
  b.sign(0,7.08,18.28,9.47,3.49,'SEU',navy,gold)
  b.sign(0,4.25,3.04,12.9,1.04,'সাউথইস্ট ইউনিভার্সিটি',0x823b27,ivory)
  b.box(0,4.18,2.93,13.18,1.84,.124,concrete,'stone')
  for(const x of [-7.5,7.5]){
    column(b,x,3.2,6)
    column(b,x,15.24,6)
  }
  // A broad stair leads into a gallery overlooking the student forum.
  podium(b,0,-12.47,20.8,8.94,5.4)
  b.stairs(0,0,-1,12.6,5.4,14,stone)
  for(const s of sides){
    b.beam(s*6.2,.95,6,s*6.2,6.35,-8,.069,teak)
    for(let j=0;j<=14;j++){
      const y=j*5.4/14
      b.box(s*6.2,y,6-j,.075,1,.075,iron,'metal')
      b.block(s*6.2,y,6-j,.1,1.18,1.01)
    }
    rail(b,s*10.18,5.4,-12.5,8.8,half)
    rail(b,s*8.24,5.4,-8.1,4.16)
    garden(b,s*10.91,-2,4.18,8)
    bench(b,s*8,-1,half)
    b.with(0,5.4,0,0,()=>bench(b,s*7.58,-11.76,half))
  }
  rail(b,0,5.4,-16.75,20.58)
  b.sign(0,8.12,-24.64,13.9,1.44,'STUDENT FORUM',navy,ivory)
  for(let i=0;i<3;i++){
    const a=-.28+i*.26
    b.with(0,13+i*7.4,-12+2*i,a,()=>{
      b.box(0,0,0,32,.6,3.77,concrete,'stone')
      for(const s of sides){
        b.box(0,.56,1.78*s,32,.89,.18,clay,'brick')
        b.box(0,1.55,1.78*s,32,.092,.094,iron,'metal')
      }
    })
  }
  people(b,[[-6.14,30.51,1],[-4.62,30.38,-1],[10.32,25.48,.23],[8.7,25.12,1],
    [3.97,10.64,.2],[-9.34,-17.6,.5],[4.76,-13.4,.62,5.4],[2.16,-12.2,-2.2,5.4]])
}

function fabric(b,x,z,tone,pattern){
  // Draped textile samples on brass rails in the open exhibition lobby.
  for(const s of sides)b.cyl(x+1.28*s,.08,z,.046,2.71,0xaa925a)
  b.box(x,2.74,z,2.76,.089,.088,0xc7a556,'metal')
  b.box(x,.1,z,2.86,.11,.72,teak,'wood')
  for(let i=-7;i<=7;i++){
    const px=x+i*.155,pz=z+Math.sin(i*1.88)*.052
    b.box(px,.45,pz,.158,2.3,.073,i%2?tone:pattern)
    for(const y of [.54,.64,.79,2.53])b.box(px,y,pz+.041,.157,.045,.01,gold)
  }
  b.block(x,0,z,2.65,2.77,.55)
}

// Nishatnagar. The central glass wall is bracketed by patterned pylons
// and the amber entrance canopy opens onto a small textile exhibition.
export function buft(b){
  pave(b,93,67,0xd0b58e)
  for(const s of sides){
    wing(b,s*27,-13.6,28,31,8,'frame')
    b.box(s*29,1.31,2.04,21.92,26.18,1.2,0x397996,'glass')
    for(let i=0;i<8;i++){
      b.box(s*29,3.49*i+.76,2.78,22.41,.57,.37,stone,'stone')
      b.box(s*29,3.49*i+1.66,2.69,22.41,.094,.23,iron,'metal')
    }
    for(let j=-5;j<=5;j++)b.box(s*29+j*2.07,.8,2.74,.18,27.81,.16,ivory,'metal')
    // Glazed side light and textile-inspired stone screen.
    const x=s*14.64
    b.solid(x,0,2.43,6.04,33,4.62,0xb59976,'stone')
    b.box(x,.88,4.84,4.74,31.27,.33,0x79634c,'stone')
    for(let j=0;j<12;j++)for(const side of sides){
      const y=1.4+j*2.48,u=x+1.96*side
      b.beam(u,y,5.08,x,y+1.14,5.08,.136,0xe8cba4)
      b.beam(x,y+1.14,5.08,u,y+2.32,5.08,.136,0xe8cba4)
    }
    garden(b,s*27.6,20.85,26.4,17.58,3)
    for(let j=0;j<3;j++){
      strip(b,s*27.67,0,13.26+j*7.3,25.76,14)
      bench(b,s*12.38,17.14+j*4,half)
    }
    column(b,s*8,7.1,5.1,.36)
    column(b,s*8,-1.5,5.1,.36)
    b.solid(s*10.9,0,-5,1.22,5.28,11.45,iron,'metal')
    b.box(s*5.13,.049,19.31,.096,.016,25,orange,'tile')
    fabric(b,s*5.5,-3.7,s>0?0x1f5e6d:0xb44843,s>0?0x418091:0xaf2b3d)
    fabric(b,s*2.37,-5.42,s<0?0xd87032:0x644b83,s<0?0xe69444:0x725389)
  }
  b.solid(0,0,-18.06,26.22,5.32,20.1,stone,'stone')
  b.solid(0,5.17,-12.8,26.22,26.83,30.63,0x3a7490,'glass')
  for(let i=-6;i<=6;i++)b.box(i*1.88,5.23,2.61,.147,26.72,.2,iron,'metal')
  for(let j=0;j<13;j++)b.box(0,5.26+j*2.16,2.67,23.32,.177,.21,0x8c9997,'metal')
  b.box(0,5.14,4.81,21.19,.45,6.34,iron,'metal')
  b.box(0,5.29,8.08,21.5,.62,.57,orange,'metal')
  for(const side of sides){
    for(const x of [2.5,5.36,8.16]){
      b.box(side*x,5.02,-.05,.22,.146,14.51,iron,'metal')
      b.box(side*x,4.94,-.05,.134,.085,14.03,0xeddda6,'light')
    }
    for(let i=0;i<5;i++){
      const z=-6.8+i*1.32
      b.box(side*10.22,0,z,.24,5.1,.27,teak,'wood')
      b.box(side*10.16,1.08,z+.61,.19,2.66,.86,i%2?navy:orange,'plain')
    }
  }
  b.box(0,5.13,7.72,19.52,.11,.34,0xffca7a,'light')
  b.sign(0,6.69,2.82,19.42,1.52,'BGMEA UNIVERSITY OF FASHION & TECHNOLOGY',navy,white)
  b.sign(0,14.76,2.82,8.15,3.16,'BUFT',navy,white)
  b.sign(0,3.37,-7.93,10.74,1.14,'বস্ত্র প্রদর্শনী  •  TEXTILES',navy,gold)
  people(b,[[-5,24,1],[-3.4,24,-1],[6,16,1],[8,16,-1],[2.7,7,.83],[1.23,-2,.41],[-4,1,.63],[-9.31,-4,-.7]])
}

function frontGlass(b,x,z,w,h,tint=0x326482){
  b.box(x,0,z,w,h,.49,tint,'glass')
  const n=Math.ceil(w/2)
  for(let i=0;i<=n;i++)b.box(x+w*(i/n-.5),0,z+.31,.097,h,.156,iron,'metal')
  for(let i=0;i<h;i+=1.8)b.box(x,i,z+.32,w,.097,.145,i%3.6<.1?white:iron,'metal')
}
function court(b,w,d,h){
  const z=7-d*.5
  podium(b,0,z,w,d,h)
  b.stairs(0,0,7+h*1.6,w,h,h*3.2,stone)
  for(const side of sides){
    rail(b,side*(w*.5-.12),h,z,d,half)
    const x=side*(w*.5-.12)
    b.beam(x,.95,7+h*3.2,x,h+.95,7,.064,teak)
    const n=Math.ceil(h*3.2)
    for(let j=0;j<=n;j++){
      b.box(x,h*j/n,7+h*3.2*(1-j/n),.08,1,.08,iron,'metal')
      b.block(x,h*j/n,7+h*3.2*(1-j/n),.1,1.38,1.1)
    }
  }
  rail(b,0,h,7-d+.1,w)
}

export function uttara(b){
  pave(b,76,60,0xc3b6a5)
  wing(b,0,-15,63,22,11,'glass')
  for(const side of sides){
    wing(b,side*22,-1.67,16.74,11.32,10,'frame')
    frontGlass(b,side*22,4.64,15.16,35.94,0x356c86)
    for(let i=-2;i<=2;i++)b.box(side*22+i*3.66,0,5.25,.56,36.6,1.19,white,'stone')
    garden(b,side*26,17.4,15.1,12.6,2)
    bench(b,side*16,16,half)
    for(const x of [6.17,10]){
      column(b,side*x,6,9.1,.55)
    }
    strip(b,side*21.86,0,7.71,16,10)
  }
  court(b,23,10,1.61)
  frontGlass(b,0,-3.38,26.1,39.3)
  b.box(0,5.72,2.26,24.36,.55,11.9,concrete,'stone')
  b.sign(0,6.36,8.14,16.47,1.7,'UTTARA UNIVERSITY',navy,ivory)
  b.sign(0,2.87,-2.97,8.28,1.21,'উত্তরা ইউনিভার্সিটি',navy,gold)
  b.box(0,6.28,7.99,16.62,1.92,.235,navy,'metal')
  people(b,[[-6,16,1],[-4,16,-1],[5.4,19,1.12],[15,21,.45],[3.8,2,.4,1.61],[-4,3,2.1,1.61]])
}
export function worldUniversity(b){
  pave(b,76,67,0xcba481)
  wing(b,0,-23,54,15,9,'frame')
  for(const side of sides){
    wing(b,side*24,-5.25,18,36.5,10,'frame')
    frontGlass(b,side*24,13.68,16.9,35.89)
    for(let i=0;i<10;i++){
      const h=i*3.6
      b.box(side*24,h+.02,14.18,18.05,.45,.72,white,'stone')
      if(i%2===+(side===1))strip(b,side*24,h+.44,14.4,15,8)
      strip(b,side*24,h+.48,14.4,8,6)
      b.box(side*24-6,h-.01,14.43,.36,3.61,.75,white,'stone')
    }
    garden(b,side*25,25,17.31,9.76,2)
  }
  // Grand staircase over the auditorium leads up to a shaded roof square.
  court(b,25,19,5.38)
  b.sign(0,9.02,-14.71,24.65,1.51,'WORLD UNIVERSITY OF BANGLADESH',ink,ivory)
  b.with(0,5.38,0,0,()=>{
    for(const s of sides){
      for(const x of [3.45,10.37])column(b,s*x,-6.09,3.96,.23)
      column(b,s*10.37,4.18,3.96,.23)
      bench(b,s*6.94,-5.88)
      strip(b,s*8.12,0,4.14,4.97)
    }
    for(let i=-8;i<=8;i++)b.box(i*1.4,3.96,-.95,.23,.38,11.3,teak,'wood')
    for(const z of [-6.09,4.18])b.box(0,3.84,z,22.86,.32,.25,iron,'metal')
    b.sign(0,3.36,4.36,7.32,1,'WUB   •   উত্তরা',navy,ivory)
  })
  people(b,[[7,29,-1],[9,29,1],[-12,28,.22],[-3,-.78,1,5.38],[-1.45,-.79,-1,5.38],[8,1,.37,5.38]])
}
export function northern(b){
  pave(b,75,64,0xcaa483)
  wing(b,0,-18,60,20.67,8,'brick')
  for(const side of sides){
    wing(b,side*23.84,2,16.3,20.38,9,'glass')
    frontGlass(b,side*23.84,12.51,15.82,32.3,0x4288a9)
    for(let i=-2;i<=2;i++)b.box(side*23.84+i*3.91,0,13.14,.47,32.61,.68,white,'stone')
    garden(b,side*24,22.58,17.72,11.27,2)
    for(const z of [-2.27,5.12,12.63])column(b,side*10.17,z,5.13,.34)
    bench(b,side*8.73,7,half)
    strip(b,side*8.6,0,15.64,6)
    b.box(side*11,4.89,2.84,7.27,.34,22.22,white,'stone')
    for(let i=0;i<8;i++)b.box(side*11.81+i*.14,5.2,-7.21,.072,23,.77,concrete,'stone')
  }
  b.box(0,4.86,13.79,29.28,.48,2.74,white,'stone')
  b.sign(0,5.34,14.57,23.85,1.69,'NORTHERN UNIVERSITY BANGLADESH',navy,ivory)
  b.sign(0,3.74,-7.11,15,1.75,'নর্দান ইউনিভার্সিটি বাংলাদেশ',navy,gold)
  b.box(0,5.34,14.43,24,1.77,.19,navy,'metal')
  people(b,[[-4.5,24,.72],[-2.8,24,-1],[9.4,23,.64],[3.77,10,.31],[-6.8,-.3,1],[-5.4,0,-1],[4,-3,.3]])
}
export function dhakaInternational(b){
  pave(b,97,78,0xbfa687)
  wing(b,0,-27.25,82,17,7,'veranda')
  for(const s of sides){
    wing(b,s*31,-4,25,27,7,s===1?'frame':'brick')
    const x=s*31
    frontGlass(b,x,10.12,23.98,25.11,s===1?0x516c79:0x3b444a)
    if(s===1){
      for(let i=-4;i<=4;i++)b.box(x+i*2.96,.07,10.79,.61,25.4,.86,white,'stone')
      for(let j=0;j<=7;j++)b.box(x,3.6*j,10.77,25.41,.5,1.12,white,'stone')
    }else{
      for(let i=-4;i<=4;i++)b.box(x+i*2.96,0,10.87,1.17,25.4,1.26,clay,'brick')
      for(let j=0;j<26;j++)b.box(x,j*.96,10.69,24,.09,.21,teak,'wood')
    }
    garden(b,s*31,24.23,19.82,17.12,3)
    garden(b,s*9.87,-.37,8.26,23.22,2)
    for(let i=0;i<4;i++)bench(b,s*4.38,-7.5+i*5,half)
    b.box(s*14,0,15,.37,.86,.37,stone,'stone')
    b.cyl(s*14,.86,15,.068,11,iron)
    b.box(s*14+1.85,9.52,15,3.68,2.16,.065,0x06614c,'plain')
    b.ball(s*14+1.58,9.89,15.028,.679,.679,.043,0xe83443)
  }
  b.box(0,4.92,10,37.74,.36,2.91,ivory,'stone')
  b.box(0,5.28,10,26,2,.48,navy,'metal')
  b.sign(0,5.39,10.28,25,1.82,'DHAKA INTERNATIONAL UNIVERSITY',navy,ivory)
  b.sign(0,4.48,-17.14,19,1.84,'ঢাকা ইন্টারন্যাশনাল ইউনিভার্সিটি',ink,ivory)
  for(const x of [-16.6,-4.9,4.9,16.6])column(b,x,10,5.25,.47)
  people(b,[[5,25,.43],[-4.51,19,1],[-2.88,19,-1],[16,18,.37],[0,-5,1],[1.86,-5,-1],[6.85,-14,.2]])
}
