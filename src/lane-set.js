import {cream,brick,red,green,wood,steel,ink,sides,glass,lamp,brass} from './neighborhood-kit.js'
import {plantedPot,shade} from './old-dhaka-craft.js'
import {pot,sofa,teaTray} from './home-fittings.js'
import {sign,strand} from './moholla-places.js'

// The working corners of Lane 12, and one evening's wedding. Yard-local
// metres; every block here is also a collision block for the player.
const half=Math.PI/2,teal=0x277578,marigold=0xf4a536,rose=0xc03954,ivory=0xf6efdc,leaf=0x4d7a3a,iron=0x354347,silver=0xb9bfbd
const bunch=(b,x,y,z,col,n=7,r=.15)=>{
  for(let i=0;i<n;i++){
    const a=i*2.4,k=r*Math.sqrt((i+.5)/n)
    b.ball(x+Math.sin(a)*k,y+.05*(i%3),z+Math.cos(a)*k,.062,.055,.062,Array.isArray(col)?col[i%col.length]:col)
  }
}
const garland=(b,x,y,z,length,col=marigold)=>{
  const n=Math.round(length/.115)
  for(let i=0;i<n;i++)b.ball(x+.008*Math.sin(i*2),y-.115*i,z,.056,.055,.056,i%5===4?ivory:col)
}
function flowers(b,w){
  // Behind the counter is local -Z. The stall faces the central path.
  b.solid(0,0,0,2.45,.74,.62,wood,'wood')
  b.box(0,.74,0,2.55,.055,.72,green,'plain')
  for(const s of sides)b.solid(s*1.2,0,-1.52,.075,2.5,.075,iron,'metal')
  for(const s of sides)b.solid(s*1.2,0,.42,.06,2.36,.06,iron,'metal')
  shade(b,0,2.62,-1.55,2.62,2.15,green,true)
  b.box(0,1.95,-1.55,2.4,1.1,.05,0x31574a,'wood')
  const colors=[marigold,rose,ivory,[0xe88fa8,rose],[marigold,ivory],0xd9692f]
  for(let i=0;i<5;i++){
    const x=(i-2)*.47
    b.cyl(x,.795,-.02,.135,.19,steel,.17,10,'metal')
    for(let k=0;k<3;k++)b.box(x+.06*Math.cos(k*2.1),.95,-.02+.06*Math.sin(k*2.1),.016,.24,.016,leaf,'plain')
    bunch(b,x,1.14,-.02,colors[i],9,.17)
  }
  for(let i=0;i<4;i++){
    const x=(i-1.5)*.62
    b.cyl(x,0,.62,.16,.3,[steel,0x39648a][i%2],.2,10,'metal')
    bunch(b,x,.42,.62,colors[(i+2)%6],11,.2)
  }
  for(let i=0;i<7;i++)garland(b,(i-3)*.33,1.98,.4,.45+.16*(i%3),[marigold,ivory,rose][i%3])
  const named=!!w.ending
  sign(b,0,2.2,.66,2.5,.36,named?'জুঁই-রাতুল ফুল ঘর  •  FLOWERS':'জুঁই ফুল ঘর  •  JUI’S FLOWERS',named?red:green)
}
function printing(b,w){
  b.solid(0,0,0,2.3,.8,.6,0x5d3b28,'wood')
  b.box(0,.8,0,2.4,.05,.7,0x8a6a4b,'wood')
  // A small treadle platen: bed, platen, flywheel and ink disc.
  b.box(-.45,.85,-.02,.5,.12,.4,ink,'metal')
  b.box(-.45,.97,-.14,.44,.42,.07,steel,'metal')
  b.with(-.45,1.02,.06,0,()=>b.box(0,0,0,.4,.36,.045,silver,'metal'))
  b.with(-.8,1.12,-.05,half,()=>{
    for(let i=0;i<14;i++){
      const a=i*Math.PI/7
      b.beam(Math.cos(a)*.24,Math.sin(a)*.24,0,Math.cos(a+.449)*.24,Math.sin(a+.449)*.24,0,.022,0x8c2c22)
    }
    for(let i=0;i<4;i++)b.beam(0,0,0,Math.cos(i*half)*.24,Math.sin(i*half)*.24,0,.012,0x8c2c22)
  })
  b.cyl(-.45,1.42,-.1,.15,.018,0x17171a,.15,16,'metal')
  b.beam(-.18,.9,.02,.05,1.42,.1,.016,steel)
  for(let j=0;j<4;j++)b.box(.38,.85+.045*j,.02,.36+.02*(j%2),.04,.26,[ivory,cream][j%2],'plain')
  for(let j=0;j<3;j++)b.box(.84,.85+.05*j,.03,.3,.045,.22,j===2&&w.cards==='printed'?red:ivory,'plain')
  // Type cases and a line of drying cards.
  b.solid(0,0,-1.5,2.35,1.9,.22,wood,'wood')
  for(let j=0;j<5;j++)for(let i=0;i<4;i++){
    b.box((i-1.5)*.56,.36+.29*j,-1.38,.5,.22,.02,0x9c7348,'wood')
    b.box((i-1.5)*.56,.45+.29*j,-1.36,.09,.03,.02,brass,'metal')
  }
  for(const s of sides){b.solid(s*1.13,0,.33,.06,2.3,.06,iron,'metal');b.box(s*1.13,0,-1.38,.06,2.6,.06,iron,'metal')}
  b.box(0,2.52,-.6,2.55,.06,2.2,0x5d6f73,'metal')
  b.beam(-1.1,1.95,-.05,1.1,1.95,-.05,.007,iron)
  for(let i=0;i<5;i++)b.sign((i-2)*.42,1.6,-.045,.24,.33,w.cards==='printed'||w.ending&&i%2?'শুভ\nবিবাহ':['লিফলেট','শুভ\nবিবাহ','রসিদ','মেমো','নোটিশ'][i],i%2?0xfbf1d8:0xf6e6c4,0xa3182b)
  sign(b,0,2.12,.5,2.36,.36,w.ending&&w.cards==='printed'?'হাসিব প্রেস  •  এক রাতে বিয়ের কার্ড':'হাসিব প্রেস  •  HASIB PRESS',0x2c4275)
}
function fires(b,w){
  // Three aluminium degs on a brick trench. Local X follows the trench.
  b.solid(0,0,0,2.75,.36,.84,brick,'brick')
  for(let i=0;i<3;i++){
    const x=(i-1)*.88
    b.box(x,.1,.43,.42,.2,.02,0x2a1a12,'plain')
    b.box(x,.115,.436,.34,.09,.02,0xff8a35,'light');b.box(x,.205,.436,.2,.05,.02,0xffc36b,'light')
    b.cyl(x,.36,0,.29,.42,silver,.4,16,'metal')
    b.cyl(x,.78,0,.4,.05,silver,.29,16,'metal')
    b.cyl(x,.83,0,.31,.05,i===1?0xc78f3c:silver,.31,16,i===1?'plain':'metal')
    if(i===1)for(let k=0;k<9;k++)b.ball(x+.2*Math.sin(k*2.4)*Math.sqrt(k/9),.88,.2*Math.cos(k*2.4)*Math.sqrt(k/9),.045,.03,.035,k%3?0xf0d493:0x8d4a22)
  }
  b.beam(.55,.86,0,.95,1.5,.12,.016,wood)
  for(let i=0;i<5;i++)b.box(-1.62+.05*(i%2),.03+.07*Math.floor(i/2),-.25+.16*(i%3),.5,.065,.07,0x6a4a30,'wood',.4*i)
  for(let i=0;i<2;i++){b.cyl(1.62,0,-.3+.6*i,.17,.34,0xb9a27a,.19,9,'plain');b.cyl(1.62,.34,-.3+.6*i,.15,.03,[0x9c3b52,0xe5c58c][i],.15,9)}
  const named=w.ending&&w.food!=='none'
  sign(b,0,.42,-.95,2.2,.36,named?'মুনীর বাবুর্চি  •  বিয়ের রান্না':'মুনীরের তেহারি  •  TEHARI',red,Math.PI)
  for(const s of sides)b.box(s*.95,0,-.95,.05,.42,.05,iron,'metal')
}
function sewing(b){
  b.solid(0,.7,0,1.55,.06,.6,wood,'wood')
  for(const x of sides)b.box(x*.68,0,0,.05,.7,.5,iron,'metal')
  b.block(0,0,0,1.55,.76,.6)
  b.box(.25,.76,.02,.42,.06,.17,0x15181a,'metal');b.box(.4,.82,.02,.08,.2,.1,0x15181a,'metal')
  b.box(.24,.98,.02,.4,.075,.1,0x15181a,'metal');b.box(.07,.84,.02,.045,.16,.06,silver,'metal')
  b.cyl(.5,.93,.02,.045,.1,brass,.045,10,'metal')
  b.box(-.3,.765,.03,.62,.022,.42,teal,'plain');b.box(-.1,.79,.05,.42,.016,.3,0xa3122a,'plain')
  for(let i=0;i<5;i++)b.box(-.24+.1*i,.808,.05,.02,.006,.28,0xeab96b,'metal')
  b.solid(0,0,-1.42,1.7,1.72,.28,0x7c5a3c,'wood')
  const cloth=[red,teal,0xe1b171,0x51467c,0x2e5069,0xb16a28,ivory]
  for(let j=0;j<3;j++)for(let i=0;i<6;i++)b.box((i-2.5)*.26,.32+.47*j,-1.33,.21,.3+.06*((i+j)%2),.24,cloth[(i*2+j)%7],'plain')
  sign(b,0,1.84,-1.25,1.72,.33,'মিতা টেইলার্স  •  MITA',teal)
}
function adda(b){
  b.cyl(0,0,0,.05,.46,iron);b.cyl(0,.46,0,.36,.05,wood,.36,14,'wood')
  b.block(0,0,0,.62,.5,.62)
  teaTray(b,0,.51,0)
}
function board(b,w){
  // Card and photographs are separate textured planes on this frame.
  for(const s of sides)b.solid(s*.98,0,0,.08,2.35,.08,wood,'wood')
  b.box(0,.72,-.02,1.96,1.45,.06,0x74512f,'wood')
  b.box(0,.78,.02,1.82,1.33,.02,0x3f6a55,'plain')
  b.box(0,2.2,.02,2.3,.09,.36,red,'metal')
  sign(b,0,1.98,.06,1.86,.2,w.ending?'১২ নম্বর গলির স্মৃতি':'গলির খবর  •  LANE 12 BOARD',teal)
  if(w.ending)for(const s of sides)garland(b,s*.98,2.1,.09,1.1)
}
function house(b,lit){
  b.solid(0,0,0,4.25,5.9,2.4,0xc9a079,'plaster')
  b.box(0,5.9,0,4.4,.24,2.6,brick,'brick')
  for(let i=0;i<9;i++)b.box((i-4)*.5,6.14,1.16,.12,.42,.12,brick,'brick')
  b.box(0,0,1.32,1.7,.16,.5,cream,'stone')
  b.arch(0,.12,1.2,1.42,2.5,.14,.16,0x7d3a27)
  b.box(0,.14,1.2,1.12,2.12,.06,0x2d6a5e,'wood')
  for(const s of sides)b.box(s*.27,.3,1.24,.4,.78,.03,0x23554b,'wood')
  for(const s of sides)b.box(s*.27,1.24,1.24,.4,.78,.03,0x23554b,'wood')
  b.ball(.42,1.12,1.27,.035,.035,.03,brass)
  b.box(.92,1.36,1.22,.11,.17,.04,brass,'metal')
  b.sign(0,2.72,1.24,1.1,.36,'১২/এ',0x1c4f77,cream)
  for(const s of sides){
    b.box(s*1.38,1.15,1.2,.72,1.12,.05,lit?lamp:glass,lit?'light':'darkglass')
    for(let j=-2;j<=2;j++)b.box(s*1.38+j*.14,1.15,1.24,.022,1.12,.022,iron,'metal')
    b.box(s*1.05,3.72,1.2,.8,1.4,.05,lit?lamp:glass,lit?'light':'darkglass')
  }
  b.box(0,3.36,1.55,3.9,.12,.8,cream,'stone')
  for(let i=0;i<15;i++)b.box((i-7)*.265,3.48,1.9,.03,.74,.03,iron,'metal')
  b.box(0,4.22,1.9,3.8,.045,.05,iron,'metal')
  for(const s of sides)plantedPot(b,s*1.55,3.48,1.6,.62)
  b.box(.35,4.02,1.94,.5,.4,.02,teal,'plain');b.box(-.5,4.02,1.94,.4,.4,.02,0xe1b171,'plain')
}
export const boardAt=[-8.55,9.95]
export function everyday(b,w,lit=false){
  b.with(-5.35,0,7.7,half,()=>flowers(b,w))
  b.with(5.4,0,7.4,-half,()=>printing(b,w))
  b.with(4.65,0,-2.45,-half,()=>fires(b,w))
  b.with(-5.35,0,-1.2,half,()=>sewing(b))
  b.with(-7,0,3.95,0,()=>adda(b))
  b.with(...[boardAt[0],0,boardAt[1]],half,()=>board(b,w))
  b.with(-9.25,0,-11.12,0,()=>house(b,lit))
}
// Tables fill from the bride's side. Ratul's family takes the last three.
export const tables=[[-3.05,-2.3],[-3.05,1.7],[2.65,.9],[-2.95,5],[2.7,5.4]]
export const seats=tables.flatMap(([x,z],i)=>[[x+.29,z+.86,0,i],[x-.29,z-.86,Math.PI,i]])
export const lanterns=[[-1.75,3.5],[1.75,-3.45],[1.75,7.4]]
export const plates=[3.45,-2.45]
export const tablesFor=(w,late)=>({whole:5,part:late?5:4,late:late?5:2,waiting:late?5:2})[w.guests]
function table(b,x,z,food,used){
  b.solid(x,.68,z,1.6,.06,.86,red,'plain')
  b.box(x,.36,z+.42,1.6,.34,.02,0xefe2bc,'plain');b.box(x,.36,z-.42,1.6,.34,.02,0xefe2bc,'plain')
  for(const s of sides)b.box(x+s*.7,0,z,.06,.68,.6,wood,'wood')
  b.block(x,0,z,1.6,.74,.86)
  for(const s of sides)for(const k of sides){
    b.cyl(x+s*.42,.74,z+k*.23,.15,.018,silver,.17,14,'metal')
    if(food){b.ball(x+s*.42,.745,z+k*.23,.1,.035,.1,0xe6b24e);b.ball(x+s*.42+.02,.8,z+k*.23,.035,.025,.03,0x8d4a22)}
    else if(used)b.ball(x+s*.42,.75,z+k*.23,.03,.012,.03,0xe6b24e)
  }
  b.cyl(x,.74,z,.06,.2,glass,.05,8,'glass')
  for(const s of sides){
    b.box(x+s*.29,0,z+s*.98-.12*s,.4,.44,.36,wood,'wood')
  }
}
// view: {banner, tables, food, lamps, flowers 0..3, over}
export function ceremony(b,view){
  b.solid(0,0,-9.35,9.6,.13,3.9,0xb98b52,'wood')
  b.floor(0,.13,-9.35,9.6,3.9)
  b.box(0,.02,-7.25,2.6,.07,.4,cream,'stone')
  b.solid(0,.1,-11.05,9.4,4.3,.24,0x8f1f2c,'plain')
  for(let j=-9;j<=9;j++){
    const x=j*.5
    b.cyl(x,.12,-10.9,.13,4.2,j%3===0?0xe8c98d:0xa3273a,.13,8)
    if(view.flowers)for(let k=0;k<view.flowers;k++)b.ball(x,3.92-k*.24,-10.7,.13,.12,.12,(j+k)%2?rose:marigold)
  }
  const [text,bg,fg]={
    printed:['শুভ বিবাহ\nজুঁই  ও  রাতুল',0xf8ecd0,0xa3182b],
    inked:['শুভ বিবাহ\nজুঁই  ও  রাতুল !',0xf8ecd0,0x20449a],
    blank:['শুভ বিবাহ\nজুঁই  ও  ...........',0xf8ecd0,0xa3182b]
  }[view.banner]
  sign(b,0,2.35,-10.62,5.4,1.25,text,bg)
  b.sign(0,2.35,-10.56,5.4,1.25,text,bg,fg)
  sofa(b,0,-9.75)
  for(const s of sides){
    b.arch(s*2.9,.12,-10.25,1.9,3.1,.16,.16,brass)
    pot(b,s*4.2,-8.5,1.3)
    if(view.flowers>1)for(let k=0;k<10;k++)b.ball(s*2.9+.86*Math.cos(k*.349),2.2+.9*Math.sin(k*.349),-10.12,.1,.09,.1,k%2?marigold:ivory)
    if(view.flowers>2){garland(b,s*2.9,2.95,-10.05,1.2,rose);garland(b,s*4.45,4.1,-10.6,2.6)}
    // Dressed gate
    for(let k=0;k<9;k++)if(view.flowers||k%3===0)b.ball(s*6.16,.5+k*.5,11.13,.12,.11,.09,k%2?marigold:rose)
    if(view.flowers)for(let k=0;k<=view.flowers*2;k++)garland(b,s*(1+k*.78),4.05,11.06,.5+.14*(k%3),k%2?ivory:marigold)
    b.cyl(s*4.4,0,3.1,.03,3.4,iron)
  }
  const [x,z]=[2.25,9.2]
  b.solid(x,0,z,.5,.76,1.35,red,'plain');b.box(x,.76,z,.56,.04,1.42,cream,'plain')
  for(let i=0;i<4;i++)b.box(x-.02,.8+.02*i,z-.35+.03*(i%2),.22,.018,.3,view.banner==='blank'?ivory:0xfbf1d8,'plain')
  bunch(b,x,.86,z+.38,[marigold,rose],9,.14)
  tables.forEach(([a,c],i)=>{if(i<view.tables)table(b,a,c,view.food,view.over)})
  // Bulbs and lanterns are separate parts, so the power can fail.
  b.moving('bulbs',()=>{
    for(const s of sides){
      strand(b,[s*4.4,3.4,3.1],[s*4.6,4.3,-10.8],.7,20)
      strand(b,[s*4.4,3.4,3.1],[s*6.1,4.2,10.9],.4,12)
      for(let i=0;i<10;i++)b.box(s*4.72,.3+i*.4,-10.85,.07,.2,.07,i%2?lamp:marigold,'light')
    }
    strand(b,[-4.4,3.4,3.1],[4.4,3.4,3.1],.5,18)
    strand(b,[-4.6,4.3,-10.8],[4.6,4.3,-10.8],.35,20)
  })
  lanterns.forEach(([a,c],i)=>{
    b.cyl(a,0,c,.13,.04,iron,.13,10,'metal');b.cyl(a,.04,c,.02,1.02,iron,.02,8,'metal');b.block(a,0,c,.2,1.2,.2)
    b.cyl(a,1.06,c,.085,.07,brass,.07,10,'metal');b.cyl(a,1.13,c,.062,.17,glass,.075,10,'glass')
    b.cyl(a,1.3,c,.08,.05,brass,.03,10,'metal')
    b.moving('lamp'+i,()=>{b.cyl(a,1.14,c,.05,.16,0xffb14a,.03,10,'light');b.ball(a,1.12,c,.1,.1,.1,0xffd28a)})
  })
}
