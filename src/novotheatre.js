// The planetarium at the Bijoy Sarani crossing: the blue dome from far away,
// the garden and the lobby for whoever comes near, and a minute of tonight's
// sky for whoever takes a seat. Opening hours follow the clock.
import * as T from 'three'
import {ahead,rush,underway} from './build-ahead.js'
import {mason,mortar,clock as rain} from './sangsad-mason.js'
import {grove as grow,nearest} from './sangsad-grounds.js'
import {createLamps} from './living-lamps.js'
import {createLineVoice} from './living-voice.js'
import {createVehicle} from './vehicles.js'
import {escape} from './living-sheet.js'
import {drawn} from './landmark-bijoy.js'
import {building,haze} from './novotheatre-building.js'
import {ground as yard,things,leaf,carLeaf,carHouse,lampPost,lanterns,water,gateHouse,gateTurn} from './novotheatre-grounds.js'
import {lobbyRoom,table,hallLeaf,glassLeaf} from './novotheatre-rooms.js'
import {createShow} from './novotheatre-show.js'
import {createPeople,classAt} from './novotheatre-people.js'
import {showBoard,charts,plate} from './novotheatre-boards.js'
import {closed,tells,hello,door as checker,school,family,outside,seller,sold,planet,about,aboutSource,invented,dayLine,showLine} from './novotheatre-lines.js'
import {plot,axis,house,ground,deck,wing,wingAt,wingYaw,door,hall,hallDoor,board,desk,booth,bay,gate,gateAt,gateFrom,carGate,fence,within,turn,guardAt,inLobby,inHall,inPassage,novoState,novoDay,reopening,price,digits,time,planting,lampposts} from './novotheatre-plan.js'

const {PI,abs,cos,exp,hypot,max,min,sin,sign}=Math
export const ticketId='novo-ticket',visitId='novo-visit'
const outer='novo-far',close='novo-near',lobbyKey='novo-lobby',hallKey='novo-hall',swallow=['KeyJ','KeyX','KeyZ','KeyH']
// How far the dome is drawn, and from where on with all its detail.
export const reach=quality=>quality==='Performance'?{far:270,near:62}:quality==='Ultra'?{far:360,near:150}:{far:330,near:120}

export function createNovotheatre(g,scene,cam){
  const site=g.landmarks?.byId?.get('novotheatre')
  if(!site)return {}
  drawn.novotheatre=true
  const voice=createLineVoice(g,'audio/bijoy/'),show=createShow(g,scene,cam,voice),lamps=createLamps(scene),people=createPeople(g,scene,cam,{voice,lines:{school,family,seller,outside}})
  const air={owner:g,quiet:1,hush:1,mix(){}}
  let root=null,farBody=null,fine=null,lobby=null,boardArt=null,chartArt=null,grove=null,buses=[],hallDoors=[],glass=[],gates=[]
  let quality='',made='',slide=0,roll=0,wheels=null,way=0,swing=0,lit='',from=[1e9,0],state=novoState(g.clock||{ordinal:0,minute:720}),read=0,stamp=[0,0],note=-9,warned=false,late=0,greeted=false,told=false,looked=-1,kind='',found=null,held=null,step=1/60,watched=null,final=false
  const at=()=>house.from(g.pos.x,g.pos.z),onPlot=()=>ground.from(g.pos.x,g.pos.z)
  const beyond=()=>{const [u,v]=onPlot();return hypot(max(abs(u)-plot.w/2,0),max(abs(v)-plot.d/2,0))}
  const visits=()=>g.ledger?.living?.visits||{},today=()=>g.clock.ordinal
  const ticket=()=>visits()[ticketId]===today()
  const mark=id=>{if(g.ledger?.living){g.ledger.living.visits[id]=today();g.saveWallet?.()}}
  const bangla=()=>g.settings.subtitle==='বাংলা',pick=pair=>bangla()?pair[0]:pair[1],other=pair=>bangla()?pair[1]:pair[0]
  const tell=(pair,s=3.6)=>pair&&g.alert(pick(pair),s)
  // Behind the walls, the fence and the gates, as they are drawn.
  const inside=()=>within(fence,...onPlot())
  const indoors=()=>{const p=at();return g.pos.y>2.5&&(inLobby(...p)||inHall(...p)||inPassage(...p))}
  const inTheHall=()=>{const p=at();return g.pos.y>2.5&&(inHall(...p)||inPassage(...p)&&hypot(...p)<hall.r+.5)}
  // The hall opens while there is still a show to come. From the window to the
  // hall one walks for twenty minutes of the game's clock, so the last show
  // waits, as long as the house is open, for whoever holds a ticket.
  const last=()=>state.shows.at(-1),waits=()=>state.open&&ticket()&&watched!==today()
  const nextShow=()=>state.shows.find(s=>s.at>=g.clock.minute-4)||(waits()?last():undefined),hallOpen=()=>state.open&&!!nextShow()

  // ----- building -----
  const mesh=(geometry,material=mortar(haze))=>{const m=new T.Mesh(geometry,material);m.receiveShadow=true;return m}
  function* steps(job){let s;while(!(s=job.next()).done)yield;return s.value.geometry()}
  const home=()=>{
    if(root)return root
    root=new T.Group();root.name='Novo Theatre';root.position.set(axis.x,0,axis.z);root.rotation.y=axis.yaw;scene.add(root);root.updateMatrixWorld(true)
    return root
  }
  const place=m=>{home().add(m);m.updateMatrixWorld(true);return m}
  function* buildFar(){const geometry=yield* steps(building(false));farBody=place(mesh(geometry));farBody.name='Novo Theatre far'}
  // The city's own water moves already. Share its material when it is there.
  function ripples(){
    for(const o of scene.children)if(o.isMesh&&o.material?.normalMap&&o.material.color?.getHex()===0x315755)return o.material
    return fine.wet??=new T.MeshStandardMaterial({color:0x2f5148,metalness:.3,roughness:.2})
  }
  function pool(outline,y){
    const mx=outline.reduce((s,p)=>s+p[0],0)/outline.length,mz=outline.reduce((s,p)=>s+p[1],0)/outline.length,ring=outline.map(([x,z])=>[mx+(x-mx)*.985,mz+(z-mz)*.97])
    const q=new T.BufferGeometry(),xyz=ring.flatMap(([x,z])=>[x,y,z])
    q.setAttribute('position',new T.Float32BufferAttribute(xyz,3));q.setAttribute('normal',new T.Float32BufferAttribute(ring.flatMap(()=>[0,1,0]),3));q.setAttribute('uv',new T.Float32BufferAttribute(ring.flatMap(([x,z])=>[x/342,z/342]),2))
    q.setIndex(T.ShapeUtils.triangulateShape(ring.map(([x,z])=>new T.Vector2(x,z)),[]).flatMap(([a,b,c])=>[a,c,b]))
    return q
  }
  function* buildNear(){
    const low=g.settings.quality==='Performance',group=new T.Group(),parts=[]
    for(const job of [building(true),yard(true),things(!low)]){const m=mesh(yield* steps(job));group.add(m);parts.push(m);yield}
    const lights=new T.InstancedMesh(lampPost(),mortar(haze),lampposts.length),ob=new T.Object3D()
    for(const [i,[x,z]] of lampposts.entries()){ob.position.set(x,0,z);ob.updateMatrix();lights.setMatrixAt(i,ob.matrix)}
    lights.receiveShadow=true;group.add(lights);yield
    const portal=new T.Group();portal.position.set(gateHouse[0],0,gateHouse[1]);portal.rotation.y=gateTurn;group.add(portal)
    gates=[[2.4,-1.85,-2.62,false],[3.7,1.2,3.9,true]].map(([w,x,go,flip])=>{const m=mesh(leaf(w,flip));m.userData={x,go};m.position.set(x,.03,-.34);portal.add(m);return m})
    wheels=mesh(carLeaf());wheels.rotation.y=-turn;group.add(wheels)
    yield
    // Two sliding halves of glass at the public door.
    const entrance=new T.Group(),[dx,dz]=wingAt(-1,door.t,wing.wall-.13);entrance.position.set(dx,deck,dz);entrance.rotation.y=wingYaw(-1);group.add(entrance)
    const frame=glassLeaf(door.w/2+.04,door.h-.03),pane=new T.PlaneGeometry(door.w/2-.1,door.h-.2),clear=new T.MeshStandardMaterial({color:0xb9d2d6,transparent:true,opacity:.2,roughness:.07,metalness:0,depthWrite:false,side:T.DoubleSide})
    glass=[-1,1].map(s=>{const m=mesh(frame),p=new T.Mesh(pane,clear);p.position.set(0,door.h/2,0);p.renderOrder=4;m.add(p);m.userData={s};m.position.x=s*door.w/4;entrance.add(m);return m})
    fine={group,parts,low,wet:null}
    for(const o of water.basins)group.add(mesh(pool(o,.3),ripples()))
    group.add(mesh(pool(water.pond,.27),ripples()))
    made=low?'low':'full';slide=roll=way=-1;place(group)
    group.traverse(o=>o.updateMatrixWorld())
  }
  function* buildLobby(){
    const geometry=yield* steps(lobbyRoom()),group=new T.Group();yield
    const body=mesh(geometry);body.receiveShadow=false;group.add(body)
    boardArt=showBoard();chartArt=charts();yield
    const paper=map=>new T.MeshStandardMaterial({map,roughness:.6,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.42}),notice=new T.Mesh(new T.PlaneGeometry(board.w,board.h),paper(boardArt.map))
    notice.position.set(board.a,deck+.74+board.h/2,board.c+.045);group.add(notice)
    const sky=paper(chartArt.map)
    for(const [i,[x,z,yaw]] of [[-36.6,1.95,0],[-34.34,-1.1,-PI/2],[-34.34,-4.2,-PI/2]].entries()){const m=new T.Mesh(plate(i,3,2.4,3),sky);m.position.set(x,deck+2.75,z);m.rotation.y=yaw+(i?PI:0);group.add(m)}
    // Doors of dark wood between the lobby and the hall. They stay as bright
    // as the room they are seen from.
    const shape=hallLeaf(),paint=new T.MeshBasicMaterial({vertexColors:true}),hinge=new T.Group(),q=hall.door,r=hall.wall-.12
    hinge.position.set(-r*cos(q),deck+.01,r*sin(q));hinge.rotation.y=PI/2+q;group.add(hinge)
    hallDoors=[-1,1].map(s=>{const m=new T.Mesh(shape,paint);m.position.x=s*hall.doorW/2;m.userData={s};hinge.add(m);return m})
    lobby={group,paint};swing=-1;place(group);group.traverse(o=>o.updateMatrixWorld())
  }
  function strip(group){group.removeFromParent();group.traverse(o=>{if(o.isMesh){o.geometry.dispose();if(o.isInstancedMesh)o.dispose()}})}
  function dropLobby(){if(!lobby)return;strip(lobby.group);boardArt.dispose();chartArt.map.dispose();lobby.paint.dispose();lobby=boardArt=chartArt=null;hallDoors=[]}
  function dropNear(){if(!fine)return;strip(fine.group);fine.wet?.dispose();fine=null;gates=[];wheels=null;glass=[];made=''}
  function clear(){if(!grove)return;grove.removeFromParent();for(const o of grove.children){o.geometry.dispose();o.dispose()}grove=null}
  function drop(){
    if(!root)return
    show.drop();dropLobby();dropNear();clear();people.stop();release();lamps.set('novotheatre',null);lit=''
    if(farBody){farBody.geometry.dispose();farBody=null}
    root.removeFromParent();root=null;quality='';g.mixer?.shows?.delete(air);voice.stop()
  }

  // ----- school buses in the yard -----
  function release(){for(const b of buses)b.removeFromParent();buses=[]}
  function park(){
    // Two classes come in the morning, one after lunch.
    const plan=classAt(g.clock),want=!plan||!fine?0:g.settings.quality==='Performance'||plan.from>700?1:2
    while(buses.length>want){const b=buses.pop();b.removeFromParent()}
    if(buses.length>=want)return
    const i=buses.length,paint=i?0x2f5f9e:0xd9a21c,b=createVehicle('bus',paint,false),[x,z]=ground.to(bay.u-i*4.9,bay.v-i*1.3)
    b.name='School bus';b.userData.setPaint?.(paint);b.userData.setBusService?.({id:'school'+i,name:'School Bus',bn:'স্কুল বাস',from:'School',fromBn:'স্কুল',to:'Novo Theatre',toBn:'নভোথিয়েটার',via:'Study tour',viaBn:'শিক্ষা সফর',paint})
    b.position.set(x,.034,z);b.rotation.y=axis.yaw;scene.add(b);b.userData.animate?.(0,g.time,true,0,0);buses.push(b)
  }
  const bumps=(x,z)=>buses.some(b=>{const dx=x-b.position.x,dz=z-b.position.z,c=cos(b.rotation.y),n=sin(b.rotation.y);return abs(dx*c-dz*n)<1.5&&abs(dx*n+dz*c)<5.55})

  // ----- gate and doors -----
  function leaving(){
    for(const m of people.cast)if(hypot(m.p.x-carHouse[0],m.p.z-carHouse[1])<5)return true
    return false
  }
  function leaves(dt,far){
    const [u,v]=onPlot(),[gx,gz]=gateFrom(u,v),busy=inside()
    // Whoever is still inside gets out, whoever comes late does not get in.
    const open=state.open||busy&&hypot(gx,gz)<7?1:0
    if(slide<0||far>90)slide=open;else if(slide!==open)slide+=sign(open-slide)*min(abs(open-slide),dt*.45)
    for(const m of gates){const {x,go}=m.userData,k=slide*slide*(3-2*slide);if(m.userData.k!==k){m.userData.k=k;m.position.x=x+go*k;m.updateMatrixWorld()}}
    // The gate for cars runs aside as the other one does, also for a class or a
    // family that leaves by it.
    const drive=state.open||busy&&hypot(u-carGate.u,v-carGate.v)<9||leaving()?1:0
    if(roll<0||far>90)roll=drive;else if(roll!==drive)roll+=sign(drive-roll)*min(abs(drive-roll),dt*.3)
    if(wheels){const k=roll*roll*(3-2*roll);if(wheels.userData.k!==k){const s=(carGate.w-.2)*k;wheels.userData.k=k;wheels.position.set(carHouse[0]-s*cos(turn),.045,carHouse[1]-s*sin(turn));wheels.updateMatrixWorld()}}
    const [a,c]=at(),[da,dc]=wingAt(-1,door.t,wing.wall),d=hypot(a-da,c-dc),want=g.type==='foot'&&d<3.4&&(state.open||indoors())?1:0
    if(way<0)way=want;else if(way!==want)way+=sign(want-way)*min(abs(want-way),dt*1.9)
    for(const m of glass){const x=m.userData.s*(door.w/4+way*(door.w/2-.08));if(m.position.x!==x){m.position.x=x;m.updateMatrixWorld()}}
    const h=hypot(a-hallDoor[0],c-hallDoor[1]),passes=g.pos.y>2.5&&h<2.3&&(ticket()&&hallOpen()||inTheHall())&&!show.seated?1:0
    if(swing<0)swing=passes;else if(swing!==passes)swing+=sign(passes-swing)*min(abs(passes-swing),dt*1.8)
    for(const m of hallDoors){const {s}=m.userData,y=(s<0?0:PI)+s*-1.62*swing;if(m.rotation.y!==y){m.rotation.y=y;m.updateMatrixWorld()}}
  }
  function lampsAt(){
    const key=!fine||g.clock.dark<.4||g.clock.blackout?'':'on'
    if(key===lit)return
    lit=key
    const list=[]
    if(key){
      for(const [a,c] of lampposts){const [x,z]=house.to(a,c);list.push([x,4.1,z,.8])}
      for(const [gx,gz] of lanterns){const [x,z]=ground.to(...gateAt(gx,gz));list.push([x,2.9,z,.62])}
      for(const s of [-1,1])for(const t of [4,14,24]){const [x,z]=house.to(...wingAt(s,t,1));list.push([x,t<6?6.4:3.4,z,.5])}
      const [bx,bz]=ground.to(booth.u+1.9,booth.v);list.push([bx,2.4,bz,.5])
    }
    lamps.set('novotheatre',list)
  }

  // ----- E -----
  function near(){
    if(!fine||g.type!=='foot'||g.seat||g.heat>0||g.knockedOut||g.living?.sheet.active)return ''
    if(g.time-looked<.1&&g.time>=looked)return kind
    looked=g.time;kind='';found=null
    const [a,c]=at(),[u,v]=onPlot(),d=(x,z)=>hypot(a-x,c-z),up=g.pos.y>2.5
    if(up&&inTheHall()){const i=show.near();if(i>=0){found=i;return kind='seat'}return ''}
    if(up&&inLobby(a,c)){
      if(d(...hallDoor)<1.9)return kind=ticket()&&hallOpen()?'':'hall'
      if(d(desk.a+4.2,desk.c+2.3)<1.7)return kind='desk'
      let far=2.1;for(const p of table){const l=d(...p.at);if(l<far){far=l;found=p}}
      if(found)return kind='planet'
      return ''
    }
    if(up)return ''
    if(hypot(u-(booth.u+booth.d/2+.8),v-booth.v)<1.5)return kind='booth'
    const [gx,gz]=gateFrom(u,v)
    if(!state.open&&(gz>0&&abs(gx)<4&&gz<2.2||abs(u-carGate.u)<5.4&&v>carGate.v&&v<carGate.v+2.4))return kind='gate'
    const m=people.get('seller');if(m&&hypot(m.p.x-a,m.p.z-c)<1.9)return kind='balloon'
    return ''
  }
  const words=([bn,en])=>'<p'+(bangla()?' lang="bn">'+escape(bn):'>'+escape(en))+'</p><p class="second"'+(bangla()?'>'+escape(en):' lang="bn">'+escape(bn))+'</p>'
  function buy(){
    if(ticket())return true
    if(!hallOpen()){tell(state.open?tells.none:closed(state,g.clock,novoDay));return false}
    if(g.cash<price){tell(tells.poor);return false}
    g.cash-=price;mark(ticketId);looked=-1;return true
  }
  const hours=['রবি, সোম, মঙ্গল, বৃহস্পতি ও শনি ১০:০০–১৯:৩০  ·  শুক্র ১০:০০–১২:১৫, ১৪:১৫–১৯:৩০  ·  বুধ বন্ধ','Sat to Tue and Thu 10:00–19:30  ·  Fri 10:00–12:15, 14:15–19:30  ·  Wed closed']
  function counter(){
    const have=ticket(),next=nextShow(),why=closed(state,g.clock,novoDay)
    return {kind:'civic',caption:'Novo Theatre',title:'টিকিট',area:pick(dayLine(g.clock,state)),note:pick(hours),back:'Close',
      rows:[!hallOpen()?{id:'none',label:state.open?tells.none[0]:why?.[0]||tells.none[0],description:state.open?tells.none[1]+' Tickets again '+reopening(g.clock).en:why?.[1]||tells.none[1],tag:state.open?'':'Closed',disabled:true}:
        have?{id:'have',label:'আজকের টিকিট আছে',description:'You hold a ticket for today. The hall is inside, through the glass door',tag:'✓',disabled:true}:
        {id:'buy',label:'আজকের টিকিট',description:'Any show today. Next at '+time(next?.at||0)+', '+next?.title[1],tag:'৳'+price},
        ...state.shows.map(s=>({id:'show-'+s.at,label:showLine(s)[0],description:showLine(s)[1],tag:s===next?s.at<g.clock.minute-4?'Waits for you':'Next':s.at<g.clock.minute-4?'Over':'',disabled:true}))],
      foot:invented[0]+' · '+invented[1],
      act(id){if(id==='buy'&&buy()){g.living.sheet.close();tell(nextShow()===last()?tells.last:tells.bought,4.6)}}}
  }
  function info(){
    return {kind:'civic',caption:'Novo Theatre',title:'তথ্য',area:pick(['নভোথিয়েটার','Novo Theatre']),note:pick(hours),back:'Close',cash:false,
      extra:'<div class="civic-read">'+about.map(words).join('')+'<cite>'+escape('সূত্র · Source: '+aboutSource)+'</cite></div>',rows:[],foot:invented[0]+' · '+invented[1],act(){}}
  }
  // A balloon on a string, for as long as one goes on foot.
  function balloon(dt,actor){
    if(!held)return
    if(!held.free&&(g.type!=='foot'||g.seat||indoors()||g.heat>0)){held.free=true;held.t=0}
    if(held.free){
      held.t+=dt;held.v=min(2.6,held.v+dt*1.4);held.node.position.y+=held.v*dt;held.node.position.x+=.35*dt
      if(held.t>14){held.node.removeFromParent();held.node.geometry.dispose();held.node.material.dispose();held=null}
      return
    }
    const s=sin(g.yaw),c=cos(g.yaw),x=g.pos.x-.3*c-.1*s,z=g.pos.z+.3*s-.1*c,k=1-exp(-dt*5),p=held.node.position
    held.x+=(x-held.x)*k;held.z+=(z-held.z)*k
    p.set(x,g.pos.y+.86,z);held.node.rotation.set(-(held.z-z)*-.5,0,-(held.x-x)*.5+.03*sin(g.time*1.3))
    held.node.visible=actor?.visible!==false
  }
  function take(){
    if(held&&!held.free)return tell(['একটাই যথেষ্ট।','One is enough.'])
    if(g.cash<20)return tell(['টাকা কম, লাগবে ৳২০।','Not enough cash. A balloon is ৳20.'])
    g.cash-=20;g.saveWallet?.()
    if(held)held.node.removeFromParent()
    const m=mason(),r=.2,y=1.5;for(let j=0;j<7;j++)for(let i=0;i<12;i++){const P=(a,t)=>[cos(t)*cos(a),sin(t),cos(t)*sin(a)],a=i/12*2*PI,b=(i+1)/12*2*PI,s=-PI/2+PI*j/7,t=-PI/2+PI*(j+1)/7,q=[P(b,s),P(a,s),P(a,t),P(b,t)];m.quad(...q.map(v=>[v[0]*r,y+v[1]*r*(v[1]<0?1.25:1.05),v[2]*r]),'plain',0xd8262f,{n:q})}
    m.box(0,0,0,.006,y-r*1.2,.006,'plain',0xdad7cc)
    const node=new T.Mesh(m.geometry(),new T.MeshStandardMaterial({vertexColors:true,roughness:.25}));node.name='Balloon';node.castShadow=true;scene.add(node)
    held={node,x:g.pos.x,z:g.pos.z,v:.4,t:0,free:false};voice.say(sold,{x:g.pos.x,z:g.pos.z,reach:12},{now:true})
  }
  function out(){
    if(show.seated)show.rise()
    const [x,z]=ground.to(...gateAt(0,3.4));g.pos.set(x,0,z);g.yaw=g.camYaw=plot.yaw+gate.yaw+PI;g.speed=0;g.clearKeys?.()
    if(typeof matchMedia==='undefined'||!matchMedia('(prefers-reduced-motion: reduce)').matches)g.canvas?.animate?.([{opacity:0},{opacity:1}],{duration:420})
  }
  // Closing time: a word before, a word at the end, then the guard's hand.
  function closing(dt){
    if(!inside()&&!indoors()){warned=false;late=0;return}
    if(state.state==='soon'&&warned!==today()){warned=today();tell(tells.soon,4.4)}
    if(state.open||show.running){late=0;return}
    if(!late){tell(tells.shut,5);late=.01}
    late+=dt
    if(late>70&&g.type==='foot'&&!g.living.sheet.active&&!g.photo?.active){late=0;out()}
  }
  function sound(dt,room,theHall){
    const [q,h]=theHall?show.running?[.03,.05]:[.06,.14]:room?[.2,.34]:[1,1],k=min(1,dt*1.9)
    air.quiet+=(q-air.quiet)*k;air.hush+=(h-air.hush)*k
    if(abs(q-air.quiet)<.004)air.quiet=q
    if(abs(h-air.hush)<.004)air.hush=h
  }
  return {
    show,people,site,
    get state(){return state},get parts(){return {root,far:farBody,fine,lobby,grove,buses,hallDoors,gates,wheels,glass}},get slide(){return slide},get roll(){return roll},get ready(){return !!fine},ticket,out,
    // One voice for both houses, so that nobody talks over anybody.
    say:(line,at)=>voice.say(line,at),
    update(dt){
      if(!g.clock)return
      step=dt
      const {far:edge,near:rim}=reach(g.settings.quality),far=beyond()
      if(g.landmarks?.remote||far>edge+45){if(root)drop();if(held)balloon(dt);return}
      if(far>edge&&!root)return
      if(!root){g.mixer?.shows?.add(air)}
      home()
      if(!farBody){ahead(outer,buildFar,far<140);if(!underway())rush(outer);if(!farBody)return}
      if(quality!==g.settings.quality){quality=g.settings.quality;clear();grove=grow(quality,planting());place(grove);from[0]=1e9;if(fine&&fine.low!==(quality==='Performance'))dropNear();dropLobby();show.drop()}
      if((read-=dt)<=0||abs(g.clock.minute-stamp[1])>3||stamp[0]!==g.clock.ordinal){read=.3;stamp=[g.clock.ordinal,g.clock.minute];state=novoState(g.clock);if(waits())state.next??=last()}
      if(final&&show.state==='over')watched=today()
      const p=at(),room=indoors(),theHall=inTheHall()
      if(hypot(p[0]-from[0],p[1]-from[1])>5){from=p;nearest(grove,...p)}
      if(!fine&&far<rim){ahead(close,buildNear,far<30);if(!underway()||room)rush(close)}
      else if(fine&&far>rim+45)dropNear()
      const [da,dc]=wingAt(-1,door.t,wing.wall),toDoor=hypot(p[0]-da,p[1]-dc)
      if(!lobby&&fine&&toDoor<52){ahead(lobbyKey,buildLobby,toDoor<26);if(!underway()||room)rush(lobbyKey)}
      else if(lobby&&toDoor>84)dropLobby()
      if(!show.node&&(room||toDoor<20)){ahead(hallKey,show.build,room);if(!underway()||theHall)rush(hallKey)}
      else if(show.node&&toDoor>70&&!show.seated)show.drop()
      rain.value=g.time%600
      if(fine)leaves(dt,far)
      // One sees either the hall or everything else.
      const peep=theHall||swing>0,rest=!theHall||swing>0
      show.show(peep);show.update(dt,peep,hallOpen())
      if(fine){fine.group.visible=rest;fine.parts[0].castShadow=quality!=='Performance'&&far<60&&!room;farBody.visible=false}else farBody.visible=true
      if(lobby){
        lobby.group.visible=rest&&(room||toDoor<34);boardArt.draw(g.clock,state)
        lobby.paint.color.setScalar(theHall?.05+.95*show.light:.86)
      }
      grove.visible=!room;for(const o of grove.children)o.castShadow=quality!=='Performance'&&!room&&far<40
      const next=g.militaryMuseum?.here||false;people.update(dt,{on:!!fine&&far<70||next,state:next?g.militaryMuseum.state:state,indoors:room,hidden:theHall&&!(swing>0),museum:next})
      if(fine)park()
      for(const b of buses)b.visible=!room
      lampsAt();closing(dt);sound(dt,room,theHall);voice.update(dt)
      if(room&&state.open&&!told&&inLobby(...p)&&hypot(p[0]-hallDoor[0],p[1]-hallDoor[1])<5&&ticket()){told=true;const c=people.get('checker'),[x,z]=c?house.to(c.p.x,c.p.z):[g.pos.x,g.pos.z];voice.say(checker,{x,z,reach:14})}
      const [gx,gz]=gateFrom(...onPlot())
      if(!greeted&&state.open&&g.type==='foot'&&abs(gx)<3&&abs(gz)<2.4&&!g.heat){greeted=true;mark(visitId);const [x,z]=ground.to(...guardAt);voice.say(hello,{x,z,reach:14})}
      if(far>60){greeted=told=false}
    },
    prompt(){
      if(!fine)return null
      if(show.seated)return ['E','Stand up']
      const k=near()
      if(!k)return null
      if(k==='seat')return ['E',show.label(nextShow())]
      if(k==='planet')return ['E',found.bn+'  ·  '+found.en]
      if((k==='booth'||k==='hall')&&state.open&&!hallOpen())return ['E','আজ আর প্রদর্শনী নেই  ·  No more shows today']
      return ['E',{booth:'টিকিট  ·  Tickets',hall:'হলের টিকিট  ·  Ticket ৳'+price,desk:'তথ্য  ·  Information',gate:'Closed gate',balloon:'বেলুন  ·  Balloon ৳20'}[k]]
    },
    interact(){
      if(show.seated)return show.rise()
      const k=near()
      if(!k)return
      if(k==='seat'){const n=nextShow();if(!n)return tell(tells.none);final=show.sit(n)&&n===last();looked=-1;return}
      if(k==='planet')return tell(planet(found.en,found.r/table.find(p=>p.en==='Earth').r),4)
      if(k==='gate')return tell(closed(state,g.clock,novoDay),4.4)
      if(k==='balloon')return take()
      voice.stop()
      if(k==='booth')return g.living.sheet.open(counter)
      if(k==='desk')return g.living.sheet.open(info)
      if(k==='hall'&&buy())tell(['টিকিট হয়েছে, ৳'+digits(price)+'। ভেতরে যান, বসে পড়ুন।','Ticket bought, ৳'+price+'. Go in and take a seat.'],4)
    },
    input(code){
      if(show.seated){
        if(['KeyE','KeyY','Space','KeyF'].includes(code)){show.rise();return true}
        return show.turn(code)
      }
      if(!fine||g.type!=='foot')return false
      // With nothing in reach these two look for a parked vehicle, and say so.
      if(code==='KeyE'||code==='KeyF')return indoors()&&!g.prompt?.()
      return swallow.includes(code)&&(indoors()||inside())
    },
    blocked(x,z){
      // The same people stand about next door, where nothing of this is near.
      if(people.blocks(x,z,g.pos.y))return true
      if(!fine)return false
      if(buses.length&&bumps(x,z))return true
      const [a,c]=house.from(x,z),[p,q]=at()
      // The camera asks too. Only a step of the player is worth an answer.
      const say=pair=>{if(g.time-note>7&&abs(x-g.pos.x)+abs(z-g.pos.z)<.8){note=g.time;tell(pair,4)}}
      // The gate in the line of the fence.
      const [gx,gz]=gateFrom(...ground.from(x,z))
      if(abs(gx)<gate.w/2+.3&&abs(gz+.34)<.42){
        const [,z0]=gateFrom(...onPlot());if(slide>.6||abs(z0+.34)<.42&&abs(gz+.34)>abs(z0+.34))return false
        if(z0>gz)say(closed(state,g.clock,novoDay))
        return true
      }
      // The gate for cars stops only whoever wants to come in.
      const [cu,cv]=ground.from(x,z)
      if(roll<.6&&abs(cu-carGate.u)<carGate.w/2+.2&&abs(cv-carGate.v)<.42){
        const v0=onPlot()[1];if(v0<=carGate.v||cv>=v0)return false
        say(closed(state,g.clock,novoDay));return true
      }
      if(g.pos.y<2.5)return false
      // The glass door, then the door of the hall.
      const [d0,d1]=wingAt(-1,door.t,wing.wall),dx=a-d0,dz=c-d1,yaw=wingYaw(-1),l=dx*cos(yaw)-dz*sin(yaw),n=dx*sin(yaw)+dz*cos(yaw)
      if(abs(l)<door.w/2+.2&&abs(n)<.34&&way<.55){
        const n0=(p-d0)*sin(yaw)+(q-d1)*cos(yaw)
        if(state.open||n0<0)return abs(n)<abs(n0)
        say(closed(state,g.clock,novoDay));return abs(n)<abs(n0)
      }
      if(inPassage(a,c)){
        const r=hypot(a,c),r0=hypot(p,q)
        if(swing>.6||r0<hall.r+.4)return false
        if(r<r0&&r<hall.wall+.28){if(!(ticket()&&hallOpen()))say(!state.open?closed(state,g.clock,novoDay):hallOpen()?tells.ticket:tells.none);return true}
      }
      return false
    },
    // The guard stands where a resident of the city would wait otherwise.
    clears:p=>!!p.host&&p.x===site.host.x&&p.z===site.host.z&&!!people.get('guard'),
    sees(x,z){
      if(!indoors())return undefined
      const [a,c]=house.from(x,z),r=hypot(a,c)
      if(inTheHall())return r<hall.r-.35||inPassage(a,c)
      return r>hall.wall+.3&&inLobby(a,c)
    },
    camera(c,tilt,actor){
      balloon(step,actor)
      if(show.camera(c,tilt,actor)||g.photo?.active||g.type!=='foot'||!inTheHall())return
      // Under the ledge of the screen there is little room above a head.
      const [a,b]=house.from(c.position.x,c.position.z),top=hypot(a,b)>hall.screen-.4?hall.y-.52:99
      if(c.position.y>top){c.position.y=top;c.updateMatrixWorld()}
    },
    get help(){return show.seated?'<kbd>E</kbd> Stand up <kbd>A D W S</kbd> Look around':fine&&g.type==='foot'&&(indoors()||inside())?'<kbd>W A S D</kbd> Walk <kbd>E</kbd> Look, sit <kbd>C</kbd> View <kbd>M</kbd> Map':null},
    get calm(){return !!fine&&(indoors()||inside())},get holding(){return false},
    get held(){return held},get hallOpen(){return hallOpen()},
    // Behind the closed doors of the hall nobody sees the world outside.
    get sealed(){return inTheHall()&&!(swing>0)},
    // One card for both neighbours: what is on today.
    rows(){
      if(!g.clock)return []
      const s=novoState(g.clock),next=s.shows.find(x=>x.at>=g.clock.minute),why=closed(s,g.clock,novoDay),side=g.militaryMuseum?.today?.()||''
      return [{id:'novotheatre-go',name:'Novo Theatre',tag:s.open?next?time(next.at):'Open':s.state==='early'||s.state==='break'?'Opens '+time(s.from):'Closed',
        info:(s.open?next?'Next show: '+next.title[1]+'. Ticket ৳'+price+'.':'The last show has begun.':why?.[1]||'')+(side?' '+side:'')}]
    },
    act(id){
      if(id!=='novotheatre-go')return false
      g.waypoint=g.target={...site.road,name:'Novo Theatre',landmark:'novotheatre'};g.pathTime=0
      g.living.sheet.close?.();g.alert('Novo Theatre pinned on your map');return true
    },
    reset(){if(held){held.node.removeFromParent();held=null}drop();watched=null;final=false;warned=false;late=0;greeted=told=false;note=-9}
  }
}
