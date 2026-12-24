import {panel,flag,crowd,bench,wire} from './landmark-old.js'
const sides=[-1,1],pi=Math.PI,ivory=0xf7f6ec,cream=0xddd6bf,ink=0x273135,
  cobalt=0x265983,blue=0x468cb1,grey=0x948f84,moss=0x31583e,green=0x076448,
  red=0xb84336,amber=0xe1af4e,iron=0x42515a,glass=0x3b5d70
function rail(b,x,y,z,len,yaw=0,col=ivory){
  b.with(x,y,z,yaw,()=>{
    b.block(0,0,0,len,1.06,.116)
    b.box(0,.95,0,len,.079,.09,col,'metal')
    for(let j=0;j<2;j++)b.box(0,.34+j*.304,0,len,.036,.06,col,'metal')
    const n=Math.ceil(len/1.63)
    for(let j=0;j<=n;j++)b.box(len*(j/n-.5),0,0,.066,1.02,.067,col,'metal')
  })
}
export function lifeRing(b,x,y,z){
  for(let j=0;j<16;j++){
    const v=i=>[x+.392*Math.cos(i*pi/8),y+.392*Math.sin(i*pi/8),z]
    b.beam(...v(j),...v(j+1),.089,j%4===0?ivory:0xd54f22)
  }
}
function bow(b,x,d,col){
  // Faceted taper of the launch bow with its raised prow and rubbing strake.
  b.with(x,0,0,0,()=>{
    for(let i=0;i<5;i++)for(const s of sides){
      const p=(j,t)=>[1.41*j-(1-t)*.26*j,t*(.32+j*.215)-.012,(1-(j/5)**2)*s*d*.5]
      for(let k=0;k<3;k++)panel(b,p(i,k/3),p(i+1,k/3),p(i+1,(k+1)/3),p(i,(k+1)/3),k===1?col:ivory)
      panel(b,p(i,1),p(i+1,1),[p(i+1,1)[0],p(i+1,1)[1],0],[p(i,1)[0],p(i,1)[1],0],cream)
      b.beam(...p(i,1),...p(i+1,1),.11,ink)
    }
    b.beam(3,.94,0,3,4.3,0,.068,iron)
    b.box(4.14,3.42,0,2.27,.81,.041,green)
    b.ball(4,3.57,0,.261,.27,.052,red)
  })
}
function launch(b,col,name,board){
  b.box(0,-.14,0,60,.46,14.17,ink,'metal')
  b.box(0,.194,0,60.24,.156,14.22,col,'metal')
  bow(b,30,14.16,col)
  if(board){
    b.floor(0,.35,0,60,14.16)
    b.stairs(0,.35,1.03,3.17,3.27,6.21,grey)
    // The landing behind the stairwell continues around the stairs on both sides.
    b.box(0,3.39,-4.39,56,.23,4.85,ivory,'metal')
    b.floor(0,3.62,-4.39,56,4.85)
    for(const s of sides){
      b.box(s*14.85,3.39,2.39,26.31,.23,8.89,ivory,'metal')
      b.floor(s*14.85,3.62,2.39,26.31,8.89)
      rail(b,1.68*s,3.62,1.29,6.33,pi/2)
      b.beam(1.54*s,1.28,4.16,1.54*s,4.6,-2.08,.058,ivory)
      for(let j=0;j<6;j++)b.cyl(1.54*s,.36+j*.65,4.16-1.24*j,.043,.94,ivory,.043,8)
      rail(b,16.61*s,.35,6.96,26.43)
      rail(b,29.83*s,.35,0,13.92,pi/2)
      rail(b,27.93*s,3.62,0,13.44,pi/2)
      b.solid(s*17.7,.35,-.36,19.1,3.04,8.33,0xd2d1c5,'metal')
      b.solid(s*16.74,3.62,-.32,17.61,3.17,7.12,ivory)
      for(let j=0;j<5;j++){
        bench(b,s*(5.22+4.29*j),-5.01,green)
        b.person(s*(5.18+4.32*j),5.22,s*.83,.35)
      }
    }
    rail(b,0,.35,-6.93,59.8)
    rail(b,0,3.62,-6.65,55.73)
    rail(b,0,3.62,6.69,55.73)
    rail(b,0,3.62,4.51,3.43)
  }else b.box(0,.35,0,56,6.49,12.54,cream)
  for(let f=0;f<3;f++){
    const y=.35+3.27*f,len=f===0?58:f===1?56:50
    b.box(0,y+3.09,0,len,.193,13.92,ivory,'metal')
    b.box(0,y+3.08,6.94,len,.201,.133,col,'metal')
    for(let j=0;j<16;j++){
      const x=len*((j+.5)/16-.5),w=len/16
      if(f===0&&board&&Math.abs(x)<4.4)continue
      b.box(x+w*.5-.095,y,6.35,.188,3.22,.33,ivory)
      b.box(x,y+2.84,6.44,w,.25,.49,ivory)
      if(!board||Math.abs(x)>8.12){
        const z=board?f===2?3.34:f===1?3.34:3.87:6.36
        b.box(x,y+.471,z,w-.46,2.24,.165,f===2?glass:ink,'darkglass')
        b.box(x,y+1.78,z+.101,w-.45,.091,.055,ivory)
        b.box(x,y+.488,z+.101,.062,2.23,.053,ivory)
      }
      if(!board||f===2){
        b.box(x,y+.035,6.76,w,.37,.117,ivory)
        b.box(x,y+.96,6.76,w,.083,.071,ivory)
        for(const s of sides)b.box(x+s*w*.31,y+.27,6.76,.083,.7,.07,ivory)
      }
      for(const s of sides){
        const xx=x+s*(w/2-.27)
        b.beam(xx,y+2.89,6.46,xx+s*.204,y+2.53,6.46,.117,ivory)
      }
    }
    b.box(-len*.5+.109,y,6.35,.22,3.2,.35,ivory)
    if(f===2)b.box(0,y,0,46,3.11,6.46,ivory,'metal')
  }
  b.box(17,10.18,0,12,2.74,8.78,ivory,'metal')
  b.box(17,12.89,0,13.36,.243,9.76,cream)
  for(let i=0;i<6;i++)b.box(12.14+i*1.895,11.05,4.42,1.71,1.44,.11,glass,'glass')
  b.cyl(15.88,13.06,0,.108,3.48,iron,.108,8)
  wire(b,-17,13.31,0,15.86,16.44,0,1.614)
  for(const s of sides){
    const x=-15+s*2.53
    b.cyl(x,10.17,0,1.08,2.35,ivory)
    b.cyl(x,12.51,0,1.103,.87,col)
    b.cyl(x,13.37,0,1.147,.47,ink)
    for(let i=0;i<3;i++)lifeRing(b,s*(8.38+i*6.34),4.39,6.914)
  }
  b.sign(0,9.1,7.045,17.54,1.28,name,col,ivory)
  b.box(0,9.09,6.937,17.67,1.35,.201,col,'metal')
  for(const s of sides)b.sign(s*17.84,6.04,6.99,12.96,.85,board?'ঢাকা   •   বরিশাল':'ঢাকা   •   চাঁদপুর',col,ivory)
}
export function sadar(b){
  // Water begins across local z=17..19. Walk from the street to the quay,
  // down the gangway, onto the floating jetty and up to the top promenade.
  b.box(0,-.25,32.04,118.94,.338,32.82,grey,'stone')
  b.box(0,-.12,0,52,.281,7.51,0x605e57,'metal')
  b.box(0,-.09,9.65,7.11,.26,12.58,0xb5b1a2,'metal')
  b.box(0,-.121,-5.81,6.88,.323,4.79,grey,'metal')
  b.floor(0,.16,9.52,7.06,12.66)
  b.floor(0,.16,0,52,7.54)
  b.floor(0,.201,-5.82,6.91,4.81)
  for(const s of sides){
    b.block(31.44*s,-.1,9.67,55.8,3.67,12)
    b.block(42.87*s,-.1,0,33.64,3.67,7.48)
    b.block(31.44*s,-.1,-5.86,55.8,3.67,4.13)
    b.block(44.74*s,-.1,-15,29.32,3.67,14)
    rail(b,31.46*s,.1,15.87,55.68,0,iron)
    rail(b,3.45*s,.15,9.72,12.35,pi/2,iron)
    rail(b,3.31*s,.2,-5.92,4.61,pi/2)
    rail(b,25.78*s,.16,0,7.39,pi/2)
    for(const side of sides)rail(b,14.47*s,.15,3.62*side,22.59,0,iron)
    for(let j=0;j<6;j++){
      const x=s*(11.65+6.92*j)
      b.solid(x,.06,26,6.97,4.84,10.49,cream)
      b.box(x,1.12,31.32,4.88,1.89,.31,glass,'darkglass')
      b.box(x,.96,31.77,5.56,.21,1.17,ink,'metal')
      b.sign(x,3.12,31.33,5.85,.74,['বরিশাল','পটুয়াখালী','চাঁদপুর','হুলারহাট','ভোলা','পিরোজপুর'][j],green,ivory)
      for(let k=0;k<10;k++)b.box(x-2.32+k*.51,1.1,31.56,.044,1.911,.057,iron)
      b.solid(x+s*3.24,.064,34.04,.32,4.71,.363,ivory)
      b.box(x,4.8,26.61,6.94,.426,16.86,iron,'metal')
      bench(b,x,41.42,green)
    }
    b.solid(6.27*s,.05,27.21,.44,6.19,.5,green)
    for(let j=0;j<4;j++)b.tree(s*(30.75+j*7.36),40.45,9.48)
  }
  b.block(0,-.1,-35.41,119,5,27.19)
  b.box(0,4.25,27.21,13.65,2.19,.52,green)
  b.sign(0,5,27.53,13.64,1.41,'সদরঘাট লঞ্চ টার্মিনাল',green,ivory)
  b.sign(0,4.27,27.53,13.64,.71,'ঢাকা নদীবন্দর  •  যাত্রী প্রবেশপথ',cobalt,ivory)
  b.with(0,0,-15,0,()=>launch(b,green,'এম ভি   •   রূপসী বাংলা',true))
  b.with(6,0,-36.76,.062,()=>launch(b,cobalt,'এম ভি   •   ভোরের আলো',false))
  crowd(b,[[-12,33,pi],[-8,36,1.66],[16,33,3.11],[12,36,-2.35],[-5,32,2],[5,23,.54],[-2,18.3,-.66],[1.8,13.6,2.97],[-1.9,4.54,1.18],[8,1,2.62]])
  b.person(-5.91,-18.56,.35,3.62)
}
function wicket(b,z,d){
  for(let i=-1;i<=1;i++)b.cyl(i*.118,.088,z,.035,.724,0xdeb976,.035,8,'wood')
  for(const s of sides){
    b.box(.064*s,.813,z,.116,.023,.028,cream)
    b.box(1.346*s,.107,z-.5*d,.043,.008,3.04,ivory)
  }
  b.box(0,.107,z,2.731,.01,.057,ivory)
  b.box(0,.107,z-d*1.22,6,.011,.053,ivory)
}
function mast(b,x,z){
  for(const s of sides)b.cyl(x+s*1.24,0,z,.37,31.48,iron,.33,8,'metal')
  b.block(x,0,z,2.72,31,.62)
  for(let i=0;i<10;i++){
    b.beam(x-1.25,3.13*i,z,x+1.25,3.13*(i+1),z,.139,iron)
    b.beam(x+1.25,3.13*i,z,x-1.25,3.13*(i+1),z,.128,iron)
  }
  b.box(x,30,z,11,5.42,.59,iron,'metal')
  for(let j=0;j<4;j++)for(let i=0;i<9;i++)b.box(x-4.68+1.17*i,30.52+j*1.14,z+.24,.81,.82,.22,ivory,'light')
}
export function mirpur(b){
  b.box(0,-.11,0,164.92,.16,185.88,0x84867b,'plaster')
  b.cyl(0,.05,0,62,.026,0x517a38,62,80,'grass')
  // Squared-off mowing stripes clipped to the boundary rope.
  for(let i=-10;i<=10;i++){
    const z=i*5.47,w=2*Math.sqrt(59*59-(Math.abs(z)+2.8)**2)
    if(i%2===0)b.box(0,.078,z,w,.006,5.48,0x639045,'grass')
  }
  b.box(0,.086,0,9.46,.011,25.4,0xab9c64,'grass')
  b.box(0,.098,0,3.09,.006,22.79,0xcbaf77,'stone')
  for(let s of sides)wicket(b,s*10.06,s)
  for(const r of [28,57.8]){
    for(let i=0;i<104;i++){
      const p=j=>[r*Math.sin(j*pi/52),.109,r*Math.cos(j*pi/52)]
      const a=p(i),q=p(i+1)
      b.beam(...a,...q,r>29?.073:.031,ivory)
    }
  }
  // Continuous banks replace thousands of individual seat meshes. Keep open
  // both ends of the players' tunnel for access from the southern forecourt.
  const n=64,sector=2*pi/n
  for(let i=1;i<n-1;i++){
    const a=sector*(i+.5)
    if(i>=29&&i<=34)continue
    const seatColor=i<19||i>49?0x629ec4:i<37?0x829992:0xc6ab56
    b.with(0,0,0,a,()=>{
      b.solid(0,.01,69.7,6.8,2.43,17.71,cream,'stone')
      b.box(0,.12,60.82,6,.96,.16,i%2?green:red)
      for(let k=0;k<14;k++){
        const r=61.67+k*1.16,w=r*sector+.071
        b.box(0,2.439+k*.53,r,w,.33,1.39,k%4===3?grey:seatColor)
        b.box(0,2.65+k*.53,r+.48,w,.541,.181,i%8===0?grey:seatColor)
        b.box(0,2.42+k*.53,r-.491,w,.219,.099,grey)
      }
      b.box(0,0,78.83,7.89,11.22,.62,0xd0c8b8)
      b.box(0,10.99,78.76,7.91,.34,1.38,iron)
      for(const s of sides){
        b.box(s*1.75,2.82,79.148,2.94,5.11,.09,glass,'darkglass')
        b.box(s*1.75,5.43,79.31,2.94,.15,.53,ash)
      }
      if(i%2===0){
        b.box(0,0,79.64,.54,12.55,.75,ash)
        b.box(0,13.03,75.99,.57,1.11,11.08,iron)
        b.beam(0,7.33,79.86,0,13.39,71.11,.192,iron)
      }
      if(i<14||i>48){
        b.box(0,13.55,75.21,7.8,.32,10.76,cream,'metal')
        b.box(0,13.27,69.91,7.29,.54,.29,iron)
      }
    })
  }
  b.solid(0,0,-70.68,44,13.44,16.85,cream)
  for(let j=0;j<3;j++){
    b.box(0,2.45+3.84*j,-61.3,41,2.92,2.34,glass,'glass')
    b.box(0,5.31+3.84*j,-61.26,43.7,.46,3.65,ivory)
    for(let k=-6;k<=6;k++)b.box(k*3.24,2.45+3.84*j,-60.02,.228,2.91,.262,iron)
  }
  b.sign(0,14.13,-61.27,35.1,3.95,'SHER-E-BANGLA  •  MIRPUR',green,ivory)
  b.box(0,13.99,-61.86,36.3,4.47,1.1,green)
  b.box(0,6.76,78.2,18.67,2.72,.79,green)
  b.sign(0,7.89,78.621,18.65,1.54,'শের-ই-বাংলা জাতীয় ক্রিকেট স্টেডিয়াম',green,ivory)
  b.sign(0,6.77,78.621,18.65,1.09,'MIRPUR   •   HOME OF CRICKET',green,amber)
  for(const s of sides){
    b.solid(s*6.39,0,78.02,1.21,7.31,1.34,iron)
    b.solid(s*6.18,.1,73.41,1.06,5.66,10.82,green)
    mast(b,55*s,-54)
    mast(b,58*s,49)
    flag(b,16*s,83)
  }
  crowd(b,[[3.13,81,-1.1],[-3.88,77,.21],[12,84,2.31],[-12,82,1.76],[4,67,.19],[8.6,50,2.73],[-16,44,2.73],[0,14.86,pi],[.8,-12.5,.17],[16,-6,-1.24],[28,6,-1.95],[29,23,2.66],[-30,2,1.68]])
}
const ash=0xb3afa7
