import * as T from 'three'
import { createWalker } from './streetlife.js'
import { Batch } from './streetlife-geometry.js'

// The runners use train-relative coordinates. Scroll the carriages only by the
// distance covered on foot, and the scenery by that plus the train's travel.
const ROOF=4.11, PITCH=17.5, SPEED=6.82, TARGET=6.11, END=204.5
const SECTOR=72, COUNT=14, RAIL_SPEED=22.4
const sides=[-1,1], tau=Math.PI*2
const white=0xffffff, cream=0xefe4c9, green=0x086153, red=0xbd3825,
  gold=0xffb22a, iron=0x3d4548, tin=0xb1bab7, dark=0x202729, rust=0x894b33
const vents=Array.from({length:10},(_,i)=>({d:11+i*PITCH,x:i%2?-.51:.51}))
const roof=[3,3,762,1018], field=[771,3,510,504], water=[1285,3,759,504],
  brick=[772,518,506,493], wall=[1286,518,506,493], hazard=[1796,515,247,245],
  vent=[1796,773,247,232], windowBand=[3,1030,1014,282], rail=[4,1324,1016,214],
  station=[3,1550,1015,233], factory=[3,1799,1015,244], leaves=[1026,1026,973,970]

function makeAtlas(random){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=2048
  const c=canvas.getContext('2d')
  function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function text(s,x,y,h,w,color){
    c.textAlign='center';c.textBaseline='middle';c.fillStyle=color
    c.font='800 '+h+'px "Noto Sans Bengali", sans-serif';c.fillText(s,x,y,w)
  }
  rect(0,0,768,1024,'#b2b2a8')
  for(let j=0;j<4;j++) {
    const y=j*256
    const g=c.createLinearGradient(0,y,0,y+256)
    g.addColorStop(0,'#5f615b');g.addColorStop(.025,'#e0e1d8');g.addColorStop(.05,'#bbbeb7')
    g.addColorStop(.93,'#b1b3ad');g.addColorStop(1,'#848683')
    rect(0,y,768,255,g)
    for(let k=0;k<14;k++){
      rect(k*54+33,y+15,5,5,'#555752')
      rect(k*54+34,y+16,3,3,'#baced0')
    }
  }
  for(let x of [35,71,95,668,693,729]){
    rect(x,0,9,1024,'#686556');rect(x+1,0,5,1024,'#d7dbd4')
  }
  for(let j=0;j<27000;j++){
    const x=random()*768,y=random()*1024
    rect(x,y,1+random()*4,1+random()*10,random()>.5?'#45312011':'#ffffff1a')
    if(j%55===0)rect(x,y,random()*4,random()*130,'#8d4a2819')
  }
  for(let x of [139,627]) {
    rect(x,0,10,1024,'#d88726')
    rect(x+1,0,4,1024,'#ffd63f')
  }
  rect(768,0,514,514,'#a6a753')
  rect(1282,0,766,514,'#83a5a1')
  for(let j=0;j<21000;j++){
    const x=768+random()*514
    rect(x,random()*510,1+random()*3,random()*24,random()<.5?'#30411728':'#eed86737')
    rect(1286+random()*756,random()*510,random()*38,random()*2,random()<.5?'#fff9e369':'#17344452')
  }
  rect(768,514,516,508,'#b29783')
  rect(1284,514,510,508,'#ddcfb6')
  for(let j=0;j<29;j++)for(let i=-1;i<13;i++){
    const x=767+41*i+(j%2)*20
    if(x>765)rect(x,513+j*18,39,16,['#a2513a','#8a4432','#ac573a','#94432d'][(random()*4)|0])
  }
  for(let j=0;j<18000;j++){
    rect(770+random()*1010,514+random()*506,1+random()*5,1+random()*5,'#23140016')
  }
  for(let j=0;j<500;j++)rect(770+random()*1010,514,random()*7,random()**3*486,'#57331b14')
  rect(1792,512,256,256,'#ffc142')
  c.save();c.beginPath();c.rect(1792,512,256,256);c.clip()
  for(let i=0;i<6;i++){
    const x=1750+i*65
    c.beginPath();c.moveTo(x,512);c.lineTo(x+31,512);c.lineTo(x-32,768);c.lineTo(x-63,768);c.fillStyle='#211f1a';c.fill()
  }
  c.restore()
  rect(1792,768,256,248,'#262828')
  for(let j=0;j<12;j++){
    rect(1796,776+j*20,248,10,'#676d6d')
    rect(1796,776+j*20,248,2,'#d5d8d0')
  }
  rect(0,1024,1024,294,'#e3ded2')
  for(let j=0;j<4;j++){
    const x=j*256+8
    rect(x,1031,242,282,'#262821')
    const glass=c.createLinearGradient(0,1040,0,1288)
    glass.addColorStop(0,'#9baba0');glass.addColorStop(.55,'#344242');glass.addColorStop(1,'#4f5857')
    rect(x+6,1037,230,270,glass)
    rect(x+6,1087,230,7,'#283331')
    rect(x+20,1055,200,10,'#ffdf98')
    for(let k=0;k<2;k++){
      const y=1186+random()*56
      c.beginPath();c.arc(x+68+100*k,y,33,0,tau);c.fillStyle='#211d1c';c.fill()
      rect(x+26+100*k,y+29,82,1285-y,'#211d1c')
    }
    for(let k=0;k<3;k++)rect(x+5,1160+k*46,230,4,'#372d25')
  }
  for(const [tile,a,b,color] of [[rail,'বাংলাদেশ রেলওয়ে','BANGLADESH RAILWAY','#065e54'],[station,'গাজীপুর','G A Z I P U R','#073e38'],[factory,'রূপসা নিটওয়্যার','R U P S H A   K N I T W E A R','#9e3628']]){
    const [x,y,w,h]=tile
    rect(x-2,y-2,w+4,h+4,color);rect(x+8,y+8,w-16,h-16,'#f6ebcf');rect(x+12,y+12,w-24,h-24,color)
    text(a,x+w/2,y+h*.4,h*.44,w*.91,'#fff6db')
    text(b,x+w/2,y+h*.77,h*.23,w*.9,'#ebcc75')
  }
  for(let i=0;i<95;i++){
    const a=tau*random(),r=random()**.48*373,x=1512+Math.cos(a)*r,y=1512+Math.sin(a)*r*.88
    for(let j=0;j<59;j++){
      const q=tau*random(),p=random()*82
      c.fillStyle=['#283f28','#485929','#647637','#80913a','#a1a74b'][Math.floor(T.MathUtils.clamp(random()*3.2+(1512-y)/208+.7,0,4))]
      c.beginPath();c.ellipse(x+p*Math.cos(q),y+p*Math.sin(q),10+random()*12,5+random()*6,q,0,tau);c.fill()
    }
  }
  rect(2004,2004,44,44,'#fff')
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  return map
}
function front(b,x,y,z,w,h,tile,c=white){
  b.quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],c,tile)
}
function floor(b,x,y,z,w,d,tile,c=white){
  b.quad([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],c,tile)
}
function carriage(b,z,engine=false){
  const body=engine?0x18505d:green
  b.box(0,1.04,z,2.88,.58,16.87,iron)
  b.box(0,2.648,z,3.24,2.7,16.95,body)
  b.box(0,2.679,z,3.26,1.631,16.88,engine?gold:cream)
  b.box(0,1.784,z,3.27,.142,16.94,red)
  b.box(0,3.963,z,3.364,.279,17.013,0x777870)
  for(let j=-2;j<=2;j++)floor(b,0,ROOF,z+j*3.4,3.364,3.401,roof,engine?0x97b3b5:0xd1d0c6)
  for(const s of sides) {
    b.box(s*1.641,ROOF+.016,z,.058,.05,16.96,iron)
    b.box(s*1.432,ROOF+.028,z,.041,.066,16.95,tin)
    for(let k=-2;k<=2;k++)b.box(s*1.432,ROOF+.067,z+3.4*k,.088,.03,.12,0x7a7b74)
    for(let j=-1;j<=1;j++)b.sign(s*1.637,2.739,z+j*4.23,4.183,1.053,engine?vent:windowBand)
    for(let e of sides){
      b.box(s*1.638,2.492,z+e*7.263,.042,2.286,1.21,body)
      b.box(s*1.666,2.876,z+e*7.263,.037,.92,.838,0x1b3437)
      b.box(s*.99,.682,z+e*6.37,.524,.706,2.24,iron)
      for(let j of sides)b.tube([s*.63,.564,z+e*6.37+j*.758],[s*.927,.564,z+e*6.37+j*.758],.454,dark,12,.454,true)
      b.box(e*1.342,2.26,z+s*8.482,.153,1.622,.093,tin)
    }
    b.box(0,ROOF+.017,z+s*8.41,3.24,.039,.13,gold)
  }
  // The suspended gangway bridges every coupling. Missing a jump never
  // drops the runner through an inaccessible space between coaches.
  b.box(0,2.6,z-8.75,2.31,2.59,.72,dark)
  b.box(0,4.031,z-8.75,2.994,.141,.537,iron)
  for(let j=-2;j<=2;j++)b.box(0,4.097,z-8.75+j*.094,2.9,.024,.026,0x727270)
  if(engine){
    b.box(0,2.526,z+8.518,3.17,2.964,.126,green)
    b.box(0,2.951,z+8.598,2.963,1.03,.057,dark)
    for(let s of sides) {
      front(b,s*.735,2.967,z+8.632,1.374,.88,windowBand)
      b.box(s*1.16,1.579,z+8.671,.381,.32,.096,0xffe6a6)
    }
    front(b,0,1.937,z+8.614,1.911,.513,rail)
    front(b,0,1.053,z+8.663,3.164,.368,hazard)
    b.box(0,ROOF+.281,z,1.914,.57,8.6,iron)
    for(let j=-1;j<=1;j++)floor(b,0,ROOF+.575,z+j*2.66,1.76,2.42,vent)
  }
}
function roofVent(b,x,z){
  const y=ROOF
  b.box(x,y+.049,z,2,.098,1.299,iron)
  b.box(x,y+.333,z,1.889,.574,1.119,0x77807d)
  b.box(x,y+.61,z,1.971,.062,1.203,tin)
  for(const s of sides) {
    front(b,x+s*.462,y+.391,z+.568,.879,.31,vent)
    front(b,x+s*.462,y+.166,z+.574,.921,.115,hazard)
    floor(b,x+s*.463,y+.648,z,.853,.919,vent)
    b.box(x+s*.893,y+.44,z+.571,.049,.352,.038,gold)
    b.box(x+s*.964,y+.321,z,.071,.586,1.077,iron)
    b.box(x+s*.944,y+.624,z,.066,.052,1.166,gold)
  }
}
function palm(b,x,z,h,random){
  b.tube([x,-.1,z],[x+.2,h,z],.189,0x65442c,8,.092)
  for(let j=0;j<12;j++){
    const a=tau*j/12, r=2.162+random()*1.4
    const col=[0x38602e,0x62772a,0x3e5228,0x698336][j%4]
    const ca=Math.cos(a),sa=Math.sin(a)
    for(let k=0;k<7;k++){
      const point=(t,w)=>[x+.2+ca*r*t+sa*w,h+1.3*t+(j%3)*t-3.4*t*t,z+sa*r*t-ca*w]
      const t=k/7,u=(k+1)/7,q=Math.sin(t*2.9)*.41,m=Math.sin(u*3)*.36
      b.quad(point(t,-q),point(t,q),point(u,m),point(u,-m),col)
    }
  }
}
function tree(b,x,z,h,random){
  b.tube([x,-.25,z],[x,h*.79,z],.249,0x604635,6,.132)
  for(let k=0;k<5;k++){
    const a=k*tau/5,u=x+Math.cos(a)*1.54,v=z+Math.sin(a)*1.54
    b.tube([x,h*.48,z],[u,h*.81,v],.109,0x55402e,5,.064)
    for(let j=0;j<2;j++) {
      const t=a+j*1.57,r=2.43+random(),dx=Math.cos(t)*r,dz=Math.sin(t)*r
      b.quad([u-dx,h-2.91,v-dz],[u+dx,h-2.91,v+dz],[u+dx,h+2.66,v+dz],[u-dx,h+2.66,v-dz],white,leaves)
    }
  }
}
function building(b,x,z,w,h,color,random){
  const s=x>0?-1:1
  b.box(x,h/2-.54,z,w,h+1.081,w,color)
  const tile=random()<.37?brick:wall,levels=Math.max(1,Math.round(h/3.11)),n=Math.max(2,Math.round(w/2.8))
  for(let j=0;j<levels;j++){
    const base=h*j/levels,dy=h/levels
    front(b,x,base+dy/2,z+w/2+.013,w,dy,tile,color)
    b.sign(x+s*(w/2+.017),base+dy/2,z,w,dy,tile,color)
    b.box(x,base+dy,z,w+.36,.15,w+.36,cream)
    for(let k=0;k<n;k++){
      const offset=w*((k+.5)/n-.5)
      b.box(x+offset,base+dy*.54,z+w/2+.045,1.66,1.32,.072,0x344249)
      b.box(x+offset,base+dy*.54,z+w/2+.088,.062,1.32,.036,tin)
      b.box(x+s*(w/2+.06),base+dy*.54,z+offset,.071,1.32,1.66,0x334245)
      b.box(x+s*(w/2+.28),base+dy*.54+.711,z+offset,.64,.11,1.92,cream)
    }
  }
  b.tube([x+2,h,z],[x+2,h+1.536,z],.714,dark,9,.714,true)
}
function village(b,x,z,random){
  b.box(x,1.015,z,5.441,3.984,8.012,random()<.48?0xbd8061:0xb5b6a5)
  for(let s of sides){
    b.quad([x,4.354,z+4.46],[x+3.22*s,2.97,z+4.46],[x+3.22*s,2.97,z-4.46],[x,4.354,z-4.46],random()<.86?0x929b9e:0x9f4327)
    b.box(x+1.79*s,1.76,z+4.027,1.28,1.03,.085,0x244339)
    b.box(x+s*2.75,1.844,z,.081,1.009,6.692,0x152d2b)
  }
  b.quad([x-2.94,2.98,z+4.08],[x+2.94,2.98,z+4.08],[x,4.35,z+4.08],[x,4.35,z+4.08],tin)
  b.box(x,1.447,z+4.051,1.061,2.944,.105,0x282c29)
  for(const side of sides) {
    const a=x+side*2.73
    b.box(a,1.51,z+4.55,.11,3.32,.11,0x825535)
    b.box(a,1.195,z, .086,.122,7.06,tin)
  }
  b.box(x,2.994,z+4.363,6.03,.127,.121,rust)
  if(random()<.49){
    b.tube([x-2.36,-.76,z+5.25],[x-2.36,2.78,z+5.25],.038,iron)
    b.tube([x+2.36,-.76,z+5.25],[x+2.36,2.78,z+5.25],.038,iron)
    b.box(x,2.6,z+5.25,4.72,.027,.027,dark)
    for(let k=0;k<6;k++)b.box(x-1.95+k*.741,2.078,z+5.25,.6,1.024,.036,[gold,green,red,cream,0x395492,0xb92761][k])
  }
}
function mosque(b,x,z){
  b.box(x,3.27,z,16,8.25,18,cream)
  b.oval(x,7.512,z,4.12,4.984,4.12,0x288773,20)
  b.tube([x,12.1,z],[x,14.06,z],.098,gold,8,.022)
  for(let s of sides) {
    const dx=x+6*s
    b.loft(dx,0,z+7,[[0,1.219,1.219],[16,.83,.83],[16.1,1.32,1.32],[16.53,1.32,1.32],[16.67,.76,.76],[19,.71,.71],[19.16,.92,.92],[19.42,.92,.92],[19.52,0,0]],cream,12)
    b.oval(dx,19.62,z+7,.831,1.41,.831,0x208471,12)
    b.tube([dx,20.66,z+7],[dx,22.11,z+7],.072,gold,6,.022)
  }
}

function railBed(b,bridge){
  b.box(2.65,bridge?-.62:-.65,0,10.52,1.319,72,bridge?0x4a4c49:0x6b6254)
  for(const x of [0,5.3]){
    for(let z=-35.61;z<36;z+=.8)b.box(x,.088,z,2.611,.123,.276,0x655447)
    for(const s of sides){
      b.box(x+.724*s,.204,0,.122,.153,72,iron)
      b.box(x+.724*s,.29,0,.148,.049,72,tin)
    }
  }
  for(let i=0;i<3;i++) {
    const z=36-24*i
    for(const x of [-2.98,8.28]) {
      b.box(x,4.717,z,.168,10.628,.224,iron)
      b.box(x,.713,z,.436,1.654,.425,0x726c64)
      for(let j=0;j<5;j++)b.box(x,.256+.24*j,z,.445,.123,.436,j%2?iron:gold)
      b.tube([x,7.72,z],[x+(x<0?1.855:-1.855),9.39,z],.081,iron,4)
    }
    b.box(2.65,9.392,z,11.5,.212,.185,iron)
    b.box(2.65,9.955,z,11.5,.17,.177,iron)
    for(let j=0;j<17;j++){
      const x=-3.05+j*.67
      b.tube([x,j%2?9.41:9.94,z],[x+.67,j%2?9.94:9.41,z],.043,iron,4)
    }
    for(const x of [0,5.3]){
      b.box(x,8.811,z,.08,1.19,.08,iron)
      b.box(x,8.263,z-12,.038,.035,24,dark)
      b.box(x+.573,9.062,z-12,.022,.029,24,dark)
      for(let j=0;j<6;j++) {
        const node=t=>[x,9.09-.509*Math.sin(t*Math.PI/6),z-t*4]
        b.tube(node(j),node(j+1),.021,dark,4)
        if(j%2===1)b.tube(node(j),[x,8.263,z-j*4],.014,dark,4)
      }
    }
  }
}
function riverBridge(b,random){
  for(let k=-5;k<=5;k++)for(let m=-1;m<=1;m++)floor(b,k*31,-4.49,m*24,31.01,24.01,water)
  for(const x of [-3.43,8.73]){
    for(let j=0;j<6;j++){
      const z=30-j*12
      b.box(x,4.91,z,.306,10.62,.34,green)
      b.tube([x,.11,z],[x,10.18,z-6],.204,green,4)
      b.tube([x,.11,z-12],[x,10.18,z-6],.204,green,4)
      b.box(x,10.21,z-3,.286,.531,18.15,green)
      b.box(x,.921,z,.152,.203,12.01,gold)
      b.box(x,-2.915,z,1.221,4.842,1.516,0x9f9488)
    }
  }
  for(let j=0;j<5;j++) {
    const x=(random()<.5?-1:1)*(17+random()*61),z=random()*60-30
    b.box(x,-4.06,z,1.73,.913,8.336,0x532e25)
    b.box(x,-3.528,z+1.1,1.638,1.119,4.983,0x127560)
    b.tube([x,-3.83,z-.348],[x,1.536,z-.348],.057,rust)
    b.quad([x,-3.22,z-.327],[x+3.397,-2.923,z+1.513],[x+.171,1.417,z-.295],[x+.171,1.417,z-.295],j%2?cream:red)
  }
}
function passengers(b,x,z,id){
  const shirt=[0x42608a,0xb32d28,0x28654f,cream,0xbd9753,0x23565a][id%6]
  const skin=0x8b5137,base=1.206
  for(const s of sides){
    b.tube([x+s*.089,base,z],[x+s*.101,base+.945,z],.063,0x213342,5,.09)
    b.tube([x+s*.241,base+.782,z],[x+s*.194,base+1.36,z],.036,skin,5,.077)
  }
  b.tube([x,base+(id%3?.88:.53),z],[x,base+1.389,z],.189,shirt,7,.229,true)
  b.oval(x,base+1.517,z,.118,.167,.128,skin)
  b.oval(x,base+1.621,z,.124,.088,.129,id%4?dark:cream)
  b.box(x+.267,base+.583,z,.203,.374,.417,rust)
}
function stationPlatform(b){
  for(const x of [-7.62,12.92]){
    b.box(x,.112,0,8.376,2.041,72,0x837764)
    b.box(x,1.153,0,8.376,.105,72,0xaea699)
    b.box(x+(x<0?3.61:-3.61),1.214,0,.17,.013,72,gold)
    for(let j=0;j<12;j++){
      const z=-33+6*j
      b.box(x,3.518,z,.251,4.665,.254,green)
      b.tube([x,4.276,z],[x-2.843,5.743,z],.068,iron)
      b.tube([x,4.276,z],[x+2.843,5.743,z],.068,iron)
      if(j%4===1) {
        b.box(x,4.481,z,6.916,1.679,.16,iron)
        front(b,x,4.481,z+.092,6.853,1.62,station)
      }
      for(let k=0;k<(j%3)+1;k++)passengers(b,x+(x<0?2.41:-2.41),z+k*.766,j+k)
      if(j%3===0){
        b.box(x+1,1.657,z,2.411,.197,.696,rust)
        b.box(x+1,1.979,z-.32,2.411,.536,.131,rust)
      }
    }
    b.box(x,5.776,0,8.977,.16,72,0x3c7371)
    for(let j=0;j<15;j++)b.box(x-4.13+j*.576,5.879,0,.119,.09,72,0x538785)
    b.box(x+(x<0?4.403:-4.403),5.759,0,.13,.396,72,red)
  }
}
function landscape(index,random){
  const b=new Batch(),river=index===6||index===7,urban=index===1||index===2||index>=11
  railBed(b,river)
  if(river){
    riverBridge(b,random)
    return b
  }
  b.box(0,-1.331,0,312,1.102,72,0x84944f)
  for(let j=-4;j<=4;j++)for(let k=-2;k<=2;k++){
    const x=j*32,z=k*14.4,c=random()<.36?0x97b565:random()<.61?0xd9dc72:0xf3f6e8
    floor(b,x,-.76,z,31.5,13.98,random()<.112?water:field,c)
    b.box(x+15.881,-.683,z,.37,.186,14.4,0x697336)
  }
  for(const s of sides) {
    const offset=s<0?0:5.3
    const x=offset+3.33*s
    b.quad([x,.026,36],[x,.026,-36],[x+2*s,-.74,-36],[x+2*s,-.74,36],0x857358)
    for(let i=0;i<44;i++){
      const z=random()*72-36,x1=x+s*(1.5+random()*8)
      const h=random()*.86
      b.quad([x1-.774,-.742,z],[x1+.774,-.742,z],[x1+.774,h,z],[x1-.774,h,z],white,leaves)
    }
    const stationHere=index===0||index===13
    for(let k=0;k<7;k++){
      const z=k*10-30
      if(urban||stationHere) {
        const w=7.5+random()*2.17,h=6.34+Math.floor(random()*4)*3.14
        const bx=offset+s*(stationHere?18.34:14.46+random()*4)
        building(b,bx,z,w,h,random()<.52?0xede6d6:0xe1be99,random)
        if(k===3){
          const signX=bx-s*(w*.5+.18)
          b.box(signX,4.786,z,.24,2.369,9,iron)
          b.sign(signX-s*.156,4.786,z,8.86,2.239,factory)
        }
        if(!stationHere&&k%2===0)tree(b,offset+s*7.2,z,5+random()*3,random)
      } else {
        if(k%3===0)village(b,offset+s*(11+random()*12),z,random)
        if(k%2===0)palm(b,offset+s*(7+random()*11),z+2,6.21+random()*4,random)
        tree(b,offset+s*(12+random()*27),z,3.85+random()*4,random)
      }
      if(urban||index===3||index===10) {
        const wh=9+random()*18
        b.box(offset+s*(41+random()*24),wh/2,z,12,wh,12,random()<.5?0xb88b73:0x887b6e)
      } else {
        tree(b,offset+s*(65+random()*32),z,5+random()*3,random)
      }
    }
    if(index===2||index===11)for(let j=0;j<3;j++){
      const bx=offset+s*(27+random()*8),z=-26+j*22,top=24+random()*12
      b.tube([bx,-.8,z],[bx,top,z],2.12,rust,16,1.02)
      b.tube([bx,top-3,z],[bx,top-2.21,z],1.18,cream,16,1.17)
      b.tube([bx,top,z],[bx,top+.68,z],1.12,dark,16,1.12)
    }
  }
  if(index===0||index===13)stationPlatform(b)
  if(index===4||index===9)mosque(b,index===4?-23:33,12)
  if(index%3===1){
    b.box(-4.2,2.981,6,.14,6.31,.141,iron)
    b.box(-4.2,5.159,6,.612,1.741,.312,dark)
    for(let i=0;i<3;i++)b.oval(-4.2,4.663+i*.501,6.162,.202,.202,.11,i===0?0x24d78a:0x35282a)
  }
  return b
}
function sky(){
  return new T.Mesh(new T.SphereGeometry(286,32,16),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    vertexShader:'varying vec3 dir;void main(){dir=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`
      varying vec3 dir;
      float hash(vec2 p) { return fract(sin(dot(p,vec2(124.61,53.81)))*45673.42); }
      float fogNoise(vec2 p) {
        vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);
        return mix(mix(hash(a),hash(a+vec2(1.,0.)),b.x),mix(hash(a+vec2(0.,1.)),hash(a+1.),b.x),b.y);
      }
      void main(){
        vec3 d=normalize(dir);float h=max(0.,d.y);
        vec3 col=mix(vec3(1.53,.87,.49),vec3(.19,.44,.65),smoothstep(.0,.52,h));
        vec2 p=d.xz/(.085+h)*vec2(2.1,4.9);
        float clouds=.54*fogNoise(p)+.27*fogNoise(p*2.1)+.14*fogNoise(p*5.9)+.07*fogNoise(p*11.);
        col=mix(col,vec3(1.67,1.35,1.),smoothstep(.45,.75,clouds)*.72);
        float r=distance(d,normalize(vec3(-.24,.145,-1.)));
        col+=vec3(1.,.59,.21)*(.055/(r+.012)+5.*(1.-smoothstep(.027,.03,r)));
        gl_FragColor=vec4(col,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }))
}

function contact(){
  const c=document.createElement('canvas')
  c.width=c.height=128
  const ctx=c.getContext('2d'),g=ctx.createRadialGradient(64,64,4,64,64,64)
  g.addColorStop(0,'#130f0ad9');g.addColorStop(.54,'#27170465');g.addColorStop(1,'#231a0a00')
  ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
  const map=new T.CanvasTexture(c)
  const m=new T.Mesh(new T.PlaneGeometry(1.17,1.52),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}))
  m.rotation.x=-Math.PI/2
  return m
}
function managerVest(target,material){
  // Attach to the moving spine. No edits to the shared pedestrian geometry.
  const b=new Batch()
  b.loft(0,0,0,[[-.054,.232,.188],[-.039,.251,.195],[.101,.215,.174],[.278,.249,.192],[.372,.269,.171],[.418,.233,.154],[.466,.109,.096]],0xf2a812,16)
  b.loft(0,0,0,[[.207,.24,.193],[.246,.248,.198]],cream,16)
  b.loft(0,0,0,[[.098,.224,.18],[.126,.229,.187]],cream,16)
  b.quad([.141,-.017,.191],[.202,.006,.147],[-.143,.442,.125],[-.202,.415,.109],0x3b241e)
  b.box(.093,.031,.207,.329,.226,.121,0x652720)
  b.box(.093,.081,.279,.324,.111,.051,0x923d2b)
  b.box(.093,.031,.316,.047,.045,.018,gold)
  const bag=b.mesh(material)
  target.getObjectByProperty('isSkinnedMesh',true).skeleton.bones[1].add(bag)
  return bag
}
function suspectMarker(){
  const b=new Batch()
  for(let s of sides){
    b.quad([0,-.045,-.01],[s*.287,.198,-.01],[s*.287,.365,-.01],[0,.14,-.01],dark)
    b.quad([0,0,0],[s*.254,.218,0],[s*.254,.311,0],[0,.1,0],0xffbc2b)
  }
  return b.mesh(new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false}),false)
}
const clamp=T.MathUtils.clamp
function updateWalker(target,phase,weight,x,height,z,turn){
  target.position.set(x,ROOF+height+.018,z)
  target.rotation.y=turn
  target.userData.walk(phase,weight)
}
function placeShadow(mesh,x,z,y){
  mesh.position.set(x,ROOF+.047,z)
  mesh.material.opacity=.95-.42*y
  mesh.scale.setScalar(1+y*.145)
}

export function createTrainRun(renderer){
  let seed=1212
  const random=()=>((seed=seed*16807%2147483647)/2147483647)
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(58,1,.06,320)
  scene.background=new T.Color(0xe5c9a9)
  scene.fog=new T.FogExp2(0xf2c997,.0117)
  const sun=new T.DirectionalLight(0xffd2a1,3.16)
  sun.position.set(-23,39,-61)
  sun.castShadow=true
  sun.shadow.mapSize.set(1024,1024)
  Object.assign(sun.shadow.camera,{left:-20,right:20,top:20,bottom:-20,near:10,far:140})
  sun.shadow.normalBias=.025;sun.shadow.bias=-.00036
  const air=sky()
  air.renderOrder=-10
  scene.add(sun,new T.HemisphereLight(0xfff7e2,0x9b8069,1.93),air)
  const material=new T.MeshLambertMaterial({map:makeAtlas(random),vertexColors:true,side:T.DoubleSide,alphaTest:.48})
  const sectors=Array.from({length:COUNT},(_,i)=>landscape(i,random).mesh(material))
  const roofBatch=new Batch(),passing=new Batch()
  for(let i=0;i<=12;i++)carriage(roofBatch,-PITCH*i,i===12)
  for(let i=0;i<7;i++)carriage(passing,-PITCH*i,i===0)
  for(const {d,x} of vents)roofVent(roofBatch,x,-d)
  const train=roofBatch.mesh(material),express=passing.mesh(material)
  express.position.x=5.3
  const target=createWalker(9),marker=suspectMarker()
  const shade=contact(),targetShade=contact(),satchel=managerVest(target,material)
  scene.add(...sectors,train,express,target,marker,shade,targetShade)
  let player=null,elapsed,progress,suspect,x,height,vy,velocity,vx,phase,delay,status
  function start(personaIndex=0){
    if(player){
      scene.remove(player)
      player.traverse(m=>m.skeleton?.dispose())
    }
    player=createWalker(personaIndex)
    scene.add(player)
    status='running';elapsed=progress=x=height=vy=velocity=vx=phase=0
    suspect=18;delay=2
  }
  function simulate(dt,keys){
    const forward=keys.has('KeyW')||keys.has('ArrowUp')
    const right=keys.has('KeyD')||keys.has('ArrowRight')
    const left=keys.has('KeyA')||keys.has('ArrowLeft')
    const jump=keys.has('Space')
    if(forward)delay=0
    else delay=Math.max(0,delay-dt)
    elapsed+=dt
    if(!delay)suspect+=TARGET*dt
    if(jump&&height===0)vy=5.81
    vy-=15.22*dt
    height=Math.max(0,height+vy*dt)
    if(height===0)vy=0
    vx+=(3.87*(Number(right)-Number(left))-vx)*(1-Math.exp(-dt*22))
    let nextX=clamp(x+vx*dt,-1.355,1.355)
    velocity+=((forward?SPEED:0)-velocity)*(1-Math.exp(-dt*12))
    let step=velocity*dt
    for(const v of vents){
      const ahead=v.d-progress
      if(ahead<-.799||ahead>1.17||height>.644)continue
      if(Math.abs(nextX-v.x)>=1.153)continue
      if(ahead>=.8-1e-7){
        // Stop against the front of a vent. Jump or sidestep to continue.
        if(ahead-.8<step){step=Math.max(0,ahead-.8);velocity=0}
      }else if(Math.abs(x-v.x)>=1.153){
        nextX=x
      }else{
        // A short jump can land on a vent. Keep the runner on top until clear.
        height=.644;vy=0
      }
    }
    if(Math.abs(nextX-x)<.000001)vx=0
    x=nextX
    progress=Math.min(suspect-.29,progress+step)
    // Slow the stride in flight and settle into a raised-knee pose.
    const flight=T.MathUtils.smoothstep(height,.04,.67)
    const raised=Math.PI*(Math.round(phase/Math.PI-.5)+.5)
    phase+=dt*((velocity*2.26+Math.abs(vx)*.57)*(1-flight)+(raised-phase)*flight*12)
    const targetX=-1.017*Math.cos(Math.PI*(suspect-11)/PITCH)
    if(Math.hypot(suspect-progress,x-targetX)<1.21)status='won'
    else if(suspect>=END)status='lost'
  }
  function frame(dt,keys){
    if(!player)start()
    // Tight substeps keep contacts stable even during a frame hitch.
    let remaining=Math.min(.25,Math.max(0,dt))
    while(remaining>1e-6&&status==='running'){
      const tick=Math.min(1/90,remaining)
      simulate(tick,keys);remaining-=tick
    }
    const gap=suspect-progress
    const targetX=-1.017*Math.cos(Math.PI*(suspect-11)/PITCH)
    const stride=clamp(velocity*.199+Math.abs(vx)*.2,0,1)
    const bounce=T.MathUtils.smoothstep(height,0,.69)
    updateWalker(player,phase,Math.max(stride,bounce*.79),x,height,0,-vx*.137)
    updateWalker(target,(suspect-18)*2.23,delay?0:1,targetX,0,-gap,-Math.sin(Math.PI*(suspect-11)/PITCH)*.157)
    placeShadow(shade,x,0,height);placeShadow(targetShade,targetX,-gap,0)
    marker.position.set(targetX,ROOF+2.062+.065*Math.sin(elapsed*5),-gap)
    marker.scale.setScalar(clamp(gap/12,.76,3.44))
    train.position.z=progress
    const travel=progress+elapsed*RAIL_SPEED
    for(let i=0;i<COUNT;i++){
      const m=sectors[i]
      m.position.z=T.MathUtils.euclideanModulo(travel-i*SECTOR+COUNT*SECTOR/2,COUNT*SECTOR)-COUNT*SECTOR/2
      m.visible=m.position.z>-230&&m.position.z<54
      m.castShadow=m.visible&&Math.abs(m.position.z)<71
    }
    express.position.z=(travel+elapsed*21.61)%671-249
    express.visible=express.position.z>-176&&express.position.z<155
    const size=renderer.domElement
    const aspect=(size.clientWidth||size.width)/(size.clientHeight||size.height)
    if(aspect!==camera.aspect){
      camera.aspect=aspect;camera.fov=aspect<1?67:58;camera.updateProjectionMatrix()
    }
    const bob=.018*Math.cos(phase*2)*stride+.009*Math.sin(elapsed*19)
    camera.position.set(x*.617+.428,ROOF+2.99+.32*height+bob,4.54)
    camera.lookAt(x*.482,ROOF+1.049+.206*height,-3.14)
    camera.rotateZ(-vx*.0042+.0022*Math.sin(elapsed*2.15))
    renderer.render(scene,camera)
    return {status,distance:Math.max(0,gap)}
  }
  function dispose(){
    // Walkers share cached meshes with free roam. Release only their own bones.
    for(const person of [target,player])if(person){
      person.traverse(m=>m.skeleton?.dispose())
      scene.remove(person)
    }
    satchel.geometry.dispose()
    const allMaterials=new Set()
    scene.traverse(m=>{
      m.geometry?.dispose()
      if(m.material)allMaterials.add(m.material)
    })
    for(const m of allMaterials){m.map?.dispose();m.dispose()}
    sun.shadow.dispose()
    scene.clear()
  }
  return {start,frame,dispose}
}
