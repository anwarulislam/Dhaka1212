import {makePlatter} from './biponi-snacks.js'
import {text,speckle} from './shop-interior-kit.js'
import {nameplate} from './biponi-art.js'

const pi=Math.PI, ink=0x181c20, steel=0xb3c0bf, brass=0xf8bf6f, paper=0xf3e0bc
const designs={
  fabric:['JAMDANI GHAR    •    SAREE   &   PANJABI','#8d222a','#ffda77',0x74152f,0x581f19],
  phone:['DHAKA MOBILE CARE    •    SALES   &   SERVICE','#113150','#8af7ed',0x115762,0x142833],
  fuchka:['MAMAR FUCHKA    •    CHOTPOTI   &   SHERBET','#186247','#ffec8b',0xce5626,0x1b4f42],
  books:['PUTHIGHAR    •    BOOKS   &   STATIONERY','#6b331c','#fff8bf',0x7f442c,0x351d18],
  salon:['SHAPLA SALON    •    HAIR   &   GROOMING','#28303c','#ffe2b6',0x3f302d,0x2b2829],
  cinema:['RUPALI CINEMA    •    TICKET COUNTER','#8e1818','#ffdd7b',0x991432,0x38121b]
}

// Stalls are built in front elevation. Transform into the common instance
// batches at authoring time, rather than cloning geometry for each shop.
function stallKit(k,c){
  const yaw=c.yaw,s=Math.sin(yaw),co=Math.cos(yaw)
  const X=(x,z)=>c.x+x*co+(z-1.35)*s,Z=(x,z)=>c.z-x*s+(z-1.35)*co
  return {
    ...k,
    box(x,y,z,w,h,d,col,m,ry=0,rx=0,rz=0){
      k.box(X(x,z),y+c.y,Z(x,z),w,h,d,col,m,yaw+ry,rx,rz)
    },
    cyl(x,y,z,r,h,col,m){k.cyl(X(x,z),y+c.y,Z(x,z),r,h,col,m)},
    oval(x,y,z,w,h,d,col,m){k.oval(X(x,z),y+c.y,Z(x,z),Math.abs(s)>.5?d:w,h,Math.abs(s)>.5?w:d,col,m)},
    ring(x,y,z,r,col,m){k.ring(X(x,z),y+c.y,Z(x,z),r,col,m,yaw)},
    panel(x,y,z,w,h,map,ry=0,rx=0,lit=false){
      return k.panel(X(x,z),y+c.y,Z(x,z),w,h,map,yaw+ry,rx,lit)
    },
    shadow(x,z,w,h){k.shadow(X(x,z),c.y+.008,Z(x,z),Math.abs(s)>.5?h:w,Math.abs(s)>.5?w:h)},
    light(x,y,z,color,intensity,distance){k.light(X(x,z),y+c.y,Z(x,z),color,intensity,distance)}
  }
}

export function furnishStall(kit,c) {
  const k=stallKit(kit,c)
  const {box,panel,metal,glow,shadow}=k
  const [sub,bg,fg,front,back]=designs[c.id]
  box(0,1.61,-2.53,6.25,3.24,.14,back)
  box(0,.443,0,5.94,.89,.65,front)
  box(0,.94,0,6,.094,.73,back)
  box(0,.091,.32,5.95,.16,.065,back)
  box(0,.84,.33,5.95,.028,.064,brass,metal)
  box(0,2.938,.01,6.19,1.13,.29,brass,metal)
  panel(0,2.95,.171,6.07,1.038,nameplate(k,c.bn,sub,bg,fg),0,0,true)
  box(0,2.378,-1.07,6.18,.056,2.74,back)
  box(0,2.32,-.45,5.52,.047,.092,0xfff6d1,glow)
  for(const sign of [-1,1]){
    const x=sign*3
    box(x,1.236,-1.053,.19,2.47,2.8,back)
    box(x,1.15,.33,.112,2.3,.115,brass,metal)
    shadow(sign*1.43,.32,4.81,1.67)
  }
  k.light(0,2.19,-.12,c.id==='phone'?0xd5f3ff:0xffe9c8,3.6,4.7)
  return decorate[c.id](k)
}
const decorate={fabric,phone,books,fuchka,salon,cinema}
const colors=[0x216662,0x9a2928,0xf7d293,0x214475,0x9c2261,0xefa620,0x14758e,0xc54334,0x3b1b55]
function shelves(k,rows,first,dy,col,z=-2.17) {
  for(let i=0;i<=rows;i++) {
    const y=first+dy*i
    k.box(0,y,z,5.85,.039,.49,col)
    k.box(0,y,z+.249,5.85,.014,.014,brass,k.metal)
  }
}
function folded(k,x,y,z,n,seed) {
  for(let i=0;i<n;i++){
    const c=colors[(i+seed)%colors.length],w=.417-.018*Math.sin(i+seed)
    k.box(x,y+i*.071+.033,z,w,.066,.33,c)
    k.box(x-.143,y+i*.071+.034,z+.166,.026,.064,.009,brass)
    k.box(x-.112,y+i*.071+.034,z+.166,.009,.064,.009,paper)
    k.box(x+.02,y+i*.071+.037,z+.167,.139,.007,.009,0x352733)
  }
}
function fabric(k) {
  const {box,ring,metal}=k
  shelves(k,3,.81,.482,0x784128)
  for(let i=0;i<12;i++){
    const x=-2.64+i*.48
    if(i%3===0)box(x-.236,1.54,-2.14,.023,1.44,.48,0x784128)
    for(let row=0;row<3;row++)folded(k,x,.83+row*.482,-2.094,4+(i+row)%3,5*row+2*i)
  }
  for(const s of [-1,1]){
    for(let i=0;i<4;i++)folded(k,s*(.98+i*.485),.991,.037,1+(i%2)+i,3*i+(s>0?1:3))
    box(1.83*s,2.268,-1.171,2.08,.024,.053,brass,metal)
    for(let j=0;j<3;j++) {
      const x=(1.12+.71*j)*s,z=-1.135,col=colors[(j+(s<0?3:6))%9]
      ring(x,2.213,z,.058,brass,metal)
      box(x,1.583,z,.476,.968,.085,col)
      box(x,2.064,z,.168,.092,.096,brass)
      box(x,1.952,z+.047,.051,.254,.015,brass)
      for(const a of [-1,1]){
        box(x+a*.263,1.792,z,.122,.539,.096,col,undefined,0,0,a*.176)
        box(x+a*.307,1.544,z,.124,.04,.102,brass,undefined,0,0,a*.176)
        box(x+a*.029,2.119,z,.039,.103,.045,brass,metal,0,0,a*.604)
        box(x+a*.18,1.562,z+.042,.016,.926,.007,brass)
      }
      for(let i=0;i<3;i++)box(x,1.142+i*.03,z+.045,.476,.012,.007,brass)
      for(let i=0;i<6;i++)box(x,2.048-i*.04,z+.06,.014,.014,.006,ink,k.metal)
      for(let i=0;i<5;i++)for(const a of [-1,1])box(x+a*.114,1.32+i*.14,z+.045,.019,.019,.006,paper,undefined,0,0,pi/4)
    }
  }
  // A length of kantha laid out over the lip for inspection.
  for(const [x,col] of [[-.26,0x1c5465],[.33,0xb02838]]){
    box(x,1,.062,.535,.018,.636,col)
    box(x,.675,.382,.535,.671,.019,col)
    for(let i=0;i<4;i++)box(x,.398+i*.022,.394,.534,.009,.003,paper)
    for(let i=-2;i<=2;i++)for(let j=0;j<5;j++){
      const a=x+.102*i+(j%2)*.018,h=.545+j*.097
      box(a,h,.396,.039,.039,.004,brass,undefined,0,0,pi/4)
      box(a,h,.399,.019,.019,.004,col,undefined,0,0,pi/4)
    }
  }
}
function phone(k) {
  const {box,ring,glow,metal,glass}=k
  shelves(k,3,.966,.449,0x292f3f)
  for(let i=0;i<22;i++)for(let j=0;j<3;j++){
    const x=-2.634+i*.25,y=1.185+.449*j,c=colors[(i*2+j)%9]
    box(x,y,-2.086,.204,.367,.109,(i+j)%3?paper:0x33435b)
    if(i%3===0){
      ring(x,y+.016,-2.013,.082,ink)
      for(const s of [-1,1])box(x+s*.06,y-.039,-2,.045,.083,.043,c)
    }else{
      box(x,y,-2.024,.137,.268,.035,c)
      box(x-.044,y+.094,-2.003,.031,.044,.01,ink)
    }
  }
  for(const s of [-1,1]){
    const x=1.93*s
    box(x,1.29,0,1.89,.61,.659,0x93cdd3,glass)
    box(x,1.583,0,1.89,.037,.682,steel,metal)
    box(x,1.546,.112,1.8,.021,.376,0xa4ffff,glow)
    for(const a of [-1,1])box(x+.911*a,1.28,.317,.036,.593,.036,steel,metal)
    for(let i=-3;i<=3;i++){
      const dx=x+i*.236
      box(dx,1.06,-.052,.079,.143,.054,ink)
      box(dx,1.178,.018,.177,.347,.029,ink,metal,0,-.364)
      box(dx,1.178,.039,.164,.325,.006,colors[(i+5)%9],glow,0,-.364)
      for(let j=-1;j<=1;j++)box(dx+.039*j,1.085,.08,.021,.02,.006,paper,glow,0,-.364)
      box(dx,1.302,-.002,.041,.009,.007,ink)
      box(dx,1.031,.2,.145,.068,.011,paper,undefined,0,-pi*.2)
    }
  }
  box(.012,1,.028,1.16,.016,.54,0x246193)
  box(-.13,1.022,.03,.164,.015,.312,ink)
  box(-.13,1.034,.03,.14,.014,.232,0x5d723d)
  box(-.13,1.044,.036,.107,.009,.14,steel)
  for(let i=0;i<4;i++)box(.053+.06*i,1.023,0,.014,.017,.294,i%2?ink:brass,metal)
  box(.661,1.099,.028,.173,.221,.243,ink)
  box(.665,1.148,.153,.117,.04,.013,0x8eff86,glow)
}
function books(k) {
  const {box}=k
  const walnut=0x5d321a
  shelves(k,4,.673,.401,walnut)
  for(let i=-3;i<=3;i++){
    box(i*.962,1.445,-2.132,.032,1.66,.49,walnut)
    if(i===3)continue
    for(let j=0;j<4;j++){
      let x=i*.962+.038
      for(let n=0;n<12;n++){
        const h=.207+.133*(.5+.5*Math.sin(j*17+i+n*4)),w=.062+.019*((n+j)%3)
        if(x+w>(i+1)*.962-.025)break
        const y=.699+j*.401
        box(x+w*.5,y+h*.5,-2.067,w-.003,h,.232,colors[(20*i+72+j*5+n)%9])
        box(x+w*.5,y+h-.065,-1.946,w*.8,.014,.009,paper)
        x+=w
      }
    }
  }
  const titles=['শহর','নদী','স্মৃতিকথা','নকশা','কবিতা','বৃষ্টি']
  const palette=['#6a2423','#214145','#133463','#c85f27','#455e42','#753c6a']
  for(let i=0;i<6;i++){
    const x=(i<3?-2.5:.724)+.866*(i%3)
    const top=.988+.044*(i%3+2)
    for(let j=0;j<i%3+2;j++){
      box(x,1.007+j*.044,.014,.46,.036,.372,paper)
      box(x,1.028+j*.044,.014,.471,.006,.396,colors[i])
      box(x,1.008+j*.044,.209,.471,.043,.014,colors[i])
      box(x-.03,1.008+j*.044,.218,.236,.009,.008,brass)
    }
    box(x,top+.216,.022,.326,.437,.052,paper)
    const cover=k.texture(224,320,(c,w,h)=>{
      c.fillStyle=palette[i];c.fillRect(0,0,w,h)
      text(c,titles[i],w/2,74,51,'#ffe2aa',197)
      c.fillStyle='#ffa33b';c.beginPath();c.arc(115,204,63,0,2*pi);c.fill()
      for(let j=0;j<12;j++){
        c.fillStyle='#13232b';c.fillRect(j*22,207+36*Math.cos(i+j*3),22,124)
      }
      c.fillStyle='#f4975c';c.fillRect(47,287,130,4)
      speckle(c,w,h,4800)
    })
    k.panel(x,top+.216,.052,.326,.437,cover)
  }
}

function fuchka(k) {
  const {box,oval,cyl,metal,glass,glow}=k
  // Glass puri case and rows of water, masala and tamarind jars.
  const x=-1.82
  box(x,1.47,0,1.63,.934,.678,0xdbcfc3,glass)
  for(const a of [-1,1])box(x+a*.806,1.47,.319,.048,.94,.048,steel,metal)
  for(let row=0;row<3;row++){
    const y=1.008+row*.299
    box(x,y,0,1.64,.032,.723,steel,metal)
    for(let j=0;j<2;j++)for(let i=0;i<10;i++){
      const dx=x-.682+i*.151,z=.177-j*.223
      oval(dx,y+.087,z,.076,.069,.077,i%3?0xe5a049:0xb96129)
      if(i%2)oval(dx-.073,y+.183,z,.074,.067,.074,0xf2b45e)
    }
  }
  box(x,1.92,0,1.65,.046,.715,steel,metal)
  box(x,1.881,.024,1.45,.024,.122,0xffed8e,glow)
  for(let i=0;i<4;i++){
    const x=1.19+.444*i
    cyl(x,1.189,.008,.181,.391,[0xb46b32,0x37644a,0x98371c,0xe1bd69][i])
    cyl(x,1.233,.008,.191,.167,steel,metal)
    cyl(x,1.394,.008,.205,.033,steel,metal)
    cyl(x,1.424,.008,.046,.055,ink)
  }
  for(const sign of [-1,1]){
    const x=sign*.706
    cyl(x,1.036,.064,.197,.086,steel,metal)
    cyl(x,1.083,.064,.177,.019,sign<0?0x975827:0x378348)
    box(x+.137,1.197,.089,.032,.243,.018,steel,metal,0,0,-.54)
  }
  shelves(k,2,1.104,.476,steel)
  for(let i=0;i<19;i++){
    const x=-2.666+i*.294
    for(let j=0;j<2;j++){
      const y=1.133+.476*j,c=[0x486847,0x90522e,0x31858d,0xa94d24][(i*3+j)%4]
      cyl(x,y+.148,-2.11,.094,.293,c)
      cyl(x,y+.151,-2.11,.096,.083,paper)
      cyl(x,y+.306,-2.11,.053,.068,redCap)
    }
  }
  for(let i=-8;i<9;i++){
    const x=i*.334
    box(x,2.247,.207,.334,.244,.333,i%2?paper:redCap)
    oval(x,2.122,.233,.165,.081,.142,i%2?paper:redCap)
  }
  const menu=k.texture(1024,140,(c,w,h)=>{
    c.fillStyle='#235343';c.fillRect(0,0,w,h)
    c.strokeStyle='#e8cf80';c.lineWidth=4;c.strokeRect(8,8,w-16,h-16)
    text(c,'ফুচকা  ৪৫      •      চটপটি  ৪০      •      শরবত  ২০',w/2,72,63,'#ffec9c',920)
    speckle(c,w,h,7000)
  })
  k.panel(0,.51,.351,4.5,.578,menu,0,0,true)
  return makePlatter()
}
const redCap=0xbe3327
function salon(k) {
  const {box,oval,cyl,panel,metal,glow}=k
  const mirror=k.texture(256,384,(c,w,h)=>{
    const gradient=c.createLinearGradient(0,0,w,h)
    for(const [p,tint] of [[0,'#9fa993'],[.3,'#8ca5ae'],[.31,'#c4d1ce'],[.42,'#d5e2df'],[.43,'#95aaa9'],[.83,'#647774'],[1,'#caba9f']])gradient.addColorStop(p,tint)
    c.fillStyle=gradient;c.fillRect(0,0,w,h)
  })
  for(const s of [-1,1]){
    const x=1.51*s
    box(x,1.599,-2.34,1.54,1.497,.091,brass,metal)
    panel(x,1.599,-2.272,1.39,1.38,mirror)
    for(const sign of [-1,1])box(x+sign*.729,1.62,-2.251,.042,1.376,.039,0xfff5d6,glow)
    box(x,.87,-2.194,1.93,.155,.461,0x442a21)
    box(x,1.009,-1.082,.768,.671,.188,0x862628,undefined,0,.143)
    box(x,1.33,-1.055,.745,.044,.218,brass,metal)
    box(x,1.45,-1.061,.122,.21,.094,steel,metal)
    box(x,1.52,-1.026,.474,.162,.179,0x872c2b)
    for(let j=0;j<5;j++)box(x-.29+j*.145,1.02,-.996,.104,.561,.061,0x9d3b2e)
    const pole=2.563*s
    for(let j=0;j<13;j++)cyl(pole,1.067+j*.088,.01,.113,.089,[0xca343a,0xfefce2,0x24466b,0xfefce2][j%4])
    cyl(pole,2.171,.01,.142,.098,steel,metal)
    oval(pole,2.251,.01,.098,.1,.098,paper,glow)
    for(let i=0;i<6;i++){
      const x=s*(1.39+i*.164),h=.16+i%3*.073
      cyl(x,.992+h/2,.139,.061,h,[0x22493f,0xc3c1aa,0x2c4667][i%3])
      cyl(x,1.01+h,.139,.03,.052,ink)
      cyl(x,1.083,.139,.062,.069,paper)
    }
    for(let j=0;j<4;j++)box(s*.86,1.038+.09*j,.019,.529,.084,.411,j%2?paper:0x2c444b)
  }
  for(let j=0;j<2;j++){
    const x=.017+j*.194
    box(x,1.005,.109,.038,.023,.271,steel,metal,0,0,-.07)
    for(let i=0;i<14;i++)box(x+.041,1.005,-.015+i*.02,.091,.021,.009,ink)
  }
}

// Poster for the game's alley-race short. The art stays in the market
// texture set, so entering the hall doesn't load the film stream.
function racingPoster(k) {
  return k.texture(568,776,(c,w,h)=>{
    const sky=c.createLinearGradient(0,0,0,h)
    sky.addColorStop(0,'#fb451b');sky.addColorStop(.6,'#ffbb38');sky.addColorStop(1,'#11364e')
    c.fillStyle=sky;c.fillRect(0,0,w,h)
    c.fillStyle='#ffe59d';c.beginPath();c.arc(326,351,176,0,2*pi);c.fill()
    for(let i=0;i<24;i++){
      const y=433-60*Math.cos(7*i)-68*Math.sin(i)
      c.fillStyle='#994b38';c.fillRect(i*25,y,26,235)
      c.fillStyle='#ffb956';c.fillRect(i*25+2,y+13,11,12)
    }
    c.fillStyle='#112332';c.fillRect(0,549,w,232)
    c.save();c.translate(266,477);c.rotate(-.181)
    c.strokeStyle='#101c2f';c.lineWidth=31;c.lineJoin='round';c.lineCap='round'
    for(const x of [-144,144]){
      c.beginPath();c.arc(x,0,79,0,pi*2);c.stroke()
      c.beginPath();c.arc(x,0,28,0,pi*2);c.fill()
    }
    c.beginPath();c.moveTo(-143,0);c.lineTo(-47,-83);c.lineTo(64,-108);c.lineTo(143,0)
    c.moveTo(-190,-127);c.lineTo(0,-55);c.lineTo(57,-111);c.stroke()
    c.lineWidth=44
    c.beginPath();c.moveTo(-74,-22);c.lineTo(-3,-78);c.lineTo(-78,-101);c.lineTo(-28,-187)
    c.lineTo(88,-124);c.stroke()
    c.beginPath();c.arc(1,-221,42,0,2*pi);c.fill()
    c.fillStyle='#ffe284';c.fillRect(0,-228,46,12)
    c.restore()
    c.font='800 116px "Noto Sans Bengali"';c.textAlign='center'
    c.fillStyle='#101c2f';c.fillText('গলি কাপ',289,155,520)
    c.fillStyle='#fff5d5';c.fillText('গলি কাপ',282,147,520)
    text(c,'G O L I   C U P',w/2,658,61,'#f8cf62',495)
    text(c,'RUPALI   •   NOW SHOWING',w/2,727,28,'#fff2cc',480)
    speckle(c,w,h,21000)
  })
}
function cinema(k) {
  const {box,oval,panel,metal,glow}=k
  const poster=racingPoster(k)
  box(0,1.49,-1.98,5.96,2.1,.12,0x380f19)
  for(let i=-21;i<=21;i++)box(i*.138,1.668,-1.83,.081,1.586,.16,i%2?0x6d1624:0x8a1d25)
  for(const s of [-1,1]){
    const x=s*2.079
    box(x,1.653,.004,1.242,1.444,.22,0x381a18)
    box(x,1.646,.157,1.096,1.453,.067,brass,metal)
    panel(x,1.657,.197,.993,1.358,poster,0,0,true)
    for(let i=0;i<7;i++)box(s*(.61+i*.139),1.66,.048,.033,1.309,.028,brass,metal)
    box(.555*s,1.647,.053,.092,1.314,.098,brass,metal)
    for(let i=0;i<18;i++)oval((.071+i*.163)*s,2.309,.143,.039,.041,.048,0xffe6a2,glow)
    for(let i=0;i<6;i++){
      const z=.113+i*.03
      box(.347*s,.998+i*.007,z,.209,.007,.113,paper)
      box(.427*s,1.003+i*.007,z,.036,.009,.113,redCap)
    }
  }
  const label=nameplate(k,'আজ চলিতেছে','NOW SHOWING    •    GOLI CUP','#651125','#ffd573')
  panel(0,.511,.339,2.91,.554,label,0,0,true)
}
