// Only player directions opt in to mode-aware driving. Timetables, activity
// generation and fare quotes can still use the original two-point router.
export function travelMode(type){
  return type==='foot'?'foot':type==='cycle'||type==='rickshaw'?'rickshaw':'car'
}

// An Alap pickup has two anchors. A driver stops in the lane, while a
// pedestrian walks to the person, even if they are still walking over.
function pickup(g,target){
  return g.regulars?.pickup?.(target.regular)??target.kerb
}
export function navigationPoint(g,target){
  return g.type==='foot'&&target?.regular&&target.kerb?pickup(g,target):target
}

export function playerRoute(g,target){
  if(!target)return []
  if(g.onBoat||g.landmarks?.remote)return [g.pos,target]
  const end=navigationPoint(g,target)
  const path=g.city.route(g.pos,end,{mode:travelMode(g.type)})
  if(!path.length)return path
  if(atKerb(g,target))return [point(g.pos),point(end)]
  return lastMetres(g,target,end,path)
}

const point=p=>({x:p.x,z:p.z})
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)

// Walk the last few metres of pavement directly. Going via the centre of
// the road first would double the displayed distance for the same crossing.
function lastMetres(g,target,end,path){
  if(path.length&&g.type==='foot'&&target.regular&&distance(g.pos,end)<=10){
    const here=point(g.pos)
    return [here,here,point(end)]
  }
  return path
}

// Match the interaction radii. A stop may project to the opposite
// carriageway, even when its passenger is already within talking distance.
function atKerb(g,dest){
  if(dest.regular&&dest.kerb)return distance(g.pos,pickup(g,dest))<(g.type==='foot'?3:10.5)
  const radius=dest.transit?11:dest.alap?10:g.delivery?.dest===dest?9:0
  return radius>0&&distance(g.pos,dest)<radius
}

// Only match the next few streets. A hairpin or a loop can pass metres
// from the destination long before the rider reaches the correct side.
function locate(pos,path,limit){
  let best=Infinity,index=1,fix=path[1],along=0
  for(let i=1;i<path.length-1&&along<limit;i++){
    const a=path[i],b=path[i+1],x=b.x-a.x,z=b.z-a.z
    const length=Math.hypot(x,z)
    if(length<.01)continue
    const t=Math.max(0,Math.min(1,(limit-along)/length,((pos.x-a.x)*x+(pos.z-a.z)*z)/(length*length)))
    const u=a.x+x*t,v=a.z+z*t,gap=Math.hypot(u-pos.x,v-pos.z)
    if(gap<best-.05){
      best=gap;index=i;fix={x:u,z:v}
    }
    along+=length
  }
  return {gap:Number.isFinite(best)?best:distance(pos,fix),index,fix}
}

// When pulling out facing away from the first street, a "continue" cue
// (or a far-off turn) would send the driver in the opposite direction.
function facingAway(g,path){
  if(g.type==='foot'||!(g.speed>2)||path.length<4||distance(g.pos,path[1])>12)return false
  const a=path[1]
  for(let i=2;i<path.length-1;i++){
    const b=path[i],length=distance(a,b)
    if(length>5)return (b.x-a.x)*Math.sin(g.yaw)+(b.z-a.z)*Math.cos(g.yaw)>.82*length
  }
  return false
}

// Does the planned way use a street that people have just taken or left?
function meets(path,people){
  for(const {edge,soft} of people.entries)if(!soft)for(let i=2;i<path.length-1;i++){
    const a=path[i-1],b=path[i],{start:s,end:e}=edge
    if(a.x===s.x&&a.z===s.z&&b.x===e.x&&b.z===e.z||a.x===e.x&&a.z===e.z&&b.x===s.x&&b.z===s.z)return true
  }
  return false
}

// The update owns only the route and its derived cue. Passenger, quest and
// phone code retain control of the destination, agreed fare and objective.
export function createNavigation(g,nextTurn){
  let target,mode,city,goal,route=[],previous,drift=0,cooldown=0,flash=0
  let flood,strike,works,taken=0,scheduled=false,approach=0
  const nav=g.nav={next:null,offRoute:false,blocked:false}
  function clear(){
    nav.next=null;nav.offRoute=nav.blocked=false
    drift=flash=cooldown=approach=0
    previous=goal=undefined;route=[]
  }
  function reset(){
    clear()
    target=city=mode=undefined
    scheduled=false
    g.pathTime=0;g.path=[]
  }
  function solve(dest){
    route=playerRoute(g,dest)
    goal=point(navigationPoint(g,dest));drift=0;scheduled=false
    approach=route.length>1?distance(g.pos,route[1]):0
  }
  function update(dt){
    const dest=g.target,c=g.city
    const riding=g.onBoat||g.onFerry||g.flight?.active||g.ferry?.active||g.friend?.riding||
      g.landmarks?.remote||g.transit?.riding||g.transit?.onPlatform||g.alap?.riding
    const nextMode=riding||g.rally?.active||g.race||g.story||g.viewfinder||g.knockedOut?'inactive':travelMode(g.type)
    const end=navigationPoint(g,dest)
    const changed=c!==city||mode!==nextMode||target!==dest||end&&goal&&distance(goal,end)>.5
    const people=c?.reservations,met=people&&people.version!==taken&&g.type!=='foot'&&meets(route,people)
    taken=people?.version??0
    const refresh=changed||met||g.pathTime<=0||flood!==c.flooded||strike!==c.strikeBlocked||works!==c.constructionBlocked
    if(changed){
      clear()
      city=c;mode=nextMode;target=dest
      scheduled=false
    }
    cooldown=Math.max(0,cooldown-dt);flash=Math.max(0,flash-dt)
    nav.offRoute=flash>0
    if(!refresh&&(g.pathTime-=dt)>0)return false
    flood=c.flooded;strike=c.strikeBlocked;works=c.constructionBlocked
    g.pathTime=.16
    const fixed=g.rally?.path?.()||g.transit?.path?.()||g.alap?.busPath?.()
    if(fixed||!dest||mode==='inactive'){
      clear()
      scheduled=!!fixed
      g.path=fixed||(!dest?[]:g.onBoat||g.landmarks?.remote?[g.pos,dest]:c.route(g.pos,dest))
      g.pathTime=.5
      return true
    }
    const moved=previous?distance(g.pos,previous):0
    const arrived=atKerb(g,dest)
    const crossed=route.length>0&&arrived!==(g.path.length===2)
    if(!refresh&&!scheduled&&previous&&moved<.35&&!drift&&!crossed)return false
    const pos=point(g.pos)
    const tolerance=mode==='foot'?7:12
    if(refresh||scheduled||moved>60||!route.length||route.length<3&&!arrived){
      // A new pin, closure or teleport isn't a wrong turn.
      solve(dest)
      nav.offRoute=false;flash=0
    }else if(route.length>=3){
      const hit=locate(pos,route,Math.max(18,moved+8))
      const last=distance(pos,end)
      // Allow walking across a plaza or a campus to join or leave the road.
      if(route.length<=4&&last<=distance(route.at(-2),end)){
        route=[pos,pos,goal];drift=approach=0
      }else if(hit.gap<=tolerance||last<=10||approach>tolerance&&hit.gap<=approach+.5){
        drift=0
        approach=Math.min(approach,hit.gap)
        route=[pos,hit.fix,...route.slice(hit.index+1)]
      }else if(++drift>=3||hit.gap>32){
        solve(dest)
        if(!cooldown&&route.length){
          nav.offRoute=true;flash=2.7;cooldown=8
        }
      }
    }
    // The passenger may be within range across a median. Show the prompt
    // now, keeping the planned loop if the driver carries on past it.
    if(route.length&&arrived){
      g.path=[pos,point(end)]
      drift=flash=0
      nav.offRoute=false
      nav.next={turn:'arrive',metres:Math.round(distance(pos,end)),street:{bn:'',en:''}}
    }else{
      g.path=lastMetres(g,dest,end,route)
      nav.next=g.path.length?nextTurn(c,g.path):null
      // The default ten-metre arrival radius is too wide for a conversation.
      if(dest.regular&&dest.kerb&&nav.next?.turn==='arrive'){
        nav.next={turn:'straight',metres:Math.round(distance(pos,pickup(g,dest))),street:{bn:'',en:''}}
      }
    }
    previous=pos
    nav.blocked=!route.length
    if(nav.next&&nav.next.turn!=='arrive'&&facingAway(g,route)){
      nav.next={turn:'uturn',metres:0,street:{bn:'',en:''}}
    }
    return true
  }
  return {reset,update}
}
