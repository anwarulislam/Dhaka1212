// A continuous lane and three interconnected rooftops on the eastern side
// of the named Tatibazar road. Public street cues and the courtyard houses
// of Old Dhaka informed these original facades, not a survey of one property.
// https://www.tbsnews.net/features/panorama/fading-splendours-tales-heritage-homes-old-dhaka-782038
// https://www.thedailystar.net/2004/02/20/d40220190187.html
import {workshop,plantedPot,cable,display} from './old-dhaka-craft.js'
const teal=0x205453,brick=0xb66b4b,cream=0xead5ae,brass=0xcba55d,iron=0x363935,
  stone=0x998f7d,red=0x882733,ink=0x23332f,wood=0x744730,white=0xf5eacb
const sides=[-1,1],pi=Math.PI
const names=['পূজা সামগ্রী','জড়োয়া গহনা','রহিমের বাখরখানি','বিক্রমপুর বস্ত্রালয়','তাঁতীবাজার প্রিন্টার্স','শাপলা স্বর্ণশিল্প','নিউ ঢাকা প্যাকেজিং','গরম সিঙ্গাড়া']
const roof=7.25,first=3.8
function lattice(b,x,y,z,w){
  b.box(x,y,z,w,.103,.114,iron,'metal')
  b.box(x,y+.879,z,w,.063,.113,iron,'metal')
  const n=Math.round(w/.24)
  for(let j=0;j<=n;j++)b.box(x+w*(j/n-.5),y,z,.033,.896,.045,iron,'metal')
  for(let k=0;k<2;k++)b.box(x,y+.19+.47*k,z,w,.032,.051,iron,'metal')
}
function balcony(b,x,y,z,w,n,paint,ornate=true){
  b.box(x,y-.178,z+.396,w+.056,.229,1.1,paint,'stone')
  b.box(x,y-.013,z+.919,w+.083,.112,.177,cream,'plaster')
  for(let j=0;j<n;j++){
    const span=w/n,u=x+span*(j+.5-n/2)
    b.box(u,y+.22,z+.062,1.61,2.37,.135,0x3c504d,'darkglass')
    if(b.distant)continue
    for(const s of sides){
      b.box(u+s*.868,y+.234,z+.117,.4,2.35,.13,paint,'wood',-.38*s)
      for(let k=0;k<6;k++)b.box(u+s*.87,y+.42+.365*k,z+.188,.388,.061,.061,ink,'wood',-.38*s)
    }
    b.box(u,y+.23,z+.143,.064,2.38,.065,cream,'wood')
    b.box(u,y+2.025,z+.158,1.38,.06,.066,cream,'wood')
    if(ornate){
      b.arch(u,y+.032,z+.923,span-.14,3.19,.129,.19,cream)
      b.box(u,y+3.02,z+.975,.22,.328,.231,white,'stone')
    }
    lattice(b,u,y+.1,z+.91,span-.252)
    if(j===1||j===4){
      plantedPot(b,u-.35,y+.048,z+.651,.97)
      plantedPot(b,u+.06,y+.048,z+.617,.81)
    }
  }
  if(b.distant)return
  for(let j=0;j<=n;j++){
    const u=x+w*(j/n-.5)
    b.cyl(u,y+.23,z+.86,.108,2.92,cream,.108,8)
    for(const v of [.037,.319,2.35,2.55,3.01])b.box(u,y+v,z+.877,.333,.129,.37,paint,'stone')
    b.beam(u,y-.72,z+.038,u,y-.143,z+.857,.071,iron)
  }
}
function frontage(b,x,w,n,y,paint){
  const k=x<0?0:3
  b.solid(x,0,7.05,w,y,8.5,paint,x<0?'brick':'plaster')
  for(let i=0;i<n;i++)b.with(x+w*((i+.5)/n-.5),0,11.3,0,()=>display(b,k+i,w/n,names[k+i]))
  for(let j=0;j<Math.round((y-first)/3.45);j++)
    balcony(b,x,first+j*3.45,11.3,w,n+1,x<0?red:teal,j<2)
  b.box(x,y-.17,7.38,w+.13,.17,9.29,stone,'stone')
  for(const s of sides){
    const u=x+s*(w*.5-.136)
    b.box(u,.01,11.5,.156,y,.14,0x7e7769,'metal')
    for(let j=1;j<y;j+=1.72)b.box(u,j,11.5,.19,.088,.19,iron,'metal')
  }
  if(b.distant)return
  for(let j=1;j<n;j+=2){
    const u=x+w*(j/n-.5)
    // The lane is too narrow for a billboard. Brackets carry perpendicular
    // signs which can be read from either approach on the motorcycle.
    for(const h of [3.04,3.57])b.box(u,h,12.27,.064,.046,1.98,iron,'metal')
    b.box(u,2.93,12.97,.136,.811,1.79,iron,'metal')
    for(const s of sides)b.sign(u+.073*s,2.992,12.97,1.69,.674,
      x>0?j===1?'তাঁতীবাজার':j===3?'স্বর্ণশিল্প':'শিঙাড়া':'জড়োয়া গহনা',
      x>0?teal:red,white,s*pi/2)
  }
  for(let j=0;j<n;j++){
    const u=x+w*((j+.5)/n-.5),z=12.271
    for(const s of sides){
      b.box(u+s*(w/(2*n)-.47),.316,z-.102,.116,.337,.141,0xb78658,'wood')
      b.box(u+s*(w/(2*n)-.47),.503,z-.018,.092,.066,.048,brass,'metal')
    }
    b.box(u,.178,z-.102,w/n-.742,.067,.094,brass,'metal')
    b.box(u,.807,z-.102,w/n-.742,.043,.094,0x372d1f,'wood')
  }
  if(x<0){
    b.with(-10.79,0,7,pi/2,()=>{
      for(let j=0;j<3;j++){
        b.box(0,4.021+3.45*j,.071,8.48,.141,.382,0x8a6246,'stone')
        for(const u of [-2.02,1.85]){
          const v=4.72+j*3.45
          b.box(u,v,.103,1.891,1.984,.132,0x403e32,'darkglass')
          b.arch(u,v,.204,2.11,2.25,.149,.182,cream)
          for(let k=-3;k<4;k++)b.box(u+k*.238,v,.215,.037,1.92,.044,iron,'metal')
          b.box(u,v-.103,.127,2.23,.104,.44,cream,'stone')
        }
      }
    })
    b.box(x,y,7,w,.672,8.46,0xb7a18b,'stone')
    b.cyl(x-3,y+.669,6,1.138,1.673,0x343633,1.138,12,'metal')
  }
}
function bridge(b){
  b.room(5,0,7.17,4.05,3.88,8.52,3,.9)
  b.box(5,.086,7.17,3.85,.029,8.51,0xa79577,'tile')
  b.box(5,roof-.294,7.2,4.2,.294,8.45,cream,'stone')
  b.floor(5,roof,7.2,4.2,8.45)
  b.solid(5,3.85,7.17,4.1,3.107,8.347,0xcd9168)
  for(const z of [3.21,7.3,11.33])b.arch(5,0,z,4.26,3.91,.337,.476,cream)
  for(const s of sides){
    b.solid(5+s*1.988,0,7.18,.301,3.85,8.451,0xc17150,'brick')
    for(const z of [4.46,7.48,10.13]){
      b.box(5+s*1.75,1.08,z,.14,1.37,1.36,teal,'wood')
      b.arch(5+s*1.69,1.08,z,1.5,1.68,.14,.095,cream,pi/2)
      b.box(5+s*1.613,2.92,z,.192,.334,.154,0xffbf5c,'light')
    }
  }
  balcony(b,5,3.8,11.35,4.15,1,red)
  b.sign(5,3.219,12.397,3.96,.634,'তাঁতীবাজার  •  স্যাকরা গলি',red,0xffdf9b)
  b.box(5,3.2,12.33,4,.672,.11,wood,'wood')
  for(const s of sides){
    b.cyl(5+1.701*s,0,11.52,.134,2.01,0xdebe94,.134,8)
    b.box(5+1.704*s,1.914,11.53,.48,.195,.525,cream,'stone')
    plantedPot(b,5+1.66*s,.156,11.92,.93)
  }
}
function rail(b,x,y,z,w,turn=0){
  b.with(x,y,z,turn,()=>{
    b.solid(0,0,0,w,.732,.183,0xc69a72,'plaster')
    b.box(0,.728,0,w+.037,.102,.23,cream,'stone')
    const n=Math.ceil(w/4)
    for(let i=0;i<=n;i++)b.box((w-.23)*(i/n-.5),0,0,.271,.93,.265,cream,'stone')
  })
}
function flight(b,x,y,z,rise,run,turn=0){
  b.with(x,y,z,turn,()=>{
    b.stairs(0,0,0,2.69,rise,run,0xb5a690)
    for(const s of sides){
      const u=1.306*s
      for(let j=0;j<=10;j++)b.box(u,j*rise/10-.11,run*(.5-j/10),.062,1.013,.062,teal,'metal')
      b.beam(u,.887,run*.5,u,.887+rise,-run*.5,.048,wood)
      b.beam(u,.327,run*.5,u,.327+rise,-run*.5,.025,iron)
      // Protect each flank so the ground-level path underneath cannot
      // silently promote a walker onto a step through the painted rail.
      for(let j=0;j<9;j++)b.block(u,j*rise/9-.26,run*(.5-(j+.5)/9),.064,1.2,run/9)
    }
  })
}
function roofWalk(b){
  // The gallery roof wraps around the yard. An open crossing above
  // the entrance connects to the silver workshop's drying terrace.
  b.solid(-6.22,0,-9.83,17.96,first,6.16,brick,'brick')
  b.floor(-6.22,first,-9.83,17.96,6.16)
  b.solid(13.5,0,-9.83,21.48,roof,6.16,0xb7a384)
  b.floor(13.5,roof,-9.83,21.48,6.16)
  b.solid(19.93,0,-1.967,8.62,roof,9.573,0xe2b88a)
  b.floor(19.93,roof,-1.967,8.62,9.573)
  // Stairs rise to +X from the lower terrace.
  flight(b,-7,0,-3.15,first,7.2)
  flight(b,-.69,first,-10.48,roof-first,6.91,-pi/2)
  b.floor(15.7,roof,7.05,17.2,8.5)
  b.floor(-2.8,roof,7.05,11.6,8.5)
  for(const [x,z,w,h,t] of [
    [-11.92,-6.87,6.55,first],[-1.38,-6.87,8.25,first],[-6.22,-12.795,17.96,first],[-15.08,-9.83,6.13,first,pi/2],
    [13.5,-12.795,21.48,roof],[9.29,-6.87,13.08,roof],[15.75,-1.97,9.56,roof,pi/2],
    [11.48,2.925,8.77,roof],[-.77,2.925,15.61,roof],[-8.47,7.1,8.39,roof,pi/2],
    [24.07,-.76,24,roof,pi/2],[7.8,11.17,32.8,roof]
  ])rail(b,x,h,z,w,t)
  b.sign(-7,2.409,1.01,2.64,.55,'ছাদ  •  ROOFTOP ↑',teal,cream)
  b.box(-7,2.373,.95,2.755,.641,.099,wood)
  for(const s of sides)b.cyl(-7+s*1.32,0,.92,.05,3.16,iron,.05,8)
  b.sign(2.635,5.11,-7.947,2.13,.577,'চালান  ↑',teal,cream,-pi/2)
  b.box(22.925,8.774,-2.38,.13,.742,3.68,wood,'wood')
  b.sign(22.851,8.81,-2.38,3.58,.69,'রূপার চালান →',red,white,-pi/2)
  for(const z of [-3.97,-.79])b.solid(22.925,roof,z,.093,2.36,.095,wood)
  b.solid(-5.83,roof,7.73,2.57,.867,.89,wood,'wood')
  b.box(-5.83,roof+.867,7.73,2.61,.097,.934,0xb17b4b,'wood')
  b.box(-5.514,roof+.956,7.71,.51,.082,.297,red,'wood')
  b.box(-5.55,roof+1.037,7.73,.435,.011,.257,cream,'plain')
  b.person(-6.42,8.76,pi,roof)
  for(const s of sides)b.box(-5.83+1.24*s,roof,7.73,.074,2.77,.074,iron,'metal')
  b.box(-5.83,roof+2.67,7.73,3.19,.099,3.16,teal,'metal')
  b.box(-5.83,roof+1.833,7.71,2.61,.701,.089,wood,'wood')
  b.box(-4.59,roof+1.833,7.76,.093,.701,2.612,wood,'wood')
  b.sign(-5.83,roof+1.865,7.65,2.55,.61,'চালান  •  DISPATCH',red,white,pi)
  b.sign(-4.493,roof+1.865,7.76,2.51,.61,'চালান  •  DISPATCH',red,white,pi/2)
  b.solid(21.62,roof,-9.52,4.04,3.264,4,brick,'brick')
  b.cyl(21.62,10.51,-9.75,1.57,2.043,ink,1.57,12,'metal')
  for(let j=0;j<6;j++)b.cyl(21.62,10.68+j*.33,-9.75,1.61,.066,iron,1.61,12,'metal')
  for(let k=0;k<7;k++)plantedPot(b,13.77+k*.649,roof,10.649,.69+.25*(k%3))
  for(const z of [4.34,9.72]){
    b.solid(21.75,roof,z,.07,2.33,.068,iron)
    b.solid(23.43,roof,z,.07,2.33,.068,iron)
  }
  for(const x of [21.75,23.43]){
    const line=cable(b,[x,9.49,4.34],[x,9.49,9.72],.12,.014)
    for(let i=0;i<6;i++){
      const [a,y,z]=line((i+.5)/6)
      b.box(a,y-1.23,z,.059,1.24,.761,[red,cream,teal,0xd17b34][(i+(x>22?1:0))%4],'plain',i*.017)
      b.box(a,y-1.137,z,.071,.052,.76,brass,'plain')
    }
  }
  b.person(11.98,7.48,.73,roof)
  if(b.distant)return
  // A pigeon keeper's loft overlooks the side alley.
  b.solid(1.19,roof,4.02,3.81,1.79,1.08,0x6b432e,'wood')
  b.box(1.19,roof+1.789,4.05,4.09,.134,1.36,0x356f68,'metal')
  for(let i=0;i<5;i++)for(let j=0;j<2;j++){
    const u=-.256+i*.725,h=roof+.24+j*.74
    b.box(u,h,4.579,.625,.611,.067,0xb08157,'wood')
    b.box(u,h+.083,4.616,.348,.36,.022,ink,'plain')
    b.box(u,h+.025,4.74,.54,.064,.39,0x754c31,'wood')
  }
  for(const [x,y,z,s] of [[-.25,roof+.321,4.84,1],[1.05,roof+1.926,3.8,-1],[6.11,roof+.83,3.02,1],[6.71,roof+.83,3.02,-1]]){
    b.ball(x,y+.029,z,.156,.123,.099,0x7a8289)
    b.ball(x+.117*s,y+.17,z,.074,.088,.071,0x344350)
    b.box(x+.185*s,y+.249,z,.054,.031,.036,0xd5a651)
    b.ball(x-.086*s,y+.051,z+.042,.177,.086,.063,0x4c565d)
  }
  b.box(8.72,roof,7.02,.056,.027,8.17,iron,'metal')
  for(const x of [3.73,4.42,5.06,8.65,9.21])plantedPot(b,x,roof,10.541,.88+.21*Math.sin(x))
}
function courtyard(b){
  b.box(.26,.064,-2.01,31.05,.027,9.53,0xb19777,'stone')
  b.solid(-19.74,0,-4.98,8.96,11.74,15.76,0xd7b897)
  b.with(-15.245,0,-1.92,pi/2,()=>{
    for(let j=0;j<3;j++)balcony(b,0,.24+j*3.68,0,9.312,3,teal,j===0)
    b.box(0,0,.52,9.34,.21,1.16,brick,'brick')
  })
  b.with(15.605,0,-1.96,-pi/2,()=>balcony(b,0,3.72,0,9.38,3,teal))
  for(const x of [-12.51,-3.21,.51,5.6,9.18,12.76]){
    b.box(x,.176,-6.674,2.51,2.574,.16,x<0?ink:teal,'wood')
    b.box(x,.2,-6.576,.113,2.49,.123,wood,'wood')
    b.arch(x,.134,-6.47,3.08,3.27,.215,.33,cream)
    b.box(x,2.67,-6.535,2.74,.15,.15,cream)
    b.box(x,2.91,-6.558,.35,.21,.23,0xffe0b1,'light')
  }
  balcony(b,9.225,3.8,-6.75,12.91,4,red)
  for(const j of [0,1,2])b.with(-2.8+j*9.1,0,2.8,pi,()=>balcony(b,0,3.8,0,6.08,2,teal,false))
  b.solid(8.97,0,-2,3.514,.48,3.61,0xb16c4c,'brick')
  b.box(8.97,.48,-2,3.59,.105,3.66,cream,'stone')
  b.box(8.97,.58,-2,3.07,.05,3.24,0x80694f,'grass')
  b.tree(8.97,-2,10.45)
  for(const s of sides){
    b.box(4.98+s*1.65,.094,-2.021,.27,.017,9.471,0x62534b,'brick')
    for(let k=0;k<6;k++)b.box(5+s*.601,.094,-.333-k*.97,1.13,.019,.899,0xd6be94,'tile')
  }
  b.box(5.6,1.78,-6.298,2.878,.664,.112,wood,'wood')
  b.sign(5.6,1.813,-6.229,2.778,.604,'← সিঁড়ি  •  ROOF',teal,cream)
  b.person(10.698,.57,.6);b.person(3.85,-5.69,.17)
  for(let j=0;j<5;j++)plantedPot(b,-13.27,0,-4.89+1.576*j,.91+.51*(j%2))
  // Shared basin and hand pump at the mouth of the narrow service lane.
  b.solid(-2.8,0,-3.55,2.07,.43,2.073,0x8c8980,'stone')
  b.box(-2.8,.43,-3.55,1.85,.019,1.845,0x567476,'glass')
  b.cyl(-2.8,.43,-3.99,.117,1.54,teal,.117,8,'metal')
  b.beam(-2.8,1.632,-3.99,-2.8,1.677,-3.431,.066,teal)
  b.beam(-2.8,1.677,-3.431,-2.8,1.428,-3.431,.066,teal)
  b.beam(-2.8,1.972,-3.99,-2.8,1.77,-4.711,.036,iron)
  for(const x of [-4.321,-1.29])b.cyl(x,0,-3.91,.159,.376,iron,.213,8,'metal')
  for(let k=0;k<3;k++)cable(b,[-15.1,5.34+.19*k,-2.7],[16,7+.3*k,1],1.38,.02)
}
function street(b){
  b.box(.07,-.147,0,48.75,.208,26.69,0x837568,'stone')
  b.box(0,-.056,12.29,48.81,.225,2.37,0x8a796a,'stone')
  // Feed wires to the opposite shopfront and along the weatherboard.
  for(const x of [-18.9,-8.39,8.81,19]){
    b.cyl(x,0,12.89,.1,8.642,0x897f70,.1,8,'stone')
    b.box(x,4.62,12.79,.561,.786,.477,iron,'metal')
    for(const h of [6.13,7.1,8.129]){
      b.box(x,h,12.89,.106,.113,1.59,ink,'metal')
      for(let i=0;i<4;i++)b.cyl(x,h+.048,12.3+i*.39,.055,.142,cream,.055,8)
    }
    for(let j=0;j<3;j++)cable(b,[x,6.2+j*.32,12.93],[x+j*.54,7.6-j*.41,25.64],.89+j*.202,.017+j*.009)
  }
  for(const [a,c] of [[-18.9,-8.39],[-8.39,8.81],[8.81,19]]){
    for(let j=0;j<7;j++)cable(b,[a,6.17+j*.341,12.881],[c,6.17+j*.341,12.884],.478+.122*(j%3),.011+.012*(j%3))
    const line=cable(b,[a,4.52,12.88],[c,4.52,12.88],.62,.015)
    for(let k=1;k<20;k++){
      const [x,y,z]=line(k/20)
      b.box(x,y-.031,z,.042,.073,.042,wood)
      b.cyl(x,y-.144,z,.055,.116,k%4===0?0xe9814c:0xffdf94,.055,8,'light')
    }
  }
  if(!b.distant){
    for(const x of [-18.9,8.81,19]){
      const cord=cable(b,[x,6.17,12.88],[x-1.83,6.163,25.71],.991,.018)
      const row=cable(b,[x,5.577,12.88],[x-.729,5.842,25.71],1.254,.016)
      for(let k=0;k<29;k++){
        const [u,h,v]=cord((k+.5)/29)
        b.tri(cord(k/29),[u+.129,h-.389,v],cord((k+.919)/29),[red,brass,teal,cream,0x275078][k%5])
        const [a,y,c]=row((k+.5)/29)
        if(k%2){
          b.box(a,y-.111,c,.036,.126,.041,iron)
          b.cyl(a,y-.216,c,.061,.121,k%3?0xffdc89:0xf38938,.061,8,'light')
        }
      }
    }
    for(let j=0;j<38;j++){
      const x=-23+(j*11.93)%47
      b.box(x,.174,12.748+(j%5)*.148,.041+(j%4)*.03,.006,.067,j%3?0xbfa583:0x762721,'plain',j*.91)
    }
  }
  // Switchboards, utility leads and painted shutters facing the alley.
  for(const s of sides){
    const x=-9.7+s*1.04
    b.box(x,0,7.06,.105,.537,8.52,0x635346,'brick')
    b.box(x,1.24,7.33,.166,.68,.624,0x536865,'metal')
    b.box(x-.104*s,1.59,7.33,.052,.19,.36,ink,'glass')
    b.box(x,1.86,7.27,.073,4.11,.086,iron,'metal')
    b.box(x-.086*s,3.08,4.68,.28,.128,.956,cream,'light')
  }
  b.sign(-9.7,3.087,11.475,2.455,.489,'ভিতরে উঠান  ↑',teal,white)
  b.box(-9.7,3.041,11.39,2.666,.564,.133,wood)
  b.sign(-9.7,3.087,11.309,2.455,.489,'তাঁতীবাজার  ↑',teal,white,pi)
  b.box(-9.7,.067,7.05,.361,.033,8.518,0x403631,'metal')
  for(let k=0;k<44;k++)b.box(-9.7,.093,2.958+k*.191,.391,.017,.043,0x7d7263,'metal')
  for(let k=0;k<4;k++)cable(b,[-10.95,4.793+k*.255,11.36],[-8.34,5.361,7.341+k*.267],.83)
  b.person(-11.7,12.838,-.76);b.person(13.22,12.641,-1.78)
  b.person(17.29,12.52,.44);b.person(2.17,12.876,1.644)
}
export function tatibazar(b){
  street(b)
  frontage(b,-17.59,13.58,3,14.15,0xc98759)
  frontage(b,15.685,17.17,5,roof,0xc99a71)
  workshop(b)
  b.solid(-2.8,3.69,7.05,11.6,roof-3.69,8.5,0xe1ab79)
  b.box(-2.8,roof-.22,7.05,11.71,.22,8.51,0xb2a796,'stone')
  balcony(b,-2.8,first,11.3,11.6,4,teal)
  bridge(b)
  courtyard(b)
  roofWalk(b)
}

// Keep the small shop order in the existing event ledger so an unfinished
// delivery survives a return trip, without taking over the route planner.
export function silverOrder(g,x,z){
  const events=g.ledger?.events,day=g.clock?.ordinal
  if(!events||!Number.isInteger(day))return
  const at=(u,v,h=0)=>Math.abs(g.pos.y-h)<.36&&Math.hypot(x-u,z-v)<1.72
  const stage=events.silver?.day===day?events.silver.score:0
  if(stage>=3)return
  const hint=['Enter the silver workshop left of the arch',
    'Rinse the bangles at the courtyard pump',
    'Take both flights up. Cross the roofs to the red dispatch sign.']
  const step=(label,next)=>({label,run(){
    events.silver={day,score:next}
    if(next===3){
      g.cash+=135;g.rep+=8
      g.alert('চালান পৌঁছেছে  ·  Silver order  +৳135  ·  +8 rep',4)
    }else g.alert(hint[next],5)
    g.saveWallet?.()
  }})
  if(stage===0&&at(-3.37,5.18))return step('Collect silver bangles  ·  ৳135 on delivery',1)
  if(stage===1&&at(-2.8,-2.25))return step('Rinse the bangles at the hand pump',2)
  if(stage===2&&at(-4.56,6.98,roof))return step('Deliver the silver order  ·  +৳135',3)
  if(at(5,9.36)||at(-3.37,5.18)||at(-4.56,6.98,roof)||at(-2.8,-2.25))
    return {label:'Silversmiths’ Lane  ·  Ask about an order',run:()=>g.alert(hint[stage],5)}
}
