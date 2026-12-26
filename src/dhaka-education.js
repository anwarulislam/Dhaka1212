// Street-facing buildings of four campuses. Each uses the projected site
// centre or a place on its campus with room for the public approach.
// Survey notes and the references for each elevation are in docs/dhaka-education.md.
export const sites=[
  {id:'bangla-academy',name:'Bangla Academy',bn:'বাংলা একাডেমি',civic:'academy',
   x:-260,z:3340,yaw:2.3,w:58,d:66,spawn:[0,31],meet:[-3,27],build:burdwan},
  {id:'shilpakala',name:'Bangladesh Shilpakala Academy',bn:'বাংলাদেশ শিল্পকলা একাডেমি',civic:'academy',
   x:524,z:2853,yaw:2.95,w:70,d:76,spawn:[0,36],meet:[3,31],build:theatre},
  {id:'viqarunnisa',name:'Viqarunnisa Noon School & College',bn:'ভিকারুননিসা নূন স্কুল এন্ড কলেজ',civic:'school',
   x:706,z:1976,yaw:-.038,w:76,d:100,spawn:[0,48],meet:[-2.6,45],build:viqarunnisa},
  {id:'st-joseph',name:'St. Joseph Higher Secondary School',bn:'সেন্ট যোসেফ উচ্চ মাধ্যমিক স্কুল',civic:'school',
   x:-3028,z:42,yaw:3.19,w:98,d:66,spawn:[0,31.5],meet:[2.7,29],build:joseph}
]

const sides=[-1,1],pi=Math.PI
const milk=0xfff6e1,stone=0xdbcdb7,sand=0xc6b7a5,metal=0x46515a,ink=0x263541,cream=0xede5cc
const concrete=0xaea696,bark=0x584535,black=0x2b2b27,green=0x146246
function grounds(b,a,path,grass){
  b.box(0,-.092,0,a.w-.1,.103,a.d-.1,grass,'grass')
  b.box(0,.012,a.d*.25,path,.033,a.d*.5,sand,'tile')
  for(const s of sides){
    b.box(s*(path*.5+.08),.007,a.d*.25,.16,.106,a.d*.5,stone,'stone')
    for(const z of [-.38,.22,.39])b.tree(s*(a.w*.5-5),a.d*z,8.5+Math.sin(z*53+s)*1.6)
  }
}
function bench(b,x,z){
  b.solid(x,.39,z,2.84,.12,.64,bark,'wood')
  for(const s of sides)b.box(x+s,0,z,.2,.42,.49,concrete,'stone')
}
function plaque(b,x,z,w,title,subtitle){
  b.solid(x,0,z,w+.19,1.55,.4,stone,'stone')
  b.sign(x,.26,z+.21,w,1.22,title+'\n'+subtitle,green,milk)
}
function shutters(b,x,y,z){
  b.box(x,y,z,1.38,2.32,.09,ink,'darkglass')
  b.arch(x,y,z+.09,1.65,2.87,.135,.22,milk)
  for(const s of sides){
    b.box(x+s*.351,y,z+.083,.66,1.84,.09,0xc5c6bc,'wood')
    if(!b.distant)for(let i=0;i<8;i++)b.box(x+s*.351,y+.14+.21*i,z+.145,.56,.043,.068,0xa6aaa5)
  }
  b.box(x,y-.132,z+.053,1.79,.13,.3,milk,'stone')
}

// Burdwan House. Three open bays on the left and one shuttered bay on
// the right. The portico curves round to meet the long side galleries.
function arcade(b,count){
  for(let k=0;k<3;k++){
    const y=k*4.22
    for(let j=0;j<count;j++){
      const x=(j-(count-1)*.5)*3.54
      b.arch(x,y,0,3.54,3.98,.294,.48,milk)
      b.box(x,y+3.98,0,3.57,.26,.49,cream)
      // Fill above the springing of the semicircle up to the lintel.
      for(const s of sides)for(let i=0;i<7;i++){
        const curve=t=>[x+s*1.77*Math.cos(pi*t/14),y+2.21+1.77*Math.sin(pi*t/14),.237]
        const p=curve(i),q=curve(i+1),u=[p[0],y+3.98,.237],v=[q[0],y+3.98,.237]
        b.tri(p,q,u,cream);b.tri(u,q,v,cream)
      }
      if(!k)continue
      b.box(x,y+.777,0,3.42,.13,.24,milk)
      b.box(x,y,0,3.48,.16,.27,milk)
      if(!b.distant)for(let n=-3;n<=3;n++){
        b.cyl(x+.367*n,y+.15,0,.06,.63,milk,.06,8)
        b.cyl(x+.367*n,y+.22,0,.093,.275,cream,.093,8)
      }
    }
    for(let j=0;j<=count;j++){
      const x=(j-count*.5)*3.54
      b.solid(x,y,0,.53,3.96,.57,milk)
      b.box(x,y+1.98,0,.765,.16,.685,stone)
      b.box(x,y+3.8,0,.739,.22,.66,milk)
    }
    b.box(0,y+4.04,0,count*3.54+.69,.18,.87,milk)
    b.box(0,y+3.95,0,count*3.54+.6,.08,.67,stone)
  }
}
function burdwan(b,a){
  grounds(b,a,6.8,0x819353)
  for(const s of sides){b.tree(s*15,13,10);bench(b,10*s,17)}
  plaque(b,-7.8,20,6.75,a.bn,'Bangla Academy · বর্ধমান হাউস')
  b.with(0,0,-6,-.32,()=>{
    b.solid(1.35,0,-3,13.3,12.66,23,cream)
    b.solid(5.29,0,10.32,5.42,12.66,3.76,cream)
    b.solid(-2.32,0,9.33,9.86,12.66,2.46,cream)
    b.with(-8.24,0,-.75,-pi/2,()=>{
      arcade(b,5)
      for(let k=0;k<3;k++)for(let i=-2;i<=2;i++)shutters(b,i*3.54,k*4.22+.4,-2.92)
    })
    b.with(8.24,0,-1.65,pi/2,()=>{
      for(let k=0;k<3;k++)for(let i=-2;i<=2;i++)shutters(b,i*4.13,k*4.22+.52,-.202)
    })
    b.solid(-8.96,0,-12,7.34,8.42,4.8,cream)
    b.box(-8.96,8.42,-12,7.72,.28,5.1,milk)
    shutters(b,-10.56,4.76,-9.58)
    b.with(-2.7,0,12.22,0,()=>arcade(b,3))
    for(let k=0;k<3;k++){
      const y=k*4.22
      shutters(b,5.4,y+.57,12.215)
      for(let n=-1;n<=1;n++)shutters(b,n*3.54-2.7,y+.33,10.58)
      b.box(0,y+4.03,-1.1,16.94,.21,27.46,milk)
      b.box(0,y+3.88,-1.1,16.78,.145,27.2,stone)
      for(let i=0;i<8;i++)b.box(7.84,y+i*.48,12.22,.66,.443,.18,0xf7eedb)
    }
    b.box(0,12.65,-1.1,16.63,.72,27.02,milk)
    b.box(0,13.34,-1.1,17.03,.22,27.49,stone)
    // Broad, low curved treads below the half-round carriage porch.
    for(let i=0;i<3;i++)b.cyl(0,i*.075,12.5,5.94-i*.34,.08,i===2?sand:0xa04f3b,5.94-i*.34,32,'tile')
    for(const x of [-3.69,-2.17,2.17,3.69]){
      const z=12.48+Math.sqrt(16-x*x)
      b.block(x,.225,z,.57,4,.57)
      for(const [y,r,h,col] of [[.22,.452,.22,black],[.44,.35,.21,milk],[.65,.287,3.14,milk],[3.79,.39,.16,stone],[3.95,.47,.17,milk]])b.cyl(x,y,z,r,h,col,r,12)
    }
    for(const [y,r,h,col] of [[4.09,4.54,.25,stone],[4.34,4.48,.36,cream],[4.7,4.6,.087,milk]])b.cyl(0,y,12.48,r,h,col,r,32)
    for(let j=0;j<=26;j++){
      const t=pi*j/26,x=4.34*Math.cos(t),z=12.48+4.34*Math.sin(t)
      b.cyl(x,4.78,z,j%13===0?.234:.075,.82,milk)
      if(j<26){
        const u=t+pi/26
        b.beam(x,5.63,z,4.34*Math.cos(u),5.63,12.48+4.34*Math.sin(u),.114,milk)
      }
    }
  })
  b.person(-5.85,15,.2);b.person(6.8,11,-.9)
}

// National Theatre Hall, Segunbagicha. Twin stairs frame the centre rail.
// The space frame hangs from the projecting fascia above a blue glass foyer.
function theatre(b,a){
  grounds(b,a,15,0x698543)
  const blue=0x246888,warm=0xf3e1b0,steel=0xb6c4c4
  b.solid(0,0,-17,50,14.9,30,cream)
  b.box(0,14.87,-19,28,6.6,21,0xcbbfa7)
  b.box(0,21.46,-19,28.7,.48,21.6,milk)
  b.box(0,.02,12,47,.1,27,0xbeb9b2,'tile')
  b.solid(0,0,-.3,24,12.8,5.4,blue,'glass')
  for(const s of sides){
    for(let i=0;i<3;i++){
      const x=s*(13.96+i*3.96),z=1.5-i*1.1
      b.solid(x,0,z-2.24,3.95,12.53,4.48,blue,'glass')
      b.box(x,3,z-.26,4.29,1,1.04,warm)
      b.box(x,4,z-.24,4.4,.16,1.24,stone)
      b.box(x+s*1.81,4,z,.31,8.75,.76,milk)
      b.box(x,12.34,z,4,1.06,5.39,milk)
      if(!b.distant)for(let j=0;j<5;j++)b.box(x-1.6+.78*j,12.12,z+1.56,.27,.27,2.62,stone)
    }
    for(let i=0;i<3;i++){
      const x=s*(14.22+i*3.86),z=2.32-i*1.1
      b.box(x,2.82,z-.44,3.36,.68,.87,0x812c3d,'metal')
      b.sign(x,2.82,z,3.36,.68,i===0?'টিকিট কাউন্টার':i===1?'মহড়া কক্ষ':'প্রদর্শনী',0x812c3d,milk)
    }
    b.solid(s*10.1,0,6.18,4.5,3.08,7.4,warm)
    b.solid(s*8.2,0,12.7,.59,3.64,6,warm)
    b.stairs(3.99*s,0,12.7,7.88,3.1,6.06,0xc5bdae)
    for(const x of [7.81*s,.16*s]){
      b.beam(x,4.09,9.7,x,1,15.71,.068,steel)
      for(let j=0;j<=3;j++)b.cyl(x,3.05-j,9.76+1.96*j,.041,1.08,steel)
    }
    b.solid(8.38*s,3.05,5.69,.68,9.38,.67,cream)
    bench(b,12.15*s,19.24)
  }
  b.block(0,0,12.7,.22,4.21,5.9)
  b.box(0,0,6,16,3.1,7.44,stone,'stone')
  b.floor(0,3.1,6,16,7.44)
  b.box(0,12.32,3.86,25,2.35,6.5,milk)
  b.sign(0,12.59,7.13,15.8,1.98,'জাতীয় নাট্যশালা\n'+a.bn,'transparent',ink)
  for(let j=-6;j<=6;j++)b.box(j*1.94,3.1,2.442,.067,9.2,.13,steel,'metal')
  for(const y of [6.15,9.3])b.box(0,y,2.467,23.96,.077,.127,steel,'metal')
  for(let i=-4;i<=4;i++){
    b.box(i*1.685,3.11,2.61,1.639,2.94,.17,0x134059,'darkglass')
    if(!b.distant)b.box(i*1.685-.54,4.32,2.74,.047,.43,.069,steel,'metal')
  }
  for(const y of [10.63,11.98])for(let j=0;j<=4;j++)b.box(0,y,3.2+j*1.56,19.6,.104,.099,steel,'metal')
  for(let i=0;i<=12;i++){
    const x=(i-6)*1.62
    for(const y of [10.63,11.98])b.box(x,y,6.32,.095,.105,6.33,steel,'metal')
    if(!b.distant)for(let j=0;j<4;j++){
      const z=3.2+j*1.56
      b.beam(x,10.69,z,x,12,z+1.56,.047,steel)
      if(i<12)b.beam(x,10.69,z+1.56,x+1.62,12,z+1.56,.047,steel)
    }
  }
  plaque(b,12,27,9.44,a.bn,a.name)
  b.person(-4,5.4,.07,3.1);b.person(5,18.7,-.93)
}

// A pair of original schoolyard murals. The book and the sun are geometry,
// so the wall retains its colour even on a device with no web fonts.
function mural(b,x,z,day){
  b.solid(x,0,z,10,2.78,.38,milk)
  b.box(x,.27,z+.201,9.8,2.31,.039,day?0x53aebf:0x274b76)
  const at=(u,v,t=0)=>[x+u,v,z+.23+t]
  for(let i=0;i<20;i++){
    const sun=t=>at(2.2+.66*Math.cos(pi*t/10),1.73+.66*Math.sin(pi*t/10))
    b.tri(at(2.2,1.73),sun(i),sun(i+1),day?0xffd34a:0xf77b4c)
  }
  for(let i=0;i<9;i++){
    const u=i-4,h=.55+.33*Math.sin(i*2+1)+.1*Math.cos(i)
    b.tri(at(u-1,.29,.01),at(u,h+.44,.01),at(u+.94,.29,.01),i%2?0x298257:0x134963)
  }
  for(const s of sides){
    const base=at(-1,.68,.02),edge=at(-1+s*1.67,.98,.02),top=at(-1+s*1.67,2.08,.02),spine=at(-1,1.74,.02)
    b.tri(base,edge,top,s<0?0xe85a42:0xeeb23c)
    b.tri(base,top,spine,s<0?milk:stone)
  }
}
function viqarunnisa(b,a){
  grounds(b,a,7.7,0x759251)
  const blue=0x25589a,sky=0x87adc6,navy=0x153e6b
  // White galleries and open assembly yard behind the blue Bailey Road gate.
  b.solid(0,0,-34,61,16.8,15,cream)
  b.solid(-25,0,-4,11,13,45,0xe9dfc6)
  for(let k=0;k<4;k++){
    const y=k*4.15
    b.box(0,y+3.8,-25.2,61.3,.41,4.11,milk)
    b.box(0,y+.07,-23.6,60.6,.907,.24,cream)
    for(let j=-7;j<=7;j++){
      const x=j*4
      b.box(x,y+.48,-26.42,2.64,2.62,.23,ink,'darkglass')
      b.solid(x-1.55,y,-23.64,.33,3.88,.46,milk)
      if(!b.distant)b.box(x,y+1.34,-23.59,4,.074,.08,metal,'metal')
    }
    if(k<3){
      b.box(-19.45,y+3.83,-4,2.89,.42,45,milk)
      for(let j=-5;j<=5;j++)b.box(-19.42,y+.77,-4+4*j,.29,2.21,2.9,ink,'darkglass')
    }
  }
  b.block(0,0,-23.6,61,1.07,.24)
  b.box(0,0,-23.79,61,.12,5.47,stone,'tile')
  b.box(0,.013,-1,28,.053,38,0xb99577,'tile')
  for(const s of sides){
    b.box(13.55*s,.07,-1,.094,.018,37.4,milk)
    b.box(0,.07,-1+s*18.64,27.1,.018,.094,milk)
    b.tree(s*13.03,25,13.2);bench(b,s*8.81,12)
    b.solid(26.2*s,0,35,23.46,2.5,.39,cream)
    mural(b,10*s,35,s===1)
    b.solid(s*4.74,0,35,.66,4.77,.77,stone)
    b.cyl(s*3.1,0,35,.273,4.3,0x56748b)
    b.block(s*3.1,0,35,.55,4.3,.55)
    // The two hinged panels open into the grounds, leaving a central passage.
    for(const [x,z,yaw,w] of [[s*3.94,35,0,1.23],[s*2.6,33.62,-s*1.245,2.96]]){
      b.with(x,0,z,yaw,()=>{
        b.solid(0,0,0,w,3.13,.116,sky,'metal')
        if(!b.distant){
          for(const dx of [-.486,0,.486])b.box(dx*w,0,.067,.043,3.14,.057,navy,'metal')
          for(const dy of [.07,2.82,3.09])b.box(0,dy,.067,w,.061,.057,navy,'metal')
          for(const s of sides)for(const dir of sides)b.beam(0,1.54+s*1.15,.082,w*.48*dir,1.54,.082,.027,navy)
        }
      })
    }
  }
  b.box(0,4.1,35,11.3,.35,1.58,milk)
  b.box(0,4.42,35.55,11.78,1.84,.28,blue)
  b.sign(0,4.49,35.714,11.55,1.71,a.bn+'\nVIQARUNNISA NOON SCHOOL & COLLEGE',blue,milk)
  b.sign(0,3.87,35.84,6.82,.5,'১/এ, নিউ বেইলী রোড, ঢাকা',navy,milk)
  b.person(-4.8,28,.7);b.person(7.44,20,-1)
}

// Asad Avenue. The north academic block exposes its structure. Its brick
// reveals step back inside a white concrete frame. A parallel block and
// the projecting stair towers enclose a narrow central court.
function joseph(b,a){
  grounds(b,a,8.39,0x6d9055)
  const brick=0xa56850,clay=0xb15d3f,iron=0x283132
  b.solid(0,0,-21,76,15.92,10.22,stone)
  for(let k=0;k<4;k++){
    const y=k*3.96
    b.box(0,y+3.74,-15.63,76.54,.25,2.21,milk)
    for(let i=-8;i<=8;i++)b.box(i*4.39,y+.9,-15.86,3.8,2.37,.11,ink,'darkglass')
  }
  for(const s of sides){
    b.solid(20.53*s,0,-10,5.43,17.63,13.6,clay,'brick')
    b.box(20.53*s,1,-3.06,1.53,15,.42,ink,'glass')
    b.box(20.53*s,17.58,-10,5.98,.25,14.02,milk)
    b.solid(23.26*s,0,0,35.54,15.8,9,brick,'brick')
    for(let k=0;k<4;k++){
      const y=k*3.94
      b.box(23.26*s,y+3.8,0,35.97,.22,10.8,stone)
      for(let i=0;i<8;i++){
        const x=s*(7.7+i*4.43),gate=!k&&i===3
        const bottom=gate?0:.93
        b.box(x,y+bottom,4.56,2.87,3.12-bottom,.134,0x262c31,'darkglass')
        b.box(x,y+3.11,4.81,3.31,.783,.79,brick,'brick')
        if(!gate)b.box(x,y,4.81,3.31,.931,.78,brick,'brick')
        for(const dir of sides)b.box(x+dir*1.75,y,4.86,.693,3.87,.83,brick,'brick')
        if(!b.distant)for(let n=-3;n<=3;n++)b.box(x+n*.367,y+bottom,4.811,.042,3.08-bottom,.051,iron,'metal')
      }
    }
    for(let i=0;i<=8;i++)b.box(s*(5.52+i*4.43),0,5.14,.32,15.91,.44,milk)
    b.box(23.26*s,15.87,0,36.19,.39,11.04,stone)
    b.tree(13*s,15,9.1);bench(b,s*8.45,12)
    b.solid(26.89*s,0,21,43.57,1.64,.49,stone)
    b.solid(s*4.64,0,21,.946,4.53,.96,0xa99071,'stone')
    for(let i=0;i<7;i++){
      const u=s*(1.77+i*.365)
      b.box(u,0,21,.048,2.89,.046,iron,'metal')
    }
    b.block(s*3,0,21,2.48,2.82,.132)
    for(const y of [.25,2.39])b.box(s*3,y,21,2.55,.076,.095,iron,'metal')
  }
  b.box(0,11,-.4,11.54,3.97,5.6,0x9b4433,'brick')
  b.box(0,11.63,2.48,9.65,2.46,.18,0x42535e,'glass')
  b.box(0,4,21,10.28,1.36,1.09,0x826951,'stone')
  b.sign(0,4.154,21.56,9.96,1.05,'ST. JOSEPH HIGHER SEC. SCHOOL','transparent',0xffcd69)
  b.sign(0,3.52,21.47,7.85,.48,a.bn,0x594537,milk)
  b.sign(-6.5,1.062,21.28,2.5,.4,'97 ASAD AVENUE',ink,milk)
  b.person(5.93,10.59,-.87);b.person(-3,15,.7)
}
