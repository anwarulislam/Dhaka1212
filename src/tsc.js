// The TSC auditorium: a programme that runs by the calendar, students who
// come and go, a seat for the visitor and a microphone you can hear from the
// gate. The food and the tea outside are in tsc-adda.js.
import * as T from 'three'
import {cast,programmes} from './tsc-programmes.js'
import * as lines from './tsc-lines.js'
import {clipAt,createProgrammeClock,doorstep,isAct,isPause,lineAt,publicHours,stampOf} from './programme-clock.js'
import {schedule} from './dhaka-calendar.js'
import {createPlayer} from './programme-player.js'
import {hallModel} from './tsc-model.js'
import {askers,bodyReady,createAudience,createPerson,fillSeats,hashOf,lookOf,spotOf,turnout,wayIn,wayOut,wing} from './hall-crowd.js'
import {caption,captionBusy,createLineVoice,nameOf} from './living-voice.js'
import {boardPage,createBoards,kindOf,listing} from './tsc-board.js'
import {createAdda} from './tsc-adda.js'
import {complete,underway} from './build-ahead.js'
import {footing,open,roomView,seatNear,seatedView,soundAt,speakerView,underVault,within,zoneOf} from './tsc-house.js'
import {hall,boards,seatById,seating,stage,toHall,toPlot} from './du-plan.js'

const {max,min,hypot}=Math
const wake=92,rest=128                                // metres from the hall
const company=7                                       // speakers with a body at one time
const swing=v=>Math.atan2(Math.sin(v),Math.cos(v))

export function createTsc(g,scene,cam){
  const site=g.landmarks?.byId?.get('tsc')
  if(!site)return {}
  const clock=createProgrammeClock(programmes),spot={},sound={},shot={eye:[],at:[],fov:48}
  const root=new T.Group(),v=new T.Vector3(),w=new T.Vector3()
  const centre=site.world(hall.at),turn=site.yaw+hall.yaw
  root.name='TSC hall life';root.position.set(centre.x,0,centre.z);root.rotation.y=turn;root.visible=false
  const player=createPlayer(g.mixer,{where,owner:g}),voice=createLineVoice(g,'audio/tsc/')
  const adda=createAdda(g,scene,site,{voice,cam})
  let state=null,zone='away',at=[0,0],stamp=0,minutes=0
  let notice=null,audience=null,detail='',build=0,queue=[]
  const troupe=new Map(),leaving=[],guests=[]
  let roster='',house='',wanted=null,fill=null,step=0,direct=true
  let seat=null,view=0,focus=null,focusFor=0,moodName='',moodLevel=0,lastT=0,dark=false,murmur=0
  let struck=null,began,chairs=Infinity
  let listened=0,listening='',saved=0,clapIn=0
  let usher=null,was='away',quietFor=0,stayed=0,said=0
  const world=(x,z)=>site.world(toPlot(x,z))
  const life=()=>g.ledger?.living
  const day=()=>g.clock.ordinal-(life()?.base||0)
  const read=()=>clock.now(g.clock,life()?.base||0,life()?.talk)
  const seated=()=>!!seat&&g.seat===seat
  const inside=()=>within(zone)

  // What the microphone carries right now, for the player of the sound.
  function where(out){
    const slot=state?.slot
    out.frozen=performance.now()-stamp>240
    if(!slot){out.clip=out.next=null;return}
    clipAt(slot.item,state.t,spot)
    out.clip=slot.item.silent?null:spot.clip?.id||null
    out.offset=spot.offset;out.left=spot.left
    out.next=spot.next?.id||state.plan[state.index+1]?.item.clips[0]?.id||null
  }

  // Who is on the stage. During a changeover the next speakers walk on
  // before the last seconds, and a questioner finds a seat well ahead.
  function onStage(){
    const out=new Map(),{slot,t,next}=state
    if(!slot)return out
    const add=(item,test)=>{
      let n=isAct(item)?0:2
      for(const [id,place] of Object.entries(item.people||{})){
        const k=place==='floor'?n++:0
        if(!out.has(id)&&out.size<company&&test(place))out.set(id,{place,n:k})
      }
    }
    if(slot.item.kind!=='changeover'){add(slot.item,()=>true);return out}
    const left=slot.item.seconds-t
    if(left>5)add(slot.item,()=>true)
    if(next)add(next.item,place=>place==='floor'||left<12)
    return out
  }
  function arrive(id,{place,n},now){
    if(troupe.has(id))return
    const p=createPerson(root,'TSC '+id,lookOf(id,cast[id]?.female))
    const to=spotOf(place,n,id=>!mine(id)&&!asks(id))
    p.role=place;p.seat=to.seat||null;p.mic=true
    if(now)p.place(to)
    else if(place==='floor'){const path=wayIn(to.seat);p.place({x:path[0][0],z:path[0][1],yaw:0,kind:'way'});p.go(path.slice(1),to)}
    else{
      const [out,edge]=wing(to.x>.1?1:-1)
      p.place({x:out[0],z:out[1],yaw:0,kind:'way'});p.go([edge,[to.x*1.08,to.z-(to.kind==='desk'?.1:.8)]],to)
    }
    troupe.set(id,p)
  }
  function dismissPerson(id,now){
    const p=troupe.get(id)
    if(!p)return
    troupe.delete(id)
    if(now)return p.dispose()
    if(p.seat)p.go(wayOut(p.seat))
    else{const [out,edge]=wing(p.actor.position.x>0?1:-1);p.go([edge,out])}
    leaving.push(p)
  }
  function followStage(now){
    const want=onStage(),key=[...want].map(([id,s])=>id+s.place).join()
    if(key===roster)return
    roster=key
    queue=queue.filter(q=>!q.actor)
    for(const id of [...troupe.keys()])if(!want.has(id))dismissPerson(id,now)
    for(const [id,to] of want)if(!troupe.has(id))queue.push({actor:true,look:lookOf(id,cast[id]?.female),run:()=>arrive(id,to,now)})
  }

  // Who is in the rows. The same day and item always fill the same seats.
  function followHouse(now){
    const {slot,index,next}=state
    const item=!slot?null:isPause(slot.item)?next?.item||slot.item:slot.item
    const key=item?day()+':'+item.id+':'+(isPause(slot.item)&&next?state.plan.indexOf(next):index):'none'
    if(key===house&&!now)return
    house=key;direct=now||!inside()
    const count=item?turnout(item.kind,g.settings.quality):0
    // Whoever sits stays for the next talk, others only come or go to fit it.
    const seats=fillSeats(count,hashOf(key)%997).map(s=>s.id).filter(id=>!askers.includes(id)),stays=direct?[]:[...audience?.taken.keys()||[]].slice(0,seats.length)
    fill=new Set([...stays,...seats.filter(id=>!stays.includes(id))].slice(0,seats.length))
    wanted=[...fill].filter(id=>!stays.includes(id))
  }
  const mine=id=>{
    if(!seated())return false
    const s=seat.hall
    // The camera hangs over the seat behind, so that one stays empty.
    return id===s.id||id==='r'+(s.row+2)+'-'+s.n
  }
  const asks=id=>{for(const p of troupe.values())if(p.seat?.id===id)return true}
  const free=id=>!audience?.taken.has(id)&&!guests.some(q=>q.seat.id===id)&&!asks(id)
  // For the player also not right in front of somebody with a question.
  const vacant=id=>free(id)&&!asks(id.replace(/^r(\d+)/,(_,row)=>'r'+(+row+1)))
  // Nobody has to climb over a neighbour on the way to the aisle.
  function wayClear(s){
    const middle=Math.abs(s.aisle[0])<1,left=s.n<=seating.side
    const step=left===middle?1:-1,end=left?(middle?seating.side:1):(middle?seating.side+1:seating.side*2)
    for(let n=s.n+step;step>0?n<=end:n>=end;n+=step){
      const id='r'+(s.row+1)+'-'+n
      if(audience.taken.has(id)||seated()&&seat.hall.id===id)return false
    }
    return true
  }
  function seen(s){
    root.localToWorld(v.set(s.x,s.y+1,s.z)).sub(eye.position)
    eye.getWorldDirection(w)
    return v.dot(w)>.42*v.length()
  }
  let eye=null
  function settleHouse(dt){
    if(!audience?.ready||!fill)return
    if(direct){
      let n=24
      for(const id of [...audience.taken.keys()])if(!fill.has(id)||mine(id))if(n-->0)audience.remove(id)
      while(wanted.length&&n-->0){const id=wanted.shift();if(!mine(id)&&free(id))audience.add(seatById.get(id),day())}
      if(!wanted.length&&n>0)direct=false
      return
    }
    if((step-=dt)>0)return
    step=.22
    const goes=[...audience.taken.keys()].filter(id=>!fill.has(id)||mine(id)),comes=wanted.filter(id=>free(id)&&!mine(id))
    // Whoever has reached the foyer makes room for the next one in the hall.
    // When a full house breaks up or fills, more of them walk at a time.
    const many=goes.length>5||comes.length>12,most=(g.settings.quality==='Performance'?1:3)*(many?2:1),full=guests.length>=most*2||guests.filter(q=>q.p.actor.position.z<hall.inner).length>=most
    // At the end of the evening everybody goes. Only a few walk out past the
    // visitor, the others slip away from seats further off.
    if(!fill.size&&goes.length>4&&full&&eye){
      root.worldToLocal(v.copy(eye.position));const {x,z}=v
      const far=goes.map(id=>seatById.get(id)).sort((a,b)=>hypot(b.x-x,b.z-z)-hypot(a.x-x,a.z-z))[0]
      if(hypot(far.x-x,far.z-z)>7){audience.remove(far.id);step=.5;return}
    }
    for(const id of goes){
      const s=seatById.get(id)
      if(!eye||!seen(s)||mine(id)){audience.remove(id);return}
      if(!full&&wayClear(s)){
        const p=createPerson(root,'TSC guest '+id,audience.look(s,day()))
        audience.remove(id);p.place({x:s.x,z:s.z,y:s.y,yaw:0,kind:'floor'});p.go(wayOut(s))
        guests.push({p,seat:s,out:true});step=many?.8:1.7
        return
      }
    }
    for(const id of comes){
      const s=seatById.get(id)
      if(!eye||!seen(s)){audience.add(s,day());wanted.splice(wanted.indexOf(id),1);return}
      if(!full&&wayClear(s)){
        const p=createPerson(root,'TSC guest '+id,audience.look(s,day())),path=wayIn(s).slice(zone==='foyer'?0:2)
        p.place({x:path[0][0],z:path[0][1],yaw:0,kind:'way'});p.go(path.slice(1),{x:s.x,z:s.z,y:s.y,yaw:0,kind:'floor'})
        guests.push({p,seat:s,out:false});wanted.splice(wanted.indexOf(id),1);step=many?.9:2.1
        return
      }
    }
  }

  // Applause, laughter and raised hands come from the script.
  function react(dt){
    const {slot,t}=state
    let name='',want=0
    if(slot){
      for(const c of slot.item.crowd||[])if(t>=c.at&&t<c.to){
        name=c.what;want=min(1,(t-c.at)/.4,(c.to-t)/.9)
        if(lastT<c.at&&t-lastT<1.2&&inside()&&audience?.size>5){
          struck={id:c.what==='applause'&&audience.size<45?'applause-small':c.what,slot,to:c.to,k:1}
          player.strike(struck.id,{gain:loud(.9)})
        }
      }
      // A thumb on the microphone and a chair pushed back while they set the
      // stage. At night the chairs are stacked, one now and then.
      if(began!==slot.start){
        if(began!==undefined&&slot.item.kind==='changeover'&&t<3&&inside()){player.strike('mic',{gain:loud(.55)});chairs=2.6}
        began=slot.start
      }
      if((chairs-=dt)<0){
        chairs=slot.item.kind==='night'?16+said++%5*4:slot.item.kind==='changeover'?19:Infinity
        if(chairs<99&&inside()&&(slot.item.kind==='night'||t>2))player.strike('chairs',{gain:loud(.5)})
      }
      if(!name&&slot.item.kind==='changeover'){name='murmur';want=.7}
    }
    if(g.blackout&&!dark&&inside()){player.strike('powercut',{gain:loud(1)});murmur=5}
    dark=!!g.blackout
    if((murmur-=dt)>0&&!name){name='murmur';want=min(1,murmur)}
    moodName=name||moodName
    moodLevel+=(want-moodLevel)*(1-Math.exp(-dt*6))
    lastT=t
    const crowd=min(1,(audience?.size||0)/90)
    player.effect('murmur',{loop:true,gain:loud(crowd*(name==='murmur'?.34*want:slot?.item.kind==='changeover'?.34:.035))})
    // Clapping and laughter stop with their moment, not with their file.
    if(struck){
      if(struck.slot!==slot||t>=struck.to)struck.k-=dt/.6
      const e=player.effect(struck.id,{gain:loud((.4+.5*crowd)*max(0,struck.k))})
      if(e)e.hz=zone==='foyer'?1800:16000
      if(struck.k<=0)struck=null
    }
  }
  const loud=n=>n*(zone==='hall'||zone==='stage'?1:zone==='foyer'?.35:.04)

  function goToHall(){
    // A short walk through the arcade, without the walk.
    const p=world(0,hall.inner-.75)
    if(g.type!=='foot'||g.heat>0||g.outings?.busy)return g.alert('Finish what you are doing first')
    stand();g.living.sheet.close()
    g.pos.set(p.x,0,p.z);g.yaw=g.camYaw=turn;g.speed=0;g.clearKeys?.()
  }
  function wait(minute){
    const now=g.clock.minute,to=minute-(boardNear()?.hall?4:16)
    // Nobody sits and waits with the police behind them, or in the middle of an errand.
    if(g.heat>0||g.outings?.busy)return g.alert('Finish what you are doing first')
    g.living.sheet.close()
    if(to>now){g.calendar.skip(g.time,to/60);g.clock=g.calendar.update(g,0)}
    g.alert('You wait for the next programme  ·  '+g.clock.stamp)
  }
  const boardNear=()=>g.type==='foot'&&boards.find(b=>{const p=site.world([b.u,b.v]);return hypot(p.x-g.pos.x,p.z-g.pos.z)<2.5})
  const micNear=()=>zone==='stage'&&!(state?.slot&&isAct(state.slot.item))&&hypot(at[0]-stage.stand.x,at[1]-stage.stand.z)<1.3

  function handbill(){
    g.living.sheet.open(()=>({...boardPage(g,read(),{wait,go:goToHall,here:inside()}),title:'হ্যান্ডবিল',caption:'Handbill  ·  টিএসসি মিলনায়তন'}))
  }
  function sit(s){
    const p=world(s.x,s.z),[fx,fz]=footing(s),f=world(fx,fz)
    seat={living:true,bench:true,hall:s,x:p.x,y:s.y,z:p.z,yaw:turn,height:seating.height,start:g.time}
    g.pos.set(f.x,s.y,f.z);g.yaw=g.camYaw=turn;g.speed=0;g.clearKeys?.();g.seat=seat
    view=0;audience?.remove('r'+(s.row+2)+'-'+s.n)
    g.alert(s.label+'  ·  C changes the view  ·  E to stand up',3)
    // Whoever sits next to it moves a bag.
    if([-1,1].some(k=>audience?.taken.has('r'+(s.row+1)+'-'+(s.n+k))))voice.say(pick(lines.scoot),{x:p.x,z:p.z,reach:9})
  }
  function stand(){
    if(seated()){g.seat=null;g.clearKeys?.()}
    seat=null
  }
  const leaveKeys=['KeyE','KeyY','KeyW','KeyA','KeyS','KeyD','Space']
  function input(code){
    if(adda.input?.(code))return true
    if(!seated())return false
    if(code==='KeyC'){view=(view+1)%3;focusFor=9;return true}
    if(leaveKeys.includes(code)){stand();return true}
    return false
  }
  const choice=()=>(zone==='hall')&&g.type==='foot'&&!g.seat&&!g.heat&&!g.knockedOut&&seatNear(at[0],at[1],g.yaw-turn,vacant)
  function prompt(){
    if(!state||g.type!=='foot'||g.landmarks.remote)return null
    if(seated())return ['E','Stand up']
    if(g.seat&&!g.seat.living)return null
    const outside=adda.prompt()
    if(outside)return outside
    if(g.seat)return null
    if(boardNear())return ['E','Read the programme board']
    if(micNear())return ['E','Try the microphone']
    const s=choice()
    return s?['E','Sit down  ·  '+s.label]:null
  }
  function interact(){
    if(seated())return stand()
    if(adda.prompt())return adda.interact()
    if(boardNear())return g.living.sheet.open(()=>boardPage(g,read(),{wait,go:goToHall,here:inside()}))
    if(micNear()){
      player.strike('mic',{gain:.9})
      if(audience?.size>8)clapIn=2.3
      return g.alert('“হ্যালো… মাইক টেস্ট… ওয়ান, টু…”'+(audience?.size>8?'  ·  Somebody at the back waves':''))
    }
    const s=choice()
    if(s)sit(s)
  }

  // Parul keeps the inner door. She whispers to people who come late, and
  // whoever has been sitting for a while gets a goodbye.
  const post={x:2.05,z:hall.inner+.85,yaw:Math.PI,kind:'usher'}
  const pick=list=>list?.length?list[said++%list.length]:null
  // On Fridays and at Eid the hall opens later, so 'tomorrow at ten' is not
  // always true.
  function doorLine(says){
    if(says==='act')return pick(lines.usher)
    if(says==='soon')return pick(lines.door?.pause)
    if(says==='early')return pick(lines.door?.wait)
    const opens=publicHours(schedule((g.clock.ordinal+1)*864e5))[0][0]
    return pick(lines.door?.[opens===870?'friday':opens===960?'eid':'closed'])
  }
  function door(dt){
    const {slot,next}=state,m=g.clock.minute,works=(slot||next)&&m>580&&m<1330
    if(usher&&!works){usher.dispose();usher=null}
    if(!usher&&works&&queue.length===0&&bodyReady(lookOf('parul',true)))usher=createPerson(root,'TSC usher',lookOf('parul',true)),usher.place(post)
    quietFor-=dt;if(seated())stayed+=dt
    if(zone!==was){
      const from=was;was=zone
      if(usher&&zone==='foyer'&&quietFor<0){
        const leaves=from==='hall'&&stayed>20
        const line=leaves?pick(lines.door?.leave):from==='hall'?null:doorLine(doorstep(state,m))
        if(line){quietFor=24;const p=world(post.x,post.z);voice.say(line,{x:p.x,z:p.z,reach:13})}
      }
      if(!inside())stayed=0
    }
    usher?.update(dt,g.time,voice.speaking&&zone==='foyer'?1:0)
  }

  // Runs after the ordinary camera. It keeps that one inside the building and
  // takes over for a visitor in a seat.
  function camera(camera,tilt=0,actor){
    eye=camera
    adda.camera?.(camera,tilt,actor)
    if(g.photo?.active)return
    if(!seated()){
      if(!inside())return
      camera.position.copy(root.localToWorld(underVault(root.worldToLocal(v.copy(camera.position)))))
      return camera.updateMatrixWorld()
    }
    const portrait=camera.aspect<1,s=seat.hall
    camera.getWorldDirection(w)
    const look=swing(Math.atan2(-w.x,-w.z)-turn)
    if(view===0&&g.settings.camera==='First person'){
      shot.eye=[s.x,s.y+1.2,s.z-.13];shot.at=[s.x-10*Math.sin(look),s.y+1.2-10*(.04+tilt),s.z-10*Math.cos(look)];shot.fov=portrait?74:58
      if(actor)actor.visible=false
    }else if(view===1&&focus)speakerView(focus,g.time,portrait,shot)
    else if(view===2)roomView(g.time,portrait,shot)
    else{seatedView(s,look,tilt,shot);if(portrait)shot.fov=62}
    camera.position.copy(root.localToWorld(v.set(...shot.eye)))
    camera.lookAt(root.localToWorld(w.set(...shot.at)))
    camera.fov=shot.fov;camera.near=.085
    camera.updateProjectionMatrix();camera.updateMatrixWorld()
  }

  // The player first, then up to seven people on their feet.
  const feet=Array.from({length:8},()=>[0,0,0]),standing=[]
  function onFloor(){
    let n=1
    feet[0][0]=at[0];feet[0][1]=g.pos.y;feet[0][2]=at[1];standing.length=0;standing.push(feet[0])
    const add=p=>{if(p&&!p.seat&&n<feet.length){p.actor.position.toArray(feet[n]);standing.push(feet[n++])}}
    add(usher);for(const p of troupe.values())add(p);for(const p of leaving)add(p);for(const q of guests)add(q.p)
    return standing
  }

  // Who holds the microphone, and the words of it.
  function speak(dt){
    const {slot,t}=state,line=slot?lineAt(slot.item,t):null
    const mouth=line&&inside()?player.mouth(dt):null
    for(const [id,p] of troupe)p.cut=!!g.blackout,p.update(dt,g.time,line?.who===id&&t<=line.to?1:0,line?.who===id?mouth:null)
    const speaker=line&&troupe.get(line.who)
    focusFor+=dt
    if(speaker?.spot&&speaker.spot!==focus&&(focusFor>2.6||!focus)){focus=speaker.spot;focusFor=0}
    if(!focus&&troupe.size)focus=[...troupe.values()][0].spot
    // A whisper beside the visitor has the strip to itself. One that nobody
    // can hear must not leave an old sentence of the hall standing.
    if(voice.heard)return caption('','','','hall')
    const who=line&&cast[line.who]
    if(who&&inside()&&!captionBusy())caption(nameOf(g,{who:who.bn,name:who.en}),line.bn,line.en,'hall')
    else caption('','','','hall')
  }
  function remember(dt){
    const book=life(),slot=state.slot
    if(!book||!slot||!isAct(slot.item)){listening='';return}
    const item=slot.item
    if(listening!==item.id){listening=item.id;listened=0}
    if(zone!=='hall'&&zone!=='stage')return
    listened+=dt
    if((saved-=dt)<0){
      saved=5
      book.talk={id:item.id,at:Math.floor(state.t),day:g.clock.ordinal,minute:Math.floor(g.clock.minute),mode:state.mode}
    }
    if(item.seconds-state.t<1.5&&listened>item.seconds*.55&&book.heard[item.id]!==g.clock.ordinal){
      const first=!book.heard[item.id]
      book.heard[item.id]=g.clock.ordinal
      if(first){g.rep+=6;g.post?.('TSC · You stayed for “'+item.en+'”')}
      g.saveWallet?.()
      g.alert(first?'You stayed to the end  ·  +6 followers':'You stayed to the end')
    }
  }

  function release(){
    for(const p of troupe.values())p.dispose()
    for(const p of leaving)p.dispose()
    for(const q of guests)q.p.dispose()
    troupe.clear();leaving.length=guests.length=0;queue=[]
    audience?.dispose();audience=null;notice?.dispose();notice=null;usher?.dispose();usher=null
    player.release();caption('','','','hall')
    root.visible=false;root.removeFromParent()
    roster=house='';fill=wanted=focus=null;direct=true
  }
  let awake=false,waking=null
  // One piece a frame, so that the visitor's step never stops for it. Where
  // no frames are drawn, all of it at once.
  function* wakeUp(){
    scene.add(root);notice=createBoards(site,scene);yield
    audience=createAudience(root,detail=g.settings.quality,g.shadersReady);yield
    yield* adda.wake()
  }
  function update(dt){
    if(!g.clock)return
    stamp=performance.now()
    const far=g.landmarks.remote?1e9:hypot(g.pos.x-centre.x,g.pos.z-centre.z)
    if(far>(awake?rest:wake)){
      if(awake){awake=false;waking=null;release();adda.release()}
      if(seat)stand()
      zone='away';state=null
      return
    }
    if(!awake){awake=true;waking=wakeUp();if(!underway())complete(waking)}
    if(waking){if(!waking.next().done)return;waking=null}
    // Another quality in the settings: another audience, seated at once.
    if(detail!==g.settings.quality){audience.dispose();audience=createAudience(root,detail=g.settings.quality,g.shadersReady);house='';fill=wanted=null;direct=true}
    state=read()
    const total=g.clock.ordinal*1440+g.clock.minute,jump=Math.abs(total-minutes)>dt*.5+1.5
    minutes=total
    const [u,vv]=site.local(g.pos.x,g.pos.z);at=toHall(u,vv);zone=zoneOf(at[0],at[1],g.pos.y)
    if(seat&&(!seated()||g.heat>0||g.knockedOut))stand()
    notice.update(state,g.clock)
    // The lamps, curtain, fans and the screen, and who mirrors in the floor.
    hallModel.update(dt,g,{zone,state,speaking:player.heard,people:inside()?onFloor():[]})
    // The listeners first, a step a frame, then one speaker at a time.
    build-=dt
    if(!audience.complete&&!(audience.ready&&queue.length))audience.bake()
    else if(build<=0&&queue.length&&bodyReady(queue[0].look)){build=.08;queue.shift().run()}
    if(clapIn>0&&(clapIn-=dt)<=0)player.strike('applause-small',{gain:loud(.6)})
    if(jump){house='';for(const q of guests.splice(0))q.p.dispose();for(const p of leaving.splice(0))p.dispose()}
    followStage(jump||!inside());followHouse(jump||!house)
    root.visible=inside()||at[1]<hall.gable+26&&Math.abs(at[0])<24
    if(root.visible){
      settleHouse(dt);react(dt);door(dt)
      if(eye)root.worldToLocal(v.copy(eye.position))
      audience.update(dt,g.time,moodName,moodLevel,eye?[v.x,v.z]:at)
      for(let i=leaving.length;i--;){const p=leaving[i];p.update(dt,g.time);if(!p.path){p.dispose();leaving.splice(i,1)}}
      for(let i=guests.length;i--;){
        const q=guests[i];q.p.update(dt,g.time)
        if(q.p.path||!q.p.done)continue
        q.wait=(q.wait||0)+dt
        if(q.out||q.wait>1.1){q.p.dispose();guests.splice(i,1);if(!q.out&&free(q.seat.id))audience.add(q.seat,day())}
      }
    }else{react(dt);direct=true}
    soundAt(zone,at[0],at[1],g.camYaw-turn,sound)
    if(!state.slot)sound.level=sound.left=sound.right=sound.horn=0
    if(!state.slot)sound.quiet=1
    sound.hand=!!g.blackout
    player.place(sound)
    voice.update(dt);speak(dt);remember(dt);adda.update(dt,{state,within:zone==='hall'||zone==='stage',bill:handbill})
  }
  function reset(){stand();if(awake){awake=false;waking=null;release()}adda.reset();voice.stop();state=null;zone='away';minutes=0}
  // The card on the phone: what is on, what follows, when and where.
  function card(){
    const list=g.clock?listing(read(),g.clock.minute):[],now=list.find(r=>r.when==='now'),next=list.find(r=>r.when==='next')
    if(!now&&!next)return null
    const say=r=>r.item.bn+' · '+r.item.en+' ('+kindOf(r.item)[1].toLowerCase()+')'
    return {id:'tsc-hall',name:'TSC auditorium',tag:now?'On now':stampOf(next.start),
      info:(now?'Until '+stampOf(now.end)+': '+say(now)+'. ':'')+(next?'Next at '+stampOf(next.start)+': '+say(next)+'. ':'')+'In the hall at TSC, free seats, come and go as you like.'}
  }
  return {
    update,prompt,interact,input,camera,reset,stand,
    blocked:(x,z)=>awake&&(adda.blocked(x,z)||[usher,...troupe.values()].some(p=>p&&!p.path&&!p.seat&&hypot(...spread(p,x,z))<.42)),
    sees:(x,z)=>{if(!inside())return;const [a,b]=site.local(x,z);return open(...toHall(a,b))},
    rows:()=>[card()].filter(Boolean),
    act(id){
      if(id!=='tsc-hall')return false
      g.waypoint=g.target={...site.road,name:'TSC auditorium',landmark:'tsc'};g.pathTime=0
      g.living.sheet.close?.();g.alert('TSC auditorium pinned on your map')
      return true
    },
    get help(){return seated()?'C  View   ·   E  Stand up':adda.help},
    get zone(){return zone},get now(){return state},get seat(){return seat},get house(){return audience?.size||0},
    get stage(){return [...troupe.keys()]},player,voice,adda,sit
  }
  function spread(p,x,z){const q=root.worldToLocal(v.set(x,0,z));return [q.x-p.actor.position.x,q.z-p.actor.position.z]}
}
