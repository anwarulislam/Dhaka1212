import {test} from 'node:test'
import assert from 'node:assert/strict'
import {cupSeries,draw,readCup} from '../src/mirpur-cup.js'

test('three chases advance separately and a perfect cup pays once',()=>{
  const records=[]
  const {game,play,step}=cupSeries(readCup(),r=>records.push({...r}),()=>.5)
  assert.deepEqual(draw.map(d=>d.target),[10,14,18])
  assert.equal(game.phase,'ready')
  const advance=()=>{
    for(let i=0;i<500;i++){
      if(game.phase==='bowl'&&game.flight>.984){
        play()
        const n=game.balls.length
        play()
        assert.equal(n,game.balls.length)
      }
      step(1/30)
      if(game.phase==='between'||game.phase==='won')return
    }
    assert.fail('match did not resolve')
  }
  for(const [i,balls] of [2,3,3].entries()){
    play();advance()
    assert.equal(game.round,i)
    assert.equal(game.innings[i].balls,balls)
    assert.equal(game.innings[i].runs,balls*6)
    assert.equal(game.phase,i===2?'won':'between')
    step(1/30)
    assert.equal(game.innings.length,i+1)
  }
  assert.deepEqual(records,[{titles:1,runs:48,balls:8}])
  let wins=0
  for(let i=0;i<140;i++)if(step(1/30)==='win')wins++
  assert.equal(wins,1)
  assert.equal(records.length,1)
})

test('a missed over ends the run, preserves records and rejects malformed local data',()=>{
  const record=readCup('{"titles":4,"runs":39,"balls":11}')
  const {game,play,step}=cupSeries(record,()=>{},()=>0)
  play()
  let result
  for(let i=0;i<1200&&!result;i++)result=step(1/30)
  assert.equal(result,'miss')
  assert.equal(game.balls.length,6)
  assert.equal(game.round,0)
  assert.deepEqual(record,{titles:4,runs:39,balls:11})
  for(const raw of ['broken','null','{"titles":"99","runs":95,"balls":20}']){
    assert.deepEqual(readCup(raw),{titles:0,runs:0,balls:0})
  }
})

test('edge, late, early, boundary and six are decided by the actual bat timing',()=>{
  for(const [flight,score] of [[.39,0],[.74,1],[1.21,2],[.9,4],[1,6]]){
    const {game,play}=cupSeries()
    play()
    game.flight=flight;play()
    assert.deepEqual(game.balls,[score])
  }
})
