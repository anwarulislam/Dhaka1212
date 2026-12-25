// Saudia Mosque, public photos at Prayers Connect, page 5006654.
// Original compressed plan. The octagonal light well connects two levels,
// with a painted inner shell under the white diamond-patterned dome.
import {steel,brass,green,white,wood,lamp,sides,paving} from './neighborhood-kit.js'

const pi=Math.PI,silver=0xb4b7b7,ivory=0xe6e1d3,marble=0xdac5a6,stone=0xeae5dc,
  black=0x343437,blue=0x426579,teal=0x14535c,gold=0xd59b46,rose=0x8c3e34,
  mint=0xb2cac3,umber=0x542d23,lit=0xffda83
const quad=(b,a,c,d,e,col)=>{b.tri(a,c,d,col);b.tri(a,d,e,col)}

// Latitude courses and two counter-wound diagonal inlays. Build both
// rings in local metres so the small minaret crown shares the pattern.
function dome(b,x,y,z,r,h,count){
  const near=!b.distant,large=r>2
  const steps=near?large?24:10:8,n=near?count*4:count
  const at=(u,v,lift=0)=>{
    const q=(r+lift)*Math.cos(v)
    return [x+q*Math.sin(u),y+(h+lift)*Math.sin(v),z+q*Math.cos(u)]
  }
  for(let i=0;i<steps;i++){
    const a=i*pi/(2*steps),c=(i+1)*pi/(2*steps)
    const inner=i<2?teal:i===2?gold:i<5?0x285368:i===5?gold:i<11?0xe2c798:i<14?teal:i<16?rose:gold
    for(let j=0;j<n;j++){
      const u=j*2*pi/n,v=(j+1)*2*pi/n
      quad(b,at(u,a),at(u,c),at(v,c),at(v,a),0xf7f4ec)
      if(large&&near)quad(b,at(u,a,-.21),at(v,a,-.21),at(v,c,-.21),at(u,c,-.21),inner)
    }
    for(const s of sides)for(let j=0;j<count;j++){
      const u=j*2*pi/count+s*a,v=u+s*(c-a),w=.36/count
      const t=large?.045:.033
      quad(b,at(u,a,t),at(u+w,a,t),at(v+w,c,t),at(v,c,t),black)
    }
  }
  if(near&&large){
    // Repeating eight-point rosettes, set inside contrasting coloured
    // courses. Avoid ornamental text or a flattened picture of a dome.
    for(const [v,rx,ry,num,c1,c2] of [
      [.081,.074,.049,40,marble,rose],[.229,.135,.081,22,ivory,rose],
      [.524,.182,.169,16,rose,teal],[.817,.187,.077,14,ivory,umber],
      [1.223,.28,.29,9,teal,ivory]
    ]){
      for(let j=0;j<num;j++){
        const u=j*2*pi/num
        for(let k=0;k<16;k++){
          const vertex=(p,f)=>{
            const radius=(p%2?.57:1)*f
            return at(u+Math.sin(p*pi/8)*rx*radius,v+Math.cos(p*pi/8)*ry*radius,-.249)
          }
          quad(b,vertex(k,1),vertex(k+1,1),vertex(k+1,.59),vertex(k,.59),c1)
          b.tri(vertex(k,.59),vertex(k+1,.59),at(u,v,-.259),c2)
        }
      }
    }
  }
  b.cyl(x,y+h-.07,z,.033*r,.28*r,steel)
  b.ball(x,y+h,z,.064*r,.063*r,.064*r,brass)
  b.ball(x,y+h+.13*r,z,.036*r,.034*r,.036*r,brass)
  for(let j=0;j<10;j++){
    const point=k=>[x+r*.059*Math.sin((k-5)*.441),y+h+r*(.31-.059*Math.cos((k-5)*.441)),z]
    b.beam(...point(j),...point(j+1),r*.009,brass)
  }
}

function minaret(b){
  b.with(-19,0,6,0,()=>{
    b.block(0,0,0,2.64,15,2.64)
    b.box(0,0,0,2.62,1.7,2.62,ivory,'stone')
    b.cyl(0,1.7,0,1.266,8.72,ivory,1.266,8)
    b.cyl(0,5.92,0,1.577,.579,stone,1.577,8)
    b.cyl(0,10.42,0,1.266,.8,ivory,1.606,8)
    b.cyl(0,11.21,0,1.606,3.13,ivory,1.606,8)
    b.cyl(0,14.33,0,1.11,.84,black,1.11,8)
    for(let i=0;i<8;i++)b.with(0,0,0,i*pi/4,()=>{
      b.box(0,14.29,1.29,.28,.83,.19,marble,'stone')
      if(i%2===0){
        b.box(0,1.52,1.244,.45,8.75,.183,0xd2c7b6)
        b.box(0,6.536,1.345,.204,3.561,.04,ivory)
      }
    })
    b.cyl(0,15.028,0,1.667,.57,ivory,1.667,8)
    b.cyl(0,15.605,0,1.717,.139,lamp,1.717,8,'light')
    dome(b,0,15.744,0,1.647,1.321,10)
  })
}

function exterior(b){
  b.solid(0,0,-16,28,8.21,.37,ivory,'plaster')
  b.box(0,-.048,-4,28,.067,24,stone,'tile')
  b.room(0,0,-4,28,8.08,24,4,.343)
  for(const s of sides){
    b.solid(14*s,0,-4,.39,8.2,24,ivory)
    b.box(14*s,8.26,-4,.39,.36,24,ivory)
    for(const x of [-11,-5,1]){
      for(const y of [.86,5.1]){
        b.box(14*s,y,x,.463,2.027,3.6,blue,'glass')
        b.box(14*s,y-.065,x,.626,.12,3.71,marble,'stone')
        b.box(14*s,y,x,.505,2.04,.073,steel,'metal')
      }
    }
    b.solid(8.88*s,0,8,10.31,4.07,.347,ivory)
    b.solid(2.17*s,0,8,.148,3.68,.242,steel,'metal')
    b.box(2.947*s,0,8,1.439,3.64,.129,blue,'glass')
    b.block(2.947*s,0,8,1.439,3.64,.129)
    b.box(1.83*s,2.71,8,3.73,1.058,.153,blue,'glass')
    b.box(6.1*s,1.17,8,4.44,2.35,.392,blue,'darkglass')
    b.box(6.1*s,1.17,8,.08,2.35,.475,steel,'metal')
    for(const y of [4.31,8.16])b.box(7*s,y,8.12,14,.17,.229,0xc8bfb1)
  }
  b.box(0,3.7,8,28,4.71,.41,ivory)
  b.box(0,5.068,8,6.65,1.947,.453,blue,'darkglass')
  for(let i=-2;i<=2;i++)b.box(i*1.663,5.036,8,.118,2.023,.48,silver)
  b.box(0,6.671,8,6.71,.083,.5,silver)
  // External corner glazing and narrow vertical frame visible above
  // the pedestrian approach. Interior circulation uses the west flight.
  b.with(-11.81,0,9.045,-.3,()=>{
    b.solid(0,0,0,3.79,9.82,2,0x4a686f,'darkglass')
    b.box(0,9.727,0,3.92,.391,2.088,ivory)
    for(const s of sides)b.box(s*1.877,0,1.056,.077,9.75,.08,steel,'metal')
    for(let j=0;j<6;j++)b.box(0,.144+1.61*j,1.056,3.873,.083,.092,silver,'metal')
  })
  // Gate canopy, paved forecourt, shoe storage, outside wash benches.
  b.box(0,3.879,9.8,16,.34,3.76,stone)
  b.box(0,3.831,11.745,16,.659,.18,ivory)
  b.sign(0,3.911,11.849,9.62,.562,'বিমানবন্দর সৌদিয়া জামে মসজিদ',ivory,green)
  b.box(0,-.026,12.99,28.55,.061,9.76,0xb47864,'tile')
  b.box(0,.014,15,5.41,.043,13.81,0xe5cda6,'stone')
  for(const s of sides){
    b.cyl(7.614*s,0,11.397,.223,3.93,ivory)
    b.block(7.614*s,0,11.397,.411,4,.419)
    b.box(s*9.25,0,16.37,12.53,.479,.325,0xbb7256,'stone')
    b.block(s*9.25,0,16.37,12.53,1.387,.325)
    for(const y of [.541,1.235])b.box(s*9.25,y,16.37,12.52,.068,.073,steel,'metal')
    for(let j=0;j<=12;j++){
      const x=s*(3+j)
      b.box(x,.467,16.37,.061,.837,.068,steel,'metal')
      if(j%3===0)b.box(x,.008,16.36,.23,1.315,.346,marble)
      if(j<12&&!b.distant)for(const k of sides)
        b.beam(x,(k<0?.576:1.239),16.37,x+s,k<0?1.239:.576,16.37,.021,steel)
    }
    b.tree(s*17.36,13.86,5.62)
    b.tree(s*19.37,-5.88,7.14)
    for(const x of [6.5,9.5,12.5]){
      b.box(s*x,.023,18.97,3,.189,.35,black)
      b.box(s*x,.026,18.97,1.5,.196,.36,stone)
    }
    b.solid(5.387*s,0,8.641,2.949,.93,.629,wood,'wood')
    b.box(5.387*s,.167,8.969,2.845,.685,.04,umber)
    for(let i=0;i<3;i++){
      b.box(5.387*s,.127+i*.242,9,2.872,.058,.13,marble,'wood')
      b.box(5.387*s+i*.34-.41,.187+i*.242,9.097,.225,.116,.26,black)
    }
    for(let i=-3;i<=3;i++)b.box(5.387*s+i*.426,.146,9,.043,.734,.146,marble,'wood')
    b.sign(5.387*s,1.179,8.264,2.46,.453,'জুতা রাখুন',teal,white)
  }
  b.with(10.9,0,9.39,0,()=>{
    b.solid(0,.01,0,4.96,.28,2.434,mint,'tile')
    b.block(0,0,0,4.96,1.098,2.44)
    b.box(0,.287,-.937,4.956,1.118,.228,stone,'tile')
    b.sign(0,1.618,-1.175,2.986,.487,'অজুখানা',teal,white)
    for(let i=-2;i<=2;i++){
      b.cyl(i*.934,.291,.618,.246,.354,ivory)
      b.box(i*.934,.94,-.722,.064,.073,.35,steel,'metal')
      b.cyl(i*.934,.831,-.56,.051,.112,steel)
    }
  })
  b.person(-7.6,14.2,-.2)
  b.person(10.2,12.1,.581)
}

function gallery(b){
  // The upper balcony is a ring of slabs and diagonal infills. Leave a
  // physical stair opening in the west bay, including at the lower end.
  function deck(x,z,w,d){
    b.box(x,3.77,z,w,.384,d,ivory,'tile')
    b.floor(x,4.154,z,w,d)
  }
  deck(0,-13.2,28,5.6)
  deck(0,5.2,28,5.6)
  deck(10.2,-4,7.6,12.8)
  deck(-8.28,-4,3.76,12.8)
  deck(-13.56,-4,.88,12.8)
  deck(-11.64,-9.7,2.96,1.4)
  deck(-11.64,1.7,2.96,1.4)
  b.stairs(-11.64,0,-4,2.96,4.154,10,stone)
  for(const x of [-10.169,-13.127]){
    b.block(x,0,-4,.123,5.2,10)
    b.beam(x,.993,1,x,5.147,-9,.048,brass)
    b.box(x,5.089,-4,.057,.067,10,brass,'metal')
    for(let j=0;j<=10;j++)b.box(x,4.15,1-j,.038,.961,.039,steel,'metal')
  }
  b.solid(-11.64,4.153,1.037,2.99,1,.131,ivory)
  for(const s of sides){
    b.box(0,7.803,-4+s*9.2,28,.454,5.6,ivory,'tile')
    b.box(s*10.2,7.803,-4,7.6,.454,12.8,ivory,'tile')
  }
  const length=12.8*Math.tan(pi/8)
  for(let i=0;i<8;i++)b.with(0,0,-4,i*pi/4,()=>{
    if(i%2){
      for(const y of [3.77,7.805]){
        // Mitered corners fill the area between square slabs and octagon.
        const rise=y===3.77?.384:.448
        for(const height of [y,y+rise])
          b.tri([-length/2,height,6.4],[length/2,height,6.4],[0,height,9.051],ivory)
      }
      b.floor(0,4.154,7.725,length,2.65)
    }
    const edge=length*.5
    b.cyl(edge,0,6.4,.351,8.459,marble,.351,12,'stone')
    b.block(edge,0,6.4,.628,8.57,.628)
    for(const y of [0,4.157]){
      b.cyl(edge,y,6.4,.366,.305,black,.366,12,'stone')
      b.cyl(edge,y+.305,6.4,.372,.042,brass,.372,12,'metal')
    }
    b.block(0,4.11,6.44,length,1.167,.164)
    for(const y of [4.277,5.186])b.box(0,y,6.478,length,.058,.075,brass,'metal')
    for(let j=-2;j<3;j++)b.box(j*1.107,4.14,6.489,.049,1.06,.064,steel,'metal')
    for(const y of [3.578,7.554]){
      b.box(0,y,6.426,length+.095,.577,.215,mint,'tile')
      b.box(0,y-.038,6.42,length+.09,.041,.237,brass)
      if(!b.distant)for(const x of [-1.77,0,1.77]){
        b.box(x,y+.148,6.309,.88,.271,.038,rose)
        b.box(x,y+.183,6.28,.674,.194,.025,umber)
        for(const s of sides){
          b.tri([x+s*.44,y+.148,6.281],[x+s*.74,y+.291,6.281],[x+s*.44,y+.42,6.281],rose)
          b.tri([x+s*.11,y+.186,6.237],[x,y+.276,6.237],[x+s*.11,y+.378,6.237],gold)
        }
      }
    }
    // High frosted clerestory under the spring of the dome.
    b.box(0,8.141,6.46,length+.07,1.038,.218,0x94b1c6,'light')
    for(let j=-2;j<=2;j++)b.box(j*length/4,8.134,6.438,.081,1.039,.267,silver,'metal')
  })
  for(let j=0;j<8;j++)b.with(0,0,-4,j*pi/4,()=>{
    // Join the octagonal windows to the round spring without capping
    // the light well. Keep the underside in view from the carpet.
    const p=(i,r)=>[r*Math.sin(i*pi/32),9.21,r*Math.cos(i*pi/32)]
    for(let i=-4;i<4;i++){
      const v=j=>[6.44*Math.tan(j*pi/32),9.139,6.44]
      quad(b,v(i),p(i,6.773),p(i+1,6.773),v(i+1),teal)
      quad(b,v(i),p(i,6.983),p(i+1,6.983),v(i+1),ivory)
    }
  })
  dome(b,0,9.21,-4,6.983,5.748,30)
}

function chandelier(b){
  b.with(0,0,-4,0,()=>{
    b.cyl(0,4.644,0,.034,10.12,brass)
    b.ball(0,4.381,0,.237,.444,.237,gold)
    b.ball(0,5.267,0,.163,.589,.163,brass)
    for(let j=0;j<14;j++)b.with(0,0,0,j*pi/7,()=>{
      const r=j%2?1.04:.687,y=j%2?4.95:5.726
      b.beam(0,y,0,0,y-.349,r*.568,.039,brass)
      b.beam(0,y-.349,r*.568,0,y-.167,r,.03,brass)
      b.beam(0,y-.167,r,0,y+.158,r,.041,brass)
      b.cyl(0,y+.16,r,.148,.166,lit,.148,12,'light')
      b.ball(0,y+.326,r,.087,.161,.087,lit)
      b.beam(0,y-.35,r*.568,0,y-.617,r*.568,.017,brass)
      b.ball(0,y-.787,r*.568,.054,.098,.054,lamp)
    })
  })
}

function interior(b){
  for(let i=-6;i<=6;i++)b.box(0,.02,-4+1.679*i,27.71,.006,.079,black,'stone')
  b.box(0,.011,-15.37,27.53,.065,.726,black,'stone')
  b.box(0,0,-15.61,4.51,3.727,.45,teal,'tile')
  b.box(0,0,-15.36,2.7,3.578,.135,umber,'wood')
  b.arch(0,.08,-15.31,3.08,3.541,.166,.35,marble)
  b.arch(0,.08,-15.16,2.849,3.404,.046,.118,brass)
  b.box(0,3.672,-15.61,4.711,.105,.51,brass)
  b.block(0,0,-15.348,4.59,4,.507)
  for(const s of sides){
    b.box(2.036*s,.078,-15.277,.142,3.52,.122,brass,'metal')
    b.solid(7.46*s,0,-15.453,3.479,1.571,.689,wood,'wood')
    for(let j=0;j<4;j++){
      b.box(7.46*s,.078+j*.385,-15.078,3.288,.332,.062,umber)
      for(let i=0;i<17;i++)b.box(7.46*s-1.49+i*.179,.084+j*.385,-15.032,.16,.303,.089,[teal,rose,brass][(i+j)%3])
    }
    for(const y of [2.87,6.87]){
      const x=s*8.45
      for(const z of [-11,-4,4.4]){
        b.cyl(x,y+.2,z,.041,.78,steel)
        b.cyl(x,y+.075,z,.193,.134,marble)
        for(let k=0;k<3;k++)b.with(x,y,z,k*pi*2/3,()=>b.box(.568,.084,0,1,.034,.182,silver,'metal'))
        b.box(x-s*2.7,y+.757,z,1.509,.079,.234,white,'light')
      }
    }
  }
  b.block(3.64,0,-14,1.26,2,2.66)
  for(let j=0;j<6;j++)b.box(3.64,0,-12.947-.34*j,1.188,.212*(j+1),.357,wood,'wood')
  for(const s of sides)b.beam(3.64+s*.562,.663,-12.964,3.64+s*.562,1.781,-14.632,.077,wood)
  b.person(-4.5,.5,0)
  b.person(8.621,-7.392,1)
  b.person(5.487,-12.78,0,4.154)
  chandelier(b)
}

export function airportMosque(b,a){
  paving(b,a)
  exterior(b)
  minaret(b)
  gallery(b)
  if(!b.distant)interior(b)
}
