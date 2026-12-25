import {sides,steel,wood,brass,white,brick} from './neighborhood-kit.js'

const paper=0xf3e5c6,coffee=0x48281c,iron=0x283735,bulb=0xffcd87
export const finishes={
  copper:[0x65311c,0xdf9f4f,0x824830,0xad763c],
  scarlet:[0x8a2930,0xf7ce80,0xb05837,0x692626],
  indigo:[0x15364d,0xeea357,0x996344,0x25666a],
  mint:[0x07564a,0xe2b167,0xad825e,0x9f542f]
}
// Every table has one interactable chair on the entrance side. The wall
// banquettes are for the café regulars. Keep the central service lane clear.
export const tables=[3.24,.18,-2.88].flatMap(z=>sides.map(s=>({x:2.78*s,z,s})))
export const chairOffset=.784,top=.761
function chair(b,x,z,yaw,seat){
  b.with(x,0,z,yaw,()=>{
    b.block(0,0,0,.506,.923,.554)
    for(const side of sides){
      b.box(side*.21,.007,.209,.052,.941,.048,coffee,'wood')
      b.box(side*.21,.007,-.19,.053,.411,.053,coffee,'wood')
      b.box(side*.21,.128,0,.054,.042,.431,coffee,'wood')
    }
    b.box(0,.371,0,.508,.052,.463,coffee,'wood')
    b.box(0,.423,0,.477,.057,.442,seat)
    b.box(0,.625,.217,.464,.263,.059,seat)
    b.box(0,.887,.217,.517,.049,.068,coffee,'wood')
  })
}
function table(b,x,z,s,a,member=false){
  const [tone,edge,timber,seat]=finishes[a.style]
  b.with(x,0,z,0,()=>{
    b.block(0,0,0,1.552,.763,.946)
    b.box(0,.003,0,.677,.036,.62,iron,'metal')
    b.cyl(0,.034,0,.073,.64,steel,.073,8,'metal')
    b.box(0,.681,0,1.511,.027,.903,edge,'metal')
    b.box(0,.708,0,1.556,.053,.946,timber,'wood')
    for(const side of sides){
      chair(b,0,side*chairOffset,side>0?0:Math.PI,seat)
      b.box(0,top,.243*side,.506,.006,.342,side===1?paper:0xe1ceaa,'tile')
      b.box(.193*side,top+.007,.232*side,.017,.008,.162,0xbdc6c4,'metal')
    }
    // Salt shaker, napkin holder and a cut flower in a glazed bud vase.
    b.box(s*.601,top,-.173,.126,.097,.077,tone,'wood')
    b.box(s*.601,top+.066,-.173,.108,.047,.033,white)
    b.cyl(s*.518,top,.026,.027,.078,white,.023,8)
    b.cyl(s*.518,top+.078,.026,.023,.018,steel,.023,8,'metal')
    b.cyl(s*.606,top,.197,.049,.129,tone,.031,10,'tile')
    b.beam(s*.606,.871,.197,s*.572,1.094,.222,.008,0x577035)
    b.ball(s*.572,1.054,.222,.041,.039,.044,0xcd593f)
    if(member||!a.digital){
      b.box(-.508*s,top+.002,-.151,.267,.028,.342,tone,'wood',.13*s)
      b.box(-.508*s,top+.008,-.151,.269,.015,.341,paper,'wood',.13*s)
      b.box(-.508*s,top+.03,-.151,.182,.003,.142,edge,'metal',.13*s)
    }else{
      b.box(-.514*s,top,-.21,.259,.031,.171,brass,'metal')
      b.box(-.514*s,top+.03,-.21,.249,.325,.024,tone,'metal')
      b.sign(-.514*s,top+.057,-.194,.223,.059,'SCAN',tone,paper)
    }
  })
}
function pendant(b,x,z,y,edge){
  b.beam(x,4.37,z,x,y+.26,z,.015,iron)
  b.cyl(x,y,z,.338,.307,edge,.129,12,'metal')
  b.cyl(x,y-.024,z,.334,.029,bulb,.334,12,'light')
  b.cyl(x,y+.301,z,.087,.089,iron,.087,8)
}
function plant(b,x,z){
  b.cyl(x,0,z,.235,.511,0xbf7441,.321,12,'tile')
  b.cyl(x,.488,z,.343,.078,0xc58454,.343,12)
  b.cyl(x,.553,z,.322,.024,coffee,.322,12)
  for(let i=0;i<17;i++){
    const a=i*2.4,h=.85+.31*Math.sin(a*.7),r=.167+i*.022
    const dx=Math.cos(a),dz=Math.sin(a),p=[x+.47*r*dx,.59+h,z+.47*r*dz]
    const f=[x+r*dx,.44+h,z+r*dz]
    for(const s of sides){
      const mid=[p[0]+s*.092*dz,p[1]-.22,p[2]-s*.092*dx]
      b.tri([x,.552,z],mid,p,i%3?0x377237:0x548b43)
      b.tri(p,mid,f,i%2?0x78a14d:0x4f773b)
    }
  }
}
function backbar(b,a,tone,edge,timber){
  b.solid(0,0,-7.981,17.65,4.57,.264,tone,'tile')
  b.solid(-3.773,0,-5.205,9.758,.984,.85,timber,'wood')
  b.solid(5.738,0,-5.205,5.854,.984,.85,timber,'wood')
  for(const [x,w] of [[-3.773,9.89],[5.738,5.96]]){
    b.box(x,.984,-5.205,w,.116,.955,0xdac6a9,'stone')
    b.box(x,.895,-4.758,w,.038,.027,bulb,'light')
    for(let t=-w/2+.177;t<w/2;t+=.231)b.box(x+t,.074,-4.758,.122,.815,.073,coffee,'wood')
  }
  for(let j=0;j<3;j++){
    b.box(0,1.178+.511*j,-7.596,7.832,.066,.459,timber,'wood')
    for(let k=0;k<19;k++){
      const x=-3.6+k*.4
      const h=.211+.085*Math.sin(1.9*k)
      b.cyl(x,1.256+.511*j,-7.551,.114,h,[paper,edge,brick,iron][(k+j)%4],.094,8)
      b.cyl(x,1.256+.511*j+h,-7.551,.099,.033,brass,.099,8)
    }
  }
  // Boiler, two-group coffee machine, grinder and stacks of crockery.
  b.box(-1.62,1.101,-5.281,1.232,.528,.503,steel,'metal')
  b.box(-1.62,1.376,-5.003,1.251,.208,.139,tone,'metal')
  for(const s of sides){
    b.cyl(-1.62+s*.316,1.23,-4.97,.072,.144,iron,.09,8,'metal')
    b.cyl(-1.62+s*.316,1.107,-4.97,.044,.084,white,.061,8)
    for(let i=0;i<7;i++)b.cyl(-.564+.197*s,1.1+i*.027,-5.163,.162,.021,paper,.175,12)
    b.cyl(3.49+.36*s,1.101,-5.254,.29,.47,0xcb813d,.304,12,'metal')
    b.cyl(3.49+.36*s,1.569,-5.254,.307,.055,brass,.088,12,'metal')
    b.cyl(3.49+.36*s,1.624,-5.254,.042,.047,iron,.042,8)
  }
  b.box(-2.572,1.104,-5.232,.319,.292,.363,iron,'metal')
  b.cyl(-2.572,1.394,-5.232,.097,.261,coffee,.155,12)
  b.box(5.036,1.11,-5.191,.412,.329,.084,iron,'metal')
  b.box(5.036,1.172,-5.14,.361,.213,.014,0x679284,'light')
  for(const s of sides){
    b.box(5.762*s,1.432,-7.752,3.229,1.888,.12,timber,'wood')
    b.sign(5.762*s,1.517,-7.681,3.074,1.702,s<0?'দুধ চা  •  ৳২০\nFLAT WHITE   ৳125':'আজকের আয়োজন\n'+a.district.toUpperCase(),iron,paper)
    pendant(b,3*s,-5.201,2.513,edge)
    b.person(6.849*s,-6.639)
  }
  b.sign(0,2.99,-7.803,6.1,.92,a.bn,tone,paper)
}
// A commercial upper floor keeps a street frontage above the awning.
// Traditional dining houses have shuttered veranda bays and a water
// tank, newer cafés use high glazing and a vertical sun screen.
function upperStorey(b,a,tone,edge,timber){
  const n=a.style==='mint'?3:a.style==='copper'?2:1
  for(let level=0;level<n;level++){
    const y=4.867+3.174*level
    b.box(0,y,-1.561,17.673,3.108,12.57,a.digital?0xcac5b0:0xaa7c57,a.digital?'plaster':'brick')
    b.box(0,y+3.052,-1,17.929,.176,13.892,0xccbea2,'stone')
    b.box(0,y+.006,5.258,17.732,.124,1.64,timber,'stone')
    if(a.digital){
      b.box(0,y+.204,4.774,17.473,2.663,.169,0x254756,'darkglass')
      for(let i=-8;i<=8&&!b.distant;i++){
        b.box(i*1.051,y+.019,5.198,.136,3.158,.913,tone,'metal',.13)
        b.box(i*1.051,y+.055,5.698,.084,3.095,.062,edge,'metal')
      }
    }else{
      for(let i=-3;i<=3&&!b.distant;i++){
        const x=2.454*i
        b.box(x,y+.256,4.839,1.785,2.426,.239,0x2d3d3c,'darkglass')
        b.box(x,y+2.711,5.04,2.182,.106,.743,paper,'stone')
        for(const s of sides){
          b.box(x+.777*s,y+.267,4.991,.412,2.387,.162,i%2?0x4a594d:tone,'wood')
          for(let j=0;j<8;j++)b.box(x+.777*s,y+.357+j*.274,5.084,.384,.024,.055,coffee,'wood')
        }
      }
      b.box(0,y+.968,5.921,17.612,.079,.073,iron,'metal')
      b.box(0,y+.191,5.921,17.612,.063,.053,iron,'metal')
      if(!b.distant)for(let i=-32;i<=32;i++)b.box(i*.273,y+.106,5.918,.036,.887,.052,iron,'metal')
    }
  }
  const roof=4.921+n*3.174
  b.box(0,roof,-1,17.943,.448,13.746,tone)
  b.box(4.531,roof+.32,1.879,3.429,.78,3.141,0x9b9384,'stone')
  b.cyl(4.54,roof+1.097,1.878,1.282,1.861,iron,1.282,12,'metal')
  if(!b.distant)for(let i=0;i<4;i++)b.cyl(4.54,roof+1.239+i*.51,1.878,1.303,.069,steel,1.303,12,'metal')
}

function mural(b,j,tone,edge){
  b.box(0,1.541,.064,1.692,1.682,.016,tone)
  b.sign(0,1.634,.081,1.478,.354,['কাঁঠাল  •  JACKFRUIT','ইলিশ  •  HILSA','গোলাপ  •  ROSE'][j],tone,paper)
  const c=[0,2.586,.083]
  if(j===1){
    b.tri([-.755,2.862,.088],[-.339,2.486,.088],[-.698,2.144,.088],edge)
    b.tri([-.506,2.499,.091],[.097,2.879,.091],[.72,2.561,.091],paper)
    b.tri([-.506,2.499,.091],[.093,2.244,.091],[.72,2.561,.091],edge)
    b.box(.48,2.591,.092,.07,.07,.012,tone)
    for(let i=-2;i<=2;i++)b.box(.146*i,2.274+Math.abs(i)*.071,.09,.031,.192-Math.abs(i)*.04,.02,tone)
  }else{
    const n=j===2?10:7
    for(let i=0;i<n;i++){
      const a=i*2*Math.PI/n
      const p=(h,r)=>[Math.cos(a+h)*r*(j===2?.512:.326),c[1]+Math.sin(a+h)*r*.495,.091]
      b.tri(c,p(-.29,1),p(.29,1),i%2?edge:j===2?0xe05132:0x99ae44)
    }
    b.box(0,c[1]-.126,.092,.157,.221,.014,0xf0bf4e)
  }
}

export function diningHall(b,a){
  const [tone,edge,timber,seat]=finishes[a.style]
  const light=a.digital?0xe5d4bc:0xc9a679
  b.box(0,-.111,0,19.88,.109,17.91,0xbab2a4,'stone')
  b.box(0,-.062,-1.03,17.593,.073,13.774,light,a.digital?'stone':'tile')
  b.box(0,4.426,-.85,18.217,.31,14.917,light,'plaster')
  b.box(0,4.748,-.85,18.511,.119,14.969,tone,'metal')
  b.box(0,3.381,5.921,18.118,1.108,.317,tone,'wood')
  b.box(0,3.422,6.123,17.956,.053,.076,edge,'metal')
  b.box(0,4.402,6.151,17.956,.051,.081,edge,'metal')
  b.sign(-2.689,3.567,6.089,5.779,.791,a.bn,tone,paper)
  b.sign(3.245,3.601,6.089,4.887,.693,a.name.toUpperCase(),tone,paper)
  upperStorey(b,a,tone,edge,timber)
  for(const s of sides){
    b.solid(8.81*s,0,-1.034,.24,4.461,14.103,a.digital?0xded7c5:brick,a.digital?'plaster':'brick')
    b.solid(5.138*s,0,5.731,7.397,.706,.32,timber,'brick')
    b.box(5.138*s,.704,5.731,7.492,.117,.44,tone,'wood')
    for(let k=0;k<5;k++){
      const x=(1.451+k*1.823)*s
      b.solid(x,0,5.739,.111,3.419,.17,tone,'metal')
      if(k<4){
        b.box(x+.908*s,2.987,5.739,1.819,.073,.172,tone,'metal')
        b.box(x+.908*s,3.225,5.739,1.815,.379,.064,0x38524f,'darkglass')
      }
    }
    for(let i=0;i<14;i++){
      const x=(1.732+i*.525)*s
      b.box(x,3.223,6.251,.531,.155,1.192,i%3?tone:paper)
      b.box(x,3.029,6.836,.528,.221,.046,i%3?tone:paper)
    }
    if(b.distant)continue
    plant(b,2.287*s,6.519)
    b.block(2.287*s,0,6.519,.691,.616,.691)
    plant(b,7.948*s,4.838)
    for(let i=-3;i<=3;i++){
      b.box(s*8.644,.027,.396+i*1.442,.1,1.171,1.367,timber,'wood')
      b.box(s*8.639,1.213,.396+i*1.442,.115,.056,1.422,edge,'metal')
    }
    for(let j=0;j<3;j++){
      const z=3.24-j*3.06
      table(b,6.441*s,z,s,a,true)
      pendant(b,6.441*s,z,2.33,edge)
      b.with(s*8.605,0,z,-s*Math.PI/2,()=>{
        b.box(0,1.412,0,1.977,1.957,.077,tone,'wood')
        b.box(0,1.468,.046,1.833,1.833,.019,paper)
        mural(b,j,j===1?seat:tone,edge)
      })
    }
  }
  if(b.distant)return
  b.room(0,0,-1.121,17.751,4.4,13.863,3.72,.96)
  for(const {x,z,s} of tables){table(b,x,z,s,a);pendant(b,x,z,2.51,edge)}
  for(let k=-3;k<5;k++){
    b.box(0,4.272,k*1.766-1.41,17.643,.17,.158,timber,'wood')
    b.box(0,4.252,k*1.766-1.41,3.341,.054,.063,bulb,'light')
  }
  backbar(b,a,tone,edge,timber)
  if(a.digital){
    for(const s of sides){
      for(let i=0;i<12;i++)b.box(s*(4.201+.31*i),4.105,-.828,.097,.183,13.046,timber,'wood')
      for(let j=-2;j<=2;j++){
        b.box(8.61*s,3.763,j*2.236,.212,.541,1.962,timber,'wood')
        b.box(8.481*s,3.75,j*2.236,.084,.041,1.914,bulb,'light')
      }
    }
  }else{
    for(const s of sides)for(let i=-2;i<=1;i++){
      const z=i*2.938+.361
      b.box(4.672*s,.013,z,.081,.012,2.94,tone,'tile')
      b.box(4.516*s,.013,z,.051,.012,2.94,edge,'tile')
      b.box(4.316*s,.013,z,.032,.012,2.94,timber,'tile')
    }
  }
}
