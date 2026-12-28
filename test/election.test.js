// The fictional election: a pure function of the calendar and of one saved
// ballot. First the rules without a picture, then a visitor who walks through
// a whole cycle, skips time, reloads, votes once and sees what has changed.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {floorAt,heightAt,onFoot,sites,solidsOf,stopOf,visitor} from './election-lab.js'
import {makeCalendar} from '../src/dhaka-calendar.js'
import {readLiving,shiftLiving} from '../src/living-state.js'
import {cast,candidates,panels,proposals} from '../src/election-cast.js'
import {ballotKey,choiceIn,effectAt,eventOn,events,fasting,length,marches,planOf,places,rest,resultOf,starts,stateAt,tallyAt,times,upcoming} from '../src/election-cycle.js'
import {everyLine,questions,recorded,tables,timeOf} from '../src/election-lines.js'
import {ceremonyOf,company,forget,forumOf,itemAt,nominationAt,visitAt} from '../src/election-forum.js'
import {createBallot} from '../src/election-vote.js'
import {atBooth,atBox,atDesk,frames,givers,pollList,polls,standing,waiting} from '../src/election-places.js'
import {live,roster} from '../src/election-roster.js'
import {nets,treads,wayTo} from '../src/election-ways.js'
import {departures,gathered,nextBus} from '../src/election-bus.js'
import {offers} from '../src/madhur-table.js'
import {menu} from '../src/election-art.js'
import {sets} from '../src/election-props.js'
import {crowdClips,crowdKinds,crowdThings} from '../src/election-crowd.js'
import {adorn,scarfHolds} from '../src/election-heads.js'
import {bakeKind} from '../src/street-crowd.js'
import {createWalker,prepareBody} from '../src/streetlife-people.js'
import * as ducsu from '../src/ducsu-plan.js'
import * as madhur from '../src/madhur-plan.js'
import {text as linesFile} from '../art/ducsu/lines.mjs'

const {abs}=Math,base=20800
const at=(day,minute)=>({ordinal:base+day,minute})
const phase=(day,minute,festival='None')=>stateAt(at(day,minute),base,festival,{}).phase

// ---- The rules ------------------------------------------------------------
test('two days of a cycle hold the election, and midnight changes nothing by itself',()=>{
  const seen=[]
  for(let day=0;day<length;day++)for(let m=0;m<1440;m++){
    const p=phase(day,m)
    if(seen.at(-1)?.[2]!==p)seen.push([day,m,p])
  }
  assert.deepEqual(seen,[[0,0,'before'],[2,0,'quiet'],[2,times.nominate,'nominate'],[2,times.campaign,'campaign'],[2,times.forum,'forum'],[2,times.evening,'evening'],
    [2,times.quiet,'quiet'],[3,times.poll,'poll'],[3,times.seal,'seal'],[3,times.count,'count'],[3,times.result,'result'],[3,times.after,'after']])
  // Nominations in the morning, the forum in the afternoon, polling from nine
  // to four, the result at eight in the evening.
  assert.ok(times.nominate>=480&&times.campaign<=720);assert.ok(times.forum>=840&&times.evening<=1080)
  assert.deepEqual([times.poll,times.seal,times.result],[540,960,1200])
  assert.equal(phase(3,0),'quiet');assert.equal(phase(2,1439),'quiet');assert.equal(phase(4,0),'after');assert.equal(phase(7,1439),'after')
})

test('any moment gives the same answer, whatever was asked before',()=>{
  const ask=(d,m)=>JSON.stringify([stateAt(at(d,m),base,'None',{}),effectAt(at(d,m),base,{},'None'),tallyAt(1,m)])
  const moments=Array.from({length:240},(_,i)=>[(i*37)%40,(i*611)%1440]),first=moments.map(p=>ask(...p))
  assert.deepEqual([...moments].reverse().map(p=>ask(...p)).reverse(),first)
  // The clock of a phase counts play seconds, two for a minute.
  const s=stateAt(at(2,times.forum+10),base,'None',{})
  assert.equal(s.t,20);assert.equal(s.left,(times.evening-times.forum-10)*2)
})

test('a strike day here is a strike day in the game',()=>{
  let strikes=0
  for(let o=20650;o<21650;o++){
    const calendar=makeCalendar(o*86400000),clock=calendar.update({settings:{festival:'Calendar',weather:'Daylight'},time:0},0),why=rest(o)
    assert.equal(clock.ordinal,o)
    if(clock.hartal){strikes++;assert.ok(why,'a hartal on '+o)}
    if(why==='Hartal')assert.ok(clock.hartal,o+' is quiet in the game')
    if(clock.eid||clock.boishakh)assert.ok(why,clock.festival)
    if(!why)assert.ok(!clock.hartal&&!clock.eid&&!clock.boishakh)
  }
  assert.ok(strikes>30)
})

test('no election on Boishakh, Eid or a strike day, and none beside a march',()=>{
  let moved=0,lost=0
  for(let from=20600;from<20608;from++)for(let n=0;n<140;n++){
    const p=planOf(n,from)
    if(p.first==null){lost++;continue}
    assert.equal(rest(p.first),'');assert.equal(rest(p.vote),'');assert.equal(p.vote,p.first+1)
    const day=p.first-p.from
    assert.ok(starts.includes(day)&&day+1<length)
    if(day!==starts[0]){moved++;assert.ok(p.why,'a reason for the delay')}
    for(const d of [day,day+1])assert.ok(!marches.includes(d),'a march and an election on day '+d)
  }
  assert.ok(moved>20,moved+' postponed');assert.ok(lost<moved,lost+' given up')
  for(const festival of ['Boishakh','Eid','Eid-ul-Adha','Hartal']){
    assert.equal(planOf(3,base,festival).first,null);assert.equal(phase(2,1000,festival),'cancelled')
    assert.ok(proposals[effectAt(at(2,1000),base,{},festival).id],'the last promise stays at work')
  }
  assert.equal(phase(2,1000,'Ramadan'),'forum')
})

test('the count is plausible, the same for everybody, and six people win in turn',()=>{
  const wins={},margins=[]
  let ties=0
  for(let n=0;n<300;n++){
    const r=resultOf(n)
    wins[r.winner.id]=(wins[r.winner.id]||0)+1;margins.push(r.margin);ties+=r.tie
    assert.equal(r.proposal,r.winner.proposal);assert.equal(r.votes.reduce((a,b)=>a+b,0),r.total)
    assert.ok(r.turnout>.6&&r.turnout<.85,'turnout '+r.turnout);assert.ok(Math.min(...r.votes)>300)
    if(n%6===0)assert.equal(new Set(Array.from({length:6},(_,i)=>resultOf(n+i).winner.id)).size,6)
    if(n)assert.notEqual(resultOf(n-1).winner.id,r.winner.id)
  }
  for(const c of candidates)assert.equal(wins[c.id],50)
  assert.ok(ties>20&&ties<90,ties+' ties');assert.ok(!margins.includes(1),'one vote apart')
})

test('one ballot decides a tie and nothing else',()=>{
  let ties=0
  for(let n=0;n<240;n++){
    const plain=resultOf(n)
    for(const c of candidates){
      const r=resultOf(n,c.id)
      assert.equal(r.total,plain.total+1)
      if(!plain.tie){assert.equal(r.winner.id,plain.winner.id);continue}
      const level=[candidates[plain.order[0]].id,candidates[plain.order[1]].id]
      if(level.includes(c.id)){assert.equal(r.winner.id,c.id);assert.equal(r.margin,1);assert.equal(r.lots,false)}
      else{assert.equal(r.winner.id,plain.winner.id);assert.equal(r.lots,true)}
    }
    if(plain.tie){ties++;assert.equal(plain.margin,0);assert.equal(plain.lots,true);assert.ok(ceremonyOf(n).items.some(i=>i.line.id==='r-tie1'||/লটারি/.test(i.line.bn)),'lots are drawn aloud')}
  }
  assert.ok(ties>20)
})

test('the tally grows place by place and ends in the result',()=>{
  for(const n of [0,3,7,19]){
    let last=tallyAt(n,times.count)
    assert.ok(last.votes.every(v=>v===0))
    for(let m=times.count;m<=times.done;m+=3){
      const t=tallyAt(n,m)
      t.votes.forEach((v,i)=>assert.ok(v>=last.votes[i],'a pile shrinks'));assert.ok(t.place>=last.place);last=t
    }
    last=tallyAt(n,times.done);assert.equal(last.done,true);assert.deepEqual(last.votes,resultOf(n).votes)
    assert.deepEqual(tallyAt(n,1300,'tithi').votes,resultOf(n,'tithi').votes)
  }
  assert.equal(places.length,pollList.length)
})

test('a result works from eight in the evening until the next one',()=>{
  const now=effectAt(at(3,times.result),base,{},'None'),before=effectAt(at(3,times.result-1),base,{},'None')
  assert.equal(now.n,0);assert.equal(before.n,-1);assert.equal(now.since,base+3);assert.equal(now.id,resultOf(0).proposal)
  for(const [d,m] of [[3,1439],[4,0],[7,1439],[8,0],[10,900],[11,1199]])assert.deepEqual(effectAt(at(d,m),base,{},'None'),now)
  assert.equal(effectAt(at(11,1200),base,{},'None').n,1)
  // Only a tie can be moved by the ballot, and then the effect moves along.
  const n=Array.from({length:60},(_,i)=>i).find(i=>resultOf(i).tie),r=resultOf(n),other=candidates[r.order[1]]
  assert.equal(effectAt({ordinal:base+n*length+4,minute:0},base,{[ballotKey(n)]:other.id},'None').id,other.proposal)
})

// ---- One ballot -----------------------------------------------------------
test('one paper per cycle, marked, folded and dropped where it was taken',()=>{
  const book={votes:{}}
  let saves=0
  const b=createBallot(()=>book,()=>saves++)
  assert.equal(b.take(0,'ducsu'),false,'nobody votes without the role')
  b.answer(false);assert.equal(b.role,'visitor');assert.equal(b.take(0,'ducsu'),false)
  b.answer(true);assert.equal(b.role,'student');assert.equal(saves,2)
  assert.equal(b.take(0,'ducsu'),true);assert.equal(b.take(0,'arts'),false,'a second paper')
  assert.equal(b.fold(),false,'an empty paper');assert.equal(b.mark('nobody'),false);assert.equal(b.mark('ratul'),true);assert.equal(b.drop(0,'ducsu'),false,'an open paper')
  assert.equal(b.fold(),true);assert.equal(b.drop(0,'arts'),false,'another box');assert.equal(saves,2)
  assert.equal(b.drop(0,'ducsu'),true);assert.equal(saves,3)
  assert.equal(choiceIn(book.votes,0),'ratul');assert.equal(b.voted(0),true);assert.equal(b.take(0,'arts'),false);assert.equal(b.paper,null)
  // A paper that never reached the box leaves no trace.
  assert.equal(b.take(1,'arts'),true);b.mark('tithi');b.fold();assert.equal(b.giveBack(),true);assert.equal(b.voted(1),false);assert.equal(saves,3)
})

test('a long game keeps the role and the ballot of this cycle in its save',()=>{
  let book=readLiving({v:1,base})
  const b=createBallot(()=>book)
  b.answer(true)
  for(let n=0;n<60;n++){
    assert.ok(b.take(n,'ducsu'));b.mark(candidates[n%6].id);b.fold();assert.ok(b.drop(n,'ducsu'))
    book=readLiving(JSON.parse(JSON.stringify(book)))
    assert.equal(b.role,'student');assert.equal(b.voted(n),true)
  }
  // A game that is opened on a later date carries on in the same cycle.
  const day=book.base;shiftLiving(book,11);assert.equal(book.base,day+11);assert.equal(b.voted(59),true)
})

// ---- People and words -----------------------------------------------------
// Candidates of the DUCSU polls of 2019 and 2025 as printed in the daily
// papers. Used here only to keep our invented names apart from real people.
const real=`আবিদুল ইসলাম খান, শেখ তানভীর বারী হামিম, তানভীর আল হাদী মায়েদ, শেখ তাসনিম আফরোজ ইমি, মেঘমল্লার বসু, জাবির আহমেদ জুবেল, আবু সাদিক কায়েম, এস এম ফরহাদ, মহিউদ্দিন খান, আব্দুল কাদের, আবু বাকের মজুমদার, আশরেফা খাতুন, জামালুদ্দীন মুহাম্মাদ খালিদ, মাহিন সরকার, ফাতেহা শারমিন এ্যানি, উমামা ফাতেমা, আল সাদী ভূঁইয়া, জাহেদ আহমদ, ইয়াসিন আরাফাত, খায়রুল আহসান মারজান, সাইফ মোহাম্মদ আলাউদ্দিন, বিন ইয়ামিন মোল্লা, সাবিনা ইয়াসমিন, রাকিবুল ইসলাম, নাঈম হাসান হৃদয়, এনামুল হাসান অনয়, অদিতি ইসলাম, আরিফুল ইসলাম, এহসানুল ইসলাম, চেমন ফারিয়া ইসলাম মেঘলা, মেহেদী হাসান, আবু হায়াত মো. জুলফিকার জিসান, চিম চিম্যা চাকমা, সাইফ উল্লাহ সাইফ, সৈয়দ ইমাম হাসান অনিক, আরকানুল ইসলাম রূপক, আনোয়ার হোসাইন, মেহেদী হাসান মুন্না, সানজিদা আহমেদ তন্বী, মোজাম্মেল হক, নূজিয়া হাসিন, আকাশ আলী, লিটন ত্রিপুরা, নিনাদ খান, নাঈম উদ্দীন, ফারিয়া মতিন, মালিহা তাবাসসুম, আবু মুজাহিদ আকাশ, শেখ তাসনিভা সৃষ্টি, ফাতিন ইশরাক, আলমগীর হোসেন, হেমা চাকমা, পৃথিং মারমা, রাহনুমা আহমেদ, ইকবাল হায়দার, খান জসিম, আসিফ আবদুল্লাহ, শরিফুল ইসলাম মুয়াজ, আরমান হোসাইন, ফাতেমা তাসনিম জুমা, উম্মে সালমা, নুরুল ইসলাম সাব্বির, এম এম আল মিনহাজ, সাখাওয়াত জাকারিয়া, সাজ্জাদ হোসাইন খান, মাজহারুল ইসলাম, সর্ব মিত্র চাকমা, রাইসুল ইসলাম, সাবিকুন নাহার তামান্না, আফসানা আক্তার, নাহিয়ান ফারুক, মহির আলম, হাসিবুল ইসলাম, আনিকা তাহসিনা, মিতু আক্তার, তাপসী রাবেয়া, রওনক জাহান, মাহফুজা নওয়ার নওরীন, আশিকুর রহমান, ফারজানা আক্তার মিতু, নূমান আহমাদ চৌধুরী, সুমী চাকমা, অনিদ হাসান, তানভীর সামাদ, রুপাইয়া শ্রেষ্ঠা তঞ্চঙ্গ্যা, ইসরাত জাহান নিঝুম, নুসরাত জাহান নিসু, নওরীন সুলতানা তমা, ববি বিশ্বাস, অর্ক বড়ুয়া, এ বি জুবায়ের, মোসাদ্দেক আলী ইবনে মুহাম্মদ, নিত্যানন্দ পাল, রঞ্জন রায়, জারিফ রহমান, নুরুল হক নুর, রেজওয়ানুল হক চৌধুরী শোভন, গোলাম রাব্বানী, সাদ্দাম হোসেন, লিটন নন্দী, উম্মে হাবিবা বেনজীর, সাদিকুল ইসলাম সাদিক, রাশেদ খান, ফারুক হাসান, অরণি সেমন্তি খান`.split(',').map(s=>s.trim())
const realPanels=['ঐক্যবদ্ধ শিক্ষার্থী জোট','বৈষম্যবিরোধী শিক্ষার্থী সংসদ','প্রতিরোধ পর্ষদ','স্বতন্ত্র শিক্ষার্থী ঐক্য','সমন্বিত শিক্ষার্থী সংসদ','ডাকসু ফর চেঞ্জ','অপরাজেয় ৭১','অদম্য ২৪','ডিইউ ফার্স্ট','ভোট ফর চেঞ্জ','ছাত্র ফেডারেশন','সম্মিলিত ছাত্র ঐক্য']

test('six invented candidates in three panels, none with the name of a real one',()=>{
  assert.equal(candidates.length,6);assert.deepEqual(candidates.map(c=>c.no),[1,2,3,4,5,6])
  assert.equal(new Set(candidates.map(c=>c.proposal)).size,6);assert.equal(new Set(candidates.map(c=>c.panel)).size,3)
  const words=new Set(real.flatMap(n=>[n.split(' ')[0],n.split(' ').at(-1)]))
  for(const c of candidates){
    const first=c.bn.split(' ')[0]
    assert.ok(!real.includes(c.bn)&&!real.some(n=>n.split(' ').includes(first)),c.bn)
    assert.ok(proposals[c.proposal]&&panels[c.panel]);assert.ok(c.manner.every(Boolean)&&c.doubt.every(Boolean)&&c.pitch.every(Boolean),c.en+' has a manner, a wish and a weakness')
    assert.match(c.face.skin,/^#/)
  }
  assert.ok(words.size>120)
  for(const p of Object.values(panels))assert.ok(!realPanels.some(r=>r.includes(p.bn)||p.bn.includes(r)),p.bn)
  // Faces on paper differ: hair, clothes, glasses, beard.
  assert.equal(new Set(candidates.map(c=>JSON.stringify(c.face))).size,6)
})

test('every line is Bangla and English, short enough for a caption and spoken by somebody',()=>{
  const lines=everyLine(),ids=new Set()
  assert.ok(lines.length>=240,lines.length+' lines')
  for(const l of lines){
    assert.match(l.id,/^[a-z][\w-]{1,38}$/);assert.ok(!ids.has(l.id),l.id);ids.add(l.id)
    assert.ok(cast[l.who],l.id+' is spoken by '+l.who)
    assert.match(l.bn,/[\u0980-\u09ff]/);assert.ok(!/[0-9A-Za-z]/.test(l.bn),l.id+' '+l.bn)
    assert.ok([...l.bn].length<=92,l.id+' is too long for two rows');assert.match(l.en,/[A-Za-z]/);assert.ok(!/[\u0980-\u09ff]/.test(l.en),l.id)
    assert.ok(l.mood,l.id+' has no mood')
  }
  for(const [id,c] of Object.entries(cast)){assert.ok(c.bn&&c.en&&typeof c.female==='boolean'&&c.age>17,id);assert.ok(lines.some(l=>l.who===id),id+' says nothing')}
  // No party, no front, no slogan, in any text a player can meet.
  const all=lines.map(l=>l.bn+' '+l.en).join('\n')+JSON.stringify([candidates,panels,proposals,events])
  for(const word of ['আওয়ামী','লীগ','বিএনপি','জামায়াত','শিবির','ছাত্রদল','এনসিপি','জাসদ','বাসদ','নৌকা','ধানের শীষ','দাঁড়িপাল্লা','Awami','BNP','Jamaat','Shibir','Chhatra','League'])assert.ok(!all.includes(word),word)
})

test('the file for the voices is written from the same lines',()=>{
  const exported=readFileSync(new URL('../art/voices/lines/election.json',import.meta.url),'utf8')
  assert.equal(exported.replace(/\r\n/g,'\n'),linesFile(),'run node art/ducsu/lines.mjs')
  const index=JSON.parse(readFileSync(new URL('../public/audio/election/index.json',import.meta.url),'utf8')),ids=new Set(everyLine().map(l=>l.id))
  for(const id of Object.keys(index))assert.ok(ids.has(id),id+' has a recording and no line')
})

test('a forum of eight questions that differ from cycle to cycle and reach all six',()=>{
  assert.ok(questions.length>=16)
  let last=new Set()
  for(let n=0;n<40;n++){
    const f=forumOf(n),now=new Set(f.exchanges.map(e=>e.q))
    assert.ok(f.exchanges.length>=6&&f.exchanges.length<=8,f.exchanges.length+' questions');assert.ok(f.items.at(-1).to<=f.length)
    for(const q of now)assert.ok(!last.has(q),q+' twice in a row')
    assert.deepEqual(candidates.map(c=>c.id).filter(id=>!f.items.some(i=>i.line.who===id)),[],'everybody answers something')
    f.items.reduce((a,b)=>{assert.ok(b.at>=a.to-1e-9);return b});assert.ok(f.items.some(i=>i.line.who==='host'))
    last=now
  }
  assert.equal(itemAt(forumOf(1).items,-5),null)
})

test('recorded voices may be quicker or slower than a reader, the forum still ends on time',()=>{
  const plain=Object.fromEntries(everyLine().map(l=>[l.id,timeOf(l)])),before=forumOf(0)
  try{
    for(const pace of [.75,1,1.15,1.3]){
      for(const [id,t] of Object.entries(plain))recorded[id]=+(t*pace).toFixed(2)
      forget()
      for(let n=0;n<18;n++){
        const f=forumOf(n);assert.ok(f.items.at(-1).to<=f.length,'over at '+pace);assert.ok(f.exchanges.length>=6,'six questions at '+pace)
        for(let i=1;i<f.items.length;i++)assert.ok(f.items[i].at>=f.items[i-1].to,'nobody talks over anybody')
        const c=ceremonyOf(n);assert.ok(c.items.at(-1).to<c.length&&c.length<180)
      }
    }
  }finally{for(const id of Object.keys(recorded))delete recorded[id];forget()}
  assert.deepEqual(forumOf(0),before)
})
test('candidates hand in forms one after another and visit the tables',()=>{
  for(let n=0;n<8;n++){
    const forms=new Set(),visits=new Set()
    for(let m=times.nominate;m<times.campaign;m++){const d=nominationAt(n,m);forms.add(d.who);assert.ok(d.t<=d.length)}
    for(let m=times.campaign;m<times.quiet;m++){const v=visitAt(n,m);if(v)visits.add(v.who)}
    assert.equal(forms.size,6);assert.ok(visits.size>=5)
  }
  assert.equal(visitAt(0,times.forum+5),null)
})

test('every scene at the tables is heard, and by people who sit there',()=>{
  const heard=new Set()
  for(let n=0;n<48;n++){
    const day=new Map()
    for(let m=660;m<1140;m+=5){
      const v=visitAt(n,m);if(!v)continue
      heard.add(v.scene.id);day.set(v.scene.id,(day.get(v.scene.id)||new Set()).add(v.i))
      for(const l of v.scene.lines)assert.ok(l.who===v.who||l.who==='mama'||company[v.table].includes(l.who),l.who+' speaks at table '+v.table+' in '+v.scene.id)
    }
    for(const [id,visits] of day)assert.equal(visits.size,1,id+' twice on one day')
  }
  assert.deepEqual(Object.values(tables).flat().map(s=>s.id).filter(id=>!heard.has(id)),[])
})

test('in Ramadan nobody campaigns in a shut canteen or speaks of food in the queue',()=>{
  const v=visitor({festival:'Ramadan'}),{first}=v.plan,t=live.a,heard=(minute,site,[a,b],seconds)=>{
    const lines=new Set()
    v.until(minute<540?first+1:first+(site==='arts'?1:0),minute);v.stand(site,a,b)
    for(let i=0;i<seconds*4;i++){v.pass(.25,.05);if(v.e.voice.speaking)lines.add(v.e.voice.speaking)}
    return [...lines]
  }
  assert.equal(v.g.clock.ramadan,true)
  assert.deepEqual(heard(702,'modhu',[t.u+1.6,t.v],30).map(l=>l.id),[],'voices from empty tables')
  assert.ok(heard(1095,'modhu',[t.u+1.6,t.v],50).length>0,'after iftar they come')
  const spot=polls.arts.queue[2],queue=heard(660,'arts',[spot[0]+1.2,spot[1]],120)
  assert.ok(queue.length>1);assert.ok(!queue.some(l=>/শিঙাড়া|খেয়ে/.test(l.bn)),queue.map(l=>l.bn).join(' | '))
  // The board sends people where somebody stands.
  assert.equal(eventOn('campaign',first,'Ramadan').site,'ducsu');assert.equal(eventOn('campaign',first,'None').site,'modhu')
  assert.equal(upcoming({ordinal:first,minute:600},v.g.ledger.living.base,'Ramadan',1)[0].site,'ducsu')
  assert.ok(events.every(e=>e.id!=='campaign'||e.site==='modhu'));assert.equal(fasting(first,'None'),false)
})

test('what comes next is always in the future and never decides anything',()=>{
  for(let d=0;d<16;d++)for(const m of [0,539,540,1199,1200,1439]){
    const list=upcoming(at(d,m),base,'None',4)
    assert.equal(list.length,4)
    list.reduce((a,e)=>{const t=e.ordinal*1440+e.at;assert.ok(t>a);return t},(base+d)*1440+m)
  }
  assert.deepEqual(events.map(e=>e.id),['nominate','campaign','forum','poll','count','result'])
})

// ---- Places ---------------------------------------------------------------
test('all six candidates are on the stage, on every quality',()=>{
  for(const quality of ['Performance','High','Ultra']){
    const v=visitor({quality}),{plan}=v
    for(const [day,minute] of [[plan.first,943],[plan.first,1010],[plan.vote,1201],[plan.vote,1206]]){
      v.until(day,minute).stand('ducsu',18.4,14).pass(6)
      for(const c of candidates)assert.ok(v.people.includes('ducsu/'+c.id),quality+' '+minute+': '+c.id+' is missing, there are '+v.people.join(' '))
    }
  }
})
test('nothing that is put up stands in a wall',()=>{
  const state={effect:'canteen',effectOf:'nodi',tables:'',phase:'poll',dark:0,last:{winner:{id:'nodi'}},plan:{},clock:{},n:0,litter:1},met=new Set()
  for(const name of Object.keys(sets))for(const k of [0,1])for(const few of [false,true])for(const s of solidsOf(name,{...state,k,few})){
    const id=sets[name].site,y=floorAt(id,s.u,s.v);met.add(name)
    for(const [a,b] of [[0,0],[-.7,-.7],[.7,-.7],[-.7,.7],[.7,.7]]){
      const x=a*s.w,z=b*s.d,u=s.u+x*s.c+z*s.s,v=s.v-x*s.s+z*s.c,h=heightAt(id,u,v,y,.01)
      assert.ok(h!==null&&abs(h-y)<.35,name+' at '+u.toFixed(2)+', '+v.toFixed(2)+' on '+h)
    }
  }
  for(const name of ['frames','stage','awning','rows','poll-ducsu','poll-modhu','poll-arts','poll-library','count','court','strings','bus-sign','library-late'])assert.ok(met.has(name),name)
})

test('every polling place stands free, and a voter gets from the street to the box',()=>{
  assert.equal(pollList.length,4)
  for(const q of pollList){
    const id=q.site,list=solidsOf('poll-'+q.id),walk=(name,points)=>assert.equal(stopOf(id,points,{y:floorAt(id,...points[0]),r:.2,solids:list,body:.16}),null,q.id+' '+name)
    const ask=atDesk(q),box=atBox(q),P=o=>[o.u,o.v]
    walk('comes',[...q.come,q.queue.at(-1)]);walk('queue',[...q.queue].reverse());walk('desk',[q.queue[0],P(ask)])
    q.booths.forEach((_,i)=>{const b=atBooth(q,i);walk('booth '+i,[P(ask),...q.round,P(b)]);walk('box from booth '+i,[P(b),...q.past[i%q.past.length],P(box)])})
    walk('leaves',[P(box),...q.exit,...q.go])
    // The visitor stands at the same three spots.
    for(const s of [ask,box,...q.booths.map((_,i)=>atBooth(q,i))])assert.ok(abs((heightAt(id,s.u,s.v,s.y)??9)-s.y)<.12,q.id+' '+s.u+', '+s.v)
  }
})

test('posters, givers and standing room keep off the walls',()=>{
  const free=(name,id,u,v,y=0,r=.2)=>assert.ok(abs((heightAt(id,u,v,y,r)??9)-y)<.12,name+' '+id+' '+u.toFixed(2)+', '+v.toFixed(2))
  for(const f of frames)for(const s of [-1,0,1])free('frame',f.site,f.u+Math.cos(f.yaw)*s*f.n*.36,f.v-Math.sin(f.yaw)*s*f.n*.36,0,.12)
  for(const [id,list] of Object.entries(givers))for(const g of list)free('giver',id,g.u,g.v)
  for(const k of ['forum','result','screen'])for(const s of standing[k])free(k,'ducsu',s.u,s.v)
  for(const s of standing.hall)free('hall','ducsu',s.u,s.v,ducsu.F)
  for(const s of waiting.print)free('print','ducsu',s.u,s.v)
  // The way from the road to the steps stays open through the crowd.
  for(const s of [...standing.result,...standing.forum])assert.ok(abs(s.u-ducsu.stage.aisle)>.5,'somebody in the aisle')
})

test('nobody with a name stands in a wall, is in two places or walks through one',()=>{
  const seen=new Set()
  for(let n=0;n<6;n++)for(let day=0;day<8;day++)for(let m=0;m<1440;m+=10){
    const clock={ordinal:base+n*8+day,minute:m},s=stateAt(clock,base,'None',{}),e=effectAt(clock,base,{},'None'),here=[]
    for(const zone of ['office','collection','out'])for(const id of ['ducsu','modhu']){
      const list=roster(id,{...s,clock,few:false,effect:e.id,winner:e.winner,since:clock.ordinal-e.since,zone,choice:null})
      assert.equal(new Set(list.map(p=>p.id)).size,list.length,'twice at '+id+' in '+s.phase)
      if(zone==='out')here.push(...list.map(p=>p.id).filter(i=>!['officer','guard','clerk'].includes(i)))
      for(const p of list){
        const key=id+p.id+p.u.toFixed(2)+p.v.toFixed(2)
        if(seen.has(key))continue
        seen.add(key)
        const y=p.y??0
        assert.ok(abs((heightAt(id,p.u,p.v,y,p.kind==='desk'||p.kind==='floor'?.12:.2)??9)-y)<.15,id+' '+s.phase+' '+p.id+' at '+p.u.toFixed(2)+', '+p.v.toFixed(2))
        if(p.from&&p.kind!=='desk'){const from=nets[id].points[p.from];assert.ok(from,p.from);assert.equal(stopOf(id,[from,...wayTo(id,from,[p.u,p.v])],{y:treads[id](...from),r:.2}),null,p.id+' in '+s.phase)}
      }
    }
    assert.equal(new Set(here).size,here.length,'in both places at once: '+here)
  }
  assert.ok(seen.size>60)
})

// ---- A visitor ------------------------------------------------------------
const meshes=scene=>{let n=0;scene.traverse(o=>{if(o.isMesh)n++});return n}

test('nothing is built and nobody asked while the visitor is elsewhere',()=>{
  const v=visitor()
  v.g.pos.set(4000,0,-6000);v.until(v.plan.first,1000)
  const before=meshes(v.scene)
  v.pass(6)
  assert.deepEqual(v.e.awake,[]);assert.equal(v.e.crowd,null);assert.equal(meshes(v.scene),before);assert.equal(v.e.prompt(),null);assert.equal(v.e.blocked(v.g.pos.x,v.g.pos.z),false)
  // On approach both places wake up, and everything goes again on leaving.
  v.stand('ducsu',18.4,14).pass(4)
  assert.deepEqual(v.e.awake.sort(),['ducsu','modhu']);assert.ok(v.e.crowd.size>30);assert.ok(meshes(v.scene)>20)
  v.g.pos.set(4000,0,-6000);v.pass(3)
  assert.deepEqual(v.e.awake,[]);assert.equal(v.e.crowd,null);assert.deepEqual([...v.e.props.made.keys()],[])
  assert.equal(meshes(v.scene),before,'something stays behind')
})

// What a visitor finds at each hour: sets, people and what is being said.
const hours=[
  ['nominate',0,560,'ducsu',[9.4,-4.6],{people:['officer'],say:true}],
  ['campaign',0,720,'modhu',[0,2.2],{people:[],sets:['frames'],crowd:'diners',say:true}],
  ['forum',0,980,'ducsu',[20.4,10],{people:['tithi','wasif','umeching','ratul','kashfia','toukir','host'],sets:['stage','rows'],crowd:'rows',say:true}],
  ['evening',0,1080,'ducsu',[20.4,14],{sets:['frames']}],
  ['quiet',0,1200,'ducsu',[20.4,14],{}],
  ['poll',1,640,'ducsu',[7,7.4],{people:['officer','clerk','guard'],sets:['poll-ducsu']}],
  ['seal',1,963,'ducsu',[3.6,9.6],{people:['officer','chief']}],
  ['count',1,1100,'ducsu',[3.6,6.8],{people:['clerk','guard','chief'],sets:['count'],crowd:'hall'}],
  ['result',1,1203,'ducsu',[18.4,12],{people:['chief','tithi','toukir'],crowd:'square',say:true}],
  ['after',1,1330,'ducsu',[18.4,12],{}],
  ['after',2,600,'modhu',[0,2.2],{people:['mama'],crowd:'diners'}]
]
test('every hour of the election can be entered by skipping time',()=>{
  const v=visitor(),{plan}=v
  for(const [name,k,m,id,[a,b],want] of hours){
    v.until(plan.first+k,m).stand(id,a,b).pass(2.5)
    assert.equal(v.e.state.phase,name)
    for(const p of want.people||[])assert.ok(v.people.includes(id+'/'+p),p+' is missing in '+name+': '+v.people)
    for(const s of want.sets||[])assert.ok([...v.e.props.made.keys()].some(n=>n===s||n.startsWith(s)),s+' is missing in '+name+': '+[...v.e.props.made.keys()])
    if(want.crowd)assert.ok(v.e.crowd.people(want.crowd).length>2,want.crowd+' in '+name)
    if(want.say){let heard=false;for(let i=0;i<40&&!heard;i++){v.pass(.5);heard=!!v.e.voice.speaking}assert.ok(heard,'silence in '+name)}
  }
})

test('a reload in any hour lands in the same scene',()=>{
  const v=visitor(),{plan}=v
  v.g.ledger.living.votes={role:'student',c0:'wasif'}
  for(const [name,k,m,id,[a,b]] of hours){
    v.until(plan.first+k,m).stand(id,a,b).pass(1.5)
    const again=visitor({living:v.g.ledger.living})
    again.until(v.g.clock.ordinal,v.g.clock.minute).stand(id,a,b).pass(3)
    v.pass(3)
    const scene=x=>[x.e.state.phase,x.e.state.n,x.e.effect.id,x.e.effect.since,x.people.sort().join(),[...x.e.props.made.keys()].sort().join(),x.e.ballot.voted(0)]
    assert.deepEqual(scene(again),scene(v),name)
  }
})

test('a visitor may vote once, and only after saying yes',()=>{
  const v=visitor(),{plan}=v,q=polls.ducsu,desk=atDesk(q),box=atBox(q)
  v.until(plan.vote,640).stand('ducsu',desk.u,desk.v).pass(2)
  assert.match(v.asked,/officer/i);v.press()
  assert.equal(v.g.living.sheet.page().rows[0].id,'yes');v.row('yes').pass(.4)
  assert.ok(v.e.ballot.paper);assert.equal(v.g.ledger.living.votes.role,'student')
  let booth
  for(let i=0;i<q.booths.length&&!booth;i++){const b=atBooth(q,i);v.stand('ducsu',b.u,b.v).pass(.5);if(/Mark/.test(v.asked))booth=b}
  assert.ok(booth,'a free booth');v.press();v.row('umeching').row('fold').pass(.4)
  assert.equal(v.g.ledger.living.votes.c0,undefined,'nothing is counted before the box')
  v.stand('ducsu',box.u,box.v).pass(.5);assert.match(v.asked,/box/);v.press().pass(1)
  assert.equal(v.g.ledger.living.votes.c0,'umeching')
  // Neither this desk nor another one gives out a second paper.
  for(const id of ['ducsu','modhu']){const d=atDesk(polls[id]);v.stand(id,d.u,d.v,polls[id].y).pass(2);v.press().pass(.3);assert.equal(v.e.ballot.paper,null);assert.equal(v.g.living.sheet.page,null)}
  assert.equal(Object.keys(v.g.ledger.living.votes).filter(k=>k!=='role').length,1)
  // The result does not say how the visitor voted.
  v.until(plan.vote,1230).stand('ducsu',18.4,12).pass(2)
  assert.ok(!v.g.said.concat(v.g.posts).some(t=>/your vote (was|went|for)|you voted/i.test(t)))
  assert.equal(v.e.state.result.total,resultOf(0).total+1)
})

test('whoever says no is asked only once and can still watch everything',()=>{
  const v=visitor(),{plan}=v,d=atDesk(polls.ducsu)
  v.until(plan.vote,640).stand('ducsu',d.u,d.v).pass(2).press().row('no').pass(1)
  assert.equal(v.e.ballot.role,'visitor');assert.equal(v.g.living.sheet.page,null)
  v.pass(3).press().pass(.5);assert.equal(v.g.living.sheet.page,null,'no second offer');assert.equal(v.e.ballot.paper,null)
  // The notice board takes a change of mind.
  v.stand('ducsu',9.6,-4.95).pass(.6);assert.match(v.asked,/notice/i);v.press()
  assert.ok(v.g.living.sheet.page().rows.some(r=>r.id==='enrol'));v.row('enrol');assert.equal(v.e.ballot.role,'student')
  // From the board one can wait for the next event. That casts no vote.
  const next=v.e.desk.upcoming()[0];v.row('wait0').pass(1)
  assert.equal(v.g.clock.ordinal,next.ordinal);assert.ok(v.g.clock.minute>=next.at-4&&v.g.clock.minute<next.at+2);assert.deepEqual(Object.keys(v.g.ledger.living.votes),['role'])
})

test('a paper that leaves the room or outlives the poll goes back blank',()=>{
  for(const leave of [v=>v.stand('ducsu',25,22),v=>v.until(v.g.clock.ordinal,970),v=>v.e.reset()]){
    const v=visitor(),d=atDesk(polls.ducsu)
    v.g.ledger.living.votes.role='student'
    v.until(v.plan.vote,800).stand('ducsu',d.u,d.v).pass(2).press();assert.ok(v.e.ballot.paper)
    v.e.ballot.mark('toukir');v.e.ballot.fold();leave(v);v.pass(.5)
    assert.equal(v.e.ballot.paper,null);assert.equal(v.e.ballot.voted(0),false)
  }
})

// ---- What a vote changes --------------------------------------------------
const cycleOf=effect=>{let n=1;while(resultOf(n).proposal!==effect)n++;return n}
// A visitor in the days after the vote that made this proposal win.
function after(effect,options){
  const v=visitor(options),n=cycleOf(effect)
  v.g.ledger.living.base=v.g.clock.ordinal-8*n-4
  v.until(v.g.clock.ordinal+1,600)
  assert.equal(v.e.effect.id,effect);assert.equal(v.g.clock.ordinal-v.e.effect.since,2)
  return v
}
test('nobody stands inside somebody else, whatever promise is at work',()=>{
  const close=new Set()
  const days=[[0,570,'ducsu',10,-1.5],[0,760,'modhu',0,3],[0,980,'ducsu',18.4,14],[0,1090,'ducsu',18.4,14],[1,640,'ducsu',4,9],[1,640,'modhu',8,1],[1,985,'ducsu',12,12],[1,1100,'ducsu',12,12],[1,1100,'ducsu',4,9],[1,1190,'ducsu',18.4,14],[1,1203,'ducsu',18.4,14],[1,1212,'ducsu',18.4,14]],quiet=[[2,600,'ducsu',18.4,14],[2,1110,'ducsu',18.4,14]]
  for(const [effect,scenes] of [['printing',[...days,...quiet]],['seats',quiet],['sports',quiet]])for(const [k,minute,id,u,w] of scenes){
    const v=after(effect),first=v.plan.first+8
    v.until(first,300);const {plan}=v
    v.until(k===0?plan.first:plan.vote+k-1,minute).stand(id,u,w).pass(4)
    const all=(v.e.crowd?.crowd.people||[]).filter(p=>!p.path).map(p=>[p.id||'queue',p.x,p.z,p.y])
    for(const site of v.e.awake)for(const [name,p] of v.e.troupe(site)?.people||[]){const q=v.byId.get(site).world([p.want.u,p.want.v]);all.push([name,q.x,q.z,p.want.y||0])}
    for(const [i,a] of all.entries())for(const b of all.slice(0,i))if(Math.abs(a[3]-b[3])<.5&&Math.hypot(a[1]-b[1],a[2]-b[2])<.5)close.add([effect,k,minute,id,a[0],b[0],Math.hypot(a[1]-b[1],a[2]-b[2]).toFixed(2)].join(' '))
  }
  assert.deepEqual([...close],[])
})
test('every promise that wins can be seen on the campus afterwards',()=>{
  const checks={
    library(v){
      v.until(v.g.clock.ordinal,1380).stand('library',0,4).pass(4)
      assert.ok(v.e.crowd.people('readers').length>20,'people read at eleven at night');assert.equal(v.e.library.lit,true,'the windows are lit')
      v.until(v.g.clock.ordinal+1,90).pass(2);assert.ok(v.e.crowd.people('readers').length>4,'still open at half past one')
      v.until(v.g.clock.ordinal,130).pass(4);assert.equal(v.e.crowd.people('readers').length,0);assert.equal(v.e.library.lit,false,'dark after two')
    },
    seats(v){
      v.until(v.g.clock.ordinal,940).stand('ducsu',ducsu.seatBoard.u-.85,ducsu.seatBoard.v).pass(2)
      assert.ok(v.e.props.has('seats'));assert.match(v.asked,/seat list/);assert.equal(v.e.crowd.people('list').length,2)
    },
    buses(v){
      v.until(v.g.clock.ordinal,departures[0]-12).stand('tsc',-8,33).pass(3)
      const {lateBus}=v.e,{x,z}=lateBus.body.position
      assert.ok(lateBus.shown,'a bus at the kerb');assert.ok(lateBus.blocked(x,z)&&!lateBus.blocked(x+8,z+8));assert.ok(v.e.crowd.people('bus').length>4,'people wait for it')
      const road=sites().get('tsc').local(x,z);assert.notEqual(heightAt('tsc',...road,0,1),null,'on the road and not in the wall')
      v.until(v.g.clock.ordinal,departures[1]+40).pass(2);assert.ok(!lateBus.shown,'gone after the last one')
    },
    canteen(v){
      v.until(v.g.clock.ordinal,780).stand('modhu',0,-3).pass(2)
      assert.ok([...v.e.props.made.keys()].some(k=>/price|board/.test(k)),'the price board: '+[...v.e.props.made.keys()])
      const egg=l=>l.find(o=>o.id==='egg');assert.ok(egg(offers(true)).price<egg(offers(false)).price);assert.ok(egg(offers(true)).heal>egg(offers(false)).heal)
      offers(true).forEach((o,i)=>assert.equal(o.price,menu[i][3],'the board tells the price one pays'))
    },
    printing(v){
      const {u,v:w}=ducsu.kiosk
      v.until(v.g.clock.ordinal,780).stand('ducsu',u,w+1.05).pass(2)
      assert.match(v.asked,/৳2/);assert.ok(v.e.crowd.people('print').length>=2);v.press()
      const cash=v.g.cash;v.row('minutes');assert.equal(v.g.cash,cash-4)
    },
    sports(v){
      v.until(v.g.clock.ordinal,1170).stand('ducsu',24,17).pass(5)
      assert.ok(v.e.props.has('court'));assert.ok(v.people.includes('ducsu/mouri')&&v.people.includes('ducsu/toukir'));assert.ok(v.e.props.lamps.lit,'the floodlights are on')
    }
  }
  assert.deepEqual(Object.keys(checks).sort(),Object.keys(proposals).sort())
  for(const [effect,check] of Object.entries(checks)){const v=after(effect);check(v)}
})

test('with another promise at work the same places are quiet',()=>{
  const v=after('seats')
  v.until(v.g.clock.ordinal,1380).stand('library',0,4).pass(3);assert.equal(v.e.crowd?.people('readers').length||0,0)
  v.until(v.g.clock.ordinal,1278).stand('tsc',-8,33).pass(2);assert.ok(!v.e.lateBus.shown)
  v.until(v.g.clock.ordinal,1170).stand('ducsu',24,17).pass(2);assert.ok(!v.e.props.has('court'))
  const p=after('canteen');p.until(p.g.clock.ordinal,780).stand('ducsu',ducsu.kiosk.u,ducsu.kiosk.v+1.05).pass(1);assert.match(p.asked,/৳3/)
})

test('the news of a result is saved and told once',()=>{
  const v=visitor(),{plan}=v
  v.until(plan.vote,1100).stand('ducsu',18.4,12).pass(1)
  const first=v.g.ledger.living.enacted
  assert.equal(first.id,v.e.effect.id);assert.deepEqual(v.g.posts,[],'nothing old is news')
  v.until(plan.vote,1201).pass(2);assert.equal(v.g.posts.length,1);assert.match(v.g.posts[0],/fictional/);assert.deepEqual(v.g.ledger.living.enacted,{id:resultOf(0).proposal,day:plan.vote,n:0})
  v.pass(3);assert.equal(v.g.posts.length,1)
  const again=visitor({living:v.g.ledger.living});again.until(plan.vote,1230).stand('ducsu',18.4,12).pass(1);assert.deepEqual(again.g.posts,[])
  // The journal row says what this is.
  assert.match(v.e.rows()[0].info,/^Fictional/);
  for(let k=0;k<7;k++)for(const m of [500,700,1000,1300]){v.until(plan.vote+k,m);assert.doesNotMatch(v.e.rows()[0].info,/ducsu|modhur|tsc|undefined/,'names keep their capitals')}
  assert.equal(v.e.act('election'),true);assert.ok(v.g.waypoint.landmark)
})

test('every sheet can be opened at any time, in both languages, and says that it is a story',()=>{
  const v=visitor(),{plan}=v,{pages}=v.e
  for(const [d,m] of [[plan.first-1,700],[plan.first,540],[plan.first,700],[plan.first,1000],[plan.first,1380],[plan.vote,600],[plan.vote,965],[plan.vote,1100],[plan.vote,1203],[plan.vote+1,60],[plan.vote+3,900]]){
    v.until(d,m).stand('ducsu',18.4,12).pass(.6)
    const all={board:pages.board(),people:pages.people(),outcome:pages.outcome(),offer:pages.offer('ducsu'),stall:pages.stall(),minutes:pages.minutes(),names:pages.names(),list:pages.list(),bust:pages.bust(),
      ...Object.fromEntries(candidates.map(c=>[c.id,pages.person(c.id)])),...Object.fromEntries(ducsu.panels.map(q=>['panel '+q.id,pages.history(q.id)]))}
    for(const [name,q] of Object.entries(all)){
      const text=[q.title,q.caption,q.area,q.note,q.extra,q.foot,...(q.rows||[]).flatMap(r=>[r.label,r.tag,r.description])].filter(t=>t!=null).join(' ')
      assert.doesNotMatch(text,/undefined|NaN|\[object|null/,name+' at '+d+' '+m);assert.match(text,/[\u0980-\u09ff]/,name);assert.match(text,/[A-Za-z]{4}/,name)
      if(/panel|bust/.test(name))assert.match(text,/<cite>/,name+' names its source')
      else if(['board','people','outcome','offer','minutes','names','list',...candidates.map(c=>c.id)].includes(name))assert.match(text,/ictional|made up/,name+' says it is invented')
    }
  }
})

// ---- Tables, chairs and the low setting -----------------------------------
test('sit at a table, order, pay when it comes, eat and get up',()=>{
  const v=visitor({cash:100}),{plan}=v
  v.until(plan.first-1,780).stand('modhu',0,2).pass(2)
  let chair
  for(const c of madhur.chairs){v.stand('modhu',...c.out).pass(.3);if(v.asked==='Sit down'){chair=c;break}}
  assert.ok(chair,'a free chair at one in the afternoon');v.press().pass(1);assert.ok(v.g.seat)
  v.press();const row=v.g.living.sheet.page().rows.find(r=>r.id==='shingara');assert.ok(row);v.row('shingara');v.g.living.sheet.close()
  assert.equal(v.g.cash,100,'not paid yet')
  const health=v.g.health
  for(let i=0;i<120&&v.g.cash===100;i++)v.pass(.5)
  assert.equal(v.g.cash,100-offers(false).find(o=>o.id==='shingara').price)
  for(let i=0;i<120&&v.g.health===health;i++)v.pass(.5)
  assert.ok(v.g.health>health,'it does one good');v.e.input('KeyW');v.pass(.3);assert.equal(v.g.seat,null)
})

test('a chair in the forum is a real one, and gives way when the forum is over',()=>{
  const v=visitor(),{plan}=v
  v.until(plan.first,times.forum+12).stand('ducsu',20.4,10).pass(3)
  let sat=false
  for(const c of ducsu.audience){v.stand('ducsu',c.u,c.v-.46).pass(.3);if(v.asked==='Sit down'){v.press();sat=c.id;break}}
  assert.ok(sat,'a free chair');assert.equal(v.e.chair,sat);assert.match(v.asked,/Stand/)
  assert.ok(!v.e.crowd.people('rows').some(p=>p.id===sat),'nobody else on it')
  v.pass(2);v.until(plan.first,1075).pass(1);assert.equal(v.g.seat,null)
})

test('Performance has fewer people and every function',()=>{
  const spots=[['ducsu',9.6,-4.95,0,700],['ducsu',ducsu.kiosk.u,ducsu.kiosk.v+1.05,0,700],['ducsu',19.04,-16.37,0,700],['modhu',madhur.bust.u,madhur.bust.v-.95,0,700],
    ...frames.map(f=>[f.site,f.u+Math.sin(f.yaw)*.8,f.v+Math.cos(f.yaw)*.8,0,700]),...pollList.map(q=>{const d=atDesk(q);return [q.site,d.u,d.v,1,700,q.y]})]
  const low=visitor({quality:'Performance'}),high=visitor(),asked=v=>spots.map(([id,a,b,k,m,y])=>{v.until(v.plan.first+k,m).stand(id,a,b,y).pass(1.2);return v.asked})
  const a=asked(low),b=asked(high)
  assert.deepEqual(a,b);assert.ok(a.every(Boolean),a.join(' | '))
  for(const v of [low,high])v.until(v.plan.vote,1203).stand('ducsu',18.4,12).pass(3)
  assert.ok(low.e.crowd.size<high.e.crowd.size);assert.ok(low.people.length<=high.people.length);assert.ok(low.people.includes('ducsu/chief'))
})

test('nobody stands or sits next to a twin',()=>{
  // Eight bodies, up to seventy people: neighbours have another face and
  // another colour.
  const v=visitor(),{plan}=v
  for(const [day,minute,site,at,name] of [[plan.first,960,'ducsu',[20.4,10],'rows'],[plan.vote,1206,'ducsu',[18.4,12],'square'],[plan.first,720,'modhu',[0,2.2],'diners'],[plan.vote,640,'modhu',[8,3],'queue']]){
    v.until(day,minute).stand(site,...at).pass(3)
    const list=v.e.crowd.crowd.people.filter(p=>!p.path)
    let near=0
    assert.ok(list.length>6,name)
    for(const [i,p] of list.entries())for(const q of list.slice(0,i)){
      if(Math.hypot(p.x-q.x,p.z-q.z)>.9)continue
      near++;assert.notEqual(p.data.order,q.data.order,'two of the same body in '+name);assert.notEqual(p.tint,q.tint,'two of the same colour in '+name)
    }
    if(name!=='queue')assert.ok(near>1,'no neighbours in '+name)
  }
})

test('the end of a long scarf lies on the back, only in this crowd',()=>{
  const v=visitor();v.until(v.plan.first,960).stand('ducsu',20.4,10).pass(3)
  const {data}=v.e.crowd.crowd.people.find(p=>p.data.order===0),city=data.shape.attributes,own=data.near.shape.attributes
  const out=({position:p,skinIndex:j,skinWeight:w})=>{let z=0;for(let i=0;i<p.count;i++)if(j.getX(i)===1&&w.getX(i)>.98&&p.getY(i)>1.06&&p.getY(i)<1.3)z=Math.max(z,p.getZ(i));return z}
  assert.ok(out(city)>.2,'the shape that all pedestrians share is as it was');assert.ok(out(own)<.16,out(own));assert.equal(own.normal,city.normal)
})

test('a crowd leaves the visitor a way out and never closes a road',()=>{
  const v=visitor(),{plan}=v
  v.until(plan.vote,1210).stand('ducsu',18.4,14).pass(3)
  const go=onFoot('ducsu',nets.ducsu.points.road),q=sites().get('ducsu')
  let blocked=0,open=0
  for(let w=16.6;w>2.8;w-=.4){assert.ok(go(18.4,w));const p=q.world([18.4,w]);if(v.e.blocked(p.x,p.z))blocked++;else open++}
  assert.ok(open>blocked*4,open+' free and '+blocked+' taken in the aisle')
  // Somebody who is already inside a body is never held there.
  const p=v.e.crowd.people('square')[0];v.g.pos.set(p.x,0,p.z);assert.equal(v.e.blocked(p.x+.05,p.z),false)
})

test('phones, cameras and ballots are in the hand and not in the air',()=>{
  const clips=Object.fromEntries(['phone','film','walk','mark'].map(k=>[k,crowdClips[k]])),kind=crowdKinds[1],things=crowdThings()
  while(!prepareBody(kind.body,true,true));
  const work=bakeKind(kind,clips,0,.09);let step=work.next();while(!step.done)step=work.next()
  const d=step.value,actor=createWalker(kind.body,{campus:true}),{bones,boneInverses}=actor.children[0].skeleton
  const rest=name=>new T.Vector3().setFromMatrixPosition(boneInverses[bones.findIndex(b=>b.name===name)].clone().invert()),knuckles=rest('rightKnuckles'),hand=rest('rightHand')
  for(const [clip,hold] of [['phone','phone'],['film','camera'],['walk','ballot'],['mark','ballot']]){
    const h=things[hold],b=d.bones.indexOf(h.bone),c=d.clips[clip]
    for(let f=0;f<c.frames;f++){
      const m=new T.Matrix4(),at=((c.first+f)*d.count+b)*12
      for(let r=0;r<3;r++)for(let k=0;k<4;k++)m.elements[k*4+r]=d.joints[at+r*4+k]
      const p=new T.Vector3(...h.at).applyMatrix4(m),near=Math.min(p.distanceTo(knuckles.clone().applyMatrix4(m)),p.distanceTo(hand.clone().applyMatrix4(m)))
      assert.ok(near<.13,`${hold} is ${near.toFixed(2)} m from the hand in ${clip}`)
    }
  }
})

// What a body shows above the collar: rims before the eyes, a bun behind.
const headOf=([body,,cut])=>{
  while(!prepareBody(body,true,true));
  const actor=createWalker(body,{campus:true});if(cut)actor.userData.setTailoring(cut)
  const {position,surface}=actor.children[0].geometry.attributes,hair=[],out={actor,hair,glasses:0,back:0,low:9}
  for(let i=0;i<position.count;i++){
    const x=position.getX(i),y=position.getY(i),z=position.getZ(i),s=Math.round(surface.getX(i))
    if(s===2&&y>1.585&&y<1.63&&z<-.1)out.glasses++
    if((s===9||s===4)&&abs(x)<.2&&y>1){out.low=Math.min(out.low,y);if(y>1.5)hair.push([x,y,z]);if(y>1.55)out.back=Math.max(out.back,z)}
  }
  return out
}
test('everybody looks like the portrait on the poster',()=>{
  for(const c of candidates){
    const h=headOf(c.look),f=c.face,wears=c.wears||{}
    assert.equal(h.glasses>0,!!f.glasses,c.id+' glasses')
    assert.equal(wears.scarf!==undefined,f.style==='scarf',c.id+' scarf');assert.equal(!!wears.beard,!!f.beard,c.id+' beard');assert.equal(!!wears.curls,f.style==='curly',c.id+' curls')
    if(f.style==='bun')assert.ok(h.back>.13&&h.low>1.45,c.id+' has no bun')
    if(wears.scarf!==undefined)assert.equal(new T.Color(f.trim).getHex(),wears.scarf)
    assert.equal(new T.Color(f.cloth).getHex(),c.look[1],c.id+' wears another colour')
  }
  // Beard and curls sit on the head that is there, and follow a finer one.
  for(const id of ['wasif','ratul']){
    const {actor}=headOf(cast[id].look),[body]=actor.children,refit=adorn(actor,cast[id].wears,new T.MeshStandardMaterial()),hair=body.children.at(-1)
    assert.equal(hair.skeleton,body.skeleton);assert.ok(hair.geometry.index.count>900,id)
    const {position:p}=hair.geometry.attributes,b=new T.Box3().setFromBufferAttribute(p)
    assert.ok(id==='wasif'?b.max.y<1.63&&b.min.y>1.47&&b.min.z<-.11:b.min.y>1.58&&b.max.y<1.8,JSON.stringify(b))
    const first=hair.geometry;refit();assert.equal(hair.geometry,first)
    body.geometry=body.geometry.clone();refit();assert.notEqual(hair.geometry,first)
  }
})
test('a scarf covers hair and ears, and only bodies with a bun wear one',()=>{
  // The farthest hit of a level ray from the middle of the head.
  const reach=(g,y,dx,dz)=>{
    const p=g.attributes.position,ix=g.index.array;let best=-1
    for(let t=0;t<ix.length;t+=3){
      const cut=[]
      for(let k=0;k<3;k++){const a=ix[t+k],b=ix[t+(k+1)%3],u=p.getY(a)-y,v=p.getY(b)-y;if(u*v<0){const s=u/(u-v);cut.push([p.getX(a)+(p.getX(b)-p.getX(a))*s,p.getZ(a)+(p.getZ(b)-p.getZ(a))*s])}}
      if(cut.length<2)continue
      const [a,b]=cut,ex=b[0]-a[0],ez=b[1]-a[1],det=ex*dz-dx*ez;if(abs(det)<1e-12)continue
      const r=(ex*a[1]-ez*a[0])/det,s=(dx*a[1]-dz*a[0])/det;if(r>0&&s>=0&&s<=1)best=Math.max(best,r)
    }
    return best
  }
  const wearing=Object.entries(cast).filter(([,c])=>c.wears?.scarf!==undefined)
  assert.ok(wearing.length>=3)
  for(const few of [false,true])for(const [id,c] of wearing){
    const h=headOf(c.look),{hood0}=scarfHolds(few)
    assert.ok(c.female&&h.low>1.45,id+' has long hair under the scarf')
    let out=0
    for(const [x,y,z] of h.hair){const r=Math.hypot(x,z),far=r<.03?1:reach(hood0.geometry,y,x/r,z/r);if(far>0&&r>far+.001)out++}
    assert.ok(out<=(few?9:2),`${out} of ${h.hair.length} points of hair stick out at ${id}`)
    adorn(h.actor,c.wears,new T.MeshStandardMaterial(),few)
    const on=[];h.actor.traverse(o=>{if(o.name==='Election · scarf')on.push(o.parent.name)});assert.deepEqual(on.sort(),['chest','head'])
  }
})

test('in the rain there are umbrellas outside and nobody on the terrace',()=>{
  const v=visitor({weather:'Monsoon'}),{plan}=v,held=name=>v.e.crowd.people(name).filter(p=>['black','navy','maroon'].includes(p.thing)).length
  assert.equal(v.g.clock.rain,true)
  v.until(plan.first,780).stand('modhu',0,2).pass(3)
  assert.ok(v.e.crowd.people('diners').length>6);assert.equal(held('diners'),0)
  const dry=new Set(madhur.tables.filter(t=>t.inside).flatMap(t=>t.chairs.map(c=>c.id)))
  assert.ok(v.e.crowd.people('diners').every(p=>dry.has(p.id)),'somebody on a wet chair')
  v.until(plan.vote,1100).stand('ducsu',3.6,6.8).pass(3);assert.ok(v.e.crowd.people('hall').length>2);assert.equal(held('hall'),0)
  v.until(plan.vote,1203).stand('ducsu',18.4,12).pass(3)
  // The people on the steps have a cloth over them, the steward an umbrella.
  assert.ok(v.e.props.has('awning'))
  const all=v.e.crowd.people('square').length
  assert.ok(all>8&&held('square')>all*.5,held('square')+' umbrellas for '+all)
  // A scarf stays on whatever else somebody holds.
  const veiled=v.e.crowd.people('square').filter(p=>p.veil)
  assert.ok(veiled.length>1&&veiled.every(p=>p.hold===p.veil&&p.hold[0]===p.thing&&/^hood/.test(p.hold[1])&&/^cape/.test(p.hold[2])&&[0,2].includes(p.data.order)))
  v.until(plan.vote+7,960).stand('ducsu',20.4,10).pass(3)
  assert.equal(v.e.state.phase,'forum')
  const named=()=>['ducsu','modhu'].flatMap(id=>[...(v.e.troupe(id)?.people.values()||[])])
  const askers=named().filter(p=>p.want?.wet);assert.ok(askers.some(p=>p.roof)&&askers.every(p=>p.roof||p.path),'somebody stands in the rain: '+askers.map(p=>p.name+' '+p.want.act+' '+!!p.roof))
  assert.ok(named().filter(p=>p.want?.act==='panel').every(p=>!p.roof))
  // It stops, and they are put away.
  v.g.settings.weather='Daylight';v.pass(2);assert.equal(held('rows'),0)
  assert.ok(v.e.crowd.people('rows').length>8&&v.e.crowd.people('rows').every(p=>p.gait==='walk'))
  assert.ok(!v.e.props.has('awning')&&named().every(p=>!p.roof))
})

test('the late bus follows the clock, and people wait for it and not for nothing',()=>{
  assert.deepEqual(departures,[1290,1350])
  assert.ok(departures.every(m=>m>=1260&&m<1440))
  let near=0
  for(let m=1100;m<1440;m++){const n=nextBus(m);if(n){near++;assert.ok(gathered(n.t,13)>=0&&gathered(n.t,13)<=13)}}
  assert.ok(near>40);assert.equal(gathered(nextBus(600).t,13),0,'nobody waits in the morning');assert.equal(nextBus(1430),null)
})
