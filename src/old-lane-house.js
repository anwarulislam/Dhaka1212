// The narrow houses of the old lanes. One house is a front of three to six
// metres with a shop, a door or a barred window at the bottom and two or three
// storeys of homes above. Five ways of building stand side by side, as they do
// in the streets themselves: cast-iron galleries, stucco with arches, timber
// bays, thin red brick, and the plain concrete of the last forty years.
// Original facades after public descriptions of these streets (see
// old-lane-plan.js); none of them is a survey of a real house.
//
// A house is drawn in its own frame, x along the front, z out into the street,
// and stays behind z 0 up to a height of 2.9 m, so the plan alone decides how
// wide a lane is.
import {shade} from './old-dhaka-craft.js'
import {goods,sidewall,rod,cup,taper} from './old-lane-goods.js'

const {PI,max,min,round,floor,sin}=Math
const iron=0x2d3433,hole=0x1a2121,cream=0xeadcc0,stone=0x9b907f,wood=0x67432b,tin=0x8b8c82,lead=0x5f5d54
const sides=[-1,1]
export const first=3.3,storey=3.05
export const heightOf=h=>first+(h.floors-1)*storey
// `n` things with equal room around each, or n+1 posts from end to end.
const spread=(n,w,fn)=>{for(let i=0;i<n;i++)fn(((i+.5)/n-.5)*w,i)}
const posts=(n,w,fn)=>{for(let i=0;i<=n;i++)fn((i/n-.5)*w,i)}
const dim=(c,k)=>{let out=0;for(const s of [16,8,0])out|=min(255,round((c>>s&255)*k))<<s;return out}

// A round arch of short rods, because the kit's own arch is drawn with another
// material and looks a shade darker than the wall it stands on.
export function bow(b,x,y,z,w,h,r,col,n=8){
  const R=w/2-r,rise=h-w/2
  for(const s of sides)b.box(x+s*R,y,z,r*2,max(.05,rise),r*1.8,col,'plain')
  for(let i=0;i<n;i++){const a=i/n*PI,c=(i+1)/n*PI;b.beam(x-Math.cos(a)*R,y+rise+sin(a)*R,z,x-Math.cos(c)*R,y+rise+sin(c)*R,z,r,col)}
}
function railing(b,y,z,w,style){
  b.box(0,y+.88,z,w,.05,.06,iron,'metal');b.box(0,y+.1,z,w,.04,.05,iron,'metal')
  const n=max(4,round(w/.19))
  spread(n,w-.06,x=>b.box(x,y+.12,z,.022,.78,.022,iron,'metal'))
  if(style)b.box(0,y+.52,z+.002,w,.09,.03,iron,'metal')
}
// Two louvred leaves beside a dark opening.
function windowOf(b,x,y,w,h,z,paint,{open=true,bars=false,sill=true}={}){
  b.box(x,y,z+.01,w,h,.06,hole,'darkglass')
  b.box(x,y+h,z+.05,w+.24,.09,.18,cream,'stone')
  if(sill)b.box(x,y-.07,z+.06,w+.2,.07,.2,cream,'stone')
  if(b.distant)return
  for(const s of sides){
    if(open)b.box(x+s*(w*.75+.02),y+.02,z+.05,w*.5,h-.04,.045,paint,'wood')
    else b.box(x+s*w*.25,y+.02,z+.05,w*.48,h-.04,.045,paint,'wood')
    for(let k=1;k<4;k++)b.box(x+s*(open?w*.75+.02:w*.25),y+h*k/4,z+.078,w*.42,.03,.02,dim(paint,.62),'wood')
  }
  if(bars)for(let i=0;i<5;i++)b.box(x+(i-2)*w*.2,y,z+.05,.018,h,.018,iron,'metal')
}
const doorway=(b,x,y,z,paint,w=1)=>{
  b.box(x,y,z+.01,w,2.15,.06,hole,'darkglass')
  if(b.distant)return
  for(const s of sides){
    b.box(x+s*w*.62,y,z+.09,w*.42,2.12,.05,paint,'wood',-.5*s)
    for(let k=1;k<5;k++)b.box(x+s*w*.62,y+k*.42,z+.115,w*.36,.04,.05,dim(paint,.6),'wood',-.5*s)
  }
  b.box(x,y+2.15,z+.05,w+.3,.08,.16,cream,'stone')
}

const styles={
  // Iron columns, a gallery on every floor, slatted valances against the sun.
  gallery(b,h,j,y){
    const {w,trim}=h,n=w>3.7?2:1,d=.72
    spread(n,w-.3,x=>doorway(b,x,y+.04,0,trim,1))
    b.box(0,y-.08,d/2,w-.06,.14,d,cream,'stone');b.box(0,y-.2,d*.5,w-.2,.12,.08,dim(h.paint,.7),'stone')
    b.box(0,y+2.44,d-.04,w-.1,.34,.05,trim,'wood')
    if(b.distant)return
    railing(b,y,d-.05,w-.12,true)
    posts(n,w-.24,x=>b.box(x,y,d-.06,.075,2.75,.075,j%2?iron:trim,'metal'))
    spread(round(w/.28),w-.2,x=>b.box(x,y+2.46,d-.005,.05,.3,.02,dim(trim,.7),'wood'))
    b.box(0,y+2.76,d*.5+.02,w,.05,d+.12,tin,'metal')
    if(j===1)for(const s of sides)b.beam(s*(w/2-.09),y-.75,.03,s*(w/2-.09),y-.1,d-.1,.026,iron)
  },
  // Pilasters and round arches, once lime-washed every winter.
  stucco(b,h,j,y){
    const {w,trim}=h,n=w>4?3:2
    b.box(0,y-.1,.08,w+.02,.16,.22,cream,'stone');b.box(0,y+.03,.05,w,.06,.14,dim(cream,.85),'stone')
    spread(n,w-.36,x=>{
      windowOf(b,x,y+.72,.72,1.35,0,trim,{open:true,sill:true})
      if(!b.distant)bow(b,x,y+.66,.06,1.02,1.98,.055,cream)
    })
    if(b.distant)return
    posts(n,w-.24,x=>{b.box(x,y+.12,.07,.17,2.5,.13,dim(h.paint,1.12),'plaster');b.box(x,y+2.52,.09,.27,.13,.2,cream,'stone')})
    if(j===1&&w>3.7){b.box(0,y+.08,.32,1.5,.1,.62,cream,'stone');railing(b,y+.12,.58,1.45)}
  },
  // A closed bay of boards and lattice that leans over the street.
  wood(b,h,j,y){
    const {w,trim}=h,d=j===1?.74:.42
    b.box(0,y-.05,d/2,w-.3,2.62,d,trim,'wood')
    b.box(0,y-.14,d/2,w-.18,.12,d+.12,wood,'wood');b.box(0,y+2.55,d/2+.04,w-.1,.08,d+.24,tin,'metal')
    if(b.distant)return
    const n=max(3,round(w/.8))
    spread(n,w-.4,(x,i)=>{
      b.box(x,y+.86,d+.012,.58,1.36,.02,i%2?hole:dim(trim,.55),'darkglass')
      b.box(x,y+.08,d+.012,.62,.66,.025,dim(trim,1.25),'wood')
      for(let k=0;k<4;k++)b.box(x,y+.95+k*.32,d+.03,.6,.05,.02,dim(trim,.8),'wood')
      for(let k=-1;k<2;k++)b.box(x+k*.17,y+.12,d+.03,.03,.58,.02,dim(trim,.75),'wood')
    })
    posts(n,w-.4,x=>b.box(x,y-.02,d+.03,.07,2.56,.06,dim(trim,.7),'wood'))
    // The brackets stand at both ends, clear of the name board.
    if(j===1)for(const s of sides)b.beam(s*(w/2-.17),y-.62,.03,s*(w/2-.17),y-.1,d-.06,.045,wood)
  },
  // Thin brick with string courses, flat arches and shutters that stay shut.
  brick(b,h,j,y){
    const {w,trim}=h,n=w>3.4?2:1
    b.box(0,y-.09,.05,w+.02,.09,.14,dim(h.paint,1.2),'brick');b.box(0,y+.04,.03,w+.02,.05,.1,dim(h.paint,.8),'brick')
    spread(n,w-.5,(x,i)=>{
      windowOf(b,x,y+.75,.8,1.4,0,trim,{open:(i+j)%2>0,bars:true})
      b.box(x,y+2.24,.04,1.05,.2,.12,dim(h.paint,.72),'brick')
    })
    if(b.distant||j!==1)return
    b.box(0,y+.02,.28,min(w-.8,2),.09,.54,stone,'stone');railing(b,y+.08,.5,min(w-.84,1.96))
    for(const s of sides)b.beam(s*min(w/2-.5,.85),y-.45,.02,s*min(w/2-.5,.85),y,.46,.022,iron)
  },
  // Concrete: a slab over every window, grilles, a machine that cools a room.
  plain(b,h,j,y){
    const {w,trim}=h,n=w>3.9?2:1
    if(j%2&&!h.blank){
      b.box(0,y-.1,.36,w-.1,.12,.72,dim(h.paint,.9),'stone')
      spread(n,w-.4,(x,i)=>i%2?windowOf(b,x,y+.85,1,1.2,0,trim,{open:false}):doorway(b,x,y+.02,0,trim,.9))
      if(!b.distant){
        railing(b,y,.68,w-.12)
        for(const s of sides)b.box(s*(w/2-.09),y+.84,.36,.05,.06,.66,iron,'metal')
        for(const s of sides)for(let k=0;k<4;k++)b.box(s*(w/2-.09),y,.1+k*.17,.022,.86,.022,iron,'metal')
        spread(3,w*.6,(x,i)=>b.box(x,y+.5-.06*i,.71,.34,.46,.02,[0xc9553d,0x3f6fa0,0xe7dfc9][(i+h.floors+j)%3],'plain'))
      }
    }else{
      spread(n,w-.4,x=>{windowOf(b,x,y+.85,1.05,1.25,0,trim,{open:false,bars:true});b.box(x,y+2.24,.24,1.5,.07,.48,dim(h.paint,.85),'stone')})
      if(!b.distant&&!h.blank){b.box(w*.32,y+.3,.2,.66,.42,.3,0xd8dcd8,'metal');b.beam(w*.32,y+.4,.36,w*.32,y+.4,.362,.15,lead)}
    }
  }
}

function roof(b,h,H){
  const {w,d,style,paint,trim}=h
  if(style==='plain'){
    b.box(0,H,-.09,w,.78,.18,dim(paint,.92),'plaster')
    if(!b.distant)spread(3,w-.3,(x,i)=>b.beam(x,H+.7,-.09,x+.02,H+1.25+.2*(i%2),-.1,.012,0x7a4a32))
  }else{
    b.box(0,H-.02,.06,w+.1,.16,.34,cream,'stone')
    if(style==='brick')b.box(0,H+.14,-.1,w,.62,.2,paint,'brick')
    else{
      b.box(0,H+.78,-.02,w,.1,.22,cream,'stone')
      if(!b.distant)spread(round(w/.36),w-.2,x=>b.box(x,H+.14,-.02,.13,.66,.13,dim(paint,1.1),'stone'))
    }
    if(style==='stucco'&&!b.distant){b.box(0,H+.85,-.02,1.5,.34,.2,cream,'stone');b.beam(0,H+1.2,-.1,0,H+1.2,.09,.36,dim(paint,1.1));b.beam(0,H+1.2,.09,0,H+1.2,.11,.2,cream)}
  }
  if(h.w>3.6&&h.floors!==4){rod(b,w*.18,H+.1,-d*.5,.55,1.15,0x23282a,'metal');b.box(w*.18,H,-d*.5,1.3,.1,1.3,stone,'stone')}
  // Fig trees root in brick that nobody has pointed for thirty years.
  if((h.ruin||style==='brick')&&!b.distant)for(let i=0;i<4;i++)b.foliage(-w*.3+i*.16,H+.62+.16*(i%2),.06,.3,.3,.26,i%2?0x7aa552:0x97bb63,i)
}

// A shop is a shallow room behind the front, with its floor a hand or half a
// metre above the way. The iron shutter belongs to the running game, because
// it moves; here is only its box under the name board.
function shop(b,h){
  const {w,d,paint,trade,plinth=.14,recess=1.75,pier=.34}=h,inner=w-pier*2,H=first
  b.solid(0,0,-(d+recess)/2,w,H,d-recess,dim(paint,.92),'plaster')
  for(const s of sides)b.box(s*(w/2-pier/2),0,-recess/2,pier,H,recess,paint,h.style==='brick'?'brick':'plaster')
  b.box(0,2.5,-.18,w-pier*2,H-2.5,.36,paint,'plaster')
  b.box(0,0,-recess/2,inner,plinth,recess,stone,'stone');b.box(0,plinth-.05,.02,inner+.1,.06,.12,dim(stone,.8),'stone')
  if(h.step)b.floor(0,plinth,-recess/2,inner,recess)
  else b.block(0,0,-recess/2,w,2.4,recess)
  b.box(0,2.46,.06,w-.12,.72,.14,wood,'wood')
  b.sign(0,2.51,.145,w-.24,.62,h.name,h.sign,0xfff1d2)
  if(b.distant)return
  b.room(0,plinth,-recess/2,inner,2.5,recess,2.6,h.trade==='conch'?.9:.7)
  b.box(0,2.72,-recess/2,inner,.05,recess-.3,cream,'plaster')
  b.box(0,2.62,-recess*.42,inner*.55,.05,.08,0xfff3dc,'light')
  goods[trade]?.(b,inner,recess,plinth)
  if(h.step)return
  for(const s of sides)b.with(s*inner/2,0,-recess/2,-s*PI/2,()=>sidewall(b,trade,recess-.35,plinth,h.floors+round(w*7)+s))
}
// What a wall without a shop has at eye level.
function wall(b,h){
  const {w,d,paint,trim}=h,skin=h.style==='brick'?'brick':'plaster'
  b.solid(0,0,-d/2,w,first,d,paint,skin)
  if(b.distant)return
  b.box(0,0,.02,w,.42,.05,dim(paint,.6),'stone')
  if(h.door){
    // The way up to the homes: two leaves, a stair in the dark, meters.
    b.box(-w*.12,.12,.015,1.15,2.1,.05,hole,'darkglass');b.box(-w*.12,0,.03,1.4,.14,.07,stone,'stone')
    for(let k=0;k<3;k++)b.box(-w*.12,.12+k*.2,.03,.86,.04,.03,dim(stone,.55),'stone')
    b.box(-w*.12-.82,.12,.05,.44,2.08,.05,trim,'wood');b.box(-w*.12+.82,.12,.05,.44,2.08,.05,trim,'wood')
    bow(b,-w*.12,.1,.05,1.5,2.72,.065,cream)
  }else if(h.ruin)spread(max(1,floor(w/1.5)),w-.4,(x,i)=>{
    bow(b,x,.42,.03,1.16,2.2,.06,dim(paint,1.15))
    b.box(x,.42,.015,.86,1.72,.03,dim(paint,i%2?.82:.74),'brick')
  })
  else if(h.grille)spread(max(1,floor(w/1.9)),w-.3,(x,i)=>{windowOf(b,x,1.1,1,1.15,0,trim,{open:false,bars:true});if(i%2)b.box(x,2.5,.05,1.3,.07,.1,stone,'stone')})
  if(h.blank)b.box(0,first-.06,.05,w,.08,.12,dim(paint,1.1),'stone')
  const m=h.door?w*.34:h.blank?-w*.2:w*.42
  if(h.door||h.blank)for(let i=0;i<4;i++){b.box(m+(i%2)*.24-.12,1.35+.34*floor(i/2),.06,.2,.28,.1,0x3f4a4b,'metal');b.box(m+(i%2)*.24-.12,1.48+.34*floor(i/2),.115,.12,.1,.02,0xcfd8d2,'glass')}
  b.box(w/2-.13,0,.045,.075,first,.075,lead,'plain')
}
export function house(b,h){
  b.with(h.u,0,h.v,h.yaw,()=>{
    const H=heightOf(h),{w,d,paint}=h
    b.solid(0,first,-d/2,w,H-first,d,paint,h.style==='brick'?'brick':'plaster')
    if(h.trade)shop(b,h);else if(!h.arch)wall(b,h)
    for(let j=1;j<h.floors;j++)if(!h.blank||j%2)styles[h.blank?'plain':h.style](b,h,j,first+(j-1)*storey)
    roof(b,h,H)
    // The main gas and water pipes run up between two houses.
    if(!b.distant&&!h.blank)b.box(-w/2+.08,first,.045,.06,H-first,.06,lead,'plain')
  })
}
// Windows and pipes on a side wall. `at` is the middle of the wall on the
// ground, `yaw` the way it looks.
export function flank(b,[u,v],yaw,w,floors,paint,trim,skin='plaster'){
  if(b.distant)return
  b.with(u,0,v,yaw,()=>{
    // One coat over the shop's pier and the room behind it, and a ledge from
    // which the rain runs down.
    b.box(0,0,.004,w,first,.014,paint,skin);b.box(0,first-.06,.05,w,.08,.12,dim(paint,1.1),'stone')
    b.box(0,0,.02,w,.4,.05,dim(paint,.6),'stone')
    for(let j=1;j<floors;j++)spread(max(1,floor(w/2.4)),w-.6,(x,i)=>{if((i+j)%3)windowOf(b,x,first+(j-1)*storey+.9,.8,1.15,0,trim,{open:false,bars:j<3})})
    b.box(w*.3,0,.045,.075,first+(floors-1)*storey,.075,lead,'plain')
    b.box(-w*.25,1.5,.08,.46,.6,.18,0x66695f,'plain');b.box(-w*.25,2.1,.05,.04,2.35,.04,lead,'plain')
  })
}
// A cloth or a sheet of tin over a door, high enough to walk under. It hangs
// below the name board and falls towards the way, so the name stays readable
// for somebody in front of the shop.
export function awning(b,h,out,color,y=2.46,wide=h.w-.3){
  b.with(h.u,0,h.v,h.yaw,()=>{
    if(h.style==='plain'){
      const low=y-.3,at=(x,t,lift=0)=>[x,y+(low-y)*t+lift,.02+out*t],[p,q,r,s]=[at(-wide/2,0),at(wide/2,0),at(wide/2,1),at(-wide/2,1)]
      b.tri(p,s,r,tin);b.tri(p,r,q,tin)
      b.box(0,low-.03,out+.02,wide,.05,.025,dim(tin,.8),'plain')
      if(!b.distant){const n=round(wide/.3);for(let i=0;i<n;i++){const x=(i-(n-1)/2)*.3;b.beam(...at(x,0,.012),...at(x,1,.012),.016,dim(tin,.8))}}
      for(const e of sides)b.beam(e*(wide/2-.05),y-.75,.02,e*(wide/2-.05),y-.27,out*.8,.016,iron)
    }else shade(b,0,y+.12,.05,wide,out,color,(h.floors+round(h.w*10))%2)
  })
}
// Cables that nobody has ever taken down again. They hang from a to c with
// `n` strands, and stay above every head.
export function wires(b,a,c,n=4,sag=.5,seed=1){
  const steps=b.distant?2:6
  for(let i=0;i<n;i++){
    const o=(sin(seed*7+i*2.4))*.16,e=sin(seed*3+i*1.7)*.2,s=sag*(.55+.5*((i*3+seed)%4)/3),r=.009+.006*((i+seed)%3)
    let p=null
    for(let k=0;k<=steps;k++){
      const t=k/steps,q=[a[0]+(c[0]-a[0])*t+o*.4,a[1]+(c[1]-a[1])*t+e-4*s*t*(1-t),a[2]+(c[2]-a[2])*t+o]
      if(p)b.beam(...p,...q,r,i%4===3?0x3a2f2a:0x1d2222)
      p=q
    }
  }
}
// Coils of spare cable, the boxes of three companies, a lamp.
export function junction(b,u,y,v,yaw,seed=0){
  if(b.distant)return
  b.with(u,y,v,yaw,()=>{
    b.box(0,0,.08,.34,.46,.18,0x6a6c62,'plain');b.box(.34,.1,.06,.2,.3,.12,0xc9cdc6,'plain')
    for(let i=0;i<9;i++){const t=i/9*PI*2;b.beam(-.36+.2*Math.cos(t),.2+.2*sin(t),.1,-.36+.2*Math.cos(t+.7),.2+.2*sin(t+.7),.1,.016,0x202625)}
    if(seed%2)b.box(.05,.62,.12,.5,.06,.09,0xeef6ff,'light')
  })
}
// Washing on a line between two houses.
export function laundry(b,a,c,seed=0){
  if(b.distant)return
  const n=7,at=t=>[a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t-.6*t*(1-t),a[2]+(c[2]-a[2])*t],yaw=Math.atan2(-(c[2]-a[2]),c[0]-a[0])
  b.beam(...a,...at(.5),.007,0xd8d2c2);b.beam(...at(.5),...c,.007,0xd8d2c2)
  for(let i=1;i<n;i++){const [x,y,z]=at(i/n),l=.5+.3*((i*5+seed)%3);b.box(x,y-l,z,.32,l,.025,[0xd9d2bf,0xa53b36,0x2c6e77,0xe0a53a,0x5b77a5,0xe9e4d6][(i*2+seed)%6],'plain',yaw)}
}
export function pot(b,x,y,z,s=1,seed=0){
  taper(b,x,y+.02,z,.15*s,.02,0x5a2f1f,'plaster');cup(b,x,y,z,.13*s,.24*s,0x96502f,'plaster')
  if(!b.distant)for(let i=0;i<3;i++)b.foliage(x+.06*sin(i*2.1+seed),y+(.36+.09*i)*s,z+.06*sin(i*1.3+seed+2),.17*s,.19*s,.17*s,i%2?0x7fae55:0x9bc266,i+seed)
}
