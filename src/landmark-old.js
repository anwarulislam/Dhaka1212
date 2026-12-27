// Public street elevations and hand-built interiors, in metres. The long axes
// follow the hospital and madrasa wings in the offline Dhaka footprint data.
import {pharmacy,spiceHall,archive} from './landmark-rooms.js'
import {attar,marketLane,shade,plantedPot} from './old-dhaka-craft.js'
const iron=0x495354, white=0xf6f3e1, cream=0xe1d9c3, stone=0xb0a999, green=0x145642,
  ruby=0xad2531, brass=0xd4ab61, ochre=0xf6c458, leaf=0x64814a, ink=0x213637, brown=0x703e2d
const sides=[-1,1],pi=Math.PI
export const sites=[
  {id:'dmc',name:'Dhaka Medical College Hospital',bn:'ঢাকা মেডিকেল কলেজ হাসপাতাল',
   x:-186,z:3793,yaw:2.303,w:156,d:100,spawn:[0,40],meet:[-2,33],build:medical},
  {id:'alia',name:'Dhaka Alia',bn:'সরকারি মাদ্রাসা-ই-আলিয়া',
   x:-564,z:4081,yaw:-.271,w:112,d:58,spawn:[0,28.2],meet:[2,20],build:alia},
  {id:'chawk',name:'Chawk Bazar',bn:'চকবাজার',
   x:-460,z:4887.3,yaw:1.464,w:47,d:82,spawn:[-7,38],meet:[-4.5,35],build:chawk,weathered:true}
]

function crowd(b,list){
  for(const [x,z,yaw] of list)b.person(x,z,yaw)
}
function panel(b,a,c,d,e,col){
  b.tri(a,c,d,col);b.tri(a,d,e,col)
}
function wire(b,x1,y1,z1,x2,y2,z2,sag=.75,r=.023){
  let last=[x1,y1,z1]
  for(let i=1;i<=7;i++){
    const t=i/7,next=[x1+(x2-x1)*t,y1+(y2-y1)*t-4*sag*t*(1-t),z1+(z2-z1)*t]
    b.beam(...last,...next,r,ink);last=next
  }
}
function windows(b,x,y,z,w,h,c=0x52676d){
  b.box(x,y,z,w,h,.095,c,'darkglass')
  b.box(x,y-.12,z+.08,w+.32,.135,.39,stone,'stone')
  b.box(x,y+h*.67,z+.07,w,.07,.067,iron,'metal')
  for(let i=-1;i<=1;i++)b.box(x+w*.31*i,y,z+.074,.054,h,.063,iron,'metal')
}
function bench(b,x,z,c){
  b.solid(x,.37,z,3,.14,.56,c,'metal')
  b.box(x,.57,z-.28,3,.46,.085,c,'metal')
  for(const d of sides){
    b.box(x+1.23*d,0,z,.09,.42,.48,iron)
    b.box(x+1.23*d,.43,z-.26,.08,.4,.08,iron)
  }
}
function flag(b,x,z){
  b.cyl(x,0,z,.085,8.6,stone,.05,7,'metal')
  b.box(x+1.57,6.76,z,3.1,1.83,.036,0x006649)
  b.ball(x+1.43,7.07,z,.6,.6,.046,0xc82130)
}
function bed(b,x,z,w,d){
  b.box(x,-.02,z,w,.24,d,stone,'stone')
  b.box(x,.21,z,w-.24,.045,d-.24,leaf,'grass')
}
function fan(b,x,y,z){
  b.box(x,y,z,1.19,.78,.55,cream,'metal')
  b.ball(x-.12,y+.07,z+.267,.31,.31,.04,iron)
  for(let j=0;j<4;j++)b.box(x-.12,y+.15+j*.145,z+.31,.53,.019,.03,stone)
}
// High-roof van. Real silhouette cuts above four wheels and a sloping
// cab windshield are more recognizable on approach than painted panels.
function ambulance(b,x,z,rot){
  b.with(x,0,z,rot,()=>{
    const paint=0xf5f2e6, black=0x25272a,window=0x2a4553
    b.block(0,.3,0,1.94,2.2,5.19)
    b.box(0,.28,-.12,1.54,.46,4.72,black,'metal')
    b.box(0,.827,-1.134,1.918,1.46,2.932,paint,'metal')
    b.box(0,.83,1.394,1.838,.43,2.102,paint,'metal')
    for(const [u,v] of [[-2.32,.54],[-.06,2.01],[2.148,.55]])b.box(0,.37,u,1.914,.46,v,paint,'metal')
    for(const s of sides){
      const p=(x,y,z)=>[x*s,y,z]
      panel(b,p(.956,1.23,1.92),p(.915,1.23,2.46),p(.81,2.26,1.26),p(.926,2.26,1.26),paint)
      panel(b,p(.95,1.24,.45),p(.954,1.24,2.23),p(.858,2.15,1.31),p(.858,2.15,.45),window)
      panel(b,p(.966,.925,.299),p(.956,.93,2.001),p(.946,1.23,2.334),p(.944,1.23,.304),paint)
      panel(b,p(.951,1.22,.32),p(.953,1.22,2.33),p(.957,1.14,2.33),p(.957,1.14,.32),black)
      panel(b,p(.944,1.41,1.924),p(.96,1.24,1.924),p(.964,1.25,2.42),p(.944,1.41,1.924),paint)
      b.beam(...p(.964,1.21,2.32),...p(.859,2.2,1.31),.078,white)
      b.beam(...p(.968,1.21,.39),...p(.859,2.2,.39),.071,white)
      b.box(s*.962,.9,-.18,.038,.153,4.83,ruby)
      b.box(s*.959,.49,-.15,.034,.065,4.76,0x857e73)
      b.box(s*.966,1.23,-1.905,.044,.836,1.15,window,'darkglass')
      b.box(s*.971,1.245,-1.83,.025,.57,1.01,0x60767b,'glass')
      b.box(s*.971,1.286,-.524,.035,.687,.19,ruby)
      b.box(s*.971,1.535,-.524,.035,.19,.687,ruby)
      for(const z of [-1.24,.295,1.933])b.box(s*.971,.428,z,.017,1.79,.012,0x575350,'metal')
      for(const z of [.049,.635])b.box(s*.975,1.094,z,.049,.062,.206,black,'metal')
      b.beam(s*.964,1.23,1.87,s*1.128,1.36,1.696,.035,black)
      b.ball(s*1.125,1.28,1.7,.148,.114,.079,black)
      for(const t of sides){
        const z=t*1.575
        for(let k=0;k<13;k++){
          const q=i=>p(.962,.409+.438*Math.sin(pi*i/13),z+.438*Math.cos(pi*i/13))
          const a=q(k),e=q(k+1)
          panel(b,a,e,p(.962,.864,e[2]),p(.962,.864,a[2]),paint)
          b.beam(...a,...e,.036,0xb5b2af)
        }
        b.ball(.889*s,0,z,.194,.385,.385,black)
        b.ball(1.043*s,.146,z,.065,.232,.232,iron)
        b.ball(1.088*s,.201,z,.04,.18,.18,0xbec0bd)
        for(let k=0;k<5;k++)b.ball(1.122*s,.36+.103*Math.sin(2*pi*k/5),z+.103*Math.cos(2*pi*k/5),.011,.027,.027,iron)
      }
      b.box(.464*s,2.397,.926,.496,.16,.279,s>0?ruby:0x176bac,'light')
      b.box(.463*s,1.248,-2.61,.822,.821,.05,window,'darkglass')
      b.box(.816*s,.63,-2.62,.154,.528,.071,ruby,'light')
      b.box(.791*s,.895,2.442,.314,.191,.082,white,'light')
      b.box(.817*s,.76,2.44,.219,.085,.083,0xd88023)
      b.beam(...p(.844,2.24,1.31),...p(.87,2.24,-2.52),.098,paint)
    }
    b.box(0,1.2,.77,1.698,.92,1.24,black,'plain')
    b.box(0,2.16,-.625,1.763,.161,3.899,paint,'metal')
    b.box(0,2.32,.926,1.11,.078,.296,black)
    b.box(0,2.276,-.164,1.206,.102,.928,white)
    panel(b,[-.941,1.258,2.342],[.941,1.258,2.342],[.844,2.188,1.326],[-.844,2.188,1.326],window)
    for(let i=0;i<2;i++)b.beam(-.77+i*.82,1.31,2.305,-.09+i*.82,1.39,2.214,.017,black)
    b.box(0,.359,2.412,1.786,.293,.194,0x5c605e,'metal')
    b.box(0,.695,2.453,1.118,.321,.079,black)
    for(let i=0;i<3;i++)b.box(0,.726+i*.095,2.503,1.05,.028,.013,stone,'metal')
    b.sign(0,1.046,2.462,1.52,.191,'অ্যাম্বুলেন্স',paint,ruby)
    b.sign(0,.398,2.517,.643,.193,'ঢাকা মেট্রো',green,white)
    b.sign(0,1.043,-2.65,1.323,.179,'AMBULANCE',paint,ruby,pi)
    b.box(0,.358,-2.616,1.818,.195,.11,iron,'metal')
    b.box(0,.094,-.21,2.07,.006,4.91,0x595651,'stone')
  })
}
function medical(b){
  b.box(0,-.08,0,155.8,.165,99.9,0x867f73,'stone')
  b.box(0,.086,34.51,45,.004,30.74,0x676664,'plaster')
  for(let i=0;i<37;i++){
    const a=Math.sin(49*i+4.28)*14,z=20+(i*1.849)%28
    b.box(a,.091+.0001*i,z,1+Math.cos(i)*.552,.001,.097+(i%4)*.14,[0x686567,0x5e5e5e,0x74716e][i%3],'plaster',i*1.83)
  }
  for(const s of sides){
    b.box(s*5.34,.097,34,.095,.003,27.32,0xcbaf71)
    b.box(s*4.902,.094,35,.095,.003,25.45,0x5c5756)
    for(let i=0;i<12;i++){
      b.box(s*18.35,.095,21+i*1.74,2.4,.005,.187,0xac9e79)
      b.box(s*22.48,.072,20.36+i*1.83,.34,.244,1.811,i%2?0xb9a994:0x353537)
    }
    b.box(s*11.03,.091,15.8,9.9,.1,7.28,stone,'stone')
    b.box(s*11.03,.177,15.8,9.9,.167,7.15,0xaeaa9b,'stone')
    for(let i=0;i<3;i++)bench(b,s*(7.78+i*3.71),16.7,0x41736d)
    b.tree(s*18.42,16.81,12.15)
    for(let i=0;i<3;i++){
      const x=s*5.89,z=24.48+i*3.537
      b.box(x,.09,z,.429,.098,.429,iron)
      b.cyl(x,.184,z,.165,.63,0xb64621,.051,9)
      b.cyl(x,.452,z,.127,.112,white,.11,9)
      b.cyl(x,.683,z,.084,.061,cream,.08,9)
    }
    b.box(s*13.41,.09,20.345,10.71,.019,.094,cream)
    for(let i=0;i<4;i++){
      const x=s*(14+i*3.46),y=0.65+(i%2)*.43
      b.sign(x,y,11.046,2.15,.717,['বহির্বিভাগ','ঔষধ বিতরণ','নার্সিং সেবা','রক্ত দিন'][i],i%2?green:ruby,white)
    }
    for(let i=0;i<5;i++){
      const x=(11.84+i*9.93)*s
      b.cyl(x,0,11.485,.067,16.9,iron,.067,8,'metal')
      for(let k=0;k<5;k++)b.box(x,1.17+k*3.8,11.471,.24,.064,.229,stone)
    }
    for(let j=0;j<2;j++)wire(b,s*5.14,4.63+j*.24,11.4,s*19.44,6.8+j*.43,11.62,1.31,.014)
  }
  // Long horizontal bands of ribbon windows, projecting end wings.
  b.solid(0,0,-19,128,15.6,27,cream)
  for(const s of sides){
    if(s<0)b.solid(-38,0,2.25,52,15.6,15.5,cream)
    else b.solid(44.5,0,2.25,39,15.6,15.5,cream)
    b.solid(s*65,0,-7,15,19.4,53,0xcac4b7)
    b.box(s*65,19.4,-7,15.7,.35,53.7,white)
    for(let f=0;f<5;f++)for(let j=-1;j<=1;j++)windows(b,65*s+j*4.47,.97+f*3.8,19.61,3.3,1.78)
    for(let f=0;f<4;f++){
      const y=f*3.9
      b.box(s*35,y-.02,10.65,45,.26,1.67,white)
      b.box(s*35,y+.26,10.83,45,1.33,.35,cream)
      b.box(s*35,y+1.59,10.84,45,.12,.47,stone)
      b.box(s*35,y+3.51,10.87,45,.43,.37,white)
      for(let j=0;j<10;j++){
        const x=(14.7+j*4.5)*s
        windows(b,x,y+1.24,10.07,3.55,2.01)
        b.box(x+s*2.03,y+.08,10.51,.28,3.8,.85,cream)
        if((j+3*f)%4===1)fan(b,x+.71,y+1.94,10.98)
      }
    }
    b.box(s*35,15.64,10.82,46,.94,.44,white)
    b.box(s*35,15.61,2.4,46,.24,18.45,stone)
    if(s<0)b.solid(s*12,0,2,.58,4.3,15.1,0xc8d7d1,'tile')
    b.box(s*8.25,.02,9.72,7.3,4.28,.56,0xc6d8cd,'tile')
    b.block(s*8.25,0,9.72,7.3,4.28,.56)
    windows(b,s*8.25,.72,10.04,5,2.18)
    for(let i=0;i<3;i++)if(s<0||i!==1)bench(b,s*8.58,-2.38+3.72*i,0x4d8785)
    for(let j=0;j<3;j++)b.box(s*5.32,4.04,7-j*4,2.73,.12,.47,0xfff3c5,'light')
    bed(b,s*40,32,33,22)
    for(let j=0;j<5;j++)b.tree(s*(25.9+7*j),j%2===0?30:38,8+(j%3)*2)
    b.tree(s*10,40,12.3)
    b.solid(s*42,0,45,71.4,1.36,.39,stone,'stone')
    for(let j=0;j<14;j++)b.box(s*(7+5.38*j),0,45,.5,1.93,.52,cream)
    for(let j=0;j<5;j++)b.box(s*13,.102,22+3.6*j,7,.016,.08,cream,'plain')
  }
  b.solid(0,4.21,2.26,25,11.39,15.51,white)
  for(let f=0;f<3;f++){
    b.box(0,5.36+f*3.77,10.08,24.4,1.6,.12,ink,'darkglass')
    b.box(0,7+f*3.77,10.13,25,.2,.6,stone)
    for(let j=-5;j<=5;j++)b.box(j*2.3,5.36+f*3.77,10.16,.12,1.67,.12,iron)
  }
  b.box(0,15.58,1.4,25.3,.35,18.7,stone)
  b.box(0,15.78,0,11,4,9,white)
  b.sign(0,16.58,4.56,10,2.42,'ঢাকা মেডিকেল কলেজ হাসপাতাল',green,white)
  b.box(0,.046,2.5,23.92,.074,15.1,0xc9cdbe,'tile')
  b.solid(0,.1,-2.66,9,1.08,1.21,green,'tile')
  b.box(0,1.16,-2.66,9.18,.12,1.35,cream,'stone')
  pharmacy(b)
  b.sign(0,1.76,-5.37,5.25,1.19,'তথ্য ও নিবন্ধন',green,white)
  b.sign(0,3.56,10.22,10,1.2,'জরুরী বিভাগ',green,white)
  b.sign(0,3.1,10.22,10,.46,'EMERGENCY DEPARTMENT',ruby,ochre)
  // Segmental steel canopy on the public reception, with a double fascia.
  for(let i=0;i<16;i++){
    const point=(n,z)=>[(n-8)*.67,4.94+1.47*(1-((n-8)/8)**2),z]
    const p=point(i,21),q=point(i+1,21)
    panel(b,p,q,point(i+1,10.2),point(i,10.2),cream)
    panel(b,[p[0],4.5,21],p,q,[q[0],4.5,21],green)
    b.beam(...p,...q,.075,iron)
  }
  b.sign(0,5.26,21.052,6.08,.631,'ঢাকা মেডিকেল কলেজ হাসপাতাল',green,white)
  b.sign(0,4.51,21.059,9.51,.74,'Dhaka Medical College Hospital',ruby,ochre)
  b.sign(0,3.8,21.05,10.5,.69,'সেবায় মানবতা  •  ১৯৪৬',ink,0x83e59d)
  for(const s of sides)for(let j=0;j<3;j++){
    b.cyl(5.15*s,0,10.8+5*j,.137,4.98,iron)
    b.block(5.15*s,0,10.8+5*j,.31,4.98,.31)
  }
  ambulance(b,10.84,22.81,-1.94)
  ambulance(b,-10.48,29.85,1.45)
  for(const s of sides)b.solid(6.48*s,0,45,.41,6.23,.45,stone)
  b.box(0,4.65,45,13.85,2.4,.42,green)
  b.sign(0,5.69,45.23,12.54,1.34,'জরুরী বিভাগ',green,white)
  b.sign(0,5.14,45.24,12.54,.55,'EMERGENCY DEPARTMENT',green,ochre)
  b.sign(0,4.65,45.24,13.85,.5,'ঢাকা মেডিকেল কলেজ হাসপাতাল',ruby,white)
  b.sign(0,4.75,44.78,13.2,1.85,'বহির্গমন  •  EXIT',green,white,pi)
  crowd(b,[[3,35,.79],[4,35,-1.45],[-6,25,.51],[7,18,-.22],[2,22,2.62],[-4,12,-1.6],[1,6,pi],[0,-.2,pi],[3,-.45,pi],[-3,-.52,pi],[0,-4.08,.25],[-14,18,1.34]])
}

function archSash(b,x,y,z,w,h){
  const v=h-w*.49
  b.box(x,y,z,w,v,.1,ink,'darkglass')
  for(let i=0;i<12;i++){
    const point=j=>[x+Math.cos(j*pi/12)*w*.5,y+v+Math.sin(j*pi/12)*w*.5,z+.05]
    b.tri(point(i),point(i+1),[x,y+v,z+.05],ink)
  }
  b.arch(x,y,z+.06,w+.21,h+.08,.16,.17,stone)
  for(const s of sides)b.box(x+s*w*.17,y,z+.083,.061,h-.11,.085,0x93826d)
  for(let i=0;i<h-1;i++)b.box(x,y+.59+i,z+.092,w,.068,.072,0x93826d)
  b.box(x,y-.1,z,w+.25,.14,.47,cream)
}
// A deliberately quiet walk-in reading hall behind the public arches.
function readingHall(b){
  b.box(0,.074,4.5,19,.017,13.55,0xad9073,'wood')
  for(const s of sides){
    b.solid(s*9.4,0,4.5,.3,4.8,13.55,cream)
    b.solid(s*6.3,0,11.06,6.4,4.8,.32,white)
    archSash(b,s*6,.68,11.29,2.36,3.84)
    b.solid(s*6.4,0,-2,6.4,4.8,.43,white)
    for(let i=0;i<3;i++){
      const x=s*8.47,z=4.43*i-.04
      b.solid(x,0,z,1,3.34,3.78,brown,'wood')
      for(let j=0;j<5;j++){
        b.box(x,j*.594+.16,z,1.38,.087,3.83,0xb98950,'wood')
        for(let k=0;k<17;k++){
          const tint=[0x74261b,0x3c4941,0x143b41,0xb27228,0x684835,0x27313b][(i*7+j*3+k*13+Math.floor(k/3)*3)%6]
          b.box(x-.558*s,.249+j*.594,z-1.67+k*.205,.19,.405-.025*((i+k)%5),.19,tint,'plain')
        }
      }
    }
    for(let j=0;j<2;j++){
      const z=2.15+4.17*j
      b.solid(s*4.6,.77,z,3.85,.12,1.56,0xab734e,'wood')
      for(const d of sides)b.box(s*4.6+d*1.7,0,z,.17,.77,1.44,brown,'wood')
      bench(b,s*4.6,z-1.18,brown)
      b.box(s*4.6,.89,z,.9,.1,.58,cream)
      b.box(s*4.6,.99,z,.87,.026,.6,green)
      b.box(s*4.6,4.48,z,2.31,.12,.27,0xfff8b9,'light')
    }
  }
  archive(b)
  b.sign(0,3.35,11.79,5.83,.9,'গ্রন্থাগার  •  পাঠকক্ষ',brown,white)
  b.box(0,4.38,11.75,6.67,.21,1.72,white)

}
function alia(b){
  b.box(0,-.09,0,111.9,.16,57.92,0x9f9583,'stone')
  // The street face has a bowed pediment, double-height arched glazing and
  // recessed plaster bays. The brick wing has a circular stair drum.
  readingHall(b)
  for(const s of sides){
    b.solid(s*29.8,0,6.03,40.3,12.31,10.25,0xecebe2)
    b.box(s*29.8,0,11.31,40.3,.7,.36,stone)
    b.box(s*29.8,12.31,6.08,40.5,.29,10.85,white)
    for(let i=0;i<8;i++){
      const x=s*(12.65+i*4.88)
      archSash(b,x,5.46,11.24,2.62,5.2)
      windows(b,x,1.32,11.25,2.46,2.47)
      if(i%2)b.box(x+s*2.34,0,11.27,.3,12.38,.3,cream)
    }
    for(const x of [3.35,7.22])archSash(b,s*x,5.48,11.4,2.83,6.74)
    b.box(s*9.28,0,11.47,.62,14.3,.53,cream)
    b.box(s*9.28,14.22,11.5,.84,.28,.77,white)
    b.ball(s*9.28,14.47,11.5,.41,.71,.4,white)
    b.box(s*3.21,0,11.29,.52,4.67,.67,cream)
  }
  for(let i=0;i<18;i++){
    const p=j=>[j-9,14.02+2.53*Math.sin(pi*j/18),11.4]
    panel(b,p(i),p(i+1),[i-8,13.95,11.4],[i-9,13.95,11.4],white)
    b.beam(...p(i),...p(i+1),.156,stone)
  }
  b.sign(0,13.09,11.58,10,1.61,'মাদ্রাসা-ই-আলিয়া, ঢাকা',0xedeada,ink)
  b.sign(0,14.76,11.59,4.34,.84,'স্থাপিত ১৭৮০',0xedeada,iron)
  b.solid(0,0,-21.5,99,19.73,11.5,0xb66b4d,'brick')
  b.cyl(-16,0,-15.17,4,21.55,cream,4,24)
  b.block(-16,0,-15.17,7.7,21.5,7.8)
  for(let i=0;i<5;i++){
    const y=3.85*i
    b.cyl(-16,y+1,-15.17,4.05,1.38,0x57717d,4.05,24,'glass')
    b.box(10,y,-14.07,72,.35,3.94,white)
    b.box(10,y+.31,-12.36,72,.99,.21,0xb77c5e,'brick')
    b.box(10,y+1.29,-12.36,72,.1,.33,white)
    for(let j=0;j<18;j++){
      const x=-24.26+j*4.1
      b.box(x,y,-12.36,.3,3.85,.3,cream)
      windows(b,x+1.54,y+.8,-15.65,2.3,1.94)
    }
    for(let j=0;j<5;j++)windows(b,-47+j*4.5,y+1,-15.65,3.33,1.8)
  }
  b.cyl(-16,21.5,-15.17,4.73,.46,white,4.73,24)
  b.box(0,19.62,-17.5,99.6,.38,10.6,white)
  for(const s of sides){
    bed(b,s*32,18.5,34,10)
    for(let i=0;i<4;i++)b.tree((10.54+i*11)*s,17.14+(i%2)*3.1,11+i%3)
    b.tree(s*24,-5,10.4)
    b.solid(s*29.7,0,21,50.7,2.26,.4,stone)
    b.box(s*29.7,2.25,21,50.8,.21,.51,0x9d9c8a)
    b.solid(s*4.4,0,21,.68,3.81,.67,0x938575)
    for(let i=0;i<14;i++){
      const x=(5.8+3.55*i)*s
      b.box(x,0,21.18,.41,2.61,.46,0x9c9484)
      for(let k=0;k<3;k++){
        const a=x+s*(.62+.91*k),y=.37+((i*3+k*7)%5)*.159
        if((i*3+k)%5>2)continue
        b.box(a,y,21.229,.83,1.13,.014,[cream,white,0xe7c096][(i+k)%3])
        b.box(a,y+.88,21.24,.79,.18,.014,[green,ruby,iron][(i+k)%3])
        for(let j=0;j<4;j++)b.box(a,y+.1+.076*j,21.24,.62-.026*j,.023,.012,iron)
        if(i<4)b.sign(a,y+.445,21.248,.79,.366,['ভর্তি চলছে','বইমেলা','নোটিশ','রক্ত দিন'][(i+k)%4],white,ink)
      }
    }
  }
  b.box(0,3.79,21,10.77,1.53,.4,iron)
  b.sign(0,4.23,21.366,10.74,1.06,'সরকারি মাদ্রাসা-ই-আলিয়া, ঢাকা',0x443c39,white)
  b.sign(0,3.8,21.366,10.74,.43,'১ ও ২ অরফানেজ রোড, বকশীবাজার, ঢাকা',0x443c39,white)
  b.sign(0,3.86,20.78,10.72,1.34,'মাদ্রাসা-ই-আলিয়া  •  বকশীবাজার',0x443c39,white,pi)
  for(let i=0;i<4;i++)wire(b,-54,9+i*.21,26.2,54,8+i*.42,27,1.1+i*.17,.026)
  flag(b,-7,16)
  crowd(b,[[6,18.6,-1],[5,18.8,1.7],[-3,19,.5],[-4,20,2],[7,16,.86],[1,8,-.54],[6.82,3.2,1.57],[-6.8,6,-1.4],[21,-4,-.47],[-19,-4,2.57]])
}

// Pointed arcade facing the commercial lane, cut out of the spandrel.
function pointed(b,x,y,z,w,h){
  const spring=y+h-w*.47
  for(const s of sides){
    b.box(x+s*(w/2-.106),y,z-.23,.216,spring-y,.55,white)
    b.box(x+s*(w/2-.106),spring,z-.23,.216,y+h-spring,.55,white)
    const point=j=>[x+s*(w*.5-.216)*(1-(j/7)**1.52),spring+(h+y-spring)*j/7,z+.045]
    for(let i=0;i<7;i++){
      const p=point(i),q=point(i+1)
      panel(b,p,q,[q[0],y+h,z+.045],[p[0],y+h,z+.045],white)
      panel(b,p,q,[q[0],q[1],z-.54],[p[0],p[1],z-.54],stone)
    }
  }
}
function tower(b,x,z){
  b.cyl(x,0,z,1.48,23.7,white,1.28,8)
  b.block(x,0,z,2.8,23.7,2.8)
  for(const [y,rise,r] of [[23.68,8.6,1.91],[35.24,1.5,1.54]]){
    b.cyl(x,y,z,r*.65,1.68,white,r*.65,8)
    for(const [i,col] of [ruby,0xef7141,ochre,0x50a96a,0x5daaba,0x476ca5,0x584877].entries()){
      b.cyl(x,y+i*.236,z,r*(.72+i*.047),.239,col,r*(.767+i*.047),8)
    }
    b.cyl(x,y+1.65,z,r*1.065,.18,white,r*1.065,8)
    b.cyl(x,y+1.83,z,r*.57,rise+1.2,white,r*.57,8)
    for(let j=0;j<8;j++){
      const a=2*pi*j/8
      b.box(x+Math.sin(a)*r*.965,y+1.78,z+Math.cos(a)*r*.965,r*.28,.68,.17,cream,'tile',a)
    }
    b.cyl(x,y+2.44,z,r*1.05,.21,white,r*1.05,8)
  }
  b.ball(x,39.24,z,1.1,1.64,1.1,white)
  b.cyl(x,42.17,z,.17,1.77,brass,.02,8)
}
function kiosk(b,x,y,z,r){
  b.cyl(x,y,z,r,.34,cream,r,8)
  for(let i=0;i<8;i++)b.cyl(x+Math.sin(i*pi/4)*r*.82,y+.33,z+Math.cos(i*pi/4)*r*.82,.094,1.48*r,stone,.094,8)
  b.cyl(x,y+.31+r*1.48,z,r+.12,.23,white,r+.12,8)
  b.ball(x,y+.47+r*1.48,z,r,.65*r,r,white)
  b.cyl(x,y+.45+r*2.6,z,.091,.97,brass,.01,8)
}
function masjid(b){
  b.solid(-7.3,0,13.4,22.9,14.66,20.42,0xcfc9b8,'tile')
  for(let k=0;k<3;k++){
    const y=k*4.64
    b.box(-7.3,y,24.94,22.98,.37,3.1,cream)
    b.box(-7.3,y+4.03,24.92,22.98,.67,3.1,white)
    for(let j=0;j<7;j++){
      const x=-17.119+j*3.27
      b.box(x,y+.19,23.73,3.16,4.09,.14,ink,'darkglass')
      pointed(b,x,y+.29,26.37,3.27,3.78)
      for(let n=-1;n<=1;n++){
        const sx=x+.86*n
        b.arch(sx,y+4.1,26.536,.71,.615,.093,.084,0xaaa695)
        b.box(sx,y+4.1,26.51,.58,.38,.075,iron)
      }
    }
    for(let j=0;j<6;j++)b.with(-18.74,y,5.67+j*3.18,-pi/2,()=>{
      b.box(0,.63,.031,2.73,3.63,.09,iron,'darkglass')
      pointed(b,0,.33,.35,3.19,3.77)
    })
    if(k)b.box(-7.3,y+.23,26.32,22.7,.62,.14,cream,'tile')
  }
  b.block(-7.3,0,24.95,22.96,16,3.12)
  b.box(-7.3,14.21,14.67,23.18,.51,23.73,white)
  for(let i=0;i<3;i++){
    const x=-15+i*7.41,r=i===1?4:3.04
    b.cyl(x,14.44,10,r-.15,1.12,cream)
    b.ball(x,14.94,10,r,r*.92,r,white)
    b.cyl(x,14.87+r*1.8,10,.17,1.11,brass,.02,8)
  }
  tower(b,-17.4,24.04)
  // Octagonal corner cupolas and blue ceramic trim of the older minaret.
  b.solid(4.81,0,24.83,5.27,16.38,5.82,cream,'tile')
  b.box(4.81,0,27.77,3.91,4.24,.19,ink)
  b.arch(4.81,0,27.94,4.27,5.32,.29,.36,stone)
  for(let i=0;i<18;i++){
    const v=(j,q)=>[4.81+2.3*q*Math.cos(j*pi/18),5.05+(1-q)*1.84,27.66+2.24*q*Math.sin(j*pi/18)]
    b.tri(v(i,1),v(i+1,1),v(0,0),i%2?0x8d4055:0x984662)
    b.beam(...v(i,1),...v(i+1,1),.055,brass)
  }
  b.sign(4.81,4.19,29.94,5.87,.92,'চকবাজার শাহী জামে মসজিদ',green,white)
  for(const s of sides)for(const v of sides){
    const x=4.81+2.36*s,z=24.83+2.72*v
    b.cyl(x,0,z,.34,16.53,white,.34,8)
    kiosk(b,x,16.51,z,.81)
  }
  for(const y of [7.1,14.32,15.4,16.12])b.box(4.81,y,24.83,5.63,.19,6.09,y===15.4?0x445889:white)
  b.ball(4.81,10.01,27.73,.57,.57,.18,ink)
  for(let j=0;j<6;j++){
    const x=4.81+1.53*Math.sin(j*pi/3),y=10.6+1.81*Math.cos(j*pi/3)
    for(let k=0;k<2;k++){
      const v=n=>[x+.423*Math.sin((k*3+n*2)*pi/3),y+.423*Math.cos((k*3+n*2)*pi/3),27.761]
      b.tri(v(0),v(1),v(2),0x558775)
    }
  }
  b.cyl(4.81,16.3,24.83,1.43,7.04,white,1.23,8)
  b.cyl(4.81,21.6,24.83,1.23,.93,cream,2.25,8)
  b.cyl(4.81,22.53,24.83,2.26,.26,white,2.26,8)
  kiosk(b,4.81,22.76,24.83,1.66)
}
const shopNames=['শাহী জিলাপি','ঢাকা খেলাঘর','মদিনা আতর','জামান ট্রেডার্স','নূর মসলা','মিষ্টি দই','ডালা ঘর','নবাব বিরিয়ানি','রমজান কাবাব','হাজী কসমেটিকস']
const cloth=[ruby,0x2d5680,0x10675a,0xa74f31,0xcc811e,0x775076]
function stand(b,x,z,i,yaw=0,label=shopNames[i%shopNames.length],food=''){
  b.with(x,0,z,yaw,()=>{
    const c=cloth[i%6]
    b.solid(0,0,0,3.13,.91,1.09,brown,'wood')
    b.box(0,.91,0,3.26,.114,1.26,0xc0b8a8,'metal')
    b.box(0,.23,.562,3.11,.55,.049,c,'wood')
    for(const dy of [.14,.84])b.box(0,dy,.568,3.04,.034,.06,brass,'metal')
    for(let j=-2;j<=2;j++)b.box(.594*j,.26,.595,.561,.49,.047,j===0?cream:0xa6885a,'wood')
    b.sign(0,.27,.623,.56,.47,'চক',c,cream)
    for(const s of sides){
      b.cyl(s*1.48,0,-.43,.049,3.3,0xa58853,.049,7,'wood')
      b.beam(s*1.48,3.29,-1.57,s*1.48,2.61,1.31,.048,iron)
      b.beam(s*1.48,1.54,-.45,s*1.48,2.55,1.28,.027,iron)
    }
    for(let j=0;j<10;j++){
      const a=-1.75+j*.35,d=a+.35,col=j%2?c:cream
      panel(b,[a,3.3,-1.57],[d,3.3,-1.57],[d,2.63,1.31],[a,2.63,1.31],col)
      b.box(a+.175,2.39,1.31,.346,.24,.042,col)
    }
    b.box(0,2.06,1.306,2.814,.461,.072,c)
    b.sign(0,2.075,1.359,2.79,.43,label,c,white)
    for(let j=0;j<4;j++){
      const a=(j-1.5)*.753,col=[0xe58924,0x943c14,0xc28f51,0xe8b038,0x984430,0xe7bc70][(j+i)%6]
      b.cyl(a,1.02,0,.326,.087,stone,.355,12,'metal')
      if(food==='kebab'){
        b.box(a,1.136,0,.712,.071,.69,ink,'metal')
        for(let k=-1;k<=1;k++){
          const x=a+.19*k
          b.beam(x,1.25,-.29,x,1.25,.51,.021,brass)
          for(let n=0;n<4;n++)b.box(x,1.21,n*.137-.22,.147,.122,.118,[0x9b4218,0x943611,0xb9873d,0x744321][(j+n)%4])
        }
      }else if(food==='haleem'){
        b.cyl(a,1.05,0,.33,.34,stone,.29,12,'metal')
        b.cyl(a,1.369,0,.311,.056,cream,.313,12,'metal')
        b.cyl(a,1.421,0,.288,.02,0xa35a20,.284,12)
        b.beam(a+.11,1.431,-.1,a+.21,1.671,-.3,.024,iron)
        for(const s of sides)b.box(a+s*.322,1.35,0,.066,.037,.124,iron,'metal')
      }else if(food==='dates'){
        for(let k=-1;k<=1;k++)for(let n=-1;n<=1;n++){
          b.ball(a+.147*k,1.105,n*.154,.078,.055,.113,(n+j)%2?0x572b28:0x6d3113)
          b.ball(a+.11*k,1.175,n*.129,.061,.06,.09,(k+j)%2?0xa86226:0x4e2417)
        }
      }else if(food==='jilapi'){
        for(let k=0;k<4;k++){
          const angle=k*pi/2,x=a+.164*Math.cos(angle),z=.164*Math.sin(angle)
          const p=n=>[x+.099*Math.cos(n*pi/4),1.14+.012*k,z+.099*Math.sin(n*pi/4)]
          for(let n=0;n<8;n++)b.beam(...p(n),...p(n+1),.037,k%2?0xf08b1c:0xc44b11)
        }
      }else if(i%3===0){
        for(let k=0;k<6;k++)b.ball(a+.19*Math.sin(k*pi/3),1.096,.19*Math.cos(k*pi/3),.107,.1,.102,col)
        b.ball(a,1.16,0,.17,.11,.17,col)
      }else if(i%3===1)b.cyl(a,1.1,0,.3,.31,col,.036,12)
      else for(let k=-1;k<=1;k++){
        b.cyl(a+.17*k,1.1,0,.076,.31,col,.076,7,'glass')
        b.cyl(a+.17*k,1.4,0,.051,.078,brass,.051,7)
      }
    }
    b.person(0,-1.21)
    b.box(0,2.7,.51,.74,.091,.16,0xffdfaa,'light')
  })
}
function merchantHouse(b,x,z,rot,i,count=3,open=false){
  b.with(x,0,z,rot,()=>{
    const tint=[0xd7a582,0xd4cec1,0xa9a47c,0xd1927b,0xc89b67][i%5]
    const start=open?3.6:0
    b.solid(0,start,-3.8,7.43,3.6*count-start,7.6,tint,i%3?'plaster':'brick')
    if(open)attar(b)
    else{
      b.box(0,0,.069,6.68,3.31,.18,ink,'darkglass')
      b.box(0,2.47,.2,7.13,1.07,.32,cloth[i%6])
      b.sign(0,2.48,.38,7,1.04,shopNames[i%10],cloth[i%6],white)
      for(let j=0;j<9;j++){
        const x=(j-4)*.674
        for(let k=0;k<4;k++)b.box(x,.21+.54*k,.218,.614,.46,.21,cloth[(k*j+i+2)%6])
      }
      if(!b.distant&&i%3)shade(b,0,2.54,.23,7,1.23,cloth[i%6],i%2)
    }
    if(!b.distant){
      b.box(3.26,.14,.24,.094,count*3.63,.101,0x8b7464,'metal')
      for(let f=1;f<count;f++)b.box(3.26,3.6*f+.28,.24,.172,.095,.169,iron,'metal')
      if(i%2)plantedPot(b,-1.36,3.854,.64,1.254)
    }
    for(let f=1;f<count;f++){
      const y=f*3.6
      for(const s of sides)windows(b,s*1.63,y+.76,.088,2.69,2.08)
      b.box(0,y,.52,7.44,.22,1.44,stone)
      for(let j=0;j<17;j++)b.box(j*.411-3.3,y+.22,1.15,.048,.94,.045,iron)
      b.box(0,y+1.14,1.15,6.77,.069,.082,iron)
      if((f+i)%2)fan(b,-2.5,y+2.45,.49)
      else for(let k=0;k<4;k++)b.box(-2.35+k*1.15,y+.41,1.21,.82,.86,.043,cloth[(k+i)%6])
    }
    b.box(0,3.6*count,-3.4,7.62,.31,8.8,cream)
    b.cyl(-1.8,3.6*count+.29,-3.46,1.2,2.07,iron,1.2,12)
  })
}
function kiteWorkshop(b){
  // A 2.25 m alley separates this workshop from the warehouse. Low sills
  // mark both landing strips. Their edges stay guarded against walking off.
  b.solid(13.91,0,-28.83,16.76,4.89,5.09,0xc88b5f,'brick')
  b.box(13.91,4.89,-28.83,16.94,.19,5.21,stone,'stone')
  b.floor(13.91,5.08,-28.83,16.94,5.21)
  for(const s of sides){
    b.solid(13.91+8.31*s,5.08,-28.83,.155,.87,5.12,cream)
    windows(b,13.87+4.48*s,1.108,-26.223,4.16,2.376)
  }
  b.solid(13.91,5.08,-31.281,16.763,.824,.19,cream)
  b.solid(7.041,5.08,-26.358,3.15,.824,.174,cream)
  b.solid(17.378,5.08,-26.358,9.838,.824,.174,cream)
  b.solid(8.004,4.8,-23.81,1.232,.77,.19,cream)
  b.solid(17.546,4.8,-23.81,10.027,.77,.19,cream)
  // Chevrons, painted guides and reversible signs face the approach.
  for(const [y,z,rot,label] of [[4.8,-23.765,0,'লাফ  /  JUMP'],[5.08,-26.409,pi,'ফিরুন  /  BACK']]){
    b.with(10.52,y,z,rot,()=>{
      b.box(0,0,0,3.94,.116,.204,ochre,'metal')
      b.block(0,0,0,3.91,.64,.215)
      for(const s of sides){
        b.box(1.412*s,.016,1.491,.094,.016,2.714,ochre)
        b.box(1.975*s,0,0,.153,1.32,.142,ink)
        b.box(1.975*s,1.234,0,.171,.166,.165,lightGold,'light')
        for(let i=0;i<3;i++)b.box(.414*s,.052,.68+.739*i,.986,.028,.145,ochre,'metal',-s*.453)
      }
      b.box(2.912,.795,0,2.057,.559,.115,green)
      b.sign(2.912,.836,.072,1.997,.486,label,green,white)
      b.sign(2.912,.836,-.072,1.997,.486,rot?'ঘুড়িঘর':'সিঁড়ি',green,white,pi)
    })
  }
  b.box(18.331,6.178,-10.967,5.225,1.042,.095,green)
  b.sign(18.331,6.21,-10.908,5.18,.976,'ঘুড়ির ছাদ  ↖  JUMP',green,cream)
  b.box(17.67,5.389,-10.891,2.47,.284,.279,ink,'metal')
  b.box(17.67,5.631,-10.733,2.43,.084,.046,ochre,'light')
  b.sign(11.116,6.18,-31.111,4.634,.907,'পুরান ঢাকা  •  ঘুড়িঘর',ruby,cream)
  b.box(11.116,6.148,-31.198,4.781,.976,.14,ruby)
  for(const x of [8.77,13.465])b.box(x,5.08,-31.097,.081,2.22,.076,iron)
  // Bales, spools and diamond kites in the drying yard.
  b.solid(19.733,5.08,-29.559,4.7,2.768,3.283,0x946543,'brick')
  b.box(19.71,7.833,-29.267,5.014,.159,4.036,0x548478,'metal')
  b.box(18.48,5.095,-27.9,1.28,2.25,.11,green,'wood')
  b.cyl(19.923,8,-29.5,.982,1.668,iron,.982,12)
  b.solid(6.756,5.089,-29.647,1.875,.877,1.439,brown,'wood')
  for(let j=0;j<3;j++){
    const x=6.222+j*.52
    b.cyl(x,5.899,-29.647,.073,.75,brass,.073,8)
    b.cyl(x,6.093,-29.647,.175,.327,cloth[j],.175,8)
    for(const y of [6.062,6.408])b.cyl(x,y,-29.647,.22,.039,cream,.22,8)
  }
  for(const x of [6.016,17.234])b.cyl(x,5.08,-30.818,.048,3.929,brown,.048,8,'wood')
  b.beam(6.016,8.881,-30.818,17.234,8.881,-30.818,.026,iron)
  for(let j=0;j<7;j++){
    const x=6.746+1.55*j,y=8.105+.057*(j%3),z=-30.844+.038*j
    for(const s of sides){
      b.tri([x,y+.681,z],[x+.549*s,y+.048,z],[x,y-.617,z+.127],cloth[(j+(s>0?2:0))%6])
      b.tri([x,y-.617,z+.127],[x+.224*s,y-.941,z],[x,y-.845,z],ochre)
    }
    b.beam(x,y+.786,z,x,y-.617,z+.141,.016,brown)
  }
}
const lightGold=0xffcf72
function chawk(b){
  b.box(0,-.07,0,46.9,.15,81.8,0x807164,'stone')
  // Bare ground lay between the plot and the pavement of Haji Ballu Road. The
  // paving ends under the pavement and changes no height.
  for(const [v,d,w] of [[-30.5,21,5.15],[-9.5,21,4.45],[12,22,3.55]])b.box(23.45+w/2,-.07,v,w,.08,d,0x766a5d,'stone')
  marketLane(b)
  masjid(b)
  for(let i=0;i<6;i++)merchantHouse(b,-18.75+7.5*i,-32.8,0,i,3+i%4)
  for(let i=0;i<4;i++)merchantHouse(b,-15,-28.7+i*7.44,pi/2,6+i,4+i%3)
  for(let i=0;i<3;i++)merchantHouse(b,14.9,20.72+i*7.4,-pi/2,i+3,3+i%3,i===1)
  // Walkable warehouse roof. The flight is clear of the market counters below.
  spiceHall(b)
  b.box(15,4.62,-6.9,15.4,.18,34.15,stone)
  b.floor(15,4.8,-6.9,15.4,34.15)
  b.stairs(10.52,0,14.31,3.44,4.8,8.42,stone)
  for(const s of sides){
    const x=10.52+s*1.67
    b.beam(x,5.7,10.11,x,.91,18.51,.058,iron)
    for(let j=0;j<=7;j++)b.cyl(x,4.8-j*4.8/7,10.1+j*8.42/7,.053,.91,iron,.053,8)
    b.solid(15+7.51*s,4.8,-6.9,.19,.78,34,cream)
  }
  kiteWorkshop(b)
  b.solid(17.52,4.8,9.96,9.75,.77,.19,cream)
  b.solid(8.03,4.8,9.96,1.13,.77,.19,cream)
  b.solid(18.5,4.8,-16,5.6,3.48,10,0xb47e5c,'brick')
  b.cyl(18.48,8.28,-16,1.52,2.3,iron,1.52,12)
  b.sign(10.47,2.47,10.13,3.43,.67,'ছাদ',green,white)
  for(let i=0;i<3;i++)stand(b,5.23,-18+i*4.73,i+4,-pi/2)
  // Match the offerings at each counter to the rotating iftar errands.
  stand(b,-18.6,29,0,0,shopNames[0],'jilapi')
  stand(b,-14.1,29,1,0,shopNames[4])
  stand(b,-9.19,29,2,0,shopNames[8],'kebab')
  stand(b,3.51,37.54,7,pi,'শাহী হালিম','haleem')
  stand(b,-14,38.05,8,pi,'খেজুর ঘর','dates')
  stand(b,-3.5,-29.6,9)
  for(let j=0;j<7;j++){
    wire(b,-21,6.9+j*.32,30,18.5,9.67-j*.28,38.4,2.1+j*.126)
    wire(b,-14,9.5+j*.32,-24+j*2,17,10.05-j*.16,-18+j*2,1.15+.22*j)
  }
  for(const x of [-21,14.72])b.cyl(x,0,x<0?30:37.66,.15,10.22,iron,.15,8)
  crowd(b,[[-13,30.8,pi],[-17.6,31.03,-1.3],[1,35,2.2],[2,32,.5],[9,27,-1.34],[-2,-4,1.8]])
}

export {panel,wire,windows,bench,flag,bed,fan,pointed,kiosk,crowd,merchantHouse}
