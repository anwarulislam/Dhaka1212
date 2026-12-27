// The plan of a metro station: one drawing for the map script, the walls and
// the feet of the player. Pure geometry, no Three.js.
//
// A station has two frames. Across the tracks `p`, along them `w`, turned so
// that the street bridges always arrive at positive w. An entrance has `a`
// along the pavement, up its stairs, and `b` away from the road.
import {clamp} from './metro-geometry.js'

// Heights are counted from the top of the rails. The concourse lies between
// the street and the tracks, the platforms beside them.
export const platformOver=.935,floorUnder=5.03,pavement=.13
// Six cars of 17.9 m with couplings. The player rides in the fourth from the
// front, so its doors stop beside the lifts whichever way the train goes.
export const pitch=18.74,berth=-pitch/2
export const box={half:62,wall:8.5,inner:8.2}
export const gateLine={lanes:[-2.6,-1.3,0,1.3,2.6],clear:.4,deep:1.05}
export const climb={foot:-15,top:-24.8,lo:6.85,hi:8.15}
export const lift={from:-3.7,to:-1.3,face:6.3}
// The square beside an entrance: how far its paving reaches behind the
// pavement, and where the boundary wall stands.
export const square={shops:5.8,wall:8.6}
export const entry={front:2.5,deep:4.4,left:2.7,hall:1.7,landing:3,rest:1.3,bridge:2.8,tread:.28,riser:.17}

export function frame(x,z,yaw){
  const c=Math.cos(yaw),s=Math.sin(yaw)
  return {x,z,yaw,c,s,
    world:(u,v)=>({x:x+c*u+s*v,z:z-s*u+c*v}),
    local:(X,Z)=>[(X-x)*c-(Z-z)*s,(X-x)*s+(Z-z)*c]}
}
// Two flights with a rest between them, from the pavement to the concourse.
export function flight(floor){
  const n=Math.ceil((floor-pavement)/entry.riser),first=n>>1,rise=(floor-pavement)/n
  const one=first*entry.tread,two=(n-first)*entry.tread,run=one+entry.rest+two
  return {n,first,rise,one,two,run,
    height(a){
      const s=clamp(a,0,run)
      return pavement+(s<one?s:s<one+entry.rest?one:s-entry.rest)/entry.tread*rise
    }}
}
// Middle of the upper landing, where the bridge leaves and the lift opens.
export const landingAt=floor=>entry.hall+flight(floor).run+entry.landing/2
export const plotLength=floor=>entry.left+entry.hall+flight(floor).run+entry.landing

// Everything about one station that follows from its few stored numbers.
export function stationPlan(s,piers=[]){
  const floor=s.level-floorUnder,platform=s.level+platformOver
  const hub=frame(s.x,s.z,s.yaw+(s.end<0?Math.PI:0))
  const stairs=flight(floor),top=landingAt(floor)
  const columns=piers.map(q=>{const [p,w]=hub.local(q.x,q.z);return {p,w}}).filter(q=>Math.abs(q.w)<box.half+2)
  const gates=s.gates.map(q=>{
    const f=frame(q.x,q.z,q.yaw),at=(a,b)=>f.world(b*q.hand,a)
    const [p,w]=hub.local(at(top,0).x,at(top,0).z)
    const side=Math.sign(p)
    // Where the bridge meets the wall of the concourse.
    let reach=1
    while(reach<40){const m=at(top,-reach),[u]=hub.local(m.x,m.z);if(Math.abs(u)<=box.wall)break;reach+=.05}
    const end=at(top,-reach),mouth=hub.local(end.x,end.z)[1]
    return {...q,side,frame:f,at,local:(x,z)=>{const [b,a]=f.local(x,z);return [a,b*q.hand]},
      top,reach,w,mouth,door:at(0,-1.15),lift:at(top,-.35)}
  })
  // The gate line keeps clear of the column that passes through the hall.
  const line=[4.6,6,3.2,7.4,1.8].find(w=>columns.every(c=>Math.abs(c.w-w)>2.7))??4.6
  const far=Math.max(14,...gates.map(q=>q.mouth+3.4))
  return {floor,platform,hub,end:s.end,stairs,columns,gates,line,far,near:-28.6}
}

// The places a person can stand, as rectangles with a height. Neighbours
// overlap a little, so a walk from the pavement to the train has no gaps.
// Holes are columns [a, b, radius] and shafts [a0, a1, b0, b1].
export function stationAreas(plan){
  const {floor,platform,hub,line,far,near,columns}=plan,list=[]
  const add=(zone,f,rect,y,more)=>list.push({zone,rect,y:typeof y==='number'?()=>y:y,...f,...more})
  for(const q of plan.gates){
    const f={local:q.local,world:q.at},{run,height}=plan.stairs,s=entry.hall
    add('pad',f,[-1.75,1.3,-1.6,.04],pavement,{gate:q})
    add('street hall',f,[-2.35,s+.04,0,4],pavement,{gate:q})
    add('steps',f,[s,s+run,.6,2.2],a=>height(a-s),{gate:q})
    add('landing',f,[s+run-.04,s+run+2.7,.5,2.1],floor,{gate:q})
    add('bridge',f,[q.top-1.05,q.top+1.05,-q.reach-.75,.6],floor,{gate:q})
  }
  const at={local:(x,z)=>{const [p,w]=hub.local(x,z);return [w,p]},world:(w,p)=>hub.world(p,w)}
  const posts=columns.map(c=>[c.w,c.p,1.36]),across=(s,lo,hi)=>s>0?[lo,hi]:[-hi,-lo]
  // A step short of the lift doors, for the feet and for the camera behind.
  const shaft=s=>[lift.from-.3,lift.to+.3,...across(s,lift.face-.3,9)]
  add('hall free',at,[line+gateLine.deep-.03,far-.45,-7.85,7.85],floor,{holes:posts})
  for(const [i,p] of gateLine.lanes.entries())add('lane',at,[line-gateLine.deep,line+gateLine.deep,p-gateLine.clear,p+gateLine.clear],floor,{holes:posts,lane:i})
  add('hall paid',at,[near+.35,line-gateLine.deep+.03,-7.85,7.85],floor,{holes:[...posts,...[1,-1].flatMap(s=>
    [[climb.top-.5,climb.foot-.02,...across(s,climb.lo-.4,9)],shaft(s)])]})
  for(const side of [1,-1]){
    const strip=(zone,from,to,lo,hi,y,more)=>add(zone,at,[from,to,...across(side,lo,hi)],y,{side,...more})
    const {foot,top,lo,hi}=climb
    strip('stairs',top,foot,lo+.25,hi-.1,w=>floor+(foot-w)/(foot-top)*(platform-floor))
    strip('platform',-59,59,4.52,6.4,platform,{holes:[shaft(side)]})
    strip('platform',-59,top-2.6,6.3,7.2,platform);strip('platform',foot+.5,lift.from-.3,6.3,7.2,platform);strip('platform',lift.to+.3,59,6.3,7.2,platform)
    strip('platform',top-2.4,top+.04,6.3,hi-.1,platform)
  }
  return list
}
const inside=(h,a,b,slack)=>h.length===3?(h[0]-a)**2+(h[1]-b)**2<(h[2]-slack)**2:
  a>h[0]+slack&&a<h[1]-slack&&b>h[2]+slack&&b<h[3]-slack
// Which of the places at (x,z) belongs to somebody at height y? A flight more
// than a metre away is out of reach, for the feet and for the camera. `slack`
// lets a shoulder brush a wall; settle() moves the person back off it.
export function standing(areas,x,z,y,out={},slack=0,barred){
  out.area=null;out.y=NaN
  let best=1
  for(const area of areas){
    const [a,b]=area.local(x,z),r=area.rect
    if(a<r[0]-slack||a>r[1]+slack||b<r[2]-slack||b>r[3]+slack)continue
    if(barred?.(area,a,b)||area.holes?.some(h=>inside(h,a,b,slack)))continue
    const h=area.y(a,b),d=Math.abs(h-y)
    if(d<best){best=d;out.area=area;out.y=h}
  }
  return out.area?out:null
}
// The closest proper place for somebody who leans over an edge, which makes a
// wall something to slide along at any angle.
export function settle(areas,x,z,y,barred){
  let best=null,near=Infinity
  for(const area of areas){
    const [a,b]=area.local(x,z),r=area.rect
    let u=clamp(a,r[0],r[1]),v=clamp(b,r[2],r[3])
    if(Math.abs(a-u)+Math.abs(b-v)>1||barred?.(area,u,v)||Math.abs(area.y(u,v)-y)>1)continue
    for(const h of area.holes||[])if(inside(h,u,v,0)){
      if(h.length===3){const d=Math.hypot(u-h[0],v-h[1])||1;u=h[0]+(u-h[0])/d*h[2];v=h[1]+(v-h[1])/d*h[2]}
      else{
        const gaps=[u-h[0],h[1]-u,v-h[2],h[3]-v],i=gaps.indexOf(Math.min(...gaps))
        if(i<2)u=h[i];else v=h[i]
      }
    }
    const d=(a-u)**2+(b-v)**2
    if(d<near){near=d;best={area,...area.world(u,v),y:area.y(u,v)}}
  }
  return best
}
// The way from the pavement to a platform, as points with their heights. Used
// to prove that it can be walked, and to walk it.
export function wayIn(plan,q,side){
  const {hub,floor,platform,line,columns,stairs}=plan,s=entry.hall,out=[]
  const by=(p,y,zone)=>out.push({x:p.x,z:p.z,y,zone})
  const street=(a,b,y,zone)=>by(q.at(a,b),y,zone),hall=(p,w,y=floor,zone='hall')=>by(hub.world(p,w),y,zone)
  street(-.3,-1.2,pavement,'pad');street(-.3,1.4,pavement);street(s,1.4,pavement);street(s+stairs.one,1.4,stairs.height(stairs.one))
  street(s+stairs.run,1.4,floor);street(q.top,1.2,floor);street(q.top,-q.reach-.6,floor,'bridge')
  const lane=q.side*2.6,clear=w=>columns.every(c=>Math.abs(c.w-w)>1.7)
  hall(q.side*6.8,q.mouth);hall(lane,line+1.7);hall(lane,line-1.7,floor,'paid')
  let cross=line-2.2
  if(q.side!==side){while(!clear(cross)&&cross>climb.foot+1)cross-=.25;hall(lane,cross);hall(-lane,cross)}
  hall(side*5.2,Math.min(cross,climb.foot+3.2)>lift.from-.6?lift.from-1.4:cross);hall(side*5.4,climb.foot+1.2);hall(side*7.5,climb.foot+.9);hall(side*7.5,climb.foot,floor,'stairs')
  hall(side*7.5,climb.top,platform,'stairs');hall(side*7.4,climb.top-1.2,platform);hall(side*5.7,climb.top-1.4,platform,'platform')
  return out
}
