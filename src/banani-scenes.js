// What happens on a short piece of Banani Road 11: friends who said "five
// minutes" and look for each other, riders who wait for a number, get a bag and
// ride off, a car that stops with its hazard lights on until somebody brings
// the food, shutters that go up and down, and a rider who has a name but no
// flat. Riders come and go in the lane at the kerb like everybody else; they
// and the car stand only on the strip in front of the shops (gulshan-cars.js).
import * as T from 'three'
import {createCars} from './gulshan-cars.js'
import {createFood} from './gulshan-food.js'
import {aside,createGroups,free,pose} from './gulshan-groups.js'
import {friends,lost,orders} from './gulshan-lines.js'
import {pair,panes,upper} from './banani-eleven.js'
import {eleven} from './gulshan-plan.js'
import {thing} from './gulshan-props.js'
import {createVehicle,prepareVehicle} from './vehicles.js'
import {Batch} from './streetlife-geometry.js'
import {plainPaint} from './old-lane-craft.js'

const {PI,abs,cos,floor,hypot,max,min,sin}=Math
const step=(w,p,dt,speed=1.25)=>{
  const there=w.walk(p,dt,speed);aside(w,p,dt);p.y+=(w.ground(p.x,p.z,p.y)-p.y)*min(1,dt*8);return there
}

// ---- four friends --------------------------------------------------------------
const four=[['mim','woman',0x2e7d5b,-1],['rafid','man',0x8a2f3a,1],['ony','woman',0xc79a3a,-1],['turjo','man',0x34435c,1]]
export function createFriends(w){
  const {crowd}=w,{meet:[mu,mv],cafe}=eleven,folks=[],ring=[[mu-.55,mv+.1],[mu+.6,mv+.15],[mu+.05,mv-.6],[mu+.1,mv+.75]]
  // The second one stands somewhere else and looks for the others.
  const elsewhere=[17.2,9],faces=ring.map(([u,v])=>Math.atan2(-(mu-u),-(mv+.1-v)))
  let phase='away',time=0,next=4,on=false,told=0
  const who=r=>folks.find(f=>f.role===r)
  function add(i,at,path){
    const [role,sex,dye]=four[i],p=crowd.size<w.limit&&w.person({who:sex,dye,carry:null,cap:i===2?['shopping']:i===1?['bagBlue']:i===0?['gbBag']:[],rest:'idle'},{x:at[0],z:at[1]})
    if(!p)return null
    p.role=role;p.usual='idle';p.y=w.ground(p.x,p.z);p.path=path;p.face=faces[i];const f={role,p,i,there:!path};folks.push(f);if(!path){p.yaw=faces[i];pose(p,'gbPhone')}
    return f
  }
  const clear=()=>{for(const f of folks.splice(0))crowd.remove(f.p);phase='away';on=false}
  const far=side=>[side*45,11.4],into=(i)=>[[far(four[i][3])[0]*.6,11.3],[four[i][3]*21.5,9.3],ring[i]]
  const free=side=>w.hidden(...far(side))
  const go=(p,t=0)=>{phase=p;time=t}
  const say=(lines,f,opts)=>{if(f&&w.off(f.p.x,f.p.z)<16)for(const l of lines)w.tell(l,[f.p.x,f.p.z],14,opts)}
  return {folks,get phase(){return phase},
    set(){
      clear();next=3
      if(!w.state.friends||w.few&&w.dice()<.3)return
      on=true;add(0,ring[0]);if(w.dice()<.5){add(1,elsewhere);pose(who('rafid').p,'gbLookout');who('rafid').p.face=PI;go('lost')}else go('first')
    },
    update(dt){
      if(!crowd.ready)return
      time+=dt
      if(phase==='away'){
        if((next-=dt)<0){next=2;if(w.state.friends&&free(-1)){on=true;if(add(0,far(-1),into(0)))go('first')}}
        return
      }
      for(const f of folks){
        if(!f.p.path)continue
        if(!step(w,f.p,dt,1.3))continue
        f.there=true;if(!f.home)pose(f.p,'gbPhone')
      }
      const [a,b]=folks
      if(phase==='first'&&a?.there&&time>5){
        if(told<1){told=1;say(friends.first,a)}
        if(time>13&&free(1)){const f=add(1,far(1),[[26,11.3],elsewhere]);if(f){f.p.face=PI;go('lost')}else go('first',8)}
      }else if(phase==='lost'&&b?.there){
        if(b.p.usual==='gbPhone')pose(b.p,'gbLookout')
        if(told<2&&time>4){told=2;say(friends.seek,b);if(a)pose(a.p,'gbLookout')}
        if(time>26)found(false)
      }else if(phase==='two'&&b?.there){
        if(told<3){told=3;a.p.talks=false;pose(a.p,'gbWave');say(friends.second,b);time=0}
        if(time>3&&a.p.usual==='gbWave')pose(a.p,'listen')
        if(time>9&&free(-1)&&folks.length<3){const f=add(2,far(-1),into(2));if(f)go('three')}
      }else if(phase==='three'&&who('ony')?.there){
        if(told<4){told=4;say(friends.third,who('ony'));time=0}
        if(time>8&&free(1)&&folks.length<4){if(w.few){go('argue')}else if(add(3,far(1),into(3)))go('four')}
      }else if(phase==='four'&&who('turjo')?.there){
        if(told<5){told=5;say(friends.fourth,who('turjo'))}
        for(const f of folks)pose(f.p,'listen');go('argue')
      }else if(phase==='argue'){
        // Where to eat is overheard as a talk of the place (gulshan-lines.js).
        for(const f of folks){const to=(floor(time/3.2)+f.i)%folks.length===0?'talk':'listen';if(f.p.usual!==to)pose(f.p,to)}
        if(time>30){say(friends.go,b);go('leave')}
      }else if(phase==='leave'&&time>4.5){
        for(const [i,f] of folks.entries())if(!f.home&&time>4.5+i*1.1){f.home=true;f.there=false;free(f.p);f.p.face=0;f.p.path=w.state.open?[[cafe.door[0],5.4],[cafe.door[0],3],[-10.6+i*.7,.9],[-12.6+i*.4,-1.5]]:[[four[f.i][3]*21.5,9.3],far(four[f.i][3])]}
        // Inside they are guests like any others and go up to the first floor.
        for(const f of [...folks])if(f.home&&f.there&&(w.hidden(f.p.x,f.p.z)||w.off(f.p.x,f.p.z)>7||time>30)){crowd.remove(f.p);folks.splice(folks.indexOf(f),1)}
        if(!folks.length){phase='away';on=false;told=0;next=20+25*w.dice()}
      }
      if(on&&!w.state.friends&&phase!=='leave'&&phase!=='away')go('leave',4)
    },
    folk(role){const f=who(role);return f&&f.there&&!f.home&&!(role==='rafid'&&phase==='lost')?f.p:null},
    prompt(){const f=phase==='lost'&&who('rafid');if(f?.there&&!w.g.seat&&w.off(f.p.x,f.p.z)<1.9)return ['E','“They’re over there”']},
    interact(){found(true)},
    dispose:clear
  }
  function found(helped){
    const f=who('rafid');if(!f)return
    f.there=false;free(f.p);f.p.face=faces[1];f.p.path=[[9.4,8.9],[-1.6,8.9],ring[1]]
    if(helped){w.voice?.stop?.();say(friends.found,f,{now:true});const b=w.g.ledger?.living;if(b)b.treats=(b.treats||0)}
    go('two')
  }
}

// ---- riders ------------------------------------------------------------------------
const paints=[0x1f3f6f,0x8f1f24,0x20262a,0x2f6b45]
const boxes=['gbBoxGreen','gbBoxOrange'],lids=['gbHelmet','gbHelmetRed']
export function createRiders(w,cars){
  const {g,root,crowd,few}=w,{bikes,window:q}=eleven,most=few?2:4,list=[],models=[]
  let next=2,called=3,number=47
  // In from the kerb lane, slanting into its place, and out again forwards.
  const slotWay=u=>[[-78,15],[-34,15],[-14,14.9],[u-9.5,14.5],[u-5,13.5],[u-2.4,11.9],[u,11.8],[u+2.6,13.1],[u+6.5,14.8],[u+14,15],[44,15],[78,15]]
  const slots=bikes.slice(0,most).map(([u],i)=>{const body={},d=cars.drive('bike'+i,slotWay(u),{pace:7.6,body,long:1.1});return {i,u,body,d,park:d.mark([u,11.8]),by:null}})
  const drop=r=>{const i=list.indexOf(r);if(i<0)return;list.splice(i,1);r.slot.by=null;r.slot.d.stop();crowd.remove(r.p);show(r.slot)}
  function show(s){const m=models[s.i];if(m){m.visible=!!s.by;if(s.by){m.position.set(s.body.x,0,s.body.z);m.rotation.y=s.body.yaw}}}
  let count=floor(w.dice()*20)
  function come(at){
    const s=slots.find(s=>!s.by);if(!s||crowd.size>=w.limit)return null
    if(!at&&(!w.hidden(-78,15)||!s.d.gap(0,14)))return null
    const i=count++,rain=!!w.state.rain,p=w.person({who:'man',dyes:[0x1f7f5c,0xdf6b25,0x3b4148,0x2f4a6b],carry:null,cap:[boxes[i%2],lids[i%3===1?1:0],...(rain?[i%2?'gbRain':'gbRainYellow']:[])]},{x:s.u,z:12})
    if(!p)return null
    p.role=!list.some(r=>r.p.role==='rider')?'rider':!list.some(r=>r.p.role==='rider2')?'rider2':'courier'
    p.usual='idle';const r={p,slot:s,phase:'ride',time:0,box:p.hold};s.by=r;list.push(r)
    if(at==='wait'){s.d.start(s.park);s.d.speed=0;stand(r,true)}else{s.d.start();p.rest='gbRide'}
    return r
  }
  const place=r=>q.riders[r.slot.i%q.riders.length]
  function stand(r,there){
    // Nearest free place at the window; the fourth one stays on his bike.
    const {p,slot:s}=r
    if(s.i===3){r.phase='bike';r.time=0;pose(p,'gbBike');sitOn(r);return}
    const [u,v]=place(r);r.phase='wait';r.time=there?8*w.dice():0
    if(there)pose(p,'gbPhone');else free(p);if(there){p.x=u;p.z=v;p.yaw=.3;p.y=w.ground(u,v)}else p.path=[[s.u+.7,10.4],[u,v]];p.face=.25+.2*s.i
  }
  const sitOn=r=>{const {p,slot:s}=r,k=cos(s.body.yaw),n=sin(s.body.yaw);p.x=s.body.x+n*.16;p.z=s.body.z+k*.16;p.yaw=s.body.yaw;p.y=w.ground(s.body.x,s.body.z);p.path=null;p.face=null}
  const phases={
    ride(r,dt){const {slot:s}=r;if(s.d.update(dt,s.park)){stand(r,false);return}sitOn(r);r.p.rest='gbRide'},
    bike(r){sitOn(r);const to=r.time%19>13?'gbBikewatch':'gbBike';if(r.p.usual!==to)pose(r.p,to)},
    wait(r,dt){const there=step(w,r.p,dt);if(there&&!r.p.settled)pose(r.p,['gbPhone','gbLookout','gbPhone'][r.slot.i%3])},
    fetch(r,dt){if(!step(w,r.p,dt)||r.time<2.2)return;r.p.hold=[...[r.box].flat(),'gbParcelR'];w.ring('thud',q.at,{reach:8,level:.12,pitch:1.7});r.phase='check';r.time=0;pose(r.p,'gbPhone')},
    check(r){if(r.time<3.4)return;r.phase='back';r.time=0;free(r.p);r.p.path=[[r.slot.u+.75,10.3],[r.slot.u+.45,11.2]];r.p.face=null},
    back(r,dt){if(!step(w,r.p,dt))return;r.p.hold=r.box;r.phase='mount';r.time=0;r.p.rest='gbBike';sitOn(r)},
    mount(r){if(r.time<1.6)return;r.p.rest='gbBikewatch';if(r.time>3.2&&r.slot.d.gap(r.slot.park+9)||r.time>45){r.phase='off';r.time=0}},
    off(r,dt){const {slot:s}=r;r.p.rest='gbRide';if(s.d.update(dt)||w.hidden(s.body.x,s.body.z)&&s.body.x>44)drop(r);else sitOn(r)}
  }
  // The next number is ready: whoever has waited longest goes to the counter.
  function serve(){
    const r=list.filter(r=>r.phase==='wait'&&!r.p.path||r.phase==='bike').sort((a,b)=>b.time-a.time)[0]
    if(!r)return
    if(r.phase==='bike'){r.p.x=r.slot.u+.7;r.p.z=10.9}
    number=number>=98?21:number+3+floor(w.dice()*3);r.phase='fetch';r.time=0;free(r.p);r.p.path=[[q.riders[0][0]-.1,5.5],[10.1,4.62]];r.p.face=.35
  }
  const wanted=()=>w.state.riders?max(1,Math.round(most*w.state.riders*(w.state.k>.5?1:.6))):0
  return {list,slots,models,serve,get number(){return number},
    set(){for(const r of [...list])drop(r);const n=wanted();for(let i=0;i<n;i++)come('wait');next=6;called=5+8*w.dice()},
    update(dt){
      if(models.length<most&&w.near<60&&prepareVehicle('bike')){const m=createVehicle('bike',paints[models.length],false);m.name='Rider bike '+models.length;m.userData.setRider?.(false);m.visible=false;root.add(m);models.push(m)}
      if(!crowd.ready)return
      if((next-=dt)<0){next=5+7*w.dice();if(list.length<wanted())come()}
      if((called-=dt)<0){called=(few?17:11)+9*w.dice();if(w.state.window)serve()}
      for(const r of [...list]){r.time+=dt;phases[r.phase](r,dt)}
      for(const s of slots){show(s);if(s.by&&models[s.i])models[s.i].userData.animate?.(s.d.speed,g.time,s.d.speed<.1,0,0)}
      if(!w.state.riders)for(const r of [...list])if((r.phase==='wait'||r.phase==='bike')&&r.time>5){r.phase='back';free(r.p);r.p.path=[[r.slot.u+.45,11.2]];r.time=0}
    },
    folk(role){return list.find(r=>r.p.role===role&&(r.phase==='wait'&&!r.p.path||r.phase==='bike'))?.p||null},
    blocked(u,v){for(const s of slots)if(s.by&&hypot(u-s.body.x,v-s.body.z)<.62)return true;return false},
    dispose(){for(const r of [...list])drop(r);for(const m of models){m.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.dispose()});m.removeFromParent()}models.length=0}
  }
}

// ---- the car with the hazard lights ---------------------------------------------------
const inks=[0xe6e7e4,0x20262c,0x8b9195,0x7a1f28,0x1f3f5f]
export function createPickup(w,cars){
  const {crowd}=w,d=cars.drive('pickup',eleven.car,{pace:6.6,ink:inks[0]}),stop=d.mark(eleven.pickup),out=d.mark([6.6,13.6])
  let phase='away',time=0,next=7,runner=null
  const home=[[-8.6,-.6],[-7.2,2.2]],go=p=>{phase=p;time=0}
  const gone=()=>{if(runner)crowd.remove(runner);runner=null}
  return {d,get phase(){return phase},get runner(){return runner},
    set(){gone();d.stop();go('away');next=5+8*w.dice();if(w.state.pickup&&w.off(...eleven.pickup)>6&&w.dice()<.75){d.car.ink=w.pick(inks);d.start(stop);d.car.hazard=true;go('stand')}},
    update(dt){
      time+=dt
      if(phase==='away'){if((next-=dt)<0){next=2;if(w.state.pickup&&w.hidden(...eleven.car[0])&&d.gap(0,14)){d.car.ink=w.pick(inks);d.start();go('in')}}return}
      if(phase==='in'){if(d.s>stop-9)d.car.hazard=true;if(d.update(dt,stop))go('stand')}
      else if(phase==='stand'){
        d.update(dt,stop)
        if(time>3&&!runner&&crowd.ready){
          runner=crowd.size<w.limit?w.person({who:'man',dye:0x2b2f38,carry:null,cap:['gbApron','gbParcelR'],seed:77},{x:home[0][0],z:home[0][1]}):null
          if(runner){runner.role='waiter';runner.usual='idle';runner.y=w.ground(...home[0]);const [x,z]=cars.beside(d.car,-1.35,-.5);runner.path=[home[1],[-6.6,5.6],[x-.3,z-1.7],[x,z]];runner.face=PI}else if(time>9)go('wait')
        }
        if(runner&&step(w,runner,dt,1.55)){if(!runner.given){runner.given=time;runner.rest='gbTap'}else if(time-runner.given>1.7){runner.hold=['gbApron'];runner.rest='idle';runner.face=null;runner.path=w.state.open?[[-6.6,5.6],home[1],home[0]]:[[-6.6,5.6],[-20,9.4],[-45,11.4]];go('wait')}}
      }else if(phase==='wait'){
        if(time>1.6)d.car.hazard=false
        // Back into the lane only when nobody comes.
        if(time>2.2&&(d.gap(out)||time>40))go('out')
      }else if(phase==='out'&&d.update(dt)){d.stop();go('away');next=(w.few?45:24)+22*w.dice()}
      if(runner&&phase!=='stand'&&step(w,runner,dt,1.4))gone()
    },
    dispose(){gone();d.stop()}
  }
}

// ---- a name without a flat --------------------------------------------------------------
export const flats=[
  {id:'2a',flat:'2A',bn:'নাসরিন আক্তার',en:'Nasrin Akter'},{id:'2b',flat:'2B',bn:'তানভীর হাসান',en:'Tanvir Hasan'},
  {id:'3a',flat:'3A',bn:'তানভীর আহসান',en:'Tanvir Ahsan'},{id:'3b',flat:'3B',bn:'রুবিনা ইয়াসমিন',en:'Rubina Yasmin'},
  {id:'4a',flat:'4A',bn:'মিসেস রোজারিও',en:'Mrs. Rozario'},{id:'4b',flat:'4B',bn:'ফারিয়া ও সিয়াম',en:'Faria & Siam'},
  {id:'5a',flat:'5A',bn:'শান্তা চাকমা',en:'Shanta Chakma'},{id:'5b',flat:'5B',bn:'রুবিনা পারভীন',en:'Rubina Parvin'}
]
const spot=[5.5,5.5],door=[6,3.5]
export function createLost(w){
  const {g,crowd}=w,[bu,bv]=eleven.window.bell
  let p=null,phase='away',time=0,next=9,who=null,wrong=0
  const gone=()=>{if(p)crowd.remove(p);p=null;phase='away'},near=()=>p&&!p.path&&w.off(p.x,p.z)<1.7
  function come(there){
    if(crowd.size>=w.limit||there&&w.off(...spot)<1.2||!there&&!w.hidden(45,11.4))return
    p=w.person({who:'man',dye:0xdf6b25,carry:null,cap:['gbBoxOrange','gbHelmet','gbParcel'],seed:91},there?{x:spot[0],z:spot[1]}:{x:45,z:11.4});if(!p)return
    // Another day another customer; two of them share half a name on purpose.
    who=flats[(floor(g.clock.ordinal)*3+(w.heard.get('gb-lost')||0))%flats.length]
    p.role='lost';p.usual='idle';p.y=w.ground(p.x,p.z);p.face=.6;p.yaw=.6;if(there)pose(p,'gbSearch');if(!there)p.path=[[24,11],[14,9],spot];phase='look';wrong=0
  }
  const say=(l,opts)=>w.tell(l,[p.x,p.z],14,opts)
  function pick(f){
    g.living?.sheet?.close?.();if(!p||phase!=='board')return
    if(f!==who){wrong++;say(lost.wrong[0],{now:true});g.alert?.('Flat '+f.flat+' is not it',2.4);return}
    say(lost.right[0],{now:true});say(lost.thanks[0]);free(p);p.face=null;p.path=[[door[0],4.7],door];phase='up';time=0
    w.heard.set('gb-lost',(w.heard.get('gb-lost')||0)+1)
    const book=g.ledger?.living;if(book){(book.visits??={})['gb-rider']=g.clock.ordinal;g.saveWallet?.()}
    g.alert?.('Flat '+f.flat+'  ·  He is on his way up',3)
  }
  function board(){
    g.living?.sheet?.open?.(()=>({title:'Bell board',caption:'কলিং বেল',area:'Banani Road 11',note:'The parcel is for “'+who.en+'” · '+who.bn,
      rows:flats.map(f=>({id:f.id,label:f.bn,description:f.en,tag:f.flat})),foot:'Which flat is it?',act:id=>pick(flats.find(f=>f.id===id))}))
  }
  const atBoard=()=>w.off(bu+.3,bv+.9)<1.5
  return {get who(){return who},get phase(){return phase},pick,
    set(){gone();next=8;if(w.state.riders&&!w.few&&w.dice()<.6)come(true)},
    update(dt){
      if(!crowd.ready)return
      time+=dt
      if(!p){if((next-=dt)<0){next=4;if(w.state.riders&&w.state.k>.25)come(false)}return}
      const there=step(w,p,dt,1.35)
      if(phase==='look'||phase==='board'){if(there){const to=phase==='board'?'gbLookout':floor(time/7)%2?'gbSearch':'gbPhone';if(p.usual!==to)pose(p,to)};if(!w.state.riders&&w.hidden(p.x,p.z))gone()}
      // Up the stairs behind the door, and out of the picture.
      else if(phase==='up'&&there){gone();next=150+120*w.dice()}
    },
    folk:role=>role==='lost'&&p&&!p.path?p:null,
    prompt(){
      if(!p||g.seat||p.path)return
      if(phase==='look'&&near())return ['E','Ask the rider what he is looking for']
      if(phase==='board')return atBoard()?['E','Read the bell board']:near()?['E','Ask for the name again']:undefined
    },
    interact(){
      if(phase==='look'){phase='board';time=0;w.voice?.stop?.();say(lost.ask[0],{now:true});say(lost.name(who));g.alert?.('Find “'+who.en+'” on the bell board beside the door',4);return}
      if(atBoard())board();else say(lost.name(who),{now:true})
    },
    get help(){return phase==='board'&&w.off(...spot)<9?'Bell board  ·  '+who.en:undefined},
    dispose:gone
  }
}

// ---- shutters of the row ------------------------------------------------------------------
// They come down one after the other. One drawing for all. Each is
// [u, v, width, height of its box, yaw, length], and `open` says which are up.
export function createRoller(w,list,open,name='Shutters'){
  const b=new Batch();b.box(0,-.5,0,1,1,.6,0x87928f);for(let i=0;i<15;i++)b.box(0,-(i+.5)/15,.42,1,.011,.3,0x727d7a)
  const mesh=new T.InstancedMesh(b.geometry(),plainPaint(),list.length),m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),v=new T.Vector3(),s=new T.Vector3(),state=list.map(()=>1)
  const bars=list.map(([u,z,wide,h,yaw=0,long=h])=>({u,z,half:wide/2+.1,c:cos(yaw),s:sin(yaw),low:h-long<=1.6}))
  mesh.name=name;mesh.frustumCulled=false;mesh.receiveShadow=true;w.root.add(mesh)
  const lay=()=>{for(const [i,[u,z,wide,h,yaw=0,long=h]] of list.entries())mesh.setMatrixAt(i,m.compose(v.set(u,h,z),q.setFromEuler(e.set(0,yaw,0)),s.set(wide,max(.02,long*state[i]),.05)));mesh.instanceMatrix.needsUpdate=true}
  const aim=i=>open(w.state,i)?0:1
  lay()
  return {mesh,state,
    set(){for(const i of state.keys())state[i]=aim(i);lay()},
    update(dt){
      let moved=false,busy=false
      for(let i=0;i<state.length;i++){
        const to=aim(i);if(state[i]===to||busy)continue
        // The next one starts when this one is half way.
        busy=abs(state[i]-to)>.5
        if(state[i]===1-to&&w.near<20)w.ring('shutter',[list[i][0],list[i][1]],{reach:24,level:.4,pitch:.95+.1*(i%3)})
        state[i]+=(to>state[i]?1:-1)*min(abs(to-state[i]),dt/3.4);moved=true
      }
      if(moved)lay()
    },
    // A shutter holds whoever comes from the street. Somebody who is behind it,
    // however they got there, walks out: `pu`, `pz` is where the player is.
    blocked(u,z,pu=1e4,pz=1e4){
      for(let i=0;i<bars.length;i++){
        const o=bars[i];if(state[i]<.4||!o.low)continue
        const a=u-o.u,b=z-o.z,x=a*o.c-b*o.s,y=a*o.s+b*o.c
        if(abs(x)>=o.half||abs(y)>=.3)continue
        const p=pu-o.u,q=pz-o.z,e=p*o.c-q*o.s,f=p*o.s+q*o.c
        // Beside it, close to the wall, one is inside only well behind it.
        if(!(f>-7&&(abs(e)<o.half?f<.28:abs(e)<o.half+.6&&f<-.3)))return true
      }
      return false
    },
    dispose(){mesh.removeFromParent();mesh.geometry.dispose();mesh.dispose()}
  }
}
// The pail of roses beside the flower seller.
export function createPail(w,at,when){
  const m=thing('roses',{shadow:!w.few});m.position.set(at[0],w.ground(...at),at[1]);w.root.add(m);m.visible=false
  return {set(){m.visible=!!when(w.state)},update(){const on=!!when(w.state);if(m.visible!==on&&w.hidden(...at))m.visible=on},dispose(){m.removeFromParent()}}
}

// ---- burgers to go, coffee inside, a place on the terrace -------------------------------
const pay='You pay once, when it is in your hand.'
// Before iftar it is packed, and nobody eats at the counter.
const packed=t=>t.iftar?1:0
const takeaway=[{name:'Smoked burger',price:260,heal:22,sprint:12,info:'In a paper bag',in:'bag'},{name:'Chicken wrap',price:220,heal:20,sprint:12,info:'In a paper bag',in:'bag'},{name:'Fries',price:120,heal:10,sprint:8,info:'Best in the first five minutes',in:'bag'},{name:'Combo with a drink',price:380,heal:30,sprint:16,info:'Burger, fries, cola',in:'bag'}]
const counter=[{name:'Cappuccino',price:180,heal:8,sprint:14,info:'With a heart on it, more or less',in:'cup'},{name:'Iced lemon tea',price:150,heal:8,sprint:12,info:'Mostly ice',in:'cup'},{name:'Brownie',price:160,heal:12,sprint:8,info:'Warm',in:'plate'},{name:'White sauce pasta',price:340,heal:26,sprint:12,info:'A plate for two, eaten by one',in:'plate'}]
const young=[0x2e7d5b,0x8a2f3a,0x34435c,0xc79a3a,0x7a4a8a,0x3a3f4a,0xd9d6cc,0x2f6f8f]
// Clear glass: next to nothing in front of what stands behind it, and a slant
// of sky across. At night only the light in the room is left.
export function createGlass(w,list){
  const geo=new T.PlaneGeometry(1,1,12,6),p=geo.attributes.position,tint=new Float32Array(p.count*4)
  for(let i=0;i<p.count;i++){const k=p.getX(i)*1.4+p.getY(i)*.5,a=max(0,1-abs(k+.32)*5)+.7*max(0,1-abs(k-.12)*9);tint.set([1,1,1,.1+.16*a],i*4)}
  geo.setAttribute('color',new T.BufferAttribute(tint,4))
  const mat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide}),mesh=new T.InstancedMesh(geo,mat,list.length),m=new T.Matrix4()
  for(const [i,[u,y,v,wide,h]] of list.entries())mesh.setMatrixAt(i,m.makeScale(wide,h,1).setPosition(u,y+h/2,v))
  mesh.name='Glass of Road 11';mesh.frustumCulled=false;mesh.renderOrder=2;w.root.add(mesh)
  const sky=new T.Color(0xcfe3e6),night=new T.Color(0x27343a),look=()=>mat.color.copy(sky).lerp(night,min(1,w.g.clock.dark||0))
  look()
  return {mesh,set:look,update:look,dispose(){mesh.removeFromParent();geo.dispose();mat.dispose();mesh.dispose()}}
}
export function createRoadFood(w){
  const {terrace,window:q,cafe}=eleven,seat=(table,k,y,turn,off)=>{const s=pair(table,y,off,turn)[k];return {at:s.at,yaw:s.yaw,y,seat:true,height:.45,out:true}}
  const glass=createGlass(w,panes),roller=createRoller(w,[[-21.15,4.06,5.2,3.02],[-16.6,4.2,2.9,2.36,0,1.4],[8.9,4.3,3.6,2.5,0,1.44],[17,4.06,6.7,3.02],[-6.85,4.04,2.2,2.5]],(t,i)=>i===1?t.k>.1:i===2?t.window:t.open,'Shutters of Road 11')
  const food=createFood(w,{id:'banani-11',name:'Banani Road 11',
    stalls:[
      {id:'window',who:'window',lines:orders.window,title:'Smoke Burger',caption:'ধোঁয়া বার্গার • টেকঅ্যাওয়ে',note:pay+' There is room on the terrace, up the stairs.',short:'the takeaway window',prompt:'Order takeaway',menu:takeaway,seconds:5.4,counter:[q.at[0],4.85],vendor:q.vendor,queue:q.queue,open:t=>t.window,away:packed},
      {id:'cafe',who:'barista',lines:orders.cafe,title:'Addaghor Café',caption:'আড্ডাঘর',note:pay,short:'the café counter',prompt:'Order at the café',menu:counter,seconds:5,counter:[-8.3,-1.5],vendor:[-6.35,-1.5],queue:[[-8.75,-1.3],[-9.3,-.4]],open:t=>t.open,guests:()=>0,away:packed}],
    spots:[
      // The player sits where nobody else does: on the terrace and downstairs.
      // Upstairs only the chair that looks out over the road.
      ...[2,1].map(i=>({...seat(terrace.tables[i],1,upper,PI/2,.72),label:'Sit down over Road 11'})),...[0,1].map(k=>({...seat(cafe.tables[2],k,.05,0),label:'Sit down in the café',free:w=>!!w.state.open})),
      {at:[6.2,8],yaw:.7},{at:[5.4,7.2],yaw:-2.2},{at:[14.6,7.6],yaw:1.1}],
    routes:[[[-40,11.4],[-26,11],[-20,9.4],[-6,9],[5,8.6],[14,8.8],[22,9.4],[40,11.4]]],
    want:(t,few)=>t.window&&t.hungry?Math.round((few?2:4)*t.k):0,
    cast:(t,i)=>({who:i%2?'woman':'man',dyes:young,cap:i%3===1?['gbBag']:i%3===2?['bagBlue']:[],roles:[]})})
  return {...food,roller,
    get order(){return food.order},get plate(){return food.plate},get seated(){return food.seated},get help(){return food.help},
    set(){glass.set();roller.set();food.set()},update(dt){glass.update();roller.update(dt);food.update(dt)},
    blocked:roller.blocked,dispose(){food.dispose();roller.dispose();glass.dispose()}
  }
}
// Friends, and couples of friends who only pass.
export function createYoung(w){
  const friends=createFriends(w),others=createGroups(w,{on:'pavement',size:2,speed:1.05,count:(t,few)=>t.k>.55&&!few?1:0,look:(n,i)=>({who:i?'woman':'man',dyes:young,cap:i?['gbBag']:[]})})
  return {...friends,friends,others,get phase(){return friends.phase},
    set(){friends.set();others.set()},update(dt){friends.update(dt);others.update(dt)},dispose(){friends.dispose();others.dispose()}}
}
// Everything that comes on wheels shares one set of cars.
export function createDeliveries(w){
  const cars=createCars(w,{room:1}),riders=createRiders(w,cars),pickup=createPickup(w,cars),lostOne=createLost(w),pail=createPail(w,[eleven.flowers[0]+.62,eleven.flowers[1]+.1],t=>t.flowers&&!w.few),all=[riders,pickup,lostOne,pail]
  return {cars,riders,pickup,lost:lostOne,
    set(){for(const s of all)s.set()},update(dt){for(const s of all)s.update(dt);cars.draw()},
    folk(role){return riders.folk(role)||lostOne.folk(role)},prompt:()=>lostOne.prompt(),interact:()=>lostOne.interact(),get help(){return lostOne.help},
    blocked:(u,v)=>riders.blocked(u,v)||cars.blocked(u,v),dispose(){for(const s of all)s.dispose();cars.dispose()}}
}
