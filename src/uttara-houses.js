// The apartment houses of Uttara and Nikunja, and the family street of Sector 7
// that stands on the plot `uttara-sector`: six storeys set back behind a wall
// and a gate, cars on an open ground floor, plants and washing on the
// balconies, tanks on the roofs. The same house, narrower and behind iron
// grilles, stands on Road 13 in Nikunja 2 (nikunja-corner.js).
// The houses are invented after the usual ones there, none is a survey.
import {cab} from './neighborhood-kit.js'
import {houses,plots} from './uttara-plan.js'

const {PI,abs,cos,floor,max,min,round,sin}=Math
export const first=3.2,storey=3.05
export const heightOf=h=>first+(h.floors-1)*storey
const sides=[-1,1],iron=0x3b4445,alu=0xb9c0bf,dark=0x24363c,leaf=[0x4f8a3f,0x6b9a45,0x3f7437,0x86a84c],bloom=[0xd5447c,0xe06a2c,0xb9378f,0xe9c23a]
export const noise=n=>{const x=sin(n*127.1+311.7)*43758.5453;return x-floor(x)}
export const shade=(c,k)=>{let out=0;for(const s of [16,8,0])out|=min(255,round((c>>s&255)*k))<<s;return out}
const spread=(n,w,fn)=>{for(let i=0;i<n;i++)fn(((i+.5)/n-.5)*w,i)}

// A sliding window of two leaves with a slab against sun and rain over it.
// The city draws land that nobody built on nearly black. Around a place it is
// covered with earth or grass, a little above that and below every pavement,
// road and water, so it only shows where nothing else lies: between two plots,
// behind a wall, along a lane.
export const land=(b,x,z,w,d,col,tex='plain')=>b.box(x,-.108,z,w,.05,d,col,tex)
export function pane(b,x,y,z,w,h,trim,{hood=true,bars=false}={}){
  b.box(x,y,z+.01,w,h,.05,dark,'darkglass')
  if(b.distant)return
  b.box(x,y-.07,z+.07,w+.18,.07,.2,trim,'stone')
  for(const s of sides)b.box(x+s*(w/2-.02),y,z+.045,.05,h,.045,alu,'metal')
  b.box(x+w*.02,y,z+.055,.045,h,.03,alu,'metal');b.box(x,y+h-.045,z+.045,w,.045,.045,alu,'metal')
  if(hood)b.box(x,y+h+.12,z+.27,w+.36,.07,.54,trim,'plaster')
  if(bars){const n=max(3,round(w/.17));spread(n,w,q=>b.box(x+q,y,z+.09,.016,h,.016,0xe8e8e0,'metal'));for(const t of [.3,.7])b.box(x,y+h*t,z+.09,w,.016,.018,0xe8e8e0,'metal')}
}
export function cooler(b,x,y,z){
  b.box(x,y,z+.2,.78,.52,.3,0xdfe2de,'metal');b.beam(x-.14,y+.26,z+.352,x-.14,y+.26,z+.356,.19,0x4b5254);b.box(x,y-.06,z+.16,.7,.05,.3,iron,'metal')
  b.beam(x+.34,y+.1,z+.06,x+.46,y+1.5,z+.03,.022,0xe9e6da)
}
function washing(b,x,y,z,w,seed){
  b.beam(x-w/2,y,z,x+w/2,y,z,.006,0x9aa0a0)
  const n=max(2,floor(w/.5))
  spread(n,w-.2,(q,i)=>{const r=noise(seed*3+i),l=.45+.4*r;b.box(x+q,y-l,z,.34+.1*r,l,.02,[0xd9e2e6,0xb8434a,0x3f6f9c,0xe2c469,0x5f8a62,0xe7dfd0,0x8a5a86][floor(noise(seed+i*7)*7)],'plain')})
}
function potted(b,x,y,z,seed){
  const r=noise(seed),s=.8+.4*r
  b.box(x,y,z,.2,.18,.2,[0xa65a3a,0x8a4a30,0xd8d3c4][floor(r*3)],'plain');b.foliage(x,y+.34*s,z,.27*s,.32*s,.27*s,leaf[floor(noise(seed+4)*4)],seed)
  if(r>.62)b.ball(x+.05,y+.42*s,z+.12,.05,.045,.05,bloom[floor(noise(seed+9)*4)])
}
// A slab with a door behind it, and what people keep outside. `cage` closes it
// up to the slab above, as on the narrow plots of Nikunja 2.
function balcony(b,x,y,z,w,d,h,j,{cage=false}={}){
  const {paint,trim,accent}=h,k=h.seed*13+j*5+round(x)
  b.box(x,y-.15,z+d/2,w,.16,d,trim,'plaster');b.box(x,y,z+.004,w,2.84,.012,shade(paint,.74))
  b.box(x-w*.12,y+.01,z+.01,w*.52,2.14,.05,dark,'darkglass')
  if(b.distant){b.box(x,y,z+d-.06,w,.95,.1,paint);return}
  b.box(x-w*.12,y+.01,z+.05,.05,2.14,.04,alu,'metal')
  if(cage){
    const col=[0xe6e4da,0x7d9a94,0x9c4a3a,0x5b6d86][h.seed%4],n=round(w/.15)
    b.box(x,y,z+d-.05,w,.42,.08,paint)
    spread(n,w,q=>b.box(x+q,y+.42,z+d-.05,.016,2.32,.016,col,'metal'))
    for(const s of sides)spread(round(d/.18),d,q=>b.box(x+s*(w/2-.02),y+.02,z+d/2+q,.016,2.7,.016,col,'metal'))
    for(const t of [.95,1.55,2.15,2.72])b.box(x,y+t,z+d-.05,w,.02,.024,col,'metal')
    if(noise(k)>.3)washing(b,x+w*.12,y+2.1,z+d*.6,w*.6,k)
    if(noise(k+2)>.45)for(let i=0;i<2;i++)potted(b,x-w*.3+i*.5,y+.42,z+d-.2,k+i)
    return
  }
  const low=h.style==='round'?.9:.34
  b.box(x,y,z+d-.06,w,low,.11,h.style==='fins'?accent:h.style==='round'?shade(accent,1.35):paint);if(low>.5)b.box(x,y+low,z+d-.06,w+.06,.07,.18,trim,'stone')
  for(const s of sides)b.box(x+s*(w/2-.05),y,z+d/2,.1,low,d,h.style==='fins'?accent:paint)
  if(low<.5){
    for(const t of [.62,.96])b.box(x,y+t,z+d-.06,w,.035,.04,iron,'metal')
    spread(round(w/.5),w,q=>b.box(x+q,y+low,z+d-.06,.03,.64,.03,iron,'metal'))
    for(const s of sides)b.box(x+s*(w/2-.05),y+.96,z+d/2,.04,.035,d,iron,'metal')
  }
  const n=2+floor(noise(k)*4)
  for(let i=0;i<n;i++)potted(b,x-w*.42+i*.42,y+(i%2?.02:low),z+d-(i%2?.32:.09),k+i*3)
  if(noise(k+1)>.62)washing(b,x+w*.1,y+2.05,z+d*.55,w*.55,k)
  else if(noise(k+1)>.4){b.box(x+w*.27,y+.4,z+d*.45,.44,.05,.44,0xa9713f,'wood');b.box(x+w*.27,y+.42,z+d*.45-.2,.44,.46,.04,0xa9713f,'wood');for(const s of sides)b.box(x+w*.27+s*.18,y,z+d*.45,.04,.4,.38,0x6f4a2a,'wood')}
}

// Water tanks, the head of the stair, wires for sheets, a few boxes of herbs.
function roof(b,h,H){
  const {w,d,paint,trim,accent,seed}=h
  b.box(0,H,-d/2,w,.12,d,shade(trim,.93),'plaster')
  for(const s of sides)b.box(s*(w/2-.08),H,-d/2,.16,1,d,paint)
  for(const z of [-.08,-d+.08])b.box(0,H,z,w,1,.16,paint)
  b.box(0,H+1,-.08,w+.12,.09,.26,trim,'stone')
  const x=(seed%2?-1:1)*w*.22
  b.box(x,H,-d*.55,3,2.5,4,shade(paint,.95));b.box(x,H+2.5,-d*.55,3.4,.14,4.4,trim)
  if(b.distant){b.cyl(-x,H+1.1,-d*.4,.72,1.4,0x20262a,.72,12,'plain');return}
  b.box(x-.6,H,-d*.55+2.02,.9,2.05,.05,0x6d5a45,'wood')
  for(const s of [0,1]){
    const tx=-x+s*1.75-.9
    for(const q of sides)for(const r of sides)b.box(tx+q*.5,H,-d*.42+r*.5,.1,1.05,.1,0x8d8f88)
    b.box(tx,H+1.05,-d*.42,1.35,.08,1.35,0x9b9c93);b.cyl(tx,H+1.13,-d*.42,.6,1.2,s?0x1c2226:0x2c4f86,.6,12,'plain');b.cyl(tx,H+2.33,-d*.42,.6,.24,s?0x1c2226:0x2c4f86,.18,12,'plain')
  }
  washing(b,-x*.4,H+1.8,-d*.72,w*.42,seed+31)
  for(let i=0;i<5;i++)potted(b,-w*.36+i*w*.17,H+.12,-.55,seed*7+i)
  b.foliage(-x,H+.8,-1.4,.8,.8,.7,leaf[seed%4],seed);b.box(-x,H+.1,-1.4,1,.4,.7,0x9a5a3c,'brick')
  // Two solar panels, which new houses have to have on the roof.
  for(const s of sides)b.box(x*.2+s*.9,H+.55,-d*.86,1.6,.05,1,0x1d2c4a,'metal'),b.box(x*.2+s*.9,H+.1,-d*.86,.06,.46,.06,alu,'metal')
}

export function flat(b,h){
  const {w,d,floors,paint,trim,accent,base,style,ground}=h,H=heightOf(h),cage=style==='grille'
  b.with(h.x,0,h.z,0,()=>{
    b.solid(0,first,-d/2,w,H-first,d,paint)
    for(let j=1;j<=floors;j++)b.box(0,first+(j-1)*storey-.17,.04,w+.1,.2,.2,j===floors?trim:shade(trim,.97),'stone')
    // How the front is divided.
    if(style==='brick')for(const s of [-1,0,1])b.box(s*w*.335,first,.05,s?1.15:1.7,H-first,.16,accent,'brick')
    if(style==='fins'){for(let i=-3;i<=3;i++)b.box(i*.62,first+.2,.24,.14,H-first+.5,.5,i%2?trim:accent);b.box(0,H,.2,4.6,1.5,.4,accent)}
    if(style==='round')for(const s of sides)b.cyl(s*(w/2-.2),first-.02,-.1,.55,H-first+.9,trim,.55,12,'plaster')
    if(style==='grille'){b.box(w*.5-.35,first,.05,.6,H-first,.14,accent);b.box(-w*.08,first,.03,.12,H-first,.1,trim)}
    for(let j=1;j<floors;j++){
      const y=first+(j-1)*storey+.06
      if(style==='brick'){
        for(const s of sides)balcony(b,s*w*.165,y,.06,w*.21,1.25,h,j)
        for(const s of sides)pane(b,s*w*.335,y+.95,.1,.8,1.25,trim,{bars:j===1})
        b.box(0,y+.6,.13,.74,1.5,.05,dark,'darkglass')
      }else if(style==='fins'){
        for(const s of sides){balcony(b,s*w*.34,y,.03,w*.25,1.45,h,j);pane(b,s*w*.165,y+.9,.03,1.2,1.35,trim,{bars:j===1})}
        b.box(0,y+.3,.03,3.6,2.1,.05,dark,'darkglass')
      }else if(style==='round'){
        balcony(b,-w*.21,y,.05,w*.36,1.35,h,j);pane(b,w*.2,y+.9,.04,1.8,1.35,trim,{bars:j===1})
      }else{
        const n=w>8?2:1,left=(j+h.seed)%2
        spread(n,w*.8,(x,i)=>{if((i+left)%2)balcony(b,x-w*.03,y,.03,w*.8/n-.5,1,h,j,{cage});else pane(b,x-w*.03,y+.92,.03,min(1.7,w*.8/n-.7),1.3,trim,{bars:true})})
      }
      if(!b.distant&&noise(h.seed*7+j)>.35)cooler(b,style==='grille'?w*.5-.9:style==='round'?w*.38:w*(noise(j+h.seed)>.5?.46:-.46),y+.25,.04)
    }
    // The sides that show in the gaps between two houses.
    for(const s of sides)b.with(s*w/2,0,0,s*PI/2,()=>{
      for(let j=1;j<floors;j++)for(const q of d>16?[.16,.42,.7]:[.22,.66]){
        const y=first+(j-1)*storey+.06
        if((j+round(q*10)+h.seed)%4)pane(b,s*d*q,y+1,.01,(j+q)%2>1?.7:1.1,1.15,trim,{hood:!b.distant});else pane(b,s*d*q,y+1.5,.01,.5,.55,trim,{hood:false})
      }
      if(!b.distant)for(const q of [.3,.56]){b.beam(s*d*q,.2,.09,s*d*q,H+.4,.09,.045,0xd9d6cb);b.beam(s*d*q+.16,.2,.08,s*d*q+.16,H-.6,.08,.032,0x9a6b4c)}
    })
    if(ground==='wall'){
      b.solid(0,0,-d/2,w,first,d,base,style==='brick'?'brick':'plaster')
      if(!b.distant){
        b.box(-w*.24,0,.03,2.9,2.45,.07,shade(accent,.75),'metal');for(let i=0;i<7;i++)b.box(-w*.24,.2+i*.33,.075,2.8,.03,.02,shade(accent,.55),'metal')
        b.box(w*.2,0,.02,1.15,2.2,.07,0x5b3b26,'wood');b.box(w*.2,2.25,.3,1.8,.09,.7,trim);b.box(w*.2,2.55,.08,.3,.16,.1,0xffe7b8,'light');pane(b,w*.38,1.1,.02,.95,1.05,trim,{bars:true})
      }
    }
    roof(b,h,H)
  })
}

// A palm: a ringed trunk and arching leaves of thin blades.
export function palm(b,x,z,h=8){
  b.block(x,0,z,.36,h*.7,.36)
  const lean=.35*sin(x*3+z)
  if(b.distant){b.box(x,0,z,.24,h*.9,.24,0x7a6a55,'wood');b.foliage(x+lean,h*.95,z,1.9,.7,1.9,0x5f8a45,x);return}
  let px=x,py=0
  for(let i=1;i<=6;i++){const t=i/6,nx=x+lean*t*t,ny=h*t;b.beam(px,py,z,nx,ny,z,.15-.05*t,i%2?0x86755f:0x79684f);px=nx;py=ny}
  for(let i=0;i<11;i++){
    const a=i*2.4+x,up=.5+.35*(i%3),l=2.1+.4*(i%2),dx=sin(a),dz=cos(a),col=leaf[(i+1)%4]
    let from=[px,py,z]
    for(let k=1;k<=4;k++){
      const t=k/4,r=l*t,y=py+up*sin(t*PI*.78)*1.1-1.25*t*t,to=[px+dx*r,y,z+dz*r],wide=.34*(1.15-t),s=[-dz*wide,-.12*wide,dx*wide]
      b.tri(from,[to[0]+s[0],to[1]-.16,to[2]+s[2]],to,col);b.tri(from,to,[to[0]-s[0],to[1]-.16,to[2]-s[2]],shade(col,.86));from=to
    }
  }
  for(let i=0;i<4;i++)b.ball(px+.17*sin(i*1.6),py-.34,z+.17*cos(i*1.6),.12,.14,.12,0x8a9a3f)
}
// A wall round a plot, with pots on the coping and flowers hanging over it.
export function wall(b,x0,x1,z,{h=1.75,paint=0xe3d9c3,cap=0xf1ebda,plants=0,yaw=0,seed=1}={}){
  const w=abs(x1-x0),x=(x0+x1)/2
  b.with(x,0,z,yaw,()=>{
    b.solid(0,0,0,w,h,.24,paint);b.box(0,h,0,w+.04,.09,.36,cap,'stone');b.box(0,0,.13,w,.34,.03,shade(paint,.72),'stone')
    if(b.distant)return
    const n=round(w/2.4);for(let i=0;i<=n;i++)b.box((i/n-.5)*w,0,.02,.34,h+.05,.34,shade(paint,.94))
    for(let i=0;i<plants;i++){
      const q=((i+.5)/plants-.5)*w+.4*(noise(seed+i)-.5),c=noise(seed*3+i)
      if(c>.45){b.foliage(q,h+.18,.06,.75,.42,.45,leaf[i%4],i*2);for(let k=0;k<6;k++)b.ball(q+.9*(noise(seed+k*3+i)-.5),h-.12+.42*noise(seed+k+i*5),.2+.1*noise(k+i),.045,.04,.045,bloom[(seed+i)%4])}
      else potted(b,q,h+.09,0,seed+i*5)
    }
  })
}
const motorbike=(b,x,z,yaw,col)=>b.with(x,0,z,yaw,()=>{
  b.block(0,0,0,.6,1,1.9)
  for(const s of sides)b.beam(-.05,.3,s*.66,.05,.3,s*.66,.3,0x1b1d1f)
  b.box(0,.42,-.02,.24,.3,.6,0x2b2e31,'metal');b.box(0,.72,-.2,.27,.2,.46,col,'metal');b.box(0,.76,.34,.27,.09,.72,0x202224,'plain')
  b.beam(0,.3,-.66,0,1,-.42,.03,0x9aa0a1);b.beam(-.33,1.04,-.38,.33,1.04,-.38,.018,0x23272a);b.box(0,.86,-.56,.16,.17,.1,0xf5f0d8,'light')
})
// Slatted steel leaves of a gate, `n` of them side by side.
export function gateLeaf(b,x,y,z,w,h,col,{open=0}={}){
  b.with(x,y,z,open,()=>{
    b.box(0,.08,0,w,h,.06,col,'metal')
    if(b.distant)return
    const n=round(w/.32);spread(n,w,q=>b.box(q,.12,.045,.05,h-.1,.03,shade(col,1.18),'metal'))
    for(const t of [.08,h*.5,h-.02])b.box(0,t+.04,.05,w,.06,.04,shade(col,.8),'metal')
    spread(round(w/.4),w,q=>b.cyl(q,h+.08,0,.03,.16,shade(col,.7),.004,8,'metal'))
  })
}
export function chair(b,x,z,yaw,col){
  b.with(x,0,z,yaw,()=>{
    b.box(0,.4,0,.44,.045,.43,col,'plain');b.box(0,.44,-.2,.43,.42,.035,col,'plain');b.box(0,.52,-.18,.3,.03,.02,shade(col,.7),'plain');b.box(0,.68,-.18,.3,.03,.02,shade(col,.7),'plain')
    for(const s of sides){for(const q of sides)b.box(s*.19,0,q*.18,.045,.41,.045,shade(col,.9),'plain');b.box(s*.21,.6,.02,.045,.035,.4,col,'plain');b.box(s*.21,.42,.19,.04,.2,.04,col,'plain')}
  })
}

export function familyStreet(b){
  const {w,d}=plots.houses,{list,wall:front,gate,names}=houses,[A,B,C]=list,paving=0xc6c0b1,edge=[A.x+A.w/2+.1,C.x-C.w/2-.1]
  b.box(0,-.115,0,w-.1,.1,d-.1,0xb9b1a0,'stone')
  land(b,0,-5,w+22,d+24,0x77805a,'grass')
  b.box(0,-.02,front+.65,w-.2,.018,1.2,0xa9583f,'brick')
  // Opposite the lane that comes in from the west the street leaves its
  // pavement open. The houses here have paved that piece themselves.
  b.box(8,-.08,front+2.2,8.2,.2,1.9,0x6d6a64,'tile')
  for(const h of list)flat(b,h)
  // The plots of the two neighbours: grass, a tree, something in bloom.
  for(const [x,wide] of [[A.x,A.w],[C.x,C.w]])b.box(x,-.02,(front+C.z)/2,wide-.2,.024,front-C.z-.2,0x7c9a50,'grass')
  b.box(A.x-3.2,-.01,13,3.1,.02,9.4,paving,'tile');b.box(C.x-2.4,-.01,12.6,2.9,.02,10,paving,'tile')
  b.tree(-10.4,13.4,9.4);b.tree(19.4,13.2,7.4);palm(b,-20.3,15.3,8.4)
  // The middle house stands on columns over its cars.
  const mid=(edge[0]+edge[1])/2,wide=edge[1]-edge[0]
  b.box(mid,-.02,(front+B.z)/2,wide,.03,front-B.z,paving,'tile');b.box(B.x,-.02,B.z-B.d/2,B.w,.032,B.d,0xa9a9a2,'stone')
  for(const x of [-8.35,-2.9,2.9,8.35])for(const z of [-.3,-7.5,-15,-22.6])b.solid(B.x+x,0,B.z+z,.42,first,.42,B.trim)
  b.box(B.x,first-.42,B.z-.2,B.w,.26,.34,B.trim);b.solid(B.x,0,B.z-B.d+.1,B.w,first,.2,B.paint)
  if(!b.distant){
    b.room(B.x,0,B.z-B.d/2,B.w,first,B.d-.4,5,.55)
    for(const z of [-4,-11,-18])b.box(B.x-.4,first-.24,B.z+z,1.3,.07,.16,0xfff0d0,'light')
  }
  // Lift, stairs, meters, and a desk for whoever writes down the visitors.
  b.solid(-4.6,0,-11,4.6,first,7.4,shade(B.paint,.96));b.box(-3.5,0,-7.27,1.15,2.15,.06,0x9da4a4,'metal');b.box(-3.5,0,-7.24,.03,2.15,.06,iron,'metal')
  b.box(-5.6,0,-7.28,1.3,2.2,.04,0x20292b,'plain');for(let i=0;i<5;i++)b.box(-5.6,i*.17,-7.5+i*.02,1.2,.05,.5-i*.08,0xb8b2a4,'stone')
  if(!b.distant){
    b.sign(-3.5,2.3,-7.2,1,.26,'লিফট • ৫',0x27413f,0xf1ead2)
    for(let i=0;i<8;i++){b.box(-2.25,1.3+.36*(i%2),-8-floor(i/2)*.42,.12,.3,.3,0x4a5455,'metal')}
    b.solid(-5.2,0,-4.6,1.5,.76,.6,0x7a5133,'wood');b.box(-5.3,.76,-4.6,.34,.03,.26,0xf2ecd8,'plain');chair(b,-5.2,-5.4,0,0x9b2f35)
    motorbike(b,9.2,3.9,.12,0xa3272b);motorbike(b,8.3,4.1,.05,0x263f63)
    b.box(6.8,0,-13.8,1.6,1.15,.9,0x3f5a4c,'metal');b.box(6.8,1.15,-13.8,.3,.7,.3,0x2d3533,'metal')
  }
  cab(b,-4.5,3.6,PI,0xd9dcda);cab(b,3.2,-8.8,0,0x3c4650);cab(b,5.4,4.4,PI,0x8d2f33);cab(b,A.x-3.2,12.4,PI,0xc7b89a)
  // The way in: wall, gate, a small room for the guards.
  wall(b,-21.4,-17.1,front,{paint:A.paint,plants:2,seed:3});wall(b,-12.5,edge[0],front,{paint:A.paint,plants:3,seed:7})
  gateLeaf(b,-14.8,0,front,4.5,1.75,0x5d3d2c)
  wall(b,edge[0]+.3,-gate-.05,front,{paint:B.paint,plants:3,seed:4});wall(b,gate+.05,edge[1]-.3,front,{paint:B.paint,plants:4,seed:9})
  b.block(-14.8,0,front,4.5,1.75,.2)
  wall(b,edge[1],13.3,front,{paint:C.paint,plants:2,seed:12});wall(b,17,21.4,front,{paint:C.paint,plants:3,seed:6});gateLeaf(b,15.15,0,front,3.6,1.75,0x3d5a44);b.block(15.15,0,front,3.6,1.75,.2)
  for(const x of edge)b.with(x,0,13.05,PI/2,()=>wall(b,-4.6,4.6,0,{paint:B.paint,h:1.6}))
  for(const s of sides){b.solid(s*(gate+.28),0,front,.6,2.5,.6,B.accent,'stone');b.box(s*(gate+.28),2.5,front,.74,.12,.74,B.trim,'stone');b.box(s*(gate+.28),2.62,front,.26,.24,.26,0xffedc4,'light')}
  gateLeaf(b,-4.75,0,front-.32,4.2,1.8,0x2f5f7a)
  b.solid(6.2,0,15.7,2.3,2.5,2.4,0xe9e4d2);b.box(6.2,2.5,15.7,2.8,.14,2.9,B.trim);b.box(5.03,1,15.7,.05,1,1.3,dark,'darkglass');b.box(5.6,0,16.92,.8,2.05,.05,0x5d6e74,'metal')
  chair(b,houses.chair[0],houses.chair[1],0,0x2e6da4)
  if(!b.distant){
    b.beam(2.02,0,17.38,2.17,1.4,17.62,.02,0xb98d52)                    // his stick leans on the pillar
    for(const [label,x] of names){b.box(x,.98,front+.17,1.62,.5,.04,0x23423d,'metal');b.sign(x,1.02,front+.193,1.5,.42,label,0x23423d,0xf0dfae)}
    b.sign(-gate-.28,1.35,front+.31,.52,.3,'রোড ২৭',0x1d4f86,0xffffff);b.sign(19.2,.95,front+.193,1.2,.5,'টু-লেট\n৪র্থ তলা',0xf3f0e2,0xb52f2a)
    for(const [x,z,s] of [[-6.4,12.4,1],[-6.2,14.3,.8],[9.2,11.2,1],[9.3,15.6,.9],[7.6,10.4,.8]]){b.box(x,0,z,.5,.42,.5,0x9c553a,'brick');b.foliage(x,.85*s,z,.6*s,.62*s,.6*s,leaf[round(x*3+9)%4],x)}
    b.beam(-6.9,2.35,9.1,-6.9,2.35,16.9,.006,iron);washing(b,-9.2,2.15,9.6,2.6,4)
  }
  b.tree(-5.4,11.4,7.6);b.tree(8.6,13.2,8.2);b.tree(4,-17,7.5);b.tree(-15,-16.5,8)
  b.person(2.4,-3.4,2.2);b.person(-2.4,-5.6,-1.2)
}
