// Curzon Hall, the Central Shaheed Minar and Doyel Chattar. Local metres, fronts
// face +Z, see landmark-du.js.
import {lectureHall} from './landmark-rooms.js'
import {quad,path,lawn,bench,flag,brick,terracotta,clay,stone,ivory,bronze,glass,shade} from './landmark-du-kit.js'
import {drawSculpture} from './campus-sculptures.js'
import {benches,doyel as robin,minar as court} from './campus-south-plan.js'
const pi=Math.PI, sides=[-1,1]
// Where the two birds of Doyel Chattar stand on their dish. landmark-du.js
// hangs the finished model at the same place.
export const perch={y:robin.dish.y+robin.dish.h,yaw:pi/2}

// Short stepped galleries flanking pointed openings. Each span has an
// actual recess with an inner return, so the shadows move across the arch.
function pointed(b,x,y,z,w,h,depth,wall,edge,scallop=false){
  const half=w*.5,rise=Math.min(w*.48,h*.44),q=h-rise
  for(const side of sides){
    const curve=t=>{
      const u=t*1.38
      const dx=Math.sin(u)*.83+.17*t
      const dy=.5*(Math.cos(u)-.19)+.6*(1-t)
      const flower=scallop?.046*Math.abs(Math.sin(t*pi*4)):0
      return [x+side*half*(dx-flower*t),y+q+rise*(dy-flower)]
    }
    const count=scallop?12:7
    for(let i=0;i<count;i++){
      const a=curve(i/count),c=curve((i+1)/count)
      const pt=(v,d=0)=>[...v,z-d]
      const above=v=>[v[0],y+h+.24,z]
      quad(b,pt(a),pt(c),above(c),above(a),wall)
      quad(b,pt(a),pt(c),pt(c,depth),pt(a,depth),edge)
      quad(b,pt(a,depth),pt(c,depth),[...above(c).slice(0,2),z-depth],[...above(a).slice(0,2),z-depth],wall)
    }
    b.box(x+side*(half+.044),y,z-depth*.5,.11,q,depth,edge,'brick')
  }
}

function jaali(b,x,y,z,w,h){
  for(const dy of [0,h-.09])b.box(x,y+dy,z,w,.09,.13,ivory,'stone')
  const n=Math.max(1,Math.round(w/.46)),dx=w/n
  for(let i=0;i<n;i++){
    const x0=x-w*.5+i*dx
    for(const s of sides){
      const a=s<0?x0:x0+dx,c=s<0?x0+dx:x0
      quad(b,[a,y,z],[c,y+h-.08,z],[c+.044,y+h-.08,z],[a+.044,y,z],stone)
    }
  }
}

function turret(b,x,y,z,r){
  b.cyl(x,y,z,r*.58,.46*r,terracotta,r,8,'brick')
  b.cyl(x,y+.43*r,z,r,.15*r,stone,r,8)
  for(let i=0;i<8;i++){
    const t=i*pi/4
    b.cyl(x+Math.cos(t)*r*.73,y+.55*r,z+Math.sin(t)*r*.73,.09*r,1.38*r,brick,.083*r,5,'brick')
  }
  b.cyl(x,y+1.88*r,z,r*.83,.18*r,shade,r*1.14,8)
  b.cyl(x,y+2.04*r,z,r*1.14,.065*r,ivory,r*1.14,8)
  b.cyl(x,y+2.09*r,z,r*.68,.15*r,terracotta,r*.68,10)
  b.ball(x,y+2.12*r,z,r*.72,r*.58,r*.72,0xaa5b3b)
  b.cyl(x,y+3.19*r,z,.105*r,.51*r,bronze,.02*r,7)
}

function palm(b,x,z,h){
  b.cyl(x,0,z,.36,h,0x7a684f,.23,9,'wood')
  b.block(x,0,z,.56,h,.56)
  for(let j=0;j<16;j++){
    const a=j*2.4+x, dx=Math.cos(a),dz=Math.sin(a),len=2.8+1.1*Math.sin(j*18.3)
    const tilt=(j%5)*.98-2.1,colour=[0x4d6728,0x3a581e,0x5b7729,0x335825][j%4]
    const p=(t,v=0)=>[x+dx*t*len-v*dz,h+(1-t)*t*5+t*tilt-Math.abs(v)*.46,z+dz*t*len+v*dx]
    for(let i=0;i<11;i++){
      const t=i/11,u=(i+1)/11
      for(const s of sides){
        const v=s*.49*Math.sin(t*pi)
        b.tri(p(t),p(u),p(u+.08,v),colour)
        b.tri(p(t),p(t+.08,v*.81),p(u+.08,v),colour)
      }
    }
  }
}

export function curzon(b){
  lawn(b,0,17,107,61)
  path(b,0,23.7,5.6,48.4)
  path(b,0,7,107,4.75)
  path(b,0,-8,95,3.8)
  for(const s of sides){
    path(b,s*49.4,-18,3.8,54)
    path(b,s*16,-1.9,3.4,24,s*.64)
    for(const [x,z,h] of [[49,37,13],[36,32,8],[46,16,12],[43,-4,7],[51,-40,11],[28,41,10]])b.tree(s*x,z,h)
    for(const [x,z,h] of [[9,5,15.6],[20,-4,9],[34,-6,8.4]])palm(b,s*x,z,h+(s>0?.35:0))
    for(const z of [12,34]){
      b.box(s*13.2,0,z,18.4,.5,1.06,0x5b812c,'grass')
      b.box(s*13.2,0,z-.6,18.5,.17,.18,0xc5a082,'brick')
    }
    bench(b,s*22,6.3,pi)
    bench(b,s*4,24,-s*pi*.5)
  }
  b.box(0,0,-18,94,.51,5,0xc57550,'brick')
  b.floor(0,.51,-18,94,5)
  b.stairs(0,0,4.28,5.6,.51,1.4,stone)
  b.box(0,0,-6.2,14,.51,19.6,0xbc7047,'tile')
  b.floor(0,.51,-6.2,14,19.6)
  lectureHall(b)
  b.box(0,12.2,-31.1,28.65,.35,27.6,clay,'stone')
  b.box(0,12.55,-31.1,28,.97,27,terracotta,'brick')
  b.box(0,13.52,-31.1,28.35,.14,27.5,stone,'stone')
  b.box(0,4.29,-16.72,4.72,.34,.49,clay,'brick')
  for(const s of sides){
    b.solid(s*30,0,-32.5,32,10.96,24,brick,'brick')
    b.box(s*30,10.96,-32.5,32.5,.24,24.5,clay,'stone')
    b.box(s*30,11.2,-32.5,32,.71,24,terracotta,'brick')
    for(let i=0;i<9;i++){
      const x=s*(15.82+i*3.53)
      for(const y of [.55,5.76]){
        b.box(x,y,-20.36,1.66,3.79,.25,0x382c26,'wood')
        b.box(x,y+2.72,-20.2,1.48,.93,.05,glass,'darkglass')
        b.box(x,y,-44.57,1.65,3.69,.16,shade,'brick')
        b.box(x,y+.22,-44.61,1.37,3.37,.16,glass,'darkglass')
      }
    }
    b.with(s*30,-.01,-15.53,0,()=>arcade(b,32,10))
    b.stairs(s*30,0,-14.83,6.38,.51,1.4,stone)
    b.with(s*46,0,-32.4,s*pi/2,()=>sideWall(b,25,7))
    // Splayed front bays run between the wings and main tower.
    const angle=s*Math.atan2(7.54,9.35)
    b.with(s*10.21,0,-3.15,angle,()=>arcade(b,12,3,true))
    b.with(s*14.82,0,-11.29,s*pi/2,()=>arcade(b,8.42,2,true))
    b.with(s*4.61,0,.69,0,()=>arcade(b,2.91,1,true))
    for(const [x,z] of [[14.82,-7.08],[5.93,.56]]){
      b.cyl(s*x,0,z,.81,11.88,terracotta,.78,8,'brick')
      b.block(s*x,0,z,1.5,12,1.5)
      for(const y of [.4,5.66,10.44,11.16])b.cyl(s*x,y,z,.93,.17,clay,.89,8,'brick')
      turret(b,s*x,11.55,z,1.14)
    }
  }
  curzonTower(b)
  flag(b,3.6,13.2,6.65)
  curzonGarden(b)
}

// The garden as photographs of 2018 to 2026 show it: an open lawn behind a low
// fence of split bamboo, clipped round bushes, creepers up the two tall palms,
// boards with notices beside the door. The students in it come from
// campus-south.js. Where each bush stands is our choice.
function curzonGarden(b){
  for(const [u,v] of benches)bench(b,u,v,pi)
  if(b.distant)return
  for(const s of sides){
    const bush=(x,z,w,h,col,yaw=x)=>b.foliage(s*x,h*.52,z,w,h,w,col,yaw)
    for(const [x,z,w,h,col] of [[25.6,11.4,1.5,1.35,0x5c7a34],[31.4,11.8,1.9,1.6,0xb3a23c],[37.5,11.3,1.4,1.2,0x4f7030],[43.6,11.9,1.8,1.5,0x6f8a38],[26.8,31.5,2,1.7,0xb3a23c],[33.5,30.2,1.5,1.3,0x55752f],[40.5,31.8,1.9,1.6,0x6f8a38],[4.9,10.9,.9,.8,0xb79b2c]])bush(x,z,w,h,col)
    // Creepers hold on to the trunks beside the tower: thick at the foot, then
    // one side and the other, with bark in between.
    for(let i=0;i<13;i++){const a=i*2.1+s,w=i<3?.72:.4+.22*Math.sin(i*5.3)**2;b.foliage(s*9+.2*Math.sin(a),.35+i*.47,5+.2*Math.cos(a),w,.62+.3*Math.sin(i*3.1)**2,w,i%3?0x4a6b2b:0x64853a,a)}
    // Bougainvillea over the corner of the wing, a frangipani beside it.
    for(const [x,y,z,w,col] of [[48.4,1.2,-12.8,2.3,0x54702f],[48.9,2.2,-13.2,2,0xc23d7c],[47.6,2.7,-12.6,1.6,0xd24f8b],[49.2,3.2,-12.4,1.4,0xb83270]])b.foliage(s*x,y,z,w,w*.8,w,col,x+y)
    // Split bamboo: posts, two rails. The path between the lawns stays open.
    for(let x=3.6;x<48;x+=2.22){
      b.box(s*x,0,9.75,.06,.62,.06,0xc9a75c,'wood')
      if(x<46)for(const y of [.26,.52])b.box(s*(x+1.11),y,9.75,2.24,.04,.03,0xd8bb74,'wood')
    }
    b.with(s*6.5,0,5.05,-s*.16,()=>{
      for(const x of [-.95,.95])b.box(x,0,0,.07,2.1,.07,0x7c8583,'metal')
      b.solid(0,.75,0,1.96,1.2,.06,0x2b4a63,'plain');b.box(0,1.95,0,2.1,.07,.16,0x7c8583,'metal')
      for(let i=0;i<9;i++)b.box((i%5-2)*.36+.02*(i%3),i<5?1.4:.86,.04,.29,.41-.05*(i%3),.012,[0xf6f1e4,0xe8eef2,0xf3e3a8,0xffffff][i%4],'plain')
    })
    b.sign(s*30,5.1,-14.72,4.2,.62,s<0?'বিজ্ঞান অনুষদ':'Faculty of Science',0x1f3f78,0xf3f0e4)
  }
}

function sideWall(b,w,n){
  for(const y of [.6,5.78]){
    b.box(0,y-.13,.08,w,.26,.22,clay,'stone')
    for(let i=0;i<n;i++){
      const x=w*((i+.5)/n-.5)
      b.box(x,y+.24,.05,1.8,3.4,.12,glass,'darkglass')
      b.box(x,y+3.64,.18,2.14,.17,.48,stone,'stone')
      b.box(x,y+.23,.22,.06,3.34,.05,clay,'wood')
    }
  }
}

function arcade(b,w,n,inside=false){
  const bay=w/n
  if(inside){
    b.box(0,0,-1.75,w,.51,3.5,0xb87047,'tile')
    b.floor(0,.51,-1.75,w,3.5)
    b.solid(0,.5,-4,w,10.5,1,brick,'brick')
    for(let i=0;i<n;i++){
      const x=bay*(i+.5)-w/2
      for(const y of [.51,5.73])b.box(x,y,-3.44,bay*.73,4.56,.16,0x3f3027,'wood')
    }
  }
  for(const y of [.51,5.73]){
    for(let i=0;i<n;i++){
      const x=bay*(i+.5)-w/2,opening=bay-.6
      pointed(b,x,y,0,opening,4.54,.48,brick,terracotta,y>4)
      if(y>4)jaali(b,x,y,.04,opening,.75)
      else if(!inside){
        b.box(x,y+.16,-.08,opening,.58,.16,stone,'stone')
        for(let j=0;j<6;j++)b.box(x+opening*(j-2.5)/7,y+.22,.012,.15,.42,.08,shade,'wood')
        b.block(x,y,-.08,opening,.74,.18)
      }
    }
    for(let i=0;i<=n;i++){
      const x=i*bay-w/2
      b.solid(x,y,-.21,.59,4.84,.83,brick,'brick')
      b.box(x,y,-.21,.7,.41,.95,terracotta,'brick')
      b.box(x,y+3.1,-.21,.72,.2,.94,clay,'stone')
      b.box(x,y+4.39,.16,.18,.67,.38,terracotta,'brick')
    }
    b.box(0,y+4.74,-2.45,w+.18,.48,5.21,terracotta,'brick')
    b.box(0,y+5.09,.07,w+.22,.14,.65,clay,'stone')
  }
  b.box(0,10.95,-.03,w,.16,.56,stone,'stone')
  jaali(b,0,11.08,-.11,w,.77)
  for(let i=0;i<=n;i++){
    const x=i*bay-w/2
    b.cyl(x,11,0,.26,.98,terracotta,.24,6)
    b.ball(x,11.91,0,.28,.43,.28,clay)
    b.cyl(x,12.26,0,.08,.28,bronze,.01,6)
  }
}

function curzonTower(b){
  for(const s of sides){
    b.solid(s*2.69,.51,1.91,1.74,11.36,3.46,brick,'brick')
    b.box(s*2.69,.49,3.62,1.89,.64,.34,terracotta,'brick')
    b.box(s*2.69,3.36,3.66,1.87,.19,.36,clay,'brick')
    b.box(s*2.69,5.35,3.63,1.84,.22,.39,terracotta,'brick')
  }
  pointed(b,0,.51,3.64,3.59,4.34,1.34,brick,terracotta)
  b.box(0,5.09,2.17,4.1,.58,3.23,brick,'brick')
  b.box(0,5.64,1.64,4.15,6.4,.41,0x372823,'wood')
  b.box(0,5.67,3,3.8,5.58,.29,shade,'darkglass')
  pointed(b,0,5.63,3.64,3.59,5.14,.47,brick,stone)
  for(const x of [-1.2,0,1.2]){
    jaali(b,x,5.65,3.61,1.12,.88)
    pointed(b,x,6.53,3.53,1.04,2.98,.24,ivory,stone,true)
    b.box(x,9.68,3.4,1.15,.79,.15,stone,'tile')
    b.box(x-.57,5.62,3.61,.14,4.2,.2,ivory,'stone')
  }
  b.box(0,11,1.86,7.11,6.6,3.6,brick,'brick')
  b.box(0,11.17,3.76,6.04,.24,1.29,terracotta,'stone')
  b.box(0,11.35,3.68,4.4,.76,.64,brick,'brick')
  b.sign(0,11.43,4.012,4.19,.62,'কার্জন হল',0x863422,ivory)
  for(const y of [12.27,14.1,17.02,17.55])b.box(0,y,1.91,7.33,.17,3.87,terracotta,'brick')
  for(let i=-3;i<=3;i++){
    b.box(i*.64,14.48,3.684,.32,1.4,.07,shade,'wood')
    pointed(b,i*.64,14.47,3.748,.33,1.38,.05,clay,terracotta)
  }
  b.box(0,17.73,1.97,8.23,.25,4.99,clay,'stone')
  for(let j=-5;j<=5;j++){
    b.box(j*.71,17.17,3.93,.16,.58,.57,stone,'stone')
    b.box(j*.71,17.5,4.21,.17,.29,.39,stone,'stone')
  }
  jaali(b,0,17.98,3.72,6.07,.87)
  for(const s of sides){
    turret(b,s*2.96,17.98,2.97,1.12)
    turret(b,s*2.96,17.98,.7,.92)
  }
  for(const x of [-1.38,0,1.38])turret(b,x,17.98,3.53,.57)
}

// The monument of 1963, rebuilt after 1971: five frames of white marble on a
// low plinth, the tall one in the middle bent towards the visitor. Red brick
// floors, white lines that run out from it like rays, two flights of steps.
// The red cloth of the disc and the painted floor come and go with the year,
// see campus-south.js. Only the steel ring that carries it is always there.
export function minar(b){
  const marble=0xf7f1ee,shadow=0xe4dcda,wire=0x3a3335,red=0x7f4a42,step=0x642c27,pale=0xcfc5b0,earth=0x94805c
  const {half,flights,terrace,top,plinth,frames,disc,focus,rays,wall,front}=court
  b.box(0,-.13,0,80,.12,81,earth,'grass')
  // Forecourt, terrace, upper floor. Each lies on the foot of the next.
  b.box(0,-.1,(front+2)/2,71,.12,front-2,red,'brick')
  b.box(0,-.1,37.3,30,.11,7.2,0x87564b,'brick')
  b.box(0,0,-3.2,half*2,terrace,8.4,red,'brick')
  b.floor(0,terrace,-3.35,half*2,7.9)
  b.box(0,0,-22.7,half*2,top,26.6,0x7a433b,'brick')
  b.floor(0,top,-22.7,half*2,26.6)
  let base=0
  for(const [foot,rise,run,n] of flights){
    b.ramp(0,base,foot-run/2,half*2,rise,run)
    for(let i=0;i<n;i++){
      const y=base+(i+1)*rise/n,v=foot-(i+.5)*run/n
      b.box(0,y-.17,v,half*2,.17,run/n+.02,step,'brick')
      if(b.distant)continue
      for(const a of rays)b.box(Math.tan(a)*(v-focus),y-.168,v+.006,1.15,.176,run/n+.03,pale,'stone')
    }
    base+=rise
  }
  if(!b.distant){
    // The rays on the floors, from the kerb of the plinth to the street.
    const ray=(a,y,from,to,w)=>{const l=(from-to)/Math.cos(a),v=(from+to)/2;b.box(Math.tan(a)*(v-focus),y-.05,v,w,.06,l,pale,'stone',a)}
    for(const a of rays){
      ray(a,.02,Math.abs(a)>.8?21:front-.4,2.5,.62)
      ray(a,terrace,.45,-7.15,.62)
      // The outermost start at the short sides of the plinth.
      ray(a,top,-9.55,Math.max(-14.7+(Math.abs(a)>.7?-9:0),focus+(plinth.half+.1)/Math.tan(Math.abs(a))*(Math.abs(a)>.7?1:0)),.62)
    }
    // Lines where the queue forms, as the aerial picture shows them.
    for(const s of sides)b.box(s*9,-.02,37.2,.16,.035,6.6,0xdba83a,'plain')
    b.box(0,-.02,34.6,18,.035,.16,0xdba83a,'plain')
  }
  // Marble walls beside the steps. People lean on them and sit there.
  const [au,av]=wall.from,[cu,cv]=wall.to,long=Math.hypot(cu-au,cv-av),yaw=Math.atan2(cu-au,cv-av)
  for(const s of sides){
    b.solid(s*(half+.22),0,-22.8,.44,top+.62,26.8,pale,'stone')
    b.solid(s*(half+.22),0,-3.4,.44,terrace+.62,12,pale,'stone')
    b.box(s*(half+.22),top+.6,-22.8,.56,.07,26.9,marble,'plain')
    b.with(s*(au+cu)/2,0,(av+cv)/2,s*yaw,()=>{
      b.solid(0,-.05,0,.42,.75,long,pale,'stone')
      b.box(0,.7,0,.54,.07,long+.1,marble,'plain')
      b.box(s*4.4,-.1,0,8.4,.15,long+1.4,earth,'grass')
    })
    b.box(s*34.4,-.1,-2.6,9,.146,12.6,earth,'grass')
    b.solid(s*22.6,-.1,front+.1,14.5,.42,.34,step,'brick')
    for(const [x,z,h] of [[31.5,-34,14],[36.5,-26,15],[31.7,-17,13],[37,-8,14],[35.8,4.5,12],[38.4,17,13],[22,37.8,11]])b.tree(s*x+(s>0?.9:0),z,h+(s>0?1.2:0))
  }
  b.solid(0,0,-36.2,half*2+.9,top+.9,.4,pale,'stone')
  for(const [x,h] of [[-20,14],[-11.5,16],[-3,17],[6,18],[14.5,16],[22.5,15]])b.tree(x,-38.7,h)
  // Plinth: a kerb of grey marble round a polished red floor.
  const depth=plinth.from-plinth.to,middle=(plinth.from+plinth.to)/2
  b.box(0,top-.02,middle,plinth.half*2,plinth.y-top,depth,0xc9c0b2,'stone')
  b.box(0,plinth.y-.06,middle,plinth.half*2-1,.065,depth-1,0x963a34,'plain')
  b.floor(0,plinth.y,middle,plinth.half*2,depth)
  b.with(0,plinth.y,frames.v,0,()=>monument(b,{marble,shadow,wire,...frames,disc}))
  if(b.distant)return
  // Flood lights that face the altar, the board with the rule of the place, the flagpole.
  for(const s of sides)b.with(s*court.masts.u,0,court.masts.v,s*court.masts.turn,()=>{
    b.cyl(0,0,0,.13,11.5,0x8d9391,.08,8,'metal');b.block(0,0,0,.4,3,.4)
    for(let i=-1;i<=1;i++)for(const y of [10.9,11.5])b.box(i*.62,y,-.16,.5,.4,.22,0x33383a,'metal')
    b.box(0,10.85,0,1.9,.07,.1,0x8d9391,'metal')
  })
  b.with(-25.6,0,36.8,.32,()=>{
    for(const s of sides)b.cyl(s*1.24,0,0,.06,3.5,0x8d9391,.06,8,'metal')
    b.solid(0,1.05,0,2.44,2.3,.07,0x23282b,'plain')
    b.sign(0,2.74,.045,2.3,.36,'কেন্দ্রীয় শহীদ মিনার',0x23282b,0xf4efe2)
    b.sign(0,2.34,.045,2.3,.24,'Central Shaheed Minar',0x23282b,0xcfcabd)
    b.sign(0,1.86,.045,2.3,.27,'মূল বেদিতে জুতা পায়ে ওঠা নিষেধ',0x23282b,0xf4efe2)
    b.sign(0,1.5,.045,2.3,.23,'Please take off your shoes at the altar',0x23282b,0xcfcabd)
  })
}

// Local to the middle of the plinth. Every upright stands on a foot of its
// own. The bars are thin steel, with a wire across that keeps them apart.
function monument(b,{marble,shadow,wire,bend,high,lean,disc}){
  const w=.72,d=.8
  for(const x of [-3.2,0,3.2]){
    b.box(x,.3,0,w,bend-.3,d,marble,'plain')
    const f=-d/2,g=d/2,a=x-w/2,c=x+w/2
    quad(b,[a,bend,g],[c,bend,g],[c,high,g+lean],[a,high,g+lean],marble)
    quad(b,[a,bend,f],[a,high,f+lean],[c,high,f+lean],[c,bend,f],shadow)
    quad(b,[a,bend,f],[a,bend,g],[a,high,g+lean],[a,high,f+lean],shadow)
    quad(b,[c,bend,f],[c,high,f+lean],[c,high,g+lean],[c,bend,g],marble)
  }
  b.box(0,high-.52,lean-.02,7.12,.54,d+.04,marble,'plain')
  b.box(0,0,0,7.5,.32,1.24,marble,'plain')
  b.block(0,0,0,7.5,high,1.3)
  if(!b.distant){
    for(const s of sides)for(let i=1;i<9;i++){
      const x=s*(.36+i*.276)
      b.box(x,.3,0,.034,bend-.3,.034,wire,'metal')
      b.beam(x,bend,0,x,high-.3,lean*(1-.3/(high-bend)),.018,wire)
    }
    for(const y of [3.2,6.3,bend])b.box(0,y,0,6.4,.03,.03,wire,'metal')
    // The ring behind it, with spokes like a wheel, seen in pictures from
    // the hospital side.
    const at=(i,r=disc.r)=>[r*Math.cos(i*pi/10),disc.y+r*Math.sin(i*pi/10),disc.v]
    for(let i=0;i<20;i++)b.beam(...at(i),...at(i+1),.034,wire)
    for(let i=0;i<5;i++)b.beam(...at(i*2),...at(i*2+10),.018,wire)
    for(const s of sides)b.beam(s*2.4,0,disc.v,s*2.4,disc.y+4.2,disc.v,.05,0x8d9391)
  }
  for(const s of sides)for(let i=0;i<2;i++){
    const h=i?7:9.2
    b.with(s*(6.45+i*3.45),0,.75+i*1.35,-s*(.22+i*.1),()=>{
      b.block(0,0,0,2.1,h,.95)
      b.box(0,0,0,2.16,.3,1,marble,'plain')
      for(const j of sides)b.box(j*.74,.3,0,.5,h-.3,.66,marble,'plain')
      b.box(0,h-.46,0,1.98,.48,.67,marble,'plain')
      if(!b.distant){
        for(let k=-2;k<=2;k++)b.box(k*.17,.3,0,.028,h-.7,.028,wire,'metal')
        b.box(0,h*.62,0,1,.024,.024,wire,'metal')
      }
    })
  }
}

// Two black and white magpie robins (Azizul Jalil Pasha) on a white dish over
// a round basin, as photographs of 2016 to 2023 show it: a wall with painted
// village scenes, two pillars in the water, spotlights under the birds,
// a garden and a brick kerb with a fence of steel tubes. The real garden is
// closed. Ours has an open gate in the south. Painting, water and jets are in
// campus-south-doyel.js.
export function doyel(b){
  const {basin,rim,water,dish,fence,lamps}=robin
  b.cyl(0,-.05,0,15.4,.135,0x6d8342,15.4,48,'grass')
  b.cyl(0,.05,0,basin,rim-.2,0x5a9db5,basin,40,'plain')
  b.cyl(0,.05,0,basin+.06,.1,0xd9a63a,basin+.06,40,'plain')
  b.cyl(0,water-.03,0,basin-.42,.03,0x3f8f9c,basin-.42,40,'glass')
  // The coping is a ring, so the water lies below it.
  const turns=b.distant?16:40,q=(r,y,i)=>[r*Math.sin(i*2*pi/turns),y,r*Math.cos(i*2*pi/turns)]
  for(let i=0;i<turns;i++){
    b.with(0,0,0,(i+.5)*2*pi/turns,()=>b.box(0,rim-.17,basin-.15,2*(basin+.12)*Math.tan(pi/turns)+.01,.17,.54,0xe9e4d6,'plain'))
    if(!b.distant)quad(b,q(basin-.42,water-.2,i),q(basin-.42,rim,i),q(basin-.42,rim,i+1),q(basin-.42,water-.2,i+1),0x74b9cb)
  }
  for(let k=0;k<4;k++)b.with(0,0,0,k*pi/4,()=>b.block(0,0,0,basin*2+.1,2.6,basin*.83))
  for(const s of sides)b.cyl(0,water-.2,s*1.9,.42,dish.y-water+.24,0x4f8f8c,.42,14,'plain')
  b.cyl(0,dish.y-.14,0,dish.r-.5,.16,0xd6d0c2,dish.r-.06,40,'plain')
  b.cyl(0,dish.y,0,dish.r,dish.h,0xf0ece1,dish.r-.12,40,'plain')
  if(b.distant){drawSculpture(b,'doyel',perch);return}
  for(let i=0;i<lamps;i++){
    const a=i*2*pi/lamps
    b.with(Math.sin(a)*(dish.r-.03),dish.y+.12,Math.cos(a)*(dish.r-.03),a,()=>b.box(0,0,0,.2,.2,.07,0x20262a,'metal'))
  }
  // Brick kerb and tubes, in straight pieces of a polygon.
  const n=36,r=fence.r,piece=2*r*Math.tan(pi/n)
  for(let i=0;i<n;i++){
    const a=(i+.5)*2*pi/n
    if(Math.abs(r*Math.sin(a))<fence.gate&&Math.cos(a)>0)continue
    b.with(r*Math.sin(a),0,r*Math.cos(a),a,()=>{
      b.solid(0,0,0,piece+.03,.42,.26,0xb9684a,'brick')
      b.box(0,.42,0,piece+.05,.05,.34,0xc98a68,'stone')
      for(const y of [.62,.94,1.2])b.box(0,y,0,piece+.02,.045,.045,0xa9aeae,'metal')
      b.box(-piece/2,.42,0,.06,.86,.06,0xa9aeae,'metal')
      b.box(0,.62,0,.035,.6,.035,0xa9aeae,'metal')
      b.block(0,0,0,piece,1.2,.3)
    })
  }
  b.box(0,-.04,10.2,3.5,.16,5.8,0xb07a5c,'brick')
  // Fan palms, crotons, a lily in red leaves and small trees in the grass.
  for(const [a,d,h] of [[2.2,10.3,1.1],[2.5,9.7,.6],[-2.35,10.4,.9],[-1.05,10.6,1],[1.1,10.5,.8],[1.32,10,.45]])fanPalm(b,Math.sin(a)*d,Math.cos(a)*d,h)
  for(const [a,d,w] of [[.62,9.5,1],[-.6,9.7,.85],[1.62,9.6,.8],[-1.62,9.6,.95],[3.1,9.6,.9],[.95,11.4,.7],[-2.9,11.2,.8],[-1.95,11.3,.7]]){
    const x=Math.sin(a)*d,z=Math.cos(a)*d
    b.foliage(x,w*.5,z,w*.72,w*.68,w*.72,a*7%2>1?0xb79b2c:0x7f8f2f,a);b.foliage(x+.2*w,w*.85,z-.12*w,w*.46,w*.5,w*.46,0xd0a637,a+2)
  }
  for(const [a,d] of [[.4,11.2],[-.42,11.1],[2.85,9.1]])for(let i=0;i<9;i++){
    const t=i*.7,x=Math.sin(a)*d,z=Math.cos(a)*d,l=.5+.12*(i%3)
    b.tri([x-.05*Math.cos(t),.1,z+.05*Math.sin(t)],[x+.05*Math.cos(t),.1,z-.05*Math.sin(t)],[x+l*Math.sin(t),.34+.1*(i%2),z+l*Math.cos(t)],i%2?0x8c2f35:0xb04244)
  }
}

function fanPalm(b,x,z,h){
  b.cyl(x,0,z,.17,h,0x6f5b41,.13,7,'wood')
  for(let j=0;j<11;j++){
    const a=j*2.4+x,up=.1+1.1*((j*7)%11)/11,l=1.35,c=Math.cos(up),e=[x+Math.sin(a)*l*c,h+l*Math.sin(up),z+Math.cos(a)*l*c]
    b.tri([x-.02,h,z],[x+.02,h,z],e,0x6b7d3a)
    // A half circle of stiff blades that droop at the tips.
    for(let i=-3;i<=3;i++){
      const t=i*.34,r=1.35-.03*i*i,sx=Math.cos(a),sz=-Math.sin(a)
      const tip=[e[0]+Math.sin(a)*Math.cos(t)*r*c+sx*Math.sin(t)*r,e[1]+Math.cos(t)*r*Math.sin(up)-.24,e[2]+Math.cos(a)*Math.cos(t)*r*c+sz*Math.sin(t)*r]
      const m=[(e[0]+tip[0])/2,(e[1]+tip[1])/2+.12,(e[2]+tip[2])/2]
      b.tri(e,[m[0]+sx*.13,m[1],m[2]+sz*.13],tip,i%2?0x4f7a34:0x5f8a3c);b.tri(e,tip,[m[0]-sx*.13,m[1],m[2]-sz*.13],i%2?0x47702f:0x568135)
    }
  }
}
