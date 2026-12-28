// What the player can do at the arrivals: wait at the rail among the
// families, read the board, ask at the desk, drink tea, push somebody's heavy
// trolley to the car, or hold up a name if they came as a driver.
import * as T from 'three'
import {food} from './para-life.js'
import {limb} from './ride-pose.js'
import {rigPose} from './flashmob-dancer.js'
import {createPose} from './hall-poses.js'
import {clips} from './arrivals-people.js'
import {begin,go,reach,swing,there,tick} from './arrivals-walk.js'
import {yawOf} from './street-flow.js'
import * as plan from './arrivals-plan.js'
import {lines} from './arrivals-lines.js'
import {names} from './arrivals-props.js'
import {boardRows} from './arrivals-signs.js'
import {cities,clockTime,digits,firstOut,listed,nextWave,status} from './arrivals-timetable.js'
import {onRoad} from './gateway-paths.js'
import {road} from './gateway-traffic.js'

const {abs,floor,hypot,max,min,sin,cos,exp,round,sign}=Math
const [,teaBn,,teaPrice,teaHeal,teaSprint]=food.find(f=>f[0]==='chai')
const sipping=13,wide=.9
// Where a guest wants to go, and what the hotel or the family pays for it.
// The first word is a place of landmarks.js with a street in front of it.
export const homes=[['uttara-sector','উত্তরা','Uttara',260],['banani','বনানী','Banani',420],['gulshan','গুলশান','Gulshan',450],['sangsad','শেরেবাংলা নগর','Sher-e-Bangla Nagar',480]]

export function createVisitor(w){
  const {g,site,blocks,stages,field,cars,show,sound,say,world,you,options,settle}=w
  let mode=null,place=null,since=0,push=null,guest=null,card=null,asked=-99,helped=0,poses=null,back=null,last={x:0,z:0},ticket=0
  const canopy=()=>stages[you.x<0?0:1]||stages[0]
  const near=(c,x,z,r)=>hypot(you.x-c.u-x,you.z-z)<r
  const free=()=>you.on&&!g.seat&&!(g.heat>0)&&!g.knockedOut&&you.y<1
  const put=(u,v,yaw)=>{
    const p=site.world([u,v]);g.pos.set(p.x,g.pos.y,p.z);g.yaw=g.camYaw=site.yaw+yaw;g.speed=0;g.clearKeys?.()
    you.x=u;you.z=v
  }
  // Whoever has come by car and left it near the canopy is a driver.
  const mine=()=>{
    const list=(g.traffic?.parked||[]).filter(c=>(c===g.lastRide||c.owned)&&!['bike','cycle','rickshaw'].includes(c.type)&&c.rig?.visible!==false)
    let best=null,d=95
    for(const c of list){const l=hypot(c.pos.x-g.pos.x,c.pos.z-g.pos.z);if(l<d){d=l;best=c}}
    return best
  }

  // Beside the shelter, at the head of the queue for the shuttle. The list of
  // its stops is there for whoever is on the grounds, which end at the kerb.
  // Next to it if somebody has left a motorbike there.
  const stop=c=>{
    const x=c.u+c.shelter.x,open=([u,v])=>blocks.height(u,v,0,.3)===0&&!field.boxed(u,v,.4)
    return [[x+3.8,57.9],[x+5.4,57.2],[x-4,57.2],[x+3.8,55.8]].find(open)||[x+3.8,57.9]
  }
  // ---- Which thing is at hand ----------------------------------------------
  function choice(){
    if(!free())return null
    const s=canopy(),{c}=s
    if(c.shelter&&you.z>57.5&&you.z<62.4&&abs(you.x-c.u-c.shelter.x-1)<5.4)return {id:'bus',s}
    if(abs(you.x-c.u)>48||you.z<14||you.z>47)return null
    const o=s.parties.find(o=>o.wants&&o.car&&o.cart&&hypot(o.cart.x-you.x,o.cart.z-you.z)<2.7)
    if(o)return {id:'push',o,s}
    if(you.z<27){
      const b=c.boards.findIndex(p=>near(c,p.x,p.z,wide))
      if(b>=0&&!guest&&!w.busy&&mine())return {id:'name',at:c.boards[b],s}
      const k=c.squeeze.findIndex(p=>near(c,p.x,p.z+.25,.85))
      if(k>=0)return {id:'rail',at:c.squeeze[k],s}
      if(s.staff.info&&near(c,c.info.x,17.6,1.7))return {id:'info',s}
      if(s.staff.tea&&near(c,c.tea.x,17.6,1.7))return {id:'tea',s}
      if(s.staff.taxi&&near(c,c.taxi.x,17.6,1.5)&&!s.queue.length)return {id:'taxi',s}
    }
    return null
  }
  const bayName=b=>'bay '+b.no
  function prompt(){
    if(mode==='rail')return ['E','Read the board']
    if(mode==='name')return ['E',guest?.met?'Put the board away':'Put the board down']
    if(mode==='tea')return ['E','Finish your tea']
    if(mode==='push')return hypot(push.cart.x-push.to.x,push.cart.z-push.to.z)<2.2?null:['E','Let go of the trolley']
    const q=choice()
    if(!q)return null
    if(q.id==='push')return ['E','Push the trolley to '+bayName(q.o.car.bay)]
    return ['E',{bus:'Airport shuttle  ·  Railway station & Terminal 3',rail:'Wait at the rail',name:'Hold up a name board',info:'Ask at the information desk',tea:teaBn+'  ·  ৳'+teaPrice,taxi:'Ask about a taxi'}[q.id]]
  }
  function interact(){
    if(mode==='rail')return board()
    if(mode==='name')return lower()
    if(mode==='tea')return finish()
    if(mode==='push')return letGo()
    const q=choice()
    if(!q)return
    if(q.id==='rail'){mode='rail';place={s:q.s,...q.at};put(q.s.c.u+q.at.x,q.at.z,yawOf(.2-q.at.x,11-q.at.z));since=0;g.alert('Among the families  ·  E  Read the board  ·  Move to step back',4)}
    else if(q.id==='bus'){if(!site.site.contains(g.pos.x,g.pos.z,0))put(...stop(q.s.c),yawOf(-1,.3));ticket=.15}
    else if(q.id==='info')desk(q.s)
    else if(q.id==='tea')drink(q.s)
    else if(q.id==='taxi'){say(lines.taxi[0],q.s.staff.taxi,{now:true});g.alert('Authorised taxis leave from bays '+q.s.c.bays.filter(b=>b.use==='taxi').map(b=>b.no).join(' and ')+'  ·  The fare is paid at the counter',4.5)}
    else if(q.id==='push')take(q.o,q.s)
    else if(q.id==='name')raise(q.s,q.at)
  }
  function leave(){mode=null;place=null;g.clearKeys?.();dropCard()}
  function input(code){
    if((mode==='rail'||mode==='name'||mode==='tea')&&['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','Space'].includes(code)){
      if(mode==='tea')finish();else if(mode==='name')lower();else leave()
      return false
    }
    return false
  }

  // ---- The board and the desk ----------------------------------------------
  const minutes=n=>n<60?round(n)+' min':floor(n/60)+' h '+String(round(n%60)).padStart(2,'0')+' min'
  const flights=()=>listed(w.now,boardRows,options())
  function board(){
    const c=canopy().c
    g.living.sheet.open(()=>{
      const now=w.now,list=flights()
      return {title:'আগমন',caption:'Shahjalal International Airport',area:c.away?'Arrivals  ·  Terminal 3, open in part':'Arrivals  ·  Canopy '+c.id,note:c.away?'All other flights use Terminals 1 and 2':g.clock.season==='Winter'&&options().fog&&g.clock.hour<11?'Fog holds up the morning flights':'Passengers leave by canopies 1 and 2',
        rows:list.map((f,i)=>{
          const [en,bn]=cities[f.city],s=status(f,now),out=f.land+firstOut,on=now>=out
          return {id:'f'+i,label:digits(clockTime(f.sched))+'  '+bn,tag:s.en,
            description:clockTime(f.sched)+'  '+en+'  ·  '+f.no+'  ·  '+f.airline.en+(on?'  ·  Coming out now':f.away&&now>=f.gone&&now<f.land?'  ·  Expected again at '+clockTime(f.land):'  ·  Wait '+minutes(out-now)+' until they come out')}
        }),
        foot:'Choose a flight to wait for its passengers',back:mode==='rail'?'Back to the rail':undefined,
        act(id){const f=list[+id.slice(1)];if(f)waitFor(f)}}
    })
  }
  // The clock runs on, and everybody has moved when the player looks up.
  function waitFor(f){
    const out=f.land+firstOut-1,left=out-w.now
    g.living.sheet.close()
    if(left<=0)return g.alert('They are coming out now')
    if(g.outings?.busy)return g.alert('Finish what you are doing first')
    let rest=left
    while(rest>.01){
      const part=min(rest,700),to=g.clock.ordinal*1440+g.clock.minute+part
      g.calendar.skip(g.time,((g.clock.minute+part)%1440)/60);g.clock=g.calendar.update(g,0);rest-=part
      if(abs(g.clock.ordinal*1440+g.clock.minute-to)>2)break
    }
    const [en,bn]=cities[f.city]
    settle();g.banner?.(bn+' থেকে',f.no+' from '+en+'  ·  '+g.clock.stamp)
  }
  // These marks go out on arrival like any place on the map, see story.js.
  const pin=(name,p)=>{g.waypoint=g.target={...p,name};g.pathTime=0;g.alert(name+' marked')}
  function desk(s){
    const {c}=s,at=(x,z)=>{const p=site.world([c.u+x,z]);return {x:p.x,z:p.z}},clerk=s.staff.info
    const taxi=c.bays.filter(b=>b.use==='taxi')
    say(lines.info.hello,clerk,{now:true})
    const rail=g.landmarks.byId.get('airport-rail')?.target,three=g.landmarks.byId.get('terminal-3')?.target
    const answers={
      flights:['ফ্লাইটের খবর','Flights','The board, with every delay',null],
      bus:['শাটল বাস','Shuttle to the railway station','Free. Over the crossing, at the road',at(stop(c)[0]-c.u,stop(c)[1])],
      taxi:['ট্যাক্সি','Authorised taxi','Pay at the yellow counter, bays '+taxi.map(b=>b.no).join(' and '),at(c.taxi.x,17.6)],
      train:['ট্রেন','Trains','Airport railway station, commuter trains to Kamalapur',rail],
      cng:['সিএনজি','CNGs','They only drop off here. They wait on the way out, past canopy 2',(p=>({x:p.x,z:p.z}))(site.world([plan.cngs[0].x-1.4,plan.cngs[0].z-1.5]))],
      three:['টার্মিনাল ৩','Terminal 3','Open in part since 16 December: two arrivals and two departures a day',three],
      metro:['মেট্রোরেল','Metro','Not at the airport. The nearest station is Uttara Center, about 4 km',null]
    }
    g.living.sheet.open({title:'তথ্য ও সহায়তা',caption:'Shahjalal International Airport',area:'Information desk',note:'Canopy '+c.id,
      rows:Object.entries(answers).map(([id,[bn,en,text,p]])=>({id,label:bn,description:en+'  ·  '+text,tag:p?'Show':id==='flights'?'Open':''})),
      foot:'“Show” marks the place on your map',
      act(id){
        const [bn,en,,p]=answers[id]
        if(id==='flights')return board()
        if(!p)return
        g.living.sheet.close();pin(en,p);say(lines.info.thanks,clerk,{now:true})
      }})
  }

  // ---- Tea -----------------------------------------------------------------
  function drink(s){
    if(g.cash<teaPrice)return g.alert('Not enough cash  ·  ৳'+teaPrice)
    g.cash-=teaPrice;g.saveWallet?.()
    mode='tea';since=0;place={s};g.speed=0;g.clearKeys?.()
    const p=world({x:s.c.u+s.c.tea.x,z:16.6});sound.ring('clink',p.x,p.z,{reach:9,level:.5})
    say(lines.tea.serve,s.staff.tea,{now:true});g.alert('−৳'+teaPrice+'  ·  '+teaBn,2.4)
  }
  // The glass is paid for, so it helps whenever and however it ends.
  function finish(){
    if(mode!=='tea')return
    leave()
    if(g.knockedOut)return
    g.health=min(100,(g.health??100)+teaHeal);g.energyUntil=max(g.energyUntil||0,g.time+teaSprint)
    if(g.ledger?.living)g.ledger.living.treats=(g.ledger.living.treats||0)+1
    g.saveWallet?.();g.alert('+'+teaHeal+' health  ·  Sprint '+teaSprint+' s')
  }

  // ---- Somebody's trolley --------------------------------------------------
  // They ask whoever stands near and has nothing else to do.
  function ask(s){
    if(mode||guest||!free()||g.time-asked<45)return
    for(const o of s.parties)if(o.canAsk&&hypot(o.cart.x-you.x,o.cart.z-you.z)<9){
      asked=g.time;o.canAsk=false;o.wants=22;say(lines.help.ask,o.guests[0],{now:true});return
    }
  }
  function take(o,s){
    const {bay}=o.car,b=plan.handAt(s.c,bay)
    o.wants=0;o.helper=true;mode='push';since=0
    push={o,s,cart:o.cart,to:{x:s.c.u+b.x,z:b.z},bay}
    o.cart.group=null;o.cart.party='player'
    g.waypoint=g.target={...world(push.to),name:'Bay '+bay.no,activity:true};g.pathTime=0
    g.alert('Bay '+bay.no+'  ·  The numbers are on the posts at the kerb',4)
    sound.ring('clink',g.pos.x,g.pos.z,{reach:8,level:.25})
  }
  const steerYaw=()=>swing(g.yaw-site.yaw)
  function pushing(dt){
    const {cart,o,to}=push
    if(!you.on||o.gone||o.done)return letGo(true)
    g.speed=min(g.speed,1.35)
    cart.yaw+=swing(steerYaw()-cart.yaw)*(1-exp(-dt*7))
    const x=you.x-sin(cart.yaw)*reach,z=you.z-cos(cart.yaw)*reach
    cart.roll+=hypot(x-cart.x,z-cart.z);cart.x=x;cart.z=z
    // They walk beside it and keep up.
    o.guests.forEach((p,i)=>{
      const a=i?1.3:.75,b=i?.35:-.62,s=sin(cart.yaw),c=cos(cart.yaw),px=you.x+s*(a-.5)+c*b,pz=you.z+c*(a-.5)-s*b,d=hypot(px-p.x,pz-p.z)
      p.rest='idle';p.gait=p.gait==='push'?'walk':p.gait
      if(d>.55){p.path=[[px,pz]];p.pace=min(2.5,.7+d*.9);p.face=null}
    })
    if(hypot(x-to.x,z-to.z)<1.35||z>26&&z<32&&abs(x-to.x)<1.7){
      o.helper=false;o.given=push.bay;cart.party=o;mode=null;helped++
      // Two steps back, so that somebody else can take the handle.
      back={x:you.x+sin(cart.yaw)*1.05,z:you.z+cos(cart.yaw)*1.05,t:.55}
      say(lines.help.thanks,o.guests[0],{now:true});g.alert('Bay '+push.bay.no+'  ·  They thank you',3.4)
      if(g.waypoint?.name==='Bay '+push.bay.no)g.waypoint=g.target=null
      if(g.ledger?.living){g.ledger.living.kindness=(g.ledger.living.kindness||0)+1;g.saveWallet?.()}
      push=null
    }else if(hypot(you.x-to.x,you.z-to.z)>70)letGo()
  }
  function letGo(quiet){
    if(!push)return
    const {o,cart}=push
    o.helper=false;if(cart.party==='player')cart.party=o
    if(g.waypoint?.name==='Bay '+push.bay.no)g.waypoint=g.target=null
    mode=null;push=null;if(!quiet)g.alert('They push it on their own')
  }

  // ---- As a driver ---------------------------------------------------------
  function raise(s,at){
    const wave=nextWave(w.now,options()),n=floor((g.clock.ordinal*7+g.clock.minute/60)%names.length)
    mode='name';since=0;place={s,...at};put(s.c.u+at.x,at.z,yawOf(.2-at.x,12-at.z))
    const h=show.held.holds['name'+n]
    card=new T.Mesh(h.geometry,h.material);card.name='Name board';show.root.add(card)
    const name=names[n],who=name[1].toLowerCase().replace(/(^|\s)\S/g,c=>c.toUpperCase())
    if(!wave||wave.from-w.now>14)g.alert(who+'  ·  Nobody comes out before '+(wave?clockTime(wave.from):'the morning'),5)
    else g.alert(who+'  ·  '+wave.flight.no+' from '+cities[wave.flight.city][0],4)
    guest={s,n,name,at,p:null,t:max(0,(wave?wave.from-w.now:999)*2)+7+(g.clock.minute%7),met:false,home:homes[(g.clock.ordinal+floor(g.clock.minute))%homes.length]}
  }
  function lower(){
    // Whoever puts the board down before the guest has come gives up.
    if(guest&&!guest.p)guest=null
    leave()
  }
  function dropCard(){card?.removeFromParent();card=null}
  function* arrive(q){
    const {s}=q,{c}=s,side=sign(q.at.x),way=plan.wayOut(c,side*.95),shift=list=>list.map(([x,z])=>[c.u+x,z])
    const p=q.p=field.add({kind:q.name[2]?'sister':'clerk',party:'mine',x:c.u+way[0][0],z:way[0][1],y:0,yaw:0,rest:'idle',gait:'pull',hold:'cabin',act:null,no:0,dye:0xdfe5e8,seed:77+q.n,pace:1.2})
    const walk=field.createGroup('mine',p,[],{speed:1.2})
    yield walk.take(shift(way),{through:true})
    // Straight to the name, if it is still held up.
    const to=()=>[you.x-side*.1-sin(swing(g.yaw-site.yaw))*1.15,you.z-cos(swing(g.yaw-site.yaw))*1.15]
    yield walk.take([[p.x,p.z],[c.u+side*2.1,19.9],to()].filter((v,i,a)=>!i||hypot(v[0]-a[i-1][0],v[1]-a[i-1][1])>.4))
    walk.stop()
    if(mode!=='name'){q.lost=true;return}
    p.face=yawOf(you.x-p.x,you.z-p.z);p.act='adab';p.no++
    say(lines.guest.see,p,{now:true});q.met=true
    yield 2.4
    if(mode==='name')leave()
    g.alert('Walk to your car  ·  '+q.home[2]+'  ·  ৳'+q.home[3],5)
  }
  // The airport road has two halves, and the guest takes one after the other:
  // straight over, and only when whoever comes can still stop. While they are
  // on it that half is held, see `held` and road.guests in gateway-traffic.js.
  const at={},to={},goal=[0,0],route=[goal],edge=7.7
  const held={on:false,far:false,pos:{x:0,y:0,z:0},w:7.8,l:1.1,yaw:0}
  // The cars see it at once, so it moves only to where none of them is. Through
  // a queue that stands they go between two bumpers: `slip` metres along the
  // road there is room.
  let slip=0,slipped=false
  function clear(far){
    const k=far?3.9:-3.9,x=at.x+at.dz*k,z=at.z-at.dx*k
    slip=0
    let ok=true
    for(const car of road.cars){
      if(car.p.back===far)continue
      // The half is as wide as this, so in a bend its corner is nearer.
      const s=sin(car.p.yaw),c=cos(car.p.yaw),l=held.l+held.w*abs(sin(car.p.yaw-at.yaw)),front=(car.p.x-x)*s+(car.p.z-z)*c-(car.l+l)/2,v=car.speed
      if(front<-car.l-l||front>70)continue
      if(front<.2||v>.35&&front<v*v/11+1)ok=false
      if(front<.2&&v<.35){const by=.25-front,behind=-(front+car.l+l+.05);slip=(abs(by)<abs(behind)?by:behind)*(-s*at.dx-c*at.dz<0?-1:1)}
    }
    return ok
  }
  function hold(far){
    const k=far?3.9:-3.9
    held.on=true;held.far=far;held.yaw=at.yaw;held.pos.x=at.x+at.dz*k;held.pos.z=at.z-at.dx*k
  }
  // From where they are to u,v. Without a road in between that is a straight
  // line. Returns the next place to walk to.
  function towards(p,u,v){
    goal[0]=u;goal[1]=v
    const a=site.world([p.x,p.z]),b=site.world(goal)
    if(!onRoad(a.x,a.z,at)){held.on=false;return goal}
    // The player may be far on the other side already.
    if(!onRoad(b.x,b.z,to))to.d=(b.x-at.x)*at.dz-(b.z-at.z)*at.dx
    const {d}=at,off=abs(d)>edge-.35,way=abs(to.d)<.6?0:sign(to.d),same=way===sign(d)
    let next=0
    if(off){
      held.on=false
      // Along the kerb first, to where the other one stands.
      const side=sign(d),ahead=(b.x-a.x)*at.dx+(b.z-a.z)*at.dz
      if(same&&abs(to.d)>edge-.4){slipped=false;return goal}
      next=side*edge
      if(abs(ahead)>(slipped?9:1.4)||abs(d)>edge+.5){goal[0]=at.x+at.dz*next+at.dx*ahead;goal[1]=at.z-at.dx*next+at.dz*ahead;return local(goal)}
      if(clear(side>0)){hold(side>0);w.hold();next=same?to.d:side*.35}else if(slip)slipped=true
    }else{
      // On the road. In the middle of it they look once more.
      const middle=abs(d)<.6,s=middle?way:sign(d)
      slip=0
      if(!middle)hold(d>0)
      else if(way&&!(held.on&&held.far===way>0)){held.on=false;if(clear(way>0)){hold(way>0);w.hold()}}
      if(held.on)next=way===s?abs(to.d)>edge-.4?s*(edge+.1):to.d:s*.35
    }
    const by=held.on?0:slip
    goal[0]=at.x+at.dz*next+at.dx*by;goal[1]=at.z-at.dx*next+at.dz*by
    return local(goal)
  }
  const local=q=>{const [u,v]=site.local(q[0],q[1]);q[0]=u;q[1]=v;return q}
  const walk=(p,u,v,speed)=>{towards(p,u,v);p.path=route;p.pace=speed;p.face=null}
  function hosting(dt){
    const q=guest
    if(!q?.p)held.on=false
    if(!q)return
    if(!q.p){
      if((q.t-=dt)>0)return
      q.thread=begin(arrive(q))
    }
    if(q.thread&&!tick(q.thread,dt))return
    const {p}=q
    if(q.lost){
      // Nobody with a name: the guest finds a taxi.
      if(p.z>58&&!q.off){
        // From the other side of the road, or from the middle of it: on into
        // the car park, or back to the canopy.
        const a=site.world([p.x,p.z]),over=!onRoad(a.x,a.z,at)||at.d>0
        if(at.d>7||over&&p.z>84){held.on=false;q.off=true;go(p,p.x,118,{speed:1.2})}
        else walk(p,p.x,over?88:56,1.6)
        return
      }
      if(!q.off){held.on=false;q.off=true;const {c}=q.s;const list=c.away?c.away(1,0).slice(2):[[c.out*8.6,plan.passage],[c.out*21.3,plan.outward],[c.out*43,plan.outward]],way=list.map(([x,z])=>[c.u+x,z]);go(p,...way.pop(),{speed:1.2,via:way})}
      if(there(p)){field.remove(p);guest=null}
      return
    }
    const d=hypot(you.x-p.x,you.z-p.z)
    if(you.on){
      if(d>1.9||held.on){
        const l=min(1,1.45/d);walk(p,you.x+(p.x-you.x)*l,you.z+(p.z-you.z)*l,held.on?max(1.7,min(2.7,.5+d*.62)):min(2.7,.5+d*.62))
      }
      if(d>60){q.lost=true;g.alert('Your guest has given up')}
      return
    }
    // In the car. The guest gets in as well if it is near.
    if(d<28&&g.body){
      // At any side of the car, which is longer than it is wide.
      if(!(d<2.6||field.boxed(p.x,p.z,.5))){walk(p,you.x,you.z,2.4);return}
      // Nobody gets onto a bicycle with a case, or into a car that drives off.
      if(abs(g.speed)>1.2||['bike','cycle','rickshaw'].includes(g.type)){p.path=null;return}
      p.inside=true;field.remove(p);guest=null;held.on=false
      say(lines.guest.thanks,{x:you.x,z:you.z},{now:true});w.drive(q.home)
    }else if(d>=28){q.lost=true;g.alert('Your guest is still at the canopy')}
  }

  // ---- Every frame ---------------------------------------------------------
  const moving={x:0,z:0,v:0}
  function step(dt){
    if(ticket>0&&(ticket-=dt)<=0)g.openActivities?.('transit')
    const v=dt>0?hypot(you.x-last.x,you.z-last.z)/dt:0
    you.v=min(3,v);last.x=you.x;last.z=you.z;moving.v=you.v
    since+=dt
    if(mode==='push')pushing(dt)
    if(back&&dt>0){
      const k=min(1,dt/back.t),x=you.x+(back.x-you.x)*k,z=you.z+(back.z-you.z)*k
      if(you.on&&!mode&&blocks.height(x,z,0,.3)===0){const p=site.world([x,z]);g.pos.x=p.x;g.pos.z=p.z;you.x=x;you.z=z}
      if((back.t-=dt)<=0)back=null
    }
    if((mode==='rail'||mode==='name')&&!free())leave()
    if(mode==='tea'&&(since>sipping||!free()))finish()
    for(const s of stages)for(const o of s.parties)if(o.wants>0&&!o.helper)o.wants=max(0,o.wants-dt)
    if(!mode)ask(canopy())
    hosting(dt)
  }
  function body(actor){
    if(poses?.actor===actor)return poses
    const {bones}=actor.children[0].skeleton,find=n=>bones.find(b=>b.name===n),flat=new T.Quaternion(),target=new T.Vector3()
    const hands=[-1,1].map(s=>{
      const side=s<0?'left':'right'
      return {s,solve:limb(find(side+'UpperArm'),find(side+'Forearm'),find(side+'Hand'),new T.Vector3(s*.45,-.8,.35).normalize()),knuckles:find(side+'Knuckles'),fingers:find(side+'Fingers')}
    })
    return poses={actor,rig:rigPose(actor),pose:createPose(),grip(){
      for(const {s,solve,knuckles,fingers} of hands){solve(target.set(s*.25,0,-.47),flat);knuckles.rotation.z=-s*.86;fingers.rotation.z=-s*1.05}
    }}
  }
  // After the game has posed the player and placed its camera.
  function camera(cam,tilt,actor){
    if(!mode||!actor?.visible&&g.settings.camera!=='First person')return
    if(actor?.visible){
      const b=body(actor)
      if(mode==='rail')b.rig(clips.rail.pose(b.pose,(g.time/9)%1)||b.pose,1)
      else if(mode==='name')b.rig(clips.board.pose(b.pose,(g.time/8)%1)||b.pose,1)
      else if(mode==='tea')actor.userData.tea?.(since%16,0)
      else if(mode==='push'){actor.rotation.y=site.yaw+push.cart.yaw;b.grip()}
      if(card){
        const h=show.held.holds['name'+guest?.n]||{at:[0,1.285,-.335]},[x,y,z]=h.at,yaw=swing(g.yaw-site.yaw),s=sin(yaw),c=cos(yaw)
        card.position.set(you.x+x*c+z*s,y,you.z-x*s+z*c);card.rotation.y=yaw
      }
    }
    if(mode!=='rail'||g.photo?.active||g.settings.camera==='First person')return
    // Over the shoulder, towards the way out: above the heads of the families
    // who meet right behind the rail, or a stranger's hair fills the picture.
    const q=sign(place.x),far=cam.aspect<1?2.35:1.7,a=site.yaw,s=sin(a),c=cos(a),lx=you.x+q*(.62+.5*sin(swing(g.camYaw-g.yaw))),lz=you.z+far
    const at=site.world([lx,lz]),to=site.world([place.s.c.u+q*1.1,10.5])
    cam.position.set(at.x,2.3+.4*max(0,tilt),at.z);cam.lookAt(to.x,1.32-1.6*tilt,to.z);cam.updateMatrixWorld()
  }
  return {
    prompt,interact,input,camera,step,board,
    disc:()=>you.on&&you.y<2.4?{x:you.x,z:you.z}:null,
    get holding(){return mode==='rail'||mode==='name'||mode==='tea'},
    get help(){return mode==='rail'?'E  The board   ·   Move to step back':mode==='push'?'Push it to bay '+push.bay.no:null},
    get mode(){return mode},get guest(){return guest},get helped(){return helped},
    // The half of the airport road on which the guest is.
    get held(){return held.on?held:null},
    // The player's car, if it stands in a bay and the player close to `p`.
    parked(p){
      const c=free()&&!mode&&hypot(you.x-p.x,you.z-p.z)<7&&mine()
      if(!c)return null
      const [x,z]=site.local(c.pos.x,c.pos.z)
      return z>27.6&&z<33.6&&abs(x-p.x)<40?{x,z}:null
    },
    // Nobody can walk through people, trolleys or cars, but whoever stands in
    // one of them can always walk out.
    blocked(u,v){
      if(you.y>2.4)return false
      const from=(x,z,r)=>{const d=hypot(u-x,v-z);return d<r&&d<hypot(you.x-x,you.z-z)}
      for(const p of field.folk){
        if(p.inside||p.riding||p.party==='mine'||push&&p.party===push.o||abs(p.x-u)>.5||abs(p.z-v)>.5)continue
        if(from(p.x,p.z,p.group?.v>.2?.3:.38))return true
      }
      for(const t of field.carts){
        if(push?.cart===t||abs(t.x-u)>1.2||abs(t.z-v)>1.2)continue
        const s=sin(t.yaw),c=cos(t.yaw)
        for(const a of [-.32,.3])if(from(t.x-s*a,t.z-c*a,.5))return true
      }
      // The trolley in front of the player needs room as well.
      if(push){
        const s=sin(push.cart.yaw),c=cos(push.cart.yaw),x=u-s*1.32,z=v-c*1.32,h=blocks.height(x,z,0,.3)
        if(abs(x)<124&&z<57.5&&h!==0)return true
        if(cars.inside(x,z,.3)&&hypot(x-push.to.x,z-push.to.z)>2.4)return true
      }
      return cars.inside(u,v,.3)&&!cars.inside(you.x,you.z,.22)
    },
    // The hour has changed, or nobody is there any more.
    reset(){if(push)letGo(true);if(mode==='name')leave();if(guest?.p)field.remove(guest.p);guest=null},
    release(){this.reset();finish();if(mode)leave();dropCard()}
  }
}
