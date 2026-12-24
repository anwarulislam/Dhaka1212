import * as T from 'three'
import {assetUrl} from './assets.js'
import { Batch } from './streetlife-geometry.js'

const TAU=2*Math.PI
const ivory=0xe6dec5,cement=0xaaa8a1,dark=0x202327,orange=0xe3431f,teal=0x065449
const rail=0x56616a, yellow=0xf2ad21, timber=0x895c36,bark=0x624532,blue=0x235982
const palette=[teal,blue,orange,0x408980,0x931d1d]
const padma=[0,0,1024,223],padmaBack=[0,228,1024,222],pierSign=[1025,0,1020,221]
const ferrySign=[1025,226,1018,224],beachSign=[0,454,660,191],forestSign=[667,454,667,191]
const villageSign=[1341,454,703,191],frond=[0,660,996,403],cluster=[1000,660,997,997]
const grass=[0,1068,995,282],sand=[0,1358,988,687],paddy=[998,1660,920,378]

function paintAtlas(rand) {
  const c=document.createElement('canvas')
  c.width=c.height=2048
  const ctx=c.getContext('2d')
  ctx.textAlign='center';ctx.textBaseline='middle'
  const rect=(x,y,w,h,fill)=>{
    ctx.fillStyle=fill
    ctx.fillRect(x,y,w,h)
  }
  function direction(tile,bangla,english,bg='#07513f',fg='#f6f1d1') {
    const [x,y,w,h]=tile
    rect(...tile,bg)
    rect(x+6,y+6,w-12,h-12,fg)
    rect(x+12,y+12,w-24,h-24,bg)
    ctx.fillStyle=fg
    ctx.font='bold '+Math.floor(h*.5)+'px "Noto Sans Bengali", sans-serif'
    ctx.fillText(bangla,x+w*.5,y+h*.376,w*.93)
    ctx.font='bold '+Math.floor(h*.236)+'px sans-serif'
    ctx.fillText(english,x+w*.5,y+h*.788,w*.92)
  }
  direction(padma,'পদ্মা সেতু','PADMA BRIDGE  ↑')
  direction(padmaBack,'ঢাকা  ↑','DHAKA  •  SADARGHAT')
  direction(pierSign,'সদরঘাট লঞ্চ টার্মিনাল','SADARGHAT  RIVER  PORT','#214063')
  direction(ferrySign,'এম ভি চাঁদনী','M.V. CHANDNI   •   DHAKA – BARISHAL','#fff0c6','#a7231a')
  direction(beachSign,'কক্সবাজার','←  COX’S BAZAR','#075a81')
  direction(forestSign,'সুন্দরবন','SUNDARBANS  →','#285630','#ffe18a')
  direction(villageSign,'সোনার গাঁও','SONAR GAON','#552f20','#ffe0a4')
  // Long, ragged coconut frond, with transparent slits between the pinnae.
  ctx.save()
  ctx.translate(10,862)
  for(let i=0;i<87;i++) {
    const u=i/87,x=940*u
    const len=Math.pow(Math.sin(u*Math.PI),.55)*152
    for(const s of [-1,1]){
      const q=x+89+rand()*56,dy=(len+rand()*36)*s
      ctx.beginPath();ctx.moveTo(x,0)
      ctx.quadraticCurveTo(x+42,dy*.76,q,dy)
      ctx.quadraticCurveTo(x+83,dy*.88,x+22,0)
      ctx.fillStyle=['#485b1a','#839633','#536d17','#556e25','#937b2b'][Math.floor(rand()*5)]
      ctx.fill()
    }
  }
  ctx.beginPath();ctx.moveTo(5,-4);ctx.lineTo(987,0);ctx.lineTo(0,7)
  ctx.fillStyle='#9b9744';ctx.fill();ctx.restore()
  for(let j=0;j<190;j++){
    const a=rand()*TAU,r=Math.sqrt(rand())*410,x=1498+r*Math.cos(a),y=1154+r*Math.sin(a)
    for(let k=0;k<45;k++) {
      const angle=rand()*TAU,d=rand()*65
      const shade=Math.floor(Math.min(5,Math.max(0,rand()*4.3+1-(y-1154)*.004)))
      ctx.fillStyle=['#1d2e13','#263d18','#354d20','#435829','#557233','#7a8b41'][shade]
      ctx.beginPath();ctx.ellipse(x+Math.cos(angle)*d,y+Math.sin(angle)*d,20*rand()+7,8+rand()*6,angle,0,TAU);ctx.fill()
    }
  }
  for(let j=0;j<1700;j++) {
    const x=54+rand()*862,y=1088+rand()*210
    ctx.fillStyle=['#657928','#c4bb4e','#788032','#848e22'][j%4]
    ctx.beginPath();ctx.moveTo(x,1347);ctx.lineTo(x+rand()*73-29,y);ctx.lineTo(x+12,1347);ctx.fill()
  }
  rect(...sand,'#d6be88')
  rect(...paddy,'#818534')
  for(let i=0;i<45000;i++) {
    const x=rand()*984,y=rand()*684
    rect(x,1358+y,rand()*4,rand()*4,rand()<.5?'#7561423a':'#fff0bc55')
    rect(1000+rand()*917,1660+rand()*372,rand()*15,rand()*8,rand()<.5?'#eee35e56':'#2d4a128a')
  }
  rect(2000,2000,48,48,'#fff')
  const tex=new T.CanvasTexture(c)
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  return tex
}

function spanSign(b,x,y,z,w,h,dir,tile) {
  b.box(x,y,z,w,h,.137,rail)
  const q=z+dir*.077
  b.quad([x-dir*w*.5,y-h*.5,q],[x+dir*w*.5,y-h*.5,q],
    [x+dir*w*.5,y+h*.5,q],[x-dir*w*.5,y+h*.5,q],0xffffff,tile)
}

function bridge(b,lit,white) {
  b.box(0,-.693,251.5,17.83,1.34,161,cement)
  b.box(0,-1.448,251.5,16.82,.29,161,0x5f625e)
  for(const s of [-1,1]) {
    b.box(8.475*s,.191,251.5,.836,.42,161,cement)
    b.box(8.33*s,.696,251.5,.091,.116,161,rail)
    b.box(8.33*s,1.122,251.5,.138,.142,161,0x798386)
    b.box(8.892*s,-.151,251.5,.114,.374,161,ivory)
    b.box(8.61*s,-3.481,251.5,.22,.26,161,0x526067)
    for(let k=0;k<80;k++) {
      const z=172+k*2
      b.box(8.22*s,.213,z,.369,.421,1.985,k%2?dark:yellow)
      b.box(8.34*s,.74,z,.167,.782,.107,rail)
      if(k%3===0)lit.box(8.317*s,.833,z,.134,.138,.173,0xff5a11)
    }
    for(let k=0;k<32;k++) {
      const z=171+k*5
      b.tube([8.61*s,-1.23,z],[8.61*s,-3.47,z+2.5],.16,rail,5)
      b.tube([8.61*s,-3.47,z+2.5],[8.61*s,-1.23,z+5],.16,rail,5)
    }
    for(let k=0;k<9;k++){
      const z=175+k*19
      b.tube([8.611*s,.41,z],[8.611*s,6.66,z],.087,rail,7,.059)
      b.tube([8.611*s,6.66,z],[7.046*s,7.362,z],.065,rail,6,.046)
      b.tube([7.046*s,7.362,z],[5.276*s,7.362,z],.051,rail,6)
      b.box(5.441*s,7.316,z,1.125,.128,.433,0x454b52)
      lit.box(5.45*s,7.248,z,1.061,.061,.371,0xffcd7a)
    }
    white.box(s*7.714,.009,251.5,.133,.013,161,ivory)
    white.box(s*.143,.01,251.5,.116,.014,161,yellow)
    for(let j=0;j<20;j++)white.box(s*4,.01,174+j*8,.143,.013,3.677,ivory)
  }
  for(let j=0;j<2;j++)b.box(0,.002,191.5+j*80,16,.016,.223,dark)
  for(let k=0;k<5;k++){
    const z=171+k*40
    b.box(0,-4.45,z,16.33,2.24,3.12,0x848684)
    b.box(0,-3.33,z,17.59,.33,3.56,cement)
  }
  for(const z of [211,291]){
    for(const s of [-1,1]){
      b.box(9.273*s,13.8,z,1.471,32.4,2.114,0xded8c8)
      b.box(9.29*s,4.092,z,1.85,8.34,2.47,cement)
      b.box(9.22*s,15.913,z,1.567,.31,2.317,0x8e2821)
      b.box(9.22*s,29.894,z,1.573,.39,2.31,0x812721)
      b.box(9.273*s,25.47,z,1.52,.314,2.23,rail)
      b.box(9.273*s,8.132,z,1.935,.48,2.595,0xc6c3b8)
      b.tube([9.273*s,30,z],[9.273*s,30.65,z],.071,rail,5)
      lit.box(9.273*s,30.781,z,.21,.26,.21,0xff1310)
      for(const d of [-1,1]){
        b.box(9.249*s,17.95,z+d*1.06,.403,18.42,.079,0xacb3af)
        for(let k=0;k<9;k++){
          const a=[9.31*s,16.858+k*1.365,z+d*.971]
          const q=[8.898*s,.169,z+d*(6.65+k*3.81)]
          b.tube(a,q,.082,0xcac7b9,6)
          b.tube(q,[8.924*s,q[1]+(a[1]-q[1])*.132,q[2]+(a[2]-q[2])*.132],.156,0x424648,6,.116)
        }
      }
      b.tube([9.22*s,10.65,z],[6.232*s,13.41,z],.357,cement,6)
    }
    b.box(0,13.5,z,18.51,1.21,1.777,ivory)
    b.box(0,25.56,z,18.51,1.24,1.777,ivory)
    for(const d of [-1,1]){
      b.box(0,13.48,z+1.001*d,5.613,2.29,.27,0x00624f)
      b.tube([.33*d,13.48,z+1.087*d],[.33*d,13.48,z+1.17*d],.859,0xc8242d,24,.859,true)
    }
  }
  for(const [z,d,tile] of [[181,-1,padma],[322,1,padmaBack]]){
    for(const s of [-1,1]) {
      b.tube([8.525*s,0,z],[8.525*s,7.302,z],.127,rail,8)
      b.tube([8.525*s,5.39,z],[6.485*s,7.16,z],.061,rail,6)
    }
    b.box(0,7.173,z,17.277,.216,.224,rail)
    spanSign(b,3.654*-d,7.274,z+d*.169,6.336,1.42,d,tile)
  }
}

const waterLevel=-4.44

function launch(b,lights,paint) {
  // Each hull tapers toward the bow and has its own local waterline.
  const stations=[[-16,1.05,2.613],[-13.8,2.737,2.31],[-10,3.323,2.134],[9,3.341,2.053],[13,2.617,1.97],[14,1.949,1.95]]
  for(let i=1;i<stations.length;i++){
    const [z,x,h]=stations[i-1],[z2,x2,h2]=stations[i]
    b.quad([-x,h,z],[x,h,z],[x2,h2,z2],[-x2,h2,z2],0x777270)
    for(const s of [-1,1]){
      b.quad([x*s,h,z],[x2*s,h2,z2],[x2*.922*s,.52,z2],[x*.922*s,.52,z],paint)
      b.quad([x*.922*s,.57,z],[x2*.922*s,.57,z2],[x2*.78*s,-.421,z2],[x*.78*s,-.421,z],0x7e261d)
      b.tube([x*s,h,z],[x2*s,h2,z2],.113,ivory,5)
      b.tube([x*s,h+.764,z],[x2*s,h2+.764,z2],.038,rail,5)
      b.tube([x*s,h,z],[x*s,h+.783,z],.037,rail,5)
    }
  }
  for(const [z,x,h] of [stations[0],stations[5]]){
    b.quad([-x,h,z],[x,h,z],[x*.78,-.39,z],[-x*.78,-.39,z],paint)
    b.tube([-x,h+.766,z],[x,h+.766,z],.037,rail,5)
  }
  b.box(0,3.034,.48,5.013,2.335,22.248,ivory)
  for(let level=0;level<2;level++){
    const y=2.042+level*2.25
    b.box(0,y+1.197,level?1.14:.332,4.751,2.127,level?18.029:21,ivory)
    b.box(0,y+2.241,.342,6.46,.277,23.563,ivory)
    b.box(0,y+2.213,.342,6.51,.113,23.608,paint)
    for(const s of [-1,1]){
      const x=3.1*s
      b.tube([x,y+.927,-11.175],[x,y+.927,12.182],.046,ivory,5)
      b.tube([x,y+.52,-11.175],[x,y+.52,12.182],.028,ivory,4)
      for(let k=0;k<14;k++){
        const z=-11.024+k*1.755
        b.tube([x,y,z],[x,y+2.267,z],.049,ivory,5)
        if(k>0&&k<13&&(!level||k>1&&k<12)){
          b.box(s*(level?2.39:2.521),y+1.239,z,.057,.937,1.379,0x203139)
          b.box(s*(level?2.424:2.547),y+1.236,z,.059,.946,.059,cement)
          if(k%4===0)lights.box(s*(level?2.432:2.56),y+1.239,z-.31,.039,.89,.583,0xffb75f)
        }
      }
      if(level===0)for(let k=0;k<6;k++){
        const z=k*3.56-9
        b.tube([s*3.29,1.52,z],[s*3.59,1.52,z],.457,blackRubber,12,.457,true)
        b.tube([s*3.29,1.52,z],[s*3.603,1.52,z],.247,paint,10,.247,true)
      }
    }
  }
  b.box(0,5.337,-9.56,5.01,2.054,3.353,ivory)
  b.box(0,5.665,-10.962,5.104,.928,.691,0x24363f)
  for(let j=-2;j<=2;j++)b.box(j*.956,5.671,-11.319,.079,.933,.093,ivory)
  spanSign(b,0,4.78,-11.294,4.541,.89,-1,ferrySign)
  spanSign(b,0,3.289,11.649,4.562,1.016,1,ferrySign)
  b.box(0,6.527,-9.868,5.473,.213,4.296,paint)
  for(const s of [-1,1]){
    b.tube([1.714*s,6.627,6.943],[1.714*s,8.924,7.769],.579,paint,12,.517,true)
    b.tube([1.714*s,8.434,7.582],[1.714*s,9.119,7.816],.544,dark,12,.544,true)
    b.box(s*2.901,6.852,.238,.511,.474,3.628,orange)
  }
  b.tube([0,6.617,-8.775],[0,10.032,-8.775],.069,rail,6)
  b.box(0,9.342,-8.775,1.972,.092,.094,ivory)
  b.box(0,8.147,-8.775,2.9,.104,.131,ivory)
  lights.box(0,10.06,-8.775,.221,.276,.211,0xff3b1e)
}
const blackRubber=0x171a1d

function dinghy(b,paint,sail){
  const sides=[]
  for(let j=0;j<=14;j++) {
    const t=j/7-1
    sides.push([t*4.54,(1-t*t)*1.047+.132,.461+t*t*.664])
  }
  for(let i=1;i<sides.length;i++) {
    const [z,w,h]=sides[i-1],[q,v,f]=sides[i]
    for(const s of [-1,1]){
      b.quad([w*s,h,z],[v*s,f,q],[v*.622*s,-.109,q],[w*.622*s,-.109,z],paint)
      b.tube([w*s,h,z],[v*s,f,q],.064,bark,5)
    }
    b.quad([-w,h-.137,z],[w,h-.137,z],[v,f-.137,q],[-v,f-.137,q],0x432b1e)
    if(i%2===0)b.box(0,h,z,w*1.949,.063,.319,timber)
  }
  if(sail) {
    b.tube([0,.43,0],[0,6.336,0],.069,bark)
    b.tube([0,.992,-3.722],[0,5.868,-.186],.051,bark)
    for(let i=0;i<8;i++){
      const t=i/8,q=(i+1)/8
      const a=t=>[Math.sin(t*Math.PI)*.576,1+4.88*t,-3.745+3.585*t]
      const c=t=>[Math.sin(t*Math.PI)*.755,1.416+4.592*t,3.263-3.264*t]
      b.quad(a(t),c(t),c(q),a(q),i===5?orange:ivory)
    }
  }else{
    for(let i=0;i<7;i++){
      const a=TAU*i/14,q=TAU*(i+1)/14
      const p=(t,z)=>[Math.cos(t)*.912,.5+Math.sin(t)*1.172,z]
      b.quad(p(a,-1.75),p(q,-1.75),p(q,1.014),p(a,1.014),i%2?0x926537:0x9f773d)
    }
    b.tube([-.664,.84,1.871],[1.845,.109,3.623],.037,bark)
  }
}

function dock(b,lit,x) {
  b.box(x,-1.274,177,17.44,.712,12.13,0x80796e)
  b.box(x,-1.402,189,6.27,.522,14,0x847a6f)
  for(let i=0;i<48;i++) b.box(x,-1.079,183.283+i*.276,6.078,.101,.262,timber)
  for(let i=0;i<7;i++) b.box(x,-.522-i*.139,171.338+i*.422,15.66,.976,.45,cement)
  for(const s of [-1,1]){
    for(let j=0;j<7;j++){
      b.tube([x+3*s,-4.62,172+j*4],[x+3*s,-.072,172+j*4],.144,0x585350,8,.144,true)
      if(j<4)b.tube([x+7.79*s,-4.711,172+j*3.423],[x+7.79*s,2.838,172+j*3.423],.154,rail,8)
    }
    b.tube([x+3*s,-.208,172],[x+3*s,-.208,196],.046,0x726c5f,6)
    b.tube([x+8.345*s,2.733,171],[x,4.113,171],.13,0x71553d)
    b.quad([x+8.797*s,2.751,171],[x,4.161,171],[x,4.161,183.365],[x+8.797*s,2.751,183.365],0x316064)
    b.box(x+8.772*s,2.676,177.139,.136,.308,12.367,rail)
    lit.box(x+3.714*s,2.642,177,.11,.084,9.313,0xffe1a2)
  }
  spanSign(b,x,3.214,170.867,8.657,1.642,-1,pierSign)
  spanSign(b,x,3.214,183.403,8.657,1.642,1,pierSign)
  for(let j=0;j<7;j++)b.box(x+4.258+j%3*.92,-.378+Math.floor(j/3)*.918,179.321,.891,.904,.84,0xa36e3a)
}

function palm(b,leaves,x,z,h,rand) {
  const tilt=(rand()-.5)*h*.572,forward=(rand()-.5)*h*.338
  let p=[x,-.215,z]
  for(let j=1;j<=12;j++){
    const t=j/12,r=.243*(1-t*.527)
    const q=[x+tilt*Math.sin(t*1.64),h*t,z+forward*t]
    b.tube(p,q,r,j%2?0x745438:0x795b41,7,r-.007)
    b.tube(p,[(p[0]*5+q[0])/6,(p[1]*5+q[1])/6,(p[2]*5+q[2])/6],r+.008,0x543e27,7)
    p=q
  }
  for(let j=0;j<14;j++){
    const a=j*2.4+rand()*.32,l=h*(.32+rand()*.25),sway=rand()*.7
    const height=j<5?1.2:j<10?.56:-.21
    const at=(t,u)=>{
      const q=a+t*sway*.536
      return [p[0]+Math.cos(q)*l*t-Math.sin(q)*u,
        p[1]+l*t*(height+.48-1.115*t)-Math.abs(u)*.185,
        p[2]+Math.sin(q)*l*t+Math.cos(q)*u]
    }
    for(let k=0;k<4;k++){
      const t=k/4,q=(k+1)/4,w=l*.184
      leaves.quad(at(t,-w),at(q,-w),at(q,w),at(t,w),j>10?0xceb475:0xffffff,[frond[0]+frond[2]*t,frond[1],frond[2]/4,frond[3]])
    }
    if(j<4)b.oval(p[0]+Math.cos(a)*.266,p[1]-.25,p[2]+Math.sin(a)*.266,.118,.175,.124,0x654822,6)
  }
}

function mangrove(b,leaves,x,y,z,h,rand,near=true) {
  const a=[x,y+h*.34,z],q=[x+.27,y+h*.81,z]
  b.tube([x,y-2.4,z],q,h*.052,0x47372b,6,h*.012)
  for(let j=0;j<(near?7:3);j++){
    const t=j*2.39,r=h*(.12+rand()*.21),sx=Math.cos(t),sz=Math.sin(t)
    const e=[x+sx*r,y+h*(.691+rand()*.4),z+sz*r]
    b.tube(q,e,h*.018,bark,5,.053)
    if(near){
      const p=[x+sx*r*.68,y+h*.211,z+sz*r*.68]
      b.tube(a,p,h*.021,bark,5,.067)
      b.tube(p,[x+sx*r,y-1.477,z+sz*r],.077,bark,5,.024)
    }
    for(let k=0;k<3;k++){
      const u=t+k*1.04,l=h*.389,c=Math.cos(u)*l,s=Math.sin(u)*l,w=k===2?.1:.77
      const [px,py,pz]=e
      const dx=k===2?s*.71:0,dz=k===2?-c*.71:0
      leaves.quad([px-c+dx,py-l*w,pz-s+dz],[px+c+dx,py-l*w,pz+s+dz],
        [px+c-dx,py+l*w,pz+s-dz],[px-c-dx,py+l*w,pz-s-dz],
        j%2?0xd0d698:0xffffff,cluster)
    }
  }
}

function hut(b,x,z,col,rand){
  const w=3+rand()*.77,d=2.193+rand()*1.5
  b.box(x,.202,z,2*w+.61,.58,2*d+.67,0x8b6e47)
  b.box(x,1.834,z,w*2,2.707,d*2,col)
  b.box(x,1.596,z-d-.055,1.153,2.251,.13,bark)
  b.box(x,1.408,z-d-.111,.928,1.98,.093,0x281f1b)
  for(const s of [-1,1]){
    for(let j=-1;j<=1;j++)b.box(x+w*.56*s+j*.298,1.976,z-d-.054,.238,.913,.093,0x273534)
    b.box(x+w*.56*s,2.497,z-d-.141,1.31,.101,.44,timber)
    b.box(x+w*.56*s,1.483,z-d-.087,1.14,.103,.22,timber)
    b.tube([x+(w+.087)*s,.154,z-d-.68],[x+(w+.087)*s,2.946,z-d-.68],.083,bark,5)
    b.quad([x-(w+.589),2.957,z+s*(d+1.02)],[x+w+.589,2.957,z+s*(d+1.02)],
      [x+w-.316,4.016,z],[x-w+.316,4.016,z],0x657376)
    b.quad([x+s*(w+.589),2.957,z-(d+1.02)],[x+s*(w+.589),2.957,z+d+1.02],
      [x+s*(w-.316),4.016,z],[x+s*(w-.316),4.016,z],0x556a70)
    for(let j=-12;j<=12;j++) {
      const t=j/12
      b.tube([x+t*(w+.589),2.977,z+s*(d+1.034)],[x+t*(w-.316),4.036,z],.023,0x8a9b9d,4)
    }
  }
  b.tube([x-w+.326,4.033,z],[x+w-.326,4.033,z],.116,0x8c9497,6)
}

function deckChair(b,x,y,z,color){
  for(const s of [-1,1]){
    b.tube([x+.349*s,y,z-.536],[x+.349*s,y+.895,z+.943],.039,timber,5)
    b.tube([x+.349*s,y,z+.689],[x+.349*s,y+.38,z-.872],.041,timber,5)
  }
  b.quad([x-.354,y+.337,z-.87],[x+.354,y+.337,z-.87],[x+.354,y+.227,z-.152],[x-.354,y+.227,z-.152],color)
  b.quad([x-.354,y+.227,z-.152],[x+.354,y+.227,z-.152],[x+.354,y+.872,z+.91],[x-.354,y+.872,z+.91],color)
}

function umbrella(b,x,y,z,col){
  b.tube([x,y-.211,z],[x,y+2.645,z],.035,ivory,6)
  for(let i=0;i<14;i++){
    const a=i*TAU/14,q=(i+1)*TAU/14
    const p=(t,r,h)=>[x+Math.cos(t)*r,y+h,z+Math.sin(t)*r]
    const c=i%2?ivory:col
    b.quad(p(a,1.888,1.892),p(q,1.888,1.892),p(q,1.744,2.16),p(a,1.744,2.16),c)
    b.quad(p(a,1.744,2.16),p(q,1.744,2.16),p(q,.15,2.656),p(a,.15,2.656),c)
  }
  for(const s of [-1,1])deckChair(b,x+.784*s,y,z-.144,col)
}

function watchtower(b,x,z) {
  for(let i=0;i<4;i++) {
    const p=(s,y)=>[x+Math.cos((i+s)*Math.PI/2+.785)*3.22,y,z+Math.sin((i+s)*Math.PI/2+.785)*3.22]
    b.tube(p(0,-.81),p(0,9.748),.137,bark,7)
    for(const y of [0,3.153]){
      b.tube(p(1,y),p(0,y+3.13),.083,timber,6)
      b.tube(p(0,y),p(1,y+3.13),.083,timber,6)
    }
    for(const y of [6.611,7.143,7.446,9.51])b.tube(p(0,y),p(1,y),.074,timber,6)
    const a=[x,11.694,z]
    b.quad(p(0,9.524),p(1,9.524),a,a,0x746f45)
  }
  b.box(x,6.471,z,5.387,.26,5.395,timber)
  b.box(x,3.185,z,4.817,.23,4.806,timber)
  for(let i=0;i<20;i++)b.box(x+2.75,.15+i*.32,z-2.438+i*.244,.796,.13,.287,timber)
}

function coastRoad(b,w,lights) {
  b.box(0,-.34,340,330,.625,16.108,0x7f776b)
  for(const s of [-1,1]){
    b.box(0,-.087,340+9.193*s,330,.097,2.415,0x998462)
    for(const d of [-1,1])w.box(86.453*d,.009,340+7.643*s,147,.012,.134,ivory)
    w.box(0,.011,340+s*.139,320,.012,.112,yellow)
    for(let j=-19;j<=19;j++)w.box(j*8,.01,340+s*4,3.66,.014,.138,ivory)
    for(let i=0;i<30;i++){
      const x=s*(13.266+i*5.145),z=331.285
      b.tube([x,-.16,z],[x,.875,z],.103,ivory,7,.091,true)
      b.tube([x,.356,z],[x,.681,z],.111,dark,7,.098)
      lights.box(x,.542,z+.09,.058,.081,.024,0xff5214)
    }
    const signX=s*5.118,z=350.311
    for(const d of [-1,1])b.tube([signX+d*1.79,-.26,z],[signX+d*1.79,3.48,z],.067,rail,6)
    spanSign(b,signX,2.851,z,5.562,1.469,-1,s>0?beachSign:forestSign)
    for(let k=-6;k<=6;k++)b.box(s*161.052,.417,340+k*1.12,.861,.873,1.106,k%2?yellow:dark)
  }
}

function rural(b,leaves,rand) {
  // A raised causeway separates rice paddies from the river.
  b.box(0,-.818,339.913,332,1.465,20.308,0x8d8646)
  b.box(1.657,-.85,444,199,1.41,190,0x878535)
  for(let j=0;j<7;j++)for(let k=0;k<8;k++){
    const x=-96+k*24,z=350+j*24
    b.quad([x,-.097,z],[x+24,-.097,z],[x+24,-.097,z+24],[x,-.097,z+24],
      [0xffeea9,0xb7bb74,0xf0f194,0xfff8bf,0xdada99][Math.floor(rand()*5)],paddy)
    b.box(x,.016,z+12,.676,.272,24,0x65522f)
    b.box(x+12,.017,z,24,.271,.587,0x675934)
    if(j<2)for(let i=0;i<48;i++) {
      const a=x+rand()*21.5,t=z+rand()*24
      leaves.quad([a,.001,t],[a+2.416,.001,t],[a+2.513,.753,t+.1],[a,.753,t+.1],0xffed9a,grass)
    }
  }
  for(let i=0;i<58;i++){
    const x=rand()*178-88,z=rand()>.32?350.694+rand()*3:329.69
    if(Math.abs(x)<12||Math.abs(x+36)<4)continue
    palm(b,leaves,x,z,5.461+rand()*5.211,rand)
  }
  for(let i=0;i<15;i++) {
    const x=-80+i*11.6,z=358.75+rand()*8
    if(i%4!==2)hut(b,x,z,[0xd5a55b,0xae6039,0x8faba1,0xae4e2e][i%4],rand)
    mangrove(b,leaves,x+4,-.07,z+3,7+rand()*5.146,rand,false)
  }
  for(let i=0;i<42;i++)mangrove(b,leaves,rand()*201-106,-.09,391+rand()*33,8+rand()*7,rand,false)
  for(const x of [-65,-25,22,64]){
    for(let j=0;j<13;j++){
      b.tube([x+j,-.097,351],[x+j,1.12,351],.052,bark,5)
      if(j<12)for(let k=0;k<2;k++)b.tube([x+j,.527+k*.39,351],[x+j+1,.527+k*.39,351],.039,timber,5)
    }
  }
  for(const d of [-1,1])b.tube([-36+d*2.317,-.08,350.631],[-36+d*2.317,2.78,350.631],.071,timber)
  spanSign(b,-36,2.213,350.63,5.362,1.426,-1,villageSign)
  // A pair of modest utility lines along the field edge.
  for(let i=0;i<12;i++){
    const x=i*24-132
    b.tube([x,-.052,350.737],[x,6.47,350.737],.131,cement,7,.086)
    b.box(x,6.246,350.737,.122,.118,1.851,bark)
    if(i===11)continue
    for(let k=0;k<3;k++){
      const p=t=>[x+t*24,6.29-.839*4*t*(1-t),350.09+k*.671]
      for(let m=0;m<6;m++)b.tube(p(m/6),p((m+1)/6),.021,dark,3)
    }
  }
}

function beach(b,leaves,rand) {
  for(let i=0;i<4;i++){
    const x=93+i*20,z=350
    b.quad([x,-.092,z],[x+20,-.092,z],[x+20,-.186,369],[x,-.186,369],0xf7f3ec,sand)
    b.quad([x,-.186,369],[x+20,-.186,369],[x+20,-5.305,414],[x,-5.305,414],0xfff9f2,sand)
    b.quad([x,-.069,330],[x+20,-.069,330],[x+20,-5.31,283],[x,-5.31,283],0xfffbec,sand)
  }
  for(let i=0;i<9;i++){
    const x=101+i*7.313,z=318+rand()*8.71
    umbrella(b,x,-.069-(330-z)*.1115,z,palette[i%5])
    umbrella(b,x+1,-.16,355+rand()*6,palette[(i+2)%5])
    palm(b,leaves,x+2,329.343,6.42+rand()*4,rand)
    if(i%2)palm(b,leaves,x-1,364,7.41+rand()*4,rand)
  }
  b.box(169,-.75,340,8,1.29,20,0xcab17c)
  b.quad([173,-.08,330],[173,-.086,350],[221,-5.31,414],[221,-5.31,283],0xf9f1df,sand)
  for(const s of [-1,1])palm(b,leaves,168,340+s*5.722,7.71+rand()*3,rand)
  b.box(164,2.943,340,.19,1.725,6.271,rail)
  for(const s of [-1,1])b.tube([164,-.15,340+s*2.5],[164,3.7,340+s*2.5],.091,rail)
  b.sign(163.89,2.944,340,6.26,1.715,beachSign)
  for(let i=0;i<3;i++)hut(b,115+i*12,364,0x8e5c3b,rand)
}

function forest(b,leaves,rand) {
  b.box(-193,-1.587,352,201,2.78,45,0x575022)
  b.box(-246,-2.472,326,112,4.33,67,0x443916)
  b.quad([-94,-.202,374],[-292,-.202,374],[-292,-5.614,394],[-94,-5.614,394],0x484626)
  for(let k=0;k<112;k++){
    const x=-99-rand()*166,z=rand()*22+351.842
    mangrove(b,leaves,x,-.16,z,6.611+rand()*9,rand,k<35)
  }
  for(let j=0;j<68;j++){
    const x=-101-rand()*146,z=302+rand()*27
    mangrove(b,leaves,x,Math.min(-.16,(z-330)*.227),z,6.412+rand()*7,rand,j<27)
  }
  for(let j=0;j<24;j++)mangrove(b,leaves,-168-rand()*15,-.14,328+rand()*24,9+rand()*4,rand,j<8)
  watchtower(b,-137,354.265)
  for(const s of [-1,1])b.tube([-164,-.21,340+s*2.33],[-164,3.431,340+s*2.33],.135,bark)
  b.box(-164,2.662,340,.202,1.747,6.206,timber)
  b.quad([-163.887,1.802,343.06],[-163.887,1.802,336.94],[-163.887,3.521,336.94],[-163.887,3.521,343.06],0xffffff,forestSign)
}

export function rippleField(rand) {
  // A seamless periodic height field. Reuse its gradients at two different
  // directions and speeds, so no texture fetches depend on the camera.
  const size=256, h=new Float32Array(size*size)
  for(const n of [4,8,16,32,64,128]){
    const field=Float32Array.from({length:n*n},rand)
    const f=(i,j)=>field[(i%n)+(j%n)*n]
    for(let y=0;y<size;y++)for(let x=0;x<size;x++){
      const u=n*x/size,v=n*y/size,i=Math.floor(u),j=Math.floor(v)
      const a=(u-i)**2*(3-2*(u-i)),t=(v-j)**2*(3-2*(v-j))
      h[x+size*y]+=((1-t)*(f(i,j)*(1-a)+f(i+1,j)*a)+t*(f(i,j+1)*(1-a)+f(i+1,j+1)*a))/n
    }
  }
  const data=new Uint8ClampedArray(size*size*4)
  const get=(x,y)=>h[(x&255)+((y&255)<<8)]
  for(let y=0;y<size;y++)for(let x=0;x<size;x++) {
    const i=4*(x+y*size)
    data[i]=128+5600*(get(x+1,y)-get(x-1,y))
    data[i+1]=128+5600*(get(x,y+1)-get(x,y-1))
    data[i+2]=get(x,y)*511
    data[i+3]=255
  }
  const tex=new T.DataTexture(new Uint8Array(data.buffer),size,size)
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter
  tex.generateMipmaps=true;tex.needsUpdate=true
  return tex
}

function riverWater(rand,clock,sun) {
  const waves=rippleField(rand)
  const mat=new T.MeshStandardMaterial({roughness:.214,metalness:.164,color:0x23413b})
  mat.onBeforeCompile=shader=>{
    shader.uniforms.riverSeconds=clock
    shader.uniforms.riverSun=sun
    shader.uniforms.rippleField={value:waves}
    shader.vertexShader='uniform float riverSeconds; varying vec2 riverXZ;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>',`
      #include <begin_vertex>
      riverXZ=(modelMatrix*vec4(position,1.)).xz;
      transformed.y+=.113*sin(dot(riverXZ,vec2(.335,.69))+riverSeconds*1.23)
                   +.071*cos(dot(riverXZ,vec2(.13,-.741))+riverSeconds*1.496);
    `)
    shader.fragmentShader='uniform sampler2D rippleField; uniform float riverSeconds; uniform float riverSun; varying vec2 riverXZ;\n'+shader.fragmentShader
      .replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        vec3 flowA=texture2D(rippleField, riverXZ*vec2(.063,.136)+riverSeconds*vec2(.007,.03)).rgb;
        vec3 flowB=texture2D(rippleField, riverXZ.yx*vec2(.192,.117)+riverSeconds*vec2(-.048,-.011)).rgb;
        vec2 perturb=(flowA.rg-.5)*vec2(.17,.42)+(flowB.gr-.5)*vec2(.157,.213);
        vec3 riverNormal=normalize(vec3(perturb.x,1.,perturb.y));
        normal=normalize(mat3(viewMatrix)*riverNormal);
        float estuary=smoothstep(68.,217.,riverXZ.x);
        float pierShade=1.-.57*(1.-smoothstep(7.,14.,abs(riverXZ.x)))*step(riverXZ.y,332.);
        vec3 riverTint=mix(diffuseColor.rgb,vec3(.016,.163,.178),estuary);
        float bank=min(abs(riverXZ.y-291.),abs(riverXZ.y-406.));
        float foam=1.-smoothstep(.2,2.5,abs(bank-1.3+flowA.b*1.67+1.06*sin(riverXZ.x*.63+riverSeconds*1.39)));
        foam*=smoothstep(89.,113.,riverXZ.x)*(1.-smoothstep(172.,191.,riverXZ.x))*flowB.b;
        diffuseColor.rgb=mix(riverTint,vec3(.78,.88,.84),foam*.83)*pierShade;
        roughnessFactor+=foam*.32;
      `)
      .replace('#include <opaque_fragment>',`
        vec3 riverView=normalize(cameraPosition-vec3(riverXZ.x,-4.44,riverXZ.y));
        vec3 sunReflection=reflect(-riverView,riverNormal);
        float glint=pow(max(dot(sunReflection,normalize(vec3(-.027,.172,-1.))),0.),124.);
        outgoingLight+=vec3(2.86,1.325,.364)*glint*riverSun*pierShade;
        outgoingLight*=mix(pierShade,1.,.35);
        #include <opaque_fragment>
      `)
  }
  // Small tiles let the camera discard the entire estuary when facing inland.
  const water=new T.Group()
  const tile=new T.PlaneGeometry(180,160,32,36).rotateX(-Math.PI/2)
  for(let j=0;j<3;j++)for(let k=-2;k<=2;k++){
    const patch=new T.Mesh(tile,mat)
    patch.position.set(k*180,waterLevel,250.9+j*160)
    patch.receiveShadow=true
    water.add(patch)
  }
  return water
}

function tar(scene) {
  const base=scene.children.find(e=>e.isReflector&&e.material.map)?.material
  const load=new T.TextureLoader()
  const map=base?.map||load.load(assetUrl('texture/road_diff.jpg'))
  const normalMap=base?.normalMap||load.load(assetUrl('texture/road_nor_gl.jpg'))
  map.colorSpace=T.SRGBColorSpace
  if(!base)for(const tex of [map,normalMap]) {
    tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=8
  }
  const mat=new T.MeshStandardMaterial({map,normalMap,roughness:.596,metalness:.037,
    normalScale:new T.Vector2(.326,.326),color:0x898485})
  const arr=[]
  for(const [w,d,z] of [[16.28,161,251.5],[330,16,340]]){
    const geo=new T.PlaneGeometry(w,d).rotateX(-Math.PI/2)
    const pos=geo.attributes.position,uv=geo.attributes.uv
    for(let i=0;i<4;i++)uv.setXY(i,(pos.getX(i)+171)/(4.685*map.repeat.x),
      (171-z-pos.getZ(i))/(4.685*map.repeat.y))
    const plane=new T.Mesh(geo,mat)
    plane.position.z=z
    plane.receiveShadow=true
    arr.push(plane)
  }
  return arr
}

export function buildRiver(scene) {
  let seed=163
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const map=paintAtlas(rand), clock={value:0},sun={value:1}
  const solid=new T.MeshStandardMaterial({vertexColors:true,map,roughness:.823,side:T.DoubleSide})
  const plants=new T.MeshLambertMaterial({vertexColors:true,map,alphaTest:.43,side:T.DoubleSide})
  const emit=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false,color:new T.Color(1.45,1.256,1.17)})
  const highway=new T.MeshLambertMaterial({vertexColors:true,color:0xcecabf})
  const world=new T.Group(), country=new T.Group(),ships=[], bulbs=[], regions=[]
  world.name='Buriganga · Padma crossing'
  country.name='South coast'
  scene.add(world)
  const water=riverWater(rand,clock,sun)
  world.add(country,water,...tar(scene))
  function section(parent,fn,x,z,radius,moving=false) {
    const g=new T.Group(),b=new Batch(),f=new Batch(),l=new Batch(),stripes=new Batch()
    fn(b,f,l,stripes)
    g.add(b.mesh(solid))
    if(f.i.length)g.add(f.mesh(plants))
    if(stripes.i.length)g.add(stripes.mesh(highway,false))
    if(l.i.length) {
      const mesh=l.mesh(emit,false)
      bulbs.push(mesh);g.add(mesh)
    }
    parent.add(g)
    if(!moving)regions.push({g,x,z,radius})
    return g
  }
  section(world,(b,f,l,w)=>bridge(b,l,w),0,251,82)
  section(world,(b,f,l)=>{
    b.box(0,-2.62,170.66,344,5.021,.666,0x635c52)
    for(const s of [-1,1]){
      const x=s*89.86
      b.box(x,.084,170.63,161.286,.163,.721,0x79746d)
      for(let i=0;i<36;i++){
        const x=s*(11+i*4.517)
        if(Math.abs(x-75)<10||Math.abs(x+80)<10)continue
        b.tube([x,.072,170.676],[x,.711,170.676],.102,rail,6)
        b.tube([x,.721,170.676],[x+s*4.525,.721,170.676],.046,rail,5)
      }
    }
    dock(b,l,-80);dock(b,l,75)
  },0,171,170)
  section(country,(b,f,l,w)=>coastRoad(b,w,l),0,340,166)
  section(country,(b,f)=>{
    b.quad([-185,-5.723,303],[93,-5.723,303],[93,-.08,330],[-185,-.08,330],0x6c6c33)
    rural(b,f,rand)
  },0,379,112)
  section(country,(b,f)=>beach(b,f,rand),143,348,85)
  section(country,(b,f)=>forest(b,f,rand),-188,348,105)
  function vessel(x,z,yaw,kind,paint,speed=0) {
    const g=section(world,(b,f,l)=>{
      if(kind===0)launch(b,l,paint)
      else dinghy(b,paint,kind===1)
    },x,z,20,true)
    g.rotation.order='YXZ'
    g.rotation.y=yaw
    // Capsule proxies are shared by river delivery collisions and chase-camera clearance.
    g.userData.hull=kind===0?{halfLength:12.4,radius:3.45}:{halfLength:3.51,radius:1.04}
    ships.push({g,x,z,speed,phase:rand()*TAU,roll:kind===0?.012:.044})
  }
  vessel(-87.7,197.42,0,0,blue)
  vessel(83.48,196.28,Math.PI,0,teal)
  vessel(-155,262,-Math.PI*.5,0,0x852c21,2.1)
  vessel(181,237,Math.PI*.5,0,blue,-1.78)
  vessel(138,267,.204,1,orange);vessel(-125,222,-.887,1,teal)
  for(let j=0;j<22;j++) {
    const x=(j%2?1:-1)*(21+rand()*152)
    const z=j<13?178+rand()*9:283+rand()*11
    if((x>58&&x<97)||(x<-63&&x>-104))continue
    vessel(x,z,(rand()-.5)*1.63,2,palette[j%5])
  }
  function update(dt,time,blackout,playerPosition) {
    const {x,z}=playerPosition
    world.visible=z> -47
    if(!world.visible)return
    clock.value=time
    sun.value=scene.fog?.color.r??1
    country.visible=z>80
    for(const patch of water.children)patch.visible=patch.position.distanceToSquared(playerPosition)<355**2
    for(const {g,x:cx,z:cz,radius} of regions) {
      const d=Math.hypot(x-cx,z-cz)-radius
      g.visible=d<232
      for(const mesh of g.children)if(mesh.material===solid||mesh.material===plants)mesh.castShadow=d<76
    }
    for(const o of bulbs)o.visible=!blackout
    for(const {g,x:cx,z:cz,speed,phase,roll} of ships){
      // Ferries sweep a wide turning circle and never cross the low bridge.
      const t=phase+time*speed*.022
      const u=speed?Math.sign(cx)*(122+Math.sin(t)*72):cx
      const v=speed?251+Math.cos(t)*27:cz
      if(speed)g.rotation.y=Math.atan2(-Math.sign(cx)*Math.cos(t)*72*speed,Math.sin(t)*27*speed)
      g.visible=(x-u)**2+(z-v)**2<222**2
      if(!g.visible)continue
      g.position.set(u,waterLevel+.111*Math.sin(time*1.574+phase),v)
      g.rotation.x=roll*Math.sin(time*1.229+phase)
      g.rotation.z=roll*1.177*Math.cos(time*.862+phase)
      g.children[0].castShadow=(x-u)**2+(z-v)**2<68**2
    }
  }
  update(0,0,false,new T.Vector3(-3,0,59))
  return update
}
