// What it is like to be in the TSC hall: where a visitor stands, what they
// hear from there, where they can sit and what the camera may see. No scene
// objects here, so all of it can be tested. Hall frame, see du-plan.js.
import {hall,horn,seats,seatById,seating,speakers,toHall,toPlot,vault} from './du-plan.js'

const {abs,min,max,hypot,sin,cos}=Math
const sat=v=>min(1,max(0,v)),smooth=(a,b,x)=>{const t=sat((x-a)/(b-a));return t*t*(3-2*t)}

// stage, hall, foyer, porch, lawn, or the street in front of the gate.
export function zoneOf(x,z,y=0){
  if(y>8||y<-1)return 'away'
  if(abs(x)<hall.wall+.05){
    if(z>=-hall.gable&&z<hall.stage.front)return 'stage'
    if(z>=hall.stage.front&&z<hall.inner)return 'hall'
    if(z>=hall.inner&&z<hall.gable)return 'foyer'
  }
  const [u,v]=toPlot(x,z)
  if(z>=hall.gable&&z<hall.canopy.to+.3&&abs(x)<hall.canopy.half)return 'porch'
  if(abs(u)<48&&v>-52&&v<33)return 'lawn'
  return 'street'
}
export const within=zone=>zone==='stage'||zone==='hall'||zone==='foyer'

// Loudness, side and colour of the microphone for a listener. `yaw` is the
// way they look, in the hall frame. The hall is even and close. The foyer
// hears it through the doors, the lawn through brick. The horn on the arcade
// carries a thin voice to the gate.
export function soundAt(zone,x,z,yaw,out={}){
  const c=cos(yaw),s=sin(yaw)
  const side=(sx,sz)=>{const dx=sx-x,dz=sz-z,d=hypot(dx,dz);return [d,(dx*c-dz*s)/max(d,2)]}
  const [dl,pl]=side(-7.35,-9.35),[dr,pr]=side(7.35,-9.35)
  const [hx,hz]=toHall(horn.u,horn.v),[dh,ph]=side(hx,hz)
  const [u,v]=toPlot(x,z)
  let left=0,right=0,room=0,tone=18000
  if(zone==='hall'||zone==='stage'){
    const near=d=>.16+.6/(1+(d/9.5)**2)
    left=near(dl);right=near(dr);room=.16+.009*max(0,z+9)
    tone=zone==='stage'?5200:15500-260*max(0,z+9)
  }else if(zone==='foyer'){
    const door=min(...hall.doors.inner.map(o=>abs(x-o.x)))
    left=right=.12+.1*sat(1-door/3);room=.2;tone=2300+1500*sat(1-door/3)
  }else{
    // Through the open front doors, then through the walls.
    const d=hypot(max(0,abs(x)-7),max(0,z-hall.gable))
    left=right=.13*Math.exp(-d/8);room=left*.8;tone=1250
  }
  // The horn points at the gate, along +v of the plot.
  const ahead=sat(.5+.5*(v-horn.v)/max(dh,.1)),open=within(zone)?zone==='foyer'?.16:0:1
  const thin=open*.46*(.3+.7*ahead)/(1+(dh/13)**2)*(1-smooth(46,72,dh))
  out.left=left;out.right=right;out.panL=max(-.8,min(.8,pl*.85));out.panR=max(-.8,min(.8,pr*.85))
  out.horn=thin;out.hornPan=max(-.8,min(.8,ph*.8));out.room=room;out.tone=tone
  out.level=max(left,right,thin)
  // The radio and the street step back for somebody who came to listen.
  out.quiet=zone==='hall'||zone==='stage'?.1:zone==='foyer'?.3:1-.55*sat(thin/.35)
  out.hush=zone==='hall'||zone==='stage'?.14:zone==='foyer'?.42:1
  return out
}

// The free seat a visitor would drop into: in reach, nearest, and rather the
// one they are facing. `free(id)` knows who sits where. From an aisle the
// first free seat of the row will do, without squeezing in by hand.
export const reach=1.32
export function seatNear(x,z,yaw,free,limit=reach){
  if(abs(x)>hall.wall||z<hall.stage.front||z>hall.inner)return null
  let best=null,score=limit
  const across=abs(x)<seating.aisle||abs(x)>seating.aisle+seating.side*seating.gap?.32:1
  const row=Math.round((z-seating.first)/seating.pitch)
  for(let r=max(0,row-1);r<=min(seating.rows-1,row+1);r++)for(let n=1;n<=seating.side*2;n++){
    const s=seats[r*seating.side*2+n-1],dx=(s.x-x)*across,dz=s.z-.3-z,d=hypot(dx,dz)
    // Not over the back of a row: you sit down from the gap in front of it.
    if(d>=limit||dz<-.62||!free(s.id))continue
    const facing=d<.3?1:(-dx*sin(yaw)-dz*cos(yaw))/d
    const rank=d-(across<1?.6:.22)*facing
    if(rank<score){score=rank;best=s}
  }
  return best
}
// Where the body waits while its owner sits. Always a legal place to stand.
export const footing=seat=>[seat.x,seat.aisle[1]]

// May the camera stand here? Over the seats, yes. In a wall, no.
export function open(x,z){
  const a=abs(x),{doors,stage,inner,gable,wall}=hall
  if(z>gable-.3)return z<gable+.45&&doors.street.some(d=>abs(x-d.x)<d.w/2-.15)?true:z>gable+.45?undefined:false
  if(a>wall-.32||z<stage.back+.35)return false
  if(abs(z-inner)<.42)return doors.inner.some(d=>abs(x-d.x)<d.w/2-.18)
  if(z<stage.front+.3&&z>stage.front-.62)return a<stage.opening-.25||abs(a-hall.wings.x)<hall.wings.w/2-.15
  return true
}

// The camera follows a visitor 2.3 m above the floor. Along the side walls the
// vault is lower than that, so keep it under the lining. `p` is changed.
export function underVault(p){
  const side=min(9.9,hall.wall-.2)
  p.x=max(-side,min(side,p.x));p.y=min(p.y,vault(p.x)-.2)
  return p
}

// Eye and aim of the seated views, in the hall frame. `turn` is where the
// player looks and `tilt` how far down.
export function seatedView(seat,turn,tilt,out){
  // The camera floats behind the shoulder, over whoever sits in the back.
  const back=1.18-.32*sat(-cos(turn)),y=seat.y+1.6+.12*sat(cos(turn))
  out.eye=[seat.x+back*sin(turn)+.31*cos(turn),y,seat.z+.05+back*cos(turn)-.31*sin(turn)]
  out.eye[0]=max(-hall.wall+.35,min(hall.wall-.35,out.eye[0]))
  const down=.07+tilt*.8
  out.at=[out.eye[0]-10*sin(turn),out.eye[1]-10*down,out.eye[2]-10*cos(turn)]
  out.fov=48
  return out
}
// A second camera near the stage for whoever is speaking, drifting slowly.
export function speakerView(spot,time,portrait,out){
  const away=spot.kind==='floor'?-1:1,side=spot.x>.4?-1:1,far=(spot.kind==='desk'?3.5:3.9)*(portrait?1.25:1)
  const swing=side*(.42+.05*sin(time*.11)),y=(spot.y??0)+(spot.kind==='desk'?1.2:1.5)
  out.eye=[spot.x+far*sin(swing),y+.12+.03*sin(time*.19),spot.z+away*far*cos(swing)]
  out.at=[spot.x+side*.35,y-.04,spot.z]
  out.fov=portrait?44:34
  return out
}
export function roomView(time,portrait,out){
  const x=6.4*sin(time*.045+1.1)
  out.eye=[x,3.35,-8.4];out.at=[x*.25,1.25,1.5]
  out.fov=portrait?74:58
  return out
}
export {seatById,speakers}
