// Half past twelve in front of a small school on Road 45. Parents and
// grandparents wait in the shade with water bottles, the gate lets the children
// out a few at a time, and a man with a paddle and a whistle holds them at a
// line until all of them are there. Then everybody finds somebody. All of it
// stays on the plot of the school and on the pavement: the cars stand in its
// yard and not on the road, nobody here needs the carriageway.
import {createCars} from './gulshan-cars.js'
import {createFlow,createParty,createWay} from './street-flow.js'
import {aside,free,pose} from './gulshan-groups.js'
import {school} from './gulshan-plan.js'
import {thing} from './gulshan-props.js'

const {PI,abs,floor,min,round}=Math
const saris=[0x2f6b8a,0xa83256,0x7a3f8a,0x2e7d5b,0xc79a3a,0x3b4f8c,0xb57a9a,0x5c7a3a]
const bottles=['gbBottle','gbBottlePink','gbBottle',null,'gbBottlePink','jute','gbBottle','shopping']
const who=[['mother','woman'],['grandpa','elder'],['mother2','woman'],['aunt','woman'],['father','man'],['nani','woman'],['uncle','elder'],['help','woman'],['driver','man']]
export function createSchool(w){
  const {g,root,crowd,few}=w,elders=[],kids=[],pairs=[],{waiting,line,guard}=school
  const cars=createCars(w,{room:4}),yard=school.cars.map(([x,z,ink],i)=>cars.add({x,z,ink,yaw:PI,shown:false,type:i===2?'micro':'sedan'}))
  const shaws=school.rickshaws.slice(0,few?1:2).map(([u,v,yaw],i)=>{const m=thing('rickshaw',{shadow:!few});m.position.set(u,0,v);m.rotation.y=yaw+(i?.12:-.08);m.visible=false;root.add(m);return m})
  // Pairs go home along the pavement and keep out of the way of others there.
  const shared=w.flowOf('pavement'),way=shared?.way||createWay(school.pavement,.95),flow=shared?.flow||createFlow(way,{seed:21,polite:true})
  if(!shared)w.mind?.(flow)
  let wave=null,next=3,n=floor(w.dice()*40),shown=false,whistle=0
  const outside=()=>w.you[1]>3.7
  const unseen=(u,v)=>w.hidden(u,v)||outside()&&abs(u)>5&&v<2.6              // the wall is higher than a child
  const y=(p,dt)=>{p.y+=(w.ground(p.x,p.z,p.y)-p.y)*min(1,dt*8)}
  const drop=(list,f)=>{const i=list.indexOf(f);if(i>=0)list.splice(i,1);crowd.remove(f.p)}

  // ---- those who wait
  function elder(i,there){
    const [u,v,yaw]=waiting[i],[role,sex]=who[i%who.length],from=i%2?[-29.6,-22]:[47,10.9]
    if(crowd.size>=w.limit||there&&w.off(u,v)<.9||!there&&!w.hidden(...from))return false
    const p=w.person({who:sex,dyes:sex==='woman'?saris:undefined,carry:null,cap:[bottles[i%8]].filter(Boolean)},there?{x:u,z:v,yaw}:{x:from[0],z:from[1]})
    if(!p)return false
    const f={p,i,spot:[u,v],yaw,ready:there,time:9*w.dice()};p.role=role;p.usual='idle';p.y=w.ground(p.x,p.z);p.face=yaw
    if(!there)p.path=[...(i%2?[[-28.2,-6],[-27.6,6.6],[-25,10.2],[u-1.4,10.4]]:[[u+1.4,10.4]]),[u,v+1],[u,v]]
    if(there)pose(p,mood(f));elders.push(f);return true
  }
  // Whoever has a bottle or a bag in the hand leaves the phone alone.
  const mood=f=>['listen',bottles[f.i%8]?'gbLookout':'gbPhone','listen','gbLookout','idle'][(f.i+floor((f.turn=(f.turn||0)+1)*2.3))%5]
  // ---- those who come out
  function call(there){
    const size=few?2:4;if(crowd.size+size>w.limit)return
    const side=w.dice()<.5?-1:1,start=[side*(8+3*w.dice()),-2.7];if(!there&&!unseen(...start))return
    wave={list:[],phase:there?'line':'walk',time:0}
    for(let i=0;i<size;i++){
      const at=[line[0]-1.2+2.4*(i+.5)/size,line[1]+(i%2)*.25],girl=(n+i)%2,p=w.person({who:girl?'girl':'boy',dye:0xf2f3ee,carry:['bagBlue','bagRed','bagGreen'][(n+i)%3],scale:.74+.1*w.dice()},there?{x:at[0],z:at[1],yaw:PI}:{x:start[0]+i*.6*side,z:start[1]+(i%2)*.5})
      if(!p)continue
      p.usual='idle';p.role=i===0?'pupil':i===1?'pupil2':'child';p.y=w.ground(p.x,p.z);p.face=PI;p.wait=there?0:i*.55
      if(!there)p.path=[[side*1.4,-1.4],[(i%2?.45:-.45),1.4],[(i%2?.4:-.4),4],at]
      const f={p,at};kids.push(f);wave.list.push(f)
    }
    n+=size;if(!wave.list.length)wave=null
  }
  const keeper=()=>w.folk('crossing')
  function lead(dt){
    wave.time+=dt;const man=keeper()
    if(wave.phase==='walk'){
      if(wave.list.some(f=>f.p.path))return
      wave.phase='line';wave.time=0
    }else if(wave.phase==='line'){
      if(man&&!wave.blown){wave.blown=true;man.talks=false;pose(man,'gbStop');whistle=1.1;w.ring('whistle',guard,{reach:26,level:.4,pitch:1.12,y:1.6})}
      if(wave.time>3.4){wave.phase='go';wave.time=0;if(man){man.talks=false;pose(man,'gbCome')}}
    }else if(wave.phase==='go'){
      // One after the other, each to somebody who has waited long enough.
      if(wave.time>1.15&&wave.list.length){
        wave.time=0;const f=wave.list.shift(),old=elders.filter(e=>e.ready&&!e.kid).sort((a,b)=>b.time-a.time)[0]
        f.phase='find';f.old=old||null;if(old){old.kid=f;old.time=0}
        const [u,v]=old?old.spot:[0,9.8];f.p.path=[[line[0]+(u<0?-.5:.5),8.4],...(old?Math.abs(u)>3?[[u<0?-1.7:3.2,9.7],[u+(u<0?.35:-.35),9.6],[u+(u<0?.4:-.4),min(9.4,v+.7)]]:[[u+.6,v+.7]]:[[u,v]])];f.p.face=null;free(f.p)
      }
      if(!wave.list.length&&wave.time>2){if(man)pose(man,'gbGuard');wave=null;next=(few?9:5)+6*w.dice()}
    }
  }
  function home(old,f){
    // Hand in hand would be a lie of the game: side by side it is.
    const i=elders.indexOf(old);if(i>=0)elders.splice(i,1);kids.splice(kids.indexOf(f),1)
    const p=old?.p,car=old&&old.i>=7&&yard.find(c=>c.shown&&!c.taken),pair={p,kid:f.p,time:0,dir:old?(old.spot[0]<0?-1:1):w.dice()<.5?-1:1};if(p){free(p);p.face=null}
    pairs.push(pair)
    if(car){car.taken=pair;pair.car=car;const [x,z]=cars.beside(car,-1.3,.2);if(p)p.path=[[x+.2,9.9],[x,z]];f.p.path=[[x,9.7],[x,z+.7]];return}
    const u=pair.dir*1.6+(p?p.x:f.p.x),lead=p||f.p;lead.path=[[u,10.2]];if(p)f.p.path=[[u-pair.dir*.8,10.5]]
  }
  function escort(q,dt){
    q.time+=dt;const lead=q.p||q.kid
    if(q.car){
      const {car}=q;car.door=q.time>1?min(1,car.door+dt*1.6):0
      let there=true;for(const p of [q.p,q.kid])if(p){there=w.walk(p,dt,1.1)&&there;y(p,dt)}
      if(there&&car.door>=1&&!q.in){q.in=true;w.ring('thud',[car.x,car.z],{reach:15,level:.3});for(const p of [q.p,q.kid])if(p)crowd.remove(p);q.p=q.kid=null;pairs.splice(pairs.indexOf(q),1);car.closing=true}
      return
    }
    if(!q.m){
      const a=w.walk(lead,dt,1.15);y(lead,dt);if(lead!==q.kid){w.walk(q.kid,dt,1.2);y(q.kid,dt)}
      if(!a)return
      q.kid.path=null;const s=way.near(lead.x,lead.z).s
      q.m=flow.add(lead,{s,dir:q.dir,speed:1.08,wide:.3,busy:true,end:m=>{if(w.hidden(m.p.x,m.p.z)){q.over=true;return false}m.s=min(way.length,Math.max(0,m.s));m.wait=1.5;return true}})
      lead.goes=q.kid.goes=q.m;if(q.p)q.party=createParty(way,q.m,[{p:q.kid,ahead:-.12,right:q.dir>0?.55:-.55}])
      return
    }
    q.party?.update(dt,g.seat?null:w.you,flow.parked)
    y(lead,dt);if(lead!==q.kid)y(q.kid,dt)
    if(q.over||q.time>14&&w.hidden(lead.x,lead.z)){flow.remove(q.m);for(const p of [q.p,q.kid])if(p)crowd.remove(p);pairs.splice(pairs.indexOf(q),1)}
  }
  function clear(){
    if(!shared)flow.clear();for(const f of [...elders])drop(elders,f);for(const f of [...kids])drop(kids,f);for(const q of pairs.splice(0)){if(q.m)flow.remove(q.m);for(const p of [q.p,q.kid])if(p)crowd.remove(p)}
    wave=null;for(const c of yard){c.taken=null;c.door=0;c.closing=false}
  }
  const most=()=>round((few?4:waiting.length)*w.state.waiting)
  function things(){shown=!!w.state.cars;for(const [i,c] of yard.entries())c.shown=shown&&(!few||i<3);for(const m of shaws)m.visible=shown}
  return {elders,kids,pairs,cars,get wave(){return wave},
    set(){
      clear();things();const k=most();for(let i=0;i<k;i++)elder(i,true)
      if(w.state.out){call(true);next=4}else next=2
    },
    update(dt){
      whistle-=dt
      if(!crowd.ready)return
      if(shown!==!!w.state.cars&&w.hidden(10,6)&&w.hidden(-15,9))things()
      if((next-=dt)<=0){
        next=1.6;const k=most()
        if(elders.length<k)for(let i=0;i<waiting.length;i++)if(!elders.some(e=>e.i===i)&&elder(i,false))break
        if(w.state.out&&!wave&&elders.some(e=>e.ready&&!e.kid))call(false)
        // School has been out for a while: the last ones give up waiting.
        if(!k)for(const e of [...elders])if(e.ready&&!e.kid&&w.hidden(e.p.x,e.p.z))drop(elders,e)
      }
      for(const e of elders){
        e.time+=dt;if(e.ready){if(!e.kid&&e.time>7+4*(e.i%3)&&!e.p.talks&&!e.mood){e.mood=8;pose(e.p,mood(e))}if(e.mood)e.mood=e.mood-dt>0?e.mood-dt:0;if(e.kid&&!e.waved){e.waved=true;e.p.talks=false;pose(e.p,'gbWave')}continue}
        e.ready=w.walk(e.p,dt,1.15);aside(w,e.p,dt);y(e.p,dt);if(e.ready)pose(e.p,mood(e))
      }
      for(const f of [...kids]){
        const {p}=f;if((p.wait=(p.wait||0)-dt)>0)continue
        const there=w.walk(p,dt,f.phase==='find'?1.5:1.25);y(p,dt)
        if(there&&f.phase==='find'){if(wave){const k=wave.list.indexOf(f);if(k>=0)wave.list.splice(k,1)}home(f.old,f)}
      }
      if(wave)lead(dt)
      if(!shared)flow.update(dt,w.you);for(const q of [...pairs])escort(q,dt)
      for(const c of yard){if(c.closing){c.door=Math.max(0,c.door-dt*2);if(!c.door){c.closing=false;c.taken=null}}}
      cars.draw()
    },
    folk(role){const e=elders.find(e=>e.p.role===role&&e.ready&&!e.kid);if(e)return e.p;return kids.find(f=>f.p.role===role&&!f.p.path)?.p||null},
    blocked(u,v){if(cars.blocked(u,v))return true;for(const m of shaws)if(m.visible&&abs(u-m.position.x)<.75&&abs(v-m.position.z)<1.45)return true;return false},
    dispose(){clear();cars.dispose();for(const m of shaws)m.removeFromParent()}
  }
}
