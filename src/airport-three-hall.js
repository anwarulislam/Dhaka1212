// Dimensions and signs describe the game's public concourse. Game route
// codes and departures below are fictional, not a live departures feed.
const ink=0x10283b,navy=0x123f6f,teal=0x096264,amber=0xffd563,ivory=0xf8f6ed,
  silver=0xbbc9cd,slate=0x3b454e,blue=0x316290,teak=0xab6237,ruby=0xa6364b,ochre=0xeba443
export const deck=5.76
const sides=[-1,1]
export function panel(b,x,y,z,w,h,text,bg=ink,fg=ivory,yaw=0){
  b.with(x,y,z,yaw,()=>{
    b.box(0,-.045,0,w+.09,h+.09,.148,ink,'plain')
    b.sign(0,0,.079,w,h,text,bg,fg)
  })
}
function hanging(b,x,y,z,w,text,bg=ink,fg=amber){
  panel(b,x,y,z,w,.83,text,bg,fg)
  for(const s of sides)b.box(x+s*w*.38,y+.84,z,.042,14.34-y,.04,slate,'metal')
}
export function glazing(b,x,y,z,w,h,d){
  b.moving('dac-pane',()=>b.box(x,y,z,w,h,d,0x91c2cd,'plain'))
}
function edge(b,x,z,w,yaw=0){
  b.with(x,deck,z,yaw,()=>{
    b.block(0,0,0,w,1.29,.092)
    glazing(b,0,.092,0,w,1.081,.067)
    b.box(0,1.16,0,w,.082,.115,slate,'metal')
    b.box(0,0,0,w,.118,.121,silver,'metal')
    const n=Math.ceil(w/3)
    for(let i=0;i<=n;i++)b.box((i/n-.5)*w,0,0,.053,1.216,.09,ink,'metal')
  })
}
function platform(b,x,z,w,d){
  b.floor(x,deck,z,w,d)
  b.box(x,deck-.56,z,w,.447,d,0xd1d6d6,'plain')
  b.box(x,deck-.113,z,w,.113,d,0xf3eee5,'tile')
}
function gallery(b){
  // Two spaces share the same X/Z. Only the stairs can transfer the
  // player onto the high floor, never the ceiling of the lower hall.
  platform(b,0,-20.5,228,27)
  platform(b,0,-1.5,8,11)
  for(const s of sides){
    platform(b,74*s,22,80,58)
    edge(b,34*s,22,58,Math.PI/2)
    edge(b,s*19,-7,30)
    edge(b,s*4,-1.5,11,Math.PI/2)
    edge(b,s*114,44.5,13,Math.PI/2)
    if(s<0)edge(b,-74,51,80)
    else{
      edge(b,55.75,51,43.5)
      edge(b,98.25,51,31.5)
    }
    for(const z of [-5,7,19,31,43]){
      b.box(74*s,4.94,z,78,.195,.62,silver,'metal')
      for(const p of [41,57,73,89,105])b.box(p*s,4.891,z,4.67,.067,.309,0xfff5dd,'light')
    }
    for(const x of [16,36,56,76,96]){
      b.box(s*x,4.933,-20,1,.27,25,silver,'plain')
      b.box(s*x,4.89,-20,.31,.046,23,ivory,'light')
    }
  }
  // The eastern footbridge joins the elevated public approach.
  platform(b,80,73,5,44)
  // Overlap the adjoining flyover within the streamed plot’s 20 cm edge margin.
  b.floor(80,deck,95,5,.6)
  for(const s of sides)edge(b,80+s*2.5,73,44,Math.PI/2)
  for(const z of [51.8,71.3,88]){
    b.cyl(80,0,z,.66,4.97,silver,.66,16,'plain')
    b.block(80,0,z,1.32,5,1.32)
    b.box(80,4.964,z,4.94,.249,1.3,slate,'metal')
  }
  for(let z=51;z<=94;z+=7)for(const s of sides){
    b.box(80+s*2.403,deck,z,.131,3.48,.131,slate,'metal')
    b.beam(80+s*2.404,deck+2.88,z,80,deck+3.48,z,.069,silver)
  }
  b.box(80,deck+3.47,73,5.49,.22,44.36,silver,'metal')
  b.box(80,deck+3.376,73,.134,.102,43,ivory,'light')
  panel(b,80,deck+2.52,92.83,4.634,.697,'↑  বহির্গমন  •  Departures')
  panel(b,80,deck+2.52,52,4.5,.693,'↑  ঢাকার পথে  •  City',teal,ivory,Math.PI)
}
function escalators(b){
  const rise=deck,run=12,count=Math.ceil(deck/.168)
  b.stairs(0,0,10,7.82,rise,run,0x49545b)
  // A narrow series of grey strips translates continuously across the
  // stationary stepped collider. On each wrap it aligns with its neighbour.
  for(const s of sides){
    const x=3.86*s
    for(let i=0;i<count;i++){
      const y=i*rise/count,z=16-(i+.5)*run/count
      if(i>2)b.block(x,y,z,.1,1.08,run/count)
      b.box(x,y-.22,z,.21,1.27,run/count+.017,silver,'metal')
      b.box(x,y-.23,z,.226,.34,run/count+.016,ink,'metal')
    }
    b.beam(x,1.09,16,x,rise+1.09,4,.069,ink)
    b.beam(x,.26,16,x,rise+.26,4,.036,0xffd071)
    b.moving('dac-stair'+s,()=>{
      for(let i=0;i<count;i++){
        const y=(i+1)*rise/count,z=16-(i+.5)*run/count
        b.box(1.92*s,y-.013,z,3.69,.062,.29,0x75838b,'metal')
        b.box(1.92*s,y+.048,z+.13,3.69,.014,.03,0xffda68,'light')
      }
    })
    panel(b,x,.59,16.32,.61,.58,s>0?'↑':'↓',s>0?teal:navy)
    b.box(x,0,16.23,.69,1.31,.187,slate,'metal')
  }
  hanging(b,0,4.73,17.19,8.85,'↑   বহির্গমন   /   Departures    ১')
  panel(b,0,deck+4.74,2.74,7.6,.714,'↓    আগমন   /   Arrivals    G',teal,ivory,Math.PI)
}
export function steps(b,time){
  const phase=time*2.15%1,count=Math.ceil(deck/.168)
  for(const s of sides)b.move('dac-stair'+s,0,s*phase*deck/count,-s*phase*12/count)
}
function display(b,x,y,z){
  b.box(x,y,z,.086,.413,.083,slate,'metal')
  b.box(x,y+.248,z,.676,.42,.093,ink,'plain')
  b.box(x,y+.297,z-.05,.599,.315,.012,0x5497b9,'light')
  b.box(x,y+.433,z+.048,.197,.064,.01,0x77929d,'plain')
  b.box(x,y+.283,z+.049,.019,.019,.011,0x7ff5ab,'light')
}
function desk(b,s){
  const x=7*s,colour=s<0?teal:navy
  b.solid(x,0,27,5.35,1.04,.94,teak,'wood')
  b.box(x,1.04,27,5.439,.09,1.129,0x394457,'stone')
  b.box(x,.13,27.484,5.34,.117,.024,silver,'metal')
  panel(b,x,.425,27.48,4.73,.425,s<0?'Biman Bandar   •   Kamalapur':'Cox’s Bazar    •    CXB',colour,ivory)
  panel(b,x,2.69,27,5.64,.819,s<0?'বাস ও রেল   /  Bus · Rail · Taxi':'টিকিট    /    Tickets',colour,ivory)
  for(const k of sides){
    display(b,x+k*1.65,1.127,27)
    b.box(x+k*2.549,1.11,26.83,.097,1.67,.099,silver,'metal')
  }
  b.person(x,25.96)
}
export function suitcase(b,x,y,z,col,standing=true){
  if(standing){
    b.box(x,y+.049,z,.499,.671,.329,col,'plain')
    b.box(x,y+.331,z,.512,.079,.339,0xc89f64,'plain')
    for(const t of sides){
      b.box(x+t*.111,y+.708,z,.018,.316,.021,silver,'metal')
      b.box(x+t*.19,y,z,.083,.081,.261,ink,'plain')
    }
    b.box(x,y+1.003,z,.241,.039,.05,slate,'plain')
  }else{
    b.box(x,y,z,.743,.328,.492,col,'plain')
    b.box(x+.089,y+.047,z+.247,.133,.2,.011,ivory,'plain')
    b.box(x-.213,y,z,.05,.331,.501,0xd7b569,'plain')
    b.box(x,y+.321,z,.165,.049,.03,ink,'plain')
  }
}
function carousel(b,s){
  const x=s*21
  b.solid(x,.01,-2.89,13.8,.581,2.924,silver,'metal')
  b.box(x,.581,-2.89,13.8,.061,2.96,slate,'plain')
  b.box(x,.649,-2.89,13.8,.133,.64,silver,'metal')
  for(const j of sides){
    b.cyl(x+j*6.9,.01,-2.89,1.461,.58,silver,1.461,16,'metal')
    b.cyl(x+j*6.9,.582,-2.89,1.48,.06,slate,1.48,16,'plain')
    b.cyl(x+j*6.9,.644,-2.89,.32,.138,silver,.32,16,'metal')
    b.block(x+j*7.4,0,-2.89,1.74,.66,2.38)
  }
  for(let t=-25;t<=25;t++)b.box(x+t*.267,.641,-2.89,.025,.007,2.927,0x899099,'metal')
  panel(b,x,2.94,-2.89,7.4,.872,s<0?'01   ব্যাগেজ   /   Baggage claim':'02   ব্যাগেজ   /   Baggage claim',ink,amber)
  for(const k of sides)b.box(x+3.39*k,.77,-2.89,.074,2.24,.071,slate,'metal')
  const bags=[teak,blue,ruby,teal,slate,ochre]
  for(let i=0;i<bags.length;i++)b.moving('dac-case'+i,()=>suitcase(b,x,.65,-2.89,bags[(i+s+1)%6],false))
}
export function baggage(chunk,time){
  // Tangent semicircles keep the travel speed constant around the ends.
  const r=.891,run=13.8,arc=Math.PI*r,loop=(run+arc)*2
  for(let i=0;i<6;i++){
    const t=(time*.96+i*loop/6)%loop,k=t>loop/2?-1:1,u=t%(run+arc),a=(u-run)/r
    const x=u<run?u-run/2:run/2+r*Math.sin(a),z=u<run?r:r*Math.cos(a)
    chunk.move('dac-case'+i,x*k,0,z*k)
  }
}
function checkin(b,x,z,id){
  const sign=n=>String(n).padStart(2,'0')
  b.with(x,deck,z,0,()=>{
    for(const s of sides){
      b.solid(s*2.713,0,0,3.561,1.132,1.22,teak,'wood')
      b.box(s*2.713,.097,.624,3.57,.122,.04,silver,'metal')
      b.box(s*2.713,1.09,0,3.6,.124,1.306,slate,'stone')
      b.solid(s*.537,0,-.72,.819,.396,2.68,slate,'metal')
      for(let i=0;i<10;i++)b.box(s*.537,.396,.548-i*.264,.783,.009,.034,ink,'metal')
      display(b,s*2.941,1.22,0)
      b.box(s*4.21,1.19,0,.126,2.72,.134,silver,'metal')
      panel(b,2.19*s,3.023,0,4.357,.79,s>0?'কক্সবাজার   /   Cox’s Bazar':'DAC    ✈    CXB',navy,ivory)
      b.box(1.19*s,3.931,0,2.36,1.327,.157,ink,'plain')
      b.sign(1.19*s,3.971,.08,5.647,1.234,sign(s<0?id:id+1),'transparent',ivory)
      b.person(s*1.93,-1.04)
      b.person(s*2.016,2.872,Math.PI)
      suitcase(b,s*2.724,0,2.87,s>0?teal:blue)
      for(let j=0;j<3;j++){
        const p=3.978*s,t=j*2.301+1.96
        b.cyl(p,0,t,.194,.074,silver,.194,12,'metal')
        b.cyl(p,.051,t,.043,.905,slate,.043,12,'metal')
        if(j)b.box(p,.83,t-1.152,.036,.094,2.293,navy,'plain')
      }
    }
    b.box(0,.026,-2.31,9.17,.544,.711,slate,'plain')
    for(const k of sides)for(let i=0;i<7;i++){
      b.box(k*(1.144+i*.514),.218,.62,.048,.788,.056,0x955339,'wood')
    }
    b.box(0,3.89,.026,.148,1.42,.099,silver,'metal')
    b.box(0,5.258,-.09,4.784,.106,.46,silver,'metal')
  })
}
function bank(b,x,y,z){
  b.block(x,y,z,5.44,.849,.968)
  for(let i=-3;i<=3;i++){
    const u=x+i*.767
    b.box(u,y+.376,z,.709,.114,.649,blue,'plain')
    b.box(u,y+.438,z-.282,.709,.594,.105,blue,'plain')
    b.box(u+.354,y+.35,z,.048,.331,.054,silver,'metal')
    b.box(u+.354,y+.674,z,.071,.052,.376,silver,'metal')
  }
  b.box(x,y+.237,z,5.21,.122,.09,slate,'metal')
  for(const s of sides)b.box(x+s*1.73,y,z,.102,.339,.39,slate,'metal')
}
function kiosk(b,x,y,z){
  b.solid(x,y,z,.838,1.712,.57,silver,'metal')
  b.box(x,y+.964,z+.287,.727,.66,.051,ink,'plain')
  b.box(x,y+1.05,z+.327,.621,.508,.013,blue,'light')
  b.box(x,y+.799,z+.321,.389,.046,.042,ink,'plain')
  b.box(x,y+.389,z+.297,.523,.107,.043,teal,'plain')
}
function flights(b,x,y,z){
  b.solid(x,y,z,7.923,3.983,.42,ink,'plain')
  panel(b,x,y+3.087,z+.23,7.797,.744,'বহির্গমন   /   Departures',ink,amber)
  const lines=['12    কক্সবাজার  ·  Cox’s Bazar     03','34    সিলেট  ·  Sylhet                   04','48    চট্টগ্রাম  ·  Chattogram      05','57    কুয়ালালামপুর  ·  Kuala Lumpur    06']
  for(const [i,t] of lines.entries())panel(b,x,y+2.441-i*.619,z+.23,7.77,.519,t,i%2?navy:0x1b4d7b,i===0?amber:ivory)
}
function foliage(b,x,y,z,k){
  b.block(x,y,z,.966,1.22,.965)
  b.cyl(x,y,z,.413,.722,silver,.413,12,'metal')
  b.cyl(x,y+.698,z,.449,.086,slate,.449,12,'metal')
  for(let i=0;i<19;i++){
    const a=i*2.395+k,r=.267+i%8*.058,h=1.153+(i%3)*.191,dx=Math.sin(a),dz=Math.cos(a)
    const stem=[x,y+.771,z],top=[x+dx*r,y+h,z+dz*r]
    const u=x+dx*r*.68,v=z+dz*r*.68
    b.tri(stem,[u+dz*.201,y+h+.047,v-dx*.201],top,i%2?0x609346:0x4c7e55)
    b.tri(stem,[u-dz*.201,y+h+.053,v+dx*.201],top,i%2?0x83a14d:0x488662)
  }
}
function floorDetail(b){
  // Woven stone borders continue down the two public axes. Small
  // directional chevrons lead to the escalators and viewing hall.
  const chalk=0xc2c5be,stone=0x6f787d
  function inlay(x,y,z,size){
    b.box(x,y,z,size,.006,size,stone,'stone',Math.PI*.25)
    b.box(x,y+.007,z,size*.81,.005,size*.81,chalk,'stone',Math.PI*.25)
    b.box(x,y+.013,z,size*.56,.005,size*.56,0xb3976b,'stone',Math.PI*.25)
    b.box(x,y+.019,z,size*.449,.004,size*.449,0xeeeee7,'stone',Math.PI*.25)
  }
  for(const s of sides){
    for(const z of [0,10,20,30])for(let i=1;i<=5;i++){
      const x=20*s*i
      b.box(x,.082,z,17.99,.012,.16,stone,'plain')
      if(z===10||z===30)b.box(x,.082,z,17.84,.012,.16,stone,'plain',Math.PI/2)
      inlay(x,.096,z,1.53)
    }
    for(const z of [21,23,25,31,33,35])b.box(s*.339,.079,z,.849,.009,.119,0x957b4a,'plain',-s*.56)
    for(const z of [30.88,19.3,8.46])inlay(s*5.93,.09,z,1.37)
    for(const z of [-6,-10,-14,-18,-22,-26,-30])inlay(s*2.7,deck+.004,z,.756)
    for(const x of [21,45,69,93]){
      b.box(x*s,deck+.004,-14.746,9.415,.006,.131,0xbd9a59,'plain')
      b.box(x*s,deck+.004,-14.32,9.415,.006,.049,0x849198,'plain')
      for(const t of sides){
        b.box((x+t*4.736)*s,deck+.004,-18.33,.068,.006,7.219,0xb9a675,'plain')
      }
      inlay(x*s,deck+.01,-12.21,1.442)
    }
    for(const x of [12.39,55.29,95.12]){
      foliage(b,x*s,.08,19.483,1)
      foliage(b,x*s,.08,25.239,2)
      foliage(b,x*s,deck,-28.43,3)
    }
    for(const x of [7.45,15.36,26.47,49.34,77.54])foliage(b,x*s,deck,-7.625,4)
    for(const x of [5.4,15.88,26.46])foliage(b,x*s,.08,33.09,5)
  }
  b.block(0,0,11.67,7.52,1.767,.2)
  // Soffit and side faces below the moving treads.
  for(const s of sides){
    const x=3.71*s
    b.tri([x,.06,16],[x,5.523,4],[x,4.818,4],silver)
    b.tri([x,.06,16],[x,4.818,4],[x,.06,14.18],silver)
    if(s>0)b.tri([x,.08,14.18],[-x,.08,14.18],[-x,4.818,4],slate)
    if(s>0)b.tri([x,.08,14.18],[-x,4.818,4],[x,4.818,4],slate)
  }
}

export function concourse(b){
  b.room(0,0,2,228,18.7,72,7,.31)
  b.box(0,.026,2,228,.052,72,0xe2e2dd,'tile')
  gallery(b)
  if(b.distant)return
  escalators(b)
  floorDetail(b)
  for(const s of sides){
    desk(b,s)
    carousel(b,s)
    flights(b,15*s,0,30.41)
    for(let n=0;n<3;n++)kiosk(b,s*(24+n*1.41),0,26.1)
    for(const n of [0,1,2,3]){
      checkin(b,(21+24*n)*s,-21.8,1+4*n+(s>0?2:0))
      for(const z of [2,15,34])bank(b,(44+n*20)*s,deck,z)
      for(const z of [3,15,33,-23])bank(b,(44+n*20)*s,0,z)
      for(const z of [-27,-25])bank(b,(34+n*20)*s,deck,z)
    }
    for(const n of [0,1,2]){
      const p=51.3+n*23
      for(let i=0;i<3;i++)kiosk(b,(p+i*1.36)*s,deck,28)
      flights(b,(p+1.4)*s,deck,18)
      b.person((p+.39)*s,30.23,Math.PI,deck)
      b.person((p+5)*s,-16.49,.4,deck)
    }
    for(const z of [37,20,-4,-28]){
      b.person(s*(4.9+Math.sin(z)),z,.71)
      b.person(s*(9.5+Math.cos(z)),z,2,z<-7?deck:0)
    }
    b.person(s*16,1,Math.PI)
    b.person(s*12.57,12,.38)
    b.person(s*6.37,-28,-2,deck)
    b.person(s*8.4,-30.86,.69,deck)
    bank(b,s*16.3,0,14)
    bank(b,s*17.1,0,17)
    bank(b,s*12.9,deck,-25)
    for(const x of [3.57,3.82]){
      b.box(s*x,.078,27,.077,.009,21.89,0xb59551,'plain')
      b.box(s*x,deck,-14,.07,.007,36,0xa48752,'plain')
    }
  }
  hanging(b,0,deck+3.73,-4.45,11.21,'←   01–02      Check-in     03–04   →')
  hanging(b,0,deck+3.7,-25.3,8.71,'↑    বিমান দর্শন   /   Sky deck',teal,ivory)
  panel(b,0,deck+5.59,-33.53,8.3,.88,'ঢাকা   •   DHAKA   /   DAC',navy)
  panel(b,0,3.12,37.44,6.787,.761,'↑    বাহির   /   Exit    ↑',teal,ivory,Math.PI)
}
