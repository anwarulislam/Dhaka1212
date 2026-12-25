import {streetBall} from './freedom-ball.js'
import {nearbySeat} from './freedom-seats.js'
import {punchSample} from './actor-capture.js'

// Distances are in metres. Every strike owns one contact instant, even if a
// slow render crosses both the wind-up and contact in a single frame.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
const ease=x=>{const t=clamp(x,0,1);return t*t*(3-2*t)}
const angle=a=>Math.atan2(Math.sin(a),Math.cos(a))
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const toward=(a,b)=>Math.atan2(a.x-b.x,a.z-b.z)
const reach=1.42
const moves=[
  {side:-1,contact:.163,duration:.386,damage:34},
  {side:1,contact:.183,duration:.415,damage:36},
  {side:-1,contact:.246,duration:.625,damage:51,hook:1}
]
const counter={side:1,contact:.43,duration:.73,damage:24}
function punch(pose,start,move,time){
  const phase=(time-start)/move.contact
  const extend=ease((phase-.49)/.51)*(1-ease((phase-1.05)/.73))
  pose.wind=ease(phase/.44)*(1-ease((phase-.42)/.43))
  pose.boxing=punchSample(phase)
  pose.strike=extend*.68+pose.boxing.extension*.32
  pose.step=ease(phase)*(1-ease((phase-1.15)/.78))
  pose.side=move.side;pose.hook=move.hook||0
}
function stagger(t){
  return t<0?0:ease((t+.012)/.084)*(1-ease((t-.081)/.293))
}
const fall=t=>ease(t/.327)*(1-ease((t-1.02)/.63))

export function createCombat(g,scene,actors,isWalkable=()=>true){
  const crowd=[],active=new Map()
  let refresh,queued,player,lastMove,guard,lastDamage,down,aim,previousHit,cover,parry
  let grasp,dodge,lastTap,lastDodge
  const ball=streetBall(g,scene,actors,{
    free:(x,z,y)=>isWalkable(x,z)&&!parked(x,z)&&!movingVehicle(x,z,y),
    hit:obj=>{if(present(obj)&&obj.userData.street&&!obj.userData.protected)impact(obj,16)}
  })
  function reset(health=100){
    ball.reset()
    dodge=grasp=lastTap=null;lastDodge=-Infinity
    g.grappling=g.dodging=false
    for(const actor of active.keys()){
      actor.userData.engaged=false
      actor.userData.detour=false
      actor.userData.idle(0)
    }
    active.clear();crowd.length=0
    refresh=0;queued=-Infinity;player=null;lastMove=-Infinity
    cover=guard=0;parry=lastDamage=previousHit=-Infinity;down=null;aim=0
    Object.assign(g,{health,hits:0,canHit:false,hitFlash:0,fighting:false,
      blocking:false,combo:0,knockedOut:false})
  }
  reset()
  function attack(){
    if(ball.busy||dodge)return
    if(grasp)letGo(false)
    if(g.type==='foot'&&!g.takeover?.busy&&!g.knockedOut&&!g.heist?.busy&&!g.viewfinder&&!g.onTrain&&!g.onBoat){
      queued=g.time+.24;refresh=0
    }
  }
  // Only ambulatory street actors opt in. A passenger, shopkeeper behind a
  // counter or story character can use the same rig without becoming a target.
  function findPeople(){
    crowd.length=0
    // The free-roam roster already tracks visible street actors, including
    // displaced drivers. Avoid walking the entire city scene graph.
    if(g.traffic?.walkers){
      for(const a of g.traffic.walkers)if(a.visible&&a.userData.street&&a.userData.fight&&!a.userData.protected)crowd.push(a)
    }else scene.traverseVisible(a=>{
      if(a.userData.street&&a.userData.fight&&!a.userData.protected)crowd.push(a)
    })
    refresh=g.time+.225
  }
  function present(a){
    for(let node=a;node;node=node.parent){
      if(!node.visible)return false
      if(node===scene)return true
    }
    return false
  }
  function pick(yaw,range,arc){
    let best=null,score=Infinity
    for(const obj of crowd){
      if(!obj.visible||!obj.parent||!obj.userData.street||active.get(obj)?.knockdown!=null)continue
      const p=obj.position,dx=p.x-g.pos.x,dz=p.z-g.pos.z
      if(Math.abs(dx)>range||Math.abs(dz)>range)continue
      const d=Math.hypot(dx,dz)
      if(d>range||!present(obj))continue
      const turn=Math.abs(angle(toward(g.pos,p)-yaw))
      if(d>.31&&turn>arc)continue
      const rank=d+.33*turn-(active.get(obj)?.kind==='fight'?.25:0)
      if(rank<score){best=obj;score=rank}
    }
    return best
  }
  function engage(obj,kind){
    const state={kind,health:100,hit:-Infinity,knockdown:null,
      next:0,attack:null,shove:0,until:g.time+2.54}
    obj.userData.engaged=true
    active.set(obj,state)
    return state
  }
  function confront(obj){
    // A displaced driver confronts the player, but pulling someone out is
    // not itself a completed punch or an automatic knockout.
    const s=engage(obj,'fight')
    s.health=135
    s.next=g.time+.89
    s.until=g.time+7
    findPeople()
    for(const witness of crowd){
      if(!active.has(witness)&&distance(witness.position,obj.position)<5.75&&present(witness))engage(witness,'flee')
    }
  }
  function release(obj){
    if(grasp?.obj===obj){grasp=null;g.grappling=false}
    obj.userData.engaged=false
    obj.userData.idle(g.time)
    active.delete(obj)
  }
  function report(vehicle,down){
    g.pursuit=0
    if(g.time-previousHit>.88||down){
      g.heat=Math.min(3,g.heat+1)
      const attention=vehicle?35:15
      g.rep+=attention
      const message=vehicle?'Pedestrian struck':down?'Knockdown':'Street fight'
      g.alert?.(message+'  ·  Police alerted',1.65)
      g.post?.('Dhaka Desk • '+message+' caught on camera. +'+attention+' followers.')
    }
    previousHit=g.time
  }
  function impact(obj,damage,vehicle=false){
    const s=active.get(obj)||engage(obj,'fight')
    if(s.knockdown!=null)return
    const first=s.hit===-Infinity
    s.kind='fight';s.health-=damage;s.hit=g.time
    s.side=player?.move.side??1
    s.next=g.time+.655;s.attack=null;s.until=g.time+8.6
    s.shove=vehicle?Math.min(10,2.6+Math.abs(g.speed)*.29):s.health>0?1.04:3.16
    s.force=vehicle?.95+Math.abs(g.speed)*.051:.68+damage*.009
    s.yaw=vehicle?g.yaw+(g.speed<0?Math.PI:0):toward(g.pos,obj.position)
    obj.rotation.y=toward(obj.position,g.pos)
    if(s.health<=0)s.knockdown=g.time
    g.shake=Math.max(g.shake||0,vehicle?.095:.076)
    g.hits++
    if(first&&!g.story)g.traffic?.patrol?.record?.(g)
    if(first||s.health<=0)report(vehicle,s.health<=0)
    for(const witness of crowd){
      if(active.has(witness)||distance(witness.position,obj.position)>5.75||!present(witness))continue
      engage(witness,'flee')
    }
  }
  function driveBy(dt){
    const speed=Math.abs(g.speed)
    if(speed<3.7||!g.body||g.alap?.riding||g.friend?.riding)return
    const dir=Math.sign(g.speed),sn=Math.sin(g.yaw),cs=Math.cos(g.yaw)
    const front=g.body.l*.5+.26,side=g.body.w*.5+.226
    for(const obj of crowd){
      const p=obj.position,dx=p.x-g.pos.x,dz=p.z-g.pos.z
      if(Math.abs(dx)>front+1||Math.abs(dz)>front+1||active.get(obj)?.knockdown!=null)continue
      const longitudinal=-(dx*sn+dz*cs)*dir
      if(longitudinal<Math.min(0,front-speed*dt-.51)||longitudinal>front)continue
      if(Math.abs(dx*cs-dz*sn)>side||!present(obj))continue
      impact(obj,100,true)
      g.speed*=.82
    }
  }
  function parked(x,z){
    for(const c of g.traffic?.parked||[]){
      const dx=x-c.pos.x,dz=z-c.pos.z
      if(Math.abs(dx)+Math.abs(dz)>c.l+1)continue
      const sn=Math.sin(c.yaw),cs=Math.cos(c.yaw)
      if(Math.abs(dx*cs-dz*sn)<c.w*.5+.17&&Math.abs(dx*sn+dz*cs)<c.l*.5+.17)return true
    }
    return false
  }
  function movingVehicle(x,z,y){
    for(const c of g.traffic?.drivers||[]){
      if(!c.pos||c.rig?.visible===false)continue
      if(y!=null&&y>(c.pos.y||0)+(c.type==='bus'?3:1.68))continue
      const dx=x-c.pos.x,dz=z-c.pos.z
      if(Math.abs(dx)+Math.abs(dz)>c.l+1)continue
      const sn=Math.sin(c.yaw),cs=Math.cos(c.yaw)
      if(Math.abs(dx*cs-dz*sn)<c.w*.5+.1&&Math.abs(dx*sn+dz*cs)<c.l*.5+.1)return true
    }
    return false
  }
  function freeHands(){
    const carry=g.alap?.pack??(g.outings?.carryingBag?'bag':null)
    return !g.seat&&!g.roofHop?.active&&!g.shops?.inside&&!g.bazaar?.inside&&!g.transit?.riding&&
      !g.alap?.riding&&!g.alap?.carrying&&!g.delivery&&(!carry||carry==='backpack'||carry==='none')&&
      !(g.eatAt!=null&&g.time-g.eatAt<3)&&!g.traffic?.patrol?.detained
  }
  function available(){
    return g.type==='foot'&&!g.onBoat&&!g.onTrain&&!g.knockedOut&&!g.takeover?.busy&&
      !g.heist?.busy&&!g.viewfinder&&!g.footTalk?.active&&freeHands()
  }
  function letGo(push){
    if(!grasp)return
    const {obj}=grasp,s=active.get(obj)
    grasp=null;g.grappling=false
    if(!s||s.kind!=='grapple')return
    s.kind='fight';s.until=g.time+5;s.next=g.time+.66
    if(push&&present(obj)&&distance(obj.position,g.pos)<1.49){
      impact(obj,14)
      s.shove=6.1
    }
  }
  function action(code){
    if(!available()||player||dodge)return false
    if(code==='KeyY'){
      if(grasp||ball.busy||g.fighting)return false
      const seat=nearbySeat(g)
      if(!seat){
        g.alert?.('Stand beside a bench at DU, Dhaka Medical or Alia')
        return false
      }
      g.clearKeys?.()
      g.speed=0;g.seat=seat
      g.camYaw=seat.yaw+Math.PI
      g.alert?.('Taking a break · Y or E to stand')
      return true
    }
    if(code==='KeyZ'){
      if(grasp||g.blocking)return false
      findPeople()
      return ball.action()
    }
    if(ball.busy)return false
    if(code==='KeyX'){
      if(grasp){letGo(true);return true}
      findPeople()
      const obj=pick(g.yaw,1.16,1.02)
      if(!obj||Math.abs(obj.position.y-g.pos.y)>.38){
        g.alert?.('Face someone within arm’s reach');return false
      }
      for(let i=1;i<6;i++){
        const x=g.pos.x+(obj.position.x-g.pos.x)*i/6,z=g.pos.z+(obj.position.z-g.pos.z)*i/6
        if(!isWalkable(x,z)||parked(x,z)||movingVehicle(x,z))return false
      }
      const s=active.get(obj)||engage(obj,'grapple')
      s.kind='grapple';s.attack=null;s.shove=0
      grasp={obj,start:g.time,owner:g.persona}
      g.grappling=true
      queued=-Infinity
      g.alert?.('X   Shove     K   Release     J   Strike',2)
      return true
    }
    if(code!=='KeyA'&&code!=='KeyD')return false
    if(lastTap?.code!==code||g.time-lastTap.time>.28||g.time<=lastTap.time){
      lastTap={code,time:g.time}
      return false
    }
    lastTap=null
    if(g.time-lastDodge<.64)return false
    letGo(false)
    const side=code==='KeyD'?1:-1
    dodge={start:g.time,side,yaw:(g.camYaw??g.yaw)-side*Math.PI/2,phase:0,moved:0}
    lastDodge=g.time;g.dodging=true
    queued=-Infinity
    return true
  }
  function updateMoves(){
    if(!available()){
      letGo(false)
      dodge=lastTap=null;g.dodging=false
      return
    }
    if(grasp){
      const {obj,start,owner}=grasp
      if(owner!==g.persona||g.keys.has('KeyK')||g.time-start>2.45||!present(obj)||
        !obj.userData.engaged||distance(obj.position,g.pos)>1.5||Math.abs(angle(toward(g.pos,obj.position)-g.yaw))>1.48)
        letGo(false)
    }
    if(!dodge)return
    const t=clamp((g.time-dodge.start)/.32,0,1)
    const length=(ease(t)-ease(dodge.phase))*.94
    dodge.phase=t
    const dx=-Math.sin(dodge.yaw),dz=-Math.cos(dodge.yaw)
    const steps=Math.ceil(length/.062)
    for(let i=0;i<steps;i++){
      const x=g.pos.x+dx*length/steps,z=g.pos.z+dz*length/steps
      if(!isWalkable(x,z)||parked(x,z)||movingVehicle(x,z))break
      const floor=g.landmarks?.height?.(x,z)
      if(floor===null||Number.isFinite(floor)&&Math.abs(floor-g.pos.y)>.19)break
      g.pos.x=x;g.pos.z=z
      if(Number.isFinite(floor))g.pos.y=floor
      dodge.moved+=length/steps
    }
    actors[g.persona].position.copy(g.pos)
    if(t===1){dodge=null;g.dodging=false}
  }
  function step(p,yaw,length,steer=false){
    if(length<=0)return false
    const offsets=steer?[0,.55,-.55,1.03,-1.03,1.51,-1.51]:[0]
    for(const offset of offsets){
      const x=p.x-Math.sin(yaw+offset)*length,z=p.z-Math.cos(yaw+offset)*length
      if(!isWalkable(x,z)||parked(x,z))continue
      p.x=x;p.z=z
      // Never let a pursuing pedestrian float above a road after stepping
      // down from the pavement. The two maps have different curb layouts.
      if(g.city)p.y=g.city.surface(x,z,0)?0:.132
      else if(Math.abs(x)<171&&Math.abs(z)<171){
        const lane=n=>Math.abs(n-80*Math.round(n/80))
        p.y=Math.min(lane(x),lane(z))>8?.133:0
      }
      return true
    }
    return false
  }
  function hurt(){
    if(dodge&&dodge.moved>.13&&dodge.phase<.83)return
    const blocked=g.blocking
    g.shake=Math.max(g.shake||0,blocked?.043:.136)
    if(blocked){parry=g.time;g.alert?.('Blocked',.52);return}
    if(g.time-lastDamage<.4||g.knockedOut)return
    const damage=g.perks?.includes('lining')?18:counter.damage
    g.health=Math.max(0,Math.ceil(g.health)-damage)
    lastDamage=g.time;g.hitFlash=1
    player=null;queued=-Infinity;g.combo=0
    if(g.health===0){
      down=g.time;g.knockedOut=true;g.speed=0
      g.clearKeys?.()
      g.banner?.('Knocked out','Recovering  ·  −৳150',1.65)
    }
  }
  function enemy(obj,s,dt,onFoot){
    if(!obj.userData.engaged||!present(obj)||distance(g.pos,obj.position)>46){
      release(obj);return
    }
    const p=obj.position,t=g.time,age=t-s.hit
    const d=distance(g.pos,p),face=toward(p,g.pos)
    if(s.kind==='grapple'){
      obj.rotation.y+=angle(face-obj.rotation.y)*(1-Math.exp(-dt*19))
      const correction=clamp(d-.71,-dt*2.5,dt*2.5)
      step(p,face+(correction<0?Math.PI:0),Math.abs(correction))
      obj.userData.idle(t)
      obj.userData.fight({guard:.84,block:.64,hit:.15+.05*Math.sin(13*t),time:t})
      return
    }
    if(s.kind==='flinch'){
      // An adult who has seen a raised fist pauses and turns. Contact is
      // still retested at the end of the wind-up; the player can miss.
      if(t>=s.until||!onFoot){release(obj);return}
      obj.rotation.y+=angle(face-obj.rotation.y)*(1-Math.exp(-dt*11))
      obj.userData.idle(t)
      obj.userData.fight({guard:.46*ease((t-s.start)*6)})
      return
    }
    if(s.shove>.02){
      const fade=Math.exp(-dt*6)
      step(p,s.yaw,s.shove*(1-fade)/6)
      s.shove*=fade
    }
    if(s.knockdown!=null){
      const elapsed=t-s.knockdown
      obj.userData.idle(t)
      obj.userData.fight({hit:stagger(age),side:s.side,fall:fall(elapsed),rising:elapsed>1.02,force:s.force})
      if(elapsed>1.65){
        s.knockdown=null;s.kind='flee';s.until=t+2.46;s.health=100
        s.attack=null
      }
      return
    }
    if(s.kind==='fight'&&(!onFoot||g.knockedOut||d>5.6||t>s.until)){
      s.kind='flee';s.until=t+2.4
    }
    if(s.kind==='flee'){
      if(t>s.until||d>11){release(obj);return}
      const away=face+Math.PI
      obj.rotation.y+=angle(away-obj.rotation.y)*Math.min(1,dt*12)
      const moving=step(p,away,dt*3.85,true)
      obj.userData.travel(moving?dt*3.85:0,dt,t)
      return
    }
    const hit=stagger(age)
    obj.rotation.y+=angle(face-obj.rotation.y)*Math.min(1,dt*17)
    let distanceMoved=0
    if(d<.68)step(p,face+Math.PI,Math.min(.68-d,dt*4.6),true)
    if(age>.25&&s.attack==null){
      const speed=d>1.012?Math.min(2.7,(d-1.01)*5):d<.78?-1.15:0
      if(step(p,face+(speed<0?Math.PI:0),Math.abs(speed)*dt,true))distanceMoved=dt*speed
      if(d<1.19&&t>=s.next)s.attack={start:t,contact:false}
    }
    obj.userData.travel(distanceMoved,dt,t)
    const pose={guard:ease(age/.32),walk:clamp(Math.abs(distanceMoved)/Math.max(.001,dt*2.8),0,1),hit,side:s.side,time:t}
    if(s.attack){
      const elapsed=t-s.attack.start
      punch(pose,s.attack.start,counter,t)
      pose.lunge=clamp(d-.87,.02,.36)
      if(!s.attack.contact&&elapsed>=counter.contact){
        s.attack.contact=true
        if(d<1.31&&Math.abs(angle(face-obj.rotation.y))<.72)hurt()
      }
      if(elapsed>=counter.duration){s.attack=null;s.next=t+.43}
    }
    obj.userData.fight(pose)
  }
  function update(dt){
    const t=g.time
    updateMoves()
    if(g.traffic?.patrol?.detained){
      ball.reset()
      for(const actor of active.keys())release(actor)
      player=null;queued=-Infinity;guard=cover=0
      g.blocking=g.canHit=g.fighting=false
      g.combo=g.hitFlash=0
      if(g.type==='foot')actors[g.persona].userData.handsUp?.(t)
      return
    }
    if(t>=refresh)findPeople()
    const foot=g.type==='foot'&&!g.onBoat&&!g.onTrain
    const ready=foot&&!g.takeover?.busy&&!g.heist?.busy&&!g.viewfinder&&!g.knockedOut
    g.hitFlash=Math.max(0,g.hitFlash-dt*3.3)
    const injury=clamp(Number(g.ledger?.injury)||0,0,3)
    g.regenCap=100-5*injury
    if(!g.knockedOut&&t-lastDamage>7.4&&g.health<g.regenCap)
      g.health=Math.min(g.regenCap,g.health+dt*6.5)
    if(!foot&&!g.onBoat&&!g.onTrain)driveBy(dt)
    if(!ready){player=null;queued=-Infinity;cover=guard=0;g.combo=0}
    if(player&&t-player.start>=player.move.duration)player=null
    const target=ready?pick(g.yaw,reach,1.91):null
    g.canHit=!!target
    const hands=ready&&!dodge&&!grasp&&!ball.busy
    g.blocking=hands&&g.keys.has('KeyK')&&!player
    if(hands&&!player&&!g.blocking&&t-lastDamage>.207&&(t<queued||g.keys.has('KeyJ'))){
      const index=t-lastMove>.85?0:g.combo%3
      player={start:t,move:moves[index],contact:false,index}
      if(target&&!active.has(target)){
        const reaction=engage(target,'flinch')
        reaction.start=t;reaction.until=t+player.move.contact+.15
      }
      queued=-Infinity;lastMove=t
      aim=target?toward(g.pos,target.position):g.yaw
    }
    if(player&&!player.contact){
      if(target){
        aim=toward(g.pos,target.position)
        player.lunge=clamp(distance(g.pos,target.position)-.87,-.06,.43)
      }
      if(t-player.start>=player.move.contact){
        player.contact=true
        const hit=pick(aim,reach,.9)
        if(hit){
          const damage=player.move.damage
          g.combo=player.index+1
          impact(hit,g.perks?.includes('wraps')?Math.round(damage*1.2):damage)
        }
        else g.combo=0
      }
    }
    if(t-lastMove>.85)g.combo=0
    if(player?.contact&&g.combo)g.canHit=!!pick(g.yaw,reach,1.91)
    for(const [obj,state] of active)enemy(obj,state,dt,ready)
    const hold=ready&&(player||grasp||dodge||g.blocking||t-lastMove<1.68||t-lastDamage<1.8)
    guard+=(Number(!!hold)-guard)*(1-Math.exp(-dt*(hold?33:10)))
    cover+=(Number(g.blocking)-cover)*(1-Math.exp(-dt*23))
    g.fighting=guard>.03||g.knockedOut
    ball.update(dt,available(),crowd)
    if(!foot)return
    if(g.knockedOut&&t-down>1.65){
      if(g.fail)g.fail('Knocked out  ·  −৳150')
      else g.recover?.()
      reset();return
    }
    if(!g.fighting&&!player)return
    const actor=actors[g.persona]
    const pose={guard,walk:clamp(Math.abs(g.speed)/2.35,0,1),hit:stagger(t-lastDamage),
      time:t,block:cover,parry:stagger(t-parry),fall:g.knockedOut?fall(t-down):0,rising:g.knockedOut&&t-down>1.02}
    if(player){
      punch(pose,player.start,player.move,t)
      pose.lunge=player.lunge
      const time=t-player.start
      const blend=ease(time/.12)*(1-ease((time-player.move.duration*.7)/(player.move.duration*.3)))
      actor.rotation.y=g.yaw+angle(aim-g.yaw)*blend
    }
    actor.userData.fight(pose)
    if(grasp){
      actor.rotation.y=toward(g.pos,grasp.obj.position)
      actor.userData.handle?.({kind:'grapple',t:ease((t-grasp.start)/.15)})
    }else if(dodge)actor.userData.handle?.({kind:'dodge',side:dodge.side,t:dodge.phase})
  }
  return {reset,attack,update,confront,release,action,benchNear:()=>available()&&!!nearbySeat(g)}
}
