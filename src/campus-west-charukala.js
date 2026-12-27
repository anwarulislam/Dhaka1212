// Charukala, the art faculty that Muzharul Islam built between 1953 and 1956.
// After photographs of 2003, 2006, 2015, 2016 and 2020 (notes:
// tmp/living-dhaka/notes/campus-west.md): a yellow wall with painted animals and
// a steel gate of circles, a drive of three brick bands, and a white pavilion on
// round columns, open below and half open above, with the name on the edge of
// its slab. Behind it a bent black stair before a brick wall, brick verandas, a
// round pond under old trees. How the parts lie to each other follows the map
// only roughly: the plot in the game is shorter than the real ground.
import {charukala as plan} from './campus-west-plan.js'
import {bar,hedge,lift,palm,quad,sides,soil} from './campus-west-parts.js'

const {PI,atan2,ceil,cos,hypot,sin}=Math
const milk=0xf4ebd5,clay=0xb35a3c,red=0x983721,wood=0x794b33,amber=0xf0ad31,green=0x145e4e,iron=0x384449,slate=0x294b52,ink=0x201e21,
  stone=0xc7b7a2,grass=0x718949,orange=0xd9542b,blue=0x286779,white=0xecebe3,timber=0x8c3a24,yellow=0xf0b523,steel=0x9fb0b6,black=0x24221f
const {pavilion,terrace,gallery,hall,road}=plan

function path(b,x,z,w,d,yaw=0,col=0xa9583f,tex='brick'){b.box(x,-.012,z,w,.04,d,col,tex,yaw)}
function bench(b,x,z,yaw=0){
  b.with(x,0,z,yaw,()=>{
    b.block(0,0,0,2.7,.48,.58)
    for(const s of sides)b.box(s*1.02,.006,0,.21,.39,.49,0x9f8870,'stone')
    b.box(0,.38,0,2.7,.14,.61,0xd1bda7,'stone')
  })
}
// Paint, print and coloured relief are flat triangles.
const paint=(b,a,c,d,e,col)=>quad(b,a,c,d,e,lift(col,1.75)),dab=(b,p,q,r,col)=>b.tri(p,q,r,lift(col,1.75))
// Relief owls built up from concentric coloured discs and scalloped feathers.
export function owl(b,x,y,z,r,col){
  b.with(x,y,z,0,()=>{
    function oval(x,y,z,w,h,tint){
      const point=i=>[(x+w*cos(i*PI/9))*r,(y+h*sin(i*PI/9))*r,r*z]
      for(let i=0;i<18;i++)dab(b,point(i),point(i+1),[x*r,y*r,r*z],tint)
    }
    oval(0,.89,0,.66,.86,col)
    for(const s of sides){
      oval(s*.59,.84,.011,.18,.58,green)
      dab(b,[s*.78*r,2.21*r,.015*r],[s*.24*r,1.83*r,.015*r],[s*.65*r,1.54*r,.015*r],col)
      for(const [i,t] of [col,milk,amber,ink].entries())oval(s*.325,1.61,.026+i*.015,.425-.09*i,.44-.092*i,t)
      oval(s*.288,1.669,.087,.049,.049,milk)
      for(let j=0;j<4;j++)oval(s*(.18+.06*(j%2)),.32+j*.223,.03,.116,.052,milk)
    }
    dab(b,[-.138*r,1.43*r,.092*r],[.138*r,1.43*r,.092*r],[0,1.069*r,.092*r],orange)
  })
}
// Student paintings: hills and a sun, a quilt of diamonds, houses, boats.
export function canvas(b,x,y,z,w,h,variant){
  const sky=[0x9ebca8,0xd5824e,0x6d94a3,0xdeb86f,0xcb966c][variant%5]
  b.box(x,y,z,w,.99*h,.134,wood,'wood')
  b.box(x,y+.071,z+.079,w-.14,h-.151,.062,sky,'plain')
  const p=(u,v,offset)=>[x+(u-.5)*(w-.22),y+.111+v*(h-.253),z+offset]
  if(variant%4===1){
    for(let i=0;i<5;i++)for(let j=0;j<3;j++){
      const u=.1+i*.2,v=(j+.5)/3
      const diamond=(a,d,col)=>paint(b,p(u-a,v,d),p(u,v-a*1.64,d),p(u+a,v,d),p(u,v+a*1.64,d),col)
      diamond(.098,.118,(i+j)%2?green:red);diamond(.068,.135,milk);diamond(.043,.145,(i+j)%2?amber:blue)
    }
    return
  }
  const sun=variant%2?.24:.69
  for(let i=0;i<14;i++){
    const circle=k=>p(sun+.097*cos(k*PI/7),.734+.145*sin(k*PI/7),.122)
    dab(b,circle(i),circle(i+1),p(sun,.734,.122),variant%2?milk:0xc44128)
  }
  for(let k=0;k<3;k++)for(let j=0;j<12;j++){
    const v=t=>.56-.17*k+.083*sin(t*.93+k*5+variant)+cos(t*.65+variant)*.041,d=.129+.008*k
    paint(b,p(j/12,v(j),d),p((j+1)/12,v(j+1),d),p((j+1)/12,0,d),p(j/12,0,d),[0x545b43,0x37544d,0x286974][k])
  }
  if(variant%4===3){
    for(let i=0;i<11;i++){
      const u=i/11,v=.41+.27*sin(i*1.7)**2
      paint(b,p(u,.12,.171),p(u+.084,.12,.171),p(u+.084,v,.171),p(u,v,.171),i%2?slate:ink)
      for(let j=0;j<3;j++){const top=v-.06-j*.098;paint(b,p(u+.019,top,.185),p(u+.048,top,.185),p(u+.048,top-.05,.185),p(u+.019,top-.05,.185),j===2?blue:amber)}
    }
    return
  }
  for(let k=0;k<3;k++){
    const u=.17+k*.28
    dab(b,p(u,.23,.174),p(u+.021,.47,.174),p(u+.109,.23,.174),milk)
    dab(b,p(u-.044,.24,.188),p(u+.142,.218,.188),p(u+.034,.177,.188),ink)
  }
}
function press(b,x,y,z,variant){
  b.with(x,y,z,0,()=>{
    b.solid(0,.783,0,3.31,.129,1.19,wood,'wood')
    for(const s of sides){
      b.box(1.44*s,0,0,.123,.79,1.01,wood,'wood')
      b.box(.526*s,.923,-.05,.115,1.12,.37,slate,'metal')
      b.box(1.142*s,.918,-.14,.631,.051,.75,milk,'plain',s*.12)
    }
    b.box(0,1.948,-.05,1.29,.15,.412,slate,'metal')
    b.cyl(0,1.47,-.05,.073,.91,iron,.073,8,'metal')
    b.beam(-.42,2.29,-.05,.42,2.29,-.05,.041,iron)
    b.box(0,1.33,-.05,.93,.149,.72,slate,'metal')
    b.box(0,.918,.114,.894,.031,.812,milk)
    for(let j=0;j<4;j++)b.cyl(.81+j*.216,.922,.419,.093,.183,[blue,red,amber,ink][j],.093,8)
    b.box(-1.116,.915,-.419,.75,1.03,.076,milk)
    owl(b,-1.116,.941,-.376,.419,variant?red:blue)
  })
}
function easel(b,x,y,z,i,yaw=0){
  b.with(x,y,z,yaw,()=>{
    b.block(0,0,0,1.88,1.86,.76)
    for(const s of sides)b.beam(s*.67,0,.27,s*.3,2.38,0,.046,wood)
    b.beam(0,0,-.56,0,2.23,0,.068,wood)
    b.box(0,.72,.19,1.88,.098,.34,wood,'wood')
    canvas(b,0,.812,.194,1.81,1.24,i)
  })
}

// ---- the road side
function gate(b){
  const g=plan.gate,from=g+.35,to=40.9,w=to-from
  for(const s of sides){
    const x=s*(from+to)/2
    b.solid(x,0,road,w,1.12,.3,yellow);b.box(x,-.05,road,w,.26,.36,orange);b.box(x,1.12,road,w,.14,.4,orange)
    for(let i=0;i<4;i++)b.solid(s*(from+w*(i+1)/4),0,road,.5,1.55,.5,orange)
    b.solid(s*g,0,road,.66,2.62,.6,orange,'brick');b.box(s*g,2.62,road,.8,.12,.74,0xb9c0bd,'stone')
    if(b.distant){b.box(x,1.3,road,w,1,.03,steel,'metal');continue}
    for(const y of [1.42,2.1])b.box(x,y,road,w,.055,.05,steel,'metal')
    for(let i=0;i<86;i++)b.box(s*(from+.3+i*(w-.5)/86),1.26,road,.05,1.22+.05*(i%2),.05,steel,'metal')
    for(let k=0;k<3;k++){b.box(s*g,.55+k*.62,road+.31,.34,.34,.04,0x7b3a20);for(let i=0;i<6;i++){const a=i*PI/3,q=a+.6;b.tri([s*g,.72+k*.62,road+.345],[s*g+.15*cos(a),.72+k*.62+.15*sin(a),road+.345],[s*g+.13*cos(q),.72+k*.62+.13*sin(q),road+.345],lift(amber,1.6))}}
    // The leaves stand open. Rings that overlap, as in the photographs.
    b.with(s*(g-.36),0,road-.05,s*1.25,()=>{
      const l=3.05,x0=-s*l/2,col=lift(steel,1.5)
      for(const y of [.12,2.06])b.box(x0,y,0,l,.06,.05,steel,'metal')
      for(const u of [0,-s*l])b.box(u,.05,0,.07,2.15,.06,steel,'metal')
      for(let i=0;i<7;i++)for(let j=0;j<5;j++){
        const cx=-s*(.1+(i+.5)*.408),cy=.33+j*.39,r=.26,n=9
        for(let k=0;k<n;k++){const a=k*2*PI/n,q=(k+1)*2*PI/n;bar(b,[cx+r*cos(a),cy+r*sin(a)],[cx+r*cos(q),cy+r*sin(q)],.012,.026,.02,col)}
      }
      for(let i=0;i<10;i++)b.box(-s*(.15+i*.306),2.1,0,.035,.26,.035,steel,'metal')
      b.block(x0,0,0,l,2.1,.1)
    })
  }
  b.sign(6.1,1.3,road+.2,3.6,.5,'চারুকলা অনুষদ  •  ঢাকা বিশ্ববিদ্যালয়',0x2a2c2b,0xf2ead6)
  if(!b.distant)b.box(6.1,1.28,road+.14,3.72,.56,.06,0x2a2c2b)
}
function drive(b){
  const from=16,to=37.4,mid=(from+to)/2,l=to-from
  b.box(0,-.03,mid,5.4,.035,l,0x7f7a56,'stone')
  for(const x of [-2.05,0,2.05])path(b,x,mid,1.25,l)
  path(b,0,40.6,6.4,6.4,0,0xb8aa94,'tile')
  path(b,0,26.6,44.5,1.5);for(const s of sides)path(b,s*21.5,13.975,1.5,23.75)
  if(!b.distant)for(const s of sides){hedge(b,s*3.6,21.3,9.4,.9,.62,PI/2);hedge(b,s*3.6,32.2,8.2,.9,.62,PI/2)}
  for(const s of sides)for(let i=0;i<3;i++)bench(b,s*(7+5*i),24.35,PI)
}

// ---- the pavilion
function frontHouse(b){
  const {w,front,back,y,roof}=pavilion,mid=(front+back)/2,d=front-back,tall=roof-y
  b.box(0,-.02,mid,w*2,.07,d,0xc9c3b3,'tile')
  b.box(0,y-.24,mid,w*2+1,.23,d+.6,white);b.box(0,y-.29,front+.29,w*2+1,.34,.07,white)
  b.box(0,y-.02,mid,w*2-.3,.03,d-.2,0xa8a093,'tile');b.floor(0,y,mid,w*2,d)
  b.box(0,roof,mid,w*2+2.4,.2,d+2,white)
  for(const x of [-14.1,-8.7,-3.3,3.3,8.7,14.1])for(const z of [14,7.2,-.66]){
    if(x>4&&z===7.2)continue
    b.cyl(x,0,z,.2,roof,white,.2,12);b.block(x,0,z,.36,roof,.36)
  }
  b.sign(-2.6,y-.27,front+.33,8.6,.3,'চারুকলা অনুষদ  ◆  FACULTY OF FINE ART',0xecebe3,0x24262a)
  // Below on the right the gallery behind a bowed brick wall.
  const {from,to,door}=gallery,h=y-.24,bow=t=>[from+(to-from)*t,gallery.front-3*t*t]
  for(let i=0;i<5;i++){const [a,c]=bow(i/5),[u,v]=bow((i+1)/5);b.solid((a+u)/2,0,(c+v)/2,hypot(u-a,v-c)+.06,h,.28,clay,'brick',-atan2(v-c,u-a))}
  b.solid(to,0,(gallery.back+gallery.front-3)/2,.28,h,gallery.front-3-gallery.back,clay,'brick')
  b.solid((from+to)/2,0,gallery.back,to-from,h,.28,clay,'brick')
  b.solid(from,0,(gallery.back+door-.8)/2,.28,h,door-.8-gallery.back,clay,'brick');b.solid(from,0,(door+.8+gallery.front)/2,.28,h,gallery.front-door-.8,clay,'brick')
  b.box(from,2.35,door,.3,h-2.35,1.6,clay,'brick')
  // Upstairs on the right the studios, on the left an open terrace.
  b.solid((terrace.to+.1),y,7.2,.16,tall,14.6,white)
  b.solid(w-.05,y,mid,.2,tall,d-.8,clay,'brick')
  b.solid((3.5+w)/2,y,front-.95,w-3.5,tall,.16,timber,'wood');b.solid((3.5+w)/2,y,-.2,w-3.5,tall,.2,clay,'brick')
  b.box((3.5+w)/2,y+.95,front-.9,w-3.9,1.75,.18,0x3b4f55,'glass')
  if(b.distant)return
  for(const [h0,t] of [[.95,.09],[1.85,.07],[2.7,.09],[3.2,.07]])b.box((3.5+w)/2,y+h0,front-.78,w-3.5,t,.1,timber,'wood')
  for(let i=0;i<=16;i++)b.box(3.75+i*.69,y+.02,front-.78,i%4?.06:.13,tall-.05,.1,timber,'wood')
  for(const x of [5.4,9.9,12.4]){b.box(x,y,front-.3,.9,.66,.34,0xdedbd0);b.box(x-.12,y+.09,front-.12,.46,.46,.03,0x4c5456,'metal')}
  // Rails, the slatted wall on the left and the doors behind the terrace.
  const rail=(x0,z0,x1,z1)=>{const l=hypot(x1-x0,z1-z0),yaw=-atan2(z1-z0,x1-x0),x=(x0+x1)/2,z=(z0+z1)/2;for(const h of [.42,.86])b.box(x,y+h,z,l,.09,.06,timber,'wood',yaw);b.block(x,y,z,l,.95,.12,yaw);const n=ceil(l/2.6);for(let i=0;i<=n;i++)b.box(x0+(x1-x0)*i/n,y,z0+(z1-z0)*i/n,.06,.9,.06,timber,'wood')}
  rail(-w,front-.15,3.4,front-.15);rail(-w,back+.12,-13.2,back+.12);rail(-10.6,back+.12,-3,back+.12);rail(-w+.1,front-.2,-w+.1,5)
  b.solid(-w+.05,y,2,.12,tall,5.8,timber,'wood');for(let i=0;i<11;i++)b.box(-w+.05,y+.2+i*.34,9.8,.05,.1,9.4,timber,'wood')
  b.sign(3.36,y+1.5,9,3.4,.6,'নতুন কাজের প্রদর্শনী',0xecebe3,0x8c3a24,-PI/2)
  // Lanterns of paper and cane above the way through.
  for(const [x,z] of [[-1.6,11.5],[1.5,8.6],[-1.4,5.4],[1.6,2.2]]){b.box(x,3.6,z,.015,.62,.015,ink);b.cyl(x,3.02,z,.2,.58,orange,.2,10,'plain');for(const h of [3.02,3.3,3.56])b.cyl(x,h,z,.21,.05,amber,.21,10,'plain')}
  for(const z of [12.2,6.6,1.2]){b.box(0,h-.03,z,1.3,.05,.14,0xfff4da,'light');b.box(-9,h-.03,z,1.3,.05,.14,0xfff4da,'light');b.box(-6,roof-.06,z,1.3,.05,.14,0xfff4da,'light')}
  exhibition(b,h)
}
function exhibition(b,h){
  const {from,to,back,front}=gallery,mid=(from+to)/2
  b.box(mid,.045,(back+front)/2-1.4,to-from,.03,front-back-3,0xb99a72,'wood')
  b.box(mid,.04,back+.17,to-from-.3,h-.1,.05,milk);b.box(to-.17,.04,(back+front)/2-1.5,.05,h-.1,7.8,milk)
  for(let i=0;i<3;i++){canvas(b,from+1.95+i*3.15,1.05,back+.26,2.3,1.6,i*2+1);b.box(from+1.95+i*3.15,3.5,back+.7,1.2,.06,.1,0xfff4da,'light')}
  b.with(to-.26,0,4.6,-PI/2,()=>{for(let i=0;i<2;i++)canvas(b,(i-.5)*3.2,1.05,0,2.3,1.6,i+2)})
  b.solid(9.4,0,6.4,1.1,.82,1.1,white);b.box(9.4,.82,6.4,.3,.5,.26,0x4a4038,'metal');b.ball(9.4,1.3,6.4,.2,.27,.21,0x4a4038)
  b.box(from-.17,2.42,plan.gallery.door,.08,.62,3.3,wood,'wood')
  b.sign(from-.22,2.48,plan.gallery.door,3.2,.5,'জয়নুল গ্যালারি  •  Zainul Gallery',slate,milk,-PI/2)
  b.room(mid,0,(back+front)/2-1.2,to-from,h,front-back,3.2,.8)
}
// Black steps that turn halfway up, with a black rail.
function stair(b){
  const [foot,bend,head]=plan.stair,{y}=pavilion,w=2.1
  const leg=(p,q,y0,y1)=>{
    const run=hypot(q[0]-p[0],q[1]-p[1]),yaw=atan2(p[0]-q[0],p[1]-q[1]),rise=y1-y0,n=ceil(rise/.17)
    b.with((p[0]+q[0])/2,y0,(p[1]+q[1])/2,yaw,()=>{
      b.ramp(0,0,0,w,rise,run)
      for(let i=0;i<n;i++)b.box(0,(i+1)*rise/n-.07,run*(.5-(i+.5)/n),w,.07,run/n+.05,black,'stone')
      if(b.distant)return
      for(const s of sides){
        b.beam(s*.62,-.12,run/2,s*.62,rise-.22,-run/2,.09,0xd5d3ca)
        b.beam(s*w/2,.92,run/2,s*w/2,rise+.92,-run/2,.035,black)
        const k=ceil(run/.55);for(let i=0;i<=k;i++)b.box(s*w/2,rise*i/k,run*(.5-i/k),.025,.92,.025,black,'metal')
      }
    })
  }
  leg(foot,bend,0,plan.bend);leg(bend,head,plan.bend,y)
  b.floor(bend[0],plan.bend,bend[1],w,1.3);b.box(bend[0]-.25,plan.bend-.08,bend[1]+.15,w+.3,.08,1.7,black,'stone',.4)
  // The narrow way from its head on to the terrace, and the bridge.
  b.floor(-11.9,y,back0-.2,2.4,.9);b.box(-11.9,y-.24,back0-.2,2.6,.24,.9,white)
}
const back0=pavilion.back
function bridge(b){
  const {y}=pavilion,from=hall.front,to=pavilion.back,mid=(from+to)/2,l=to-from
  b.box(0,y-.24,mid,6,.24,l+.2,white);b.floor(0,y,mid,5.9,l+.8)
  b.box(0,pavilion.roof,mid,6.6,.16,l+.6,white)
  for(const s of sides){
    b.block(s*2.95,y,mid,.12,.95,l)
    b.box(s*2.95,y+.4,mid,.06,.09,l,timber,'wood');b.box(s*2.95,y+.86,mid,.06,.09,l,timber,'wood')
    if(!b.distant)for(let i=1;i<4;i++)b.box(s*2.95,y,from+l*i/4,.06,3.8,.06,timber,'wood')
  }
}

// ---- the long house behind, with the print workshop on the ground
function longHouse(b){
  const {w,front,back}=hall,z=(front+back)/2,d=front-back
  b.room(0,0,z,64,4.26,26.22,5,.67);b.room(0,4.49,z,64,4.12,26.22,5,.73)
  b.box(0,-.02,z,65,.07,d+.2,0xbbaca0,'tile')
  b.solid(0,4.19,z,65,.3,26.23,0xd8d3c2,'stone');b.floor(0,4.49,z,65,26.23)
  b.box(0,8.51,z,66,.3,27.57,white)
  b.solid(0,0,-37.56,64,8.51,.28,clay,'brick')
  b.solid(0,0,-26.41,11.96,3.65,.21,0xe3d5bf)
  press(b,...[plan.press[0],0,plan.press[1]],1)
  b.sign(0,.54,-24.069,2.49,.24,'ছাপচিত্র  •  Block printing',green,milk)
  if(!b.distant){
    canvas(b,0,.99,-26.27,4.33,2.43,2)
    // Prints dry on a line above the press.
    b.beam(-5.6,3.2,-25.6,5.6,3.2,-25.6,.012,ink)
    for(let i=0;i<9;i++){const x=-4.7+i*1.18;b.box(x,2.5,-25.6,.52,.68,.015,milk)
      // A fish, a sun or a leaf, one block in one colour.
      const col=[red,blue,ink,green][i%4],f=-25.584,c=2.86,dot=(u,v,r,n,t)=>{for(let k=0;k<n;k++){const a=k*2*PI/n,q=(k+1)*2*PI/n;dab(b,[u+r*cos(a),v+r*sin(a)*t,f],[u+r*cos(q),v+r*sin(q)*t,f],[u,v,f],col)}}
      if(i%3===0){dot(x-.03,c,.13,10,.55);dab(b,[x+.07,c,f],[x+.2,c+.09,f],[x+.2,c-.09,f],col)}
      else if(i%3===1){dot(x,c,.075,8,1);for(let k=0;k<8;k++){const a=k*PI/4;dab(b,[x+.09*cos(a-.2),c+.09*sin(a-.2),f],[x+.09*cos(a+.2),c+.09*sin(a+.2),f],[x+.18*cos(a),c+.18*sin(a),f],col)}}
      else{dab(b,[x,c+.22,f],[x-.12,c,f],[x+.12,c,f],col);dab(b,[x,c-.18,f],[x-.12,c,f],[x+.12,c,f],col)}
      for(const y of [2.56,2.61])b.box(x,y,-25.592,.4,.014,.01,col)}
  }
  for(const s of sides){
    b.solid(s*31.83,0,-24.66,.34,8.51,26.01,clay,'brick')
    b.solid(s*8.21,0,-26.41,4.43,3.71,.39,clay,'brick')
    if(!b.distant)owl(b,s*8.21,.16,-26.11,1.46,s>0?amber:blue)
    // Slats under both ceilings let the wind through.
    if(!b.distant)for(const y of [3.55,3.75,3.95,7.85,8.05,8.25])b.box(s*17.4,y,-11.85,29,.06,.09,timber,'wood')
    for(let i=0;i<6;i++){
      const x=s*(2.64+i*5.28),column=i===2?x+1.98*s:x
      b.box(column,0,-12.3,.62,8.5,.62,clay,'brick');b.block(column,0,-12.3,.62,8.53,.62)
      b.cyl(x,0,-28.61,.274,8.53,stone,.274,12,'stone');b.block(x,0,-28.61,.51,8.53,.51)
      if(i===1){
        b.box(x,7.34,-16.84,5.29,1.17,.28,clay,'brick')
        b.sign(x,7.46,-16.67,4.38,.76,'শিল্পীর কর্মশালা',green,milk)
      }else{
        b.solid(x,4.49,-16.84,5.29,4.02,.28,clay,'brick')
        b.box(x,5.06,-16.6,4.37,2.62,.18,0x355052,'glass')
        if(!b.distant){for(let j=-2;j<=2;j++)b.box(x+j*.92,5.04,-16.44,.083,2.71,.076,timber,'wood');for(const y of [5.04,7.66])b.box(x,y,-16.4,4.51,.094,.4,milk)}
      }
      // Balustrade of thin white bars. Only the head of the east stair is open.
      const gap=i===2&&s>0||i===0
      if(!gap){
        b.block(x,4.49,-11.83,5.28,.98,.17)
        b.box(x,5.42,-11.83,5.3,.1,.2,white);b.box(x,4.49,-11.83,5.3,.12,.2,white)
        if(!b.distant)for(let j=0;j<12;j++)b.box(x-2.42+j*.44,4.6,-11.83,.07,.84,.09,white)
      }else if(i===0){b.solid(s*4.1,4.49,-11.83,2.3,.98,.17,white)}
      if(b.distant)continue
      b.box(x,4.1,-20.81,2.76,.07,.2,milk,'light')
      if(i%2)canvas(b,x,.94,-37.38,3.22,2.24,i+(s<0?1:3)),canvas(b,x,5.26,-37.38,3.22,2.24,i+(s>0?1:3))
      b.box(x,8.42,-27.11,2.67,.07,.2,milk,'light')
    }
    if(!b.distant)for(let i=0;i<4;i++){
      if(i%2)press(b,s*(4.14+i*6.98),4.49,-24.58,i%2)
      if(i<2)easel(b,s*(6.92+i*6.98),4.49,-30.41,i+3,-s*.21)
      if(i%2)easel(b,s*(15.4+i*3.72),0,-22.38,i+s+1,-s*.14)
    }
  }
  // The straight stair of the east side.
  const s=1
  b.stairs(s*13.2,0,-6.88,3.04,4.49,9.35,stone)
  for(const j of sides){
    const x=s*13.2+1.48*j
    if(!b.distant){
      b.beam(x,.94,-2.2,x,5.43,-11.57,.045,black)
      for(let k=0;k<=8;k++)b.box(x,k*4.49/8,-2.2-k*9.35/8,.03,.96,.03,black,'metal')
    }
    b.block(s*13.2+j*2.14,4.49,-11.83,.99,.94,.16);b.box(s*13.2+j*2.14,4.49,-11.83,.99,.94,.16,white)
  }
  for(const x of [-26,-13,0,13,26])b.box(x,8.81,-24.65,.24,.3,25.97,clay,'brick')
}

// ---- garden: pond, clay yard, trees
function garden(b){
  const {at:[x,z],r}=plan.pond
  b.cyl(x,-.03,z,r,.05,0x26423a,r,b.distant?12:28,'glass')
  if(!b.distant){
    for(let i=0;i<22;i++){const a=i*PI/11;b.solid(x+r*sin(a),-.02,z+r*cos(a),1.52,.46,.42,white,'stone',a)}
    for(let i=0;i<26;i++){const a=i*2.4,q=r*.86*Math.sqrt((i+.5)/26),e=.24+.12*sin(i*3)**2;b.cyl(x+q*cos(a),.022,z+q*sin(a),e,.012,[0x5f8a3c,0x4d7a38,0x7a9c4a][i%3],e,8,'plain');if(i%6===2)b.ball(x+q*cos(a),.04,z+q*sin(a),.1,.08,.1,0xe58aa6)}
    for(const [u,v] of [[3.4,-3.2],[4.1,-2.3],[2.6,-3.9]])for(let i=0;i<5;i++)b.foliage(x-u+.3*sin(i*2),.55+.2*(i%3),z+v+.3*cos(i*3),.55,.6,.55,[0x5f8a3c,0x47732f][i%2],i)
  }
  // The clay yard: a tin roof on posts, tables, a kiln of brick.
  const [cu,cv]=plan.clay.at,[ku,kv]=plan.clay.kiln
  b.box(cu,-.03,cv,13,.04,14,soil,'grass')
  b.box(cu-.4,2.75,cv-.5,7.4,.08,4.6,0x8d9797,'metal')
  for(const i of sides)for(const j of sides)b.solid(cu-.4+i*3.4,0,cv-.5+j*2,.12,2.75,.12,wood,'wood')
  b.solid(cu-.4,0,cv-1.7,5.6,.78,.95,0x7c5a3b,'wood')
  b.cyl(ku,0,kv,1.35,1.25,0x9a4a31,1.35,14,'brick');b.cyl(ku,1.25,kv,1.35,.75,0x8f452f,.42,14,'brick');b.cyl(ku,1.95,kv,.32,1.25,0x7d3d2a,.26,10,'brick');b.block(ku,0,kv,2.3,2.4,2.3)
  if(!b.distant){
    b.box(ku-.95,.05,kv+.98,.72,.72,.2,0x17110d,'plain',-.78);b.box(ku-.86,.1,kv+.9,.4,.3,.24,0xd9591f,'light',-.78)
    for(let i=0;i<9;i++)b.beam(ku+1.9,.12+.22*(i%3),kv-.6+.24*Math.floor(i/3),ku+3.1,.12+.22*(i%3),kv-.6+.24*Math.floor(i/3),.1,i%2?0x6b4a30:0x7b5a3c)
  }
  for(const [u,v,h] of [[-19.5,33,14],[20,33,13],[-35,28,15.5],[34.5,28.5,14.5],[-19.8,13.6,12.5],[-37,-4,15.5],[38,-5,15],[20.4,17.5,12.5],[-24,-6,11.5],[40.5,13,12],[-12.9,-8,8.6]])b.tree(u,v,h)
  for(const [u,v,h] of [[-10.6,19.4,10.5],[-9.2,18.4,8.6],[9.8,19.6,9.8],[-17.4,20,9.2]])palm(b,u,v,h)
  if(!b.distant)for(const [u,v,i,yaw] of [[-20.6,8.6,3,.5],[-13.2,29.6,1,2.6],[18.8,23,4,-.6],[-11.4,8.2,0,.3]])easel(b,u,0,v,i,yaw)
}

export function charukala(b){
  b.box(0,-.069,0,93.9,.05,91.9,grass,'grass')
  gate(b);drive(b);frontHouse(b);stair(b);bridge(b);longHouse(b);garden(b)
}
