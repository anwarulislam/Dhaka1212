import * as T from 'three'
import {text,speckle} from './shop-interior-kit.js'
const PI=Math.PI
const ink=0x171a1b,steel=0x98a4af,ivory=0xf7ebd3

function board(k,d,kind,words){
  const tea=kind==='tea',tech=kind==='tech'
  const back=tea?'#292723':tech?'#182941':'#35393a',title=tea?'আজকের মেনু':tech?'SERVICES':'WORKSHOP'
  const img=k.texture(640,768,(ctx,w,h)=>{
    ctx.fillStyle=back;ctx.fillRect(0,0,w,h)
    ctx.strokeStyle=d.fg;ctx.lineWidth=4;ctx.strokeRect(21,21,w-42,h-42)
    text(ctx,title,w/2,122,85,d.fg,w-100)
    ctx.fillStyle=d.fg;ctx.fillRect(62,201,w-124,5)
    words.forEach((item,i)=>{
      const y=291+i*109
      text(ctx,'0'+(i+1),79,y,43,d.fg,60)
      text(ctx,item,146,y,54,'#fff2da',444,tea?'"Noto Sans Bengali"':'Anton','left')
    })
    if(!tech)speckle(ctx,w,h,38000)
  })
  for(const s of [-1,1]){
    k.box(s*3.927,1.973,-.72,.15,1.99,1.71,d.trim)
    k.panel(s*3.835,1.973,-.72,1.575,1.884,img,-s*PI/2,0,true)
  }
}

export function clock(k,x,y,z,offset=0){
  const img=k.texture(256,256,(c,w,h)=>{
    c.fillStyle='#ece0c2';c.fillRect(0,0,w,h)
    c.translate(128,128)
    for(let i=0;i<60;i++){
      c.fillStyle='#29292c'
      if(i%5===0)c.fillRect(-4,-116,8,25)
      else c.fillRect(-1,-116,2,11)
      c.rotate(PI/30)
    }
    c.rotate(-.81+offset);c.fillRect(-4,-71,8,81)
    c.rotate(1.92-offset);c.fillRect(-3,-92,6,103)
    c.rotate(2.61);c.fillStyle='#b31b1b';c.fillRect(-2,-100,4,115)
  })
  k.cyl(x,y,z,.225,.09,ink,k.metal,PI/2)
  const face=k.mesh(k.own(new T.CircleGeometry(.203,48)),k.own(new T.MeshBasicMaterial({map:img,toneMapped:false})),x,y,z+.05)
  face.rotation.z=.032
}

export function fan(k,x,z){
  k.cyl(x,3.23,z,.015,.55,ink)
  k.cyl(x,2.95,z,.125,.112,0x655842,k.metal)
  k.cyl(x,2.89,z,.065,.03,0xd2b466)
  const rotor=new T.Group()
  rotor.name='Ceiling fan'
  rotor.position.set(x,2.95,z);k.feet.parent.add(rotor)
  const blade=k.own(new T.BoxGeometry(.64,.021,.116))
  const grey=k.own(new T.MeshStandardMaterial({color:0x875d34,metalness:.18}))
  for(let i=0;i<3;i++){
    const a=i*PI*2/3,o=new T.Mesh(blade,grey)
    o.rotation.set(.23,a,0,'YXZ')
    o.position.set(Math.cos(a)*.424,0,-Math.sin(a)*.424)
    rotor.add(o)
  }
  return seconds=>{rotor.rotation.y=seconds*4.91}
}

function drinks(k,x,y,z,seed){
  const {cyl}=k
  for(let i=0;i<11;i++){
    const tint=[0x499377,0xa94318,0x96473c,0xe39932,0x448479][(i+seed)%5],a=x+i*.143
    cyl(a,y+.124,z,.055,.247,tint,k.metal)
    cyl(a,y+.114,z,.056,.083,seed%2?0xedb844:0xd9e4c7)
    k.oval(a,y+.232,z,.055,.053,.055,tint,k.metal)
    cyl(a,y+.284,z,.027,.087,tint,k.metal)
    cyl(a,y+.335,z,.03,.019,0xbe4435)
  }
}

export function teaHouse(k,d){
  const {box,cyl,oval,metal,glass,glow}=k
  board(k,d,'tea',['দুধ চা','গরম সিঙ্গারা','গরুর তেহারি','স্থানীয় পরিচিতি'])
  clock(k,1.42,1.65,-3.43)
  const spin=fan(k,-.26,1.08)
  for(const s of [-1,1]){
    for(let j=0;j<5;j++){
      const y=.579+j*.5
      if(j%2)drinks(k,2.94*s-.715,y,-3.185,j)
      else for(let i=0;i<5;i++){
        const x=2.93*s+(i-2)*.304,z=-3.21
        const clr=[0x8b4824,0xd89d44,0xca8542,0xdea36b,0x835132][(i+j)%5]
        cyl(x,y+.168,z,.124,.33,0xc5cdaa,glass)
        cyl(x,y+.146,z,.11,.28,clr)
        for(let t=0;t<6;t++)cyl(x,y+.029+t*.045,z,.116,.012,0x6c391b)
        cyl(x,y+.339,z,.13,.039,s>0?0x9c2626:0xce9a38,metal)
        box(x,y+.142,z+.118,.136,.08,.022,ivory)
        box(x,y+.142,z+.132,.106,.016,.011,0x9f3229)
      }
    }
    box(s*3.69,1.53,2.60,.39,1.54,1.55,d.case)
    for(let j=0;j<3;j++){
      const y=1.21+j*.48
      box(s*3.598,y,2.60,.54,.057,1.55,d.trim)
      for(let i=0;i<7;i++)for(let t=0;t<2;t++)cyl(s*3.54,y+.123+t*.161,2.001+i*.20,.077,.157,t?0xb65226:0xddae77)
    }
  }
  k.shadow(-1.92,1.03,-1.871,2.04,.79)
  for(const x of [2.11,2.72,1.61])k.shadow(x,1.031,-1.874,.82,.76)
  // Warmed glass pastry case with trays and ridged singara.
  box(-1.919,1.071,-1.882,1.53,.079,.65,d.base)
  box(-1.919,1.634,-1.882,1.53,.065,.65,d.trim,metal)
  box(-1.919,1.596,-1.78,1.46,.019,.22,0xffc376,glow)
  box(-1.919,1.354,-1.55,1.53,.539,.019,0xc6eafa,glass)
  for(const x of [-2.649,-1.19])for(const z of [-2.18,-1.556])box(x,1.35,z,.033,.568,.028,d.trim,metal)
  const pastry=k.own(new T.ConeGeometry(.091,.172,4))
  const dough=k.own(new T.MeshStandardMaterial({color:0xda7b13}))
  const tray=new T.InstancedMesh(pastry,dough,21),dummy=new T.Object3D()
  tray.name='Hot singara case'
  k.own(tray);k.feet.parent.add(tray)
  for(let t=0;t<2;t++){
    const y=1.122+t*.25
    box(-1.92,y,-1.87,1.419,.038,.59,steel,metal)
    for(let i=0;i<7;i++)for(let j=0;j<3;j++){
      const x=-2.516+i*.199,z=-2.018+j*.169
      if(t){
        dummy.position.set(x,y+.101,z);dummy.rotation.set(.13,11*i+7*j,.05*i-.13)
        dummy.updateMatrix();tray.setMatrixAt(i*3+j,dummy.matrix)
      }else{
        oval(x,y+.066,z,.092,.058,.079,0xc17a37)
        oval(x,y+.113,z,.062,.013,.054,0xeeb668)
      }
    }
  }
  // Tiffin pots, kettle, stacked saucers and terracotta cups.
  for(let j=0;j<2;j++){
    const x=2.12+j*.60,z=-1.862
    cyl(x,1.17,z,.241,.281,steel,metal)
    cyl(x,1.31,z,.245,.035,ivory,metal)
    oval(x,1.335,z,.22,.037,.217,steel,metal)
    cyl(x,1.39,z,.052,.049,ink)
    for(const s of [-1,1])box(x+s*.245,1.285,z,.078,.039,.115,ink)
  }
  const copper=0xbe7735
  oval(-.712,1.19,-1.87,.221,.172,.205,copper,metal)
  cyl(-.712,1.319,-1.87,.14,.044,0xebba6b,metal)
  cyl(-.712,1.36,-1.87,.034,.045,ink)
  k.ring(-.726,1.337,-1.87,.197,ink)
  cyl(-.477,1.26,-1.87,.043,.261,copper,metal,0,-.874)
  const steam=Array.from({length:7},()=>k.sprite(0,0,0,.07,.16,0xfff4dd,.15))
  for(let i=0;i<6;i++)cyl(1.32,1.04+.025*i,-1.77,.115,.021,ivory,metal)
  for(let i=0;i<6;i++){
    const x=1.564+(i%2)*.136,z=-2.011+Math.floor(i/2)*.151
    cyl(x,1.097,z,.055,.13,0xb15324)
    cyl(x,1.163,z,.06,.013,0xe39043)
    cyl(x,1.17,z,.049,.005,0x552407)
  }
  for(let i=0;i<10;i++)cyl(-1.28+(i%5)*.154,.95+Math.floor(i/5)*.136,-3.08,.064,.129,ivory)
  for(let i=0;i<3;i++){
    const x=.601+.24*i
    cyl(x,1.097,-3.11,.106,.414,[0x33604c,0x903424,0xd5a129][i],metal)
    cyl(x,1.315,-3.11,.108,.029,ivory,metal)
  }
  return t=>{
    spin(t)
    steam.forEach((o,i)=>{
      const u=(t*.53+i/7)%1
      o.position.set(-.39+Math.sin(t*3+u*6)*.072*u,1.38+u*.59,-1.87+u*.045)
      o.material.opacity=Math.sin(u*PI)*.13;o.scale.x=.044+u*.10
    })
  }
}

function device(k,x,y,z,i,s=1) {
  const {box,metal,glow}=k
  const blue=[0x795bff,0x2a90d7,0x2dcec4,0xd24666,0xfd8046][i%5]
  box(x,y+.012,z,.155*s,.023,.144*s,0xe7e6dd,metal)
  box(x,y+.072*s,z-.014,.046*s,.12*s,.042*s,steel,metal)
  box(x,y+.128*s,z+.027*s,.112*s,.207*s,.017*s,ink,metal,0,-.33)
  box(x,y+.128*s,z+.036*s,.104*s,.193*s,.003*s,blue,glow,0,-.33)
  for(let j=0;j<3;j++)box(x,y+(.091+j*.013)*s,z+(.052-j*.0043)*s,.06*s,.007*s,.002*s,ivory,glow,0,-.33)
}

export function byteBazaar(k,d){
  const {box,metal,glow,panel,cyl}=k
  board(k,d,'tech',['COURIER APP','POLICE SCANNER','DASH CAMERA','DELIVERY DESK'])
  const poster=k.texture(512,768,(c,w,h)=>{
    const gradient=c.createLinearGradient(0,0,w,h)
    gradient.addColorStop(0,'#263564');gradient.addColorStop(.45,'#17667c');gradient.addColorStop(1,'#28ede2')
    c.fillStyle=gradient;c.fillRect(0,0,w,h)
    for(let i=0;i<18;i++){
      c.strokeStyle='#ffffff66';c.lineWidth=4;c.beginPath();c.arc(421,649,139+i*14,0,2*PI);c.stroke()
    }
    text(c,'DHAKA',45,182,151,'white',424,'Anton','left')
    text(c,'CONNECT',45,338,138,'#96fff2',424,'Anton','left')
    text(c,'5G    |    ১২১২',44,683,52,'#17233e',360,'Anton','left')
  })
  for(const side of [-1,1]){
    for(let j=0;j<5;j++){
      for(let i=0;i<6;i++){
        const x=side*2.93-.675+i*.271,y=.576+.5*j,z=-3.188
        if(j%2)device(k,x,y,z,i,1.32)
        else{
          box(x,y+.179,z,.211,.35,.15,ivory)
          box(x,y+.175,z+.076,.109,.21,.009,[0x30376e,0x64b2b5,0x4d6477,0x131d32][(i+j)%4])
          box(x-.036,y+.246,z+.082,.024,.039,.004,ink)
        }
      }
    }
    box(side*3.91,1.896,2.177,.141,2.161,1.485,0x101216)
    panel(side*3.832,1.896,2.177,1.417,2.085,poster,-side*PI/2,0,true)
    for(let i=0;i<4;i++){
      const x=side*(1.28+i*.412)
      k.shadow(x,1.029,-1.925,.4,.41)
      device(k,x,1.028,-1.92,i,1.39)
    }
    box(side*2.3,1.039,-1.464,1.81,.024,.056,d.strip,glow)
    box(side*1.92,1.304,-3.40,.041,1.55,.029,d.strip,glow)
    box(side*3.38,.733,.65,.12,.025,5.93,d.strip,glow)
    for(let i=0;i<8;i++){
      const x=side*3.60,z=-1.63+i*.59
      box(x,.887,z,.317,.219,.393,0x101418)
      box(x-side*.15,.93,z,.069,.088,.36,0x34415e,metal)
      box(x-side*.19,.874,z,.015,.017,.277,d.strip,glow)
    }
  }
  for(let i=0;i<3;i++){
    const x=-1.59+i*.378
    box(x,1.053,-1.97,.271,.053,.182,ink,metal)
    cyl(x,1.087,-1.848,.067,.116,ink,metal,PI/2)
    cyl(x,1.087,-1.784,.05,.021,0x346580,metal,PI/2)
    box(x,1.166,-1.97,.06,.179,.042,steel)
    box(x,1.243,-1.97,.178,.027,.083,ink)
  }
  for(const x of [-1.18,1.18]){
    box(x,1.29,-3.147,.069,.787,.036,steel)
    box(x,.916,-3.15,.414,.05,.331,ink)
    box(x,1.544,-3.12,1.13,.612,.066,ink)
  }
  const map=k.texture(512,256,(c,w,h)=>{
    c.fillStyle='#15273e';c.fillRect(0,0,w,h);c.strokeStyle='#305b6f';c.lineWidth=5
    for(let i=0;i<16;i++)c.strokeRect(i*42,32+i%3*11,55,147)
    c.fillStyle='#268dec';c.fillRect(0,0,70,h);c.lineWidth=10;c.strokeStyle='#42f6c9'
    c.beginPath();c.moveTo(80,204);c.lineTo(164,204);c.lineTo(164,135);c.lineTo(261,135);c.lineTo(264,78);c.lineTo(379,78);c.stroke()
    text(c,'GPS  •  DHAKA',w/2,32,27,'#fafeff',238)
  })
  for(const x of [-1.18,1.18])panel(x,1.54,-3.079,1.07,.55,map,0,0,true)
}

function tyre(k,x,y,z,r){
  const {cyl,box,ring,metal}=k
  cyl(x,y,z,r,.172,0x161717,undefined,PI/2)
  ring(x,y,z+.085,r,0x222627)
  cyl(x,y,z+.1,r*.68,.023,steel,metal,PI/2)
  cyl(x,y,z+.117,r*.58,.017,ink,metal,PI/2)
  for(let i=0;i<5;i++){
    const a=i*2*PI/5
    box(x-Math.sin(a)*.31*r,y+Math.cos(a)*.31*r,z+.132,r*.137,r*.564,.028,steel,metal,0,0,a)
  }
  cyl(x,y,z+.151,.17*r,.042,0xd8e2ec,metal,PI/2)
}

export function mirpurMotors(k,d){
  const {box,cyl,metal,glow,ring}=k
  board(k,d,'garage',['MONSOON TYRES','ENGINE TUNE','BODY PAINT','REPAIR SERVICE'])
  const spin=fan(k,.62,1.56)
  for(const side of [-1,1]){
    for(let j=0;j<5;j++)for(let i=0;i<6;i++){
      const x=side*2.93-.68+i*.269,y=.58+j*.5
      if(j%2){
        box(x,y+.156,-3.193,.213,.304,.19,(i+j)%3?0xc5381c:0xf5b731,metal)
        box(x,y+.142,-3.09,.192,.152,.02,ivory)
        box(x,y+.160,-3.076,.133,.045,.012,ink)
        cyl(x+.056,y+.339,-3.198,.037,.071,ink)
        box(x-.031,y+.318,-3.193,.123,.037,.153,steel,metal)
      }else{
        cyl(x,y+.123,-3.173,.102,.245,[0x359cc8,0xff5249,0xc33813,0xfcc526,0xbfac8f,0x407e56][i])
        for(const t of [.038,.25])cyl(x,y+t,-3.173,.11,.023,steel,metal)
        box(x,y+.132,-3.073,.119,.063,.015,ivory)
      }
    }
    for(let j=0;j<4;j++)for(let i=0;i<4;i++){
      const y=.88+j*.233,z=.54+i*.883
      cyl(side*3.58,y,z,.394,.213,ink)
      for(let t=0;t<4;t++)cyl(side*3.58,y-.077+t*.051,z,.40,.025,0x262829)
    }
    box(side*3.38,1.94,1.86,.063,.061,3.56,d.strip,glow)
    box(side*3.97,2.37,1.86,.066,.21,3.65,0xb74124)
  }
  for(const x of [-1.37,1.37])tyre(k,x,1.391,-3.194,.489)
  for(let i=0;i<9;i++){
    const x=-.75+i*.184,y=1.46+Math.cos(i*.84)*.096
    box(x,y,-3.332,.033,.424,.032,steel,metal)
    ring(x,y+.231,-3.325,.054,steel,metal)
    box(x,y-.184,-3.324,.044,.221,.041,i%2?0xcf3021:0x1e1e1e)
  }
  tyre(k,-2.16,1.424,-1.892,.394)
  k.shadow(-2.16,1.03,-1.892,.57,.42)
  k.shadow(-.99,1.03,-1.94,.96,.59)
  for(let i=0;i<5;i++){
    const x=1.406+i*.292,y=1.17
    k.shadow(x,1.03,-1.87,.42,.47)
    cyl(x,y,-1.87,.131,.268,[0xacf4c0,0xc55137,0xffd22f,0x30468d,0x282a30][i],metal)
    for(const p of [-1,1])cyl(x,y+.13*p,-1.87,.135,.028,steel,metal)
    box(x,y,-1.739,.141,.084,.004,ivory)
    ring(x,y,-1.731,.041,ink)
  }
  box(-.99,1.134,-1.947,.604,.212,.329,0x982517)
  box(-.99,1.255,-1.947,.635,.057,.342,0xb12918)
  for(const x of [-1.179,-.801])box(x,1.206,-1.769,.06,.086,.032,steel,metal)
  box(-.99,1.299,-1.947,.215,.064,.056,ink)
  for(let i=0;i<24;i++)box(-3.24+i*.28,.287,-1.423,.136,.196,.007,0xf1be22,undefined,0,0,-.42)
  return spin
}
