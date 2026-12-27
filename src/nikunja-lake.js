// Nikunja 1: the end of the lake beside Lake Drive Road, just inside the north
// gate. A path along the bank, trees, benches, and a wooden deck over the water
// where people fish. The shore is the mapped one (nobody moves it: whoever
// stands on the bank stands where the game's land ends). That the area is a
// quiet one of low houses with lakes on three sides, two gates, guards and no
// hawkers is from the article in the notes; garden and deck are drawn for the
// game.
import {bench} from './neighborhood-kit.js'
import {chair,land,noise,palm,pane,shade,wall} from './uttara-houses.js'
import {bin,lamp,path} from './uttara-park.js'
import {lake,plots} from './uttara-plan.js'

const {PI,abs,cos,floor,max,min,sin}=Math,sides=[-1,1]
const wood=0x8a6440,plank=[0x9a7349,0x8a6540,0xa57d52,0x7d5b39],grass=0x7f9f52,stone=0xc3bba8,iron=0x35594f,leaf=[0x4f8a3f,0x6b9a45,0x3f7437,0x86a84c]
// Where the water begins at u, on this side of the lake.
export function shoreAt(u){
  const {shore}=lake
  if(u<=shore[1][0])return -4.6
  for(let i=2;i<shore.length;i++)if(u<=shore[i][0]){const [a,x]=shore[i-1],[c,y]=shore[i];return x+(y-x)*(u-a)/(c-a)}
  return shore.at(-1)[1]
}
export const overWater=(u,v)=>u>-19.6&&v<shoreAt(u)&&v>lake.far-.4+(u<-12?(-12-u)*.7:0)

function reeds(b,x,z,seed){
  for(let i=0;i<7;i++){const a=i*2.4+seed,r=.12+.05*i,h=1+.7*noise(seed+i),px=x+r*sin(a),pz=z+r*cos(a),lean=.3*(noise(seed+i*3)-.4);b.tri([px-.03,-.05,pz],[px+.03,-.05,pz],[px+lean,h,pz+lean*.4],leaf[i%4]);if(i%3===0){b.beam(px+lean,h-.1,pz+lean*.4,px+lean*1.1,h+.25,pz+lean*.44,.03,0xe9e2cf)}}
}
export function lakeEnd(b){
  const {w}=plots.lake,{far,deck,benches,trees,gate,lamps,ring,path:way,half}=lake,L=-w/2+.05,R=w/2-.05
  // The green strip between the road and the highway, all along the lake.
  land(b,44,-4,214,42,0x77805a,'grass')
  // Grass up to the stones of the bank, never over the water.
  b.box((L-19.6)/2,-.07,0,-19.6-L,.066,29.9,grass,'grass')
  // The verge between the plot and the pavement of the link road.
  b.box(L-2.9,-.072,-.4,5.8,.066,29,shade(grass,.96),'grass')
  // The lawn ends in steps along the slanting bank. They are short up close, and
  // a low kerb lies on them.
  const step=b.distant?1.2:.4
  for(let u=-19.6;u<R-.01;u+=step){const a=min(R,u+step),s=max(shoreAt(u),shoreAt(a))+.35;b.box((u+a)/2,-.07,(s+14.95)/2,a-u+.01,.064,14.95-s,grass,'grass')}
  for(let u=-19.6;u<R-.01;u+=1.2){
    const a=min(R,u+1.2),m=(u+a)/2,rise=shoreAt(a)-shoreAt(u)
    if(!b.distant)b.box(m,-.1,(shoreAt(u)+shoreAt(a))/2+.43,Math.hypot(a-u,rise)+.04,.15+.012*(floor(noise(u)*3)),.44,shade(0xaaa494,.92+.1*noise(u+5)),'stone',-Math.atan2(rise,a-u))
    // Stones laid on the slope, and a wall nobody sees that keeps feet dry.
    const p=[u,-.012,shoreAt(u)+.5],q=[a,-.012,shoreAt(a)+.5],r=[a,-.16,shoreAt(a)-.45],t=[u,-.16,shoreAt(u)-.45],c=[0xaaa494,0x9b9586,0xb6b0a0][floor(noise(u)*3)]
    b.tri(p,r,t,c);b.tri(p,q,r,shade(c,.94))
    const top=min(shoreAt(u),shoreAt(a)),low=far-.35+(m<-12?(-12-m)*.7:0)
    if(top>low)b.block(m,-.3,(top+low)/2,a-u+.02,.8,top-low)
  }
  b.box((-19.6+R)/2,-.07,(far-14.95)/2-.1,R+19.6,.066,14.95+far-.2,shade(grass,.9),'grass')
  path(b,[[L+.6,way[0][1]],...way.slice(1)],half,{col:0xa88f78,tex:'tile'});path(b,ring,.8,{col:0xb99a78,tex:'tile',y:.008})
  // ---- the deck
  const {head}=deck,hu=(head.u[0]+head.u[1])/2,hw=head.u[1]-head.u[0],hv=(head.v[0]+head.v[1])/2,hd=head.v[0]-head.v[1],sl=deck.from-deck.to
  b.floor(deck.u,deck.y,(deck.from+deck.to)/2,deck.w,sl+.1);b.floor(hu,deck.y,hv,hw,hd)
  for(let i=0;i<sl/.24;i++)b.box(deck.u,deck.y-.05,deck.from-.12-i*.24,deck.w,.05,.225,plank[i%4],'wood')
  for(let i=0;i<hw/.24;i++)b.box(head.u[0]+.12+i*.24,deck.y-.05,hv,.225,.05,hd,plank[(i*3+1)%4],'wood')
  b.box(deck.u,.02,deck.from+.28,deck.w,.15,.5,stone,'stone')
  for(const s of sides){
    b.box(deck.u+s*(deck.w/2-.12),deck.y-.24,(deck.from+deck.to)/2,.14,.19,sl,wood,'wood')
    for(let i=0;i<=5;i++){
      const z=deck.from-.4-i*(sl-.6)/5,x=deck.u+s*(deck.w/2-.07)
      b.beam(x,-.4,z,x,deck.y+.98,z,.055,wood);if(i<5)for(const y of [.5,.92])b.beam(x,deck.y+y,z,x,deck.y+y,z-(sl-.6)/5,.028,0xc9a773)
    }
    b.block(deck.u+s*(deck.w/2-.05),deck.y,(deck.from+deck.to)/2,.08,1,sl-.3)
  }
  for(let i=0;i<=4;i++)for(const v of head.v){const x=head.u[0]+.15+i*(hw-.3)/4;b.beam(x,-.5,v+(v<-3?.12:-.12),x,deck.y-.03,v+(v<-3?.12:-.12),.075,shade(wood,.8))}
  // The head has a rail on the land side only: the water side is for fishing.
  for(const [a,c] of [[head.u[0],deck.u-deck.w/2],[deck.u+deck.w/2,head.u[1]]]){for(const x of [a+.06,c-.06])b.beam(x,deck.y,head.v[0]-.06,x,deck.y+.98,head.v[0]-.06,.05,wood);b.beam(a,deck.y+.95,head.v[0]-.06,c,deck.y+.95,head.v[0]-.06,.03,0xc9a773);b.block((a+c)/2,deck.y,head.v[0]-.04,c-a,1,.08)}
  b.box(hu,deck.y,head.v[1]+.05,hw,.09,.1,wood,'wood')
  const [ox,oz,oy]=lake.old;b.with(ox-.04,deck.y,oz,PI+oy,()=>{b.solid(0,.4,0,1.5,.07,.45,0xa57d52,'wood');for(const s of sides)b.box(s*.6,0,0,.1,.4,.38,wood,'wood')})
  // ---- the far bank: enough green to forget whose back walls these are
  for(let i=0;i<9;i++)b.tree(-15+i*7+1.6*noise(i),far-2.9-1.2*noise(i+4),7.6+2.2*noise(i+9))
  if(b.distant){for(const [x,z,h] of trees)b.tree(x,z,h);return}
  for(let i=0;i<26;i++)b.foliage(-17+i*2.3,.7,far-1.6-noise(i+7)*.7,1.5,1+.3*noise(i),1.1,leaf[i%4],i)
  for(let i=0;i<24;i++)reeds(b,-16.8+i*2.45,far-.1-.3*noise(i),i)
  for(const [u,s] of [[-18.6,1],[-16.5,1],[9.7,1],[20.4,1],[31,1],[38.6,1]])for(let i=0;i<3;i++)reeds(b,u+i*.5,shoreAt(u)+.05,u+i)
  // Water lilies in the quiet corner.
  for(let i=0;i<22;i++){const u=-13+7*noise(i),v=shoreAt(u)-1.2-3.2*noise(i+30),r=.2+.13*noise(i+3);b.cyl(u,-.026,v,r,.012,i%3?0x4f8a4a:0x6fa04f,r,12,'plain');if(i%5===0)b.ball(u+.06,0,v,.09,.07,.09,0xe9a6c4)}
  for(const [x,z,h] of trees)b.tree(x,z,h)
  palm(b,-34.6,9.2,9);palm(b,17.6,11.05,7.6);palm(b,-22.2,-12.8,8.6)
  for(const [x,z,yaw] of benches){b.box(x,-.03,z,2.8,.036,1.3,0xbdb29a,'stone');bench(b,x,z,yaw)}
  for(const [x,z] of lamps)lamp(b,x,z,3.6)
  // A low rail where the path runs close to the water.
  for(let u=5.2;u<R-2;u+=2.4){const s=t=>max(shoreAt(t)+.32,shoreAt(t)+.32),z0=s(u),z1=s(u+2.4);b.beam(u,0,z0,u,.92,z0,.05,iron);for(const y of [.45,.88])b.beam(u,y,z0,u+2.4,y,z1,.024,iron);b.block(u+1.2,0,(z0+z1)/2,2.4,.9,.12)}
  // Beds round the big tree and along the path.
  for(let i=0;i<16;i++){const a=i/16*PI*2;b.box(-31+1.9*sin(a),0,2.8+1.9*cos(a),.7,.3,.2,i%2?stone:shade(stone,.9),'stone',a);if(i%2)b.foliage(-31+1.45*sin(a),.34,2.8+1.45*cos(a),.42,.32,.42,leaf[i%4],i)}
  for(let i=0;i<20;i++){const u=-39+i*.92;b.foliage(u,.3,14.35,.55,.34,.4,leaf[(i+1)%4],i);if(i%3===0)b.ball(u+.1,.6,14.3,.06,.05,.06,[0xe06a2c,0xd5447c,0xe9c23a][i%9/3|0])}
  bin(b,-14.8,14);bin(b,20,11.2+.35);bin(b,-28.2,11.2)
  b.box(-10.6,0,11.05,.08,1.3,.08,iron,'metal');b.box(-10.6,1.02,11.1,1.5,.62,.04,0x1f5b4a,'metal');b.sign(-10.6,1.05,11.13,1.42,.56,'লেকে ময়লা ফেলবেন না\nমাছেরা এখানে থাকে',0x1f5b4a,0xf6ecc9)
  // ---- the gate over the link road, thin posts beside the kerbs
  const [n,s]=gate.road,at=gate.v,mid=(n+s)/2,span=s-n+1.5
  for(const x of [n-.62,s+.62]){b.box(x,.1,at,.42,5.6,.42,0xb8563f,'brick');b.box(x,5.7,at,.6,.14,.6,stone,'stone')}
  b.box(mid,5,at,span,1.15,.4,0x1f4f5a);b.box(mid,6.15,at,span+.3,.1,.6,stone,'stone');b.box(mid,4.9,at,span,.1,.5,stone,'stone')
  for(const [yaw,text] of [[PI,'নিকুঞ্জ-১  •  আবাসিক এলাকা'],[0,'ধন্যবাদ  •  NIKUNJA-1']])b.sign(mid,5.12,at+(yaw?-.21:.21),span-1.2,.9,text,0x1f4f5a,0xffe9b0,yaw)
  // Its boom stands up: nobody has to stop for the camera.
  b.box(s+.72,.1,at+1.2,.3,.95,.3,0xd9a92f,'metal');for(let i=0;i<8;i++){const t=i*.5;b.beam(s+.66-t*.16,1+t*.98,at+1.2,s+.66-(t+.5)*.16,1+(t+.5)*.98,at+1.2,.045,i%2?0xf3efe2:0xb8322c)}
  // The guard's box, a chair in front of it, the book of visitors.
  const [bx,bz]=gate.box
  b.solid(bx,0,bz,1.9,2.4,1.9,0xe9e2cf);b.box(bx,2.4,bz,2.5,.14,2.5,0x9d4a35,'tile');pane(b,bx,1.05,bz+.95,1.2,1,0xc9bfa6,{hood:false});b.box(bx+.96,0,bz-.2,.05,2,.8,0x4d6a72,'metal');b.box(bx+.98,1.05,bz+.55,.05,.9,.6,0x24363c,'darkglass')
  b.sign(bx,2.06,bz+.98,1.6,.3,'নিরাপত্তা  •  SECURITY',0x1f4f5a,0xffffff);chair(b,lake.guard[0],lake.guard[1],0,0x9b2f35)
}
