// Daytime street pickups between formal bus stops. Keep the route/trip data
// untouched. Only consider the passenger side of a long surface street,
// away from intersections, crossings and the approach to a scheduled stop.
export function streetStop(c,g,period,walkers,next){
  if(c.doors||period==='quiet'||g.time<c.due||!next||c.speed<2)return
  c.due=g.time+.65
  const e=c.segment,edge=e.edge,here=e.at+c.station
  if(edge.kind==='motorway'||edge.width<10||e.l-c.station<38||next.at-here<82||
    c.served&&here-c.served.at<65)return
  let best=Infinity
  for(const w of walkers){
    const m=w.userData.local
    if(!w.visible||!m||m.path?.half||w.userData.engaged||w.position.y>.33)continue
    const x=w.position.x-e.a.x,z=w.position.z-e.a.z
    const fromKerb=x*e.dz-z*e.dx-edge.width*.5
    if(fromKerb<.15||fromKerb>2.5)continue
    const station=x*e.dx+z*e.dz-3.25
    if(station>e.l-17||station<16)continue
    const gap=station-c.station
    if(gap<Math.max(11,c.speed*c.speed/8+2)||gap>35)continue
    if(period!=='rush'&&!m.waiting&&!(m.pauseUntil>g.time))continue
    best=Math.min(best,station)
  }
  if(Number.isFinite(best))return {at:e.at+best,drawOut:0,street:true}
}

export function trafficSounds(){
  let next=0,call=0
  const quiet=g=>g.mixer?.areaSpeaking||g.mixer?.chatting||g.peopleVoices?.playing||
    g.lane?.opening?.point||g.shops?.inside||g.outings?.busy||g.alap?.busy||g.flight?.active||
    g.transit?.riding||g.landmarks?.remote||g.dining?.seated||g.footTalk?.active
  function conductor(c,g,stop){
    if(!g.playLine||g.time<call||quiet(g)||Math.hypot(c.pos.x-g.pos.x,c.pos.z-g.pos.z)>19)return
    const district=g.city.district(c.pos)
    const line=stop.id==='farm'||district==='Farmgate'?5:stop.id==='shah'||district==='Shahbag'?6:7
    g.playLine('conductor',line)
    call=g.time+31;next=g.time+4
  }
  function warn(c,g,leader,distance,period){
    if(!leader||distance>31**2||g.time<next||g.time<3||g.time<c.honkAfter||c.doors||
      c.braked>0||!g.mixer?.effect||period==='quiet'||quiet(g))return
    const queued=c.wait>1.45+c.id%4*.45&&c.wait<5&&leader.gap<3.2
    const closing=c.speed>3.2&&leader.gap>0&&leader.gap<4&&c.speed-leader.speed>2.4
    if(!queued&&!closing)return
    const d=Math.max(1,Math.sqrt(distance)),yaw=g.camYaw??g.yaw
    const side=((c.pos.x-g.pos.x)*Math.cos(yaw)-(c.pos.z-g.pos.z)*Math.sin(yaw))/d
    g.mixer.effect(c.type==='rickshaw'?'bell':'horn',{type:c.type,pan:side*.85,level:.44/(1+d*.09)})
    c.honkAfter=g.time+19
    next=g.time+(period==='rush'?2.6:4.8)+c.id%3*.49
  }
  return {warn,conductor,reset(){next=call=0}}
}
