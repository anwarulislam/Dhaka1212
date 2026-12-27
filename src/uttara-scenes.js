// What happens in Uttara besides walking: the vegetable van that goes from
// gate to gate, a laughter club in step, cricket, children on bicycles,
// badminton under two bulbs, a cat, doves; shutters, plastic over the goods and
// a man with jhalmuri at Rajlaxmi. Each scene gets the running place `w` from
// uttara-life.js and returns optional hooks: set (after a jump in time),
// update, folk (who plays a role), blocked, prompt, interact, dispose.
//
// People come and go with the `stands` of uttara-places.js; a scene only moves
// what they play with. Positions are those of the plan.
import * as T from 'three'
import {createWay,yawOf} from './street-flow.js'
import {bridge,bridgeHeight,bridgeSolid,bridgeWheels} from './uttara-bridge.js'
import {beats} from './uttara-craft.js'
import {ball as ballLines,jhalmuri} from './uttara-lines.js'
import {home,market,park,sector} from './uttara-plan.js'
import {shape,thing} from './uttara-props.js'
import {plainPaint} from './old-lane-craft.js'
import {createVehicle} from './vehicles.js'

const {PI,abs,atan2,cos,exp,floor,hypot,max,min,sin}=Math,TAU=PI*2
const taka=n=>'৳'+n,mix=(a,b,t)=>a+(b-a)*t
const treat=(g,{price,heal=0,sprint=0})=>{
  g.cash-=price;g.eatAt=g.time;g.health=min(100,(g.health??100)+heal);g.energyUntil=max(g.energyUntil||0,g.time+sprint)
  const book=g.ledger?.living;if(book)book.treats=(book.treats||0)+1
  g.saveWallet?.()
}
export {taka,treat}

// ---- the vegetable van -----------------------------------------------------
// Where it is follows from the clock alone, so it is in the right place after
// any jump. Only somebody who stands in its way makes it late.
const pace=.62,opened=465
export function vanPlan(way,stops){
  const marks=stops.map((q,i)=>({i,s:way.near(...q.at).s,wait:q.time})).sort((a,b)=>a.s-b.s),legs=[]
  let s=0,t=0
  const go=(to,dir)=>{const d=abs(to-s);legs.push({t,time:d/pace,from:s,to,dir});t+=d/pace;s=to},rest=(q,dir)=>{legs.push({t,time:q.wait,from:s,to:s,dir,stop:q.i});t+=q.wait}
  for(const q of marks){go(q.s,1);rest(q,1)}
  go(way.length,1);rest({i:-1,wait:7},1)
  for(const q of [...marks].reverse()){go(q.s,-1);rest(q,-1)}
  go(0,-1);rest({i:-1,wait:7},-1)
  return {period:t,at(time,out={}){
    const x=((time%t)+t)%t,l=legs.find(l=>x<l.t+l.time)||legs.at(-1),k=l.time?(x-l.t)/l.time:1
    return Object.assign(out,{s:mix(l.from,l.to,k),dir:l.dir,stop:l.stop??-2,since:x-l.t,left:l.t+l.time-x})
  }}
}
export function createVan(w){
  const {g,root,crowd}=w,way=createWay(sector.van.line,1),plan=vanPlan(way,sector.van.stops),mesh=thing('van',{shadow:!w.few}),block=w.stranger(w.flowOf('street').flow,.62,1.2)
  mesh.visible=false;root.add(mesh)
  const creak=w.hum('cart',[0,50],{reach:15,level:.4,pitch:1.15,on:false,y:.4}),now={},at={}
  let seller=null,late=0,turn=0,u=0,v=0,on=false
  const guests=[]
  const place=(x,z)=>[u+cos(turn)*x+sin(turn)*z,v-sin(turn)*x+cos(turn)*z]
  const local=(a,b)=>[(a-u)*cos(turn)-(b-v)*sin(turn),(a-u)*sin(turn)+(b-v)*cos(turn)]
  const angle=dir=>atan2(-(at.dz)*dir,at.dx*dir)
  function follow(){
    plan.at((g.clock.minute-opened)*2-late,now);way.at(now.s,0,at)
    // Heading of the street here, from the yaw of the way.
    at.dx=-sin(at.yaw);at.dz=-cos(at.yaw);u=at.x;v=at.z
  }
  function leave(){
    if(seller){crowd.remove(seller);seller=null}
    for(const q of guests.splice(0))crowd.remove(q.p)
    mesh.visible=on=false;block(1e4,1e4);if(creak)creak.on=false
  }
  function come(){
    on=true;follow();turn=angle(now.dir)
    seller=w.person({who:'work',dye:0x6f7a4e,rest:'sell',gait:'pull',carry:null,seed:301},{x:0,z:0});if(seller)seller.role='seller'
    mesh.visible=true
  }
  const {door,wait}=sector.van.stops[0]
  function serve(dt){
    // Two women come down while it stands at their gate.
    const here=now.stop===0
    if(here&&!guests.length&&now.since>2&&now.left>18&&crowd.size+2<=w.limit)for(const [i,role] of ['help','help2'].entries()){
      const p=w.person({who:'woman',dye:i?0x2e7d5b:0x8a5a2f,hold:['wicker'],odds:1-i,seed:311+i*4},{x:door[0][0]+i*.7,z:door[0][1]-i})
      if(!p)continue
      p.role=role
      // Whoever turns up in the middle of it finds them at the cart already.
      if(now.since>9&&(w.fresh||w.hidden(...wait[i])&&w.hidden(...door[0]))){[p.x,p.z]=wait[i];p.y=w.ground(p.x,p.z);p.yaw=PI;p.rest=i?'listen':'browse';guests.push({p,role,i,there:true})}
      else{p.path=[...door.slice(1),wait[i]].map(q=>[...q]);p.face=PI;p.wait=i*2.4;guests.push({p,role,i,there:false})}
    }
    for(let k=guests.length;k--;){
      const q=guests[k],{p}=q
      if(!q.home&&(!here||now.left<3+q.i*2)){q.home=true;q.there=false;p.rest='idle';p.path=[...door].reverse().map(d=>[...d]);p.face=null}
      if(q.there)continue
      if((p.wait=(p.wait||0)-dt)>0)continue
      const done=w.walk(p,dt,1.15);p.y+=(w.ground(p.x,p.z,p.y)-p.y)*min(1,dt*8)
      if(!done)continue
      if(q.home){crowd.remove(p);guests.splice(k,1)}else{q.there=true;p.yaw=PI;p.rest=q.i?'listen':'browse'}
    }
  }
  return {mesh,plan,now,get late(){return late},
    set(){late=0;leave();if(w.state.van){come();if(seller)serve(0)}},
    update(dt){
      if(!crowd.ready)return
      if(w.state.van!==on&&(!on||w.hidden(u,v))){if(w.state.van){follow();if(w.hidden(u,v)||w.fresh)come()}else leave()}
      if(!on||!seller)return
      // Somebody stands in front: it waits, and the bell on the handle rings.
      follow();const [a,b]=local(w.you[0],w.you[1]),stuck=now.stop===-2&&a>.2&&a<2.1&&abs(b)<.85&&!g.seat
      if(stuck){late+=dt;follow()}
      const goal=angle(now.dir),d=atan2(sin(goal-turn),cos(goal-turn));turn+=d*min(1,dt*1.6)
      mesh.position.set(u,w.ground(u,v),v);mesh.rotation.y=turn;block(u,v)
      const moving=now.stop===-2&&!stuck,[x,z]=place(-1.42,0);seller.x=x;seller.z=z;seller.y=w.ground(x,z)
      seller.yaw=moving?yawOf(cos(turn),-sin(turn)):.25;seller.gait='pull';if(!seller.talks)seller.rest='sell'
      if(creak){creak.on=moving;const p=w.world(u,v);creak.x=p.x;creak.z=p.z}
      serve(dt)
    },
    folk(role){if(role==='seller')return seller;return guests.find(q=>q.role===role&&q.there)?.p||null},
    blocked(a,b){const x=a-u,z=b-v,c=cos(turn),s=sin(turn);return on&&abs(x*c-z*s)<1.25&&abs(x*s+z*c)<.78},
    dispose(){leave();creak?.end();mesh.removeFromParent()}
  }
}

// ---- in step ---------------------------------------------------------------
// ---- the foot overbridge -------------------------------------------------------
// Nothing moves here. It only says how high one stands and where a railing is.
export function createBridge(w){
  const {g,you}=w,above=()=>g.pos.y>bridge.deck-1.3&&bridgeHeight(you[0],you[1],g.pos.y)===bridge.deck
  return {floor:bridgeHeight,blocked:(u,v)=>bridgeSolid(u,v,g.pos.y),wheels:bridgeWheels,
    // Up there the camera may hang over the road.
    sees:()=>above()||undefined,get above(){return above()}}
}

export function createClub(w){
  let t=0
  return {update(dt){
    t+=dt/6
    for(const d of w.groups)if(d.on&&d.folk[0]?.role==='leader')for(const [i,p] of d.folk.entries())if(p.settled&&p.clip==='laugh')p.at=((t-.006*i)%1+1)%1
  }}
}

// ---- cricket ---------------------------------------------------------------
// Bowl, hit, field, throw. Now and then the ball comes to you.
export function createCricket(w,{bat,bowl,stumps,players,asks=false}){
  const {g,root,crowd,dice}=w,ball=thing('ball'),sticks=stumps&&thing('stumps')
  ball.visible=false;root.add(ball)
  if(sticks){sticks.position.set(stumps[0],0,stumps[1]);sticks.visible=false;root.add(sticks)}
  const who=role=>role&&w.folk(role),spot=p=>[p.x,p.z],hand=p=>[p.x,1.25*p.size,p.z],pose=(p,clip)=>{if(p&&!p.talks)crowd.play(p,clip)}
  // One arc, or several that get smaller, from a to b.
  let fly=null,then=null,hold=null,phase='rest',left=2,man=null,swing=0,asked=-60,time=0,waited=0,said=0
  const lay=(x,y,z)=>ball.position.set(x,y,z)
  const send=(a,b,time,{apex=.6,hops=1,low=.035}={},done)=>{fly={a,b,time,t:0,apex,hops,low};then=done;ball.visible=true}
  function move(dt){
    const f=fly;f.t+=dt;const k=min(1,f.t/f.time),{a,b}=f
    let y
    if(f.hops<2)y=mix(a[1],b[1],k)+4*f.apex*k*(1-k)
    else{
      // Every hop is a third lower than the last one.
      const q=k*f.hops,i=min(f.hops-1,floor(q)),e=q-i,h=f.apex*.42**i
      y=i?f.low+4*h*e*(1-e)+(i===f.hops-1?e*(b[1]-f.low):0):mix(a[1],f.low,e)+4*h*e*(1-e)
    }
    // It rolls out slowly at the end.
    const s=f.hops>1?1-(1-k)**1.5:k
    lay(mix(a[0],b[0],s),y,mix(a[2],b[2],s));ball.rotation.x+=dt*14
    if(k>=1){fly=null;const next=then;then=null;next?.()}
  }
  const rest=(t=2.5+2.5*dice())=>{phase='rest';left=t;ball.visible=false;man=null}
  function start(){
    const bowler=who(players.bowler),batter=who(players.batter)
    if(!bowler||!batter)return rest(1)
    phase='bowl';bowler.yaw=yawOf(bat[0]-bowl[0],bat[1]-bowl[1]);pose(bowler,'bowl');left=beats.release*1.5
  }
  function release(){
    const bowler=who(players.bowler),batter=who(players.batter);if(!bowler||!batter)return rest()
    phase='ball';const d=hypot(bat[0]-bowl[0],bat[1]-bowl[1]),T=d/11.5
    const k=w.off(...bat),free=asks&&k>3&&k<30&&!g.seat&&g.type==='foot'&&time-asked>48&&time>12&&g.pos.y<1&&abs(w.you[0])<22&&abs(w.you[1])<47
    const miss=dice()<.16,gift=free&&dice()<.5
    const struck=!miss||gift
    const a=[bowler.x,1.62*bowler.size,bowler.z],b=[bat[0]+.02,.56,bat[1]]
    send(a,b,T,{apex:.16,hops:2,low:.04},()=>{
      if(struck)return strike(gift)
      const keeper=who(players.keeper)
      if(!keeper)return rest()
      send(b,[keeper.x,.42,keeper.z],.32,{apex:.03},()=>back(keeper))
    })
    // The bat is on its way before the ball is there.
    if(struck)swing=max(.001,T-beats.hit)
  }
  function strike(gift){
    w.ring('thud',bat,{reach:26,level:.55,pitch:1.7,y:.7})
    const from=[bat[0],.6,bat[1]]
    if(gift)return stray(from)
    const list=players.field.map(who).filter(Boolean),p=list[floor(dice()*list.length)]
    if(!p)return rest()
    const d=hypot(p.x-bat[0],p.z-bat[1]),high=dice()<.45
    man=p;send(from,high?hand(p):[p.x,.25,p.z],high?1.35+d*.04:.55+d*.1,high?{apex:2.2+d*.16}:{apex:.5,hops:3},()=>{if(high&&dice()<.6)for(const q of [who(players.bowler),who(players.keeper)])pose(q,'cheer');back(p)})
  }
  // From whoever has it to the bowler.
  function back(p){
    const bowler=who(players.bowler);if(!bowler||!p)return rest()
    phase='back';ball.visible=false;p.yaw=yawOf(bowler.x-p.x,bowler.z-p.z);pose(p,'throw');left=.7;man=p
    then=null;hold={p,left:.35+beats.throw*1.2,go(){const d=hypot(p.x-bowler.x,p.z-bowler.z);send([p.x,1.55*p.size,p.z],hand(bowler),.5+d/14,{apex:.35+d*.035},()=>rest())}}
  }
  function stray(from){
    // To a place a step in front of you, where nothing stands in the way.
    const [a,b]=w.you,d=hypot(bat[0]-a,bat[1]-b)||1,to=[a+(bat[0]-a)/d*1.5,.035,b+(bat[1]-b)/d*1.5];asked=time;waited=0
    send(from,to,1.1+d*.13,{apex:.8+d*.03,hops:4},()=>{phase='yours';const p=who(players.keeper)||who(players.batter);if(p){p.yaw=yawOf(a-p.x,b-p.z);p.rest='beckon';w.tell(ballLines.please,spot(p),36,{now:true})}})
  }
  function calm(){const p=who(players.keeper)||who(players.batter);if(p&&p.rest==='beckon'){p.rest=p.usual||'idle';p.yaw=p.spot?.yaw??p.yaw}}
  function fetch(){
    // Nobody helped: the nearest of them comes for it.
    calm();const list=players.field.map(who).filter(Boolean).sort((a,b)=>hypot(a.x-ball.position.x,a.z-ball.position.z)-hypot(b.x-ball.position.x,b.z-ball.position.z)),p=list[0]
    if(!p)return rest()
    phase='fetch';man=p;p.path=[[ball.position.x,ball.position.z]];p.face=null
  }
  const seen=()=>w.folk(players.bowler)&&w.folk(players.batter)
  return {ball,get phase(){return phase},get waiting(){return phase==='yours'},
    set(){fly=then=hold=man=null;swing=0;phase='rest';left=1.5;ball.visible=false},
    // For tests and pictures: the next stroke goes to you.
    lose(){asked=-60;fly=then=hold=null;stray([bat[0],.6,bat[1]]);phase='ball'},
    update(dt){
      time+=dt;const on=!!seen();if(sticks)sticks.visible=on
      if(!on){if(phase!=='rest'||ball.visible){fly=then=hold=null;rest(2)}return}
      if(fly)move(dt)
      if(hold&&(hold.left-=dt)<=0){const h=hold;hold=null;h.go()}
      if(swing>0&&(swing-=dt)<=0)pose(who(players.batter),'hit')
      if(phase==='rest'){if((left-=dt)<=0&&w.near<30)start()}
      else if(phase==='bowl'){if((left-=dt)<=0)release()}
      else if(phase==='yours'){if((waited+=dt)>22||w.off(ball.position.x,ball.position.z)>14)fetch()}
      else if(phase==='fetch'){
        const p=man;if(!p||!crowd.people.includes(p))return rest()
        if(w.walk(p,dt,3)){
          if(ball.visible){ball.visible=false;p.path=[[...p.spot.at]];p.face=p.spot.yaw}else back(p)
        }
      }
    },
    prompt(){if(phase==='yours'&&!g.seat&&w.off(ball.position.x,ball.position.z)<1.9)return ['E','Throw the ball back']},
    interact(){
      const bowler=who(players.bowler);if(!bowler)return rest()
      calm();const [a,b]=w.you,d=hypot(a-bowler.x,b-bowler.z);phase='back';g.yaw=w.site.yaw+yawOf(bowler.x-a,bowler.z-b)
      send([a,1.5,b],hand(bowler),.6+d/15,{apex:.6+d*.05},()=>{
        for(const r of [players.bowler,players.keeper,players.batter])pose(who(r),'cheer')
        const line=ballLines.thanks[said++%2];w.tell(line,spot(who(line.role)||bowler),36,{now:true});rest(4)
      })
      w.ring('thud',w.you,{reach:12,level:.3,pitch:1.4})
    },
    dispose(){ball.removeFromParent();sticks?.removeFromParent()}
  }
}

// ---- two children on bicycles ----------------------------------------------
export function createCyclists(w){
  const {g,root,crowd}=w,f=w.flowOf('loop'),list=[],looks=w.few?[[0xc8412f,'boy']]:[[0xc8412f,'boy'],[0x2f6fa8,'girl']]
  function off(){for(const c of list.splice(0)){f.flow.remove(c.m);crowd.remove(c.p);c.node.removeFromParent()}}
  function start(){
    for(const [i,[color,who]] of looks.entries()){
      const s=f.way.length*(.3+i*.12),q=f.way.at(s,.5)
      if(!w.fresh&&!w.hidden(q.x,q.z))return
      const p=w.person({who,rest:'pedal',gait:'pedal',scale:.8,carry:null,cap:null,seed:331+i*7},{x:q.x,z:q.z})
      if(!p)return
      p.role='cyclist';const node=createVehicle('cycle',color,true),body={x:q.x,z:q.z,yaw:q.yaw};node.scale.setScalar(.8);root.add(node)
      list.push({p,node,body,color,v:0,m:f.flow.add(body,{s,o:.5,dir:1,speed:2.5-i*.2,wide:.3,long:.75,busy:true,role:'cyclist'})})
    }
  }
  return {list,
    set(){off();if(w.state.cycling)start()},
    update(dt){
      if(!crowd.ready)return
      if(w.state.cycling&&!list.length)start();else if(!w.state.cycling&&list.length&&list.every(c=>w.hidden(c.p.x,c.p.z)))off()
      for(const c of list){
        const {p,node,body,m}=c;c.v+=((m.v||0)-c.v)*min(1,dt*6)
        p.x=body.x;p.z=body.z;p.yaw=body.yaw;p.y=0;p.rate=max(.05,c.v/2.1)
        node.position.set(body.x,0,body.z);node.rotation.y=body.yaw;node.userData.animate?.(c.v,g.time,false)
      }
    },
    dispose:off
  }
}

// ---- badminton under two bulbs, only in the cold months --------------------
export function createBadminton(w){
  const {root}=w,bird=thing('shuttle',{shadow:false});bird.visible=false;root.add(bird)
  let chunk=null,shown=null,t=0,high=[2.6,3.1]
  const up=[0,0,0],a=[0,0,0],b=[0,0,0]
  return {bird,
    update(dt){
      const on=!!w.state.net,c=w.site.chunk
      // The net and the two lamps are part of the place, and gone in summer.
      if(c&&(c!==chunk||shown!==on)){chunk=c;shown=on;c.move?.('net',0,on?0:-6,0)}
      const p=w.folk('racket1'),q=w.folk('racket2')
      if(!p||!q||p.talks||q.talks){bird.visible=false;return}
      t=(t+dt/2.4)%1;p.at=t;q.at=(t+.5)%1
      // Struck at `smash` of the clip by one, half a round later by the other.
      const k=((t-beats.smash)%1+1)%1,first=k<.5,e=first?k*2:k*2-1,from=first?p:q,to=first?q:p,h=high[+first]
      if(e<.02)high[+first]=2.2+1.4*w.dice()
      const reach=(m,out)=>{out[0]=m.x-sin(m.yaw)*.45;out[1]=2.02*m.size;out[2]=m.z-cos(m.yaw)*.45;return out}
      reach(from,a);reach(to,b);bird.visible=true
      // Fast away, slow down again: a shuttlecock is no ball.
      const s=1-(1-e)**1.55;up[0]=mix(a[0],b[0],s);up[1]=mix(a[1],b[1],e)+4*(h-1)*e*(1-e)*.8;up[2]=mix(a[2],b[2],s);bird.position.set(...up);bird.rotation.z=(first?-1:1)*(PI/2+(e-.5)*1.6)
      if(e<dt/1.2)w.ring('thud',[a[0],a[2]],{reach:13,level:.16,pitch:2.7,y:2})
    },
    dispose(){bird.removeFromParent();w.site.chunk?.move?.('net',0,0,0)}
  }
}

// ---- a cat that owns the gate -----------------------------------------------
export function createCat(w){
  const {g,root}=w,node=new T.Group(),body=thing('cat',{shadow:!w.few}),head=thing('catHead',{shadow:!w.few}),tail=thing('catTail',{shadow:false})
  node.name='Cat';head.position.set(0,.15,-.2);tail.position.set(.05,.02,.2);node.add(body,head,tail);root.add(node)
  let t=0,flick=3,where=null,petted=-99
  // Dry in the sun by day, next to the guard at night and in the rain.
  const wanted=()=>g.clock.rain||w.state.quiet?[...home(2.55,16.45),2.2]:[...park.cat,.7]
  function sit(){const [u,v,yaw]=where=wanted();node.position.set(u,w.ground(u,v),v);node.rotation.y=yaw}
  return {node,set:sit,
    update(dt){
      if(!where)sit()
      t+=dt;const next=wanted();if(next[0]!==where[0]&&w.hidden(where[0],where[1])&&w.hidden(next[0],next[1]))sit()
      const [u,v,yaw]=where,d=w.off(u,v),turn=d<6?max(-1.2,min(1.2,atan2(sin(yawOf(w.you[0]-u,w.you[1]-v)-yaw),cos(yawOf(w.you[0]-u,w.you[1]-v)-yaw)))):.5*sin(t*.23)
      head.rotation.y+=(turn-head.rotation.y)*min(1,dt*3);head.rotation.x=d<2.2?.22:-.05+.05*sin(t*.7)
      if((flick-=dt)<-.7)flick=3+5*w.dice()
      tail.rotation.y=.12*sin(t*1.1)+(flick<0?.7*sin(-flick/.7*PI):0);body.scale.y=1+.02*sin(t*1.9)
    },
    prompt(){if(where&&!g.seat&&time()-petted>25&&w.off(where[0],where[1])<1.15)return ['E','Stroke the cat']},
    interact(){petted=time();flick=0;g.health=min(100,(g.health??100)+2);g.alert?.('The cat allows it. For now.')},
    dispose(){node.removeFromParent()}
  }
  function time(){return g.time||0}
}

// ---- doves on the lawn ------------------------------------------------------
export function createDoves(w){
  const {g,root}=w,n=w.few?4:9,paint=plainPaint(),bodies=new T.InstancedMesh(shape('dove'),paint,n),wings=new T.InstancedMesh(shape('wing'),paint,n*2)
  bodies.name='Doves';bodies.castShadow=!w.few;bodies.frustumCulled=wings.frustumCulled=false;root.add(bodies,wings)
  const lawns=[[-4.5,34.5],[9.5,17],[-11,16],[7,-13.5],[12,38]],m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),at=new T.Vector3(),size=new T.Vector3()
  let flock=0,air=0,t=0,from=null,to=null
  const birds=Array.from({length:n},(_,i)=>({dx:2.3*sin(i*2.4)*Math.sqrt((i+1)/n),dz:1.9*cos(i*2.4)*Math.sqrt((i+1)/n),yaw:i*1.9,peck:w.dice()*6,hop:0,late:.5*w.dice()}))
  const show=()=>!w.g.clock.rain&&(w.g.clock.dark||0)<.45
  return {bodies,get flying(){return air>0},
    update(dt){
      const on=show();bodies.visible=wings.visible=on;if(!on)return
      t+=dt;const here=lawns[flock],d=w.off(...here)
      if(!air&&(d<4.6||w.folk('jogger')&&hypot(w.folk('jogger').x-here[0],w.folk('jogger').z-here[1])<2.5)){
        // Up, and down again on the lawn that is farthest from you.
        from=here;flock=lawns.map((l,i)=>[i===flock?-1:w.off(...l),i]).sort((a,b)=>b[0]-a[0])[0][1];to=lawns[flock];air=.001
        w.ring('shutter',here,{reach:12,level:.12,pitch:2.6,y:1})
      }
      if(air){air+=dt;if(air>6.2)air=0}
      let k=0
      for(const [i,b] of birds.entries()){
        let x,y,z,yaw,pitch=0,flap=0
        const s=air?min(1,max(0,(air-b.late)/5)):0
        if(air&&s<1){
          const u=s*s*(3-2*s),side=sin(s*PI)*(5+b.dx);x=mix(from[0],to[0],u)+b.dx+side*.6;z=mix(from[1],to[1],u)+b.dz+side*.5;y=sin(s*PI)*(6+b.dz*.6)
          yaw=yawOf(to[0]-from[0],to[1]-from[1])+.35*sin(s*TAU+i);pitch=s<.5?.3:-.2;flap=.9*sin(t*26+i)
        }else{
          const c=(air?to:lawns[flock]);b.peck-=dt;if(b.peck<-.9){b.peck=1+4*w.dice();b.yaw+=(w.dice()-.5)*1.6;b.dx=max(-2.6,min(2.6,b.dx-sin(b.yaw)*.22));b.dz=max(-2.2,min(2.2,b.dz-cos(b.yaw)*.22))}
          x=c[0]+b.dx;z=c[1]+b.dz;y=.0;yaw=b.yaw;pitch=b.peck<0?-.75*abs(sin(b.peck/.9*PI*2)):0;flap=null
        }
        m.compose(at.set(x,y,z),q.setFromEuler(e.set(pitch,yaw,0,'YXZ')),size.set(1,1,1));bodies.setMatrixAt(i,m)
        for(const s of [0,1]){
          wings.setMatrixAt(k++,flipped.multiplyMatrices(m,wingAt(flap===null?-1.35:flap,s)))
        }
      }
      bodies.instanceMatrix.needsUpdate=wings.instanceMatrix.needsUpdate=true
    },
    dispose(){bodies.removeFromParent();wings.removeFromParent();bodies.dispose();wings.dispose()}
  }
}
// A wing at its shoulder, folded down along the body or beating.
const joint=new T.Matrix4(),flipped=new T.Matrix4(),bend=new T.Matrix4(),mirror=new T.Matrix4().makeScale(-1,1,1)
function wingAt(angle,side){joint.makeTranslation(.03,.13,.02).multiply(bend.makeRotationZ(angle));return side?joint.premultiply(mirror):joint}

// ---- shutters ----------------------------------------------------------------
export function createShutters(w){
  const {g,root}=w,{shops,behind,front,back,first}=market,slots=[
    ...shops.map((s,i)=>({x:s.x,z:front+.03,y:.1,w:s.w-.3,yaw:0,i})),...shops.map((s,i)=>({x:s.x,z:front+.03,y:first+.1,w:s.w-.3,yaw:0,i:i+13})),...behind.map((s,i)=>({x:s.x,z:back-.03,y:.1,w:s.w-.3,yaw:PI,i:i+26}))]
  const mesh=new T.InstancedMesh(shape('shutter'),plainPaint(),slots.length),m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),at=new T.Vector3(),size=new T.Vector3()
  mesh.name='Shutters';mesh.frustumCulled=false;mesh.receiveShadow=true;root.add(mesh)
  let last=null,wait=0,dirty=true
  for(const s of slots){s.k=1;s.to=1;s.late=0}
  // Two or three are to let and never open.
  const wants=s=>w.state.open&&s.i%11!==7?0:1
  function lay(){
    let n=0
    for(const s of slots){const h=2.36*s.k;if(h<.05)continue;mesh.setMatrixAt(n++,m.compose(at.set(s.x,s.y+2.36-h,s.z),q.setFromEuler(e.set(0,s.yaw,0)),size.set(s.w,h,1)))}
    mesh.count=n;mesh.instanceMatrix.needsUpdate=true
  }
  function set(){for(const s of slots){s.k=s.to=wants(s);s.late=0}last=w.state.open;lay()}
  set()
  return {slots,mesh,set,
    // How many shops are open behind the front.
    get open(){return slots.filter(s=>s.k<.5).length},
    update(dt){
      if(last!==w.state.open){last=w.state.open;for(const s of slots){const to=wants(s);if(to!==s.to){s.to=to;s.late=26*w.dice()}}wait=1}
      if(!wait)return
      let busy=false;dirty=false
      for(const s of slots){
        if(s.k===s.to)continue
        busy=true;if((s.late-=dt)>0)continue
        if(!s.rung){s.rung=true;w.ring('shutter',[s.x,s.z],{reach:20,level:.5,pitch:.9+.2*w.dice(),y:1.4})}
        s.k=s.to>s.k?min(s.to,s.k+dt*.62):max(s.to,s.k-dt*.62);dirty=true;if(s.k===s.to)s.rung=false
      }
      if(dirty)lay()
      if(!busy)wait=0
    },
    dispose(){mesh.removeFromParent();mesh.dispose()}
  }
}

// ---- plastic over the carts in the rain --------------------------------------
export function createCovers(w){
  const {g,root}=w,{vans,vanV,yard,yardV}=market,spots=[...vans.map(([u])=>[u,vanV,PI]),...yard.map(([u])=>[u,yardV,0])],mesh=new T.InstancedMesh(shape('plastic'),plainPaint(),spots.length),m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),at=new T.Vector3(),size=new T.Vector3()
  mesh.name='Plastic over the carts';mesh.frustumCulled=false;mesh.count=0;mesh.visible=false;root.add(mesh)
  let k=0
  function lay(){mesh.visible=k>.02;mesh.count=mesh.visible?spots.length:0;if(!mesh.visible)return;for(const [i,[u,v,yaw]] of spots.entries())mesh.setMatrixAt(i,m.compose(at.set(u,0,v-(1-k)*.6*cos(yaw)),q.setFromEuler(e.set(0,yaw,0)),size.set(.98,1,max(.05,k)*.92)));mesh.instanceMatrix.needsUpdate=true}
  // Outside business hours the goods are covered too: they stay on the carts.
  const wanted=()=>g.clock.rain||!w.state.vans?1:0
  return {mesh,get on(){return k},set(){k=wanted();lay()},update(dt){const to=wanted();if(k===to)return;k=to>k?min(1,k+dt*.8):max(0,k-dt*.6);lay()},dispose(){mesh.removeFromParent();mesh.dispose()}}
}

// ---- jhalmuri: puffed rice, mustard oil, onion, chilli -----------------------
export const cone={price:20,heal:12,sprint:30}
export function createMuri(w){
  const {g,root}=w,[u,v]=market.muri,mesh=thing('muri',{shadow:!w.few});mesh.position.set(u,0,v);mesh.visible=false;root.add(mesh)
  let wait=0,man=null
  return {mesh,get open(){return !!man},
    update(dt){man=w.folk('muri');mesh.visible=!!man;wait-=dt},
    blocked:(x,z)=>mesh.visible&&hypot(x-u,z-v)<.52,
    prompt(){if(man&&wait<=0&&!g.seat&&w.off(u,v-.55)<1.5)return ['E','Jhalmuri · '+taka(cone.price)]},
    interact(){
      if(g.cash<cone.price){w.tell(jhalmuri.poor,[u,v],12,{now:true});wait=3;return}
      treat(g,cone);wait=8;man.rest='sell';w.ring('clink',[u,v],{reach:9,level:.4,y:1});w.tell(jhalmuri.ask[floor(w.dice()*2)],[u,v],12,{now:true});g.alert?.('A paper cone of jhalmuri  ·  '+taka(cone.price))
    },
    dispose(){mesh.removeFromParent()}
  }
}
