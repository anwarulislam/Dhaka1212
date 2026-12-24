// Lake & Sky uses a common lift core and a continuous emergency stair between
// the parking podium and the studio. Heights coincide with the tower's bays.
const sides=[-1,1],pi=Math.PI,ash=0x91958f,iron=0x37434a,black=0x1c2429,ivory=0xe6ddcd,
  oak=0x875339,walnut=0x563729,stone=0xb3aaa2,glass=0x385b69,paper=0xf4f1e8,
  brass=0xc19b65,gold=0xf5ba3e,teal=0x176862,lamp=0xfff2cc,red=0xb44132

function plant(b,x,y,z,h=1){
  b.cyl(x,y,z,.224*h,.5*h,0x8e7a65,.334*h,12,'stone')
  b.cyl(x,y+.47*h,z,.343*h,.07*h,0xc2aa90,.343*h,12)
  b.cyl(x,y+.54*h,z,.311*h,.025*h,walnut,.311*h,12)
  for(let i=0;i<17;i++){
    const a=i*2.401,r=h*(.25+.17*Math.cos(i*2.13)),top=h*(1.23+.29*Math.sin(i*3.72))
    const u=x+Math.sin(a)*r,v=z+Math.cos(a)*r
    const start=[x,y+.5*h,z],mid=[u,y+top*.94,v],end=[u+(u-x)*.66,y+top,v+(v-z)*.66]
    for(const s of sides){
      const k=[u+s*Math.cos(a)*.085*h,y+top*.83,v-s*Math.sin(a)*.085*h]
      b.tri(start,k,mid,s<0?0x326337:0x518449)
      b.tri(mid,k,end,s<0?0x44763f:0x5c9954)
    }
  }
}
function lift(b,y,label,title){
  const high=y===4.55?3.31:3.85
  b.with(-9,y,-24.39,0,()=>{
    b.solid(0,0,-1.64,5.36,high,3.28,y===8.21?iron:walnut,y===8.21?'metal':'wood')
    for(const s of sides){
      b.box(s*.546,0,.036,1.078,2.47,.092,0xaeb8b6,'metal')
      b.box(s*1.21,0,.093,.18,2.65,.25,brass,'metal')
      b.box(s*1.91,.11,.042,1.029,high-.25,.111,black,'metal')
      b.box(s*1.91,1.02,.113,.2,.47,.071,ash,'metal')
      b.box(s*1.91,1.21,.162,.096,.091,.038,lamp,'light')
      b.box(s*2.49,0,.093,.069,high,.26,brass,'metal')
      for(let j=0;j<4;j++)b.box(s*(.453+j*.131),1.52,.093,.035,.97,.021,stone,'metal')
    }
    b.box(0,2.49,.122,2.57,.19,.244,brass,'metal')
    b.box(0,2.72,.083,4.59,.497,.111,iron,'metal')
    b.sign(0,2.743,.173,4.45,.423,label+'   •   '+title,iron,paper)
    b.sign(-1.9,1.69,.141,.94,.413,label,black,lamp)
    b.sign(1.9,1.69,.141,.94,.413,'লিফট',black,lamp)
    b.box(0,.016,.227,2.4,.022,.37,ash,'metal')
    b.box(0,high-.12,1.24,3.01,.1,.42,lamp,'light')
    if(y!==8.21)for(const s of sides)plant(b,s*2.93,.062,.31)
  })
}
function sofa(b,x,y,z,yaw,tint=0x6a6255){
  b.with(x,y,z,yaw,()=>{
    b.solid(0,.095,0,2.81,.259,.927,walnut,'wood')
    b.box(0,.344,-.37,2.83,.62,.236,tint)
    for(let k=-1;k<=1;k++){
      b.box(k*.813,.344,.077,.792,.204,.711,tint)
      b.box(k*.814,.529,-.229,.797,.414,.193,tint)
    }
    for(const s of sides)b.box(s*1.316,.26,.04,.207,.49,.863,tint)
  })
}
function lounge(b){
  b.room(0,.05,-15,31.36,4.26,37,4,.76)
  b.room(0,4.55,-20.4,31.39,3.43,27.38,4,.83)
  for(const s of sides){
    b.with(9*s,4.55,-15,0,()=>{
      b.box(s*2.21,.71,0,5.61,.109,2.49,0xbb946c,'wood')
      for(let i=0;i<4;i++){
        const x=(.19+1.22*i)*s
        b.cyl(x,.82,0,.268,.028,ivory,.268,12)
        b.cyl(x,.85,0,.187,.033,0xcb8b47,.187,12)
        b.cyl(x+.34,.82,.37,.065,.211,paper,.065,8)
        b.box(x+.33,.828,-.24,.119,.018,.321,teal)
      }
      for(const j of sides)sofa(b,s*2.23,0,j*1.75,j>0?pi:0)
    })
    sofa(b,s*11.44,.085,-3.71,-s*pi/2)
    sofa(b,s*11.44,.085,-7.73,-s*pi/2)
    for(const z of [-3.71,-7.73]){
      const x=s*9.63
      b.cyl(x,.159,z,.37,.42,black,.37,12,'metal')
      b.cyl(x,.579,z,.701,.073,brass,.701,12,'metal')
      b.box(x,.651,z,.39,.048,.281,paper,'plain',.47)
      b.box(x,.7,z,.38,.021,.279,teal,'plain',.47)
    }
    plant(b,s*5.63,.09,-16.25,1.23)
    plant(b,s*14.27,4.55,-7.85,1.24)
    b.box(s*11.5,4.55,-33.63,7.2,3.3,.16,oak,'wood')
    b.box(s*11.5,5.24,-33.48,5.86,1.86,.147,glass,'glass')
    b.box(s*7.28,4.55,-7.91,2.61,.065,1.36,0xb88d5b,'wood')
    b.box(s*3.16,1.27,-13.57,.12,.521,.137,brass,'metal')
  }
  b.sign(-3.49,1.51,-13.393,2.37,.54,'←  Lift  •  লিফট',walnut,lamp)
  b.sign(2.89,1.51,-13.393,2.83,.54,'Dining  •  রেস্তোরাঁ',walnut,lamp)
  for(let i=-2;i<=2;i++){
    b.box(i*1.71,.13,-33.62,1.68,3.93,.15,walnut,'wood')
    b.box(i*1.71,2.33,-33.46,1.64,.025,.411,lamp,'light')
    for(let j=0;j<4;j++)b.box(i*1.71+.31*(j-1.5),1.31,-33.49,.21,.39,.19,i%2?teal:brass,'metal')
    b.box(i*1.71,1.22,-33.34,1.68,.074,.48,oak,'wood')
  }
  b.solid(0,4.55,-29.31,8.93,.981,1.16,walnut,'wood')
  b.box(0,5.53,-29.31,9.13,.126,1.32,ivory,'tile')
  b.sign(0,4.92,-28.71,3.71,.433,'LAKE & SKY   •   COFFEE',walnut,paper)
  b.person(-.73,-30.61,0,4.55)
  b.with(0,4.55,-13.68,0,()=>{
    b.solid(0,0,0,3.17,.968,1.156,walnut,'wood')
    b.box(0,.968,0,3.22,.077,1.22,ivory,'stone')
    b.sign(0,.367,.591,2.92,.34,'SKY LOUNGE',walnut,lamp)
    b.box(.54,1.047,.097,.61,.029,.413,paper,'plain',.12)
    b.box(.63,1.078,.071,.057,.027,.32,brass,'metal',-.7)
    b.box(-.82,1.05,-.08,.52,.031,.38,iron,'metal')
    b.box(-.82,1.08,.09,.52,.291,.04,ash,'metal')
    b.person(0,-1.12,.04)
  })
}

// Resident vehicles use the shared traffic mesh library while P1 is visible.
// The static floor plan and the visible cars both use the same bay positions.
export const occupiedBays=[
  [-11,-11,0xd1d2ce],[-5,-11,0x284a66],[1,-11,0x7b3535],
  [10,-11,0x44494f],[-2,-29,0x263238],[4,-29,0x8f9c99],[10,-29,paper]
]
function podium(b){
  b.room(0,8.21,-17,31.54,3.82,41,5,.13)
  b.room(0,12.26,-17,31.54,3.87,41,5,.67)
  b.solid(0,7.95,-17,31.55,.26,41,0x868780,'stone')
  b.floor(0,8.21,-17,31.55,41)
  // A real cut-out in the office slab avoids a false ceiling across the stairs.
  const slab=(x,z,w,d)=>{
    b.solid(x,12.01,z,w,.25,d,0xbab7ae,'tile')
    b.floor(x,12.26,z,w,d)
  }
  slab(2,-17,27.55,41)
  slab(-13.775,-10.24,4,27.48)
  slab(-13.775,-35.01,4,4.98)
  b.stairs(-13.62,8.21,-28,3.06,4.05,9.04,ash)
  b.solid(-11.87,8.21,-28,.16,5.12,9.04,ash)
  b.solid(-13.76,12.26,-23.51,3.91,1.07,.153,ash)
  for(const s of sides){
    const x=-13.62+1.45*s
    b.beam(x,9.17,-23.48,x,13.22,-32.52,.054,iron)
    for(let j=0;j<=8;j++)b.cyl(x,8.21+j*4.05/8,-23.48-j*9.04/8,.034,.953,iron,.034,8)
    for(let i=0;i<2;i++){
      const y=8.21+i*4.05
      b.solid(s*15.592,y,-17,.347,4.07,41,ash,'stone')
      b.solid(0,y,20.34*s-17,31.55,1.13,.32,iron,'metal')
      b.box(0,y+.042,20.51*s-17,31.55,1.01,.176,0x476b7b,'darkglass')
      b.box(0,y+1.118,20.36*s-17,31.64,.096,.48,ash,'metal')
      b.box(0,y+3.51,20.34*s-17,31.55,.49,.43,iron,'metal')
      for(let j=-6;j<=6;j++){
        b.box(j*2.596,y,20.36*s-17,.13,3.98,.49,ash,'metal')
        b.box(s*15.37,y,j*3.04-17,.074,3.9,.185,iron,'metal')
        if(!i)for(let n=0;n<4;n++)b.box(j*2.596,y+1.42+n*.53,20.38*s-17,2.62,.18,.22,iron,'metal')
      }
    }
  }
  b.sign(-13.55,12.54,-23.389,3.17,.51,'↓  P1  •  Parking',teal,ivory)
  b.sign(-13.55,10.28,-23.47,3.17,.51,'↑  3  •  Studio',teal,ivory)
}
function parking(b){
  b.with(0,8.21,0,0,()=>{
    for(const z of [-11,-29]){
      for(let i=-5;i<=3;i++){
        const x=4+3*i
        if(z===-29&&x< -4)continue
        for(const s of sides){
          b.box(x+1.466*s,.007,z,.084,.014,6.13,paper)
          b.box(x+.56*s,.009,z+(z===-11?2.22:-2.22),.721,.127,.199,black)
        }
        b.box(x,.023,z+(z===-11?2.23:-2.23),2.12,.159,.036,gold)
      }
    }
    for(const x of [-4.97,7.1,13.1]){
      for(const z of [-14.32,-24.58]){
        b.solid(x,0,z,.716,3.84,.716,ash,'stone')
        b.box(x,.23,z,.768,1.102,.764,black)
        for(let j=0;j<4;j++)b.box(x,.29+j*.26,z,.796,.122,.785,gold)
        for(const s of sides)b.sign(x,1.61,z+s*.389,.67,.496,'P1',teal,paper,s>0?0:pi)
      }
    }
    // A hose cabinet, charger and illuminated number distinguish the reserved bay.
    b.box(4,2.77,-13.66,2.64,.47,.15,teal)
    b.sign(4,2.799,-13.751,2.5,.367,'04  •  RESERVED',teal,lamp,pi)
    for(const s of sides)b.box(4+s,3.21,-13.66,.04,.62,.05,iron)
    b.solid(4,0,-7.49,1.07,1.61,.354,iron,'metal')
    b.box(4,1.02,-7.7,.77,.421,.085,teal,'light')
    b.solid(-15.19,.761,-16.1,.411,1.051,1.53,red,'metal')
    b.sign(-14.91,1.03,-16.1,1.21,.462,'FIRE',red,ivory,pi/2)
    for(let j=0;j<16;j++){
      const a=j*pi/8
      b.beam(4.637+.24*Math.sin(a),.79+.39*Math.cos(a),-7.61,
        4.637+.24*Math.sin(a+pi/8),.79+.39*Math.cos(a+pi/8),-7.61,.039,black)
    }
    for(let j=0;j<7;j++){
      const z=1.92-j*5.74
      b.box(1.8,3.44,z,27.34,.36,.37,ash,'stone')
      for(let k=0;k<5;k++){
        const x=-8.8+k*5.08
        b.box(x,3.33,z,2.53,.12,.293,iron,'metal')
        b.box(x,3.291,z,2.37,.04,.237,0xd4eaff,'light')
      }
    }
    for(let i=0;i<4;i++){
      const x=9.66+.34*i
      b.cyl(x,0,-33.36,.084,3.52,i%2?red:ash,.084,8,'metal')
      b.beam(x,3.23,-33.36,x,3.23,2.9,.081,i%2?red:iron)
    }
    for(let j=0;j<11;j++)b.box(-10.1+2.1*j,.009,-19.91,1.27,.016,.132,ivory)
    for(const s of sides)b.box(-12,.008,-19.91+s*.463,1.39,.016,.171,ivory,'plain',s*-.69)
    for(let j=0;j<6;j++)b.box(-9.1,.027,-14.33-.36*j,2.51,.014,.11,gold)
    b.box(7.12,2.503,-14.64,3.84,.677,.125,teal)
    b.sign(7.12,2.55,-14.73,3.72,.558,'লিফট  →  Lift',teal,ivory,pi)
  })
  for(const [x,z] of occupiedBays)b.block(x,8.21,z,1.88,1.56,4.65)
}

function workstation(b,x,z,yaw=0){
  b.with(x,0,z,yaw,()=>{
    b.solid(0,.741,0,2.39,.095,1.19,oak,'wood')
    for(const s of sides){
      b.box(s*1.024,0,0,.13,.756,.98,iron,'metal')
      b.box(s*.321,.48,-1.066,.067,.24,.54,iron,'metal')
    }
    b.cyl(0,.837,.195,.121,.14,black,.121,8)
    b.box(0,.934,.213,.991,.578,.076,iron,'metal')
    b.box(0,.961,.166,.937,.53,.027,glass,'light')
    for(let i=0;i<6;i++){
      const w=.16+.037*((i*3+Math.round(Math.abs(x)))%6)
      b.box(.385-w/2,1.065+i*.057,.149,w,.015,.011,i%2?ivory:brass)
      b.box(-.231-.035*i,1.048,.149,.024,.101+.027*((i+1)%4),.011,i%2?brass:teal)
    }
    b.box(0,.84,-.197,.61,.02,.223,black)
    b.box(.726,.84,-.047,.36,.058,.439,paper)
    b.cyl(-.824,.84,.113,.081,.18,ivory,.081,8)
    b.cyl(0,0,-1.041,.046,.51,iron,.046,8)
    for(let i=0;i<5;i++){
      const t=i*pi*.4
      b.beam(0,.131,-1.041,.37*Math.sin(t),.048,-1.041+.37*Math.cos(t),.044,iron)
    }
    b.solid(0,.423,-1.046,.712,.128,.636,black)
    b.box(0,.536,-1.33,.685,.719,.087,iron)
  })
}
function office(b){
  b.with(0,12.26,0,0,()=>{
    b.solid(4,0,-16.47,6.51,1.094,1.286,walnut,'wood')
    b.box(4,1.094,-16.47,6.61,.123,1.457,ivory,'stone')
    for(let i=0;i<31;i++)b.box(.911+i*.206,.086,-15.796,.067,.91,.069,oak,'wood')
    for(const s of sides){
      b.box(4+1.98*s,1.216,-16.61,.051,.46,.171,iron)
      b.box(4+1.98*s,1.314,-16.59,.831,.481,.08,iron)
      b.box(4+1.31*s,1.218,-16.33,.356,.041,.53,paper,'plain',s*.28)
      plant(b,4+s*4.17,0,-16.37,1.23)
    }
    b.solid(4,0,-20.62,10.4,3.88,.261,teal)
    for(let i=0;i<2;i++){
      b.box(4,.46+i*2.67,-20.441,10.27,.043,.04,brass,'metal')
      b.box(4,.56+i*2.47,-20.441,10.27,.023,.04,brass,'metal')
    }
    b.sign(4,2.017,-20.457,7.49,.914,'L A K E   &   S K Y',teal,lamp)
    b.sign(4,1.409,-20.457,6.51,.566,'নকশা স্টুডিও   •   DESIGN STUDIO',teal,ivory)
    for(let j=0;j<4;j++){
      for(const s of sides)workstation(b,-6.77+j*5.61,-29.27+1.73*s,s>0?pi:0)
      workstation(b,-12.78+j*5.33,-4.21)
      b.box(-6.77+j*5.61,.02,-29.27,3.73,1.38,.071,0x607270)
    }
    for(let i=0;i<7;i++){
      const z=-33.17+i*5.25
      for(let j=-2;j<=2;j++){
        const x=j*5.47
        b.box(x,3.725,z,3.75,.073,.263,iron,'metal')
        b.box(x,3.698,z,3.56,.036,.229,0xffefce,'light')
      }
    }
    sofa(b,-5.88,0,-10.38,0)
    sofa(b,11.93,0,-10.38,0)
    for(const x of [-5.88,11.93]){
      b.cyl(x,0,-8.78,.333,.42,iron,.333,12,'metal')
      b.cyl(x,.42,-8.78,.71,.07,oak,.71,12,'wood')
      b.box(x,.49,-8.73,.391,.046,.522,ivory,'plain',.57)
      plant(b,x+2.3,0,-10.21)
    }
    b.person(4,-17.8,.08)
    b.person(-3.2,-25,.21)
    b.person(5.42,-4.01,-1.86)
    b.person(8.36,-10.41,.97)
  })
}
export function lakeSky(b){
  lounge(b)
  podium(b)
  parking(b)
  office(b)
  for(const [y,n,name] of [[0,'G','Lobby'],[4.55,'L','Sky lounge'],[8.21,'P1','Parking'],[12.26,'3','Design studio']])lift(b,y,n,name)
}
