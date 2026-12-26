// Local X runs along the storefront. Local Z points out to the pavement.
// Permanent faces and silhouette belong to the long-range shells. Railings,
// raised mouldings, wiring on the wall, stock and foliage stream in closer.
import {random} from './city-build-plots.js'

const bay=4.36,step=3.12
const stone=0xe2c89e,iron=0x413a31,bronze=0xac8154,pearl=0xeee8db,onyx=0x26373f
const clay=[0xd6a77d,0xbd755e,0xb57855,0xeaba8d,0xb2bca1,0xddbe8a,0xeba881,0xa95c45,0xd2a281]
const pigments=[0x304e45,0x693120,0x934c34,0x116560,0xb56c35,0x703327,0xae7c53]
const millColors=[0x7bbebb,0x89c7bc,0xf0d6a6,0xacc2c8,0xcbd7c9,0xd9bb97,0xc4c9a8]
const millStripes=[0x3c7965,0x962e20,0x42678c,0x34606b,0xb56435,0x913b2f]
export const inventory=[9,1,2,3,4,7,6,18,8,9,3,11,12,13,14,7,16,17,18,19,14,9,7,19,3,11,19,14,14,18,3,1,14,7,18,6,3,9,4]
const cargo=[6,13,9,17,6,12,8,18,0,0,0,0,0,0,0,0,4,13,7,11,19,4,7,4]
const awnings=[0x195649,0xad3123,0x82452b,0xb6832b,0x114c58,0xb03729,0x984827]
const officeColors=[0xd9e8e6,0xdee5ea,0xbad8dc,0xc7dadc,0xe4d4bc]
const garments=[16,17,18,22]

// District identities are tied to the parcel centre and parcel seed, so they
// remain stable across tile boundaries, camera jumps and time of day.
export function neighborhood(a){
  const {district,seed,arterial,w,d}=a
  const rnd=random(seed^15783),one=l=>l[Math.floor(rnd()*l.length)]
  const old=district==='old',upscale=district==='gulshan',mirpur=district==='mirpur'
  const glass=upscale&&(arterial?rnd()<.79:rnd()<.34)&&w>7
  const factory=mirpur&&w>8.5&&rnd()<(arterial?.57:.28)
  const home=!arterial&&(upscale?!glass:rnd()<(old?.085:.22))
  const tall=w>11&&d>8
  let floors=old?2+Math.floor(rnd()**1.46*4):
    upscale?glass?6+Math.floor(rnd()*(tall?13:5)):4+Math.floor(rnd()*(tall?7:4)):
    factory?3+Math.floor(rnd()*4):3+Math.floor(rnd()*(arterial?7:5))
  let special
  if(w>=16.4&&d>=11&&rnd()<(old?.115:upscale?.012:.034))special='mosque'
  else if(old&&w>=14&&rnd()<.13)special=seed%3?'mansion':'clock'
  else if(mirpur&&w>=21.9&&arterial&&rnd()<.12)special='cinema'
  if(special)floors=special==='mansion'||special==='cinema'?3:2
  const h=bay+step*floors
  const logo=glass?8+((seed>>>9)%8):8+(seed%3)*2
  const kind=old?seed%4===0?'tenement':'house':upscale?glass?'tower':'residence':factory?'mill':'flats'
  const wall=old?one(clay):upscale?glass?one(officeColors):pearl:one(millColors)
  const trim=old?one(pigments):upscale?one([0x394847,0x47545c,0xac8454,0x433a33]):one(millStripes)
  const tile=glass?26+Math.floor(rnd()*6):Math.floor(rnd()*15)
  const side=factory||(old&&rnd()<.42)?'brick':'concrete'
  const n=Math.max(1,Math.round(w/(old?4.4:glass?5.6:5.1)))
  const shops=[]
  if(!upscale&&!special&&!home){
    const count=Math.max(1,Math.round(w/(old?4.68:5.98)))
    for(let j=0;j<count;j++){
      const sw=w/count,local=old?rnd()<.47:rnd()<.57
      let sign=Math.floor(rnd()*39)
      const u=Math.round((a.x*a.fz-a.z*a.fx+sw*(j+.5)-w*.5)/5.2)
      // Consecutive plots on the same block normally receive different names.
      let label=old?(u*3+121212)%8:garments[(u+121212)%4]
      while(shops.some(s=>s.sign===sign))sign=(sign+7)%39
      for(let m=0;m<(old?8:4)&&shops.some(s=>s.label===label);m++){
        label=old?(label+1)%8:garments[(garments.indexOf(label)+1)%4]
      }
      const shut=rnd()<(old?.094:factory?.22:.134)
      const merchandise=shut?Math.floor(rnd()*4)*5:local?cargo[label]:inventory[sign]
      shops.push({sign,label:local?label:-1,sw,shut,merchandise,fabric:one(awnings),x:sw*(j+.5)-w*.5,code:Math.floor(rnd()*1e6)})
    }
  }
  if(upscale&&!special)shops.push({x:0,sw:w*.73,merchandise:1})
  return Object.assign(a,{kind,logo,old,upscale,mirpur,historic:old,green:upscale,glass,home,factory,special,floors,h,wall,trim,tile,side,n,shops})
}

// A building-attached ledge only needs its four visible surfaces. Drop the
// rear face and top of elevated trim hidden below the adjoining floor.
function edge(b,x,y,w,h,d,col,tex='trim',z=0){
  const l=x-w*.5,r=x+w*.5,t=y+h
  b.panel(x,y,d,w,h,tex,col)
  b.quad([l,y,z],[l,y,d],[l,t,d],[l,t,z],col,tex,.84)
  b.quad([r,y,d],[r,y,z],[r,t,z],[r,t,d],col,tex,.84)
  b.quad([l,y,z],[r,y,z],[r,y,d],[l,y,d],col,tex,.56)
}

function heritage(b,a){
  const {seed,w,n,h,wall,trim,floors,kind}=a
  const span=w/n,brick=seed%5===2,patina=seed%2===1
  const balcony=kind!=='tenement',out=balcony?.99:.38
  for(let k=0;k<floors;k++){
    const y=bay+k*step
    for(let j=0;j<n;j++){
      const x=(j+.5)*span-w/2
      const type=brick?1:(seed+k*3+j)%3===2?2:0
      b.panel(x,y,.002,span,step,balcony?'heritage'+type:'facade'+(seed+2*j+5*k)%15,brick?pearl:kind==='house'&&seed%3===2?0xd7be9f:wall,.99,.81)
    }
    edge(b,0,y-.076,w,.18,out,patina?stone:trim,'plaster')
    edge(b,0,y+.082,w,.074,out+.06,patina?trim:stone)
  }
  b.box(0,h+.08,.061,w,.83,.28,stone,'arcade')
  edge(b,0,h-.18,w,.23,out+.13,stone,'plaster')
  edge(b,0,h+.049,w,.104,out+.19,trim)
  edge(b,0,h+.88,w,.106,.36,stone)
  if(seed%3===0)for(let i=0;i<4;i++)edge(b,0,h+.92+.17*i,Math.min(4.75,w*.65)-i*.88,.175,.29,wall,'plaster')
  // Painted pilasters, with an open gallery on selected plots.
  const neck=seed%3===2&&balcony?.76:.187
  for(let j=0;j<=n;j++){
    const x=(j-n/2)*(w-.24)/n
    edge(b,x,bay,.204,h-bay,neck,stone,'stripe',neck>.6?.578:.001)
    edge(b,x,h,.262,1.2,.275,stone,'plaster')
    edge(b,x,h+1.14,.325,.17,.295,trim)
  }
}

// Keep a clear bay for a playable store, including its projecting sign.
function canopy(a,draw){
  if(!a.storeWidth)return draw(0,a.w)
  const w=(a.w-a.storeWidth)/2
  for(const s of [-1,1])draw(s*(a.w-w)/2,w)
}
function courtyard(b,a){
  const {w,n,seed,h,floors,wall,glass,trim}=a
  const span=w/n,screen=seed%3===0,side=seed%2?1:-1
  // A continuous canopy provides shade above the recessed lobby.
  const count=Math.max(3,Math.floor(w/3.13)|1),p=w/count
  for(let j=0;j<count;j++){
    const x=p*(j+.5)-w*.5,entry=j===count>>1
    const shop=!entry&&glass&&[9,11,12,15].includes(a.logo)
    const view=a.logo===11?'shop8':a.logo===9?'shop13':a.logo===15?'shop6':'battens'
    b.panel(x,.12,shop?-1.28:-.28,p,4.26,entry?'entry':shop?view:'glazing'+((j+seed)%4),entry?0xfff6de:shop?0xc9b49a:0xb5d2d4)
    edge(b,x-p*.5,.04,.139,4.41,.049,onyx,'trim',-.3)
  }
  b.box(0,.02,-.02,w,.143,1.42,0x938775,'plaster')
  canopy(a,(x,span)=>{
    b.box(x,3.37,.53,span+.045,.261,1.97,onyx)
    b.box(x,3.652,.43,span,.752,1.22,glass?onyx:trim,glass?'trim':'battens')
  })
  if(!a.storeWidth){
    const width=Math.min(w*.68,6.25)
    b.box(0,3.125,1.551,width,1.424,.208,onyx)
    b.panel(0,3.15,1.662,width-.063,1.374,'front'+a.logo)
  }
  const rim=glass?trim:pearl
  for(const s of [-1,1])edge(b,s*(w/2-.39),.124,.774,4.406,.51,rim,glass?'trim':'battens',-.32)
  for(let k=0;k<floors;k++){
    const y=bay+k*step
    for(let j=0;j<n;j++){
      const x=(j+.5)*span-w*.5
      const type=(seed+j+Math.floor(k/(seed%3+1)))%4
      b.panel(x,y,.004,span,step,'glazing'+type,wall,glass?1:.86,glass?.95:.68)
    }
    const balcony=!glass||seed%4===1&&k%3===0
    edge(b,0,y,w,balcony?.235:.1,balcony?1.29:.185,balcony?pearl:rim)
    if(balcony){
      const width=w*.734
      b.panel(-side*w*.119,y+.233,1.204,width,1.039,'glassRail',0x9cb4bb)
      if(!glass||k%2===1)b.panel(-side*w*.266,y-.314,1.34,width*.46,.96,'leaves',0xbfd995)
    }
  }
  b.box(0,h-.061,.53,w+.075,.65,1.968,pearl)
  b.box(0,h+.593,.455,w+.075,.132,1.821,trim)
  for(const s of [-1,1]){
    const x=s*(w/2-.225)
    edge(b,x,bay,.449,h-bay+.2,glass?.52:1.32,rim)
  }
  if(screen||!glass){
    const width=Math.min(w*.193,3.24)
    edge(b,side*(w*.5-width*.5-.34),bay,width,h-bay+.079,1.329,pearl,'battens')
  }else{
    for(let j=1;j<n;j++)edge(b,(j-n*.5)*span,bay,.164,h-bay+.137,.445,trim)
  }
}

function textiles(b,a){
  const {seed,w,n,floors,wall,trim,factory,h}=a
  const span=w/n,balcony=!factory&&seed%5!==1
  const unfinished=seed%4===1
  for(let k=0;k<floors;k++){
    const y=bay+k*step
    for(let j=0;j<n;j++){
      const type=unfinished&&k===floors-1?0:factory?seed%3===0?0:2:1
      const x=(j+.5)*span-w/2
      b.panel(x,y,.003,span,step,'garment'+type,type?wall:pearl,.97,.83)
    }
    edge(b,0,y-.026,w,.21,balcony?1.05:.42,trim,'plaster')
    if(balcony)b.panel(0,y+.18,1.025,w,.99,'rail',0xb6c7bf)
  }
  for(let j=0;j<=n;j++){
    const x=(j-n*.5)*(w-.34)/n
    edge(b,x,bay,.34,h-bay+.625,balcony?.994:.268,factory?0xcebdab:wall,'plaster',balcony?.718:0)
  }
  b.box(0,h+.14,.035,w,.59,.32,wall,'concrete')
  edge(b,0,h+.73,w,.123,.35,trim)
  const sign=factory?20+seed%2:seed%3===0?23:19
  if(seed%3!==2||factory){
    const size=Math.min(w*.85,factory?10.5:8.44),depth=balcony?1.163:.476
    const x=seed%2?(w-size)*.38:-(w-size)*.41
    b.box(x,bay+.224,depth,size,size*.25,.13,iron)
    b.panel(x,bay+.262,depth+.077,size-.097,size*.25-.074,'front'+sign)
  }
  if(unfinished){
    // A new rooftop slab waiting for the next concrete pour.
    for(const s of [-1,1])for(const d of [-.56,-a.d*.72]){
      const x=s*(w*.476-.17)
      b.box(x,h+.14,d,.355,1.24,.39,0xaaa799,'concrete')
      for(const q of [-1,1])b.panel(x+.115*q,h+1.37,d,.039,.96+q*.15,'trim',iron)
    }
  }
}

export function upperStoreys(b,a){
  if(a.old)heritage(b,a)
  else if(a.upscale)courtyard(b,a)
  else textiles(b,a)
}

function historicTrim(b,f,a,rnd){
  const {w,n,trim,h,seed,floors,kind}=a
  const span=w/n,balcony=kind!=='tenement'
  const depth=balcony?.974:.353
  for(let k=0;k<floors;k++){
    const y=bay+k*step
    for(let j=0;j<n;j++){
      const x=(j+.5)*span-w/2
      if(balcony){
        b.panel(x,y+.111,depth,span-.063,.917,'castIron')
        b.box(x,y+1.03,depth,span-.043,.061,.084,trim)
        if(rnd()<.34)b.panel(x,y+.23,depth+.071,span*.67,.96,'leaves')
        else if(rnd()<.48)b.panel(x,y+.091,depth+.085,span*.75,1.22,'cloth',seed%3===0?0xf2b1a0:seed%3===1?0xa3badf:pearl)
        if(k===0||seed%2===0){
          edge(b,x-span*.5+.132,y+step-.455,.33,.397,depth+.087,stone,'plaster',depth-.268)
          b.panel(x,y+step-.39,.026,span-.31,.27,'arcade',0xcdad83)
        }
      }else{
        edge(b,x,y+step-.62,span*.79,.14,.66,0xb18b61,'concrete')
        b.panel(x,y+.19,.067,span*.8,.94,'rail')
      }
    }
  }
  if(seed%3!==0){
    const x=w*.5-.272
    b.box(x,3.73,.48,.113,h-3.52,.12,0xa3947f)
    for(let i=0;i<floors;i++)b.box(x,bay+step*i+.48,.321,.159,.069,.519,iron)
  }
  if(seed%2===0){
    const x=-w*.336
    f.box(x,h+.07,-.71,.046,4.67,.056,iron)
    for(let j=0;j<3;j++)f.box(x,h+3.36+.29*j,-.71,1.59,.041,.047,iron)
  }
  alleyServices(f,a)
}

// All frontage details share the existing near-field shop goods batch.
// They stay on the columns and plinths, outside the open walking strip.
function alleyServices(f,a){
  const {seed,w,shops,home,storeWidth}=a
  if(home||w<5)return
  const s=seed%2?1:-1,u=s*(w*.5-.186)
  // Individual circuit boxes and looms dropping from the first floor.
  const count=1+seed%3
  f.box(u,.83,.32,.337,1.76,.117,0x62544a,'concrete')
  for(let i=0;i<count;i++){
    const y=1.942-.461*i,x=u+(i-1)*.066
    f.box(u,y,.461,.284,.396,.206,i%2?0x738284:0x485459,'trim')
    f.panel(u,y+.204,.572,.189,.096,'lobby',0xd6dfc9)
    f.panel(u-.058,y+.091,.572,.036,.042,'trim',0xb74726)
    f.box(x,y+.341,.397,.03,4.82-y,.039,iron)
  }
  for(const y of [2.66,3.05,4.171])f.box(u,y,.407,.257,.024,.089,0xa2a5a7,'trim')
  if(seed%4!==1){
    const shop=shops.at(seed%2?0:-1)
    if(!shop||shop.sw<2.1)return
    const x=shop.x+s*(shop.sw*.5-.297)
    if(storeWidth&&Math.abs(x)<storeWidth*.5+.5)return
    // A painted service number or a pasted notice on the jamb.
    f.box(x,.027,.241,.362,1.161,.201,0x857363,'concrete')
    f.panel(x,.389,.349,.295,.519,'poster'+seed%2,stone)
  }
  if(seed%3===1){
    // Condensers fixed beneath the first-floor awning, held by
    // two weathered brackets. Some plots retain the older cable route.
    const x=-s*(w*.5-.947)
    f.box(x,5.658,.31,1.028,.657,.569,0xe7e0c8)
    f.panel(x,5.669,.605,1.005,.63,'ac')
    for(const t of [-1,1])f.box(x+t*.389,5.598,.331,.052,.065,.656,iron)
  }
}

function luxuryTrim(b,f,a,rnd){
  const {w,n,seed,h,glass,floors,trim}=a
  for(const s of [-1,1]){
    b.box(.172*s,1.073,-.219,.045,.797,.112,bronze)
    b.box((w*.5-.311)*s,.3,.54,.036,2.9,.049,0xffd194,'lamp')
    if(w>9){
      const x=(w*.5-1.72)*s
      b.box(x,.134,.455,1.82,.431,.831,0x585452,'plaster')
      b.box(x,.568,.46,1.91,.091,.85,trim)
      // Turn the leaf clusters upright and cross the cards as a hedge.
      for(let i=0;i<3;i++){
        const l=x-.931,r=x+.931,z=.172+i*.214
        const y=1.41-.12*i
        f.quad([r,y,z],[l,y,z],[l,.601,z-.143],[r,.601,z-.143],i===1?0x9eb784:0xcac78f,'leaves')
      }
    }
  }
  if(glass&&[9,11,12,15].includes(a.logo)){
    const count=Math.max(3,Math.floor(w/3.13)|1),p=w/count
    for(let j=0;j<count;j++){
      if(j===count>>1)continue
      const x=p*(j+.5)-w*.5
      for(const v of [x-p*.5,x+p*.5])b.box(v,.12,-.755,.113,3.231,1.116,onyx)
      b.box(x,.119,-.491,p,.529,.968,onyx)
      b.box(x,.65,-.488,p,.087,.981,bronze)
      f.box(x,2.989,-.316,p*.61,.042,.065,0xffdb99,'lamp')
      if(a.logo===11){
        f.panel(x,.725,-.384,p*.83,.68,'sweets')
        f.panel(x,1.404,-.621,p*.78,.51,'restaurant')
      }else if(a.logo===15){
        for(let t=-1;t<=1;t++){
          const u=x+p*.25*t
          f.lathe(u,.74,-.431,[[0,.211],[.19,.242],[.394,.133],[.486,.135]],pearl,'trim',6)
          f.lathe(u,1.082,-.431,[[0,.167],[.041,.161]],0xf6cc67,'trim',6)
        }
      }else if(a.logo===9){
        b.panel(x,1.109,-.451,p*.74,1.674,'sari',0xb8cbd4)
      }else{
        b.box(x,.76,-.539,p*.36,.694,.542,pearl)
        f.lathe(x,1.462,-.507,[[0,.14],[.27,.319],[.47,.28],[.79,.124],[.813,.193]],bronze,'trim',12)
      }
      b.box(x,2.781,-.075,p,.117,.139,onyx)
      f.box(x,.763,-.085,.044,2.041,.056,trim)
    }
  }
  const downlights=Math.max(3,Math.round(w/1.95))
  for(let i=0;i<downlights;i++){
    const x=w*((i+.5)/downlights-.5)
    if(a.storeWidth&&Math.abs(x)<a.storeWidth*.5+.1)continue
    f.box(x,3.32,1.156,.169,.055,.23,0xffdd94,'lamp')
  }
  canopy(a,(x,span)=>b.box(x,3.38,1.52,span,.035,.03,0xffca7f,'lamp'))
  if(glass){
    const side=seed%2?1:-1
    if(seed%3===0){
      for(let j=0;j<5;j++){
        const x=side*(w*.486-.37-.296*j)
        edge(b,x,bay,.11,h-bay+.276,1.532,bronze,'trim',1.307)
      }
    }else{
      for(let j=0;j<n;j++){
        const x=w*((j+.5)/n-.5)
        edge(b,x,bay,.072,h-bay,.23,trim)
      }
    }
    for(let i=1;i<floors;i+=4){
      const y=bay+i*step
      if(seed%4!==1)b.panel(0,y,.197,w,.047,'lamp',seed%2?0x80d1eb:0xffc47d)
    }
  }
  for(let i=0;i<floors;i++){
    if(glass&&(seed%4!==1||i%3!==0))continue
    const y=bay+i*step
    edge(b,0,y+1.242,w,.046,1.257,trim,'trim',1.193)
    for(let j=1;j<Math.ceil(w/2);j++)b.panel(w*(j/Math.ceil(w/2)-.5),y+.199,1.234,.044,1.05,'trim',onyx)
    if(rnd()<.51)b.panel((seed%2?1:-1)*w*.226,y-.257,1.367,Math.min(w*.247,3.5),.84,'leaves',0x9eae76)
  }
}

function millTrim(b,f,a,rnd){
  const {w,seed,h,n,factory,floors,trim}=a
  const balcony=!factory&&seed%5!==1
  const side=seed%2?1:-1,x=(w*.5-.61)*side
  for(let i=0;i<floors;i++){
    const y=bay+i*step
    if(i!==0&&balcony){
      const u=(rnd()-.5)*w*.58
      if(rnd()<.77)b.panel(u,y+.111,1.112,Math.min(w*.411,3.8),1.166,rnd()<.68?'cloth':'sportswear',seed%3?pearl:0xadcad4)
      if(rnd()<.54)b.panel(-u,y+.068,1.092,Math.min(w*.218,2.9),.836,'leaves')
    }else if(i!==0&&factory)edge(b,0,y+2.676,w-.13,.107,.746,trim)
    if(rnd()<(factory?.79:.5)){
      b.box(x,y+.411,.358,.84,.604,.67,0xcfcab5)
      b.panel(x,y+.421,.709,.802,.575,'ac')
    }
  }
  // Downpipes and separate power leads for the compressor stack.
  for(const s of [-1,1])b.box(x+.394*s,3.928,.211,.082,h-3.85,.126,0x918778)
  if(w>9&&seed%5===1){
    const x=side*(w*.5-1.64)
    b.box(x,7.782,1.064,3.16,2.274,.145,iron)
    b.panel(x,7.812,1.156,3.069,2.216,seed%2?'clinic':'cricketClub')
  }
  for(const shop of a.shops)if(!shop.shut&&shop.label===16){
    const {x,sw}=shop
    b.panel(x,1.208,-.161,sw*.906,1.46,'sportswear')
    f.box(x,2.629,-.202,sw*.963,.038,.051,iron)
  }
}

export function closeDetail(b,f,a){
  const rnd=random(a.seed^59842)
  if(a.old)historicTrim(b,f,a,rnd)
  else if(a.upscale)luxuryTrim(b,f,a,rnd)
  else millTrim(b,f,a,rnd)
}

// Fabric awnings hang from a pair of brackets. A second plane finishes the
// underside so a player standing beside the shop sees a continuous canopy.
export function shade(b,a,shop){
  const {code,x,sw,fabric}=shop
  if(code%5===0&&!a.old)return
  const width=sw-.151,l=x-width*.5,r=x+width*.5
  const d=a.old?1.268+(code%9)*.104:.876+(code%6)*.123
  const y=2.714-(code%5)*.054
  const stripe=code%4===1,tex=stripe?'awning':'plaster',color=stripe?0xffe4b5:fabric
  const slope=(q,t)=>[q,3.152+(y-3.152)*t-.095*Math.sin(t*Math.PI),.164+(d-.164)*t]
  for(let k=0;k<3;k++){
    const s=k/3,t=(k+1)/3
    b.quad(slope(l,t),slope(r,t),slope(r,s),slope(l,s),color,tex)
    b.quad(slope(l,s),slope(r,s),slope(r,t),slope(l,t),color,tex,.66)
  }
  b.panel(x,y-.167,d,width,.176,tex,color)
  b.box(x,y-.183,d,width,.036,.042,stripe?0xeacda9:iron)
  for(const q of [l+.067,r-.067])b.box(q,y-.023,d*.5,.037,.049,d,iron)
}
