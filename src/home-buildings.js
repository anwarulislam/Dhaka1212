import {pine,teak,iron,brass,clay,chalk,gray,green,petrol,red,glass,linen,
  sides,half,bedside,teaTray,lamp,pot,pendant,sofa,shelves,kitchen,skyline,rug,upholstery} from './home-fittings.js'

// Window bays open to the actual game world. Balcony and stair guards have
// physical rails. The floor above the lobby is a separate walkable layer.
function railing(b,x,z,w,yaw=0){
  b.with(x,0,z,yaw,()=>{
    const n=Math.ceil(w/.67)
    for(let i=0;i<=n;i++)b.box((i/n-.5)*w,0,0,.041,1.04,.055,iron,'metal')
    for(const h of [.23,.49,.75,1])b.box(0,h,0,w,.039,.054,iron,'metal')
    b.box(0,1.04,0,w,.078,.091,pine,'wood')
    b.block(0,0,0,w,1.11,.115)
  })
}
function guard(b,x,z,w,d){
  for(const s of sides){
    railing(b,x,z+s*d/2,w)
    railing(b,x+s*w/2,z,d,half)
  }
}
function decking(b,x,h,z,w,d,tile=chalk,texture='tile'){
  b.solid(x,h-.26,z,w,.26,d,tile,texture)
  b.floor(x,h,z,w,d)
}
function windowBay(b,w,h,col){
  b.solid(0,0,0,w,.78,.215,col)
  b.box(0,h-.24,0,w,.24,.27,col)
  b.box(0,.78,0,w,.094,.36,teak,'wood')
  for(const s of sides)b.solid((w/2-.14)*s,0,0,.28,h,.31,col)
  for(const u of [-.23,0,.23])b.box(u*w,.79,0,.065,h-.8,.095,iron,'metal')
  b.box(0,h-.61,0,w,.061,.081,iron,'metal')
}
function framedDoor(b,x,z,w,h,yaw=0){
  b.with(x,0,z,yaw,()=>{
    b.box(0,h,0,w+.16,.16,.41,teak,'wood')
    for(const s of sides)b.solid(w/2*s,0,0,.155,h,.38,teak,'wood')
  })
}
function tanks(b,x,y,z){
  b.cyl(x,y,z,1.04,1.68,iron,1.04,18,'metal')
  b.cyl(x,y+1.68,z,1.04,.17,iron,.67,18,'metal')
  b.cyl(x,y+1.85,z,.47,.11,0x202a2e)
  for(const h of [.14,.49,.91,1.28,1.58])b.cyl(x,y+h,z,1.074,.068,0x394045,1.074,18,'metal')
  b.beam(x+.78,y+1.76,z,x+1.48,y+1.76,z,.064,gray)
  b.beam(x+1.48,y+1.76,z,x+1.48,y-.15,z,.065,gray)
  b.block(x,y,z,2.03,1.86,2.03)
}
function laundry(b,x,z,w){
  const colours=[0xf6ecd7,0x4891a2,0xb73025,0xdd852e,0x235c82,0xc34c69]
  b.beam(x-w/2,2.35,z,x,2.16,z,.013,iron)
  b.beam(x,2.16,z,x+w/2,2.35,z,.013,iron)
  for(const s of sides)b.cyl(x+w*s/2,0,z,.036,2.53,iron)
  for(const [i,tint] of colours.entries()){
    const u=x-w*.4+w*.16*i,v=2.16+Math.abs(i-2.5)*.064,h=i%2?.68:1.01
    b.box(u,v-h,z,w*.134,h,.028,tint)
    for(const side of sides)b.box(u+side*w*.046,v-.033,z,.047,.095,.07,pine,'wood')
    for(const j of [1,2])b.box(u,v-h+.059*j,z,w*.134,.023,.033,linen)
  }
}
function sideboard(b,x,z,w){
  b.solid(x,.12,z,w,.59,.58,teak,'wood')
  b.box(x,.71,z,w+.1,.085,.63,pine,'wood')
  for(let i=-1;i<=1;i++){
    b.box(x+i*w/3,.174,z+.308,w/3-.06,.463,.037,pine,'wood')
    b.box(x+i*w/3,.52,z+.342,.14,.04,.046,brass,'metal')
  }
  lamp(b,x-w*.4,.8,z)
}
function tv(b,x,z){
  b.box(x,1.02,z,1.91,1.07,.113,iron,'metal')
  b.box(x,1.067,z+.065,1.825,.977,.024,0x172934,'darkglass')
  b.sign(x,1.116,z+.09,1.78,.86,'DHAKA 1212\nCITY TV',0x1d3548,0xffca76)
  b.box(x,.8,z,.1,.22,.18,iron,'metal')
  b.box(x,.8,z,.83,.03,.27,iron,'metal')
}
function lampString(b,x1,z1,x2,z2,y,n){
  const v=t=>[x1+(x2-x1)*t,y-.34*4*t*(1-t),z1+(z2-z1)*t]
  for(let i=0;i<n;i++){
    b.beam(...v(i/n),...v((i+1)/n),.014,iron)
    const [x,h,z]=v((i+.5)/n)
    b.cyl(x,h-.085,z,.062,.086,iron)
    b.cyl(x,h-.19,z,.074,.122,0xffc674,.052,8,'light')
  }
}
export function rooftop(b){
  b.box(0,-.077,0,26,.098,30,0xb99576,'tile')
  b.solid(1.7,0,-1.6,15,7,19.6,0xc37955,'brick')
  // Shops under the walk-up, rolling shutters, weather shades and a barber.
  for(const s of [-1,1]){
    const x=1.7+s*3.52
    b.box(x,.16,8.245,6.37,2.45,.14,s===1?0x43705f:0x517073,'metal')
    for(let i=0;i<24;i++)b.box(x,.2+i*.1,8.33,6.38,.03,.042,iron,'metal')
    b.sign(x,2.57,8.38,6.5,.87,s===1?'বরকত টেইলার্স':'সেলুন • আজাদ',s===1?green:red,linen)
    b.box(x,3.43,8.72,6.93,.15,1.18,0x83917f,'metal')
    for(const k of [-1,1]){
      const u=x+k*1.66
      b.box(u,4.13,8.28,2.31,1.81,.21,0x29434b,'darkglass')
      for(let l=-3;l<=3;l++)b.box(u+l*.33,4.13,8.43,.047,1.87,.067,iron,'metal')
      b.box(u,5.99,8.53,2.68,.14,.95,gray,'stone')
    }
    b.box(x,3.69,8.72,7,.23,1.25,gray,'stone')
    b.with(x,3.92,9.28,0,()=>railing(b,0,0,6.72))
  }
  b.sign(-7.8,3.94,6.22,3.7,.86,'ছাদে উঠুন  ↑',green,linen)
  for(const s of sides){
    b.box(-7.8+1.69*s,1.8,6.16,.088,3.08,.09,iron,'metal')
    const x=-7.8+s*1.61
    b.beam(x,1.04,10,x,8.24,-5,.06,teak)
    for(let i=0;i<=15;i++){
      b.box(x,.48*i,10-i,.079,1.04,.079,iron,'metal')
      if(i<15)b.block(x,.48*i,9.5-i,.097,1.52,1.02)
    }
  }
  b.stairs(-7.8,0,2.5,3.19,7.2,15,0xaf9e86)
  b.tree(10.8,10.8,6)
  b.person(4.4,9.83,1)
  b.person(5.64,9.86,-1)
  b.person(1,11,.46)
  decking(b,1.68,7.2,-1.6,15.1,19.75,0xbc7655)
  decking(b,-7.78,7.2,-8.19,4.01,6.38,0xc9b396)
  b.with(0,7.2,0,0,()=>{
    railing(b,-9.69,-8.16,6.39,half)
    railing(b,-.22,-11.32,18.84)
    railing(b,9.1,-1.59,19.44,half)
    railing(b,1.7,8.16,14.8)
    railing(b,-5.76,1.57,13.1,half)
    tanks(b,-4.33,-.01,6.54)
    b.solid(3,0,-10.8,11,3.56,.26,0x9fb2a0)
    b.solid(8.36,0,-7.01,.26,3.56,7.56,0xc37955,'brick')
    // A side door opens straight onto the stair landing.
    b.solid(-2.4,0,-4.73,.22,3.56,2.94,0x9fb2a0)
    b.solid(-2.4,0,-10.02,.22,3.56,1.53,0x9fb2a0)
    framedDoor(b,-2.4,-7.72,2.93,3.12,half)
    b.with(-.52,0,-3.28,0,()=>windowBay(b,3.66,3.54,0x9fb2a0))
    b.with(6.12,0,-3.28,0,()=>windowBay(b,4.5,3.54,0x9fb2a0))
    framedDoor(b,2.55,-3.28,2.54,3.04)
    b.box(3,3.51,-6.91,11.72,.13,8.57,0x788686,'metal')
    for(let i=0;i<=41;i++)b.box(-2.83+i*.284,3.62,-6.91,.054,.06,8.59,0x719394,'metal')
    b.box(2.99,.003,-7,10.5,.01,7.45,0xd6b99a,'tile')
    b.sign(2.55,2.69,-3.02,2.26,.43,'ছাদবাড়ি',0x783522,linen)
    b.box(2.55,2.65,-3.095,2.52,.48,.15,teak,'wood')
    bedside(b,5.62,-9.35,red,false)
    shelves(b,-.69,-10.33,2.04)
    skyline(b,5.61,1.44,-10.62,3.03)
    sideboard(b,1.72,-10.27,2.35)
    sofa(b,6.72,.36,-half)
    b.solid(-3.6,0,.51,3.13,2.93,.2,0x9fb2a0)
    b.box(-3.6,2.93,1.26,3.63,.12,1.84,green,'metal')
    kitchen(b,-3.6,1,3.02)
    laundry(b,-2.23,6.66,5.8)
    for(let k=0;k<5;k++)pot(b,8.21,2.2+k*1.18,.7+.18*(k%3))
    lampString(b,-3.18,-3.23,8.73,-3.23,3.4,16)
    lampString(b,8.73,-3.23,8.73,7.47,3.4,13)
    b.cyl(8.73,0,7.47,.047,3.46,iron)
  })
}
export function furnishRoof(b){
  b.with(0,7.2,0,0,()=>{
    rug(b,2.24,-6.31,3.64,3.98,green)
    rug(b,3.96,.46,3.48,2.82,petrol)
    upholstery(b,6.72,.36,-half,green)
    tv(b,1.72,-10.24)
    teaTray(b,2.45,.801,-10.16)
    pendant(b,5.85,2.58,-7.8)
    pendant(b,.35,2.58,-6.5)
    for(const x of [-1.9,.85,4.48,7.34])pot(b,x,-2.84,.87)
  })
}

function lift(b,y,z,top,floor){
  b.with(0,y,z,top?Math.PI:0,()=>{
    const c=top?3.12:-1.47
    // On the roof the lift faces the living room and sits behind the landing.
    const wallZ=top?-c:c
    b.solid(0,0,wallZ-.37,4.22,3.32,.57,iron,'metal')
    for(const s of sides){
      b.box(s*.692,.02,wallZ-.025,1.36,2.65,.126,0x889395,'metal')
      b.box(s*1.48,0,wallZ+.044,.15,2.8,.19,0x596164,'metal')
      b.box(s*1.776,1.05,wallZ+.012,.229,.59,.044,0x20292c,'metal')
      for(const h of [1.19,1.42])b.box(s*1.776,h,wallZ+.046,.083,.071,.032,0xfeb65e,'light')
    }
    b.sign(0,2.73,wallZ+.067,2.78,.47,top?'G  ↓  LOBBY':'↑  LIFT  •  '+floor,iron,0xffcf71)
    b.box(0,.018,0,2.86,.01,2.06,0xa28d60,'tile')
    b.box(0,.028,0,2.7,.009,1.9,0x514e48,'tile')
    b.box(0,2.65,wallZ+.089,3,.061,.37,0xffd886,'light')
  })
}
function lobby(b,high,w,d,y,z,dhanmondi){
  const stone=high?0xe3dcce:0xdbb59c,trim=high?0x2c393b:0xb5623e
  const model=high?'stone':'brick',front=d/2-1.5,back=-d/2-1.5
  b.solid(0,0,back+(d*.5-1.8)/2,w,3.95,d*.5-1.8,trim,model)
  b.solid(0,3.93,-1.5,w,y-4.21,d,trim,model)
  b.box(0,3.7,front-4.1,w+.45,.26,15.35,stone,'stone')
  b.box(0,0,front-3.61,w+.5,.046,16,stone,'tile')
  lift(b,0,z,false,high?12:6)
  for(const s of sides){
    b.solid(s*(w*.5-1.46),0,front*.42,2.92,4.16,front+4.1,trim,model)
    for(let j=0;j<3;j++){
      const x=(4.7+j*(w/2-6.1)*.5)*s
      b.solid(x,0,front,.56,4.07,.68,stone,'stone')
      b.box(x,.077,front,.72,.39,.84,iron,'metal')
      b.box(x,3.48,front,.73,.36,.89,brass,'metal')
    }
    b.solid(s*5.9,0,z-1.73,7,3.89,.42,stone,'stone')
    b.box(s*5.9,.2,z-1.49,6.82,3.4,.17,high?0x4b5557:pine,'wood')
    for(let i=-6;i<=6;i++)b.box(s*5.9+i*.39,.18,z-1.37,.083,3.42,.12,high?brass:teak,'wood')
    b.box(5.9*s,3.6,front+1.2,8.7,.085,.145,0xffdfa3,'light')
    for(const x of [3.38,w/2-3.32])pot(b,s*x,z+.44,1.55)
    b.tree(s*(w/2+3.4),front-3,high?11:8)
    b.tree(s*(w/2+2.8),front+6.63,high?9:8.5)
    b.box(s*(w*.5+.52),0,4,3,.16,d-2,0x4a793b,'grass')
    for(let i=0;i<6;i++)pot(b,s*(w/2+.74),-3.2+i*2.2,.93,.14)
  }
  sofa(b,7,z+1.9)
  b.solid(-6.1,.02,z+3,3.46,1.04,1.16,pine,'wood')
  b.box(-6.1,1.06,z+3,3.61,.095,1.29,iron,'stone')
  lamp(b,-7.36,1.16,z+3)
  b.sign(-6.1,.39,z+3.59,2.77,.45,'RECEPTION',iron,linen)
  b.person(-6.27,z+1.8,Math.PI)
  b.person(5,front+3.25,-.43)
  b.person(3.87,front+3.45,1.09)
  b.sign(0,2.87,front+3.62,8.75,1.22,high?'LAKEVIEW  •  GULSHAN':dhanmondi?'শিউলি  •  ধানমন্ডি':'নীড়  •  নিউ মার্কেট',iron,0xffdc8c)
  b.box(0,2.82,front+3.5,8.94,1.34,.23,iron,'metal')
}
function terraces(b,w,d,h,high){
  const color=high?0xf3efe1:0xdcb79f
  const accent=high?0x36464b:0xad4d32
  // Place facade bays inside the roof slab, leaving usable balconies.
  for(const s of sides)for(const side of [false,true]){
    const length=side?d:w,depth=(side?w:d)/2
    const cols=high?6:5,size=(length-.4)/cols
    b.with(side?s*depth:0,0,-1.5+(side?0:s*depth),side?s*half:s===1?0:Math.PI,()=>{
      for(let k=0;k<cols;k++){
        const x=size*(k-(cols-1)/2)
        b.box(x,4,.063,size-.24,h-4.28,.148,high?0x47616c:glass,'glass')
        b.box(x,4,.197,.08,h-4.2,.254,iron,'metal')
        b.box(x-size*.5,4,.42,high?.21:.39,h-3.92,.98,accent,high?'metal':'brick')
      }
      for(let y=4;y<h-.6;y+=3.2){
        b.box(0,y,.54,length+.25,.24,1.2,color,'stone')
        b.box(0,y+.24,.31,length,.36,.69,accent,'stone')
        b.box(0,y+1.04,1.16,length,.064,.064,iron,'metal')
        for(let i=-Math.floor(length/2);i<=Math.floor(length/2);i++)b.box(i,y+.15,1.16,.037,.91,.044,iron,'metal')
        if(high&&Math.round(y)%2===0){
          b.box(-length*.21,y+.4,1,length*.31,.58,.42,0x527248,'grass')
          for(let j=1;j<8;j++)b.ball(-length*.34+j,y+.67,1,.48,.34,.43,0x376535)
        }
        if(!high)for(let i=0;i<cols;i++){
          const x=size*(i-(cols-1)/2)
          b.box(x,y+1.66,.19,size-.11,.061,.048,iron,'metal')
          if((i+Math.round(y))%3===0){
            b.box(x+.2,y+.46,.68,1.38,.82,.51,gray,'metal')
            b.ball(x+.63,y+.57,.94,.277,.277,.038,iron)
          }
        }
      }
    })
  }
}
function bedroom(b,high){
  const x=high?9.1:6.66,z=high?-7.13:-6.16
  const w=high?8.3:6.75,d=high?7.82:6.27,h=high?4.27:3.67
  const color=high?0xe1d0b3:0xc8d1b6
  b.with(x,0,z,0,()=>{
    b.solid(-w/2,0,0,.2,h,d,color)
    b.solid(0,0,-d/2,w,h,.22,color)
    b.with(w/2,0,0,half,()=>windowBay(b,d,h,color))
    // Open door to the left of the bed.
    b.solid(1.28,0,d/2,w-2.56,h,.226,color)
    framedDoor(b,-w/2+1.28,d/2,2.4,h-.39)
    b.box(.31,1.43,-d/2+.131,3.77,1.58,.08,teak,'wood')
    skyline(b,.31,1.49,-d/2+.191,3.08)
    bedside(b,.4,-d/2+1.56,high?petrol:clay,true)
    b.solid(w/2-.54,0,1.46,.88,2.53,2.12,teak,'wood')
    for(const s of sides){
      b.box(w/2-1.01,.046,1.46+.52*s,.042,2.42,.994,pine,'wood')
      b.box(w/2-1.08,.73,1.46+.12*s,.047,.68,.056,brass,'metal')
    }
    pendant(b,-1.7,h-.92,-1.88)
    // Split AC indoor unit on the wall opposite the balcony.
    b.box(-w/2+.232,h-.91,.28,.362,.62,2.12,chalk,'plain')
    b.box(-w/2+.412,h-.858,.28,.025,.147,1.89,iron,'plain')
    for(let i=0;i<3;i++)b.box(-w/2+.434,h-.842+.047*i,.28,.025,.016,1.89,gray,'plain')
    b.box(-w/2+.421,h-.579,-.55,.016,.08,.22,green,'light')
    b.box(0,h,-.03,w+.58,.24,d+.58,chalk,'stone')
  })
}
export function apartment(b,high,dhanmondi=false){
  const y=high?38.4:19.2,w=high?33:24,d=high?30:23,liftZ=high?6:4
  const cover=high?0xddd4bb:dhanmondi?0x929e8a:0xccb69a
  const W=high?57:42,D=high?53:46
  b.box(0,-.03,0,W,.057,D,cover,'tile')
  lobby(b,high,w,d,y,liftZ,dhanmondi)
  if(dhanmondi)for(const s of sides){
    b.tree(17*s,14,12)
    for(let i=0;i<4;i++){
      const x=s*(5+2.36*i)
      b.box(x,0,17,2.22,.47,1.14,clay,'brick')
      b.ball(x,.39,17,1.17,.68,.55,green)
    }
  }
  b.room(0,y,-4,w-2,high?4.27:3.67,13,4.2,.85)
  terraces(b,w,d,y,high)
  decking(b,0,y,-1.5,w+2.5,d+2.5,high?cover:0xc7a884,high?'stone':'tile')
  b.with(0,y,0,0,()=>{
    guard(b,0,-1.5,w+2.25,d+2.25)
    lift(b,0,liftZ,true,high?12:6)
    bedroom(b,high)
    const rear=high?-11.08:-9.3,h=high?4.27:3.67
    const cx=high?-5:-3.46
    b.solid(cx,0,rear,high?19.66:13.42,h,.24,chalk)
    b.box(cx,h,(rear+2.7)*.5,high?20:13.7,.25,-rear+3.8,cover,'stone')
    b.box(cx,h-.09,2.44,high?19.6:13.44,.1,.22,brass,'light')
    for(let j=0;j<3;j++)pendant(b,cx-1.5+j*1.51,h-.92,-4.17)
    b.with(high?-14.46:-10.14,0,(rear+2.32)*.5,half,()=>windowBay(b,-rear+2.32,h,cover))
    // Leave a clear sightline from the lift to the bedroom.
    const divider=high?4.73:3.04
    b.solid(divider,0,1.78,.21,h,1.75,high?pine:clay,high?'wood':'brick')
    b.box(divider,h-.51,-1.15,.21,.51,4.12,teak,'wood')
    b.box(divider,0,.81,.29,h,.16,teak,'wood')
    b.sign(high?6.22:4.55,h-.385,high?-2.99:-2.79,2.22,.385,'শোওয়ার ঘর',teak,linen)
    b.box(cx,h+.26,(rear+2.7)*.5,high?20.3:14,.15,-rear+4.17,iron,'metal')
    kitchen(b,high?-10.92:-7.48,rear+.6,high?5.98:4.36)
    sideboard(b,-.51,rear+.62,4.32)
    skyline(b,2.07,1.69,rear+.14,2.08)
    sofa(b,-.47,.63)
    sofa(b,high?-5.38:-4.22,-2.41,half)
    pot(b,high?3.97:2.35,1.97,1.42)
    pot(b,high?-13.5:-9.12,1.72,1.79)
    shelves(b,high?-6.18:-3.87,rear+.42,high?2.91:2.06)
    for(const s of sides){
      pot(b,s*(w*.5-.61),d*.5-1.71,1.42)
      pot(b,s*(w*.5-.62),-d*.5-1.56,1.67)
    }
    if(high){
      // Open-air plunge pool with stone coping and a teak sun deck.
      const px=10.62,pz=5.45
      b.solid(px,0,pz,8.72,.19,10.69,0xb3d0ca,'tile')
      b.box(px,.191,pz,8.26,.04,10.29,0x2e979c,'glass')
      for(const s of sides){
        b.box(px+s*4.27,.192,pz,.36,.149,10.83,0xf4eddb,'stone')
        b.box(px,.192,pz+s*5.26,8.45,.149,.36,0xf4eddb,'stone')
        for(const q of [2.1,7.8])pot(b,px+s*5.63,q,1.73)
      }
      for(let i=0;i<28;i++)b.box(px,.231,pz-4.42+i*.32,7,.006,.027,0x6ca6ac,'glass')
      b.box(-9,.022,7,12,.02,7.5,pine,'wood')
      for(let k=0;k<3;k++){
        const x=-12+k*3.05
        b.solid(x,.08,7,1.48,.31,3.16,teak,'wood')
        b.box(x,.39,7,1.4,.18,3,linen)
        b.ball(x,.56,5.81,.54,.082,.32,petrol)
      }
      lampString(b,-15.45,2.98,4.76,2.98,3.9,16)
    }else{
      tanks(b,-9.83,0,6.77)
      laundry(b,-5.75,8.71,5.72)
      for(let i=0;i<6;i++)pot(b,4+i*1.42,8.38,.92+i%3*.29)
      lampString(b,-9.83,2.82,3.04,2.82,3.56,13)
    }
  })
}
export function furnishApartment(b,high){
  const y=high?38.4:19.2,accent=high?petrol:green
  b.with(0,y,0,0,()=>{
    rug(b,-.46,-2.87,high?7.18:5.57,4.16,high?0x8c3e32:0x184755)
    upholstery(b,-.47,.63,0,accent)
    upholstery(b,high?-5.38:-4.22,-2.41,half,accent)
    tv(b,-.55,high?-10.4:-8.56)
    teaTray(b,.73,.801,high?-10.39:-8.59)
    pot(b,-1.98,high?-10.5:-8.66,.62,.8)
    b.with(high?4.6:2.91,0,1.81,-half,()=>skyline(b,0,1.53,0,1.51))
    rug(b,high?9:6.66,high?-5.34:-4.47,3.54,1.75,accent)
    // Lacquered storage and an inset entertainment wall along the corner.
    for(const s of sides)for(let i=0;i<3;i++)pot(b,s*(high?16.8:12.4),-11+i*4.02,1.54)
  })
}
