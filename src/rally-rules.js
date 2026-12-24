// Distances below are arc lengths along the drivable street graph, in metres.
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const clamp=(t,a,b)=>Math.max(a,Math.min(t,b))
export const rides={
  bike:{name:'Courier bike',pace:51,paint:0xd03221,brief:'Quickest through gaps. Lean into the bends.'},
  cng:{name:'Green CNG',pace:75,paint:0x0b7c50,brief:'Steady launch. Brake early for a tight turn.'},
  sedan:{name:'Pearl sedan',pace:52,paint:0xf4e6c2,brief:'Fast down the straight. Leave room to pass.'}
}
export function clock(seconds){
  const tenths=Math.round(seconds*10)
  return Math.floor(tenths/600)+':'+String(Math.floor(tenths/10)%60).padStart(2,'0')+'.'+tenths%10
}
export function sample(points,s){
  let i=1
  while(i<points.length-1&&points[i].s<s)i++
  const a=points[i-1],b=points[i],l=b.s-a.s
  const dx=(b.x-a.x)/l,dz=(b.z-a.z)/l,t=clamp(s-a.s,0,l)
  return {x:a.x+dx*t,z:a.z+dz*t,dx,dz,width:a.width,name:a.name,s:a.s+t}
}
export function courseData(raw,index){
  let length=0
  const points=raw.points.map((p,i)=>{
    if(i)length+=distance(raw.points[i-1],p)
    return {...p,s:length}
  })
  const start=sample(points,0),turns=[]
  for(const p of points.slice(1,-1)){
    const a=sample(points,p.s-.1),b=sample(points,p.s+.1)
    const angle=Math.atan2(a.dx*b.dz-a.dz*b.dx,a.dx*b.dx+a.dz*b.dz)
    if(Math.abs(angle)>.54)turns.push({s:p.s,right:angle>0,name:b.name})
  }
  const gates=[]
  for(const stop of [...turns.map(t=>t.s),length]){
    const prev=gates.at(-1)?.s||0,n=Math.max(1,Math.round((stop-prev)/112))
    for(let i=1;i<=n;i++){
      const p=sample(points,prev+(stop-prev)*i/n)
      gates.push({...p,activity:true,rally:true,finish:stop===length&&i===n})
    }
  }
  return {...raw,start,length,points,gates,turns,index,
    rival:['Rasel','Jewel','Sohel'][index],prize:[470,680,940][index]}
}
// Restrict progress to the segment around the required gate. Passing a later
// section of the road cannot skip a gate or grant focus charge.
export function locate(course,p,index){
  let best=Infinity,s=0
  const lo=(course.gates[index-1]?.s||0)-80,hi=course.gates[index].s+55
  for(let i=1;i<course.points.length;i++){
    const a=course.points[i-1],b=course.points[i]
    if(a.s>hi)break
    if(b.s<lo)continue
    const l=b.s-a.s,dx=(b.x-a.x)/l,dz=(b.z-a.z)/l
    const u=clamp(dx*(p.x-a.x)+dz*(p.z-a.z),0,l)
    const d=Math.hypot(p.x-a.x-u*dx,p.z-a.z-u*dz)
    if(d<best){best=d;s=a.s+u}
  }
  return {s,offset:best}
}
export function crossed(p,prev,gate){
  const along=(p.x-gate.x)*gate.dx+(p.z-gate.z)*gate.dz
  const was=(prev.x-gate.x)*gate.dx+(prev.z-gate.z)*gate.dz
  if(gate.finish){
    // Require a forward crossing of the stripe, including a slow roll.
    return was<0&&along>=0&&Math.abs((p.x-gate.x)*gate.dz-(p.z-gate.z)*gate.dx)<gate.width*.5+1.8
  }
  return distance(p,gate)<gate.width*.5+2.2
}
export function targetSeconds(course,type,record){
  const pace=rides[type].pace*course.length/1000+course.turns.length*4+3
  if(!record?.wins)return pace
  // A rematch aims for the player's best time. The rival still follows its
  // own acceleration limits, brakes for corners and yields in traffic.
  const factor=record.wins>1 ? .985 : 1.035
  return Math.min(pace*.92,(record.best||pace)*factor)
}
export function settle(course,run,old){
  const won=run.time<run.rivalTime,clean=!run.hits&&!run.recovered
  const escape=run.chase&&!run.assisted
  const payout=(won?course.prize:Math.round(course.prize*.38))+(clean?125:0)+(escape?450:0)
  const best=Math.min(old?.best||Infinity,run.time)
  const record={best,wins:(old?.wins||0)+Number(won),runs:(old?.runs||0)+1,
    clean:!!(old?.clean||clean),escaped:!!(old?.escaped||escape)}
  return {won,clean,escape,payout,record,personal:!old?.best||run.time<old.best}
}
