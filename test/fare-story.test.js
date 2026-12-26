import test from 'node:test'
import assert from 'node:assert/strict'
import {ids,day,readRegulars,stranger,heard,hear} from '../src/fare-state.js'
import {people} from '../src/fare-people.js'
import {talk,stories,leads,memory,knock} from '../src/fare-story.js'

const now=20*day+16*60
function context(id,at,p={},more={}){
  const spent=[]
  return {at,p:{...stranger(),...p},m:{},now,persona:0,rain:false,cash:500,ready:true,wrong:false,hurt:false,launch:'18:00',spent,
    fx:{cash:(n,why)=>spent.push([n,why]),health:n=>spent.push([n,'health']),heal:()=>spent.push([0,'heal']),rep:n=>spent.push([n,'rep'])},...more}
}
const play=(id,c,...actions)=>{let s=talk(id,c);for(const a of actions){assert.ok(s.actions?.some(([x])=>x===a),id+' offers '+a+' in '+s.actions?.map(x=>x[0]));s=talk(id,c,a)}return s}
const terms=(id,...actions)=>play(id,context(id,'offer'),...actions)

test('every line in every branch is bilingual, short and leads somewhere',()=>{
  const bangla=/[\u0980-\u09ff]/,seen=new Set()
  const check=(where,[bn,en])=>{
    assert.ok(bangla.test(bn)||bn==='…',where+' Bangla: '+bn);assert.ok(!bangla.test(en.replaceAll('৳',''))&&en,where+' English: '+en)
    assert.ok(bn.length<150&&en.length<150,where+' too long: '+en);seen.add(en)
  }
  const rides={jalil:[{made:true,bet:true},{made:false,bet:true},{made:true},{made:false}],oishi:[{owes:10},{final:true},{}],rowshan:[{way:true,followed:true},{way:true},{}],
    shefali:[{},{woken:true}],kuddus:[{},{extra:40},{even:true},{guest:'Moti'},{wet:true}],gias:[{},{extra:172},{cold:true}]}
  for(const id of ids)for(const at of ['offer','arrive','meet','catch']){
    if(!stories[id][at])continue
    for(let step=0;step<=(id==='gias'?8:4);step++)for(const line of [0,1,2,3,9])for(const trips of [0,1,2])for(const debt of ['kuddus','gias'].includes(id)&&(step===2||step===8)?[40,172]:[0])
    for(const persona of [0,1])for(const flags of [{},{rain:true,hurt:true,cash:20},{ready:false,wrong:true}])for(const ride of at==='arrive'?rides[id]:[undefined]){
      const make=()=>context(id,at,{step,line,trips,debt,met:trips?1:0},{persona,...flags,ride:ride&&{rate:80,comfort:90,...ride}})
      // Replay every path of answers from a clean copy, to its end.
      const open=[[]]
      let paths=0
      while(open.length){
        const path=open.pop(),c=make(),where=[id,at,step,line,trips,...path].join(' ')
        let s=talk(id,c);for(const a of path)s=talk(id,c,a)
        assert.ok(++paths<400,where+' never ends')
        if(s.end){assert.ok(['ride','pay','walk','done'].includes(s.end),where);if(s.end==='ride')assert.ok(s.rate>=60&&s.rate<=300,where);if(s.end==='pay')assert.ok(s.pay>=0&&s.pay<=310,where);if(s.line)check(where,s.line);continue}
        check(where,s.line);assert.ok(s.actions.length>=1&&s.actions.length<=4,where+' '+s.actions.length)
        for(const [a,...label] of s.actions){check(where+' > '+a,label);assert.ok(label[1].length<52,where+' label '+label[1]);if(a!=='leave'&&path.length<7)open.push([...path,a])}
      }
    }
  }
  for(const id of ids)if(id!=='shefali')check('knock '+id,knock(id,{}));check('knock moti',knock('kuddus',{guest:'Moti'}))
  for(const id of ids){check('lead',leads[id].slice(1));for(let step=0;step<9;step++)for(const line of [0,1,2])check('memory '+id,memory(id,{...stranger(),met:1,step,line,debt:step===2?40:0}))}
  assert.ok(seen.size>150,seen.size)
})
test('the ten taka: owed only after the ride, paid once, in every version',()=>{
  const c=context('oishi','offer'),ride=play('oishi',c,'sixty','go')
  assert.equal(ride.rate,60);assert.equal(c.p.owed,0)
  const down=context('oishi','arrive',c.p,{ride:{...ride,comfort:100}})
  assert.equal(play('oishi',down,'bus','pay').pay,60)
  assert.deepEqual([down.p.step,down.p.owed,down.p.line],[1,10,1]);assert.ok(down.p.due>now)
  for(const [choice,taka] of [['take',10],['tea',0],['keep',0]]){
    const m=context('oishi','meet',down.p,{now:down.p.due+30})
    assert.equal(play('oishi',m,'then',choice,'bye').end,'done')
    assert.equal(m.spent.filter(([,why])=>/ten taka/.test(why)).reduce((n,[v])=>n+v,0),taka)
    assert.deepEqual([m.p.step,m.p.owed],choice==='keep'?[3,10]:[2,0])
  }
  // The final gives the same note back with the fare, and then it is gone.
  const f=context('oishi','arrive',{...down.p,step:3,owed:10},{ride:{rate:67,final:true}}),end=play('oishi',f,'ten','pay')
  assert.equal(end.pay,77);assert.equal(f.p.owed,0);assert.equal(f.p.step,4)
})
test('silence is an answer: closing the talk settles the ride exactly once',()=>{
  const c=context('oishi','arrive',{},{ride:{rate:60,owes:10}}),end=stories.oishi.leave(c)
  assert.equal(end.pay,60);assert.equal(c.p.line,9);assert.equal(c.p.step,1)
  const m=context('oishi','meet',c.p,{now:c.p.due});assert.match(play('oishi',m,'then').line[1],/quiet/)
})
test('a missed appointment waits one more day, then the money comes by phone once',()=>{
  const spent=[],p={...stranger(),step:1,owed:10,due:now},fx={cash:n=>spent.push(n)}
  stories.oishi.lapse({p,now,fx});assert.deepEqual([p.step,p.owed,spent.length],[1,10,0]);assert.ok(p.due>now)
  stories.oishi.lapse({p,now:p.due,fx});assert.deepEqual([p.step,p.owed,p.due],[2,0,0]);assert.deepEqual(spent,[10])
})
test('Jalil’s wager is all or nothing, and only a missed launch strands him',()=>{
  const bet=terms('jalil','bet','deal');assert.deepEqual([bet.rate,bet.bet,bet.launch],[80,true,true])
  assert.equal(stories.jalil.leave(context('jalil','arrive',{},{ride:{...bet,made:true}})).pay,80)
  const late=context('jalil','arrive',{},{ride:{...bet,made:false}}),end=play('jalil',late,'stay')
  assert.equal(end.pay,0);assert.ok(end.stranded);assert.equal(late.p.step,2)
  const fair=context('jalil','arrive',{},{ride:{rate:66,made:false}});assert.equal(play('jalil',fair,'sorry').pay,66)
})
test('Rowshan certifies the third time you take her road and stops asking after two refusals',()=>{
  const p=stranger();let images=0
  for(let i=0;i<3;i++){const c=context('rowshan','arrive',p,{ride:{rate:72,way:true,followed:true}});c.p=p;images+=!!talk('rowshan',c).image;stories.rowshan.leave(c)}
  assert.equal(p.step,3);assert.equal(images,1)
  const q=stranger();for(let i=0;i<2;i++)stories.rowshan.leave({...context('rowshan','arrive',q,{ride:{rate:72,way:true}}),p:q})
  assert.equal(q.line,2);const c=context('rowshan','offer',q);c.p=q
  assert.equal(play('rowshan',{...c,m:{}},'go').way,false)
  assert.equal(play('rowshan',{...c,m:{}},'way','go').way,true)
})
test('Shefali leaves for days after a second bad ride, and treats a hurt driver once',()=>{
  const p=stranger();for(let i=0;i<2;i++)stories.shefali.leave({...context('shefali','arrive',p,{ride:{rate:142,woken:true}}),p})
  assert.ok(p.due-now>2*day);assert.equal(p.line,0)
  const c=context('shefali','offer',{met:1,step:2,trips:2},{hurt:true});play('shefali',c,'show')
  assert.deepEqual(c.spent,[[0,'heal']]);assert.equal(c.p.step,3)
})
test('Kuddus and Gias remember every extra taka until it is returned or accepted',()=>{
  const extra=terms('kuddus','extra','sure');assert.equal(extra.rate,200)
  const k=context('kuddus','arrive',{},{ride:extra});stories.kuddus.leave(k);assert.equal(k.p.debt,40)
  const back=context('kuddus','offer',{...k.p,met:1,trips:1});assert.equal(play('kuddus',back,'back','fair').rate,160)
  assert.deepEqual(back.spent,[[-40,'Returned to Kuddus']]);assert.equal(back.p.debt,0)
  const even=context('kuddus','offer',{...k.p,met:1,trips:1}),deal=play('kuddus',even,'even');assert.equal(deal.rate,120);assert.equal(even.p.debt,40)
  stories.kuddus.leave({...even,at:'arrive',ride:deal});assert.equal(even.p.debt,0)
  const three=terms('gias','three'),v=context('gias','arrive',{},{ride:three});stories.gias.leave(v);assert.equal(v.p.debt,172)
  const poor=context('gias','offer',{...v.p,met:1,trips:1},{cash:20});assert.ok(!talk('gias',poor).actions.some(([a])=>a==='back'))
  const tough=context('gias','offer',{...v.p,met:1,trips:1});assert.equal(play('gias',tough,'tough').end,'walk');assert.equal(tough.p.debt,172)
})
test('a stranger at the wheel is asked about the driver they know',()=>{
  const c=context('oishi','offer',{met:1,step:2,trips:2},{persona:1}),s=talk('oishi',c)
  assert.match(s.line[1],/Where’s Rafi/);assert.match(talk('oishi',c,'hello').line[1],/Seventy/)
  assert.doesNotMatch(talk('oishi',context('oishi','offer',{met:3,step:2,trips:2},{persona:1})).line[1],/Where/)
})
test('introductions reach all six from either starting passenger',()=>{
  for(const start of ['jalil','oishi']){
    const s=readRegulars(null);let id=start
    for(let i=0;i<6;i++){s.people[id].met=1;const [next]=leads[id];hear(s,next);id=next}
    assert.ok(ids.every(id=>heard(s,id)),start)
  }
})
