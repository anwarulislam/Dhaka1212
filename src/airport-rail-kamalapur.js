import {paving,shop,cream,red,green,sides,ink,steel,brick,white,lamp,brass} from './neighborhood-kit.js'
import {railway,porter,counter,sign,schedule,stoolRow,blue,maroon,grey,enamel} from './airport-rail-kit.js'

// The Institute of Architects Bangladesh's List of Modern Heritage Sites
// describes 36 cusped shells, four-way branching supports and lower, flat
// service blocks. Keep the 7 × 7 grid, compressing the bay depth to clear
// the railway line and retaining a street-to-platform axial passage.
const width=11.3,depth=8.78
const warm=0xf2e6c9,soffit=0xd4c5a8,concrete=0xe2d3b4,stone=0xc0b9a6
const brown=0x6b4432,ochre=0xb27a4e,glass=0x354f55
const quad=(b,a,c,d,e,col)=>{b.tri(a,c,d,col);b.tri(d,e,a,col)}
function rise(t){
  const a=Math.abs(t)
  return 1-a*(.228+a*.772)
}
function curve(u,v){
  // Folded parasol. Cross terms push the springing down towards each
  // corner; the paired parabolas form a gentle cusp over each open bay.
  const a=rise(u),c=rise(v)
  return 9.47+6.81*(a+c)-5.12*a*c
}

function vault(b,x,z){
  const steps=b.distant?4:12
  const point=(i,j)=>{
    const u=2*i/steps-1,v=2*j/steps-1
    return [x+u*width*.5,curve(u,v),z+v*depth*.5]
  }
  for(let j=0;j<steps;j++)for(let i=0;i<steps;i++){
    const tint=(i===0||j===0||i===steps-1||j===steps-1)?concrete:warm
    quad(b,point(i,j),point(i,j+1),point(i+1,j+1),point(i+1,j),tint)
  }
  if(b.distant)return
  // Pendant luminaires hang from the structural centre of each cell.
  b.beam(x,17.931,z,x,15.98,z,.027,steel)
  b.cyl(x,15.91,z,.392,.152,grey,.392,12,'metal')
  b.cyl(x,15.861,z,.343,.066,lamp,.343,12,'light')
  for(const s of sides){
    const p=t=>[x+t*width*.5,curve(t,t)-.023,z+s*t*depth*.5]
    for(let i=-5;i<5;i++)b.beam(...p(i*.2),...p((i+1)*.2),.032,0xdac7a7)
  }
}

// A tapered beam for each module edge. Its fascia, recessed underside
// and top lip follow the same curve so the roof reads as thin concrete
// from outside and a deep, branching continuous vault from inside.
function edge(b,x,z,sx,sz){
  const steps=b.distant?6:16,k=Math.hypot(sx,sz)
  const sideX=-sz/k,sideZ=sx/k
  function point(i,s,h){
    const t=i/steps,u=t*2-1,root=Math.abs(u)**5
    const w=.106+.213*root
    return [x+sx*t+s*sideX*w,curve(u,1)+.071-h*(.371+.464*root),z+sz*t+s*sideZ*w]
  }
  for(let i=0;i<steps;i++){
    for(const s of sides)quad(b,point(i,s,0),point(i+1,s,0),point(i+1,s,1),point(i,s,1),enamel)
    quad(b,point(i,-1,1),point(i,1,1),point(i+1,1,1),point(i+1,-1,1),soffit)
    if(!b.distant)quad(b,point(i,-1,0),point(i+1,-1,0),point(i+1,1,0),point(i,1,0),white)
  }
}

function post(b,x,z){
  b.block(x,0,z,.781,9,.781)
  b.cyl(x,.012,z,.417,8.037,concrete,.326,12)
  b.cyl(x,8.021,z,.331,1.572,concrete,.494,12)
  b.cyl(x,.009,z,.515,.396,brown,.515,12,'stone')
  b.cyl(x,.401,z,.432,1.773,stone,.432,12,'tile')
  b.cyl(x,2.165,z,.454,.074,brass,.454,12,'metal')
  if(b.distant)return
  b.cyl(x,4.687,z,.511,.078,grey,.511,12,'metal')
  b.cyl(x,4.756,z,.487,.171,lamp,.487,12,'light')
  b.cyl(x,4.912,z,.521,.062,enamel,.521,12,'metal')
  for(let i=0;i<8;i++){
    const angle=i*Math.PI/4
    const p=(h,d)=>[x+Math.cos(angle)*d,h,z+Math.sin(angle)*d]
    b.beam(...p(2.222,.409),...p(7.987,.322),.015,0xcbb995)
  }
}

function parasols(b){
  for(let i=0;i<7;i++)for(let j=0;j<7;j++){
    const x=(i-2.5)*width,z=(j-3)*depth
    post(b,x,z)
    if(i<6)edge(b,x,z,width,0)
    if(j<6)edge(b,x,z,0,depth)
    if(i<6&&j<6)vault(b,x+width*.5,z+depth*.5)
  }
}

function arcade(b,s){
  // Low brick office wings with projecting brise-soleil and recessed bays.
  const center=s===1?22.614:-16.83,span=s===1?29.01:17.87
  b.solid(center,0,21.92,span,5.391,4.727,brick,'brick')
  b.box(center,5.284,22.691,span+.441,.352,6.564,warm,'stone')
  b.box(center,2.64,24.481,span+.218,.096,.44,cream)
  b.box(center,.023,24.342,span,.543,.141,0x6d3f2e,'brick')
  b.box(center,3.09,24.394,span-.316,1.765,.13,glass,'darkglass')
  const n=s>0?17:10
  for(let i=0;i<n;i++){
    const x=center+span*((i+.5)/n-.5)
    b.box(x,.42,24.466,.321,4.992,.699,0xc07552,'brick')
    b.box(x,.56,24.856,.244,4.71,.049,0xd38d65,'plaster')
    if(b.distant)continue
    b.box(x-.581,3.101,24.508,.064,1.746,.039,grey,'metal')
    for(let j=0;j<3;j++)b.box(x-.568,1.23+j*.229,24.42,.601,.103,.068,brown,'metal')
  }
  sign(b,center,5.669,24.61,12.46,.808,s>0?'যাত্রী বিশ্রামাগার   •   WAITING ROOM':'টিকিট কাউন্টার   •   TICKETS',s>0?green:maroon)
  b.box(center,5.527,24.34,12.729,1.024,.443,stone,'plaster')
}

// Enamel railway roundel with a small wing motif made from solid strips.
function badge(b,x,y,z){
  b.with(x,y,z,0,()=>{
    const circle=(r,d,col)=>b.beam(0,0,d,0,0,d+.078,r,col)
    circle(.707,0,brass)
    circle(.603,.088,red)
    circle(.477,.172,green)
    for(const s of sides)for(let j=0;j<3;j++)
      b.box((1.032-j*.107)*s,.116-j*.137,.207,1.167-j*.19,.079,.078,brass,'metal')
    b.box(0,-.31,.257,.092,.611,.038,cream)
    for(const k of [-1,0,1])b.box(0,k*.195,.269,.529,.053,.038,cream)
  })
}

function entrance(b){
  b.box(0,6.672,23.634,23.61,.322,4.443,concrete)
  b.box(0,6.614,25.823,23.621,.456,.243,enamel)
  b.box(0,6.559,25.961,23.631,.098,.036,maroon)
  b.box(0,6.514,26.423,16.06,.207,1.867,enamel)
  b.box(0,4.849,26.998,15.886,1.748,.511,maroon,'metal')
  sign(b,0,4.981,27.256,15.553,1.453,'ঢাকা     •     DHAKA',maroon)
  badge(b,0,7.691,26.976)
  b.box(0,6.721,26.932,.131,.998,.124,brass)
  for(const s of sides){
    arcade(b,s)
    b.box(5.345*s,.01,28.965,.136,.023,6.71,maroon,'stone')
    b.solid(s*7.636,.01,25.006,.421,6.731,.642,brick,'brick')
    b.box(s*7.636,.021,25.021,.501,1.79,.697,maroon,'stone')
    for(let k=0;k<3;k++){
      b.box((1.671+1.452*k)*s,4.524,22.164,.049,2.183,.061,steel,'metal')
      b.box((1.658+k*3.102)*s,6.47,24.673,2.773,.164,.236,lamp,'light')
    }
    // Passenger wickets face the forecourt. Keep the central 4.2 m clear.
    for(let i=0;i<3;i++){
      const x=(2.302+i*1.842)*s
      b.solid(x,.021,21.729,.211,1.029,1.627,grey,'metal')
      b.box(x,1.051,21.729,.239,.084,1.657,steel,'metal')
      b.box(x,1.086,22.198,.248,.281,.373,ink,'metal')
      b.box(x,1.154,22.395,.15,.134,.029,0x67fa9a,'light')
    }
    b.person(s*3.86,24.511,.148*s)
    b.person(s*2.488,18.783,1.251*s)
    b.person(s*8.074,29.311,1.041*s)
    b.tree(s*39,33.07,8.7)
    b.tree(s*46.72,33.68,10.1)
    b.solid(s*22.549,.029,35.538,21.493,.443,1.79,stone,'stone')
    b.box(s*22.549,.459,35.538,21.151,.179,1.509,0x5c6932,'grass')
    if(!b.distant){
      for(let i=-7;i<=7;i++)b.ball(s*22.519+i*1.309,.494,35.47,.764,.393,.59,i%2?0x63722f:0x454f23)
    }
  }
  sign(b,0,3.356,22.212,10.49,1.088,'কমলাপুর রেলওয়ে স্টেশন',green)
  sign(b,0,3.356,22.079,10.49,1.088,'বহির্গমন  ↑   STREET EXIT',green,white,Math.PI)
  for(let i=-5;i<=5;i++)b.box(i*.798,.012,35.019,.433,.014,6.863,cream,'tile')
}

function hall(b){
  b.room(0,0,0,80,9.04,56.51,5.26,.6)
  // Dark bands in the stone floor lead directly to the platform.
  for(const s of sides){
    for(const [x,w,col] of [[1.483,.089,brown],[1.674,.137,ochre],[2.012,.036,brown],[4.61,.128,maroon]])
      b.box(s*x,.011,.843,w,.022,51.791,col,'stone')
    counter(b,s*13,11,s<0?'বিমান বন্দর  •  BIMAN BANDAR':'কক্সবাজার  •  COX’S BAZAR',s<0?blue:green,s<0?1:5)
    for(const x of [7.677,11.563,15.524,19.714,24.125]){
      stoolRow(b,s*x,-12.838)
      stoolRow(b,s*x,-14.027,Math.PI)
      stoolRow(b,s*x,-20.182)
    }
    b.person(s*9.201,-10.949,1.369*s)
    b.person(s*2.78,-9.674,Math.PI)
    b.person(s*9.142,-16.207,.131*s)
    b.person(s*1.363,7.493,1.039*s)
    b.person(s*3.362,-21.021,.431*s)
    porter(b,s*4.489,-11.157,-.411*s)
    porter(b,s*21.184,15.39,.232*s)
    shop(b,s*34.168,4.391,0,-s*Math.PI/2,s<0?'চা ও পানি   •   TEA':'রেলওয়ে বুকস্টল',s<0?green:maroon,s<0?'food':'books')
    for(const z of [-17.421,-8.33,.263,8.741,17.274])b.box(s*16.882,.009,z,29.514,.022,.089,brown,'tile')
    b.box(s*2.312,5.874,4.712,.08,10.944,.076,steel,'metal')
    b.box(s*3.272,4.519,-17.348,.068,9.128,.078,steel,'metal')
  }
  schedule(b,0,3.45,4.72,false)
  sign(b,0,3.228,-17.397,8.391,1.219,'প্ল্যাটফর্ম   ১    ↑\nPLATFORM  1   •   INTERCITY',blue)
  sign(b,0,3.228,-17.538,8.391,1.219,'বহির্গমন    ↑\nEXIT  TO  DHAKA',green,white,Math.PI)
  // Low station offices on the west flank, with a separate parcel counter.
  b.solid(-40.564,0,6.03,10.986,4.616,26.841,brick,'brick')
  b.box(-40.564,4.521,6.547,12.02,.298,28.126,enamel)
  sign(b,-40.544,2.564,19.63,9.837,.936,'মালামাল    •    PARCEL OFFICE',maroon)
  for(let k=-3;k<=3;k++)b.box(-40.571+k*1.378,.612,19.531,1.135,1.635,.127,glass,'darkglass')
}

export function kamalapur(b,a){
  paving(b,a)
  b.box(0,-.059,2.2,103.434,.073,60.49,stone,'tile')
  railway(b,a,-30,false)
  parasols(b)
  entrance(b)
  hall(b)
}
