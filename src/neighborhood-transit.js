import {ink,green,red,white,brass,cream,tile,glass,steel,wood,lamp,brick,sides,paving,bench,shop,cab,portal} from './neighborhood-kit.js'

function desk(b,x,z,name,accent=green){
  b.with(x,0,z,0,()=>{
    b.solid(0,0,0,6,1.1,1.08,accent,'tile')
    b.box(0,1.1,0,6.14,.08,1.21,white,'stone')
    for(const s of [-1,0,1]){
      b.box(1.9*s,1.18,-.2,.7,.46,.08,steel,'darkglass')
      b.box(1.9*s,1.19,.39,.5,.08,.24,cream)
    }
    for(const s of sides)b.solid(s*2.98,0,0,.11,3.25,.83,steel,'metal')
    b.box(0,2.65,0,6.14,.7,.3,accent)
    b.sign(0,2.7,.166,6,.6,name,accent,white)
    b.person(1.8,-1.06,Math.PI)
  })
}

// Kamalapur's repeated concrete shells are curved in two directions.
// Each patch has a column at its crown and a curved perimeter fascia.
function shell(b,x,z,r){
  const n=b.distant?4:10
  const point=(i,j)=>{
    const u=i*2/n-1,v=j*2/n-1
    return [x+u*r,13.85-2.05*(u*u+v*v),z+v*r]
  }
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const a=point(i,j),c=point(i+1,j+1)
    b.tri(a,point(i,j+1),c,white)
    b.tri(a,c,point(i+1,j),white)
    if(j===0||j===n-1){
      const v=j?j+1:0,p=point(i,v),q=point(i+1,v)
      b.beam(...p,...q,.162,cream)
    }
  }
  b.cyl(x,0,z,.31,10.68,white,.59)
  b.cyl(x,10.68,z,.59,2.94,white,1.84)
  b.block(x,0,z,.7,10,.7)
  b.cyl(x,4.68,z,.46,.12,lamp,.46,12,'light')
}
function express(b){
  b.moving('express',()=>{
    for(let i=-1;i<=1;i++)b.with(i*14,0,-31.6,0,()=>{
      b.box(0,.42,0,13.87,3.12,3.36,green,'metal')
      b.box(0,3.53,0,13.91,.24,3.49,white,'metal')
      b.box(0,1.18,0,13.88,.52,3.42,white)
      b.box(0,1.43,0,13.91,.29,3.43,red)
      b.box(0,.18,0,11.8,.4,2.9,ink,'metal')
      for(const s of sides){
        b.box(5.97*s,.82,1.72,1.15,2.46,.12,cream)
        b.box(5.97*s,2.1,1.79,.89,.78,.08,ink,'darkglass')
        b.box(s*4.7,.13,1.49,2.58,.56,.2,steel)
      }
      for(let k=-4;k<=4;k++){
        b.box(k*1.13,1.93,1.74,1.05,1.06,.07,steel,'metal')
        b.box(k*1.13,2,1.79,.96,.91,.07,0x325160,'darkglass')
        if(k%3)b.box(k*1.13,2.71,1.84,.82,.045,.04,lamp,'light')
      }
    })
  })
}
export function station(b,a){
  paving(b,a)
  b.box(0,-.058,2,103,.07,53,cream,'tile')
  for(let i=-2.5;i<3;i++)for(let j=-1.5;j<2;j++)shell(b,i*14,j*14,7)
  b.room(0,0,0,84,10,55,7,.53)
  for(const s of sides){
    b.solid(22*s,0,23,26,6,.68,brick,'brick')
    b.box(22*s,3,23.36,25,.62,.14,cream)
    for(let i=0;i<15;i++)b.box(s*(10+i*1.68),.34,23.4,.28,5.43,.55,0xcc8056,'brick')
    b.box(0,7.08,s*24,72,.33,4.82,tile,'stone')
    b.box(0,6.84,s*26.43,72,.56,.2,red)
    for(let i=0;i<4;i++){
      bench(b,s*(12+5*i),-13.2)
      bench(b,s*(12+5*i),-15,Math.PI)
      b.person(s*(12+5*i),-17.2,Math.PI)
    }
    shop(b,s*36,7,0,-s*Math.PI/2,'চা ও পানি',green)
    desk(b,s*13,11,s===1?'টিকিট  /  COX’S BAZAR':'তথ্য  /  INFORMATION',s===1?green:ink)
    b.person(s*14.7,13.92,.13)
    b.person(s*3,7.27,1.2)
    b.tree(s*39,33,8.5)
  }
  b.sign(0,5.52,26.58,12.8,1.23,'ঢাকা  /  DHAKA',red,white)
  b.box(0,5.44,26.46,13.03,1.39,.19,red)
  b.sign(0,3.94,22,12.1,1.06,'কমলাপুর রেলওয়ে স্টেশন',green,white)
  b.box(0,3.9,21.88,12.3,1.19,.19,green)
  b.sign(0,3.55,4,9.34,1.39,'প্ল্যাটফর্ম  ১     ↑\nCOX’S BAZAR   •   EVERY HOUR',ink,cream)
  b.box(0,3.48,3.92,9.52,1.54,.14,ink)
  for(const s of sides)b.box(4.25*s,5,4,.062,7,.062,steel)
  b.box(0,.018,-26.19,104,.01,.36,0xf2c33b,'tile')
  b.block(0,0,-33.22,105,4,11.68)
  b.box(0,.018,-31.6,104,.04,7.4,0x484440,'stone')
  for(const s of sides)b.box(0,.076,-31.6+s*.8,104,.09,.11,steel,'metal')
  for(let i=-50;i<=50;i++)b.box(i,.058,-31.6,.19,.055,2.89,wood,'wood')
  express(b)
}

function airliner(b){
  // Small regional aircraft visible through the landside observation windows.
  b.with(10,0,-34,0,()=>{
    b.box(0,1.43,0,22,3.58,3.54,white,'metal')
    b.ball(11.3,1.43,0,3.9,1.79,1.78,white)
    b.ball(-11,1.58,0,4,1.66,1.74,white)
    b.box(0,2.33,1.8,22,.42,.037,green)
    b.tri([-13,4.45,0],[-14.8,9.5,0],[-7,4.5,0],red)
    for(const s of sides){
      b.tri([2,2.41,0],[-6,2.9,14*s],[-4,2.41,0],white)
      b.ball(-2,1.16,5*s,2.02,.73,.78,steel)
    }
    for(let i=-10;i<=10;i++)b.box(i*.92,3.3,1.8,.32,.48,.052,ink)
    for(let i=-1;i<=1;i++)b.ball(9*i,0,.1,.58,.77,.58,ink)
  })
}

export function airport(b,a){
  paving(b,a)
  const end=a.local&&a.road?a.local(a.road.x,a.road.z)[1]:86
  // Link the terminal to the nearest public street on the real road graph.
  // The OSM street subset deliberately omits the restricted airside roads.
  b.box(0,-.055,(end+29)/2,9,.045,end-29,0x454546,'stone')
  for(let j=36;j<end-4;j+=9)b.box(0,.008,j,.102,.015,4,white)
  for(const s of sides){
    for(let i=42;i<end-5;i+=27){
      b.box(s*4.36,0,i,.12,5.74,.12,steel,'metal')
      b.box(s*3.89,5.68,i,1.19,.09,.3,lamp,'light')
    }
    b.solid(s*29.5,0,9.6,50.4,8.7,.4,0x749ea7,'glass')
    b.solid(s*54.51,0,-6,.41,8.6,31.4,white,'tile')
    b.sign(s*19,5.66,10.03,18,1.31,s<0?'আন্তর্জাতিক আগমন':'ঢাকা • আগমন',ink,white)
    for(let i=0;i<6;i++){
      const x=s*(7.7+8.9*i)
      b.solid(x,0,17,.66,5.4,.77,tile,'stone')
      b.beam(x,4.07,17,x+2.36,5.71,17,.155,steel)
      b.beam(x,4.07,17,x-2.36,5.71,17,.155,steel)
      b.box(x,5.43,14,3.08,.19,.27,lamp,'light')
      b.box(x,0,9.89,.21,8.23,.18,white,'metal')
      b.box(x,.016,25,.12,.016,6.12,white)
      if(i<4)cab(b,x+3*s,25.3,.03,i===0?0xf3ad38:i%2?white:steel)
      bench(b,x,-6.47)
      if(i%2===0)b.person(x,3.45,.08)
    }
    for(let j=0;j<16;j++)b.box((6+3*j)*s,0,-20.56,.106,8.17,.15,white)
  }
  b.room(0,0,-5.5,109,8.43,30,5,.47)
  b.solid(0,0,-20.69,109,1.21,.21,white)
  b.block(0,0,-20.69,109,8,.4)
  b.box(0,8.31,-5.5,111,.56,33.42,white)
  b.box(0,5.65,14,106,.39,10.52,white)
  b.box(0,5.57,19.3,106,.62,.17,green)
  b.sign(-6.76,6.36,16.74,13.54,1.54,'HAZRAT SHAHJALAL',ink,white)
  b.sign(6.8,6.36,16.74,13.54,1.54,'INTERNATIONAL AIRPORT',ink,white)
  b.box(0,6.22,16.59,27.58,1.86,.26,ink)
  for(const s of sides){
    cab(b,s*7.8,22.8,-s*.46,0xeab441)
    b.person(5.82*s,20.55,-1.28*s)
    b.solid(6.11*s,0,19.24,.59,.78,.31,s>0?red:ink)
    b.box(6.11*s,.74,19.24,.06,.38,.06,steel,'metal')
    b.box(6.11*s,1.11,19.24,.34,.05,.07,steel,'metal')
  }
  b.box(0,4.39,9.63,8.5,3.98,.28,glass,'glass')
  portal(b,9.6,'ARRIVALS  /  আগমন')
  desk(b,0,-12,'কক্সবাজার  /  DOMESTIC FLIGHTS')
  desk(b,18,-12,'ট্যাক্সি  /  TAXI')
  b.cyl(-17,0,-11,4.4,.67,steel,4.4,24,'metal')
  b.block(-17,0,-11,8.8,.72,8.8)
  for(let i=0;i<5;i++){
    b.box(-17+Math.cos(1.26*i)*3.5,.69,-11+Math.sin(1.26*i)*3.5,.72,.53,.51,i%2?red:ink,'plain',i*1.26)
  }
  for(let i=0;i<4;i++)b.person(-10+i*1.15,-10+i*.75,.2)
  airliner(b)
}
