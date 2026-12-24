export function laneOffset(car,edge){
  const half=edge.width*.5
  if(half>=6.4)return car.curb?half-1.89:half*.33
  return Math.min(half-car.w*.5-.39,Math.max(1.21,half*.36))
}

// School/office traffic, a distinct pre-iftar peak, and Friday mornings.
// Never simulate extra bodies beyond the active rendering budget.
export function trafficPeriod(clock){
  if(!clock)return 'normal'
  if(clock.ramadan&&clock.minute>clock.sunset-95&&clock.minute<clock.sunset)return 'rush'
  if(clock.hour<6||clock.hour>=23||clock.friday&&clock.hour<11)return 'quiet'
  if(!clock.friday&&((clock.hour>=7&&clock.hour<10)||(clock.hour>=16&&clock.hour<20)))return 'rush'
  return 'normal'
}

// Low-speed filtering is allowed only on a straight, wide part of a lane.
// Keep to the same half of the road, leaving clearance beside the median.
export function filterShift(car,edge,left,blocked){
  if(!blocked||edge.width<12||car.station<7||left<12||car.speed>6)return 0
  if(car.type!=='bike'&&car.type!=='cng')return 0
  const base=laneOffset(car,edge)
  const across=car.curb?car.w*.5+1.08:edge.width*.5-car.w*.5-.68
  return across-base
}

