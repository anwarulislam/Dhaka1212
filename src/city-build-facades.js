import {neighborhood,upperStoreys,closeDetail,shade,inventory} from './city-build-districts.js'
import {random,hash} from './city-build-plots.js'
import {shopBay} from './arch-stores.js'
import {customFront,customRoof} from './arch-landmarks.js'

const walls=[0xf1d5ad,0xaabbbe,0xdec7ab,0xe6d8bf,0xafc6b8,0xd0aa84,0xe7d9bc,0xc4cac5,0xe6b594,0x97afb2,0xe5e6d6,0xb6b799,0xe4c5ad,0xadbdc5]
const ochre=[0xb5805d,0xd0906c,0xe3b48b,0xdebe89,0xcd9075,0xcbba82,0xc89d80,0xb9af9a,0xd09764,0xc3b69d]
const accents=[0x195859,0x4f6975,0x7b9893,0x914831,0xa07867,0xb58455,0xc9ab84,0x85827e,0x904934]
const canvas=[0x245550,0x2f676e,0xb3433c,0xc25428,0xad3035,0x61523a,0x305370,0x8c4121,0xc78725,0x85785e]
const offices=[0x778789,0xa0c6ca,0xa4bcbc,0xd8d0c2,0x9dced8,0x87bfc4,0xb8c2b8]
const steel=0x403933,pale=0xdecdb7,white=0xfff8e9,roof=0xa39b88
const bay=4.36,level=3.12
function align(b,a,depth=0){
  b.x=a.x-a.fx*depth;b.z=a.z-a.fz*depth
  b.fx=a.fx;b.fz=a.fz
}

// Keep silhouette, windows and shop identity deterministic as details stream in.
// All texture numbers reference the original shared Bangla atlas.
export function design(a){
  if(a.district&&a.district!=='central')return neighborhood(a)
  const {seed,w,d,style,arterial}=a
  const rng=random(hash(seed*.017,seed*.0035)),pick=l=>l[Math.floor(l.length*rng())]
  const historic=style==='historic',office=style==='office',green=style==='garden'
  const factory=style==='mills'&&rng()>.59
  const glass=!factory&&w>8.5&&rng()<(office?.52:historic?.024:green?.11:.07)+(arterial?.14:0)
  const mansion=historic&&w>15&&rng()<.126
  const home=!glass&&!factory&&!arterial&&rng()<(green?.62:office?.32:.17)
  let floors=glass?Math.floor((office?5:4)+12*rng()**1.6):historic?1+Math.floor(5*rng()):
    factory?1+Math.floor(3*rng()):2+Math.floor(rng()**1.36*(green||office?8:6))
  if(arterial&&w>15&&glass&&rng()>.83)floors+=5
  let special
  if(w>=16.4&&d>=11&&rng()<(historic?.11:.029))special='mosque'
  else if(mansion)special=seed%3?'mansion':'clock'
  else if(w>=21.9&&arterial&&rng()<.079)special='cinema'
  if(special)floors=special==='mosque'||special==='clock'?2:3
  const h=bay+floors*level
  const wall=glass?pick(offices):pick(historic?ochre:walls)
  const trim=glass?(rng()>.67?0xb59e79:0x495864):pick(accents)
  const tile=glass?26+Math.floor(rng()*6):Math.floor(rng()*15)
  const side=factory||(!glass&&rng()<.3)?'brick':'concrete'
  const n=Math.max(1,Math.round(w/(glass?5.1:6)))
  const count=Math.max(1,Math.round(w/(historic?6.1:7.54)))
  const shops=[]
  for(let j=0;j<count;j++){
    const sw=w/count
    let sign=(Math.floor(rng()*39)+j*7)%39
    while(shops.some(b=>b.sign===sign))sign=(sign+17)%39
    const shut=rng()<(factory?.69:.16)
    const merchandise=shut?Math.floor(rng()*4)*5:inventory[sign]
    const fabric=pick(canvas)
    shops.push({sign,shut,sw,x:sw*(j+.5)-w*.5,merchandise,fabric,code:Math.floor(rng()*1e6)})
  }
  return Object.assign(a,{floors,glass,home,h,wall,trim,tile,side,n,shops,historic,green,factory,special})
}

function backing(b,a){
  const {w,d,h,glass,wall,side,tile,seed,floors}=a
  // Join the setback to the outer edge of the footpath at skew junctions.
  b.box(0,-.112,.693,w,.228,1.74,0x8f867b,'concrete')
  // Open at the front, with wall returns and a recessed commercial plinth.
  const l=-w*.5,r=w*.5,z=-d,y=-.39
  b.quad([r,y,z],[l,y,z],[l,h,z],[r,h,z],wall,side,.82,.55)
  if(a.kind&&!a.special){
    const rear=a.old?'heritage'+(seed%3):a.upscale?'glazing'+(seed%4):'garment'+seed%3
    const u=.39*w
    for(let j=0;j<floors;j+=seed%3===0?2:1){
      const v=bay+j*level
      b.quad([u,v,z-.027],[-u,v,z-.027],[-u,v+level,z-.027],[u,v+level,z-.027],wall,rear,.87)
    }
  }
  b.quad([l,h,0],[r,h,0],[r,h,z],[l,h,z],roof,'plaster')
  b.panel(0,y,-2.57,w,bay-y,side,0x605248)
  for(const s of [-1,1]){
    const x=r*s,A=s===1?0:z,B=s===1?z:0
    b.quad([x,y,A],[x,y,B],[x,h,B],[x,h,A],wall,side,.98,.67)
    // A cricket club advertises on the wall overlooking the practice ground.
    if(a.mirpur&&a.commons===s&&!a.special){
      const left=A*.909+B*.091,right=A*.091+B*.909
      const height=Math.min(Math.abs(left-right)*.625,h-.81),v=.57
      const board=(offset,bottom,top,tex,tint)=>{
        const u=x+s*offset
        b.quad([u,bottom,left],[u,bottom,right],[u,top,right],[u,top,left],tint,tex)
      }
      board(.039,v,v+height,'cricketClub',0xf7f2db)
      board(.045,v+height,v+height+.117,'trim',steel)
      board(.045,v-.141,v,'trim',steel)
      for(const q of [left,right])b.box(x+s*.079,v-.16,q,.097,height+.342,.105,steel)
      for(let u=bay+level*2;u+level<h+.1;u+=level)board(.026,u,u+level,'garment1',wall)
      continue
    }
    if(!glass&&seed%4===0&&!a.kind){
      const front=s>0?-1.5:-4.2,back=s>0?-4.2:-1.5
      if(d>5)b.quad([x+s*.018,.98,front],[x+s*.018,.98,back],[x+s*.018,2.65,back],[x+s*.018,2.65,front],pale,'poster'+seed%2)
      continue
    }
    const u=x+s*.024
    const portion=a.kind?.819:.69
    const left=glass?A:A*portion+B*(1-portion),right=glass?B:B*portion+A*(1-portion)
    const step=glass||a.kind&&seed%3===1?1:2
    for(let i=0;i<floors;i+=step){
      const y0=bay+i*level
      const tex=a.upscale?'glazing'+((i+seed)%4):a.old?'heritage'+seed%3:a.mirpur?'garment'+seed%3:'facade'+tile
      b.quad([u,y0,left],[u,y0,right],[u,y0+level,right],[u,y0+level,left],wall,tex,glass?.91:.76)
    }
    b.quad([u,.08,A],[u,.08,B],[u,.48,B],[u,.48,A],0x958575,'brick')
  }
}
function topFloor(b,a){
  const {w,h,d,wall,side,glass,seed}=a
  const rnd=random(seed+409)
  b.box(0,h-.084,-d/2,w+.154,.32,d+.148,roof,'concrete')
  if(glass){
    const pent=seed%3?2.44:5.4
    b.box(-.08*w,h+.17,-d*.5,w*.69,pent,d*.78,0x788082,'stripe')
    if(seed%3===0){
      b.box(-.08*w,h+pent+.17,-d*.5,w*.73,.24,d*.82,a.trim)
      b.box(-.08*w,h+pent+.397,-d*.5,w*.73,.075,d*.82,0x77cdff,'lamp')
      b.box(w*.125,h+pent+.33,-d*.5,.15,6.63,.15,steel)
      b.box(w*.125,h+pent+6.96,-d*.5,.21,.21,.21,0xff4338,'lamp')
    }
  }else{
    if(rnd()<.77)b.box(-w*.194,h+.19,-d*.49,w*.42,2.48,Math.min(d*.74,4.13),wall,side)
    if(rnd()<.56){
      b.box(w*.224,h+.19,-d*.35,1.98,.58,1.98,0x827f78,'concrete')
      b.lathe(w*.224,h+.77,-d*.35,[[0,.86],[1.72,.86],[1.976,.56],[2.02,.012]],seed%2?white:0x949b9e,'tank',7)
    }
  }
}
function apartment(b,a){
  const {w,h,wall,trim}=a
  const gate=w*.61
  b.box(0,.02,-.25,w,4.28,.48,wall,'concrete')
  b.panel(0,.15,.02,gate,3.29,'portal')
  b.box(0,3.32,.29,gate+.75,.196,1.14,trim)
  b.panel(0,3.58,.041,gate,.58,'arcade')
  for(const s of [-1,1]){
    b.box(s*gate*.52,.11,.14,.24,3.42,.33,pale,'stripe')
    b.box(s*gate*.52,2.56,.42,.14,.37,.14,0xffd489,'lamp')
  }
  b.panel(w*.414,1.47,.03,w*.121,.76,'poster0',pale)
  if(h>18)b.panel(0,h-.77,.277,w*.78,.99,'leaves')
}
function lobby(b,a){
  const {w,trim,seed}=a
  const n=w>14?5:3,p=w/n
  for(let i=0;i<n;i++){
    b.panel((i+.5)*p-w*.5,.11,0,p,4.31,i===n>>1?'entry':'lobby',i%2?0xc7d1d3:0xe4cb9c)
    b.box(i*p-w*.5,0,.137,.164,4.4,.23,trim)
  }
  b.box(w*.5,0,.137,.169,4.4,.23,trim)
  const front=w*.86
  b.box(0,3.54,.78,front,.24,1.58,0x2e353d)
  b.box(0,3.76,.83,front,.045,1.53,0xffc96b,'lamp')
  if(w>9&&seed%4===1){
    const brand=seed%8===1?'horizon':'kazi'
    b.box(0,3.6,1.41,6.34,1.98,.35,0x242d35)
    b.panel(0,3.66,1.601,6.23,1.87,brand)
  }
}

function arcade(b,a){
  const {shops,w}=a
  b.box(0,-.08,-1.19,w,.23,2.95,0x8d8172,'plaster')
  for(const shop of shops){
    const {x,sw,sign,merchandise,fabric,code}=shop,board=sw-.13
    b.panel(x,.142,-2.455,sw,3.1,'shop'+merchandise,pale)
    b.panel(x,3.1,0,sw,1.26,'plaster',0x4a433b)
    const signHeight=a.kind?1.145-(code%4)*.065:1.14
    const signWidth=a.kind?board-(code%5)*.045:board
    b.panel(x,3.15+(1.14-signHeight)*.5,.282,signWidth,signHeight,shop.label>=0?'front'+shop.label:'sign'+sign)
    if(a.kind){shade(b,a,shop);continue}
    if(code%4!==2){
      const z=.92+(code%9)*.071
      const l=x-board*.5,r=x+board*.5,y=2.86
      const texture=code%7===0?'awning':'plaster'
      b.quad([l,y,z],[r,y,z],[r,3.15,.16],[l,3.15,.16],fabric,texture)
      b.quad([l,3.15,.16],[r,3.15,.16],[r,y,z],[l,y,z],fabric,texture,.49)
      b.panel(x,2.695,z,board,.167,texture,fabric)
    }
  }
}

// Shells remain visible at distance. Corner structures and rooflines remain
// unchanged as the finer trim and inventory come into range.
export function shell(b,a){
  const {w,h,d,glass,floors,trim,tile,n,wall,special,seed}=a
  align(b,a)
  backing(b,a)
  if(special){
    align(b,a,d*.5)
    customRoof(b,a)
    align(b,a)
    customFront(b,a)
    return
  }
  topFloor(b,a)
  if(a.upscale){upperStoreys(b,a);return}
  if(a.home)apartment(b,a)
  else if(glass&&seed%3!==0)lobby(b,a)
  else arcade(b,a)
  if(a.kind){upperStoreys(b,a);return}
  const step=w/n
  for(let k=0;k<floors;k++){
    const y=bay+level*k
    for(let j=0;j<n;j++){
      const t=glass?tile:(tile+3*j+5*((k+j)%3))%15
      b.panel((j+.5)*step-w/2,y,.003,step,level,'facade'+t,wall,.99,glass?1:.83)
    }
  }
  if(glass){
    const color=seed%2?0x6acfea:0xffc17a
    b.box(0,h,.023,w,.64,.35,trim)
    b.panel(0,h+.42,.206,w,.081,'lamp',color)
    for(let j=0;j<=n;j++){
      const x=(j-.5*n)*step
      b.box(x,bay,.087,.154,h-bay+.6,.189,trim)
      if(j===n&&seed%3===0)b.panel(x,bay,.19,.063,h-bay+.48,'lamp',color)
    }
  }else{
    b.box(0,h-.09,.125,w,.69,.39,wall,'concrete')
    b.box(0,h+.6,.125,w,.12,.54,trim,'concrete')
    b.box(0,bay-.048,.123,w,.165,.71,trim)
  }
}

function bazaar(b,f,a){
  const {w,shops}=a
  for(const {x,sw,merchandise,shut,code,sign,label} of shops){
    shopBay(b,f,x,sw,merchandise,shut,code,false)
    b.box(x,3.122,.094,sw-.089,1.21,.351,0x453e35)
    b.box(x-sw*.5,0,.031,.19,3.16,.32,pale,'concrete')
    b.box(x-sw*.5,.089,.168,.22,.47,.23,0x704b3d,'brick')
    if(code%4!==0&&code%7!==2&&(!a.old||code%2))continue
    const side=x+sw*.5-.22,y=3.54+(code%3)*.33
    if(a.kind&&code%3!==1){
      const width=1.574,depth=1.386
      b.box(side,y,depth,.148,.693,width,steel)
      b.box(side,y+.185,.439,.084,.094,.917,steel)
      b.box(side,y+.501,.439,.084,.094,.917,steel)
      for(const s of [-1,1]){
        const u=side+s*.082,l=depth+s*.749,r=depth-s*.749
        b.quad([u,y+.042,l],[u,y+.042,r],[u,y+.651,r],[u,y+.651,l],white,label>=0?'front'+label:'sign'+sign)
      }
      continue
    }
    b.box(side,y,1.19,.214,2.88,1.049,steel)
    b.box(side,y+.29,.46,.11,.09,1.1,steel)
    b.box(side,y+2.62,.46,.11,.09,1.1,steel)
    for(const s of [-1,1]){
      const u=side+s*.116,l=1.19+s*.49,r=1.19-s*.49
      b.quad([u,y+.051,l],[u,y+.051,r],[u,y+2.83,r],[u,y+2.83,l],white,'hanging'+code%8)
    }
  }
  b.box(w*.5,0,.031,.19,3.16,.32,pale,'concrete')
  const guard=a.seed%2?.28:-.28
  if(a.seed%3===0){
    for(let i=0;i<9;i++)f.box(guard*w+.136*(i-4),.119,.899,.067,.011,.45,steel)
    f.box(guard*w,.116,.899,1.23,.008,.49,0x51514b)
  }
  if(a.seed%5===0){
    // Exposed mains and utility meter, fixed tight to the front column.
    const u=w*.5-.115
    b.box(u,1.31,.155,.27,.44,.231,0x575c57)
    b.panel(u,1.5,.281,.19,.12,'lobby')
    b.box(u,1.73,.169,.042,1.47,.042,steel)
    b.box(u,1.21,.22,.055,.125,.068,0xa42819)
  }
}

function balcony(b,x,y,w,d,tint){
  b.box(x,y,d*.5,w,.176,d,tint,'concrete')
  b.panel(x,y+.174,d,w,.981,'rail',steel)
  b.box(x,y+1.155,d,w,.044,.073,pale)
  for(const s of [-1,1]){
    const u=x+s*w/2,r=s===1?0:d,l=d-r
    b.quad([u,y+.158,l],[u,y+.158,r],[u,y+1.16,r],[u,y+1.16,l],steel,'rail')
  }
}
export function trim(b,f,a){
  if(a.special)return
  align(b,a);align(f,a)
  const {seed,w,h,floors,wall,trim,glass,home,historic}=a
  if(!a.upscale&&!home&&(!glass||seed%3===0))bazaar(b,f,a)
  if(a.kind){closeDetail(b,f,a);return}
  const rng=random(seed^15623)
  if(glass){
    if(seed%5===2){
      for(let j=0;j<6;j++){
        const u=(seed%2?1:-1)*(w*.463-.25*j)
        b.box(u,bay,.278,.087,h-bay+.42,.43,0xcca576)
      }
    }
    for(let i=0;i<floors;i++){
      const y=bay+i*level
      b.box(0,y,.075,w,.102,.25,trim)
      if(seed%3===0&&i%4===0)b.panel(0,y,.211,w,.048,'lamp',seed%2?0x6acfea:0xffc17a)
    }
    return
  }
  const hand=seed%2?1:-1,rail=seed%7>0
  const railW=w*(.39+rng()*.5),x=hand*(w-railW)*.42
  const air=-hand*(w*.5-.75)
  for(let i=0;i<floors;i++){
    const y=bay+i*level
    if(rail&&(i!==0||seed%2)){
      const depth=.78+.026*w
      balcony(b,x,y,railW,depth,trim)
      const width=Math.min(railW*.86,3.1)
      if(rng()<.31)b.panel(x,y+.25,depth+.032,width,.86,'leaves')
      else if(rng()<(historic?.64:.32))b.panel(x,y+.34,depth+.046,width,1.18,'cloth',seed%2?white:0x9fc5e6)
    }else b.box(0,y,.054,w,.184,.266,trim,'concrete')
    if(rng()<.43){
      b.box(air,y+.26,.213,.912,.64,.426,pale)
      b.panel(air,y+.278,.439,.89,.607,'ac')
    }
    if(historic&&seed%3===0)b.panel(0,y+level-.38,.034,w,.316,'arcade')
    if(a.factory){
      b.box(0,y+level-.18,.147,w,.18,.34,0x954336,'brick')
      for(let i=-1;i<=1;i++)b.box(i*w*.45,y,.14,.26,level,.285,0xb57050,'brick')
    }
  }
  b.box(-hand*(w*.5-.17),3.9,.11,.088,h-3.9,.153,0x91938d)
  if(rail&&seed%3===0){
    for(const s of [-1,1])b.box(x+railW*.475*s,bay,.732,.14,h-bay+.06,.16,wall,'plaster')
  }
  if(seed%3===1){
    const x=w*.329
    b.box(x,h+.1,-.67,.054,5.29,.054,steel)
    for(let i=0;i<3;i++)b.box(x,h+4.45+.31*i,-.67,1.27,.04,.047,steel)
  }
}
