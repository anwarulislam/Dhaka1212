import {uniform} from './human-uniforms.js'
import {cutCloth,panjabi} from './human-tailoring.js'
import {embroider} from './sleeve-embroidery.js'
import {courier,streetwear} from './human-gear.js'
import {addNeck} from './portrait-face.js'
import {garment as drapeGarment,orna,trousers as drapeTrousers,hand as sculptedHand,feet,refit,resleeve,garmentOf,has,blend,bareArm,plainFeet} from './portrait-wear.js'
import { anatomy } from './human-anatomy.js'
import {complete} from './build-ahead.js'
import { PI,TAU,sin,cos,sat,smooth,mix,shade,skin,metal,glass,cloth,print,leather,jamdani,khadi,check,denim } from './human-geometry.js'

const black=0x171719,ink=0x272626,brass=0xd7ab62,bronze=0x896540,stitch=0x685542,ivory=0xe8dac0
const signs=[-1,1]
const blendTo=(bone,from,to)=>(x,y)=>[bone,smooth(from,to,y)]
const degrees=(i,n)=>i/n*TAU
function sections(profile,y){
  const i=Math.max(1,profile.findIndex(v=>v[0]>=y))
  const p=profile[i-1],q=profile[i],t=sat((y-p[0])/(q[0]-p[0]))
  return [mix(p[1],q[1],t),mix(p[2],q[2],t),mix(p[3]||0,q[3]||0,t)]
}
const path=(b,n,fn,r,color,sides=5)=>b.path(Array.from({length:n+1},(_,j)=>fn(j/n)),r,color,sides)
const seam=(b,points,r,color=stitch)=>b.path(points,r,color,5,points.length*2)

function photoGear(b){
  b.kind=leather
  // Wide cloth sling, each arm attached to an eyelet on the camera.
  for(const s of signs){
    const pts=[[.102*s,1.444,.037],[.123*s,1.425,-.062],[.13*s,1.366,-.141],[.125*s,1.317,-.192],[.117*s,1.288,-.203],[.078*s,1.175,-.197]]
    b.grid(2,5,(u,t,i,j)=>{
      const [x,y,z]=pts[j]
      b.point(x+(u-.5)*.024,y,z-(i===1?.003:0),i===1?0x28282a:0x111419)
    })
    b.box(.108*s,1.261,-.199,.032,.045,.013,0x1b1b1e)
    b.box(.108*s,1.265,-.208,.021,.006,.004,0x424343)
  }
  b.box(0,1.128,-.188,.168,.104,.066,0x17191a)
  b.box(.064,1.123,-.214,.052,.101,.063,0x202324)
  b.box(0,1.185,-.198,.061,.034,.051,0x191a1d)
  b.box(0,1.201,-.204,.047,.016,.029,0x383a3b)
  for(let j=0;j<4;j++)b.box(.063,1.117+j*.013,-.246,.044,.004,.005,0x303236)
  b.kind=metal
  for(const s of signs){
    b.tube([s*.057,1.169,-.202],[s*.057,1.192,-.202],.013,0x393c40,12,.014,true)
    b.box(.08*s,1.173,-.189,.014,.008,.009,0x888789)
  }
  for(let j=0;j<8;j++){
    const r=[.047,.044,.043,.045,.046,.042,.042,.046][j]
    b.tube([-.014,1.126,-.221-j*.009],[-.014,1.126,-.231-j*.009],r,j===2?0x91472e:j%2?0x11171c:0x343638,22,r,true)
  }
  b.kind=glass
  b.tube([-.014,1.126,-.291],[-.014,1.126,-.299],.037,0x10171d,24,.035,true)
  b.tube([-.014,1.126,-.297],[-.014,1.126,-.301],.028,0x122632,24,.027,true)
  b.oval(-.021,1.136,-.302,.006,.003,.001,0x9abac1,6)
}

function dupatta(b,{hero,detail,scarf,id,clothRig,cut,trim,formal}) {
  // A continuous raised collar with a soft diagonal gather. The scarf ends
  // have two weight zones each, letting them follow the motion of the torso.
  const colour=formal?0xf7bf71:hero?0xf6eadd:scarf
  const swatch=cut?scarf:hero||id===4?jamdani:detail?khadi:cloth
  const base=cut?trim:hero?0x8b1b23:scarf
  b.kind=swatch
  for(let k=0;k<(detail?2:1);k++){
    const collar=(u,v)=>{
      const a=u*TAU,d=cos(a),s=sin(a)
      const front=sat(d),back=sat(-d),h=(v+.67*k)/(detail?1.67:1)
      const gather=.007*cos(v*14+3.4*s+k)+.0035*cos(7*a+v*2)
      const width=.092+h*(detail?.051:.083)+gather+.012*sin(PI*v)
      const y=1.495-.063*h-.006*s*s-(detail?.123:.21)*front*h-(detail?.017:.06)*front+.012*sin(2*a+1.3*k)*sin(PI*v)
      const depth=.097+(detail?.109:.05)*h+gather+.019*sin(PI*v)-.041*back
      return [s*width,y,-d*depth-.011]
    }
    b.dye=hero&&!cut
    b.grid(detail?64:18,detail?18:5,(u,v)=>{
      const q=.86+.113*sin(PI*v)+.081*cos(v*14+3*sin(TAU*u)+k)
      b.point(...collar(u,v),shade(colour,q),u*3+.31+.036*sin(u*TAU)+.068*v,v*.73)
    })
    b.dye=false
    if(detail){
      b.kind=cloth
      path(b,52,t=>collar(t,.97),.0023,0xb7894d)
      if(!hero&&k){
        path(b,52,t=>collar(t,.82),.0014,0xefcb85)
        path(b,72,t=>collar(t,.895+.034*cos(t*TAU*26)),.00106,0xd7b677)
      }
      b.kind=swatch
    }
  }
  const count=detail?2:1
  for(let k=0;k<count;k++){
    const anchor=k?-.079:.074
    const tail=(u,v)=>{
      const y=1.458-v*((k?.74:.571)+(formal?.195:cut===2?-.1:0))+.013*sin(u*TAU)*v
      const x=anchor+(u-.5)*(.149+v*.028)+v*.034+.014*sin(v*6+.54*k)
      const f=sin(14*u+3.7*v)+.26*sin(u*31-v*4)
      const z=.086+.087*smooth(0,.16,v)+v*.055+f*.014+k*.018
      return [x,y,z]
    }
    b.kind=swatch
    let rig
    if(clothRig){
      rig=clothRig[k]
      b.joint=rig.upper
      b.blend=(x,y)=>y>1.23?[1,smooth(1.232,1.43,y)]:[rig.end,smooth(1.223,1.018,y)]
    }
    b.dye=hero&&!cut
    b.grid(detail?21:7,detail?25:7,(u,v)=>{
      const q=.88+.14*sin(16*u-3*v)+.119*sin(14*u+3.7*v)
      b.point(...tail(u,v),shade(colour,q),u,v*(k?3.8:2.93))
    })
    b.dye=false
    if(detail){
      b.kind=cloth
      for(const h of [.93,.953,.99])path(b,25,t=>tail(t,h),.002,h===.953?base:0xc5985a)
      for(let j=0;j<21;j++){
        const [x,y,z]=tail((j+.5)/21,1)
        b.tube([x,y,z],[x+.002,y-.021-.007*sin(41*j),z+.007],.0014,j%2?0xbc8751:base,4,.0006)
      }
    }
    b.joint=1;b.blend=null
  }
  if(hero&&!cut)photoGear(b)
}

function jacketDetails(b,front,torso,draped) {
  b.kind=leather
  // T-shirt neckline underneath the lapels.
  if(!draped)path(b,22,t=>torso((t-.5)*1.46,1.423-.014*sin(t*PI),-.008),.0051,0x1a1818)
  for(const s of signs){
    path(b,24,t=>front(s,.916+t*.516,.014),.0072,0x1b1919,7)
    path(b,24,t=>front(s,.916+t*.516,.051),.00125,0x685746)
    path(b,24,t=>front(s,.916+t*.516,.074),.0011,0x594637)
    path(b,draped?26:14,t=>torso(s*(.892+.36*t),1.349-.403*t,draped?.0082:.0053),.0021,0x493c34)
    const chestPocket=t=>torso(s*(.633+.463*t),1.324+.019*t,.009)
    path(b,12,chestPocket,.0079,0x181718)
    b.kind=metal
    path(b,10,chestPocket,.003,bronze)
    const tab=chestPocket(.11)
    b.box(tab[0],tab[1]-.012,tab[2]-.004,.008,.019,.005,brass)
    for(let k=0;k<59;k++){
      const [x,y,z]=front(s,.92+k*.00857,.003)
      b.box(x,y,z-.004,.0052,.0035,.0064,0xb89a68)
    }
    b.kind=leather
    const backSplit=t=>torso(PI+s*1.211*t,1.338+.034*t,.007)
    path(b,18,backSplit,.0037,0x141517)
    path(b,18,t=>torso(PI+s*1.214*t,1.333+.034*t,.008),.00122,stitch)
    path(b,16,t=>torso(PI+s*(1.02-.311*t),1.352-.407*t,.008),.0021,stitch)
    if(draped){
      const {fit}=b
      b.fit=null
      for(let k=0;k<4;k++)path(b,10,t=>draped.shoulder(s*(.112+t*.074),-.034+k*.0175,.0035),.0034,0x453a32)
      b.fit=fit
    }else for(let k=0;k<4;k++){
      path(b,10,t=>[s*(.131+t*.091),1.448-t*.029+.004*sin(t*PI),-.032+k*.019],.0042,0x453a32)
    }
    // Stand collar and snap tabs.
    if(draped){
      const {fit}=b,stand=(u,t,out=0)=>draped.stand(s*(.47+u*2.672),t,{top:1.492+.008*u,gap:.0115,out})
      b.fit=null
      b.grid(24,6,(u,t)=>b.point(...stand(u,t,.0035*sin(t*PI)),shade(0x302b29,.74+.5*t+.1*cos(21*t))))
      path(b,24,t=>stand(t,1),.0026,0x524239)
      path(b,24,t=>stand(t,.9,.0012),.0009,0x685746)
      b.kind=metal
      b.oval(...stand(.045,.55,.004),.005,.005,.004,0xb99257,9)
      b.fit=fit
      continue
    }
    b.grid(26,8,(u,t)=>{
      const a=s*(.487+u*2.663)
      const x=sin(a)*(.097-.019*t),z=-cos(a)*(.088-.015*t)-.013
      b.point(x,1.393+.09*t+.018*u+.002*sin(a*3.1),z,shade(0x302b29,.69+.65*t+.16*cos(21*t)))
    })
    path(b,32,t=>{
      const a=s*(.49+t*2.651)
      return [sin(a)*.079,1.483+.018*t+.002*sin(a*3.1),-cos(a)*.074-.013]
    },.0022,0x524239)
    b.kind=metal
    b.oval(s*.057,1.463,-.072,.005,.005,.004,0xb99257,9)
  }
  b.kind=cloth
  if(!draped)b.loft(0,0,.003,[[.874,.166,.122],[.891,.189,.132],[.922,.191,.136],[.924,.181,.127]],0x252322,28)
  b.kind=leather
  path(b,18,t=>torso(PI,1.337-.411*t,.006),.0017,0x554336)
  for(let j=0;j<3;j++)path(b,29,t=>torso(PI*(.45+t*1.1),.909+.004*j,.001),.0013,0x151617)
  for(const s of signs){
    for(let j=0;j<3;j++){
      path(b,17,t=>torso(PI+s*(.055+t*.801),1.32+.023*t-j*.007,.006),.00155,j===2?0x635042:0x1f2021)
    }
  }
  courier(b)
}

function resortDetails(b,torso,draped) {
  b.kind=print
  if(draped){
    // The open front rolls back into a camp collar that carries on round the neck.
    const {fit}=b
    for(const s of signs){
      b.fit=fit
      const lapel=(u,v)=>draped.edge(s,mix(1.442,1.285,v),mix(-.012,mix(.40,.05,v**1.5),u)+.0)
      b.grid(6,9,(u,v)=>{
        const [x,y,z]=lapel(u,v),q=1+.05*sin(PI*Math.min(1,u*1.2))
        b.point(x*q,y,z*q-.004,0xc6baa1,u*.3,v*.5)
      },false,s<0)
      path(b,12,t=>{const [x,y,z]=lapel(1,t);return [x,y,z-.003]},.0012,bronze)
      b.fit=null
      const fold=(u,v)=>{
        const a=s*mix(.50,PI,u),top=draped.stand(a,1,{top:1.478,gap:.009}),low=draped.fall(a,mix(.018,.012,u),.008),k=sin(v*PI)*.005
        return [mix(top[0],low[0],v)+sin(a)*k,mix(top[1],low[1],v)+k,mix(top[2],low[2],v)-cos(a)*k]
      }
      b.grid(18,5,(u,v)=>b.point(...fold(u,v),0xc6baa1,u*.8,v*.3),false,s>0)
      path(b,18,t=>fold(t,1),.0012,bronze)
    }
    b.fit=fit
  }else for(const s of signs){
    // Short camp collar, top buttons left open, soft turned edge.
    b.grid(9,9,(u,v)=>{
      const x=s*mix(.057+.057*u,.033+.094*u,v)
      const y=mix(1.471-.027*u,1.32-.021*u,v)
      const z=mix(-.077+.015*u,-.188+.019*u,v)-.034*sin(v*PI)
      b.point(x,y,z,0xc6baa1,u*.436,v*.51)
    })
    path(b,10,t=>[s*(.057-.024*t),1.471-.151*t,-.077-.111*t-.034*sin(t*PI)],.0012,bronze)
  }
  b.kind=metal
  for(let i=0;i<=46;i++){
    const u=i/46,a=(u-.5)*PI
    const x=sin(a)*.064
    const y=1.446-.117*cos(a)
    const z=-.051-.135*cos(a)
    b.oval(x,y,z,.0039,.0038,.00357,brass,6)
  }
  b.oval(0,1.315,-.19,.012,.015,.004,brass,12)
  b.oval(0,1.315,-.193,.008,.011,.003,bronze,12)
  // Turned camp shirt yoke, topstitched pleat and an open patch pocket.
  b.kind=cloth
  path(b,36,t=>torso(PI+(t-.5)*2.73,1.326+.013*cos(PI*t*2),.004),.00181,0x79623e)
  for(const s of signs)path(b,13,t=>torso(PI+.058*s,1.31-.302*t,.005),.0017,0x112e2a)
  b.kind=print
  b.grid(8,8,(u,v)=>{
    b.point(...torso(.254+.54*u,1.156+.099*v-.013*sin(u*PI),.008),0xe5d3b2,u*.313,v*.315)
  })
  b.kind=cloth
  path(b,10,t=>torso(.254+.54*t,1.255-.013*sin(t*PI),.009),.002,0xb29a69)
  b.kind=metal
  for(let j=0;j<5;j++){
    const [x,y,z]=torso(0,.949+j*.069,.007)
    b.oval(x,y,z,.006,.006,.0038,0xc2a06e,8)
  }
}

// Distant figures keep the outline of the clothes draped in Blender, so that
// nobody changes size on the way. By height: half the width, then the reach to
// the front and to the back, for men, women and heavier men.
const top=(x,f,k)=>[[1.345,x[0],f+.008,k+.01],[1.4,x[1],f,k],[1.44,x[2],f-.023,k-.022]]
const outline={
  shirt:[[[.84,.182,.122,.138],[.96,.172,.119,.124],[1.04,.163,.122,.118],[1.2,.17,.132,.117],[1.28,.173,.133,.117],...top([.19,.219,.143],.119,.103)],
    [[.84,.187,.117,.145],[.93,.172,.118,.127],[1,.152,.114,.115],[1.08,.143,.116,.107],[1.2,.147,.137,.105],[1.28,.152,.138,.104],...top([.172,.199,.119],.108,.09)],
    [[.84,.204,.15,.161],[.92,.2,.151,.153],[1,.19,.155,.143],[1.1,.191,.156,.134],[1.2,.195,.156,.135],[1.28,.196,.154,.134],...top([.212,.246,.164],.133,.117)]],
  long:[[[.52,.2,.128,.163],[.74,.193,.117,.15],[.84,.186,.115,.145],[.912,.176,.12,.133],[1,.168,.124,.122],[1.1,.169,.128,.118],[1.2,.172,.132,.117],[1.28,.173,.133,.117],...top([.19,.219,.143],.119,.103)],
    [[.52,.205,.127,.166],[.74,.192,.12,.152],[.85,.187,.117,.145],[.93,.172,.118,.127],[1,.152,.114,.115],[1.08,.143,.116,.107],[1.2,.147,.137,.105],[1.28,.152,.138,.104],...top([.172,.199,.119],.108,.09)],
    [[.52,.221,.156,.182],[.74,.214,.15,.165],[.86,.207,.147,.157],[.95,.198,.155,.15],[1.05,.193,.157,.138],[1.2,.2,.158,.136],[1.28,.196,.154,.134],...top([.212,.246,.164],.133,.117)]]
}
function* torso(b,look) {
  const {hero,woman,large,w,id,shirt,tone,cut}=look
  const rider=!cut&&id===0,resort=!cut&&id===2,long=cut||woman||id===12
  const far=!look.detail&&outline[long?'long':'shirt'][look.form]
  const base=cut?look.hem:long?far?.52:woman?.554:.492:resort?.867:far?.85:.906
  const waist=large?.151:woman?.11:.117
  const chest=large?.157:.128
  const profile=[
    [.54,.285,.179],[.735,.26,.168],[.846,long?.238:.198,long?.161:.136,.013],[.912,long?.214:.185,waist+(long?.038:.014),.012],
    [.941,long?.195:.182,waist+.009,.009],[.951,.187,waist+.02,.004],[.993,.18,waist+.014,.003],
    [1.046,.17,waist+.009,-.004],[1.104,.163,waist,-.011],
    [1.179,.173,chest-.004,-.005],[1.265,.191,chest+.016,-.007],
    [1.327,.199,chest+.014,-.004],[1.372,.215,chest-.003],[1.409,.214,chest*.774],
    [1.43,.183,.087],[1.454,.121,.071],[1.471,.071,.054],[1.48,.051,.039]
  ]
  if(far)profile.splice(0,profile.length-3,...far.map(([y,x,f,k])=>[y,(x-.004)/w,(f+k)/2-.003,(k-f)/2]))
  function at(a,y,lift=0){
    const [width,d,oz]=sections(profile,y)
    const t=(y-base)/(1.472-base),folds=look.detail?.0039:.0016
    const f=(sin(y*65+a*3.5)+sin(y*86+8*cos(a))*.59)*smooth(.5,.107,t)
    const h=(sin(a*13+t*3)*.63+cos(a*19-t*6)*.33)
    const rumple=sin(118*y+3*cos(2*a)+3*sin(a))*smooth(1.23,.96,y)
    const pleat=(far?.006:cut&&!woman?.005:.014)*sin(15*a+1.89*y)*smooth(1.122,.572,y)
    const blades=gaussian(sin(a),.61,.38)*gaussian(y,1.303,.113)*sat(-cos(a))
    // The armholes pull the fabric diagonally away from the sternum,
    // while material around the waist buckles into shorter folds.
    const tension=look.detail?.0052*sin(86*y-7.4*cos(2*a)+.58*sin(a))*gaussian(y,1.237,.097)*gaussian(sin(a),.76,.33):0
    const puff=lift+folds*(f+h+.96*rumple)+(long?pleat:0)+blades*.012+tension
    const extra=woman&&!far?.025*gaussian(sin(a),.4,.34)*smooth(1.127,1.282,y)*smooth(1.399,1.296,y)*sat(cos(a)):0
    const taper=cut&&!woman&&!far?.051*smooth(.899,.53,y):0
    return [((width-taper)*w+puff)*sin(a),y,oz-(d+puff+extra)*cos(a)]
  }
  function opening(y){
    if(rider)return .139+.363*smooth(.888,1.413,y)
    if(resort)return .002+.529*smooth(1.231,1.429,y)
    return 0
  }
  const edge=(s,y,offset)=>at((opening(y)+offset)*s,y,.009)
  if(look.wear){
    look.fitKey=[look.form,cut||0,id===12&&!cut,rider,resort,''].join()
    look.fit=yield* refit(look,look.wear,at,look.fitKey)
    yield
  }
  b.kind=skin
  // Collar transition, continuing the anatomical neck under the neckline.
  const neck=[[1.259,.091*w,.068,-.017],[1.32,.121*w,.074],[1.372,.099*w,.071],
    [1.44,.064*w,.062],[1.476,.057*w,.058],[1.498,.057*w,.059],[1.511,.056*w,.059,-.004],[1.541,.052*w,.058,-.014],[1.577,.036,.042,-.028]]
  b.blend=(_,y)=>[2,.5*smooth(1.424,1.538,y)]
  if(look.art?.face)addNeck(b,look,look.art.face)
  else b.grid(look.detail?36:12,look.detail?26:10,(u,t)=>{
    const y=mix(1.259,1.577,t),a=TAU*u
    const [rx,rz,oz]=sections(neck,y)
    const cord=gaussian(sin(a),.14+2.86*(y-1.375),.22)*sat(cos(a))*smooth(1.334,1.433,y)
    const throat=gaussian(y,1.466,.013)*gaussian(sin(a),0,.295)*sat(cos(a))
    const bulge=(woman?.001:.0047)*throat+.003*cord
    const light=.92-.17*smooth(1.445,1.53,y)+.058*cord
    b.point(sin(a)*(rx+bulge),y,oz-.012-cos(a)*(rz+bulge),shade(tone,light))
  },true)
  b.blend=null
  yield
  if(look.wear)b.fit=look.fit.move
  if(resort&&!(look.wear&&look.art?.face)||rider&&!look.wear){
    b.kind=rider?cloth:skin
    b.grid(22,28,(u,v)=>{
      const y=mix(resort?1.204:.89,resort?1.467:1.425,v)-.014*v*cos(u*PI-PI*.5)
      const a=(u-.5)*(resort?1.83:1.65)
      const point=at(a,Math.min(y,1.467),look.wear?-.016:resort?-.006:-.004)
      const sternum=gaussian(u-.5,0,.043)
      const clavicle=gaussian(y,1.378+.046*Math.abs(u-.5),.009)
      b.point(...point,rider?shade(0x2b2825,.82+.132*cos(24*u+6*v)):shade(tone,.83+.09*v+.08*clavicle-.055*sternum))
    })
  }
  b.fit=null
  const legFollow=(x,y)=>[x<0?3:7,smooth(.921,.811,y)]
  const drape=x=>[7,smooth(-.133,.133,x)]
  const patterned=id===3||id===9&&!look.uniform||id===13&&look.uniform
  const printed=id===1||id===4||id===7&&!look.uniform||id===11||id===12
  const garment=printed?khadi:patterned?check:cloth
  b.kind=cut?look.fabric:resort?print:rider?leather:garment
  b.blend=blendTo(0,1.07,.918)
  b.dye=look.campus?2:hero
  const draped=look.wear
  if(draped){
    const {dye}=b
    b.blend=null;b.dye=false
    drapeGarment(b,look,draped,{colour:cut?0xf8f9f8:resort?0xf0eadb:hero&&woman?0xfdf4e6:shirt,kind:b.kind,dye,
      trim:cut?look.trim:woman?0xb48d54:null,edge:cut?look.edge:0x9a7442,
      sleeve:cut&&look.sleeve!==look.fabric?{kind:look.sleeve,colour:0xffefda,dye:look.campus?2:hero&&look.sleeve!==cloth}:null,
      hem:cut?look.hem:id===12?.52:0,cuff:cut?look.cuff:0,
      scale:cut?[.75,.774]:resort?[.75,.935]:patterned?[.5,.497]:[1,1]})
    // Collars, buttons, straps and badges move out to the draped surface.
    b.fit=look.fit.move
  }else b.grid(look.detail?66:18,look.detail?46:17,(u,v)=>{
    const y=mix(base,1.468,v)
    const a=mix(opening(y),TAU-opening(y),u)
    const pos=at(a,y)
    if(long){
      pos[1]+=(cut&&!woman?.36:1)*smooth(.856,.57,y)*(.007*sin(9*a)+.017*sin(2*a))
      pos[2]-=.023*smooth(.834,.577,y)*sat(cos(a))
    }
    if(rider||resort)pos[1]+=.011*cos(4*a)*smooth(1.017,.886,y)
    if(long){b.joint=y<.811?3:y<.942?0:1;b.blend=y<.811?drape:y<.942?legFollow:blendTo(0,1.07,.942)}
    const tuck=gaussian(y,1.27,.143)*gaussian(sin(a),.87,.25)
    const q=.977+.059*cos(9*a+v*3.8)+.054*sin(17*a-v*11)+.047*sin(39*v+3*cos(a))
      -.208*tuck-.096*gaussian(y,base+.03,.025)
    const color=cut?0xf8f9f8:resort?0xf0eadb:hero&&woman?0xfdf4e6:shirt
    b.point(...pos,shade(color,q),u*(cut?3:resort?3:patterned?2:4),y*(cut?2.4:resort?2.9:patterned?1.54:3.1))
  })
  b.dye=false
  yield
  b.blend=null;b.joint=1
  if(rider)jacketDetails(b,draped?look.fit.edge:edge,at,draped&&look.fit)
  if(resort)resortDetails(b,at,draped&&look.fit)
  if(cut)panjabi(b,look,at)
  if(long&&!draped){
    b.kind=cloth;b.joint=3;b.blend=drape
    b.grid(look.detail?66:18,3,(u,v)=>{
      const y=base+.015+v*.034
      const pos=at(u*TAU,y,.011)
      pos[1]+=(cut&&!woman?.36:1)*smooth(.856,.57,y)*(.007*sin(9*u*TAU)+.017*sin(2*u*TAU))
      pos[2]-=.023*smooth(.834,.577,y)*sat(cos(u*TAU))
      b.point(...pos,v===0||v===1?(cut?look.edge:0x825d37):(cut?look.trim:0xc9a364))
    })
  }
  yield
  b.blend=null;b.joint=1
  if(!hero&&!look.uniform&&!cut)streetwear(b,look,at)
  if(look.uniform)uniform(b,look,at)
  b.fit=null
  yield
  if(woman&&!look.uniform){
    if(draped)scarf(b,look,draped)
    else dupatta(b,look)
  }
}
// Heroes keep their woven red and gold, campus friends their own colour.
function scarf(b,look,parts){
  const {hero,cut,id,formal,scarf:own}=look
  const kind=cut?own:hero||id===4?jamdani:khadi,colour=formal?0xf7bf71:cut||hero?0xf6eadd:own
  orna(b,look,parts,{colour,kind,dye:hero&&!cut,trim:cut?look.trim:hero?0xc5985a:blend(own,0xd2a357,.62)})
  if(hero&&!cut)photoGear(b)
}

function gaussian(x,m,s){return Math.exp(-(((Math.abs(x)-m)/s)**2))}

function hand(b,look,s,x) {
  const {hero,tone,woman,large}=look
  const wrist=.8,h=x+s*.049
  b.kind=skin
  if(!look.detail){
    b.loft(h,0,0,[[.709,.021,.037,-.06],[.736,.026,.046,-.06],[.783,.024,.031,-.055],[.831,.022,.026,-.052]],tone,7)
    for(let f=0;f<4;f++){
      const z=-.092+.0214*f,tip=.636+(f-1.17)**2*.0065
      b.loft(h,0,z,[[tip,.005,.006,0,-s*.008],[tip+.005,.01,.009,0,-s*.006],
        [.69,.012,.01,0,0],[.727,.014,.011,0,0]],tone,5)
    }
    b.tube([h,.756,-.09],[h-s*.018,.686,-.122],.012,tone,5,.01,true)
    return
  }
  const {vertices:v,triangles:f}=anatomy(6)
  const first=b.p.length/3,q=woman?.868:large?1.043:.953
  for(let i=0;i<v.length;i+=4){
    const rx=v[i]*.00001*q,ry=v[i+1]*.00001*q,rz=v[i+2]*.00001*q
    // Knuckles and fingerprints carry warm colour. The centre of each
    // palm stays lighter than the back of the hand.
    const palm=smooth(.002,-.014,rx)*smooth(-.105,-.064,ry)
    const ridge=gaussian(ry,.076,.013)+gaussian(ry,.124,.012)
    const tip=smooth(-.12,-.155,ry)
    const base=(.62+.38*v[i+3]/255)*(1+.075*palm)
    const col=shade(tone,base*(1+.068*ridge+.073*tip),base*(1+.053*palm-.047*ridge),base*(1+.075*palm-.061*ridge))
    b.point(h+s*(rx+.003-ry*.042),wrist+ry,-.057+rz*.737,col)
  }
  for(let i=0;i<f.length;i+=3) {
    const a=first+f[i],c=first+f[i+1],d=first+f[i+2]
    if(s===1)b.tri(a,c,d)
    else b.tri(d,c,a)
  }
}

// Bangles or a watch sized to the sculpted wrist, clear of the cuff.
function wristwear(b,{woman,id,large},l){
  const y=.793,z=-.0525,q=large?1.12:1
  b.kind=metal
  if(woman)for(let j=0;j<5;j++)b.tube([l,y-.012+j*.0048,z-.003+j*.001],[l,y-.0085+j*.0048,z-.002+j*.001],.0285,j%2?0x9f3024:brass,18,.0285)
  else{
    b.tube([l,y-.013,z-.003],[l,y+.013,z+.003],.0315*q,id===2?brass:0x2d2926,18,.0305*q)
    b.tube([l+.026*q,y,z],[l+.0345*q,y,z],.0165,id===2?brass:0x8c8980,18,.016,true)
    b.tube([l+.0335*q,y,z],[l+.0352*q,y,z],.0135,0x1d2926,16,.0135,true)
    b.box(l+.0356*q,y+.003,z,.0012,.010,.0014,ivory)
  }
}

function arm(b,look,s,armBone,elbow,wrist) {
  const {hero,woman,w,shirt,id,tone,cut}=look
  const short=!cut&&!woman&&id!==0&&id!==12,rolled=!cut&&id===0
  const x=.198*w*s,wide=woman?.906:1
  const profile=[[.766,.016,.019,-.056],[.784,.023,.027,-.054],[.81,.035,.038,-.05],[.862,.039,.042,-.04],
    [.972,.048,.053,-.018],[1.03,.047,.056,.005],[1.08,.045,.052,.012],
    [1.138,.049,.057,.009],[1.221,.056,.063,.004],[1.293,.061,.069,.001],
    [1.361,.068,.074],[1.406,.052,.053],[1.426,.028,.032],[1.433,.005,.009]]
  const lower=cut?look.cuff:short?1.146:rolled?.945:.797
  function cross(a,y,thick){
    const [u,v,z]=sections(profile,y)
    const dx=.05*s*smooth(1.404,1.047,y)
    const stack=gaussian(y,1.085,.083)
    const compress=stack*sin(132*y+2*cos(a)+sin(a*4))
    const wave=thick*(1+.132*cos(7*a+4*y)+.171*sin(78*y+1.8*cos(a*3))+.412*compress)
    // Slope the sleeve cap inwards at the shoulder seam.
    const cap=smooth(1.36,1.432,y)
    return [x+dx+cos(a)*(u*wide+wave)-s*.033*cap,y+.005*cap,z+sin(a)*(v*wide+wave)]
  }
  // Blend both sides of the wrist seam across the same 6 cm of skin.
  // This keeps the palm joined to the forearm during a wave or a reach.
  b.kind=skin
  b.joint=elbow
  b.blend=(_,py)=>py<.9?[wrist,smooth(.826,.766,py)]:[armBone,smooth(1.019,1.134,py)]
  const draped=look.wear
  if(draped||!look.detail)bareArm(b,look,s,look.cuff??(woman?.81:short?1.135:rolled?.938:.812),{arm:armBone,elbow,wrist},look.limb?s*x+.049:null)
  else b.grid(16,17,(u,v)=>{
    const y=mix(.769,lower+.098,v)
    b.point(...cross(u*TAU,y,0),shade(tone,.83+.15*v))
  },true,true)
  b.joint=armBone
  // Blend the inside of the sleeve into the chest at the armhole. The
  // outside follows the deltoid as the arm swings or lifts at the counter.
  b.blend=(px,py)=>py<1.2?[elbow,smooth(1.134,1.019,py)]:
    [1,smooth(1.287,1.437,py)*smooth(.271,.153,s*px)]
  b.kind=cut?look.sleeve:id===2?print:rolled?leather:id===3||id===9&&!look.uniform||id===13&&look.uniform?check:woman&&!(look.uniform&&id===7)||id===12?khadi:cloth
  b.dye=look.campus?2:hero&&(!cut||look.sleeve!==cloth)
  const thickness=rolled?.015:short?.013:.008
  if(!draped)b.grid(look.detail?28:10,look.detail?37:12,(u,v)=>{
    const y=mix(lower,1.432,v)
    const weight=thickness*smooth(1.438,1.24,y)
    const q=.952+.077*cos(5*TAU*u)+.062*cos(131*y+4*u)
    const cuff=cross(u*TAU,y,weight)
    if(v===1){cuff[0]=x-s*.033;cuff[2]=0}
    b.point(...cuff,shade(cut?look.sleeve!==cloth?0xf8f9f8:0xffefda:id===2?0xffefda:woman&&hero?0xfaf2ea:shirt,q),u*1.17,y*2.86)
  },false,true)
  b.dye=false
  const sleeve=draped&&(look.embroidery||rolled)?resleeve(look,draped,s,(a,y)=>cross(a,y,thickness),look.fitKey):null
  b.fit=sleeve
  if(look.embroidery)embroider(b,cross,thickness,look.embroidery)
  if(look.detail){
    if(!draped||rolled){
    b.kind=rolled?leather:cloth
    if(!draped)b.grid(24,5,(u,v)=>{
      const y=lower-.012+v*.038
      b.point(...cross(u*TAU,y,(short?.015:rolled?.019:.011)+.003*sin(v*PI)),shade(cut&&(v===0||v===1)?look.trim:shirt,.79+.269*sin(PI*v)))
    },true,true)
    path(b,24,t=>cross(s>0?0:PI,mix(lower,1.391,t),(rolled?.015:short?.013:.008)*smooth(1.438,1.24,mix(lower,1.391,t))),.00114,rolled?stitch:id===2?0x8b7957:0xbfaa86)
    if(rolled){
      for(let k=0;k<3;k++)path(b,24,t=>cross(TAU*t,1.257+k*.021+.014*cos(TAU*t),.014),.0046,k===2?0x8c3824:0x211f1d)
      for(let k=0;k<(draped?3:5);k++){
        path(b,19,t=>cross((s>0?0:PI)+(t-.5)*(draped?1.8:2.26),(draped?1.342:1.383)-.012*k-.015*cos(PI*.72*(t-.5)),.009),.0052,0x332d27)
      }
    }
    }
    b.fit=null
    b.joint=elbow;b.blend=null
    if(s===1&&draped)wristwear(b,look,x+s*.05)
    else if(s===1){
      const l=x+s*.05
      if(woman){
        for(let j=0;j<5;j++){
          b.kind=metal
          b.tube([l,.788+j*.0048,-.054],[l,.792+j*.0048,-.052],.038,j%2?0x9f3024:brass,20,.038,true)
        }
      }else{
      b.kind=metal
      b.tube([l,.813,-.049],[l,.843,-.046],.046,id===2?brass:0x2d2926,16,.046,true)
      b.tube([l+.035,.831,-.048],[l+.048,.831,-.048],.021,id===2?brass:0x8c8980,18,.021,true)
      b.tube([l+.047,.831,-.048],[l+.051,.831,-.048],.017,0x1d2926,16,.017,true)
      b.box(l+.052,.837,-.048,.002,.013,.002,ivory)
      }
    }
  }
  b.fit=null
  b.blend=blendTo(elbow,.766,.826);b.joint=wrist
  if(look.limb)sculptedHand(b,look,look.limb,s,x+s*.049,elbow,wrist)
  else hand(b,look,s,x)
  b.blend=null
}

function trousers(b,look,s,hip,knee,ankle){
  const {pants,w,hero,woman,id}=look,hem=look.cut?look.hem:woman||id===12?.52:.85
  const x=s*.089*w
  const profile=[[.072,.058,.062],[.099,.058,.067],[.135,.053,.064],
    [.225,.054,.068,.004],[.321,.064,.078,.012],[.388,.064,.069,.01],
    [.442,.062,.073,-.002],[.479,.066,.079,-.006],[.578,.078,.084,.002],
    [.698,.086*w,.109,.003],[.831,.098*w,.121,.011],[.898,.091*w,.11,.019],[.929,.059,.071,.009]]
  function at(a,y,d=0) {
    const [u,v,z]=sections(profile,y)
    const waistBlend=smooth(.705,.905,y)
    const kneeFold=gaussian(y,.431,.073)*(.46+.64*sat(sin(a)))
    const hemFold=gaussian(y,.16,.066)
    const press=sin(121*y+2.7*cos(a))+.48*sin(184*y-3*cos(a))
    const fold=.0026*(sin(a*4+3*y)+sin(a*9+14*y))+.0057*press*(kneeFold+hemFold)
    // Cloth that a plain shirt covers steps back from it.
    const under=look.detail?0:hem<.8?.031*smooth(hem,hem+.09,y):.017*smooth(.835,.875,y)
    const px=x+(u+fold+d-under)*cos(a)
    const seat=gaussian(px,.09,.077)*waistBlend*.007
    return [px,y,z*(1-22*under)+(v+fold+d+seat-1.2*under)*sin(a)]
  }
  b.joint=hip;b.kind=id===0?denim:cloth
  b.blend=(x,y)=>y>.693?[0,smooth(.716,.892,y)]:[knee,smooth(.517,.398,y)]
  if(!look.legs)b.grid(hero?27:13,hero?57:16,(u,v)=>{
    const a=TAU*u,y=mix(.093,.921,v)
    const wash=gaussian(y,.617,.143)*sat(-sin(a))+.64*gaussian(y,.293,.118)*sat(sin(a))
    const crease=gaussian(y,.742,.086)*cos(179*y+6*sin(a))
    const q=.943+.076*cos(8*a+y*9)+.083*cos(18*y+2.5*sin(a))+(id===0?.181*wash+.096*crease:0)
    b.point(...at(a,y),shade(pants,q))
  },true,true)
  if(hero&&!look.legs){
    path(b,27,u=>at(s>0?0:PI,.115+u*.753,.002),.0016,id===0?0x847258:0x39363a)
    for(const side of signs)path(b,12,t=>at(PI*t+(side===1?0:PI),.113,.003),.002,0x242b34)
    b.blend=blendTo(0,.716,.892)
    b.kind=id===0?denim:cloth
    b.grid(7,6,(u,v)=>{
      const a=PI*(.291+u*.417),y=.72+.118*v-.016*sin(PI*u)
      b.point(...at(a,y,.004),shade(pants,.814+.29*v))
    })
    path(b,10,t=>at(PI*(.291+t*.417),.826,.006),.00151,id===0?0x958069:0x463d37)
    if(id===0){
      path(b,11,t=>at(PI*(.291+t*.417),.72-.016*sin(PI*t),.007),.0011,0x927851)
      path(b,11,t=>at(PI*(.291+t*.417),.79-.016*sin(PI*t),.007),.00123,0x776a55)
      for(const side of signs){
        const theta=.5*PI+side*.21*PI
        path(b,8,t=>at(theta,.72+t*.109,.0057),.001,0x716552)
        b.kind=metal
        b.oval(...at(theta,.822,.007),.0028,.0028,.0019,bronze,5)
      }
    }
  }
  b.blend=null;b.joint=ankle
  if(look.limb)return feet(b,look,look.limb,s,x,ankle)
  if(!look.detail)return plainFeet(b,look,x)
  const sole=id===0?0xc8bda3:id===1?0x523722:0x1f1917
  const shoe=id===2?0x48291c:woman?0x60382b:0x232123
  b.kind=leather
  b.tube([x,.054,0],[x,.171,0],.051,0x28272a,10,.047,true)
  b.loft(x,0,-.053,[[.003,.06,.128],[.012,.064,.141],[.029,.064,.141],[.034,.065,.14]],sole,hero?20:9)
  b.loft(x,0,-.053,[[.032,.064,.141],[.047,.064,.139],[.064,.058,.132],[.078,.055,.11,.02],[.112,.052,.073,.047],[.143,.054,.062,.051],[.15,.035,.049,.051]],shoe,hero?20:9)
  if(hero){
    for(let k=0;k<5;k++) {
      const p=-.129+k*.015,y=.077+k*.0081
      b.tube([x-.033,y,p],[x+.033,y+.005,p+.013],.0027,id===0?0x8a8173:0x201816,5)
    }
    path(b,14,t=>[x+cos(t*PI)*.061,.051,-.056-.128*sin(t*PI)],.0018,stitch)
    b.box(x,.072,.071,.036,.032,.014,id===0?0x8c3829:0x332723)
    if(id===0){
      for(const side of signs)for(let j=0;j<2;j++){
        path(b,13,t=>[x+side*(.054+.009*sin(t*PI)),.064+.015*sin(t*PI)+j*.007,.046-t*.138],.0034,j===0?0xa89d82:0x4a4743)
      }
      path(b,13,t=>[x+.052*cos(t*PI),.061,.018+.063*sin(t*PI)],.0035,0x5d564f)
      b.box(x,.078,.079,.018,.003,.003,0xe1d2aa)
    }
  }
}

export const addClothes=(b,look,sides)=>complete(clothes(b,look,sides))
export function* clothes(b,look,sides) {
  if(look.cut)look=cutCloth(look)
  const {pants,w,art,id,cut}=look
  look={...look,sides}
  // Cloth draped in Blender replaces the shaped tubes where the wardrobe has it.
  if(look.detail&&art){
    look.limb=art.limb
    if(has(art.wear,garmentOf(look)))look.wear=art.wear
    if(has(art.wear,look.woman?'salwar':'trouser'))look.legs=art.wear
  }
  b.joint=0;b.kind=id===0?denim:cloth
  if(look.legs)drapeTrousers(b,look,look.legs,{colour:pants,kind:b.kind,hem:cut?look.hem:look.woman?.545:id===12?.52:0})
  else b.loft(0,0,0,[[.75,0,0],[.774,.101*w,.059,.006],[.826,.131*w,.094,.013],[.868,.164*w,.108,.012],[.964,.156*w,.09],[.98,0,0]],pants,look.hero?24:10)
  b.joint=1
  yield
  yield* torso(b,look)
  for(const p of sides){
    yield
    trousers(b,look,p.s,p.leg,p.knee,p.ankle)
    yield
    arm(b,look,p.s,p.arm,p.elbow,p.wrist)
  }
}
