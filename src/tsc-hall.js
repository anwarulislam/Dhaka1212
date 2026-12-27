// The TSC auditorium in plain shapes. Every wall, door, step and row of the
// drawing in du-plan.js stands where it belongs, so this is the collision
// plan, the hall from a distance, and what you see until the finished
// interior has streamed in. The vault and both gables stay for good.
import {hall,seating,rowZ,hallFloor,vault,stage,soundDesk,fans} from './du-plan.js'

const pi=Math.PI,sides=[-1,1]
const cream=0xdad7c8,ivory=0xffedcf,brick=0x964e37,lining=0x8e8d83,steel=0x535351,glass=0x293738,
  plaster=0xd9cfb8,panel=0x7a4c31,board=0x6b4630,cloth=0x6e2430,screed=0x8d8378,dark=0x2b2a29

function quad(b,a,c,d,e,col){b.tri(a,c,d,col);b.tri(a,d,e,col)}
// The wall between openings, as [centre, width] pieces across the hall.
export function pieces(openings,half=hall.wall){
  const gaps=openings.map(o=>[o.x-o.w/2,o.x+o.w/2]).sort((a,b)=>a[0]-b[0]),out=[]
  let from=-half
  for(const [a,b] of [...gaps,[half,half]]){
    if(a-from>.02)out.push([(from+a)/2,a-from])
    from=b
  }
  return out
}
const wingDoors=sides.map(s=>({x:s*hall.wings.x,w:hall.wings.w}))
const proscenium=[...wingDoors,{x:0,w:hall.stage.opening*2}]

// Everything a visitor can bump into or stand on. No drawing here.
function solids(b){
  const {wall,gable,inner,rake,stage:s,steps,wings,doors,rise}=hall
  for(const k of sides)b.block(k*(wall+.6),0,0,1.2,rise,2*gable)
  for(const [x,w] of pieces(doors.street))b.block(x,0,gable,w,rise,.3)
  b.block(0,0,-gable,2*wall,rise,.3)
  b.block(0,0,(s.back-gable)/2,2*wall,rise,gable+s.back)
  // Foyer, then up five steps to the walkway behind the last row.
  for(const [x,w] of pieces(doors.inner))b.block(x,0,inner,w,rise,.24)
  for(const d of doors.inner)b.ramp(d.x,0,inner+.12+steps.run/2,d.w,steps.rise,steps.run)
  b.floor(0,rake.high,(rake.to+inner+.13)/2,2*wall,inner+.13-rake.to)
  b.ramp(0,0,(rake.from+rake.to)/2,2*wall,rake.high,rake.to-rake.from,pi)
  // The stage runs behind the front wall into both wings.
  const deep=s.front-s.back,mid=(s.front+s.back)/2
  b.block(0,0,mid,2*wall,s.height-.05,deep)
  b.floor(0,s.height,mid,2*wall,deep)
  for(const [x,w] of pieces(proscenium))b.block(x,0,s.front-.15,w,rise,.3)
  for(const k of sides)b.ramp(k*wings.x,0,s.front+wings.run/2,wings.w,s.height,wings.run)
  const [back,front]=seating.block,side=seating.side*seating.gap
  for(let row=0;row<seating.rows;row++)for(const k of sides)
    b.block(k*(seating.aisle+side/2),hallFloor(rowZ(row)),rowZ(row)+(back+front)/2,side,seating.back,front-back)
  b.block(soundDesk.x,rake.high,soundDesk.z,soundDesk.w,.8,soundDesk.d)
  b.block(stage.lectern.x,s.height,stage.lectern.z,.72,1.16,.52)
  for(const d of stage.desks)b.block(d.x,s.height,d.z,2.3,.78,.74,d.yaw)
}

// A flat wall across the vault, open below `head` within the given spans.
function gableFill(b,z,openings,head,col,foot=0){
  const n=48,r=hall.radius
  for(let i=0;i<n;i++){
    const a=-r+2*r*i/n,c=a+2*r/n,mid=(a+c)/2
    const open=openings.some(o=>Math.abs(mid-o.x)<o.w/2)
    const low=x=>Math.min(open?head:foot,Math.max(0,vault(x)))
    quad(b,[a,Math.max(0,vault(a)),z],[c,Math.max(0,vault(c)),z],[c,low(c),z],[a,low(a),z],col)
  }
}

function outside(b){
  const {radius:r,rise:h,length:w,gable,canopy:c,doors}=hall,steps=36
  const edge=(i,z,off=0)=>{
    const x=i*2/steps-1
    return [x*(r+off*.74),h*(1-x*x)+off,z]
  }
  for(let i=0;i<steps;i++){
    const a=i,e=i+1
    quad(b,edge(a,w/2,.35),edge(e,w/2,.35),edge(e,-w/2,.35),edge(a,-w/2,.35),cream)
    quad(b,edge(a,w/2),edge(e,w/2),edge(e,-w/2),edge(a,-w/2),lining)
    for(const s of sides)quad(b,edge(a,s*w/2),edge(e,s*w/2),edge(e,s*w/2,.35),edge(a,s*w/2,.35),ivory)
  }
  // Brick at the back. At the front the brick starts above the glazing.
  gableFill(b,-gable,[],0,brick)
  gableFill(b,gable,[{x:0,w:19.4}],3.3,brick)
  for(let i=-5;i<=5;i++){
    const x=i*1.94,free=doors.street.some(d=>Math.abs(x-d.x)<d.w/2-.02)
    b.box(x,free?doors.height:0,gable+.04,.137,vault(x)-(free?doors.height:0),.18,cream)
  }
  for(let i=-5;i<5;i++){
    const x=(i+.5)*1.94,open=doors.street.some(d=>Math.abs(x-d.x)<d.w/2)
    b.box(x,open?doors.height:0,gable+.1,1.8,open?3.3-doors.height:3.3,.1,glass,'darkglass')
  }
  for(const y of [3.3,5.24,7.18,9.2])b.box(0,y,gable+.12,2*r*Math.sqrt(1-y/h),.15,.18,cream)
  b.box(0,c.height,(c.from+c.to)/2,c.half*2,.19,c.to-c.from,cream,'stone')
  for(const s of sides)for(const x of c.posts)b.solid(s*x,0,c.line,.115,c.height+.02,.115,steel,'metal')
  b.sign(0,2.62,gable+.4,5.1,.62,'মিলনায়তন',0x3e3c35,ivory)
}

function inside(b){
  const {wall,gable,inner,foyer,rake,stage:s,steps,wings,doors}=hall
  const wide=2*wall,long=gable-inner,deep=s.front-s.back
  // Floors
  b.box(0,-.02,inner+long/2,wide,.06,long,0xb9a88d,'tile')
  b.box(0,rake.high-.1,(rake.to+inner)/2,wide,.1,inner-rake.to,screed,'stone')
  const treads=16,run=(rake.to-rake.from)/treads
  for(let i=0;i<treads;i++)b.box(0,-.06,rake.from+(i+.5)*run,wide,hallFloor(rake.from+(i+.5)*run)+.06,run+.01,screed,'stone')
  b.box(0,-.02,(s.front+rake.from)/2,wide,.05,rake.from-s.front,screed,'stone')
  // Foyer
  b.box(0,foyer,inner+long/2,wide,.16,long,0xe5dcc8)
  for(const [x,w] of pieces(doors.inner))b.box(x,0,inner,w,foyer,.24,plaster)
  for(const d of doors.inner){
    b.box(d.x,rake.high+doors.innerHeight,inner,d.w,foyer-rake.high-doors.innerHeight,.24,plaster)
    for(let i=0;i<5;i++)b.box(d.x,0,inner+.12+steps.run*(4.5-i)/5,d.w,steps.rise*(i+1)/5,steps.run/5+.005,0xa79881,'stone')
  }
  for(const x of [-7,0,7])b.box(x,foyer-.08,inner+long/2,1.2,.07,.2,0xffecc4,'light')
  // Above the foyer the wall carries on to the vault, with two projection ports.
  for(let i=-9;i<=9;i++){
    const x=i*1.1,top=vault(Math.abs(x)+.55)
    if(top>foyer)b.box(x,foyer,inner,1.1,top-foyer,.24,plaster)
  }
  for(const k of sides)b.box(k*1.6,4.9,inner-.14,.9,.55,.05,dark,'darkglass')
  // Panelled side walls, higher towards the middle of the vault.
  for(const k of sides){
    b.box(k*wall,0,(gable+s.back)/2,.1,2.15,gable-s.back,panel,'wood')
    for(let i=0;i<9;i++)b.box(k*(wall-.09),.5,-7+i*2.3,.08,1.5,1.7,board,'wood')
  }
  // Stage
  b.box(0,0,(s.front+s.back)/2,wide,s.height,deep,board,'wood')
  b.box(0,s.height-.04,(s.front+s.back)/2,wide,.05,deep,0x9b6b43,'wood')
  for(const [x,w] of pieces(proscenium)){
    const top=vault(Math.abs(x)+w/2)
    b.box(x,0,s.front-.15,w,Math.max(2.2,top),.3,plaster)
  }
  for(let i=-11;i<=11;i++){
    const x=i*.6,low=Math.abs(x)<s.opening?s.head:s.height+2.1,top=vault(Math.abs(x)+.3)
    if(top>low&&(Math.abs(x)<s.opening))b.box(x,low,s.front-.15,.6,top-low,.3,plaster)
  }
  for(const d of wingDoors)b.box(d.x,s.height+2.1,s.front-.15,d.w,Math.max(.1,vault(Math.abs(d.x)+d.w/2)-s.height-2.1),.3,plaster)
  b.box(0,s.head-.55,s.front-.42,s.opening*2,.7,.08,cloth)
  for(const k of sides)for(let i=0;i<4;i++)b.box(k*(s.opening-.25-i*.3),s.height,s.front-.45-(i%2)*.09,.32,s.head-s.height,.07,cloth)
  b.box(0,s.height,s.back,wide,vault(9.4)-s.height+2,.2,0x5d5148)
  const p=stage.backdrop
  b.box(0,p.y,p.z,p.w,p.h,.06,0x1d3d4b)
  for(const k of sides){
    const n=6
    for(let i=0;i<n;i++)b.box(k*wings.x,0,s.front+wings.run*(1-(i+.5)/n),wings.w,s.height*(i+1)/n,wings.run/n+.005,0x8a6a4c,'wood')
  }
  // Furniture
  const l=stage.lectern
  b.box(l.x,s.height,l.z,.66,1.12,.44,board,'wood')
  b.box(l.x,s.height+1.1,l.z,.76,.05,.54,0x9b6b43,'wood')
  for(const d of stage.desks)b.box(d.x,s.height,d.z,2.2,.74,.66,0x7f5a3e,'wood',d.yaw)
  b.box(soundDesk.x,rake.high,soundDesk.z,soundDesk.w,.76,soundDesk.d,0x59483a,'wood')
  b.box(soundDesk.x,rake.high+.76,soundDesk.z,1.1,.09,.5,dark,'metal')
  const side=seating.side*seating.gap
  for(let row=0;row<seating.rows;row++)for(const k of sides){
    const x=k*(seating.aisle+side/2),z=rowZ(row),y=hallFloor(z)
    b.box(x,y+seating.height-.09,z,side-.06,.09,.42,0x8a2f33)
    b.box(x,y+.42,z+.23,side-.06,.5,.07,0x8a2f33)
    for(let i=0;i<=seating.side;i+=3)b.box(k*(seating.aisle+i*seating.gap),y,z+.05,.05,.62,.4,dark,'metal')
  }
  for(const f of fans){
    b.cyl(f.x,f.y,f.z,.02,vault(f.x)-f.y,steel,.02,6,'metal')
    for(let i=0;i<3;i++)b.box(f.x+.38*Math.sin(i*pi/1.5),f.y,f.z+.38*Math.cos(i*pi/1.5),.13,.02,.62,0xcfc8b8,'metal',i*pi/1.5)
  }
  for(const k of sides)b.box(k*7.35,2.7,s.front+.12,.42,1.6,.36,dark,'metal')
}

export function auditorium(b){
  solids(b)
  outside(b)
  if(b.distant)return
  b.room(0,0,hall.inner+(hall.gable-hall.inner)/2,2*hall.wall,hall.foyer,hall.gable-hall.inner,3,.8)
  b.room(0,0,(hall.inner+hall.stage.back)/2,2*hall.wall,10.6,hall.inner-hall.stage.back,5,.7)
  b.moving('tsc-hall',()=>inside(b))
}
