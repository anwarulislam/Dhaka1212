// Where somebody is at a given second. A round is a list of steps:
//
//   {at:[u,v]}                      where it begins
//   {to:[u,v],speed,gait,hold}      walk there
//   {stay:12,rest:'talk',look:[u,v],yaw,hold,mark}   and do something there
//   {stay:50,rest:'kerb',sit:[u,v],y:1.65}           on a seat beside the way
//
// Nothing is remembered between two frames. The clock says how far a round
// has come, so sleeping, skipping hours and coming late all land in the right
// place.
import {yawOf} from './street-flow.js'

const {hypot,max,min}=Math

export function round(steps,{speed=1.15}={}){
  const legs=[]
  let t=0,p=steps[0].at,yaw=0,hold=steps[0].hold??null
  for(const s of steps.slice(1)){
    if(s.hold!==undefined)hold=s.hold
    if(s.to){
      const l=hypot(s.to[0]-p[0],s.to[1]-p[1])
      if(l<.01)continue
      const v=s.speed||speed
      yaw=yawOf(s.to[0]-p[0],s.to[1]-p[1])
      legs.push({from:t,to:t+=l/v,a:p,b:s.to,yaw,gait:s.gait||'walk',rest:s.rest||'idle',hold,mark:s.mark??null})
      p=s.to
    }else{
      if(s.look)yaw=yawOf(s.look[0]-p[0],s.look[1]-p[1]);else if(s.yaw!==undefined)yaw=s.yaw
      const q=s.sit||p
      legs.push({from:t,to:t+=s.stay,a:q,b:q,yaw,gait:'walk',rest:s.rest||'idle',hold,mark:s.mark??null,y:s.y||0})
    }
  }
  // Between the first stop to take the shoes off and the last to put them on.
  const stops=legs.filter(l=>l.rest==='shoe'&&l.a===l.b)
  return {
    length:t,legs,barefoot:stops.length>1?[stops[0].to,stops.at(-1).from]:null,
    at(time,out={}){
      time=((time%t)+t)%t
      let i=0
      while(i<legs.length-1&&legs[i].to<=time)i++
      const l=legs[i],k=min(1,max(0,(time-l.from)/(l.to-l.from)))
      out.u=l.a[0]+(l.b[0]-l.a[0])*k;out.v=l.a[1]+(l.b[1]-l.a[1])*k
      out.yaw=l.yaw;out.rest=l.rest;out.gait=l.gait;out.hold=l.hold;out.mark=l.mark;out.y=l.y||0
      out.walking=l.a!==l.b;out.left=t-time
      return out
    }
  }
}

// One place for everybody in a line that moves up a step at a time.
export function queue(points,step,every,walk=1){
  const out=[]
  let p=points[0]
  for(const q of points.slice(1)){
    const l=hypot(q[0]-p[0],q[1]-p[1]),n=max(1,Math.round(l/step))
    for(let i=1;i<=n;i++){
      const to=[p[0]+(q[0]-p[0])*i/n,p[1]+(q[1]-p[1])*i/n]
      out.push({to,speed:walk,gait:'slow'},{stay:max(.5,every-l/n/walk),rest:'flowers'})
    }
    p=q
  }
  return out
}
