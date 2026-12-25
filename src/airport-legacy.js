// The two older international terminals share one long concourse. Public
// frontage cues from HSIA and the Daily Sun's Terminal 1 photo (2024-08-05).
// Room plans and carriers are original, compressed for walking distances.
import {ink,green,red,white,brass,cream,steel,wood,lamp,sides,paving,portal,shop} from './neighborhood-kit.js'
import {airliner,terminalCab} from './neighborhood-transit.js'
import {glazing} from './airport-three-hall.js'
export {airportMosque} from './airport-legacy-mosque.js'

// The long concourse has hundreds of windows, wheels and hubcaps. Use
// inset discs for small features on flat surfaces. Full elliptical meshes
// are still used for the aircraft tyres, cowlings and turbine spinners.
function smallDetails(b,axle){
  return {...b,ball(x,y,z,rx,ry,rz,col){
    if(!axle&&rz>.08)return b.ball(x,y,z,rx,ry,rz,col)
    const side=axle?Math.sign(x):Math.sign(z),n=b.distant?6:12
    const point=(i,k=1)=>{
      const u=Math.cos(i*2*pi/n)*k,v=Math.sin(i*2*pi/n)*k
      return axle?[x+side*rx,y+ry+ry*u,z+rz*v]:[x+rx*v,y+ry+ry*u,z+side*rz]
    }
    const center=point(0,0)
    for(let i=0;i<n;i++){
      const a=point(i),c=point(i+1)
      b.tri(center,a,c,col)
      if(axle&&rx>.09){
        const inner=p=>[p[0]-side*.261,p[1],p[2]]
        b.tri(a,c,inner(a),col);b.tri(c,inner(c),inner(a),col)
      }
    }
  }}
}

const navy=0x132e48,silver=0xcdd1cf,slate=0x364c54,chrome=0x93a2a6,paint=0xe8e7e0,
  warm=0xffbb39,cold=0xdfebff,teal=0x0d6663,blue=0x407386
const pi=Math.PI,half=pi/2

function board(b,x,y,z,w,h,label,bg=navy,fg=white,yaw=0){
  b.with(x,y,z,yaw,()=>{
    b.box(0,-.055,0,w+.1,h+.11,.156,slate,'metal')
    b.sign(0,0,.081,w,h,label,bg,fg)
  })
}

// Slightly flared concrete piers support a continuous white eave. The
// curved capitals are turned from two nested frustums.
function pier(b,x,z,base,span){
  b.block(x,base,z,.76,span,.76)
  b.cyl(x,base,z,.437,span-1.428,paint)
  b.cyl(x,base+span-1.43,z,.437,1.06,paint,.874)
  b.cyl(x,base+span-.37,z,.874,.37,paint,1.748)
  if(!b.distant){
    b.cyl(x,base,z,.448,.21,slate,.448,12,'metal')
    b.cyl(x,base+.21,z,.445,.055,chrome,.445,12,'metal')
  }
}

function facade(b){
  b.room(0,0,1,216,4.6,42,4.5,.31)
  b.room(0,5,1,216,6,42,4.5,.42)
  b.box(0,-.064,3,216,.08,46,0xd1cdc6,'tile')
  b.box(0,10.96,3.45,218,.58,48,paint,'tile')
  b.box(0,10.91,27.47,218,1.58,.29,silver,'metal')
  b.box(0,12.47,27.44,218,.14,.43,paint)
  b.box(0,10.88,27.49,217.8,.065,.33,chrome,'metal')
  b.box(0,10.853,27.32,217,.05,.087,lamp,'light')
  b.box(0,4.49,26.14,216,1.42,.38,silver,'metal')
  b.box(0,5.907,26.16,216,.091,.45,steel,'metal')
  b.block(0,5,26,216,1,.56)
  for(const s of sides){
    b.solid(108*s,0,.4,.4,11.35,40.8,0xa4b5b5,'tile')
    b.solid(108*s,5,23.45,.4,1,5.1,paint)
    for(let j=0;j<9;j++){
      b.box(108.24*s,2,-17+j*4.34,.14,7.4,4.06,blue,'glass')
      b.box(108*s,11.55,-17+j*4.34,2.23,.86,3.8,chrome,'metal')
    }
    // Curbed edge of the upper drop-off and the recessed departure doors.
    for(const x of [12,45,77,102])terminalCabUpper(b,s*x,s,x)
    b.sign(s*54,10.93,27.68,15.3,1.64,'TERMINAL-'+(s<0?1:2),'transparent',0x04974b)
    for(let j=-8;j<=8;j++){
      const x=s*54+j*4.5
      b.box(x,12.59,27.04,.061,1.44,.084,steel,'metal')
      b.beam(x,12.62,25.58,x,14.02,27.04,.036,steel)
    }
    b.box(s*54,13.22,27.037,75,.035,.056,steel,'metal')
    b.box(s*54,14.032,27.037,75,.035,.056,steel,'metal')
    // Split into phrases to retain the Bangla shaping and sharp text on
    // the same small atlas used by the indoor flight displays.
    const pieces=s<0?[['HAZRAT',12],['SHAHJALAL',18],['INTERNATIONAL',26],['AIRPORT',14],['DHAKA',10]]
      :[['হযরত',9],['শাহজালাল',16],['আন্তর্জাতিক',20],['বিমানবন্দর',18],['ঢাকা',8]]
    let start=s*54-pieces.reduce((sum,[,w])=>sum+w,0)/2
    for(const [name,w] of pieces){
      b.sign(start+w/2,12.43,27.19,w,2.6,name,'transparent',0xf12c30)
      start+=w
    }
    for(const i of [0,1,2]){
      const x=s*(8+i*41)
      b.box(x,11.52,-12,10,1.38,4,silver,'metal')
      b.box(x,12.86,-12,10.18,.16,4.18,chrome,'metal')
    }
    // Arrivals and departures glazing, recessed between soffits.
    for(const [x,w] of [[27.7,46.4],[82.4,51.2]]){
      b.block(s*x,0,15,w,11,.16)
      for(const y of [0,5]){
        b.box(s*x,y,15,w,.24,.24,chrome,'metal')
        b.box(s*x,y+1.108,15,w,.087,.193,teal)
        b.box(s*x,y+3.339,15,w,.114,.23,chrome,'metal')
        if(b.distant)b.box(s*x,y+.24,15,w,3.11,.18,blue,'glass')
        else glazing(b,s*x,y+.24,15,w,3.11,.083)
        b.box(s*x,y+3.441,15,w,y?2.53:1.1,.17,slate,'darkglass')
      }
    }
    for(const x of [50.92,56.78]){
      b.solid(x*s,0,15,.21,11,.63,chrome,'metal')
      b.box(x*s,1,15.31,.33,.12,.04,warm)
    }
    for(const y of [0,5]){
      b.box(54*s,y+3.39,15,6.01,y?2.6:1.16,.26,blue,'glass')
      board(b,54*s,y+2.68,15.303,5.69,.73,y?'বহির্গমন  /  DEPARTURES':'আগমন  /  ARRIVALS',y?green:navy)
      board(b,54*s,y+2.68,14.696,5.69,.73,'বাহির  /  EXIT   ↑',green,white,pi)
    }
    b.person(s*52,23.1,.875*s)
    b.person(s*55.2,17,-.29*s)
    b.person(s*51,9.7,-.62*s,5)
    b.person(s*42,17,.84*s,5)
    b.person(s*10.92,18.6,1.3*s)
  }
  portal(b,15,'টিকিট  /  FLIGHT TICKETS')
  b.solid(0,5,15,9,6,.23,slate,'darkglass')
  b.sign(0,10.96,27.678,21,1.56,'ঢাকা  /  DHAKA   •   DAC','transparent',teal)
  board(b,0,8.11,15.25,8.9,1.04,'HAZRAT SHAHJALAL',navy)
  board(b,0,9.32,15.25,8.9,1,'আন্তর্জাতিক বিমানবন্দর',navy)
  board(b,0,3.4,25.69,12.2,.91,'অভ্যন্তরীণ টিকিট  /  TICKETS   ↑')
  for(const s of sides)b.box(s*5.8,4.32,25.69,.055,.36,.055,chrome,'metal')
  // Retain the through-view to the aircraft. Narrow mullions and a
  // kickplate define this non-traversable, transparent window wall.
  b.solid(0,0,-20,216,.81,.25,white,'tile')
  b.solid(0,5,-20,216,.8,.25,white,'tile')
  b.block(0,0,-20,216,11,.28)
  if(!b.distant)for(const y of [0,5])glazing(b,0,y+.81,-20,216,y?5.09:3.73,.076)
  b.box(0,8.85,-20,216,.12,.23,chrome,'metal')
  b.box(0,3.69,-20,216,.12,.23,chrome,'metal')
  for(let j=-12;j<12;j++){
    const x=(j+.5)*9
    pier(b,x,24,5,6)
    b.solid(x,0,24,.62,4.59,.7,silver,'metal')
    b.box(x,0,24,.65,.48,.76,steel,'stone')
    if(!b.distant){
      b.box(x,5.988,26.154,.058,.912,.074,steel,'metal')
      b.box(x,6.9,26.154,.173,.197,.188,cold,'light')
      b.box(x,1.022,24.369,.635,.077,.062,teal)
      b.sign(x,1.265,24.368,.594,.551,String(j+13).padStart(2,'0'),navy,white)
    }
    b.box(x,12,27.638,.024,.49,.03,steel,'metal')
    b.box(x,4.5,26.34,.023,1.42,.026,steel,'metal')
    b.box(x,0,-20,.14,11,.48,steel,'metal')
    if(b.distant)continue
    // Flush LED panels and polished metal floor inlays.
    b.box(x,10.69,3,.25,.29,43,paint,'metal')
    b.box(x,4.354,19.64,.19,.23,12,chrome,'metal')
    b.box(x,.02,-3,.23,.012,33,0x8a9295,'stone')
    b.box(x,5.004,-3,.25,.022,33,0x8a9295,'stone')
    for(const dx of [-3,0,3]){
      if(Math.abs(x+dx)>4&&Math.abs(Math.abs(x+dx)-54)>3)b.box(x+dx,0,15,.104,10.95,.355,chrome,'metal')
      b.box(x+dx,0,-20,.075,10.95,.14,silver,'metal')
      b.box(x+dx,4.52,26.34,.025,1.35,.034,chrome,'metal')
      b.box(x+dx,11,27.63,.025,1.46,.024,chrome,'metal')
    }
    for(const y of [4.42,10.76]){
      for(let i=-3;i<=5;i++){
        if(Math.abs(Math.abs(x)-31.5)<2&&i>=0&&i<3&&y<5)continue
        b.box(x-2.13,y,4.6*i,.83,.159,1.44,cold,'light')
        b.box(x+2.13,y,4.6*i,.83,.159,1.44,cold,'light')
      }
    }
  }
}

function terminalCabUpper(b,x,s,index){
  b.with(0,5,0,0,()=>terminalCab(smallDetails(b,true),x,21.8,half*s,index===12?0xe6b339:index===77?slate:white))
}

function mezzanine(b){
  // Two 13 m flights with full openings in the slab. Approaches, landings
  // and edge rails are collision-tested from both storeys.
  function slab(x,z,w,d){
    b.floor(x,5,z,w,d)
    b.box(x,4.55,z,w,.45,d,0xd2d2ca,'tile')
  }
  slab(0,-11,216,18)
  slab(0,18.5,216,15)
  slab(0,4.5,59.8,13)
  for(const s of sides){
    slab(s*71.05,4.5,73.9,13)
    const x=s*32
    b.stairs(x,0,4.5,4.21,5,13,silver)
    for(const k of sides){
      const side=x+2.069*k
      b.block(side,0,4.5,.136,6,13)
      b.beam(side,1,11,side,6,-2,.067,chrome)
      b.beam(side,.51,11,side,5.51,-2,.058,steel)
      b.beam(side,5.97,11,side,5.97,-2,.054,steel)
      for(let i=0;i<=13;i++){
        const h=i*5/13
        b.box(side,h,11-i,.066,1,.066,chrome,'metal')
        b.box(side,5,11-i,.06,.96,.061,steel,'metal')
      }
    }
    b.solid(x,5,11.025,4.3,1,.13,chrome,'metal')
    board(b,x,3.46,11.17,5.18,.74,'১ম তলা  •  DEPARTURES  ↑',teal)
    board(b,x,7.85,2.49,5.33,.72,'নিচতলা  •  ARRIVALS  ↓',navy,white,pi)
    for(const k of sides)b.box(x+k*2.2,8.6,2.49,.062,2.36,.062,steel,'metal')
  }
}

export function legacyTerminals(b,a){
  paving(b,a)
  facade(b)
  mezzanine(b)
  apron(b)
  forecourt(b)
  if(!b.distant)concourse(b)
}

// Ground service equipment beyond the observation glazing. The entire
// apron is scenery, physically separated from the playable concourse.
function apron(b){
  b.block(0,0,-39,249.99,12,37.9)
  b.box(0,-.078,-39,249.72,.08,37.8,0x837e78,'stone')
  for(let x=-120;x<=120;x+=10){
    b.box(x,.007,-39,.039,.014,37.5,slate)
    b.box(x,.012,-54.89,4,.019,.17,paint)
  }
  for(const z of [-26,-38,-50])b.box(0,.012,z,249,.012,.042,slate)
  for(let i=0;i<3;i++){
    const x=74*(i-1),z=i===1?-39:-40.2,yaw=[-.43,0,-.36][i]
    if(b.distant&&i!==1)continue
    b.with(x,0,z,yaw,()=>{
      b.with(-11,0,36,0,()=>airliner(smallDetails(b,false)))
      b.box(0,.013,0,44,.021,.145,warm)
      b.box(15,.024,0,.13,.016,7.5,warm)
      for(const side of sides){
        b.box(0,.019,side*15.19,34,.018,.122,red)
        b.box(0,.019,side*15.37,34,.018,.066,white)
      }
    })
    if(b.distant)continue
    // Angular telescopic passenger bridge to the forward cabin door.
    const gx=x+9.45*Math.cos(yaw)+1.6*Math.sin(yaw),gz=z-9.45*Math.sin(yaw)+1.6*Math.cos(yaw)
    const length=-20-gz
    b.box(gx,2.62,gz,3.09,2.96,1.48,slate,'metal',yaw)
    b.box(gx,2.69,gz+length*.5,2.79,2.75,length,silver,'metal')
    b.box(gx,2.62,gz+length*.82,3.03,3,length*.36,chrome,'metal')
    b.cyl(gx,0,gz+3,.37,2.75,steel)
    b.box(gx,.26,gz+3,3.03,.37,1.43,steel,'metal')
    for(const k of sides){
      b.box(gx+k*1.397,3.6,gz+length*.31,.051,.92,length*.568,blue,'darkglass')
      for(let n=0;n<7;n++)b.box(gx+k*1.421,3.57,gz+length*(.044+n*.084),.067,1.01,.076,silver,'metal')
    }
    // Rolling baggage train, a tow tractor and hazard beacons.
    b.with(x-15,0,-24,.09,()=>{
      b.box(0,.21,0,2.92,.62,1.62,white,'metal')
      b.box(.62,.8,0,1.28,1.19,1.43,slate,'darkglass')
      b.box(.62,1.97,0,1.42,.1,1.64,silver,'metal')
      b.cyl(.23,2.07,0,.098,.145,warm,.098,12,'light')
      for(let n=0;n<4;n++){
        const px=n*-3.15
        if(n){
          b.box(px,.38,0,2.68,.14,1.6,chrome,'metal')
          b.box(px,1.71,0,2.68,.094,1.6,white,'metal')
          b.box(px+1.54,.39,0,.55,.06,.11,steel)
          for(const side of sides){
            b.box(px+side*1.274,.51,0,.069,1.25,1.57,steel,'metal')
            for(let j=0;j<2;j++)b.box(px+side*.592,.52+.46*j,0,1.11,.45,1.33,
              [navy,red,green,wood][(j+n+side)%4])
          }
        }
        for(const k of sides)b.ball(px+k*.99,0,.719,.264,.265,.15,ink)
      }
    })
  }
  for(const x of [-112,-39,38,112]){
    b.box(x,0,-49,.29,16.8,.23,slate,'metal')
    b.box(x,15.91,-49,3.8,1.17,.25,chrome,'metal')
    for(let j=-2;j<=2;j++)b.box(x+j*.73,16.04,-48.79,.56,.9,.112,cold,'light')
  }
}

function forecourt(b){
  // Grey passenger lanes, yellow pickup bays, zebra crossings and the
  // distinctive black and white kerbstones below the old departure road.
  b.box(0,-.058,35.7,249,.066,15.9,0x505456,'stone')
  b.box(0,5.003,21.95,215,.019,6.45,0x696865,'stone')
  for(const z of [28.28,34.4,42.85])b.box(0,.009,z,248,.016,.128,cream)
  for(const x of [-54,0,54]){
    for(let j=-3;j<=3;j++)b.box(x+j*.88,.028,35.63,.48,.019,15.48,white,'stone')
  }
  for(let i=-17;i<=17;i++){
    b.box(i*7,0.019,38.4,3.6,.014,.113,paint)
    b.box(i*6,5.026,21.29,3.12,.014,.107,paint)
    if(Math.abs(i*7)>5&&Math.abs(Math.abs(i*7)-54)>5)
      b.box(i*7,.023,31.36,.078,.012,6.07,warm)
  }
  for(const s of sides){
    for(const x of [13,25,41,66,76,95]){
      const col=x===13||x===41?0xdca72c:x===25?slate:white
      terminalCab(smallDetails(b,true),x*s,30.11+(x%3)*.52,half*s+.051*(x%3),col)
    }
    for(const x of [24,80]){
      const cx=x*s
      b.box(cx,0,48.6,28,.31,5.42,silver,'stone')
      b.box(cx,.29,48.6,27.41,.09,5.03,0x607345,'grass')
      b.block(cx,0,48.6,28,.46,5.42)
      for(let i=-14;i<14;i++)
        b.box(cx+i+.5,.011,45.74,1,.275,.32,i%2?paint:0x222828,'stone')
      for(const k of sides){
        b.tree(cx+k*8,48.13,6.9+(x%3))
        b.box(cx+k*6.76,.36,46.78,12.85,.58,.94,0x44683d,'grass')
        b.box(cx+k*6.76,.91,46.78,12.34,.072,.64,0xa2a248,'grass')
      }
      b.cyl(cx,.24,48,.107,8.1,slate)
      for(const k of sides){
        b.beam(cx,7,48,cx+k*1.68,8.53,48,.07,steel)
        b.box(cx+k*1.69,8.5,48,.91,.097,.31,cold,'light')
      }
    }
    for(const x of [9,18,33,44,60,73,92,103]){
      b.solid(x*s,0,27.4,.194,.94,.191,steel,'metal')
      b.box(x*s,.73,27.4,.21,.088,.21,warm)
      if(x%2){
        b.box(x*s,.94,27.4,.061,2.37,.075,slate,'metal')
        board(b,x*s,2.47,27.4,1.27,.75,'TAXI',warm,ink)
      }
    }
    board(b,s*54,3.23,26.29,12.67,1.103,
      s===1?'ক্যানোপি ২   /   CANOPY 2':'ক্যানোপি ১   /   CANOPY 1',teal)
    for(const k of sides)b.box(s*54+k*6,4.37,26.29,.078,.25,.091,steel)
    for(const x of [16,47,73])b.person(s*x,26.21,1.95)
  }
}

function suitcase(b,x,y,z,yaw,col){
  b.with(x,y,z,yaw,()=>{
    b.box(0,.082,0,.52,.69,.333,col,'plain')
    b.box(0,.151,.164,.418,.38,.046,col,'tile')
    b.box(0,.648,.168,.49,.047,.016,cream)
    for(const s of sides){
      b.box(.18*s,0,0,.076,.106,.114,slate)
      b.box(.115*s,.77,0,.025,.129,.023,steel)
    }
    b.box(0,.877,0,.261,.042,.053,steel)
  })
}

function trolley(b,x,z,yaw,n){
  b.with(x,0,z,yaw,()=>{
    b.block(0,0,0,.71,1.02,1.08)
    b.box(0,.131,0,.648,.066,1.012,chrome,'metal')
    b.box(0,.59,-.25,.58,.27,.28,blue,'metal')
    for(const side of sides){
      b.beam(side*.292,.17,-.242,side*.292,1.02,-.494,.028,chrome)
      b.box(side*.271,0,.31,.062,.15,.14,slate)
    }
    b.box(0,.99,-.5,.714,.068,.068,teal)
    if(n){
      suitcase(b,0,.201,.032,0,n)
      b.box(0,.19,.36,.58,.39,.27,0xc8905d,'wood')
      b.box(0,.186,.36,.071,.406,.294,cream)
    }
  })
}

function seats(b,x,y,z,yaw=0){
  b.with(x,y,z,yaw,()=>{
    b.block(0,0,0,4.89,.89,.68)
    b.box(0,.322,0,4.99,.084,.152,chrome,'metal')
    for(const s of sides){
      b.box(1.89*s,.012,0,.14,.345,.192,slate,'metal')
      b.box(1.89*s,0,0,.24,.066,.707,chrome,'metal')
    }
    for(let i=-3;i<=3;i++){
      const u=i*.708
      b.box(u,.402,0,.659,.083,.56,0x46677f,'metal')
      b.box(u,.48,-.268,.651,.46,.092,0x53748a,'metal')
      b.box(u+.34,.537,-.054,.064,.116,.482,chrome,'metal')
    }
  })
}

function counters(b,x,y,z,title,accent){
  b.with(x,y,z,0,()=>{
    b.solid(0,.016,0,8.17,.98,1.27,accent,'tile')
    b.box(0,.973,0,8.31,.081,1.411,paint,'stone')
    b.box(0,.136,.639,8.194,.075,.042,chrome,'metal')
    board(b,0,2.66,0,8.17,.86,title,accent)
    for(const s of sides)b.solid(s*4,0,0,.124,2.83,.31,chrome,'metal')
    for(const i of [-1,0,1]){
      const u=i*2.65
      b.box(u,1.054,-.3,.121,.23,.17,steel,'metal')
      b.box(u,1.23,-.32,.642,.405,.076,ink,'darkglass')
      b.box(u,1.054,.32,.383,.05,.23,cream)
      b.box(u+.912,1.058,.363,.23,.29,.102,slate)
      b.box(u+.912,1.163,.426,.15,.134,.042,warm,'light')
      b.box(u+.479,.687,.649,.65,.103,.048,brass,'metal')
    }
    b.person(1.61,-1.14,pi)
  })
}

function flightDisplay(b,x,y,z){
  b.with(x,y,z,0,()=>{
    const routes=['MG 012   KUALA LUMPUR','RN 211   DUBAI','MM 108   KOLKATA','MG 173   MUSCAT']
    b.box(0,0,0,7.39,3.08,.209,slate,'metal')
    b.sign(0,2.36,.111,7.21,.61,'প্রস্থান   /   DEPARTURES',teal,white)
    for(const [i,label] of routes.entries()){
      const ty=1.804-i*.549
      const bg=i%2?navy:0x233846
      b.sign(-1.262,ty,.111,4.703,.535,label,bg,paint)
      b.sign(2.348,ty,.111,2.469,.535,i===1?'BOARDING':'ON TIME',bg,i===1?warm:0x8be6b8)
    }
    for(const k of sides)b.box(3.17*k,3.08,0,.066,.463,.061,chrome)
  })
}

function belt(b,x,z,n){
  b.with(x,0,z,0,()=>{
    b.block(0,0,0,13,.78,6)
    b.box(0,0,0,7,.49,6.04,chrome,'metal')
    b.box(0,.487,0,7,.077,5.86,0x2b3439)
    b.box(0,.565,0,7,.29,3.2,silver,'metal')
    for(const k of sides){
      b.cyl(k*3.5,0,0,3.017,.492,chrome,3.017,24,'metal')
      b.cyl(k*3.5,.49,0,2.91,.074,0x2b3439,2.91,24)
      b.cyl(k*3.5,.564,0,1.6,.278,silver,1.6,24,'metal')
      for(let i=0;i<20;i++){
        const a=(i+.5)*pi/20
        b.box(k*(3.5+2.257*Math.sin(a)),.564,2.257*Math.cos(a),.036,.014,1.29,steel,'metal',a*k)
        b.box((i-9.5)*.35,.563,k*2.23,.042,.014,1.29,steel,'metal')
      }
      b.box(k*1.826,.841,0,.098,1.49,.098,steel,'metal')
      suitcase(b,k*1.38,.588,2.17,k*.083,k<0?red:blue)
      suitcase(b,k*5.62,.588,.46,.35,teal)
    }
    board(b,0,1.74,0,4.66,.67,'লাগেজ  /  BELT 0'+n)
  })
}

function concourse(b){
  for(const x of [-54,0,54]){
    // Contrasting tactile guides lead in from the three crossings.
    for(const k of sides){
      b.box(x+k*1.624,.042,10.18,.255,.013,35.32,0xce9646,'tile')
      b.box(x+k*1.624,.058,10.18,.093,.011,35.32,0xfbd07d)
      b.box(x+k*1.624,.037,15,.379,.045,.548,brass)
    }
    b.box(x,.041,15,2.868,.014,2.64,0x295456)
    b.box(x,.052,16.16,2.703,.01,.074,0x5b9888)
  }
  counters(b,0,0,-12,'কক্সবাজার  /  DOMESTIC FLIGHTS',green)
  board(b,0,2.83,7.5,10.4,.923,'টিকিট   ↑    COX’S BAZAR    ৩৮০ টাকা',navy,cream)
  for(const s of sides){
    b.box(4.78*s,3.748,7.5,.066,.866,.065,steel,'metal')
    for(const x of [2.88,6.18,9.3]){
      b.person(x*s,21.11+Math.cos(x)*.69,1.49*s)
      b.person((x+54)*s,20.78+Math.cos(x)*.718,2.14*s)
    }
    b.person(s*5.42,8.31,.682)
    b.person(s*7.31,-2.451,2.25*s)
    b.person(s*11.98,-5.992,.211*s)
    b.person(2.973*s,-9.04,.385*s)
    b.person(15*s,3.5,1.41*s)
    b.person(55.641*s,2.4,1.798*s)
    b.person(70.38*s,-3.65,.104*s)
    b.person(41.2*s,-14.72,.378*s,5)
    b.person(61.7*s,-2.8,-.413*s,5)
    b.person(57.18*s,4.229,.079*s,5)
    const t=s===1?2:1
    belt(b,71*s,-7.5,t)
    counters(b,43*s,0,-8,s>0?'মুদ্রা বিনিময়   /   EXCHANGE':'তথ্য   /   INFORMATION',teal)
    counters(b,93*s,0,-8,s>0?'ভাড়া গাড়ি   /   RENT A CAR':'হারানো মালপত্র   /   LOST BAGGAGE',navy)
    counters(b,54*s,5,-6,'চেক-ইন   /   CHECK IN    T'+t,navy)
    counters(b,84*s,5,-6,'চেক-ইন   /   CHECK IN    T'+t,teal)
    flightDisplay(b,16*s,7.46,2)
    flightDisplay(b,69*s,7.46,-12)
    board(b,32*s,3.04,14.27,7.82,1.02,'বহির্গমন  /  DEPARTURES  ↑',teal)
    board(b,32*s,3.047,15.313,7.82,1.02,s>0?'বহির্গমন   ↑   ENTRY  →':'←  ENTRY   ↑   বহির্গমন',teal)
    for(const k of sides){
      const x=32*s+k*3.32
      b.box(x,4.07,14.26,.066,.52,.072,steel)
      for(let j=0;j<=3;j++){
        const q=54*s+3.18*k
        b.solid(q,5,-4.48+1.45*j,.083,.952,.083,steel,'metal')
        b.cyl(q,5,-4.48+1.45*j,.203,.059,steel)
        if(j<3)b.box(q,5.87,-3.755+1.45*j,.048,.061,1.449,teal)
      }
    }
    for(const x of [11,23,44,65,82,99]){
      seats(b,s*x,0,4)
      seats(b,s*x,5,-16,pi)
    }
    // Stainless arrivals barriers with three slots for the hand carts.
    for(const x of [10,44,64]){
      b.solid(x*s,.137,22.8,7.45,.092,.075,steel,'metal')
      b.box(x*s,.956,22.8,7.45,.068,.078,chrome,'metal')
      b.block(x*s,0,22.8,7.45,1.011,.1)
      for(let i=-6;i<=6;i++)b.box(x*s+.609*i,0,22.8,.046,1,.046,chrome,'metal')
      board(b,x*s,.287,22.87,3.96,.566,'যাত্রীদের পথ  /  KEEP CLEAR',0x104747)
    }
    for(const [x,z] of [[6.22,-6.08],[46.23,5.71],[58.25,10.524],[79.9,-10.82]]){
      const px=x*s
      b.block(px,0,z,.673,.72,.673)
      b.cyl(px,.028,z,.279,.545,0xa28263,.279,12,'stone')
      b.cyl(px,.571,z,.324,.127,0xbf9d6f,.324,12,'stone')
      for(let k=0;k<13;k++){
        const t=k*2.4,l=.23+.27*(k%3)*.5
        const u=px+Math.sin(t)*l,v=z+Math.cos(t)*l,h=.935+1.067*k/13
        const mid=[px+(u-px)*.44,h+.053,z+(v-z)*.44]
        const tone=[0x2e6740,0x5c8743,0x4a7e39][k%3]
        for(const side of sides){
          const rim=[mid[0]+side*.078*Math.cos(t),h-.07,mid[2]-side*.078*Math.sin(t)]
          b.tri([px,.652,z],mid,rim,tone)
          b.tri(rim,mid,[u,h-.192,v],tone)
        }
      }
    }
    shop(b,s*14,-10,0,0,s>0?'চা ও নাশতা':'সিম কার্ড',s>0?green:navy,s>0?'food':'tech')
    for(const x of [8,42,58,76]){
      trolley(b,s*x,17.87,-.59*s,x===8?navy:wood)
      trolley(b,s*x+.61,18.43,-.59*s)
      trolley(b,s*x+1.24,19.02,-.59*s)
    }
    trolley(b,6.79*s,-10.62,-1*s,teal)
    trolley(b,59.21*s,-3,.42*s,red)
    for(const x of [13.5,37.5,49.5,67.5,85.5,103.5]){
      for(const z of [-13.68,12.85]){
        b.solid(x*s,0,z,.69,4.6,.69,chrome,'metal')
        b.box(x*s,.018,z,.71,.44,.71,slate,'stone')
        pier(b,x*s,z,5,6)
      }
    }
    board(b,12*s,2.84,4.4,7.98,.69,s>0?'T2  →    বহির্গমন    →':'←  T1    বহির্গমন    ←')
    for(const k of sides)b.box(s*12+3.54*k,3.53,4.4,.051,1,.052,chrome)
  }
}
