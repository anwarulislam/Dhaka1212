import {panel,suitcase} from './airport-three-hall.js'

const road=0x5e6365,white=0xf6f6ed,slate=0x39454e,navy=0x103452,glass=0x345568
const silver=0xaab1b6,black=0x222b2d,green=0x0c7158,red=0xc5363d,yellow=0xf0b837
const sides=[-1,1]
function palm(b,x,z,h){
  const lean=Math.sin(x)*.44,u=x+lean,y=h+.24
  b.block(x,0,z,.55,h,.55)
  b.beam(x,.183,z,u,y,z,.232,0x84725c)
  if(!b.distant)for(let n=0;n<14;n++){
    const f=n/14
    b.cyl(x+lean*f,f*h+.259,z,.246,.067,0x6d5a46,.246,8,'plain')
  }
  // Narrow folded fronds with a shallow arc and varying length.
  for(let n=0;n<18;n++){
    const a=x*7+n*2.398,p=Math.sin(a),q=Math.cos(a),len=1.94+(n%6)*.262
    const colour=[0x427647,0x45733d,0x7da846,0x627b32,0x4b8146][n%5]
    const f=(t,w)=>[u+p*t*len+q*w,y+Math.sin(t*3.14)*1.087+t*(1.29-n%5*.765)-Math.abs(w)*.81,z+q*t*len-p*w]
    const sections=b.distant?3:9
    for(let j=0;j<sections;j++){
      const t=(j+.07)/sections,v=(j+1)/sections
      for(const s of sides){
        const w=s*Math.sin(v*3.141)*.442
        b.tri(f(t,0),f(v,0),f(v,w),colour)
        if(!b.distant)b.tri(f(t,0),f(v,w),f(t+.041,w*.748),s>0?colour:0x588038)
      }
    }
  }
}
function border(b,x,z,w){
  b.solid(x,.053,z,w,.418,2.707,silver,'stone')
  b.box(x,.468,z,w-.22,.046,2.419,0x688443,'grass')
  for(const s of sides)b.box(x,.47,z+s*1.3,w+.109,.079,.183,white,'stone')
  if(b.distant)return
  for(let j=0;j<w*3;j++){
    const x1=x-w/2+.217+j*.33,d=Math.sin(x1*43)*.98
    for(let i=0;i<7;i++){
      const p=i*.965+13*d,U=Math.sin(p),V=Math.cos(p)
      const h=.189+.371*(i%3)/2
      b.tri([x1-.131*V,.517,z+d],[x1+.131*V,.517,z+d],[x1+U*.271,.517+h,z+d+V*.267],i%4?0x518139:0x9aad52)
    }
    if(j%2)b.tri([x1-.103,.94,z+d],[x1+.102,.94,z+d],[x1,.784,z+d-.034],j%3?0xf4a12f:0xdd3632)
  }
}
function lamp(b,x,z,h=8.47){
  b.cyl(x,0,z,.157,.59,slate,.157,12,'metal')
  b.block(x,0,z,.247,h,.247)
  b.cyl(x,.519,z,.091,h-.49,silver,.091,12,'metal')
  for(const s of sides){
    b.beam(x,h-.656,z,x,h+.031,z+s*1.934,.065,slate)
    b.box(x,h-.149,z+s*2.042,.407,.17,.874,slate,'metal')
    b.box(x,h-.177,z+s*2.042,.336,.037,.69,0xffebcd,'light')
  }
}
function flag(b,x,z){
  b.cyl(x,0,z,.057,8.17,silver,.057,12,'metal')
  b.block(x,0,z,.162,8,.162)
  const at=(u,v)=>[x+u*3.32,6.01+v*1.978+.117*Math.sin(u*4.8),z+Math.sin(u*7.7)*.347]
  for(let j=0;j<24;j++){
    const a=j/24,c=(j+1)/24
    b.tri(at(a,0),at(a,1),at(c,0),0x106848)
    b.tri(at(c,1),at(a,1),at(c,0),0x106848)
  }
  const edge=t=>{const p=at(.453+Math.cos(t)*.197,.5+Math.sin(t)*.338);p[2]+=.046;return p}
  for(let i=0;i<32;i++){
    const f=(n,s)=>edge(n/32*Math.PI*s)
    b.tri(f(i,1),f(i+1,1),f(i,-1),0xe32a42)
    b.tri(f(i,-1),f(i+1,1),f(i+1,-1),0xe32a42)
  }
}
function wheel(b,x,z,r){
  b.beam(x-.106,r,z,x+.106,r,z,r,black)
  b.beam(x-.116,r,z,x+.116,r,z,r*.558,silver)
  b.beam(x-.12,r,z,x+.121,r,z,r*.217,slate)
}
function taxi(b,x,z,yaw,colour){
  b.with(x,.049,z,yaw,()=>{
    b.block(0,0,0,1.82,1.621,4.47)
    b.box(0,.015,0,1.731,.009,4.428,0x404749,'plain')
    function panel(a,c,d,e,col){
      b.tri(a,c,d,col)
      b.tri(d,e,a,col)
    }
    // The passenger cars have a low boot, curved shoulders and a raked
    // windscreen. Keep the entire parked fleet on one faceted mesh.
    const body=[[-2.357,.773,.849],[-2.209,.884,.925],[-1.64,.916,1.026],[-1.216,.93,1.041],
      [-.166,.913,1.022],[.968,.91,.96],[1.466,.926,.937],[2.03,.887,.842],[2.27,.79,.734],[2.318,.674,.645]]
    const cabin=[[-1.734,.762,1.011],[-1.291,.691,1.366],[-.94,.671,1.512],[-.268,.667,1.54],
      [.374,.669,1.499],[.683,.703,1.316],[1.149,.806,.962]]
    for(const s of sides){
      const f=(r,offset,dy)=>[s*(r[1]+offset),r[2]+dy,r[0]]
      for(let j=1;j<body.length;j++){
        const a=body[j-1],c=body[j],low=r=>[s*r[1]*.956,.254,r[0]]
        panel(low(a),low(c),f(c,0,-.139),f(a,0,-.139),colour)
        panel(f(a,0,-.139),f(c,0,-.139),f(c,-.077,0),f(a,-.077,0),colour)
        panel(f(a,-.077,0),f(c,-.077,0),f(c,-c[1],.018),f(a,-a[1],.018),colour)
      }
      for(let j=1;j<cabin.length;j++){
        const a=cabin[j-1],c=cabin[j],q=r=>[.827*s,1.042-r[0]*.023,r[0]]
        panel(f(a,0,0),f(c,0,0),f(c,-c[1],.026),f(a,-a[1],.026),j===3||j===4?colour:0x43637a)
        panel(q(a),q(c),f(c,0,0),f(a,0,0),j===1?colour:0x1e3441)
        if(j===2||j===4||j===6)b.beam(...q(c),...f(c,0,0),.04,colour)
      }
      wheel(b,.877*s,-1.456,.349)
      wheel(b,.877*s,1.467,.349)
      b.box(.924*s,1.034,.877,.171,.13,.221,colour,'plain')
      b.box(.604*s,.578,2.274,.392,.139,.076,white,'light')
      b.box(.612*s,.617,-2.348,.397,.19,.07,red,'light')
      b.box(.914*s,.689,-.063,.021,.069,3.429,navy,'plain')
      b.box(.909*s,.767,-.763,.038,.034,.19,silver,'metal')
      b.box(.909*s,.767,.114,.038,.034,.19,silver,'metal')
    }
    b.box(0,.291,-2.34,1.55,.543,.064,colour,'plain')
    b.box(0,.247,2.253,1.531,.382,.122,colour,'plain')
    b.box(0,.454,2.321,.834,.171,.025,ink,'metal')
    b.box(0,.299,2.337,.525,.149,.037,white,'plain')
    b.box(0,.306,-2.373,.483,.188,.047,white,'plain')
    b.box(0,1.524,-.092,.647,.209,.286,yellow,'light')
    b.sign(0,1.537,.058,.593,.183,'TAXI',yellow,ink)
  })
}
const ink=0x19212a
function shuttle(b,x,z){
  b.with(x,0,z,Math.PI/2,()=>{
    b.solid(0,.414,0,2.496,1.12,10.661,white,'plain')
    b.box(0,1.52,0,2.538,1.394,10.641,glass,'darkglass')
    b.box(0,2.903,0,2.554,.37,10.674,white,'plain')
    b.box(0,3.27,-.71,2.11,.313,5.468,silver,'metal')
    b.box(0,1.204,0,2.551,.309,10.711,green,'plain')
    b.box(0,.469,0,2.55,.159,10.741,red,'plain')
    for(const s of sides){
      wheel(b,1.221*s,3.378,.524)
      wheel(b,1.221*s,-2.861,.524)
      for(let n=0;n<8;n++)b.box(1.276*s,1.312,-5.018+n*1.391,.11,1.721,.079,white,'plain')
      b.box(s*1.78,1.856,4.944,.174,.521,.316,black,'plain')
      b.box(s*1.485,2.326,4.944,.611,.081,.077,slate,'metal')
      b.box(s*.866,.756,5.35,.36,.188,.064,white,'light')
    }
    b.box(-1.286, .48,1.355,.115,2.386,1.317,navy,'plain')
    b.box(-1.353,1.182,1.355,.065,1.578,1.208,glass,'darkglass')
    b.box(-1.372,.55,1.355,.058,2.346,.089,silver,'metal')
    panel(b,-1.274,2.813,-1.121,6.52,.533,'বিমানবন্দর   •   AIRPORT SHUTTLE',navy,white,-Math.PI/2)
    panel(b,0,2.597,5.371,2.34,.435,'BIMAN BANDAR',ink,yellow)
  })
}
function trolley(b,x,z){
  b.with(x,0,z,.267,()=>{
    b.block(0,0,0,.748,1.18,1.11)
    b.box(0,.17,0,.704,.072,1.08,silver,'metal')
    for(const s of sides){
      for(const k of sides)b.box(s*.288,.021,k*.423,.071,.163,.182,black,'plain')
      b.box(s*.313,.21,-.489,.047,.875,.049,silver,'metal')
    }
    b.box(0,1.087,-.481,.667,.062,.055,green,'plain')
    b.box(0,.718,-.463,.66,.24,.107,silver,'metal')
    suitcase(b,0,.239,.064,x<0?navy:red)
  })
}
// What is open here and what is not. In part since 16 December 2026, with two
// arrivals and two departures a day; all other flights still use Terminals 1
// and 2. Sources are in the project notes. The kit paints every label on a cell
// of 4.57 to 1, so a long line is split over plates of that shape: the letters
// then keep their own width.
const rows=[[2.14,.56,2.45,yellow,ink,['টার্মিনাল ৩ আংশিক চালু\nTerminal 3 is open in part']],
  [1.66,.4,1.56,navy,white,['১৬ ডিসেম্বর ২০২৬ থেকে\nSince 16 December 2026','দিনে দুটি আগমন\nTwo arrivals a day','দিনে দুটি বহির্গমন\nTwo departures a day']],
  [1.1,.4,1.56,white,navy,['অন্য সব ফ্লাইট\nAll other flights','টার্মিনাল ১ ও ২\nTerminals 1 and 2','কক্সবাজার: এই খেলায়\nCox’s Bazar: this game only']]]
function notice(b,x){
  b.with(x,0,38.24,0,()=>{
    b.box(0,1.02,0,5,1.78,.09,ink,'metal')
    for(const [y,h,w,bg,fg,plates] of rows){
      b.sign(0,y,.05,4.8,h,' ',bg,fg)
      for(const [i,text] of plates.entries())b.sign((i-(plates.length-1)/2)*(w+.04),y+(h-w/4.57)/2,.058,w,w/4.57,text,bg,fg)
    }
  })
}
export function forecourt(b){
  b.box(0,-.238,30.5,379.97,.272,128.99,0xc4c2c2,'stone')
  b.box(0,.037,62.08,379.96,.036,25.92,road,'plain')
  b.box(0,.031,43.492,228,.051,11.11,0xdad5c8,'tile')
  for(const z of [49.33,74.69]){
    for(let j=-66;j<=66;j++){
      if(Math.abs(j)<=2)continue
      b.box(j*2.826,.075,z,2.826,.1,.346,j%2?slate:white,'plain')
    }
  }
  for(const z of [49.14,53.94,68.13,74.884])b.box(0,.077,z,379.86,.01,.14,white,'plain')
  for(let i=-31;i<=31;i++)if(i!==0)b.box(i*6,.078,61,3.45,.012,.149,white,'plain')
  for(let j=0;j<17;j++)b.box(0,.077,49.96+j*1.462,6.598,.011,.608,white,'plain')
  for(const s of sides){
    for(let m=0;m<5;m++){
      const x=s*(25+m*34)
      border(b,x,79.2,29.77)
      palm(b,x-8.19,79.23,5.5+m%3)
      palm(b,x+8.19,79.23,6.49+m%2)
      lamp(b,x,79.23)
      lamp(b,x,48.15)
      if(!b.distant){
        for(let t=0;t<6;t++)b.box(x+t*5-12.5,.089,71.36,.104,.016,6.469,white,'plain')
      }
    }
    border(b,10.91*s,47.42,8.53)
    border(b,29.87*s,47.42,7.68)
    palm(b,s*29.7,47.462,5.69)
    if(b.distant)continue
    for(const x of [4.636,7.018,8.519]){
      b.cyl(s*x,0,75.68,.119,.778,slate,.119,12,'metal')
      b.cyl(s*x,.584,75.68,.121,.108,yellow,.121,12,'light')
      b.block(s*x,0,75.68,.253,.827,.253)
    }
    for(const x of [4.82,17.3,37.24,43.41,53.7,75.62,84.32]){
      b.cyl(s*x,0,48,.117,.927,slate,.117,12,'metal')
      b.cyl(s*x,.748,48,.123,.112,silver,.123,12,'metal')
      b.block(s*x,0,48,.251,.927,.251)
    }
    for(const x of [3.46,3.74]){
      b.box(x*s,.036,84.96,.09,.026,19.97,0xac8956,'plain')
      b.box(x*s,.082,43.554,.09,.013,10.606,0xac8956,'plain')
    }
    for(const x of [8.61,9.61])trolley(b,s*x,43.77)
    b.person(5.643*s,45.6,.71)
    b.person(13.622*s,45.22,-1.08)
    b.person(6.39*s,76.84,-1.36*s)
    b.person(8.61*s,81.7,-.23*s)
    b.person(2.683*s,53.31,-2.79*s)
    b.person(15.02*s,77.19,2.33*s)
    b.person(5.81*s,40.11,-2.1*s)
    b.person(17.92*s,45.76,-1.9*s)
    b.person(23.18*s,43,-.62)
  }
  if(b.distant)return
  for(const x of [-17,-64])notice(b,x)
  flag(b,-13.37,47.371)
  flag(b,10.38,47.371)
  shuttle(b,-15.36,51.55)
  shuttle(b,-55,51.55)
  for(const [i,x] of [11.88,17.7,31.24,46.63,55.36,100.13].entries())
    taxi(b,x,51.92,Math.PI*.5,i%2?white:yellow)
  for(const [i,x] of [-103,-72,-58,-39,-27.2,-18.37,-10.04,10.15,21.64,33.16,55.89,65.11,101.53].entries())
    taxi(b,x,71.45,-.319+i%2*.132,[yellow,white,0x4e6174][i%3])
}
