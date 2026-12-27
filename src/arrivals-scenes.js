// What happens between the customs hall and the door of a car, party by
// party: who comes for whom, how they find each other, and how the luggage
// gets into the boot. Every scene is a small programme for arrivals-walk.js,
// so an hour of it can run in fast motion before the player looks.
import {begin,both,go,reach,tick,there} from './arrivals-walk.js'
import {yawOf} from './street-flow.js'
import * as plan from './arrivals-plan.js'
import {clips,clothes,stands,uniform} from './arrivals-people.js'
import {names,pile,welcomes} from './arrivals-props.js'
import {lines} from './arrivals-lines.js'

const {PI,abs,floor,hypot,max,min,sign}=Math
// Who takes part: two relatives for a passenger, as the sign at the rail says.
// `car` is what comes for them.
export const casts={
  mother:{folk:['mother','father'],guest:['worker'],load:['case','box','bundle','duffel'],car:'micro',met:true},
  child:{folk:['wife','girl'],guest:['worker'],load:['case','box','bundle'],car:'sedan',met:true},
  couple:{folk:['wife'],guest:['brother'],load:['case','case','duffel'],car:'sedan',met:true},
  friends:{folk:['worker','brother'],guest:['clerk'],load:['case','duffel'],car:'sedan',met:true},
  elder:{folk:['sister','brother'],guest:['staff','mother','father'],load:[],car:'micro',met:true},
  board:{folk:['staff'],guest:['clerk'],load:['case','case'],car:'sedan',met:true},
  taxi:{folk:[],guest:['worker','wife'],load:['case','box','bundle'],car:'taxi'},
  shuttle:{folk:[],guest:['brother','worker']},
  crew:{folk:[],guest:['clerk','sister','clerk']},
  solo:{folk:[],guest:['worker']}
}
// Whoever comes out alone, and with what.
const singles=[['worker','push'],['clerk','pull'],['brother','bag'],['worker','push'],['sister','pull'],['staff','bag'],['worker','bag'],['clerk','push']]
const palette={worker:'worker',staff:'shirt',clerk:'shirt',father:'panjabi',brother:'panjabi',mother:'women',wife:'women',sister:'women',girl:'children',boy:'children'}
const tall={worker:1,girl:.67,boy:.69}
export function castOf(kind,few){
  const {folk,guest}=casts[kind]
  if(!few)return {folk,guest}
  return {folk:folk.slice(0,kind==='elder'?1:2),guest:kind==='crew'?guest.slice(0,2):kind==='shuttle'?guest.slice(0,1):kind==='elder'?guest.slice(0,2):guest}
}
export const sizeOf=(kind,few)=>{const {folk,guest}=castOf(kind,few);return folk.length+guest.length}
const until=(ok,most=9)=>{let t=0;return dt=>(t+=dt)>most||ok()}

// ---- A party --------------------------------------------------------------
export function createParty(stage,{id,kind,at,come,seed,flight},{dice,here=false}){
  const {field,c,few}=stage,{folk,guest}=castOf(kind,few)
  const o={id,kind,at,come,seed,flight,stage,c,dice,here,who:{},folk:[],guests:[],all:[],cart:null,bay:null,car:null,place:null,spot:null,seen:false,through:false,on:false,done:false,
    q:dice()<.5?-1:1,lane:0,time:0,size:folk.length+guest.length}
  equip(o,field)
  o.log={}                                             // when things happened, for the tests
  o.thread=begin(lives[kind]?lives[kind](o):reunion(o))
  o.step=dt=>{
    o.time+=dt
    if(tick(o.thread,dt)&&!o.done){o.done=true;finish(o)}
    for(const p of o.all)if(p.riding)ride(p)
  }
  return o
}
// What every scene works with. Also used for the farewells upstairs.
export function equip(o,field,y=0){
  const {dice}=o,colour=name=>{const set=clothes[palette[name]];return set[floor(dice()*set.length)]}
  // A person in the frame of the site. Nobody wears the same twice.
  o.add=(name,list,x,z,yaw=0,extra)=>{
    const p=field.add({kind:name,party:o,x,z,y,yaw,rest:'idle',gait:'walk',hold:null,act:null,no:0,child:name==='girl'||name==='boy',scale:tall[name],
      dye:colour(name),seed:floor(dice()*9973),pace:1.15,...extra})
    for(let i=0;i<4&&o.all.some(q=>q.dye===p.dye);i++)p.dye=colour(name)
    list.push(p);o.all.push(p)
    return p
  }
  // Once, then back to what they did.
  o.act=(p,clip)=>{if(!p)return 0;p.act=clip;p.no++;return clips[(p.child?'kid.':'')+clip]?.seconds||2}
  o.say=(line,p)=>o.stage.say(line,p)
  // Places at the spot: a away from the door, b towards the road.
  o.P=(a,b)=>[o.spot.x+o.q*a,o.spot.z+b]
  o.look=to=>to==='out'?yawOf(o.q,0):to==='in'?yawOf(-o.q,0):to==='rail'?0:to==='road'?PI:to
  o.meet=(p,a,b,face,options={})=>{if(p){const [x,z]=o.P(a,b);go(p,x,z,{face:o.look(face),...options})}}
  o.hold=(p,clip,q,other)=>{p.close=q.close=o;p.rest=clip;q.rest=other}
  o.part=(...list)=>{for(const p of list)if(p){p.close=null;p.rest='idle'}}
  return o
}
function finish(o){
  const {stage}=o
  for(const p of o.all)stage.field.remove(p)
  for(const g of [o.group,o.comers])g?.stop()
  if(o.cart&&!o.cart.left)stage.drop(o.cart)
  stage.leave(o)
}
// A child on somebody's arm, or an old lady in her chair.
export function ride(p){
  const on=p.riding,s=Math.sin(on.yaw),c=Math.cos(on.yaw)
  if(on.wheels){p.x=on.x;p.z=on.z;p.yaw=on.yaw;p.y=0}
  else{const a=.3,b=-.02;p.x=on.x-s*a+c*b;p.z=on.z-c*a-s*b;p.yaw=on.yaw+PI;p.y=.63}
  p.path=null
}

const slots=n=>[{a:.72,o:.74},{a:-.72,o:-.5},{a:-.85,o:.42},{a:-1.6,o:.05},{a:-1.75,o:-.55}].slice(0,n)
const pairs=n=>[{a:-.12,o:.62},{a:-.85,o:.1},{a:-1,o:.7},{a:-1.7,o:.3}].slice(0,n)
const withSlots=(people,list)=>people.map((p,i)=>({p,i,...list[i]}))
const shift=(c,way)=>way.map(([x,z])=>[c.u+x,z])

// ---- Those who wait ------------------------------------------------------
function* waitFor(o){
  const {stage,c,dice,folk}=o,{field}=stage
  o.place=stage.claimPlace(o)
  const home=()=>{
    const {x,z}=o.place.at,n=folk.length,wide=o.place.few?.5:.72
    folk.forEach((p,i)=>{
      const child=p.child,off=n<2?0:n===2?(i-.5)*(child||folk[1].child?.62:wide*1.25):(i-1)*wide
      // Straight up to the rail, not slantwise through whatever stands beside it.
      go(p,c.u+x+off,z+(child?-.03:0)+(o.place.late?.08*i:0),{speed:1,face:door(o,x+off,z),via:p.z>z+1.9?[[c.u+x+off,z+1.7]]:[]})
    })
  }
  if(o.here){
    const {x,z}=o.place.at
    folk.forEach((p,i)=>{p.x=c.u+x+(i-.5)*.5;p.z=z;p.yaw=door(o,x,z);p.inside=false})
  }else{
    const k=stage.entrance(o),way=shift(c,plan.enter(c,k,[o.place.at.x,o.place.at.z+.35])),[[ax,az],[bx,bz]]=way,l=hypot(bx-ax,bz-az)
    yield until(()=>field.empty(ax,az,1.3),25)
    for(const [i,p] of folk.entries()){p.x=ax-(bx-ax)/l*.55*i;p.z=az-(bz-az)/l*.55*i;p.yaw=yawOf(bx-ax,bz-az);p.inside=false}
    const g=o.comers=field.createGroup(o,folk[0],withSlots(folk.slice(1),pairs(3)),{speed:folk.some(p=>p.child)?1.05:1.2,room:.45})
    yield g.take(way,{gates:k===2?[...stage.gates(way,-1),{s:plan.passes(way,45,-1),ok:stage.mayCross}]:[]})
    g.stop()
  }
  home();yield until(()=>folk.every(there),5)
  let calm=1+dice()*4
  while(!o.seen){
    // Somebody leaves the rail: the next ones move up.
    const better=o.place.early?stage.claimPlace(o,true):o.place.rail&&dice()<.2?stage.nearer(o):null
    if(better){stage.freePlace(o.place);o.place=better;home();yield until(()=>folk.every(there),7)}
    if(calm<=0){
      const p=folk[floor(dice()*folk.length)],grown=folk.filter(p=>!p.child)
      calm=5+dice()*9
      for(const p of folk)if(!p.keep)p.rest=o.place.rail&&!p.child?'rail':'idle'
      const r=dice()
      if(p.child||p.keep){}
      else if(r<.2)p.rest='stretch'
      else if(r<.42){p.rest='phone';p.hold='phone'}
      else if(r<.75&&grown.length>1){const q=grown.find(q=>q!==p&&!q.keep);if(q){p.rest='talk';q.rest='listen';stage.chat(o,p)}}
      for(const p of folk)if(p.rest!=='phone'&&p.hold==='phone')p.hold=null
    }
    yield .5;calm-=.5
  }
  // There they are.
  for(const p of folk){if(p.hold==='phone')p.hold=null;p.face=yawOf(c.u+.4-p.x,11-p.z)}
  const first=folk[0]
  if(!first.keep)first.rest='stretch'
  yield .7
  for(const [i,p] of folk.entries())if(!p.keep||p.child)p.wait=i*.5
  o.say(lines[o.kind]?.see,first)
  for(const p of folk){if(!p.keep){p.rest='wave'}yield .4}
  yield until(()=>o.through,14)
}
const door=(o,x,z)=>yawOf(.2-x,12.5-z)

// ---- Those who come ------------------------------------------------------
function* comeOut(o,{speed}={}){
  const {stage,c}=o,{field}=stage,guest=o.as||castOf(o.kind,stage.few).guest,load=o.load||casts[o.kind].load
  yield ()=>stage.now>=o.at
  o.lane=o.q*(.6+.4*o.dice())
  const way=plan.wayOut(c,o.lane),[x,z]=way[0]
  // One party after the other: nobody appears where somebody else still is.
  yield until(()=>field.empty(c.u+x+c.out*.4,z,1.6),16)
  for(const [i,name] of guest.entries())o.add(name,o.guests,c.u+x+c.out*(.2+i*.55),z-.05,yawOf(-c.out,0))
  dress(o)
  const lead=o.lead||o.guests[0],mates=o.guests.filter(p=>p!==lead&&!p.riding)
  if(load?.length&&!o.cart){
    const n=max(1,load.length-floor(o.dice()*2)-(stage.few?1:0))
    o.cart=stage.cart(o,c.u+x-c.out*reach,z,yawOf(-c.out,0),pile(load.slice(0,n),o.dice))
  }
  if(o.cart&&!o.cart.wheels)lead.gait='push'
  const heavy=o.cart?.load?.length>2
  const g=o.group=field.createGroup(o,lead,withSlots(mates,o.cart?slots(3):pairs(3)),{cart:o.cart,speed:speed||(heavy?1.02:1.14)*(.95+.1*o.dice())})
  const go=g.take(shift(c,way),{through:true})
  o.on=true;o.log.out=o.time
  yield dt=>{const done=go(dt);if(g.lead.z>c.door-6.5)o.seen=true;return done}
  o.through=true
}
// Bags and boards that belong to a kind of party.
function dress(o){
  const {kind,guests,dice}=o
  if(kind==='elder'){
    const [helper,gran,nana]=guests
    o.cart=o.stage.cart(o,gran.x,gran.z,gran.yaw,[],'chair')
    gran.riding=o.cart;gran.rest=gran.gait='chair';helper.dye=uniform.helper;helper.gait='wheel';helper.rest='wheelstand';o.lead=helper
    if(nana){nana.gait='bag';nana.hold='bag'}
  }else if(kind==='crew')for(const p of guests){p.dye=uniform.crew;p.gait='pull';p.hold='cabin'}
  else if(kind==='shuttle')for(const [i,p] of guests.entries()){if(i||dice()<.5){p.hold=['pack','bag'];p.gait='bag'}else{p.gait='pull';p.hold='cabin'}}
  else if(kind==='solo'){
    const [p]=guests
    if(o.how==='pull'){p.gait='pull';p.hold='cabin'}
    else if(o.how==='bag'){p.gait='bag';p.hold=dice()<.5?['pack','bag']:'bag'}
    else if(dice()<.4)p.hold='pack'
  }else if(kind==='friends'||kind==='child'&&dice()<.5)guests[0].hold='pack'
}

// ---- Together ------------------------------------------------------------
function* reunion(o){
  const {stage,c}=o,{field}=stage,{folk}=castOf(o.kind,stage.few)
  // The side of the rail decides the side on which everything else happens.
  for(const name of folk)o.add(name,o.folk,c.u,-9,PI,{inside:true})
  provide(o)
  const wait=begin(waitFor(o)),come=begin(comeOut(o))
  // Bay and car are ordered as soon as the passenger is at the door.
  yield dt=>{
    const a=tick(come,dt)
    if(o.place)o.q=sign(o.place.at.x)
    if(o.seen&&!o.car)stage.order(o)
    if(a&&!o.asked){o.asked=true;o.spot=stage.claimSpot(o)}
    if(a&&!o.walking){
      o.walking=true
      if(o.spot){const next=o.group.take(shift(c,plan.toSpot(c,o.spot.k,o.lane)));o.then=next}
    }
    const b=tick(wait,dt),here=o.then?o.then(dt):a
    return a&&b&&(o.spot?here||o.group.end-o.group.s<1.1&&here:true)
  }
  stage.freePlace(o.place);o.place=null
  name(o)
  if(o.spot){
    o.group.stop();o.group=null
    for(const p of o.guests)if(!p.riding)p.gait=p.gait==='push'?'walk':p.gait
    o.met=o.log.met=o.time
    // Nobody goes on waving at somebody who is already there.
    for(const p of o.folk)if(p.rest==='wave')p.rest='idle'
    yield* meetings[o.kind](o)
    o.lasted=o.time-o.met;o.log.leave=o.time
    yield* leave(o)
  }else yield* leave(o,true)
}
// What the relatives brought along.
function provide(o){
  const [a,b]=o.folk,{dice}=o
  if(o.kind==='couple'){a.hold='flowers';a.rest='flowers';a.keep=true}
  if(o.kind==='board'){a.dye=clothes.shirt[floor(dice()*4)];const n=floor(dice()*names.length);a.hold='name'+n;a.rest='board';a.keep=true;if(names[n][2])o.as=['sister']}
  // A strip of cloth between the two of them. It hangs from the left one.
  if(o.kind==='friends'&&b){a.hold='welcome'+(o.stage.eid?2:floor(dice()*(welcomes.length-1)));for(const p of [a,b]){p.rest='board';p.keep=true}}
}
function name(o){
  const {folk:f,guests:g,who}=o
  if(o.kind==='mother')Object.assign(who,{mother:f[0],father:f[1],son:g[0]})
  if(o.kind==='child')Object.assign(who,{wife:f[0],kid:f[1],father:g[0]})
  if(o.kind==='couple')Object.assign(who,{wife:f[0],man:g[0]})
  if(o.kind==='friends')Object.assign(who,{first:f[0],second:f[1],friend:g[0]})
  if(o.kind==='elder')Object.assign(who,{daughter:f[0],boy:f[1],helper:g[0],gran:g[1],nana:g[2]})
  if(o.kind==='board')Object.assign(who,{driver:f[0],guest:g[0]})
  o.pusher=who.driver||who.helper||(o.kind==='child'?who.wife:who.son||who.man||who.friend)
}
// From behind the trolley to the open side of it.
const round=o=>({via:[o.P(-1.22,.04)]})
const meetings={
  // She has not seen him for years.
  *mother(o){
    const {son,mother,father}=o.who
    mother.gait='trot';o.meet(mother,.17,-.12,'in',{speed:2.1})
    o.meet(father,1.2,.05,'in',{speed:.95})
    o.meet(son,-.21,-.12,'out',{speed:1.5,...round(o)})
    yield until(()=>there(son)&&there(mother),7)
    mother.gait='walk'
    o.hold(son,'hug',mother,'weep');o.say(lines.mother.hold,mother)
    yield 3.4
    o.say(lines.mother.son,son)
    yield 2.6
    o.part(son,mother)
    o.meet(mother,.12,-.95,'road',{speed:.9});mother.rest='tears'
    if(father){
      o.meet(son,.56,.05,'out',{speed:1});yield until(()=>there(son)&&there(father),4)
      son.close=father.close=o;o.act(son,'salam');o.act(father,'bless')
      yield 2.1
      o.say(lines.mother.father,father)
      yield 2.2
      o.meet(son,.83,.05,'out',{speed:.7});yield .7
      o.hold(son,'hug',father,'hug')
      yield 2.8
      o.part(son,father)
      o.say(lines.mother.go,father)
    }else yield 3
    yield .9
  },
  // The child knows him from a picture.
  *child(o){
    const {father,wife,kid}=o.who
    wife.rest='idle';o.meet(wife,.95,-.2,'in',{speed:1.3})
    if(kid){kid.rest='cling';o.meet(kid,1.2,.1,'in',{speed:1.4})}
    o.meet(father,-.38,-.16,'out',{speed:1.35,...round(o)})
    yield until(()=>there(father)&&there(wife)&&(!kid||there(kid)),7)
    o.say(lines.child.shy,wife)
    yield 1.2
    father.rest='kneel'
    yield 2
    o.say(lines.child.father,father)
    yield 2.2
    if(!kid){o.part(father);return}
    kid.rest='idle';o.meet(kid,.68,.12,'in',{speed:.6})
    yield until(()=>there(kid),4)
    yield .8
    kid.gait='trot';father.close=kid.close=o
    o.meet(kid,-.02,-.16,'in',{speed:2})
    yield until(()=>there(kid),3)
    kid.gait='walk';father.rest='cuddle';kid.rest='hug';wife.rest='tears'
    o.say(lines.child.up,father)
    yield 4.8
    father.rest='cradle';father.gait='carry';father.close=null;kid.riding=father;kid.rest=kid.gait='carried'
    wife.rest='listen';o.meet(wife,.42,-.16,'in',{speed:.8})
    yield 1.4
    o.say(lines.child.wife,wife)
    yield 2.4
  },
  // Two who do not hug in front of everybody.
  *couple(o){
    const {wife,man}=o.who
    o.meet(wife,.5,-.1,'in',{speed:1.45});o.meet(man,-.5,-.1,'out',{speed:1.3,...round(o)})
    yield until(()=>there(wife)&&there(man),7)
    yield 1.4
    o.say(lines.couple.ask,wife)
    o.act(wife,'give');o.act(man,'give')
    yield 1.2
    wife.hold=null;wife.rest='listen';man.hold='flowers';man.rest='flowers'
    yield 1.8
    o.say(lines.couple.answer,man)
    yield 2.6
    o.meet(wife,.2,-.1,'in',{speed:.6});wife.rest='talk'
    yield 1
    o.say(lines.couple.go,wife)
    yield 2.6
    wife.rest='idle';man.rest='idle';man.hold=null
    if(o.cart){const top=o.cart.load.at(-1);o.cart.load.push({kind:'bouquet',x:.05,y:(top?.y||.22)+.27,z:-.12,yaw:.7,where:'trolley',last:true})}
  },
  *friends(o){
    const {first,second,friend}=o.who
    first.gait='trot';o.meet(first,.17,-.12,'in',{speed:2.4})
    o.meet(second,1.0,-.35,'in',{speed:1.3})
    o.meet(friend,-.21,-.12,'out',{speed:1.6,...round(o)})
    yield until(()=>there(first)&&there(friend),7)
    first.gait='walk'
    o.hold(first,'hug',friend,'hug');o.say(lines.friends.hug,friend)
    yield 3
    o.part(first,friend)
    if(second){
      // An embrace for the second one too, and then the picture.
      second.keep=false;second.rest='idle';second.hold=null
      o.meet(first,.05,-.86,'out',{speed:1});o.meet(friend,.6,-.35,'out',{speed:.8});yield .8
      o.hold(friend,'hug',second,'hug')
      yield 2.2
      o.part(friend,second)
      o.say(lines.friends.photo,second)
      o.meet(friend,.05,-.3,'out',{speed:.9});o.meet(second,1.75,-.55,'in',{speed:1.1})
      yield until(()=>there(second)&&there(friend),3)
      second.rest='photo';second.hold='camera';friend.rest='wave';first.rest='idle'
      yield 3.4
      o.part(second,first,friend);second.hold=null
    }else{friend.rest='talk';first.rest='listen';yield 4}
    o.say(lines.friends.go,first)
    yield 1.2
  },
  // An old couple, and somebody from the airport who pushes the chair.
  *elder(o){
    const {daughter,boy,helper,gran,nana}=o.who
    if(nana){nana.gait='walk';o.meet(nana,-.36,-.42,'out',{speed:.8})}
    o.meet(boy,.27,-.42,'in',{speed:1.5});o.meet(daughter,.47,.6,'in',{speed:1.4})
    yield until(()=>there(daughter)&&(!boy||there(boy))&&(!nana||there(nana)),7)
    daughter.rest='kneel';o.say(lines.elder.boy,boy||daughter)
    gran.rest='reach'
    if(boy&&nana){nana.hold=null;boy.close=nana.close=o;o.act(boy,'salam');o.act(nana,'bless')}
    yield 1.2
    daughter.rest='cuddle';daughter.close=o
    yield 1.6
    o.say(lines.elder.nana,nana||gran)
    yield 2.2
    if(boy&&nana){o.meet(boy,.02,-.42,'in',{speed:.6});yield .6;o.hold(boy,'hug',nana,'hug')}
    yield 1.6
    o.say(lines.elder.hand,daughter)
    yield 2.6
    o.part(daughter,boy,nana);if(nana){nana.hold='bag';nana.gait='bag'}
    gran.rest='chair'
    o.meet(daughter,.75,-.35,'in',{speed:.8})
    yield 1.4
    o.say(lines.elder.helper,helper)
    yield .8
  },
  *board(o){
    const {driver,guest}=o.who
    o.meet(driver,.44,-.1,'in',{speed:1.35});o.meet(guest,-.43,-.1,'out',{speed:1.3,...round(o)})
    yield until(()=>there(driver)&&there(guest),7)
    driver.hold=null;driver.rest='idle'
    o.act(guest,'adab');o.act(driver,'adab')
    yield 2
    if(!o.as){o.act(guest,'shake');o.act(driver,'shake')}
    o.say(lines.board.ask,guest)
    yield 2.8
    guest.rest='listen';driver.rest='talk';o.say(lines.board.answer,driver)
    yield 3
    guest.rest=driver.rest='idle'
  }
}

// ---- To the car ----------------------------------------------------------
function* leave(o,going=false){
  const {stage,c,cart}=o,{field}=stage,pusher=o.pusher||o.guests[0]
  for(const p of o.all){p.close=null;if(!p.riding&&p!==pusher&&!['cradle'].includes(p.rest))p.rest='idle';p.keep=false;if(typeof p.hold==='string'&&/^(name|welcome)/.test(p.hold))p.hold=null}
  if(going){
    // No room to stop: they join him as he walks.
    const old=o.group;o.pusher=old.lead;old.stop()
  }else{
    // Whoever pushes goes behind the trolley, past its free side.
    const {x,z}=behind(cart||pusher)
    if(cart&&hypot(pusher.x-x,pusher.z-z)>.25){
      go(pusher,x,z,{speed:1.1,face:cart.yaw,via:[o.P(-.35,-.62),o.P(-1.6,.02)].filter(([a])=>abs(a-x)<abs(pusher.x-x)+.3&&pusher.z<z-.3)})
      yield until(()=>there(pusher),6)
    }
  }
  const lead=o.pusher||pusher
  if(cart&&!cart.wheels){lead.gait='push';if(lead.hold==='bag')lead.hold=null}else if(cart)lead.gait='wheel'
  const mates=o.all.filter(p=>p!==lead&&!p.riding)
  // Fathers with a child on the arm walk in front, the rest where there is room.
  const g=o.group=field.createGroup(o,lead,withSlots(mates,cart?slots(5):pairs(5)),{cart,speed:(cart?.load?.length>2?.98:1.08)})
  if(o.spot){const s=o.spot;stage.later(1.6,()=>stage.freeSpot(s))}
  // Relatives at the rail let the trolley pass before they fall in behind.
  if(going)for(const m of g.mates)if(o.folk.includes(m.p))m.late=1.2+.3*m.i
  if(!o.car&&!stage.order(o)){
    // No bay free: their car is over there in the car park.
    const from=going?null:[lead.x-c.u,lead.z],way=c.away?c.away(o.q,o.lane,from):plan.toPark(c,o.q,o.lane,from)
    yield* walkOff(o,g,way,c.away?20:40,c.away?[]:[{s:plan.passes(way,27),ok:stage.mayCross},...stage.gates(way,1)])
    return
  }
  let first=going
  const waited=yield* toCar(o,g,mates,'pickup',bay=>{const way=first?plan.straight(c,o.q,bay,o.lane):plan.toBay(c,[lead.x-c.u,lead.z],bay,o.q);first=false;return way})
  if(waited<0)return yield* onFoot(o,lead,g.mates)
  yield* load(o,lead,mates)
}
// To the car, as soon as it stands there. When somebody else has taken the bay
// their driver calls from another one. Returns how long they have waited, or
// -1 when they have had enough of it.
function* toCar(o,g,mates,use,wayTo){
  const {stage,c,cart}=o,{lead}=g,most=95
  let waited=0
  while(waited<=most){
    if(!o.car&&!stage.order(o,use)){waited++;yield 1;continue}
    const {car}=o,way=wayTo(car.bay)
    const walk=g.take(shift(c,way),{gates:[{s:plan.kerbAt(way),ok:()=>car.ready}]})
    yield dt=>{
      if(!car.ready&&g.v<.08&&(waited+=dt)>3&&!o.idle){o.idle=true;const p=mates.find(p=>!p.child&&!p.riding&&p.gait!=='carry')||lead;if(p!==lead||!cart){p.rest='phone';p.hold=p.hold||'phone'}}
      if(o.idle&&car.ready){o.idle=false;for(const p of o.all)if(p.rest==='phone'){p.rest='idle';if(p.hold==='phone')p.hold=null}}
      // At the boot, and the boot is there.
      return walk(dt)&&car.ready||car.lost||waited>most
    }
    if(!car.lost)break
    g.v=0
  }
  g.stop();o.group=null;o.log.bay=o.time;o.log.waited=waited
  return waited>most?-1:waited
}
// No car after all. They go along the front like everybody without one.
function* onFoot(o,lead,mates){
  const {stage,cart}=o,x=lead.x-o.c.u
  stage.unorder(o)
  yield* walkOff(o,stage.field.createGroup(o,lead,mates,{cart}),[[x,lead.z],[x+o.q*2,plan.outward],[o.q*60,plan.outward]],24)
}
const behind=t=>t.wheels!==undefined||t.load?{x:t.x+Math.sin(t.yaw)*reach,z:t.z+Math.cos(t.yaw)*reach}:{x:t.x,z:t.z}

// Round the end of the car to its door on the kerb side.
function getIn(o,p,lag=0){
  const {c,car}=o,{bay}=car,x=bay.u,d=plan.doorOf(c,bay),via=[]
  if(p.z>plan.bayZ+.15)via.push([x-5.35,30.9])
  if(p.x<x-3)via.push([x-5.15+lag*.1,28.6])
  if(p.x<x-1.8)via.push([x-2.3,28.45])
  go(p,c.u+d.x,d.z,{speed:p.gait==='trot'?1.6:1.15,face:PI,via})
  p.boarding=true
  return function*(){
    yield until(()=>!p.path&&abs(Math.atan2(Math.sin(p.yaw-PI),Math.cos(p.yaw-PI)))<.5,16)
    yield until(()=>car.door>.7,3)
    go(p,c.u+d.x+.1,plan.bayZ-.3,{speed:.9,face:PI})
    p.close=o
    yield until(()=>p.z>plan.bayZ-.62,2)
    p.inside=true
    for(const q of o.all)if(q.riding===p)q.inside=true
  }()
}
function* load(o,lead,mates){
  const {stage,c,car,cart}=o,{field}=stage,{bay}=car
  car.entry=1
  yield until(()=>car.boot>.85,3)
  o.log.boot=o.time
  const place=plan.loaderAt(c,bay),pieces=(cart?.load||[]).slice().reverse()
  const strong=mates.find(p=>['worker','brother','clerk','staff'].includes(p.kind)&&p.gait!=='carry')
  const loader=pieces.length?strong||lead:null
  if(loader){
    const x=c.u+place.x
    if(loader===lead)lead.fixed=false
    go(loader,x,place.z,{speed:1.1,face:place.yaw,via:loader===lead?[[bay.u-4.55,29.6]]:loader.z>plan.bayZ?[[bay.u-5.3,30.8],[bay.u-4.9,29]]:[]})
    if(loader.gait==='push')loader.gait='walk'
  }
  const first=mates.filter(p=>p!==loader&&!p.child),rest=[],kids=mates.filter(p=>p.child)
  rest.push(begin(both(...[...kids,...first].map((p,i)=>function*(){yield i*1.5;yield* getIn(o,p,i)}()))))
  if(cart?.wheels)rest.push(begin(chairOut(o)))
  rest.push(begin(function*(){
    if(loader){
      yield until(()=>there(loader),7)
      for(const piece of pieces){
        if(piece.last){piece.where='gone';continue}
        loader.close=o
        const long=o.act(loader,'load');piece.where='hands';piece.by=loader;piece.t=0
        yield dt=>{piece.t+=dt;if(piece.t/long>.77)piece.where='gone';return piece.t>=long*(piece===pieces.at(-1)?.79:.95)}
      }
      loader.close=null
    }
    car.open=0
    if(loader&&loader!==lead)rest.push(begin(getIn(o,loader)))
    if(cart&&!cart.wheels){
      if(loader===lead){go(lead,cart.x+Math.sin(cart.yaw)*reach,cart.z,{speed:1.15,face:PI/2,via:[[bay.u-4.5,29.6]]});yield until(()=>there(lead),5)}
      lead.gait='pull'
      const back=field.createGroup(o,lead,[],{cart,speed:1.15}),at=plan.leftAt(c,bay),n=stage.left.filter(t=>abs(t.x-c.u-at.x)<2.4&&abs(t.z-at.z)<1).length
      back.pull=true
      yield back.take(plan.trolleyUp(c,bay,min(2,n)).map(([x,z])=>[c.u+x,z]))
      back.stop();lead.gait='walk';cart.left=true;cart.party=null;stage.park(cart)
    }
    if(!cart?.wheels)yield* getIn(o,lead)
  }()))
  yield dt=>rest.map(t=>tick(t,dt)).every(Boolean)
  car.go();o.log.gone=o.time
  if(cart?.wheels)yield* chairBack(o)
}
// She gets up and takes the two steps on her own.
function* chairOut(o){
  const {gran,helper}=o.who,{car,cart,c}=o,{bay}=car
  yield 2.5
  gran.riding=null;gran.rest='idle';gran.gait='walk';gran.x=cart.x-Math.sin(cart.yaw)*.5;gran.z=cart.z-Math.cos(cart.yaw)*.5-.35;gran.close=o
  yield 1.2
  yield* getIn(o,gran)
  helper.rest='wheelstand'
}
function* chairBack(o){
  const {helper}=o.who,{cart,c,car,stage}=o,x=car.bay.u-5.05
  yield 1
  const g=stage.field.createGroup(o,helper,[],{cart,speed:1})
  g.pull=true
  yield g.take([[helper.x,helper.z],[x+.2,30],[x,28.6],[x,26.6]])
  g.pull=false;g.stop();helper.gait='wheel'
  const h=stage.field.createGroup(o,helper,[],{cart,speed:1.1})
  yield* walkOff(o,h,[[helper.x-c.u,helper.z],[helper.x-c.u+o.q*1.6,plan.outward],[o.q*60,plan.outward]],24)
  h.stop()
}

// ---- Without anybody at the rail -------------------------------------------
const lives={
  *taxi(o){
    const {stage,c}=o,{field}=stage
    o.q=c.out
    yield* comeOut(o)
    // Nobody waits in the door. Where the queue is full they walk on.
    const lead=o.guests[0],g=o.group
    if(!c.taxi||stage.queueUp(o)<0){g.stop();return yield* leave2(o,lead,plan.toEnd(c,o.q,o.lane))}
    stage.order(o,'taxi')
    yield g.take(shift(c,plan.toTaxi(c,o.lane)))
    yield ()=>stage.first(o)
    const {x:qx,z:qz}=c.queue[0]
    yield g.take([[lead.x,lead.z],[c.u+qx,qz]])
    lead.rest='talk';stage.pay(o)
    yield 2.4
    lead.rest='listen'
    yield 3
    lead.rest='idle'
    while(!o.car&&!stage.order(o,'taxi')){if(o.time>150)break;yield 1}
    stage.queueOut(o)
    g.stop();o.group=null
    if(!o.car)return yield* leave2(o,lead,[[lead.x-c.u,lead.z],[lead.x-c.u+o.q*1.5,plan.passage-.9],...plan.toEnd(c,o.q,o.lane).slice(4)])
    // That is a lot to push for somebody after a night on the plane. Whoever
    // stands near may be asked, see arrivals-visitor.js.
    if(o.cart?.load.length>(stage.few?0:1)){
      o.canAsk=true;yield .5;o.canAsk=false
      if(o.wants>0||o.helper){lead.rest='talk';yield ()=>!(o.wants>0)&&!o.helper;lead.rest='idle'}
      const {x,z}=behind(o.cart)
      if(hypot(lead.x-x,lead.z-z)>.3){go(lead,x,z,{speed:1.2,face:o.cart.yaw});yield until(()=>there(lead),8)}
      lead.gait='push'
    }
    // The player may have brought the trolley to a bay that is no longer theirs.
    const w=field.createGroup(o,lead,g.mates,{cart:o.cart,speed:1.05}),mates=o.guests.slice(1);o.group=w
    if((yield* toCar(o,w,mates,'taxi',bay=>plan[o.given===bay?'fromKerb':'toBay'](c,[lead.x-c.u,lead.z],bay,o.q)))<0)return yield* onFoot(o,lead,w.mates)
    yield* load(o,lead,mates)
  },
  *shuttle(o){
    const {stage,c}=o
    yield* comeOut(o)
    if(!c.busQueue){o.group.stop();return yield* leave2(o,o.guests[0],c.away(o.q,o.lane))}
    const g=o.group,way=plan.toBus(c,o.lane*.6)
    const walk=g.take(shift(c,way),{gates:[{s:plan.passes(way,27),ok:()=>stage.mayCross()}]})
    yield walk
    g.stop();o.group=null
    yield* both(...o.guests.map(p=>queueForBus(o,p)))
  },
  *crew(o){
    const {c}=o
    yield* comeOut(o,{speed:1.28})
    yield* leave2(o,o.guests[0],plan.toEnd(c,o.q,o.lane))
  },
  // Nobody has come for them, and they do not stop. Most go along the front to
  // whatever is waiting there, some over both roads to the car park.
  *solo(o){
    const {stage,c,dice}=o,[who,how]=singles[floor(dice()*singles.length)],over=!c.away&&dice()<.18
    o.as=[who];o.how=how;o.q=dice()<.72?c.out:-c.out
    if(how==='push')o.load=dice()<.5?['case','box']:['case','duffel','box']
    yield* comeOut(o,{speed:how==='push'?1.08:1.18+.14*dice()})
    const way=over?plan.toPark(c,o.q,o.lane):plan.toEnd(c,o.q,o.lane)
    yield* walkOff(o,o.group,way,over?40:24,over?[{s:plan.passes(way,27),ok:stage.mayCross},...stage.gates(way,1)]:[])
  }
}
function* leave2(o,lead,way){
  const {stage,c}=o,g=o.group=stage.field.createGroup(o,lead,withSlots(o.all.filter(p=>p!==lead),o.cart?slots(3):pairs(3)),{cart:o.cart,speed:1.2})
  yield* walkOff(o,g,[[lead.x-c.u,lead.z],...way.slice(1)],24)
}
// Whoever leaves on foot goes on until nobody looks. The last metres of the
// way are only for those who are still being watched.
function* walkOff(o,g,way,last,gates=[]){
  const {stage,c}=o,walk=g.take(shift(c,way),{gates,through:true})
  yield dt=>walk(dt)||g.end-g.s<last&&stage.hidden(g.lead.x,g.lead.z,1)
}
function* queueForBus(o,p){
  const {stage,c}=o,{bus}=stage
  bus.join(p)
  let place=-1
  p.rest='idle'
  const face=yawOf(1,.25)
  let waited=0
  yield dt=>{
    waited+=dt
    const i=bus.placeOf(p)
    if(i!==place){place=i;const [x,z]=c.busQueue[min(i,c.busQueue.length-1)];go(p,c.u+x-max(0,i-5)*.8,z,{speed:1,face})}
    if(place>1&&waited>6&&!p.path&&p.rest==='idle')p.rest=o.dice()<.02?'phone':'idle'
    return bus.open&&i===0&&!p.path||waited>150
  }
  if(waited>150){
    // No bus came. On foot, behind the shelter and along the road.
    const way=shift(c,plan.pastShelter(p.x-c.u))
    bus.quit(p);go(p,...way.pop(),{speed:1.15,via:way})
    yield dt=>!p.path||p.x-c.u>16&&stage.hidden(p.x,p.z,1)
    return
  }
  const [x,z]=bus.door
  go(p,x,z-.55,{speed:1.1,face:PI})
  yield until(()=>!p.path,3)
  bus.quit(p)
  go(p,x,z+.5,{speed:.9,face:PI});p.close=o
  yield until(()=>!p.path,2)
  p.inside=true
}
export {pairs,slots,stands,until,withSlots}
