// Where everything is at the two arrivals canopies of Terminals 1 and 2, and
// at the small one of Terminal 3: rail, places to wait, the ways people take
// and the bays. The terminal draws its rails and kerbs from the same numbers
// that people walk by, see airport-legacy.js.
//
// A canopy has its own frame: x runs along the building from the middle of
// the door, in the direction of the traffic, z away from the building as in
// the frame of the site. The car lane is one lane for both canopies.
export const doorAt=54                                 // Canopy 1 at u -54, Canopy 2 at u 54
// The rail in front of the relatives, with the way out in its middle.
export const rail={z:18.4,from:3.4,to:10.6,back:17.45}
export const portal={z:1.6,gap:1.5,to:5.4,high:2.72}
export const kerb=27.4
// Four bays between two pairs of crossings, long enough to drive in and out
// past a neighbour. 1–2 and 15–16 taxis, 7–10 cars called by phone, and the
// rest is for people who are being fetched.
// Cars stop half a metre past the middle, so there is room for a trolley.
export const bayLength=8.75,bayZ=30.35,laneZ=36.4,ahead=.5
const starts=[-98,-42,7,63]
export const bays=starts.flatMap((u,k)=>[0,1,2,3].map(i=>{
  const no=k*4+i+1
  return {no,u:u+bayLength*(i+.5),use:no<3||no>14?'taxi':no>6&&no<11?'ride':'pickup',canopy:no<9?1:2}
}))
export const bayLines=starts.flatMap(u=>[0,1,2,3,4].map(i=>u+i*bayLength))
// Posts at the kerb leave the way to the boot free. The last one has the number.
export const posts=[-1.5,.5,2.5]
export const bay=no=>bays[no-1]

// Which side of a canopy faces its taxi rank: canopy 1 upstream, 2 downstream.
const canopy=(id,u,out)=>({
  id,u,out,site:'airport',door:15,
  // Relatives stand behind the rail in groups of up to three. The gap between
  // two groups is just wide enough for one more, the player.
  stands:[-4.8,4.8,-7.1,7.1,-9.4,9.4].map(x=>({x,z:18.9})),
  squeeze:[-5.95,5.95,-8.25,8.25].map(x=>({x,z:18.92})),
  boards:[[-3.85,19.4],[3.85,19.4],[-3.65,20.4],[3.65,20.4]].map(([x,z])=>({x,z})),
  // Second row, for whoever comes early.
  early:[[-12.3,18.95],[12.3,18.95],[-14.4,19.9],[14.4,19.9]].map(([x,z])=>({x,z})),
  // Where a family has room to meet: behind the people at the rail.
  spots:[-6.3,6.3,-10.7,10.7].map(x=>({x,z:21.4})),
  racks:[-7.4,7.4].map(x=>({x,z:16.15})),
  returns:[-18,18].map(x=>({x,z:24})),
  taxi:{x:17.2*out,z:16.55},info:{x:-14.6*out,z:16.55},tea:{x:-20.4*out,z:16.55},
  benches:[[-24.6*out,18.6],[24.6*out,18.6]],
  marshal:[[9.4,26.75],[-11.6,26.75]],guard:[2.95*out,17.75],
  // Two parties with their trolleys, one behind the other.
  queue:[17.95,20.1].map(z=>({x:17.2*out,z})),
  // The shuttle stops beyond the crossing, its front door at the queue. The
  // airport road is not quite parallel to the building, hence two edges.
  bus:{x:8.6,z:62.8},edge:id===1?60.88:61.45,shelter:{x:7.4,z:58.1},busQueue:[0,1,2,3,4,5].map(i=>[11.7-i*.86,59.95]),
  finger:{x:4.7,z:45.1},
  bays:bays.filter(b=>b.canopy===id)
})
export const canopies=[canopy(1,-doorAt,-1),canopy(2,doorAt,1)]

// ---- Ways ----------------------------------------------------------------
// A way ends where the trolley comes to a halt, or its owner without one.
//
// Between the rail and the kerb there are three strips: the relatives at the
// rail with room to meet behind them, a passage in front of the columns, and
// the corridor along the kerb, where people going out keep to the building
// and people going back to the crossing keep to the road. Whoever comes from
// the ends of the building uses none of them, but the porch along the glass.
export const passage=23,outward=25.15,inward=26,parked=26.85,porch=21
// From behind the customs screen to the gap in the rail. `lane` spreads the
// parties over the width of the door.
export const wayOut=(c,lane=0)=>[[3.2*c.out,.35],[1.05*c.out,.2],[.35*c.out,1.6],[.2*c.out+lane*.5,7],[lane*.8,14.9],[lane*.9,18.6]]
// On to the place where the family meets, the trolley on the side away from
// the rail.
export function toSpot(c,k,lane=0){
  const s=c.spots[k],q=Math.sign(s.x),x=s.x-q*.55,z=s.z+.62
  return k<2?[[lane*.9,18.6],[q*1.35,20.2],[q*2.9,21.7],[x-q*1.4,z],[x,z]]
    :[...toPassage(q,lane),[x-q*2.9,passage],[x-q*1.2,z+.12],[x,z]]
}
const toPassage=(q,lane,w=0)=>[[lane*.9,18.6],[q*1.35,20.2],[q*2.9,22.2],[q*4.3,passage+w]]
// Many go the same way, but not all in one another's footsteps. Those who come
// out nearer to the rail also keep further out later on.
const beside=lane=>Math.max(-.32,(Math.abs(lane)-.85)*1.3)
const boot=x=>x-3.3                                    // the trolley stands behind the car
const lineOf=x=>x-5.05                                 // and is pushed in from the kerb here
// From wherever a party stands, looking `q`, to the car in its bay.
export function toBay(c,from,b,q=Math.sign(from[0])||1){
  const x=b.u-c.u,[fx,fz]=from,line=lineOf(x),list=[[fx,fz]]
  let at=fx
  if(fz<24.2){
    list.push([fx+q*1.35,Math.min(fz+.1,passage)])
    at=out(fx+q*2.5,q);list.push([at,passage+.15],[at+q*.55,outward-.12]);at+=q*1.5
  }
  const way=Math.sign(line-at)||1
  if(Math.abs(line-at)>1.6)list.push([at,outward])
  list.push([line-way*(way>0?.95:1.35),outward],[line+(way>0?-.05:.25),outward+1.25],[line,28.2],[line+.3,29.6],[line+.95,bayZ-.05],[boot(x),bayZ])
  return tidy(list)
}
// Where the player hands over a trolley: at the kerb, beside the post with the
// number. The car may still be on its way, so the family does the rest.
export const handAt=(c,b)=>({x:lineOf(b.u-c.u),z:26.2})
export const fromKerb=(c,from,b)=>{const x=b.u-c.u,line=lineOf(x);return tidy([from,[line,27.2],[line,28.2],[line+.3,29.6],[line+.95,bayZ-.05],[boot(x),bayZ]])}
// Where people on that way wait for their car: before they leave the kerb.
export const kerbAt=way=>{
  for(let i=1,s=0;i<way.length;i++){
    const [a,b]=[way[i-1],way[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1])
    if(a[1]<27.1&&b[1]>=27.1&&b[1]<30)return s+l*(27.1-a[1])/(b[1]-a[1])
    s+=l
  }
  return Infinity
}
// The next opening between the columns, which stand every nine metres. The
// row of returned trolleys closes the middle of one of them.
const out=(x,q)=>{
  const w=Math.abs(x),side=Math.sign(x)||1
  if(w>15.7&&w<20.3)return side*(w<18?15.1:20.9)
  const col=Math.round((x-4.5)/9)*9+4.5
  return Math.abs(x-col)<1.3?col+(x===col?q:Math.sign(x-col))*1.3:x
}
export {out as opening}
// A corner every hand's breadth would make a trolley nervous.
const tidy=list=>list.filter((p,i)=>!i||Math.hypot(p[0]-list[i-1][0],p[1]-list[i-1][1])>.3)
// The empty trolley goes back up the kerb, drawn by its handle, and is left
// beside the way for the next family. `n` trolleys may stand there already.
export const trolleyUp=(c,b,n=0)=>{const x=b.u-c.u,l=lineOf(x),k=n?l+.06+n*.66:l-.72,s=n?1:-1;return [[boot(x)-.85,bayZ],[l+.35,bayZ-.35],[l,29.2],[l+s*.08,28.1],[k-s*.06,27.3],[k,26.7],[k,parked-.85]]}
export const leftAt=(c,b)=>({x:lineOf(b.u-c.u)-.72,z:parked})
export const doorOf=(c,b)=>({x:b.u-c.u+ahead-.45,z:bayZ-1.4})
export const loaderAt=(c,b)=>({x:b.u-c.u-2.3,z:bayZ-.84,yaw:Math.PI})
// The car park is beyond the airport road. The way over it lies clear of the
// tail of a shuttle at its stop, see gateway-traffic.js for who gives way.
export const roadWalk={x:-3.4,half:2.5,near:61.2,mid:69.6,far:78.4}
// Over both crossings to the car park, from the rail or from where they met.
// Nobody is watched as far as the end of it, see walkOff in arrivals-scenes.js.
export const toPark=(c,q,lane=0,from)=>{
  const over=[[-1.3,26.6],[-1.3,44],[-1.6,53],[-4.2,58.4],[-4.5,60.2],[-4.5,79],[-2.2,83],[-2.2,128]].map(([x,z])=>[x+beside(lane),z])
  if(!from)return [[lane*.9,18.6],[lane*.7,20.6],[-.9,23.6],...over]
  // Round with the trolley, between the columns and back along the kerb.
  const [x,z]=from,back=inward+.12
  return tidy([[x,z],[x+q*1.2,z+.12],[x+q*1.5,passage+.1],[x+q*1.25,24.4],[x+q*.2,25.85],[x-q*1.2,back],[q>0?.9:-2.9,back],[-1.3,27.35],...over.slice(1)])
}
// Straight on to the car when there is no room to stop.
export const straight=(c,q,b,lane=0)=>[...toPassage(q,lane),...toBay(c,[q*4.9,passage],b,q)]
// Over the crossing and along the middle walk to the bus stop.
export const toBus=(c,lane=0)=>[[lane*.9,18.6],[lane*.6,22.4],[lane*.4,27.2],[lane*.4,44],[.3,56.6],[2.4,59.3],[4.6,59.95]]
export const toTaxi=(c,lane=0)=>{const q=c.out,{x,z}=c.queue[1];return [...toPassage(q,lane),[q*14.2,passage],[x-q*.6,passage-.25],[x,passage-1.1],[x,z]]}
// Whoever gives up on the bus: round the end of the shelter, and behind it
// along the road.
export const pastShelter=x=>[[x,58.95],[3.5,58.95],[3.4,55.8],[46,55.9]]
// Along the whole front, for the crew and whoever has a car further away.
export const toEnd=(c,q,lane=0)=>{
  const w=beside(lane),z=outward+Math.max(0,w)*.8
  return c.away?c.away(q,lane):[...toPassage(q,lane,w),[q*20.3,passage+w],[q*21.3,z-.1],[q*22.6,z],[q*60,z]]
}
// Where relatives come from: along the porch on either side, or over the road
// from the car park. They set out far from the door, so nobody appears next to
// the player.
export const comeFrom=c=>c.from||[[[-39,porch],[-23,porch]],[[39,porch],[23,porch]],[[1.3,108],[1.3,83],[-1.9,78.8],[-1.9,60.4],[1.6,56],[1.9,44],[2,27.2],[2.6,24.7]]]
// How far along a way it passes the line z, away from the building or, with
// dir -1, towards it.
export const passes=(way,z,dir=1)=>{
  for(let i=1,s=0;i<way.length;i++){
    const [a,b]=[way[i-1],way[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1])
    if((a[1]-z)*dir<0&&(b[1]-z)*dir>=0)return s+l*(z-a[1])/(b[1]-a[1])
    s+=l
  }
  return Infinity
}
export function enter(c,k,[x,z]){
  if(c.enter)return tidy([...c.from[k],...c.enter(x),[x,z]])
  // Nobody crosses in front of the way out to get to the other side.
  const q=Math.sign(x)||1,near=Math.abs(x)<11.4,list=[...comeFrom(c)[k===2?2:q<0?0:1]]
  if(k===2){
    // Between the two places where families meet, then along behind the rail.
    const o=q*8.55
    list.push([q*3.6,passage-.1])
    if(near){
      list.push([o-q*.8,passage+.1],[o,20.4])
      if(Math.abs(x-o)>.6)list.push([x+(o-x)*.35,19.75])
    }else list.push([q*12.5,passage-.05],[q*12.6,21])
  }else{
    // Past the end of the queue for a taxi and behind whoever leans on the rail.
    list.push([q*20.4,21.9],[q*15.4,21.9])
    if(near)list.push([q*13,20.6],[q*11.7,19.9],[x+q*.7,19.8])
  }
  list.push([x,z])
  return tidy(list)
}
// The trolley boy pushes what he has fetched into the last trolley of a row
// between the columns, from its open end. `end` is as far from the door. He
// comes along the kerb and leaves the corridor to those who are going out.
export const toRow=([x,z],end)=>{
  const q=Math.sign(x)||1,turn=q*(Math.abs(x)<20.5?20.5:21.3),way=Math.sign(turn-x)||1
  return [[x,z],...Math.abs(turn-x)>2.6?[[turn-way*1.9,inward-.05]]:[],[turn,outward-.1],[q*20.95,23.84],[q*(end+.6),24],[q*end,24]]
}
// Where he waits until nobody comes through the gap: a step short of it, or
// where the trolley stands if that is next to it.
export const rowGate=way=>way.length>4?Math.hypot(way[1][0]-way[0][0],way[1][1]-way[0][1])-.1:0

// ---- Cars ----------------------------------------------------------------
// One lane along the whole front, joined to the airport road at both ends.
// Left-hand traffic: the building is on the left, everybody drives towards +u.
export const carWay=[[-166.6,108.6],[-161.5,98.9],[-155.2,90.2],[-147.6,82.6],[-139.5,75.6],[-131.5,67.8],[-124.2,59],[-117.4,49.8],[-110.6,42.2],[-103,37.8],[-95.5,laneZ],
  [96,laneZ],[103.2,37.7],[110.4,41.6],[116.8,47.8],[122.8,54.7],[129,61.2],[135.6,67],[143.2,73.4],[152.1,79.1],[160.9,84.8],[169.2,91.6],[176.3,100.1]]
// The parts of it that are not the forecourt and not the airport road.
export const slips=[carWay.slice(4,11),carWay.slice(11,18)]
export const slipSign={x:-135.6,z:64.2,yaw:-.8}
// CNGs may only drop people off at the canopies. They wait on the shoulder of
// the way out, one behind the other, looking out.
export const cngs=(()=>{
  const way=slips[1],list=[]
  for(let i=1,s=0,next=16.4;i<way.length;i++){
    const [a,b]=[way[i-1],way[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l
    for(;next<=s+l&&list.length<4;next+=3.5)list.push({x:a[0]+dx*(next-s)+dz*4.35,z:a[1]+dz*(next-s)-dx*4.35,yaw:Math.atan2(-dx,-dz)})
    s+=l
  }
  return list
})()
// Cars wait here when somebody crosses.
export const crossings=[-54,0,54].map(u=>({u,half:2.95}))

// ---- Terminal 3 ----------------------------------------------------------
// Open in part since 16 December 2026. Its two arrivals a day come out of the
// door at the end of the building, to a short rail between two columns. How
// that is arranged in reality is not known, so this is the simplest thing that
// works: no counters, no bays, and everybody comes and goes along the front.
// The frame is `shift` metres further out than the one of the site, so that
// the glass is at z 15 here as well.
const strip={come:22.75,go:24}
export const third={
  id:3,u:-80,out:1,site:'terminal-3',shift:23,door:15,
  stands:[-4.7,4.7,-7,7].map(x=>({x,z:18.9})),
  squeeze:[-5.85,5.85].map(x=>({x,z:18.92})),
  boards:[-3.85,3.85].map(x=>({x,z:19.4})),
  early:[-9.5,9.5].map(x=>({x,z:21.3})),
  spots:[-6.3,6.3].map(x=>({x,z:21.4})),
  rail:{...rail,to:8.6},guard:[2.95,17.6],bays:[],crew:['guard'],most:7,
  from:[1,2].map(()=>[[-60,strip.come],[-40,strip.come]]),
  enter:x=>x<0?[[x-2.4,strip.come],[x-.5,20.7]]:[[x-1.6,strip.come],[x+.2,20.7]],
  // Straight from the door, or from where they have met. On the right they
  // turn round first.
  away(q,o,from){
    if(!from)return [[o*.9,18.6],[-1.35,20.2],[-2.9,22.5],[-5,strip.go],[-60,strip.go]]
    const [x,z]=from
    return q<0?[[x,z],[x-1.2,z+.12],[x-3,strip.go-.4],[x-4.6,strip.go],[-60,strip.go]]
      :[[x,z],[x+1.2,z+.1],[x+1.9,z+.4],[x+2.15,z+1.03],[x+1.9,strip.go-.27],[x+1.2,strip.go],[x-1,strip.go],[-60,strip.go]]
  }
}
// How near somebody is to its sliding door, see airport-three.js.
export const doors={third:Infinity}
