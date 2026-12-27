// The west shore of the lake between Gulshan and Banani, off Road 19A: two
// houses, a gate between them, and the footpath on the water. The path is the
// mapped one (© OpenStreetMap contributors, ODbL); that there is a walkway on
// the Banani side with boards against sitting there at night and guards who
// send people home is from the articles in the notes of this task. Houses,
// gate, benches and planting are drawn for the game.
import {list,plate} from './gulshan-board.js'
import {lake,plots} from './gulshan-plan.js'
import {bench} from './neighborhood-kit.js'
import {chair,flat,gateLeaf,land,noise,shade,wall} from './uttara-houses.js'
import {bin,lamp,path} from './uttara-park.js'

const {PI,abs,cos,floor,round,sin}=Math,sides=[-1,1]
const stone=0xb9b2a4,grass=0x7c9a50,iron=0x3b4a45,leaf=[0x4f8a3f,0x6b9a45,0x3f7437,0x86a84c]
const homes=[
  {seed:4,floors:7,paint:0xe6ddcb,trim:0xf4efe2,accent:0x7d8f86,base:0xcfc5b1,style:'round',ground:'wall'},
  {seed:9,floors:6,paint:0xc9b49a,trim:0xeee3cc,accent:0x9a5b41,base:0xb8a68a,style:'brick',ground:'wall'}
]
function reeds(b,x,z,seed){
  for(let i=0;i<8;i++){const a=i*2.4+seed,r=.1+.06*i,h=.7+.6*noise(seed+i),px=x+r*sin(a),pz=z+r*cos(a),lean=.3*(noise(seed+i*3)-.4);b.tri([px-.03,-.1,pz],[px+.03,-.1,pz],[px+lean,h,pz+lean*.4],leaf[i%4]);b.tri([px,-.1,pz-.03],[px,-.1,pz+.03],[px+lean,h*.9,pz+lean],leaf[(i+1)%4])}
}
export function lakePath(b){
  const {w,d}=plots.lake,{houses,deep,alley,trees,lamps,benches,path:way,half,shore}=lake,[v0,v1]=deep,mid=(v0+v1)/2,D=v1-v0
  land(b,-6,-8,116,58,0x7f8a5c,'grass')
  b.box(0,-.112,0,w-.1,.1,d-.1,0x7f8f5a,'grass');b.box(0,-.07,mid+1.5,w-.2,.06,D+3,0xa99f8e,'tile')
  b.box(0,-.05,8.9,2*alley-.3,.05,26,0x9d9487,'stone')
  // Two apartment houses, with a face to the road and another to the water.
  for(const [i,[l,r]] of houses.entries()){
    const h=homes[i],x=(l+r)/2,ww=r-l
    flat(b,{...h,x,z:v1,w:ww,d:D/2});b.with(0,0,0,PI,()=>flat(b,{...h,seed:h.seed+3,x:-x,z:-v0,w:ww,d:D/2}))
    wall(b,l,r,-1.4,{h:1.5,paint:h.base,cap:0xf1ebda,plants:b.distant?0:7,seed:i+5})
  }
  // The alley: a gate that stands open, and the chair of the guard.
  for(const s of sides){b.solid(s*(alley-.25),0,19.2,.5,2.7,.5,0x9a5b41,'brick');b.box(s*(alley-.25),2.7,19.2,.6,.24,.6,0xffedc4,'light')}
  b.box(0,2.95,19.2,2*alley,.5,.14,0x24403c,'metal');plate(b,0,2.98,19.29,5.4,.44,'লেকপাড় • বনানী',0x24403c,0xffeec8)
  for(const s of sides)gateLeaf(b,s*(alley-.45),0,17.6,2.8,2.1,0x2d4a55,{open:s*PI/2});b.block(-alley+.45,0,17.6,.2,2.1,2.8);b.block(alley-.45,0,17.6,.2,2.1,2.8)
  // The footpath along the water, some metres longer than the plot.
  path(b,way,half,{col:0xb58f74,tex:'tile',y:.014});path(b,[[0,-1.6],[0,-10.6]],1.7,{col:0xa99f8e,tex:'stone',y:.01})
  // A low bank with a rail; nobody walks into the lake from here.
  for(let u=-w/2;u<13;u+=2){
    b.box(u+1,-.1,shore,2,.16+.02*(round(u)%2),.6,shade(stone,.92+.1*noise(u)),'stone');b.block(u+1,0,shore+.55,2,1,.2)
    if(b.distant)continue
    b.beam(u,0,shore+.55,u,.98,shore+.55,.03,iron);for(const y of [.5,.95])b.beam(u,y,shore+.55,u+2,y,shore+.55,.02,iron);if(floor(noise(u*3)*3))reeds(b,u+1,shore-.6,u+7)
  }
  for(const [u,v,h] of trees)b.tree(u,v,h)
  if(b.distant)return
  for(const [u,v] of benches)bench(b,u,v,PI)
  for(const [u,v] of lamps)lamp(b,u,v,3.5,0x2f4d46);bin(b,-4.6,-13.6);bin(b,5.4,-15.4,0xd9a23c)
  chair(b,lake.guard[0],lake.guard[1]+.05,0,0xb8402f)
  // What the society wants to be read. People read it sitting down.
  b.beam(-3.9,0,-8.2,-3.9,2.1,-8.2,.03,0x9aa19e);list(b,-3.9,1.3,-8.24,1.5,.8,['রাত ১০টার পর বসা নিষেধ','ময়লা ফেলবেন না','— সোসাইটি'],0xf3f0e2,0x24403c,PI)
  plate(b,1.9,1.2,-1.27,1.5,.42,'মশা নিধন • বুধবার',0xf2d23c,0x1c2527,PI)
  for(let i=0;i<16;i++){const u=-18.6+i*2.45;if(abs(u)<2)continue;b.foliage(u,.38,-2.35,.75,.55,.5,leaf[i%4],i);if(i%3===0)for(let k=0;k<5;k++)b.ball(u-.4+.2*k,.62+.2*noise(i+k),-2.66,.05,.05,.05,[0xd5447c,0xe9c23a,0xf4eee0][i%3===0?(i/3)%3:0])}
  for(let i=0;i<9;i++)b.foliage(-18+i*4.3,.14,-19.6+.6*noise(i),.9,.26,.5,leaf[(i+1)%4],i)
  // A row of bricks that has waited for a mason for two years.
  for(let j=0;j<3;j++)for(let i=0;i<6-j;i++)b.box(-3.05,.1*j,2+i*.27+j*.13,.22,.09,.24,shade(0xa8553c,.9+.2*noise(i+j*4)),'plain')
}
