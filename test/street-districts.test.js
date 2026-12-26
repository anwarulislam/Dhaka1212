import test from 'node:test'
import assert from 'node:assert/strict'
import {streetDistrict,streetTrades,localTrade,topicsAt} from '../src/street-districts.js'
import {passerby,profile,districtStories,answer,greeting} from '../src/foot-talk-life.js'
import {newLedger,recordPerson,restorePerson} from '../src/para-life.js'
import {streetCue} from '../src/people-voices.js'

const stops={
  market:{x:-1650,z:3011},airport:{x:850,z:-9630},sadar:{x:922,z:6062},kawran:{x:-566,z:818},
  du:{x:-602,z:3054},old:{x:0,z:4600},gulshan:{x:1414,z:-3794},mirpur:{x:-3702,z:-5228}
}
const residents=path=>Array.from({length:11},(_,i)=>passerby(i,path))
const bilingual=([bn,en])=>{
  assert.match(bn,/[অ-হ]/)
  assert.match(en,/[a-z]/i)
}

test('each district worker greets, then talks only about their own work without advancing the news',()=>{
  for(const [area,pos] of Object.entries(stops)){
    assert.equal(streetDistrict(pos),area)
    const roles=streetTrades[area],people=residents(pos).filter(m=>m.area)
    assert.equal(people.length,roles.length*2)
    assert.deepEqual(new Set(people.map(m=>m.job)),new Set(roles.map(row=>row[2])))
    for(const m of people){
      const [,,job,shift,...work]=roles[m.id%roles.length]
      assert.equal(m.job,job)
      assert.equal(m.shift,shift)
      const hello=answer(m,'hello')
      const first=answer(m,'hello')
      const second=answer(m,'hello')
      assert.deepEqual(first,work)
      assert.deepEqual(second,localTrade(m.id,area).followUp)
      assert.equal(answer(m,'hello'),m.work)
      for(const line of [hello,first,second])bilingual(line)
      assert.equal(new Set([hello[0],first[0],second[0]]).size,3)
      assert.equal(m.gossip,0)
    }
  }
})

test('all roles report local third-person stories with their own three-story rotation',()=>{
  const unique=new Set()
  for(const area of ['market','airport','du','kawran','sadar']){
    const pos=stops[area],people=residents(pos)
    const topics=topicsAt(area)
    assert.deepEqual(districtStories(pos),topics)
    assert.equal(topics.length,3)
    for(const {line} of topics){
      bilingual(line)
      assert.doesNotMatch(line[1],/\b(I|my|mine|us|our|we|me)\b/i)
      assert.doesNotMatch(line[0],/আমি|আমার|আমরা/)
      unique.add(line[0])
      for(const m of people){
        for(const reply of [m.work,m.hello,m.followUp])assert.notDeepEqual(line,reply)
      }
    }
    for(const m of people){
      for(let i=0;i<4;i++)assert.deepEqual(answer(m,'news',{pos}),topics[(m.seed+i)%3].line)
      assert.equal(m.gossip,4)
      assert.equal(m.greeted,false)
    }
  }
  assert.equal(unique.size,15)
})

test('original voiced neighbourhood topics still work on residents with new trades',()=>{
  const lines=new Set()
  for(const area of ['old','mirpur','gulshan','central']){
    const pos=stops[area]||{x:0,z:0}
    for(const {line} of districtStories(pos)){
      lines.add(line[0])
      for(const m of residents(pos))assert.ok(streetCue(m,line[0])>=2)
    }
  }
  assert.equal(lines.size,12)
})

test('a saved contact keeps their work, next story and memories of individual heroes',()=>{
  const path={...stops.market,edgeId:73,side:1},g={pos:path,persona:0}
  const ledger=newLedger(),person=passerby(0,path)
  answer(person,'hello',g)
  assert.deepEqual(answer(person,'news',g),topicsAt('market')[0].line)
  person.heroes=5
  recordPerson(ledger,person,'hello',{ordinal:23456},'New Market',path)
  const loaded=newLedger(JSON.parse(JSON.stringify(ledger)))
  const next=passerby(0,path),contact=restorePerson(loaded,next)
  assert.equal(profile(contact.id,contact.trade).job,person.job)
  assert.equal(next.greeted,true)
  assert.match(greeting(next,g)[1],/Rafi/)
  assert.match(greeting(next,{persona:2})[1],/Babu/)
  assert.deepEqual(greeting(next,{persona:1}),greeting(next))
  assert.deepEqual(greeting(next,{}),greeting(next))
  assert.deepEqual(answer(next,'hello',g),person.work)
  assert.deepEqual(answer(next,'news',g),topicsAt('market')[1].line)
  answer(next,'tease')
  assert.match(greeting(next,g)[1],/jokes/)
  answer(next,'apology')
  assert.match(greeting(next,g)[1],/Rafi/)
  const other=passerby(0,{...path,side:-1})
  assert.equal(restorePerson(loaded,other),undefined)
  assert.equal(other.greeted,false)
})
