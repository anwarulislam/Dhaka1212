// A second bus works the same route. Real buses arriving near a stop can
// claim one waiting passenger early. The final passenger waits for us.
export function rivalETA(job){
  if(job.run)return 9+(job.index===0?28:job.stops[job.index].metres)/7.8
  const metres=job.stops[job.index].metres-(job.stops[job.index-1]?.metres||0)
  return 9+metres/7.8
}
export function routeCue(path,pos,maxRange=39){
  if(!path||path.length<3)return
  let range=0,last=pos,dir
  for(const next of path.slice(1)){
    const x=next.x-last.x,z=next.z-last.z,d=Math.hypot(x,z)
    if(d<2.2)continue
    const dx=x/d,dz=z/d
    if(dir&&range>6&&dir.dx*dx+dir.dz*dz<.8&&dir.dx*dx+dir.dz*dz>-.48)
      return {cue:dir.dx*dz-dir.dz*dx>0?6:5,x:last.x,z:last.z}
    if((range+=d)>maxRange)break
    last=next;dir={dx,dz}
  }
}
export function checkPassengers(g,job,stop){
  const metres=Math.hypot(g.pos.x-stop.x,g.pos.z-stop.z)
  if(job.type==='bus'){
    if(job.state!=='pickup'||job.missed||job.group<2||metres<11)return
    if(g.time>job.rivalAt||g.traffic.drivers.some(d=>d.type==='bus'&&(!job.run||d.service?.variant===job.run.board.variant)&&d.active&&d!==job.vehicle&&Math.hypot(d.pos.x-stop.x,d.pos.z-stop.z)<10)){
      job.group--;job.missed=true;g.playLine('conductor',8)
      g.alert('A rival bus picked up one of your fares')
    }
    return
  }
  if(job.state!=='drop'||g.time<job.nextCue||g.mixer.areaSpeaking||g.speed<1.4)return
  job.nextCue=g.time+.45
  let n
  if(metres<32){
    if(job.arriving)return
    job.arriving=true;n=metres<14?9:8
  }else{
    const cue=routeCue(g.path,g.pos)
    if(cue){
      if(job.turn&&Math.hypot(cue.x-job.turn.x,cue.z-job.turn.z)<8)return
      n=cue.cue;job.turn=cue
    }else if(!job.straight&&metres>90){
      n=7;job.straight=true
    }
  }
  if(n){g.playLine('passenger',n);job.nextCue=g.time+3.25}
}
