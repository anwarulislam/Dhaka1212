// University of Dhaka. Local metres on the existing Dhaka projection. Fronts
// face +Z. Dimensions follow the generalised OSM footprints in the city data.
// Arcade bays, court interiors, garden paths and carvings are hand-modelled.
import {publicSites} from './landmark-du-public.js'
import {lectureHall,cafeteria} from './landmark-rooms.js'
import {auditorium} from './tsc-hall.js'
import {cornerEdge,forecourt,tip} from './du-plan.js'
const pi=Math.PI, sides=[-1,1]
const brick=0xb65336, terracotta=0x963b28,clay=0xcc7953,stone=0xe0cdb9,ivory=0xffedcf
const charcoal=0x25292b, bronze=0x65492d,steel=0x535351,glass=0x293738,paving=0xb8a28c,shade=0x62392b

export const sites=[
  {id:'curzon',name:'Curzon Hall',bn:'কার্জন হল',x:194,z:3610,yaw:pi,w:108,d:96,spawn:[0,42],meet:[2.6,39],build:curzon},
  {id:'tsc',name:'TSC',bn:'ছাত্র-শিক্ষক কেন্দ্র',x:-428,z:3112,yaw:pi+.155,w:96,d:144,spawn:[0,34],meet:[2.5,31],build:tsc},
  {id:'arts',name:'DU Arts Faculty',bn:'কলা ভবন',x:-736,z:2903,yaw:0,w:162,d:140,spawn:[-4,57],meet:[-6.5,54],build:arts},
  {id:'library',name:'DU Central Library',bn:'ঢাকা বিশ্ববিদ্যালয় গ্রন্থাগার',x:-533,z:2915,yaw:-pi/2,w:88,d:76,spawn:[0,34],meet:[2.5,31],build:library},
  {id:'doyel',name:'Doyel Chattar',bn:'দোয়েল চত্বর',x:30,z:3562,yaw:0,w:30,d:32,spawn:[0,12.6],meet:[2.4,10.9],build:doyel},
  {id:'minar',name:'Central Shaheed Minar',bn:'কেন্দ্রীয় শহীদ মিনার',x:-343,z:3619,yaw:pi,w:81,d:82,spawn:[0,22],meet:[3.1,18.5],build:minar},
  ...publicSites
]

function quad(b,a,c,d,e,col){
  b.tri(a,c,d,col); b.tri(a,d,e,col)
}
function path(b,x,z,w,d,yaw=0){
  b.box(x,.005+(yaw*.009)+(w>30?.008:0),z,w,.035,d,paving,'tile',yaw)
}
function lawn(b,x,z,w,d){
  b.box(x,-.05,z,w,.07,d,0x799349,'grass')
}
function bench(b,x,z,yaw=0,y=0){
  b.with(x,y,z,yaw,()=>{
    for(const s of sides)b.box(.89*s,0,0,.18,.42,.55,0x918a7e,'stone')
    b.box(0,.42,0,2.48,.09,.6,0xd4c0a3,'stone')
    b.block(0,0,0,2.5,.5,.58)
  })
}
function crowd(b,rows){
  for(const [x,z,yaw,y] of rows)b.person(x,z,yaw,y||0)
}
function flag(b,x,z,h){
  b.cyl(x,0,z,.083,h,steel,.038)
  b.ball(x,h-.02,z,.09,.17,.09,0xe6ba68)
  const p=(u,v)=>[x+u,h-.24-v+.08*Math.sin(u*2.6),z+.27*Math.sin(u*2.1)]
  for(let i=0;i<8;i++){
    const a=i*.37,c=(i+1)*.37
    quad(b,p(a,0),p(a,1.78),p(c,1.78),p(c,0),0x07694b)
    const at=t=>p(1.32+.59*Math.cos(t),.89+.59*Math.sin(t))
    for(const off of sides){
      const q=t=>{const v=at(t);v[2]+=off*.065;return v}
      const m=p(1.32,.89);m[2]+=off*.05
      b.tri(m,q(i*pi/4),q((i+1)*pi/4),0xdf333e)
    }
  }
}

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

function curzon(b){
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
  crowd(b,[[-1.6,18,1.24],[-.64,18.45,-1.82],[7,7,-1.9],[-18,6,.5],[-17.33,6.92,-2.6],[32,-13.5,-2.3],[31,-13,.6],[0,-3,1,.51]])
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

// Student Centre, with the entrance block on the north and the long axis
// of the vaulted auditorium perpendicular to the arcade across the lawn.
// The corner between the two roads: paved in front of the gate, level with
// the footpaths except for the drive, and green beside the front lawn.
function corner(b){
  const {from,to,y,drop,west,east}=forecourt,n=8,step=(to-from)/n,tint=[0xa7937f,0xa08c79]
  for(let i=0;i<n;i++){
    const v=from+step*(i+.5),t=(i+1)/n,a=west[0]+(west[1]-west[0])*t,c=east[0]+(east[1]-east[0])*t
    for(const [p,q] of [[a,-drop],[drop,c]]){
      b.box((p+q)/2,y-.1,v,q-p,.1,step+.004,tint[i%2],'tile');b.floor((p+q)/2,y,v,q-p,step)
    }
  }
  b.box(0,-.06,(from+to)/2,drop*2,.1,to-from+.01,paving,'tile')
  for(const [i,end] of tip.ends.entries()){
    const u=tip.from+i+.5,d=end-to-.03,low=Math.abs(u)<drop
    b.box(u,low?-.06:y-.1,to+d/2,1.004,.1,d,low?paving:tint[0],'tile')
    if(!low)b.floor(u,y,to+d/2,1,d)
  }
  for(let v=-.5;v<from;v+=2){
    const [a,c]=cornerEdge(v+1),depth=Math.min(2,from-v)
    for(const [p,q] of v<4?[[a-.8,-34],[34,c+.8]]:[[a-.8,-13.9],[13.9,c+.8]])if(q-p>.3)b.box((p+q)/2,-.06,v+depth/2,q-p,.075,depth+.004,0x799349,'grass')
  }
}
function tsc(b){
  corner(b)
  lawn(b,0,-36,93,70)
  lawn(b,0,18.25,28,29.5)
  path(b,0,11,12,44)
  path(b,0,9,68,5.4)
  path(b,0,-9,77,5)
  path(b,-31,-34,4,53)
  path(b,0,-53,77,4)
  path(b,-3,-30,4,44)
  // Raised Raju memorial in the roundabout to the north.
  b.with(2,0,64,pi,()=>{
    b.cyl(0,0,0,5.6,.2,0x6d7941,5.6,25,'grass')
    b.cyl(0,.2,0,2.75,1.48,0x756658,2.25,16,'stone')
    b.cyl(0,1.68,0,2.26,.18,0xb4997d,2.16,16,'stone')
    b.block(0,0,0,4.6,2.7,4.6)
    for(let i=0;i<9;i++){
      const t=i*2*pi/9
      b.with(1.44*Math.sin(t),1.86,1.44*Math.cos(t),t,()=>statue(b,1.46,i,true))
    }
  })
  const w=69,span=w/14,slab=0xd2d0bf
  for(const s of sides){
    b.solid(s*(w+13)/4,0,-.25,(w-13)/2,3.7,11.4,0xaba996,'plaster')
    for(let j=0;j<6;j++){
      const x=s*(span*(j+1.5))
      b.box(x,0,5.52,span-.2,1.3,.27,0x657169,'stone')
      b.box(x,1.32,5.52,span-.2,2.2,.28,0x564c42,'darkglass')
      lattice(b,x,1.42,5.75,span-.18,2.04)
      for(const y of [4,7.8]){
        if(y>5)b.box(x,y,-.54,span,3.8,10.46,0x656c65,'plaster')
        else b.solid(x,y,-.04,span,3.71,6.58,0x5f665d,'plaster')
        b.box(x,y+.2,4.71,span-.2,2.96,.12,glass,'darkglass')
        b.box(x,y+.2,-5.23,span-.2,2.96,.12,glass,'darkglass')
        for(let q=-2;q<=2;q++)b.box(x+q*.91,y+1.02,4.83,.069,1.93,.11,0x807567,'metal')
        b.box(x,y+2.39,4.83,span,.085,.11,0x807567,'metal')
      }
    }
  }
  for(let i=0;i<=14;i++){
    const x=(i-7)*span
    for(const z of [-5.86,5.98])b.solid(x,x===0?4:0,z,.29,x===0?9.77:13.77,.44,slab)
  }
  for(const y of [4,7.8,11.6]){
    b.box(0,y-.29,0,w+.64,.3,12.78,slab,'stone')
    if(y<5)b.floor(0,y,0,w+.64,12.78)
    for(const s of sides){
      b.box(0,y+2.91,s*5.82,w+.16,.23,1.03,slab)
      if(y>10)continue
      for(let i=0;i<14;i++){
        const x=(i-6.5)*span
        if(s<0&&y<5&&i===6)continue
        const col=i%4>1?0x77a6ba:0x526d82
        b.solid(x,y,5.92*s,span-.23,.97,.19,col,'tile')
        b.box(x,y+.96,5.92*s,span-.23,.13,.29,slab)
        if((i===6||i===7)&&s>0)lattice(b,x,y+1.08,5.88,span-.18,1.79)
      }
    }
  }
  for(const s of sides)b.solid(s*34.39,4,0,.33,3.78,12,slab)
  b.stairs(-2.46,0,-11.23,3.25,4,9.72,stone,pi)
  for(const s of sides){
    const x=-2.46+s*1.63
    b.beam(x,.87,-16.1,x,4.87,-6.36,.045,steel)
    for(let i=0;i<=6;i++)b.cyl(x,i*4/6,-16.07+i*1.61,.04,.89,steel,.04,8)
  }
  for(const s of sides){
    const outer=[s*36.6,14.88],inner=[0,13.53]
    const r=(p,z)=>[p[0],p[1],z],top=(p,z)=>[p[0],p[1]+.29,z]
    quad(b,r(inner,-7.7),r(inner,7.7),r(outer,7.7),r(outer,-7.7),slab)
    quad(b,top(inner,-7.7),top(inner,7.7),top(outer,7.7),top(outer,-7.7),stone)
    for(const z of [-7.7,7.7])quad(b,r(inner,z),r(outer,z),top(outer,z),top(inner,z),slab)
    for(let j=1;j<=7;j++)b.box(s*span*j,13.69,0,.23,.05+j*.17,13.45,slab)
  }
  studentArcade(b,span)
  b.sign(0,2.96,6.45,10.82,.87,'ছাত্র-শিক্ষক কেন্দ্র · ঢাকা বিশ্ববিদ্যালয়',0x213d54,ivory)
  b.sign(-17.25,1.99,5.95,4.39,1.08,'জনতা ব্যাংক',0x25507b,ivory)
  b.sign(12.32,2.536,6.568,4.28,.81,'চলচ্চিত্র সংসদ',0x86492b,ivory)
  b.sign(2,2.71,-6.47,7.5,.96,'ঢাকা বিশ্ববিদ্যালয়  •  টি এস সি',0x184541,ivory,pi)
  // Brick vault seen from the lawn. The roof is a parabola extruded on
  // its axis, with a deep overhang and visible fascia at both gable ends.
  // The doors are open and the hall inside is walkable, see tsc-hall.js.
  b.with(22.7,0,-33.5,-pi/2,()=>auditorium(b))
  b.with(-13.5,0,-59.7,0,()=>{
    cafeteria(b)
    for(let i=-4;i<=4;i++){
      b.box(i*4,3.26,4.5,3.84,.38,.2,glass,'darkglass')
      if(i!==0)b.solid(i*4,0,7.1,.14,3.66,.14,steel,'metal')
      for(const s of sides){
        const x=i*4
        quad(b,[x,3.69,7.8],[x,3.69,-7.7],[x+s*2,4.48,-7.7],[x+s*2,4.48,7.8],slab)
        b.beam(x,3.69,7.8,x+s*2,4.48,7.8,.11,slab)
      }
    }
    b.sign(.18,3.21,7.83,5.36,.81,'ক্যাফেটেরিয়া',0x245449,ivory)
  })
  for(const [x,z,h] of [[-16,14,10],[17,13,9],[-27,11,10],[31,5,8],[-25,-27,10],[-39,-39,13],[-26,-45,8],[38,-14,12],[23,-60,11]])b.tree(x,z,h)
  for(const s of sides){
    bench(b,s*8,18,s*pi/2)
    bench(b,s*13,13,pi)
    bench(b,-15+s*7,-20)
    bench(b,-15+s*7,-47,pi)
  }
  crowd(b,[[7.6,9,.93],[8.51,9.5,-2.12],[-4.5,15,1.36],[-3.41,15.1,-1.79],[-2,2.7,.25],[1.4,-2.46,2.9],[-8,-21,-1.09],[-9.06,-20.48,1.78],[-10.2,-23,.78],[-1.29,-45,pi],[-12,-51,-2],[.79,4.46,.1,4]])
}

function lattice(b,x,y,z,w,h){
  for(let j=0;j<=4;j++)b.box(x,y+j*(h-.109)/4,z,w,.109,.23,stone)
  for(let i=0;i<8;i++)for(let j=0;j<4;j++){
    const dx=w/8
    b.box(x-w/2+(i+.29+(j%2)*.35)*dx,y+j*(h-.109)/4,z,.132,h/4,.24,stone)
  }
}

function statue(b,s,index,linked=false){
  const col=index%2?0xb8ab96:0xc6b49a,lean=Math.sin(index*1.74)*.065
  const p=(x,y,z)=>[s*(x+lean*y),s*y,s*z]
  const arm=(a,c,r)=>b.beam(...a,...c,r*s,col)
  const joint=(a,w,h,d)=>b.ball(a[0],a[1]-h*s,a[2],w*s,h*s,d*s,col)
  joint(p(0,1.2,0),.242,.411,.151)
  joint(p(0,1.45,0),.285,.173,.16)
  joint(p(0,1.723,.034),.125,.168,.134)
  joint(p(0,1.727,.15),.036,.066,.046)
  arm(p(0,1.44,.01),p(0,1.67,.021),.092)
  for(const k of sides){
    const knee=p(k*.14,.49,k*.187),foot=p(k*.17,.076,k*.202)
    arm(p(k*.112,.99,0),knee,.127)
    arm(knee,foot,.102)
    joint(p(k*.17,.061,k*.202+.047),.112,.081,.167)
    const elbow=p(k*.323,1.14,.084),hand=linked?p(k*.35,1.19,.169):p(k*.135,1.03,.255)
    arm(p(k*.225,1.446,0),elbow,.093)
    arm(elbow,hand,.069)
    joint(hand,.068,.089,.08)
  }
  if(!linked&&index!==0){
    arm(p(-.38,.65,.29),p(.62,1.68,.27),.042)
    arm(p(-.43,.62,.29),p(-.23,.87,.29),.081)
  }
}

function arts(b){
  lawn(b,0,34,161,70)
  path(b,0,10,160,7)
  path(b,0,37,18,59)
  for(const s of sides){
    path(b,s*23,36.32,5.6,67,-s*pi/4)
    b.solid(s*34.5,0,-31,57,15.86,58,0xe7e6dc)
    b.solid(s*66,0,-1,15,15.86,8,0xe2e0d9)
    b.box(s*34.5,15.86,-31,58,.38,58.8,0xb7b4a8,'stone')
    b.box(s*66,15.86,-1,15.65,.38,8.52,stone,'stone')
    for(let j=0;j<4;j++){
      const y=j*4
      for(let k=0;k<10;k++){
        const x=s*(8.62+k*5.2)
        b.box(x,y+.75,-1.88,4.58,2.8,.28,glass,'darkglass')
        b.box(x,y+.76,-1.62,4.64,.66,.22,0xa2a49a,'metal')
        for(let l=-2;l<3;l++)b.box(x+l*.81,y+1.35,-1.71,.064,2.22,.17,0xc8c7bd)
        if((j+k)%4===2){
          b.box(x+1.07,y+1.34,-1.46,.98,.68,.58,0xdbd7cb)
          for(let l=0;l<4;l++)b.box(x+1.07,y+1.45+l*.13,-1.15,.82,.05,.06,charcoal,'metal')
        }
        b.box(x+.78*s,y+.4,-60.13,3.8,2.8,.27,glass,'darkglass')
        b.box(s*63.2,y+.65,-6-k*5.38,.41,2.83,4.19,glass,'darkglass')
        b.box(s*5.98,y+.88,-6-k*5.38,.17,2.51,3.82,glass,'darkglass')
      }
      b.box(s*32.49,y+3.66,-1.38,53,.34,1.97,0xc3c2b9)
      b.box(s*65,y+1.02,3.09,8,2.18,.19,0x7e837d,'darkglass')
      lattice(b,s*65,y+1.01,3.19,8.03,2.18)
    }
    for(let j=0;j<=10;j++)b.solid(s*(6+j*5.2),0,-.74,.31,16.1,.97,0xd7d9d5)
    b.box(s*5.83,0,1.3,.51,16,10.7,0xddddd8)
    b.solid(s*5.77,0,3.6,.6,16,6.1,0xe3e2dc)
    b.solid(s*4.38,0,6.22,.48,4.16,.49,0xc2c4c0)
    for(const z of [16,29,49])b.tree(s*33,z,13.9)
    for(const x of [16,44,58,71])b.tree(s*x,19,10.4+x%3)
    for(const z of [21,44,57])bench(b,s*11,z,s*pi*.5)

    b.sign(s*27,3.46,.12,7.32,.9,s<0?'বাংলা বিভাগ':'ইতিহাস বিভাগ',0x17473e,ivory)
  }
  path(b,0,-24,11.7,63)
  b.box(0,4.04,.8,11.8,11.86,10.9,0xdddcd2)
  for(const y of [4,8,12]){
    b.box(0,y+.7,6.27,10.64,2.73,.21,glass,'darkglass')
    lattice(b,0,y+.69,6.45,10.72,2.82)
  }
  b.box(0,4.08,5.61,14.4,.36,8.48,0xc2bfb4)
  b.sign(0,4.21,9.9,6.22,.94,'কলা ভবন',0x214b43,ivory)
  b.box(0,15.91,0,12.65,.54,14.3,0xd1cec7)
  b.with(0,16.45,0,0,()=>flag(b,0,0,5.55))
  // Aparajeyo Bangla on the south forecourt.
  b.with(0,0,31,0,()=>{
    b.cyl(0,0,0,6.5,.28,0xb8bbb4,6.5,28,'stone')
    b.cyl(0,.28,0,5.39,.28,0xb8bbb4,5.39,28,'stone')
    b.cyl(0,.56,0,3.78,1.27,0x817764,3.16,8,'stone')
    b.block(0,0,0,9,2.4,9)
    for(let i=-1;i<=1;i++)b.with(i*1.44,1.83,-Math.abs(i)*.41,.19*i,()=>statue(b,i===0?2.26:2.01,i+1))
    b.sign(0,.65,3.52,2.58,.78,'অপরাজেয় বাংলা',0x313333,stone)
  })
  crowd(b,[[2.5,16,.9],[3.3,16.78,-2.29],[-7,39,2],[-5.96,38.7,-1.2],[9.6,23,.12],[8.6,24,.78],[-.6,0,1.64],[-17,6,2.53],[-17.5,6.9,-.75],[-28,20,1]])
}

function minar(b){
  const marble=0xfff8ed,wire=0x4c4240
  b.box(0,-.13,0,80,.151,81,0xb79a81,'tile')
  b.stairs(0,.02,-3.95,54,1.69,7.9,0xb46846)
  b.box(0,0,-21.95,54,1.71,28.1,0xaa5136,'brick')
  b.floor(0,1.71,-21.95,54,28.1)
  for(const s of sides){
    for(let i=0;i<9;i++)b.tree(s*(29+i%3*4),-32+i*8.5,11+(i*7%5))
    b.tree(s*11,-38,15)
    b.tree(s*21,-37,15)
  }
  // The white frames spring from a brick podium. Only the central three
  // supports lean over the plaza, with the disc standing behind the grille.
  b.with(0,1.71,-22,0,()=>{
    for(let i=0;i<64;i++){
      const pt=t=>[5.1*Math.cos(t),6.66+5.1*Math.sin(t),-1.43]
      b.tri([0,6.66,-1.43],pt(i*pi/32),pt((i+1)*pi/32),0xc32c35)
    }
    for(const x of [-3.22,0,3.22]){
      b.box(x,0,0,.69,9,.78,marble)
      for(const s of sides){
        const dx=x+s*.345
        quad(b,[dx,9,-.39],[dx,9,.39],[dx,13,2.77],[dx,13,1.98],marble)
        const z=s*.39
        quad(b,[x-.345,9,z],[x+.345,9,z],[x+.345,13,z+2.37],[x-.345,13,z+2.37],marble)
      }
    }
    b.box(0,12.81,2.39,7.14,.4,.82,marble)
    for(let i=-10;i<=10;i++){
      const x=i*.29
      b.cyl(x,0,0,.04,9,wire,.04,6,'metal')
      b.beam(x,9,0,x,13,2.35,.04,wire)
    }
    b.block(0,0,-.5,7.16,13,2.2)
    for(const s of sides)for(let i=0;i<2;i++){
      const h=i?6.31:8.6
      b.with(s*(6.53+i*3.42),0,1+i*1.27,-s*.29,()=>{
        b.block(0,0,0,1.99,h,.61)
        for(const j of sides)b.box(j*.79,0,0,.49,h,.63,marble)
        b.box(0,h-.32,0,1.65,.33,.63,marble)
        for(let k=-2;k<=2;k++)b.cyl(k*.21,0,0,.029,h-.15,wire,.029,5)
      })
    }
    for(let i=0;i<8;i++){
      const x=(i-3.5)*2.23,z=4+Math.abs(i-3.5)*.68
      b.cyl(x,.019,z,.82,.09,0x38492b,.82,16,'grass')
      for(let j=0;j<16;j++)b.ball(x+.66*Math.cos(j*pi/8),.088,z+.66*Math.sin(j*pi/8),.16,.125,.13,[0xed7721,0xb72b37,0xf2c74e,0xffecd7][(j+i)%4])
    }
  })
  // Alpana in the forecourt. Radial hand-painted petals.
  for(let ring=0;ring<3;ring++)for(let i=0;i<32;i++){
    const t=i*pi/16+ring*.11,r=2.25+ring*1.42
    const p=(a,d)=>[Math.cos(a)*d,.031,9+Math.sin(a)*d]
    quad(b,p(t,r-.56),p(t+.055,r),p(t,r+.56),p(t-.055,r),[0xf3d199,0x964433,0xf5e6ce][ring])
  }
  crowd(b,[[4,7,pi],[-7,6,2.7],[8,13,-2.88],[-4,15,2.77],[2,-14,pi,1.71],[-.46,-13,pi,1.71]])
}

// West-facing library and its reading room.
function library(b){
  const stoneWall=0xd2c8b6
  lawn(b,0,0,86,76)
  path(b,0,21,7.6,33)
  path(b,0,13,82,4)
  path(b,0,-3,74,19)
  for(const s of sides){
    for(const [x,z,h] of [[13,21,10],[30,19,11],[37,30,13],[16,33,8],[39,5,10]])b.tree(x*s,z,h)
    b.box(s*16,0,15.9,22,.78,.75,0x447328,'grass')
    bench(b,s*9,11)
    bench(b,s*23,11)
    b.solid(s*35,0,-3,1,13.83,18,stoneWall)
    b.solid(s*19.2,0,5.38,31.1,4.5,.66,stoneWall)
    for(let i=0;i<7;i++){
      const x=s*(6.2+i*4.35)
      b.box(x,.7,5.39,3.68,3.2,.95,glass,'darkglass')
      lattice(b,x,.71,5.85,3.78,3.11)
    }
    for(let j=0;j<3;j++){
      const x=s*(8+j*9.6)
      b.solid(x,0,-3,6.52,.83,1.25,0x916341,'wood')
      for(let i=-2;i<=2;i++){
        const pos=x+i*1.29
        if(i===0)bench(b,pos,-4.29,pi)
        b.box(pos,.83,-3,.47,.078,.31,i%2?0xb34d39:0x456369,'wood')
        b.box(pos,.91,-3,.45,.03,.3,ivory)
      }
      b.solid(x,0,-9,6.83,2.94,.79,bronze,'wood')
      for(let i=0;i<5;i++){
        b.box(x,.54+i*.51,-8.61,6.72,.06,.13,0x865a3f,'wood')
        for(let k=0;k<18;k++){
          const col=[0xaa6839,0x385547,0x252e38,0xa33930,0x423d53][(k*37+i*31+j)%5]
          b.box(x+(k-8.5)*.36,.09+i*.51,-8.69,.34,.39-.04*((k+i)%3),.27,col,'wood')
        }
      }
    }
  }
  b.solid(0,0,-12.28,71,4.7,.71,stoneWall)
  b.solid(0,4.5,-3.45,71,9.21,17.6,0xa4a091)
  b.box(0,4.06,-1,72,.44,22,stoneWall,'stone')
  for(const y of [4.52,9.13]){
    b.box(0,y+.2,5.45,70,3.74,.2,0x60706f,'glass')
    b.box(0,y+.01,5.99,71,.68,1.55,0xaba190,'stone')
    b.box(0,y+4.18,6.3,72,.37,2.27,stoneWall,'stone')
    for(let i=-10;i<=10;i++){
      b.box(i*3.44,y,6.41,.23,4.58,1.43,stoneWall)
      for(let j=0;j<6;j++)b.box(i*3.44+(j-2.5)*.53,y+.65,5.64,.052,3.55,.13,0x988c78)
    }
  }
  b.box(0,13.72,-2.68,72,.35,20.8,0xcac9bf,'stone')
  for(const s of sides){
    b.solid(s*3.08,0,5.59,1.2,3.45,1.21,bronze,'wood')
    for(let i=0;i<4;i++)b.box(s*(2.19-i*.25),0,5.43,.045,3.07,.06,steel,'metal')
  }
  b.box(0,3,5.59,7.25,.93,1.23,bronze,'wood')
  b.sign(0,3.08,6.24,6.98,.79,'ঢাকা বিশ্ববিদ্যালয় গ্রন্থাগার',bronze,ivory)
  b.sign(0,4.22,10.03,7.4,.81,'DHAKA UNIVERSITY LIBRARY',0x254041,ivory)
  crowd(b,[[-2.8,10,1.23],[-1.81,10.41,-1.89],[6,13,.58],[6.7,14,-2.52],[10,-7,pi],[-16.7,-7.4,pi],[18,0,.5]])
}

// Two black and white magpie robins at the island in front of Curzon Hall.
function doyel(b){
  b.cyl(0,-.04,0,13,.16,0x617b37,13,42,'grass')
  b.cyl(0,.1,0,6.87,.65,0x428ba1,6.87,40,'tile')
  b.cyl(0,.75,0,6.93,.12,stone,6.93,40)
  b.cyl(0,.87,0,6.5,.03,0x5c9390,6.5,40,'glass')
  b.cyl(0,2.3,0,3.67,.66,0xe2ddc7,3.1,31,'stone')
  b.block(0,0,0,11,4,11)
  for(let i=0;i<24;i++){
    const a=pi*i/12
    b.with(6.91*Math.sin(a),.11,6.91*Math.cos(a),a,()=>{
      b.box(0,.47,0,1.81,.11,.06,0xebc244)
      b.ball(0,.08,.04,.4,.155,.06,0x9dcc95)
      b.tri([-.34,.205,.06],[-.57,.39,.06],[-.58,.07,.06],ivory)
      b.ball(.19,.213,.09,.041,.04,.04,charcoal)
    })
  }
  for(const s of sides)b.with(s*1.45,0,0,s<0?0:pi,()=>{
    const black=0x222b2c
    b.cyl(0,.88,0,.43,1.42,0x518481)
    b.ball(0,2.82,0,1.09,.82,.61,ivory)
    b.ball(0,3.6,0,1.12,.54,.61,black)
    b.beam(.34,4,0,.84,4.86,0,.54,black)
    b.ball(.84,4.79,0,.49,.49,.53,black)
    b.beam(1.16,5.36,0,1.7,5.98,0,.07,black)
    for(const k of sides)b.ball(.87,5.35,.517*k,.071,.068,.046,ivory)
    for(const k of sides){
      const p=(t,v)=>[-.13-t*(2.67+k*1.47)-v*.88*Math.sin(t*pi),3.84+t*3.66-v*.68*Math.sin(t*pi),k*(.43+t*1.49)]
      for(let i=0;i<18;i++){
        const a=i/18,c=(i+1)/18
        quad(b,p(a,-1),p(c,-1),p(c,1),p(a,1),black)
        if(i>5&&i<17){
          const q=(t,v)=>{const pt=p(t,v);pt[2]+=k*.02;return pt}
          quad(b,q(a,-.05),q(c,-.05),q(c,.32),q(a,.32),stone)
        }
      }
    }
  })
}

// Student-built noticeboards, ceramic murals and folded concrete brise-soleil
// tucked inside the TSC grid. The shaded entrance and both gallery floors
// retain the same clearances as the walkable collision plan.
function studentArcade(b,span){
  const cool=0x226e80,hot=0xb84027,deep=0x193f45,gold=0xf2ae42
  const scripts=['আবৃত্তি  •  আজ সন্ধ্যা ৬টা','ছবি উৎসব','বিতর্ক  /  নবীনবরণ','পাঠচক্র','নাট্য উৎসব','রক্তদান কর্মসূচি']
  // Alpona petals and an original sunrise-and-river composition. Use
  // flat triangles for the coloured inlays rather than extra materials.
  function river(s,x,z){
    b.with(x,0,z,0,()=>{
      b.box(0,.136,0,4.43,.98,.065,deep,'tile')
      const at=(i,h,d=.039)=>[(i-8)*.27,h+.045*Math.sin(i*.84+s),d]
      for(let i=0;i<16;i++){
        for(let j=0;j<3;j++){
          const h=.248+j*.071
          quad(b,at(i,h),at(i+1,h),at(i+1,h+.052),at(i,h+.052),[cool,ivory,clay][j])
        }
        const t=pi*2*i/16,u=t+pi/8
        const petal=(a,r)=>[s*1.26+Math.sin(a)*r,.757+Math.cos(a)*r,.046]
        b.tri(petal(t,0),petal(t,.246),petal(u,.246),gold)
        b.tri(petal(t,.246),petal(t+.18,.336),petal(u,.246),i%2?ivory:hot)
      }
      const a=(x,y)=>[x*s,y,.049]
      quad(b,a(-1.52,.55),a(.51,.55),a(.19,.416),a(-1.25,.416),charcoal)
      b.tri(a(-.48,1.04),a(-1.2,.59),a(-.48,.59),hot)
      b.tri(a(-.45,1.04),a(.23,.59),a(-.45,.59),ivory)
      for(let i=-5;i<=5;i++)b.box(i*.392,.14,.052,.011,.965,.003,0x97765c)
    })
  }
  for(const s of sides){
    const x=s*20.9
    // Recessed projecting shade blades cap each of the two upper galleries.
    for(const y of [7.05,10.86]){
      b.box(x,y,5.82,28.9,.117,1.87,0xd6d4c6,'stone')
      b.box(x,y-.052,6.688,28.92,.19,.144,ivory)
      for(let i=0;i<6;i++){
        const u=s*(i+1.5)*span
        b.box(u,y-.093,5.49,1.8,.065,.11,0xffdfa2,'light')
      }
    }
    if(b.distant)continue
    for(let i=0;i<6;i++){
      const u=s*(i+1.5)*span
      if(i%2===0)river(s,u,5.701)
      else{
        b.box(u,.159,5.688,4.361,.935,.04,deep,'tile')
        for(let j=-4;j<=4;j++){
          const left=[u+j*.486-.23,.612,5.71],right=[u+j*.486+.23,.612,5.71]
          b.tri(left,right,[u+j*.486,.261,5.71],j%2?cool:hot)
          b.tri(right,left,[u+j*.486,.957,5.71],j%2?ivory:gold)
        }
      }
      b.box(u,3.484,6,4.62,.13,1.01,stone,'stone')
      b.box(u,3.4,6.294,2.4,.107,.121,0xffde9e,'light')
      if(i===1||i===4){
        b.box(u+1.41,1.29,6.12,1.49,1.79,.087,bronze,'wood')
        for(let k=0;k<3;k++){
          const label=scripts[(i+k+(s>0?1:3))%6]
          b.sign(u+1.41,1.44+k*.491,6.171,1.34,.433,label,[hot,deep,cool][k],ivory)
        }
      }
      for(const y of [5.1,8.93]){
        for(let q=-1;q<=1;q++)b.box(u+q*1.29,y,5.374,.071,1.81,1.33,0xc9cfbc,'plaster',s*.39)
      }
    }
    // Prints stitched to the inner reveals at either side of the passage.
    const face=-s*pi/2
    b.with(s*6.453,0,-1.29,face,()=>{
      b.box(0,.713,0,5.22,1.83,.076,bronze,'wood')
      for(let i=-2;i<=2;i++){
        const tint=[0x244a41,0x9c352b,0x343c73,0x82476e,0xb77932][i+2]
        b.box(i*1.014,.78,.044,.972,1.669,.034,ivory)
        b.sign(i*1.014,1.84,.076,.931,.566,scripts[i+2],tint,ivory)
        for(let j=0;j<6;j++)b.box(i*1.014,1.061+j*.11,.075,.76-.063*((i+4+j)%3),.04,.015,j===0?tint:bronze)
      }
    })
  }
  for(let i=-2;i<=2;i++){
    const z=i*2.35
    b.box(0,3.477,z,12.81,.19,.25,0x989b8c)
    for(const s of sides)b.box(2.91*s,3.366,z,2.72,.094,.15,0xffdda4,'light')
  }
  b.room(0,0,0,12.91,3.7,11,3,.78)
  b.sign(-2.26,2.695,-4.8,4.39,.59,'← ক্যাফেটেরিয়া',deep,ivory)
  b.sign(2.28,2.695,-4.8,4.39,.59,'মিলনায়তন →',deep,ivory)
  for(const x of [-4.38,0,4.38])b.box(x,3.255,-4.8,.045,.42,.041,steel)
}
