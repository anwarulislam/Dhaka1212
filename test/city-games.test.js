import test from 'node:test'
import assert from 'node:assert/strict'
import {readGames,cityRound,playRound,advanceRound,settleRound,sellFish,price,appealFrame} from '../src/city-games-state.js'
const setup=()=>({clock:{ordinal:20933},ledger:{games:readGames()},cash:0,rep:0,saves:0,saveWallet(){this.saves++},
  cityLife:{done:[],complete(id){this.done.push(id)}}})
const game=(g,id,seed=17)=>cityRound(id,g.ledger.games,g.clock,seed)
const act=(r,...list)=>list.forEach(n=>playRound(r,n))
const tick=(r,t)=>advanceRound(r,t)

test('a kite needs sustained control and the first daily victory alone pays out',()=>{
  const g=setup(),idle=game(g,'kite')
  for(let i=0;i<240;i++)tick(idle,.05)
  assert.ok(idle.end&&!idle.win)
  settleRound(g,idle)
  assert.equal(g.cash,0)
  for(let seed=0;seed<20;seed++){
    const r=game(g,'kite',seed)
    for(let i=0;i<240&&!r.end;i++){
      if(r.tension<.50)act(r,0)
      if(r.tension>.68)act(r,1)
      tick(r,.05)
    }
    assert.ok(r.win)
    settleRound(g,r);settleRound(g,r)
  }
  assert.equal(g.cash,145)
  assert.equal(g.rep,8)
  assert.equal(g.cityLife.done.length,20)
  assert.equal(g.ledger.games.wins.kite,20)
})
test('replaying a catch cannot score twice and rulings agree with both the bounce frame and boundary',()=>{
  const g=setup(),r=game(g,'umpire'),cases=new Set()
  for(let n=0;n<3;n++){
    act(r,0)
    assert.ok(!r.ruled)
    tick(r,2.1)
    act(r,2)
    tick(r,2)
    assert.ok(r.phase<.4)
    act(r,3)
    const frozen=r.phase
    tick(r,.2)
    assert.equal(r.phase,frozen)
    r.phase=.78*.79
    const {y,shoe,rope}=appealFrame(r)
    cases.add(r.case)
    r.phase=1
    act(r,y>350||shoe+15>=rope?1:0)
    assert.equal(r.score,n+1)
    if(n<2)act(r,0)
  }
  assert.equal(cases.size,3)
  assert.ok(r.win)
  settleRound(g,r)
  assert.equal(g.cash,110)
})
test('early hooks and snapped lines fail, landed fish can be saved and sold once at daily rates',()=>{
  const g=setup(),early=game(g,'fish'),snap=game(g,'fish')
  act(early,0,0)
  assert.ok(early.end&&!early.win)
  act(snap,0);tick(snap,snap.bite+.1);act(snap,0,0,0,0,0)
  assert.ok(snap.end&&!snap.win)
  let earned=0
  for(let i=0;i<3;i++){
    const r=game(g,'fish',i)
    act(r,0);tick(r,r.bite+.2);act(r,0)
    for(let n=0;n<36&&!r.end;n++){
      act(r,r.tension>.68?1:0)
      tick(r,.24)
    }
    assert.ok(r.win)
    settleRound(g,r)
    earned+=price(i,g.clock.ordinal)
  }
  g.ledger.games=readGames(JSON.parse(JSON.stringify(g.ledger.games)))
  assert.deepEqual(g.ledger.games.basket,[1,1,1])
  assert.equal(sellFish(g),earned)
  assert.equal(sellFish(g),0)
  assert.equal(g.cash,earned)
})
test('all rooftop concert requests can sell out within budget and available power, including outages',()=>{
  const g=setup()
  for(const blackout of [true,false])for(let seed=0;seed<24;seed++){
    g.clock.blackout=blackout
    const r=game(g,'concert',seed)
    act(r,0,0)
    assert.deepEqual(r.bill,[0])
    act(r,4)
    assert.equal(r.budget,600)
    act(r,r.request===3?3:0,1,2)
    assert.ok(r.power>=0&&r.budget>=0)
    act(r,0)
    assert.ok(r.win)
  }
  const low=game(g,'concert',7)
  act(low,0,2,3,0)
  assert.ok(low.end&&!low.win)
})
test('a painted canopy and rear artwork survive a valid save while malformed data is discarded',()=>{
  const g=setup(),r=game(g,'paint')
  act(r,0,0,1,2,2,3)
  settleRound(g,r)
  const saved=readGames(JSON.parse(JSON.stringify(g.ledger.games)))
  assert.deepEqual(saved.art,{paint:2,motif:1,trim:2})
  assert.equal(g.cash,85)
  assert.deepEqual(readGames({basket:[1,35,2],art:{paint:-1,motif:1,trim:0},wins:{paint:'99'}}),readGames())
})
