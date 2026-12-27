import test from 'node:test'
import assert from 'node:assert/strict'
import {lab,day,first} from './march-lab.js'
import {PerspectiveCamera,Vector3} from 'three'
import {createMarch} from '../src/march.js'
import {days,cycle,progress,stops,times} from '../src/march-clock.js'
import {demandOn,demands,numberOf,order,wordAt,wordsOf} from '../src/march-demands.js'
import {drape,size} from '../src/march-cloth.js'
import {loudness,reach} from '../src/march-voice.js'
import {cards,bills} from '../src/march-figures.js'
import {slots,speaker,talks} from '../src/march-crowd.js'
import {effectAt} from '../src/election-cycle.js'
import {readLiving,shiftLiving} from '../src/living-state.js'
import {jamRadio} from '../src/jam-radio.js'
import * as lines from '../src/tsc-lines.js'

const {hypot,abs,min,max,cos}=Math,quiet=console.warn,say=console.log
test.before(()=>{console.warn=console.log=()=>{}})
test.after(()=>{console.warn=quiet;console.log=say})
function game(o={}){
  const r=lab({...o,march:false}),{g,scene}=r,cam=new PerspectiveCamera(58,16/9,.1,500)
  g.alerts=[];g.alert=t=>g.alerts.push(t);g.saveWallet=()=>{};g.playerActors=[];g.persona=0;g.pages=[]
  g.living={sheet:{open:p=>g.pages.push(typeof p==='function'?p():p)}}
  const m=g.march=createMarch(g,scene,cam)
  return Object.assign(r,{m,cam,frame(dt=.05){r.step(dt);m.update(dt)},run(s,each){for(let i=0;i<s*20;i++){r.frame();each?.()}},
    beside(back=6,side=8){return r.at((r.t<times.sets?stops.start:min(stops.end,progress(r.t)))-back,side)}})
}

test('three demands take turns, a kept promise is not marched for, and none comes twice in a row',()=>{
  assert.deepEqual(order,['seats','canteen','buses'])
  for(const votes of [{},{c0:'umeching',role:'student'}]){
    const living={base:20800,votes},seen=[]
    for(let o=20800;o<20800+cycle*12;o++)if(days.includes((o-20800)%cycle)){
      const clock={ordinal:o,minute:1},id=demandOn(clock,living)
      assert.equal(id,demandOn({ordinal:o,minute:1300},living),'the same all day')
      assert.notEqual(id,effectAt({ordinal:o,minute:900},20800,votes).id)
      assert.equal(numberOf(o,living),seen.length)
      if(seen.length%12)assert.notEqual(id,seen.at(-1),'march '+seen.length)
      seen.push(id)
    }
    for(const id of order)assert.ok(seen.includes(id),id)
  }
})

test('the banner, the placards and the handbill of every demand are complete and in both languages',()=>{
  const bangla=/^[\u0980-\u09ff\s।,:;?!()\-–“”‘’\u200c\u200d]+$/
  for(const id of order){
    const d=demands[id],script=lines.march.find(m=>m.id===id)
    assert.equal(d.bn,script.bn);assert.equal(d.en,script.en)
    assert.equal(d.cards.length,4);assert.equal(d.points.length,3);assert.equal(d.banner.length,2)
    for(const text of [d.bn,...d.banner,...d.cards,d.office[0],...d.points.map(p=>p[0])])assert.match(text,bangla)
    for(const text of [d.en,d.office[1],...d.points.map(p=>p[1])])assert.match(text,/^[ -~’“”]+$/)
    assert.equal(script.calls.length,6)
  }
  // Every sheet on a stick has somebody who carries it, and nobody holds two things.
  assert.deepEqual([...new Set(Object.values(cards))].sort(),[0,1,2,3])
  for(const i of Object.keys(cards))assert.equal(slots[i].role,'crowd')
  assert.equal(slots[bills].role,'crowd');assert.equal(cards[bills],undefined)
})

test('call, answer and speech follow each other on the clock and end where the march stands or ends',()=>{
  const speech={id:'x',who:'ক',name:'K',seconds:44,lines:[{at:0,to:4,bn:'ক',en:'k'}]}
  for(const d of lines.march)for(const own of [d,{...d,address:speech}]){
    const words=wordsOf(own)
    assert.ok(words[0].at<times.sets&&words.at(-1).to<times.ends)
    for(let i=1;i<words.length;i++)assert.ok(words[i].at>=words[i-1].to-1e-9,'at once: '+i)
    // Nobody calls while they stand, except for the speech.
    for(const w of words)if(w.to>times.halts&&w.at<times.goes)assert.ok(w.kind==='speech'||w.kind==='clap',w.kind+' at '+w.at)
    // An answer belongs to the call before it.
    words.forEach((w,i)=>{if(w.kind==='answer'){const pair=d.calls.find(c=>c.call===words[i-1].line);assert.equal(w.line,pair.answer)}})
    const spoken=words.reduce((s,w)=>s+w.to-w.at,0)/(times.ends-times.sets)
    assert.ok(spoken>.35&&spoken<.8,'they talk '+spoken.toFixed(2)+' of the time')
    // Any jump of the clock finds what a search from the start would find.
    const at={i:0}
    for(let k=0,t=0;k<400;k++){
      t=k%7?t+.9:(k*173.3)%600
      wordAt(words,t,at)
      assert.equal(at.now,words.find(w=>w.at<=t&&w.to>t)||null);assert.equal(at.next,words.find(w=>w.at>t)||null)
      if(at.now)assert.ok(abs(at.since-(t-at.now.at))<1e-9)
    }
  }
})

test('the cloth starts and ends in the hands and is as long as cloth is',()=>{
  const grid={hem:1,hands:4,middle:18,rows:6},n=2*(grid.hem+grid.hands)+grid.middle+1
  for(const gap of [3.3,3.1,2.6,2,1.7]){
    const hands=[gap/2+.34,gap/2-.34,-gap/2+.34,-gap/2-.34].map((x,i)=>({x,y:1.25+.03*i,z:.05*i})),out=new Float32Array(n*(grid.rows+1)*3)
    for(const t of [0,1.7,9.2])for(const forward of [{x:0,z:-1},{x:.4,z:-1}]){
      drape(hands,forward,out,{grid,t,wind:.8})
      ;[1,5,23,27].forEach((i,k)=>{
        assert.ok(hypot(out[i*3]-hands[k].x,out[i*3+1]-hands[k].y,out[i*3+2]-hands[k].z)<.04,'hand '+k)
      })
      let long=0,low=9,front=0
      for(let i=1;i<n;i++)long+=hypot(out[i*3]-out[i*3-3],out[i*3+1]-out[i*3-2],out[i*3+2]-out[i*3-1])
      for(let i=0;i<out.length;i+=3){low=min(low,out[i+1]);front=max(front,-out[i+2])}
      assert.ok(long<size.width*1.03,'stretched to '+long.toFixed(2)+' m at '+gap);assert.ok(long>size.width*.97,long.toFixed(2)+' m of cloth at '+gap)
      assert.ok(low>.12,'drags on the road '+low.toFixed(2));assert.ok(front<.75,front)
    }
    // Rolled up it is a line at the hands.
    drape(hands,{x:0,z:-1},out,{grid,open:0})
    assert.ok(abs(out[(n*grid.rows+14)*3+1]-out[14*3+1])<1e-6)
  }
})

test('on the road the corners stay in the drawn hands: on the bend, with an ambulance, and after a jump',()=>{
  for(const quality of ['High','Performance']){
    const r=game({quality,t:140}),{m,g}=r,{show,figures}=m,v=new Vector3()
    const check=label=>{
      const {cloth,crowd,people}=figures
      assert.ok(cloth.group.visible,label+': no banner');assert.equal(show.open,1)
      const p=cloth.geometry.attributes.position,{grid}=cloth,at=[grid.hem,grid.hem+grid.hands,grid.hem+grid.hands+grid.middle,grid.hem+2*grid.hands+grid.middle]
      ;[[0,'rightHand',.24],[0,'leftHand',-.24],[1,'rightHand',.24],[1,'leftHand',-.24]].forEach(([i,bone,x],k)=>{
        crowd.reach(people[i],bone,[x,.77,-.09],v)
        const o=at[k],d=hypot(p.getX(o)+cloth.group.position.x-v.x,p.getY(o)+cloth.group.position.y-v.y,p.getZ(o)+cloth.group.position.z-v.z)
        assert.ok(d<.06,label+': '+bone+' of '+i+' is '+d.toFixed(2)+' m from the cloth')
        assert.ok(v.y>.95&&v.y<1.5,'hand at '+v.y.toFixed(2))
      })
    }
    r.beside();r.run(2);check('straight')
    r.set(497);r.frame();r.beside();r.run(1.5);check('bend')
    r.set(330);r.frame();r.beside();r.run(1.5);check('address')
    // The two draw together for an ambulance.
    if(quality==='High'){
      r.set(m.road.passes[0]-3);r.frame();r.beside()
      let narrow=9
      for(let i=0;i<48&&narrow>2.6;i++){r.run(1);const [a,b]=m.road.walkers.list;narrow=min(narrow,hypot(a.position.x-b.position.x,a.position.z-b.position.z))}
      assert.ok(narrow<2.7,'nobody made room: '+narrow.toFixed(1));check('ambulance, '+narrow.toFixed(1)+' m apart')
    }
    // Before they form up it is rolled up, afterwards it is put away.
    r.set(5);r.frame();r.at(12,16);r.run(1)
    assert.equal(figures.cloth.group.visible,false);assert.equal(figures.people[0].hold,'roll')
    r.set(times.ends+20);r.frame();r.at(600,12);r.run(2.5)
    assert.equal(figures.cloth.group.visible,false)
    g.pos.set(3000,.13,-2000);r.frame();assert.equal(figures.cloth,null)
  }
})

test('gestures go with the words: fists for an answer, palms after the speech, the horn up to call',()=>{
  const r=game({quality:'High',t:100}),{m}=r,{figures,show}=m,seen={}
  r.beside();r.run(1.5)
  const count=clip=>figures.people.filter(p=>p.gait===clip||p.rest===clip).length
  let before=null
  // The bodies follow the word one frame later.
  r.run(14,()=>{const k=show.word?.kind||'none',same=k===before;before=k;if(same)seen[k]=max(seen[k]||0,k==='answer'?count('fist'):k==='call'?count('call'):count('fist')+count('call'))})
  assert.ok(seen.answer>=8,'fists '+seen.answer);assert.equal(seen.call,1);assert.equal(seen.none||0,0)
  assert.equal(figures.people.filter(p=>/^card/.test(p.hold||'')).length,Object.keys(cards).length)
  assert.equal(figures.people[2].hold,'horn')
})

test('at the stop the megaphone goes to the other one in front, and everybody listens',()=>{
  // Whoever has recorded an address: here for all three demands.
  const kept=lines.march.map(d=>d.address)
  for(const d of lines.march)d.address={id:'x',who:'ক',name:'K',female:!d.calls[0].call.female,seconds:20,lines:[{at:0,to:20,bn:'ক',en:'k'}]}
  try{
    for(const quality of ['High','Performance']){
      const r=game({quality,t:times.halts-20}),{m}=r,{figures,show}=m,list=m.road.walkers.list,caller=()=>figures.people[2],talker=()=>figures.people[speaker]
      r.beside();r.run(2)
      assert.equal(caller().hold,'horn');assert.equal(talker().hold||null,null)
      // A man calls and a woman speaks, or the other way round.
      const woman=!!lines.march.find(d=>demands[d.id]===show.about).calls[0].call.female
      assert.equal(caller().data.body,woman?11:10);assert.equal(talker().data.body,woman?10:11)
      r.set(times.halts+10);r.frame();r.beside();r.run(1)
      assert.equal(show.word.kind,'speech');assert.equal(talker().hold,'horn');assert.equal(caller().hold||null,null)
      assert.equal(talker().rest,'address');assert.notEqual(caller().rest,'address')
      const at=show.voice.places.call,p=list[speaker].position;assert.ok(hypot(at.x-p.x,at.z-p.z)<.1)
      // The two in front look back at the others, side by side.
      const ahead=figures.people[0].yaw,q=list[2].position,look=i=>cos(list[i].yaw-list[14].yaw)
      assert.ok(look(2)<-.6&&look(speaker)<-.6,[look(2),look(speaker),ahead].join());assert.ok(hypot(p.x-q.x,p.z-q.z)>.7)
      // She has gone round the end of the banner, and is back in the row later.
      const [,b]=list,from=hypot(b.position.x-q.x,b.position.z-q.z);assert.ok(hypot(p.x-q.x,p.z-q.z)<1.6&&from>1.6,from)
      r.set(talks.from+20.6);r.frame();r.beside();r.run(1)
      assert.equal(show.word.kind,'clap');assert.ok(figures.people.filter(p=>p.rest==='clap').length>20);assert.notEqual(talker().rest,'clap')
      r.set(times.goes+4);r.frame();r.beside();r.run(1);assert.equal(caller().hold,'horn');assert.ok(list[speaker].u<list[1].u-1)
    }
  }finally{lines.march.forEach((d,i)=>{if(kept[i])d.address=kept[i];else delete d.address})}
})

test('a handbill is offered beside the one who has them, and says that it is made up',()=>{
  const r=game({t:330}),{m,g}=r,p=m.road.walkers.list[bills]
  r.beside();r.run(1)
  g.pos.set(p.position.x+1.4,.13,p.position.z);r.frame()
  const near=hypot(p.position.x-g.pos.x,p.position.z-g.pos.z)
  assert.ok(near<2.3,near);assert.deepEqual(m.prompt(),['E','Take a handbill'])
  m.interact()
  const page=g.pages[0]
  assert.equal(page.rows.length,3);assert.match(page.foot,/invented/i);assert.equal(page.title,m.show.about.bn);assert.equal(m.holding,false)
  // A few steps on it is the march again.
  const far=m.road.walkers.list[33]
  g.pos.set(far.position.x+1.6,.13,far.position.z);r.frame();r.run(.3)
  if(hypot(p.position.x-g.pos.x,p.position.z-g.pos.z)>2.3)assert.match(m.prompt()?.[1]||'',/Walk along/)
  assert.match(m.rows()[0].info,new RegExp(m.show.about.en))
})

test('the street carries voices a long way, and an early end is kept in the save',()=>{
  assert.equal(loudness(reach.call+1,reach.call),0);assert.ok(loudness(0,reach.call)===1)
  let last=2
  for(let d=0;d<240;d+=5){const v=loudness(d,reach.answer);assert.ok(v<=last);last=v}
  assert.ok(loudness(90,reach.answer)>.12,'heard from the lawn')
  const saved=readLiving(JSON.parse(JSON.stringify({v:1,base:first,march:{day,joined:1,walked:80,off:{day,minute:987.5}}})))
  assert.deepEqual(saved.march.off,{day,minute:987.5})
  shiftLiving(saved,3);assert.equal(saved.march.off.day,day+3);assert.equal(saved.base,first+3)
  assert.equal(readLiving({v:1,march:{off:{day:'x'}}}).march.off,undefined)
  // An early end silences them as well.
  const r=game({t:200}),{m,g}=r
  r.beside();r.run(1.2);assert.ok(m.show.words.length)
  g.ledger.living.march.off={day,minute:g.clock.minute};r.run(2)
  assert.equal(m.show.word,null)
})

test('call and answer can be read on every street and lawn, and not behind the walls of the hall',()=>{
  const r=game({t:120}),{m,g}=r,seen=zone=>{
    // The same eight seconds each time, or some zones would meet their pause.
    g.tsc={zone};r.set(112);r.run(.2);const words=new Set()
    r.run(8,()=>{const p=m.road.walkers.list[6].position;g.pos.set(p.x-3,.13,p.z);if(document.strip&&!document.strip.hidden)words.add(document.strip.key)})
    return words.size
  }
  r.beside();r.run(1)
  for(const zone of ['away','street','lawn','porch','foyer'])assert.ok(seen(zone)>1,zone)
  g.tsc={zone:'hall'};r.run(.2);assert.equal(seen('hall'),0)
  // Without the hall in the game at all.
  assert.ok(seen(undefined)>1)
})

test('the radio talks about the jam in the real queue behind them, standing or creeping, and stops on a free road',()=>{
  for(const [t,seconds,name] of [[150,22,'creeping'],[times.halts+12,30,'standing']]){
    const r=lab({t:t-2,quality:'High'}),{g,route,traffic}=r,plays=[]
    const ad={paused:true,currentTime:0,readyState:4,play(){ad.paused=false;plays.push(r.t);return Promise.resolve()},pause(){ad.paused=true}},radio=jamRadio(ad)
    r.at(progress(r.t)-4,9);for(let i=0;i<40;i++)r.step(.05)
    // The last car in the queue, and the player's right behind it. Somebody who
    // is only catching up is no queue yet: wait until two in one lane creep.
    let last
    for(let i=0;i<1200&&!last;i++){
      if(i)r.step(.05)
      const row=traffic.drivers.filter(c=>c.active).map(c=>({c,at:route.locate(c.pos.x,c.pos.z)})).filter(o=>o.at?.distance<9&&o.at.u<progress(r.t)).sort((a,b)=>a.at.u-b.at.u)
      last=row.find((o,n)=>{
        const rest=row.slice(n+1).filter(b=>abs(b.at.side-o.at.side)<1),next=rest[0]
        return o.c.speed<1.9&&next?.c.speed<1.9&&next.at.u-o.at.u<(o.c.l+next.c.l)/2+3&&!row.slice(0,n).some(b=>abs(b.at.side-o.at.side)<1&&o.at.u-b.at.u<14)
      })
    }
    assert.ok(last,name+': no queue')
    const from=r.t
    let u=last.at.u-(last.c.l+4.4)/2-1.6
    const side=last.at.side,p=route.at(u,side)
    g.pos.set(p.x,0,p.z);g.yaw=p.yaw;g.type='sedan';g.speed=0;g.body={type:'sedan',pos:g.pos,w:1.8,l:4.4,yaw:g.yaw,speed:0};g.keys.add('KeyW')
    for(let i=0;i<seconds*20;i++){
      const x=-Math.sin(g.yaw),z=-Math.cos(g.yaw)
      let gap=30
      for(const c of traffic.drivers)if(c.active){const a=c.pos.x-g.pos.x,b=c.pos.z-g.pos.z,f=a*x+b*z;if(f>0&&abs(a*z-b*x)<(c.w+1.8)/2-.1)gap=min(gap,f-(c.l+4.4)/2)}
      const want=max(0,min(9,(gap-1.2)*.8))
      g.speed=max(0,g.speed+max(-.3,min(.1,want-g.speed)));if(g.speed<.02)g.speed=0
      if(want<.1)g.keys.delete('KeyW');else g.keys.add('KeyW')
      u+=g.speed*.05
      const q=route.at(u,side);g.pos.set(q.x,0,q.z);g.yaw=g.camYaw=g.body.yaw=q.yaw;g.body.speed=g.speed
      r.step(.05);radio.update(g,true)
    }
    assert.equal(plays.length,1,name+': '+plays.length);assert.ok(plays[0]-from>=5,name+' too early')
    // Nobody in front: the same speed says nothing.
    for(const c of [...traffic.drivers])if(c.active)traffic.discard(c)
    g.time+=130
    for(let i=0;i<200;i++){g.time+=.05;g.speed=1.2;radio.update(g,true)}
    assert.equal(plays.length,1);assert.ok(ad.paused)
  }
})
