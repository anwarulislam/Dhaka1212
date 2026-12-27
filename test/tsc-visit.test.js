import test from 'node:test'
import assert from 'node:assert/strict'
import {clockLib,hall,plan,site,visitor} from './tsc-lab.js'
import {work} from '../src/build-ahead.js'
const lawn=await import('../src/tsc-lawn.js')

const {isAct}=clockLib,{seatById,seats}=plan
const act=me=>me.tsc.now.plan.filter(p=>isAct(p.item))

test('nobody ever shares a chair, whole programmes long',()=>{
  const me=visitor({quality:'Ultra'}),{g,tsc}=me,day=g.clock.ordinal+3
  me.until(day,602);me.putHall(0,8,[0,-10]);me.pass(4);tsc.sit(seatById.get('r12-6'));me.pass(1)
  const root=me.scene.getObjectByName('TSC hall life'),near=(x,z)=>seats.find(s=>Math.abs(s.x-x)<.12&&Math.abs(s.z-z)<.26)?.id
  const list=[...tsc.now.plan],shared=new Map()
  for(const [i,slot] of list.entries()){
    if(!isAct(slot.item))continue
    // From the changeover before it until half a minute into the talk: that
    // is when speakers, listeners and latecomers change places.
    me.until(day,Math.max(g.clock.minute,list[i-1].start-1))
    me.pass(2+list[i-1].item.seconds+30,()=>{
      if(!tsc.seat)tsc.sit(seatById.get('r12-6'))
      const by=new Map([[tsc.seat.hall.id,['the visitor']]]),add=(id,who)=>id&&by.set(id,[...by.get(id)||[],who])
      for(const o of root.children){
        if(o.isInstancedMesh)for(let k=0;k<o.count;k++)add(near(o.instanceMatrix.array[k*16+12],o.instanceMatrix.array[k*16+14]),'a listener')
        else if(o.name.startsWith('TSC · '))add(near(o.position.x,o.position.z),o.name)
      }
      for(const [id,who] of by)if(who.length>1)shared.set(who.join(' + ')+' on '+id,(shared.get(who.join(' + ')+' on '+id)||0)+.2)
    },.2)
  }
  assert.deepEqual([...shared].filter(([,s])=>s>2),[])
})

test('the board lets a visitor in while the stage is being set, and the card says when and where',()=>{
  const me=visitor(),{g,tsc}=me,day=g.clock.ordinal+1
  me.until(day,700);me.put(plan.board?.u??5.6,31.6);me.pass(1)
  const gap=tsc.now.plan.find(p=>p.item.kind==='changeover'&&p.start>g.clock.minute)
  me.until(day,gap.start+2);me.pass(1)
  assert.match(me.prompt(),/programme board/)
  me.press()
  const page=me.sheets.at(-1),row=page.rows[0]
  assert.equal(row.id,'enter');assert.match(row.description,/setting the stage/)
  page.act('enter');me.pass(.2)
  const [x,z]=me.at();assert.ok(Math.abs(x)<1&&z<hall.inner&&z>hall.inner-3,x+','+z)
  const next=act(me).find(p=>p.start>g.clock.minute),card=tsc.rows()[0]
  assert.equal(card.tag,clockLib.stampOf(next.start));assert.match(card.info,/Next at \d\d:\d\d: .+ In the hall at TSC/)
  me.until(day,next.start+3);me.pass(.5)
  assert.equal(tsc.rows()[0].tag,'On now');assert.match(tsc.rows()[0].info,/^Until \d\d:\d\d: .+ Next at \d\d:\d\d: /)
})

test('a power cut in the middle of applause changes the microphone and nothing else',()=>{
  const me=visitor(),{g,tsc}=me,day=g.clock.ordinal+1
  const slot=(me.until(day,602),me.putHall(0,8,[0,-10]),me.pass(3),act(me).find(p=>p.item.crowd?.some(c=>c.what==='applause')))
  const clap=slot.item.crowd.find(c=>c.what==='applause'),update=me.calendar.update
  me.until(day,slot.start+(clap.at-6)/clockLib.pace);me.pass(2)
  me.calendar.update=(...a)=>({...update.apply(me.calendar,a),blackout:true})
  assert.equal(tsc.now.slot.item.id,slot.item.id)
  me.pass(clap.to-clap.at+8)
  assert.ok(g.blackout&&tsc.stage.length&&tsc.house>20)
})

test('whoever stands where somebody settles is asked to step aside and never locked in',()=>{
  const {circles}=lawn,{cart,tong}=plan
  const settled=(me,name,wait)=>{
    let least=9
    me.pass(wait,t=>{if(Math.round(t*20)%20===0)least=Math.min(least,me.escape())})
    assert.ok(least>1.4,name+': only '+least.toFixed(2)+' m away in two seconds')
    assert.ok(!me.tsc.blocked(me.g.pos.x,me.g.pos.z),name+': still inside somebody')
  }
  {
    // "Try the microphone" while they set the stage for the next act.
    const me=visitor(),{g,tsc}=me,day=g.clock.ordinal+1
    me.until(day,602);me.putHall(0,5,[0,-10]);me.pass(2)
    const list=tsc.now.plan,i=list.findIndex((p,k)=>k&&p.item.kind!=='changeover'&&list[k-1].item.kind==='changeover'),before=list[i-1]
    me.until(day,before.start+6);me.putHall(0,-11,[0,0]);me.pass(1)
    assert.match(me.prompt(),/microphone/)
    settled(me,'the microphone',before.item.seconds-tsc.now.t+4)
    assert.ok(tsc.stage.length>0)
  }
  const at=(minute,u,v,name,wait)=>{const me=visitor();me.until(me.g.clock.ordinal+1,minute);me.put(u,v);me.pass(3);settled(me,name,wait);return me}
  at(1000,...cart.queue[0],'the head of the queue',40)
  at(926,...circles[1].seats[3],'a place on the grass',14)
  at(418,...tong.stools[2],'a stool at the tea stall',10)
  at(718,...cart.stools[1],'a stool at the van',10)
  const me=visitor();me.until(me.g.clock.ordinal+1,577);me.putHall(2.05,14.05,[0,0]);me.pass(3);settled(me,'the inner door',8)
})

test('the city is as loud as ever after leaving the hall in one jump',()=>{
  const inHall=()=>{const me=visitor();me.until(me.g.clock.ordinal+1,900);me.putHall(0,6,[0,-10]);me.pass(6);assert.ok(me.mixed.quiet<.3&&me.mixed.hush<.3);return me}
  const far=inHall();far.g.pos.set(site.x+900,0,site.z+900);far.pass(2)
  assert.deepEqual(far.mixed,{quiet:1,hush:1})
  far.putHall(0,6,[0,-10]);far.pass(6);assert.ok(far.mixed.hush<.3,'the hall is quiet again on return')
  const fresh=inHall();fresh.tsc.reset();fresh.g.pos.set(0,0,0);fresh.pass(2)
  assert.deepEqual(fresh.mixed,{quiet:1,hush:1})
})

test('coming back again and again adds no players and no sound nodes',()=>{
  const me=visitor(),{g,sound}=me;me.until(g.clock.ordinal+1,900)
  const visit=()=>{
    me.putHall(0,6,[0,-10]);me.pass(8);me.tsc.player.strike('chairs',{gain:.5});me.tsc.player.strike('mic',{gain:.5});me.tsc.player.strike('applause',{gain:.5})
    assert.ok(sound.media.some(m=>!m.paused&&/applause/.test(m.src)));me.pass(2)
    g.pos.set(site.x+900,0,site.z);me.pass(1)
    assert.ok(sound.media.every(m=>m.paused),'something still plays a kilometre away')
    return [sound.media.length,Object.values(sound.count).reduce((a,b)=>a+b,0)]
  }
  // A full house laughs and claps over more than one player. That has an end.
  for(let i=0;i<9;i++)visit()
  const tenth=visit();for(let i=0;i<3;i++)visit()
  assert.deepEqual(visit(),tenth);assert.ok(tenth[0]<=9,'players '+tenth)
})

test('a paid plate hides nothing else and is never lost',()=>{
  const {cart,boards}=plan,{table}=lawn
  const buy=()=>{
    const me=visitor(),{g,tsc}=me;me.until(g.clock.ordinal+1,960)
    me.put(13.1,34.2);me.pass(2);me.press();me.sheets.at(-1).act('buy')
    let t=0;while(!tsc.adda.people.plate&&t<200){me.pass(1);t++}
    assert.ok(tsc.adda.people.plate);return me
  }
  const me=buy(),{g,tsc}=me,board=boards.find(b=>!b.hall)
  assert.match((me.put(cart.stools[3][0],cart.stools[3][1]+.8),me.pass(.3),me.prompt()),/Sit down and eat/)
  assert.match((me.put(table.u+1.25,table.v),me.pass(.3),me.prompt()),/handbill/)
  assert.match((me.put(board.u,board.v-1.2),me.pass(.3),me.prompt()),/programme board/)
  assert.match((me.putHall(-1,6,[-3,-10]),me.pass(.3),me.prompt()),/Sit down {2}·/)
  assert.match((me.put(2,40),me.pass(.3),me.prompt()),/Eat standing up/)
  const health=g.health;me.press();me.pass(25)
  assert.equal(tsc.adda.people.plate,null);assert.ok(g.health>health);assert.notEqual(me.prompt(),'Eat standing up')
  // Called away with the plate in the hand.
  const you=buy(),before=you.g.health,treats=you.g.ledger.living.treats
  you.g.pos.set(site.x+400,0,site.z);you.pass(1)
  assert.ok(you.said.some(s=>/on the way/.test(s)));assert.ok(you.g.health>before);assert.equal(you.g.ledger.living.treats,treats+1)
  // A new game knows nothing of it.
  const old=buy(),n=old.said.length;old.tsc.reset();assert.equal(old.said.length,n)
})

test('the caption of the hall never stands still while somebody whispers out of earshot',()=>{
  const me=visitor(),{g,tsc}=me,strip=()=>me.strip
  me.until(g.clock.ordinal+1,900);me.putHall(0,6,[0,-10]);me.pass(3)
  const wrong=[],follow=t=>{
    const {slot,t:at}=tsc.now,s=strip()
    if(!slot||!s||s.hidden||s.by!=='hall')return
    const line=clockLib.lineAt(slot.item,at)
    if(!line||!s.key.includes(line.bn))wrong.push(at.toFixed(1)+' '+s.key.slice(0,40))
  }
  me.pass(10,follow)
  // The usher at the inner door speaks to somebody else, twelve metres away.
  const far=site.world(plan.toPlot(2,hall.inner+.8))
  tsc.voice.say({id:'x',bn:'আস্তে, ভিতরে কথা চলতেছে।',en:'Quietly, somebody is speaking inside.',who:'পারুল',name:'Parul'},{x:far.x,z:far.z,reach:9})
  me.pass(12,follow);assert.deepEqual(wrong,[])
  // Right beside the visitor the whisper is shown instead.
  tsc.voice.say({id:'y',bn:'একটু চাইপা বসেন।',en:'Move up a little.',who:'নাবিল',name:'Nabil'},{x:g.pos.x+.6,z:g.pos.z,reach:9})
  me.pass(1.2);assert.equal(strip().by,'line');assert.match(strip().key,/চাইপা/)
  me.pass(8,follow);assert.deepEqual(wrong,[])
})
test('the block is built one piece a frame, and somebody who leaves halfway takes nothing along',()=>{
  const me=visitor(),{g,tsc,scene}=me,day=g.clock.ordinal+3,far=me.g.pos.clone()
  me.until(day,960)
  // As in the game: the street is drawn and the queue works once a frame.
  const drawn=()=>{work(1e3,1e3);me.frame(1/60)}
  far.copy(site.world([0,46]));const away=far.clone();away.x+=400
  const before=scene.children.length
  for(const frames of [1,2,3,5,8,13,21]){
    g.pos.copy(far)
    for(let i=0;i<frames;i++){drawn();tsc.prompt();tsc.interact();tsc.blocked(g.pos.x,g.pos.z);void tsc.help}
    g.pos.copy(away);drawn();drawn()
    assert.equal(scene.children.length,before,'left behind after '+frames+' frames')
    assert.equal(tsc.zone,'away')
  }
  g.pos.copy(far);let n=0
  while(!tsc.now&&n<300){drawn();n++}
  assert.ok(n>5&&n<120,'awake after '+n+' frames')
  me.putHall(0,8,[0,-10]);for(let i=0;i<400;i++)drawn()
  assert.ok(tsc.house>20,'the listeners came: '+tsc.house)
  g.pos.copy(far);tsc.reset();drawn();tsc.reset();for(let i=0;i<120;i++)drawn()
  assert.ok(tsc.now,'awake again after a new game in the middle of it')
})

test('the hall empties after a jump in time and at the end of the evening',()=>{
  const me=visitor(),{g,tsc}=me,day=g.clock.ordinal+2
  me.until(day,19.4*60);me.putHall(0,3,[0,-10]);me.pass(20);assert.ok(tsc.house>40,tsc.house+' people in the evening')
  me.until(day,23.6*60);me.pass(2);assert.equal(tsc.house,0,'nobody sits on in the dark')
  // The next evening without a jump, from the last act on.
  me.until(day+1,19.4*60);me.pass(20)
  const end=act(me).at(-1).end
  me.until(day+1,end-6);me.pass(6);const full=tsc.house;assert.ok(full>25,full+' people in the last act')
  me.pass(110);assert.ok(tsc.house<6,g.clock.stamp+': '+tsc.house+' of '+full+' people left 52 minutes later')
})
