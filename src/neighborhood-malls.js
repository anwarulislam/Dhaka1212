import {ink,green,red,white,brass,cream,tile,glass,steel,wood,lamp,sides,paving,cafeTable,shop,portal,bench} from './neighborhood-kit.js'

export const lift={x:-9,z:-15,rise:4.8}
export const escalator={x:1.72,run:10.8,steps:29,start:5.4}
const levels=[0,lift.rise]

function atrium(b,accent){
  const {x,z,rise}=lift
  for(const s of sides){
    b.solid(x+1.48*s,0,z,.17,9.48,3.2,steel,'metal')
    b.box(x+s*1.33,0,z,.06,9.3,.077,lamp,'light')
    b.box(x+s*1.3,0,z-1,.07,9.3,.17,steel,'metal')
  }
  b.solid(x,0,z-1.61,3,9.5,.15,glass,'glass')
  b.moving('lift',()=>{
    b.box(x,-.093,z,2.8,.1,3.06,brass,'metal')
    b.box(x,2.88,z,2.8,.2,3.06,lamp,'light')
    b.box(x,0,z-1.43,2.8,2.88,.12,wood,'wood')
    b.box(x,1.1,z-1.31,2.72,.052,.07,brass,'metal')
  })
  for(const h of levels){
    b.box(x,h+3.15,z+1.4,3.1,.9,.27,accent)
    b.sign(x,h+3.22,z+1.56,2.94,.72,h?'১  /  LIFT ↓':'G  /  LIFT ↑',accent,white)
  }
  // The landing is a ring, with a real cutout over both stair flights.
  const slab=(u,v,w,d)=>{
    b.floor(u,rise,v,w,d)
    b.box(u,rise-.21,v,w,.21,d,cream,'tile')
  }
  slab(0,9.25,42,7.7)
  slab(0,-9.33,42,7.86)
  slab(0,-18.2,14.9,9.88)
  slab(-16.06,-18.2,9.88,9.88)
  slab(14.21,-18.2,13.58,9.88)
  slab(x,-20,3.35,6.3)
  // Narrow side returns alongside the lift shaft, no walkable voids.
  slab(-10.83,-15,.59,3.6)
  for(const s of sides){
    slab(12.2*s,0,17.6,10.82)
    const u=s*escalator.x
    b.stairs(u,0,0,2.74,rise,escalator.run,0x535d62)
    b.moving('treads'+s,()=>{
      for(let i=0;i<escalator.steps;i++){
        b.box(u,(i+1)*rise/escalator.steps+.006,5.4-(i+.9)*escalator.run/escalator.steps,2.6,.018,.054,0xe6b038)
      }
    })
    for(const t of sides){
      const edge=u+t*1.39
      b.beam(edge,.96,5.4,edge,rise+.96,-5.4,.079,ink)
      b.beam(edge,.11,5.4,edge,rise+.11,-5.4,.07,steel)
      for(let i=0;i<=22;i++){
        const v=5.4-i*10.8/22,h=i*rise/22
        b.solid(edge,h,v,.09,.86,.49,0x86adab,'glass')
      }
    }
    b.sign(u,3.24,5.52,2.39,.48,s<0?'উপরে  ↑  FOOD COURT':'নিচে  ↓  EXIT',s<0?green:red,white)
    b.box(u,3.17,5.46,2.5,.62,.11,steel)
    b.box(u,3.79,5.46,.04,.78,.04,steel)
    b.solid(s*3.48,rise,0,.11,1.11,10.72,glass,'glass')
    b.box(s*3.48,rise+1.09,0,.15,.08,10.82,steel,'metal')
  }
}

function cinema(b){
  b.with(13,4.8,-16,0,()=>{
    b.room(0,0,0,14,4.65,13.8,5,.22)
    b.solid(-6.78,0,0,.19,4.6,13.5,0x3e1724)
    b.solid(4.9,0,6.7,3.9,4.6,.24,ink)
    b.solid(-4.9,0,6.7,3.9,4.6,.24,ink)
    b.box(0,2.98,6.7,6.05,1.62,.34,0x4b1425)
    b.sign(0,3.16,6.9,5.7,1.19,'চিত্রমালা  /  CINEMA',0x4b1425,cream)
    b.box(0,.43,-6.6,11.9,3.82,.24,ink)
    b.box(0,.64,-6.44,11.36,3.43,.1,0x6a94b7,'glass')
    b.ball(3.3,2.7,-6.22,.49,.49,.08,0xffc469)
    for(let i=0;i<19;i++){
      const h=.42+1.18*(.5+.5*Math.sin(i*3.67+1))
      b.box((i-9)*.58,.64,-6.18,.58,h,.08,0x172938)
      if(!b.distant)for(let k=0;k<4;k++)b.box((i-9)*.58+.11*(k-2),h+.35,-6.1,.055,.078,.054,cream,'light')
    }
    for(const s of sides)for(let i=0;i<5;i++){
      b.box(s*6.51,1,-5+i*2.6,.18,1.56,.13,brass,'light')
      for(let j=0;j<5;j++){
        const x=(j*.98+1.42)*s,z=-1.7+i*1.7
        b.solid(x,.32,z,.84,.21,.78,0x7f2439)
        b.box(x,.38,z+.34,.85,.87,.21,0x933242)
        b.box(x+.43,.14,z,.11,.66,.7,ink)
      }
    }
  })
}

export function mall(b,a){
  const large=a.id==='jamuna',accent=large?0x972b35:0x135578
  paving(b,a)
  b.box(0,-.03,-5,42,.045,36.2,0xeae2ce,'tile')
  b.solid(0,0,-23,42,9.5,.33,cream,'tile')
  for(const h of levels){
    b.room(0,h,-5,42,4.7,36,4.2,h?.8:.54)
    for(const s of sides){
      b.solid(s*20.84,h,-5,.3,4.84,36,cream,'tile')
      for(let i=-2;i<=2;i++){
        const x=s*6.71,z=i*4.62
        b.solid(x,h,z,.49,4.68,.55,white,'stone')
        b.box(x,h+4.3,z,.77,.14,.89,brass,'metal')
        b.box(10*s,h+4.39,z,6.3,.11,.12,lamp,'light')
      }
      for(let i=0;i<3;i++){
        const x=s*18.67,z=7.34-i*6
        const tags=h?['ফুচকা','দই ও মিষ্টি','কাচ্চি ঘর']:['মোবাইল • সেবা','পাঞ্জাবি ঘর','বই বাজার']
        shop(b,x,z,h,-s*Math.PI/2,tags[i],[green,red,accent][i],h?'food':i?'books':'tech')
        if(h)cafeTable(b,11*s,z,h)
        else bench(b,11*s,z,-s*Math.PI/2)
      }
      if(h)continue
      const span=large?19:10.6
      b.solid((21+span/2)*s,0,-4,span,large?24:27,39,large?0xe3c3ac:0xc1c8c4)
      for(let i=0;i<6;i++){
        b.box((21+span/2)*s,3.6*i+1,15.57,span,2.48,.17,large?0x4a5358:0x327496,'glass')
        b.box((21+span/2)*s,3.6*i+3.5,15.72,span+.35,.33,.56,white,'metal')
      }
    }
  }
  for(const s of sides){
    b.solid(s*12.65,0,13,16.7,4.7,.34,glass,'glass')
    b.solid(s*11,4.75,13,22,4.73,.36,glass,'glass')
    for(let i=1;i<=7;i++)b.box(2.87*i*s,4.74,13.31,.136,4.72,.21,steel,'metal')
    b.tree(s*18.2,21,8.5)
    bench(b,7.1*s,17.23)
    for(let i=0;i<8;i++){
      const x=s*(9+i*1.04)
      b.cyl(x,0,15.29,.43,.52,cream,.53,8,'stone')
      b.ball(x,.46,15.29,.61,.48+.21*Math.cos(i),.59,0x428550)
    }
    b.box(s*13.4,3.6,17.79,5.98,1.17,.19,accent)
    b.sign(s*13.4,3.74,17.91,5.87,.94,s>0?'FOOD COURT  ↑':'CINEMA  ↑',accent,cream)
    b.person(6.13*s,19.41,1.2*s)
    b.person(4.8*s,16,-.4)
    b.person(8.41*s,3.5,s*1.4,4.8)
    b.person(s*5.3,-9.5,2.2)
  }
  portal(b,13,large?'যমুনা ফিউচার পার্ক':'বসুন্ধরা সিটি')
  b.box(0,9.46,-5,42,.47,37,white,'stone')
  b.box(0,9.91,-5,42,14,37,large?0xe9d0b7:0x578da1,'glass')
  b.box(0,5,15,33,.29,5.9,steel,'metal')
  b.sign(0,7,13.6,24,1.72,large?'J A M U N A    F U T U R E    P A R K':'B A S H U N D H A R A    C I T Y',accent,cream)
  if(large){
    for(let i=-3;i<=3;i++){
      b.box(i*5.7,10,14.2,4.85,13.84,1.65,ink,'darkglass')
      b.arch(i*5.7,10,15.35,5.6,14,.52,.74,0xf1cfac)
    }
    for(let j=0;j<3;j++)b.box(0,11+4*j,15.45,43,.19,.47,brass,'metal')
    b.cyl(10,.03,24,3.74,.58,white,3.74,32,'stone')
    b.cyl(10,.62,24,3.53,.06,0x438ea5,3.53,32,'glass')
    b.block(10,0,24,7.38,.72,7.38)
    b.cyl(10,.7,24,.34,3,brass,.7,12,'metal')
    for(let i=0;i<12;i++){
      const ang=i*Math.PI/6
      b.beam(10,3.37,24,10+Math.sin(ang)*2.4,.69,24+Math.cos(ang)*2.4,.042,glass)
    }
  }else{
    // Blue ribbon glazing wraps the cylindrical office tower over the podium.
    b.cyl(-10,23,-5,12,45,0x297295,12,32,'glass')
    for(let i=0;i<14;i++)b.cyl(-10,24+i*3.31,-5,12.23,.43,white,12.23,32,'metal')
    for(let n=0;n<21;n++)b.box(n*2-20,10,13.67,.16,13.7,.3,white)
    for(let h=10;h<24;h+=3.48)b.box(0,h,13.74,42,.33,.43,white)
    b.sign(11,1.85,19,5.12,.87,'COX’S BAZAR  /  COACH',green,white)
    b.solid(11,0,18.85,5.1,1.84,.47,green)
  }
  shoppingArcade(b,large,accent)
  atrium(b,accent)
  cinema(b)
  shop(b,0,-20.84,0,0,'ঢাকা • উপহার',green,'books')
  shop(b,0,-20.84,4.8,0,'পপকর্ন',red)
}

// Shallow tenant displays, overhead lights and a diagonal canopy frame
// reuse the mall's existing atlas and instanced surface batches.
function shoppingArcade(b,large,accent){
  const night=0x25323b,brushed=0x9c9489
  for(const s of sides){
    b.box(s*10.13,4.92,17.97,13.34,.302,.182,brass,'metal')
    b.box(s*10.13,4.881,18.063,13.34,.054,.065,lamp,'light')
    for(let i=0;i<7;i++){
      const x=s*(1.2+i*2.426)
      b.beam(x,7.182,13.36,x,5.231,17.77,.073,brushed)
      b.box(x,4.78,15.73,.087,.229,4.56,night,'metal')
      b.box(x,4.712,15.453,.063,.068,3.336,lamp,'light')
    }
    // These shallow displays sit on the exterior side of the existing
    // ground floor wall, behind the planted verge and the main seats.
    for(let i=0;i<4;i++){
      const x=s*(6.43+4.03*i)
      const bg=[0x26575c,0x793d4c,0x3e3e50,0x875b36][(s<0?i:3-i)]
      b.box(x,.182,13.246,3.687,2.988,.115,night,'metal')
      b.box(x,.247,13.318,3.56,2.787,.06,bg,'plain')
      b.box(x,.232,13.392,3.61,.146,.39,brushed,'metal')
      b.box(x,2.784,13.431,3.58,.059,.19,lamp,'light')
      const label=(s<0?['খাদি  •  পাঞ্জাবি','জামদানি','দেশি নকশা','শাড়ি উৎসব']:['বইঘর','মোবাইল','উপহার','কফি ঘর'])[i]
      b.sign(x,2.82,13.521,3.62,.592,label,night,cream)
      if(b.distant)continue
      for(let j=-2;j<=2;j++){
        const u=x+j*.596
        if(s<0){
          const fabric=[0x48726d,0xc58050,0xa43f37,0xc89841,0x415c70][(i+j+2)%5]
          b.box(u,.497,13.417,.567,2.131,.072,fabric)
          for(const y of [.569,.681,2.419])b.box(u,y,13.461,.562,.036,.017,brass,'metal')
          b.box(u+.181,.486,13.442,.065,2.134,.034,cream)
        }else{
          for(let k=0;k<3;k++){
            const y=.434+k*.797
            b.box(u,y,13.428,.593,.048,.241,wood,'wood')
            if(i===1){
              b.box(u,y+.056,13.481,.289,.512,.048,night,'metal')
              b.box(u,y+.111,13.506,.246,.441,.007,0x39607f,'glass')
            }else{
              const n=i?2:4
              for(let t=0;t<n;t++)b.box(u-.292+(t+.5)*.586/n,y+.054,13.414,.545/n,.314+((i+k+t+j+3)%3)*.091,.173,
                [red,cream,green,brass][(i+j+k+t+4)%4])
            }
          }
        }
      }
    }
    b.box(19.61*s,4.608,13.661,.451,4.939,.317,accent,'metal')
    b.box(19.61*s,4.701,13.847,.085,4.788,.083,lamp,'light')
  }
  if(large){
    for(let i=-3;i<=3;i++){
      const x=i*5.7
      b.box(x,10.32,15.074,.146,10.44,.216,brushed,'metal')
      for(const side of sides)b.box(x+side*2.12,10.26,15.155,.068,10.388,.079,lamp,'light')
    }
  }else{
    for(let i=0;i<26;i++){
      const angle=2*Math.PI*i/26
      b.box(-10+12.15*Math.sin(angle),23.72,-5+12.15*Math.cos(angle),.127,44.31,.261,brushed,'metal',angle)
    }
    b.cyl(-10,68.16,-5,12.28,1.2,accent,12.28,32,'metal')
    b.cyl(-10,69.34,-5,11.89,.216,lamp,11.89,32,'light')
  }
}
