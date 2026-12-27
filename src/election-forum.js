// Who speaks when. The forum, the visits to the tables, the hour of the
// forms and the announcement are lists with times, worked out from the
// number of the cycle. The game reads them with the clock, so a visitor who
// comes late walks in on the right sentence.
import {adda,after,closing,leaflets,links,nominations,opening,questions,result,tables,timeOf} from './election-lines.js'
import {candidates} from './election-cast.js'
import {hash,resultOf,times} from './election-cycle.js'
import {audience} from './ducsu-plan.js'

const {floor,max,min}=Math
const mod=(a,n)=>((a%n)+n)%n
export const pause=.45                                    // a breath between two lines
const seconds=(from,to)=>(to-from)*2

// Lines one after another. `then` leaves room for applause after the last.
function lay(t,lines,extra,items){
  for(const line of lines){const len=timeOf(line);items.push({at:t,to:t+len,line,...extra});t+=len+pause}
  return t
}
// The item at a moment, or null in a pause.
export function itemAt(list,t){
  let a=0,b=list.length
  while(a<b){const m=a+b>>1;if(list[m].at<=t)a=m+1;else b=m}
  const item=list[a-1]
  return item&&t<item.to?item:null
}

// Eighteen questions in an order in which eight neighbours always bring all
// six candidates to the microphone. Two forums in a row share no question.
export const order=['q-toilet','q-night','q-dal','q-field','q-bus','q-print','q-form','q-room','q-clubs','q-find','q-lose','q-lamps','q-dogs','q-paper','q-lift','q-class','q-list','q-complain']
const byId=new Map(questions.map(q=>[q.id,q]))
export const perForum=8
// Chairs of those who ask, near the aisle, so that nobody climbs over knees.
const askers=['f2-w0','f4-e0','f1-e0','f5-w0','f3-w0','f6-e0','f3-e0','f1-w0']
export const chairById=new Map(audience.map(s=>[s.id,s]))
// He keeps his own chair, at the end of the front row where the ground is level.
export const wheelchair={id:'own',u:22.35,v:6.35,yaw:0}
// Where the moderator's sentences fit, in the order of election-lines.js:
// the back row, the other side, closer to the microphone, a hand that has
// been up for a while, one at a time, short of time, written down, applause.
const fits=[(i,c)=>c.row>3,(i,c,before)=>!!before&&c.u<20&&before.u<20&&c.u>18.4!==before.u>18.4,()=>true,i=>i>0,()=>true,i=>i>4,i=>i>0,i=>i>0]
function linksFor(n,chairs){
  const out=[]
  chairs.forEach((c,i)=>{
    const good=links.map((_,k)=>k).filter(k=>fits[k](i,c,chairs[i-1])&&k!==out[i-1]),fresh=good.filter(k=>!out.includes(k)),list=fresh.length?fresh:good
    out.push(list[mod(hash('link'+n)+i*3,list.length)])
  })
  return out.map(k=>links[k])
}
const forums=new Map()
export function forumOf(n){
  if(forums.has(n))return forums.get(n)
  const length=seconds(times.forum,times.evening),items=[],crowd=[],exchanges=[]
  const start=opening[mod(n,opening.length)].lines,end=closing[mod(n,closing.length)].lines
  const span=lines=>lines.reduce((sum,l)=>sum+timeOf(l)+pause,0)
  let t=lay(5,start,{kind:'host'},items)
  const last=length-4-span(end)
  const list=Array.from({length:perForum},(_,i)=>byId.get(order[mod(n*perForum+i,order.length)]))
  const chairs=list.map((q,i)=>q.lines[0].who==='nipun'?wheelchair:chairById.get(askers[i])),said=linksFor(n,chairs),linkAt=i=>said[i]
  const cost=list.map((q,i)=>span(q.lines)+span([linkAt(i)])+1.6)
  // Recorded voices may be slower than a reader. Then fewer questions fit.
  let count=perForum
  while(count>1&&cost.slice(0,count).reduce((a,b)=>a+b,0)>last-t)count--
  const spare=min(5.5,max(0,(last-t-cost.slice(0,count).reduce((a,b)=>a+b,0))/count))
  list.slice(0,count).forEach((q,i)=>{
    const who=q.lines[0].who,chair=chairs[i],x={kind:'exchange',q:q.id,i,asker:who,chair}
    crowd.push({at:t,to:t+2.2,what:'hands'})
    t=lay(t,[linkAt(i)],{...x,kind:'host'},items)
    const from=t
    t=lay(t,q.lines,x,items)
    crowd.push({at:t-.2,to:t+1.4+spare,what:i%3===2?'laugh':'applause'})
    exchanges.push({...x,from,to:t})
    t+=1.6+spare
  })
  t=lay(max(t,last-1),end,{kind:'host'},items)
  crowd.push({at:t,to:length,what:'applause'})
  const made={n,items,crowd,exchanges,length}
  if(forums.size>8)forums.clear()
  forums.set(n,made)
  return made
}
export const moodAt=(list,t,out={})=>{
  out.what='';out.level=0
  for(const c of list)if(t>=c.at&&t<c.to){out.what=c.what;out.level=min(1,(t-c.at)/.5,(c.to-t)/.8)}
  return out
}

// Two tables at Modhur are full of people with a name while candidates are
// about. Each visit has a guest at table A or B who answers back.
export const company={a:['rafsan','shanta','polash','tahmid'],b:['mouri','imtiaz','lamia','sadia']}
export const slot=30                                      // game minutes for one visit
const visitList=[['tithi',0,'a'],['umeching',0,'b'],['wasif',0,'a'],['kashfia',0,'b'],['ratul',0,'a'],['toukir',1,'b'],
  ['tithi',1,'a'],['umeching',1,'b'],['wasif',1,'a'],['ratul',1,'b'],['toukir',0,'a'],['kashfia',1,'b']]
// The visit under way, or null outside campaign hours. t is in play seconds.
export function visitAt(n,minute){
  const inDay=minute>=times.campaign&&minute<times.forum,late=minute>=times.evening&&minute<times.quiet
  if(!inDay&&!late)return null
  const from=inDay?times.campaign:times.evening,i=floor((minute-from)/slot)+(inDay?0:9)
  const [who,k,table]=visitList[mod(i+n*5,visitList.length)]
  return {i,who,table,scene:tables[who][k],t:(minute-from-(i-(inDay?0:9))*slot)*2,length:slot*2}
}
// Everybody who is not at a table hands out paper. Three places on the
// paths, refilled every hour.
export function handing(n,minute){
  const now=visitAt(n,minute)
  if(!now)return []
  const free=candidates.map(c=>c.id).filter(id=>id!==now.who),next=visitAt(n,minute+slot)?.who
  const h=floor((minute-times.campaign)/60)
  return [0,1,2].map(k=>free.filter(id=>id!==next)[mod(h+k*2+n,free.filter(id=>id!==next).length)]).filter((id,i,l)=>l.indexOf(id)===i)
    .map((id,k)=>({id,k,line:leaflets[id]}))
}
// One candidate after another at the officer's desk.
export function nominationAt(n,minute){
  if(minute<times.nominate||minute>=times.campaign)return null
  const each=(times.campaign-times.nominate)/6,i=floor((minute-times.nominate)/each),who=candidates[mod(i+hash('desk'+n),6)].id
  const lines=[nominations.officer[mod(i,3)],nominations.reply[who]]
  if(i%3===1)lines.push(...nominations.desk[mod(n+i,nominations.desk.length)].lines)
  return {i,who,next:i<5?candidates[mod(i+1+hash('desk'+n),6)].id:null,t:(minute-times.nominate-i*each)*2,length:each*2,lines}
}

// From eight in the evening: the numbers, the name, a few words, applause.
const ceremonies=new Map()
export function ceremonyOf(n,choice=null){
  const r=resultOf(n,choice),key=n+'/'+r.winner.id+r.lots
  if(ceremonies.has(key))return ceremonies.get(key)
  const items=[],crowd=[{at:0,to:3,what:'murmur'}]
  let t=lay(3.2,result.intro,{kind:'chief'},items)
  if(r.lots)t=lay(t+.8,result.tie,{kind:'chief'},items)
  t+=1.6
  const named=t
  t=lay(t,[result.name[r.winner.id]],{kind:'name'},items)
  crowd.push({at:t-.5,to:t+6,what:'cheer'});t+=5.4
  const from=t
  t=lay(t,result.thanks[r.winner.id].lines,{kind:'winner'},items)
  crowd.push({at:t-.2,to:t+5,what:'applause'});t+=3.6
  t=lay(t,[result.loser[mod(n,result.loser.length)]],{kind:'crowd'},items)
  const made={n,result:r,items,crowd,named,from,length:t+3}
  if(ceremonies.size>8)ceremonies.clear()
  ceremonies.set(key,made)
  return made
}
// Everything is timed again when the lengths of recorded voices are known.
export function forget(){forums.clear();ceremonies.clear()}
// What friends talk about at the tables on this day.
export const talksFor=effect=>[...(after[effect]||[]),...adda]
