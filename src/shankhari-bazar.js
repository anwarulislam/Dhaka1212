// Shankhari Bazar: nine narrow fronts, the open workshops of the conch
// cutters, a shop with one step to climb, and behind a dark corridor the yard
// with its shrine and its tulsi plant. What is known and what is invented is
// written down in shankhari-plan.js.
import {shankhari} from './shankhari-plan.js'
import {house,flank,awning,wires,junction,laundry,pot,bow,first,storey} from './old-lane-house.js'
import {slab,drain,posters} from './old-lane-silver.js'
import {rod,cup,taper,spike} from './old-lane-goods.js'

const {PI,max}=Math,iron=0x2d3433,wood=0x67432b,cream=0xeadcc0,stone=0x9b907f,brass=0xd9a945,red=0xa3301f,white=0xf6f1e4
const marigold=[0xf08a1c,0xf6b51e]
const string=(b,a,c,sag,n,colours=marigold,s=.05)=>{for(let i=0;i<=n;i++){const t=i/n;b.box(a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t-4*sag*t*(1-t)-s,a[2]+(c[2]-a[2])*t,s*1.9,s*1.9,s*1.9,colours[i%colours.length],'plain',i)}}

// The house with the arched door. Its ground floor is two thick walls and the
// corridor between them.
function gate(b,h){
  const {w,d}=h
  b.with(h.u,0,h.v,0,()=>{
    for(const s of [-1,1]){
      b.solid(s*(w/2+.75)/2,0,-d/2-.55,w/2-.75,first,d-1.1,h.paint,'plaster')
      // Seats on both sides of the door, where somebody always sits.
      b.solid(s*(w/2-.42),0,-.55,.84,.5,1.1,stone,'stone');b.box(s*(w/2-.42),.5,-.55,.9,.06,1.16,0xb7ab97,'stone')
      b.solid(s*(w/2-.09),.5,-.55,.18,first-.5,1.1,h.paint,'plaster')
      b.box(s*1.05,.56,-1.06,.26,2,.16,cream,'stone');b.box(s*1.05,2.5,-1.05,.36,.14,.24,stone,'stone')
      if(!b.distant)b.box(s*.72,.02,-1.22,.09,2.25,.6,0x3a2a1f,'wood')
    }
    b.box(0,2.72,-d/2,1.6,.58,d,h.paint,'plaster');b.box(0,2.68,-d/2,1.5,.05,d-.3,0x4a3d33,'wood')
    bow(b,0,.05,-1.02,1.86,2.68,.1,cream,10);bow(b,0,.05,-.93,1.6,2.5,.045,red,10)
    bow(b,0,.05,-.02,3.1,2.74,.1,cream,12);b.box(0,3.22,-.02,w,.16,.3,cream,'stone')
    if(b.distant)return
    // Beams, one tired bulb, meters and a bicycle's worth of old paint.
    b.room(0,0,-d/2-.6,1.5,2.7,d-1.4,5,.8)
    for(let i=0;i<9;i++)b.box(0,2.58,-1.7-i*1.1,1.5,.12,.12,0x33271e,'wood')
    for(const z of [-3.2,-7.8]){b.beam(0,2.6,z,0,2.38,z,.006,iron);rod(b,0,2.27,z,.05,.1,0xffc877,'light')}
    for(let i=0;i<8;i++){b.box(-.71,1.35+.36*(i%2),-2.6-.3*Math.floor(i/2),.08,.28,.22,0x3f4a4b,'metal');b.box(-.66,1.48+.36*(i%2),-2.6-.3*Math.floor(i/2),.02,.1,.12,0xcfd8d2,'glass')}
    b.box(0,.03,-d/2,.22,.03,d,0x3a362f,'stone')
    b.box(0,2.83,.03,1.7,.37,.05,wood,'wood');b.sign(0,2.85,.06,1.62,.33,'ভিতরে উঠান',0x2b4a45,0xffe9bd)
  })
}
// The room for prayer that opens on the yard. A brass pitcher with leaves and
// a lamp stand for the deity, as they do between two festivals.
function shrine(b,[u,v]){
  b.with(u,0,v,0,()=>{
    b.solid(0,0,-1.5,3.1,3.3,2,0xdfc79a,'plaster');b.block(0,0,-.3,3.1,1.2,.5)
    b.box(0,0,-.3,3.1,.5,.5,0xb0452f,'stone');b.box(0,.5,-.3,3.2,.06,.56,cream,'stone')
    b.box(0,0,.12,1.5,.18,.36,0x9a3a28,'stone')
    for(const s of [-1,1]){rod(b,s*1.36,.55,-.18,.13,2.3,cream,'stone');b.box(s*1.36,2.8,-.18,.36,.16,.36,stone,'stone')}
    bow(b,0,.55,-.12,2.44,2.4,.09,0xd2683c,12)
    b.box(0,2.95,-.2,3.3,.3,.66,0xc2542f,'plaster');b.box(0,3.24,-.2,2.1,.24,.5,cream,'stone');spike(b,0,3.48,-.2,.2,.5,brass,'metal')
    if(b.distant)return
    b.room(0,.5,-.3,2.6,2.4,.6,2,1)
    b.box(0,.56,-.48,2.4,2.3,.04,0x7c1f1a,'plain')
    for(const s of [-1,1])for(let i=0;i<4;i++)b.box(s*(.62+i*.13),.9,-.44,.09,1.7,.03,i%2?0xe2b23a:0xc23a26,'plain')
    b.box(0,.56,-.34,1.1,.2,.3,cream,'stone');cup(b,0,.76,-.32,.13,.2,brass);rod(b,0,.96,-.32,.1,.05,brass)
    for(let i=0;i<5;i++)b.foliage(.05*(i-2),1.1+.02*(i%2),-.3,.06,.1,.04,0x8fbf5a,i)
    b.ball(0,1.04,-.32,.07,.08,.07,0x8a5f34)
    for(const s of [-1,1]){rod(b,s*.42,.76,-.3,.025,.24,brass);cup(b,s*.42,1,-.3,.05,.03,brass);b.ball(s*.42,1.03,-.3,.018,.036,.018,0xffc04d);b.beam(s*.3,.76,-.24,s*.33,1.02,-.24,.004,0x5d3a22)}
    string(b,[-1.2,2.75,-.08],[1.2,2.75,-.08],.22,26)
    for(const s of [-1,1])string(b,[s*1.2,2.75,-.06],[s*1.2,1.7,-.06],0,12)
    b.beam(.98,2.86,-.05,.98,2.5,-.05,.006,iron);spike(b,.98,2.36,-.05,.075,.14,brass,'metal')
  })
}
// The holy basil on its pedestal, with a niche for the evening lamp.
function tulsi(b,[u,v]){
  b.with(u,0,v,0,()=>{
    b.solid(0,0,0,.86,.28,.86,0xb0452f,'stone');b.box(0,.28,0,.56,.72,.56,white,'stone');b.block(0,0,0,.62,1,.62)
    for(const y of [.3,.92])b.box(0,y,0,.66,.1,.66,0xc2542f,'stone')
    b.box(0,1,0,.5,.12,.5,0x8a4a30,'plaster')
    if(b.distant)return
    b.box(0,.48,.285,.2,.26,.02,0x2a1512,'plain');b.ball(0,.52,.3,.02,.035,.02,0xffc04d);taper(b,0,.48,.3,.045,.025,0xb56038,'plaster')
    for(let i=0;i<9;i++){const a=i*2.4;b.foliage(.09*Math.sin(a),1.2+.045*i,.09*Math.cos(a),.12,.1,.12,i%3?0x86ad58:0xa3bb70,a)}
    for(let i=0;i<5;i++)b.beam(0,1.1,0,.12*Math.sin(i*1.3),1.5,.12*Math.cos(i*1.3),.008,0x5d4a2c)
  })
}
// Galleries and doors on the yard side of the houses.
function gallery(b,u,v,yaw,w,floors,paint,trim,n){
  b.with(u,0,v,yaw,()=>{
    for(let j=1;j<floors;j++){
      const y=first+(j-1)*storey
      b.box(0,y-.1,.42,w-.05,.14,.84,stone,'stone');b.box(0,y+.84,.8,w-.1,.06,.06,wood,'wood')
      for(let i=0;i<n;i++){
        const x=((i+.5)/n-.5)*(w-.4)
        b.box(x,y+.03,.02,.95,2.1,.05,0x1a2121,'darkglass')
        if(!b.distant)for(const s of [-1,1])b.box(x+s*.66,y+.03,.06,.42,2.08,.05,trim,'wood')
      }
      if(b.distant)continue
      for(let i=0;i<=n*2;i++)b.box((i/(n*2)-.5)*(w-.16),y,.8,.07,j===1&&i%2===0?2.9:.88,.07,trim,'wood')
      for(let i=0;i<Math.round(w/.3);i++)b.box((i/Math.round(w/.3)-.5)*(w-.2)+.1,y+.02,.8,.025,.82,.025,iron,'metal')
    }
  })
}
function yard(b){
  const {u,v,w,d,shrine:at,tulsi:herb,pump,stair}=shankhari.yard,e=u-w/2,f=u+w/2,n=v-d/2,s=v+d/2
  slab(b,u,v,w,d,.05,0x8f7a66,'brick');b.floor(u,.05,v,w,d)
  if(!b.distant)for(let i=0;i<8;i++)b.box(u-w/2+.7+i*1.4,.052,v+((i*3)%4-1.5)*1.3,1.1,.006,.9,i%2?0x9b8874:0x84705c,'stone',.02*i)
  // Rooms round it. The masses are solid; galleries make them houses.
  b.solid((-18.5+e)/2,0,-6.8,e+18.5,9.4,12.4,0xc7a27c,'plaster')
  b.solid(e+1.35,0,(n-13)/2,2.7,6.35,n+13,0xb9785c,'plaster');b.solid(at[0]+0,0,(n-13)/2-.9,3.4,6.6,n+13-1.8,0xd2b487,'plaster');b.solid((at[0]+1.7+f)/2,0,(n-13)/2,f-at[0]-1.7,9.4,n+13,0xc9ad85,'plaster')
  b.solid(e+2.2,0,(n-13)/2,4.4,3.2,n+13,0xb9785c,'plaster')
  b.solid((f+18.5)/2,0,-8.1,18.5-f,9.4,9.8,0xb58a68,'plaster')
  b.solid(6.35,0,-1.35,4.9,3.3,1.5,0xbfae92,'plaster')
  gallery(b,e,v,PI/2,d,3,0xc7a27c,0x2f5d54,3)
  gallery(b,(at[0]+1.7+f)/2,n,0,f-at[0]-1.75,3,0xc9ad85,0x7b352b,2);gallery(b,e+2.2,n,0,4.3,2,0xb9785c,0x32584e,2)
  // Backs of the street houses.
  for(const [a,c,h] of [[e,-6.4,9.4],[-2.6,f,9.4]])gallery(b,(a+c)/2,s,PI,c-a,3,0xcfae7d,0x32584e,Math.max(1,Math.round((c-a)/2.2)))
  // Doors on the ground, a shelf of jars, a string cot against the wall.
  for(const [x,z,yaw,c] of [[e,-5,PI/2,0x7b352b],[.75,s,PI,0x32584e],[e+1.3,n,0,0x2f5d54]])b.with(x,0,z,yaw,()=>{
    b.box(0,.05,.02,1,2.1,.06,0x1a2121,'darkglass');b.box(0,2.15,.05,1.4,.1,.16,cream,'stone')
    if(!b.distant)for(const k of [-1,1]){b.box(k*.68,.05,.08,.42,2.08,.05,c,'wood',-.3*k);b.box(k*.68,.7,.11,.32,.05,.05,wood,'wood',-.3*k)}
  })
  shrine(b,at);tulsi(b,herb)
  // A hand pump with its basin, jars, and the stair to the galleries.
  b.solid(pump[0],0,pump[1],1.1,.22,1.1,0x8c8980,'stone')
  if(!b.distant){
    rod(b,pump[0]-.2,.22,pump[1]-.2,.07,.75,0x2f5d54);b.beam(pump[0]-.2,.95,pump[1]-.2,pump[0]-.2,.9,pump[1]+.12,.03,0x2f5d54);b.beam(pump[0]-.2,1.02,pump[1]-.2,pump[0]-.55,1.25,pump[1]-.35,.018,iron)
    cup(b,pump[0]+.25,.22,pump[1]+.2,.13,.26,0x2f7fb0,'plain');cup(b,pump[0]+.72,.05,pump[1]+.1,.12,.2,brass)
  }
  b.block(stair[0],0,stair[1],3,2,.95)
  for(let i=0;i<14;i++)b.box(stair[0]-1.42+i*.21,max(0,.234*(i-1)),stair[1],.22,.234*(i+1)-max(0,.234*(i-1)),.86,0x9a8168,'brick')
  b.beam(stair[0]-1.5,.95,stair[1]+.42,stair[0]+1.45,4.1,stair[1]+.42,.025,wood)
  if(!b.distant)for(let i=0;i<8;i++)b.box(stair[0]-1.42+i*.42,.234*(i*2+1),stair[1]+.42,.03,.88,.03,iron,'metal')
  // Raw shells in sacks, and the big saw frame nobody uses any more.
  b.block(3.1,0,-1.05,1.3,1,.7)
  if(!b.distant){
    for(let i=0;i<3;i++){rod(b,2.7+i*.42,.05,-1,.2,.42,0xb59a6c,'plain');for(let k=0;k<3;k++)b.ball(2.62+i*.42+k*.08,.44,-1.04+.06*(k%2),.07,.06,.08,0xe9dfca)}
    b.with(-7.28,0,-2.6,PI/2,()=>{b.beam(-.8,.9,.05,.8,.9,.05,.02,wood);b.beam(-.8,.9,.05,-.86,1.75,.05,.025,wood);b.beam(.8,.9,.05,.86,1.75,.05,.025,wood);b.box(0,1.62,.05,1.66,.16,.012,0x8f9490,'metal')})
    for(const [x,z,k] of [[-6.8,-1.1,1],[-6.8,-3.4,.9],[1.3,-6.9,1.1],[3.5,-3.75,.9],[-3.35,-1,.8],[-2.6,-1,1]])pot(b,x,.05,z,k,x+z)
    string(b,[-5.1,3,-.62],[-3.9,3,-.62],.1,14)
  }
  laundry(b,[e+.7,5.4,-2],[f-.6,5.6,-3.4],2);laundry(b,[e+.6,8.2,-4],[f-.4,8,-5],5)
}
export function shankhariBazar(b){
  const {houses,tubes}=shankhari,of=id=>houses.find(h=>h.id===id)
  // The city's own pavement lies in front of the houses. Only the plinth, a
  // gutter and the two ways in are added to it.
  b.floor(0,.13,11.9,37,2.4);drain(b,0,12.78,36.6,PI/2,3)
  slab(b,-4.5,5,1.5,11.3,.06,0x6b6257);slab(b,9.25,3.7,1.1,14,.06,0x776d60);slab(b,6.6,-2.68,6.4,1.15,.058,0x776d60)
  b.floor(-4.5,.06,5,1.5,11.4);b.floor(9.25,.06,3.7,1.1,14);b.floor(6.6,.06,-2.68,6.4,1.15)
  for(const h of houses){house(b,h);if(h.arch)gate(b,h)}
  yard(b)
  // Steps to the raised floors, and the edge where customers sit down.
  for(const id of ['cutters','bangles','polish']){const h=of(id);b.box(h.u,.1,10.82,id==='bangles'?1.6:h.w-.8,h.plinth*.5,.24,0xa79b88,'stone')}
  b.floor(of('bangles').u,.25,10.84,1.6,.3)
  flank(b,[-18.5,5],-PI/2,11,3,0xd8b784,0x2f5d54);flank(b,[18.5,4],PI/2,13,4,0xbf8059,0x33584f)
  awning(b,of('brass'),1.1,0x7a2e26);awning(b,of('music'),1,0x2f5f55);awning(b,of('puja'),1.2,0xb3541f);awning(b,of('garland'),1.1,0x8c2a3a);awning(b,of('bangles'),.95,0x8a2233)
  // Poles stand at the kerb. The bundles go along the fronts, across the road
  // and into every house.
  for(const u of [-11,12.4]){b.solid(u,0,12.86,.18,8.6,.18,0x9a9284,'stone');b.box(u,7.8,12.86,1.5,.1,.1,iron,'metal');b.box(u,5.3,12.8,.5,.72,.42,0x6a6c62,'plain')}
  wires(b,[-11,7.7,12.8],[12.4,7.7,12.8],7,.9,1);wires(b,[-11,7.4,12.8],[-19,7.1,12.7],5,.4,2);wires(b,[12.4,7.4,12.8],[20,7.1,12.7],5,.4,3)
  for(const [u,to,y,k] of [[-11,-13.5,6,4],[-11,-6.6,5.6,5],[12.4,7.4,6.2,6],[12.4,16,5.8,7],[-11,-16,5.2,8],[12.4,10.6,5.2,9]])wires(b,[u,6.9,12.8],[to,y,10.8],4,.4,k)
  for(const [u,to,y,k] of [[-11,-13.8,7.4,1],[-11,-6,6.6,2],[12.4,14.8,7.2,3],[12.4,6.6,6.4,4]])wires(b,[u,7.5,12.9],[to,y,24.8],4,1.1,k)
  // Paper flags and marigolds from house to house over the pavement.
  if(!b.distant){
    for(const [a,c,y] of [[-18.2,-10.8,4.6],[-10.4,-2.9,4.4],[1.3,8.6,4.7],[10,18.3,4.5]]){
      b.beam(a,y,11.75,(a+c)/2,y-.35,11.8,.006,iron);b.beam((a+c)/2,y-.35,11.8,c,y,11.75,.006,iron)
      for(let i=0;i<18;i++){const t=(i+.5)/18,x=a+(c-a)*t,h=y-.35*(1-Math.abs(2*t-1));b.tri([x-.11,h,11.78],[x,h-.24,11.79],[x+.11,h,11.78],[0xd8323c,0xf2b21c,0x1d9a5a,0xf6f1e4,0x1f7fc4][i%5])}
    }
    string(b,[-5.9,2.95,10.76],[-3.1,2.95,10.76],.3,24)
    for(const s of [-1,1])string(b,[-4.5+s*1.55,2.95,10.76],[-4.5+s*1.55,1.5,10.76],0,13)
    posters(b,9.83,1.5,6,-PI/2,2);posters(b,8.71,1.4,3,PI/2,3)
    for(const q of tubes)junction(b,...q,1)
    for(const u of [1.1,14,-10.6])junction(b,u,2,10.72,0,0)
    for(const [u,v,k] of [[-18.2,11,.9],[18.2,11,.9],[8.45,11,.8],[-2.95,10.98,.8]])pot(b,u,.13,v,k,u)
    for(let i=0;i<40;i++)b.box(-18+(i*7.7)%36,.136,11+(i*.53)%1.6,.05+(i%4)*.02,.004,.07,i%3?0xe2d3ae:0xf08a1c,'plain',i)
  }
  laundry(b,[8.7,6.4,8],[9.8,6.6,8.2],1);laundry(b,[8.7,7.2,4],[9.8,7,4.3],4)
}
