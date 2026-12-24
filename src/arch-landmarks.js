// Corner lots are keyed by block center and clockwise corner. Each has two
// independent street faces plus a shared roof, all in the same block batch.
const sites = {
  '-40,-40,0': ['mosque',18,2],
  '40,-40,3': ['mansion',19,3],
  '-120,-40,1': ['kazi',24,16],
  '-200,-40,0': ['cinema',23,3],
  '120,40,1': ['hotel',25,3],
  '120,-120,3': ['stadium',28,2],
  '-40,120,0': ['clock',19,2]
}
export const landmark=(cx,cz,side)=>sites[[cx,cz,side]]
const pale=0xe9dbc0,stone=0xc9b494,rose=0xc17c64,gold=0xb68b47
const teal=0x215854,dark=0x292e30,steel=0x455153,white=0xffffff
const lemon=0xffb94b,blue=0x69dbf2,amber=0xff7542,red=0x952322

// A vault with a recessed intrados, raised voussoirs and a thin inner rim.
function arch(b,x,y,z,r,rise,depth,pointed,tint) {
  const count=24
  const point=(k,dr,offset)=>{
    const a=Math.PI*k/count
    return [x+(r+dr)*Math.cos(a), y+(rise+dr)*Math.sin(a)*(pointed?1-.35*Math.abs(Math.cos(a)):1),z+offset]
  }
  for(let j=0;j<count;j++){
    b.quad(point(j,0,0),point(j,.196,0),point(j+1,.196,0),point(j+1,0,0),j%3===1?tint:pale,'plaster')
    b.quad(point(j,0,0),point(j+1,0,0),point(j+1,0,-depth),point(j,0,-depth),stone,'plaster',.58)
    b.quad(point(j,.196,0),point(j,.196,-depth),point(j+1,.196,-depth),point(j+1,.196,0),tint,'plaster')
    b.quad(point(j,.045,.018),point(j,.075,.018),point(j+1,.075,.018),point(j+1,.045,.018),gold)
  }
}

function dome(b,x,y,z,r,tint) {
  const shape=[[0,.84],[.12,.97],[.25,1],[.46,.96],[.65,.85],[.82,.69],[.95,.51],[1.17,.128],[1.26,.042]]
  const profile=shape.map(([h,radius])=>[h*r,radius*r])
  b.lathe(x,y,z,profile,tint,'plaster',32)
  // Slim raised ribs follow the dome's actual silhouette.
  for(let j=0;j<16;j++){
    const p=(k,d)=>{
      const [height,radius]=profile[k]
      const angle=j*Math.PI/8+d
      return [x+(radius+.019)*Math.sin(angle), y+height,z+(radius+.019)*Math.cos(angle)]
    }
    for(let k=0;k<profile.length-1;k++)b.quad(p(k,-.011),p(k,.011),p(k+1,.011),p(k+1,-.011),0xa0ad82)
  }
  b.lathe(x,y+r*1.244,z,[[0,.15],[.3,.24],[.42,.13],[.49,.18],[.69,.085],[1.07,.025]],gold,'trim',12)
}

export function mosqueRoof(b,w,h) {
  b.lathe(0,h,0,[[0,5.1],[1.33,5.1],[1.46,5.32],[1.77,5.32],[1.8,4.89]],pale,'mosaic',28)
  dome(b,0,h+1.79,0,5.44,0x1e725f)
  for(const [x,z,t] of [[w/2-1.61,w/2-1.61,16],[-w/2+1.61,w/2-1.61,10],[w/2-1.61,-w/2+1.61,10]]) {
    b.lathe(x,h,z,[[0,1.45],[t*.35,1.12],[t*.35+.6,1.66],[t*.35+.9,1.66],[t*.35+1,1.12],[t-.5,.93],[t,1.45],[t+.34,1.45],[t+.35,.92]],pale,'plaster',16)
    b.lathe(x,h+t+.35,z,[[0,.91],[2.51,.91]],white,'arch',8)
    b.lathe(x,h+t+2.84,z,[[0,1.17],[.31,1.17]],teal,'mosaic',16)
    dome(b,x,h+t+3.1,z,1.14,0x318375)
    for(const k of [.35*t+.74,t+.13,t+2.99]) {
      const r=k<t?1.69:k>t+1?1.21:1.49
      b.lathe(x,h+k,z,[[0,r],[.17,r]],gold,'trim',16)
      b.lathe(x,h+k+.161,z,[[0,r+.008],[.036,r+.008]],lemon,'lamp',16)
      if(k<t+1)b.lathe(x,h+k+.19,z,[[0,r-.04],[.66,r-.04]],pale,'arcade',12)
    }
    for(let k=0;k<8;k++){
      const dx=Math.sin(k*.7854),dz=Math.cos(k*.7854)
      b.lathe(x+dx*1.025,h+t+.4,z+dz*1.025,[[0,.075],[2.55,.075]],pale,'trim',5)
    }
  }
}
export function mosqueFront(b,w,h) {
  const pitch=w/5
  b.box(0,.1,.12,w,h,.28,0xe1d8b8,'concrete')
  for(let k=0;k<2;k++) {
    const start=k*h/2
    for(let j=-2;j<=2;j++) {
      const x=j*pitch
      b.box(x,start+.11,.289,pitch-.22,h*.46,.24,pale,'mosaic')
      b.panel(x,start+.12,.432,2.86,3.81,k?'shutters':'portal',0xd3bd96,.71)
      b.box(x,start+3.91,.476,3.05,.47,.19,0xdac7a9,'arcade')
      arch(b,x,start+2.52,.929,1.472,1.84,.54,true,stone)
      for(const s of [-1,1]) {
        b.box(x+s*1.57,start+.08,.673,.215,2.5,.557,pale,'stripe')
        b.box(x+s*1.57,start+2.382,.68,.35,.16,.66,stone)
      }
      b.box(x,start+2.59,.928,.05,.79,.07,steel)
      b.lathe(x,start+2.17,.926,[[0,.035],[.19,.117],[.36,.106],[.45,.039]],lemon,'lamp',8)
    }
    b.box(0,start+.05,.31,w,.22,.83,0xab8051)
    b.box(0,start+.263,.31,w,.08,.86,pale)
    b.box(0,start+4.86,.35,w,.278,.994,teal)
  }
  for(const x of [-w*.5,w*.5])b.box(x,0,.31,.53,h,.69,pale,'stripe')
  b.box(0,.131,.59,w-.5,.153,1.31,stone)
  b.box(0,.27,.43,w-.5,.123,1,pale)
  b.box(0,h/2-.83,.944,w*.55,1.53,.37,0x274239)
  b.panel(0,h/2-.79,1.146,w*.55-.15,1.45,'sign39')
  b.box(0,h,.24,w,.635,.47,pale,'arcade')
  b.box(0,h+.626,.26,w,.096,.51,teal)
}

function mansion(b,w,h,clock) {
  const interval=w/5
  b.box(0,0,.141,w,h,.31,clock?0xba7860:0xd99475,'concrete')
  const count=clock?2:3,story=h/count
  for(let f=0;f<count;f++){
    const y=f*story
    const width=clock?1.52:1.18
    for(let i=-2;i<=2;i++){
      const x=i*interval
      const win=f===0?'portal':'shutters'
      b.box(x,y+.25,.28,width*2.14,story-.86,.15,0x70503d,'plaster')
      b.panel(x,y+.28,.375,width*2.07,story-.96,win)
      for(const s of [-1,1]) b.box(x+s*(width+.077),y+.15,.451,.198,2.44,.396,pale,'plaster')
      arch(b,x,y+2.48,.647,width,1.33,.316,false,0xddc095)
      if(f)b.box(x,y+.123,.491,width*2+.74,.143,.721,pale)
      if(f===1){
        b.panel(x,y+.27,.841,width*2+.685,.905,'rail',0x492f27)
        if(i%2)b.panel(x,y+.178,.868,2.78,.73,'leaves')
      }
      if(f===0)b.box(x,y+.136,.49,width*2.1,.15,.96,stone,'concrete')
    }
    for(let i=0;i<=5;i++){
      const x=-w*.5+interval*i
      b.box(x,y,.44,.41,story,.38,0xf1c89e,'stripe')
      for(const v of [.055,story-.39])b.box(x,y+v,.465,.62,.35,.569,pale)
    }
    b.box(0,y+story-.344,.344,w+.39,.18,.804,pale)
    b.box(0,y+story-.16,.34,w+.55,.17,.934,0x996c51)
  }
  b.box(0,h,.084,w,.874,.28,rose,'arcade')
  b.box(0,h+.794,.164,w+.18,.154,.418,pale)
  if(clock) {
    b.box(0,h+.37,-2.121,5.74,6.76,5.12,rose,'concrete')
    b.panel(0,h+1.55,.46,4.2,4.2,'clock')
    for(const s of [-1,1]){
      b.box(s*2.51,h+.28,.453,.4,6.6,.417,pale,'stripe')
      b.box(s*2.51,h+7.02,.439,.687,.91,.736,stone)
    }
    b.box(0,h+6.77,-1.26,6.31,.484,3.98,pale)
    b.box(0,h+7.26,-1.26,6.48,.133,4.1,0x453e37)
    dome(b,0,h+7.38,-1.88,2.24,0x634941)
  }else {
    b.box(0,h+.22,.37,4.8,.89,.41,rose,'plaster')
    for(let j=0;j<6;j++)b.box(0,h+1.06+j*.18,.352,4.9-.69*j,.183,.42,pale)
    b.panel(0,h+.58,.583,1.21,1.21,'clock')
  }
}

function cinema(b,w,h) {
  const ink=0x65211e
  b.box(0,0,.05,w,h,.19,0xbd8261,'concrete')
  for(let j=-3;j<=3;j++){
    const x=j*3.14
    b.panel(x,.12,.172,2.92,3.33,'portal')
    b.box(x+1.57,.13,.24,.202,3.2,.45,0x60342e)
  }
  b.box(0,3.06,.81,w,.49,1.918,ink)
  b.box(0,3.44,.82,w+.07,.095,1.943,lemon,'lamp')
  for(let j=0;j<40;j++)b.box(-w/2+.37+j*(w-.74)/39,3.123,1.781,.1,.1,.067,lemon,'lamp')
  b.box(0,5.314,.268,14.53,7.287,.431,0x421d1b)
  b.panel(0,5.4,.51,14.39,7.12,'film')
  for(const s of [-1,1]) {
    for(let j=0;j<4;j++) {
      const dx=s*(7.63+j*.89)
      b.box(dx,3.55,.289,.58,h-3.41,.61,j%2?ink:pale,'plaster')
      b.box(dx,3.65,.618,.058,h-3.72,.05,amber,'lamp')
    }
    b.box(s*9.02,.31,.493,2.55,2.283,.51,ink)
    b.panel(s*9.02,.36,.763,2.41,2.18,'film')
  }
  b.box(0,3.52,.88,11.25,2.468,.522,ink)
  b.panel(0,3.57,1.155,11.09,2.38,'arcadia')
  for(let j=0;j<4;j++)b.box(0,h+.39*j,.124,11.16-j*2,.42,.54,j%2?ink:stone)
}

function hotel(b,w,h) {
  b.box(0,0,.096,w,h,.22,0x202731,'stripe')
  for(let i=-2;i<=2;i++) {
    b.panel(i*w/5,.15,.235,w/5,5.43,i?'lobby':'entry',i===0?white:Math.abs(i)>1?0x8eadbb:0xe4caa2)
    for(let j=0;j<2;j++)b.panel(i*w/5,5.6+j*3.96,.241,w/5,3.9,'facade31')
    b.box(i*w/5+2.27,0,.354,.23,h,.49,0x998574)
    b.box(i*w/5+2.27,.29,.621,.043,h-.31,.042,blue,'lamp')
  }
  for(let i=0;i<3;i++)b.box(0,4.46+i*.237,1.03,w,.124,2.18,i===1?0x305161:0xa99072)
  b.box(0,3.815,2.161,12.05,3.15,.48,0x16262e)
  b.panel(0,3.87,2.412,11.92,3.03,'horizon')
  for(const x of [-10.7,-7.53,7.53,10.7]){
    b.lathe(x,.13,1.223,[[0,.327],[.28,.327],[.39,.209],[4.44,.198]],pale,'plaster',12)
    b.box(x,1.18,1.464,.082,2.675,.096,blue,'lamp')
  }
  b.box(0,h,.21,w,.64,.47,steel)
  b.box(0,h+.52,.33,w,.091,.42,blue,'lamp')
  for(let i=-2;i<=2;i++)b.panel(i*w/5,h-.557,.552,w/5,1.04,'leaves')
}
function sports(b,w,h) {
  b.box(0,0,.12,w,h,.33,0x32735b,'concrete')
  for(let i=0;i<7;i++){
    const x=(i-3)*w/7
    b.panel(x,.19,.419,3.58,3.82,i%2?'entry':'shopDoor',i%2?0x89a4a9:0xb7c1a5)
    if(i%2===1){
      b.box(x,3.2,.87,3.39,.171,1.45,teal)
      b.box(x,3.11,1.53,3.21,.082,.081,lemon,'lamp')
      for(const s of [-1,1]){
        b.box(x+.79*s,.114,1.09,.139,1.02,.129,steel)
        b.box(x+.79*s,1.12,.93,.141,.138,1.08,stone)
      }
    }
    b.box(x+1.88,0,.476,.34,h,.62,pale,'stripe')
    for(let j=0;j<2;j++)b.panel(x,4.29+j*2.97,.425,3.58,2.68,'facade29')
  }
  for(const y of [4,7.13,h-.18])b.box(0,y,.554,w,.23,1.31,0xddc790)
  b.box(0,4.02,.983,16.26,3.25,.52,teal)
  b.panel(0,4.09,1.265,16.06,3.12,'stadium')
  // Wicket emblems flank the member gates.
  for(const s of [-1,1]){
    const x=s*10
    b.box(x,4.33,.87,2.79,2.66,.49,teal)
    for(let k=-1;k<=1;k++)b.box(x+k*.48,4.59,1.174,.147,1.89,.107,lemon,'lamp')
    b.box(x,6.49,1.179,1.193,.11,.117,pale)
    b.lathe(x+.84,4.6,1.184,[[0,.08],[.16,.246],[.35,.181],[.44,.01]],0xe3452b)
  }
  for(let i=0;i<17;i++){
    const x=-w/2+.45+i*(w-.9)/16
    b.box(x,h,-1.085,.112,2.75,4.05,steel)
    b.box(x,h+2.69,-1,.11,.139,5.31,pale)
  }
  b.box(0,h+2.604,-.96,w,.125,5,0xddddc9)
}

export function customFront(b,house) {
  const {w,h,special}=house
  if(special==='mosque')mosqueFront(b,w,h)
  else if(special==='clock'||special==='mansion')mansion(b,w,h,special==='clock'&&b.fz>0)
  else if(special==='cinema')cinema(b,w,h)
  else if(special==='hotel')hotel(b,w,h)
  else if(special==='stadium')sports(b,w,h)
}

export function customRoof(b,house) {
  const {h,special}=house
  if(special==='mosque')mosqueRoof(b,house.w,h)
  if(special==='hotel'){
    // Two overlapping cylinders give the hotel its distinctive profile
    // above the east bank, with sea-green edge lighting on every other deck.
    for(const [x,z,r,n] of [[-4,-2,8.09,14],[5,4,7.25,10]]) {
      for(let j=0;j<n;j++) {
        const y=h+.18+j*3.27
        b.lathe(x,y,z,[[0,r],[3.27,r]],j%3?white:0xc5e0ee,'facade31',14)
        b.lathe(x,y+3.06,z,[[0,r+.02],[.03,r+.56],[.244,r+.56],[.27,r]],pale,'trim',24)
        if(j%3===0)b.lathe(x,y+3.11,z,[[0,r+.572],[.074,r+.572]],blue,'lamp',24)
      }
      const top=h+.18+n*3.27
      b.lathe(x,top,z,[[0,r+.22],[1,r+.22],[1,0]],steel,'trim',24)
      b.lathe(x,top+1,z,[[0,r*.84],[2.65,r*.84],[2.72,0]],0x355466,'stripe',24)
      b.lathe(x,top+3,z,[[0,r+.6],[.174,r+.6],[.174,0]],blue,'lamp',24)
    }
  }
  if(special==='stadium'){
    for(const [x,z] of [[-8,-9],[8,8]]){
      b.lathe(x,h,z,[[0,.57],[18,.25]],0x747a7a,'trim',8)
      b.box(x,h+16,z,3.42,.19,2,steel)
      for(let i=0;i<4;i++){
        b.box(x,h+17+i*1.03,z,7.23,.99,.61,steel)
        for(let j=0;j<7;j++){
          b.box(x-3+j,h+17.11+i*1.03,z+.327,.76,.76,.063,0xffeecf,'lamp')
          b.box(x-3+j,h+17.11+i*1.03,z-.327,.76,.76,.063,0xffeecf,'lamp')
        }
      }
    }
  }
}

export function farmgateBridge(b) {
  // Covered concourse connecting two upper stories. Clear span over all
  // traffic and camera positions, with no pillars in the driveable lanes.
  b.face(-160,-31)
  b.box(0,8.63,0,23.42,.63,4.1,0x6b6b62,'concrete')
  b.box(0,8.533,0,23.55,.17,4.13,steel)
  for(let k=-5;k<=5;k++){
    b.box(k*2,8.38,0,.33,.33,4.18,0x3a534d)
    b.box(k*2,8.352,0,.175,.025,2.19,0xffc974,'lamp')
  }
  for(let s of [-1,1]) {
    b.face(-160,-31,s===1?0:2)
    for(let k=0;k<8;k++){
      const u=-11+2.75*k,z=1.89
      b.panel(u+1.375,9.23,z,2.75,1.05,'rail')
      b.box(u,9.21,z,.138,3.26,.19,0x406259)
      for(let i=0;i<2;i++) {
        const x1=u+2.75*i,x2=u+2.75*(1-i)
        const a=[x1,9.29,z+.11],c=[x2,12.41,z+.11]
        const lo=[x1+.165,9.29,z+.11],hi=[x2+.165,12.41,z+.11]
        b.quad(a,lo,hi,c,0x396159)
      }
    }
    b.box(0,10.29,1.93,22,.101,.126,0x436656)
    b.box(0,12.29,1.956,22.43,.232,.29,teal)
    b.box(0,8.741,2.26,8.23,2.19,.18,teal)
    b.panel(0,8.78,2.373,8.14,2.1,'farmgate')
    for(const x of [-8.36,8.36])b.panel(x,8.765,2.312,5.21,.73,'sign27')
    b.quad([-11.46,12.57,2.37],[11.46,12.57,2.37],[11.46,13.52,0],[-11.46,13.52,0],teal,'stripe')
    b.quad([-11.46,13.49,0],[11.46,13.49,0],[11.46,12.54,2.37],[-11.46,12.54,2.37],0x344441)
    b.box(0,12.425,2.217,22.96,.16,.29,0x6e8e7f)
  }
}

// The main grid ends at the edge of the market. Close the seven undriveable
// spurs with complete shop houses, including their foundations and returns.
export function streetEnds(b) {
  b.face(0,0)
  b.box(-211,-1.02,-31,80,1,404,0x736960,'concrete')
  b.box(0,-1.02,-201,342,1,60,0x756b61,'concrete')
  for(const [x,z,side,sign,n,tint] of [
    [-171,-160,1,7,3,0xe0b091],[-171,-80,1,34,4,0xcecfc1],[-171,0,1,5,2,0xabb8af],
    [-171,80,1,33,3,0xc9b393],[-171,160,1,18,1,0xca9577],
    [-160,-171,0,15,2,0xc7b995],[160,-171,0,16,3,0xb5c5c1]
  ]){
    b.face(x,z,side)
    const h=4.48+n*3.24
    b.box(0,-.1,-7.38,22,h+.1,13.94,tint,'concrete')
    b.box(0,-.04,-.074,21.97,.167,1.25,stone,'plaster')
    for(let i=-2;i<=2;i++) {
      const u=i*4.36
      b.panel(u,.13,-.394,4.36,3.02,i%2?'portal':'shopDoor',i%2?pale:0x899394)
      if(i%2===0)b.panel(u,.91,-.379,1.89,1.37,'poster'+(i===0?1:0))
      for(let k=0;k<n;k++) b.panel(u,4.46+3.24*k,-.389,4.36,3.24,'facade'+(sign+7*k+i*2)%15,tint)
      b.box(u,4.18,-.17,4.36,.152,.76,steel)
    }
    for(let k=0;k<6;k++) {
      const u=(k-2.5)*4.36
      b.box(u,.09,-.149,.25,h+.75,.58,stone,'plaster')
      b.box(u,.13,.03,.31,.85,.3,steel)
    }
    for(let k=0;k<n;k++) {
      const y=4.4+3.24*k
      b.box(0,y,-.074,21.99,.182,.78,rose,'plaster')
      if((k+sign)%2===1) {
        b.panel(0,y+.17,.338,21.94,.99,'rail',steel)
        for(let u=-2;u<=2;u+=2)b.panel(u*4.36,y+.04,.361,3.81,.86,'leaves')
      }
    }
    b.box(0,3.053,-.03,12.98,1.34,.41,steel)
    b.panel(0,3.11,.186,12.89,1.211,'sign'+sign)
    b.box(0,2.991,.293,13.19,.111,.99,teal)
    b.box(0,h,-7.1,21.998,.25,14.83,pale,'concrete')
    b.box(0,h+.18,-.213,21.93,.76,.33,tint,'arcade')
    b.box(0,h+.88,-.18,21.97,.13,.437,steel)
    b.box(3,h+.24,-7,6,3.11,5,tint,'concrete')
    b.lathe(-5,h+.25,-4,[[0,1.13],[2.39,1.13],[2.61,.81],[2.61,0]],white,'tank')
  }
}

// Short masonry quay where the north end of the promenade meets the
// industrial district. Keep the road and its two bridge approaches clear.
export function northBank(b) {
  b.face(171,-171)
  b.box(30,-3.33,-42,60,3.44,84,0x717059,'concrete')
  b.box(30,-2.96,.09,60,3.19,.46,0x776f62,'brick')
  b.box(30,.20,.055,60,.18,.68,stone,'plaster')
  b.box(30,.12,-3,60,.37,1.27,0x7e6549,'brick')
  b.box(30,.17,-3.04,60,.39,.98,0x3f5834,'plaster')
  for(let j=0;j<15;j++) {
    const x=2+j*4
    b.box(x-2,.029,-.22,.28,.97,.38,stone)
    b.box(x-2,.87,-.22,.35,.21,.46,teal)
    b.box(x-2,1.09,-.22,.25,.22,.32,0xffd7ac,'lamp')
    b.box(x,.66,-.23,4,.077,.08,steel)
    b.box(x,.934,-.23,4,.077,.08,steel)
    b.panel(x,.26,-2.34,4,.86,'leaves',j%3?white:0xc7d7a7)
    b.panel(x,.44,-2.93,4,1.18,'leaves')
  }
  for(let j=0;j<3;j++){
    const x=8+j*16
    const n=[2,4,6][j]
    const h=3.3*n+4.2
    b.box(x,0,-19,16,h,24,0xc6af95,j%2?'brick':'concrete')
    for(let i=0;i<4;i++){
      const u=x+(i-1.5)*4
      b.panel(u,.11,-6.98,3.83,3.94,'portal')
      for(let k=0;k<n;k++)b.panel(u,4.12+3.3*k,-6.94,4,3.3,'facade'+(3*j+k+i)%15,0xcfbda4)
      b.box(u-1.97,0,-6.83,.265,h,.41,pale,'plaster')
    }
    b.box(x,3.92,-6.4,15.93,.28,1.5,teal)
    b.box(x,h,-19,16,.38,24.87,steel)
    b.box(x,h+.31,-18,6,3,6,0x9c8f7f,'concrete')
    b.lathe(x+4,h+.36,-11,[[0,.83],[1.95,.83],[2.25,.54],[2.25,0]],white,'tank')
    b.panel(x,3.34,-5.58,8.77,1.51,'sign'+[8,15,28][j])
  }
}
