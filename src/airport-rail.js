// Biman Bandar railway station, the north-side gateway opposite the airport.
// The public concourse is compressed into a 150 × 44 m road-free plot.
// Frontage based on Wikimedia Commons' 2021 visitor photographs
// "Dhaka Biman Bandar railway station in 2021.02" and "Dhaka Airport Railway Station (08)".
import {paving,sides,shop,red,steel,cream,green,lamp,white} from './neighborhood-kit.js'
import {blue,grey,enamel,maroon,sign,stoolRow,porter,counter,railway,schedule,stationMark} from './airport-rail-kit.js'
import {terminalCab} from './neighborhood-transit.js'

const sky=0x306287,slate=0x364753,stone=0xc9c0a7,offwhite=0xddd6bd,glass=0x375556
const wing=0x7d321f,ochre=0xeec768
const quad=(b,a,c,d,e,col)=>{b.tri(a,c,d,col);b.tri(d,e,a,col)}

// The full span uses folded blue metal roofs on steel posts. Keep the
// trusses separate from the train; nothing touches the rolling stock.
function roof(b,x,length,z,half,posts,upper=false){
  const near=x-length*.5,far=x+length*.5
  const y=upper?4.632:4.47
  for(const s of sides){
    const e=z+half*s
    quad(b,[near,y,e],[far,y,e],[far,y+.843,z],[near,y+.843,z],upper?0x456f98:0x2d6695)
    b.box(x,y-.153,e,length,.205,.113,sky,'metal')
    b.box(x,y-.206,e,length,.058,.139,offwhite,'metal')
    if(b.distant)continue
    for(let i=1;i<=3;i++)b.box(x,y-.076+i*.206,e+(z-e)*i/4,length,.096,.067,steel,'metal')
    for(let k=near;k<far;k+=1.14)b.beam(k,y+.034,e,k,y+.879,z,.026,0x5981a1)
  }
  b.box(x,y+.788,z,length,.131,.197,sky,'metal')
  const spacing=(length-3.183)/(posts-1)
  for(let i=0;i<posts;i++){
    const u=near+1.5915+i*spacing
    const base=upper?-21.313:z+.815
    b.solid(u,.011,base,.27,y-.369,.275,grey,'metal')
    b.box(u,.015,base,.418,.71,.429,maroon,'plaster')
    b.box(u,.71,base,.327,.23,.314,enamel)
    b.box(u,y-.466,z,.131,.109,half*2,slate,'metal')
    if(b.distant)continue
    b.box(u+.12,2.614,base,.13,1.163,.32,blue,'metal')
    for(const s of sides){
      b.beam(u,y-.375,z+half*s,u,y+.781,z,.06,grey)
      b.beam(u,y-.371,z+half*.41*s,u,y+.472,z+half*.41*s,.043,steel)
      b.beam(u,y-.371,z+half*.41*s,u,y+.681,z,.043,steel)
      b.beam(u,2.854,base,u,y-.394,z+half*.704*s,.069,slate)
      b.box(u+.034,y-.576,z+half*.628*s,.181,.14,.944,grey,'metal')
      b.box(u+.033,y-.596,z+half*.628*s,.137,.049,.891,lamp,'light')
    }
    if(!upper&&i%3===0)sign(b,u,2.537,base+.226,.791,.729,'১',blue)
  }
}

function platforms(b,a){
  railway(b,a,-15.3,true)
  b.room(0,0,-9.22,146,5.03,8.53,7,.29)
  roof(b,0,145,-9.992,4.67,16)
  roof(b,0,146,-20.378,1.427,14,true)
  b.box(0,.039,-21.299,148,.247,1.357,stone,'tile')
  for(let i=-9;i<=9;i++){
    const x=7.2*i
    if(Math.abs(x)<10)continue
    if(i%3)stoolRow(b,x,-8.232,Math.PI)
    else porter(b,x,-7.798,.119*i)
  }
  for(const s of sides){
    sign(b,19.486*s,2.713,-10.124,5.06,.851,'ঢাকা বিমান বন্দর\nDHAKA BIMAN BANDAR',blue)
    sign(b,19.486*s,2.713,-10.124,5.06,.851,'বহির্গমন   •   EXIT',green,white,Math.PI)
    for(const k of sides)b.box(19.486*s+1.831*k,3.587,-10.124,.054,1.622,.083,steel)
    stationMark(b,s*38.217,-21.256,'ঢাকা বিমান বন্দর','DHAKA BIMAN BANDAR')
    b.box(s*49.043,0,-21.27,18.235,.924,.179,offwhite)
  }
  for(let i=-9;i<=9;i++)b.box(i*7.688,.289,-21.57,.11,1.585,.112,grey)
  for(const y of [.481,1.081,1.682])b.box(0,y,-21.57,146,.038,.037,steel,'metal')
}

function antenna(b,x,z){
  b.cyl(x,6.753,z,.079,7.231,steel,.079,8,'metal')
  if(b.distant)return
  for(const s of sides){
    b.beam(x,12.451,z,x+s*4.047,6.793,z+2.093,.019,slate)
    b.beam(x,11.872,z,x+s*3.163,6.831,z-3.659,.018,slate)
    b.box(x+s*.228,12.222,z,.251,1.057,.226,enamel,'metal')
  }
  b.box(x,13.921,z,.122,.174,.122,red,'light')
}

function frontage(b){
  b.room(0,0,3.11,59.82,5.96,17.72,4.6,.58)
  b.box(0,5.792,2.091,65.97,.478,15.474,offwhite,'plaster')
  b.box(0,6.237,2.317,65.92,.216,15.075,stone,'stone')
  b.box(0,6.422,9.748,65.969,.441,.223,enamel)
  b.box(0,6.835,9.783,66.127,.079,.351,grey,'metal')
  b.box(0,4.612,8.695,42.66,.411,5.616,offwhite)
  b.box(0,4.549,11.433,42.61,.336,.234,enamel)
  b.box(0,4.802,11.524,42.69,.065,.129,blue,'metal')
  b.box(0,4.54,11.497,42.58,.062,.151,0xe3f4ff,'light')
  // Preserve the layered slab, weathered render and the large blue Bengali
  // masthead, above a recessed open-air passage rather than a glass foyer.
  b.box(0,4.802,11.011,20.841,1.812,.875,0x143754,'metal')
  sign(b,0,5.363,11.466,20.541,1.173,'ঢাকা বিমানবন্দর রেলওয়ে স্টেশন',0x064f95,0xb5eeff)
  sign(b,0,4.872,11.472,20.494,.402,'D H A K A    B I M A N    B A N D A R    •    B A N G L A D E S H    R A I L W A Y',0x12344d)
  for(const s of sides){
    b.solid(s*32.341,0,1.932,.433,5.94,15.39,offwhite,'plaster')
    b.solid(s*25.11,0,8.514,14.322,5.815,.332,offwhite)
    b.box(s*25.137,.024,8.7,14.547,1.196,.131,wing,'brick')
    b.box(s*25.128,4.102,9.323,14.811,.181,2.029,stone,'stone')
    for(let i=0;i<5;i++){
      const x=s*(19.713+2.686*i)
      b.box(x,1.302,8.732,2.035,2.272,.145,glass,'darkglass')
      b.box(x,1.261,8.824,2.238,.116,.279,cream)
      if(!b.distant)for(let j=-4;j<=4;j++)b.box(x+.212*j,1.329,8.824,.029,2.273,.067,steel,'metal')
    }
    sign(b,s*25.341,4.584,8.703,10.787,1.074,s<0?'বাংলাদেশ রেলওয়ে   •   BR':'বিশ্রামাগার  •  WAITING HALL',green)
    b.solid(13.248*s,0,8.522,8.742,4.666,.284,stone)
    b.box(13.248*s,.052,8.721,8.59,1.201,.15,maroon,'tile')
    for(let i=0;i<4;i++){
      const u=s*(10.154+2.041*i)
      b.box(u,1.388,8.72,1.725,1.544,.091,glass,'darkglass')
      b.box(u,1.205,8.888,1.808,.166,.554,grey,'stone')
      if(!b.distant)for(let j=-3;j<=3;j++)b.box(u+.218*j,1.955,8.787,.023,1.052,.067,steel,'metal')
    }
    sign(b,s*13.202,3.109,8.729,8.372,.944,s<0?'টিকিট   •   TICKETS':'অনুসন্ধান   •   INFORMATION',s<0?blue:maroon)
    // Cylindrical roof tanks and the radio aerials form the skyline above
    // the broad plaster parapet of the original entrance.
    b.cyl(13.649*s,6.376,5.771,2.427,.576,grey,2.427,20,'stone')
    b.cyl(13.649*s,6.925,5.771,2.218,1.611,offwhite,2.218,20)
    for(const y of [7.106,7.898,8.474])b.cyl(13.649*s,y,5.771,2.268,.107,stone,2.268,20)
    antenna(b,19.611*s,.132)
    for(const u of [4.013,8.657,17.787]){
      b.solid(s*u,0,9.517,.554,4.625,.728,stone)
      b.box(s*u,.041,9.517,.631,1.312,.797,wing,'tile')
      b.box(s*u,1.342,9.517,.647,.107,.812,enamel)
      b.box(s*u,4.247,9.517,.904,.388,1.146,offwhite)
    }
    for(const u of [4.77,12.225,19.072]){
      b.box(s*u,5.004,9.6,6.983,.732,.311,glass,'darkglass')
      for(let j=0;j<6;j++)b.box(s*(u-2.786+j*1.151),4.999,9.785,.087,.863,.13,enamel)
    }
    for(let j=0;j<4;j++){
      const x=1.97+j*5.242
      b.box(s*x,4.402,10.502,2.699,.167,.191,grey,'metal')
      b.box(s*x,4.396,10.502,2.563,.034,.146,lamp,'light')
    }
    if(!b.distant)for(let j=0;j<4;j++){
      const x=s*(3.538+1.678*j)
      b.box(x,.592,8.33,.107,1.103,.164,steel,'metal')
      b.box(x,1.552,8.33,.228,.197,.233,green,'light')
      b.solid(x,0,7.763,.236,1.033,1.663,grey,'metal')
      b.box(x,1.034,7.763,.246,.132,1.692,slate,'metal')
    }
  }
}

function hall(b){
  for(const s of sides){
    counter(b,s*9,2.7,s<0?'কমলাপুর  /  KAMALAPUR':'অনুসন্ধান  /  INFORMATION',s<0?green:blue,s<0?1:5)
    b.box(s*13.921,.011,1.558,.116,.016,13.524,maroon,'tile')
    for(const z of [-4.47,2.164])for(const x of [4.281,16.416,23.913,30.04]){
      b.solid(s*x,.002,z,.461,5.814,.528,enamel)
      b.box(s*x,.018,z,.514,1.448,.593,sky,'tile')
      if(!b.distant)b.box(s*x,5.401,z,.976,.372,1.289,offwhite)
    }
    for(const x of [19.236,23.624,28.613]){
      stoolRow(b,s*x,5.435,Math.PI)
      if(x<22)stoolRow(b,s*x,-2.973)
    }
    for(let i=0;i<5;i++){
      const u=s*(3.705+i*6.044)
      for(const z of [-2.882,5.687]){
        b.box(u,5.466,z,3.721,.29,.431,steel,'metal')
        b.box(u,5.448,z,3.52,.044,.378,lamp,'light')
      }
    }
    b.person(s*2.042,6.112,1.58*s)
    b.person(s*5.735,5.971,.27*s)
    b.person(s*1.742,-3.473,.973*s)
    porter(b,3.29*s,-.669,.403*s)
    b.box(1.381*s,.011,1.554,.122,.022,16.723,grey,'tile')
  }
  shop(b,27,-2.839,0,0,'চা ও নাশতা   •   TEA',maroon)
  shop(b,-27,-2.839,0,0,'বই ও পত্রিকা   •   BOOKS',blue,'books')
  schedule(b,0,2.871,-3.512,true)
  for(const s of sides)b.box(s*2.084,5.427,-3.512,.09,.479,.08,steel,'metal')
  sign(b,0,3.077,8.948,6.946,1.027,'প্ল্যাটফর্ম   ১    ↑\nPLATFORM   1',blue)
  sign(b,0,3.077,8.787,6.946,1.027,'বহির্গমন    ↑\nEXIT    /    AIRPORT',green,white,Math.PI)
  for(const s of sides)b.box(s*2.48,4.073,8.89,.091,.642,.083,steel,'metal')
}

function approach(b){
  for(const s of sides){
    // Low retail wings, short-stay taxi rank and overhead utility lines.
    b.solid(51.618*s,0,2.01,34.944,4.174,9.363,0xbeb197,'brick')
    b.box(s*51.612,4.107,2.059,35.632,.229,10.248,steel,'metal')
    b.box(s*51.618,2.934,7.442,35.332,.117,2.126,sky,'metal')
    for(let j=0;j<8;j++){
      const x=s*(36.674+4.248*j)
      b.box(x,.109,6.778,3.672,2.697,.142,j%3?grey:glass,j%3?'metal':'darkglass')
      b.box(x,.024,6.842,3.772,.141,.21,slate)
      if(!b.distant)for(let k=0;k<12;k++)b.box(x,.208+.199*k,6.866,3.658,.026,.028,steel,'metal')
      sign(b,x,3.153,6.844,4.06,.729,['ডিজিটাল সেবা','মেঘনা খাবার','কুলফি ঘর','ভাই স্টোর'][j%4],j%2?green:maroon)
    }
    for(let k=0;k<4;k++)b.tree((32.577+k*12.706)*s,15.571+(k%2)*1.716,7.65+k%3)
    for(let i=0;i<3;i++){
      const x=s*(8.162+i*10.07)
      terminalCab(b,x,17.391,s*Math.PI*.5,[0xd6d4c8,0xc6b571,0x48786e][i])
      b.person(x-2.073*s,14.98,.563*s)
    }
    for(let i=0;i<7;i++){
      const x=s*(3.406+i*3.923)
      b.solid(x,0,14.098,.193,.837,.222,slate,'metal')
      b.box(x,.529,14.098,.222,.153,.241,ochre,'metal')
    }
    for(let i=0;i<3;i++){
      const x=s*(11.687+12.162*i)
      b.solid(x,0,12.741,.132,7.412,.15,steel,'metal')
      b.box(x,7.124,12.741,1.917,.186,.261,steel,'metal')
      for(const k of sides)b.box(x+.751*k,6.964,12.741,.471,.161,.341,lamp,'light')
    }
    if(!b.distant)for(const offset of [0,.173,.461]){
      for(let j=0;j<15;j++){
        const p=t=>[s*(11.687+12.162*t),7.152+offset-2.341*t*(1-t),12.741+offset*.45]
        b.beam(...p(j/15),...p((j+1)/15),.017,slate)
      }
    }
  }
  for(let i=-3;i<=3;i++)b.box(i*.532,.006,17.851,.247,.016,7.404,enamel,'stone')
  for(let i=-6;i<=6;i++)b.box(i*3.243,.009,13.584,3.221,.012,.139,i%2?slate:cream,'stone')
}

export function airportRail(b,a){
  paving(b,a)
  b.box(0,-.073,1.915,146,.071,29.626,stone,'tile')
  b.box(0,-.041,17.892,148,.044,7.235,0x595952,'stone')
  platforms(b,a)
  frontage(b)
  hall(b)
  approach(b)
}
