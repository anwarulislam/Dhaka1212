// The facade families of Dhaka. Every family has a body, seen from any
// distance, and close detail that streams in near the player. A body must read
// by its silhouette and shadow alone: verandas, fins, bands, hoods and roofs.
import {streetBoard} from './street-signs.js'
import {hash,random} from './city-build-plots.js'
import {houses} from './district-forms.js'
import {doorstep} from './district-furniture.js'
import {bay,step,white,iron,concrete,blend,ledge,post,crate,loggia,balcony,railing,cage,bow,bowFloor,columns,equal,skin,roofscape,roofDetail,bars,foliage,condenser,within} from './city-facade-parts.js'

const brickTint=0xfff0e4,limestone=0xe9dfc8
const pickBit=(a,k,i,n)=>hash(a.seed%8191+k*17,i*23+k)%n
const veranda=a=>k=>'veranda'+(pickBit(a,k,3,3)===0?1:0)
// Windows stay in one column from floor to floor. Only the light changes.
const sash=(a,c,k)=>c.w<1.9||(a.seed+c.i)%7===3?'vent':(a.seed>>>c.i)%3===2?'slider2':pickBit(a,k,c.i,5)<2?'slider1':'slider0'
// Glass fronts. In the named zones some rooms have the light on after dark.
const pane=(a,k,i)=>a.zone&&pickBit(a,k,i+11,3)===0?'room':'glazing'+pickBit(a,k,i,4)
const hood=(b,x,y,w,out,col)=>ledge(b,x,y,w,.1,out,col,'trim',false,false)

function stairs(b,a,c,tex='jali'){
  const {h,floors,look}=a
  post(b,c.x,bay,c.w-.1,h-bay+2.5,.26,look.wall,skin(a))
  for(let k=0;k<floors;k++)b.panel(c.x,bay+k*step+.34,.285,c.w*.62,step-.68,tex,look.wall,.98)
}
function courses(b,a,out=.13,col=white,h=.17){
  for(let k=1;k<a.floors;k++)ledge(b,0,bay+k*step-.12,a.w,h,out,col,'trim',false,false)
}
// Draw every house of a divided plot from its own front line.
function each(b,a,draw){
  const {wear}=b
  for(const h of a.look.houses){b.wear=h.wear;within(b,h.x,h.z,()=>draw(h,forms[h.look.form]))}
  b.wear=wear
}
// Tenants who advertise on the upper floors of a house, in plot metres.
const tenants=h=>(forms[h.look.form].boards?.(h)??[]).map(p=>({...p,x:p.x+h.x,y:Math.max(p.y,4.33),z:p.z+h.z}))
// The first slab doubles as the canopy over the shops.
const canopy=(b,a,out=.62,col=a.look.accent)=>ledge(b,0,bay-.07,a.w,.2,out,col,'trim',true)

export const forms={
  ...houses,
  // Several houses on one plot, or one that stands back from the street, as
  // divided in district-kits.js.
  row:{
    body(b,a){
      each(b,a,(h,form)=>form.body(b,h))
      for(const h of a.look.houses)for(const p of tenants(h))b.panel(p.x,p.y,p.z,p.w,p.h,'trim',p.plate)
    },
    near(b,a){
      each(b,a,(h,form)=>{
        const rnd=random(h.seed^0x1f7a9d)
        form.near(b,h,rnd)
        if(!houses[h.look.form])roofDetail(b,h,rnd)
      })
      // Only the lowest boards get lettering of their own. Those above are
      // read from the footpath at a slant and share the painted atlas.
      for(const h of a.look.houses)for(const [i,p] of tenants(h).entries()){
        const label=p.sign.startsWith('front')?+p.sign.slice(5):-1
        if(i<2)streetBoard(b,a,p.x,p.y+.02,p.z+.02,p.w-.06,p.h-.04,p.sign,{sign:label<0?+p.sign.slice(4):0,label,code:h.seed>>>12^i*77},label<0?undefined:label)
        else b.panel(p.x,p.y+.02,p.z+.03,p.w-.06,p.h-.04,p.sign,0xfff8ec)
      }
    }
  },
  // Rendered walk-up flats: stacked verandas, hooded windows, pierced stair.
  walkup:{
    body(b,a){
      const {look:f,w,floors}=a,deep=f.variant%2===0,solid=f.variant<2
      const cap=f.fresh>.5?white:f.accent,out=Math.min(1.12,.72+w*.028)
      let stair
      canopy(b,a)
      for(const c of columns(a)){
        if(c.type==='S'){stairs(b,a,c);stair=c.x;continue}
        if(c.type==='V'&&deep)loggia(b,c,floors,1.2,f.wall,veranda(a))
        for(let k=0;k<floors;k++){
          const y=bay+k*step
          if(c.type==='W'){
            b.panel(c.x,y,.003,c.w,step,sash(a,c,k),f.wall,.99,.94)
            hood(b,c.x,y+2.3,c.w*.7,.52,cap)
          }else{
            if(!deep)b.panel(c.x,y,.003,c.w,step,veranda(a)(k),f.wall,.94,.9)
            if(solid)balcony(b,c.x,y,c.w-(deep?.04:.16),deep?.16:out,k%2&&f.variant===1?f.wall:blend(f.wall,f.accent,.62),cap)
            else railing(b,c.x,y,c.w-(deep?.04:.16),deep?.16:out,cap,'rail',0xb9b4a6)
          }
        }
      }
      courses(b,a,.13,cap)
      roofscape(b,a,{cap,stair})
    },
    near(b,a,rnd){
      const {look:f,w,floors}=a,deep=f.variant%2===0,solid=f.variant<2,out=Math.min(1.12,.72+w*.028)
      const tint=f.fresh>.5?0xffffff:blend(f.accent,0x8f8b80,.4),tex='cage'+(a.seed>>4&1)
      for(const c of columns(a))for(let k=0;k<floors;k++){
        const y=bay+k*step
        if(c.type==='W'){
          if(rnd()<.24)condenser(b,c.x+c.w*.16,y+.16)
          continue
        }
        if(c.type!=='V')continue
        const low=solid?1.01:1.02,z=deep?.1:out-.08,cw=c.w-(deep?.06:.24)
        if((k<2||rnd()<.72)&&(a.seed>>6)%5!==0)cage(b,c.x,y+low,cw,step-low-.16,z,tint,tex,!deep)
        else if(rnd()<.5)b.panel(c.x,y+.62,z+.06,cw*.8,1.2,'cloth',0xf2ece0)
        if(rnd()<.3)foliage(b,c.x-c.w*.2,y+.5,deep?.24:out+.09,c.w*.5,.72)
      }
    }
  },
  // Facing brick with thin white slabs, brick fins and planted loggias.
  brick:{
    body(b,a){
      const {look:f,floors,h}=a,pale=f.variant===1?0xe4d9c6:brickTint
      // Slim fins carry the brick colour. Courses would not show at this width.
      const fin=f.variant===1?0x8d5a4b:0x9c5e4b
      canopy(b,a,.7,white)
      const list=columns(a),stair=list.find(c=>c.type==='S')?.x
      for(const c of list){
        if(c.type==='V'){
          loggia(b,c,floors,1.25,f.wall,veranda(a))
          for(let k=0;k<floors;k++){
            const y=bay+k*step
            ledge(b,c.x,y-.05,c.w-.1,.62,.42,k%2&&f.variant===2?concrete:white,'trim',true)
          }
          if(f.variant!==3)for(let j=0;j<3;j++)
            post(b,c.x+c.w*(j*.17-(f.turn>0?.42:-.08)),bay+.5,.13,h-bay-.5,.36,fin,'render',.06)
          continue
        }
        for(let k=0;k<floors;k++)
          b.panel(c.x,bay+k*step,.003,c.w,step,c.type==='S'?'coursing':'surround'+(pickBit(a,k,c.i,5)<2?1:0),pale)
        if(c.type==='S'){
          post(b,c.x,bay,c.w*.5,h-bay+2.4,.3,white,'trim')
          for(let k=0;k<floors;k++)b.panel(c.x,bay+k*step+.2,.33,c.w*.36,step-.4,'emerald',0xdfeceb)
        }
      }
      for(let k=1;k<=floors;k++)ledge(b,0,bay+k*step-.13,a.w,.12,f.variant===0?.54:.3,white,'trim',k===floors,false)
      for(const c of list.slice(1))if(c.i%2===a.seed%2)post(b,c.x-c.w/2,bay,.24,h-bay,.47,pale,'coursing')
      roofscape(b,a,{front:.62,tint:0xc9886f,stair})
    },
    near(b,a,rnd){
      for(const c of columns(a))for(let k=0;k<a.floors;k++){
        const y=bay+k*step
        if(c.type==='V'){
          if(rnd()<.78)foliage(b,c.x+(rnd()-.5)*c.w*.2,y-.28,.47,c.w*.74,.92,0xd5e2ae)
          if(rnd()<.4)cage(b,c.x,y+.57,c.w-.1,step-.72,-.05,0xf4f0e6,'cage1',false)
        }else if(c.type==='W'&&rnd()<.18)condenser(b,c.x+c.w*.12,y+.08)
      }
    }
  },
  // Restrained infill: small hooded openings and a blank service bay.
  punched:{
    body(b,a){
      const {look:f,w,h,floors}=a,s=f.turn,blank=Math.min(2,w*.2),cols=equal(w-blank,Math.max(1,Math.round((w-blank)/2.9)))
      const shade=blend(f.accent,f.wall,.4)
      canopy(b,a,.5)
      for(const c of cols){
        c.x-=s*blank/2
        for(let k=0;k<floors;k++){
          const y=bay+k*step
          b.panel(c.x,y,.003,c.w,step,sash(a,c,k),f.wall,.99,.95)
          hood(b,c.x,y+2.29,c.w*.66,.46,shade)
          if(f.variant%2)for(const t of [-1,1])b.quad([c.x+t*c.w*.33,y+.8,.003],[c.x+t*c.w*.33,y+.8,.4],[c.x+t*c.w*.33,y+2.3,.44],[c.x+t*c.w*.33,y+2.3,.003],shade,'trim',t<0?.8:.6)
        }
      }
      // The blank bay steps forward and up, the way stair towers do here.
      const x=s*(w-blank)/2
      post(b,x,bay,blank,h-bay+2.6,.38,f.variant>1?f.accent:f.wall,skin(a))
      for(let k=0;k<floors;k++)b.panel(x,bay+k*step+1.3,.4,Math.min(.9,blank*.6),1.3,'jali',f.wall)
      for(let k=1;k<floors;k++)for(const v of [-.16,.1])ledge(b,-s*blank/2,bay+k*step+v,w-blank,.075,.09,white,'trim',false,false)
      roofscape(b,a,{front:.72,stair:x})
    },
    near(b,a,rnd){
      const {look:f,w,floors,h}=a,s=f.turn,blank=Math.min(2,w*.2),cols=equal(w-blank,Math.max(1,Math.round((w-blank)/2.9)))
      for(const c of cols)for(let k=0;k<floors;k++)if(rnd()<.34)condenser(b,c.x-s*blank/2+c.w*.2,bay+k*step+.1)
      for(let j=0;j<2;j++)b.box(s*(w/2-blank)-s*(.12+j*.16),bay,.09,.08,h-bay,.1,0xb8b3a6)
    }
  },
  // Bowed verandas with painted lines, one or two to a frontage.
  curved:{
    body(b,a){
      const {look:f,w,floors}=a
      canopy(b,a,.4)
      for(const c of bows(a)){
        for(let k=0;k<floors;k++){
          const y=bay+k*step
          if(!c.bow){b.panel(c.x,y,.003,c.w,step,sash(a,c,k),f.wall,.99,.94);hood(b,c.x,y+2.3,c.w*.7,.42,white);continue}
          const cw=c.w-.14,out=c.out,closed=f.variant>1
          if(!closed)b.panel(c.x,y,.003,c.w,step,veranda(a)(k),f.wall,.92,.9)
          bow(b,c.x,y-.2,cw,1.1,out,f.wall,skin(a))
          bow(b,c.x,y+.9,cw+.05,.11,out+.03,f.accent)
          bowFloor(b,c.x,y-.2,cw,out,f.wall,false)
          if(!closed)bowFloor(b,c.x,y+.04,cw,out,0xb9a894,true)
          else bow(b,c.x,y+1.01,cw-.06,step-1.2,out-.05,0xe9f0ee,'ribbon'+(pickBit(a,k,c.i,3)===0?1:0))
        }
        if(c.bow){
          const y=bay+floors*step
          bow(b,c.x,y-.2,c.w-.14,1,c.out,f.wall,skin(a));bowFloor(b,c.x,y-.2,c.w-.14,c.out,f.wall,false)
          bow(b,c.x,y+.8,c.w-.1,.13,c.out+.03,f.accent)
          bowFloor(b,c.x,y+.02,c.w-.14,c.out,0xa49e90,true)
        }
      }
      courses(b,a,.1,f.accent,.1)
      roofscape(b,a,{front:.78,cap:f.accent})
    },
    near(b,a,rnd){
      const {look:f,floors}=a
      for(const c of bows(a))for(let k=0;k<floors;k++){
        const y=bay+k*step
        if(!c.bow){if(rnd()<.3)condenser(b,c.x+c.w*.15,y+.12);continue}
        if(f.variant%2)bow(b,c.x,y+.1,c.w-.11,.1,c.out+.02,f.accent)
        if(f.variant<2&&rnd()<.8)bow(b,c.x,y+1.01,c.w-.24,step-1.2,c.out-.05,f.fresh>.4?0xffffff:0x9b978b,'cage'+(a.seed>>4&1))
        if(rnd()<.36)b.panel(c.x,y+.46,c.out+.06,c.w*.42,.74,rnd()<.5?'leaves':'cloth')
      }
    }
  },
  // Bare frame filled with brick, still waiting for render on some floors.
  raw:{
    body(b,a){
      const {look:f,w,h,floors}=a,cols=equal(w,Math.max(1,Math.round(w/3.4))),open=floors>2&&f.variant!==1
      const done=f.variant===3?floors:Math.ceil(floors*.6)
      for(const c of cols){
        for(let k=0;k<floors-(open?1:0);k++){
          const type=k<done?((c.i+f.variant)%3===0&&f.variant?'infill':'rough'):'infill'
          b.panel(c.x,bay+k*step,.003,c.w,step,type,type==='rough'&&k<1?f.wall:0xf0ebe2,.98,.93)
          if(k<done&&type==='rough')hood(b,c.x,bay+k*step+2.27,c.w*.6,.4,concrete)
        }
        if(open)loggia(b,c,floors,2.6,concrete,()=>'infill',floors-1)
      }
      for(let k=0;k<=floors;k++)ledge(b,0,bay+k*step-.2,w,.3,k===0?.6:.24,concrete,'render',true,k===0)
      for(let i=0;i<=cols.length;i++)post(b,(i/cols.length-.5)*(w-.36),bay,.36,h-bay,.3,concrete,'render')
      if(f.variant!==1)for(let i=0;i<=cols.length;i++){
        const x=(i/cols.length-.5)*(w-.36)
        crate(b,x,h+.1,-.2,.34,.7,.34,concrete,'render')
      }
      roofscape(b,a,{front:f.variant===1?.7:0,tint:concrete,cap:concrete})
    },
    near(b,a,rnd){
      const {w,h,floors,look:f}=a,x=f.turn*(w/2-.55),n=Math.max(1,Math.round(w/3.4))
      if(f.variant!==1)for(let i=0;i<=n;i++)bars(b,(i/n-.5)*(w-.36),h+.8,-.2,1.2)
      if(floors>2&&f.variant===2){
        // Bamboo scaffold along the storeys that are being finished.
        const from=bay+(floors-2)*step
        for(let u=-w/2+.3;u<w/2;u+=1.7)b.box(u,from-.2,1.02,.075,h-from+1.6,.075,0xc0a25f)
        for(let v=from+.6;v<h+1;v+=1.45)b.box(0,v,1.08,w,.07,.07,0xb08f4e)
      }
      b.box(x,bay,.4,.1,h-bay,.1,0x9a968b)
      for(let k=0;k<floors-1;k++)if(rnd()<.4)condenser(b,-x+f.turn*rnd(),bay+k*step+.14)
    }
  },
  // Concrete egg-crate of the older Motijheel offices.
  grid:{
    body(b,a){
      const {look:f,w,h,floors}=a,s=f.turn,solid=w>8.4?Math.min(2.4,w*.17):0,run=w-solid
      const fine=f.variant===2,n=Math.max(2,Math.round(run/(fine?1.5:2.7))),out=fine?.86:.74,col=f.wall,tex=skin(a)
      const x0=-s*solid/2
      for(let k=0;k<floors;k++){
        const y=bay+k*step
        const cells=Math.max(1,Math.round(run/2.7))
        for(const c of equal(run,cells))b.panel(x0+c.x,y,.003,c.w,step,'ribbon'+(pickBit(a,k,c.i,5)===0?1:0),0xdfe5e2,.93,.9)
        ledge(b,x0,y-.12,run,f.variant===1?.74:.3,f.variant===1?.94:fine?.4:.68,col,tex,true)
        if(f.variant===3)ledge(b,x0,y+2.12,run,.09,.6,col,tex,true,false)
      }
      for(let j=0;j<=n;j++)post(b,x0+(j/n-.5)*(run-.2),bay,fine?.13:.24,h-bay+.1,f.variant===1?.5:out,col,tex)
      if(solid){
        const x=s*(w-solid)/2
        post(b,x,bay,solid,h-bay+1.5,.98,f.variant===1?f.accent:col,tex)
        for(let k=0;k<floors;k++)b.panel(x,bay+k*step+.24,1.002,solid*.6,step-.48,'fins',col)
      }
      ledge(b,x0,h-.12,run,1.06,out+.12,col,tex,true)
      roofscape(b,a,{front:0})
    },
    near(b,a,rnd){
      const {look:f,w,floors}=a,s=f.turn,solid=w>8.4?Math.min(2.4,w*.17):0,run=w-solid,n=Math.max(1,Math.round(run/2.7))
      for(const c of equal(run,n))for(let k=0;k<floors;k++)
        if(rnd()<.36)condenser(b,c.x-s*solid/2+(rnd()-.5)*c.w*.4,bay+k*step+.24)
    }
  },
  // Ribbon windows between painted spandrels, with a louvred service bay.
  ribbon:{
    body(b,a){
      const {look:f,w,h,floors}=a,s=f.turn,pier=w>7?Math.min(2.2,w*.17):.6,run=w-pier,x0=-s*pier/2
      const bold=f.variant%2===0,main=bold?blend(f.wall,f.accent,.72):f.wall,tex=skin(a),n=Math.max(1,Math.round(run/3))
      for(let k=0;k<floors;k++){
        const y=bay+k*step
        for(const c of equal(run,n))b.panel(x0+c.x,y,.003,c.w,step,'ribbon'+(pickBit(a,k,c.i,4)===0?1:0),0xe6ebe9,.95,.9)
        const from=k?-.52:-.07
        ledge(b,x0,y+from,run,1.32-from-.42,f.variant===3?.66:.42,main,tex,true)
        b.panel(x0,y+.72,(f.variant===3?.66:.42)+.035,run,.12,'trim',bold?white:f.accent)
        if(f.variant===2)ledge(b,x0,y+2.18,run,.08,.62,white,'trim',true,false)
      }
      const x=s*(w-pier)/2
      post(b,x,bay-.07,pier,h-bay+2.2,.8,bold?f.wall:f.accent,tex)
      if(pier>1)for(let k=0;k<floors;k++)b.panel(x,bay+k*step+.2,.822,pier*.6,step-.4,f.variant===1?'emerald':'fins',0xe9e5da)
      ledge(b,x0,h-.5,run,1.38,.56,main,tex,true)
      roofscape(b,a,{front:0,stair:pier>1?x:undefined})
    },
    near(b,a,rnd){
      const {look:f,w,floors}=a,run=w*.8,n=Math.round(run/4)
      for(let k=0;k<floors;k++)for(let j=0;j<n;j++)
        if(rnd()<.4)condenser(b,-f.turn*w*.09+((j+.3+rnd()*.4)/n-.5)*run*.84,bay+k*step+.06,f.variant===3?.67:.43)
      signs(b,a,.86)
    }
  },
  // Tall pale piers with bronze or green glass set between them.
  piers:{
    body(b,a){
      const {look:f,w,h,floors}=a,n=Math.max(2,Math.round(w/(f.variant===1?2:2.9))),tex=skin(a)
      const glass=['bronze','emerald','bronze','ribbon0'][f.variant],width=f.variant===1?.42:.7
      for(let k=0;k<floors;k++){
        const y=bay+k*step
        for(const c of equal(w,n))b.panel(c.x,y,.003,c.w,step,a.zone&&pickBit(a,k,c.i+23,7)===0?'desks':glass,0xf4f3ec,.97,.95)
        if(k)b.panel(0,y-.2,.09,w,.4,'trim',blend(f.accent,0x2f3335,.5))
      }
      for(let j=0;j<=n;j++)post(b,(j/n-.5)*(w-width),bay-.05,width,h-bay+.1,.66,f.wall,tex)
      ledge(b,0,bay-.12,w,.5,.86,f.wall,tex,true)
      ledge(b,0,h-.62,w,1.7,.86,f.wall,tex,true)
      if(f.variant!==2)b.panel(0,h-.28,.882,w*.96,.14,'trim',f.accent)
      roofscape(b,a,{front:0})
    },
    near(b,a){
      const {w,h,look:f}=a
      for(let j=0;j<5;j++)ledge(b,(j/4-.5)*w*.9,h+1.08,.1,.62,.7,f.accent,'trim',false,true,.62)
      signs(b,a,.9)
    }
  },
  // Newer glass towers, each held in a different solid frame.
  tower:{body(b,a){tower(b,a,0)},near:towerDetail},
  framed:{body(b,a){tower(b,a,1)},near:towerDetail},
  banded:{body(b,a){tower(b,a,2)},near:towerDetail},
  // Industrial blocks and workshops under tin, saw-tooth or vaulted roofs.
  shed:{
    body(b,a){
      const {look:f,w,h,floors}=a,n=f.n,cols=equal(w,n),tex='render'
      for(let k=0;k<floors;k++){
        const y=bay+k*step
        for(const c of cols)b.panel(c.x,y,.003,c.w,step,a.mirpur?'garment'+(k===floors-1&&f.variant===1?0:2):'steel'+(pickBit(a,k,c.i,3)===0?1:0),f.wall,.98,.94)
        if(k&&f.variant!==2)ledge(b,0,y-.16,w,.24,.3,concrete,tex,false,false)
        if(f.variant%2)ledge(b,0,y+2.5,w,.09,.74,0x8f9a99,'sheet',true,false)
      }
      ledge(b,0,bay-.12,w,1,.36,f.accent,'plaster',true)
      for(let j=0;j<=n;j++)post(b,(j/n-.5)*(w-.44),bay-.1,.44,h-bay+.1,.48,f.variant===2?0xb87158:concrete,f.variant===2?'coursing':tex)
      shedRoof(b,a)
    },
    near(b,a,rnd){
      const {look:f,w,h,floors}=a,n=f.n
      for(const c of equal(w,n))for(let k=0;k<floors;k++)if(rnd()<.45)condenser(b,c.x+(rnd()-.5)*c.w*.5,bay+k*step+.2,k?0.31:.37)
      // Extract duct up the front and a ladder to the roof.
      const x=f.turn*(w/2-.95)
      b.box(x,bay+.95,.66,.42,h-bay,.42,0x98a3a2,'sheet')
      for(const s of [-1,1])b.box(-x+s*.22,bay+.9,.66,.04,h-bay,.04,iron)
      for(let v=bay+1.2;v<h;v+=.62)b.box(-x,v,.66,.44,.035,.035,iron)
      signs(b,a,.5)
    }
  },
  // Shankhari Bazar row house: painted shutters behind iron verandas.
  shutter:{
    body(b,a){
      const {look:f,w,h,floors,seed}=a,n=Math.max(2,Math.round(w/2.4)),cols=equal(w,n),kind='louvre'+f.variant%3,tex=skin(a)
      for(let k=0;k<floors;k++){
        const y=bay+k*step,full=k===0||f.variant===1&&k%2===0
        for(const c of cols)b.panel(c.x,y,.003,c.w,step,(c.i+k+seed)%5===4?'louvre1':kind,f.wall,.98,.93)
        if(full)railing(b,0,y,w-.1,.92,limestone,'castIron',f.accent,.92)
        else{
          const width=Math.min(w*.62,cols[0].w*2)
          railing(b,f.turn*(w-width)*(k%2?.32:-.18),y,width,.66,limestone,'castIron',f.accent,.92)
          ledge(b,0,y-.12,w,.16,.16,limestone,'trim',false,false)
        }
        if(f.variant>1)for(const c of cols)slope(b,c.x,y+2.86,c.w*.7,.56,0xa9a79d)
      }
      for(let j=0;j<=n;j++)post(b,(j/n-.5)*(w-.26),bay,.26,h-bay,.2,limestone,tex)
      cornice(b,a,limestone,f.variant%2?'balustrade':'pediment')
      roofscape(b,a,{front:0})
    },
    near(b,a,rnd){
      const {look:f,w,floors}=a
      for(let k=0;k<floors;k++){
        const y=bay+k*step
        if(rnd()<.6)b.panel((rnd()-.5)*w*.4,y+.16,.98,Math.min(w*.5,2.6),1.12,rnd()<.6?'cloth':'leaves')
        if(k&&f.variant===1&&k%2===0)for(let x=-w/2+.4;x<w/2;x+=1.35)b.box(x,y-.5,.42,.1,.36,.74,limestone)
      }
    }
  },
  // Nabob-era frontage: brick pilasters, fanlit arches and merlons.
  arcaded:{
    body(b,a){
      const {look:f,w,h,floors,seed}=a,n=Math.max(1,Math.round(w/4.6)),red=f.variant<2
      for(let k=0;k<floors;k++){
        const y=bay+k*step
        for(const c of equal(w,n))b.panel(c.x,y,.003,c.w,step,'heritage'+(red?(k+seed)%3?0:2:1),red?f.wall:0xffeedd,.99,.9)
        ledge(b,0,y-.14,w,.24,k?.36:.72,limestone,'trim',true)
        ledge(b,0,y+.1,w,.07,k?.44:.8,red?0xa9503a:limestone,'trim',true)
      }
      for(let j=0;j<=n;j++){
        const x=(j/n-.5)*(w-.5)
        post(b,x,bay,.5,h-bay,.24,red?0xf2c4b2:limestone,red?'coursing':'trim')
        ledge(b,x,h-.34,.66,.3,.4,limestone,'trim',false)
      }
      if(w>7){
        // A porch bay on the first floor, pierced and corniced.
        const pw=Math.min(3.2,w*.32)
        balcony(b,0,bay,pw,1.12,limestone,red?0xa9503a:white)
        b.panel(0,bay+.1,1.135,pw*.9,.7,'arcade',0xe0d2b6)
        for(const s of [-1,1])post(b,s*(pw/2-.13),bay+.94,.2,step-1.1,1.1,limestone,'trim',.9)
        ledge(b,0,bay+step-.26,pw+.3,.24,1.22,limestone,'trim',true)
      }
      cornice(b,a,limestone,f.variant%2?'balustrade':'merlon')
      roofscape(b,a,{front:0})
    },
    near(b,a,rnd){
      const {w,h,floors,look:f}=a
      b.box(f.turn*(w/2-.42),bay,.32,.11,h-bay,.11,0x9d8f7b)
      for(let k=1;k<floors;k++)if(rnd()<.7)railing(b,(rnd()-.5)*w*.4,bay+k*step+.17,Math.min(2.2,w*.4),.62,limestone,'castIron',iron,.86)
      if(rnd()<.6)foliage(b,-f.turn*w*.3,h+.2,.5,1.9,1)
    }
  },
  // Sixties and seventies concrete: thin slabs, raking struts, bright doors.
  modern:{
    body(b,a){
      const {look:f,w,h,floors}=a,n=Math.max(1,Math.round(w/3)),cols=equal(w,n),out=1.08
      const mix=k=>c=>(c.i+k+f.variant)%3===0?'louvre'+(f.variant%2?2:0):veranda(a)(k)
      for(let k=0;k<floors;k++){
        const y=bay+k*step
        for(const c of cols)b.panel(c.x,y,.003,c.w,step,mix(k)(c),f.wall,.95,.9)
        if(f.variant>1)balcony(b,0,y,w,out,f.wall,f.accent)
        else{
          railing(b,0,y,w,out,f.accent,'castIron',0xd8d2c4,.9)
          b.panel(f.turn*w*.32,y+.02,out+.01,w*.3,.92,'jali',f.wall)
        }
      }
      for(let j=0;j<=n;j++){
        // Struts lean out from the parapet to the slab above.
        const x=(j/n-.5)*(w-.24)
        for(let k=0;k<floors;k++){
          const y=bay+k*step+.04,t=y+step-.2,l=x-.1,r=x+.1
          b.quad([l,y,out-.3],[r,y,out-.3],[r,t,out+.1],[l,t,out+.1],f.wall,'trim')
          b.quad([l,y,.02],[l,y,out-.3],[l,t,out+.1],[l,t,.6],f.wall,'trim',.8)
          b.quad([r,y,out-.3],[r,y,.02],[r,t,.6],[r,t,out+.1],f.wall,'trim',.8)
        }
      }
      ledge(b,0,h-.16,w+.04,.22,1.3,f.accent,'trim',true)
      roofscape(b,a,{front:.7})
    },
    near(b,a,rnd){
      const {w,floors}=a
      for(let k=0;k<floors;k++){
        const y=bay+k*step
        if(rnd()<.55)b.panel((rnd()-.5)*w*.5,y+.3,1.16,Math.min(2.6,w*.4),1.1,'cloth')
        if(rnd()<.4)b.panel((rnd()-.5)*w*.6,y+.24,1.18,Math.min(2,w*.3),.8,'leaves')
      }
    }
  },
  // Lake-side apartments with deep planted slabs, staggered floor by floor.
  terrace:{
    body(b,a){
      const {look:f,w,h,floors,seed}=a,n=Math.max(2,Math.round(w/2.9)),cols=equal(w,n),raw=f.variant%2===0,edge=raw?concrete:white
      for(let k=0;k<floors;k++){
        const y=bay+k*step
        for(const c of cols)b.panel(c.x,y,.003,c.w,step,pane(a,k,c.i),0xe8efec,.96,.9)
        const width=w*(k%2?.74:.9),x=(k%2?1:-1)*f.turn*(w-width)/2
        ledge(b,x,y-.18,width,.78,1.26,edge,raw?'render':'trim',true)
        foliage(b,x-width*.08,y-.52,1.3,width*.66,1.24,0xc3d89a)
        if(width<w-.4)ledge(b,-x*(width/(w-width)),y-.18,w-width,.24,.5,edge,raw?'render':'trim',true)
      }
      const side=f.turn*(w/2-w*.11)
      post(b,side,bay-.1,w*.18,h-bay+.8,.94,brickTint,'coursing')
      post(b,-f.turn*(w/2-.17),bay-.1,.34,h-bay+.7,1.18,edge,raw?'render':'trim')
      if(w>9)post(b,-f.turn*w*.14,bay,.28,h-bay,.6,brickTint,'coursing')
      ledge(b,0,h-.16,w,.7,1.36,edge,raw?'render':'trim',true)
      if(seed%2)foliage(b,0,h-.34,1.4,w*.6,1.1,0xc3d89a)
      roofscape(b,a,{front:.4,tint:edge})
    },
    near(b,a,rnd){
      const {w,floors}=a
      for(let k=0;k<floors;k++){
        const width=w*(k%2?.74:.9),x=(k%2?1:-1)*a.look.turn*(w-width)/2,y=bay+k*step
        b.box(x,y+1.04,1.18,width,.05,.05,0x4c4a45)
        if(rnd()<.7)foliage(b,x+width*.3,y-.5,1.34,width*.3,1.2,0xe4e6a8)
      }
    }
  },
  // White portal frame around projecting window boxes and a glazed stair.
  boxed:{
    body(b,a){
      const {look:f,w,h,floors}=a,infill=f.variant%2?'coursing':'trim',ground=f.variant%2?brickTint:f.wall
      const strip=w>8?1.7:0,run=w-strip-1,n=Math.max(1,Math.round(run/3)),x0=-f.turn*strip/2
      if(infill==='trim')b.panel(0,bay,.003,w,h-bay,skin(a),ground,.99)
      else for(const c of equal(w,Math.max(1,Math.round(w/2.9))))for(let k=0;k<floors;k++)b.panel(c.x,bay+k*step,.003,c.w,step,infill,ground,.99)
      for(const c of equal(run,n)){
        const x=x0+c.x
        for(let k=0;k<floors;k++){
          const y=bay+k*step,slim=(c.i+k)%2&&f.variant>1
          if(slim){b.panel(x,y,.05,c.w,step,infill==='trim'?'slider0':'surround0',ground);continue}
          if((c.i+a.seed)%3===0){
            balcony(b,x,y+.02,c.w*.86,1.14,white,f.accent)
            b.panel(x,y+.1,.05,c.w*.86,step-.3,veranda(a)(k),f.wall)
            continue
          }
          windowBox(b,x,y+.52,c.w*.74,2.08,.52,white,a.zone&&pickBit(a,k,c.i+11,3)===0?'room':pickBit(a,k,c.i,4)===0?'glazing1':'glazing2')
        }
      }
      for(const s of [-1,1])post(b,s*(w/2-.22),bay-.1,.44,h-bay+1.3,.86,white)
      ledge(b,0,h+.5,w,.7,.92,white,'trim',true)
      ledge(b,0,bay-.12,w,.3,.96,white,'trim',true)
      if(strip){
        const x=f.turn*(w/2-.5-strip/2)
        post(b,x,bay,strip*.9,h-bay+.6,.3,f.accent)
        for(let k=0;k<floors;k++)b.panel(x,bay+k*step+.12,.33,strip*.6,step-.24,'emerald',0xeaf4f3)
      }
      roofscape(b,a,{front:0})
    },
    near(b,a,rnd){
      const {look:f,w,floors}=a,strip=w>8?1.7:0,run=w-strip-1,n=Math.max(1,Math.round(run/3)),x0=-f.turn*strip/2
      for(const c of equal(run,n))for(let k=0;k<floors;k++){
        if((c.i+a.seed)%3===0){if(rnd()<.6)foliage(b,x0+c.x,bay+k*step+.34,1.2,c.w*.6,.9,0xcfe0a4)}
        else if(rnd()<.2)condenser(b,x0+c.x+c.w*.2,bay+k*step+.02)
      }
    }
  },
  // Stone and glass behind sliding timber screens.
  screen:{
    body(b,a){
      const {look:f,w,h,floors}=a,n=Math.max(2,Math.round(w/2.6)),cols=equal(w,n)
      for(let k=0;k<floors;k++){
        const y=bay+k*step
        for(const c of cols){
          b.panel(c.x,y,.003,c.w,step,pane(a,k,c.i),0xdfe7e4,.96,.9)
          if(pickBit(a,k,c.i+5,5)<2)ledge(b,c.x+(pickBit(a,k,c.i,3)-1)*.2,y+.14,c.w*.66,step-.36,.9,0xd9a87f,'battens',false,true,.8)
        }
        ledge(b,0,y-.16,w,.3,1.2,f.variant%2?limestone:white,'trim',true)
        b.panel(0,y+.14,1.12,w*.98,.95,'glassRail',0xa9c4c8)
      }
      const width=Math.min(2.2,w*.2)
      post(b,f.turn*(w/2-width/2),bay-.1,width,h-bay+1.1,1.32,f.variant>1?0xc7b393:limestone,'concrete')
      ledge(b,0,h-.16,w,.42,1.36,f.variant%2?limestone:white,'trim',true)
      roofscape(b,a,{front:.4,tint:limestone})
    },
    near(b,a,rnd){
      for(let k=0;k<a.floors;k++)if(rnd()<.66)
        foliage(b,(rnd()-.5)*a.w*.5,bay+k*step-.3,1.26,Math.min(3.2,a.w*.3),.9,0xb7cf95)
    }
  }
}

function bows(a){
  const {w,look:f}=a
  const out=Math.min(1.14,.66+w*.035)
  if(w<6)return [{i:0,x:0,w,bow:true,out}]
  if(w<10.5){
    const cw=w*.56
    return [{i:0,x:f.turn*(w-cw)/2,w:cw,bow:true,out},{i:1,x:-f.turn*cw/2,w:w-cw}]
  }
  const cw=w*(f.variant===1?.4:.32),mid=w-2*cw
  if(f.variant===1)return [{i:0,x:0,w:cw,bow:true,out},{i:1,x:-(w+cw)/4,w:(w-cw)/2},{i:2,x:(w+cw)/4,w:(w-cw)/2}]
  const parts=Math.max(1,Math.round(mid/3))
  return [...equal(mid,parts).map(c=>({...c,i:c.i+2})),{i:0,x:-(w-cw)/2,w:cw,bow:true,out},{i:1,x:(w-cw)/2,w:cw,bow:true,out}]
}
function windowBox(b,x,y,w,h,out,col,tex){
  ledge(b,x,y,w,h,out,col,'trim',true)
  b.panel(x,y+.13,out+.03,w-.26,h-.26,tex,0xeef3f0)
}
function slope(b,x,y,w,out,col){
  const l=x-w/2,r=x+w/2
  b.quad([l,y-.34,out],[r,y-.34,out],[r,y,.02],[l,y,.02],col,'sheet')
  b.quad([l,y-.34,.02],[r,y-.34,.02],[r,y-.36,out],[l,y-.36,out],col,'sheet',.5)
}
function cornice(b,a,col,crown){
  const {w,h,look:f}=a
  ledge(b,0,h-.3,w,.24,.46,col,'trim',true)
  ledge(b,0,h-.06,w,.16,.62,col,'trim',true)
  if(crown==='merlon'){
    b.box(0,h+.1,.2,w,.5,.24,f.wall,'trim')
    const n=Math.round(w/1.05)
    for(let i=0;i<n;i++)crate(b,((i+.5)/n-.5)*w,h+.6,.2,.56,.46,.24,col)
    return
  }
  b.panel(0,h+.1,.3,w,.82,'arcade',0xe5d8bf)
  b.quad([w/2,h+.1,.18],[-w/2,h+.1,.18],[-w/2,h+.92,.18],[w/2,h+.92,.18],col,'trim',.75)
  b.box(0,h+.92,.24,w+.04,.13,.3,col)
  if(crown!=='pediment')return
  const cw=Math.min(3.4,w*.5)
  for(let i=0;i<3;i++)crate(b,0,h+1.05+i*.34,.22,cw*(1-i*.28),.34,.26,i===1?f.accent:col)
}
function shedRoof(b,a){
  const {look:f,w,h,d}=a,tin=[0x9fb0b2,0xa77f69,0x88a596,0xb3b7b4][f.variant],teeth=Math.max(1,Math.round(w/6.4)),p=w/teeth,rise=Math.min(2.1,p*.3)
  const l0=-w/2
  if(f.roof%3===0){
    // Saw-tooth: a glazed face to one side and a tin slope to the other.
    for(let j=0;j<teeth;j++){
      const l=l0+j*p,r=l+p,t=h+rise+.4
      b.quad([l,h,0],[r,h,0],[l,t,0],[l,t,0],f.wall,'render')
      b.quad([r,h,-d],[l,h,-d],[l,t,-d],[l,t,-d],f.wall,'render',.9)
      b.quad([l,h,-d],[l,h,0],[l,t,0],[l,t,-d],0xdfe6e2,'offices')
      b.quad([l,t,.25],[r,h+.05,.25],[r,h+.05,-d],[l,t,-d],tin,'sheet')
    }
  }else if(f.roof%3===1){
    for(let j=0;j<teeth;j++){
      const l=l0+j*p,r=l+p,m=l+p/2,t=h+rise
      b.quad([l,h,0],[r,h,0],[m,t,0],[m,t,0],f.wall,'render')
      b.quad([r,h,-d],[l,h,-d],[m,t,-d],[m,t,-d],f.wall,'render',.9)
      b.quad([l-.1,h-.02,.3],[m,t+.05,.3],[m,t+.05,-d],[l-.1,h-.02,-d],tin,'sheet')
      b.quad([m,t+.05,.3],[r+.1,h-.02,.3],[r+.1,h-.02,-d],[m,t+.05,-d],tin,'sheet',.96)
      b.panel(m,h+rise*.2,.02,p*.24,rise*.42,'fins',0xd7d3c6)
    }
  }else{
    // Stepped parapet hides a shallow vault.
    b.box(0,h-.1,.05,w,.95,.3,f.wall,'render')
    b.box(0,h+.85,.05,w*.5,.75,.32,f.wall,'render')
    b.box(0,h+1.6,.05,w*.52,.1,.42,f.accent)
    b.box(0,h+.85,.05,w+.05,.1,.4,f.accent)
    const n=5
    for(let i=0;i<n;i++){
      const u=i/n,v=(i+1)/n,at=t=>[l0+w*t,h+Math.sin(Math.PI*t)*rise*.7]
      const [x,y]=at(u),[q,r]=at(v)
      b.quad([x,y,-.2],[q,r,-.2],[q,r,-d],[x,y,-d],tin,'sheet')
    }
  }
  if(d>8)crate(b,f.turn*w*.24,h+.4,-d*.6,1.4,rise+1.5,1.4,concrete,'sheet')
}

const glasses=['facade26','facade27','facade28','facade31','emerald','bronze','glazing1','glazing3']
function tower(b,a,type){
  const {look:f,w,h,floors,seed}=a,s=f.turn,tex=glasses[seed%glasses.length]
  const solid=f.wall===0xe0b36c?0xe8dcc6:f.wall,n=Math.max(2,Math.round(w/3.4)),core=type===0?.56:type===1?1:.78
  const night=seed%2?0x6acfea:0xffc17a
  const run=w*core,x0=type===2?-s*(w-run)/2:0,out=type===0?.72:0
  for(let k=0;k<floors;k++){
    const y=bay+k*step
    // Now and then a whole office floor is still at work, or a single room.
    const late=i=>a.zone&&(pickBit(a,k,3,5)===0||pickBit(a,k,i+23,8)===0)
    for(const c of equal(run,Math.max(1,Math.round(run/3.4))))b.panel(x0+c.x,y,out+.003,c.w,step,late(c.i)?'desks':tex,0xf6f8f6)
    if(type===2)ledge(b,x0,y-.24,run,.62,f.variant%2?.72:.46,solid,'trim',true)
    else if(k&&(type===0||k%(2+f.variant%2)===0))b.panel(x0,y-.14,out+.07,run,.26,'trim',blend(f.accent,0x4a5054,.55))
    if(type===0){
      // Recessed wings carry ordinary windows beside the glazed bay.
      const ww=(w-run)/2
      for(const t of [-1,1])b.panel(t*(run+ww)/2,y,.003,ww,step,(k+(t>0?1:0)+seed)%2?'slider0':'slider1',solid,.99,.96)
    }
    if(type===2){
      const ww=w-run
      b.panel(s*(w-ww)/2,y+.2,.92,ww*.58,step-.4,f.variant>1?'fins':'glazing2',0xf0efe8)
    }
  }
  if(type===0){
    for(const t of [-1,1]){
      const x=t*run/2
      b.quad(t<0?[x,bay,0]:[x,bay,out],t<0?[x,bay,out]:[x,bay,0],t<0?[x,h+1.2,out]:[x,h+1.2,0],t<0?[x,h+1.2,0]:[x,h+1.2,out],solid,'trim',.88)
      post(b,t*(w/2-.2),bay-.1,.4,h-bay+.8,.42,solid)
    }
    b.quad([-run/2,bay,0],[run/2,bay,0],[run/2,bay,out],[-run/2,bay,out],0x4a5054,'trim',.6)
    ledge(b,0,h-.1,run+.3,1.5,out+.14,solid,'trim',true)
    ledge(b,0,h-.12,w,.7,.36,solid,'trim',true)
  }else if(type===1){
    // Portal frame, open above the roof line, with one offset blade.
    const pw=Math.min(1.3,w*.11)
    for(const t of [-1,1])post(b,t*(w-pw)/2,bay-.1,pw,h-bay+3,.92,solid)
    ledge(b,0,h+1.5,w,1.4,.98,solid,'trim',true)
    crate(b,0,h+1.5,-.7,w,1.4,.3,solid)
    post(b,s*w*.2,bay,.5,h-bay+.2,.52,f.accent)
    for(let j=1;j<n;j++)post(b,(j/n-.5)*w,bay,.09,h-bay,.2,0x59646a)
  }else{
    const ww=w-run
    post(b,s*(w-ww)/2,bay-.1,ww,h-bay+2.4,.9,solid)
    ledge(b,x0,h-.3,run,1.2,.8,solid,'trim',true)
  }
  b.panel(x0,h+(type===1?1.38:-.02),out+(type===0?.16:type===1?1:.82),run*.94,.075,'lamp',night)
  // Plant room and a mast on the taller buildings.
  const pd=a.d*.5
  crate(b,-.08*w,h,-a.d*.52,w*.58,seed%3?2.5:4.6,pd,0xa6acaa,'stripe','concrete')
  if(floors>8){
    b.box(w*.1,h+2.5,-a.d*.5,.16,7,.16,iron)
    b.box(w*.1,h+9.5,-a.d*.5,.22,.22,.22,0xff4338,'lamp')
  }
  roofscape(b,a,{front:0})
}
function towerDetail(b,a){
  const {look:f,w,h,floors,seed}=a
  if(f.form==='tower')for(let j=0;j<=4;j++)post(b,(j/4-.5)*w*.55,bay,.07,h-bay,.86,0x59646a,'trim',.7)
  if(f.form==='banded')for(let k=0;k<floors;k++)b.panel(-f.turn*w*.11,bay+k*step+.4,(f.variant%2?.72:.46)+.03,w*.76,.05,'trim',f.accent)
  if(seed%3===0)for(let k=2;k<floors;k+=4)b.panel(0,bay+k*step-.1,f.form==='tower'?.84:.98,w*.5,.05,'lamp',seed%2?0x6acfea:0xffc17a)
  signs(b,a,f.form==='tower'?.94:1)
}
// Boards for the clinics, coaching centres and offices on first floors. They
// stay clear of a playable shop and of the walking height.
function signs(b,a,out){
  const {w,seed,storeWidth,arterial,home,shops}=a
  if(!arterial||home||w<6||seed%3===2||!shops[0]||shops[0].sign===undefined)return
  const width=Math.min(3.6,w*.36),x=a.look.turn*(w/2-width/2-.4)
  if(storeWidth&&Math.abs(x)-width/2<storeWidth/2+.4)return
  b.box(x,bay+.16,out+.07,width,width*.25,.12,iron)
  const sign=(shops[0].sign*7+seed%31)%39
  streetBoard(b,a,x,bay+.18,out+.14,width-.08,width*.25-.06,'sign'+sign,{sign,code:seed>>>5})
}

// Close detail of the upper storeys, which hangs clear of the shops, and what
// stands on the ground before them in the named zones.
export function above(b,a){
  const rnd=random(a.seed^0x1f7a9d)
  forms[a.look.form].near(b,a,rnd)
  if(!a.look.houses)roofDetail(b,a,rnd)
}
export function near(b,a){
  above(b,a)
  if(a.zone)doorstep(b,a)
}
