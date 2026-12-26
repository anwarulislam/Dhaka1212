// Eastern edge of the airport station and the first stretch of the Dhaka
// Local. "at" increases southwards along the line, across < 0 faces away
// from the airport road. Keep the land beside the tracks in the approach
// batch so independent station LOD changes never move it under a train.
import {commuter} from './gateway-network.js'
import {sample} from './gateway-paths.js'
import {random} from './city-build-plots.js'
import {sign} from './airport-rail-kit.js'

const red=0x994735,cream=0xe7dec0,slate=0x425458,steel=0x7a8786
const quad=(b,a,c,d,e,col)=>{b.tri(a,c,d,col);b.tri(a,d,e,col)}
function frame(at){
  if(at<=75){
    const yaw=-.92,c=Math.cos(yaw),s=Math.sin(yaw)
    return {x:804+c*at-15.3*s,z:-10273-s*at-15.3*c,yaw}
  }
  const p=sample(commuter().line,at)
  return {x:p.x,z:p.z,yaw:p.yaw+Math.PI/2}
}
function point(p,z,y=0){
  return [p.x+z*Math.sin(p.yaw),y,p.z+z*Math.cos(p.yaw)]
}
function place(b,at,z,make){
  const p=frame(at),[x,,v]=point(p,z)
  b.with(x,0,v,p.yaw,make)
}

function verge(b){
  for(let at=-90;at<310;at+=5){
    const start=frame(at),end=frame(at+5)
    const strip=(l,r,y,col,top=y)=>quad(b,point(start,l,y),point(start,r,top),point(end,r,top),point(end,l,y),col)
    // Grass, a shallow concrete drainage channel and a maintenance path.
    strip(-64,-21,-.036,0x616939)
    strip(-21,-15,-.019,0x526233)
    strip(-15,-14.7,.073,0x9b967f,-.031)
    strip(-14.7,-13.6,-.031,0x3c6151)
    strip(-13.6,-13.3,-.031,0x928e79,.073)
    strip(-13.3,-10,-.012,0x86785d)
    strip(-10,-6.65,.003,0x56622f)
    if(at>=75||at< -75){
      // The commuter's moving rails supply the main line. The second
      // track and its sleepers continue from the outer station platform.
      strip(-6.65,-2.12,.018,0x675d52)
      strip(-2.12,2.18,-.04,0x84745d)
      strip(2.18,19,-.016,0x525f32)
      for(const side of [-5.044,-3.398]){
        strip(side-.075,side+.075,.124,0x92938d)
        strip(side-.06,side-.06,.033,slate,.124)
        strip(side+.06,side+.06,.033,slate,.124)
      }
      for(let k=0;k<6;k++){
        const s=frame(at+k*5/6),t=frame(at+k*5/6+.235)
        quad(b,point(s,-5.65,.05),point(s,-2.79,.05),point(t,-2.79,.05),point(t,-5.65,.05),k%2?0x52433a:0x584a42)
      }
    }
  }
}

// Pressed-tin gables, shaded verandas, timber shutters and drying clothes.
function cottage(b,i){
  const wall=[0xad7149,0xb69669,0xaf8872,0xc3ab87][i%4]
  const roof=[0x697775,0x8d4336,0x516c7f][i%3]
  const door=[0x195552,0x495255,0x533832][i%3]
  b.solid(0,0,0,14,3.54,6.8,wall,'brick')
  b.box(0,0,4.19,14.5,.32,1.72,0x86816b,'stone')
  b.box(0,.306,3.422,13.97,.472,.097,red)
  for(const side of [-1,1]){
    const z=side>0?5.47:-4.12
    quad(b,[-7.62,4.96,0],[7.62,4.96,0],[7.62,3.471,z],[-7.62,3.471,z],roof)
    b.tri([7*side,3.521,-3.4],[7*side,3.521,3.4],[7*side,4.941,0],wall)
    b.box(0,3.367,z,15.35,.189,.111,cream,'metal')
  }
  for(let n=-2;n<=2;n++){
    const x=n*2.81,open=(n+i)%2===0
    b.box(x,.331,4.937,.116,3.196,.128,0x725538,'wood')
    b.box(x,open?.323:1.184,3.465,1.482,open?2.391:1.422,.094,door,'wood')
    b.box(x,open?.37:1.29,3.521,open?.083:1.214,open?2.288:1.189,.042,0x172d2e,'darkglass')
    if(!open)for(const s of [-1,1])b.box(x+s*.299,1.28,3.569,.052,1.214,.044,steel)
  }
  b.box(0,2.842,4.949,11.49,.029,.037,slate)
  for(let k=0;k<4;k++)b.box(-4.334+k*1.044,1.8-.111*(k%3),4.979,.932,1.042+.111*(k%3),.043,[cream,0xc14935,0x267085,0xe3ad36][(i+k)%4])
}

// Fan-shaped palms and low banana plants. Each frond has a central rib,
// asymmetric folded blades and a drooping tip without extra draw calls.
function palm(b,height,rand){
  const foot=height*.79,radius=height*.34
  b.cyl(0,0,0,.147,foot,0x7b6a4c,.098,7,'wood')
  for(let i=0;i<10;i++){
    const t=i*2.4,c=Math.cos(t),s=Math.sin(t)
    const span=radius*(.73+rand()*.43),peak=foot+span*(.18+.36*rand())
    const a=[0,foot,0],mid=[c*span*.57,peak,s*span*.57]
    const end=[c*span,peak-span*(.2+rand()*.67),s*span]
    for(const sign of [-1,1]){
      const w=span*sign*.128
      const edge=[mid[0]+s*w,peak-.19,mid[2]-c*w]
      b.tri(a,mid,edge,i%2?0x567a2e:0x49662d)
      b.tri(mid,edge,end,sign>0?0x607c32:0x74883d)
    }
  }
}

export function railGardens(b){
  const rand=random(6821)
  verge(b)
  for(let i=0;i<32;i++){
    const at=-84+12.4*i
    place(b,at,-19,()=>{
      b.solid(0,0,0,12.46,1.741,.241,i%4?0xb39e77:0xa77253,'brick')
      b.box(0,1.729,0,12.51,.105,.297,0x78745f)
      for(const s of [-1,1])b.box(s*3.1,0,0,.333,1.947,.382,cream)
      if(i%5===2)sign(b,0,.675,.14,5.147,.791,'সাবধান  •  রেললাইন',0x9c352c)
    })
    // Leave the train's side camera a clear view of the carriage.
    const at2=at+rand()*7
    place(b,at2,-21.34-rand()*3,()=>palm(b,7+rand()*9,rand))
    if(at>88)place(b,at-2.6,16.54,()=>palm(b,6+rand()*5,rand))
    if(i%3===1){
      place(b,at,-16.61,()=>{
        b.cyl(0,0,0,.124,7.64,0x908f7e,.124,8,'stone')
        b.box(0,7.043,0,.171,.152,2.61,slate,'metal')
      })
      if(i<28)for(const s of [-1,1]){
        const [x,,z]=point(frame(at),-16.61+s)
        const [u,,v]=point(frame(at+37.2),-16.61+s)
        const p=(t,h=0)=>[x+(u-x)*t,7.19+h-3.2*t*(1-t),z+(v-z)*t]
        for(let j=0;j<6;j++){
          const a=j/6,c=(j+1)/6
          quad(b,p(a),p(c),p(c,.043),p(a,.043),0x383c37)
        }
      }
    }
    for(let j=0;j<9;j++){
      const z=(j%3? -17.6:-9.68)+rand()*2.53
      place(b,at-6.2+12.4*rand(),z,()=>{
        const h=.17+.43*rand()
        for(let k=-2;k<=2;k++){
          const x=.134*k
          b.tri([x-.11,-.023,0],[x*1.9,h*(.6+.54*rand()),rand()*.59-.28],[x+.1,-.023,.04],k%2?0x486329:0x667333)
        }
      })
    }
    place(b,at,-11.6,()=>{
      for(const s of [-1,1]){
        const v=s*(.78+rand()*.12)
        b.tri([-6,-.006,v],[-4.57,-.006,v+.188],[4.21,-.006,v+.097],0x796e53)
        b.tri([-3,-.004,v],[1,-.004,v+.073],[5.84,-.004,v+.095],0x736349)
      }
    })
  }
  for(const [i,at] of [-59,-42,-25,14,31,48,65,84,101,121,193,210,227,263,283].entries())
    place(b,at,-32.15,()=>cottage(b,i))
  for(const [i,at] of [-59,-3,69,219].entries())
    place(b,at,-25.68,()=>b.tree(0,0,10+(i*5)%7))
}
