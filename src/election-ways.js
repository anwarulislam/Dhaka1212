// Ways for the people of the election, so that nobody walks through a wall.
// Points are in the frame of their site, see ducsu-plan.js, madhur-plan.js.
import {F as low,hall,lobby,corridor,office,passage,collection,terrace as steps} from './ducsu-plan.js'
import {F as raised,hall as canteen,terrace} from './madhur-plan.js'

const {hypot,max}=Math
const nets={
  ducsu:{
    points:{road:[24.4,27],west:[23.7,16],north:[18.4,16.4],east:[12.6,16.4],bridge:[13.2,27],court:[13.3,10.5],door:[11.4,8.5],inner:[7.2,8.5],
      centre:[3.9,7],far:[-1.4,7.4],back:[2.4,3.1],pass:[2.4,.4],turn:[2.4,-4.5],hallway:[9.1,-4.5],sill:[9.1,-3.7],office:[9.1,-2.2],
      lobby:[15.15,-4.4],gate:[15.15,-1.3],terrace:[15.15,1.15],stage:[19.6,1.35],foot:[14.1,4.3],kiosk:[11.4,4.5],
      way:[15.75,-5.6],room:[15.75,-7.1],cases:[16.6,-8.3],edge:[22.7,4.6],
      booth:[3.6,11.3],side:[6.9,11.2],gap:[7.92,-1.5],behind:[7.92,1]},
    links:'road-west west-north north-east east-bridge road-bridge east-court north-court court-door door-inner inner-centre centre-far centre-back back-pass pass-turn turn-hallway hallway-lobby hallway-sill sill-office lobby-gate gate-terrace terrace-stage terrace-foot foot-court foot-kiosk kiosk-door lobby-way way-room room-cases west-edge edge-foot inner-side side-booth booth-centre office-gap gap-behind'
  },
  modhu:{
    points:{road:[-3.4,14.4],north:[-9,14.4],south:[9.4,13],steps:[0,10.6],door:[0,7.9],hall:[0,6.4],a:[0,3.65],b:[0,.84],c:[0,-2],d:[0,-4.82],
      till:[2.7,-5.4],kitchen:[2.7,-8],one:[4.1,.84],out1:[6.75,.84],lawn1:[9.2,.84],two:[4.1,-4.82],out2:[6.75,-4.82],lawn2:[9.2,-4.82],
      corner:[15.9,9.6],lane:[15.6,2.6],tree:[9.1,-1.9],w1:[-4.15,3.65],w2:[-4.15,.84],w3:[-4.15,-2],w4:[-4.15,-4.82],e1:[4.15,3.65],e3:[4.15,-2],
      sun:[7.05,3.5],shade:[7.1,-7.1]},
    links:'road-north road-steps road-south south-corner corner-lane lane-lawn1 steps-door door-hall hall-a a-b b-c c-d d-till till-kitchen b-one one-out1 out1-lawn1 d-two two-out2 out2-lawn2 lawn1-tree tree-lawn2 a-w1 b-w2 c-w3 d-w4 a-e1 c-e3 out1-sun out2-shade'
  }
}
for(const net of Object.values(nets)){
  net.next=Object.fromEntries(Object.keys(net.points).map(k=>[k,[]]))
  for(const link of net.links.split(' ')){const [a,b]=link.split('-');net.next[a].push(b);net.next[b].push(a)}
}
export {nets}
// Height underfoot, without asking for the collision of a whole building.
const between=(v,[a,b],r=0)=>v>=a-r&&v<=b+r
export const treads={
  ducsu(u,v){
    if(between(u,hall.u,.3)&&between(v,hall.v,.2))return low
    if(u>hall.u[1]&&u<hall.u[1]+1.25&&Math.abs(v-hall.door.v)<1.2)return low*(1-max(0,u-hall.u[1]-.25)/1)
    if(between(u,steps.u)&&v>-2&&v<=steps.v[1])return low
    if(between(u,steps.u)&&v>steps.v[1]&&v<steps.v[1]+.95)return low*(1-(v-steps.v[1])/.95)
    if([lobby,corridor,office,passage].some(r=>between(u,r.u,.3)&&between(v,r.v,.3)))return low
    if(between(u,collection.u,.2)&&between(v,collection.v,.4))return low
    return 0
  },
  modhu(u,v){
    if(between(u,canteen.u,.1)&&between(v,canteen.v,.05))return raised
    if(Math.abs(u)<1.3&&v>canteen.v[1]&&v<canteen.v[1]+1.25)return raised*(1-(v-canteen.v[1])/1.25)
    if(between(u,terrace.u)&&between(v,terrace.v))return raised
    if(u>terrace.u[1]&&u<terrace.u[1]+.86&&[.84,-4.82].some(k=>Math.abs(v-k)<1.1))return raised*(1-(u-terrace.u[1])/.86)
    return 0
  }
}
const nearest=(net,[u,v],y,level)=>{
  let best,d=1e9
  for(const [k,p] of Object.entries(net.points)){
    // Only a point on the same floor, or somebody would climb a wall.
    const l=hypot(p[0]-u,p[1]-v)+(Math.abs(level(...p)-y)>.3?40:0)
    if(l<d){d=l;best=k}
  }
  return best
}
// The shortest list of points from one place to another. `near` and `last`
// name the net point beside each end when the nearest is behind a wall.
export function wayTo(site,from,to,{near,last}={}){
  const net=nets[site]
  if(!net||hypot(from[0]-to[0],from[1]-to[1])<2.2&&!near&&!last)return [to]
  const level=treads[site],a=near||nearest(net,from,level(...from),level),z=last||nearest(net,to,level(...to),level)
  const cost={[a]:0},prev={},open=[a]
  while(open.length){
    open.sort((p,q)=>cost[p]-cost[q])
    const k=open.shift()
    if(k===z)break
    for(const n of net.next[k]){
      const c=cost[k]+hypot(net.points[k][0]-net.points[n][0],net.points[k][1]-net.points[n][1])
      if(c<(cost[n]??1e9)){cost[n]=c;prev[n]=k;open.push(n)}
    }
  }
  const list=[]
  for(let k=z;k;k=prev[k])list.unshift(net.points[k])
  // Do not walk back to a point that lies behind.
  while(list.length>1&&hypot(from[0]-list[1][0],from[1]-list[1][1])<hypot(list[0][0]-list[1][0],list[0][1]-list[1][1])&&!near)list.shift()
  return [...list,to]
}
