// A rickshaw from the lane beside Rajlaxmi to the metro. They wait in a row;
// the first one takes you. The ride is short: out of the lane, a word or two
// from the puller, and then the game's own fast travel sets you down at the
// entrance of Uttara North that is nearest to where you came from. The fare is
// taken once, and only when you have arrived.
//
// What battery rickshaws may charge from December 2026: 30 taka for the first
// kilometre and 15 for each further one, never less than 20 (The Daily Star
// through Asia News Network, 24 December 2026). That a street is 1.3 times as
// long as the straight line and that they do 13 kilometres an hour are
// estimates.
import {stationOf} from './metro-corridor.js'
import {metroTarget} from './metro-map.js'
import {createWay} from './street-flow.js'
import {ride as lines} from './uttara-lines.js'
import {market} from './uttara-plan.js'
import {createVehicle,prepareVehicle} from './vehicles.js'

const {abs,atan2,cos,exp,floor,hypot,max,min,round,sin}=Math
const detour=1.3,pace=13,swing=v=>atan2(sin(v),cos(v)),taka=n=>'৳'+n
export const fareOf=metres=>max(20,round((30+15*max(0,metres*detour/1000-1))/5)*5)
export const minutesOf=metres=>max(4,round(metres*detour/1000/pace*60))
// Where a passenger sits in the model: across, up, back. The hip of the pose
// is half a metre above the place it is given.
const saddle=[-.09,.37,.741]

export function createRide(w){
  const {g,root,crowd,site}=w,{cars,rank,board,out}=market.lane,way=createWay(out,.6),station=stationOf('uttara-north')
  const kinds=w.few?['rickshaw','rickshaw']:['rickshaw','rickshaw','cng','rickshaw'],paints=[0xb3243f,0x1f6f8f,0x07814c,0x6a2f7a],models=[],at={},block=w.stranger(w.flowOf('yard').flow,.6,1.3)
  const car={u:rank,v:cars[0],yaw:0,s:0,go:0}
  let phase='rank',time=0,wait=0,skip=false,deal=null,shown=false,puller=null,talked=false
  // Which entrance, how far and how much: worked out when somebody first asks.
  const quote=()=>deal??=(()=>{const to=metroTarget(g,station),d=hypot(to.x-g.pos.x,to.z-g.pos.z);return {fare:fareOf(d),minutes:minutesOf(d)}})()
  // The game would refuse to travel now, so nobody gets on for nothing.
  const busy=()=>g.heat>0?'Lose the police first':g.delivery?'Finish the delivery first':g.outings?.busy||g.alap?.busy||g.friend?.riding?'Finish what you are doing first':null
  const riding=()=>phase==='go'&&!!g.seat?.rickshaw
  function lay(i=0){
    const m=models[i];if(!m)return
    if(i)m.position.set(rank,0,cars[i]);else{m.position.set(car.u,0,car.v);m.rotation.y=car.yaw}
  }
  // The puller stands beside his rickshaw or sits on it, never both.
  function mount(on){
    models[0]?.userData.setRider?.(on)
    if(on){puller=w.folk('puller');if(puller)puller.visible=false}
    else{if(puller)puller.visible=true;puller=null}
  }
  function show(){for(const m of models)m.visible=shown}
  function home(){
    phase='rank';Object.assign(car,{u:rank,v:cars[0],yaw:0,s:0,go:0});skip=false;lay();mount(false);block(1e4,1e4)
    models[0]?.userData.animate?.(0,g.time||0,true)
  }
  function carry(){
    // You sit in it: the seat goes along, and the camera follows a little.
    const [x,y,z]=saddle,c=cos(car.yaw),s=sin(car.yaw),p=site.world([car.u+c*x+s*z,car.v-s*x+c*z]),q=site.world([car.u,car.v]),{seat}=g
    seat.x=p.x;seat.y=y+(models[0]?.userData.motor?.sprung.position.y||0);seat.z=p.z;seat.yaw=site.yaw+car.yaw
    g.pos.set(q.x,0,q.z);g.yaw=seat.yaw;g.camYaw+=swing(seat.yaw-g.camYaw)*(1-exp(-.03*time))
  }
  function arrive(){
    const {fare,minutes}=quote(),to=metroTarget(g,station)
    if(g.fastTravel(to)!==true){
      // Refused after all: back where you got on, and nothing is paid.
      const p=site.world(board);if(g.seat?.rickshaw)g.seat=null
      g.pos.set(p.x,g.landmarks?.height?.(p.x,p.z)??0,p.z);home();return false
    }
    g.cash-=fare;g.calendar.skip(g.time,((g.clock.minute+minutes)%1440)/60);g.clock=g.calendar.update(g,0)
    g.immunity=2;g.saveWallet?.();home();g.banner?.(station.name+' metro','Rickshaw  ·  '+taka(fare)+'  ·  '+minutes+' min')
    return true
  }
  return {car,models,way,station,get phase(){return phase},get riding(){return riding()},quote,arrive,
    set(){shown=!!w.state.rank;show()},
    update(dt){
      // One model in a frame, they take a while the first time.
      if(models.length<kinds.length&&w.near<60&&prepareVehicle(kinds[models.length])){
        const i=models.length,m=createVehicle(kinds[i],paints[i],true);m.name='Rank '+i;m.visible=shown;root.add(m);models.push(m)
        m.userData.setRider?.(i>1);m.userData.animate?.(0,g.time||0,true);lay(i)
      }
      if(shown!==!!w.state.rank&&phase==='rank'&&w.hidden(rank,8)){shown=!!w.state.rank;show()}
      wait-=dt
      if(phase!=='go')return
      // Somebody else took you off the seat: a menu, a new game.
      if(!g.seat?.rickshaw){home();return}
      time+=dt
      const left=way.length-car.s
      car.go+=(min(3.2,.5+left*1.4)-car.go)*(1-exp(-dt*1.1));car.s=min(way.length,car.s+car.go*dt);way.at(car.s,0,at)
      car.u=at.x;car.v=at.z;car.yaw+=swing(at.yaw-car.yaw)*(1-exp(-dt*2.6));lay();block(car.u,car.v)
      models[0]?.userData.animate?.(car.go,g.time,false,swing(at.yaw-car.yaw)*-1.2);carry()
      if(!talked&&time>4.6){talked=true;w.tell(lines.talk[floor(w.dice()*lines.talk.length)%lines.talk.length],[car.u,car.v],20,{now:true})}
      if(skip||left<.5||time>16)arrive()
    },
    prompt(){
      if(phase!=='rank'||wait>0||!shown||!models[0]||g.seat||w.off(...board)>1.6)return
      return ['E','Rickshaw to '+station.name+' metro · '+taka(quote().fare)]
    },
    interact(){
      const no=busy(),{fare}=quote()
      if(no){wait=2;g.alert?.(no);return}
      if(g.cash<fare){wait=3;w.tell(lines.poor,board,14,{now:true});return}
      phase='go';time=0;skip=false;talked=false;g.speed=0;g.clearKeys?.()
      g.seat={living:true,bench:true,rickshaw:true,x:g.pos.x,y:0,z:g.pos.z,yaw:0,height:.5,start:g.time}
      mount(true);carry();g.camYaw=site.yaw+.35;w.ring('bell',board,{reach:20,level:.8,y:1});w.voice?.stop?.();w.tell(lines.start,board,16,{now:true})
    },
    input(code){
      if(!riding())return false
      if(['KeyE','Space','Enter'].includes(code)){if(time>1.4)skip=true;return true}
      // Nobody steps off a moving rickshaw.
      return ['KeyW','KeyA','KeyS','KeyD','KeyY'].includes(code)
    },
    blocked:(u,v)=>shown&&models.some((m,i)=>!(i===0&&phase==='go')&&abs(u-m.position.x)<.78&&abs(v-m.position.z)<1.4),
    get help(){return riding()?'E  Arrive now':undefined},
    dispose(){
      if(g.seat?.rickshaw)g.seat=null
      for(const m of models){m.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.dispose()});m.removeFromParent()}
      models.length=0
    }
  }
}
