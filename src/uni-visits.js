// The visit slot is streamed one destination at a time. Its coordinates
// are a rendering detail and must never be used for routes or map pins.
import {visits} from './uni-registry.js'
import {bench,wing,garden,rail,column,pave,people,half,stone,ivory,iron,ink,teak,gold,clay} from './uni-court.js'

const palettes={
  hills:[0x743927,0xa9543b,0x214c46],tea:[0x155647,0x34483f,0x386c55],
  ochre:[0x983821,0x72392b,0x945325],plain:[0x24527b,0x14514d,0x6a3246],
  coast:[0x16677e,0x20586d,0x16577d],delta:[0x225f62,0x14385a,0x1a6659],
  gallery:[0x4b344c,0x2f3037,0x233c45]
}

export const remoteSites=visits.map(([directory,id,region,landscape,style,subject,name,bn])=>{
  const accent=palettes[landscape][directory%3]
  const a={id,directory,region,landscape,style,subject,name,bn,accent,
    university:true,remote:true,x:6445,z:-5127,yaw:-half,w:126,d:110,
    spawn:[0,41],meet:[3,26],gallery:[directory%2?14:-14,4.8,-23]}
  a.build=b=>visit(b,a)
  return a
})

const sides=[-1,1],warm=0xffe0ad

// A different silhouette beyond the compound wall for each landscape.
// Kept low-poly because these hills/fields are always distant scenery.
function backdrop(b,a){
  const {landscape:l,directory:n}=a
  const wet=l==='delta'||l==='coast',high=l==='tea'||l==='hills'
  b.box(0,-.081,0,624,.061,624,wet?0x466f76:l==='ochre'?0x99954d:0x659141,wet?'glass':'grass')
  for(let i=0;i<40;i++){
    const t=i*Math.PI/20,q=Math.sin(n*.31+i*6.71),r=high?146+31*q:104+19*q
    const x=Math.sin(t)*r,z=Math.cos(t)*r
    if(high){
      const h=(l==='tea'?20:42)+10*q
      b.ball(x,-h*1.48,z,43,h,43,i%2?0x537a52:0x597349)
    }else if(wet){
      b.ball(x,-10,z,25,5.6+.35*q,15,0x50784f)
      if(i%3===0){
        b.with(x*.79,0,z*.79,t,()=>{
          b.box(0,.017,0,11,.62,2.7,0x533925,'wood')
          b.box(-1,.63,0,4.8,1.32,2.5,i%2?0x507297:0xb69c68,'metal')
          for(const s of sides)b.beam(s*4.75,.24,0,s*6.2,1.02,0,.42,teak)
        })
      }
    }else{
      b.box(x,0,z,33,8+q*6,16,i%3?0xc7b291:0x985d42,'brick',t)
      b.ball(x*.76,-1,z*.76,10,3+q,7,0x4b6938)
    }
    if(!wet||i%3===0)b.tree(x*(wet?1:.75),z*(wet?1:.75),10+q*3)
  }
  // A low wall and wrought-iron panels leave the scenery visible.
  for(const s of sides)for(const end of [false,true]){
    const width=end?125:109
    b.with(end?0:s*62.4,0,end?s*54.4:0,end?0:half,()=>{
      b.solid(0,0,0,width,.92,.46,clay,'brick')
      b.block(0,.92,0,width,.95,.14)
      for(const y of [1.17,1.86])b.box(0,y,0,width,.072,.08,iron,'metal')
      const count=Math.round(width/5)
      for(let j=0;j<=count;j++){
        const k=(j/count-.5)*width
        b.box(k,0,0,.45,2.07,.54,stone,'stone')
        b.box(k,2.07,0,.56,.14,.67,ivory,'stone')
        if(j<count)for(let p=1;p<=4;p++)b.box(k+width/count*p/5,.9,0,.045,.99,.05,iron,'metal')
      }
    })
  }
}

function library(b,a){
  const {accent,bn,directory:n}=a
  b.box(0,.042,-31,42,.054,22,0xd6c8b1,'tile')
  b.room(0,.1,-31,42,4.36,22,4,.69)
  b.solid(0,0,-42,42,4.8,.72,ivory,'stone')
  for(const s of sides){
    b.solid(s*20.8,0,-31,.46,4.8,22,ivory,'stone')
    b.box(s*20.54,.91,-31,.13,2.85,19,0x364955,'glass')
    for(let j=0;j<7;j++)b.box(s*20.39,.91,-40+3*j,.27,2.85,.18,teak,'wood')
    for(const k of [6,20])column(b,s*k,-20.7,4.57,.37)
    // Shelves with broken runs, varied book spines and empty bays.
    for(let shelf=0;shelf<3;shelf++){
      const x=s*(7+shelf*4.7)
      b.solid(x,.08,-41,4.44,3,.62,teak,'wood')
      for(let j=0;j<6;j++){
        b.box(x,.19+j*.46,-40.51,4.37,.08,.57,teak,'wood')
        for(let p=0;p<11;p++){
          const t=(p*7+j*5+shelf*3+n)%17
          if(t===8||t===15)continue
          b.box(x+(p-5)*.38,.26+j*.46,-40.54,.36,.25+.14*(t%5)/4,.31,
            [0x692c24,ink,0xab7a3d,0x414830,0x524439][t%5])
        }
      }
    }
    for(const x of [7,15])for(const z of [-26.4,-34]){
      b.solid(s*x,.09,z,3.76,.75,1.48,teak,'wood')
      b.box(s*x,.84,z,3.9,.09,1.59,stone,'stone')
      for(const k of [-1,1]){
        bench(b,s*x,z+k*1.36)
        b.box(s*x+k*.91,.93,z,.72,.055,.53,ivory)
        b.box(s*x+k*.91,.986,z,.019,.012,.53,teak)
        b.box(s*x+k*.91,.94,z-.51,.37,.28,.14,accent)
      }
      b.box(s*x,3.97,z,3.5,.13,.48,warm,'light')
      for(const j of [-1,1])b.box(s*x+j*1.4,4.1,z,.04,.45,.04,iron,'metal')
    }
  }
  b.solid(0,.09,-36,6,1.03,1.2,teak,'wood')
  for(let j=-13;j<=13;j++)b.box(j*.21,.12,-35.36,.12,.89,.091,clay,'brick')
  b.box(0,1.12,-36,6.16,.09,1.34,stone,'stone')
  b.sign(0,.38,-35.28,3.55,.52,'পাঠাগার',accent,ivory)
  b.box(0,.2,-41.33,9.5,3.97,.38,accent,'metal')
  b.sign(0,1.94,-41.13,9.04,1.14,bn,accent,ivory)
  people(b,[[1.15,-37.38,0],[-2.79,-34.5,-2.8],[10,-24,1.1]])
}

function sculpture(b,x,z,accent,n){
  b.solid(x,.06,z,3.7,.66,3.7,stone,'stone')
  for(let i=0;i<7;i++){
    const t=i*.35+n*.71
    b.box(x,.72+i*.46,z,2.62-i*.18,.43,1.42,i%2?accent:gold,'metal',t)
  }
}

// The upper gallery and stair are one continuous walkable surface. Unlike
// a full solid podium it leaves the ground-floor library open underneath.
function gallery(b,a){
  const {subject,directory:n,style,name,accent}=a,x=a.gallery[0]
  b.box(0,4.43,-31,42,.37,22,ivory,'stone')
  b.floor(0,4.8,-31,42,22)
  b.stairs(x,0,-14.5,5.8,4.8,11,stone)
  for(const s of sides){
    const k=x+s*2.79
    b.beam(k,.92,-9,k,5.72,-20,.063,iron)
    for(let i=0;i<=8;i++)b.box(k,i*.6,-9-i*1.375,.083,.95,.083,iron,'metal')
    b.block(k,0,-14.5,.1,5.7,11)
    rail(b,s*20.7,4.8,-25.4,10.8,half)
    b.solid(s*13,4.8,-35.9,16,4.53,12.2,style==='brick'?clay:stone,style==='brick'?'brick':'stone')
    b.box(s*13,5.12,-29.74,13.2,3.71,.15,0x375766,'glass')
    for(let j=-4;j<=4;j++)b.box(s*13+j*1.67,5.05,-29.6,.13,3.86,.14,iron,'metal')
    b.box(s*13,8.86,-29.13,13.9,.22,1.8,ivory,'stone')
    b.sign(s*13,6.7,-29.53,5.8,.83,s===Math.sign(x)?subject:a.region.toUpperCase(),accent,ivory)
    for(const u of [6,20])columnAtDeck(b,s*u)
    b.box(s*11,9,-23,12,.14,.32,warm,'light')
  }
  const gap=3.16
  for(const [lo,hi] of [[-20.7,x-gap],[x+gap,20.7]])rail(b,(lo+hi)/2,4.8,-20.22,hi-lo)
  b.solid(0,4.8,-41.7,10,4.6,.6,teak,'wood')
  b.sign(0,6.4,-41.36,7.82,1.27,subject,accent,ivory)
  b.room(0,4.8,-35.5,10,4.51,12,3,.8)
  b.with(0,4.8,-35,0,()=>sculpture(b,0,0,accent,n))
  b.box(0,9.28,-31,43,.42,23,ivory,'stone')
  b.box(0,3,-19.68,22,1.68,.25,ink,'metal')
  b.sign(0,3.08,-19.53,21.8,1.52,'পাঠাগার   •   LIBRARY',accent,ivory)
  const h=2+n%4
  wing(b,0,-32.5,41,19,h,style,9.7)
  b.box(0,9.45,-20.47,36,2.38,.48,accent,'metal')
  b.sign(0,9.57,-20.2,35.61,2.12,name,accent,ivory)
  if(style==='brick'||style==='nsu')for(const k of [-12,0,12])b.arch(k,4.8,-20.95,12,4.92,.41,.83,clay)
  else for(let i=-10;i<=10;i++)b.box(i*1.98,11.87,-22.53,.23,h*3.6-1.71,1.8,ivory,'stone')
  people(b,[[3.1,-24.6,.42,4.8],[-3.7,-24.7,-.65,4.8]])
}
function columnAtDeck(b,x){b.with(x,4.8,-21,0,()=>column(b,0,0,4.54,.33))}

// Features at court level are visible from the approach, before the
// background comes into view on the upper landing.
function climateGarden(b,a,s){
  const {landscape:l,directory:n,accent}=a
  b.with(23*s,0,28,0,()=>{
    garden(b,0,0,20,31)
    if(l==='delta'||l==='coast'){
      b.solid(0,.13,0,17,.34,27,0x377589,'glass')
      for(const edge of sides){
        b.box(edge*8.47,.13,0,.34,.49,27,stone,'stone')
        b.box(0,.13,edge*13.5,17.24,.49,.34,stone,'stone')
      }
      for(let j=0;j<24;j++){
        const x=Math.cos(n+j*1.93)*6.62,z=Math.sin(j*4.23)*11.24
        b.cyl(x,.473,z,.48,.03,0x588752,.48,7,'grass')
        if(j%4===0)b.ball(x,.49,z,.24,.17,.24,0xffc3a9)
      }
      for(const t of sides){
        const x=s*9.3,z=t*12
        b.beam(x,0,z,x+1.65,11,z,.23,teak)
        for(let k=0;k<12;k++){
          const r=k*Math.PI/6,u=Math.sin(r),v=Math.cos(r)
          for(const h of sides)b.tri([x+1.65,11,z],[x+1.65+u*2+h*.63*v,12,z+v*2-h*.63*u],[x+1.65+u*4.2,9.78,z+v*4.2],k%2?0x3b6431:0x548745)
        }
      }
    }else if(l==='tea'){
      for(let j=-6;j<=6;j++){
        const z=j*2.11
        b.box(0,.14,z,16,.65,1.87,0x40562b,'grass')
        for(let i=-4;i<=4;i++)b.ball(i*1.78,.53,z,1.13,.55,1.01,i%2?0x3f6934:0x577832)
      }
      for(const t of sides)b.tree(1,t*6.7,12)
    }else if(l==='hills'){
      for(let j=0;j<4;j++){
        b.solid(s*(j*4-6),.14,0,4,.6+j*.74,26-j*1.3,clay,'brick')
        b.box(s*(j*4-6),.74+j*.74,0,4,.14,26-j*1.3,0x60863b,'grass')
        for(let i=-4;i<=4;i++)b.ball(s*(j*4-6),.84+j*.74,2.3*i,1.52,.68,1.32,i%2?0x3f6934:0x577832)
      }
      for(const t of sides)b.tree(s*6,t*6.7,15)
    }else if(l==='ochre'){
      for(let j=-2;j<=2;j++){
        const z=5.3*j
        b.arch(-s*6.7,.16,z,5.3,4.8,.56,1,clay,half)
        b.block(-s*6.7,0,z+2.48,.94,4.8,.65)
        b.tree(s*4.4,z,6.6+(j%3)*.52)
      }
      b.box(-s*6.7,4.94,0,1.28,.28,27,stone,'stone')
    }else if(l==='gallery'){
      for(let j=-1;j<=1;j++)sculpture(b,0,j*9,accent,n+j)
      b.box(0,5,0,12,.41,26,ivory,'stone')
      for(const t of sides)for(const q of sides)column(b,t*5,q*11,5,.38)
    }else{
      for(const t of sides){
        b.tree(s*5,t*8,9.4)
        for(let j=-4;j<=4;j++)b.box(s*(j-2.4),4.1,t*6,.25,.22,10,teak,'wood')
        for(const u of sides)b.solid(s*(u*4-2.4),0,t*10,.28,4.1,.28,iron,'metal')
      }
      for(const t of sides)b.box(s*(t*4-2.4),3.96,0,.37,.23,22,teak,'wood')
    }
  })
}

function grounds(b,a){
  const {directory:n,style,landscape:l,region,accent}=a
  const wingSide=n%2?-1:1
  for(const s of sides){
    const major=s===wingSide
    const levels=major?4+n%5:2+(n*7)%4
    const pos=major?-14:-31
    const depth=major?54:30
    wing(b,s*42,pos,25,depth,levels,major?style:l==='ochre'?'brick':'veranda')
    const edge=pos+depth*.5
    for(let k=0;k<=4;k++){
      const x=s*(31+k*5.5)
      column(b,x,edge+2.4,4,.33)
      if(k&&l==='ochre')b.arch(x-s*2.75,0,edge+2.4,5.5,4,.34,.56,clay)
    }
    b.box(s*42,4,edge+1.36,25.55,.26,3.46,ivory,'stone')
    b.sign(s*42,2.81,edge+3.11,9.8,1.16,major?a.subject:region.toUpperCase(),accent,ivory)
    climateGarden(b,a,s)
    for(const z of [19,26,33])bench(b,s*11,z,half)
    for(let i=0;i<5;i++)b.tree(s*58,-41+i*19,9+(i+n)%5)
    for(const z of [3,43]){
      const x=s*8.2
      b.cyl(x,.02,z,.14,4.4,iron,.14,8,'metal')
      b.cyl(x,4.42,z,.48,.19,warm,.48,8,'light')
      b.cyl(x,4.61,z,.59,.12,iron,.59,8,'metal')
    }
    if(!major){
      garden(b,s*43,9,24,37,3)
      b.box(s*43,.143,9,17,.1,27,0x365d69,'glass')
      for(const side of sides)b.block(s*43+side*5,0,9,7,.6,27)
      for(let i=-3;i<=3;i++)b.box(s*43,.253,9+i*3.6,3.1,.14,3.26,stone,'stone')
    }
    if(l==='tea'||l==='ochre'){
      for(let j=-3;j<=3;j++){
        b.box(s*45,.1,37+j*2.57,17,.74,1.75,0x5d7434,'grass')
        for(let i=-4;i<=4;i++)b.ball(s*45+i*1.83,.48,37+j*2.57,1.3,.61,1.12,i%2?0x4a6836:0x6c823e)
      }
    }else{
      garden(b,s*46,38,18,16,2)
      for(const k of [-1,1])bench(b,s*46,38+k*9)
    }
  }
  for(let k=-2;k<=2;k++)b.box(k*3.4,.043,20,.19,.013,66,0x7b6f62,'stone')
  sculpture(b,wingSide*17,1,accent,n)
  b.solid(-wingSide*21,.01,1,11,.86,2.72,clay,'brick')
  b.box(-wingSide*21,.87,1,11.5,.23,3.1,ivory,'stone')
  b.sign(-wingSide*21,.2,2.38,10.32,.58,a.bn,accent,ivory)
  for(const [x,k] of [[6,1],[-6,-1]]){
    b.solid(x,0,40,.27,2.68,.41,iron,'metal')
    b.box(x+k*1.91,1.08,40,4,1.6,.28,accent,'metal')
    b.sign(x+k*1.91,1.17,39.85,3.87,1.41,k>0?'ঢাকা\nR · RETURN':'পাসপোর্ট\nG · JOURNAL',accent,ivory,Math.PI)
  }
  people(b,[[4.5,23,-1],[-6.7,17,2],[6.2,6,-1.7],[-5.5,2,.7],[9,-11,1.9],[-5,-14,.17]])
}

function visit(b,a){
  backdrop(b,a)
  pave(b,a.w,a.d,a.landscape==='ochre'?0xc9ac88:stone)
  library(b,a)
  gallery(b,a)
  grounds(b,a)
}
