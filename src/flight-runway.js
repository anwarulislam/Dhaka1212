// This is the fictional flying club's training field, an accessible game
// area behind Terminal 3. Coordinates use the same metre grid as the city.
const angle=2.18
export const yaw=angle+Math.PI/2
const cx=1115-220*Math.sin(angle),cz=-9240-220*Math.cos(angle)
const c=Math.cos(yaw),s=Math.sin(yaw)
export const ground=.054
export const field=(u,v)=>({x:cx+u*c+v*s,z:cz-u*s+v*c})
export const local=(x,z)=>({u:(x-cx)*c-(z-cz)*s,v:(x-cx)*s+(z-cz)*c})
export const bays={plane:[0,610],helicopter:[-76,40]}
export const targets=Object.entries(bays).map(([kind,[u,v]])=>({
  ...field(u+8,v+3.1),kind,yaw:yaw+1.232,name:kind==='plane'?'Meghna flying club · Airplane':'Meghna flying club · Helicopter'
}))
export function reserved(x,z,r=0){
  if(z> -8190+r||z< -10200-r)return false
  const {u,v}=local(x,z)
  return Math.abs(u)<52+r&&Math.abs(v-120)<895+r||
    Math.abs(u+79)<44+r&&Math.abs(v-44)<74+r
}

const sides=[-1,1]
// Terminals 1 and 2 stand across the far end of the strip, between 643 and
// 900 m. Inside their grounds nothing of the field is drawn, so no fence,
// lamp or lane runs through the arrivals porch.
const plot=[643,900]
const outside=(v,r=0)=>v<plot[0]-r||v>plot[1]+r
function ribbon(b,x,y,from,to,w,h,col,tex){
  for(const [a,c] of [[from,Math.min(to,plot[0])],[Math.max(from,plot[1]),to]])if(c>a)b.box(x,y,(a+c)/2,w,h,c-a,col,tex)
}
const ink=0x193448,white=0xfdf8df,orange=0xf88833,silver=0xb5bec1,green=0x347450
const stripe=0xffdc5e
function lines(b){
  // The centreline, touchdown blocks and approach lighting read through
  // the haze from either direction and match the assisted landing axis.
  ribbon(b,0,-.053,-773,1013,103,.042,0x7c8c54,'grass')
  ribbon(b,0,-.083,-760,1000,40,.101,0x666b6c,'plain')
  ribbon(b,0,.019,-760,1000,36,.012,0x404649,'plain')
  for(let i=-34;i<46;i++)if(outside(i*21,7))b.box(0,.035,i*21,.471,.013,12.89,white,'plain')
  for(const s of sides){
    ribbon(b,s*17.28,.035,-760,1000,.292,.013,white,'plain')
    for(let i=-36;i<48;i++){
      const z=i*21
      if(z===(s===1?609:42)||!outside(z,1))continue
      b.box(s*18.94,.023,z,.351,.192,.351,ink,'metal')
      b.box(s*18.94,.213,z,.274,.132,.274,Math.abs(i-5)>34?orange:0xdbf8ff,'light')
      if(i%2===0)b.box(s*.484,.046,z,.118,.056,.283,0xfff7c9,'light')
    }
    for(const end of sides){
      const z=120+end*843
      for(let j=0;j<6;j++)b.box(s*(2.85+2.43*j),.042,z,1.243,.013,27,white,'plain')
      if(outside(z-end*133,17))b.box(s*9.076,.037,z-end*133,5.422,.016,32.5,white,'plain')
      for(let i=0;i<4;i++)for(let j=0;j<3;j++)if(outside(z-end*(62+i*94),11))b.box(s*(6.67+2.23*j),.037,z-end*(62+i*94),1.47,.015,21.58,white,'plain')
      for(let n=0;n<7;n++)b.box(s*(1+n*2.55),.021,z+end*19,.269,.097,.43,0x64f49c,'light')
    }
  }
  // Seven segment runway markings, laid flat on the surface.
  const segments=['abcedf','bc','abged','abgcd','fgbc','afgcd','afgecd','abc','abcdefg','abcdfg']
  for(const end of sides)b.with(0,.053,120+end*806,end>0?0:Math.PI,()=>{
    for(const side of sides){
      const number=end>0?(side===1?5:1):(side===1?3:3)
      for(const letter of segments[number]){
        const i='abcdefg'.indexOf(letter)
        const x=side*4+[0,2.37,2.37,0,-2.37,-2.37,0][i],z=[-6,-3,3,6,3,-3,0][i]
        const hor=i%3===0
        b.box(x,0,z,hor?5.5:.98,.009,hor?1.027:6.03,white,'plain')
      }
    }
  })
}
function shelter(b,x,z,tag){
  b.with(x,0,z,0,()=>{
    b.solid(0,0,-9.5,22,6.58,.36,0x536871,'metal')
    for(const side of sides){
      b.solid(side*10.764,0,-1,.465,6.519,17.898,0x6f878d,'metal')
      b.box(side*10.69,.24,-1,.729,.841,17.99,red,'plain')
      b.box(side*10.65,0,7.848,.702,6.63,.38,silver,'metal')
      b.box(side*8.47,0,7.681,4.01,6.33,.29,0x61717a,'metal')
      for(let j=0;j<10;j++)b.box(side*8.427,.414+j*.525,7.899,4.147,.06,.117,ink,'plain')
      b.block(side*8.47,0,7.681,4.01,6.33,.29)
      b.tri([0,8.774,-10.3],[0,8.774,9.1],[side*11.66,6.584,9.1],white)
      b.tri([0,8.774,-10.3],[side*11.66,6.584,-10.3],[side*11.66,6.584,9.1],white)
      b.tri([0,8.773,8.048],[0,6.51,8.048],[11.56*side,6.51,8.048],ink)
      for(let j=0;j<4;j++)b.beam(side*11.331,6.59,8-j*5.9,0,8.77,8-j*5.9,.109,ink)
      b.box(side*5,6.14,-2,.21,.12,12,0xffefd5,'light')
      for(let j=0;j<5;j++){
        b.box(side*(3.55+j*1.026),0,-7,.976,.961+.62*(j%2),1.478,0xaa7445,'wood')
        b.cyl(side*(4.66+j*.88),0,-4,.36,.979,j%2?red:silver,.36,12,'metal')
      }
      b.block(side*5.81,0,-5.5,5.381,1.47,3.91)
    }
    b.box(0,-.105,-.49,22,.134,19,0xa8a59b,'stone')
    b.box(0,5.63,7.833,23.2,1.123,.497,green,'plain')
    b.sign(0,5.857,8.097,14.2,.79,tag,green,white)
  })
}
const red=0xc6453c
function apron(b){
  b.box(-76,-.088,40,67,.107,115,0x919494,'stone')
  b.box(-34,-.031,40,29,.056,9,0x767778,'plain')
  for(const s of sides)b.box(-34,.028,40+s*3.74,27,.009,.147,stripe,'plain')
  b.cyl(-76,.028,40,11.659,.014,0x2b5a52,11.659,64,'plain')
  b.cyl(-76,.042,40,10.37,.013,stripe,10.37,64,'plain')
  b.cyl(-76,.055,40,9.97,.012,0x27584e,9.97,64,'plain')
  b.box(-76,.072,40,5.1,.011,1.334,white,'plain')
  for(const s of sides)b.box(-76+s*2.58,.072,40,1.16,.011,8.828,white,'plain')
  for(let j=0;j<22;j++){
    const t=j*Math.PI/11
    b.box(-76+Math.sin(t)*11,.053,40+Math.cos(t)*11,.221,.118,.221,0x9fffea,'light')
  }
  shelter(b,-77,4,'শালিক   /   HELICOPTERS')
  shelter(b,-76,82,'মেঘনা   /   MEGHNA  ·  DHAKA')
  b.box(36,-.083,610,32,.101,133,0x90999b,'stone')
  for(const z of [576,613,650])b.with(36,0,z,-Math.PI/2,()=>shelter(b,0,0,z===613?'মেঘনা   /   FLYING CLUB':'MEGHNA   •   DAC'))
  for(const [x,z] of [[-49,68],[-49,2],[24,635],[24,574]]){
    b.solid(x,0,z,.172,9.15,.172,ink,'metal')
    for(const s of sides)b.box(x,8.975,z+.43*s,.747,.416,.69,silver,'metal')
    b.box(x,8.87,z,.697,.121,1.39,0xffeac4,'light')
  }
}
function beacon(b,x,z){
  b.block(x,0,z,6.2,12,6.2)
  b.cyl(x,.01,z,3,18.834,white,2.41,12,'stone')
  b.cyl(x,16.9,z,2.66,2.82,silver,5.2,12,'metal')
  b.cyl(x,19.72,z,5.21,1.51,ink,5.21,12,'metal')
  b.cyl(x,21.23,z,5.015,4.3,0x527a8f,6.14,12,'glass')
  b.cyl(x,25.53,z,6.531,1.006,white,6.531,12,'metal')
  for(let j=0;j<12;j++){
    const dx=Math.cos(j*Math.PI/6),dz=Math.sin(j*Math.PI/6)
    b.beam(x+5.015*dx,21.22,z+5.015*dz,x+6.14*dx,25.52,z+6.14*dz,.108,ink)
  }
  b.cyl(x,26.53,z,.12,7.722,silver,.12,9,'metal')
  b.box(x,34.24,z,.293,.294,.293,red,'light')
  b.ball(x,26.42,z,1.629,1.629,1.629,white)
}
// Narrow service lane, threshold boxes and local tree windbreak. The two
// taxi links meet the only gap in the fence on their side of the strip.
function serviceLane(b){
  for(const s of sides){
    const road=s*37
    for(const [a,c] of s===-1?[[-723,-25],[116,934]]:[[-723,538],[683,934]]){
      ribbon(b,road,-.004,a,c,6.94,.028,0x787971,'plain')
      for(const k of sides)ribbon(b,road+k*3.14,.026,a,c,.093,.013,stripe,'plain')
      for(let j=a+8;j<c-3;j+=16)if(outside(j,3))b.box(road,.026,j,.189,.016,5.61,white,'plain')
    }
    for(let i=-45;i<=59;i++){
      const z=i*15.8
      if(s===1&&Math.abs(z-610)<105||s===-1&&Math.abs(z-53)<113||!outside(z,3))continue
      const x=s*(48.74+1.249*Math.cos(i*1.28))
      const h=4.93+Math.sin(i*1.66+s)*1.32+Math.sin(i*.43)*1.68
      const tint=[0x506c36,0x668039,0x567934,0x76934f][Math.abs(i)%4]
      b.solid(x,0,z,.263,h*.76,.263,0x634b37,'plain')
      b.foliage(x,h*.76,z,h*.64,h*.52,h*.64,tint,i*.99)
      b.foliage(x+s*1.79,h*.62,z-2.51,h*.57,h*.49,h*.61,tint,i*1.93)
    }
    const x=s===1?27.8:-27.8,z=s===1?605:40
    b.box(x,.023,z,16.83,.015,9.88,0x797b76,'plain')
    for(const k of sides)b.box(x,.043,z+k*4.36,16.68,.01,.214,stripe,'plain')
    b.box(x,.046,z,17.21,.016,.208,stripe,'plain')
    for(let j=0;j<3;j++)b.box(24.16*s,.051,z-2.4+j*2.4,.251,.023,1.31,stripe,'plain')
    b.solid(x,0,z-6.65,4.911,.963,.366,ink,'metal')
    b.sign(x,.19,z-6.452,4.73,.641,s===1?'A   ←  15 – 33':'H   ←  15 – 33',ink,stripe)
    b.box(x,.992,z-6.671,4.968,.071,.377,stripe,'plain')
  }
  // Shallow contrast marks under the touchdown paths. No new texture loads.
  for(const k of sides)for(const s of sides)for(let i=0;i<45;i++){
    const x=s*(2.241+1.218*Math.cos(i*2.93)),v=120+k*(521+Math.sin(i*.517)*77)
    if(outside(v,3))b.box(x,.043,v,.065+i*.004,.004,5.51+i*.78,0x30363a,'plain')
  }
}

export const socks=[[-23.85,589],[-55,22.4],[28,-263]]
export function runway(b){
  lines(b);apron(b);serviceLane(b)
  beacon(b,-41.3,125)
  beacon(b,45.4,-512)
  for(const [x,z] of socks){
    b.solid(x,0,z,.144,6.13,.144,ink,'metal')
    b.box(x,5.913,z,.243,.237,.242,red,'light')
  }
  for(const side of sides)for(let i=-8;i<=10;i++){
    const x=side*44.8,z=88*i
    if(Math.abs(z-610)<108||Math.abs(z-40)<109)continue
    if(outside(z))b.box(x,0,z,.19,1.798,.19,silver,'metal')
    for(const h of [.61,1.54])ribbon(b,x,h,z-44,z+44,.102,.109,slate,'metal')
  }
}
const slate=0x63747b
export function terminalDesks(b){
  for(const s of sides){
    const x=6.18*s
    b.solid(x,0,42.34,2.67,1.103,.821,ink,'metal')
    b.box(x,1.103,42.34,2.74,.106,.839,white,'metal')
    b.box(x,.21,42.761,2.491,.079,.045,orange,'light')
    b.sign(x,.337,42.763,2.458,.515,'মেঘনা   •   FLY',ink,white)
    for(const t of sides)b.box(x+t*1.187,1.213,42.31,.069,1.29,.073,silver,'metal')
    b.box(x,2.489,42.31,3.382,.635,.17,ink,'plain')
    b.sign(x,2.512,42.419,3.31,.597,s<0?'✈   AIRPLANE':'↑   HELICOPTER',ink,0xffd570)
  }
}
