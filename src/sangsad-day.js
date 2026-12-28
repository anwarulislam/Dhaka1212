// Life in front of the Parliament. People run, stroll with a child and sit on
// the pavement of Manik Mia Avenue, two men sell peanuts and jhalmuri at dusk,
// and the visitors' table sends a small group over the lawn and the plaza as
// far as the closed doors.
import * as T from 'three'
import {publicHoliday} from './dhaka-calendar.js'
import {front,back,gates,plaza,bridge,terrace,ramp,strip,inner,rims,yard,lodge,inside as within,edgeDistance,toWorld,fromWorld,frame} from './sangsad-map.js'
import {gateId,desk,benches,lakeBenches,spots,sites} from './landmark-sangsad.js'
import {cards,lines,spoken} from './sangsad-text.js'
import {createVisitors} from './july-people.js'
import {mason,mortar} from './sangsad-mason.js'
import {haze,planting,lampPosts} from './sangsad-grounds.js'
import {escape} from './living-sheet.js'
import {createLineVoice} from './living-voice.js'
import {P,stand} from './hall-poses.js'

const {hypot,min,max,sin,PI}=Math
const south=PI,north=0                    // people face -v at 0
const on=(u,a)=>[u,front(u)+a]
// Places along the fence where a pair stops, away from benches and sellers.
const walks=[[-92,-28,62,4],[58,84,30,-13],[-150,-100,-48,-120]]
// Every bench: where it stands, and how far before it one gets up again.
const seats=[...benches.at.map(u=>[u,front(u)+benches.out,.75]),...lakeBenches.at.map(u=>[u,lakeBenches.v,-.75])]
const east=gates[1],visit='sangsad-tour',quiet=['KeyJ','KeyX','KeyZ','KeyY','KeyH']
// The guide needs close to five hours of the game's clock to the doors and back.
// The last group leaves at noon, so that everybody is out before the end.
export const hours={from:600,to:720,end:1020}
// What is sold on the pavement towards evening. Performance has the first one.
export const vendors=[
  {id:'badam',u:-20,from:930,to:1290,price:20,heal:4,bn:'গরম বাদাম',en:'Warm peanuts',who:'Peanut seller',look:[3,0x8d7f63,0]},
  {id:'muri',u:36,from:945,to:1275,price:30,heal:6,bn:'ঝালমুড়ি',en:'Spicy puffed rice',who:'Jhalmuri seller',look:[10,0x6f7d8a,0]}]
// Friday and Saturday are the weekend of a government office. It is shut on
// national holidays as well.
export function deskOpen(clock){
  const day=(clock.ordinal+4)%7
  if(day===5||day===6||clock.eid||clock.hartal||publicHoliday(clock))return 'off'
  return clock.minute>=hours.from&&clock.minute<hours.to?'open':'shut'
}
// How many people are out on the avenue, by hour, weather and picture quality.
export function strollers(clock,quality){
  const m=clock.minute,few=quality==='Performance'
  if(clock.rain||m<330||m>1350)return {runners:0,pairs:0,sitting:0,children:0}
  const morning=m<570,evening=m>=960&&m<1260
  const runners=morning||evening?2:0,pairs=evening?3:morning?1:m>1260?1:1
  return few?{runners:min(1,runners),pairs:min(1,pairs),sitting:evening?1:0,children:0}:{runners,pairs,sitting:evening?2:1,children:evening?1:0}
}
// Height underfoot for the group, in the frame of the precinct.
export function ground(u,v){
  if(v>bridge.v[0]&&v<=plaza.v[0]&&u>bridge.u[0]&&u<bridge.u[1])return plaza.top
  if(v<plaza.v[0]||v>231)return 0
  if(u>plaza.u[0]&&u<plaza.u[1])return v<=222?terrace(v):0
  return plaza.ramps.some(([a,b])=>u>a&&u<b)?ramp(v):0
}
// Where only the group may go.
export const grounds=(u,v)=>v<front(u)-.35&&within(yard,u,v)
// The west and the east of the grounds lie outside both plots, so the fence, the
// hedge, the trees, the lamps and one house there stop people from here.
const rails=[...rims,[[383,inner],[480,inner]]]
export const fenced=(u,v)=>(u<-396||u>336)&&(rails.some(line=>line.some((p,i)=>i&&edgeDistance([line[i-1],p],u,v)<.42))||
  u<-500&&(within(lodge,u,v)||edgeDistance(lodge,u,v)<.42))

export function createSangsadDay(g){
  const site=g.landmarks?.byId?.get('sangsad')
  if(!site)return null
  // The plot on Lake Road also holds the plaza and the bridge. Whoever stands
  // there is at the Parliament, not on the road behind the lake.
  const lakeside=g.landmarks.byId.get('crescent-lake'),called=on=>{if(lakeside)lakeside.shownAs=on?site:null}
  const voice=createLineVoice(g,'audio/civic/')
  const parties=walks.map(()=>({stop:0,leave:0}))
  let node=null,crowd=null,stalls=[],lone=[],plan='',made=0,beat=0,age=0,leaf=0,shown=-1,chunk=null
  let card=null,warned=false,seat=null,note=-9,late=0,seen=null
  site.prepare=c=>{chunk=c;shown=-1}
  // The people here have bodies and habits of their own.
  const hosts=sites.map(a=>g.landmarks.byId.get(a.id)?.host)
  const at=()=>fromWorld(g.pos.x,g.pos.z)
  const today=()=>g.clock.ordinal
  const pass=()=>g.ledger?.living?.visits?.[visit]===today()
  const inside=()=>{const [u,v]=at();return grounds(u,v)}
  const seated=()=>!!seat&&g.seat===seat
  const say=(line,u,v)=>{const p=toWorld(u,v);voice.say(line,{x:p.x,z:p.z,reach:20})}
  const tell=line=>g.alert(g.settings.subtitle==='বাংলা'?line[0]:line[1],3.2)

  // ----- people -----
  // The shared gait only becomes a run above three metres a second.
  function* run(a,b,lane){
    for(;;){yield {go:[on(b,lane)],speed:3.45};yield {wait:4+sin(b)*2};yield {go:[on(a,lane)],speed:3.35};yield {wait:5}}
  }
  // Two people walk side by side and stop to look through the fence. A child
  // between them keeps a step ahead. Whoever gets to a stop first decides when
  // the `party` moves on, so nobody falls behind.
  function* stroll(list,lane,off,party,ahead=0){
    for(let i=1;;i++){
      const from=list[(i-1)%list.length],u=list[i%list.length],way=u>from?1:-1,shift=off*.3+way*ahead,out=lane+off*.85
      yield {go:[on(from+shift,out),on(u+shift,out)],speed:.92}
      yield {go:[on(u+off,1.15)],to:{x:u+off,z:front(u+off)+1.15,yaw:north+off*.22},speed:.8}
      if(party.stop!==i){party.stop=i;party.leave=age+12+4*sin(i*3+u)}
      yield {wait:max(.2,party.leave-age),talk:off>0&&i%2?.5:0}
    }
  }
  // A child is the same body, smaller, with a head that has not caught up.
  function grow({p:{actor}}){
    actor.scale.setScalar(.67);actor.children[0].skeleton.getBoneByName('head').scale.setScalar(1.3)
  }
  function* sits(spot){yield {spot};for(;;)yield {wait:30}}
  const rest=(p,time)=>{p.actor.userData.idle(time+p.seed);p.actor.userData.tea(time+p.seed*1.7,0)}
  const pose=new Float32Array(P.size)
  // Folds paper cones and fills them, facing the pavement.
  const sells=(p,time)=>{
    const u=p.actor.userData,beat=time*1.9+p.seed
    u.idle(time+p.seed);stand(pose)
    pose[P.chest]=-.16;pose[P.head]=-.12+.12*sin(time*.31)
    pose[P.handL]=-.13;pose[P.handL+1]=1.02;pose[P.handL+2]=-.36
    pose[P.handR]=.12+.05*sin(beat*.5);pose[P.handR+1]=1.0+.06*Math.abs(sin(beat));pose[P.handR+2]=-.38
    pose[P.curl]=.7;p.rig(pose,1)
  }
  // Shakes the tin with rice, chilli and onion, then holds it out.
  const shakes=(p,time)=>{
    const u=p.actor.userData,t=(time*.42+p.seed)%3,busy=t<1.7?1:0,up=busy*.05*sin(time*21)
    u.idle(time+p.seed);stand(pose)
    pose[P.chest]=-.1;pose[P.head]=busy?-.16:-.04+.1*sin(time*.4)
    pose[P.handL]=-.05;pose[P.handL+1]=1.17+up;pose[P.handL+2]=-.34
    pose[P.handR]=.07+.06*(1-busy);pose[P.handR+1]=1.2+up;pose[P.handR+2]=-.36-.1*(1-busy)
    pose[P.curl]=.8;p.rig(pose,1)
  }
  function* post(spot){yield {spot};for(;;)yield {wait:20}}
  // The guide walks ahead, waits at three places and comes back.
  const route=[[[106,front(106)+.6],[106,front(106)-6],[104,300],[40,234]],[[34,224],[22,168]],[[4,128],[1.5,119.5]]]
  const stops=[[40,234,cards[2]],[22,168,cards[3]],[1.5,119.5,cards[0]]]
  function* guide(me){
    for(const [i,way] of route.entries()){
      const [u,v,card]=stops[i]
      yield {go:way,to:{x:u,z:v,yaw:south},speed:1.28}
      const p=at()
      if(hypot(p[0]-u,p[1]-v)<24)say(spoken[card.id],u,v)
      yield {wait:i===2?16:11,talk:.7}
    }
    me.home=true
    yield {go:[...route.flat()].reverse(),speed:1.35}
  }
  function* follow(k,[du,dv]){
    yield {wait:1.5+k*.9}
    for(const [i,way] of route.entries()){
      const [u,v]=stops[i]
      yield {go:way.map(([a,b])=>[a+du*.5,b+(b<front(106)-3?dv:0)]),to:{x:u+du,z:v+dv,yaw:Math.atan2(du,dv)},speed:1.2+.04*k}
      yield {wait:12+k}
    }
    yield {go:[...route.flat()].reverse().map(([a,b])=>[a+du*.5,b]),speed:1.2}
  }
  // Nothing to eat is sold here before sunset while people fast.
  const sold=v=>g.clock.minute>=(g.clock.ramadan?Math.max(v.from,(g.clock.sunset||1080)+8):v.from)&&g.clock.minute<v.to&&!g.clock.rain
  const want=()=>{const w=strollers(g.clock,g.settings.quality);return {...w,sells:selling().length,desk:deskOpen(g.clock)==='open'}}
  const selling=()=>vendors.filter((v,i)=>sold(v)&&(!i||g.settings.quality!=='Performance'))
  function people(dt){
    if((beat-=dt)>0)return
    beat=.35
    const w=want(),key=JSON.stringify(w),on=selling()
    for(const [i,m] of stalls.entries())m.visible=on.includes(vendors[i])
    if(key!==plan){
      // Those who no longer belong here leave when nobody watches.
      plan=key;made=0;for(const p of parties)p.stop=0
      const keep=crowd.list.filter(a=>a.tour)
      if(!keep.length)crowd.clear()
      else for(const a of crowd.list)if(!a.tour)a.over=true
    }
    const jobs=[]
    jobs.push(['guard',()=>crowd.add('Gate guard',{look:[13,0x6d6b4c,0],start:{x:spots.guard[0],z:spots.guard[1],yaw:south},script:()=>post({x:spots.guard[0],z:spots.guard[1],yaw:south-.3})})])
    if(w.desk)jobs.push(['clerk',()=>crowd.add('Visitors’ clerk',{look:[6,0xd9d6c8,0],start:{x:desk.u,z:front(desk.u)+.95,yaw:south},script:()=>post({x:desk.u,z:front(desk.u)+.95,yaw:south})})])
    for(const v of selling())jobs.push([v.id,()=>crowd.add(v.who,{look:v.look,start:{x:v.u,z:front(v.u)+1.2,yaw:south},script:()=>post({x:v.u,z:front(v.u)+1.2,yaw:south}),pose:v.id==='muri'?shakes:sells})])
    for(let i=0;i<w.runners;i++)jobs.push(['run'+i,()=>{const [a,b,...look]=[[-172,84,3,0x3f6f86,0],[78,-160,6,0x9c4f3a,0]][i];return crowd.add('Runner '+i,{look,start:{x:a,z:front(a)+4.1},script:()=>run(a,b,3.9+i*.5)})}])
    for(let i=0;i<w.pairs;i++)for(const off of [-.42,.42])jobs.push(['pair'+i+off,()=>{
      const list=walks[i];return crowd.add('Walker '+i+(off>0?'b':'a'),{start:{x:list[0]+off,z:front(list[0])+3.1},script:()=>stroll(list,3.05,off,parties[i])})}])
    // The child joins last and starts as far ahead as the others got meanwhile.
    for(let i=0;i<w.children;i++)jobs.push(['child'+i,()=>{const list=walks[i],a=crowd.add('Child '+i,{look:[4,0xc79a3a,1],start:{x:list[0]+Math.sign(list[1]-list[0])*1.9,z:front(list[0])+3.1},script:()=>stroll(list,3.05,0,parties[i],.34)});grow(a);return a}])
    for(let i=0;i<w.sitting;i++)jobs.push(['sit'+i,()=>{
      const u=[-34,50][i]-.4,z=front(u)+benches.out;return crowd.add('Sitting '+i,{start:{x:u,z},script:()=>sits({x:u,z,yaw:north+.1,kind:'seat'}),pose:rest})}])
    if(made<jobs.length)jobs[made++][1]()
  }
  function join(){
    if(crowd.list.some(a=>a.tour))return
    const few=g.settings.quality==='Performance',u=desk.u+2.6,start=[u,front(u)+2.4]
    crowd.add('Guide',{look:[7,0x3f556f,0],start:{x:start[0],z:start[1],yaw:-PI/2},script:guide}).tour=true
    for(const [k,d] of [[-1.5,1.4],[1.3,1.7],[.1,2.3]].slice(0,few?1:3).entries())
      crowd.add('Group '+k,{start:{x:start[0]-1+k,z:start[1]+.9},script:()=>follow(k,d)}).tour=true
  }

  // ----- what the sellers stand behind -----
  // A round basket on three legs, with paper cones and a small lamp.
  function basket(){
    const m=mason()
    for(let i=0;i<3;i++){const a=i*2.1;m.quad([Math.cos(a)*.34,0,sin(a)*.34],[Math.cos(a)*.34+.03,0,sin(a)*.34],[Math.cos(a+2.6)*.24+.03,.78,sin(a+2.6)*.24],[Math.cos(a+2.6)*.24,.78,sin(a+2.6)*.24],'timber',0x7a5c3a,{n:[0,.4,1]});m.quad([Math.cos(a)*.34+.03,0,sin(a)*.34],[Math.cos(a)*.34,0,sin(a)*.34],[Math.cos(a+2.6)*.24,.78,sin(a+2.6)*.24],[Math.cos(a+2.6)*.24+.03,.78,sin(a+2.6)*.24],'timber',0x7a5c3a,{n:[0,.4,-1]})}
    m.tube(0,.78,0,.4,.09,'timber',0xa9814e,{n:16,top:.47,cap:false});m.tube(0,.8,0,.4,.015,'timber',0x8f6a3e,{n:16,top:.4})
    m.tube(-.05,.815,.02,.33,.13,'soil',0xb98a54,{n:14,top:.06});m.tube(.26,.86,-.16,.045,.16,'plain',0xd9d2bd,{n:8,top:.07})
    m.box(-.24,.86,-.2,.16,.012,.22,'plain',0xe6e0cf,{yaw:.4});m.tube(.02,.86,-.3,.05,.13,'lamp',0xffd89a,{n:8,top:.05})
    return m.geometry()
  }
  // A tin box with a glass front on a folding stand, bowls and bottles on top.
  function box(){
    const m=mason(),steel=0x8b908c,red=0x9a3f33
    for(const x of [-.34,.34])for(const z of [-.18,.18])m.box(x,0,z,.03,.72,.03,'metal',0x5a5f5c)
    for(const z of [-.18,.18])m.box(0,.3,z,.68,.03,.02,'metal',0x5a5f5c)
    m.box(0,.72,0,.84,.05,.5,'plain',red);m.box(0,.77,-.2,.84,.34,.03,'plain',red)
    for(const x of [-.405,.405])m.box(x,.77,0,.03,.34,.43,'plain',red)
    m.box(0,.77,.2,.78,.3,.012,'glass',0x9fb4b4);m.tube(-.16,.77,0,.2,.2,'plain',0xe9dfc2,{n:12,top:.12});m.tube(.22,.77,0,.13,.12,'plain',0xc7a24a,{n:10,top:.09})
    m.box(0,1.11,-.03,.86,.02,.4,'metal',steel)
    for(const [x,z,col] of [[-.3,-.08,0x5f7a3a],[-.16,-.1,0xa8442f],[-.02,-.08,0xd8cfae]]){m.tube(x,1.13,z,.055,.05,'metal',steel,{n:10,top:.07,cap:false});m.tube(x,1.135,z,.055,.03,'plain',col,{n:10,top:.05})}
    for(const [x,col] of [[.16,0xb0863a],[.26,0x6f5a3a]]){m.tube(x,1.13,-.09,.032,.15,'glass',col,{n:8});m.tube(x,1.28,-.09,.03,.05,'glass',col,{n:8,top:.014})}
    m.box(.36,1.13,.05,.1,.05,.14,'plain',0xe6e0cf,{yaw:.2})
    return m.geometry()
  }

  // ----- the desk -----
  // Text in the language of the subtitles first, the other one below it.
  const read=([bn,en],bangla)=>'<p'+(bangla?' lang="bn">'+escape(bn):'>'+escape(en))+'</p><p class="second"'+(bangla?'>'+escape(en):' lang="bn">'+escape(bn))+'</p>'
  function page(){
    if(card){
      const c=cards.find(c=>c.id===card)
      return {title:c.bn,caption:'Jatiya Sangsad Bhaban',area:c.en,cash:false,kind:'civic',back:'Close',
        extra:'<div class="civic-read">'+read(c.text,g.settings.subtitle==='বাংলা')+'<cite>'+escape(c.source)+'</cite></div>',
        rows:[{id:'back',label:'ফিরে যান',description:'Back to the desk',tag:'←'}],
        act(){card=null}}
    }
    const state=deskOpen(g.clock)
    return {title:'জাতীয় সংসদ ভবন',caption:'Manik Mia Avenue',area:'দর্শনার্থী শাখা · Visitors’ desk',cash:false,kind:'civic',
      note:state==='open'?'Last group at 12:00, back before 17:00':'Sunday to Thursday, 10:00–12:00',
      rows:[pass()?{id:'pass',label:'আপনার নাম লেখা আছে',description:'Your name is on today’s list. The east gate opens for you',tag:'✓',disabled:true}:
        {id:'join',label:'দলের সঙ্গে ঘুরে দেখা',description:state==='open'?'Join a group. The lawn, South Plaza and the bridge as far as the closed doors':'No group now',tag:'Free',disabled:state!=='open'},
        ...cards.map(c=>({id:c.id,label:c.bn,description:c.en,tag:'›'}))],
      foot:'The desk and its hours are our arrangement',
      closed(){card=null},
      act(id){
        if(cards.some(c=>c.id===id)){card=id;return}
        if(id!=='join'||deskOpen(g.clock)!=='open')return
        g.ledger.living.visits[visit]=today();g.saveWallet?.()
        warned=false;g.living.sheet.close();join();tell(lines.welcome)
      }}
  }

  // ----- E -----
  function near(){
    if(g.type!=='foot'||g.seat||g.heat>0||g.knockedOut||g.living.sheet.active)return null
    const [u,v]=at(),d=(a,b)=>hypot(u-a,v-b)
    if(v>60&&g.pos.y>4&&d((bridge.u[0]+bridge.u[1])/2,bridge.v[0]+1.6)<4.2)return 'door'
    if(v<front(u)+.4&&v>back)return null
    if(d(desk.u,front(desk.u)+2.3)<2.3)return 'desk'
    const seller=vendors.find((v,i)=>stalls[i].visible&&d(v.u,front(v.u)+2.4)<1.9)
    if(seller)return ['buy',seller]
    const bench=seats.find(([a,b])=>d(a,b)<1.35)
    if(bench&&!crowd?.near(bench[0]-.4,bench[1],.7))return ['bench',bench]
    return null
  }
  function sit([a,z,off]){
    const u=a+.42,p=toWorld(u,z),q=toWorld(u,z+off)
    seat=g.seat={bench:true,living:true,x:p.x,y:0,z:p.z,yaw:frame.yaw,height:.45,start:g.time}
    g.pos.set(q.x,g.pos.y,q.z);g.yaw=g.camYaw=seat.yaw;g.speed=0;g.clearKeys?.()
  }
  function rise(){if(seated())g.seat=null;seat=null;g.eatAt=null;g.clearKeys?.()}
  function leave(){
    const p=toWorld(104,front(104)+3.2)
    g.pos.set(p.x,0,p.z);g.yaw=g.camYaw=frame.yaw+PI;g.speed=0;g.clearKeys?.()
    if(typeof matchMedia==='undefined'||!matchMedia('(prefers-reduced-motion: reduce)').matches)g.canvas?.animate?.([{opacity:0},{opacity:1}],{duration:420})
  }

  // Closing time counts everywhere behind the fence, also where nobody of the
  // people here is drawn. A group that is still on its way is left in peace.
  function closing(dt){
    const {ordinal,minute}=g.clock
    // Whoever slept or let the hours pass has lost the group.
    if(seen&&(seen[0]!==ordinal||Math.abs(minute-seen[1])>20))for(const a of crowd.list)if(a.tour)a.over=true
    seen??=[0,0];seen[0]=ordinal;seen[1]=minute
    if(!inside()||minute>=hours.from&&minute<hours.end||crowd.list.some(a=>a.tour&&!a.over)){warned=false;late=0;return}
    if(!warned){warned=true;tell(lines.late)}
    else if((late+=dt)>75&&g.type==='foot'&&!g.living.sheet.active&&!g.photo?.active){late=0;leave()}
  }
  // The leaf rolls behind the pillar while somebody with a pass, or somebody
  // on the way out, comes near.
  function gate(dt){
    const [u,v]=at(),close=hypot(u-east.u,v-front(east.u))<15
    const free=inside()||pass()&&g.clock.minute<hours.end||crowd?.list.some(a=>a.tour&&hypot(a.p.actor.position.x-east.u,a.p.actor.position.z-front(east.u))<9)
    leaf+=((close&&free||!close&&crowd?.list.some(a=>a.tour)?1:0)-leaf)*min(1,dt*1.7)
    if(leaf<.004)leaf=0
    if(leaf>.996)leaf=1
    if(chunk&&leaf!==shown){shown=leaf;chunk.move(gateId(1),(east.w-.4)*leaf,0,0)}
  }
  return {
    attach(group){
      node=new T.Group();node.name='Parliament visitors';group.add(node)
      const plots=sites.map(a=>g.landmarks.byId.get(a.id)).filter(Boolean)
      lone=[...planting().trees.map(([u,v])=>[u,v,.55]),...lampPosts().map(([u,v])=>[u,v,.36])]
        .filter(([u,v])=>{const p=toWorld(u,v);return !plots.some(s=>s.contains(p.x,p.z,-.6))})
      crowd=createVisitors(node,ground)
      stalls=vendors.map((v,i)=>{const m=new T.Mesh(i?box():basket(),mortar(haze));m.position.set(v.u,.02,front(v.u)+1.74);m.castShadow=m.receiveShadow=true;m.visible=false;node.add(m);return m})
      plan='';made=0
    },
    detach(){
      crowd?.clear();for(const m of stalls)m.geometry.dispose();node?.removeFromParent();voice.stop()
      if(seated())rise()
      node=crowd=null;stalls=[];called(false)
    },
    update(dt){
      if(!node)return
      const [u,v]=at(),busy=v>90&&v<450&&u>-480&&u<380
      node.visible=v>40&&hypot(u,v-300)<460
      gate(dt);called(inside());closing(dt)
      if(!node.visible){if(crowd.size)crowd.clear();plan='';return}
      if(busy)people(dt)
      age+=dt;crowd.update(dt,g.time,u,v);voice.update(dt)
    },
    prompt(){
      if(!node)return null
      if(seated())return ['E','Stand up']
      const what=near()
      if(!what)return null
      if(what==='desk')return ['E','দর্শনার্থী শাখা  ·  Visitors’ desk']
      if(what[0]==='buy')return ['E',what[1].bn+'  ·  ৳'+what[1].price]
      if(what==='door')return ['E','Doors of the Sangsad']
      return ['E','Sit down']
    },
    interact(){
      if(seated())return rise()
      const what=near()
      // A caption would lie over the open page.
      if(what==='desk'){voice.stop();return g.living.sheet.open(page)}
      if(what==='door')return g.alert(lines.door[0]+'  ·  '+lines.door[1],4)
      if(what?.[0]==='buy'){
        const v=what[1]
        if(g.cash<v.price)return g.alert('Not enough cash  ·  ৳'+v.price)
        g.cash-=v.price;g.health=min(100,(g.health??100)+v.heal);g.eatAt=g.time
        if(g.ledger?.living)g.ledger.living.treats++
        g.saveWallet?.();return g.alert('−৳'+v.price+'  ·  '+v.bn+'  ·  '+v.en,2.6)
      }
      if(what)sit(what[1])
    },
    input(code){
      // No blows and no horn on the lawn of the Parliament.
      if(!seated())return !!node&&g.type==='foot'&&quiet.includes(code)&&inside()
      if(['KeyE','KeyY','KeyW','KeyA','KeyS','KeyD','Space','KeyF'].includes(code)){rise();return true}
      return false
    },
    blocked(x,z){
      if(!node)return false
      const [u,v]=fromWorld(x,z)
      if(fenced(u,v)||(u<-390||u>336||v<back)&&lone.some(([a,b,r])=>hypot(u-a,v-b)<r))return true
      if(v>front(u)-1.2&&v<front(u)+1.2)for(const [i,q] of gates.entries())if(Math.abs(u-q.u)<q.w/2+.1&&Math.abs(v-front(u)-.2)<.5){
        if(i===1&&leaf>.55)continue
        if(i===1&&!inside()&&g.time-note>4){note=g.time;const s=deskOpen(g.clock);tell(s==='open'?lines.gate:lines[s])}
        return true
      }
      if(v<front(u)+.2||v>front(u)+strip)return false
      for(const [i,q] of vendors.entries())if(stalls[i].visible&&hypot(u-q.u,v-front(q.u)-1.6)<.62)return true
      return crowd.stops(u,v,...at())
    },
    clears:p=>!!p.host&&hosts.some(h=>h&&h.x===p.x&&h.z===p.z),
    get help(){return seated()?'<kbd>E</kbd> Stand up':node&&g.type==='foot'&&inside()?'<kbd>W A S D</kbd> Walk <kbd>Shift</kbd> Sprint <kbd>C</kbd> View <kbd>M</kbd> Map':null},
    get calm(){return !!node&&inside()},
    get open(){return leaf},get people(){return crowd?.size||0},get crowd(){return crowd},
    grounds:()=>inside(),leave,
    // A card in the activity menu that puts the place on the map.
    rows(){
      if(!g.clock)return []
      const open=deskOpen(g.clock)==='open'
      return [{id:'sangsad-go',name:'Jatiya Sangsad Bhaban',tag:open?'Open':'Outside',
        info:'Manik Mia Avenue, the lawn and the water round the assembly building. The visitors’ desk takes small groups from Sunday to Thursday, 10:00–12:00.'}]
    },
    act(id){
      if(id!=='sangsad-go')return false
      g.waypoint=g.target={...site.road,name:'Jatiya Sangsad Bhaban',landmark:'sangsad'};g.pathTime=0
      g.living.sheet.close?.();g.alert('Jatiya Sangsad Bhaban pinned on your map')
      return true
    },
    reset(){if(crowd)crowd.clear();plan='';leaf=0;warned=false;late=0;seen=null;if(seated())rise()}
  }
}
