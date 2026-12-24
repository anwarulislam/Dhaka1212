// Bespoke public spaces based on campus photographs and architect references.
// These are explorable interpretations rather than campus floor plans.
import {bench,wing,garden,rail,column,lawnField,pave,people,half,
  stone,ivory,iron,ink,teak,gold,clay} from './uni-court.js'

function disc(b,x,y,z,r,h,color,tex='tile'){
  b.cyl(x,y,z,r,h,color,r,48,tex)
}
function podium(b,x,z,w,h,d){
  b.solid(x,0,z,w,h,d,stone,'stone')
  b.floor(x,h,z,w,d)
}
function planter(b,x,y,z,w){
  b.box(x,y,z,w,.56,.9,stone,'stone')
  b.box(x,y+.56,z,w-.16,.5,.75,0x4a7839,'grass')
  for(let i=0;i<Math.round(w*.45);i++){
    b.ball(x+Math.sin(i*17+.74)*w*.4,y+.61,z+.18,.62,.28+(1+i%4)*.06,.61,i%2?0x33663a:0x718c32)
  }
}
function bridge(b,x,y,z,w,d){
  b.box(x,y-.46,z,w,.46,d,ivory,'stone')
  b.box(x,y+3.75,z,w,.24,d+.58,ivory,'stone')
  b.floor(x,y,z,w,d)
  for(const s of [-1,1]){
    rail(b,x,y,z+s*(d/2-.09),w)
    for(let i=-w/2;i<w/2;i+=2)b.box(x+i,y,z+s*(d/2-.1),.12,3.8,.16,iron,'metal')
    b.box(x,y+.11,z+s*(d/2-.11),w,.82,.12,0x5e828c,'glass')
    b.box(x,y+2.42,z+s*(d/2-.11),w,1.32,.12,0x6e8894,'glass')
  }
}
function poster(b,x,y,z,w,name,accent=ink){
  b.box(x,y,z,w,.14,.14,iron,'metal')
  b.sign(x,y-.98,z+.08,w,.98,name,accent,ivory)
}

function campusPole(b,x,z,label,c=ink){
  b.cyl(x,0,z,.2,.72,0x343534)
  b.cyl(x,.67,z,.072,4.1,iron)
  b.box(x,4.8,z,.68,.13,.56,iron,'metal')
  b.box(x,4.68,z,.54,.11,.38,0xffe0a4,'light')
  b.box(x+.62,4.4,z,1.43,.056,.06,iron,'metal')
  b.box(x+.62,2.1,z,1.43,.056,.06,iron,'metal')
  b.sign(x+.74,2.1,z,1.12,2.34,label,c,ivory)
  b.block(x,0,z,.32,4.8,.32)
}

// Bashundhara. Twin gallery wings, elevated crossover, circular inlaid court.
export function northSouth(b){
  pave(b,198,126,0xd2c5ab)
  for(const s of [-1,1]){
    campusPole(b,s*7.75,39,'NSU',s>0?ink:0x982b18)
    campusPole(b,s*7.75,30,'SPRING',ink)
    planter(b,13*s,0,27,6)
    planter(b,13*s,0,49,6)
    b.box(s*6.6,.039,43,.64,.01,38,0x977152,'tile')
  }
  wing(b,0,-42,110,31,9,'nsu')
  wing(b,73,-26,34,62,7,'nsu')
  wing(b,-73,-29,34,57,7,'nsu')
  for(const s of [-1,1]){
    wing(b,s*43,7,22,63,8,'nsu',5.45)
    b.solid(s*46,0,7,15,5.46,63,0xc7a575,'brick')
    b.box(s*43,5.12,7,23.5,.38,63.8,ivory,'stone')
    for(let k=-3;k<=3;k++)column(b,s*32,7+k*9.75,5.43,.69)
    wing(b,s*47,45,46,13,5,'nsu')
    garden(b,s*76,26,35,35,4)
    garden(b,s*16.5,43,12,28,3)
    bench(b,s*9.42,37,-s*half)
    bench(b,s*9.42,47,-s*half)
    b.sign(s*30.25,6.55,19,4.6,7.2,s===1?'SAC\nSOUTH':'NAC\nNORTH',s===1?ink:0x934437,ivory,-s*half)
    for(let k=0;k<4;k++){
      planter(b,s*30.85,6.9+k*3.6,23,1.45)
      b.sign(s*30.8,7.3+k*3.6,22,3.75,1.8,k===0?'OPEN DAY':'NSU',k%2?ink:0xbb6725,ivory)
    }
  }
  // Elevated library terrace. Both stair flights and the span are traversable.
  for(const s of [-1,1]){
    podium(b,22*s,-15,14,5.25,19)
    b.stairs(22*s,0,1.5,10,5.25,14,0xd6c5a5)
    for(const e of [-1,1]){
      const x=22*s+e*5.05
      b.beam(x,6.28,-5.5,x,1.03,8.5,.076,iron)
      for(let i=0;i<8;i++)b.box(x,5.25-i*.75,-5.5+2*i,.095,1.06,.095,iron,'metal')
    }
    rail(b,22*s,5.25,-24,14)
    rail(b,28.8*s,5.25,-15,18,half)
    for(const j of [-20.65,-8.65])rail(b,15.25*s,5.25,j,5.65,half)
  }
  bridge(b,0,5.25,-14.65,30,6.4)
  b.sign(0,4.87,-11.37,15.5,1.26,'NORTH SOUTH UNIVERSITY',ink,gold)
  b.sign(0,1.1,-24.65,11.6,1.6,'নর্থ সাউথ বিশ্ববিদ্যালয়',ink,ivory)
  // Terracotta and stone mosaic in the central plaza.
  const tints=[ink,0xe7d9b4,0x91552e,0xe7d9b4,0xb99066,0xe8d5b2,ink,0xd2aa6f]
  for(const [k,r] of [13.25,13.01,12.36,11.86,11.02,10.4,5.6,4.85].entries())
    disc(b,0,.039+k*.008,10,r,.01,tints[k])
  for(let k=0;k<40;k++){
    const a=k*Math.PI/20
    b.box(Math.sin(a)*7.95,.092,10+Math.cos(a)*7.95,.21,.01,4.58,0xa1714a,'tile',a)
  }
  for(const s of [1,-1])for(const p of [-1,1]){
    const x=s*22,z=p*8+22
    garden(b,x,z,8,6,1)
    bench(b,x,z+3.56)
    bench(b,x,z-3.56)
  }
  for(let k=-3;k<=3;k++)column(b,k*3.5,-22.4,5,.5)
  disc(b,0,5,-23,11,1,0xc4a274)
  disc(b,0,6,-23,10.8,1.2,0xd3b98a)
  disc(b,0,7.2,-23,10.98,.22,ivory)
  b.sign(0,13.16,-24.91,18.6,2.14,'NSU  •  CENTRAL LIBRARY',0x31383c,ivory)
  people(b,[[-5,35,1],[-3.7,35,-1],[7,23,2],[-10,19,.54],[-2,7,1],[.2,8,-1],
    [13,12,1.8],[-13,-8,.5],[4,-14,1.6,5.25],[-3,-15,0,5.25],[25,-11,.32,5.25],[6,39,2.6],[-21,32,-2]])
}

// WOHA's Merul Badda vertical campus. A planted undercroft with a social
// staircase, a central void, nine shaded academic decks and a roof garden.
export function brac(b){
  pave(b,142,160,0xb4b6ab)
  for(const side of [-1,1]){
    for(const z of [-43,-12,19]){
      for(const q of [15,41,59]){
        const x=side*q
        column(b,x,z,18.6,1.08)
        for(const t of [-1,1])b.beam(x,8.3,z,x+t*5.8,18,z,.56,ivory)
      }
    }
    b.solid(side*42,0,-20,23,18.5,40,0x939487,'stone')
    b.box(side*42,2,1,24,10,.36,0x3a5355,'glass')
    for(let i=0;i<=12;i++)b.box(side*42-12+i*2,1.2,1.38,.15,11.4,.42,teak,'wood')
    garden(b,side*42,44,43,48,6)
    garden(b,side*10.7,51,6.6,43,4)
    for(let i=0;i<4;i++)bench(b,side*6.3,34+i*11,-side*half)
    // Deep exterior brise-soleil and alternating planted ledges.
    wing(b,side*38,-12,51,71,9,'glass',18.2)
    for(let level=0;level<9;level++){
      const y=18.2+level*3.6
      b.box(side*38,y,25.68,52.6,.38,5.5,0xbcc4b7,'stone')
      if(level%3===0)for(let s=0;s<4;s++)
        planter(b,side*(18+13*s),y+.36,28.14,10.8)
    }
    for(let i=0;i<=29;i++){
      const x=side*(12.3+i*1.78)
      b.box(x,18.5,26.02,.235,32.45,2.82,0xbcc6bc,'metal',-.31)
      if(i%7===1||i%7===2){
        const h=9+(i*13)%21
        b.box(x,51-h,28.82,1.81,h,.68,0x56763e,'grass')
        for(let j=0;j<h/2;j++)b.ball(x+.33*Math.cos(j),50-j*2,29.1,.95,1.18,.59,j%2?0x6e9639:0x527e46)
      }
    }
    for(let k=-4;k<=4;k++)b.box(side*64.6,18.2,k*8-12,1.56,32.4,.38,ivory,'stone')
    for(let k=0;k<9;k++)b.box(side*38,51.3,-41+k*3.56,42,.34,3.14,0x294459,'darkglass')
    for(let j=0;j<6;j++){
      const x=side*(16+j*8)
      b.cyl(x,51,21,.28,4.2,teak)
      b.ball(x,53.2,21,3.07,2.43,3.34,j%2?0x3c692c:0x598139)
    }
  }
  b.box(0,17.5,-10,129,.8,77,0x999b93,'stone')
  b.box(0,17.16,11,128,.18,32,0x9b7554,'wood')
  for(let j=0;j<17;j++)b.box(0,17.07,26-j*1.86,124,.08,.16,0xffdfa2,'light')
  wing(b,0,-32,25,29,9,'glass',18.24)
  for(const i of [0,3,6,9]){
    b.box(0,18+i*3.6,12,133,.48,34,0xc4cec6,'stone')
    planter(b,0,18.5+i*3.6,28.7,23.5)
  }
  b.sign(0,14.64,28.81,31,2.7,'BRAC UNIVERSITY',0x203a48,ivory)
  b.sign(0,12.96,28.77,14,1.66,'ব্র্যাক বিশ্ববিদ্যালয়',0x203a48,ivory)
  for(const s of [1,-1]){
    b.box(s*5.51,.043,52,.47,.013,50,iron,'stone')
    campusPole(b,s*7.4,45,'BRAC',0x812b5a)
    campusPole(b,s*7.4,31,'PARK',0x386b46)
    planter(b,s*13,0,56.85,11.5)
  }
  // The park continues past the atrium under the academic slab.
  b.box(0,.04,-61,137,.044,32,0x467874,'glass')
  for(const s of [1,-1])b.block(s*36,0,-61,65,1.3,32)
  b.box(0,.085,-61,7.2,.065,32,teak,'wood')
  podium(b,0,-26,24,4.2,21)
  b.stairs(0,0,-9.5,18,4.2,12,0xc7c1b4)
  for(const s of [-1,1]){
    rail(b,11.85*s,4.2,-26,20.9,half)
    for(let i=0;i<5;i++)planter(b,s*11.45,0,3+i*5.48,3.04)
  }
  rail(b,0,4.2,-36.36,23.9)
  poster(b,0,6.5,-35,11,'CAMPUS PARK')
  b.box(0,6.2,-35.12,12,.53,.23,iron,'metal')
  for(const s of [1,-1])b.box(s*5.8,4.2,-35,.15,2.17,.17,iron,'metal')
  people(b,[[-4,39,1],[-2.7,39,-1],[5,61,2],[3,31,1.32],[-6,21,.82],[7,14,2],
    [5,5,2],[-4,-21,.54,4.2],[-5.5,-22,1.3,4.2],[4,-30,2.7,4.2],[-17,32,-2]])
}

// AIUB's steel-latticed globe, reflected in a circular basin. Each panel is
// triangulated with its own material tint. The undercut is a walk-in arcade.
function sphereCourt(b){
  disc(b,0,.041,0,29,.11,ivory)
  disc(b,0,.151,0,28.3,.028,0x427c82,'glass')
  disc(b,0,.18,0,13,.22,stone)
  b.floor(0,.4,0,22,18)
  for(const s of [-1,1]){
    b.block(16*s,0,0,24,.8,36)
    b.block(12*s,0,19,16,.8,5)
    column(b,s*3,0,5,.77)
    b.box(3.81*s,.27,18,.23,.87,19,stone,'stone')
    b.block(3.81*s,0,18,.23,1.14,19)
    b.beam(3.81*s,1.2,8.5,3.81*s,1.2,27.5,.075,iron)
  }
  b.box(0,.06,18,7.6,.28,21,teak,'wood')
  b.floor(0,.34,18,7.6,21)
  b.solid(0,0,-6,9,7,6,iron,'darkglass')
  b.sign(0,1.5,-2.97,6,1.6,'AIUB',ink,ivory)
  const rings=17,n=28,r=17.6
  const point=(row,col)=>{
    const lat=-1.03+(half+1.03)*row/rings,lon=(col+(row%2)*.5)*Math.PI*2/n
    return [Math.sin(lon)*r*Math.cos(lat),20+r*Math.sin(lat),Math.cos(lon)*r*Math.cos(lat)]
  }
  const tint=[0x72969d,0x95b1ba,0x456b76,0x67a4b3,0x416177,0x577e83]
  for(let i=0;i<rings;i++)for(let j=0;j<n;j++){
    const p=point(i,j),q=point(i,j+1),a=point(i+1,j),r=point(i+1,j+1)
    b.tri(p,q,a,tint[(i*11+j*13)%6])
    if(i+1<rings)b.tri(a,q,r,tint[(i*5+j*7+1)%6])
    b.beam(...p,...q,.068,iron)
    b.beam(...p,...a,.067,ivory)
    if(i+1<rings)b.beam(...q,...a,.044,iron)
  }
}
export function aiub(b){
  pave(b,162,158)
  wing(b,-54,-43,23,56,6,'glass')
  wing(b,-20,-47,28,45,6,'glass')
  wing(b,35,-57,65,22,6,'glass')
  for(const [x,z,w,d] of [[-54,-43,22,55],[-20,-47,27,44],[35,-57,64,21]])
    b.box(x,24.67,z,w,.14,d,0x59977b,'metal')
  b.with(35,0,-3,0,()=>sphereCourt(b))
  lawnField(b,-37,26,70,45)
  garden(b,-37,63,68,14,6)
  garden(b,70,23,10,84,7)
  for(const s of [-1,1]){
    garden(b,35+s*16,51,15,42,3)
    bench(b,35+s*7,46,s*half)
    const x=35+s*10
    b.solid(x,0,32,7,.84,1.6,ivory,'stone')
    b.sign(x,.84,32,7,1.6,s===1?'AIUB':'কুড়াতলী',ink,gold)
  }
  people(b,[[31,37,1],[32.4,37,-1],[44,34,-2],[25,65,2.44],[36,19,.1],
    [18,38,.34],[-20,21,1],[-25,25,-1],[-45,36,.3],[26,-40,-.5]])
}

// Independent University. A red brick amphitheatre with lawn inserts and
// a circular raised stage. Central ramps rise from the entry plaza.
export function iub(b){
  pave(b,74,108,0xbd6e4c)
  wing(b,0,-38,66,23,9,'frame')
  for(const s of [1,-1]){
    wing(b,s*28,-2,12,46,9,'glass')
    wing(b,s*28,31,12,19,6,'frame')
    garden(b,s*16,38,9,23,2)
    for(let j=0;j<4;j++){
      const z=14-j*4.4,h=.55*(j+1)
      podium(b,s*13,z,15.7,h,4.44)
      b.box(s*13,h,z,15.64,.07,4.32,clay,'tile')
      b.box(s*(12+(j%2)*2),h+.07,z,7,.09,3.51,0x80ac56,'grass')
      b.box(s*13,h-.3,z+2.21,15.6,.27,.18,0xe4bc76,'stone')
    }
    b.sign(s*20.3,6,10,5.4,7.2,'IUB\nCAMPUS',s===1?ink:0x963c2d,ivory,-s*half)
  }
  b.stairs(0,0,8.34,10,2.2,16,0xd19b69)
  podium(b,0,-12,42,2.2,24.8)
  disc(b,0,2.2,-9,8,.24,0xe1c28d)
  b.sign(0,10,-25.32,24,2.38,'INDEPENDENT UNIVERSITY, BANGLADESH',ink,ivory)
  b.sign(0,8.26,-25.32,17,1.73,'ইন্ডিপেনডেন্ট ইউনিভার্সিটি',ink,ivory)
  for(let i=-4;i<=4;i++)b.box(i*2.5,2.2,-24.45,.34,5,.4,iron,'metal')
  b.box(0,7,-24.7,24,.31,3.2,ivory,'stone')
  people(b,[[6,39,-.53],[-5,29,1],[-6,31,1.36],[2,22,.45],[2,-12,2.12,2.2],[-3,-4,.25,2.2],[4,-4,-1,2.2]])
}

// United International University. Green playing field and academic towers.
export function uiu(b){
  pave(b,182,150)
  wing(b,0,-51,68,30,13,'glass')
  for(const s of [-1,1]){
    wing(b,s*57,-49,43,36,12,'brick')
    wing(b,s*35,-37,7,24,14,'brick')
    garden(b,s*78,16,15,78,6)
    for(let j=0;j<4;j++)bench(b,s*69,-9+16*j,half)
    b.sign(s*34.96,32,-24,6,14,'UIU',0xd35318,ivory)
    for(let i=0;i<8;i++)column(b,s*(4+i*4),-29,7,.58)
  }
  b.box(0,6.7,-31,65,.58,9,ivory,'stone')
  b.sign(0,7.24,-26.6,33,2.4,'UNITED INTERNATIONAL UNIVERSITY',0xbd5924,ivory)
  b.sign(0,4.57,-26.6,21,2,'ইউনাইটেড ইন্টারন্যাশনাল ইউনিভার্সিটি',ink,gold)
  lawnField(b,0,9,126,53)
  for(const s of [-1,1])garden(b,s*43,56,64,15,5)
  people(b,[[13,28,.46],[11,30,1.86],[-6,50,1],[-4,50,-1],[-22,12,.1],[23,-9,.27],[-4,-17,1],[17,-21,2.1]])
}
function uCourt(b,w,d,n,style,name,bn){
  const x=w/2-10,z=-d/2+12
  wing(b,0,z,w-6,18,n,style)
  b.sign(0,8,z+10.5,24,2.3,name,ink,ivory)
  b.sign(0,6.2,z+10.52,14,1.76,bn,ink,ivory)
  b.box(0,5.8,z+12,31,.35,6,ivory,'stone')
  for(const s of [-1,1]){
    wing(b,s*x,5,14,d-36,n-1,style)
    garden(b,s*(x-13),7,8,23,2)
    bench(b,s*(x-18),12,half)
    column(b,s*13,z+14,5.8,.41)
    column(b,s*6,z+14,5.8,.41)
  }
  people(b,[[-4,25,1],[-2.4,25,-1],[9,7,.54],[-9,6,1],[-7,4,-1],[-6,-7,-1],[3,-5,.5],[6,1,.42]])
}
export function ewu(b){
  pave(b,92,78)
  uCourt(b,92,78,9,'brick','EAST WEST UNIVERSITY','ইস্ট ওয়েস্ট ইউনিভার্সিটি')
  for(const s of [1,-1]){
    wing(b,s*36,30,14,12,5,'brick')
    for(const z of [27,-10]){
      const x=s*18
      column(b,x,z,3.1,.18)
      b.cyl(x,3,z,4.08,1.9,0x8c674a,.27,8,'wood')
      bench(b,x-1.63,z,half)
      bench(b,x+1.63,z,half)
    }
  }
  b.sign(0,29.4,-16.9,27,2.95,'EAST WEST UNIVERSITY',0x733524,ivory)
}
export function aust(b){
  pave(b,95,79,0xb5ae98)
  uCourt(b,95,79,10,'veranda','AHSANULLAH UNIVERSITY OF SCIENCE AND TECHNOLOGY','আহ্‌ছানউল্লা বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয়')
  garden(b,0,4,23,20)
  for(const s of [-1,1]){
    b.box(s*28.09,0,4,1.57,33,8,0xb55c42,'brick')
    b.box(s*34,0,27,14,33,1.24,0xb55c42,'brick')
    b.sign(s*34,21,27.68,9,3,'AUST',ink,ivory)
  }
}
// URBANA's ULAB campus. A circular, porous brick court opens directly onto
// the lawn. Radial bays make the corridor walkable around the inner edge.
export function ulab(b){
  pave(b,122,98,0xbf724f)
  for(const s of [-1,1]){
    wing(b,s*40,-21,35,20,5,'brick')
    garden(b,s*39,17,34,48,5)
    for(let i=0;i<3;i++)bench(b,s*20,12+i*9,half)
  }
  b.with(0,0,-13,0,()=>{
    const n=28,R=18,T=2*Math.tan(Math.PI/n)
    for(let i=0;i<n;i++){
      const a=i*2*Math.PI/n,x=R*Math.sin(a),z=R*Math.cos(a)
      b.with(x,0,z,a,()=>{
        if(i>1&&i<n-1){
          b.solid(0,0,2.5,T*20.7,19.8,2.55,clay,'brick')
          b.box(0,1,1.12,T*16.5,17,.4,0x4d625f,'glass')
        }
        b.solid(0,0,-4.06,.65,19.8,.74,clay,'brick')
        for(let k=1;k<=5;k++){
          b.box(0,k*3.94-.3,0,T*22,.35,10,clay,'brick')
          if(k<5)b.box(0,k*3.94,-4.26,T*15,1.03,.32,clay,'brick')
        }
      })
    }
    disc(b,0,.055,0,11,.07,0x728e49,'grass')
  })
  b.sign(0,5.03,10.37,17,2,'UNIVERSITY OF LIBERAL ARTS BANGLADESH',ink,ivory)
  b.sign(0,3.91,10.38,11,1.11,'ইউনিভার্সিটি অব লিবারেল আর্টস বাংলাদেশ',0x84603e,ivory)
  people(b,[[-4,16,.7],[-2,18,-1],[6,35,-1],[2,32,-2.6],[-2,-14,.7],[2,-7,1],[9,-14,.67],[-8,-16,-.4]])
}
