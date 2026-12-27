// A visit to the July museum: opening hours, the ticket, the street gate, what
// E does at a panel, a bench or the visitors' book, and the people who are
// there. The hours, the price and the free day are the published ones. Nobody
// here stands for a real person, and nothing can be won.
import * as T from 'three'
import {frame,toWorld,fromWorld,mirpur,wallU,northWall,southWall,lakeRoad,sides,lakeGate,gate,gateU,gateYaw,setback,path,garden,route,
  boards,benches,gardenBenches,props,levels,rooms,roomById,roomAt,indoors,porch} from './july-map.js'
import {booth,leafIds,sites} from './landmark-july.js'
import {panelById,about,bookLines,lines,places,spoken} from './july-text.js'
import {createVisitors} from './july-people.js'
import {createLineVoice} from './living-voice.js'
import {escape} from './living-sheet.js'

const {hypot,min,max,abs,sin,cos,PI,floor}=Math
const wobble=(i,k)=>abs(sin(i*12.9898+k*78.233)*43758.5453%1)
export const price=50
const ticketId='july-ticket',visitId='july-museum',bookId=i=>'july-book-'+i

// ----- opening hours -----
// Saturday to Wednesday 11:00-18:00, Friday 15:00-18:30, closed on Thursdays
// and public holidays (july36.gov.bd). Victory Day was open and free in 2026.
// The holidays that follow the moon come from the game's own calendar.
const holidays=new Set(['2-21','3-26','4-14','5-1','8-5','12-25'])
export function dayPlan(ordinal){
  const d=new Date(ordinal*864e5),key=(d.getUTCMonth()+1)+'-'+d.getUTCDate(),week=(ordinal+4)%7
  if(key==='12-16')return {from:660,to:1080,free:true}
  if(week===4)return {off:'thursday'}
  if(holidays.has(key))return {off:'holiday'}
  return week===5?{from:900,to:1110}:{from:660,to:1080}
}
export function museumState(clock){
  const p=dayPlan(clock.ordinal),m=clock.minute
  if(p.off||clock.eid)return {state:'off',why:p.off||'holiday',open:false}
  const state=m<p.from?'early':m>=p.to?'late':m>=p.to-30?'soon':'open'
  return {...p,state,open:state==='open'||state==='soon'}
}
const weekdays=[['রবিবার','Sunday'],['সোমবার','Monday'],['মঙ্গলবার','Tuesday'],['বুধবার','Wednesday'],['বৃহস্পতিবার','Thursday'],['শুক্রবার','Friday'],['শনিবার','Saturday']]
const opens=from=>from===900?['বিকেল ৩টায়','at 15:00']:['বেলা ১১টায়','at 11:00']
export function nextDay(ordinal){
  for(let i=1;i<9;i++){const p=dayPlan(ordinal+i);if(!p.off)return {days:i,...p,name:weekdays[(ordinal+i+4)%7]}}
}
// Why the gate is shut, and when it opens again.
export function reason(s,clock){
  if(s.state==='early'){const [a,b]=opens(s.from);return ['আজ '+a+' খুলবে।','Opens today '+b+'.']}
  const n=nextDay(clock.ordinal),[a,b]=opens(n.from),day=n.days===1?['কাল','tomorrow']:[n.name[0],'on '+n.name[1]]
  const [c,d]=s.state==='late'?['আজকের মতো বন্ধ।','Closed for today.']:s.why==='thursday'?['বৃহস্পতিবার বন্ধ।','Closed on Thursdays.']:['সরকারি ছুটিতে বন্ধ।','Closed on public holidays.']
  return [c+' খুলবে '+day[0]+' '+a+'।',d+' Opens again '+day[1]+' '+b+'.']
}

// ----- places -----
export const G=gateU+setback                         // the line of the gate
const deep=(v,k=4.6)=>setback*max(0,1-max(0,abs(v-gate.v)-gate.w/2)/k)
// Inside the walls. The recess in front of the gate still belongs to the street.
export const grounds=(u,v)=>u<sides[1]&&u>wallU(v)+deep(v)&&v>northWall(u)&&v<southWall(u)
const at3=(z,x=0)=>[mirpur(booth.v)+booth.out+1.3+cos(gateYaw)*x+sin(gateYaw)*z,booth.v-sin(gateYaw)*x+cos(gateYaw)*z]
// Around the ticket counter: the clerk, the player and the first in the queue.
export const counter={clerk:at3(-.95),player:at3(.95,-.5),guest:at3(.8,.85),yaw:gateYaw}
export const slot=k=>{const v=-46.4+(k-1)*1.15;return [mirpur(v)+3.1,v]}
export const staff={guard:{x:G+1.5,z:gate.v-gate.w/2-.3,yaw:PI/2-.3},hall:{x:3.4,z:-15.6,yaw:PI},upper:{x:-18.5,z:-16.8,yaw:2.46}}
// A bench seen from above: the seat of the player, that of somebody else and
// the free spot behind it.
export function places4(b){
  const [u,v,yaw]=Array.isArray(b)?b:[b.u,b.v,b.yaw],r=[cos(yaw),-sin(yaw)],back=[sin(yaw),cos(yaw)]
  return {yaw,u,v,seat:[u+r[0]*.42,v+r[1]*.42],other:[u-r[0]*.42,v-r[1]*.42],behind:[u+r[0]*.42+back[0]*.78,v+r[1]*.42+back[1]*.78],front:[u+r[0]*.42-back[0]*.78,v+r[1]*.42-back[1]*.78]}
}
export const seats=[...benches.map(b=>({f:b.f,y:levels[b.f],...places4(b)})),...gardenBenches.map(b=>({f:0,y:0,out:true,...places4(b)}))]
// The exit on the pavement, where somebody ends up who stays too long.
export const exit=[mirpur(-55)+2.6,-55]

// A line people walk along, measured in metres from its start.
export function track(line){
  const s=[0];for(let i=1;i<line.length;i++)s.push(s[i-1]+hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]))
  const l=s.at(-1)
  const at=t=>{t=max(0,min(l,t));let i=1;while(i<s.length-1&&s[i]<t)i++;const k=(t-s[i-1])/(s[i]-s[i-1]||1),[a,b]=line[i-1],[c,d]=line[i];return [a+(c-a)*k,b+(d-b)*k]}
  return {l,at,
    near(u,v){
      let best=1e9,found=0
      for(let i=1;i<line.length;i++){
        const [a,b]=line[i-1],[c,d]=line[i],x=c-a,z=d-b,t=max(0,min(1,((u-a)*x+(v-b)*z)/(x*x+z*z||1))),far=hypot(u-a-x*t,v-b-z*t)
        if(far<best){best=far;found=s[i-1]+(s[i]-s[i-1])*t}
      }
      return found
    },
    // The corners between two places on the line, in the order of walking.
    span(a,b){const list=line.filter((_,i)=>s[i]>min(a,b)+.01&&s[i]<max(a,b)-.01);return [...(a<b?list:list.reverse()),at(b)]}}
}
// Where a panel is read, moved aside for the second and third reader.
const reader=(b,side)=>{const x=cos(b.yaw)*side,z=-sin(b.yaw)*side,k=.12*abs(side);return {x:b.read[0]+x-sin(b.yaw)*k,z:b.read[1]+z-cos(b.yaw)*k,yaw:b.yaw+PI-side*.12}}
// Where people leave the line for a panel: the nearest place in the same room.
const stops=(line,list)=>list.map(b=>{
  if(!b.room)return {b,s:line.near(...b.read)}
  let s=0,far=1e9
  for(let t=0;t<=line.l;t+=.25){const [u,v]=line.at(t),d=hypot(u-b.read[0],v-b.read[1]);if(d<far&&roomAt(u,v,b.y)?.id===b.room){far=d;s=t}}
  return {b,s}
}).sort((p,q)=>p.s-q.s)
// From the line to a panel and back, round whatever stands between.
export const detour=(b,back)=>back?[...(b.via||[])].reverse():b.via||[]
export const floors=[0,1].map(f=>{const line=track(route.find(r=>r.f===f).line);return {line,stops:stops(line,boards.filter(b=>b.room&&b.f===f))}})
const pavement=v=>[mirpur(v)+1.2,v]
export const ways=[
  {line:track([[mirpur(-55)+2.6,-55],[G-2.4,-60.4],...path.slice(1),[-5,-24.4],[-5,-18.4]])},
  {line:track([[-10,21.2],...garden.slice(1),[G+2.4,-60.4],[G-2.4,-60.4],pavement(-56.6),pavement(42)])}]
for(const [i,w] of ways.entries())w.stops=stops(w.line,boards.filter(b=>!b.room&&(b.id==='cells'||b.id==='memorial')===(i===1)))
// Underfoot out of doors: the platform of the house is a step up.
const step=(u,v)=>indoors(u,v)||u>porch.box[0]-.4&&u<porch.box[2]+.4&&v>porch.box[1]-1.2&&v<-18||u>-42.6&&u<15.7&&v>20&&v<22.2?levels[0]:0

export function createJulyDay(g){
  const byId=g.landmarks?.byId,site=byId?.get('july-museum')
  if(!site)return null
  const hosts=sites.map(a=>byId.get(a.id)?.host),voice=createLineVoice(g,'audio/civic/')
  const air={owner:g,quiet:1,hush:1,mix(){}}
  let node=null,crowds=null,chunk=null,slide=0,shown=-1,state=museumState(g.clock||{ordinal:0,minute:720}),read=0,minutes=0
  let seat=null,card=null,note=-9,warned=false,late=0,guiding=true,heard=new Set(),room='',since=0,greeted=false
  let grow=0,look=0,line=[],serial=0,plan=''
  site.prepare=c=>{chunk=c;shown=-1}
  const at=()=>fromWorld(g.pos.x,g.pos.z)
  const visits=()=>g.ledger?.living?.visits||{}
  const today=()=>g.clock.ordinal
  const ticket=()=>state.free||visits()[ticketId]===today()
  const mark=id=>{if(g.ledger?.living){g.ledger.living.visits[id]=today();g.saveWallet?.()}}
  const bangla=()=>g.settings.subtitle==='বাংলা'
  const pick=pair=>bangla()?pair[0]:pair[1]
  const tell=(pair,s=3.6)=>g.alert(pick(pair),s)
  const inGrounds=()=>{const [u,v]=at();return grounds(u,v)}
  const here=()=>{const [u,v]=at();return indoors(u,v)?roomAt(u,v,g.pos.y)||roomAt(u,v,g.pos.y,.45):null}
  const seated=()=>!!seat&&g.seat===seat
  const say=(line,reach)=>voice.say(line,{x:g.pos.x,z:g.pos.z,reach})

  // ----- pages -----
  const words=([bn,en])=>'<p'+(bangla()?' lang="bn">'+escape(bn):'>'+escape(en))+'</p><p class="second"'+(bangla()?'>'+escape(en):' lang="bn">'+escape(bn))+'</p>'
  const other=pair=>bangla()?pair[1]:pair[0]
  const base={cash:false,kind:'civic',caption:'July Memorial Museum',back:'Close'}
  function panelPage(p){
    return {...base,title:pick(p.title),area:other(p.title),note:'',
      extra:'<div class="civic-read"><span class="kind">'+escape(about[p.about].join('  ·  '))+'</span><time>'+escape(pick(p.date)+'  ·  '+pick(p.place))+'</time>'+
        words(p.text)+'<cite>'+escape('সূত্র · Source: '+p.source)+'</cite></div>',rows:[],foot:other(p.date)+'  ·  '+other(p.place)}
  }
  const guideRow=()=>({id:'guide',label:'লিখিত গাইড',description:'A quiet line of text in every room',tag:guiding?'On':'Off',pressed:guiding})
  const cards=[{id:'places',label:'কোথায় কী আছে',description:'Where things are',tag:'›'},{id:'about',label:'ঘরগুলো কীভাবে সাজানো',description:'How these rooms were arranged',tag:'›'}]
  const cardPage=()=>({...(card==='places'?{...base,title:pick(['কোথায় কী আছে','Where things are']),area:other(['কোথায় কী আছে','Where things are']),extra:'<div class="civic-read">'+words(places)+'</div>'}:panelPage(panelById.about)),
    rows:[{id:'back',label:'ফিরে যান',description:'Back',tag:'←'}],act(){card=null},closed(){card=null}})
  const act=id=>{
    if(id==='guide'){guiding=!guiding;if(!guiding)voice.stop()}
    if(id==='places'||id==='about')card=id
  }
  // The hours, in one line, as they hang at the counter.
  const hours='Sat–Wed 11:00–18:00  ·  Fri 15:00–18:30  ·  Thu closed'
  function counterPage(){
    if(card)return cardPage()
    const free=state.free,have=!free&&ticket()
    return {...base,cash:undefined,title:'টিকিট কাউন্টার',area:state.open?'আজ খোলা · Open today until '+floor(state.to/60)+':'+String(state.to%60).padStart(2,'0'):pick(reason(state,g.clock)),note:hours,
      rows:[have?{id:'have',label:'আজকের টিকিট আছে',description:'You hold a ticket for today. The gate is on the left',tag:'✓',disabled:true}:
        {id:'buy',label:free?'আজ টিকিট লাগবে না':'আজকের টিকিট',description:free?'Victory Day. Everybody goes in free':'One adult, today only',tag:free?'Free':'৳'+price,disabled:!state.open||free},guideRow(),...cards],
      closed(){card=null},
      act(id){
        if(id!=='buy')return act(id)
        if(!state.open||ticket())return
        if(g.cash<price)return g.alert('Not enough cash  ·  ৳'+price)
        g.cash-=price;mark(ticketId);g.living.sheet.close();tell(lines.welcome,4.4)
      }}
  }
  function deskPage(){
    if(card)return cardPage()
    return {...base,title:'তথ্য',area:'হলঘর · Information desk',note:hours,rows:[guideRow(),...cards],closed(){card=null},act}
  }
  const dated=n=>{const d=new Date(n*864e5);return d.getUTCDate()+' '+['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][d.getUTCMonth()]}
  function bookPage(){
    const v=visits(),done=bookLines.some((_,i)=>v[bookId(i)]===today())
    return {...base,title:'দর্শনার্থীর খাতা',area:'The visitors’ book',note:done?'আজকের পাতায় লেখা হয়েছে · Written for today':'প্রতিদিন এক লাইন · One line a day',
      rows:bookLines.map(([bn,en],i)=>({id:'line-'+i,label:bn,description:en,tag:v[bookId(i)]?dated(v[bookId(i)]):'',disabled:done})),
      foot:'আপনার লেখা শুধু আপনার খেলায় থাকে · Your line stays in your own game',
      act(id){const i=+id.slice(5);if(!done&&bookLines[i])mark(bookId(i))}}
  }

  // ----- people -----
  const speak=(a,list)=>{a.script=list(a);a.wait=0;a.p.path=null}
  // One room after the other, a panel here and there, then back again.
  function* wander(f,first,side,seed,pace){
    const {line:l,stops:list}=floors[f]
    let i=first,dir=wobble(seed,1)>.5?1:-1,s=list[i].s
    yield {spot:reader(list[i].b,side)}
    yield {wait:3+9*wobble(seed,2)+abs(side)}
    for(let n=0;;n++){
      let next=i+dir*(wobble(seed,n+5)>.72?2:1)
      if(next<0||next>=list.length){dir=-dir;next=max(0,min(list.length-1,i+dir))}
      const t=list[next].s,to=reader(list[next].b,side)
      yield {go:[...detour(list[i].b,true),l.at(s),...l.span(s,t),...detour(list[next].b),[to.x,to.z]],to,speed:pace}
      yield {wait:9+11*wobble(seed,n+31)}
      i=next;s=t
    }
  }
  function* homeward(a,f){
    const {line:l}=floors[f],p=a.p.actor.position,s=l.near(p.x,p.z),end=f?l.l:l.near(-8.8,11.8)
    yield {go:[l.at(s),...l.span(s,end),...(f?[]:[[-10,16],[-10,20.4],[-10,23.4]])],speed:1.05}
  }
  function* sits(spot){yield {spot};for(;;)yield {wait:30}}
  const rest=(p,time)=>{p.actor.userData.idle(time+p.seed);p.actor.userData.tea(time+p.seed*1.7,0)}
  function* post(spot){yield {spot};for(;;)yield {wait:20}}
  // Up the drive to the house, or from the garden back to the street.
  function* strolls(i,from,side,seed,pace){
    const {line:l,stops:list}=ways[i],off=p=>[p[0],p[1]+side*.62]
    let s=from
    for(const [n,{b,s:t}] of list.entries()){
      if(t<s+3||wobble(seed,n+3)>.55)continue
      const to=reader(b,side)
      yield {go:[...l.span(s,t).map(off),[to.x,to.z]],to,speed:pace}
      yield {wait:8+9*wobble(seed,n+13)}
      s=t
    }
    yield {go:l.span(s,l.l).map((p,k,all)=>k>all.length-4?p:off(p)),speed:pace}
  }
  // Wait in line, buy a ticket, go in.
  function* queues(me,seed){
    let k=0
    for(;;){
      const n=line.indexOf(me)
      if(n<1)break
      if(n!==k){k=n;const [u,v]=slot(n);yield {go:[[u,v]],to:{x:u,z:v,yaw:.17},speed:.85}}
      else yield {wait:.7+.5*wobble(seed,n)}
    }
    yield {go:[slot(.6),counter.guest],to:{x:counter.guest[0],z:counter.guest[1],yaw:counter.yaw+PI},speed:.85}
    yield {wait:6+4*wobble(seed,7),talk:.45}
    line=line.filter(a=>a!==me)
    yield {go:[[mirpur(-54)+2.4,-54]],speed:1}
    yield* strolls(0,3,wobble(seed,8)>.5?.5:-.5,seed,.98)
  }
  const outside=()=>g.settings.quality==='Performance'?{queue:1,walks:2}:{queue:g.clock.rain?2:4,walks:g.clock.rain?3:6}
  const guests=()=>g.settings.quality==='Performance'?3:state.state==='soon'?4:g.clock.friday||(g.clock.ordinal+4)%7===6?8:6
  const seen=(u,v,far)=>{
    // Would the player see somebody appear there?
    const [a,b]=at(),x=u-a,z=v-b,d=hypot(x,z),yaw=g.camYaw-frame.yaw
    return d<far&&(-sin(yaw)*x-cos(yaw)*z)/(d||1)>.25
  }
  function fillOutside(crowd){
    const [u,v]=at(),has=id=>crowd.list.some(a=>a.id===id)
    if(!has('Gate guard'))return void crowd.add('Gate guard',{look:[13,0x4c5560,0],start:staff.guard,script:()=>post(staff.guard)})
    if(!state.open)return
    if(!has('Ticket clerk')){const s={x:counter.clerk[0],z:counter.clerk[1],yaw:counter.yaw+PI};return void crowd.add('Ticket clerk',{look:[6,0xc9d2cf,0],start:s,script:()=>post(s)}) }
    const want=outside(),walks=crowd.list.filter(a=>a.walks)
    if(line.length<want.queue&&walks.length<want.queue+want.walks&&!(line.length&&seen(...slot(line.length+1),40))&&state.state==='open'){
      const id=++serial,[a,b]=slot(line.length+1),me=crowd.add('Queue '+id,{start:{x:a,z:b,yaw:.17},script:m=>queues(m,id)})
      me.walks=true;line.push(me);return
    }
    if(walks.length-line.length>=want.walks)return
    // Near the player, but not in front of their eyes.
    const id=++serial,i=wobble(id,1)>.45?0:1,l=ways[i].line
    for(let n=0;n<7;n++){
      const s=l.l*wobble(id*7+n,2),[a,b]=l.at(s),d=hypot(a-u,b-v)
      if(d<14||d>115||seen(a,b,90)||i===1&&s>l.l-105)continue
      const side=wobble(id,4)>.5?.55:-.55,pace=.92+.2*wobble(id,5),two=wobble(id,6)>.5&&walks.length-line.length+2<=want.walks
      for(const k of two?[side,-side]:[side])crowd.add('Walker '+id+(k===side?'':'b'),{start:{x:a,z:b+k*.6},script:()=>strolls(i,s,k,id,pace)}).walks=true
      return
    }
  }
  function fillInside(crowd,f,closed){
    const has=id=>crowd.list.some(a=>a.id===id),worker=f?'Room attendant':'Hall attendant'
    if(closed)return
    if(!has(worker)){const s=f?staff.upper:staff.hall;return void crowd.add(worker,{look:f?[7,0x4c5560,0]:[11,0x4c5560,0],start:s,script:()=>post(s)})}
    const people=crowd.list.filter(a=>a.guest),list=floors[f].stops
    if(people.length>=guests())return
    const id=++serial,first=floor(wobble(id,1)*list.length),b=list[first].b,mine=here()
    // They are already there when a room comes into sight.
    if(mine&&mine.f===f&&(b.room===mine.id||hypot(b.u-at()[0],b.v-at()[1])<9))return
    if(people.some(a=>hypot(a.p.actor.position.x-b.read[0],a.p.actor.position.z-b.read[1])<1.4))return
    if(!people.some(a=>a.sits)&&wobble(id,2)>.55){
      const k=f?10:4,p=places4(benches[k]),spot={x:p.other[0],z:p.other[1],yaw:p.yaw,kind:'seat'}
      if(!mine||roomAt(p.u,p.v,levels[f])?.id!==mine.id){const a=crowd.add('Sitting '+id,{start:spot,script:()=>sits(spot),pose:rest});a.guest=a.sits=true;return}
    }
    const side=wobble(id,3)>.5?.62:-.62,pace=.78+.16*wobble(id,4),two=wobble(id,5)>.5&&people.length+2<=guests()
    for(const k of two?[side,-side]:[side])crowd.add('Guest '+id+(k===side?'':'b'),{start:reader(b,k),script:()=>wander(f,first,k,id,pace)}).guest=true
  }
  const halls=['stairs','landing','atrium','bridge']
  function people(dt){
    if((grow-=dt)>0)return
    grow=.22
    const [u,v]=at(),mine=here(),stair=mine&&halls.includes(mine.id),up=g.pos.y>3.4
    const near=hypot(max(-41-u,0,u-42),max(-19-v,0,v-21))
    // One floor at a time. In the two high halls people see both.
    const want=[!mine?near<34:!up||stair,!!mine&&(up||stair&&g.pos.y>1.6)]
    for(const f of [0,1]){
      const crowd=crowds[f+1]
      if(!want[f]){if(crowd.size)crowd.clear();continue}
      if(!state.open){
        for(let i=crowd.list.length;i--;){
          const a=crowd.list[i],p=a.p.actor.position
          if(!a.home){a.home=true;speak(a,a=>homeward(a,f));if(a.sits)a.pose=null}
          if(!mine||(roomAt(p.x,p.z,levels[f])?.id!==mine.id&&hypot(p.x-u,p.z-v)>7))a.over=true
        }
      }else fillInside(crowd,f)
      for(const a of crowd.list){
        const p=a.p.actor.position,r=roomAt(p.x,p.z,levels[f],.3)
        a.p.actor.visible=!mine||r?.id===mine.id||hypot(p.x-u,p.z-v)<15||stair&&!!r&&halls.includes(r.id)
      }
    }
    const crowd=crowds[0]
    crowd.node.visible=!mine||mine.id==='hall'||mine.id==='atrium'
    if(mine&&!crowd.node.visible)return
    for(const a of crowd.list){
      if(!a.walks)continue
      const p=a.p.actor.position,d=hypot(p.x-u,p.z-v)
      if(d>150||!state.open&&!seen(p.x,p.z,70)||indoors(p.x,p.z)&&!a.p.path){a.over=true;line=line.filter(q=>q!==a)}
      else if(!state.open&&!a.home){a.home=true;line=line.filter(q=>q!==a);const l=ways[1].line;speak(a,function*(){yield {go:grounds(p.x,p.z)?[...l.span(l.near(p.x,p.z),l.l)]:[pavement(42)],speed:1.15}})}
    }
    if(!state.open)for(const a of crowd.list)if(a.id==='Ticket clerk'&&!seen(...counter.clerk,60))a.over=true
    fillOutside(crowd)
  }

  // ----- E -----
  function board(u,v,y){
    let best=null,far=9
    for(const b of boards){
      if(abs(b.y-y)>1)continue
      const x=u-b.u,z=v-b.v,d=-sin(b.yaw)*x-cos(b.yaw)*z,l=abs(cos(b.yaw)*x-sin(b.yaw)*z)
      if(d<.15||d>3||l>1.35)continue
      const q=d+l;if(q<far){far=q;best=b}
    }
    return best
  }
  let found=null,kind='',looked=-1
  function near(){
    if(!node||g.type!=='foot'||g.seat||g.heat>0||g.knockedOut||g.living.sheet.active)return null
    // The answer is kept for a tenth of a second: prompt() runs every frame.
    if(g.time-looked<.1&&g.time>=looked)return kind
    looked=g.time;kind='';found=null
    const [u,v]=at(),y=g.pos.y,d=(a,b)=>hypot(u-a,v-b),inside=indoors(u,v)
    if(!inside&&d(...counter.player)<1.75)return kind='counter'
    if(!grounds(u,v)){
      const n=v-lakeRoad(u);if(abs(u-lakeGate.u)<4.6&&n>-6&&n<2)return kind='south'
      return ''
    }
    if(inside&&y<2&&d(props.desk.u,props.desk.v+1.3)<1.5)return kind='desk'
    if(inside&&y<2&&d(props.book.u-.9,props.book.v)<1.25)return kind='book'
    if(found=board(u,v,y))return kind='board'
    for(const s of seats)if(abs(s.y-y)<1&&d(s.u,s.v)<1.5&&!crowds[s.out?0:s.f+1].near(...s.seat,.6)){found=s;return kind='bench'}
    return ''
  }
  function sit(s){
    const p=toWorld(...s.seat),q=toWorld(...s.behind)
    seat=g.seat={bench:true,living:true,x:p.x,y:s.y,z:p.z,yaw:frame.yaw+s.yaw,height:.455,start:g.time}
    g.pos.set(q.x,g.pos.y,q.z);g.yaw=g.camYaw=seat.yaw;g.speed=0;g.clearKeys?.()
  }
  function rise(){if(seated())g.seat=null;seat=null;g.clearKeys?.()}
  function leave(){
    if(seated())rise()
    const p=toWorld(...exit)
    g.pos.set(p.x,0,p.z);g.yaw=g.camYaw=frame.yaw+PI/2;g.speed=0;g.clearKeys?.()
    if(typeof matchMedia==='undefined'||!matchMedia('(prefers-reduced-motion: reduce)').matches)g.canvas?.animate?.([{opacity:0},{opacity:1}],{duration:420})
  }
  // Open for the public in the hours, and for whoever is still inside.
  function leaves(dt){
    const [u,v]=at(),d=hypot(u-G,v-gate.v),want=state.open||grounds(u,v)&&d<9?1:0
    if(slide!==want){slide+=Math.sign(want-slide)*min(abs(want-slide),dt*.62);if(d>120)slide=want}
    if(!chunk||slide===shown)return
    shown=slide
    for(const [i,id] of leafIds.entries())chunk.move(id,(i?1:-1)*slide*(gate.w/2-.1),0,0)
  }
  function closing(dt){
    if(!inGrounds()){warned=false;late=0;return}
    if(state.state==='soon'&&warned!==today()){warned=today();tell(lines.soon,4.4)}
    if(state.open){late=0;return}
    if(!late){tell(lines.shut,5);late=.01;const p=dayPlan(today());if(p.off||g.clock.minute>p.to+40||g.clock.minute<p.from)late=60}
    late+=dt
    if(late>75&&g.type==='foot'&&!g.living.sheet.active&&!g.photo?.active)leave()
  }
  // Rooms are quiet. The garden keeps a little of the city.
  function sound(dt,mine){
    const k=min(1,dt*1.8),[u,v]=at(),park=grounds(u,v)
    const q=mine?.08:park?.45:1,h=mine?.2:park?.62:1
    air.quiet+=(q-air.quiet)*k;air.hush+=(h-air.hush)*k
    if(abs(q-air.quiet)<.004)air.quiet=q
    if(abs(h-air.hush)<.004)air.hush=h
  }
  function narrate(dt,mine){
    const id=mine?.id==='bridge'?'atrium':mine?.id==='stairs'?'':mine?.id||''
    // A page is open, or somebody walked on: the line has done its work.
    if(g.living.sheet.active){if(voice.busy)voice.stop();since=0;return}
    if(id!==room){room=id;since=0;if(id&&voice.busy&&!heard.has(id))voice.stop();return}
    if(!room||(since+=dt)<.8)return
    if(room==='hall'&&!greeted&&state.open){greeted=true;mark(visitId);say(spoken.hello,15)}
    if(!guiding||heard.has(room)||voice.busy)return
    heard.add(room);say(spoken[room],16)
  }
  const swallow=['KeyJ','KeyX','KeyZ','KeyY','KeyH']
  return {
    attach(group){
      node=new T.Group();node.name='July museum visitors';group.add(node)
      crowds=[step,()=>levels[0],()=>levels[1]].map((floor,i)=>{const n=new T.Group();n.name=['Garden','Ground floor','Upper floor'][i];node.add(n);const c=createVisitors(n,floor);c.node=n;return c})
      line=[];grow=0;shown=-1;g.mixer?.shows?.add(air)
    },
    detach(){
      for(const c of crowds||[])c.clear()
      node?.removeFromParent();voice.stop();line=[];if(seated())rise()
      node=crowds=null;g.mixer?.shows?.delete(air);air.quiet=air.hush=1
    },
    update(dt){
      if(!node||!g.clock)return
      // The calendar can jump, after a night's sleep or a test.
      const now=g.clock.ordinal*1440+g.clock.minute,jump=abs(now-minutes)>dt+6
      minutes=now
      if((read-=dt)<=0||jump){read=.25;state=museumState(g.clock)}
      if(jump&&plan!==state.state){for(const c of crowds)c.clear();line=[];heard.clear()}
      plan=state.state
      const mine=here(),[u,v]=at()
      leaves(dt);people(dt);sound(dt,mine);closing(dt);narrate(dt,mine)
      for(const c of crowds)if(c.size)c.update(dt,g.time,u,v)
      voice.update(dt)
      if(seat&&!seated())seat=null
      if(!grounds(u,v)&&heard.size&&hypot(u-G,v-gate.v)>30){heard.clear();greeted=false}
    },
    prompt(){
      if(!node)return null
      if(seated())return ['E','Stand up']
      const k=near()
      if(!k)return null
      if(k==='board')return ['E','Read  ·  '+pick(panelById[found.id].title)]
      return ['E',{counter:'টিকিট  ·  Tickets',desk:'তথ্য  ·  Information',book:'দর্শনার্থীর খাতা  ·  Visitors’ book',bench:'Sit down',south:'Closed gate'}[k]]
    },
    interact(){
      if(seated())return rise()
      const k=near(),{sheet}=g.living
      // The game stands still behind a page, so the caption must go first.
      if(k&&k!=='bench')voice.stop()
      if(k==='board'){const p=panelById[found.id];return sheet.open(()=>panelPage(p))}
      if(k==='counter')return sheet.open(counterPage)
      if(k==='desk')return sheet.open(deskPage)
      if(k==='book')return sheet.open(bookPage)
      if(k==='south')return tell(lines.south,4)
      if(k==='bench')sit(found)
    },
    input(code){
      if(!node)return false
      if(seated()){
        if(['KeyE','KeyY','KeyW','KeyA','KeyS','KeyD','Space','KeyF'].includes(code)){rise();return true}
        return false
      }
      // No blows and no horn in here.
      return g.type==='foot'&&swallow.includes(code)&&inGrounds()
    },
    blocked(x,z){
      if(!node)return false
      const [u,v]=fromWorld(x,z)
      if(abs(v-gate.v)<gate.w/2+.3&&abs(u-G-.3)<.6){
        const [a]=at()
        if(a>G)return slide<.55&&u<a
        if(state.open&&ticket()&&!(g.heat>0))return slide<.55
        if(u<a)return false
        if(g.time-note>4){note=g.time;tell(g.heat>0?lines.notnow:state.open?lines.buy:reason(state,g.clock),4)}
        return true
      }
      if(!crowds[0].size&&!crowds[1].size&&!crowds[2].size)return false
      const c=indoors(u,v)?crowds[g.pos.y>3.4?2:1]:crowds[0]
      return c.size>0&&c.stops(u,v,...at(),.38)
    },
    clears:p=>!!p.host&&hosts.some(h=>h&&h.x===p.x&&h.z===p.z),
    get help(){return seated()?'<kbd>E</kbd> Stand up':node&&g.type==='foot'&&inGrounds()?'<kbd>W A S D</kbd> Walk <kbd>E</kbd> Read, sit <kbd>C</kbd> View <kbd>M</kbd> Map':null},
    // Nothing loud in here: the integrator asks this before a fight, a race or a call.
    get calm(){return !!node&&inGrounds()},
    get doors(){return state.open},
    get state(){return state},get slide(){return slide},get seat(){return seat},
    get people(){return crowds?crowds.map(c=>c.size):[0,0,0]},get crowds(){return crowds},get heard(){return heard},
    ticket,leave,
    rows(){
      if(!g.clock)return []
      const s=museumState(g.clock)
      return [{id:'july-museum-go',name:'July Memorial Museum',tag:s.state==='off'||s.state==='late'?'Closed':s.state==='early'?'Opens '+floor(s.from/60)+':00':'Open',
        info:'The house, the garden and '+boards.length+' panels in Bangla and English. '+(s.free?'Free today.':'Ticket ৳'+price+' at the Mirpur Road gate.')}]
    },
    act(id){
      if(id!=='july-museum-go')return false
      g.waypoint=g.target={...site.road,name:'July Memorial Museum',landmark:'july-museum'};g.pathTime=0
      g.living.sheet.close?.();g.alert('July Memorial Museum pinned on your map')
      return true
    },
    reset(){for(const c of crowds||[])c.clear();line=[];heard.clear();greeted=false;warned=false;late=0;card=null;if(seated())rise();voice.stop()}
  }
}
export {rooms}
