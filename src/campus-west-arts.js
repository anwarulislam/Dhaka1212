// Kala Bhaban, the Arts Building. After openly licensed photographs of 1970,
// 2010 and 2021 (notes: tmp/living-dhaka/notes/campus-west.md): pale blue
// wings of four floors with open class corridors behind thin columns, a blank
// tower with three pierced windows, and before it a flat concrete vault over
// the drive, closed towards the forecourt by a wall of six-pointed stars. The
// west wing has six floors. The court behind, the classroom one can walk into
// and all measures between the mapped corners are our reading.
import {path,lawn,bench,flag} from './landmark-du-kit.js'
import {drawSculpture} from './campus-sculptures.js'
import {drawFoot} from './campus-sculptures-plinth.js'
import {arts as plan,bayAt,boards} from './campus-west-plan.js'
import {banyan,bar,deskRow,frame,hedge,lift,noticeBoard,opening,palm,quad,sides,soil,stars} from './campus-west-parts.js'

const {PI,cos,max,min,sin}=Math
const wall=0xc6d9e6,white=0xeef1ee,shade=0xa9b6bd,blue=0xa9c4d6,dark=0x2c383d,door=0x63402b,plinth=0xb9b8ae,floorTint=0xb5afa1,red=0x8d4527,glass=0x3f5a55
const {tower,hall,porch,wing,court,room}=plan,middle=(wing.from+wing.to)/2,length=wing.to-wing.from,floors=[0,1,2,3]
const top=wing.y+wing.storey*4,level=j=>j?wing.y+wing.storey*j:wing.y

// The vault, seen from the forecourt: a low arc over the width of the tower.
const arc=(t,lift=0)=>[-porch.w*cos(t*PI),porch.spring+(porch.crown-porch.spring)*sin(t*PI)+lift]
function vault(b){
  const n=b.distant?8:18,back=tower.front,front=porch.front+.35,under=lift(0xc9d1cf,2.6),skin=lift(0xb8b1a0,1.5),edge=lift(white)
  for(let i=0;i<n;i++){
    const [x,y]=arc(i/n),[u,v]=arc((i+1)/n),h=.26
    quad(b,[x,y+h,front],[u,v+h,front],[u,v+h,back],[x,y+h,back],skin)
    quad(b,[x,y,back],[u,v,back],[u,v,front],[x,y,front],under)
    quad(b,[x,y,front],[u,v,front],[u,v+h,front],[x,y+h,front],edge)
  }
  for(const s of sides){
    b.box(s*(porch.w-.02),porch.spring-.32,(back+front)/2,.3,.62,front-back,0x24282b)
    b.solid(s*(porch.w-.15),0,back+.25,.42,porch.spring-.3,.6,wall)
  }
  if(b.distant)return
  b.sign(porch.w+.15,porch.spring-.27,8.4,4.6,.5,'Arts Building',0x24282b,0xe9e9e2,PI/2)
  b.sign(-porch.w-.15,porch.spring-.27,8.4,3.5,.5,'কলা ভবন',0x24282b,0xe9e9e2,-PI/2)
  // Ribs under the vault, one tube light between them.
  for(const z of [6.1,8.3,10.5])for(let i=2;i<10;i++){const p=arc(i/12),q=arc((i+1)/12);bar(b,[p[0],p[1]-.1],[q[0],q[1]-.1],z,.24,.22,lift(0xb9c3c3,2.6))}
  for(const x of [-2.4,2.4])b.box(x,5.02,7.2,1.25,.07,.12,0xfff4da,'light')
}
// The wall of stars across the drive. People walk round it.
function screen(b){
  const z=porch.front,h=porch.spring-.4,base=0x8fb3a2
  b.solid(0,0,z,porch.w*2+.3,.42,.42,base)
  b.block(0,.4,z,porch.w*2,2.5,.3)
  for(const s of sides){
    b.box(s*2.72,.42,z,.56,h+.1,.36,white);b.box(s*5.42,.42,z,.5,h+.1,.36,white);b.box(s*6.5,.42,z,1.7,h-.1,.28,wall)
    if(!b.distant){stars(b,s*4.08,.42,z+.09,opening(2.16,h),.47,.155,.16,lift(white));frame(b,s*4.08,.42,z+.1,opening(2.16,h),.1,.18,lift(white))}
  }
  b.box(0,.42+h,z,porch.w*2+.1,.34,.4,white)
  if(!b.distant){stars(b,0,.42,z+.09,opening(4.88,h),.47,.155,.16,lift(white))}
}
function face(b){
  const z=tower.front
  b.box(0,4.05,(tower.front+tower.back)/2,tower.w*2,tower.top-4.05,tower.front-tower.back,wall)
  b.box(0,tower.top,(tower.front+tower.back)/2,tower.w*2+.3,.28,tower.front-tower.back+.3,white)
  // Three windows on a ledge with small brackets.
  b.box(0,8.62,z+.22,8.4,.2,.5,blue)
  for(const [x,h] of [[-2.66,3.5],[0,4.2],[2.66,3.5]]){
    const shape=opening(2.02,h,.95)
    if(b.distant){b.box(x,8.9,z+.03,1.9,h-.2,.1,0x7e8f99);continue}
    stars(b,x,8.86,z+.16,shape,.4,.13,.11,lift(white),0x35434b);frame(b,x,8.86,z+.2,shape,.16,.2,lift(blue))
    b.box(x-1.33,8.8,z+.08,.3,3.1,.16,blue)
  }
  b.box(3.99,8.8,z+.08,.3,3.1,.16,blue)
  if(b.distant)return
  for(let i=0;i<9;i++)b.box((i-4)*.98,8.36,z+.16,.16,.27,.34,blue)
  for(const s of sides)for(const j of floors)for(const v of [-.9,2.1]){
    const y=1.75+j*3.8
    b.box(s*tower.w,y,v,.22,1.5,1.35,blue);b.box(s*(tower.w+.05),y+.16,v,.16,1.18,1.02,dark,'darkglass');b.box(s*(tower.w+.12),y+.16,v,.05,1.18,.05,white)
  }
  for(const [s,y,v] of [[1,8.6,.6],[-1,12.3,-2.1]]){b.box(s*(tower.w+.28),y,v,.5,.6,.86,0xdad9d0);b.box(s*(tower.w+.55),y+.08,v,.04,.44,.44,0x50585a,'metal')}
}
// Three doors under the vault. The middle one stands open all day, and the
// side ones only move when a hall full of people goes home.
function doors(b){
  const z=tower.front,y=hall.y,rib=0x5f2f1b
  for(const s of sides){
    b.solid(s*2.05,y,z-.15,.7,4.7,.36,white);b.solid(s*6.5,0,z-.15,2.3,5,.36,white)
    b.solid(s*3.88,y,z-.12,2.96,2.6,.1,red,'wood')
    b.box(s*3.88,y+2.6,z-.12,2.96,.14,.24,rib,'wood');b.box(s*3.88,y,z-.05,2.96,.24,.05,0x23262a,'metal')
    if(!b.distant){
      const leaf=opening(1.4,2.3)
      for(const k of sides){
        const x=s*3.88+k*.74
        for(let i=0;i<7;i++)for(const j of sides){const m=.3+i*.62,r=.62;if(m-r/2>.2&&m<2.35)bar(b,[x+j*.62,y+m],[x,y+min(2.45,m+r)],z-.035,.07,.05,rib)}
        frame(b,x,y+.26,z-.035,leaf,.09,.05,rib)
      }
      const arch=opening(2.9,1.5,.5,4);for(let i=0;i<arch.length;i++)b.tri([s*3.88+arch[i][0],y+2.74+arch[i][1],z-.1],[s*3.88+arch[(i+1)%arch.length][0],y+2.74+arch[(i+1)%arch.length][1],z-.1],[s*3.88,y+3.2,z-.1],glass)
      for(let i=-3;i<4;i++)for(const j of sides)bar(b,[s*3.88+i*.45-j*.3,y+2.76],[s*3.88+i*.45+j*.35,y+4],z-.05,.05,.04,rib)
    }
    // The leaves of the open door are folded back into the hall.
    b.solid(s*1.74,y,z-1,.08,2.6,1.6,red,'wood')
    if(!b.distant)for(let i=0;i<3;i++)b.box(s*1.69,y+.35+i*.8,z-1,.04,.09,1.5,rib,'wood')
  }
  b.box(0,y+2.6,z-.15,3.4,.16,.3,rib,'wood')
  if(!b.distant){for(let i=-3;i<4;i++)for(const j of sides)bar(b,[i*.48-j*.35,y+2.78],[i*.48+j*.45,y+4.3],z-.05,.05,.04,rib)}
  b.box(0,y+2.76,z-.16,3.4,1.75,.05,glass)
}

function passage(b){
  const y=hall.y,mid=(hall.back+5.4)/2
  b.box(0,0,mid,hall.w*2,y,5.4-hall.back,floorTint,'tile');b.floor(0,y,mid,hall.w*2+.4,5.4-hall.back)
  b.stairs(0,0,6.3,hall.w*2,y,1.8,plinth)
  b.stairs(0,0,hall.back-.9,6,y,1.8,plinth,PI)
  for(const s of sides){
    // Ends of the steps and the wall beside them.
    b.solid(s*(hall.w+.12),0,5.2,.28,.62,2.1,plinth,'stone')
    b.solid(s*6.62,0,.5,2.05,4.1,7.1,wall)
    b.solid(s*6.62,0,-10.5,2.05,4.1,8.2,wall)
    b.solid(s*4.3,0,hall.back-.05,2.6,1.35,.2,white)
    if(b.distant)continue
    noticeBoard(b,...boards[s<0?'hallLeft':'hallRight'])
    b.box(s*5.4,y,-12.6,.36,.44,1.9,0x8b6039,'wood');b.block(s*5.4,y,-12.6,.36,.44,1.9)
  }
  if(b.distant)return
  b.room(0,y,-4.6,hall.w*2,3.4,17.4,4,.35)
  for(const z of [-1.5,-6.4,-11.4])b.box(0,3.93,z,.14,.07,1.3,0xfff4da,'light')
}

// One wing: s is the side. Everything a class corridor has, four times.
function side(b,s){
  const at=k=>s*bayAt(k),x=s*middle,out=wing.line,deep=out-wing.wall
  // Rooms behind the corridor. On the ground of the east wing one is open.
  if(s<0||b.distant)b.solid(x,0,(wing.wall-14.6)/2,length,top,14.6+wing.wall,shade)
  else{
    b.box(x,4.05,(wing.wall-14.6)/2,length,top-4.05,14.6+wing.wall,shade)
    b.solid((wing.from+room.from)/2-.06,0,(wing.wall-14.6)/2,room.from-wing.from-.12,4.05,14.6+wing.wall,shade)
    b.solid((room.to+wing.to)/2+.06,0,(wing.wall-14.6)/2,wing.to-room.to-.12,4.05,14.6+wing.wall,shade)
  }
  b.solid(s*(court.w+wing.to)/2,0,(court.back-14.6)/2,wing.to-court.w,top,-14.6-court.back,wall)
  b.solid(s*wing.to/2,0,(court.back-60)/2,wing.to,top,60+court.back,wall)
  b.box(s*wing.to/2,top,-31.3,wing.to,.9,.3,white)
  b.box(x,top,out-.02,length,.95,.3,white);b.box(x,top,(out-60)/2,length+.4,.16,60+out,0xb9bdb9)
  // The corridors: slab and white parapet in one band, tubes on the ceiling.
  for(const j of floors){
    const y=level(j)
    if(j)b.box(x,y-.32,out,length,1.28,.24,white)
    if(j||b.distant)b.box(x,y-.3,(out+wing.wall)/2,length,.3,deep,j?0xc3ccce:floorTint)
    if(b.distant){b.box(x,y+(j?.96:0),out-.35,length,j?2.52:3.4,.2,0x74838b);continue}
    for(let k=0;k<wing.bays;k++){
      const u=at(k),open=s>0&&!j&&(k===1||k===2)
      if(k%2===(j&1))b.box(u,y+3.3,(out+wing.wall)/2,1.3,.07,.13,0xfff4da,'light')
      if(open)continue
      b.box(u-1.55,y,wing.wall+.04,1.06,2.1,.1,door,'wood')
      b.box(u-1.55,y+2.12,wing.wall+.04,1.06,.4,.08,dark,'darkglass')
      b.box(u+.72,y+.95,wing.wall+.03,2.5,1.4,.1,dark,'darkglass')
      b.box(u+.72,y+.86,wing.wall+.1,2.66,.09,.22,white)
      for(const i of j<2?[-.42,.42]:[0])b.box(u+.72+i,y+.95,wing.wall+.07,.06,1.4,.08,white)
    }
  }
  for(let k=0;k<=wing.bays;k++)b.box(s*(wing.from+k*plan.bay),0,out+.02,.34,top+.4,.46,white)
  if(b.distant)return
  ground(b,s)
  // Behind: bands of windows towards the court and the road at the back.
  for(const j of floors){
    const y=level(j)+.9
    b.box(s*court.w,y,(court.back-14.6)/2,.14,1.45,29.6,dark,'darkglass');b.box(s*(court.w-.1),y-.16,(court.back-14.6)/2,.3,.16,31.2,white)
    b.box(s*7,y,court.back+.03,13,1.45,.14,dark,'darkglass');b.box(s*7,y-.16,court.back+.1,14,.16,.3,white)
    b.box(s*(wing.to/2),y,-60.02,wing.to-2,1.45,.14,dark,'darkglass');b.box(s*(wing.to/2),y-.16,-60.1,wing.to,.16,.3,white)
    for(const [i,z] of [-19,-27.5,-38].entries())if((i+j)%3){b.box(s*(court.w-.32),y+.1,z,.5,.62,.9,0xdad9d0);b.box(s*(court.w-.58),y+.18,z,.04,.46,.46,0x50585a,'metal')}
  }
  for(let i=0;i<7;i++)b.box(s*(court.w-.06),0,-16.4-i*4.7,.26,top,.34,white)
  for(let i=1;i<6;i++)b.box(s*i*(wing.to/6),0,-60.06,.34,top,.3,white)
}
function ground(b,s){
  const x=s*middle,out=wing.line,y=wing.y
  b.box(x,0,(out+wing.wall)/2+.1,length+1.9,y,out-wing.wall+.2,floorTint,'tile')
  b.floor(s*(middle-1),y,(out+wing.wall)/2+.1,length+2,out-wing.wall+.2)
  // The low wall towards the lawn, with two ways down.
  let from=wing.from
  const piece=to=>{const w=to-from;b.solid(s*(from+to)/2,0,out,w,y+.72,.24,white);b.box(s*(from+to)/2,y+.72,out,w,.07,.32,blue)}
  for(const k of plan.steps){
    piece(bayAt(k)-1.05);from=bayAt(k)+1.05
    b.stairs(s*bayAt(k),0,out+1.02,2.1,y,1.8,plinth)
  }
  piece(wing.to)
  noticeBoard(b,...boards[s<0?'wingLeft':'wingRight'])
  for(const [k,name] of s<0?[[1,'বাংলা বিভাগ'],[6,'দর্শন বিভাগ']]:[[4,'ইতিহাস বিভাগ'],[7,'ইংরেজি বিভাগ']])
    b.sign(s*bayAt(k)-1.55,y+2.62,wing.wall+.1,1.9,.34,name,0x1f4a6b,0xf4f1e6)
}

// One class with its door open: black board in the west, desks towards it.
function lesson(b){
  const {from,to,front,back,door:gap}=room,y=hall.y,mid=(from+to)/2,pale=0xdfe3da
  b.box(mid,3.98,(front+back)/2,to-from,.08,front-back,0xe9ebe6)
  b.box(mid,0,(front+back)/2,to-from,y,front-back,0xa9a08e,'tile');b.floor(mid,y,(front+back)/2,to-from+.1,front-back+.6)
  b.solid(from-.02,y,(front+back)/2,.1,3.5,front-back,pale);b.solid(to+.02,y,(front+back)/2,.1,3.5,front-back,pale);b.solid(mid,y,back,to-from,3.5,.1,pale)
  const piece=(a,e,h0=0,h=3.5)=>b.solid((a+e)/2,y+h0,front+.12,e-a,h,.24,pale)
  piece(from,gap-.55);piece(gap+.55,15.2);piece(15.2,18,0,.9);piece(18,18.6);piece(18.6,21.4,0,.9);piece(21.4,to)
  for(const [a,e] of [[gap-.55,gap+.55],[15.2,18],[18.6,21.4]])b.box((a+e)/2,y+2.35,front+.12,e-a,1.15,.24,pale)
  for(const u of [16.6,20]){for(let i=-4;i<=4;i++)b.box(u+i*.3,y+.9,front+.14,.03,1.45,.03,0x5c6a68,'metal');b.block(u,y+.9,front+.12,2.8,1.45,.2)}
  b.box(gap-.52,y,front-.5,.06,2.1,.98,door,'wood')
  b.box(from+.06,y+.95,-10.3,.06,1.35,4.2,0x21372f);for(const h of [.9,2.3])b.box(from+.07,y+h,-10.3,.1,.06,4.3,0x7b5434,'wood')
  b.box(from+1,y,-10.3,1.7,.16,5.6,0x9a9384,'stone');b.floor(from+1,y+.16,-10.3,1.7,5.6)
  b.solid(from+1.2,y+.16,-12.1,.62,.78,1.3,0x8d5f38,'wood')
  for(const u of plan.rows)for(const v of plan.aisles)deskRow(b,u,y,v,2.6,PI/2)
  for(const u of [16.4,20.6]){b.box(u,3.55,-10.4,.05,.55,.05,0x59605e,'metal');for(const a of [0,PI/3,PI*2/3])b.box(u,3.5,-10.4,1.5,.025,.16,0xcfcfc6,'metal',a);b.box(u,3.92,-8.1,.13,.06,1.3,0xfff4da,'light');b.box(u,3.92,-12.6,.13,.06,1.3,0xfff4da,'light')}
  b.room(mid,y,(front+back)/2,to-from,3.5,front-back,3.4,.42)
}

function ends(b){
  for(const s of sides){
    const x=s*66
    b.solid(x,0,-4.5,15,top+.9,11,wall);b.box(x,top+.9,-4.5,15.3,.22,11.3,white)
    if(b.distant)continue
    for(const j of floors){
      const y=1.7+j*3.8
      for(const u of [-4.6,-1.5,1.6,4.7]){b.box(x+u,y,1.02,1.4,1.5,.16,blue);b.box(x+u,y+.16,1.09,1.08,1.18,.12,dark,'darkglass')}
      for(const v of [-7,-3.6,-.6]){b.box(s*73.5,y,v,.16,1.5,1.4,blue);b.box(s*73.57,y+.16,v,.12,1.18,1.08,dark,'darkglass')}
    }
    b.box(x-2.9,5.9,1.35,.86,.6,.5,0xdad9d0)
  }
  // Two more floors on the west wing.
  const x=-41.3,w=34.4
  b.box(x,top,-26.6,w,7.6,41.4,wall);b.box(x,top+7.6,-26.6,w+.4,.24,41.8,white)
  for(const j of [0,1]){const y=top+1+j*3.7;b.box(x,y,-5.86,w-1.4,1.7,.16,dark,'darkglass');b.box(x,y-.2,-5.78,w,.2,.36,white);if(!b.distant){b.box(-58.52,y,-26.6,.16,1.6,38,dark,'darkglass');for(let i=0;i<8;i++)b.box(x-w/2+2.2+i*4.28,y,-5.74,.3,1.7,.2,white)}}
}

function forecourt(b){
  lawn(b,0,34,161,70)
  path(b,0,9.8,160,5.4)
  // Two paths run from the drive to the gate, and between them stands the
  // sculpture on its own round square.
  b.cyl(0,-.012,31,12.6,.04,0xb8a28c,12.6,b.distant?12:32,'tile')
  path(b,0,17,5.6,9);path(b,0,57,6.4,25)
  for(const s of sides){
    path(b,s*19.4,33.6,4.6,56.5,-s*.74)
    for(const z of [21,44,57])bench(b,s*11,z,s*PI*.5)
    if(!b.distant)for(const z of [21,44,57])b.box(s*11,-.02,z,1.9,.055,3.4,0xb8a28c,'tile')
    path(b,s*bayAt(2),3.1,2.1,8);path(b,s*bayAt(7),3.1,2.1,8)
  }
  const {at:[x,z],r,h,spread}=plan.banyan
  b.cyl(x,-.02,z,r+1.6,.05,soil,r+1.6,b.distant?10:24,'grass')
  banyan(b,x,z,h,spread)
  if(!b.distant){
    // The round seat, with two gaps to step in.
    const n=20
    for(let i=0;i<n;i++){
      if(i%10===2)continue
      const a=i*PI*2/n,w=2*PI*r/n*1.02
      b.solid(x+r*sin(a),0,z+r*cos(a),w,.4,.55,0xa8523a,'brick',a);b.box(x+r*sin(a),.4,z+r*cos(a),w+.03,.07,.66,0xd3c8b4,'stone',a)
    }
    b.solid(x-6.4,0,z-2.9,.7,.95,.22,0x8f8b80,'stone',.9)
  }
  for(const [u,v,q] of [[-33,34,14.5],[-47,21,12],[62,45,12.5],[-61,33,13],[56,22,12.4],[-36,57,11.5],[73,30,12],[-19.5,20.5,10.5],[19,51,11.5],[-75,18,11]])b.tree(u,v,q)
  for(const [u,v,q] of [[9.4,2.6,11],[10.6,1.2,9.4],[-9.5,2.4,10.4],[-11,.9,11.8],[24.5,.6,8.6],[-26,.5,9.6],[48,.6,9],[-47,.4,8.8]])palm(b,u,v,q)
  if(b.distant)return
  for(const s of sides){
    hedge(b,s*15.6,.3,7.4,.9,.75);hedge(b,s*31,.3,17,.9,.75);hedge(b,s*52.2,.3,8.6,.9,.75)
    hedge(b,s*4.9,17,8.4,.7,.55,PI/2)
    b.cyl(s*2.2,0,14.4,.05,3.15,0x7a2f27,.05,6,'metal');b.cyl(s*6,0,14.2,.05,2.9,0x7a2f27,.05,6,'metal');b.block(s*2.2,0,14.4,.14,2.6,.14);b.block(s*6,0,14.2,.14,2.6,.14)
  }
  // Red bougainvillea climbs over the posts before the wall of stars.
  const pinks=[0xd4476a,0x6f9a44,0xe0607c,0xc93f58,0x5d8a3d,0xe87a8a,0x7ba64d]
  for(let i=0;i<30;i++){
    const t=(i+.5)/30,x=-6.7+13.4*t,low=i%3===2
    b.foliage(x,(low?2.75:3.35)+.75*sin(t*PI)+.2*sin(i*2.7),13.2+.6*sin(i*4.1)+(low?.5:0),.78+.15*sin(i*1.7),low?.6:.5,.7,pinks[(i*3)%7],i*1.7)
  }
  for(const s of sides)for(let i=0;i<3;i++)b.box(s*6+.06*sin(i*3),0+i*.95,14.2-.1*i,.05,1,.05,0x6b5a43,'wood')
}
function yard(b){
  b.box(0,-.03,(court.back-14.6)/2,court.w*2,.06,-14.6-court.back,0x9a8a6e,'stone')
  b.tree(-1.6,-31.5,13)
  if(b.distant)return
  const r=2.3
  for(let i=0;i<10;i++){const a=i*PI/5;b.solid(-1.6+r*sin(a),0,-31.5+r*cos(a),1.46,.42,.5,0xc7cdca,'stone',a)}
}

export function arts(b){
  forecourt(b);vault(b);screen(b);face(b);doors(b);passage(b)
  for(const s of sides)side(b,s)
  if(!b.distant)lesson(b)
  ends(b);yard(b)
  b.with(0,tower.top+.2,-1,0,()=>flag(b,0,0,5.55))
  // Aparajeyo Bangla on the south forecourt.
  b.with(0,0,plan.sculpture[1],0,()=>{
    b.cyl(0,0,0,6.5,.28,0xb8bbb4,6.5,28,'stone')
    b.cyl(0,.28,0,5.39,.28,0xb8bbb4,5.39,28,'stone')
    drawFoot(b,'aparajeyo')
    b.block(0,0,0,9,2.4,9)
    if(b.distant)drawSculpture(b,'aparajeyo',{y:1.83})
  })
}
