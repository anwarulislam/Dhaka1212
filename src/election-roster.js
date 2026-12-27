// Who is where, for one site at one moment. The list runs from the most to
// the least important person, because Performance stops after a few of them.
// Only people with a name or a task are here. Everybody else in the picture
// is a cheap instance, see election-crowd.js.
import {cast,candidates} from './election-cast.js'
import {F as floor,collection,count,desks,stage} from './ducsu-plan.js'
import {F as raised,tables,visitOf} from './madhur-plan.js'
import {caller,givers,polls} from './election-places.js'
import {ceremonyOf,chairById,company,forumOf,handing,itemAt,nominationAt,visitAt,wheelchair} from './election-forum.js'
import {times} from './election-cycle.js'

const {PI}=Math
// `act` names the pose, `kind` the posture that hall-crowd.js knows.
const at=(id,u,v,yaw,o={})=>({id,look:cast[id].look,u,v,yaw,kind:'stand',...o})
export const canteenHours=[420,1260]                      // 7:00 to 21:00
export const canteenOpen=clock=>clock.ramadan?clock.minute>=1090&&clock.minute<1380:clock.minute>=canteenHours[0]&&clock.minute<canteenHours[1]
// Table A and table B in the canteen, across the aisle from each other.
export const live={a:tables[2],b:tables[5]}
const seated=(id,c,act)=>at(id,c.u,c.v,c.yaw,{y:raised,kind:'desk',act,from:'road',chair:c.id})
const atTable=(names,t)=>names.map((id,i)=>seated(id,t.chairs[i],i%2?'tea':'chat'))
// Four friends at table A on an ordinary day. The first two of a group can
// talk about what the last election changed, all of them about other things.
export const groups={library:['sadia','joyonto','ripa','tomal'],seats:['tahmid','polash','shanta','mouri'],buses:['mouri','imtiaz','polash','sadia'],
  canteen:['rafsan','lamia','ripa','joyonto'],printing:['lamia','imtiaz','rafsan','sadia'],sports:['mouri','tomal','shanta','ripa']}
function friends(s){
  const m=s.clock.minute,block=m<840?0:m<1080?1:2,keys=Object.keys(groups),h=s.clock.ordinal*3+block
  // Nobody sits here while the same person stands in front of DUCSU.
  const busy=new Set(ducsu({...s,zone:'out'}).map(p=>p.id))
  const order=[...(block===1&&s.since<5?[s.effect]:[]),...keys.map((_,i)=>keys[(h+i)%keys.length])]
  return groups[order.find(k=>!groups[k].some(id=>busy.has(id)))]||[]
}

function madhur(s){
  const {clock,few}=s,m=clock.minute,out=[]
  if(!canteenOpen(clock))return out
  const visit=s.k===0?visitAt(s.n,m):null
  // Harun mama brings what is ordered. election.js moves him to a table.
  out.push({...at('mama',2.45,-5.55,-2.6,{y:raised,from:'kitchen'}),...(s.serve||{})})
  if(visit){
    const t=live[visit.table],[p]=visitOf(t),leaves=visit.t>visit.length-9
    if(!leaves)out.splice(0,0,at(visit.who,p.u,p.v,Math.atan2(p.u-t.u,p.v-t.v),{y:raised,from:'road',lively:.6}))
    out.push(...atTable(company[visit.table],t))
    if(!few)out.push(...atTable(company[visit.table==='a'?'b':'a'],live[visit.table==='a'?'b':'a']))
    const g=givers.modhu[0],paper=handing(s.n,m)[2]
    if(paper)out.push(at(paper.id,g.u,g.v,g.yaw,{act:'give',from:'road',paper:true}))
  }else if(m<1230)out.push(...atTable(friends(s).slice(0,few?3:4),live.a))
  return out
}
// Every place has its own staff, so nobody is seen twice in one walk.
const staff={modhu:[[4,0x5b5f6e,0],[9,0x8d8f86,0],[13,0x77756a,0]],arts:[[11,0x66706a,0],[13,0x8f9a9a,0],[5,0x7a8890,0]],library:[[8,0x6b6470,0],[5,0x9a9484,0],[9,0x6f7f7a,0]]}
function pollers(p,site){
  const o={y:p.y},look=staff[site]||[]
  const list=[at('officer',p.officer.u,p.officer.v,p.officer.yaw,{...o,kind:'desk',act:'write'}),
    at('guard',p.steward.u,p.steward.v,p.steward.yaw,{y:0}),
    at('clerk',p.clerk.u,p.clerk.v,p.clerk.yaw,{...o,kind:'desk',act:'chat'})]
  list.forEach((q,i)=>{if(look[i])q.look=look[i]})
  return list
}
// The floodlit court: from dusk to half past nine, on the night of the
// result a little later, once the crowd has gone home.
export function playing(s){
  const m=s.clock.minute
  if(s.effect!=='sports'||s.clock.rain||m<1095)return false
  return s.k===1?m>=1236&&m<1335:m<1290&&s.phase!=='forum'
}
function ducsu(s){
  const {clock,phase,k,n,few}=s,m=clock.minute,out=[],F=floor
  const office=desks[1],deskSeat=(id,d,act)=>at(id,d.u,d.v+.72,0,{y:F,kind:'desk',act,from:'behind'})
  const inOffice=s.zone==='office'||s.zone==='corridor'||s.zone==='lobby'||s.zone==='gate'
  if(phase==='nominate'){
    const d=nominationAt(n,m)
    out.push(deskSeat('officer',office,'write'))
    out.push(at(d.who,office.u-.12,office.v-1.05,PI,{y:F,from:'lobby',lively:.4}))
    if(d.next&&d.t>d.length-22)out.push(at(d.next,10.5,-1.75,2.5,{y:F,from:'lobby'}))
    if(!few)out.push(at(d.i===4?'tomal':'ripa',7.75,-1.55,-2.7,{y:F,from:'lobby'}))
  }
  if(phase==='campaign'||phase==='evening')handing(n,m).slice(0,few?1:2).forEach(({id},i)=>{const g=givers.ducsu[i];out.push(at(id,g.u,g.v,g.yaw,{act:'give',from:'west',paper:true}))})
  if(phase==='forum'){
    const f=forumOf(n),now=itemAt(f.items,s.t)
    candidates.forEach((c,i)=>{
      const q=stage.chairs[i],speaking=now?.line.who===c.id
      out.push(at(c.id,q.u,q.v,q.yaw,{y:F,kind:'desk',act:'panel',from:'lobby',lively:speaking?1:0,rank:speaking?0:2}))
    })
    out.push(at('host',stage.moderator.u,stage.moderator.v,-2.5,{y:F,kind:'stand',mic:true,from:'lobby',rank:0}))
    // The one who asks now, and the one who is next, so nobody pops up.
    const list=f.exchanges.filter(e=>s.t<e.to+6&&s.t>e.from-34).slice(0,few?1:2)
    for(const e of list){const c=e.chair||chairById.get('f2-w0');out.push(at(e.asker,c.u,c.v,c.yaw??0,{kind:e.chair===wheelchair?'desk':'floor',act:e.chair===wheelchair?'wheels':null,from:'north',chair:c.id,rank:1}))}
  }
  if(phase==='poll')out.push(...pollers(polls.ducsu,'ducsu'))
  if(phase==='seal'||phase==='count'){
    const c=count
    out.push(at('clerk',c.reader.u,c.reader.v,c.reader.yaw,{y:F,act:'count',from:'lobby'}),at('guard',c.marker.u,c.marker.v,c.marker.yaw,{y:F,act:phase==='count'?'tally':null,from:'lobby'}),
      at('chief',c.chief.u,c.chief.v,c.chief.yaw,{y:F,from:'lobby'}),at('officer',c.helper.u,c.helper.v,c.helper.yaw,{y:F,act:'count',from:'lobby'}))
    if(phase==='count'){out.push(at('polash',-.2,4.6,.1,{y:F,from:'inner'}),at('shanta',.45,4.75,.3,{y:F,from:'inner'}));if(!few)out.push(at('joyonto',12.2,4.6,1.35,{from:'west'}),at('ripa',12.15,5.35,1.4,{from:'west'}))}
  }
  if(phase==='result'){
    const show=ceremonyOf(n,s.choice),over=s.t>show.length+26,named=s.t>=show.named,w=show.result.winner.id
    if(!over){
      out.push(at('chief',named?17.55:stage.read.u,1.6,named?-2.6:PI,{y:F,from:'lobby',mic:!named,rank:0}))
      candidates.forEach((c,i)=>{
        const q=stage.chairs[i],won=c.id===w&&named
        out.push(won?at(c.id,stage.read.u,1.72,PI,{y:F,from:'lobby',mic:true,rank:0,lively:1}):at(c.id,q.u,q.v,q.yaw,{y:F,kind:'desk',act:named?'clapping':'panel',from:'lobby',rank:2}))
      })
      const [l]=show.items.filter(i=>i.kind==='crowd')
      out.push(at(l.line.who,caller.u,caller.v,.1,{from:'north',act:'clap',rank:1}))
    }
  }
  // Ordinary office hours: a volunteer, and the elected person after three.
  if(m>=600&&m<1020&&!clock.friday&&!clock.eid&&!['nominate','poll','seal','count'].includes(phase)){
    out.push(deskSeat('nodi',desks[2],'write'))
    if(m>=900&&phase!=='forum'&&!(phase==='campaign'))out.push(deskSeat(s.winner.id,office,'chat'))
  }
  if(m>=600&&m<1080&&!clock.eid)out.push(at('keeper',21.4,-9.1,PI/2,{y:F,kind:'desk',act:'write',from:'room',zone:'collection'}))
  // The promise of the forum: a broom, the morning after the vote.
  if(s.since===1&&m>=480&&m<660)out.push(at('ratul',15.9,9.2,.6,{act:'sweep',from:'west',zone:'court'}))
  // With the floodlights on, two people play.
  if(playing(s))for(const [id,sgn] of (phase==='evening'?[['joyonto',-1],['tomal',1]]:[['mouri',-1],['toukir',1]]))out.push(at(id,17.6,12.9+sgn*3.3,sgn<0?PI:0,{act:'racket',from:'west',zone:'court'}))
  // Only the rooms near the visitor are staffed.
  return out.filter(p=>p.zone==='collection'?s.zone==='collection'||s.zone==='lobby'||s.zone==='corridor'||s.zone==='gate':p.zone==='court'?s.zone!=='collection':!['nodi',s.winner.id].includes(p.id)||p.kind!=='desk'||phase==='forum'||phase==='result'||inOffice)
}
export function roster(site,s){
  const list=site==='ducsu'?ducsu(s):site==='modhu'?[...(s.phase==='poll'?pollers(polls.modhu,'modhu'):[]),...madhur(s)]:s.phase==='poll'&&polls[site]?pollers(polls[site],site):[]
  list.forEach((p,i)=>{
    p.rank??=1;p.order=i;p.site=site
    // Rain: whoever stands on open ground, and the one in the wheelchair, has
    // an umbrella. Desks outside have a cloth roof, the stage gets one.
    if(s.clock.rain&&!p.y&&(p.kind!=='desk'||p.act==='wheels')){p.wet=true;if(p.act!=='give'&&p.act!=='wheels')p.act=p.kind==='floor'?'asks':'shelter'}
  })
  return list.sort((a,b)=>a.rank-b.rank||a.order-b.order)
}
// Which part of DUCSU Bhaban somebody stands in.
export function zoneAt(u,v,y){
  if(y>.2){
    if(u>collection.u[0]-.2&&u<collection.u[1]+.4&&v>collection.v[0]-.3&&v<collection.v[1]+.3)return 'collection'
    if(u<8.95&&v>1.7)return 'hall'
    if(v<=-1.6&&u>13.2)return 'lobby'
    if(u>5&&u<13.3&&v>-3.1&&v<1.6)return 'office'
    if(v<-3)return 'corridor'
    return 'gate'
  }
  return 'out'
}
export {times}
