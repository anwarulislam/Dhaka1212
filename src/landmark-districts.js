// Mapped landmarks rebuilt for free roam. Sizes and entrances are adapted to
// the game road widths. Shop tenants, building interiors and jobs are fictional.
import {nilkhet,newmarket,kawran,farmgate,gulshan} from './other-street.js'
import {lalbagh,ahsan} from './other-heritage.js'
import {sadar,mirpur} from './other-river-park.js'
import {gate} from './gulshan-gate.js'

export const sites=[
  {id:'nilkhet',name:'Nilkhet Book Market',bn:'নীলক্ষেত বই মার্কেট',
   x:-1515,z:2943,yaw:-1.33,w:52,d:34,spawn:[0,15.8],meet:[2.25,11],build:nilkhet},
  {id:'newmarket',name:'Dhaka New Market',bn:'ঢাকা নিউ মার্কেট',
   x:-1650,z:3011,yaw:.038,w:110,d:122,spawn:[0,57.5],meet:[-2.8,49],build:newmarket},
  {id:'lalbagh',name:'Lalbagh Fort',bn:'লালবাগ কেল্লা',
   x:-1235,z:4565,yaw:3.085,w:226,d:175,spawn:[0,82.5],meet:[2.55,75],build:lalbagh},
  {id:'sadar',name:'Sadarghat Launch Terminal',bn:'সদরঘাট লঞ্চ টার্মিনাল',
   x:922,z:6062,yaw:2.63,w:119,d:97,spawn:[0,44],meet:[2.45,39],build:sadar},
  {id:'ahsan',name:'Ahsan Manzil',bn:'আহসান মঞ্জিল',
   x:605,z:5732,yaw:-.25,w:107,d:78,spawn:[0,36],meet:[-3,30],build:ahsan},
  {id:'kawran',name:'Kawran Bazar',bn:'কারওয়ান বাজার',
   x:-566,z:818,yaw:-.264,w:48,d:41,spawn:[0,19],meet:[2.4,14],build:kawran},
  {id:'farmgate',name:'Farmgate · Ananda Cinema',bn:'ফার্মগেট • আনন্দ সিনেমা',
   x:-1001,z:374,yaw:-1.943,w:48,d:48,spawn:[0,21],meet:[-2,16],build:farmgate},
  {id:'gulshan',name:'Gulshan 2',bn:'গুলশান ২',
   x:1414,z:-3794,yaw:-2.75,w:72,d:82,spawn:[0,37],meet:[2.5,29],build:embassyQuarter},
  {id:'mirpur',name:'Sher-e-Bangla National Cricket Stadium',bn:'শের-ই-বাংলা জাতীয় ক্রিকেট স্টেডিয়াম',
   x:-3702,z:-5228,yaw:-.57,w:165,d:186,spawn:[0,90],meet:[-3,84],build:mirpur}
]

// A planted arcade, shade blades and an illuminated brass porte-cochère.
// Keep the restaurant service counter, stair and lounge exactly on plan.
function embassyQuarter(b){
  gulshan(b)
  gate(b)
  const satin=0xb69052,bronze=0x705338,graphite=0x27383c,light=0xffce83
  const cream=0xf5e4bd
  for(const s of [-1,1]){
    // The central tower rises from the setback above the sky lobby.
    for(let k=0;k<3;k++){
      const x=(13.018+k*1.197)*s
      b.box(x,16.331,4.047,.173,56.851,.882,bronze,'metal',s*.376)
      b.box(x+s*.161,16.332,4.489,.067,56.722,.079,satin,'metal')
    }
    b.box(s*10.34,16.336,3.938,.116,56.676,.411,satin,'metal')
    b.box(s*10.34,16.336,4.155,.056,56.676,.07,light,'light')
    b.sign(s*7.54,4.213,3.963,5.192,.919,s<0?'গুলশান  •  ২':'LAKE  /  TERRACE',graphite,cream)
    for(const z of [5.14,9.88]){
      b.box(s*10.83,6.977,z,.938,.389,.95,bronze,'metal')
      b.box(s*10.83,.545,z,.576,.071,.565,light,'light')
      b.box(s*10.83,6.78,z,.624,.087,.676,light,'light')
    }
    if(b.distant)continue
    for(let i=0;i<18;i++){
      const x=(13.76+i*.992)*s
      for(const z of [9.783,20.134]){
        const h=.273+.133*(1+Math.cos(i*.574+z))
        b.ball(x,.196,z,.623,h,.578,i%2?0x39734a:0x537b3d)
        for(let j=0;j<7;j++){
          const u=x+.365*Math.cos(j*4.13),v=z+.34*Math.sin(j*4.13)
          const y=h*1.78+.136+.047*Math.cos(j*1.614)
          b.tri([u-.12,y-.066,v],[u+.062,y+.09,v-.04],[u+.051,y,v+.071],j%2?0x809545:0x447045)
          if(j%3===0)b.tri([u-.053,y+.039,v],[u+.073,y+.133,v],[u+.05,y+.033,v+.079],i%4?0xe69a38:0xe7908a)
        }
      }
    }
    for(let i=0;i<7;i++){
      const x=(4.82+i*1.26)*s
      b.cyl(x,.639,16.5,.084,.097,light,.084,8,'light')
      b.cyl(x,.745,16.5,.083,.067,bronze,.083,8,'metal')
    }
    for(let j=0;j<4;j++){
      const x=(6.741+j*1.687)*s
      b.box(x,6.965,11.071,.106,.36,.12,satin)
      b.box(x,6.823,11.072,.083,.147,.12,light,'light')
    }
  }
  // Shade over the forecourt and a warm slatted soffit above the dropoff.
  b.box(0,7.632,11.274,28.37,.14,.862,graphite,'metal')
  b.box(0,7.673,11.722,28.369,.071,.086,light,'light')
  for(let i=-27;i<=27;i++){
    const x=i*.498
    b.box(x,7.213,6.362,.236,.117,8.823,0x875932,'wood')
    if(i%3===0)b.box(x+.215,7.209,6.37,.063,.065,8.8,light,'light')
  }
  for(let i=-3;i<=3;i++){
    const x=i*2.378
    b.box(x,7.679,11.236,.07,.12,.717,satin,'metal')
    b.beam(x,7.766,11.671,x,10.21,3.967,.061,bronze)
  }
}
