import {counter} from './street-counter.js'
import {streetBoard} from './street-signs.js'
import {posterStrip} from './city-posters.js'
import {wearLevel} from './facade-wear.js'
import {streetHall} from './street-halls.js'
import {neighborhood,forecourt,forecourtDetail,millBoard,alleyServices,jerseys,shade,inventory} from './city-build-districts.js'
import {plan} from './city-facade-plan.js'
import {forms,near} from './city-facade-forms.js'
import {carcass,crate,pillar} from './city-facade-parts.js'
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
  b.wear=a.wear
  b.x=a.x-a.fx*depth;b.z=a.z-a.fz*depth
  b.fx=a.fx;b.fz=a.fz
}

// Keep silhouette, windows and shop identity deterministic as details stream in.
// All texture numbers reference the original shared Bangla atlas.
export function design(a){
  const lot=a.district&&a.district!=='central'?neighborhood(a):general(a)
  // Appearance has its own seed. Special buildings keep their landmark form.
  const look=lot.look=plan(lot)
  lot.wear=wearLevel(lot)
  if(look){lot.wall=look.wall;lot.trim=look.accent}
  return lot
}
function general(a){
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

// Side and rear walls behind a mosque, mansion or cinema front.
function backing(b,a){
  const {w,d,h,wall,side,tile,seed,floors}=a,every=a.kind&&seed%3===1?1:2
  // Join the setback to the outer edge of the footpath at skew junctions.
  b.box(0,-.112,.693,w,.228,1.74,0x8f867b,'concrete')
  // Open at the front, with wall returns and a recessed commercial plinth.
  const l=-w*.5,r=w*.5,z=-d,y=-.39
  b.quad([r,y,z],[l,y,z],[l,h,z],[r,h,z],wall,side,.82,.55)
  b.quad([l,h,0],[r,h,0],[r,h,z],[l,h,z],roof,'plaster')
  b.panel(0,y,-2.57,w,bay-y,side,0x605248)
  for(const s of [-1,1]){
    const x=r*s,A=s===1?0:z,B=s===1?z:0
    b.quad([x,y,A],[x,y,B],[x,h,B],[x,h,A],wall,side,.98,.67)
    if(seed%4===0&&!a.kind){
      const front=s>0?-1.5:-4.2,back=s>0?-4.2:-1.5
      if(d>5)b.quad([x+s*.018,.98,front],[x+s*.018,.98,back],[x+s*.018,2.65,back],[x+s*.018,2.65,front],pale,posterStrip(seed+s,2.7/1.67))
      continue
    }
    const u=x+s*.024,portion=a.kind?.819:.69
    const left=A*portion+B*(1-portion),right=B*portion+A*(1-portion)
    for(let i=0;i<floors;i+=every){
      const y0=bay+i*level
      const tex=a.upscale?'glazing'+((i+seed)%4):a.old?'heritage'+seed%3:a.mirpur?'garment'+seed%3:'facade'+tile
      b.quad([u,y0,left],[u,y0,right],[u,y0+level,right],[u,y0+level,left],wall,tex,.76)
    }
    b.quad([u,.08,A],[u,.08,B],[u,.48,B],[u,.48,A],0x958575,'brick')
  }
}
// Homes without shops: parking under the building, a walled compound or the
// older carved door. A gate never projects past the shopfront line.
function gatehouse(b,a){
  const {w,look,seed}=a,s=look.turn,{wall,accent}=look
  const gate=Math.min(3.5,w*.46),x=s*(w-gate)*.22
  if(look.variant===3||w<5.4){
    const door=Math.min(3.4,w*.61)
    b.box(0,.02,-.25,w,4.3,.48,wall,'render')
    b.panel(0,.15,.02,door,3.1,'portal')
    b.box(0,3.32,.29,door+.75,.196,1.14,accent)
    b.panel(0,3.6,.041,door,.6,'arcade')
    for(const s of [-1,1]){
      b.box(s*door*.54,.11,.14,.24,3.2,.33,pale,'stripe')
      b.box(s*door*.54,2.56,.42,.14,.37,.14,0xffd489,'lamp')
    }
    return
  }
  // Open bay in shade, columns, and a lamp over the attendant's chair.
  b.panel(0,.02,-2.5,w,4.3,'plaster',0x5f5a50,.7)
  b.quad([-w/2,.06,0],[w/2,.06,0],[w/2,.06,-2.5],[-w/2,.06,-2.5],0x8d8172,'plaster')
  b.quad([-w/2,4.2,-2.5],[w/2,4.2,-2.5],[w/2,4.2,0],[-w/2,4.2,0],wall,'plaster',.42)
  b.box(x,4.05,-1.2,1.3,.05,.12,0xfff1cf,'lamp')
  const n=Math.max(2,Math.round(w/3.6))
  for(let i=0;i<=n;i++)pillar(b,(i/n-.5)*(w-.4),.02,-.2,.4,4.3,.4,wall)
  b.panel(0,3.74,.03,w,.62,'render',wall)
  b.quad([-w/2,3.74,-.31],[w/2,3.74,-.31],[w/2,3.74,.03],[-w/2,3.74,.03],wall,'render',.5)
  const tall=look.variant===1?2.3:1.35,finish=look.variant===2?'coursing':'render'
  const l=x-gate/2+w/2,r=w/2-x-gate/2
  for(const [u,width] of [[-w/2+l/2,l],[w/2-r/2,r]]){
    if(width<.3)continue
    pillar(b,u,.02,.03,width,tall,.2,look.variant===2?0xf2ddd0:wall,finish)
    b.box(u,tall,.03,width,.1,.3,white)
    if(tall<2)b.panel(u,tall+.1,.05,width,1.1,'rail',accent)
  }
  b.panel(x,.1,.08,gate,2.3,'sheet',accent)
  b.box(x,2.4,.08,gate,.1,.1,steel)
  for(const t of [-1,1])crate(b,x+t*(gate/2+.13),.02,.07,.32,2.75,.36,white,'render')
  if(seed%2)b.panel(x,2.45,.12,gate,.6,'leaves')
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
    streetBoard(b,a,0,3.66,1.601,6.23,1.87,brand,null,seed%8===1?10:12)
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
    streetBoard(b,a,x,3.15+(1.14-signHeight)*.5,.282,signWidth,signHeight,shop.label>=0?'front'+shop.label:'sign'+sign,shop)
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
  const {d,glass,special,seed,look}=a
  align(b,a)
  if(a.civic)return streetHall(b,a)
  if(special){
    backing(b,a)
    align(b,a,d*.5)
    customRoof(b,a)
    align(b,a)
    customFront(b,a)
    return
  }
  carcass(b,a)
  if(a.upscale)forecourt(b,a)
  else if(a.home)gatehouse(b,a)
  else if(glass&&seed%3!==0)lobby(b,a)
  else arcade(b,a)
  forms[look.form].body(b,a)
  if(a.mirpur)millBoard(b,a)
}

// Only hang a generic vertical plate if it names the right trade.
const hanging={1:4,10:3,20:1,24:7,28:0,35:6,36:3,37:5}
function bazaar(b,f,a){
  const {w,shops}=a
  for(const shop of shops){
    const {x,sw,merchandise,shut,code,sign,label}=shop
    if(shop.counter)counter(b,f,shop)
    else shopBay(b,f,x,sw,merchandise,shut,code,false)
    b.box(x,3.122,.094,sw-.089,1.21,.351,0x453e35)
    b.box(x-sw*.5,0,.031,.19,3.16,.32,pale,'concrete')
    b.box(x-sw*.5,.089,.168,.22,.47,.23,0x704b3d,'brick')
    if(code%4!==0&&code%7!==2&&(!a.old||code%2))continue
    const side=x+sw*.5-.22,y=3.54+(code%3)*.33
    const plate=shop.board?(label>=0?undefined:hanging[sign]):code%8
    if(plate==null||a.kind&&code%3!==1){
      const width=1.574,depth=1.386
      b.box(side,y,depth,.148,.693,width,steel)
      b.box(side,y+.185,.439,.084,.094,.917,steel)
      b.box(side,y+.501,.439,.084,.094,.917,steel)
      if(shop.board)shop.board.blade={x:side,y,z:depth}
      else for(const s of [-1,1]){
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
      b.quad([u,y+.051,l],[u,y+.051,r],[u,y+2.83,r],[u,y+2.83,l],white,'hanging'+plate)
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

export function trim(b,f,a){
  if(a.special||a.civic)return
  align(b,a);align(f,a)
  if(!a.upscale&&!a.home&&(!a.glass||a.seed%3===0))bazaar(b,f,a)
  if(a.upscale)forecourtDetail(b,f,a)
  else if(a.old)alleyServices(f,a)
  if(a.mirpur)jerseys(b,f,a)
  near(b,a)
}
