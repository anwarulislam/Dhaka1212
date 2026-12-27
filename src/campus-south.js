// Daily life at Curzon Hall, Doyel Chattar and the Central Shaheed Minar: who
// is there at which hour, the row of stalls across from Curzon Hall, the water
// of the fountain, and the Minar through the year. The buildings are in
// landmark-du-south.js.
//
//   campus-south-day.js     timetable: only the clock goes in
//   campus-south-people.js  the same people as bodies
//   campus-south-bazar.js   pavement, wall and stalls, goods in -goods.js
//   campus-south-minar.js   red cloth, painted floor, flowers, shoes
//   campus-south-doyel.js   painted basin, water and jets
//
// Nothing is saved but the day on which something was bought.
import {ahead} from './build-ahead.js'
import {createLamps} from './living-lamps.js'
import {createLineVoice} from './living-voice.js'
import {createStreetSound} from './living-sound.js'
import {capacity,goods} from './neighbourhood.js'
import {createBazar,inYard,nearRow} from './campus-south-bazar.js'
import {createDoyel} from './campus-south-doyel.js'
import {createMinar} from './campus-south-minar.js'
import {createPeople} from './campus-south-people.js'
import {dayOf,fountain,news,stallsOpen} from './campus-south-day.js'
import {guard,seedling,vendors,wares} from './campus-south-lines.js'
import {minar as court,spot,stall} from './campus-south-plan.js'

const {PI,abs,hypot,max,min}=Math
const names={minar:'Central Shaheed Minar',doyel:'Doyel Chattar',curzon:'Curzon Hall'}
// On the kerb of the altar, away from where the others sit.
const kerb=[-10.3,court.plinth.from-.02]

export function createCampusSouth(g,scene,cam){
  const site=id=>g.landmarks?.byId?.get(id)
  if(!g.city||!site('minar')||!site('doyel')||!site('curzon'))return {}
  const taken=g.city.reserved
  // Houses and street sellers of the generated city keep off the academy.
  g.city.reserved=(x,z,r=0)=>taken?.(x,z,r)||z>3440&&z<3552&&x>-24&&x<206&&inYard(x,z,r*.7)
  const lamps=createLamps(scene),voice=createLineVoice(g,'audio/campus-south/'),sound=createStreetSound(g,{channels:2})
  const people=createPeople(g,scene,cam,{site,voice}),bazar=createBazar(g,scene,lamps),shrine=createMinar(g,scene,site('minar')),birds=createDoyel(g,scene,site('doyel'),{lamps})
  let look=0,gap=Infinity,row=Infinity,dMinar=Infinity,dDoyel=Infinity,day=null,noise=null,torch=null,playing=false,turn=0,warned=-1,last=0
  const beam=[0,0,0,.6],shine=[beam]
  const dt0=Date.UTC(2026,0,1)/86400000

  function measure(){
    const {x,z}=g.pos,at=id=>{const s=site(id),[u,v]=s.local(x,z);return hypot(max(0,abs(u)-s.w/2),max(0,abs(v)-s.d/2))}
    dMinar=at('minar');dDoyel=at('doyel');row=nearRow(x,z);gap=min(dMinar,dDoyel,row,at('curzon'))
  }
  // Is there anybody who could see how something is put up or taken away?
  const facing=(x,z)=>{const dx=x-g.pos.x,dz=z-g.pos.z,d=hypot(dx,dz);return d<8||(-Math.sin(g.camYaw)*dx-Math.cos(g.camYaw)*dz)/d>.1}
  function follow(clock){
    const dark=(clock.dark||0)>.35
    let who=null
    if(dark&&people.crowd)for(const [id,group] of people.active)if(id.endsWith('-watch')&&group[0].body&&!group[0].role.look&&(!who||id.startsWith('minar')))who=group[0].body
    if(!who){if(torch){torch=null;lamps.set('south-torch',null)}return}
    const x=who.x-75-Math.sin(who.yaw)*2.3,z=who.z+3590-Math.cos(who.yaw)*2.3
    if(torch&&hypot(x-beam[0],z-beam[2])<.45)return
    beam[0]=x;beam[1]=who.y+1.35;beam[2]=z;torch=who;lamps.set('south-torch',shine)
  }
  function update(dt){
    if(!g.pos||!g.clock)return
    if((look-=dt)<=0){look=gap<200?.25:1;measure();day=dayOf(g.clock)}
    if(gap>420&&!people.crowd&&!bazar.built&&!shrine.built&&!birds.built)return
    const {clock}=g
    // The Minar is seen from the hospital and from the library.
    if(dMinar<240&&!shrine.built)ahead('south minar',shrine.wake,dMinar<30)
    else if(shrine.built&&(dMinar>330||shrine.few!==(g.settings.quality==='Performance')))shrine.sleep()
    if(dDoyel<150&&!birds.built)ahead('south doyel',birds.wake,dDoyel<20)
    else if(birds.built&&(dDoyel>230||birds.few!==(g.settings.quality==='Performance')))birds.sleep()
    playing=fountain(clock,day)
    // Sleep, a class or a long ride: nobody saw what happened in between.
    const stamp=clock.ordinal*1440+clock.minute,leap=abs(stamp-last)>8
    last=stamp
    bazar.update(dt,row,{selling:stallsOpen(clock,day),dark:clock.dark||0,hidden:leap||row>55||!facing(108,3542)})
    birds.update(dt,clock,dDoyel,playing)
    people.update(dt,clock,gap)
    shrine.update(day,clock,dMinar,people.barefoot)
    if(gap<120){
      const s=site('doyel');noise??=sound.place({kind:'fountain',x:s.x,z:s.z,reach:27,level:.62})
      noise.on=birds.playing;follow(clock);voice.update(dt);sound.update(dt)
      // One word from the guard for whoever comes up to the altar.
      if(dMinar===0&&warned!==clock.ordinal&&!g.seat&&!voice.busy&&people.active.has('minar-guard')){
        const [u,v]=site('minar').local(g.pos.x,g.pos.z),m=people.active.get('minar-guard')[0]
        if(v<-9.5&&v>-14&&abs(u)<14&&m.body){warned=clock.ordinal;const p=site('minar').world([u,v]);voice.say(guard,{x:p.x,z:p.z,reach:18})}
      }
    }else if(noise){noise.end();noise=null;voice.stop();sound.update(dt);if(torch){torch=null;lamps.set('south-torch',null)}}
  }

  // ---- the stalls
  const today=()=>g.clock.ordinal,book=()=>g.ledger?.living?(g.ledger.living.visits??={}):null
  const ware=()=>wares[((today()-dt0)%wares.length+wares.length)%wares.length]
  const bought=kind=>{const b=book();return !!b&&(kind==='clay'?wares.some(w=>b[w.id]===today()):b[seedling.id]===today())}
  const owned=()=>{const b=book();return b?wares.filter(w=>b[w.id]):[]}
  const free=()=>g.type==='foot'&&!g.seat&&!(g.heat>0)&&!g.knockedOut&&!g.photo?.active
  const spots={clay:[[-.6,1.5],2.1],plants:[[3.6,1.5],2.3]}
  function counter(){
    if(!free()||row>12||!bazar.open)return null
    let best=null,gap=Infinity
    for(const [id,[[a,o],r]] of Object.entries(spots)){const [x,z]=spot(stall(id),a,o),d=hypot(x-g.pos.x,z-g.pos.z);if(d<r&&d<gap&&people.find(id)){best=id;gap=d}}
    return best
  }
  function buy(kind){
    const thing=kind==='clay'?ware():seedling,talk=vendors[kind]
    if(bought(kind)){people.speak(kind,talk.again);return}
    if(g.cash<thing.price){people.speak(kind,talk.poor);return g.alert?.('Not enough cash  ·  ৳'+thing.price)}
    // It goes into the bag as a present, if the bag knows such a thing.
    const key=thing.good&&goods[thing.good]?thing.good:kind==='clay'&&goods.claytoy?'claytoy':null,bag=g.outings?.bag,room=bag&&capacity(bag)<8
    g.cash-=thing.price
    const b=book();if(b)b[thing.id]=today()
    if(key&&room){bag[key]=(bag[key]||0)+1;g.outings.save?.()}
    g.saveWallet?.()
    people.speak(kind,talk.sold[turn++%talk.sold.length])
    const n=owned().length+' of '+wares.length,more=kind==='clay'?key&&room?'In your bag, a gift  ·  '+n+' known':n+' on your shelf':key&&room?'In your bag, a gift for a friend':'On your window sill'
    g.alert?.('−৳'+thing.price+'  ·  '+thing.bn+'  ·  '+more,3)
  }
  // ---- a seat on the kerb of the altar
  const seated=()=>g.seat?.south
  const canSit=()=>{
    if(!free()||dMinar>0||day?.martyrs||g.clock.rain)return false
    const [u,v]=site('minar').local(g.pos.x,g.pos.z);return hypot(u-kerb[0],v-kerb[1]-.75)<1.25&&g.pos.y>1&&!people.blocked(g.pos.x,g.pos.z)
  }
  function sit(){
    const s=site('minar'),p=s.world(kerb),b=s.world([kerb[0],kerb[1]+.6])
    g.seat={living:true,bench:true,south:true,x:p.x,y:court.top,z:p.z,yaw:s.yaw+PI,height:.3,start:g.time}
    g.pos.set(b.x,court.top,b.z);g.yaw=g.camYaw=g.seat.yaw;g.speed=0;g.clearKeys?.()
  }
  function rise(){g.seat=null;g.clearKeys?.()}

  return {
    update,
    prompt(){
      if(seated())return ['E','Stand up']
      const kind=gap<20&&counter()
      if(kind){const t=kind==='clay'?ware():seedling;return ['E',bought(kind)?'Look at the '+(kind==='clay'?'clay toys':'plants'):'Buy '+t.bn+'  ·  ৳'+t.price]}
      return canSit()?['E','Sit down']:null
    },
    interact(){
      if(seated())return rise()
      const kind=counter();if(kind)return buy(kind)
      if(canSit())sit()
    },
    input(code){
      if(!seated()||!['KeyE','KeyY','KeyW','KeyA','KeyS','KeyD','Space'].includes(code))return false
      rise();return true
    },
    blocked:(x,z)=>gap<25&&people.blocked(x,z),
    get calm(){return dMinar===0&&g.type==='foot'},
    get help(){return seated()?'E  Stand up':null},
    rows(){
      if(!g.clock)return []
      const {place,info,tag}=news(g.clock);return [{id:'campus-south',name:names[place],info,tag}]
    },
    act(id){
      if(id!=='campus-south')return false
      const {place}=news(g.clock),s=site(place)
      g.waypoint=g.target={...s.road,name:names[place],landmark:place};g.pathTime=0
      g.living?.sheet?.close?.();g.alert?.(names[place]+' pinned on your map')
      return true
    },
    reset(){people.release();voice.stop();look=0;gap=Infinity;warned=-1;if(seated())rise()},
    get state(){return {gap,row,people:people.crowd?.size??0,active:[...people.active.keys()],barefoot:people.barefoot,open:bazar.open,built:[bazar.built,bazar.ready,shrine.built,birds.built],fountain:birds.playing,minar:shrine.state,talk:people.talk?.lines[0]?.id}},
    people,bazar,minar:shrine,doyel:birds,voice
  }
}
