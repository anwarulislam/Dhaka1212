// The neighborhood kit uses local metres. +Z faces the public entrance.
// Storefront names, rooms and occupants are fictional.
export const ink=0x193333,green=0x006855,red=0xb43331,white=0xeae5d4,
  brass=0xcc944a,cream=0xefe2bc,tile=0xc9c3b2,glass=0x588393,steel=0x4a595b,
  wood=0x895136,lamp=0xffe4b6,brick=0xb05b42,sides=[-1,1]
export function paving(b,a){
  b.box(0,-.115,0,a.w-.12,.111,a.d-.12,tile,'stone')
}
export function bench(b,x,z,yaw=0,y=0){
  b.with(x,y,z,yaw,()=>{
    b.solid(0,.4,0,2.4,.11,.59,wood,'wood')
    b.box(0,.68,-.25,2.4,.28,.08,wood,'wood')
    for(const s of sides)b.box(.9*s,0,0,.11,.92,.46,steel,'metal')
  })
}
export function cafeTable(b,x,z,y=0){
  b.cyl(x,y,z,.085,.72,steel)
  b.cyl(x,y+.72,z,.69,.073,wood,.69,16,'wood')
  b.block(x,y,z,1.3,.79,1.3)
  for(const s of sides){
    b.cyl(x+.37*s,y+.797,z,.102,.14,cream,.126,12)
    b.cyl(x+.37*s,y+.939,z,.102,.006,0x984822)
    b.solid(x+s,y+.37,z,.43,.1,.52,green)
    b.box(x+1.18*s,y,z,.08,.86,.48,green)
  }
}
export function shop(b,x,z,y,yaw,sign,accent,style='food'){
  b.with(x,y,z,yaw,()=>{
    b.solid(0,0,-1.92,5.4,3.31,.22,ink,'tile')
    b.box(0,2.77,0,5.5,.7,3.77,accent,'metal')
    b.sign(0,2.8,1.9,5.37,.63,sign,accent,white)
    for(const s of sides){
      b.solid(s*2.64,0,0,.14,2.86,3.71,steel,'metal')
      b.box(s*1.34,2.65,.71,1.88,.09,.13,lamp,'light')
    }
    b.solid(-.76,0,1.1,3.53,.98,.85,accent,'tile')
    b.box(-.76,.97,1.1,3.62,.09,.94,white,'stone')
    if(b.distant)return
    const palette=[0xab4532,0xe4c072,0x4d9598,0xc88848,0xbab263,0x773a4c,0x247f5a]
    for(let j=0;j<3;j++){
      b.box(0,.7+j*.63,-1.4,5.1,.052,.51,wood,'wood')
      for(let i=0;i<13;i++){
        const u=(i-6)*.37,v=.76+j*.63,col=palette[(i*3+j)%palette.length]
        if(style==='food'){
          b.cyl(u,v,-1.39,.115,.37,col)
          b.cyl(u,v+.37,-1.39,.066,.083,brass)
        }else b.box(u,v,-1.39,.32,.31+.08*((i+j)%3),.28,col,style==='tech'?'darkglass':'plain')
      }
    }
    if(style==='food'){
      for(const s of [-2,-1,0]){
        b.cyl(s,1.06,1.1,.328,.24,0x96a3a5,.38,16,'metal')
        b.cyl(s,1.3,1.1,.39,.092,steel,.05,16,'metal')
      }
    }else for(let i=0;i<7;i++)b.box(-2.12+i*.46,1.06,1.1,.38,.19,.56,palette[i],style==='tech'?'darkglass':'plain')
    b.person(.73,-.08,Math.PI)
  })
}
export function officeDesk(b,x,z,y=0,yaw=0){
  b.with(x,y,z,yaw,()=>{
    b.solid(0,0,0,2,.75,.85,wood,'wood')
    b.box(0,.75,0,2.08,.07,.93,cream,'stone')
    b.box(.2,.8,.02,.1,.43,.12,steel,'metal')
    b.box(.2,1,.02,.77,.43,.08,ink,'darkglass')
    b.box(.2,.82,.26,.65,.043,.21,steel)
    for(let i=0;i<4;i++)b.box(-.67,.83+.06*i,0,.4,.052,.55,i%2?white:green)
    b.solid(0,.4,-1,.6,.1,.54,steel)
    b.box(0,.28,-1.24,.6,.82,.13,ink)
    b.cyl(0,0,-1,.07,.4,steel)
  })
}
export function portal(b,z,label){
  for(const s of sides){
    b.solid(s*3.1,0,z,2.2,3.31,.19,glass,'darkglass')
    b.moving('door'+s,()=>{
      b.box(s,0,z+.15,1.97,3.26,.068,0x7bafb7,'glass')
      b.box(s,1,z+.2,1.96,.092,.05,white)
      b.box(s*.046,0,z+.15,.07,3.3,.114,steel,'metal')
    })
    b.solid(s*4.24,0,z,.22,4.66,.53,steel,'metal')
  }
  b.box(0,3.27,z,8.4,1.27,.32,ink,'metal')
  b.sign(0,3.48,z+.18,8,.83,label,ink,cream)
  b.box(0,3.22,z+.52,.5,.1,.18,lamp,'light')
}
// A compact four-door cab. No external model or badge.
export function cab(b,x,z,yaw,col=0xedb838){
  b.with(x,0,z,yaw,()=>{
    b.block(0,0,0,1.8,1.54,4.48)
    b.box(0,.28,0,1.81,.57,4.41,col,'metal')
    b.box(0,.84,-.17,1.61,.62,2.38,ink,'darkglass')
    b.box(0,1.45,-.17,1.68,.082,2.32,col)
    b.box(0,1.53,-.17,.65,.21,.29,cream,'light')
    for(const s of sides){
      b.box(s*.79,.83,-.13,.06,.68,.085,col)
      b.box(s*.56,.52,2.23,.55,.18,.075,white,'light')
      b.box(s*.56,.51,-2.23,.55,.2,.08,red)
      for(const n of sides){
        b.ball(s*.86,.04,n*1.48,.139,.365,.365,0x171c1d)
        b.ball(s*.94,.23,n*1.48,.066,.18,.18,0x909595)
      }
    }
  })
}
