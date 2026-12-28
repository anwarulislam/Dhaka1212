// Daily life at Kala Bhaban, the Central Library, Charukala and Hakim Chattar:
// lessons one can sit in on, the round seat of Bottola, the line before the
// library opens, drawing, printing and clay, masks before Boishakh, old books,
// carrom, and a guitar in the evening. The buildings are in
// campus-west-arts.js, -library.js, -charukala.js and -hakim.js.
//
//   campus-west-plan.js    where things are, for everybody
//   campus-west-day.js     timetable: only the clock goes in
//   campus-west-people.js  the same people as bodies, moves in -moves.js
//   campus-west-things.js  papers, bicycles, pots, masks, lamps
//   campus-west-door.js    the folding grille of the library and its hours
//   campus-west-paint.js   what is written and painted on them
//   campus-west-lines.js   what is said, and the words on the boards
//
// Nothing is saved. When the election has people of its own at Kala Bhaban or
// the library, ours stay away from there.
import {createLamps} from './living-lamps.js'
import {createLineVoice} from './living-voice.js'
import {createStreetSound} from './living-sound.js'
import {escape} from './living-sheet.js'
import {arts,artsFloor,boards,hakim,library,onRing,pupil,ringOf} from './campus-west-plan.js'
import {boardOf,greet,lessonBoard,notices,oldBooks,plaque,teaTalk} from './campus-west-lines.js'
import {bell,lesson,news,places,teaOpen} from './campus-west-day.js'
import {createPeople} from './campus-west-people.js'
import {createThings} from './campus-west-things.js'
import {createDoor} from './campus-west-door.js'

const {PI,abs,cos,hypot,max,min,sin}=Math
const names={arts:'Kala Bhaban',library:'DU Central Library',charukala:'Charukala',hakim:'Hakim Chattar'}
const seatOn=(ring,r,a,site,extra)=>({site,at:ringOf(ring,r,a),step:ringOf(ring,r+.85,a),yaw:a+PI,y:0,...extra})
// Where the player may sit down with others.
export const seats={
  bottola:seatOn(arts.banyan.at,arts.banyan.r,arts.banyan.free,'arts',{height:.47,label:'Sit down at Bottola'}),
  adda:seatOn(hakim.rings[0],hakim.r,hakim.free,'hakim',{height:hakim.top,label:'Sit down with them'}),
  class:{site:'arts',at:pupil,step:[pupil[0]+.52,pupil[1]],yaw:PI/2,y:.6,height:.465,label:'Take a seat in class'}
}
// What can be read, and from where.
export const readable={
  plaque:{site:'arts',at:[arts.banyan.at[0]-5.7,arts.banyan.at[1]-2.35],r:1.5,label:'Read the stone'},
  ...Object.fromEntries(Object.entries(boards).map(([id,[x,,z,,,yaw]])=>[id,{site:'arts',at:[x+1.05*sin(yaw),z+1.05*cos(yaw)],r:1.75,label:'Read the notices'}])),
  library:{site:'library',at:[-5.6,library.canopy+1],r:1.5,label:'Read the notices'},
  lesson:{site:'arts',at:[14.3,-11.2],r:1.05,label:'Look at the black board'},
  books:{site:'hakim',at:[hakim.books[0]+1.9,hakim.books[1]+3.2],r:1.6,label:'Look through the books'}
}
export const tea={at:[hakim.counter[0]+.4,hakim.counter[1]+1.3],r:1.3,price:10,heal:6,sprint:24}
const bangla=n=>[...String(n)].map(d=>'০১২৩৪৫৬৭৮৯'[d]??d).join('')
export function page(id){
  const two=(bn,en)=>'<p lang="bn">'+escape(bn)+'</p><p class="second">'+escape(en)+'</p>',base={kind:'civic',cash:false,back:'Step back'}
  if(id==='plaque')return {...base,title:plaque.title,caption:'Bottola  ·  Kala Bhaban',area:'কলা ভবনের সামনে',note:'In front of the Arts Building',extra:'<div class="civic-read">'+two(plaque.bn,plaque.en)+'<cite>The Daily Star, Dhaka Tribune and UNB on Bottola and on 2 March 1971. The stone itself was made for the game.</cite></div>',foot:'Real events, dated'}
  if(id==='lesson')return {...base,title:lessonBoard.title,caption:'How a Bangla sentence is built',area:'শ্রেণিকক্ষ · Class room',note:'',extra:'<div class="civic-read">'+two(lessonBoard.rows[0],'Subject + object + verb')+two(lessonBoard.rows[1],'I read books. Word for word: I books read')+two(lessonBoard.rows[2],'She is my friend. Where is the verb?')+two(lessonBoard.home,'Homework: ten sentences from your own talk')+'</div>',foot:'An invented lesson'}
  if(id==='books')return {...base,title:'পুরোনো বই',caption:'Old books  ·  Hakim Chattar',area:bangla(oldBooks.length)+'টি বই',note:'On top of the piles today',
    extra:'<div class="civic-read">'+oldBooks.map(b=>'<time lang="bn">'+escape(b.bn)+'</time>'+two(b.text,b.en)).join('')+'</div>',foot:'Invented titles'}
  const list=boardOf[id].map(n=>notices.find(o=>o.id===n))
  return {...base,title:'নোটিশ বোর্ড',caption:'Notice board  ·  '+(id==='library'?names.library:names.arts),area:bangla(list.length)+'টি কাগজ',note:list.length+' papers on it',
    extra:'<div class="civic-read">'+list.map(n=>'<time lang="bn">'+escape(n.bn)+'</time>'+two(n.text,n.en)).join('')+'</div>',foot:'All of them are invented'}
}
export function createCampusWest(g,scene,cam){
  const site=id=>g.landmarks?.byId?.get(id)
  if(!g.city||!places.every(site))return {}
  const lamps=createLamps(scene),voice=createLineVoice(g,'audio/campus-west/'),sound=createStreetSound(g,{channels:3})
  // The visitors, voters and readers of the election come first.
  const absent=id=>(g.election?.troupe?.(id)?.people?.size||0)>0||id==='library'&&!!g.election?.library?.open
  const people=createPeople(g,scene,cam,{site,voice,away:absent}),things=createThings(g,scene,{site,lamps}),door=createDoor(g,{site:()=>site('library'),kit:()=>things.kits.get('library')})
  const gaps=Object.fromEntries(places.map(id=>[id,Infinity]))
  let look=0,gap=Infinity,at='arts',here=[0,0],kettle=null,music=null,rung=null,greeted='',turn=0,sat=0,cup=0

  function measure(){
    const {x,z}=g.pos;gap=Infinity
    for(const id of places){const s=site(id),[u,v]=s.local(x,z),d=hypot(max(0,abs(u)-s.w/2),max(0,abs(v)-s.d/2));gaps[id]=d;if(d<gap){gap=d;at=id;here=[u,v]}}
  }
  const free=()=>g.type==='foot'&&!g.seat&&!(g.heat>0)&&!g.knockedOut&&!g.photo?.active
  const seated=()=>g.seat?.west||null
  const inClass=([u,v])=>u>arts.room.from&&u<arts.room.to&&v<arts.room.front&&v>arts.room.back
  function near(){
    if(!free()||gap>0)return null
    const [u,v]=site(at).local(g.pos.x,g.pos.z);let best=null,least=1
    for(const [id,s] of Object.entries(seats))if(s.site===at&&!(g.clock.rain&&id!=='class')){
      const d=hypot(u-s.step[0],v-s.step[1])/(id==='class'?1.1:1.5)
      const {x,z}=site(at).world(s.step);if(d<least&&abs(g.pos.y-s.y)<.4&&!people.blocked(x,z)){least=d;best={seat:id,...s}}
    }
    for(const [id,r] of Object.entries(readable))if(r.site===at){const d=hypot(u-r.at[0],v-r.at[1])/r.r;if(d<least&&abs(g.pos.y-(r.site!=='arts'||id==='plaque'?0:artsFloor(...r.at)))<.4){least=d;best={read:id,...r}}}
    if(at==='hakim'&&!g.clock.blackout){const d=hypot(u-tea.at[0],v-tea.at[1])/tea.r;if(d<least&&!cup&&teaOpen(g.clock)&&people.find('tea'))best={tea:true,label:'Lemon tea  ·  ৳'+tea.price}}
    if(!best&&at==='library'&&door.before([u,v]))best={shut:true,label:'Closed door'}
    return best
  }
  // Paid at once, drunk after a moment.
  function drink(){
    if(g.cash<tea.price){people.speak('tea',teaTalk.poor);return g.alert?.('Not enough cash  ·  ৳'+tea.price)}
    g.cash-=tea.price;g.saveWallet?.();people.speak('tea',teaTalk.sold[turn++%teaTalk.sold.length]);cup=6
    const p=site('hakim').world([hakim.counter[0]-1,hakim.counter[1]]);sound.ring('spoon',p.x,p.z,{reach:12,level:.5})
  }
  function finish(){
    g.health=min(100,(g.health??100)+tea.heal);g.energyUntil=max(g.energyUntil||0,g.time+tea.sprint);if(g.ledger?.living)g.ledger.living.treats=(g.ledger.living.treats||0)+1
    g.alert?.('Lemon tea  ·  +'+tea.heal+' health  ·  Sprint '+tea.sprint+' s')
  }
  function sit(o){
    const s=site(o.site),p=s.world(o.at),b=s.world(o.step)
    g.seat={living:true,bench:true,west:o.seat,x:p.x,y:o.y,z:p.z,yaw:s.yaw+o.yaw,height:o.height,start:g.time}
    g.pos.set(b.x,o.y,b.z);g.yaw=g.camYaw=g.seat.yaw;g.speed=0;g.clearKeys?.();sat=1.2
  }
  function rise(){g.seat=null;g.clearKeys?.()}
  // Somebody turns to whoever sits down.
  function welcome(){
    const kind=seated();if(!kind||voice.busy)return
    const playing=kind==='adda'&&people.active.has('hakim-guitar'),group=people.active.get({bottola:'arts-bottola',adda:playing?'hakim-guitar':'hakim-adda',class:'arts-class'}[kind])
    if(!group?.some(m=>m.body))return
    const list=playing?greet.guitar:greet[kind],l=list[turn++%list.length]
    const m=group.find(m=>m.body&&(m.role.name===l.by||!m.role.name&&(m.role.who[0]==='f')===l.female))||group.find(m=>m.body)
    const p={x:people.crowd?m.body.x:0,z:people.crowd?m.body.z:0},o=people.origin
    voice.say(l,{x:p.x+o[0],z:p.z+o[1],reach:14})
  }
  function hush(){kettle?.end();music?.end();kettle=music=null}
  function hear(){
    const {clock}=g
    if(gaps.hakim<60){
      const p=site('hakim').world([hakim.counter[0]-1.35,hakim.counter[1]])
      kettle??=sound.place({kind:'kettle',x:p.x,z:p.z,y:1.2,reach:9,level:.5})
      kettle.on=teaOpen(clock)&&!!people.find('tea')
      // Four chords that belong to nobody, see living-sound.js.
      const q=site('hakim').world(onRing(hakim.rings[0],hakim.adda[1]))
      music??=sound.place({kind:'guitar',x:q.x,z:q.z,y:1,reach:19,level:.5})
      music.on=!!people.find('guitar')
    }else hush()
    // The peon rings by hand, in the hall of Kala Bhaban.
    const now=gaps.arts<60?bell(clock):null
    if(now!==rung){if(now!==null&&clock.minute-now<2){const p=site('arts').world([0,-6]);sound.ring('bell',p.x,p.z,{reach:52,level:.7,pitch:.72})}rung=now}
  }
  function update(dt){
    if(!g.pos||!g.clock)return
    if((look-=dt)<=0||g.seat?.west){look=gap<160?.25:1;measure()}
    if(gap>260&&!people.crowd&&!things.kits.size)return
    const {clock}=g
    if(cup>0&&(cup-=dt)<=0){cup=0;finish()}
    people.update(dt,clock,gap)
    things.update(clock,gaps,!!g.election?.library?.open);door.update(dt,gaps.library)
    if(gap<70){
      hear();voice.update(dt);sound.update(dt)
      if(sat>0&&(sat-=dt)<=0)welcome()
      // Whoever comes in late is noticed.
      const key=clock.ordinal+'/'+lesson(clock)
      if(greeted!==key&&at==='arts'&&!g.seat&&lesson(clock)!==null&&abs(g.pos.y-.6)<.3&&inClass(site('arts').local(g.pos.x,g.pos.z))&&people.find('teacher')){greeted=key;people.speak('teacher',greet.class[turn++%greet.class.length])}
    }else if(kettle||voice.busy){hush();voice.stop();sound.update(dt)}
  }

  return {
    update,
    prompt(){
      if(seated())return ['E','Stand up']
      const o=near();return o?['E',o.label]:null
    },
    interact(){
      if(seated())return rise()
      const o=near();if(!o)return
      if(o.seat)sit(o);else if(o.tea)drink();else if(o.shut)door.why();else g.living?.sheet?.open?.(page(o.read))
    },
    input(code){
      if(!seated()||!['KeyE','KeyY','KeyW','KeyA','KeyS','KeyD','Space'].includes(code))return false
      rise();return true
    },
    blocked(x,z){
      if(gap>25)return false
      if(people.blocked(x,z))return true
      if((g.pos.y||0)>=1.5)return false
      const [u,v]=site(at).local(x,z);return things.solid(at,u,v)||at==='library'&&door.blocked(u,v)
    },
    get help(){return seated()?'E  Stand up':null},
    rows(){
      if(!g.clock)return []
      const {place,info,tag}=news(g.clock);return [{id:'campus-west',name:names[place],info,tag}]
    },
    act(id){
      if(id!=='campus-west')return false
      const {place}=news(g.clock),s=site(place)
      g.waypoint=g.target={...s.road,name:names[place],landmark:place};g.pathTime=0
      g.living?.sheet?.close?.();g.alert?.(names[place]+' pinned on your map')
      return true
    },
    reset(){people.release();voice.stop();door.reset();look=0;gap=Infinity;greeted='';sat=cup=0;if(seated())rise()},
    get state(){return {gap,at,here,people:people.crowd?.size??0,active:[...people.active.keys()],kits:[...things.kits.keys()],talk:people.talk?.lines[0]?.id,near:near()?.label}},
    people,things,door,voice,sound
  }
}
