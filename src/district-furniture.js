// Small things that lean against the wall in the named zones: a guard's
// chair, a tea bench, a motorcycle before a closed shutter, pots at a gate.
// They stand in plot metres between the wall at z = 0 and the footpath, which
// begins about .8 m in front of it, and never before an open door.
import {iron,blend} from './city-facade-parts.js'
import {random} from './city-build-plots.js'

const rubber=0x1b1b1c,chrome=0xb9b9b4
const tanks=[0x8c1f1c,0x1d3f6e,0x202326,0x2c5a3c,0xb8b9b7,0x7a2230]
const octagon=Array.from({length:8},(_,i)=>[Math.cos(i*Math.PI/4+Math.PI/8),Math.sin(i*Math.PI/4+Math.PI/8)])
// A flat shape seen from the street, given depth. Points run anticlockwise.
// The side towards the wall and the undersides are never seen and left out.
function slab(b,x,turn,z,w,points,col,shade=1){
  const p=points.map(([u,v])=>[x+turn*u,v]),n=p.length
  if(turn<0)p.reverse()
  const at=(i,s)=>[p[i%n][0],p[i%n][1],z+s*w/2]
  for(let i=1;i<n-1;i+=2)b.quad(at(0,1),at(i,1),at(i+1,1),at(Math.min(i+2,n-1),1),col,'trim',shade)
  for(let i=0;i<n;i++){
    const [u,v]=p[i],[q,r]=p[(i+1)%n]
    if(q-u<=.6*Math.hypot(q-u,r-v))b.quad(at(i,1),at(i,-1),at(i+1,-1),at(i+1,1),col,'trim',shade*.86)
  }
}
const disc=r=>octagon.map(([u,v])=>[u*r,v*r])
function wheel(b,x,y,z,r,w){
  const move=points=>points.map(([u,v])=>[u,y+v])
  slab(b,x,1,z,w,move(disc(r)),rubber)
  // Spokes and rim blur into one paler disc at any distance a player stands.
  const hub=move(disc(r*.68)),at=i=>[x+hub[i][0],hub[i][1],z+w/2+.006]
  for(const [p,q,u,v] of [[0,1,2,3],[0,3,4,7],[4,5,6,7]])b.quad(at(p),at(q),at(u),at(v),0x57595b,'trim')
  b.box(x,y-.055,z+w/2,.11,.11,.06,chrome)
}
// A commuter motorcycle on its side stand, parallel to the wall.
export function motorcycle(b,x,z,seed,turn=1){
  const col=tanks[seed%tanks.length],part=(w,points,c,shade)=>slab(b,x,turn,z,w,points,c,shade),u=v=>x+turn*v
  wheel(b,u(.65),.3,z,.3,.09);wheel(b,u(-.6),.3,z,.3,.11)
  part(.25,[[-.06,.72],[.3,.68],[.44,.8],[.36,.96],[.06,.93],[-.08,.84]],col)
  part(.24,[[-.7,.78],[-.1,.74],[-.04,.83],[-.2,.87],[-.72,.89]],0x232324)
  part(.19,[[-.42,.52],[-.12,.5],[-.06,.72],[-.52,.77]],col,.9)
  part(.15,[[-.96,.66],[-.62,.62],[-.5,.77],[-.74,.84],[-.95,.82]],col)
  part(.26,[[-.14,.26],[.26,.26],[.3,.5],[.16,.68],[-.1,.66]],0x45474a)
  part(.29,[[.02,.42],[.2,.42],[.2,.62],[.02,.62]],0x7d7f80)
  part(.1,[[.4,.6],[.44,.55],[.66,.63],[.88,.53],[.93,.57],[.66,.69]],col)
  part(.21,[[.42,.8],[.56,.77],[.64,.88],[.55,1],[.4,.98]],blend(col,0x202326,.3))
  part(.17,[[.61,.82],[.66,.84],[.67,.92],[.62,.95]],0xf4efd8)
  part(.2,[[-.99,.7],[-.94,.68],[-.94,.79],[-.98,.8]],0xa3231d)
  // Fork, silencer, handlebar with mirrors and the number plate.
  slab(b,x,turn,z+.09,.05,[[.62,.28],[.68,.3],[.47,.98],[.41,.96]],chrome)
  slab(b,x,turn,z+.15,.08,[[-.8,.3],[.12,.24],[.14,.3],[-.8,.4]],chrome)
  b.box(u(.4),1,z,.05,.045,.64,iron)
  for(const s of [-1,1])b.box(u(.36),1.07,z+s*.29,.03,.09,.13,0x202326)
  b.box(u(-.95),.46,z,.02,.13,.2,0xe9e6da)
}
// The moulded plastic chair of every gate and shop. It looks to the street.
export function chair(b,x,z,col=0xc23b31){
  b.box(x,.41,z,.42,.045,.4,col)
  b.quad([x-.21,.44,z-.18],[x+.21,.44,z-.18],[x+.19,.87,z-.26],[x-.19,.87,z-.26],col,'trim')
  b.quad([x+.21,.44,z-.19],[x-.21,.44,z-.19],[x-.19,.87,z-.27],[x+.19,.87,z-.27],col,'trim',.8)
  for(const s of [-1,1]){
    b.box(x+s*.2,.62,z-.02,.035,.03,.36,col)
    for(const t of [-1,1])b.box(x+s*.18,.02,z+t*.16,.035,.4,.035,col)
  }
}
function bench(b,x,z,w=1.35,col=0x7a5233){
  b.box(x,.4,z,w,.05,.3,col,'plank')
  for(const s of [-1,1])b.box(x+s*(w/2-.14),.02,z,.06,.38,.26,col,'plank')
}
// A kerosene stove with the kettle, and glasses on an upturned crate.
function kettle(b,x,z){
  b.box(x,.02,z,.36,.3,.34,0x8a5a38,'plank')
  b.lathe(x,.32,z,[[0,.13],[.05,.16],[.15,.14],[.2,.05],[.24,.02]],0xb6b7b2,'trim',8)
  b.box(x+.17,.45,z,.1,.03,.03,0xb6b7b2)
  for(let i=0;i<3;i++)b.box(x-.1+i*.09,.32,z+.12,.05,.07,.05,0xc98a3c)
}
export function pots(b,x,z,n,tint=0x8fb56c){
  for(let i=0;i<n;i++){
    const u=x+i*.46,h=.52+(i%2)*.22
    b.lathe(u,.02,z,[[0,.12],[.26,.17],[.29,.18]],i%2?0x9c5a3e:0xb8b2a4,'plaster',7)
    for(const s of [1,-1])b.quad([u-.24*s,.26+h,z+.02*s],[u+.24*s,.26+h,z+.02*s],[u+.24*s,.24,z+.02*s],[u-.24*s,.24,z+.02*s],tint,'leaves')
  }
}
// Drums of water and gas bottles outside the kitchens.
function bottles(b,x,z,seed){
  b.lathe(x,.02,z,[[0,.27],[.04,.29],[.44,.29],[.48,.31],[.52,.29],[.86,.28],[.88,.02]],seed%2?0x2f6699:0x2c5a6e,'trim',9)
  for(let i=0;i<2;i++)b.lathe(x+.52+i*.34,.02,z,[[0,.13],[.05,.15],[.44,.15],[.52,.07],[.6,.05]],i?0xa7332a:0x8f9597,'trim',7)
}

// What each quarter leaves before its shops, by the code of the shop.
const doorsteps={
  'nikunja-2':['moto','bench','moto','bottles','moto'],
  'uttara-highstreet':['moto','moto','bench','moto'],
  'uttara-sector':['moto','bench','moto'],
  'nikunja-1':['moto','moto','bench'],
  'airport-road':['moto','bench'],
  shankhari:['bench','moto','bottles'],chawk:['bottles','bench','moto'],'old-lanes':['bench','moto','bottles']
}
export function doorstep(b,a){
  const list=doorsteps[a.zone]
  if(!list||a.home||a.upscale)return
  for(const {x,sw,shut,code} of a.shops){
    // The bay of a playable shop and everything beside its door stay free.
    if(a.storeWidth&&Math.abs(x)-sw/2<a.storeWidth/2+.3||sw<2.2)continue
    const kind=list[code%list.length]
    if(shut){
      if(kind==='moto'){
        motorcycle(b,x-(sw>4.6?1.16:0),.46,code>>>4,code%2?1:-1)
        if(sw>4.6)motorcycle(b,x+1.16,.46,code>>>7,code%2?1:-1)
      }else if(kind==='bench'){bench(b,x,.42);if(sw>3)kettle(b,x+.98,.4)}
      else bottles(b,x-.5,.42,code)
    }else if(code%7===2&&sw>2.9)chair(b,x-sw/2+.46,.5,[0xc23b31,0x2d5f94,0x3b7a55,0xe4e0d4][code%4])
  }
}
// The things beside the gate of a walled plot. `side` leads along the wall
// and `run` is how much of the wall there is.
export function gateside(b,a,x,side,run){
  const {seed,zone}=a,rnd=random(seed^0x5d13f7)
  if(run<1)return
  const seat=rnd(),bike=rnd(),green=rnd()
  if(seat<({'gulshan-residential':.5,'banani-residential':.4,'airport-road':.4}[zone]??.3))chair(b,x+side*.5,.36,[0xc23b31,0xe4e0d4,0x2d5f94][seed%3])
  if(run>4.2&&bike<({'uttara-sector':.24,'nikunja-1':.16,'banani-residential':.18}[zone]??0))motorcycle(b,x+side*2.6,.44,seed>>>6,rnd()<.5?1:-1)
  else if(run>3&&green<({'nikunja-1':.42,'banani-residential':.34,'uttara-sector':.2,'gulshan-residential':.22}[zone]??0))pots(b,x+side*1.3+(side<0?-.92:0),.24,3)
}
