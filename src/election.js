// The fictional election of the campus, in the game loop. DUCSU Bhaban and
// Modhur Canteen are the two places where most of it happens; on polling day
// there are desks in front of the Arts Building and the library as well, and
// afterwards the library or the late bus may show what the vote has changed.
//
// What happens when is in election-cycle.js, who is where in
// election-roster.js, what is said in election-speech.js. This file wakes the
// places near the visitor, hands every part the same small state, and offers
// the visitor something to do. Far from the campus it only looks at a clock.
import * as T from 'three'
import {createCrowd} from './election-crowd.js'
import {createProps} from './election-props.js'
import {createTroupe} from './election-people.js'
import {createQueue} from './election-queue.js'
import {createSpeech,questionOf} from './election-speech.js'
import {createPages,phases,whenOf} from './election-sheet.js'
import {createBallot,leash} from './election-vote.js'
import {createLibrary,late,outside,readers} from './election-library.js'
import {createLateBus,door,gathered,nextBus,waiting as busQueue} from './election-bus.js'
import {createTable} from './madhur-table.js'
import {createLineVoice} from './living-voice.js'
import {createPlayer} from './programme-player.js'
import {createStreetSound} from './living-sound.js'
import {hold,choiceIn,effectAt,eventOn,resultOf,stateAt,tallyAt,times,upcoming} from './election-cycle.js'
import {canteenOpen,live,playing,roster,zoneAt} from './election-roster.js'
import {ceremonyOf,forget,forumOf,moodAt,visitAt} from './election-forum.js'
import {atBooth,atBox,atDesk,frames,polls,standing,waiting} from './election-places.js'
import {nets,wayTo} from './election-ways.js'
import {proposals} from './election-cast.js'
import * as ducsu from './ducsu-plan.js'
import * as madhur from './madhur-plan.js'
import {pavementAt} from './du-plan.js'
import {desk as helpers,keeper,leaflets,office,poll,print,recorded,sweep} from './election-lines.js'
import {assetUrl} from './assets.js'

const {hypot,min,max,abs,ceil,sin,cos,PI}=Math
const noise=n=>{const x=sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)}
// The first letter only, or DUCSU and Modhur would lose theirs.
const small=text=>text[0].toLowerCase()+text.slice(1)
// Metres at which a place wakes up and goes to sleep again.
const areas=[{id:'ducsu',wake:96,rest:126},{id:'modhu',wake:82,rest:108},
  {id:'arts',wake:78,rest:98,when:s=>s.k===1&&s.minute>=480&&s.minute<times.seal+40},
  {id:'library',wake:78,rest:98,far:170,when:s=>s.k===1&&s.minute>=480&&s.minute<times.seal+40||s.effect==='library'},
  {id:'tsc',wake:118,rest:145,when:s=>s.effect==='buses'}]
const keep=280                                            // metres until the bodies are given back
const {F}=ducsu
const byRank=list=>list.map((s,i)=>({...s,rank:s.rank??noise(i*2.9+list.length)})).sort((a,b)=>a.rank-b.rank)

export function createElection(g,scene,cam){
  const sites=Object.fromEntries(areas.map(a=>[a.id,g.landmarks?.byId?.get(a.id)]).filter(([,s])=>s))
  if(!sites.ducsu||!sites.modhu)return {}
  const book=()=>g.ledger?.living,save=()=>g.saveWallet?.(),site=id=>sites[id]
  const ballot=createBallot(book,save),voice=createLineVoice(g,'audio/election/')
  const props=createProps(g,scene),awake=new Map(),near={},eye=cam||null
  const player=createPlayer(g.mixer,{owner:g,folder:'audio/tsc/',where(out){out.clip=out.next=null;out.frozen=!awake.size}})
  const sounds=createStreetSound(g,{channels:3}),library=sites.library&&createLibrary(g,scene,sites.library,props.lamps),bus=sites.tsc&&createLateBus(g,scene,sites.tsc)
  const s={clock:null,choice:null,plan:null,last:null},states={},heard={what:'',level:0},open=[],stage={level:0}
  let crowd=null,detail='',noises=null,look=0,minutes=0,spot=null,spots=0,here=[0,0],taken=new Set(),mood='',seat=null,hits=null,slip=null
  let memo={key:'',effect:null,last:null}

  const base=()=>book()?.base||g.clock?.ordinal||0,festival=()=>g.settings.festival||'Calendar'
  const troupe=id=>awake.get(id)?.troupe
  const person=name=>{for(const [id,a] of awake){const p=a.troupe?.get(name);if(p)return {id,p}}}
  const local=id=>sites[id].local(g.pos.x,g.pos.z)
  const reach=(id,u,v)=>{const [a,b]=local(id);return hypot(a-u,b-v)}

  // The promise that is at work today. It changes only with the result, so
  // it is worked out when the day, the hour of the result or a ballot changes.
  function effectNow(){
    hold(book()?.held);const {ordinal,minute}=g.clock,votes=book()?.votes,k=ordinal+(minute>=times.result?'b/':'a/')+base()+'/'+festival()+'/'+Object.keys(votes||{}).length
    if(memo.key!==k){
      const old=book()?.enacted;let e=effectAt(g.clock,base(),votes,festival())
      if(old?.n!=null&&old.day<=ordinal&&e.since<=old.day)e={id:old.id,since:old.day,n:old.n}
      const r=resultOf(e.n,choiceIn(votes,e.n))
      memo={key:k,effect:{id:e.id,since:e.since},last:{...r,day:e.since}}
      const b=book()
      if(b&&(b.enacted?.id!==e.id||b.enacted?.day!==e.since)){
        const fresh=b.enacted&&ordinal===e.since
        b.enacted={id:e.id,day:e.since,n:e.n};save()
        if(fresh)g.post?.('Campus (a fictional election) • '+r.winner.en+' is elected. '+proposals[e.id].see[1]+'.')
      }
    }
    return memo
  }
  // One object with everything the parts want to know.
  function read(){
    const {clock}=g,{effect,last}=effectNow(),few=g.settings.quality==='Performance'
    stateAt(clock,base(),festival(),s)
    if(s.k>=0&&book()&&book().held?.n!==s.n){book().held={n:s.n,start:s.plan.start};save()}
    s.clock=clock;s.minute=clock.minute;s.few=few;s.dark=clock.dark;s.time=g.time
    s.effect=effect.id;s.effectOf=last.n;s.last=last;s.winner=last.winner;s.since=clock.ordinal-effect.since
    s.choice=choiceIn(book()?.votes,s.n)
    const m=clock.minute,{k}=s
    s.posters=k===0&&m>=times.campaign||k===1||k===2&&m<480
    // Paper gathers through the day and is swept up the morning after.
    s.litter=k===0?max(0,min(1,(m-times.campaign)/390)):k===1?.8:k===2&&m<660?.8*min(1,(660-m)/180):0
    s.canteen=canteenOpen(clock)
    if(k===1){s.tally=tallyAt(s.n,m,s.choice);s.result=resultOf(s.n,s.choice);s.named=times.result+ceremonyOf(s.n,s.choice).named/2}
    s.serve=table.errand
    return s
  }

  // Places that wake up and fall asleep.
  function scan(){
    const far=g.landmarks.remote?1e9:0
    let some=1e9
    for(const a of areas){
      const q=sites[a.id]
      if(!q)continue
      const d=far+hypot(g.pos.x-q.x,g.pos.z-q.z),on=awake.has(a.id),wanted=(!a.when||a.when(s))&&d<(on?a.rest:a.wake)
      if(a.id==='library')library?.update(d<a.far&&s.effect==='library',g.clock)
      if(wanted){near[a.id]=d;some=min(some,d)}
      if(wanted&&!on)rouse(a.id)
      if(!wanted&&on)sleep(a.id)
      if(!a.when)some=min(some,d)
    }
    if(!awake.size&&crowd&&some>keep){crowd.dispose();crowd=null}
  }
  function rouse(id){
    const q=sites[id],root=new T.Group()
    root.name='Election · '+id;root.position.set(q.x,0,q.z);root.rotation.y=q.yaw;scene.add(root)
    states[id]=s
    awake.set(id,{id,root,troupe:id==='tsc'?null:createTroupe(g,q,root),queue:null,fresh:true,visitor:{held:false,mine:-1,wet:false}})
    open.push(awake.get(id))
    if(eye&&awake.get(id).troupe)awake.get(id).troupe.camera=eye
    if(!crowd){crowd=createCrowd(g,scene,eye);detail=g.settings.quality}
  }
  // `keep`: only the crowd is changed, and the visitor stays in the chair.
  function sleep(id,keep){
    const a=awake.get(id)
    awake.delete(id);open.splice(open.indexOf(a),1);delete near[id];delete states[id]
    a.troupe?.dispose();a.queue?.clear();a.root.removeFromParent()
    for(const name of groupsOf[id])crowd?.hide(name)
    if(id==='modhu'&&!keep)table.release()
    if(id==='tsc')bus.release()
    if(id==='ducsu'&&seat&&!keep)rise()
  }
  const groupsOf={ducsu:['rows','behind','square','screen','hall','print','list','court'],modhu:['diners'],arts:[],library:['readers','steps'],tsc:['bus']}

  // ---- The people without a name -----------------------------------------
  const road=nets.ducsu.points.road,west=nets.ducsu.points.west
  const rowWay=q=>[road,west,[ducsu.stage.aisle,15.4],[ducsu.stage.aisle,q.v-.44],[q.u,q.v-.44]]
  const openWay=q=>[road,west,[18.4,15.4],[18.4,q.v+.4]],besideWay=q=>[road,west,[13.4,15.6]]
  const hallWay=()=>[[13.3,10.5],[11.4,8.5],[7.2,8.5],[3.9,7]],gate=madhur.place&&nets.modhu.points.road
  const canteenWay=q=>[gate,...wayTo('modhu',gate,q.out)]
  const ground=(name,y=0,o={})=>byRank(standing[name].map((q,i)=>({y,...q,id:name+i,...o})))
  const crowds={
    behind:ground('forum'),square:byRank(standing.result.map((q,i)=>({y:0,...q,id:'q'+i,rank:(q.v-4.9)*.2+noise(i*3.7)}))),screen:ground('screen'),hall:ground('hall',F),
    print:waiting.print.map((q,i)=>({y:0,...q,id:'p'+i})),
    list:[[11.95,-2.2],[11.9,-1]].map(([u,v],i)=>({u,v,yaw:Math.atan2(u-ducsu.seatBoard.u,v-ducsu.seatBoard.v),y:F,id:'l'+i,seed:70+i*9})),
    court:[[22.7,11.4],[22.9,12.5],[22.5,16.2],[12.8,11.3],[12.6,12.4],[23.1,13.5]].map(([u,v],i)=>({u,v,y:0,yaw:Math.atan2(u-17.6,v-12.9),id:'k'+i,seed:90+i*11})),
    bus:busQueue.map(q=>({...q,y:pavementAt(q.u,q.v)}))
  }
  const rows=new Map(),diners=new Map()
  function rowsOf(n){
    if(!rows.has(n)){
      const kept=new Set(forumOf(n).exchanges.map(e=>e.chair?.id))
      rows.clear();rows.set(n,ducsu.audience.filter(c=>!kept.has(c.id)).map((c,i)=>({u:c.u,v:c.v,y:0,yaw:(noise(i+n)-.5)*.12,id:c.id,seed:(i*13+n*7)%997,rank:c.row*.09+noise(i*1.7+n)})).sort((a,b)=>a.rank-b.rank))
    }
    return rows.get(n)
  }
  // Everybody who eats at Modhur without being part of a scene. One table is
  // always left free for the visitor.
  function dinersOf(ordinal,scene){
    const k=ordinal+'/'+scene
    if(!diners.has(k)){
      const out=[7,live.a.n,...(scene?[live.b.n]:[])]
      if(diners.size>3)diners.clear()
      diners.set(k,madhur.chairs.filter(c=>!out.includes(c.table)&&!['t8-1','t10-0'].includes(c.id)).map((c,i)=>({...c,y:madhur.F,seed:(i*17+ordinal)%997,rank:noise(c.table*5.3+ordinal)*.6+noise(i*2.1+ordinal)*.5})).sort((a,b)=>a.rank-b.rank))
    }
    return diners.get(k)
  }
  const onTerrace=id=>+id.slice(1).split('-')[0]>7
  const tide=[[420,5],[480,10],[600,13],[720,24],[840,25],[930,14],[1050,20],[1170,21],[1215,7],[1260,0]]
  function eaters(m,few){
    let i=tide.length-1
    while(i>0&&m<tide[i][0])i--
    const [a,n]=tide[i],[b,l]=tide[i+1]||[1440,0]
    return ceil((n+(l-n)*(m-a)/(b-a))*(few?.34:1))
  }
  const ramp=(m,a,b)=>max(0,min(1,(m-a)/(b-a)))
  function gather(now){
    if(!crowd)return
    if(now)crowd.settle()
    const {k,few,phase,clock}=s,m=s.minute,wet=clock.rain?.55:1
    const put=(id,name,list,cap,o={})=>{
      if(!awake.has(id))return
      if(cap>0)crowd.show(name,sites[id],list,{...o,cap:ceil(cap),now:now||awake.get(id).fresh})
      else if(crowd.has(name))crowd.hide(name,now)
    }
    const forum=k===0?ramp(m,880,926)*(1-ramp(m,1050,1066)):0
    put('ducsu','rows',rowsOf(s.n),forum*(few?26:48)*wet,{posture:'sits',ways:rowWay})
    put('ducsu','behind',crowds.behind,k===0?ramp(m,940,960)*(1-ramp(m,1050,1062))*(few?3:12)*wet:0,{ways:openWay})
    const end=k===1&&m>=times.result?times.result+s.show/2:0,crowded=k!==1?0:end?1-ramp(m,end+4,end+26):ramp(m,1130,1190)
    put('ducsu','square',crowds.square,crowded*(few?26:64)*wet,{ways:openWay})
    put('ducsu','screen',crowds.screen,k===1?ramp(m,980,1000)*(1-ramp(m,1194,1206))*(few?4:11)*wet:0,{ways:besideWay})
    put('ducsu','hall',crowds.hall,k===1?ramp(m,984,1000)*(1-ramp(m,1184,1196))*(few?3:8):0,{ways:hallWay})
    // No queue at the print stall while people watch the screen beside it.
    const plain=!['forum','seal','count','result'].includes(phase)
    put('ducsu','print',crowds.print,s.effect==='printing'&&plain&&m>600&&m<1140?few?1:3:0,{posture:'waits',ways:besideWay})
    put('ducsu','list',crowds.list,s.effect==='seats'&&m>600&&m<1080&&!['nominate','poll','seal','count'].includes(phase)?few?1:2:0)
    put('ducsu','court',crowds.court,playing(s)?few?2:6:0,{ways:besideWay})
    const scene=k===0&&!!visitAt(s.n,m)
    put('modhu','diners',dinersOf(clock.ordinal,scene),s.canteen?clock.ramadan?few?6:18:eaters(m,few):0,{posture:'dines',ways:canteenWay})
    crowd.shut('diners',!!clock.rain,onTerrace)
    // Nobody takes the chair the visitor sits on.
    if(seated())crowd.without('rows',seat.forum)
    if(table.seated())crowd.without('diners',table.chair)
    const night=s.effect==='library'&&late(clock)
    put('library','readers',readers,night&&!clock.blackout?(m<120?1-.7*ramp(m,30,118):ramp(m,1070,1140))*(few?14:42):0,{posture:'reads',ways:()=>[[1.2,16],[.6,6.8],[0,2.6]]})
    put('library','steps',outside,night?few?2:6:0)
    const next=s.effect==='buses'?nextBus(m):null
    put('tsc','bus',crowds.bus,next||bus?.time!=null?gathered(bus?.time??next.t,few?5:13):0,{posture:'waits',ways:()=>[[-2,31.4],[-11.4,31.2]],out:()=>[door],level:pavementAt})
    // The queues walk by themselves.
    for(const [id,a] of awake){
      const p=polls[id],open=phase==='poll'&&!!p
      if(open&&!a.queue&&crowd.ready){a.queue=createQueue(crowd,sites[id],p,{few});a.queue.fill()}
      if(a.queue&&!open){if(now||s.phase!=='seal'){a.queue.clear();a.queue=null}else a.queue.close()}
    }
  }
  // Which chairs at Modhur and in front of DUCSU have somebody on them.
  function chairsTaken(){
    taken=new Set()
    const seen={}
    for(const name of ['rows','diners'])for(const p of crowd?.people(name)||[]){taken.add(p.id);if(!p.path&&name==='diners')seen[p.id]=true}
    for(const [id,a] of awake)for(const p of a.troupe?.people.values()||[])if(p.want?.chair){taken.add(p.want.chair);if(id==='modhu'&&!p.path)seen[p.want.chair]=true}
    const by={}
    for(const id of Object.keys(seen).sort()){const [t,i]=id.slice(1).split('-');(by[t]??=[]).push(i)}
    s.tables=Object.entries(by).map(([t,l])=>t+'.'+l.join('.')).join()
  }

  // ---- The canteen, the ballot and the sheets ----------------------------
  const table=createTable(g,scene,sites.modhu,{voice,used:id=>taken.has(id),helper(){const p=troupe('modhu')?.get('mama');return p?troupe('modhu').where('mama'):null},tray:on=>troupe('modhu')?.tray('mama',on)})
  const speech=createSpeech(g,{voice,site,crowd:()=>crowd,queue:id=>awake.get(id)?.queue,
    where:(id,name)=>troupe(id)?.get(name)?troupe(id).where(name):null,
    *present(){for(const [id,a] of awake)for(const p of a.troupe?.people.values()||[])yield [id,p]}})
  const tell=(line,id,place)=>speech.say(line,id,place||local(id))
  const desk={
    get state(){return s},ballot,question:questionOf,
    upcoming:()=>upcoming(g.clock,base(),festival(),4),wait:waitFor,
    pay(price){
      if(g.cash<price){g.alert('Not enough cash  ·  ৳'+price);return false}
      g.cash-=price;save();sounds.ring('coins',g.pos.x,g.pos.z,{reach:8,level:.5})
      tell(print.done[0],'ducsu',[ducsu.kiosk.u,ducsu.kiosk.v]);return true
    },
    answer(yes,place){
      ballot.answer(yes);g.living.sheet.close()
      if(yes)hand(place);else tell(poll.refuse[0],place)
    },
    // A change of mind, at the board and not at the desk.
    enrol(){ballot.answer(true);g.alert('Your name is on the voters’ list  ·  In this story',3)},
    folded(){g.alert('Folded once  ·  Now into the sealed box',3)}
  }
  const pages=createPages(g,desk),show=page=>g.living.sheet.open(page)
  function hand(place){
    if(ballot.take(s.n,place)){tell(poll.paper[0],place);g.alert('Your ballot paper  ·  Go to a free booth',3.4)}
  }
  function officer(place){
    if(ballot.voted(s.n))return tell(poll.again[0],place)
    if(ballot.role==='student')return hand(place)
    // Asked once. Whoever said no is not asked again, see the notice board.
    if(ballot.role)return tell(poll.refuse[0],place)
    tell(poll.hello[0],place);show(pages.offer(place))
  }
  function drop(place){
    if(!ballot.drop(s.n,place))return
    memo.key='';tell(poll.done[0],place);g.alert('Your vote is in the box  ·  Nobody will ask',3.4)
    const p=polls[place];slip={t:0,mesh:paperSlip(),at:sites[place].world([p.box.u,p.box.v]),y:p.y}
    slip.mesh.rotation.y=sites[place].yaw+p.box.yaw;scene.add(slip.mesh);sounds.ring('thud',slip.at.x,slip.at.z,{reach:6,level:.3,pitch:1.8})
  }
  // The folded paper falls into the clear box.
  function paperSlip(){
    const m=new T.Mesh(new T.BoxGeometry(.12,.012,.08),new T.MeshStandardMaterial({color:0xf6f2e2,roughness:.9}));m.name='Folded ballot';return m
  }
  function clearSlip(){if(slip){slip.mesh.removeFromParent();slip.mesh.geometry.dispose();slip.mesh.material.dispose();slip=null}}

  // Skip to a public event. Nothing is decided on the way there.
  function waitFor(e){
    if(!e)return
    if(g.type!=='foot'||g.heat>0||g.outings?.busy||g.seat)return g.alert('Finish what you are doing first')
    if(ballot.giveBack())g.alert('The officer keeps your paper')
    let left=(e.ordinal-g.clock.ordinal)*1440+e.at-3-g.clock.minute
    g.living.sheet.close()
    while(left>.01){
      const step=min(left,700),to=g.clock.ordinal*1440+g.clock.minute+step
      g.calendar.skip(g.time,((g.clock.minute+step)%1440)/60);g.clock=g.calendar.update(g,0);left-=step
      if(abs(g.clock.ordinal*1440+g.clock.minute-to)>2)break
    }
    const q=sites[e.site]
    if(hypot(q.x-g.pos.x,q.z-g.pos.z)>45)pin(e.site,e.en)
    look=0;g.banner?.(e.bn,e.en+'  ·  '+g.clock.stamp+'  ·  '+q.name)
  }
  function pin(id,name){g.waypoint=g.target={...sites[id].target,name};g.pathTime=0}

  // ---- A chair in the forum ----------------------------------------------
  const seated=()=>!!seat&&g.seat===seat
  function takeChair(c){
    const p=sites.ducsu.world([c.u,c.v]),q=sites.ducsu.world([c.u,c.v-.46])
    seat={living:true,bench:true,forum:c.id,x:p.x,y:0,z:p.z,yaw:sites.ducsu.yaw,height:ducsu.stage.seat,start:g.time}
    g.pos.set(q.x,0,q.z);g.yaw=g.camYaw=seat.yaw;g.speed=0;g.clearKeys?.();g.seat=seat
    crowd?.without('rows',c.id);g.alert(s.phase==='forum'?'The open forum  ·  E to stand up':'It begins at 15:30  ·  E to stand up',3)
  }
  function rise(){if(seat&&g.seat===seat){g.seat=null;g.clearKeys?.()}seat=null}
  function freeChair(u,v){
    let best=null,d=.95
    if(props.has('rows'))for(const c of ducsu.audience){const l=hypot(c.u-u,c.v-v);if(l<d&&!taken.has(c.id)){d=l;best=c}}
    return best
  }

  // ---- What one can do here ----------------------------------------------
  // Fixed points {u,v,y,r,label,run}, and people, who are asked by name.
  const fixed={
    ducsu:[{u:9.6,v:-4.95,y:F,r:1.35,label:'Read the notice board',run:()=>show(pages.board)},
      ...ducsu.panels.map(p=>({u:p.u+sin(p.yaw)*.8,v:p.v+cos(p.yaw)*.8,y:F,r:.85,label:'Read this panel',run:()=>show(pages.history(p.id))})),
      {u:ducsu.seatBoard.u-.85,v:ducsu.seatBoard.v,y:F,r:.9,label:'Read the seat list',when:()=>props.has('seats'),run:()=>show(pages.list)},
      {u:ducsu.kiosk.u,v:ducsu.kiosk.v+1.05,y:0,r:1.05,label:()=>'Print  ·  ৳'+(s.effect==='printing'?2:3)+' a page',when:()=>s.minute>=540&&s.minute<1230,run(){tell((s.effect==='printing'?print.cheap:print.dear)[0],'ducsu',[ducsu.kiosk.u,ducsu.kiosk.v]);show(pages.stall)}}],
    modhu:[{u:madhur.bust.u,v:madhur.bust.v-.95,y:madhur.F,r:.8,label:'Who is this?',run:()=>show(pages.bust)}]
  }
  for(const f of frames)fixed[f.site].push({u:f.u+sin(f.yaw)*.8,v:f.v+cos(f.yaw)*.8,y:0,r:1.15,label:'Read the posters',when:()=>s.posters,run:()=>show(pages.people)})
  for(const [id,p] of Object.entries(polls)){
    const d=atDesk(p),x=atBox(p),mine=()=>ballot.paper?.place===id
    fixed[id]=[...(fixed[id]||[]),
      {u:d.u,v:d.v,y:p.y,r:.95,label:()=>ballot.voted(s.n)?'Speak to the officer':ballot.role==='student'?'Ask for a ballot':'Speak to the officer',when:()=>s.phase==='poll'&&!ballot.paper,run:()=>officer(id)},
      ...p.booths.map((_,i)=>{const b=atBooth(p,i);return {u:b.u,v:b.v,y:p.y,r:.8,booth:i,label:()=>ballot.paper.folded?'Open the paper again':'Mark your ballot',when:()=>s.phase==='poll'&&mine()&&!awake.get(id)?.queue?.busy(i),run(){ballot.open();show(pages.ballot)}}}),
      {u:x.u,v:x.v,y:p.y,r:.85,label:'Drop it into the box',when:()=>s.phase==='poll'&&mine()&&ballot.paper.folded,run:()=>drop(id)},
      {u:p.board.u+sin(p.board.yaw)*.8,v:p.board.v+cos(p.board.yaw)*.8,y:0,r:.9,label:'Who is standing?',when:()=>s.phase==='poll',run:()=>show(pages.people)}]
  }
  const people=[
    {who:()=>s.winner.id,r:1.7,label:p=>'Speak to '+p.winner.en.split(' ')[0],when:p=>p.want.act==='chat'&&p.want.kind==='desk',run:()=>tell(pick(office[s.winner.id]),'ducsu')},
    {who:()=>'nodi',r:1.7,label:()=>'Ask the volunteer',run:()=>tell(pick(helpers),'ducsu')},
    {who:()=>'keeper',r:1.8,label:()=>'Ask the keeper',run:()=>tell(pick(keeper),'ducsu')},
    {who:()=>'ratul',r:1.8,label:()=>'Speak to Ratul',when:p=>p.want.act==='sweep',run:()=>tell(sweep[0],'ducsu')}
  ]
  let turn=0
  const pick=list=>list[turn++%list.length]
  function choose(){
    spot=null
    if(g.type!=='foot'||g.seat||g.heat>0||g.knockedOut||g.landmarks.remote)return
    let best=1
    const offer=(d,r,o)=>{if(d/r<best){best=d/r;spot=o}}
    for(const id of awake.keys()){
      const [u,v]=local(id)
      for(const f of fixed[id]||[]){const d=hypot(f.u-u,f.v-v);if(d<f.r&&abs(f.y-g.pos.y)<.36&&(!f.when||f.when()))offer(d,f.r,f)}
      const a=troupe(id)
      if(!a)continue
      if(id==='ducsu')for(const q of people){
        const p=a.get(q.who())
        if(!p||p.path)continue
        p.winner=s.winner
        const d=hypot(p.actor.position.x-u,p.actor.position.z-v)
        if(d<q.r&&abs(p.actor.position.y-g.pos.y)<.5&&(!q.when||q.when(p)))offer(d,q.r,{label:q.label(p),run:q.run})
      }
      for(const p of a.people.values())if(p.want?.act==='give'&&!p.path){
        const d=hypot(p.actor.position.x-u,p.actor.position.z-v)
        if(d<1.9)offer(d,1.9,{label:'Take a leaflet',run:()=>show(pages.person(p.name,leaflets[p.name]))})
      }
      if(id==='modhu'){const c=table.free(u,v,g.pos.y);if(c)offer(hypot(c.u-u,c.v-v)+.25,1.27,{label:'Sit down',run:()=>table.sit(c)})}
      if(id==='ducsu'&&g.pos.y<.2){const c=freeChair(u,v);if(c)offer(hypot(c.u-u,c.v-v)+.25,1.2,{label:'Sit down',run:()=>takeChair(c)})}
    }
  }
  function prompt(){
    if(!awake.size||g.type!=='foot')return null
    if(table.seated())return table.prompt()
    if(seated())return ['E','Stand up']
    return spot&&!g.seat?['E',typeof spot.label==='function'?spot.label():spot.label]:null
  }
  function interact(){
    if(table.seated())return table.interact()
    if(seated())return rise()
    spot?.run();look=min(look,.05)
  }
  function input(code){
    if(table.input(code))return true
    if(!seated())return false
    if(['KeyE','KeyY','KeyW','KeyA','KeyS','KeyD','Space'].includes(code)){rise();return true}
    return false
  }

  // ---- Sound and the game under the lamps ---------------------------------
  function react(){
    const d=near.ducsu
    if(d===undefined)return
    const list=s.phase==='forum'?forumOf(s.n).crowd:s.phase==='result'?ceremonyOf(s.n,s.choice).crowd:null
    if(list)moodAt(list,s.t,heard);else heard.what=''
    if(s.phase==='count')heard.what='watch',heard.level=1
    const [u,v]=here,far=hypot(u-18.5,v-6),loud=max(0,1-far/55)**1.5
    if(heard.what!==mood){
      mood=heard.what
      if(mood==='applause'||mood==='cheer')player.strike(s.few||s.clock.rain?'applause-small':'applause',{gain:loud*(mood==='cheer'?1:.75)})
      if(mood==='hands')player.strike('hands',{gain:loud*.4})
    }
    for(const name of ['rows','behind','square'])crowd?.mood(name,heard.what,heard.level)
    crowd?.mood('screen',s.phase==='count'?'watch':'',1)
  }
  // A shuttlecock between two people, a stroke every second and a bit.
  let pair=[]
  function rally(dt){
    const on=pair
    if(on.length<2||on[0].path||on[1].path){if(hits)hits.mesh.visible=false;return}
    if(!hits){
      const cork=new T.Mesh(new T.ConeGeometry(.034,.075,9,1,true),new T.MeshStandardMaterial({color:0xffffff,emissive:0xffffff,emissiveIntensity:.35,side:T.DoubleSide}))
      cork.name='Shuttlecock';hits={mesh:cork,k:0,side:0,n:0,span:1.2,x:[.2,-.3]}
    }
    const h=hits,[a,b]=h.side?[on[1],on[0]]:on,m=h.mesh
    if(m.parent!==awake.get('ducsu').root)awake.get('ducsu').root.add(m)
    m.visible=true;h.k+=dt/h.span
    if(h.k>=1){h.k-=1;h.side^=1;h.n++;h.span=.95+.45*noise(h.n);h.x=[h.x[1],(noise(h.n*3.1)-.5)*3.4];const w=sites.ducsu.world([m.position.x,m.position.z]);sounds.ring('clink',w.x,w.z,{reach:17,level:.16,pitch:.62});return rally(0)}
    const {k}=h,from=a.actor.position,to=b.actor.position,rise=1.5+1.6*noise(h.n*1.7)
    // It leaves one racket at head height and meets the other there.
    m.position.set(17.6+h.x[0]+(h.x[1]-h.x[0])*k,2.05+4*rise*k*(1-k)*(1-.25*k),from.z+(to.z-from.z)*k*(1.25-.25*k))
    m.rotation.set(-PI/2*Math.sign(to.z-from.z)*(1-1.1*k),0,0)
    a.hit=k<.22?.5+k*2.3:0;b.hit=k>.74?(k-.74)*1.92:0
    a.want.u=17.6+h.x[0]*.86-.2;b.want.u=17.6+h.x[1]*.86-.2
    for(const p of [a,b])if(p.spot){p.spot.x+=(p.want.u-p.spot.x)*min(1,dt*2.6);p.lean=p.want.u-p.spot.x}
  }

  function update(dt){
    if(!g.clock)return
    const {clock}=g,total=clock.ordinal*1440+clock.minute,jump=abs(total-minutes)>dt*.5+1.5
    minutes=total
    // Nothing but a look at the clock while the visitor is elsewhere.
    if((look-=dt)<=0||jump&&awake.size){
      look=.24;read()
      if(jump&&awake.size){speech.reset();clearSlip()}
      // Another quality in the settings: everybody leaves and others come.
      if(crowd&&detail!==g.settings.quality){for(const id of [...awake.keys()])sleep(id,true);crowd.dispose();crowd=null}
      scan()
      if(awake.size)refresh(jump)
    }
    // Nobody near: what was put up is taken down with the last place.
    if(!awake.size&&ballot.giveBack())g.alert('You left your paper at the desk  ·  You can come back for it',3.4)
    if(!awake.size){if(props.made.size)props.update(dt,g.time,site,states,true);return}
    s.clock=clock;s.minute=clock.minute;s.time=g.time;s.t=(clock.minute-s.from)*2
    if(seat&&(!seated()||g.heat>0||g.knockedOut||s.k!==0||s.minute>1064))rise()
    if(crowd&&!crowd.ready){crowd.prepare(min(...Object.values(near))<46);if(crowd.ready)gather(true)}
    // The tables, the stage and the paper on the walls.
    props.update(dt,g.time,site,states,jump)
    fresh--
    for(let i=0;i<open.length;i++){
      const a=open[i]
      a.troupe?.update(dt,g.time,voice)
      if(!a.queue)continue
      a.queue.update(dt,a.visitor)
      if(s.phase==='seal'&&!a.queue.people.length)a.queue=null
    }
    if(slip){
      slip.t+=dt;const k=min(1,slip.t/.55)
      slip.mesh.position.set(slip.at.x,slip.y+1.08-(k<.3?0:(k-.3)**2*.62),slip.at.z);slip.mesh.rotation.z=.5*k
      if(slip.t>3.5)clearSlip()
    }
    rally(dt)
    crowd?.update(dt,g.time)
    if(bus&&near.tsc!==undefined&&(s.effect==='buses'||bus.shown))bus.update(s.effect==='buses'?nextBus(s.minute)?.t:null,dt)
    table.update(dt,s.effect)
    speech.update(dt,s,near)
    stage.level=near.ducsu!==undefined&&(s.phase==='forum'||s.phase==='result')?.01:0;player.place(stage)
    noises[0].on=noises[1].on=near.modhu!==undefined&&s.canteen;noises[2].on=near.ducsu!==undefined&&s.effect==='printing'&&s.minute>=600&&s.minute<1140
    sounds.update(dt)
    if((spots-=dt)<=0){spots=.12;attend();choose()}
  }
  // Eight times a second: what the visitor's own steps mean to the others.
  function attend(){
    if(near.ducsu!==undefined)here=local('ducsu')
    for(const {id,queue,visitor} of open)if(queue){
      const p=polls[id],[u,v]=local(id),d=atDesk(p)
      visitor.wet=!!s.clock.rain;visitor.held=hypot(d.u-u,d.v-v)<1.2
      visitor.mine=ballot.paper?.place===id?p.booths.findIndex((_,i)=>{const b=atBooth(p,i);return hypot(b.u-u,b.v-v)<1}):-1
    }
    if(ballot.paper){
      const {place}=ballot.paper,q=sites[place],p=polls[place],w=q.world([p.desk.u,p.desk.v])
      if(s.phase!=='poll'||ballot.paper.n!==s.n||hypot(w.x-g.pos.x,w.z-g.pos.z)>leash){ballot.giveBack();g.alert(s.phase==='poll'?'You left your paper at the desk  ·  You can come back for it':'The boxes are sealed  ·  Your paper stays blank',3.4)}
    }
    react()
  }
  // Four times a second: who should be here, and what is on the tables.
  let fresh=0
  function refresh(now=false){
    noises??=[['kettle','modhu',2.4,-8.6,8,.4],['spoon','modhu',-1.3,-6.8,9,.3],['machine','ducsu',ducsu.kiosk.u,ducsu.kiosk.v,7,.3]].map(([kind,id,u,v,far,level])=>{const w=sites[id].world([u,v]);return sounds.place({kind,x:w.x,z:w.z,reach:far,level})})
    s.show=s.k===1?ceremonyOf(s.n,s.choice).length:0
    s.serve=table.errand
    for(const [id,a] of awake){
      if(!a.troupe)continue
      const [u,v]=local(id)
      s.zone=id==='ducsu'?zoneAt(u,v,g.pos.y):'out'
      a.troupe.follow(roster(id,s),now||a.fresh)
    }
    gather(now);chairsTaken()
    pair=awake.has('ducsu')&&playing(s)?[...troupe('ducsu').people.values()].filter(p=>p.want?.act==='racket'):[]
    for(const a of awake.values()){if(a.fresh)fresh=2;a.fresh=false}
  }

  // Residents of the two sites who would stand in the middle of something.
  const inWay=[['ducsu',20.6,8.4,()=>s.k===0&&s.minute>=870&&s.minute<1110||s.k===1&&s.minute>=960||props.has('court')],['ducsu',-.9,8.2,()=>s.k===1&&s.minute>=480],
    ['ducsu',12.4,18.9,()=>s.k===0],['modhu',9.5,2.1,()=>s.k===1&&s.minute>=480&&s.minute<990],['modhu',2.7,10.6,()=>s.k===0]]
  const solid=(x,z)=>{
    for(const [id,a] of awake){
      const [u,v]=sites[id].local(x,z)
      if(props.blocked(id,u,v)||a.troupe?.blocked(u,v))return true
    }
    return !!crowd?.blocked(x,z)||!!bus?.blocked(x,z)
  }
  function reset(){
    rise();table.release();ballot.giveBack();clearSlip();speech.reset()
    for(const id of [...awake.keys()])sleep(id)
    library?.release();player.release();memo.key='';look=0;minutes=0;spot=null;mood='';pair=[]
    if(hits){hits.mesh.removeFromParent();hits.mesh.geometry.dispose();hits.mesh.material.dispose();hits=null}
  }
  loadVoices()
  // Lengths of the recorded lines. Without them the captions are timed to read.
  function loadVoices(){
    if(typeof fetch==='undefined'||typeof document==='undefined')return
    fetch(assetUrl('audio/election/index.json')).then(r=>r.ok?r.json():{}).then(list=>{for(const [id,t] of Object.entries(list||{}))if(t>0)recorded[id]=t;forget()}).catch(()=>{})
  }
  return {
    update,prompt,interact,input,reset,
    blocked:(x,z)=>awake.size>0&&solid(x,z)&&!solid(g.pos.x,g.pos.z),
    clears(p){
      if(!awake.size||!p.a)return false
      for(const [id,u,v,when] of inWay)if(p.a.id===id&&awake.has(id)&&when()){const [a,b]=sites[id].local(p.x,p.z);if(hypot(a-u,b-v)<.4)return true}
      return false
    },
    camera(camera,tilt,actor){table.camera(camera,tilt,actor)},
    get help(){return table.help||(seated()?'E  Stand up':ballot.paper?ballot.paper.folded?'Drop your paper into the sealed box':'Take your paper to a booth':null)},
    rows(){
      if(!g.clock)return []
      read()
      const [bn,en]=phases[s.phase]||phases.before,[next]=desk.upcoming(),now=['nominate','campaign','forum','poll','count','result'].includes(s.phase)
      return [{id:'election',name:'Campus election  ·  ক্যাম্পাস নির্বাচন',tag:now?'On now':next?whenOf(next,g.clock):'',
        info:'Fictional. '+(now?bn+'  ·  '+en:next?next.bn+'  ·  '+next.en+', '+small(next.info[1]):en)+'. At work now: '+small(proposals[s.effect].en)+'.'}]
    },
    act(id){
      if(id!=='election')return false
      const now=eventOn(s.phase,g.clock.ordinal,festival()),[next]=desk.upcoming(),e=now||next,q=sites[e?.site||'ducsu']
      pin(q.id,q.name);g.living.sheet.close?.();g.alert(q.name+' pinned on your map')
      return true
    },
    // What the vote has changed: {id,since}. `since` is the day of the result.
    get effect(){return g.clock?effectNow().effect:null},
    get state(){return s},get near(){return near},get awake(){return [...awake.keys()]},get crowd(){return crowd},get spot(){return spot},
    get chair(){return seated()?seat.forum:null},get lateBus(){return bus},
    troupe,person,ballot,table,props,voice,speech,library,pages,desk,wait:waitFor,phaseOf:()=>stateAt(g.clock,base(),festival())
  }
}
