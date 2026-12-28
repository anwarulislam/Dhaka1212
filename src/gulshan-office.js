// The gate and the card readers of the tower at Gulshan 2. From half past eight
// people come from the bus stop and from the circle, queue at three readers and
// go up; from half past five the same in the other direction, some to the kerb
// for a bus, some to a car. A guard salutes, looks at a pass and raises a boom.
//
// Everybody is a guest of the running place `w` (uttara-life.js): bodies are
// lent for as long as somebody is on the way and given back out of sight.
import * as T from 'three'
import {createCars} from './gulshan-cars.js'
import {free,mingle,pose,walkersOf} from './gulshan-groups.js'
import {office} from './gulshan-plan.js'
import {shape,thing} from './gulshan-props.js'
import {createFlow,createWay} from './street-flow.js'

const {PI,abs,exp,floor,max,min,round}=Math
const suits=[0xe9ecee,0xbfd0dc,0x8fa9c2,0xd9d2c0,0x5f7896,0xb7c4b2,0x3f4b5c,0xcfb9a4]
const saris=[0x2f6b8a,0xa83256,0x7a3f8a,0x2e7d5b,0xc79a3a,0x3b4f8c,0xb57a9a,0x8a2f3a]
const inks=[0xe6e7e4,0x20262c,0x8b9195,0x6d1f24,0x1f3550,0xb9b19c]
const names=['nabil','tania','arif','rumana','shuvo']
export const speed=1.42
// Bags, papers and cards: nobody has all of them, some have none.
export function clerk(i,fast){
  const woman=i%5===1||i%5===3,card=i%7===6?null:i%2?'gbCard':'gbCardRed',more=['gbLaptop','gbBag','gbPhone','gbLaptop',null,fast?null:'gbCup','bagBlue','gbLaptop'][i%8]
  return {who:woman?'woman':i%9===4?'elder':'man',dyes:woman?saris:suits,cap:[card,more].filter(Boolean)}
}
export function createOffice(w){
  const {g,root,crowd,few}=w,folks=[],y=office.level,{readers,boom}=office
  // Those who wait stand along the kerb and look up the road, or at a phone.
  const rests=['gbLookout','gbPhone','gbLookout','phone','gbPhone','talk','gbLookout']
  const kerbside=createWay(office.west,1.15),circle=createWay(office.east,1.05)
  const stops=office.waiting.slice(0,few?4:7).map((at,i)=>{const n=kerbside.near(...at);return {s:n.s,o:n.o,yaw:PI+(i%3-1)*.35,rest:rests[i],time:[34,80],odds:.92,who:m=>m.dir<0}})
  const flows=[createFlow(kerbside,{stops,seed:5,polite:true}),createFlow(circle,{seed:9,polite:true})]
  for(const flow of flows)w.mind?.(flow)
  const front=w.flowOf('front'),mix=mingle(w,[...flows.map((flow,i)=>({flow,people:()=>folks.filter(f=>f.m&&f.way===i).map(f=>f.p)})),...(front?[{flow:front.flow,people:()=>walkersOf(front)}]:[])])
  const lanes=readers.lanes.map((u,i)=>({u,shut:i===readers.shut,list:[],open:0,want:0,busy:null,light:0})),working=lanes.filter(l=>!l.shut)
  // ---- things
  const arm=thing('arm');arm.position.set(boom.at[0],.98,boom.at[1]);root.add(arm)
  const wings=new T.InstancedMesh(shape('wing'),new T.MeshLambertMaterial({vertexColors:true,transparent:true,opacity:.62}),6),lights=new T.InstancedMesh(new T.BoxGeometry(.13,.012,.24),new T.MeshBasicMaterial({color:0xffffff,toneMapped:false}),3)
  wings.name='Gate wings';lights.name='Reader lights';wings.frustumCulled=lights.frustumCulled=false;root.add(wings,lights)
  const m4=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),v=new T.Vector3(),one=new T.Vector3(1,1,1),c=new T.Color()
  for(const [i,l] of lanes.entries()){lights.setMatrixAt(i,m4.makeTranslation(l.u+.62,1.062,readers.at+.55));lights.setColorAt(i,c.setHex(0xc23a2a))}
  function gates(dt){
    let k=0,turned=false
    for(const [i,l] of lanes.entries()){
      const old=l.open;l.open+=(l.want-l.open)*(1-exp(-dt*9));if(abs(l.open-old)>.0005||dt===0)turned=true
      for(const s of [-1,1])wings.setMatrixAt(k++,m4.compose(v.set(l.u+s*.5,.66,readers.at-.1),q.setFromEuler(e.set(0,s>0?PI-l.open*1.45:l.open*1.45,0)),one))
      const light=l.shut?0x6e1f18:l.light>0?0x35d07a:l.light<0?0xff4a2a:0x3f7fa8
      if(light!==l.shown){l.shown=light;lights.setColorAt(i,c.setHex(light));lights.instanceColor.needsUpdate=true}
    }
    if(turned)wings.instanceMatrix.needsUpdate=true
  }
  gates(0)

  // ---- somebody who works here
  let n=floor(w.dice()*50)
  function body(where){
    const i=n++,look=clerk(i,w.today?.ramadan),woman=look.who==='woman',p=w.person({...look,carry:null,gait:i%6===2?'hurry':'walk'},{...where})
    if(!p)return null
    // The one who has been away longest is the next one with a name.
    p.role=names.filter(r=>!folks.some(q=>q.p.role===r)&&(r==='tania'||r==='rumana')===woman).sort((a,b)=>(last[a]||0)-(last[b]||0))[0]||'clerk';last[p.role]=n;p.woman=woman
    p.usual='idle';p.y=y(p.x,p.z)
    return p
  }
  const gone=f=>{const i=folks.indexOf(f);if(i<0)return;for(const l of lanes){const k=l.list.indexOf(f);if(k>=0)l.list.splice(k,1);if(l.busy===f)l.busy=null}if(f.m)flows[f.way].remove(f.m);crowd.remove(f.p);folks.splice(i,1)}
  const later=(f,phase,time=0)=>{f.phase=phase;f.time=time}
  const send=(f,path,face=null)=>{free(f.p);f.p.path=path.map(a=>[...a]);f.p.face=face}
  const pathIn=lane=>[[lane.u,readers.at],[lane.u,.6],...office.lift]
  // On foot along the pavement. `end` hands them over to the readers, or lets
  // them go where nobody sees it.
  function travel(f,way,s,dir){
    f.way=way;later(f,'way')
    const off=()=>{f.m=f.p.goes=null}
    f.m=flows[way].add(f.p,{s,dir,speed:speed*(.9+.22*w.dice()),wide:.25,busy:dir>0,end:m=>{
      if(dir<0){if(w.hidden(f.p.x,f.p.z)||w.off(f.p.x,f.p.z)>30){off();m.done=true;f.over=true;return false}m.s=max(0,m.s);m.wait=1.2;return true}
      const l=shortest();if(!l){m.s=min(flows[way].way.length,m.s);m.wait=.7;return true}
      off();join(f,l);return false
    }})
    f.p.goes=f.m
  }
  const deep=few?3:6
  const shortest=()=>{const l=[...working].sort((a,b)=>a.list.length-b.list.length||abs(a.u)-abs(b.u))[0];return l.list.length<deep?l:null}
  const slotOf=(l,i)=>office.queue(l.u)(i)
  function join(f,l,there){
    f.lane=l;l.list.push(f);f.slot=l.list.length-1;later(f,'queue')
    // Whoever stands can be heard, so names go to those who stand.
    if(f.p.role==='clerk'){
      const {woman}=f.p,r=names.find(r=>(r==='tania'||r==='rumana')===woman&&!folks.some(q=>q!==f&&q.p.role===r&&q.phase!=='way')),old=r&&folks.find(q=>q.p.role===r)
      if(r){if(old)old.p.role='clerk';f.p.role=r}
    }
    if(there){const [a,b]=slotOf(l,f.slot);Object.assign(f.p,{x:a,z:b,yaw:0});f.p.path=null;f.p.face=0}
    else send(f,[[(f.p.x+l.u)/2,min(9.6,f.p.z-.6)],slotOf(l,f.slot)],0)
  }
  // ---- how many, and where they start
  const count=k=>folks.filter(f=>f.kind===k).length
  const spawn=[()=>[0,kerbside.length*.02],()=>[1,circle.length*.02]]
  function comes(fresh){
    if(crowd.size>=w.limit)return
    const way=w.dice()<.58?0:1,flow=flows[way].way
    if(fresh){
      const k=folks.length%10,f={kind:'in'}
      if(k<4){const l=shortest();if(!l)return;const p=body({x:l.u,z:4});if(!p)return;f.p=p;folks.push(f);join(f,l,true);return}
      const s=flow.length*(.12+.84*((folks.length*.618)%1)),q=flow.at(s);if(w.off(q.x,q.z)<2.4)return
      const p=body({x:q.x,z:q.z});if(!p)return
      f.p=p;folks.push(f);travel(f,way,s,1);return
    }
    const [,s]=spawn[way](),q=flow.at(s)
    if(!w.hidden(q.x,q.z))return
    const p=body({x:q.x,z:q.z});if(p){const f={kind:'in',p};folks.push(f);travel(f,way,s,1)}
  }
  function goes(fresh){
    if(crowd.size>=w.limit)return
    const f={kind:'out'},back=[...office.lift].reverse()
    if(fresh&&folks.length%5<4){
      const way=w.dice()<.68?0:1,flow=flows[way]
      if(way===0){const stop=flow.stops[folks.length%flow.stops.length];if(!stop.by&&w.off(...office.waiting[flow.stops.indexOf(stop)])>1.2){const p=body({x:0,z:0});if(!p)return;f.p=p;folks.push(f);travel(f,0,stop.s,-1);f.m.stop=stop;stop.by=f.m;f.m.s=stop.s;f.m.o=stop.o;const at=kerbside.at(stop.s,stop.o);p.x=at.x;p.z=at.z;p.y=y(p.x,p.z);p.yaw=stop.yaw;f.m.wait=12+40*w.dice();f.m.usual='idle';p.rest=stop.rest;return}}
      const s=flow.way.length*(.1+.86*((folks.length*.618)%1)),q=flow.way.at(s);if(w.off(q.x,q.z)<2.4)return
      const p=body({x:q.x,z:q.z});if(!p)return
      f.p=p;folks.push(f);travel(f,way,s,-1);return
    }
    const [a,b]=back[0]
    if(!fresh&&!w.hidden(a,b))return
    const p=body({x:a,z:b});if(!p)return
    f.p=p;f.lane=working[n%working.length];folks.push(f)
    // A few look for a car instead of a bus.
    f.ride=ride.free()&&w.state.cars&&w.dice()<.34
    later(f,'down');send(f,[...back.slice(1),[f.lane.u,.35]],PI)
  }

  // ---- cars that come through the gate
  const cars=createCars(w,{room:few?3:4}),car=cars.drive('gate',office.car,{ink:inks[0],pace:7}),marks={boom:car.mark(office.stopAtBoom),drop:car.mark(office.drop),hold:car.mark([27.1,40.4])}
  const lift={open:0,want:0,time:0}
  const ride={next:3,phase:'away',time:0,seats:office.rides.map(()=>null),free(){return this.seats.some(q=>!q)}}
  function order(phase){ride.phase=phase;ride.time=0}
  function traffic(dt){
    ride.time+=dt;if((ride.next-=dt)<0&&!car.on&&w.state.cars&&(w.state.arriving||ride.seats.some(f=>f?.phase==='ride'))){
      const [a,b]=office.car[0]
      if(w.hidden(a,b)&&car.gap(0,14)){car.car.ink=w.pick(inks);car.start();order('comes')}else ride.next=2
    }
    if(!car.on)return
    if(ride.phase==='comes'){
      if(car.update(dt,marks.boom)){order('gate');salute()}
    }else if(ride.phase==='gate'){
      if(ride.time>1.9)lift.want=1
      if(lift.open>.8)order('in')
    }else if(ride.phase==='in'){
      if(car.s>marks.boom+6)lift.want=0
      if(car.update(dt,marks.drop))order('door')
    }else if(ride.phase==='door'){
      const [x,z]=cars.beside(car.car,-1.32,.15),guest=ride.seats.find(f=>f?.phase==='ride')
      if(w.state.leaving||!w.state.arriving){
        // Somebody gets in. The door shuts behind them.
        if(guest&&!ride.guest){ride.guest=guest;ride.seats[ride.seats.indexOf(guest)]=null;later(guest,'board');send(guest,[[x-.5,z-1],[x,z]],PI)}
        car.car.door=min(1,car.car.door+dt*1.8*(ride.done?-1:1));if(ride.done)car.car.door=max(0,car.car.door-dt*3)
        if(ride.guest?.phase==='board'&&!ride.guest.p.path){gone(ride.guest);ride.guest=null;ride.done=true;w.ring('thud',[x,z],{reach:16,level:.35})}
        if(!guest&&!ride.guest&&!ride.done&&ride.time>4)ride.done=true
        if(ride.done&&car.car.door<=.01&&ride.time>2){ride.done=false;order('out')}
      }else{
        const k=ride.time;car.car.door=k<1?k:k<3?1:max(0,1-(k-3)*1.6)
        if(k>.9&&!ride.done){ride.done=true;const p=crowd.size<w.limit&&body({x,z});if(p){p.yaw=0;const f={kind:'in',p};folks.push(f);later(f,'fromcar');send(f,[[x-.3,z-1.6],[-4,18.4],[-1.6,13.2]])}}
        if(k>3.8){ride.done=false;order('out');w.ring('thud',[x,z],{reach:16,level:.35})}
      }
    }else if(ride.phase==='out'){
      // It waits at the way out until the kerb lane is free.
      const go=car.s>marks.hold+.3||ride.clear
      if(car.update(dt,go?undefined:marks.hold)){if(!go)ride.clear=car.gap(marks.hold+6)||ride.time>50;else{car.stop();ride.clear=false;ride.next=(few?26:15)+16*w.dice();order('away')}}
    }
  }
  const guard=()=>w.folk('boom')
  function salute(){const p=guard();if(p&&crowd.ready){p.yaw=office.guardYaw??.9;crowd.play(p,'gbSalute')}}
  // The player's own car gets the same salute.
  let own=0
  function visitor(dt){
    const driving=g.type&&g.type!=='foot',near=driving&&w.off(boom.at[0]+boom.reach/2,boom.at[1])<11
    if(near&&!own){own=.01;salute()}
    if(own){own+=dt;if(own>1)lift.want=1;if(!near&&own>3){own=0;if(ride.phase!=='gate'&&ride.phase!=='in')lift.want=0}}
  }

  // ---- everybody, one step
  function step(f,dt){
    const {p}=f;f.time+=dt
    if(f.over){gone(f);return}
    if(f.phase==='way')return
    const there=w.walk(p,dt,f.phase==='queue'?1.1:speed)
    p.y+=(y(p.x,p.z)-p.y)*min(1,dt*9)
    const l=f.lane
    if(f.phase==='fromcar'){if(there){const q=shortest();if(q)join(f,q);else pose(p,'gbPhone')}return}
    if(f.phase==='queue'){
      const i=l.list.indexOf(f)
      if(i!==f.slot){f.slot=i;send(f,[slotOf(l,i)],0);f.wait=.8+1.3*w.dice()}
      if(!there)return
      if(i>0&&f.time>1&&!p.settled)pose(p,['idle','gbPhone','idle','listen'][(f.n??=floor(w.dice()*4))])
      if(i===0&&!l.busy&&f.time>.5&&(f.wait=(f.wait||0)-dt)<=0){
        l.busy=f;free(p);crowd.play(p,'gbTap');later(f,'tap');f.fails=f.p.role==='nabil'&&!f.tried||w.dice()<.07
      }
      return
    }
    if(f.phase==='tap'&&f.time>.85){
      if(f.fails&&!f.tried){f.tried=true;l.light=-1;w.ring('beep',[l.u,readers.at],{reach:9,level:.22,pitch:.6});pose(p,'gbSearch');later(f,'search');return}
      l.light=1;l.want=1;w.ring('beep',[l.u,readers.at],{reach:9,level:.2,pitch:1.25})
      if(f.time>1.2){l.list.splice(l.list.indexOf(f),1);send(f,pathIn(l));later(f,'in');f.p.gait='walk'}
    }else if(f.phase==='search'&&f.time>5.4){l.light=0;free(p);crowd.play(p,'gbTap');later(f,'tap')}
    else if(f.phase==='in'){
      if(l.busy===f&&p.z<readers.at-1.7){l.busy=null;l.want=0;l.light=0}
      if(there&&(f.time>9||w.hidden(p.x,p.z)))gone(f)
    }else if(f.phase==='down'){
      if(there&&!l.busy){l.busy=f;p.face=PI;l.light=1;l.want=1;w.ring('beep',[l.u,readers.at],{reach:9,level:.2,pitch:1.25});later(f,'pass')}
    }else if(f.phase==='pass'&&f.time>.5){
      if(!f.sent){
        f.sent=true;const i=f.ride?ride.seats.indexOf(null):-1
        if(i>=0){ride.seats[i]=f;f.seat=i;send(f,[[l.u,3.9],[-.6,8.6],[-3.4,13.6],[-4,18],office.rides[i]],PI);f.to='ride'}
        else{f.goes=w.dice()<.68?0:1;send(f,[[l.u,3.9],[f.goes?-1:.2,9],[f.goes?-1:.2,12.4]]);f.to='way'}
      }
      if(l.busy===f&&p.z>readers.at+1.5){l.busy=null;l.want=0;l.light=0}
      if(there&&l.busy!==f){if(f.to==='ride'){later(f,'ride');pose(p,'gbPhone')}else travel(f,f.goes,flows[f.goes].way.length-.05,-1)}
    }else if(f.phase==='ride'){
      if(f.time>14&&p.usual==='gbPhone')pose(p,'gbLookout')
      // Nobody comes any more: it will be the bus after all.
      if(f.time>95||!w.state.cars&&f.time>8){ride.seats[f.seat]=null;send(f,[[-4,18],[.3,16]]);f.goes=0;f.to='way';f.sent=true;later(f,'pass',1)}
    }
  }
  const last={}
  let tick=1,burst=4
  function clear(){for(const f of [...folks])gone(f);for(const l of lanes){l.list.length=0;l.busy=null;l.want=l.light=0}ride.seats.fill(null);ride.guest=null;ride.done=ride.clear=false;car.stop();order('away');lift.want=lift.open=0}
  const target=()=>{const {coming,going}=w.state,most=few?9:24;return [round(most*coming),round(most*going)]}
  return {folks,lanes,cars,car,ride,lift,flows,
    set(){
      clear();const [a,b]=target()
      for(let i=0;i<a*2&&count('in')<a;i++)comes(true)
      for(let i=0;i<b*2&&count('out')<b;i++)goes(true)
      ride.next=2+5*w.dice()
      if(w.state.cars){car.car.ink=w.pick(inks);const s=car.mark([-35,46.5]),[u,v]=[-35,46.5];if(w.off(u,v)>7&&(a||b)){car.start(s);order('comes')}}
    },
    update(dt){
      if(!crowd.ready)return
      if((tick-=dt)<=0){
        // A bus stops, a light turns green: they come in bunches, and that is why
        // there is a queue at all.
        tick=few?1.4:.7+.5*w.dice();if(--burst<0){burst=5+floor(4*w.dice());tick=6+5*w.dice()}
        const [a,b]=target()
        if(count('in')<a)comes();if(count('out')<b)goes()
        // The rush is over: whoever nobody watches is gone.
        if(!a||!b)for(const f of [...folks])if(!(f.kind==='in'?a:b)&&f.phase==='way'&&w.hidden(f.p.x,f.p.z))gone(f)
      }
      mix.update(dt);for(const f of flows)f.update(dt,w.you)
      for(const f of [...folks]){if(f.m)f.p.y+=(y(f.p.x,f.p.z)-f.p.y)*min(1,dt*9);step(f,dt)}
      gates(dt);traffic(dt);visitor(dt)
      lift.open+=(lift.want-lift.open)*(1-exp(-dt*2.2));arm.rotation.z=lift.open*1.36
      cars.draw()
    },
    folk(role){return folks.find(f=>f.p.role===role&&(f.phase!=='way'||f.m?.wait>0))?.p||null},
    blocked(u,v){
      const f=u-boom.at[0]
      if(lift.open<.5&&abs(v-boom.at[1])<.32&&f>.2&&f<boom.reach)return true
      // The wings stay shut without a card. The wide lane is for visitors.
      for(const l of lanes)if(abs(u-l.u)<.62&&abs(v-readers.at+.1)<.3&&l.open<.5)return true
      return cars.blocked(u,v)
    },
    dispose(){clear();cars.dispose();arm.removeFromParent();for(const m of [wings,lights]){m.removeFromParent();m.material.dispose();m.dispose()}lights.geometry.dispose()}
  }
}
