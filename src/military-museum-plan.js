// The Bangladesh Military Museum beside the planetarium: where everything
// stands and when its gate is open. Outlines come from the city's map data
// (OpenStreetMap, ODbL) and from the "site map" board at its entrance, heights
// and materials from photographs. `u` runs along the avenue to the west and
// `v` towards it, in metres from the middle of the first plan of the plot.
import {time,dayOf,between,ground as beside,westWall,within} from './novotheatre-plan.js'

const {atan2,cos,hypot,max,min,PI,sin}=Math
export const lot={x:-1462.5,z:-446.5,yaw:2.9606}
const s0=sin(lot.yaw),c0=cos(lot.yaw)
export const toWorld=(u,v)=>[lot.x+c0*u+s0*v,lot.z-s0*u+c0*v]
export const toLot=(x,z)=>[(x-lot.x)*c0-(z-lot.z)*s0,(x-lot.x)*s0+(z-lot.z)*c0]
// The land of the site in the same metres. In the west it ends before a lane.
export const land={u:-2,v:1.55,w:186,d:147.1,yaw:lot.yaw}
const smooth=t=>t*t*(3-2*t)
const table=(list,x)=>{const i=list.findIndex(p=>p[0]>=x);if(i<0)return list.at(-1)[1];if(!i)return list[0][1];const [a,p]=list[i-1],[b,q]=list[i];return p+(q-p)*smooth((x-a)/(b-a))}

// ----- the long wall -----
// Its face is a piece of a very large circle. `t` is the place on it, counted
// in metres from its middle to the west.
export const arc={u:7,v:-157.7,r:157,from:-46.5,to:58.3}         // its west end runs into the dome
export const face=(t,out=0)=>{const a=t/arc.r;return [arc.u+(arc.r+out)*sin(a),arc.v+(arc.r+out)*cos(a)]}
export const faceYaw=t=>t/arc.r
export const soffit=3.95,lean=.075                          // metres back for every metre up
export const crown=t=>table([[-46.5,6.6],[-36,7.7],[-26,9.4],[-15,10.7],[0,11.6],[14,11.6],[30,11.2],[58.3,10.3]],t)
// In the east a lower wall stands in front of it and carries the jet.
export const front2={from:-15.4,to:-50.4,out:1.7,high:5.8,low:0}
export const recess=6.4,pillars=[43,34.8,26.6,18.4,10.2,2,-6.2]
export const entrance={t:14.3,w:5.2,h:2.85}
export const bodyLine=[[-13.2,-37.2],[-7.8,-34.9],[1.5,-35.5],[15.4,-38.5],[22.1,-42],[38.4,-46.7],[47.2,-47.2],[53.5,-46.6],[58.2,-44.7],[61.6,-41.5]]
// The glass dome stands with its foot in the pond.
export const bowl={u:66.5,v:-13.7,r:12.6,y:.4,foot:.4}
// A slanted block of slabs with a large window, west of the dome.
export const bastion={ring:[[73.4,-3.6],[82.6,1.4],[90.2,-10.4],[81,-20.5]],high:9.6}
export const upper=[{ring:[[66,-22],[88,-19.5],[89,-34],[66,-42]],high:10.4},{ring:[[60,-27],[80,-25],[80,-38],[60,-40]],high:13.6}]
export const drum={u:64.9,v:-48,r:7.7,high:9}

// ----- water, plaza and lawn -----
export const pond={ring:[[78.4,1.6],[79.9,49.6],[38.3,50],[38.4,-3.9],[53.4,-8.6]],y:1,rim:1.08}
export const seatWall=[[36.5,49.4],[36.6,3]]
export const plaza=[[8.8,58],[34,58],[36.2,51.6],[38.3,51.6],[38.4,-8],[-10.5,-8],[-10.5,3.2],[-1.6,3.2],[8.8,3.8]]
export const lawn=[[8.8,4],[9.1,42],[-49.8,42.3],[-28.4,37.8],[-16.6,31.8],[-13.4,28.6],[-12.4,22.4],[-9.2,14.4],[-1.4,4.4]]
export const strip=[[9.2,58.2],[-69.6,58.9],[-69.4,48.5],[9.1,48.4]]
export const beds=[[[9.4,10],[12.4,10],[12.4,38],[9.4,38]],[[8,48.6],[8,51.8],[-30,51.9],[-30,48.8]]]
export const mural={u:-5.6,v:9.4,yaw:-.36,w:4.6,h:7.5}
// The figures on the lawn: a pose, a place and a direction.
export const soldiers=[['signal',-10.2,33.4,-.5],['crawl',-6.2,31.6,-1.15],['kneel',.6,27,.95],['stand',4.8,24.6,.75],['kneel',6.2,26.2,.62]]

// ----- the lake and the ring of grass above it -----
export const lake={u:-50.2,v:-23.1,r:29.4,y:.14}
export const promenade={from:29.9,to:41,y:.34,past:32*PI/180}    // it goes on past the end of the ring
export const ring={from:36,to:43.8,y:2.9,slab:.55,start:35.4*PI/180,end:262*PI/180}
export const around=(r,a)=>[lake.u+r*cos(a),lake.v+r*sin(a)]
export const polar=(u,v)=>[hypot(u-lake.u,v-lake.v),atan2(v-lake.v,u-lake.u)]
// A ramp of brick follows the ring from the plaza and joins it at the top.
export const ramp={from:45.2,to:49.4,start:30.6*PI/180,end:87*PI/180,landing:97*PI/180}
export const rampAt=a=>ring.y*min(1,max(0,(a-ramp.start)/(ramp.end-ramp.start)))
const deg=PI/180
// What stands on the ring. The official gallery page counts seven tanks, two
// carriers, two guns, two aircraft and two pieces of the navy out of doors.
export const relics=[
  {kind:'gunner',a:46*deg,r:41,turn:.2},{kind:'carrier',a:58*deg,r:41.1,turn:-.1},{kind:'light',a:70*deg,r:41,turn:.12},
  {kind:'medium',a:104*deg,r:41,turn:0},{kind:'light',a:118*deg,r:41,turn:.15},{kind:'medium',a:131*deg,r:41.1,turn:-.12},
  {kind:'missiles',a:145*deg,r:40.8,turn:0},{kind:'cannon',a:157*deg,r:41,turn:.3},{kind:'light',a:169*deg,r:41,turn:.1},{kind:'medium',a:183*deg,r:41,turn:0},{kind:'cannon',a:195*deg,r:41,turn:-.2},{kind:'light',a:206*deg,r:41,turn:.1},{kind:'fighter',a:226*deg,r:41,turn:PI},{kind:'naval',a:245*deg,r:40.6,turn:.2}]
export const ships=[{kind:'frigate',u:-49,v:-13,yaw:1.32},{kind:'patrol',u:-60.5,v:-27,yaw:1.05},{kind:'launch',u:-66,v:-10.5,yaw:2.2},{kind:'submarine',u:-54,v:-38.5,yaw:1.75}]
export const jet={t:-36.5,y:front2.high+.75,yaw:-.28}

// ----- the edge of the plot -----
// No fence stands along the avenue. A trench keeps people out, and the way in
// leads across it. Behind it in the west lies the pond.
export const trench={deep:1.8,out:66.2,in:61.8,parts:[[-70.4,21.6],[34.6,88.4]]}
export const bridge={from:21.6,to:34.6,gate:60.2}
export const kiosk={u:19.4,v:57.4,w:2.8,d:2.4}
export const sign={u:36.9,v:57.8,w:3.4}
export const board={u:12.6,v:53.8,yaw:1.3}
export const drive=[[-77.2,75.2],[-77.4,45.7],[-86,31],[-97.4,19],[-104,4],[-111.6,-15.6],[-116.6,-32.3],[-114.4,-58.4],[-114.4,-67]]
export const barrier={u:-77.3,v:57.5}
export const service=[[8.8,43],[-74.8,43.6],[-74.8,48],[8.8,47.8]]
// Both plain walls end at the wall of the planetarium. The lane leaves behind
// the house through a gate of sheet steel that is kept shut.
const next=p=>toLot(...beside.to(...p)),[near,rear]=between.map(l=>l.map(next))
export const laneGate={u:-114.4,v:rear[0][1],w:5.6}
export const walls=[[[88.6,61],[89.4,30],[90.2,0],[90.2,-66]],[[90.2,-66],[-94.4,-68],[-94.4,rear[0][1]],[laneGate.u+laneGate.w/2,laneGate.v]],[[laneGate.u-laneGate.w/2,laneGate.v],rear[1]],[[-81.2,61.6],near[1]]]
// The line round the grounds: walls, the boom on the lane, the gate on the bridge.
export const fence=[[88.6,60],...walls[0].slice(1),...walls[1].slice(1,3),...westWall.slice(2).reverse().map(next),near[1],[-81.2,61.6],[-81.2,57.5],[-73.8,57.5],[-70.5,60]]
export const enclosed=(u,v)=>within(fence,u,v)
// Low walls close the gaps beside the trench and the barrier. Hedges keep
// visitors out of the yard in the east and from behind the house, and a gate
// of tubes stands across the service road.
export const low=[[[-81.2,61.4],[-81.2,58.2]],[[-74,57.6],[-70.5,61.7]],[[-70.5,61.6],[-70.5,66.8]],[[88.5,61],[88.5,66.8]]]
export const hedges=[[[-70.8,61.2],[-70.8,48.9]],[[-70.8,42.7],[-70.8,16.4]],[[79.2,2],[89.9,2.6]]]
export const yardGate={u:-70.8,v:45.8,w:6}
export const spawn=[28.1,69.4],guardAt=[33.1,63.4]
export const bollards=[23.6,25.4,27.2,29,30.8,32.6].map(u=>[u,58.7])
// Large trees in the west, in front of the houses there, and a belt between
// the ring and the planetarium. The front stays open to the avenue.
export const woods={
  trees:[[85,56,9],[84,47,10.6],[86.5,39,11.4],[84.4,31,12],[87,22,11.6],[85,13,12.4],[87.6,5,11],[88,-14,12.4],[87.4,-26,11.4],[84,-40,12],[74,-52,11.4],[4,-50,11],[-12,-52,10],[-24,-60,10.6],
    [-84,47,7.6],[-90,38,8.4],[-86,58,6.8],[-91.6,28,8.8],[-72,30,5.4],[-78,24,6],[33.6,37,3.6],[33.2,25,3.8],[33.4,13,3.5],[-40,51.4,3.7],[-54,51.6,3.5],[-66,51.4,3.8]],
  palms:[[-64.4,40.8,6.6],[-57.6,41.4,7.4],[-50.4,46,6.8]]}

// ----- opening hours -----
// From the museum's own website, read in December 2026: closed on Wednesdays
// and public holidays except 26 March and 16 December, on Fridays only in the
// afternoon. These are the holidays with a fixed date in the government's list
// for 2026. The two Eids come from the calendar of the game.
const hours=w=>w===3?null:w===5?[900,1140]:w===6?[630,1140]:[630,1080],holidays=['02-21','04-14','05-01','08-05','12-25']
export function museumDay(ordinal){
  const w=dayOf(ordinal),h=hours(w)
  return h&&!holidays.includes(new Date(ordinal*864e5).toISOString().slice(5,10))?{spans:[h],shows:[]}:{off:h?'holiday':'wednesday',spans:[],shows:[]}
}
export function museumState(clock){
  const day=museumDay(clock.ordinal),m=clock.minute
  if(day.off||clock.eid)return {...day,off:day.off||'holiday',open:false,state:'off'}
  const [a,b]=day.spans[0]
  return {...day,open:m>=a&&m<b,state:m<a?'early':m>=b?'late':m>=b-20?'soon':'open',from:m<a?a:undefined,until:m<b?b:undefined}
}
export const today=clock=>{const s=museumState(clock),[a,b]=s.spans[0]||[];return s.off?'Next door the Military Museum is closed.':s.state==='late'?'The Military Museum next door has closed.':'Military Museum next door '+time(a)+' to '+time(b)+'.'}
