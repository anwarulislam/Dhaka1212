// A queue that creeps along at walking pace, as behind a march, is a jam too.
const crawl=2
// Find the next slow vehicle in this lane, measuring bumper gaps rather
// than centre distances so the same check works for a bicycle and a bus.
function ahead(traffic,{pos,yaw,w,l}){
  const dx=-Math.sin(yaw),dz=-Math.cos(yaw)
  let nearest,gap=3.5
  for(let i=0;i<2;i++){
    // City and story traffic use drivers. Hatirjheel also has a lake loop.
    // Neither list includes the parked cars along the kerb.
    const list=i?traffic.lake:traffic.drivers
    if(!list)continue
    for(const c of list){
      if(!c.rig.visible||c.active===false||Math.abs(c.pos.y-pos.y)>2)continue
      const x=c.pos.x-pos.x,z=c.pos.z-pos.z
      const space=x*dx+z*dz-(l+c.l)*.5
      if(space<-.3||space>gap||Math.abs(x*dz-z*dx)>(w+c.w)*.5-.18)continue
      if(Math.cos(c.yaw-yaw)<.9)continue
      nearest=c;gap=space
    }
  }
  // A bus boarding passengers and the scripted 14s pickup are scheduled
  // stops, not evidence that the traffic in front is backed up.
  return Math.abs(nearest?.speed)<=crawl&&!nearest.doors&&!(nearest.braked>2)?nearest:null
}

// The Mama Express recording starts with “জ্যামে বসে বয়স বেড়ে যাচ্ছে?”
// It belongs to a sustained queue, never to a timer on a free road.
export function jamRadio(ad){
  let body,last,drive,check,since,played,next=0
  function clear(){
    if(played){ad.pause();ad.currentTime=0}
    since=null;played=false;check=-Infinity
  }
  function leave(){
    clear()
    body=null;drive=-Infinity
  }
  function reset(){
    leave()
    next=0
  }
  function update(g,enabled){
    if(!enabled||!g.body||!g.traffic||g.type==='foot'||g.onTrain||g.onBoat||g.onFerry||g.ferry?.active||
      g.flight?.active||g.transit?.riding||g.friend?.riding||g.alap?.riding||g.exiting||
      g.seat||g.rally?.holding||g.takeover?.busy||g.traffic.patrol?.detained||g.knockedOut)return leave()
    const now=g.time
    if(body!==g.body||now<last||now-last>1)leave()
    body=g.body;last=now
    // A stopped driver can release the throttle to wait. Merely sitting in
    // a parked vehicle, including a fresh spawn, does not start a queue.
    const keys=g.keys
    if(g.speed>.25||((keys?.has('KeyW')||keys?.has('ArrowUp'))&&!keys.has('Space')))drive=now
    if(g.speed>crawl||g.speed<-.1||(!played&&now-drive>8))return clear()
    if(now<check)return
    const first=!g.traffic.parked?.includes(body)&&ahead(g.traffic,body)
    if(!first||!ahead(g.traffic,first)){
      clear()
    }else{
      since??=now
      if(!played&&now>=next){
        if(ad.preload==='none')ad.preload='auto'
        // Never submit a pending play while the network is still catching
        // up. Re-evaluate the whole queue on the next sample instead.
        if(now-since>=5&&ad.readyState>=3){
          played=true;next=now+117
          ad.currentTime=0
          ad.play().catch(()=>{})
        }
      }
    }
    // At most five scans per second, and none while walking or at speed.
    check=now+.2
  }
  return {reset,update}
}
