// Upstairs, in the evening: families come as far as the door, and from there
// only whoever has a ticket goes on. A small counterpart to the canopies
// below, at the hours of the late flights to the Gulf and to Malaysia.
import {begin,createField,go,reach,there,tick} from './arrivals-walk.js'
import {equip,pairs,ride,slots,until,withSlots} from './arrivals-scenes.js'
import {leaving} from './arrivals-timetable.js'
import {pile} from './arrivals-props.js'
import {lines} from './arrivals-lines.js'
import {uniform} from './arrivals-people.js'
import {doorAt} from './arrivals-plan.js'
import {yawOf} from './street-flow.js'
import {rng} from './human-geometry.js'

const {PI,abs,floor}=Math,day=1440
export const deck=5
// Two lanes along the deck: the outer one to the door, the inner one back.
const come=20.1,back=17.7
const casts={
  son:{folk:['mother','father'],guest:['worker'],load:['case','box','duffel']},
  husband:{folk:['wife','girl'],guest:['brother'],load:['case','bundle']},
  student:{folk:['mother','father'],guest:['clerk'],load:['case','case']},
  daughter:{folk:['father','mother'],guest:['sister'],load:['case','duffel']}
}
const routes={dubai:['son','husband','son'],riyadh:['son','husband','husband'],doha:['husband','son'],kl:['son','student'],rome:['daughter','student','husband']}
// Who is seen off on this day, by the minute in which they reach the door.
const known=new Map()
export function farewellsOf(ord){
  let list=known.get(ord)
  if(list)return list
  if(known.size>8)known.clear()
  list=[]
  for(const [i,f] of leaving.entries()){
    const dice=rng(ord*61+i*977+5),kinds=routes[f.city]||routes.dubai
    for(let k=0;k<4;k++)list.push({id:ord+'/bye/'+f.no+'/'+k,flight:f,kind:kinds[floor(dice()*kinds.length)],hall:1+(k+i)%2,at:ord*day+f.at-152+k*26+floor(dice()*14),seed:floor(dice()*1e6)})
  }
  known.set(ord,list.sort((a,b)=>a.at-b.at))
  return list
}

export function createFarewells({blocks,say,few,hidden=()=>true}){
  // The floor up here ends at the edge of the deck and at the seats.
  const field=createField({solid:(u,v,r)=>{const h=blocks.height(u,v,deck,r);return h==null||abs(h-deck)>.3}})
  const parties=[],seen=new Set(),guards=[]
  const stage={now:0,few,say:(line,p)=>line&&say(line,p)}
  function finish(o){
    for(const p of o.all)field.remove(p)
    if(o.cart)field.carts.delete(o.cart)
    o.group?.stop();const i=parties.indexOf(o);if(i>=0)parties.splice(i,1)
  }
  function create(p){
    const {folk,guest,load}=casts[p.kind],dice=rng(p.seed),u=(p.hall===1?-1:1)*doorAt
    const o={...p,u,stage,dice,folk:[],guests:[],all:[],cart:null,time:0,done:false,q:dice()<.5?-1:1}
    // One family on each side of the door, and nobody appears in the picture.
    const taken=q=>parties.some(o=>o.hall===p.hall&&o.q===q)
    if(taken(o.q)||!taken(-o.q)&&!hidden(u+o.q*36,come))o.q*=-1
    if(taken(o.q))return false
    o.spot={x:u+o.q*5.7,z:18.7}
    equip(o,field,deck);o.names={folk,guest,load};o.thread=begin(bye(o));return parties.push(o)
  }
  function* bye(o){
    const {q,u,dice}=o,{folk,guest,load}=o.names,start=u+q*36
    yield until(()=>field.empty(start,come,1.2)&&hidden(start,come),25)
    for(const [i,n] of guest.entries())o.add(n,o.guests,start+q*i,come,yawOf(-q,0))
    for(const [i,n] of folk.entries())o.add(n,o.folk,start+q*(.9+i*.6),come+.2,yawOf(-q,0))
    const [who]=o.guests,[a,b]=o.folk
    const cart=o.cart={x:start-q*reach,z:come,y:deck,yaw:yawOf(-q,0),roll:0,train:0,party:o,load:pile(load.slice(0,few?1:load.length),dice),kind:'trolley'}
    field.carts.add(cart);who.gait='push'
    const walk=o.group=field.createGroup(o,who,withSlots(o.folk,slots(3)),{cart,speed:.98})
    yield walk.take([[start,come],[u+q*12,come],[o.spot.x+q*2.6,come-.1],[o.spot.x+q*.6,o.spot.z+.72],[o.spot.x-q*1.0,o.spot.z+.62]])
    walk.stop();o.group=null;who.gait='walk'
    const child=b?.child?b:null
    o.meet(who,-.21,-.12,'out',{speed:1.1,via:[o.P(-.9,.1)]});o.meet(a,1.15,.05,'in',{speed:1});o.meet(b,1.0,-.9,'in',{speed:1})
    yield until(()=>there(who)&&there(a)&&(!b||there(b)),8)
    if(child){
      o.say(lines.bye.wife,a);a.rest='talk';yield 3
      a.rest='tears';who.rest='kneel';yield 1.6
      child.gait='trot';who.close=child.close=o;o.meet(child,.17,-.14,'in',{speed:1.7})
      yield until(()=>there(child),3)
      who.rest='cuddle';child.rest='hug';yield 4.6
      o.part(who,child);child.gait='walk';o.meet(child,1.25,-.35,'in',{speed:.8});yield 1.6
      child.rest='cling'
    }else{
      // The father asks for the papers, the mother for a call.
      const father=[a,b].find(p=>p?.kind==='father')||a,mother=[a,b].find(p=>p?.kind==='mother')
      father.rest='talk';o.say(lines.bye.father,father);yield 3
      father.rest='idle'
      if(who.kind!=='sister'){
        o.meet(father,.98,.05,'in',{speed:.8});o.meet(who,.36,.05,'out',{speed:.9});yield until(()=>there(who)&&there(father),4)
        who.close=father.close=o;o.act(who,'salam');o.act(father,'bless');yield 4.4
        o.part(who,father)
      }
      if(mother){
        o.meet(who,-.21,-.12,'out',{speed:.9});o.meet(father,1.3,.6,'in',{speed:.8});o.meet(mother,.17,-.12,'in',{speed:1.1})
        yield until(()=>there(who)&&there(mother),5)
        o.hold(who,'hug',mother,'weep');o.say(lines.bye.mother,mother);yield 3.6
        o.say(lines.bye.son,who);yield 2.4
        o.part(who,mother);mother.rest='tears';o.meet(mother,.6,-.3,'in',{speed:.7});yield 1
      }
    }
    // The last steps are his own.
    const bx=cart.x+Math.sin(cart.yaw)*reach,bz=cart.z+Math.cos(cart.yaw)*reach
    go(who,bx,bz,{speed:1.05,face:cart.yaw});yield until(()=>there(who),6)
    who.gait='push'
    for(const p of o.folk){const [x,z]=[p.x,p.z];p.face=yawOf(u-x,15.4-z)}
    const last=o.group=field.createGroup(o,who,[],{cart,speed:.92})
    yield last.take([[who.x,who.z],[u+q*2.5,17.7],[u+q*.7,16.7],[u,15.4]],{through:true})
    const guard=guards[o.hall-1]
    if(guard&&dice()<.5)o.say(lines.bye.guard,guard)
    for(const p of o.folk)p.rest='wave'
    yield last.take([[who.x,who.z],[u,13],[u+q*.5,9.4],[u+q*1.4,6.2]],{through:true})
    last.stop();o.group=null;who.inside=true;field.carts.delete(cart)
    // Nobody goes at once.
    const {x}=a
    for(const p of o.folk)p.rest=p.kind==='mother'||p.kind==='wife'?'tears':p.child?'idle':'stretch'
    yield 6+dice()*5
    for(const p of o.folk){p.rest='idle';p.close=null}
    const home=o.group=field.createGroup(o,a,withSlots(b?[b]:[],pairs(2)),{speed:.95})
    yield home.take([[a.x,a.z],[a.x+q*1.5,back],[u+q*12,back],[u+q*36,back]],{through:true})
    home.stop()
  }
  return {
    now:0,folk:field.folk,carts:field.carts,parties,field,
    // Nobody checks a ticket while nobody is there.
    guard(on){
      if(on===!!guards.length)return
      if(!on){for(const p of guards.splice(0))field.remove(p);return}
      for(const s of [-1,1])guards.push(field.add({kind:'clerk',party:'guard',x:s*doorAt+2.95*s,z:16.35,y:deck,yaw:PI,face:yawOf(-1.4*s,3),rest:'idle',gait:'walk',hold:null,act:null,no:0,dye:uniform.guard,seed:501+s,pace:1}))
    },
    step(dt,warm=false){
      this.now+=dt*.5
      const ord=floor(this.now/day)
      for(const k of [ord,ord+1])for(const p of farewellsOf(k)){
        if(p.at>this.now||seen.has(p.id))continue
        // Whoever came long ago has gone home. Whoever finds no room waits.
        if(this.now-p.at>12||parties.length<(few?2:4)&&create(p))seen.add(p.id)
      }
      if(seen.size>300)seen.clear()
      field.gather(dt,null)
      for(let i=parties.length;i--;){
        const o=parties[i];o.time+=dt
        const over=tick(o.thread,dt)
        for(const p of o.all)if(p.riding)ride(p)
        if(over||o.time>240)finish(o)
      }
      field.walk(dt);field.settle(dt)
    },
    clear(){for(const o of [...parties])finish(o);field.clear();guards.length=parties.length=0;seen.clear()}
  }
}
