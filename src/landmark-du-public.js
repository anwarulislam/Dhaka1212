// The university's public life between Shahbag and Nilkhet. The three
// separate plots share the campus scale, but each has its own street exit.
// Original student art, displays and food stalls for the fictional city.
const pi=Math.PI,sides=[-1,1],milk=0xf4ebd5,clay=0xaa533a,red=0x983721,wood=0x794b33,
  amber=0xf0ad31,green=0x145e4e,iron=0x384449,slate=0x294b52,ink=0x201e21,
  stone=0xc7b7a2,grass=0x718949,orange=0xd66d32,blue=0x286779
export const publicSites=[
  {id:'charukala',name:'DU Charukala',bn:'চারুকলা অনুষদ',x:-522,z:2700,w:94,d:92,yaw:pi/2,spawn:[0,44],meet:[2.7,41],build:charukala},
  {id:'modhu',name:'Modhur Canteen',bn:'মধুর ক্যান্টিন',x:-652,z:2813,w:42,d:32,yaw:0,spawn:[0,14],meet:[-2.6,12],build:modhu},
  {id:'hakim',name:'Hakim Chattar',bn:'হাকিম চত্বর',x:-506,z:3000,w:48,d:38,yaw:0,spawn:[0,17],meet:[2.4,15],build:hakim}
]

function quad(b,a,c,d,e,col){b.tri(a,c,d,col);b.tri(a,d,e,col)}
function path(b,x,z,w,d,yaw=0){b.box(x,.024,z,w,.029,d,stone,'stone',yaw)}
function pennants(b,x1,y1,z1,x2,y2,z2,n){
  const point=t=>[x1+(x2-x1)*t,y1+(y2-y1)*t-3.2*t*(1-t),z1+(z2-z1)*t]
  for(let i=0;i<n;i++){
    const a=point(i/n),q=point((i+1)/n),tip=point((i+.5)/n)
    tip[1]-=.45+.15*Math.sin(i*8.1)
    b.beam(...a,...q,.013,ink)
    b.tri(point((i+.11)/n),point((i+.89)/n),tip,[red,green,amber,blue,milk,orange][(i*7)%6])
  }
}
function bench(b,x,z,yaw=0){
  b.with(x,0,z,yaw,()=>{
    b.block(0,0,0,2.7,.48,.58)
    for(const s of sides)b.box(s*1.02,.006,0,.21,.39,.49,0x9f8870,'stone')
    b.box(0,.38,0,2.7,.14,.61,0xd1bda7,'stone')
  })
}

// Relief owls built up from concentric coloured discs and scalloped feathers.
function owl(b,x,y,z,r,col){
  b.with(x,y,z,0,()=>{
    function oval(x,y,z,w,h,tint){
      const point=i=>[(x+w*Math.cos(i*pi/9))*r,(y+h*Math.sin(i*pi/9))*r,r*z]
      for(let i=0;i<18;i++)b.tri(point(i),point(i+1),[x*r,y*r,r*z],tint)
    }
    oval(0,.89,0,.66,.86,col)
    for(const s of sides){
      oval(s*.59,.84,.011,.18,.58,green)
      b.tri([s*.78*r,2.21*r,.015*r],[s*.24*r,1.83*r,.015*r],[s*.65*r,1.54*r,.015*r],col)
      for(const [i,t] of [col,milk,amber,ink].entries())oval(s*.325,1.61,.026+i*.015,.425-.09*i,.44-.092*i,t)
      oval(s*.288,1.669,.087,.049,.049,milk)
      for(let j=0;j<4;j++)oval(s*(.18+.06*(j%2)),.32+j*.223,.03,.116,.052,milk)
    }
    b.tri([-.138*r,1.43*r,.092*r],[.138*r,1.43*r,.092*r],[0,1.069*r,.092*r],orange)
  })
}
function canvas(b,x,y,z,w,h,variant){
  const sky=[0x9ebca8,0xd5824e,0x6d94a3,0xdeb86f,0xcb966c][variant%5]
  b.box(x,y,z,w,.99*h,.134,wood,'wood')
  b.box(x,y+.071,z+.079,w-.14,h-.151,.062,sky,'plain')
  const p=(u,v,offset)=>[x+(u-.5)*(w-.22),y+.111+v*(h-.253),z+offset]
  if(variant%4===1){
    for(let i=0;i<5;i++)for(let j=0;j<3;j++){
      const u=.1+i*.2,v=(j+.5)/3
      const diamond=(a,d,col)=>quad(b,p(u-a,v,d),p(u,v-a*1.64,d),p(u+a,v,d),p(u,v+a*1.64,d),col)
      diamond(.098,.118,(i+j)%2?green:red)
      diamond(.068,.135,milk)
      diamond(.043,.145,(i+j)%2?amber:blue)
    }
    return
  }
  const sun=variant%2?.24:.69
  for(let i=0;i<16;i++){
    const circle=k=>p(sun+.097*Math.cos(k*pi/8),.734+.145*Math.sin(k*pi/8),.122)
    b.tri(circle(i),circle(i+1),p(sun,.734,.122),variant%2?milk:0xc44128)
  }
  for(let k=0;k<3;k++)for(let j=0;j<16;j++){
    const v=t=>.56-.17*k+.083*Math.sin(t*.7+k*5+variant)+Math.cos(t*.49+variant)*.041
    const d=.129+.008*k
    quad(b,p(j/16,v(j),d),p((j+1)/16,v(j+1),d),p((j+1)/16,0,d),p(j/16,0,d),
      [0x545b43,0x37544d,0x286974][k])
  }
  if(variant%4===3){
    for(let i=0;i<11;i++){
      const u=i/11,v=.41+.27*Math.pow(Math.sin(i*1.7),2)
      quad(b,p(u,.12,.171),p(u+.084,.12,.171),p(u+.084,v,.171),p(u,v,.171),i%2?slate:ink)
      for(let j=0;j<3;j++){
        const top=v-.06-j*.098
        quad(b,p(u+.019,top,.185),p(u+.048,top,.185),p(u+.048,top-.05,.185),p(u+.019,top-.05,.185),j===2?blue:amber)
      }
    }
    return
  }
  for(let k=0;k<3;k++){
    const u=.17+k*.28
    b.tri(p(u,.23,.174),p(u+.021,.47,.174),p(u+.109,.23,.174),milk)
    b.tri(p(u-.044,.24,.188),p(u+.142,.218,.188),p(u+.034,.177,.188),ink)
  }
}
function press(b,x,y,z,variant){
  b.with(x,y,z,0,()=>{
    b.solid(0,.783,0,3.31,.129,1.19,wood,'wood')
    for(const s of sides){
      b.box(1.44*s,0,0,.123,.79,1.01,wood,'wood')
      b.box(.526*s,.923,-.05,.115,1.12,.37,slate,'metal')
      b.box(1.142*s,.918,-.14,.631,.051,.75,milk,'plain',s*.12)
    }
    b.box(0,1.948,-.05,1.29,.15,.412,slate,'metal')
    b.cyl(0,1.47,-.05,.073,.91,iron,.073,8,'metal')
    b.beam(-.42,2.29,-.05,.42,2.29,-.05,.041,iron)
    b.box(0,1.33,-.05,.93,.149,.72,slate,'metal')
    b.box(0,.918,.114,.894,.031,.812,milk)
    for(let j=0;j<4;j++)b.cyl(.81+j*.216,.922,.419,.093,.183,[blue,red,amber,ink][j],.093,8)
    b.box(-1.116,.915,-.419,.75,1.03,.076,milk)
    owl(b,-1.116,.941,-.376,.419,variant?red:blue)
  })
}
function easel(b,x,y,z,i,yaw=0){
  b.with(x,y,z,yaw,()=>{
    b.block(0,0,0,1.88,1.86,.76)
    for(const s of sides)b.beam(s*.67,0,.27,s*.3,2.38,0,.046,wood)
    b.beam(0,0,-.56,0,2.23,0,.068,wood)
    b.box(0,.72,.19,1.88,.098,.34,wood,'wood')
    canvas(b,0,.812,.194,1.81,1.24,i)
  })
}
function charukala(b){
  b.box(0,-.069,0,93.9,.088,91.9,grass,'grass')
  path(b,0,14,5.99,62)
  path(b,0,27,78,3.8)
  path(b,0,-8,80,3.8)
  for(const s of sides){
    path(b,32*s,9,3.8,36)
    b.solid(23.41*s,0,37.9,34.73,1.04,.53,clay,'brick')
    b.solid(s*6.12,0,37.9,.67,4.73,.63,red,'brick')
    b.box(s*6.12,4.62,37.9,.83,.24,.82,stone)
    for(let i=0;i<30;i++)b.box(s*(6.74+1.13*i),1,37.91,.053,1,.056,iron,'metal')
    b.box(23.4*s,1.99,37.91,34.7,.06,.062,iron,'metal')
    owl(b,6.11*s,1.49,38.39,1.11,s>0?red:blue)
    for(const [x,z,h] of [[17,33,11],[35,31,14],[41,13,9],[43,-7,16],[13,17,12],[22,6,9],[41,-35,13]])b.tree(x*s,z,h)
    for(let i=0;i<3;i++){
      bench(b,s*(7+5*i),24.35,pi)
      easel(b,s*(6.87+3.48*i),0,11.55+Math.sin(i*2),i+(s>0?1:0),-s*.28)
    }
    b.solid(6*s,0,30,.23,5.28,.25,wood,'wood')
    pennants(b,6*s,5.22,30,30*s,5.32,31,21)
  }
  pennants(b,-6,5.21,30,6,5.21,30,16)
  b.sign(0,3.29,38.03,11.92,1.09,'চারুকলা অনুষদ  •  ঢাকা বিশ্ববিদ্যালয়',green,milk)
  b.box(0,3.19,37.89,11.94,1.31,.24,iron,'metal')

  // Pilotis hold the gallery clear of the shaded outdoor studios.
  b.room(0,0,-24.64,64,4.26,26.22,5,.67)
  b.room(0,4.49,-24.65,64,4.12,26.22,5,.73)
  b.box(0,.053,-24.65,65,.038,26.23,0xbbaca0,'tile')
  b.solid(0,4.19,-24.65,65,.3,26.23,0xd8d3c2,'stone')
  b.floor(0,4.49,-24.65,65,26.23)
  b.box(0,8.51,-24.65,66,.32,27.57,0xc4b9a6,'stone')
  b.solid(0,0,-37.56,64,8.51,.28,clay,'brick')
  b.box(0,2.98,-11.59,10.41,1.27,.23,wood,'wood')
  b.sign(0,3.08,-11.43,10.11,.99,'জয়নুল গ্যালারি  •  Zainul Gallery',slate,milk)
  b.solid(0,0,-26.41,11.96,3.65,.21,0xe3d5bf)
  canvas(b,0,.99,-26.27,4.33,2.43,2)
  press(b,0,0,-24.71,1)
  b.sign(0,.54,-24.069,2.49,.24,'ছাপচিত্র  •  Block printing',green,milk)
  for(const s of sides){
    b.solid(s*31.83,0,-24.66,.34,8.51,26.01,clay,'brick')
    b.solid(s*8.21,0,-26.41,4.43,3.71,.39,clay,'brick')
    owl(b,s*8.21,.16,-26.11,1.46,s>0?amber:blue)
    for(let i=0;i<6;i++){
      const x=s*(2.64+i*5.28)
      for(const z of [-12.51,-28.61]){
        const column=i===2&&z>-13?x+1.98*s:x
        b.cyl(column,0,z,.274,8.53,stone,.274,12,'stone')
        b.block(column,0,z,.51,8.53,.51)
      }
      if(i===1){
        b.box(x,7.34,-16.84,5.29,1.17,.28,clay,'brick')
        b.sign(x,7.46,-16.67,4.38,.76,'শিল্পীর কর্মশালা',green,milk)
      }else{
        b.solid(x,4.49,-16.84,5.29,4.02,.28,clay,'brick')
        b.box(x,5.06,-16.6,4.37,2.62,.18,0x355052,'glass')
        for(let j=-2;j<=2;j++)b.box(x+j*.92,5.04,-16.44,.083,2.71,.076,iron,'metal')
        for(const y of [5.04,7.66])b.box(x,y,-16.34,4.51,.094,.67,milk)
      }
      for(let j=-3;j<=3;j++)b.box(x+j*.739,7.93,-16.64,.51,.28,.19,slate)
      if(i!==2)b.solid(x,4.49,-11.83,5.28,.98,.17,clay,'brick')
      if(i!==2)b.box(x,5.46,-11.83,5.37,.123,.32,milk)
      b.box(x,4,-20.81,2.76,.169,.32,milk,'light')
      b.box(x,4,-32.12,2.76,.169,.32,milk,'light')
      canvas(b,x,.94,-37.38,3.22,2.24,i+(s<0?1:3))
      canvas(b,x,5.26,-37.38,3.22,2.24,i+(s>0?1:3))
      b.box(x,8.34,-27.11,2.67,.153,.34,milk,'light')
    }
    for(let i=0;i<4;i++){
      press(b,s*(4.14+i*6.98),4.49,-24.58,i%2)
      easel(b,s*(6.92+i*6.98),4.49,-30.41,i+3,-s*.21)
    }
    b.stairs(s*13.2,0,-6.88,3.04,4.49,9.35,stone)
    for(const j of sides){
      const x=s*13.2+1.48*j
      b.beam(x,.94,-2.2,x,5.43,-11.57,.059,iron)
      b.beam(x,.43,-2.2,x,4.92,-11.57,.034,iron)
      for(let k=0;k<=8;k++)b.cyl(x,k*4.49/8,-2.2-k*9.35/8,.039,.96,iron,.039,8)
      b.block(s*13.2+j*2.14,4.49,-11.83,.99,.94,.16)
      b.box(s*13.2+j*2.14,4.49,-11.83,.99,.94,.16,clay,'brick')
    }
    for(let i=0;i<4;i++)easel(b,s*(15.4+i*3.72),0,-22.38,i+s+1,-s*.14)
    // The brick studio wing follows the garden in a gentle arc.
    for(let i=-2;i<=2;i++){
      const a=i*.188
      b.with(s*(39.18*Math.cos(a)-10.8),0,6.15+39.18*Math.sin(a),a*s,()=>{
        b.solid(s*3.72,0,0,.27,3.62,7.78,clay,'brick')
        b.box(0,.04,0,7.84,.033,7.71,stone,'tile')
        b.box(0,3.69,0,8.23,.23,8.12,milk)
        b.cyl(-s*3.45,0,3.3,.15,3.71,stone,.15,12)
        canvas(b,0,.71,0,2.31,1.74,i+2)
        b.solid(0,0,0,2.57,2.73,.14,wood,'wood')
      })
    }
  }
  for(const x of [-26,-13,0,13,26])b.box(x,8.84,-24.65,.24,.44,25.97,clay,'brick')
  for(let i=0;i<3;i++){
    b.person(4.84+i*3.95,21.56-i*.33,i*.8)
    b.person(-2.41-i*4.12,-21.13,i*.91+2.23)
  }
  b.person(-4.42,-13.91,.1,4.49)
  b.person(6.37,-14.08,.2,4.49)
}

function cup(b,x,y,z,i){
  const tint=i%2?milk:0xcc9059
  b.cyl(x,y,z,.112,.021,milk,.112,8)
  b.cyl(x,y+.021,z,.057,.119,tint,.075,8)
  b.cyl(x,y+.14,z,.068,.006,0x814025,.068,8)
  b.box(x+.084,y+.062,z,.047,.048,.028,tint)
}
function tea(b,x,z){
  b.with(x,0,z,0,()=>{
    b.solid(0,.048,0,5.34,.93,1.15,wood,'wood')
    b.box(0,.97,0,5.51,.107,1.26,0xcdaf84,'stone')
    for(let i=0;i<6;i++){
      cup(b,-1.94+i*.284,1.079,.263,i)
      const k=1.01+(i%3)*.43,j=Math.floor(i/3)*.443
      b.cyl(k,1.078,j-.21,.19,.34,0xb46934,.19,12)
      b.cyl(k,1.404,j-.21,.212,.043,red,.212,12)
      for(let t=0;t<3;t++)b.cyl(k,1.12+t*.091,j-.21,.197,.026,amber,.197,12)
    }
    b.ball(.33,1.081,0,.251,.205,.251,iron)
    b.beam(.21,1.31,0,-.07,1.57,0,.059,iron)
    b.cyl(.33,1.46,0,.15,.06,iron,.15,12)
    b.ball(.33,1.52,0,.071,.057,.071,wood)
    b.person(-.56,-1.28,.19)
  })
}
function modhu(b){
  b.room(0,0,-3.55,29,4.67,17,4,.83)
  b.box(0,-.064,0,41.89,.083,31.93,0x908270,'stone')
  path(b,0,10,5,11)
  b.box(0,.039,-3.47,29.84,.039,17.23,0xb99a7c,'tile')
  b.solid(0,0,-11.99,29.78,4.55,.25,clay,'brick')
  for(const s of sides){
    b.solid(s*14.76,0,-3.47,.26,4.55,17.24,clay,'brick')
    b.solid(s*8.54,0,4.98,12.41,1.19,.31,red,'brick')
    b.box(s*8.54,1.17,4.98,12.62,.116,.53,milk)
    b.box(s*8.54,3.4,4.98,12.61,1.16,.34,clay,'brick')
    for(let i=0;i<4;i++){
      const x=s*(2.54+i*3.99)
      b.solid(x,0,5,.45,4.45,.57,clay,'brick')
      for(const y of [.33,1.27,3.2,4.25])b.box(x,y,5,.52,.137,.69,stone)
      if(i<3)for(let j=0;j<8;j++)b.cyl(x+s*(.53+.43*j),1.22,5,.026,2.23,iron,.026,8,'metal')
      b.box(x,.79,-11.74,2.52,2.71,.19,slate,'glass')
      for(let j=-1;j<=1;j++)b.box(x+j*.65,.79,-11.6,.059,2.71,.11,wood,'wood')
      b.box(x,2.59,-11.56,2.64,.081,.11,wood,'wood')
      b.box(x,3.51,-11.55,3,.14,.62,milk)
      b.beam(x,4.33,-12.74,x,6.86,-3.46,.12,wood)
      b.beam(x,4.33,5.82,x,6.86,-3.46,.12,wood)
      b.beam(x,4.33,5.82,x,4.33,-12.74,.11,wood)
    }
    // Ridge and deep overhang, corrugated iron panels on visible timber trusses.
    const edge=-3.46+s*9.58
    quad(b,[-15.84,4.24,edge],[15.84,4.24,edge],[15.84,6.93,-3.46],[-15.84,6.93,-3.46],0x6a7476)
    for(let i=-25;i<=25;i++)b.beam(i*.612,4.24,edge,i*.612,6.93,-3.46,.041,0x838982)
    b.tri([s*14.76,4.43,-11.98],[s*14.76,4.43,5.04],[s*14.76,6.86,-3.46],clay)
    b.box(0,4.07,edge,31.77,.28,.17,red)
    for(let i=0;i<3;i++)for(let j=0;j<3;j++){
      const x=s*(4.13+i*4.14),z=2.13-j*4.34
      b.solid(x,.762,z,2.82,.108,1.23,wood,'wood')
      for(const d of sides){
        b.solid(x,.436,z+d*1.01,2.73,.106,.39,0x634335,'wood')
        b.box(x+d*1.05,0,z,.123,.778,1.12,wood,'wood')
        for(const v of sides)b.box(x+d*1.05,0,z+v*1.01,.129,.449,.31,wood,'wood')
        cup(b,x+d*.83,.871,z+.264*d,i+j)
      }
      b.box(x-.16,.871,z,.603,.056,.46,milk,'plain',i*.63)
      for(let k=0;k<4;k++)b.box(x-.21,.93,z-.159+k*.072,.368,.003,.028,iron)
      b.box(x,4.19,z,2.05,.092,.18,0xfbe9b6,'light')
    }
    for(let j=1;j<3;j++){
      const x=s*(2.72+j*4.31)
      b.box(x,3.47,5.19,2.31,.81,.09,milk)
      b.sign(x,3.5,5.27,2.2,.71,['সাংস্কৃতিক সন্ধ্যা','কবিতা পাঠ','বইমেলা'][j],j%2?slate:milk,j%2?milk:red)
    }
    b.tree(s*15.8,10.97,12.26)
    b.tree(s*18.76,-1.18,9.55)
    bench(b,s*7.69,8.85)
    b.person(s*6.07,9.65,.52*s)
    b.person(s*10.76,-4.42,2.74*s)
  }
  b.box(0,3.03,5.67,6.78,.99,.21,0x7c332c)
  b.sign(0,3.1,5.81,6.63,.87,'মধুর ক্যান্টিন',0x7c332c,milk)
  b.sign(0,2.62,5.81,5.36,.49,'ঢাকা বিশ্ববিদ্যালয়',milk,red)
  tea(b,0,-6.98)
  b.sign(0,.39,-6.38,3.8,.49,'চা  •  সিঙ্গারা  •  মিষ্টি',green,milk)
  b.box(0,2.14,-11.31,6.22,1.22,.21,wood,'wood')
  b.sign(0,2.22,-11.18,6.02,1.04,'মধুর ক্যান্টিন  •  ঢাকা বিশ্ববিদ্যালয়',milk,red)
  b.person(1.63,-4.11,2.93)
  b.person(-5.95,-1.61,.1)
  b.person(8.69,4.09,2.29)
}
function hakim(b){
  b.box(0,-.064,0,47.83,.086,37.94,grass,'grass')
  path(b,0,3,4.23,31.48)
  path(b,0,-4.03,45.86,3.88)
  path(b,0,12.21,46.13,3.91)
  for(const s of sides){
    path(b,s*17.41,4.12,3.22,18.03)
    // Circular brick seat under a spreading canopy. Open ends allow entry.
    b.tree(s*10.41,4.44,15.39)
    b.tree(s*21.13,12.03,11.81)
    b.tree(s*18.83,-9.72,14.8)
    b.tree(s*5.37,-15.94,13.61)
    const r=4.67
    for(let j=0;j<24;j++){
      if(j%6===0)continue
      const a=j*pi/12,x=s*10.41+r*Math.sin(a),z=4.44+r*Math.cos(a)
      b.solid(x,0,z,1.22,.392,.64,clay,'brick',a)
      b.box(x,.392,z,1.24,.089,.71,stone,'stone',a)
    }
    // Books on woven mats, with piles of old paperbacks behind.
    const x=s*10.46
    b.box(x,.025,-8.41,7.84,.054,4.03,0xaa8864,'wood')
    for(let i=0;i<18;i++)for(let j=0;j<5;j++){
      const px=x+(i-8.5)*.409,pz=-8.44+(j-2)*.72
      const col=[green,red,blue,wood,milk,orange][(i*5+j*3+Math.floor(i/2))%6]
      b.box(px,.08,pz,.339,.061+.033*(i%3),.51,milk)
      b.box(px,.141+.033*(i%3),pz,.349,.02,.521,col,'plain')
    }
    b.solid(x,0,-11.15,7.82,.87,1.03,wood,'wood')
    for(let j=0;j<19;j++){
      const px=x+(j-9)*.38
      b.box(px,.87,-11.19,.368,.107*(j%5+1),.634,milk)
      b.box(px,.87+.107*(j%5+1),-11.19,.389,.06,.66,[green,red,blue][j%3])
    }
    b.sign(x,1.98,-11.37,5.34,.961,s<0?'পুরোনো বই':'পত্রিকা ও সাময়িকী',s<0?green:blue,milk)
    for(const j of sides)b.cyl(x+j*2.34,0,-11.48,.042,3.03,wood,.042,8)
    b.person(x,-10.11,.22)
    b.person(s*5.1,6.54,1.64*s)
    b.person(s*10.57,10.62,2.88)
    b.person(s*12.51,4.78,-1.91)
    b.person(s*14.42,-5.38,1.41)
    b.cyl(3.51*s,0,-7.57,.061,3.36,wood,.061,8)
    b.cyl(3.51*s,0,-11.64,.061,3.94,wood,.061,8)
    pennants(b,3.51*s,3.36,-7.57,18.83*s,4.67,-9.72,17)
  }
  tea(b,0,-8.21)
  for(let i=0;i<14;i++){
    const x=-3.78+i*.54
    quad(b,[x,3.23,-7.01],[x+.54,3.23,-7.01],[x+.54,3.99,-12.1],[x,3.99,-12.1],i%2?milk:green)
    b.box(x+.27,2.96,-7,.55,.27,.079,i%2?milk:green)
  }
  b.sign(0,2.38,-7.42,6.71,.67,'হাকিম চত্বর  •  চা ও নাশতা',red,milk)
  b.sign(0,.31,-7.61,4.71,.502,'লেবু চা  •  মালাই চা  •  ফুচকা',green,milk)
  b.person(-2.94,-5.89,2.52)
  b.person(3.04,-5.48,-2.34)
}
