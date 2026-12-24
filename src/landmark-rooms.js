// Original interior sets, dimensioned for walking and a shoulder camera.
// All fixtures and fittings use the existing shared instance batches.
const pi=Math.PI,sides=[-1,1],ivory=0xf3e0ba,wood=0x76422b,walnut=0x482d21,
  tile=0xceba9d,iron=0x354144,brass=0xce9f4e,lamp=0xffe7ab,teal=0x155d54,
  slate=0x2a3938,brick=0xa64933,rose=0xcc6275,paper=0xece6d2

function pendant(b,x,y,z,drop=1){
  b.cyl(x,y-drop,z,.018,drop,iron,.018,8)
  b.cyl(x,y-drop-.19,z,.24,.2,teal,.084,12,'metal')
  b.cyl(x,y-drop-.213,z,.215,.03,lamp,.215,12,'light')
}
function rail(b,x,y,z,len,yaw){
  b.with(x,y,z,yaw,()=>{
    b.solid(0,0,0,len,.18,.22,walnut,'wood')
    b.block(0,0,0,len,1,.19)
    b.box(0,1,0,len,.12,.2,wood,'wood')
    for(let n=Math.ceil(len/.34),i=0;i<=n;i++){
      const a=len*(i/n-.5)
      b.cyl(a,.18,0,.042,.82,walnut,.042,8,'wood')
      b.box(a,.72,0,.12,.097,.12,brass,'metal')
    }
  })
}
export function lectureHall(b){
  b.room(0,.51,-31.1,27.8,11.75,26.7,6,.87)
  b.box(0,0,-31.1,28,.51,27,0xaf855e,'wood')
  b.floor(0,.51,-31.1,28,27)
  b.solid(0,.51,-44.39,28,11.69,.42,brick,'brick')
  b.solid(0,5.45,-17.82,28,6.75,.44,brick,'brick')
  b.box(0,11.89,-31.1,28,.31,27,0xd4bda3)
  b.solid(0,.51,-17.82,28,.01,.48,brick)
  for(const s of sides){
    b.solid(s*13.83,.51,-31.1,.34,11.69,27,brick,'brick')
    b.solid(s*8.21,.51,-17.82,11.58,4.94,.44,brick,'brick')
    b.solid(s*2.29,.51,-18.94,.19,3.79,2.06,walnut,'wood')
    for(const z of [-19.57,-18.72])b.box(s*2.18,1.05,z,.07,2.77,.69,wood,'wood')
    b.cyl(s*2.09,1.54,-19.57,.043,.45,brass,.043,8,'metal')
    for(const x of [3.9,8.9])b.box(s*x,.518,-30.9,.08,.008,25,walnut,'wood')
    // Each staircase opens toward the rear viewing gallery.
    b.stairs(s*11.44,.51,-29.15,2.83,5.22,10.7,tile,pi)
    b.solid(s*11.44,.51,-26.8,2.78,1.92,5.8,wood,'wood')
    for(const j of sides){
      const x=s*11.44+j*1.37
      b.beam(x,1.44,-34.5,x,6.66,-23.8,.06,brass)
      for(let i=0;i<=10;i++)b.cyl(x,.51+i*.522,-34.5+i*1.07,.043,.96,walnut,.043,8)
    }
    rail(b,s*5.01,5.73,-23.78,9.99,0)
    for(let i=0;i<5;i++){
      const z=-20.63-i*4.88
      b.box(s*13.61,1.1,z,.13,9.81,3.26,0xf0c79d)
      b.box(s*13.51,1.5,z,.13,8.86,2.91,0x334b51,'glass')
      for(let j=-2;j<=2;j++)b.box(s*13.38,1.46,z+j*.49,.16,8.96,.06,wood,'wood')
      for(let j=0;j<8;j++)b.box(s*13.35,1.44+j*1.27,z,.16,.08,3.11,wood,'wood')
      b.box(s*13.18,.51,z-2.44,.72,11.52,.54,0xcd9b6b,'stone')
      for(const y of [.55,5.65,10.22])b.box(s*13.04,y,z-2.44,.99,.35,.86,ivory,'stone')
      // The continuous tie beam and diagonal timber braces catch light
      // from the tall windows as you move along the upper railing.
      b.box(s*6.74,10.49,z,13.55,.37,.35,walnut,'wood')
      b.beam(s*13.08,8.12,z,s*9.16,10.59,z,.158,walnut)
      b.beam(s*12.87,10.69,z,0,11.86,z,.14,wood)
      pendant(b,s*6,10.48,z,2.48)
    }
    for(let i=0;i<9;i++){
      const upper=i>=7,y=upper?5.73:.51,z=upper?-22.48+(i-7)*1.98:-23.07-(i*2.15)
      const x=s*5.26
      b.solid(x,y+.73,z,6.43,.115,.59,wood,'wood')
      b.box(x,y+.41,z+.69,6.43,.091,.44,0x9f6540,'wood')
      b.box(x,y+.63,z+.92,6.36,.32,.098,wood,'wood')
      for(const dx of [-2.96,0,2.96]){
        b.box(x+dx,y,z+.34,.09,.09,1.22,iron,'metal')
        b.box(x+dx,y,z,.092,.77,.32,iron,'metal')
        b.box(x+dx,y,z+.88,.068,.85,.085,iron,'metal')
      }
      if((i+s)%3)b.box(x+s*(i%3-1),y+.846,z,.49,.05,.36,paper,'plain',i*.8)
    }
    for(const y of [.56,1,1.93,5.37,9.85,11.65])b.box(s*13.3,y,-31,.51,.145,26.48,walnut,'wood')
    b.box(s*7.43,.51,-44.1,8.4,10.87,.16,0xe3caac)
    b.arch(s*7.45,.52,-43.83,7.19,10.38,.42,.45,ivory)
    b.box(s*7.43,.52,-43.91,4.28,5.98,.27,0x65332c,'wood')
    b.box(s*7.43,6.62,-43.91,3.76,1.29,.24,0x324248,'glass')
  }
  b.solid(0,5.39,-20.8,27.35,.34,6.0,wood,'wood')
  b.floor(0,5.73,-20.8,27.35,6)
  b.arch(0,.51,-17.48,5.67,5.1,.46,.58,ivory)
  b.box(0,4.23,-17.82,5.21,1.24,.44,brick,'brick')
  b.sign(0,4.35,-17.45,4.11,.55,'বিজ্ঞান অনুষদ   •   বক্তৃতা কক্ষ',teal,ivory)
  b.box(0,.51,-41.59,15.84,.31,5.07,walnut,'wood')
  b.floor(0,.82,-41.59,15.84,5.07)
  b.solid(0,.82,-40.76,1.32,1.13,.81,wood,'wood')
  b.box(0,1.94,-40.76,1.51,.092,.99,walnut,'wood')
  b.sign(0,1.21,-40.34,.8,.38,'DU',teal,ivory)
  b.box(0,2.31,-43.73,9.81,3.89,.26,wood,'wood')
  b.box(0,2.48,-43.57,9.43,3.52,.12,slate,'plain')
  b.sign(0,4.62,-43.48,8.81,.83,'ঢাকা বিশ্ববিদ্যালয়  •  পদার্থবিজ্ঞান বিভাগ',slate,ivory)
  b.sign(0,3.09,-43.48,7.33,.97,'F = ma      W = F · d      E = ½mv²',slate,paper)
  b.cyl(0,6.93,-43.67,1.59,.14,brass,1.59,12,'metal')
  for(let i=0;i<6;i++)pendant(b,0,11.68,-20.73-i*4.3,3.58)
  b.person(1.39,-41.27,0,.82)
  b.person(-6.1,-21.5,pi,5.73)
}

export function cafeteria(b){
  b.room(0,0,-1.3,37,3.87,11.5,4,.61)
  b.box(0,.02,-1.3,37,.033,11.5,0xc8bea4,'tile')
  b.solid(0,0,-6.94,37,4,.22,0x9a543c,'brick')
  b.box(0,3.69,-1.3,37,.15,11.5,0xdfddc9)
  for(const s of sides){
    b.solid(s*18.35,0,-1.3,.3,3.76,11.5,0x9f5442,'brick')
    b.solid(s*10.06,0,4.31,16.87,1.04,.27,0x974e38,'brick')
    b.box(s*10.06,1.01,4.31,16.96,.084,.38,ivory)
    for(let i=0;i<4;i++){
      const x=s*(4+i*4)
      b.box(x-1.9,1,4.28,.097,2.72,.12,iron,'metal')
      for(let j=0;j<4;j++)b.box(x,2.89+j*.19,4.3,4,.075,.14,teal,'metal')
      for(const z of [-3.34,1.31]){
        if(i===0&&z<0)continue
        b.solid(x,.72,z,2.53,.095,1.04,0xd2c7a7,'stone')
        for(const t of sides){
          b.box(x,0.43,z+t*.91,2.48,.098,.36,teal,'wood')
          b.block(x,0,z+t*.91,2.48,.5,.36)
          b.box(x+t*.92,0,z,.11,.75,.56,iron,'metal')
          for(const v of sides)b.box(x+t*.96,0,z+v*.91,.125,.44,.19,iron,'metal')
          b.cyl(x+t*.61,.82,z,.062,.137,0xe4af67,.084,8)
        }
        b.cyl(x,.82,z,.197,.021,paper,.197,12)
        pendant(b,x,3.65,z,.7)
      }
    }
  }
  b.solid(0,.05,-3.55,9.31,1.03,1.12,teal,'tile')
  b.box(0,1.07,-3.55,9.53,.098,1.23,paper,'stone')
  b.box(0,.07,-6.61,9.89,1.04,.51,iron,'metal')
  for(const [i,text] of ['চা  ১০  •  কফি  ২৫','খিচুড়ি  ৪০','সিঙ্গারা  ১০  •  সমুচা  ১০'].entries()){
    const x=(i-1)*3.14
    b.sign(x,1.86,-6.74,3.03,.86,text,slate,lamp)
    b.cyl(x,1.17,-3.69,.36,.29,0xadb4b2,.36,12,'metal')
    b.cyl(x,1.46,-3.69,.385,.047,paper,.385,12,'metal')
    b.ball(x,1.51,-3.69,.065,.041,.065,iron)
    b.box(x,3.51,-3.54,2.47,.134,.32,ivory,'light')
  }
  for(let i=0;i<6;i++)b.cyl(.76+i*.179,1.17,-3.29,.069,.138,ivory,.069,8)
  b.person(.86,-5.04)
  b.person(-7.53,-1.02,1.31)
  b.person(10,2.88,-1.44)
}

function stocks(b,x,z,n,medicine){
  const colors=medicine?[0xc3e7dc,0x34599d,0x318373,0xa75163,0x4194b7]:[0x964235,0xbb6a3a,0x6f6a4a,0x9a6c48,0xbb8736]
  for(let i=0;i<n;i++){
    const dz=z+2.76*(i-(n-1)*.5),edge=medicine?iron:walnut
    b.solid(x,0,dz,.48,3.18,2.69,edge,medicine?'metal':'wood')
    for(let k=0;k<5;k++){
      const y=.26+k*.55
      b.box(x-.32,y,dz,.62,.056,2.72,medicine?paper:wood,'wood')
      for(let j=0;j<6;j++){
        const t=(i+2*k+j*3+j*k)%5,px=x-.415,pz=dz+(j-2.5)*.431
        const h=.361-.036*((j*7+i+k*4)%4)
        if(medicine){
          b.box(px,y+.056,pz,.294,h,.39,paper)
          b.box(px-.15,y+.089,pz,.014,.115,.389,colors[t])
          b.box(px-.15,y+.21,pz,.017,.031,.24,iron)
        }else{
          b.cyl(px,y+.056,pz,.17,h,colors[t],.17,8)
          b.cyl(px,y+.056+h,pz,.183,.046,brass,.183,8,'metal')
          b.box(px-.16,y+.14,pz,.02,.11,.16,ivory)
        }
      }
    }
    for(const s of sides)b.box(x-.383,0,dz+1.34*s,.56,3.17,.051,edge)
  }
}

export function pharmacy(b){
  b.room(0,.1,2.26,24,4.12,15.51,4,.06)
  b.room(18.5,.1,2.26,13,4.12,15.51,4,.05)
  b.solid(18.5,4.21,2.25,13,11.39,15.5,0xe1d9c3)
  b.box(18.5,.045,2.25,13,.075,15.5,0xbfc8bc,'tile')
  b.solid(18.5,0,9.81,13,4.23,.38,paper)
  for(const z of [-2.56,7.18])b.solid(12,0,z,.57,4.21,5.88,0xc8d7d1,'tile')
  b.solid(12,3.05,2.26,.57,1.16,4.35,0xc8d7d1,'tile')
  b.box(12,.107,2.26,1.1,.016,3.87,teal,'tile')
  b.sign(11.67,3.21,2.26,3.91,.69,'ঔষধ বিতরণ  •  Pharmacy',teal,paper,-pi/2)
  b.sign(12.33,3.21,2.26,3.91,.69,'জরুরি বিভাগ  •  Emergency',teal,paper,pi/2)
  for(const z of [-5.29,9.53]){
    b.box(18.57,0,z,12.91,1.33,.19,0x71a9a3,'tile')
    b.box(18.57,1.32,z,12.91,.14,.26,teal,'metal')
    for(const x of [14.3,18.38,22.46]){
      b.box(x,1.87,z,3.42,1.81,.24,0x475c66,'glass')
      b.box(x,1.82,z,3.64,.103,.46,paper)
    }
  }
  b.solid(17.56,.113,2,1.12,1.01,9.57,teal,'tile')
  b.box(17.56,1.124,2,1.29,.137,9.72,paper,'stone')
  for(const s of sides){
    b.box(17.56,.11,2+s*4.76,1.1,2.62,.17,iron,'metal')
    for(let i=0;i<4;i++)b.cyl(17.24,1.265,2+s*(3.4+i*.28),.114,.209,paper,.114,8)
  }
  b.box(17.57,2.72,2,.77,.81,9.76,teal)
  for(let i=0;i<3;i++){
    const z=-1.24+3.24*i
    b.box(17.86,1.251,z,.23,.39,.24,iron,'metal')
    b.box(17.86,1.41,z,.104,.431,.713,iron)
    b.box(17.855,1.25,z+1.27,.069,1.56,.079,iron)
    b.box(17.31,1.27,z-.43,.38,.08,.44,paper)
    b.sign(17.17,2.79,z,3.14,.55,['টোকেন  •  Token','ঔষধ  •  Pharmacy','তথ্য  •  Help'][i],teal,paper,-pi/2)
    for(const x of [14.5,18.5,22.5])b.box(x,4.08,z,.53,.13,2.52,0xdaf4fd,'light')
  }
  stocks(b,24.74,2,5,true)
  b.person(19.12,1.59,-pi/2)
  b.person(19.48,-1.45,-1.92)
  b.person(15.2,5.23,pi/2)
  // The coloured strip runs from emergency reception into the dispensary.
  b.box(8,.121,2,11.1,.003,.24,teal)
  b.box(2.46,.121,6,.24,.003,8.21,teal)
  b.sign(3.5,2.13,-5.35,2.62,.49,'ঔষধ বিতরণ  →',teal,paper)
  for(const x of [-3.22,-1.33,.6,2.48]){
    b.box(x,1.28,-2.74,.65,.45,.096,iron)
    b.box(x,1.28,-2.64,.19,.28,.13,iron)
    b.box(x-.63,1.28,-2.51,.4,.083,.48,paper)
  }
  b.person(-1.78,-3.94,.3)
}
export function spiceHall(b){
  b.room(15,0,-6.9,15.2,4.62,34,4,.94)
  b.box(15,.08,-6.9,15.2,.035,34,0xa77d60,'stone')
  b.solid(15,0,-23.69,15.19,4.62,.42,brick,'brick')
  b.solid(15,0,9.9,15.19,4.62,.4,0xc6a387,'brick')
  b.solid(22.42,0,-6.9,.36,4.62,34,brick,'brick')
  b.solid(7.57,0,-11.4,.34,4.62,25,0xc6a387,'brick')
  b.solid(7.57,0,7.65,.34,4.62,4.9,0xc6a387,'brick')
  b.solid(7.57,3.22,3.15,.34,1.4,4.16,0xc6a387,'brick')
  b.sign(7.34,3.39,3.14,4,.78,'পুরান ঢাকা  •  মসলাঘর',teal,ivory,-pi/2)
  b.sign(9.14,2.28,10.14,3.18,.67,'মসলাঘর  ←',teal,ivory)
  for(let j=0;j<15;j++)b.box(7.56,3.45+j*.077,3.16,.44,.039,4.1,iron,'metal')
  for(let i=0;i<7;i++){
    const z=6.2-i*4.5
    b.box(15,4.21,z,14.78,.4,.23,walnut,'wood')
    b.box(8.07,3.97,z,.18,.23,32/7,iron,'metal')
    for(const x of [11,15,19])pendant(b,x,4.2,z,.97)
  }
  stocks(b,21.9,-3,3,false)
  const spices=[0xdb7c1d,0x943123,0xbba66a,0x7b4a36,0x828349]
  for(let j=0;j<3;j++){
    const z=-3+5.83*(j===0?0:j===1?1:-1)
    b.solid(16.81,.12,z,1.34,.83,5.41,wood,'wood')
    for(let n=0;n<5;n++){
      const x=16.49,dz=z+1.02*(n-2),c=spices[(n+j*2)%5]
      b.cyl(x,.96,dz,.37,.4,0xc6a17b,.4,12)
      b.cyl(x,1.32,dz,.418,.097,ivory,.418,12)
      b.cyl(x,1.41,dz,.368,.19,c,.067,12)
      b.cyl(x,.98,dz,.39,.055,teal,.39,12)
      b.box(x-.44,1.07,dz,.031,.18,.35,paper)
      if(!j)b.sign(x-.46,1.1,dz,.34,.113,['হলুদ','মরিচ','ধনে','জিরা','এলাচ'][n],paper,walnut,-pi/2)
    }
    const label=['মসলাঘর  •  চকবাজার','শুকনো ফল','পাইকারি বাজার'][j]
    b.box(17,2.82,z,.23,.81,5.23,walnut,'wood')
    b.sign(16.87,2.87,z,5.06,.69,label,walnut,ivory,-pi/2)
    for(const s of sides)b.cyl(17,3.62,z+s*2.28,.025,1,iron,.025,8)
    b.person(18.47,z,-pi/2)
  }
  for(let j=0;j<6;j++){
    const x=10.16+(j%3)*4.71,z=-20.98+Math.floor(j/3)*4.63
    for(let k=0;k<2+j%3;k++){
      const yaw=.061*Math.sin(k*7+j)
      b.solid(x,.12+k*.73,z,2.54,.72,1.88,0x956346,'wood',yaw)
      for(const y of [.27,.69])b.box(x,y+k*.73,z,2.57,.075,1.92,iron,'metal',yaw)
    }
  }
}

function folio(b,x,y,z,a){
  b.with(x,y,z,a,()=>{
    b.box(0,0,0,.83,.045,.66,teal,'wood')
    for(const s of sides){
      b.box(s*.195,.045,0,.38,.064,.61,0xe5c68f)
      b.box(s*.195,.109,0,.368,.006,.6,ivory)
      for(let j=0;j<9;j++){
        const w=.26+.046*Math.sin(j*1.8+x)
        b.box(s*.195+.14-w*.5,.115,-.21+j*.054,w,.004,.014,j===0?rose:walnut)
      }
      b.box(s*.35,.116,0,.007,.004,.53,brass)
    }
    b.box(0,.11,0,.023,.017,.626,0x892b28)
  })
}
function rug(b,x,y,z,w,d){
  b.box(x,y,z,w,.012,d,0x752926,'plain')
  for(const v of [.05,.11,.23,.34]){
    for(const s of sides){
      const col=v===.23?teal:brass,r=v===.23?.15:.025
      b.box(x,y+.012,z+s*(d*.5-v),w-v*2,.005,r,col)
      b.box(x+s*(w*.5-v),y+.012,z,r,.005,d-v*2,col)
    }
  }
  for(let j=-1;j<=1;j++){
    for(const i of [0,1])b.box(x,y+.018+i*.003,z+j*d*.297,.77-i*.17,.003,.77-i*.17,i?teal:brass,'plain',pi/4)
    b.cyl(x,y+.024,z+j*d*.297,.26,.005,0xe7b895,.26,8)
  }
}
export function archive(b){
  b.room(0,.08,4.5,19,4.72,13.55,4,.79)
  b.room(0,5.05,4.5,19,4.67,13.55,4,.71)
  b.room(0,.08,-7,18,10,10,4,.6)
  b.solid(0,.08,-1.14,2.44,.89,1.16,walnut,'wood')
  b.box(0,.97,-1.14,2.62,.075,1.23,0xa56439,'wood')
  for(const s of sides){
    folio(b,s*.57,1.045,-1.14,s*.08)
    b.cyl(s*1.21,1.042,-1.58,.032,.87,brass,.032,8,'metal')
    b.box(s*2.98,0,-1.9,.27,4.73,.49,walnut,'wood')
  }
  b.box(0,1.87,-1.58,2.54,.21,.18,walnut,'wood')
  b.box(0,1.858,-1.58,2.36,.017,.086,ivory,'light')
  b.sign(0,.38,-.55,1.94,.43,'পাণ্ডুলিপি সংগ্রহ',walnut,ivory)
  b.sign(0,3.41,-1.83,5.77,.78,'পাঠকক্ষ  •  দোতলায় সংগ্রহশালা  ↗',teal,ivory)
  b.solid(0,0,-11.87,18,14.1,.26,0xe1dcd1)
  b.solid(0,4.74,4.5,19.15,.31,13.55,0xd0be9e,'stone')
  b.floor(0,5.05,4.5,19.15,13.55)
  b.solid(0,9.74,4.5,20,4.35,13.6,paper)
  b.solid(0,9.74,-7,18,4.36,10,0xe1dcd1)
  b.solid(0,5.05,11.04,18.9,4.76,.38,paper)
  b.box(0,.08,-7,18,.026,10,0xc7b69c,'tile')
  b.solid(0,4.74,-10.52,18,.31,2.42,wood,'wood')
  b.floor(0,5.05,-10.52,18,2.42)
  b.solid(0,4.74,-5.78,2.43,.31,7.1,wood,'wood')
  b.floor(0,5.05,-5.78,2.43,7.1)
  b.sign(0,6.36,-11.71,5.82,1.29,'পাণ্ডুলিপি ও দুর্লভ গ্রন্থ  •  দোতলা',teal,paper)
  for(const s of sides){
    b.solid(s*9.4,5.05,4.5,.3,4.8,13.55,ivory)
    b.solid(s*5.96,0,-5.76,5.98,9.74,7.1,paper)
    b.solid(s*8.84,0,-7,.32,9.74,10,paper)
    b.stairs(s*2.09,0,-5.5,1.7,5.05,7.6,tile)
    b.beam(s*1.36,.87,-1.7,s*1.36,5.92,-9.3,.055,brass)
    for(let i=0;i<=9;i++)b.cyl(s*1.36,i*5.05/9,-1.7-i*7.6/9,.025,.87,wood,.025,8)
    rail(b,s*1.16,5.05,-5.81,6.92,pi/2)
    for(let i=0;i<3;i++){
      const z=4.42*i-.25
      b.solid(s*4.76,5.05,z,4.49,.96,1.29,walnut,'wood')
      for(let j=-1;j<=1;j++)folio(b,s*4.76+1.3*j,6.01,z,.16*j)
      b.box(s*4.76,6.02,z-.59,4.43,.05,.09,brass,'metal')
      b.box(s*4.76,6.02,z+.59,4.43,.05,.09,brass,'metal')
      b.sign(s*4.76,5.37,z+.655,2.35,.36,['ইতিহাস','সাহিত্য','ভাষাতত্ত্ব'][i],walnut,ivory)
      pendant(b,s*4.76,9.7,z,1.52)
      b.box(s*9.21,6.03,z,.16,2.78,2.72,0x44595b,'glass')
    }
  }
  rug(b,0,5.05,4.31,3.44,11.61)
  b.person(-3.24,6.67,pi,5.05)
}

function chandelier(b,x,y,z){
  b.cyl(x,y-1.52,z,.045,1.52,brass,.045,8,'metal')
  b.ball(x,y-1.97,z,.255,.27,.255,brass)
  for(let i=0;i<8;i++){
    const a=i*pi/4,u=x+1.21*Math.cos(a),v=z+1.21*Math.sin(a)
    b.beam(x,y-1.77,z,u,y-1.49,v,.045,brass)
    b.cyl(u,y-1.48,v,.18,.31,lamp,.18,8,'light')
    b.cyl(u,y-1.78,v,.029,.29,ivory,.029,8)
  }
}
function teaService(b){
  b.cyl(0,.01,0,.53,.046,brass,.53,12,'metal')
  b.ball(0,.051,0,.236,.224,.236,ivory)
  b.cyl(0,.464,0,.131,.071,brass,.131,8)
  b.beam(.161,.21,0,.42,.48,0,.058,ivory)
  for(let i=0;i<6;i++){
    const a=i*pi/3,x=.37*Math.cos(a),z=.37*Math.sin(a)
    b.cyl(x,.06,z,.117,.018,ivory,.117,8)
    b.cyl(x,.077,z,.064,.124,ivory,.087,8)
    b.cyl(x,.201,z,.088,.016,brass,.088,8)
  }
}

export function palaceGallery(b){
  b.room(0,5.79,-12,15.64,5.48,20,5,.99)
  b.solid(0,0,-12,15.84,5.79,20,0xe9889b)
  b.floor(0,5.79,-12,15.84,20)
  b.solid(0,11.24,-12,15.84,.11,20,ivory)
  b.solid(0,5.79,-21.81,15.84,5.55,.38,0xd59b89)
  b.arch(0,5.79,-1.93,6.61,5.41,.51,.48,0xe9889b)
  rug(b,0,5.791,-12,4.28,18)
  for(const s of sides){
    b.solid(s*23.36,0,-12,31.08,11.32,20,0xe9889b)
    b.solid(s*5.54,5.79,-2.17,5.23,5.49,.36,rose)
    b.box(s*7.74,5.79,-12,.31,5.44,19.48,0xd99c89)
    for(const y of [5.86,6.89,10.91])b.box(s*7.5,y,-12,.31,.21,19.48,ivory)
    for(let i=0;i<4;i++){
      const z=-4.65-i*4.72
      b.cyl(s*7.18,5.8,z,.261,5.39,ivory,.261,12,'stone')
      for(const y of [5.84,6.16,10.38,10.75])b.cyl(s*7.18,y,z,.397,.218,brass,.397,12,'metal')
      b.box(s*7.54,7.13,z-2.31,.2,3.13,2.19,walnut,'wood')
      b.box(s*7.37,7.26,z-2.31,.18,2.87,1.97,0x2e5855,'glass')
      b.solid(s*4.77,5.79,z,2.44,1.05,1.44,walnut,'wood')
      b.box(s*4.77,6.84,z,2.6,.085,1.55,brass,'metal')
      b.box(s*4.77,6.932,z,2.48,.039,1.42,0x702738,'plain')
      b.sign(s*4.77,6.16,z+.74,1.88,.38,i%2?'চায়ের সরঞ্জাম':'পাণ্ডুলিপি',walnut,ivory)
      if(i%2)b.with(s*4.77,6.971,z,0,()=>teaService(b))
      else for(const j of sides)folio(b,s*4.77+.57*j,6.971,z,.09*j)
    }
    b.box(s*7.19,10.85,-12,1.05,.26,19.01,ivory)
  }
  for(const z of [-6,-12,-18])chandelier(b,0,11.23,z)
  b.sign(0,8.26,-21.58,5.57,1.17,'আহসান মঞ্জিল  •  সংগ্রহশালা',0x71283b,ivory)
  // A brass scale model of the palace, framed by the two balconies.
  b.solid(0,5.8,-11.45,4.36,.99,1.85,walnut,'wood')
  b.box(0,6.793,-11.45,4.5,.093,1.95,brass,'metal')
  b.sign(0,6.06,-10.51,2.89,.47,'আহসান মঞ্জিল',walnut,ivory)
  b.box(0,6.89,-11.45,3.94,.47,.79,0xe8a59e)
  for(const s of sides){
    b.box(s*1.73,6.89,-11.45,.48,.55,1.21,rose)
    for(let j=0;j<5;j++)b.box(s*(.4+.23*j),7.04,-11.045,.126,.261,.049,walnut)
  }
  b.cyl(0,7.24,-11.45,.32,.25,rose,.32,8)
  b.ball(0,7.43,-11.45,.3,.18,.3,0xf3b6ab)
  for(let i=0;i<7;i++)b.box(0,6.89+i*.035,-10.76-i*.049,.64,.037,.072,ivory)
  b.person(3.16,-13.2,1.77,5.79)
}
