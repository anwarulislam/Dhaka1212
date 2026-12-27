// Where the election puts things up. All points are in the frame of their
// site, see ducsu-plan.js and madhur-plan.js. The real poll of 2025 used
// eight centres. Ours has four, at places a visitor can find: that much is
// taken from the process, the exact spots are ours.
import * as ducsu from './ducsu-plan.js'
import * as madhur from './madhur-plan.js'

const {PI,sin,cos}=Math
const noise=n=>{const x=sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)}
// A desk, two booths and a box under a cloth roof. The front looks to +v.
function popup(site,u,v,bn,en){
  return {site,bn,en,y:0,
    desk:{u,v},officer:{u,v:v-.78,yaw:PI},clerk:{u:u+1.15,v:v-.78,yaw:PI},ask:{u,v:v+.95,yaw:0},
    booths:[{u:u-2.35,v:v-.75,yaw:0},{u:u-3.55,v:v-.75,yaw:0}],box:{u:u-1.35,v:v+1.45,yaw:0},agent:{u:u+2.3,v:v-.5,yaw:PI-.4},steward:{u:u+1.75,v:v+2.1,yaw:PI-.6},
    queue:[[u+.25,v+2],[u+.62,v+2.75],[u+1.05,v+3.45],[u+1.5,v+4.1],[u+2,v+4.75],[u+2.5,v+5.4]],
    round:[[u-1.5,v+.9]],past:[[[u-2.6,v+1.7]]],exit:[[u-2.4,v+2.7],[u-3.4,v+6]],go:[],come:[],
    board:{u:u+3.3,v:v+1.2,yaw:0},canopy:{u:u-1,v:v+.1,w:7.4,d:4.6}}
}
export const polls={
  ducsu:{site:'ducsu',bn:'ডাকসু হলরুম',en:'DUCSU hall',y:ducsu.F,...ducsu.poll,booths:ducsu.poll.booths.map(b=>({...b,yaw:PI})),box:{...ducsu.poll.box,yaw:PI/2},
    steward:{u:10.55,v:7.15,yaw:-2.2},round:[],past:[[[5.7,9.7]],[[3.6,11.2],[3.6,9.6]],[[3.6,10.4]]],exit:[[4.6,9.1],[7.2,9.05],[9.2,9.05],[10,9.95],[11.6,11.2],[12.8,16.2]],
    go:[[18.4,16.8],[24.4,16.4],[25.9,8],[25.9,-14]],come:[[25.4,-12],[25.2,8],[24,12.6],[18.2,11.6]],board:{u:12.6,v:5.6,yaw:PI/2}},
  modhu:{site:'modhu',bn:'মধুর ক্যান্টিনের আমতলা',en:'Under the mango tree at Modhur',y:0,...madhur.poll,booths:madhur.poll.booths.map(b=>({...b,yaw:-PI/2})),box:{...madhur.poll.box,yaw:PI},
    steward:{u:8.7,v:-.75,yaw:-1.9},round:[[10.35,-.95],[12.7,-1.25],[13.35,.2]],past:[[]],exit:[[14.5,2.4],[15,3.7],[15.9,9.6]],
    go:[[16.2,13.4],[34,13.6]],come:[[33,13.2],[16.6,12.8],[16.4,3],[16.3,-4],[13.6,-6.6],[9.8,-6.2]],canopy:{u:12.95,v:-.1,w:5.4,d:4.7}},
  arts:popup('arts',-17,49,'কলা ভবনের সামনে','In front of the Arts Building'),
  library:popup('library',-9.5,28.5,'লাইব্রেরি চত্বর','Library forecourt')
}
polls.arts.go=[[-19.6,60],[-6,66]];polls.arts.come=[[-3,66],[-13.6,61],[-13.8,56]]
polls.library.go=[[-13.2,36],[-3,37.4]];polls.library.come=[[4,37],[-3,35.2]]
// How a voter gets about: `come` leads to the end of the queue, `round` from
// the desk to the booths, `past` from each booth to the box, then `exit` and
// `go`. These are the legs in between, without the places themselves.
// Where a voter stands: `yaw` is the way they look, so the spot is behind it.
export const before=(p,d)=>({u:p.u+sin(p.yaw)*d,v:p.v+cos(p.yaw)*d,yaw:p.yaw})
export const atBooth=(p,i)=>({...before(p.booths[i%p.booths.length],.66),y:p.y})
export const atBox=p=>({...before(p.box,.68),y:p.y})
export const atDesk=p=>({u:p.ask.u,v:p.ask.v,yaw:Math.atan2(p.ask.u-p.officer.u,p.ask.v-p.officer.v),y:p.y})
export const pollList=Object.entries(polls).map(([id,p])=>({id,...p}))

// Bamboo frames with posters, and strings of posters between the trees.
export const frames=[
  {site:'ducsu',u:24.05,v:6.6,yaw:-PI/2,n:3},{site:'ducsu',u:5.4,v:19.6,yaw:PI,n:3},{site:'ducsu',u:19.6,v:20.4,yaw:PI,n:2},
  {site:'modhu',u:-4.9,v:10.9,yaw:0,n:2},{site:'modhu',u:9.1,v:-7.6,yaw:-PI/2,n:3}
]
export const strings=[
  {site:'ducsu',a:[9.9,3.7,21.4],b:[23.4,3.5,20.9],pole:1},{site:'ducsu',a:[9.9,3.4,21.4],b:[10.4,3.6,13.9],pole:0},{site:'ducsu',a:[2.6,3.6,21.9],b:[9.9,3.6,21.4],pole:-1},
  {site:'modhu',a:[12.4,3.1,-3.2],b:[7.4,3.3,-10.4],pole:-1},{site:'modhu',a:[-9.6,3.2,-4.6],b:[-13.8,3.2,4.8],pole:-1}
]
// People with a bundle of paper. `kind` stands beside a path, not on it.
export const givers={
  ducsu:[{u:21.7,v:15.4,yaw:-2.4},{u:12.2,v:17.9,yaw:2.7}],
  modhu:[{u:2.3,v:12.1,yaw:-2.6}]
}
// Leaflets that people let go. Denser along the paths that everybody takes.
export function litter(site,count){
  const lanes=site==='ducsu'?[[[23,16.7],[-6,16.7],1.6],[[18.4,16],[14.6,4],2.2],[[13,16],[11,9],1.2],[[24.6,26],[24.6,0],1.1]]:[[[0,14],[0,9.6],1.5],[[-9,13.8],[9,13.8],1],[[9.2,3],[9.1,-7],1.4]]
  return Array.from({length:count},(_,i)=>{
    const [[a,b],[c,d],w]=lanes[i%lanes.length],t=noise(i*3.7),s=noise(i*1.3+5)+noise(i*2.9+1)-1
    const l=Math.hypot(c-a,d-b)
    return {u:a+(c-a)*t+(d-b)/l*s*w,v:b+(d-b)*t-(c-a)/l*s*w,yaw:noise(i*7.1)*6.28,c:i*5%6,order:noise(i*11.3)}
  }).sort((p,q)=>p.order-q.order)
}

// Standing room. The aisle from the road to the steps stays open.
const spread=(list,seed,j=.16)=>list.map(([u,v,yaw],i)=>({u:u+(noise(seed+i*1.7)-.5)*2*j,v:v+(noise(seed+i*2.3+4)-.5)*2*j,yaw:yaw+(noise(seed+i*3.1)-.5)*.5,seed:Math.floor(seed*31+i*7)}))
const face=(u,v,[a,b])=>Math.atan2(u-a,v-b)
// One of the crowd who has something to say when the result is out.
export const caller={u:17.6,v:5}
// In front of the projector screen, clear of the way into the hall.
const screen=spread([[12.7,3.6],[13.5,4.4],[12.9,5.4],[13.9,5.7],[14.8,4.9],[13.3,6.4],[14.5,6.6],[15.5,5.9],[15.7,4.4],[14.7,3.5],[16.5,5.2],[15.4,7.1]].map(([u,v])=>[u,v,face(u,v,[9.42,5.05])]),2.3,.1)
const room=(q,list,d)=>list.every(p=>Math.hypot(q.u-p.u,q.v-p.v)>d)
export const standing={
  // Late arrivals behind the chairs of the forum, in two loose rows.
  forum:spread([...Array(9)].flatMap((_,i)=>[[14.6+i*.94,13.25,0],[15+i*.94,14.05,0]]).filter(([u])=>Math.abs(u-18.4)>.62),3.1),
  // Everybody who waits for the result, with elbow room round the caller and
  // round those who still watch the screen when the square fills.
  result:spread([...Array(8)].flatMap((_,r)=>[...Array(11)].map((_,i)=>[14.1+i*.8+.4*(r%2),4.9+r*.86,0])).filter(([u])=>Math.abs(u-18.4)>.66&&u<23).map(([u,v])=>[u,v,face(u,v,[18.6,1.4])]),5.7).filter(q=>room(q,[caller],.8)&&room(q,screen,.6)),
  screen,
  // Inside, behind the rope, reading the strokes as they come.
  hall:spread([[-3.4,5.6],[-1.7,5],[-.8,5.2],[.1,5],[1,5.4],[-1.3,5.9],[-.4,6.1],[.6,6.2],[-3.9,6.6],[1.7,6]].map(([u,v])=>[u,v,face(u,v,[-.75,1.98])]),4.9,.1)
}
export const waiting={
  // Late bus: a loose line along the kerb. Filled in by election-effects.js.
  print:spread([[11.9,4.7,0],[12.5,5.3,.2],[11.1,5.2,-.1]],6.3,.06)
}
