import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync,readdirSync,statSync} from 'node:fs'
import {cast,programmes} from '../src/tsc-programmes.js'
import * as talk from '../src/tsc-lines.js'
import {dayPlan,isAct,lineAt} from '../src/programme-clock.js'
import {arrange,cuts,frame} from '../scripts/voices/edit.mjs'
import {begins,db,edges,limit,loudness,rate,truePeak} from '../scripts/voices/sound.mjs'
import {complaints,longest,parse,places,reactions,readCast,readGuests,readScripts,wordsOf} from '../scripts/voices/script.mjs'
import {clashes,fileOf,parts,textOf} from '../scripts/voices/lines.mjs'

const tsc=id=>new URL('../public/audio/tsc/'+id+'.mp3',import.meta.url),onMarch=id=>new URL('../public/audio/march/'+id+'.mp3',import.meta.url)
const sum=(list,f)=>list.reduce((n,v)=>n+f(v),0),near=(a,b,by,text)=>assert.ok(Math.abs(a-b)<=by,`${text}: ${a} is not ${b}`)
const spoken=programmes.filter(p=>!p.silent),acts=programmes.filter(isAct),of=kind=>programmes.filter(p=>p.kind===kind)

// Counts the frames of an MP3 file, so no tool is needed to know its length.
function mp3(url){
  const b=readFileSync(url),kbps=[0,32,40,48,56,64,80,96,112,128,160,192,224,256,320],hz=[44100,48000,32000]
  let i=b.toString('latin1',0,3)==='ID3'?10+(b[6]<<21|b[7]<<14|b[8]<<7|b[9]):0,frames=0,rate=0,rates=new Set(),mono=true
  while(i+4<b.length){
    if(b[i]!==255||(b[i+1]&254)!==250){i++;continue}
    const k=kbps[b[i+2]>>4],size=Math.floor(144000*k/(rate=hz[b[i+2]>>2&3]))+(b[i+2]>>1&1)
    const head=b.toString('latin1',i,i+44)
    mono&&=b[i+3]>>6===3
    if(!head.includes('Info')&&!head.includes('Xing')){frames++;rates.add(k)}
    i+=size
  }
  return {seconds:frames*1152/rate,rate,kbps:[...rates],mono,bytes:b.length}
}

test('every programme is complete and says who stands where',()=>{
  assert.equal(new Set(programmes.map(p=>p.id)).size,programmes.length)
  for(const p of programmes){
    for(const key of ['id','kind','bn','en'])assert.ok(p[key],p.id+' has no '+key)
    assert.match(p.bn,/[\u0980-\u09ff]/);assert.doesNotMatch(p.en,/[\u0980-\u09ff]/)
    assert.equal(p.note.length,2);assert.match(p.note[0],/[\u0980-\u09ff]/);assert.match(p.note[1],/[a-z]/)
    for(const [who,place] of Object.entries(p.people)){
      assert.ok(cast[who],p.id+' knows no '+who);assert.ok(places.includes(place),place)
      assert.ok(p.lines.some(l=>l.who===who),who+' is on stage of '+p.id+' and says nothing')
    }
    for(const l of p.lines)assert.ok(p.people[l.who],l.who+' speaks in '+p.id+' from nowhere')
  }
  for(const c of Object.values(cast)){assert.match(c.bn,/[\u0980-\u09ff]/);assert.match(c.en,/^[A-Z]/);assert.equal(typeof c.female,'boolean')}
})
test('nobody talks over anybody and every caption fits two rows',()=>{
  for(const p of programmes){
    let last=0
    for(const l of p.lines){
      const where=p.id+' at '+l.at
      assert.ok(l.at>=last+.1,where+' begins before the last line has ended');assert.ok(l.to>l.at+.2,where)
      last=l.to
      assert.ok([...l.bn].length<=longest,where+' is too long');assert.ok(l.en.length<=118,where+' is too long in English')
      assert.doesNotMatch(l.bn,/[A-Za-z0-9]/,where);assert.doesNotMatch(l.en,/[\u0980-\u09ff]/,where)
      const n=wordsOf(l.bn),pace=n/(l.to-l.at)
      if(n>3)assert.ok(pace>.9&&pace<3.9,`${where} runs at ${pace.toFixed(1)} words a second`)
    }
    assert.ok(last<p.seconds,p.id+' ends in the middle of a word')
    for(const c of p.crowd){assert.ok(reactions.includes(c.what),c.what);assert.ok(c.at>=0&&c.to>c.at&&c.to<=p.seconds+.01,p.id+' crowd at '+c.at)}
    // Nobody waits in silence, and the ear gets a rest now and then.
    for(let i=1;i<p.lines.length;i++){
      const a=p.lines[i-1].to,b=p.lines[i].at,heard=p.crowd.filter(c=>c.at<b&&c.to>a)
      assert.ok(b-a<(heard.length?7:4.4),p.id+' is silent for '+(b-a).toFixed(1)+' s at '+a)
    }
  }
})
test('the clips exist, last as long as the data says and are cut in a pause',()=>{
  for(const p of spoken){
    near(sum(p.clips,c=>c.seconds),p.seconds,.01,p.id)
    let start=0
    for(const [i,c] of p.clips.entries()){
      const m=mp3(tsc(c.id))
      near(m.seconds,c.seconds,.08,c.id);assert.equal(m.rate,44100);assert.ok(m.mono,c.id+' is not mono');assert.deepEqual(m.kbps,[64],c.id)
      if(p.clips.length>1)assert.ok(c.seconds>=40&&c.seconds<=75,c.id+' lasts '+c.seconds)
      if(i)assert.ok(!p.lines.some(l=>l.at<start+.05&&l.to>start-.05),c.id+' begins inside a word')
      start+=c.seconds
    }
  }
})
test('a day of public hours passes without the same talk twice',()=>{
  assert.ok(acts.length>=7,acts.length+' talks');assert.equal(of('changeover').length,3);assert.equal(of('night').length,1);assert.equal(of('welcome').length,1)
  assert.equal(new Set(acts.map(p=>p.kind)).size,acts.length,'two talks of one kind')
  for(const p of acts)assert.ok(p.seconds>=150&&p.seconds<=205,p.id+' lasts '+p.seconds)
  for(const p of of('changeover'))assert.ok(p.seconds>=35&&p.seconds<=50,p.id+' lasts '+p.seconds)
  assert.ok(of('welcome')[0].seconds<20)
  for(let n=0;n<21;n++){
    const played=dayPlan(n,{},programmes).map(s=>s.item).filter(isAct).map(p=>p.id)
    assert.equal(new Set(played).size,played.length,'day '+n+' repeats '+played)
  }
  // 1320 seconds from ten in the morning to nine at night, changeovers in between.
  const pause=sum(of('changeover'),p=>p.seconds)/3
  assert.ok(sum(acts,p=>p.seconds+pause)>=1320,'the library lasts '+sum(acts,p=>p.seconds+pause))
})
test('enough different people, and as many women as men',()=>{
  const heard=new Set(programmes.flatMap(p=>p.lines.map(l=>l.who))),women=[...heard].filter(k=>cast[k].female).length
  assert.ok(heard.size>=9);assert.ok(Math.abs(women-(heard.size-women))<=Math.ceil(heard.size*.2),women+' women of '+heard.size)
  // No two characters share a designed voice.
  const all=readCast(),voices=[...heard].map(k=>[all[k].tags,all[k].seed,all[k].hz,all[k].size,all[k].clip].join())
  assert.equal(new Set(voices).size,voices.length)
})
test('the data says exactly what the scripts say',()=>{
  const scripts=readScripts(),all=readCast()
  assert.deepEqual(complaints(scripts,all),[])
  for(const p of programmes){
    const s=scripts.find(s=>s.id===p.id)
    assert.ok(s,p.id+' has no script')
    assert.deepEqual(p.lines.map(l=>[l.who,l.bn,l.en]),s.lines.map(l=>[l.who,l.bn,l.en]),p.id)
    assert.deepEqual(p.crowd.map(c=>c.what),s.lines.flatMap(l=>l.crowd||[]).map(c=>c.what),p.id)
    assert.equal(p.bn,s.bn);assert.equal(p.en,s.en)
  }
})
test('no recording says other words than its script',()=>{
  // A sentence is changed in one place and spoken in another. Without this,
  // the caption would say ten and the voice would go on saying eight.
  const takes=JSON.parse(readFileSync(new URL('../art/voices/takes.json',import.meta.url),'utf8')),old=[]
  for(const s of [...readScripts(),...readGuests()])for(const l of s.lines){
    if(s.kind==='guest'&&!existsSync(new URL('../'+s.folder+l.label+'.mp3',import.meta.url)))continue
    if(s.kind==='guest'&&!takes[l.id])old.push(l.id+' says nobody knows what')
    if(takes[l.id]&&takes[l.id].text!==(l.say||l.bn))old.push(l.id+' says “'+takes[l.id].text+'”')
  }
  assert.deepEqual(old,[],'speak these again, art/voices/README.md tells how')
})
const at=path=>new URL('../'+path,import.meta.url),json=url=>existsSync(url)?JSON.parse(readFileSync(url,'utf8')):null
test('the voices read the words that the districts show',async()=>{
  // The words live in the modules of the game. What was exported for the voices
  // has to follow, otherwise a caption changes and the recording does not.
  for(const name of Object.keys(parts)){
    const exported=readFileSync(fileOf(name),'utf8').replace(/\r\n/g,'\n')
    assert.ok(exported===await textOf(name),name+' has changed: node scripts/voices/lines.mjs '+name+', then speak it again, art/voices/README.md tells how')
  }
})
test('nobody in the districts shares a voice with somebody next to them',async()=>{
  const all=readCast(),main=['parul','nabila','rakib','emon','labonno','election-host','election-tithi','election-wasif','election-umeching','election-ratul','election-kashfia','election-toukir']
  for(const name of Object.keys(parts)){
    assert.deepEqual(await clashes(name),[])
    for(const l of await parts[name].lines())if(l.female!==undefined)assert.equal(!!all[parts[name].people[parts[name].who(l)][0]].female,!!l.female,name+' '+l.id+', '+l.name)
    for(const [who,[voice,age]] of Object.entries(parts[name].people)){
      assert.ok(all[voice]?.seed,name+' '+who+' has no voice called '+voice)
      assert.ok(!main.includes(voice),who+' of '+name+' speaks like '+all[voice].en+' of the hall or the election')
      assert.ok(age<13===all[voice].age<13,who+' of '+name+' is '+age+' and sounds like '+all[voice].age)
    }
  }
})
test('lines of other parts of the game last as long as the game was told',()=>{
  for(const s of readGuests()){
    const index=json(at(s.folder+'index.json'))||{},line=new Map()
    // A long line is spoken in pieces that share a file.
    for(const l of s.lines)line.set(l.label,(line.get(l.label)||'')+' '+(l.say||l.bn))
    // Neither a file that the game does not know nor a length without a file.
    const files=existsSync(at(s.folder))?readdirSync(at(s.folder)).filter(f=>f.endsWith('.mp3')).map(f=>f.slice(0,-4)).sort():[]
    assert.deepEqual(Object.keys(index).sort(),files,s.id+': the list and the files differ')
    for(const [id,seconds] of Object.entries(index)){
      const text=line.get(id)?.trim();assert.ok(text,s.id+' has no line '+id)
      const m=mp3(at(s.folder+id+'.mp3')),n=wordsOf(text),pace=n/m.seconds
      near(m.seconds,seconds,.06,s.id+' '+id);assert.ok(m.mono);assert.equal(m.rate,rate);assert.deepEqual(m.kbps,[64])
      assert.ok(m.seconds>.3&&m.seconds<24,s.id+' '+id+' lasts '+m.seconds)
      if(n>3)assert.ok(pace>.8&&pace<4.2,`${s.id} ${id} runs at ${pace.toFixed(1)} words a second`)
    }
  }
})
test('at the airport nobody is asked twice, because every question is over before its answer',()=>{
  // The families act by the clock, and a line that comes while somebody is
  // still speaking is dropped. These are the seconds between two of their lines
  // in arrivals-scenes.js, arrivals-stage.js and arrivals-upstairs.js.
  const next={'mother-hold':3.4,'mother-father':5.7,'child-shy':3.2,'child-up':6.2,'couple-ask':3,'couple-answer':3.6,'friends-hug':6,'friends-photo':3.4,'elder-boy':2.8,'elder-nana':4.4,'elder-hand':4,'board-ask':2.8,'taxi-1':3.4,'bye-mother':3.6}
  const index=json(at('public/audio/arrivals/index.json'))||{}
  for(const [id,gap] of Object.entries(next))if(index['arr-'+id])assert.ok(index['arr-'+id]+.5<gap,id+' lasts '+index['arr-'+id]+' s, the answer comes after '+gap)
})
test('the caption of a moment is the line that is being said',()=>{
  for(const p of programmes)for(const l of p.lines)assert.equal(lineAt(p,(l.at+l.to)/2),l,p.id+' at '+l.at)
})

const flat=set=>Object.entries(set).flatMap(([,list])=>list)
const singles=[...flat(talk.stall),...flat(talk.tea),...flat(talk.queue),...talk.usher,...talk.scoot,...flat(talk.door||{}),...flat(talk.nudge||{}),...talk.adda.flatMap(a=>a.lines)]
const words=l=>{
  assert.match(l.bn,/[\u0980-\u09ff]/,l.id);assert.ok(l.en&&!/[\u0980-\u09ff]/.test(l.en),l.id)
  assert.match(l.who,/[\u0980-\u09ff]/,l.id);assert.match(l.name,/^[A-Z]/,l.id);assert.equal(typeof l.female,'boolean',l.id)
}
test('every line of the street has words, a speaker and a sound of the right length',()=>{
  const kinds=[['stall',['call','ask','order','serve','change','poor','wait','rain','close'],'food'],['tea',['call','ask','serve','poor','wait','rain','close'],'tea'],['queue',['order','extra','chat','welcome','eat','hot']]]
  for(const [name,groups,stall] of kinds)for(const g of groups){
    assert.ok(talk[name][g]?.length,name+' has no '+g)
    if(stall)for(const l of talk[name][g])assert.equal(l.stall,stall,l.id)
  }
  assert.ok(talk.usher.length&&talk.scoot.length&&talk.nudge.hall.length&&talk.nudge.madhu.length)
  // On the days of the election the friend on the lawn has heard of it.
  assert.deepEqual([talk.nudge.campaign?.length,talk.nudge.forum?.length],[2,1])
  for(const l of singles){
    words(l)
    if(l.silent)continue
    near(mp3(tsc(l.id)).seconds,l.seconds,.09,l.id)
  }
  const ids=new Map()
  for(const l of singles){assert.ok(!ids.has(l.id)||ids.get(l.id)===l.bn,l.id+' is used twice');ids.set(l.id,l.bn)}
})
test('three conversations at the tea stall, each with three or more friends',()=>{
  assert.ok(talk.adda.length>=3)
  for(const a of talk.adda){
    assert.ok(new Set(a.lines.map(l=>l.who)).size>=3,a.id)
    const seconds=sum(a.lines,l=>l.seconds)+.25*(a.lines.length-1)
    near(seconds,a.seconds,.1,a.id);assert.ok(seconds>=36&&seconds<=62,a.id+' lasts '+seconds)
  }
})
test('three demands with six calls, their answers and a speech that names an office',()=>{
  assert.equal(talk.march.length,3)
  for(const d of talk.march){
    assert.ok(d.bn&&d.en);assert.equal(d.calls.length,6,d.id)
    for(const {call,answer} of d.calls){
      words(call);assert.match(answer.bn,/[\u0980-\u09ff]/);assert.ok(answer.en)
      for(const l of [call,answer])if(!l.silent){near(mp3(onMarch(l.id)).seconds,l.seconds,.09,l.id);assert.ok(l.seconds>.6&&l.seconds<4.5,l.id+' lasts '+l.seconds)}
    }
    const a=d.address;words({...a,bn:a.lines[0].bn,en:a.lines[0].en})
    near(mp3(onMarch(a.id)).seconds,a.seconds,.08,a.id);assert.ok(a.seconds>=43&&a.seconds<=64,a.id+' lasts '+a.seconds)
    assert.ok(a.lines.some(l=>/অফিস|প্রশাসন|দপ্তর/.test(l.bn)),d.id+' names nobody who could act')
    for(let i=1;i<a.lines.length;i++)assert.ok(a.lines[i].at>a.lines[i-1].to)
  }
  const leads=new Set(talk.march.flatMap(d=>d.calls.map(c=>c.call.female)))
  assert.equal(leads.size,2,'one woman and one man lead')
})
test('the sounds of the room are there and small',()=>{
  for(const [id,from,to] of [['applause',4.5,5.5],['applause-small',3,4.5],['laugh',2,4],['murmur',19.9,20.2],['chairs',2,5],['mic',1.5,4],['powercut',2.5,5],['hands',.6,2]]){
    const m=mp3(tsc(id));assert.ok(m.seconds>from&&m.seconds<to,id+' lasts '+m.seconds);assert.ok(m.bytes<300e3,id)
  }
  const first=['library-hours','city-water','recital'].map(id=>programmes.find(p=>p.id===id))
  assert.ok(sum(first.flatMap(p=>p.clips),c=>statSync(tsc(c.id)).size)<5e6,'the first three programmes are too heavy')
})

const demo=()=>parse(`# demo
kind debate
people a left, b right

01 a
এক দুই তিন চার।
One two three four.
* applause .2 3

02 b
পাঁচ ছয়।
Five six.

03 b gap=2
সাত।
Seven.`)
test('one new recording moves everything that follows, and nothing before it',()=>{
  const s=demo(),a=arrange(s,[2,1,1]),b=arrange(s,[3.5,1,1])
  assert.deepEqual(a.lines.map(l=>l.at),[.6,2.6+.2+2.52,8.32]);assert.equal(a.lines[2].at-a.lines[1].to,2)
  assert.equal(b.lines[0].at,a.lines[0].at)
  for(const i of [1,2])near(b.lines[i].at-a.lines[i].at,1.5,.011,'line '+i)
  near(b.crowd[0].at-a.crowd[0].at,1.5,.011,'applause');near(b.seconds-a.seconds,1.5,.02,'length')
})
test('clips are cut in pauses and stay between 40 and 75 seconds',()=>{
  const lines=[];let t=.6
  for(let i=0;i<48;i++){const at=t,to=t+2.4+i%5*.5;lines.push({at,to});t=to+(i%4?.42:.9)}
  const seconds=t+3,at=cuts({lines,seconds})
  assert.equal(at[0],0);assert.ok(at.at(-1)>=seconds)
  for(let i=1;i<at.length;i++){
    const d=at[i]-at[i-1];assert.ok(d>=40&&d<=75,'a clip of '+d)
    near(at[i]/frame,Math.round(at[i]/frame),1e-6,'whole frames')
    if(i<at.length-1)assert.ok(!lines.some(l=>l.at<at[i]+.1&&l.to>at[i]-.1),'cut inside a line')
  }
})
test('the meter and the limiter of the builder can be trusted',()=>{
  const tone=(hz,a,s=2)=>Float32Array.from({length:s*rate},(_,i)=>a*Math.sin(2*Math.PI*hz*i/rate+.7))
  near(loudness(tone(997,1)),-3.01,.05,'a full tone in LUFS');near(loudness(tone(997,.1)),-23.01,.05,'the same 20 dB lower')
  // Samples of this tone never touch its real top, the meter still finds it.
  const high=tone(rate/4,1);near(db(high.reduce((m,v)=>Math.max(m,v),0)),-2.4,1,'samples');near(db(truePeak(high)),0,.15,'true peak')
  const loud=tone(180,1.4);for(let i=0;i<loud.length;i++)loud[i]*=.5+.5*Math.sin(i/rate*9)
  const calm=limit(loud,-2.6)
  assert.ok(db(truePeak(calm))<=-2.5,'a peak at '+db(truePeak(calm)))
  assert.ok(calm.every((v,i)=>Math.abs(v)<=Math.abs(loud[i])+1e-6&&v*loud[i]>=-1e-9))
})

test('a faint breath before the first word is cut, a soft first sound is kept',()=>{
  // Breath at -30 dB for .5 s, silence, then either the voice or a soft hiss that leads into it.
  let seed=7;const noise=()=>(seed=(seed*16807)%2147483647)/1073741823-1
  const take=soft=>Float32Array.from({length:2*rate},(_,i)=>{
    const t=i/rate
    return t<.5?noise()*.022:t<.6?noise()*.0004:t<.6+soft?noise()*.03:t<1.8?Math.sin(t*Math.PI*2*220)*.5:noise()*.0004
  })
  for(const soft of [0,.12]){
    const x=take(soft);assert.ok(edges(x)[0]/rate<.05,'the breath is loud enough to be found')
    near(begins(x)/rate,.6,.03,'the first word with '+soft+' s of hiss')
  }
})
