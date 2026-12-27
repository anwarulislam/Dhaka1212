// The high street at Rajlaxmi and the kitchen market at Azampur.
//
// Rajlaxmi: a six-storey market with an arcade, a gallery of shops above it
// that one can walk up to, a passage to the clothes vans in the street behind
// and a lane beside it where rickshaws wait for passengers to the metro. That
// there is a complex of six storeys from 1992, vans along the road and in the
// street behind it, and hawkers in front is from the articles in the notes of
// this task; the front, the names of the shops and the goods are invented.
//
// Azampur: an open-air kitchen market of platforms, tin and tarpaulin, with a
// piece of cleared ground beside it. Its traders expect to be moved, as the
// papers wrote in December 2026. This is no copy of the market they wrote about.
import {goods,sidewall} from './old-lane-goods.js'
import {overbridge} from './uttara-bridge.js'
import {cooler,land,noise,pane,shade} from './uttara-houses.js'
import {bin,lamp} from './uttara-park.js'
import {kitchen as food,market,plots,trades} from './uttara-plan.js'

const {PI,cos,floor,max,min,round,sin}=Math,TAU=PI*2,sides=[-1,1]
const iron=0x39413f,cream=0xeadfc6,maroon=0x7d2f33,stone=0xb9b2a3,dark=0x22312f,bamboo=0xb48d4e,wood=0x7a5133
const vivid=[0xc8323c,0x1f6fb4,0xeab22c,0x1d8a5a,0xc63f84,0xe07b22,0x5a3fa0,0x128f96]
const cloths=[0x2c3e5c,0xb8323c,0xe6dcc4,0x3f6d5a,0xd18a2e,0x7a4a78,0x54616b,0xf0ece0,0x8fb0c4,0x4a2f2a,0xcf6f8d,0x20242a]
const pick=(list,i)=>list[((floor(i)%list.length)+list.length)%list.length]
const spread=(n,w,fn)=>{for(let i=0;i<n;i++)fn(((i+.5)/n-.5)*w,i)}
const digits=n=>String(n).replace(/\d/g,c=>'০১২৩৪৫৬৭৮৯'[c])

// A small heap of anything round: cheap pyramids, seen from half a metre up.
export function lumps(b,x,y,z,r,n,colours,size=.055){
  for(let i=0;i<n;i++){
    const t=i/n,a=i*2.4,q=r*Math.sqrt(t),h=y+(r-q)*.62,s=size*(.85+.3*noise(i+x*7)),c=pick(colours,noise(i*3+z)*97),px=x+q*sin(a),pz=z+q*cos(a),top=[px,h+s*1.24,pz]
    // Two rings and a lid: round enough for something the size of a fist.
    const at=(k,q,y)=>[px+q*sin(k*TAU/5+i),h+y,pz+q*cos(k*TAU/5+i)]
    for(let k=0;k<5;k++){
      const a=at(k,s,s*.55),d=at(k+1,s,s*.55),e=at(k,s*.62,s*1.12),f=at(k+1,s*.62,s*1.12),g=at(k+.5,s*.6,0)
      b.tri(a,d,f,k%2?c:shade(c,.93));b.tri(a,f,e,c);b.tri(e,f,top,shade(c,1.08));b.tri(g,d,a,shade(c,.78))
    }
  }
}
// A cloth over four corners that sags in the middle.
export function sheet(b,p,q,r,s,col,{sag=.18,n=4,stripe}={}){
  const at=(i,k)=>{
    const a=i/n,c=k/n,m=(j)=>(p[j]*(1-a)+q[j]*a)*(1-c)+(s[j]*(1-a)+r[j]*a)*c
    return [m(0),m(1)-sag*4*a*(1-a)*.5-sag*4*c*(1-c)*.5,m(2)]
  }
  for(let i=0;i<n;i++)for(let k=0;k<n;k++){const c=stripe&&i%2?stripe:col;b.tri(at(i,k),at(i+1,k),at(i+1,k+1),c);b.tri(at(i,k),at(i+1,k+1),at(i,k+1),shade(c,.95))}
}
// Corrugated tin on two edges, rust where it overlaps.
export function tin(b,x,z,w,d,front,back,seed=1){
  const n=round(w/.24)
  for(let i=0;i<n;i++){
    const l=x-w/2+i*w/n,r=l+w/n,m=(l+r)/2,c=[0x9aa09f,0x8b918f,0xa3805f,0x94999a,0x7d8482][floor(noise(i+seed*9)*5)]
    b.tri([l,front,z+d/2],[m,front+.05,z+d/2],[m,back+.05,z-d/2],c);b.tri([l,front,z+d/2],[m,back+.05,z-d/2],[l,back,z-d/2],c)
    b.tri([m,front+.05,z+d/2],[r,front,z+d/2],[r,back,z-d/2],shade(c,.88));b.tri([m,front+.05,z+d/2],[r,back,z-d/2],[m,back+.05,z-d/2],shade(c,.88))
  }
  for(const s of sides)b.beam(x-w/2,s>0?front-.03:back-.03,z+s*(d/2-.15),x+w/2,s>0?front-.03:back-.03,z+s*(d/2-.15),.035,bamboo)
}
export function umbrella(b,x,z,y=2.25,r=1.25,col=0xc8323c,col2=cream){
  b.beam(x,0,z,x,y+.5,z,.022,0xb9bdba)
  for(let i=0;i<8;i++){
    const at=(k,q,h)=>[x+q*sin(k*PI/4+.3),h,z+q*cos(k*PI/4+.3)],c=i%2?col:col2,p=at(i,r,y),q=at(i+1,r,y),m=at(i,r*.55,y+.3),n=at(i+1,r*.55,y+.3)
    b.tri(m,p,q,c);b.tri(m,q,n,c);b.tri([x,y+.46,z],m,n,shade(c,.95));b.tri(p,[p[0],y-.13,p[2]],[q[0],y-.13,q[2]],c);b.tri(p,[q[0],y-.13,q[2]],q,c)
    if(!b.distant)b.beam(x,y+.05,z,p[0],p[1],p[2],.007,0x8f9694)
  }
}

// The shared goods have no laundry. Everything in it is somebody's washed shirt,
// so nothing shines: piles on the shelves and a row of hangers under the lamp.
const linen=[0xeef0ee,0xc7d6e2,0xe4dccb,0x8fa9bf,0xb9bdb8,0x5c6f83,0xd9c7b2,0xa78f86,0xf2ead8,0x6f7f74]
function shirt(b,x,y,z,c){
  const quad=(p,q,r,s,col)=>{const at=([u,v])=>[x+u,y+v,z];b.tri(at(p),at(q),at(r),col);b.tri(at(p),at(r),at(s),col)}
  quad([-.2,-.68],[.2,-.68],[.21,-.06],[-.21,-.06],c);quad([-.21,-.06],[.21,-.06],[.07,0],[-.07,0],shade(c,.97))
  for(const s of sides){const [p,q,r,t]=[[.21*s,-.06],[.18*s,-.2],[.23*s,-.42],[.33*s,-.38]];if(s>0)quad(p,q,r,t,shade(c,.9));else quad(p,t,r,q,shade(c,.9))}
  b.box(x,y-.62,z+.004,.02,.56,.006,shade(c,.88),'plain');for(const s of sides)b.box(x+s*.035,y-.045,z+.006,.05,.045,.012,shade(c,.94),'plain');b.beam(x,y-.01,z,x,y+.07,z,.006,0x8f9694)
}
function laundry(b,w,r,p){
  const pile=(x,y,z,n,seed,yaw=0)=>{for(let k=0;k<n;k++)b.box(x+.02*noise(k+seed),y+k*.05,z,.31,.046,.28,pick(linen,noise(seed*5+k*2)*97),'plain',yaw)}
  for(let j=0;j<4;j++){b.box(0,p+.45+j*.5,-r+.24,w*.96,.035,.42,wood,'wood');spread(round(w/.44),w*.94,(q,i)=>pile(q,p+.485+j*.5,-r+.25,2+floor(noise(i*3+j*7)*5),i*4+j*9))}
  for(const s of sides)for(let j=0;j<3;j++){b.box(s*(w/2-.17),p+.86+j*.5,-r*.52,.32,.03,1.1,wood,'wood');for(let i=0;i<3;i++)pile(s*(w/2-.17),p+.89+j*.5,-r*.52+(i-1)*.35,2+floor(noise(i+j*5+s)*4),i*7+j*3+s+20)}
  b.beam(-w/2,p+2.36,-.42,w/2,p+2.36,-.42,.012,iron);spread(floor(w/.6),w*.92,(q,i)=>shirt(b,q,p+2.28,-.42-.07*(i%2),pick(linen,i*3+1)))
}
// ---- one small shop: a room between two piers. The shutter belongs to the
// running game, because it moves; here is only its box under the name board.
export function shop(b,{x,z,y=0,w,yaw=0,name,trade,board,recess=2.3,h=3.2,seed=1,plinth=.1,low=false}){
  b.with(x,y,z,yaw,()=>{
    const inner=w-.3
    for(const s of sides)b.box(s*(w/2-.075),0,-recess/2,.15,h,recess,cream)
    b.box(0,0,-recess/2,inner,plinth,recess,stone,'stone');b.box(0,2.42,-.04,w,h-2.42,.16,shade(cream,.93));if(!low)b.box(0,2.44,.07,inner,.16,.16,0x6f7674,'metal')
    b.block(0,0,-recess/2,w,2.4,recess)
    const sy=low?2.42:2.62;b.box(0,sy,.1,w-.06,.6,.08,shade(board,.7),'metal');b.sign(0,sy+.03,.145,w-.14,.54,name,board,0xfff3d6)
    if(b.distant)return
    b.room(0,plinth,-recess/2,inner,2.7,recess,2.4,.5);b.box(0,2.74,-recess/2,inner,.04,recess-.2,0xf3efe4)
    b.box(0,2.66,-recess*.45,inner*.6,.05,.09,0xf4fbff,'light')
    if(trade==='laundry'){laundry(b,inner,recess,plinth);return}
    goods[trade]?.(b,inner,recess,plinth)
    for(const s of sides)b.with(s*inner/2,0,-recess/2,-s*PI/2,()=>sidewall(b,trade,recess-.35,plinth,seed+s))
  })
}
// A bicycle wheel across z: a tyre and spokes one can look through.
function wheel(b,x,r,z){
  const n=14,at=(k,q)=>[x+q*sin(k*TAU/n),r+q*cos(k*TAU/n)],face=(p,q,o,c)=>{b.tri([...p,z+.012],[...q,z+.012],[...o,z+.012],c);b.tri([...q,z-.012],[...p,z-.012],[...o,z-.012],c)}
  for(let k=0;k<n;k++){face(at(k,r),at(k,r*.86),at(k+1,r*.86),0x22262a);face(at(k,r),at(k+1,r*.86),at(k+1,r),0x22262a);if(k%2)face(at(k-.08,r*.87),at(k+3.5,r*.08),at(k+.08,r*.87),0x9da3a0)}
}
// ---- clothes and other things on a flat cart, +v towards the customers -------
function rack(b,x,z,w,seed,winter){
  for(const s of sides)b.beam(x+s*w/2,.7,z,x+s*w/2,2.12,z,.022,bamboo)
  for(const y of [2.08,1.42])b.beam(x-w/2-.08,y,z,x+w/2+.08,y,z,.02,bamboo)
  for(const [j,y] of [2.05,1.4].entries())spread(round(w/.29),w-.1,(q,i)=>{
    const c=pick(cloths,i*5+j*3+seed),l=winter?.62:.5
    b.box(x+q,y-l,z+.05*(i%2),.235,l,.035,c,'plain');for(const s of sides)b.box(x+q+s*.135,y-.24,z+.05*(i%2),.075,winter?.34:.17,.03,shade(c,.9),'plain')
    b.box(x+q,y-.02,z+.05*(i%2),.1,.05,.02,0x9aa0a0,'metal')
  })
}
export function hawker(b,x,z,kind,seed,{yaw=0,cover=0}={}){
  b.with(x,0,z,yaw,()=>{
    const w=2,d=.98
    b.block(0,0,0,w,.95,d);b.box(0,.7,0,w,.06,d,wood,'wood');b.box(0,.74,d/2,w,.12,.03,pick(vivid,seed+3),'plain')
    for(const s of sides)for(const q of sides)b.box(s*(w/2-.12),0,q*(d/2-.12),.06,.7,.06,0x5a3c26,'wood')
    if(b.distant){b.box(0,.76,0,w,.3,d,pick(cloths,seed));return}
    for(const s of sides)for(const q of [-d/2-.02,d/2+.02])wheel(b,s*(w/2-.42),.33,q)
    b.box(0,.42,d/2-.02,w-.04,.3,.02,pick(vivid,seed),'plain')
    if(kind==='bangles'){
      b.box(0,.76,0,w-.06,.05,d-.06,0x7a1f3f,'plain')
      for(let i=0;i<7;i++)for(let k=0;k<3;k++){const px=(i-3)*.27,pz=(k-1)*.28,c=pick(vivid,i*3+k*5);if((i+k)%3)for(let m=0;m<4;m++)b.beam(px+m*.035-.06,.86,pz,px+m*.035-.045,.86,pz,.045,m%2?0xe2b24a:c);else{b.box(px,.81,pz,.2,.02,.2,0xf3ecdc,'plain');b.ball(px,.83,pz,.03,.02,.03,c)}}
      b.box(0,.8,-d/2+.06,w-.1,.95,.03,0x20242a,'plain');for(let i=0;i<9;i++)for(let k=0;k<3;k++)b.box((i-4)*.2,.95+k*.27,-d/2+.09,.07,.13,.02,pick([0xe2b24a,0xd9dee0,...vivid],i*2+k*3),'metal')
      b.box(.78,1.06,.2,.24,.34,.03,0xc9dedd,'glass')
    }else if(kind==='shoes'){
      for(let i=0;i<8;i++)for(let k=0;k<3;k++)for(const s of sides){const c=pick([0x2a2522,0x6d4128,0xe8e4da,0xa8323a,0x2f4f7d],i+k*2);b.box((i-3.5)*.24+s*.05,.77+.05*(2-k),(k-1)*.29,.08,.05,.24,c,'plain');b.box((i-3.5)*.24+s*.05,.8+.05*(2-k),(k-1)*.29-.06,.08,.06,.11,c,'plain')}
    }else{
      // Folded heaps in front, the best pieces on the rack behind.
      for(let i=0;i<6;i++)for(let k=0;k<2;k++){const n=2+floor(noise(seed+i*3+k)*4);for(let m=0;m<n;m++)b.box((i-2.5)*.32+.02*noise(m+i),.76+m*.055,(k-.3)*.36,.27,.052,.31,pick(cloths,i*3+k*7+m*2+seed),'plain',(noise(i+m*2)-.5)*.22)}
      rack(b,0,-d/2-.12,w,seed,kind==='winter')
    }
    b.sign(-w*.26,.44,d/2+.012,.8,.26,(['একদাম ','মাত্র ','যেটা নেন '][seed%3])+digits([150,200,100,250][seed%4])+'/-',pick([0xf4d34a,0xffffff,0xf08a2c],seed),0x9c1f24)
    if(cover===1)umbrella(b,.1,-.1,2.35,1.4,pick(vivid,seed),seed%2?cream:pick(vivid,seed+4))
    if(cover===2){for(const s of sides)for(const q of sides)b.beam(s*1.1,0,q*.8-.1,s*1.1,q>0?2.35:2.6,q*.8-.1,.024,bamboo);sheet(b,[-1.25,2.6,-1],[1.25,2.6,-1],[1.25,2.33,.86],[-1.25,2.33,.86],pick([0x2f6fae,0xd9762c,0x3a7d5a],seed),{sag:.12})}
    if(cover){b.beam(.5,2.24,.06,.5,2.02,.06,.004,iron);b.box(.5,1.9,.06,.09,.13,.09,0xfff2cf,'light')}
  })
}

function columns(b,list,z,h,col){for(const x of list){b.solid(x,0,z,.46,h,.46,col);b.box(x,0,z,.56,.5,.56,shade(maroon,.9),'tile')}}
// The house number of nobody: billboards of made-up shops.
const boards=[['শীতের মেলা\nশাল • সোয়েটার • কম্বল',0x1d4c7c,0xffe9a8],['৩ তলায় দর্জি বাড়ি',0x7a2038,0xffeecb],['নতুন ব্যাচ শুরু\nইংরেজি • আইইএলটিএস',0x14614c,0xfff6d8]]

export function rajlaxmi(b){
  const {left,right,front,arcade,back,recess,first,rise,floors,passage,shops,behind,signs,upper,lane,vans,vanV,yard,yardV}=market,{w,d}=plots.market
  const W=right-left,cx=(left+right)/2,top=first*2-.15+(floors-2)*rise,y2=first*2-.15,{from,to}=passage,pw=to-from,px=(from+to)/2
  land(b,0,-14,w+28,d+42,0x6a6251)
  b.box(0,-.115,0,w-.1,.11,d-.1,0xa7a196,'stone')
  // Paving of three kinds: the strip of the hawkers, the arcade, the lane.
  b.box((left+right)/2,-.02,14.1,W,.024,7.7,0x9c9184,'tile');b.box((lane.from+lane.to)/2+.1,-.02,0,lane.to-lane.from,.022,d-.2,0x77726a,'stone')
  b.box(cx,-.02,-12.1,W,.022,11.6,0x8d8579,'stone')
  // ---- the ground floor: two rows of shops back to back, with a passage
  b.box(cx,0,(front+arcade)/2,W,.12,arcade-front+.3,0xb8563f,'tile');b.floor(cx,.12,(front+arcade)/2,W,arcade-front+.3);b.box(px,0,(front+back)/2,pw,.12,front-back+.2,0xc6b79c,'tile');b.floor(px,.12,(front+back)/2,pw,front-back+.2)
  for(const [a,c] of [[left,from],[to,right]]){
    b.solid((a+c)/2,0,(front-recess+back+recess)/2,c-a,first,front-back-recess*2,0xcfc3a8)
    for(const [z,q] of [[front-recess/2,1],[back+recess/2,-1]])b.box((a+c)/2,3.2,z,c-a,first-3.2,recess,0xcfc3a8)
  }
  for(const [i,s] of shops.entries())shop(b,{x:s.x,z:front,w:s.w,name:signs[i],trade:trades[i],board:pick([0x8c2331,0x1f4f7c,0x1c6b52,0x7d3f86,0xb06a1e,0x2f3d6d],i*5+1),seed:i})
  for(const [i,s] of behind.entries())shop(b,{x:s.x,z:back,w:s.w,yaw:PI,name:['স্টক লট • পাইকারি','শাড়ি কুঞ্জ','সেলাই মেশিন ঘর','বোতাম • লেইস','টি-শার্ট ফ্যাক্টরি','থান কাপড়','কিডস কর্নার','লুঙ্গি • গামছা','প্যাকেট মেলা'][i],trade:pick(['cloth','cloth','thread','thread','cloth','cloth','toys','cloth','boxes'],i),board:pick([0x3f3a5c,0x8c4a1f,0x255e57,0x7a2a3a],i),seed:i+20})
  // ---- the stair in the passage and the gallery over the arcade
  const {stair,stairW,foot,run}=passage
  b.stairs(stair,.12,foot-run/2,stairW,first-.12,run,0xc9bfab)
  for(let i=0;i<6;i++)b.block(stair,0,foot-(i+.5)*run/6,stairW,max(.12,(first-.12)*i/6),run/6)
  for(let i=0;i<=8&&!b.distant;i++){const t=i/8;b.beam(stair+stairW/2,.12+(first-.12)*t,foot-run*t,stair+stairW/2,1.05+(first-.12)*t,foot-run*t,.02,iron)}
  b.beam(stair+stairW/2,1.05,foot,stair+stairW/2,first+.93,foot-run,.03,wood)
  const slab=(x0,x1,z0,z1)=>{b.box((x0+x1)/2,first-.28,(z0+z1)/2,x1-x0,.28,z1-z0,0xc9b99b,'stone');b.floor((x0+x1)/2,first,(z0+z1)/2,x1-x0,z1-z0)}
  slab(left,right,front-.02,arcade+.05);slab(stair+stairW/2+.08,to,-1.9,front);slab(from,stair+stairW/2+.09,-1.9,foot-run)
  // Railing round the hole of the stair and along the front.
  b.solid(stair+stairW/2+.1,first,(foot-run+front)/2,.08,.95,front-foot+run,iron,'metal');b.solid((from+stair+stairW/2)/2,first,front-.05,stair+stairW/2-from,.95,.08,iron,'metal')
  b.solid(px,first,-1.9,pw,3,.2,0xd8ccb2)
  b.box(cx,first+.98,arcade-.02,W,.07,.1,wood,'wood');b.block(cx,first,arcade,W,1.05,.12);b.box(cx,first,arcade,W,.12,.12,maroon)
  if(!b.distant)spread(round(W/.22),W,q=>b.box(cx+q,first+.1,arcade-.02,.022,.9,.022,iron,'metal'))
  for(const s of sides)b.solid(s>0?right-.1:left+.1,0,(front+arcade)/2,.2,y2,arcade-front,cream)
  for(const [a,c] of [[left,from],[to,right]])b.solid((a+c)/2,first,(front-recess-.1),c-a,y2-first,.3,0xcfc3a8)
  for(const [i,s] of shops.entries())shop(b,{x:s.x,z:front,y:first,w:s.w,name:upper[i],trade:pick(['cloth','perfume','cloth','cloth','cloth','boxes','cartons','perfume','cartons','cloth','cartons','toys','boxes'],i),board:pick([0x2f3d6d,0xa83a24,0x265f3f,0x6a2450,0x174f66],i*3),seed:i+40})
  columns(b,[left+.25,...shops.map(s=>s.x+s.w/2).filter(x=>x<from-1||x>to+1&&x<right-1),from-.1,to+.1,right-.25],arcade-.12,y2,cream)
  // ---- four floors above, closed, with rows of windows and old boards
  b.solid(cx,y2,(arcade+back)/2,W,top-y2,arcade-back,cream);b.solid(cx,first,(front-recess+back)/2-.1,W,y2-first,front-recess-back-.2,cream)
  for(let j=0;j<floors-2;j++){
    const y=y2+j*rise
    b.box(cx,y-.05,arcade+.12,W+.3,.42,.42,j%2?maroon:shade(maroon,1.12))
    spread(14,W-.6,(q,i)=>{
      // The board with the name takes the middle of the lowest row.
      if(j<1){if(Math.abs(cx+q-px)>14.6)pane(b,cx+q,y+.9,arcade+.02,2.3,1.35,0xd9cdb2,{hood:false});return}
      pane(b,cx+q,y+1,arcade+.02,2.5,1.65,0xd9cdb2,{hood:false})
      if(!b.distant&&noise(i*3+j)>.55){b.box(cx+q+.7,y+.52,arcade+.3,.78,.5,.3,0xd7dad6,'metal');b.beam(cx+q+1.1,y+.6,arcade+.1,cx+q+1.12,y-1.4,arcade+.06,.022,0xe4e0d2)}
    })
    // The back is for bathrooms, coolers and everything that hangs on a wall.
    b.with(cx,0,back,PI,()=>{
      b.box(0,y-.05,.05,W,.24,.18,shade(maroon,1.05))
      spread(13,W-1,(q,i)=>{
        const r=noise(i*5+j*3)
        if(r>.72)pane(b,q,y+1.7,.02,.75,.6,0xcdbf9f,{hood:false});else pane(b,q,y+1.02,.02,1.55,1.3,0xcdbf9f,{hood:r<.4,bars:r>.55})
        if(!b.distant&&r>.2&&r<.52)cooler(b,q+1.15,y+.4,.02)
      })
    })
  }
  b.with(cx,0,back,PI,()=>{
    spread(9,W-1.4,(q,i)=>pane(b,q,first+1.05,.02,i%3===1?.9:1.7,1.15,0xcdbf9f,{hood:i%3!==1,bars:true}))
    if(b.distant)return
    for(const [q,r,c] of [[-21,.06,0xd6cfbd],[-20.7,.045,0x9a6b4c],[-9.4,.06,0xd6cfbd],[2.2,.06,0xd6cfbd],[2.5,.045,0x9a6b4c],[13.2,.06,0xd6cfbd],[22.6,.06,0xd6cfbd]])b.beam(q,3.3,.13,q,top+.6,.13,r,c)
    // The chimney of a kitchen on the third floor, and the cables of a lift.
    b.box(7.6,first+3.2,.4,.62,top-first-2.4,.56,0x9aa3a2,'metal');b.box(7.6,first+2.7,.3,1.1,.6,.5,0x8a9392,'metal');for(let i=0;i<4;i++)b.box(7.6,first+5+i*3.1,.4,.7,.08,.64,0x7c8584,'metal')
    for(let i=0;i<4;i++)b.beam(-W/2+1,first+2.5-i*.08,.1+.02*i,W/2-2,first+2.7-i*.14,.12,.014,0x24282a)
  })
  for(const q of [-.5,-.17,.17,.5])b.box(cx+q*(W-.5),y2,arcade+.2,.6,top-y2+.9,.5,maroon,'tile')
  b.box(cx,top,(arcade+back)/2,W+.4,.9,arcade-back+.4,shade(cream,.94));b.solid(cx+8,top,0,6,3,6,cream)
  for(let i=0;i<4;i++)b.cyl(cx-14+i*2.1,top+.9,-2,.8,1.7,i%2?0x20262a:0x2c4f86,.8,12,'plain')
  b.box(px,y2+.36,arcade+.42,27,1.62,.3,0x12353d,'metal');b.sign(px,y2+.42,arcade+.59,8.8,1.46,'রাজলক্ষ্মী কমপ্লেক্স',0x12353d,0xffe08a);b.sign(px-8.9,y2+.62,arcade+.59,7.4,1.1,'RAJLAXMI COMPLEX',0x12353d,0xf5f1e2);b.sign(px+8.9,y2+.62,arcade+.59,7.4,1.1,'সেক্টর ৩  •  উত্তরা',0x12353d,0xf5f1e2)
  for(const [i,[text,bg,fg]] of boards.entries()){const x=[left+5,right-4.6,right-12.8][i],y=y2+rise*(i===2?2:1.05);b.box(x,y,arcade+.62,7.2,3,.16,bg,'metal');b.sign(x,y+.25,arcade+.72,6.8,2.4,text,bg,fg)}
  // Two plane trees the hawkers tie their ropes to.
  b.tree(-21.5,17,6.6);b.tree(8.3,17.1,5.2)
  overbridge(b)
  if(b.distant)return
  // Tubes in the arcade, wires, a notice of the weekly closed day.
  spread(9,W-4,q=>{b.box(cx+q,first-.36,(front+arcade)/2,1.2,.06,.12,0xf2f8ff,'light');b.box(cx+q,y2-.1,(front+arcade)/2,1.2,.06,.12,0xfff2d8,'light')})
  for(let i=0;i<5;i++)b.beam(left,y2-.25-i*.06,arcade+.18+.03*i,right+7,y2-.05-i*.12,arcade+.4,.012,0x1d2022)
  b.sign(from-.1,1.5,arcade+.13,.42,.72,'সাপ্তাহিক\nবন্ধ\nবুধবার',0xf6f0dd,0xa3252b);b.sign(px+.5,2.75,arcade-.55,2.4,.5,'পেছনের মার্কেট',0x1f5b4a,0xf6ecc9)
  // ---- hawkers on the strip and in the street behind
  for(const [i,[x,kind]] of vans.entries())hawker(b,x,vanV,kind,i*3+1,{yaw:PI,cover:i%2?2:1})
  for(const [i,[x,kind]] of yard.entries())hawker(b,x,yardV,kind,i*5+2,{cover:i%2?1:2})
  for(let i=0;i<5;i++)b.box(-26+i*11.3,0,-15,.7+.3*noise(i),.5+.2*noise(i+3),.6,0xa87d4c,'plain',i)
  // Low shops of the street behind, shut for years, and a wall of old posters.
  b.solid(cx,0,-17.4,W,2.9,.9,0xa79c86);spread(11,W,(q,i)=>{b.box(cx+q,0,-16.93,2.9,2.35,.06,pick([0x7d8c8a,0x6b7f86,0x8d8674,0x74807a],i),'metal');for(let k=0;k<6;k++)b.box(cx+q,.25+k*.36,-16.89,2.8,.03,.02,0x5b6664,'metal');if(i%3===1)b.sign(cx+q,.9,-16.88,1.1,.8,'ভর্তি চলছে',[0xf3e7c6,0xe9c9b0][i%2],0x2f3d6d)})
  for(const z of [-16.4,-7.6]){b.beam(left-.1,0,z,left-.1,4.4,z,.05,bamboo);b.block(left-.1,0,z,.14,2,.14)}
  b.with(left-.1,3.3,-12,PI/2,()=>{b.box(0,0,0,8.6,.9,.02,0xb23a35,'plain');b.sign(0,.06,.02,8.3,.78,'শীতের কাপড়  •  পাইকারি ও খুচরা',0xb23a35,0xfff0c8);b.sign(0,.06,-.02,8.3,.78,'আবার আসবেন',0xb23a35,0xfff0c8,PI)})
  b.tree(left+.8,-15.6,6.4)
  // ---- the lane: a kerb for the rickshaws and where they go
  const lx=(lane.from+lane.to)/2
  b.box(lane.rank-1.2,.004,8.6,.1,.008,17,0xf0e6c4,'plain')
  for(const s of sides)b.box(lx+s*2.95,0,12.6,.1,3.6,.1,iron,'metal')
  b.box(lx,2.9,12.6,6,.78,.08,0x0f6b57,'metal');b.sign(lx,2.94,12.66,5.8,.68,'মেট্রো স্টেশন উত্তরা উত্তর  •  রিকশা',0x0f6b57,0xffffff);b.sign(lx,2.94,12.54,5.8,.68,'RICKSHAWS TO THE METRO',0x0f6b57,0xffffff,PI)
  b.solid(lane.to+.1,0,-.6,.24,2.2,33.6,0x9d5b45,'brick');b.box(lane.to+.1,2.2,-.6,.34,.08,33.6,stone,'stone')
  for(let i=0;i<8;i++)b.box(lane.to+.1,0,-16.4+i*4.6,.36,2.34,.36,shade(0x9d5b45,.9),'brick')
  for(let i=0;i<4;i++)b.sign(lane.to-.03,.7,-11+i*6.4,1.5,.95,['ভর্তি চলছে','কোচিং\nক্লাস ৬–১০','মেস ভাড়া','শীতবস্ত্র দান'][i],[0xf3e7c6,0xe0e6ea,0xf0d98a,0xe9c9b0][i],[0x2f3d6d,0x9c1f24,0x23302f,0x7a2038][i],-PI/2)
  // Behind the market the lane goes on, as on the map.
  b.box(lx,-.06,-31,6.3,.05,26,0x77726a,'stone');for(let i=0;i<4;i++)b.tree(lx+(i%2?4.6:-4.9),-21-i*6.2,7+i%3)
  bin(b,20.1,16.9,0xc0682c);bin(b,-28.4,16.8)
  // A post for the buses, and what is always left lying in front of a market.
  const [sx,sz]=market.stop;b.box(sx-.9,0,sz+.4,.08,2.5,.08,0x9aa3a2,'metal');b.sign(sx-.9,1.9,sz+.45,.62,.58,'বাস\nথামিবে',0x1d4f9a,0xffffff);b.sign(sx-.9,1.9,sz+.35,.62,.58,'বাস\nথামিবে',0x1d4f9a,0xffffff,PI)
  for(let i=0;i<26;i++)b.box(left+noise(i)*W,.008,10.6+noise(i+50)*7,.12+.1*noise(i+9),.006,.1,pick([0xd8d2c0,0xb8b6a8,0x6fa0c0,0xc9a0a0],i),'plain',i)
}

// ---- Azampur ---------------------------------------------------------------
const greens=[0x4f8a3a,0x6fa346,0x3b6f30],wares={
  greens:[[0x5f9a40,0x4a7f34],[0xe9e5d4,0xf4f1e4],[0x8fb84e,0x7aa342],[0xcf3a2c,0xe0573a]],roots:[[0xb98a5a,0xa87a4c],[0xa8503a,0xc06a4c],[0xe07a2c,0xe8923c],[0xf0ead8,0xddd4bc]],
  fruit:[[0xe0862c,0xeb9c3a],[0xc8322c,0xb02a30],[0xe8c43a,0xd9b030],[0x7fae55,0x93bd62]],gourds:[[0x8fb35a,0x9cc068],[0x6b8f3f,0x7fa34a],[0xd98a3a,0xc97a2e],[0x4b2f55,0x5c3a66]],spice:[[0xb8321f,0xa32a1c],[0xe0a82c,0xd19a22],[0x8a6a3a,0x9a7a48],[0x3f3a2c,0x55503c]]
}
function stall(b,x,z,kind,seed,yaw=0){
  b.with(x,0,z,yaw,()=>{
    const w=4.1,d=1.9
    b.block(0,0,-.1,w,.6,d);b.box(0,0,-.1,w,.42,d,0x8d6f52,'brick');b.box(0,.42,-.1,w+.06,.05,d+.06,0xa98b62,'wood')
    if(b.distant)return
    if(kind==='fish'){
      b.box(0,.47,.1,w-.2,.05,1.3,0x9fb0b4,'metal')
      for(let i=0;i<4;i++){
        const px=(i-1.5)*.95
        b.cyl(px,.52,.32,.4,.12,0x8d9a9e,.44,16,'metal');b.cyl(px,.6,.32,.37,.02,0x5f7f86,.37,16,'glass')
        for(let k=0;k<5;k++){const a=k*1.3+i,fx=px+.18*sin(a),fz=.32+.17*cos(a),c=[0xaab4b4,0x7c8a8e,0xc3a79a,0x66757a][(i+k)%4];b.ball(fx,.6,fz,.05,.035,.15,c);b.tri([fx,.64,fz+.13],[fx-.05,.65,fz+.21],[fx+.05,.65,fz+.21],shade(c,.8))}
      }
      // The big knife that stands on the floor, a block, scales.
      b.box(-1.35,.52,-.55,.5,.1,.34,wood,'wood');b.tri([-1.35,.62,-.42],[-1.35,.98,-.5],[-1.35,.62,-.7],0xaab2b2);b.box(1.2,.52,-.5,.36,.12,.3,0xc5392e,'metal');b.box(1.2,.64,-.5,.3,.03,.28,0xcfd6d4,'metal')
    }else if(kind==='eggs'){
      for(let i=0;i<4;i++)for(let k=0;k<3+i%2;k++){b.box((i-1.5)*.9,.48+k*.075,.35,.62,.04,.62,0xb9a48a,'plain');if(k===2+i%2)for(let e=0;e<16;e++)b.ball((i-1.5)*.9-.22+.147*(e%4),.5+k*.075,.13+.147*floor(e/4),.045,.055,.045,i%2?0xd9a877:0xf2eadb)}
      for(const s of sides)b.box(s*1.3,.48,-.55,1,.55,.5,0x8b6b42,'wood')
    }else{
      const list=wares[kind]
      // The middle of the back is where the seller sits.
      for(const i of [0,1,2,3,4,7]){
        const px=(i%4-1.5)*.98,pz=i<4?.42:-.46,c=list[(i*3+seed)%4],deep=kind==='spice'
        b.cyl(px,.47,pz,.34,.17,0xb8894e,.42,16,'wood');if(deep)b.cyl(px,.6,pz,.38,.16,c[0],.06,16,'plain');else lumps(b,px,.6,pz,.35,kind==='gourds'?8:15,c,kind==='gourds'?.13:.075)
        if(kind==='greens'&&i%3===0)for(let k=0;k<4;k++)b.foliage(px+(k%2-.5)*.3,.78,pz+(floor(k/2)-.5)*.28,.24,.17,.24,greens[k%3],k+i)
      }
      if(kind==='fruit')for(let i=0;i<3;i++)for(let k=0;k<7;k++)b.beam((i-1)*1.1+.05*sin(k),1.75-k*.05,.86,(i-1)*1.1+.13*sin(k*2),1.62-k*.05,.9,.022,0xe5c23a)
    }
  })
}
function roofed(b,x,z,w,d,front,back,cover,seed){
  for(const s of sides)for(const q of sides){const h=q>0?front:back;b.beam(x+s*(w/2-.2),0,z+q*(d/2-.2),x+s*(w/2-.2),h,z+q*(d/2-.2),.045,bamboo);b.block(x+s*(w/2-.2),0,z+q*(d/2-.2),.14,2,.14)}
  if(cover==='tin')tin(b,x,z,w+.5,d+.5,front,back,seed)
  else sheet(b,[x-w/2-.2,back,z-d/2-.2],[x+w/2+.2,back,z-d/2-.2],[x+w/2+.2,front,z+d/2+.3],[x-w/2-.2,front,z+d/2+.3],pick([0x2f6fae,0xd9762c,0x3f8a63],seed),{sag:.22,stripe:pick([0x3a7cbc,0xe38a3f,0xe8e2d0],seed)})
  if(b.distant)return
  b.beam(x,front-.05,z+d/2-.3,x,front-.35,z+d/2-.3,.004,iron);b.box(x,front-.48,z+d/2-.3,.1,.14,.1,0xfff2cf,'light')
}
export function azampur(b){
  const {w,d}=plots.kitchen,{back,backV,front,frontV,field}=food
  land(b,4,-13,w+36,d+36,0x6c6a48,'grass')
  b.box(0,-.115,0,w-.1,.1,d-.1,0x82745f,'plain');b.box(-6.4,-.03,1.1,30.6,.022,3.2,0x75695b,'brick')
  // The cleared part: earth, broken floors, bricks in heaps.
  b.box(field.at[0],-.03,-.4,12.4,.028,20.4,0xa08a68,'plain')
  for(const [i,[x,kind]] of back.entries()){stall(b,x,backV,kind,i*3);roofed(b,x,backV-.05,4.5,3.4,2.75,2.35,i%3===1?'sheet':'tin',i)}
  for(const [i,[x,kind]] of front.entries()){stall(b,x,frontV,kind,i*3+1,PI);roofed(b,x,frontV+.1,4.5,3.1,2.85,2.6,i%2?'tin':'sheet',i+3)}
  // The rear wall, where shops were: marks of floors that are gone.
  b.solid(-6.6,0,-9.6,30,2.7,.3,0xbfb096);for(let i=0;i<7;i++){b.box(-19.5+i*4.3,0,-9.42,.35,2.7,.1,0xa24f3a,'brick');if(!b.distant){b.box(-17.4+i*4.3,.9,-9.43,2.6,.06,.05,0x8b7c64);b.sign(-17.4+i*4.3,1.5,-9.4,1.4,.5,['চাল','মসলা','মুরগি','ডিম','মাছ','সবজি','মুদি'][i],[0xb9ab90,0xb4a287][i%2],0x6d4a3a)}}
  b.block(-6.6,0,-7.5,30,.9,.5);for(let i=0;i<9;i++)b.box(-20+i*3.3,0,-7.5,1.1+noise(i),.35+.3*noise(i+4),.6,pick([0xa87d4c,0x8f6b42,0x5a7a5a],i),'plain',noise(i)*.6)
  b.solid(21.6,0,-.5,.3,1.3,20.6,0xb05b42,'brick')
  // Behind the walls trees and scrub, as on every piece of land that waits.
  for(const [x,z,h] of [[-24.6,-12.4,8.2],[-17,-14.6,9.4],[-9.6,-12.8,7.6],[-1.4,-15.2,9.8],[6.4,-13,7.4],[13.8,-14.4,8.8],[21.4,-13.2,7.8],[26.6,-6.4,8.6],[27.2,3.2,7.2]])b.tree(x,z,h)
  for(const [x,z,s,k] of [[12.2,-8.4,1.3,3],[19.6,-8.2,1.6,8],[18.9,7.9,1.1,5]])for(let i=0;i<34;i++){const a=i*2.4,r=s*Math.sqrt(i/34);b.box(x+r*sin(a),max(0,(s-r)*.42-.06),z+r*cos(a),.24,.075,.12,pick([0xb05b42,0x9c4a36,0xc6795c,0xa39a8a],i*k),'brick',a*3)}
  b.block(12.2,0,-8.4,2,.7,2);b.block(19.6,0,-8.2,2.6,.7,2.4);b.block(18.9,0,7.9,1.6,.7,1.6)
  for(const [x,z,l,yaw,h] of [[13.6,-9.6,5,0,1.1],[18.6,-9.6,4,0,.6],[9.4,-6.6,3.4,PI/2,.85]]){b.solid(x,0,z,l,h,.26,0xa8533d,'brick',yaw);if(!b.distant)for(let i=0;i<4;i++)b.box(x+(yaw?0:(i-1.5)*l/4),h,z+(yaw?(i-1.5)*l/4:0),yaw?.26:.5,.1+.22*noise(i+x),yaw?.5:.26,0xa8533d,'brick')}
  if(b.distant)return
  for(let i=0;i<22;i++){const back=i<14,x=back?-25+i*3.7:23.4+noise(i)*2.2,z=back?-11.6-noise(i+5)*2:-9+(i-14)*2.4;b.foliage(x,.55,z,1.1+.5*noise(i),.7+.4*noise(i+2),1,[0x5f8a45,0x7d9a4a,0x4f7a3c,0x93954f][i%4],i)}
  // Two bricks for a wicket.
  for(const q of [0,1,2])b.box(field.wicket[0]+(q-1)*.13,0,field.wicket[1],.1,.24+.24*(q<3),.24,0xb05b42,'brick')
  // Damp ground, with a little water left in the middle of it.
  for(const [x,z,s] of [[10.6,-3.4,1.2],[-1.6,1.6,.7],[14.8,8.6,.9]]){
    const n=20,rim=(k,q,y)=>{const a=k/n*TAU,r=s*q*(.92+.1*sin(a*2+x)+.07*sin(a*3+z)+.04*sin(a*5));return [x+r*1.5*sin(a),y,z+r*cos(a)]}
    for(const [q,y,c] of [[1.1,.004,0x84735a],[.86,.007,0x6f614c],[.62,.01,0x6a7070]])for(let k=0;k<n;k++)b.tri([x,y,z],rim(k,q,y),rim(k+1,q,y),c)
  }
  b.box(-3,2.33,9.22,5.44,.66,.03,0x8c2331,'plain');b.sign(-3,2.35,9.25,5.4,.62,'আজমপুর কাঁচাবাজার',0x8c2331,0xfff1cf);b.sign(-3,2.35,9.19,5.4,.62,'আজকের দর  •  আজকের মাল',0x8c2331,0xfff1cf,PI);for(const s of sides)b.beam(-3+s*2.6,0,9.2,-3+s*2.6,3,9.2,.045,bamboo)
  for(let i=0;i<9;i++)b.box(-20.6+i*3.7,.01,9.9+.5*noise(i),.3,.18+.14*noise(i),.34,pick([0xb8894e,0x2f7a52,0xc9b889],i),'plain',i)
  for(let i=0;i<34;i++)b.box(-21+noise(i)*30,.006,-.6+noise(i+60)*3.6,.1+.12*noise(i+7),.008,.08,pick([0x5f8a3f,0x7da24e,0xc9b27a,0xb8543a],i),'plain',i)
  lamp(b,7.8,8.8,4.2);bin(b,8.6,-1.8)
}
