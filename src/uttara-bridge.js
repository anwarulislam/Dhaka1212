// The foot overbridge at Rajlaxmi. The map has one, a deck of 39 metres with a
// stair on either pavement, 18 metres further north. In the game the highway is
// wider than the real one and a house stands where the western stair would come
// down, so here that stair rises in front of the market and the deck is longer.
// Nothing touches a carriageway: one pier stands on the median, and the eastern
// stair comes down behind the pavement of Sector 4. How it looks is invented.
//
// Numbers are metres of the market's plot: u to the north, v to the east. Most
// of the bridge lies outside that plot, so the running place tells the game how
// high one stands (`bridgeHeight`) and where the railings are (`bridgeSolid`).
import {land,noise,shade} from './uttara-houses.js'

const {PI,abs,atan,floor,hypot,max,min,round,sign}=Math,sides=[-1,1]
export const bridge={
  at:27.7,w:2.4,deck:5.6,from:15.95,to:76.85,
  // `foot` is where the lowest step begins, the top is the edge of the deck.
  west:{v:16.9,w:1.9,foot:15.5,floor:0},east:{v:75.95,w:1.8,foot:39.9,floor:.13},
  posts:[[28.35,16.95,.2],[21.6,16.9,.13],[27.7,47.7,.42],[29.6,75.95,.18],[34.4,75.95,.13]],
  paving:[29,74.9,41.8,78],
  // Somebody spreads a sheet on the deck wherever two people can still pass.
  mats:[[28.4,29.4,'covers'],[28.4,58.6,'toys']],
  way:[[13,16.9],[15.6,16.9],[26.7,16.9],[27.55,18],[27.55,74.8],[28.8,75.95],[39.8,75.95],[41.5,76]]
}
// Between the two carriageways lie 13 metres. The city puts houses on every
// free frontage, here as well, and the two sides of Uttara would not see each
// other. So in front of the market this strip is kept for a green island with a
// fence. (In reality the lanes of the bus corridor that was given up in October
// 2026 run there; without buses they would only look like another empty road.)
export const island={from:-48.5,to:50.6,west:u=>43.56-.0088*u,east:u=>51.24+.0125*u}
// Ground no house, pole or tree of the city may take: this island, and the place
// where the eastern stair comes down. Houses ask with their size, footprints of
// whole blocks with a larger one, and those stay where the map has them.
const kept=[[-34,43.4,45,51.6],[26.4,74.9,42,78.4]]
export const bridgeGround=(u,v,r=0)=>{r=min(r,8.5);return kept.some(([a,b,c,d])=>u>a-r&&u<c+r&&v>b-r&&v<d+r)}
const flights=[bridge.west,bridge.east],{at,w,deck}=bridge
const edge=q=>at+sign(q.foot-at)*w/2,rising=(q,u)=>(u-q.foot)/(edge(q)-q.foot)
const over=(u,v,r=0)=>abs(u-at)<=w/2+r&&v>=bridge.from-r&&v<=bridge.to+r
// Two of the piers hold a stair and end under it, the others end under the deck.
const tops=bridge.posts.map(([u],i)=>deck*(i===1||i===4?rising(flights[i===1?0:1],u):1)-(i===1||i===4?.2:.62))
// How high one stands at a point of the bridge, coming from the height `before`.
export function bridgeHeight(u,v,before=0){
  if(over(u,v,.04))return before>deck-1.3?deck:undefined
  for(const q of flights){
    const t=rising(q,u);if(t<0||t>1||abs(v-q.v)>q.w/2+.04)continue
    const y=deck*t
    return y>q.floor+.02&&abs(y-before)<.8?y:y<=2.1&&before<.8?q.floor||undefined:undefined
  }
  const [a,b,c,d]=bridge.paving
  return u>=a&&u<=c&&v>=b&&v<=d&&before<.8?.13:undefined
}
// Railings, piers, and the lower steps for whoever comes from below.
export function bridgeSolid(u,v,before=0){
  if(before<2&&u>island.from&&u<island.to&&v>island.west(u)-.2&&v<island.east(u)+.2)return true
  for(let i=0;i<tops.length;i++){const [x,z,r]=bridge.posts[i];if(before<tops[i]-.3&&hypot(u-x,v-z)<r+.2)return true}
  if(over(u,v,.35)&&before>deck-1.3){
    const q=u<at?bridge.west:bridge.east,open=abs(v-q.v)<q.w/2-.2
    return abs(u-at)>w/2-.22&&!open||v<bridge.from+.22||v>bridge.to-.22||bridge.mats.some(([x,z])=>abs(u-x)<.36&&abs(v-z)<.9)
  }
  for(const q of flights){
    const t=rising(q,u),d=abs(v-q.v);if(t<0||t>1||d>q.w/2+.3)continue
    const y=deck*t
    if(abs(y-before)<.8)return d>q.w/2-.22&&y>.5
    return y>.5&&y<2.05
  }
  return false
}
// For wheels on the ground: the piers, and the steps as far as a head reaches.
// The island in the middle is no road anyway.
export function bridgeWheels(u,v){
  for(const [x,z,r] of bridge.posts)if(abs(u-x)<1&&abs(v-z)<1&&hypot(u-x,v-z)<r+.1)return true
  for(const q of flights){const t=rising(q,u);if(t>0&&t<1&&deck*t<2.05&&abs(v-q.v)<q.w/2)return true}
  return false
}
// The same without a past, for people who only ever follow the way.
export function bridgeLevel(u,v){
  if(over(u,v))return deck
  for(const q of flights){const t=rising(q,u);if(t>=0&&t<=1&&abs(v-q.v)<=q.w/2)return max(q.floor,deck*t)}
  return v>40?.13:0
}

const steel=0x2f6f86,concrete=0x928d82,worn=0x86817a
function flight(b,q){
  const top=edge(q),run=top-q.foot,way=sign(run),n=33,at=t=>q.foot+run*t
  if(b.distant){
    const [l,r]=[q.v-q.w/2,q.v+q.w/2],p=[[q.foot,.1,l],[q.foot,.1,r],[top,deck,r],[top,deck,l]]
    for(const f of [p,[...p].reverse()]){b.tri(f[0],f[1],f[2],concrete);b.tri(f[0],f[2],f[3],concrete)}
  }else for(let i=0;i<n;i++)b.box(at((i+.5)/n),deck*(i+1)/n-.13,q.v,abs(run)/n+.05,.13,q.w-.1,i%2?concrete:worn,'stone')
  for(const s of sides){
    const z=q.v+s*(q.w/2-.04),y=(t,h)=>deck*t+h
    b.beam(q.foot,y(0,-.02),z,top,y(1,-.14),z,.09,steel);b.beam(q.foot,y(0,1.05),z,top,y(1,1.05),z,.035,steel)
    if(b.distant)continue
    b.beam(q.foot,y(0,.55),z,top,y(1,.55),z,.022,steel);for(let i=0;i<=9;i++)b.beam(at(i/9),y(i/9,0),z,at(i/9),y(i/9,1.05),z,.026,steel)
  }
  return way
}
function green(b){
  const {from,to,west,east}=island,n=10,step=(to-from)/n,grass=0x5f7d3f
  land(b,(from+to)/2,47.4,to-from+1,9.4,0x77805a,'grass')
  for(let i=0;i<n;i++){const u=from+(i+.5)*step,a=west(u),c=east(u);b.box(u,.08,(a+c)/2,step+.02,.12,c-a,grass,'grass')}
  const mid=(from+to)/2
  for(const [f,s] of [[west,1],[east,-1]]){
    const k=(f(to)-f(from))/(to-from),yaw=-atan(k),v=f(mid)
    b.box(mid,.05,v,to-from,.24,.2,0xb9b3a5,'stone',yaw)
    for(const y of [.62,1.12])b.box(mid,y,v+s*.18,to-from,.045,.045,0x2f6f4f,'metal',yaw)
    if(!b.distant)for(let i=0;i<=44;i++){const u=from+(to-from)*i/44;b.box(u,.2,f(u)+s*.18,.06,.98,.06,0x2f6f4f,'metal')}
  }
  for(const [u,h] of [[-43,6.2],[-31,5.4],[-19,6.6],[-7,5.6],[5,6.4],[16,5.2],[40,5.6]])b.tree(u,47.4+noise(u)*.8,h)
  if(!b.distant)for(let i=0;i<40;i++){const u=from+1.4+i*2.45;if(abs(u-at)>2.2)b.foliage(u,.52,47.4+(i%2?1.9:-1.9)+noise(i)*.4,1.5,.75,1,[0x5f8a45,0x7d9a4a,0x4f7a3c,0xb05a72][i%4],i)}
}
const goods=[0xc8323c,0x1f6fb4,0xeab22c,0x1d8a5a,0xe8e4da,0x20262a,0xc63f84,0x8fb0c4]
export function overbridge(b){
  const {from,to,posts,paving,mats,west,east}=bridge,long=to-from,mid=(from+to)/2
  b.box(at,deck-.16,mid,w,.16,long,concrete,'stone')
  // Two girders carry it, painted blue as most of them are.
  for(const s of sides)b.box(at+s*(w/2-.14),deck-.62,mid,.2,.5,long,steel,'metal')
  for(const s of sides){
    // The railing leaves a gap where the stair arrives.
    const q=s<0?west:east,x=at+s*(w/2-.05),[a,c]=s<0?[q.v+q.w/2,to]:[from,q.v-q.w/2],run=c-a,m=(a+c)/2
    b.box(x,deck+1.08,m,.07,.06,run,steel,'metal');b.box(x,deck+.14,m,.05,.05,run,steel,'metal');b.box(x,deck+.62,m,.04,.04,run,steel,'metal')
    if(b.distant)continue
    const n=round(run/2);for(let i=0;i<=n;i++)b.box(x,deck,a+run*i/n,.07,1.12,.07,steel,'metal')
    const k=round(run/.24);for(let i=0;i<k;i++)b.box(x,deck+.16,a+run*(i+.5)/k,.018,.92,.018,shade(steel,1.12),'metal')
  }
  for(const z of [from,to]){b.box(at,deck+1.08,z,w,.06,.07,steel,'metal');b.box(at,deck+.55,z,w,.05,.05,steel,'metal');if(!b.distant)for(let i=0;i<9;i++)b.box(at+(i/8-.5)*(w-.1),deck,z,.03,1.1,.03,steel,'metal')}
  flight(b,west);flight(b,east)
  // Columns with a head under the girders. The two thin ones hold the stairs.
  for(const [i,[x,z,r]] of posts.entries()){
    const stair=i===1||i===4,h=tops[i]
    b.cyl(x,-.1,z,r,h+.1,concrete,r*.94,stair?10:16,'plaster')
    if(stair)continue
    b.box(at+(x-at)*.4,h-.4,z,w-.2,.42,r*2.2,concrete,'plaster')
    if(i===2){b.cyl(x,-.1,z,.95,.55,shade(concrete,.92),.8,16,'plaster');for(let k=0;k<6;k++)b.cyl(x,.5+k*.22,z,r*1.03,.22,k%2?0x1d1f20:0xe6b32c,r*1.03,16,'plain')}
  }
  // What the drivers read from below, one board for each direction.
  for(const [z,l,s,text,col] of [[31,15,-1,'আজমপুর  •  হাউজ বিল্ডিং  •  টঙ্গী',0x14614c],[63.4,14,1,'বিমানবন্দর  •  কুড়িল  •  মহাখালী',0x14614c],[63.4,14,-1,'রাস্তা পার হতে ফুটওভার ব্রিজ ব্যবহার করুন',0x9c2a26],[31,15,1,'রাস্তা পার হতে ফুটওভার ব্রিজ ব্যবহার করুন',0x9c2a26]]){
    b.box(at+s*(w/2+.02),deck-.72,z,.08,1.34,l,col,'metal');b.sign(at+s*(w/2+.07),deck-.62,z,l-.4,1.12,text,col,0xffffff,s*PI/2)
  }
  green(b)
  land(b,36,81,20,12,0x8b8170);{const [a,c,d,e]=paving;b.box((a+d)/2,.03,(c+e)/2,d-a,.1,e-c,0x8f897d,'stone')}
  if(b.distant)return
  for(const [x,z,kind] of mats){
    b.box(x,deck+.004,z,.66,.012,1.6,kind==='toys'?0x2f6fae:0x7a2038,'plain')
    for(let i=0;i<9;i++)for(let k=0;k<3;k++){
      const c=goods[floor(noise(i*3+k*7+z)*goods.length)],px=x+(k-1)*.2,pz=z+(i-4)*.165
      if(kind==='covers')b.box(px,deck+.016,pz,.15,.014+.02*noise(i+k),.085,c,'plain',.1*(noise(i*k)-.5));else b.ball(px,deck+.05,pz,.045,.04+.03*noise(i+k),.045,c)
    }
  }
  // Old posters on the first column, and two lamps on the deck.
  b.sign(posts[0][0]-.215,1.2,posts[0][1],.36,.5,'টু-লেট',0xf3f0e2,0xb52f2a,-PI/2)
  for(const z of lamps){b.box(at+w/2-.05,deck,z,.06,3,.06,steel,'metal');b.box(at+w/2-.3,deck+2.95,z,.55,.05,.16,0xdfe6e4,'metal');b.box(at+w/2-.34,deck+2.92,z,.42,.03,.12,0xfff3d8,'light')}
}
export const lamps=[22.5,38,56,71.5]
