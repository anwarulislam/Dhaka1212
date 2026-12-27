// Between the gate of TSC and the hall: groups on their way to the next
// programme, friends on the grass, a table with handbills and the times in
// chalk on the paving. Two rickshaws wait outside. The people belong to the
// crowd of tsc-adda.js. Frame of the plot (u west, v north), see du-plan.js.
import * as T from 'three'
import {forecourt,pavementAt} from './du-plan.js'
import {hashOf} from './hall-crowd.js'
import {P,grass} from './hall-poses.js'
import {gear} from './human-campus.js'
import {createFlow,createWay,walk,yawOf} from './street-flow.js'
import {Batch} from './streetlife-geometry.js'
import {kindOf,listing} from './tsc-board.js'
import {bangla,pace,stampOf} from './programme-clock.js'
import {createVehicle} from './vehicles.js'

const {abs,min,max,hypot,sin,cos,PI,floor}=Math,TAU=PI*2
const face=([a,b],[c,d])=>yawOf(c-a,d-b)

// From the gate through the arcade and round its stairs to the front doors.
export const main=createWay([[.8,33],[.8,14],[3.1,6.5],[3.1,-6.5],[1.9,-16.6],[-2.3,-18.9],[-2.4,-31],[0,-33.5],[7,-33.5]],[2.4,2.2,1.2,1.2,1.3,1.4,1.2,1.1,.9])
// The far ends of the campus paths, behind trees and corners. Nobody appears
// or disappears anywhere else, and never where the player is looking.
export const ends=[
  {id:'west',path:[[33.4,7.5],[6,7.4]],join:[3.1,6.5]},
  {id:'east',path:[[-33.4,7.5],[-.5,7.6]],join:[3.1,6.5]},
  {id:'behind-west',path:[[36.6,-9.4],[5,-9.6]],join:[2.7,-10.5]},
  {id:'behind-east',path:[[-36.6,-9.2],[-7,-9.2],[-5.3,-17.8]],join:[-2.35,-20.8]},
  {id:'canteen',path:[[-13.5,-54.4],[-13.4,-50.2],[-4,-49.6],[-3.2,-36.4]],join:[-2.4,-30.8]}
].map(e=>({...e,s:main.near(...e.join).s}))
// Friends on the grass. One place in every circle is left for the visitor, on
// the side of the path. `dry` is the way to the roof when it rains.
export const circles=[
  {id:'elm',at:[-10.4,24.6],r:1.02,places:6,open:-PI/2,dry:[[-6.5,21],[-6.3,12.4],[-3.4,7.7],[-3.8,3.6]]},
  {id:'guitar',at:[10.6,25],r:1,places:5,open:PI/2,dry:[[6.4,21],[5.6,12.6],[3.7,7.6],[4,3.6]]},
  {id:'readers',at:[-14.4,-33.4],r:1.04,places:6,open:-PI/2,dry:[[-11,-42],[-10.7,-50.4]]}
].map(c=>({...c,seats:Array.from({length:c.places},(_,i)=>{const a=c.open+i*TAU/c.places;return [c.at[0]-c.r*sin(a),c.at[1]+c.r*cos(a)]})}))
// Under the arcade and the canteen roof.
const sides=[-1,1],roof={
  elm:[3.7,2.3,.9,-.5,-1.9].map(v=>[-5.75,v]),
  guitar:[3.6,2.2,.8,-.6].map(v=>[5.75,v]),
  readers:[-16.4,-14.9,-12.1,-10.7,-9.3].map(u=>[u,-53.6])
}
export const table={u:-4.15,v:27.2,w:.56,l:1.3,student:[-4.78,27.2]}
export const chalk={u:.7,v:22.6,w:3.6,h:2.7}
// Along the slanting edge of the pavement, past the van. In front of the gate
// they hid the programme board or stood among the students who gather to march.
export const stand=[{u:13.5,v:40.4,yaw:2.43},{u:15.6,v:37.95,yaw:2.4}]

// How many are out. The afternoon is for adda, the morning for reading.
export function lawnPlan(clock,quality){
  const few=quality==='Performance',m=clock.minute,wet=!!clock.rain
  const afternoon=m>=930&&m<1260,morning=m>=600&&m<930
  const seated=wet?{}:afternoon?(few?{elm:3}:{elm:5,guitar:4,readers:m<1110?5:0}):morning?(few?{elm:2}:{elm:3,readers:5}):{}
  // In Ramadan the grass fills up for iftar and empties before.
  if(clock.ramadan&&!wet&&m>=1000&&m<1130)Object.assign(seated,few?{elm:3}:{elm:5,guitar:4})
  // The stalls of the fair stand where these two circles sit.
  if(clock.bookFair||clock.boishakh){delete seated.elm;delete seated.guitar}
  return {seated,groups:few?2:5,most:few?9:30,handbills:m>=600&&m<1230&&!clock.eid,strollers:m<360||m>=1350?0:few?1:2}
}

const smooth=t=>{t=min(1,max(0,t));return t*t*(3-2*t)}
const mouth=(u,t)=>u.talk?.(max(0,.35+.35*sin(t*17)*sin(t*7.3)),t)
// What the students of this crowd can do besides standing about.
export const clips={
  floor:{seconds:7.4,frames:18,pose(p,k){
    grass(p,k*TAU);p[P.chest+1]=.07*sin(k*TAU);p[P.head+1]=.3*sin(k*TAU+.6);p[P.head]=.1+.05*sin(2*k*TAU)
  }},
  tells:{seconds:5.6,frames:34,act:mouth,pose(p,k){
    const a=sin(k*TAU),b=sin(k*TAU*3)
    grass(p,k*TAU);p[P.chest]=-.2;p[P.chest+1]=.1*a;p[P.head+1]=.26*a;p[P.head]=.12+.04*b
    p[P.handR]=.24+.05*a;p[P.handR+1]=1.2+.09*b;p[P.handR+2]=-.36
    p[P.handL]=-.2;p[P.handL+1]=1.12+.06*sin(k*TAU*2+1);p[P.handL+2]=-.34;p[P.curl]=.12;p[P.smile]=.5
  }},
  reads:{seconds:9,frames:16,pose(p,k){
    grass(p,k*TAU);p[P.chest]=-.22;p[P.head]=-.32+.04*sin(k*TAU)
    p[P.handL]=-.13;p[P.handR]=.13;p[P.handL+1]=p[P.handR+1]=1.09;p[P.handL+2]=p[P.handR+2]=-.34;p[P.curl]=.6
  }},
  strums:{seconds:2.4,frames:22,pose(p,k){
    grass(p,k*TAU);p[P.chest]=-.12;p[P.head]=-.16+.06*sin(k*TAU);p[P.head+1]=.24
    p[P.handL]=-.44;p[P.handL+1]=1.3;p[P.handL+2]=-.27
    p[P.handR]=.13;p[P.handR+1]=1.12+.045*sin(k*TAU*2);p[P.handR+2]=-.37;p[P.flareR]=.5;p[P.curl]=.65
  }},
  offer:{seconds:3,frames:26,arms(hand,k){
    const r=smooth(k<.5?k*3:(1-k)*3)
    hand(-1,[-.13,1.07,-.27],.6);hand(1,[.21-.03*r,.98+.16*r,-.2-.32*r],.55)
  }},
  brolly:{gait:1.3,frames:24,arms:hand=>hand(1,[.222,1.17,-.24],.9)},
  hurry:{gait:1.9,frames:24}
}
function guitar(){
  // Across the lap, neck to the player's left, strings to the front.
  const b=new Batch(),tilt=.3,c=cos(tilt),s=sin(tilt),at=(x,y,z)=>[.07+x*c+y*s,.13-x*s+y*c,-.27+z]
  const ring=(x,r,z,d,col)=>b.tube(at(x,0,z),at(x,0,z-d),r,col,18,r,true)
  ring(.05,.185,.05,.085,0x7a3f1d);ring(-.16,.14,.05,.085,0x7a3f1d)
  ring(.05,.178,-.034,.006,0xc98a48);ring(-.16,.133,-.034,.007,0xc98a48);ring(-.06,.045,-.041,.003,0x201511)
  b.tube(at(-.24,0,-.03),at(-.72,0,-.03),.026,0x3c2416,8,.022,true)
  b.tube(at(-.72,0,-.02),at(-.86,.01,-.005),.036,0x2b1a11,8,.03,true)
  for(let i=0;i<4;i++){const y=(i-1.5)*.011;b.tube(at(.12,y,-.052),at(-.74,y,-.058),.0012,0xe6ddc8,3)}
  return b.geometry()
}
function papers(b,x,y,z,w,d,n,col=0xf3ecd9){for(let i=0;i<n;i++)b.box(x+.004*sin(i*2.7),y+i*.012,z+.004*cos(i*3.1),w,.011,d,i%3?col:0xe7dcc0)}
function handbills(){const b=new Batch();papers(b,-.2,.7,-.13,.15,.21,3);return b.geometry()}
let made=null
export function holds(){
  const own=geometry=>({geometry})
  return made??={bagA:gear('bag',0x5a4142),bagB:gear('bag',0x2f4358),bagC:gear('bag',0x335645),book:gear('book',0x9c2338),
    brolly:gear('umbrella',0x2e374c),brollyB:gear('umbrella',0x9c2338),
    guitar:{...own(guitar()),bone:'chest',at:[0,1,0]},bills:{...own(handbills()),bone:'leftHand'}}
}

function furniture(){
  const b=new Batch(),{u,v,w,l}=table,cloth=0x8c2f2a
  // Cloth over a folding table: magazines, handbills under stones, a tin.
  for(const a of sides)for(const c of sides)b.box(u+a*(w/2-.05),.34,v+c*(l/2-.08),.035,.68,.035,0x6d7274)
  b.box(u,.72,v,w,.035,l,cloth)
  b.box(u+w/2+.006,.47,v,.012,.5,l+.02,cloth);b.box(u+w/2+.013,.24,v,.006,.03,l+.02,0xe6ba68)
  papers(b,u+.08,.742,v-.4,.2,.28,6);papers(b,u+.08,.742,v-.05,.2,.28,4,0xf6d9c4);papers(b,u-.1,.742,v+.34,.18,.25,9,0xcfe0d2)
  b.oval(u+.09,.822,v-.4,.045,.028,.04,0x8d8577,7);b.oval(u+.08,.8,v-.05,.04,.026,.038,0x6f6a60,7)
  b.tube([u-.14,.74,v],[u-.14,.86,v],.045,0x3d6f86,10,.045,true)
  // Books of the reading circle, in the middle of the grass.
  const [x,z]=circles[2].at
  for(const [i,col] of [0x9c2338,0x2f5b8a,0xd9a441,0x3b6b4f,0x5b3f6b].entries())b.box(x+.03*sin(i*3),.045+i*.034,z+.03*cos(i*2),.17,.032,.24,col)
  b.box(x+.36,.045,z-.2,.15,.03,.22,0xb8552e)
  return b.geometry()
}
const letters='"Noto Sans Bengali Variable","Noto Sans Bengali","DM Sans Variable",sans-serif'
// Written by hand every day: what comes next, and an arrow round the corner.
export function drawChalk(ctx,rows,W=1024,H=768){
  ctx.clearRect(0,0,W,H)
  // A thin wash of dark paint first. Chalk alone does not show on pale tiles.
  ctx.fillStyle='rgba(38,50,48,.8)'
  ctx.beginPath()
  for(let i=0;i<=72;i++){
    const a=i/72*TAU,k=(abs(cos(a))**6+abs(sin(a))**6)**(-1/6),r=.955+.022*sin(i*2.3)+.02*sin(i*5.1)
    ctx.lineTo(W/2+W/2*r*k*cos(a),H/2+H/2*r*k*sin(a))
  }
  ctx.fill()
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineCap='round'
  const next=rows.find(r=>r.when!=='now')||rows[0],white='rgba(250,248,238,.95)',yellow='rgba(255,221,120,.95)',pink='rgba(246,170,178,.95)'
  const petals=(x,y,r,n,col)=>{
    ctx.strokeStyle=col;ctx.lineWidth=6
    for(let i=0;i<n;i++){const a=i*TAU/n;ctx.beginPath();ctx.ellipse(x+cos(a)*r*.62,y+sin(a)*r*.62,r*.36,r*.15,a,0,TAU);ctx.stroke()}
    ctx.beginPath();ctx.arc(x,y,r*.2,0,TAU);ctx.stroke()
  }
  for(const s of sides){petals(W/2+s*430,92,74,8,pink);petals(W/2+s*430,H-92,74,8,yellow)}
  const write=(text,y,size,col,weight=800)=>{ctx.font=weight+' '+size+'px '+letters;ctx.fillStyle=col;ctx.fillText(text,W/2,y,760)}
  if(!next){write('কাল আবার দেখা হবে',H*.42,92,white);write('See you tomorrow',H*.58,50,yellow,600)}
  else{
    write(next.when==='now'?'এখন চলছে':'আজ '+bangla(stampOf(next.start)),110,112,yellow)
    write(next.item.bn,258,82,white)
    write(kindOf(next.item)[0]+'  ·  টিএসসি মিলনায়তন',368,50,white,600)
    write(next.item.en+'  ·  '+stampOf(next.start),440,38,pink,600)
  }
  // Straight on through the arcade, then right.
  ctx.strokeStyle=yellow;ctx.lineWidth=20
  ctx.beginPath();ctx.moveTo(W/2-150,H-60);ctx.lineTo(W/2-150,H-170);ctx.quadraticCurveTo(W/2-150,H-226,W/2-90,H-226);ctx.lineTo(W/2+150,H-226);ctx.stroke()
  ctx.beginPath();ctx.moveTo(W/2+96,H-276);ctx.lineTo(W/2+160,H-226);ctx.lineTo(W/2+96,H-176);ctx.stroke()
  // Shoes have been over it since the morning.
  ctx.globalCompositeOperation='destination-out'
  for(let i=0;i<150;i++){
    const n=sin(i*91.7)*43758.5,m=sin(i*37.1)*9631.7,x=(n-floor(n))*W,y=(m-floor(m))*H
    ctx.fillStyle='rgba(0,0,0,'+(.1+.22*(n*3-floor(n*3)))+')'
    ctx.beginPath();ctx.ellipse(x,y,9+34*(m*5-floor(m*5)),4+9*(n*7-floor(n*7)),n%3,0,TAU);ctx.fill()
  }
  ctx.globalCompositeOperation='source-over'
}

export function createLawn(g,site,plot,{student,flat,cam,sound,voice}){
  const few=g.settings.quality==='Performance',flow=createFlow(main,{seed:19}),feeding=[],seats=[],things=new T.Group(),bikes=[]
  let crowd=null,crier=null,ink=null,plan=null,send=0,out=0,stroll=6,n=0,wash=1,key='',music=null,turn=0,teller=null,inside=false
  things.name='TSC lawn'
  // Is this place in the picture? A corner of the building counts as hidden.
  function seen([u,v]){
    if(!cam?.matrixWorld)return false
    const w=site.world([u,v]),e=cam.matrixWorld.elements,dx=w.x-e[12],dz=w.z-e[14],d=hypot(dx,dz),[a,b]=site.local(e[12],e[14])
    if(d>46||b>7&&v<-7&&abs(a)<31||b<-7&&v>7&&abs(a)<31)return false
    return d<5||-(dx*e[8]+dz*e[10])>.5*d*hypot(e[8],e[10])
  }
  const unseen=not=>{
    const list=ends.filter(e=>e.id!==not&&!seen(e.path[0]))
    return list[hashOf('end'+n)%list.length]||null
  }
  const total=()=>flow.size+feeding.length+seats.length+(crier?1:0)
  const wet=()=>!!g.clock.rain
  function dressed(p){
    if(wet()&&p.seed%4){p.hold=p.seed%2?'brolly':'brollyB';p.gait='brolly'}
    else{p.hold=p.seed%5?['bagA','bagB','bagC'][p.seed%3]:null;p.gait=wet()?'hurry':'walk'}
    return p
  }
  // Two to four people side by side. `goal` is a place on the main way, or
  // null for its end, and `then` gets everybody who has arrived there.
  function group(size,from,goal,then){
    if(!from||total()+size>plan.most)return false
    const speed=wet()?1.75:1.2+.012*(n%9),inward=from==='hall'?false:goal===null||goal>from.s
    for(let i=0;i<size;i++){
      const row=floor(i/3),k=i%3-(min(3,size)-1)/2,keep=-(.5+.42*k),lag=row*.95+.22*(i%2)
      const spot=from==='hall'?[7-lag,-33.5]:from.path[0],next=from==='hall'?[0,-33.5]:from.path[1]
      const p=student('w'+n++,spot,'idle',face(spot,next))
      if(!p)return i>0
      dressed(p);p.bound=goal===null
      const to={goal,then,dir:inward?1:-1}
      if(from==='hall')ride(p,{...to,s:main.length-lag,speed,keep})
      else{
        // Next to each other on the way in, whichever way that way runs.
        const dx=next[0]-spot[0],dz=next[1]-spot[1],l=hypot(dx,dz),a=k*.64
        const shift=([x,z],back=0)=>[x-dz/l*a-dx/l*back,z+dx/l*a-dz/l*back]
        ;[p.x,p.z]=shift(spot,lag);p.px=p.x;p.pz=p.z
        p.path=from.path.slice(1).map(q=>shift(q));feeding.push({p,speed,arrive:()=>ride(p,{...to,s:from.s,speed,keep})})
      }
    }
    return true
  }
  function ride(p,{s,dir,speed,keep,goal,then}){
    const near=main.near(p.x,p.z),m=flow.add(p,{s:abs(near.s-s)<6?near.s:s,dir,speed,keep,o:abs(near.s-s)<6?near.o:undefined,end:()=>{then(p);return false}})
    m.goal=goal;m.then=then
  }
  // From the main way along one of the paths until nobody can see them.
  function gone(p,to){
    to=to||unseen()||ends[p.seed%ends.length]
    p.path=[...to.path].reverse().map(([x,z])=>[x+.3*sin(p.seed),z+.35*cos(p.seed)]);p.face=null
    feeding.push({p,speed:1.25,arrive(){
      if(seen([p.x,p.z])&&(p.stay=(p.stay||0)+1)<900)return true
      crowd.remove(p)
    }})
  }
  const exit=()=>unseen()||ends[n%ends.length]
  // Somebody who comes to the gate, and somebody who has eaten and goes.
  function visitor(then){const from=unseen();return !!from&&group(1,from,0,then)}
  function take(p){const to=exit();dressed(p);ride(p,{s:0,dir:1,speed:1.22,keep:-.4,goal:to.s,then:q=>gone(q,to)})}

  function people(dt,state){
    const {slot,next}=state,clock=g.clock
    const soon=next?(next.start-clock.minute)*pace:Infinity,after=slot?.item.kind==='changeover'&&state.index>0?state.t:Infinity
    // The walk takes a minute, so the first ones start during the applause.
    if((send-=dt)<0&&!inside){
      send=1.5
      const bound=[...feeding,...flow.list].filter(q=>q.p.bound).length
      if(soon<84&&soon>18&&bound<plan.groups*3){
        if(group(2+n%3,unseen('canteen')||unseen(),null,p=>crowd.remove(p)))send=few?17:9
      }
    }
    if((out-=dt)<0&&!inside&&after<30){
      out=few?14:7
      const to=exit();group(2+n%2,'hall',to.s,p=>gone(p,to))
    }
    if((stroll-=dt)<0){
      stroll=few?26:15+n%7
      const from=unseen(),to=from&&ends.filter(e=>e.id!==from.id&&abs(e.s-from.s)>6)[n%3]
      if(to&&flow.size<plan.strollers*3)group(1+n%2,from,to.s,p=>gone(p,to))
    }
  }
  function sitDown(){
    for(const c of circles){
      const want=plan.seated[c.id]||0,there=seats.filter(q=>q.c===c)
      if(there.length<want&&total()<plan.most){
        const i=c.seats.findIndex((s,k)=>k>0&&!there.some(q=>q.i===k))
        if(i<1)continue
        // Men and women take turns, so every voice of a talk finds a face.
        const p=student('lawn'+c.id+i,c.seats[i],'floor',face(c.seats[i],c.at),i+circles.indexOf(c))
        if(!p)return
        const role=c.id==='readers'?(i%3?'reads':'floor'):c.id==='guitar'&&i===2?'strums':'floor'
        p.hold=role==='reads'?'book':role==='strums'?'guitar':null
        seats.push({p,c,i,role,wet:0});return
      }
      if(there.length>want&&!wet()){
        const q=there.at(-1);seats.splice(seats.indexOf(q),1)
        if(seen(q.c.seats[q.i])){q.p.rest='idle';q.p.hold='bagA';gone(q.p)}else crowd.remove(q.p)
        return
      }
    }
  }
  // Rain: up from the grass and under the next roof. They come back later.
  function weather(q,dt){
    const rain=wet(),roofed=roof[q.c.id][(q.i-1)%roof[q.c.id].length]
    if(rain&&!q.dry){q.dry=true;q.wet=22+q.i*2;q.p.gait='hurry';q.p.path=[...q.c.dry,roofed];q.p.face=roofed[1]<-20?0:roofed[0]<0?-PI/2:PI/2;q.p.rest='idle'}
    else if(!rain&&q.dry&&!q.p.path&&(q.wet-=dt)<0){q.dry=false;q.p.gait='walk';q.p.path=[...[...q.c.dry].reverse(),q.c.seats[q.i]];q.p.face=face(q.c.seats[q.i],q.c.at)}
  }
  function circle(dt,speaker){
    if((turn-=dt)<0){turn=3.4+n%4*.9;const talkers=seats.filter(q=>q.role==='floor'&&!q.dry);teller=talkers[floor(g.time*1.7)%max(1,talkers.length)]?.p}
    for(const q of seats){
      weather(q,dt)
      const there=walk(q.p,dt,q.dry?2:1.25)
      q.p.y=flat(q.p.x,q.p.z)
      if(!there)continue
      // Nobody on the grass talks over somebody the player can hear.
      const talks=speaker!==undefined?q.p===speaker:q.p===teller
      q.p.rest=q.dry?(talks||q.i%2?'talk':'idle'):talks?'tells':q.role==='floor'?'floor':q.role
    }
    const player=seats.find(q=>q.role==='strums'&&!q.dry&&!q.p.path)
    if(music)music.on=!!player&&speaker===undefined
  }
  function handbill(){
    if(!plan.handbills){if(crier&&!seen([crier.x,crier.z])){crowd.remove(crier);crier=null}return}
    if(!crier){
      crier=student('crier',table.student,'idle',-PI/2,3)
      if(crier)crier.hold='bills'
      return
    }
    const rain=wet()
    if(rain!==!!crier.dry){crier.dry=rain;crier.path=rain?[[-5.9,20],[-5.9,12],[-3.4,7.7],[-3.7,4.4],[-4.1,-4.4]]:[[-3.7,4.4],[-3.4,7.7],[-5.9,12],[-5.9,20],table.student];crier.face=-PI/2;crier.gait=rain?'hurry':'walk'}
    if(!crier.path&&!rain&&crier.clip!=='offer'&&flow.list.some(m=>abs(main.at(m.s).z-table.v)<1.1&&m.v>.3))crowd.play(crier,'offer')
  }

  // Yields between the pieces, so that they can be made one a frame.
  function* wake(people){
    crowd=people
    const prop=new T.Mesh(furniture(),new T.MeshStandardMaterial({vertexColors:true,roughness:.85,side:T.DoubleSide}))
    prop.position.y=-forecourt.y+.02;prop.castShadow=!few;prop.receiveShadow=true;things.add(prop);plot.add(things);yield
    const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=768
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
    ink=new T.Mesh(new T.PlaneGeometry(chalk.w,chalk.h),new T.MeshStandardMaterial({map,transparent:true,roughness:1,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}))
    ink.rotation.x=-PI/2;ink.position.set(chalk.u,-forecourt.y+.05,chalk.v);ink.renderOrder=1;ink.userData={canvas,map};things.add(ink)
    yield
    for(const [i,s] of (few?stand.slice(0,1):stand).entries()){
      const car=createVehicle('rickshaw',[0xc8233f,0x1f7a4d][i])
      car.position.set(s.u,pavementAt(s.u,s.v)-forecourt.y,s.v);car.rotation.y=s.yaw;things.add(car);bikes.push(car);yield
    }
    const at=site.world(circles[1].at);music=sound.place({kind:'guitar',x:at.x,z:at.z,reach:15,level:.42,on:false})
  }
  function write(state,dt){
    // Rain takes the chalk off. Somebody writes it again the next day.
    if(wet())wash=max(.1,wash-dt*.03)
    const rows=listing(state,g.clock.minute),now=g.clock.ordinal+rows.slice(0,2).map(r=>r.when+r.item.id+floor(r.start)).join()
    if(now!==key){
      if(key.split('.')[0]!==String(g.clock.ordinal)||!wet())wash=1
      key=now;drawChalk(ink.userData.canvas.getContext('2d'),rows);ink.userData.map.needsUpdate=true
    }
    ink.material.opacity=wash*.92
  }
  function update(dt,{state,within=false,speaker}={}){
    if(!crowd)return
    inside=within;plan=lawnPlan(g.clock,g.settings.quality)
    if(!state)return
    write(state,dt)
    if(crowd.kinds>5){people(dt,state);sitDown();handbill()}
    for(let i=feeding.length;i--;){
      const f=feeding[i],{p}=f
      const there=walk(p,dt,f.speed);p.y=flat(p.x,p.z)
      if(there&&!f.arrive())feeding.splice(i,1)
    }
    const at=site.local(g.pos.x,g.pos.z)
    flow.update(dt,g.type==='foot'&&!g.seat?at:null)
    for(let i=flow.list.length;i--;){
      const m=flow.list[i]
      m.p.y=flat(m.p.x,m.p.z)
      if(m.goal!=null&&m.goal>0&&(m.s-m.goal)*m.dir>=0){flow.remove(m);m.then(m.p)}
    }
    circle(dt,speaker)
    if(crier){walk(crier,dt,1.7);crier.y=flat(crier.x,crier.z);crier.rest='idle'}
    for(const b of bikes)b.visible=g.clock.minute>=400&&g.clock.minute<1400
  }
  const reach=([u,v])=>{const [a,b]=site.local(g.pos.x,g.pos.z);return hypot(a-u,b-v)}
  // The empty place of a circle where somebody would make room.
  const free=()=>circles.find(c=>seats.filter(q=>q.c===c&&!q.dry&&!q.p.path).length>1&&reach(c.seats[0])<1.7)||null
  const block=(a,b,s)=>{const c=cos(s.yaw),k=sin(s.yaw),x=a-s.u,z=b-s.v;return abs(x*c-z*k)<.8&&abs(x*k+z*c)<1.45}
  return {
    wake,update,visitor,take,free,seats,flow,
    rings:()=>circles.map(c=>({at:c.at,floor:true,people:seats.filter(q=>q.c===c&&!q.dry&&!q.p.path).map(q=>q.p)})),
    nearBills:()=>!!crier&&!crier.path&&reach([crier.x,crier.z])<2.3,
    give(){if(crier)crowd.play(crier,'offer')},
    blocked(a,b){
      return abs(a-table.u)<table.w/2+.26&&abs(b-table.v)<table.l/2+.26||bikes.some((c,i)=>c.visible&&block(a,b,stand[i]))||
        !!crier&&!crier.path&&hypot(a-crier.x,b-crier.z)<.4||seats.some(q=>!q.p.path&&hypot(a-q.p.x,b-q.p.z)<(q.dry?.36:.52))
    },
    clear(){flow.clear();feeding.length=seats.length=0;crier=null;send=out=0;stroll=6},
    release(){
      if(!crowd)return
      this.clear();crowd=null;music?.end();music=null;key='';wash=1
      for(const c of bikes.splice(0))c.removeFromParent()
      for(const m of [...things.children])if(m.isMesh){m.geometry.dispose();m.material.map?.dispose();m.material.dispose()}
      things.clear();things.removeFromParent();ink=null
    },
    get count(){return total()},get crier(){return crier}
  }
}
