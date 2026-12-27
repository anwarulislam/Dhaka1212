// Who is about at the planetarium and in front of the museum next door: the
// guards, a clerk behind the ticket window, school classes with their teacher
// on weekdays, families above all on Friday afternoon and a man with balloons
// at dusk. One crowd serves both houses, so there are never more than sixteen
// people here on High and seven on Performance.
//
// Everybody is a small script: go there, wait, talk, go on. Places are in the
// metres of the planetarium, `a` to the west and `c` to the front.
import * as T from 'three'
import {createCrowd,moves} from './street-crowd.js'
import {gear} from './human-campus.js'
import {rng} from './human-geometry.js'
import {P} from './hall-poses.js'
import {mason} from './sangsad-mason.js'
import {bar,globe} from './novotheatre-parts.js'
import {axis,house,fromSite,gateAt,guardAt,wingAt,booth,desk,hall,wing,dayOf} from './novotheatre-plan.js'
import {museumPosts,museumSights,ways as museumWays,spots as museumSpots,stands as museumStands} from './military-museum-people.js'

const {PI,abs,atan2,cos,exp,floor,hypot,max,min,sin}=Math
const swing=v=>atan2(sin(v),cos(v)),yawOf=(dx,dz)=>atan2(-dx,-dz)
export const limit=quality=>quality==='Performance'?7:16
// Site metres and points on the steps, `r` from the middle and `q` to the west.
export const S=(u,v)=>fromSite(u,v),R=(r,q)=>[r*sin(q),r*cos(q)]
export const face=(from,to)=>yawOf(to[0]-from[0],to[1]-from[1])

// ----- ways, all of them tested against the walls of the plot -----
export const spots={
  street:S(-6,67.6),corner:S(-24,66.9),fore:S(-31.6,60.4),out:S(...gateAt(0,3)),into:S(...gateAt(.2,-3)),court:S(-31,41.5),
  foot:R(39.6,-.56),top:R(30,-.5),porch:wingAt(-1,3.9,2.7),door:wingAt(-1,3.4,-4.6),inside:wingAt(-1,3.4,-9),hallway:[-25.6,4.2],
  pond:S(-9.5,40.6),yard:S(33.5,27.6),drive:S(43,29.5),exit:S(52.8,58),kerb:S(52.8,67.4)}
const {street,corner,fore,out,into,court,foot,top,porch,door,inside,hallway,yard,drive,exit,kerb}=spots
// Along the lowest step, round the white blocks in the middle.
const arc=Array.from({length:9},(_,i)=>R(38.1,-.34+i*.12))
export const ways={
  // In from the avenue to the forecourt, up the steps and into the lobby.
  enter:[street,corner,fore,out,into,court],climb:[court,foot,top,porch,door,inside,hallway],
  // Along the lowest step to the yard in the west, and out by the drive.
  across:[court,foot,...arc,yard,drive],away:[drive,exit,kerb]}
const back=list=>[...list].reverse()
// Along the table with the planets, everybody with a view of the glass.
const planetSpot=i=>wingAt(-1,20.8-i*.98,wing.wall-2.75-.5*(i%2))
const planetYaw=face(wingAt(-1,12,-10),wingAt(-1,12,-7))

// ----- a day -----
// Two classes, one in the morning and one after lunch, on every school day the
// house is open. Each stage lasts until the minute at its end.
export const classes=[585,845]
const stages=[['bus',12],['court',52],['steps',95],['lobby',150],['pond',186],['back',214]]
export function classAt(clock){
  const w=dayOf(clock.ordinal)
  if(w===3||w===5||w===6||clock.eid||clock.adha||clock.hartal)return null
  const from=classes.findLast(m=>clock.minute>=m)
  if(from===undefined)return null
  const t=clock.minute-from,stage=stages.find(([,end])=>t<end)
  return stage?{from,t,stage:clock.rain&&stage[0]!=='back'?'lobby':stage[0]}:null
}
// How many others walk about, by the hour.
export function visitorsAt(clock,open,quality){
  if(!open||clock.rain&&quality==='Performance')return 0
  const w=dayOf(clock.ordinal),m=clock.minute,family=w===5&&m>870||w===6||clock.eid
  const n=family?11:m>930&&m<1170?7:4
  return quality==='Performance'?(family?4:2):clock.rain?3:n
}
export const sells=clock=>clock.minute>=1005&&clock.minute<1245&&!clock.rain&&!clock.hartal

const clips={idle:moves.idle,walk:moves.walk,slow:moves.slow,talk:moves.talk,listen:moves.listen,phone:moves.phone,umbrella:moves.umbrella,sit:moves.sit,
  // Low on a step, the feet two steps further down.
  steps:{seconds:9,frames:16,pose(p,k){
    p.fill(0);const put=(i,...v)=>{for(let j=0;j<v.length;j++)p[i+j]=v[j]},b=.012*sin(k*PI*2)
    put(P.hip,0,.13,.05);put(P.footL,-.13,-.235,-.47,.14,0);put(P.footR,.15,-.235,-.5,-.12,0)
    p[P.turn]=.08;p[P.chest]=-.16+b;p[P.head]=.14+.05*sin(k*PI*2)
    put(P.handL,-.14,.42,-.36);put(P.handR,.15,.43,-.37);put(P.flareL,.2,.2);p[P.curl]=.35;return p}},
  // Both hands hold up a telephone and wait for everybody to smile.
  snap:{seconds:7,frames:14,arms(hand){hand(-1,[-.075,1.43,-.4],.75);hand(1,[.075,1.43,-.4],.75)}},
  // One hand up with the strings.
  strings:{seconds:6,frames:16,arms(hand,k){hand(1,[.2,1.3+.012*sin(k*PI*2),-.27],.95)}},
  points:{seconds:6.4,frames:28,act(u,t){u.talk?.(max(0,.35+.35*sin(t*17)*sin(t*7.3)),t)},arms(hand,k){const q=sin(k*PI)**2;hand(1,[.2+.1*q,1.02+.5*q,-.3-.26*q],.3)}}}
// The second one wears a plain shirt and a card on a ribbon, as staff do.
const bodies=few=>few?[[3],[5],[4],[8]]:[[3],[5],[4],[8],[10],[6,2],[12],[7]]
export const staff=1
const shirts=[0x8fa5b5,0x7b3f3a,0x5f6f86,0xcfc8b4,0x4d5c4a,0xa7927a,0x34435c,0xb08a45,0x2f5f6b],dresses=[0xa83256,0x2f6b8a,0x7a3f8a,0xb9622a,0x2e7d5b,0xc79a3a,0x3b4f8c,0xb57a9a],bright=[0xd9542f,0x2f7fb8,0xe0b52c,0x3c9a5f,0x8a4fa0,0xe06a8f]
const uniform=[0xa9c6df,0x5f86b8]                           // light blue shirts, as in a photograph of the steps

// Balloons on strings above a fist at y 1.3.
export function bunch(){
  const m=mason(),cols=[0xd8262f,0x2468c8,0xf0c020,0x2fa04a,0xe85a9a,0xf07a1e,0xeeeeee],dice=rng(77)
  for(let i=0;i<13;i++){
    const a=i*2.4,r=.2+.42*Math.sqrt(i/13),y=2.35+.5*(1-(r/.62)**2)+.12*dice(),x=r*cos(a),z=r*sin(a),s=.17+.03*dice()
    globe(m,x,y,z,s,'metal',cols[i%7],{n:8,k:6})
    bar(m,[.02*cos(a),1.32,.02*sin(a)],[x*.97,y-s,z*.97],.0035,'plain',0xdad7cc,{n:3})
  }
  return m.geometry()
}

export function createPeople(g,scene,cam,{voice,lines}){
  const root=new T.Group(),few=()=>g.settings.quality==='Performance'
  root.name='Planetarium people';root.position.set(axis.x,0,axis.z);root.rotation.y=axis.yaw
  let crowd=null,cast=[],made='',beat=0,serial=0,group=null,balloons=null,hush=6,dice=rng(41),mark=[0,0],next=false
  const you=()=>house.from(g.pos.x,g.pos.z)
  const level=(a,c,y)=>{const [x,z]=house.to(a,c),h=g.landmarks?.height?.(x,z,y,.1);return typeof h==='number'?h:y}
  const open=([a,c],y)=>{const [x,z]=house.to(a,c),h=g.landmarks?.height?.(x,z,y,.24);return typeof h==='number'&&abs(h-y)<.5}
  // The level on which somebody can stand there, from the platform downwards.
  const stand=(a,c)=>{const [x,z]=house.to(a,c);for(let y=3.1;y>-.2;y-=.4){const h=g.landmarks?.height?.(x,z,y,.1);if(typeof h==='number')return h}return 0}
  // The camera would see somebody appear or vanish there.
  const ahead=new T.Vector3()
  function seen(a,c){
    const [x,z]=house.to(a,c),dx=x-cam.position.x,dz=z-cam.position.z,d=hypot(dx,dz)
    if(d>95||d<.01)return false
    cam.getWorldDirection(ahead);return ahead.x*dx+ahead.z*dz>.42*d
  }
  function start(){
    const low=few(),list=bodies(low)
    made=low?'low':'full'
    crowd=createCrowd(g,root,cam,{name:'Planetarium visitors',clips,room:limit(g.settings.quality),range:low?85:125,sharp:12,
      kinds:list.map(([body,cut=0])=>({body,campus:true,cut})),holds:{bag:gear('bag',0x2f4f7d),red:gear('bag',0x8c2a3a),umbrella:gear('umbrella',0x2e374c),umbrella2:gear('umbrella',0x9c2338)}})
    scene.add(root);root.updateMatrixWorld(true)
  }
  function stop(){
    if(!crowd)return
    crowd.dispose();crowd=null;cast=[];group=null;root.removeFromParent()
    if(balloons){balloons.removeFromParent();balloons.geometry.dispose();balloons.material.dispose();balloons=null}
  }
  const who=(role,k)=>{const n=few()?{man:[0,1],woman:[2,3],elder:[1],boy:[0,1],girl:[2,3]}:{man:[0,4,5],woman:[2,3,7],elder:[6],boy:[0,5],girl:[2,3]},l=n[role];return l[k%l.length]}
  function person(id,role,[a,c],yaw,script,{dye,rest='idle',hold=null,scale,y,kind}={}){
    const seed=serial*7+3,small=role==='boy'||role==='girl'
    const p=crowd.add({kind:kind??who(role,serial),seed,x:a,z:c,y:y??stand(a,c),yaw,rest,gait:'walk',hold,
      dye:dye??(role==='woman'?dresses[seed%8]:small?bright[seed%6]:shirts[seed%9]),scale:scale??(small?.68+.1*dice():role==='woman'?.96:1)})
    serial++
    if(!p)return null
    const m={id,role,p,script:null,path:null,wait:0,speed:0,want:1.1,turn:yaw,over:false}
    m.script=script?.(m)??null;cast.push(m)
    return m
  }
  const leave=m=>{crowd.remove(m.p);cast.splice(cast.indexOf(m),1)}
  const drop=test=>{for(const m of [...cast])if(test(m))leave(m)}

  // One step of somebody's script.
  function live(m,dt,[a,c]){
    const {p}=m
    if(m.wait>0){m.wait-=dt;p.yaw+=swing(m.turn-p.yaw)*(1-exp(-dt*5));return}
    if(!m.path){
      if(!m.script)return
      const {value:s,done}=m.script.next()
      if(done||!s){m.script=null;return}
      if(s.go){m.path=s.go.map(q=>[...q]);m.goal=s.go.at(-1);m.want=s.speed??1.15;m.end=s.yaw;return}
      if(s.rest)p.rest=s.rest
      if(s.y!==undefined)p.y=s.y
      if(s.shift)[p.x,p.z]=s.shift
      if(s.yaw!==undefined)m.turn=s.yaw
      if(s.over){m.over=true;m.script=null;return}
      m.wait=s.wait??1;return
    }
    const [x,z]=m.path[0],dx=x-p.x,dz=z-p.z,d=hypot(dx,dz)
    // Let the player pass. Whoever stands still for long is walked around.
    const px=a-p.x,pz=c-p.z,near=hypot(px,pz),front=near<1.05&&(px*dx+pz*dz)>0
    m.held=front?(m.held||0)+dt:0
    if(m.held>1.1){
      const s=px*dz-pz*dx>0?1:-1,q=[s,-s].map(s=>[p.x-dz/d*s*1.2,p.z+dx/d*s*1.2]).find(q=>open(q,p.y));m.held=0
      if(q){
        // The player may stand on the very corner where the way turns.
        if(m.path.length>1&&hypot(x-a,z-c)<1.1){const o=[x+q[0]-p.x,z+q[1]-p.z];if(open(o,p.y))m.path[0]=o;else m.path.shift()}
        m.path.unshift(q)
      }
    }
    m.speed+=((front?0:m.want)-m.speed)*(1-exp(-dt*5))
    const step=min(d,m.speed*dt)
    if(d<.06+step){m.path.shift();if(!m.path.length){m.path=null;if(m.end!==undefined)m.turn=m.end;m.speed*=.5}return}
    p.x+=dx/d*step;p.z+=dz/d*step;p.y+=(level(p.x,p.z,p.y)-p.y)*(1-exp(-dt*14))
    m.turn=yawOf(dx,dz);p.yaw+=swing(m.turn-p.yaw)*(1-exp(-dt*7))
  }
  // Somebody beside or behind the first one takes the same way.
  function beside(list,side){
    return list.map((p,i)=>{const a=list[max(0,i-1)],b=list[min(list.length-1,i+1)],l=hypot(b[0]-a[0],b[1]-a[1])||1;return [p[0]-(b[1]-a[1])/l*side,p[1]+(b[0]-a[0])/l*side]})
  }

  // ----- a class -----
  const lateral=i=>i<0?0:(i%2?.42:-.42),file=i=>i<0?0:1+floor(i/2)
  function station(stage,i){
    if(i<0)return {bus:[S(39.8,37.5),face(S(39.8,37.5),S(44.6,38))],court:[S(-16.2,38.8),face(S(-16.2,38.8),S(-13.8,34.6))],steps:[R(41.3,-.42),PI-.42+PI],lobby:[wingAt(-1,16.2,-10.6),planetYaw],pond:[S(-13.4,38.4),face(S(-13.4,38.4),S(-9,41))],back:[S(39.8,37.5),0]}[stage]
    const row=floor(i/4),k=i%4-1.5
    if(stage==='bus'||stage==='back'){const at=S(41.8,34+i*.78);return [at,face(at,S(39.8,37.5))]}
    if(stage==='court'){const at=S(-14.1+k*.95+row*.4,35.2-row*.95);return [at,face(at,S(-16.2,38.8))]}
    if(stage==='steps'){const q=-.42+k*.034+row*.012,r=35.86-row*1.25;return [R(r,q),PI+q,row?'steps':'listen']}
    if(stage==='lobby')return [planetSpot(i),planetYaw]
    const at=S(-10.9+i*1.02,42.35-.12*i);return [at,face(at,S(-6,48))]
  }
  const link={'bus>court':[...back(ways.across)],'court>steps':[foot],'steps>lobby':[R(31.5,-.46),...ways.climb.slice(2)],'court>lobby':ways.climb.slice(1),'bus>lobby':[...back(ways.across).slice(0,-1),...ways.climb.slice(2)],
    'lobby>pond':back(ways.climb).slice(0,-1),'lobby>court':back(ways.climb).slice(0,-1),'pond>back':ways.across.slice(1),'lobby>back':[...back(ways.climb).slice(0,-1),...ways.across.slice(2)],'court>back':ways.across.slice(1),'steps>back':ways.across.slice(2),'pond>lobby':ways.climb.slice(1)}
  const rests=(stage,i)=>i<0?{steps:'snap',court:'talk',lobby:'points',pond:'idle'}[stage]||'idle':stage==='steps'?floor(i/4)?'steps':'listen':stage==='pond'&&i%3===1?'talk':'listen'
  // A seat on a step is the edge of that step.
  const seatY=(stage,i)=>{if(stage!=='steps'||i<4)return undefined;const [at]=station(stage,i);return level(at[0],at[1],1.6)+.02}
  function* pupil(m,i){
    let stage=group.stage
    for(;;){
      const [at,yaw]=station(stage,i),y=seatY(stage,i)
      m.p.rest=rests(stage,i);yield {wait:.2,yaw,y}
      while(group&&group.stage===stage)yield {wait:.5+.4*dice(),yaw:yaw+(m.p.rest==='listen'?.35*(dice()-.5):0)}
      if(!group)return
      const next=group.stage,list=link[stage+'>'+next]||[]
      m.p.rest='idle';if(y!==undefined)m.p.y=level(at[0],at[1],1.6)
      yield {wait:.3+file(i)*.62}
      const to=station(next,i)
      yield {go:[...beside(list,lateral(i)),to[0]],yaw:to[1],speed:1.12+.05*(i%3)}
      stage=next
    }
  }
  function school(plan){
    const n=few()?3:7
    if(group&&(!plan||plan.from!==group.from)){
      // On the bus, as soon as nobody looks.
      if(cast.some(m=>m.school&&seen(m.p.x,m.p.z))&&!group.gone)return
      drop(m=>m.school);group=null;return
    }
    if(!plan)return
    if(!group){
      group={from:plan.from,stage:plan.stage,next:9}
      for(let i=-1;i<n;i++){
        const role=i<0?'man':i%3===1?'girl':'boy',[at,yaw]=station(plan.stage,i)
        const m=person(i<0?'teacher':'pupil'+i,role,at,yaw,m=>pupil(m,i),{dye:i<0?0xd9d2bd:uniform[role==='girl'?1:0],hold:i>=0&&i%2===0?i%4?'red':'bag':null,scale:i<0?1:.7+.035*(i*5%4)})
        if(!m)break
        m.school=true
      }
      return
    }
    group.stage=plan.stage
  }

  // ----- everybody else -----
  const chat=(m,s)=>({wait:s,rest:m.i?'listen':'talk'})
  // Every sight has a few places. A group takes one where nobody else stands
  // or is going to, and the first of them chooses for all.
  const pick=(m,q,key,n,at)=>q[key]??=(()=>{
    const a=floor(dice()*n),busy=([x,z])=>cast.some(o=>o.visitor!==m.visitor&&(hypot(o.p.x-x,o.p.z-z)<1.9||o.goal&&hypot(o.goal[0]-x,o.goal[1]-z)<1.9))
    for(let i=0;i<n;i++)if(!busy(at((a+i)%n)))return (a+i)%n
    return a
  })()
  const sights=[
    // Look at the dome, one takes a picture of the other.
    function*(m,side,q){const j=pick(m,q,'dome',3,j=>S(-17.5-j*2.7,41.2+j*.5)),at=S(-17.5-j*2.7+side,41.2+j*.5);yield {go:[at],yaw:face(at,[0,18])};yield {wait:9+6*dice(),rest:m.i?'listen':'phone',yaw:face(at,[0,18])}},
    // Water, from the low wall.
    function*(m,side,q){const j=pick(m,q,'pond',3,j=>S(-7.6+j*3.4,41.6)),at=S(-7.6+j*3.4+side*1.6,41.6);yield {go:[S(-11,39.8),at],yaw:face(at,S(0,52))};yield {...chat(m,12+8*dice()),yaw:face(at,S(0,52))};yield {go:[S(-11,39.8)]}},
    // A seat on the steps, high enough to see the avenue.
    function*(m,side,g){const j=pick(m,g,'steps',3,j=>R(34.6,-.3+j*.07)),q=-.3+j*.07+side*.017,at=R(34.6,q);yield {go:[foot,R(38.05,-.4),at],yaw:PI+q};const y=level(at[0],at[1],1.6);yield {wait:18+16*dice(),rest:'steps',yaw:PI+q,y:y+.02};yield {wait:.4,rest:'idle',y};yield {go:[R(38.05,-.4),foot]}},
    // Inside: the board, the planets, and out again.
    function*(m,side,q){const j=pick(m,q,'board',2,j=>[-28.2+j*3,-3.8+j*.4]),at=[-28.2+j*3+side*.9,-3.8+j*.4],b=wingAt(-1,10+side+j*2.4,-10);yield {go:beside(ways.climb.slice(1),side*.5)};yield {go:[[-27,-1.5],at],yaw:0};yield {...chat(m,10+5*dice()),yaw:0};yield {go:[[-27,-1],b],yaw:planetYaw};yield {...chat(m,10+7*dice()),yaw:planetYaw};yield {go:beside(back(ways.climb).slice(0,-1),-side*.5)}}]
  const otherSights=museumSights(()=>dice(),beside,pick)
  function* visit(m,q,side,inside0){
    const w=beside(q.next?museumWays.enter:ways.enter,side*.8)
    if(!inside0){yield {wait:max(0,m.i*.35)};yield {go:w,speed:q.speed}}
    for(const k of q.plan){yield* (q.next?otherSights:sights)[k](m,side,q);yield {wait:.5+dice(),rest:'idle'}}
    yield {go:q.west?beside([...ways.across,exit,kerb,S(69,67.5)],side*.6):back(w),speed:q.speed}
    yield {over:true}
  }
  // Where somebody may turn up: out of sight, or a good way off while the
  // place fills for the first time, and never on top of somebody else.
  const vacant=(q,fresh)=>(!seen(...q)||fresh&&hypot(q[0]-you()[0],q[1]-you()[1])>38)&&!cast.some(m=>hypot(m.p.x-q[0],m.p.z-q[1])<2.2)
  const stands=[S(-17.5,39),court,S(-9.5,40),S(-22,45),S(-13,46)]
  function party(state,fresh){
    const dayOff=dayOf(g.clock.ordinal)===5||dayOf(g.clock.ordinal)===6||g.clock.eid,n=serial
    // A small class next door: a teacher and five, on a morning or after lunch.
    const lesson=next&&!few()&&classAt(g.clock)&&!cast.some(m=>m.lesson)&&limit(g.settings.quality)-crowd.size>6
    const child=dayOff?dice()<.75:dice()<.3,size=lesson?6:few()?2:child?3:dice()<.7?2:1
    // Those who were here before the player came stand somewhere already.
    const spot=(next?museumStands:stands).filter(q=>vacant(q,fresh)),inside0=spot.length>0&&(fresh||dice()<.5),base=inside0?spot[floor(dice()*spot.length)]:next?museumSpots.street:street
    if(!inside0&&!vacant(base,fresh))return false
    const plan=(next?[0,1,2,3,4]:[0,1,2,3]).sort(()=>dice()-.5).slice(0,1+floor(dice()*2.4)).filter(k=>next||k!==3||state.open)
    if(g.clock.rain)plan.splice(0,9,3);else if(lesson)plan.splice(0,9,...[1,2,3,4].sort(()=>dice()-.5).slice(0,3))
    const q={plan,next,speed:1+.2*dice(),west:!next&&dice()<.4&&!g.clock.rain}
    for(let i=0;i<size;i++){
      const role=lesson?i?i%3===1?'girl':'boy':'man':i===2?dice()<.5?'boy':'girl':i===1?'woman':dice()<.12&&!few()?'elder':'man',side=lesson?i%2?.5:-.5:i===2?.02:i?.5:-.5
      const m=person('visitor'+n+'-'+i,role,[base[0]+side*.8,base[1]+(i>1?.5*floor(i/2):0)],PI,null,{hold:g.clock.rain&&i<2?i?'umbrella2':'umbrella':lesson&&i%2?i%4===1?'bag':'red':null,dye:lesson?i?uniform[role==='girl'?1:0]:0xd9d2bd:undefined})
      if(!m)break
      if(g.clock.rain&&i<2)m.p.gait='umbrella'
      m.i=i;m.visitor=n;m.lesson=!!lesson;m.spread=lesson?(i-2.5)*.8:side;m.script=visit(m,q,side,inside0)
    }
    return true
  }
  const posts=()=>{
    const gate=S(...guardAt),window=S(booth.u-.35,booth.v),list=[['guard','man',gate,face(gate,S(...gateAt(-6,12))),{dye:0x3f5166,kind:staff},()=>true],
      ['clerk','man',window,face(window,S(booth.u+4,booth.v)),{dye:0xd9d6c8,y:.17,kind:staff},s=>s.open]]
    const helper=[desk.a+4.2,desk.c+.35];list.push(['helper','woman',helper,PI,{dye:0x2f6b8a},s=>s.open&&!few()])
    const check=[-hall.wall*cos(hall.door+.16)-.55,hall.wall*sin(hall.door+.16)];list.push(['checker','man',check,PI/2+.5,{dye:0x3c4a5c,kind:staff},(s,indoors)=>s.open&&indoors])
    const seller=S(...gateAt(6.2,3.4));list.push(['seller','man',seller,face(seller,S(...gateAt(0,8))),{dye:0xb08a45,rest:'strings',kind:0},()=>sells(g.clock)])
    return list
  }
  function keep(state,indoors,fresh){
    for(const [id,role,at,yaw,o,test] of next?museumPosts(few()):posts()){
      const m=cast.find(m=>m.id===id),want=test(state,indoors)
      if(want&&!m){if(fresh||!seen(...at)||hypot(at[0]-you()[0],at[1]-you()[1])>70||id==='checker'||id==='helper')person(id,role,at,yaw,null,o)}
      else if(!want&&m&&!seen(...at))leave(m)
    }
  }
  function balloon(){
    const m=cast.find(m=>m.id==='seller')
    if(!m){if(balloons)balloons.visible=false;return}
    if(!balloons){balloons=new T.Mesh(bunch(),new T.MeshStandardMaterial({vertexColors:true,roughness:.28,metalness:0}));balloons.castShadow=!few();balloons.name='Balloons';root.add(balloons)}
    const {p}=m,s=sin(p.yaw),c=cos(p.yaw),x=.2,z=-.27
    balloons.visible=true;balloons.position.set(p.x+c*x+s*z,p.y,p.z-s*x+c*z)
    balloons.rotation.set(.045*sin(g.time*.9),.2*sin(g.time*.21),.05*sin(g.time*.7+1))
  }
  // A few words now and then, when the player is near enough to hear them.
  function talk(dt,[a,c]){
    if((hush-=dt)>0||voice.busy)return
    const near=(id,d=13)=>{const m=cast.find(m=>typeof id==='string'?m.id===id:id(m));return m&&hypot(m.p.x-a,m.p.z-c)<d?m:null}
    const tell=(list,m)=>{hush=14+16*dice();const [x,z]=house.to(m.p.x,m.p.z);for(const l of list)voice.say(l,{x,z,reach:15})}
    const t=near('teacher'),k=near(m=>m.i===2),s=near('seller',11)
    if(t&&group&&['court','steps','pond'].includes(group.stage)&&dice()<.7)return tell(lines.school[{court:floor(dice()*2)+1,steps:3,pond:0}[group.stage]],t)
    if(s&&dice()<.6)return tell([lines.seller[0]],s)
    if(k&&!k.path&&!k.lesson)return tell((next?lines.outside:lines.family)[floor(dice()*3)],k)
    hush=3
  }
  return {
    get crowd(){return crowd},get cast(){return cast},get group(){return group},get size(){return crowd?.size||0},stop,
    get(id){return cast.find(m=>m.id===id)},
    // `state` as in novoState() or museumState(), `on` while the player is near
    // enough, `museum` while that is next door and not here.
    update(dt,{on,state,indoors,hidden,museum=false}){
      if(!on||hidden&&!crowd){if(crowd&&!on)stop();return}
      if(!crowd||made!==(few()?'low':'full')){stop();start()}
      if(!crowd.prepare(!cast.length))return
      const jump=mark[0]!==g.clock.ordinal||abs(g.clock.minute-mark[1])>5||next!==museum;mark=[g.clock.ordinal,g.clock.minute];next=museum
      if(jump){drop(()=>true);group=null;hush=4}
      root.visible=!hidden
      if(hidden)return
      const at=you()
      if((beat-=dt)<=0||jump){
        beat=.35
        const plan=state.open||group?classAt(g.clock):null
        keep(state,indoors,jump||!cast.length)
        if(!museum)school(plan)
        const some=visitorsAt(g.clock,state.open,g.settings.quality)+(next&&!few()&&state.open&&classAt(g.clock)?6:0),have=cast.filter(m=>m.visitor!==undefined).length,free=limit(g.settings.quality)-crowd.size
        if(have<min(some,free+have)&&free>1)for(let i=jump?6:1;i--;)if(cast.filter(m=>m.visitor!==undefined).length<some&&limit(g.settings.quality)-crowd.size>1&&!party(state,jump))break
        drop(m=>m.over||m.visitor!==undefined&&!state.open&&!m.path&&!seen(m.p.x,m.p.z))
      }
      for(const m of cast)live(m,dt,at)
      balloon();talk(dt,at);crowd.update(dt)
    },
    // Nobody walks through somebody else, but one may always step back.
    blocks(x,z,y){
      if(!crowd||!root.visible)return false
      // The camera asks as well, for places further off. It may look past people.
      if(abs(x-g.pos.x)+abs(z-g.pos.z)>1.2)return false
      const [a,c]=house.from(x,z),[p,q]=you()
      return cast.some(m=>{const d=hypot(m.p.x-a,m.p.z-c);return d<.4&&abs(m.p.y-y)<1.4&&d<hypot(m.p.x-p,m.p.z-q)-.002})
    }
  }
}
