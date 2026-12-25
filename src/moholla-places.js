import {brass,cream,brick,red,green,lamp,wood,steel,ink,sides,white,glass,cafeTable,bench} from './neighborhood-kit.js'
import {lamp as tableLamp,pot,rug,teaTray,sofa,upholstery} from './home-fittings.js'
import {plantedPot,shade,cable} from './old-dhaka-craft.js'
import {employees,courses,neighbours,offers} from './moholla-state.js'

const half=Math.PI/2,pi=Math.PI,stone=0x9e937e,marigold=0xf4a536,petal=0xc03954
export function sign(b,x,y,z,w,h,bn,paint=green,yaw=0){
  b.with(x,0,z,yaw,()=>{
    b.box(0,y-.033,0,w+.073,h+.071,.09,ink,'wood')
    b.sign(0,y,.05,w,h,bn,paint,cream)
  })
}
export function strand(b,a,c,sag,n=18){
  const point=cable(b,a,c,sag,.012)
  for(let i=0;i<n;i++){
    const [x,y,z]=point((i+.5)/n)
    b.box(x,y-.082,z,.022,.09,.022,ink)
    b.cyl(x,y-.177,z,.057,.097,i%3?lamp:marigold,.057,8,'light')
  }
}
function counter(b,id,unit,actor){
  const tea=id==='tong',hue=tea?green:red,staff=unit?.staff||0
  b.box(0,0,0,8.81,.121,6.61,0xa1907c,'stone')
  b.solid(0,0,-2.97,8.63,4.18,.21,brick,'brick')
  b.box(0,4.09,0,8.83,.121,6.76,0x49716b,'metal')
  for(let i=0;i<19;i++)b.box(-4.26+i*.47,4.174,0,.041,.079,6.79,steel,'metal')
  for(const s of sides){
    b.solid(s*4.27,0,-.73,.159,4.116,4.64,tea?brick:0xcf9a68,tea?'brick':'plaster')
    b.solid(s*4.24,0,3.1,.145,4.1,.139,steel,'metal')
  }
  sign(b,0,3.196,3.163,8.47,.901,!unit?(tea?'দোকান ভাড়া • চা ঘর':'রান্নাঘর • ভাড়া হবে'):
    (tea?'পাড়া চা ঘর':'পাড়া ভাতের হোটেল')+'  •  '+['','১','২','৩'][unit.level]+' শাখা',hue)
  if(!unit){
    b.solid(0,0,1.34,8.54,3.97,.112,0x757d77,'metal')
    for(let j=0;j<23;j++)b.box(0,.24+.16*j,1.43,8.36,.041,.052,steel,'metal')
    sign(b,0,1.48,1.48,3.71,.794,tea?'চা ঘর   •   ৳৩১০':'ভাতের হোটেল   •   ৳১১৫০',red)
    return
  }
  b.room(0,.02,0,8.56,4.14,6.73,2.75,.86)
  shade(b,0,3.124,3.136,8.479,1.019,hue,true)
  b.solid(0,0,1.82,7.31,1.02,.79,wood,'wood')
  b.box(0,1.02,1.82,7.41,.089,.93,steel,'metal')
  b.box(0,.288,2.231,7.23,.533,.041,hue,'wood')
  for(let j=0;j<3;j++){
    const x=(j-1)*2.287
    if(j<staff){
      const [bn,,,model]=employees[id][j]
      sign(b,x,.328,2.269,1.97,.413,bn,hue)
      actor(x,.87,0,model)
    }
    b.box(x,3.104,-1.45,1.348,.063,.087,lamp,'light')
    for(let k=0;k<3;k++){
      const y=1.069+.572*k
      b.box(x,y,-2.48,2.22,.082,.62,wood,'wood')
      for(let j=0;j<6;j++){
        const u=x+(j-2.5)*.318
        b.cyl(u,y+.081,-2.531,.12,.336,[cream,red,brass,ink][(k+j)%4],.12,8)
        b.cyl(u,y+.417,-2.531,.125,.056,steel,.125,8,'metal')
      }
    }
    if(tea){
      b.cyl(x,1.11,1.778,.29,.326,steel,.29,12,'metal')
      b.cyl(x,1.436,1.778,.265,.115,steel,.112,12,'metal')
      b.beam(x+.264,1.26,1.778,x+.493,1.6,1.778,.056,steel)
      for(let j=0;j<5;j++)b.box(x-.63,1.1+.13*j,1.829,.32,.116,.25,cream,'plain')
      teaTray(b,x+.78,1.105,1.85)
    }else{
      b.cyl(x,1.1,1.861,.358,.424,steel,.317,12,'metal')
      b.cyl(x,1.524,1.861,.308,.014,[0x974117,cream,0xcc9636][j],.294,12,'plain')
      b.beam(x,1.504,1.876,x+.35,1.936,1.683,.023,steel)
    }
  }
  if(!tea)sign(b,0,2.745,-2.78,4.17,.67,'ভাত  •  ডাল  •  ভর্তা',hue)
}
function property(b,stage,tenant,actor){
  b.box(0,0,0,10.72,.086,9.56,0xad906c,stage?'stone':'grass')
  const message=['জমি বিক্রি হবে','পাইলিং চলছে','নির্মাণাধীন','বাসা ভাড়া হবে'][stage]
  sign(b,0,1.472,4.96,4.08,.786,tenant?['দে পরিবার','আহমেদ পরিবার','জুঁই  •  রাতুল'][tenant-1]:message,tenant?green:red)
  for(const s of sides)b.solid(s*1.888,0,4.94,.069,2.33,.081,wood,'wood')
  if(!stage){
    for(const x of sides)for(const z of sides)b.cyl(x*5.27,0,z*4.66,.061,1.47,0x735839,.061,8)
    for(const x of [-4.9,4.9])cable(b,[x,1.11,-4.62],[x,1.11,4.62],.33)
    return
  }
  for(const x of sides)for(const z of sides){
    b.solid(x*4.89,0,z*3.87,.396,stage===1?1.81:4.13,.396,0x938875,'stone')
    if(stage<3)for(const p of sides)b.box(x*4.89+p*.135,stage===1?1.79:4.1,z*3.87,.034,1.06,.034,ink,'metal')
  }
  if(stage<3){
    for(let row=0;row<7;row++)for(let i=0;i<6;i++)b.box(-3.9+i*.36+.11*(row%2),.084+row*.157,2.44,.349,.149,.79,brick,'brick')
    b.block(-2.97,0,2.44,2.34,1.22,.79)
    for(let j=0;j<4;j++)b.box(3.16,.086+j*.221,-.856,.858,.205,.547,cream)
  }
  if(stage<2)return
  const finished=stage===3,col=finished?0xb3c3a4:brick,tex=finished?'plaster':'brick'
  b.solid(0,0,-4,9.97,4.02,.213,col,tex)
  for(const s of sides){
    b.solid(s*4.93,0,0,.223,4.02,8.05,col,tex)
    b.solid(s*3.46,0,4.02,3.1,4.02,.233,col,tex)
    if(finished){
      b.box(s*3.33,1.04,4.15,2.11,1.936,.131,glass,'darkglass')
      for(let j=-3;j<=3;j++)b.box(s*3.33+j*.24,1.04,4.25,.038,1.936,.063,steel,'metal')
      b.box(s*3.33,3.03,4.47,2.491,.124,.947,stone,'stone')
    }
  }
  if(!finished)return
  b.room(0,.02,0,10,4,8,3,.79)
  b.box(0,4,0,10.609,.272,8.84,stone,'stone')
  b.box(0,3.54,0,1.79,.09,.2,lamp,'light')
  b.cyl(-3.47,4.272,-2.32,1.014,1.836,ink,1.014,12,'metal')
  b.solid(0,3,4.01,4.01,1.06,.187,col)
  sofa(b,1.576,-2.89)
  upholstery(b,1.576,-2.89,0,teal)
  rug(b,.63,.09,5.48,3.058,red)
  pot(b,-4,2.38,1.4)
  if(tenant&&tenant<3)actor(-2.583,.811,.42,tenant===1?5:11)
}
const teal=0x277578
function motorBay(b,type,ride){
  b.box(0,0,0,10.688,.079,8.264,0x807869,'stone')
  b.solid(0,0,-3.727,10.57,4.03,.337,brick,'brick')
  b.box(0,4.03,0,10.941,.156,8.48,teal,'metal')
  for(const s of sides)b.solid(s*5.16,0,3.72,.167,4.183,.171,iron,'metal')
  sign(b,0,3.127,3.859,10.401,.896,'পাড়া মোটরস  •  '+(ride?'মেরামত':'গাড়ির হাট'),ink)
  b.box(-2.973,1.1,-3.444,3.07,1.713,.31,wood,'wood')
  for(let i=0;i<8;i++){
    const x=-4.18+i*.34
    b.box(x,1.623,-3.24,.066,.657,.089,steel,'metal')
    b.box(x,2.294,-3.24,.212,.084,.089,cream,'metal')
  }
  for(let j=0;j<5;j++)b.cyl(3.951,.085+j*.325,-2.624,.463,.313,ink,.463,12,'plain')
  for(const x of [-2.7,2.7])b.box(x,3.835,.33,1.76,.091,.132,lamp,'light')
  sign(b,1.461,1.77,-3.436,3.877,.593,offers[type].title+' • '+(ride?'SERVICE':'FOR SALE'),green)
  b.block(2.84,0,0,type==='bike'?1.03:1.92,2.1,type==='sedan'?4.72:3.03)
}
const iron=0x354347
function reception(b,party,actor,guest,step){
  const wedding=party==='wedding',hue=wedding?red:green
  b.box(0,0,-8.67,11.63,.122,5.01,0xd0ae81,'wood')
  b.solid(0,0,-11.02,11.53,4.68,.289,hue,'plain')
  for(let j=-12;j<=12;j++){
    const x=j*.454
    b.cyl(x,.12,-10.89,.137,4.56,j%4===0?cream:hue,.137,8)
    for(let k=0;k<3;k++)b.ball(x,3.84+k*.267,-10.56,.164,.151,.152,(j+k)%2?petal:marigold)
  }
  sign(b,0,2.743,-10.373,6.91,.975,wedding?'শুভ বিবাহ':'ঈদ মোবারক',green)
  sofa(b,0,-9.17);upholstery(b,0,-9.17,0,hue)
  for(const s of sides){
    b.arch(s*3.81,0,-9.71,3.22,3.58,.247,.197,brass)
    pot(b,s*4.7,-8.31,1.47)
    actor(3.42*s,-8.4,s<0?.448:-.448,s===1?7:3)
    actor(s*6.92,1.831,-s*.91,s===1?13:4)
    b.box(s*4.4,3.814,1.413,.086,.616,.093,wood,'wood')
    strand(b,[s*4.41,4.42,1.41],[s*4.414,4.51,-10.912],.648,19)
  }
  actor(-3.17,-4.33,.47,guest)
  strand(b,[-4.4,4.43,1.413],[4.4,4.43,1.413],.795,21)
  b.solid(-6,0,-5.24,3.29,.89,1.16,wood,'wood')
  b.box(-6,.89,-5.24,3.39,.079,1.19,cream,'stone')
  for(let i=0;i<5;i++){
    const x=-7.29+i*.648
    b.cyl(x,.96,-5.22,.271,.168,steel,.298,12,'metal')
    b.cyl(x,1.126,-5.22,.259,.186,i%2?marigold:cream,.094,12)
  }
  if(step<3){
    const [x,z]=[[-6,-5.24],[0,-9.14],[4.4,1.41]][step]
    sign(b,x,step===2?2.88:2.143,z+.05,3.17,.529,['১  •  TRAY','২  •  WELCOME','৩  •  LIGHTS'][step],hue)
    if(step!==2)for(const s of sides)b.box(x+1.53*s,.794,z,.048,1.37,.041,wood,'wood')
  }else{
    for(const s of sides){
      for(let i=0;i<11;i++)b.cyl(s*5.49,.191+i*.378,-10.634,.058,.207,marigold,.058,8,'light')
      strand(b,[0,4.47,-10.54],[s*5.419,3.969,-10.518],.77,15)
      strand(b,[s*4.4,4.413,1.411],[-s*4.4,4.525,-10.911],.68,23)
    }
  }
}
function approach(b){
  // A central brick strip leads from the road to the reception. Cast
  // concrete edging separates this public path from the two shop aprons.
  b.box(0,.032,2.39,5.92,.009,19.82,0xb47453,'brick')
  b.box(0,.041,2.39,5.25,.014,19.82,0xb6a792,'stone')
  for(const s of sides){
    b.box(s*2.72,.04,2.39,.086,.018,19.82,0xffd893,'stone')
    const x=s*4.4,z=1.413
    if(s===-1){
      sign(b,x,1.682,z,3.171,.524,'← চা ঘর  •  TEA',green)
      sign(b,x,2.259,z,3.171,.524,'← হোটেল  •  RICE',red)
    }else{
      sign(b,x,1.682,z,3.171,.524,'গ্যারেজ  •  MOTORS →',green)
      sign(b,x,2.259,z,3.171,.524,'জমি  •  LAND →',red)
    }
    b.solid(x,0,z,.114,3.814,.114,iron,'metal')
    for(const dz of [-.63,.59]){
      plantedPot(b,x,.046,z+dz,.97)
    }
    const v=11.55
    b.solid(11.95*s,.071,v,6.36,.44,.446,brick,'brick')
    b.box(11.95*s,.51,v,6.407,.078,.474,cream,'stone')
    for(let j=0;j<5;j++)plantedPot(b,11.95*s+1.166*(j-2),.588,v,.604+j%2*.265)
    strand(b,[s*4.4,3.79,z],[s*6.16,4.09,10.94],.414,14)
  }
}
export function lane(b,m,units,ride,actor,guest=4){
  b.box(0,-.092,0,37.21,.123,25.08,0x9b8772,'stone')
  approach(b)
  for(const s of sides){
    b.solid(s*6.16,0,10.94,.287,5.29,.286,brick,'brick')
    b.tree(s*17.21,10.837,6.3)
    plantedPot(b,s*5.546,.02,10.99,1.326)
  }
  sign(b,0,4.12,10.94,12.57,1.12,'১২ নম্বর গলি  •  LANE 12',teal)
  b.sign(0,4.12,10.876,12.57,1.12,'তাঁতীবাজার  •  TATIBAZAR',teal,cream,pi)
  strand(b,[-6.16,4.09,10.94],[6.16,4.09,10.94],.714)
  for(const [z,id] of [[6.38,'tong'],[-3.41,'kitchen']]){
    b.with(-15.18,0,z,half,()=>counter(b,id,units[id],actor))
    if(units[id])cafeTable(b,-8.55,z)
  }
  b.with(12.498,0,-6.92,0,()=>property(b,m.lot,m.tenant,actor))
  b.with(12.461,0,6.73,0,()=>motorBay(b,m.vehicle,ride))
  // Jui and Ratul's evening brings its own stage and tables.
  if(m.party==='lane')return
  if(m.party)reception(b,m.party,actor,guest,m.partyStep)
  else{
    actor(-2.88,-5.55,.62,6)
    actor(2.42,-6.01,-1.351,4)
    for(const s of sides){
      b.tree(4.92*s,-9.941,6.891)
      bench(b,3.97*s,-6.72,-s*.39)
    }
    b.box(0,0,-11.44,13.65,1.26,.323,brick,'brick')
    sign(b,0,.284,-11.213,6.71,.73,'মিলন চত্বর  •  COURTYARD',teal)
  }
}

export function homeExtras(b,home,tier,water=false){
  const [x,z]=home.wash
  // A compact tiled washroom fits against the deck edge. The doorway
  // remains clear with every furniture tier and connects to the kitchen.
  b.with(x,0,z,0,()=>{
    b.box(0,.001,0,2.663,.079,2.487,0x709a9a,'tile')
    b.solid(0,0,-1.072,2.746,2.74,.12,0x96b5ae,'tile')
    for(const s of sides){
      b.solid(s*1.264,0,0,.113,2.76,2.284,0xb4c5ba,'tile')
      b.box(s*1.106,.078,1.065,.272,2.489,.116,teal,'plain')
    }
    b.box(0,2.71,0,2.863,.13,2.511,0xbdcac1,'stone')
    b.box(0,2.56,-.241,.796,.064,.145,lamp,'light')
    sign(b,0,2.172,1.113,1.85,.438,'গোসলখানা',teal)
    b.box(.662,1.04,-.978,.788,.989,.089,glass,'glass')
    b.solid(.799,0,-.746,.72,.842,.549,cream,'tile')
    b.cyl(.795,.841,-.661,.271,.129,white,.31,12)
    b.box(-.481,.675,-.935,.064,1.48,.075,steel,'metal')
    b.box(-.481,2.141,-.587,.073,.079,.801,steel,'metal')
    b.cyl(-.481,2.071,-.192,.179,.089,steel,.179,12,'metal')
    if(water)b.moving('water',()=>{
      for(let i=0;i<28;i++){
        const a=i*2.399
        b.box(-.48+Math.sin(a)*.162,.31+(i%7)*.219,-.191+.137*Math.cos(a),.014,.224,.014,0x71b5dd,'glass')
      }
    })
    b.cyl(-.912,.08,.477,.197,.421,teal,.231,12)
  })
  const [a,t]=home.table
  if(!tier)return
  b.with(a,0,t,0,()=>{
    b.solid(0,.64,0,1.798,.098,.89,wood,'wood')
    for(const s of sides)for(const v of sides)b.box(.768*s,0,.33*v,.085,.64,.083,wood,'wood')
    teaTray(b,-.123,.749,0)
    if(tier>=2){
      rug(b,0,0,2.96,2.368,red)
      for(const s of sides){
        b.solid(s*1.21,.038,0,.508,.326,.48,wood,'wood')
        b.box(s*1.21,.354,0,.546,.079,.505,teal,'plaster')
      }
    }
    if(tier>=3){tableLamp(b,.531,.736,-.013);pot(b,-1.106,-.824,1.126);pot(b,1.124,-.847,.88)}
  })
}
export function lecture(b,m,actor){
  if(m.lesson>=courses.length)return
  const q=courses[m.lesson]
  sign(b,0,3.11,-41.279,8.6,1.116,m.studied?q[2]:q[0],green)
  actor(.05,-41.726,0,9,.82)
  for(const s of sides){
    if(m.studied){
      sign(b,s*1.335,1.789,-38.36,2.52,.61,q[s<0?3:4],s<0?teal:red)
      b.box(s*2.468,.51,-38.36,.066,1.421,.061,wood)
    }
    b.box(s*1.249,.52,-25.59,.137,.034,2.921,brass)
  }
  sign(b,2.688,1.673,-27.046,2.681,.748,'পাঠ  •  LECTURE',teal)
  b.box(1.481,.519,-27.046,.071,1.264,.06,wood)
}
export function lakeside(b,id,actor){
  const n=neighbours.find(v=>v.id===id)
  if(!n)return
  b.with(0,0,-8.481,0,()=>{
    rug(b,0,0,4.22,3.689,green)
    teaTray(b,.54,.128,.523)
    actor(-.068,0,0,n.model,.11)
    for(const s of sides)b.box(s*2.221,0,-1.001,.078,3.672,.081,wood,'wood')
    strand(b,[-2.221,3.612,-1],[2.221,3.612,-1],.458)
    sign(b,0,2.648,-1.039,3.18,.627,n.bn+'  •  '+n.name,teal)
  })
}
