import {streetBoard} from './street-signs.js'
import {posterStrip} from './city-posters.js'
// Local X runs along the storefront. Local Z points out to the pavement.
// This file identifies the parcels of three districts and fits out their
// ground floors. Storeys above the shops belong to city-facade-forms.js.
import {random} from './city-build-plots.js'
import {yard,yardDetail,cafes,cafesDetail,platforms,guardBox} from './district-yards.js'
import {chair} from './district-furniture.js'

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

// Keep a clear bay for a playable store, including its projecting sign.
function canopy(a,draw){
  if(!a.storeWidth)return draw(0,a.w)
  const w=(a.w-a.storeWidth)/2
  for(const s of [-1,1])draw(s*(a.w-w)/2,w)
}
// Banani's shopping roads have a row of small raised fronts. A plot with a
// playable shop keeps the canopy and lobby that leave its bay clear.
const eatery=a=>a.zone==='banani-commercial'&&!a.storeWidth&&a.look?.houses
// Recessed lobby and shaded forecourt of a Gulshan plot.
export function forecourt(b,a){
  if(a.look?.walled)return yard(b,a)
  if(eatery(a))return cafes(b,a)
  const {w,seed,glass,trim}=a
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
    streetBoard(b,a,0,3.15,1.662,width-.063,1.374,'front'+a.logo,a.shops[0],a.logo)
  }
  for(const s of [-1,1])edge(b,s*(w/2-.39),.124,.774,4.406,.51,glass?trim:pearl,glass?'trim':'battens',-.32)
}

// Garment floors and coaching centres advertise across the first storey.
export function millBoard(b,a){
  const {seed,w,factory}=a
  if(seed%3===2&&!factory)return
  const sign=factory?20+seed%2:seed%3===0?23:19
  const size=Math.min(w*.62,factory?8.4:6.2),x=(seed%2?1:-1)*(w-size)*.41
  b.box(x,bay+.224,1.2,size,size*.25,.13,iron)
  streetBoard(b,a,x,bay+.262,1.277,size-.097,size*.25-.074,'front'+sign,null,sign)
}

// All frontage details share the existing near-field shop goods batch.
// They stay on the columns and plinths, outside the open walking strip.
export function alleyServices(f,a){
  const {seed,w,shops,home,storeWidth}=a
  if(home||w<5)return
  platforms(f,a)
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
    f.panel(x,.389,.349,.295,.519,posterStrip(seed,.295/.519),stone)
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

export function forecourtDetail(b,f,a){
  if(a.look?.walled)return yardDetail(b,f,a)
  if(eatery(a))return cafesDetail(b,f,a)
  const {w,glass,trim}=a,guard=a.zone==='gulshan-avenue'&&w>11&&a.look.turn
  for(const s of [-1,1]){
    b.box(.172*s,1.073,-.219,.045,.797,.112,bronze)
    b.box((w*.5-.311)*s,.3,.54,.036,2.9,.049,0xffd194,'lamp')
    if(s===guard){
      // Towers on the avenue post a guard where others have a planter.
      guardBox(b,f,s*(w*.5-1.72),.28,0xe8e4d8)
      chair(f,s*(w*.5-2.62),.42,0x2b3b52)
    }else if(w>9){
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
}

// Jerseys hang in the open bays of Mirpur's sports shops.
export function jerseys(b,f,a){
  for(const {x,sw,shut,label} of a.shops)if(!shut&&label===16){
    b.panel(x,1.208,-.161,sw*.906,1.46,'sportswear')
    f.box(x,2.629,-.202,sw*.963,.038,.051,iron)
  }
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
