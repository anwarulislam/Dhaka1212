import test from 'node:test'
import assert from 'node:assert/strict'
import {clubs,award,boxing,fuchka,billiards,ludo,football,rollBalls} from '../src/adda-games-club.js'

const keys=new Set()
function advance(game,seconds){
  for(let i=0;i<Math.ceil(seconds*120)&&!game.finished;i++)game.step(1/120,keys)
}
function dice(seed){
  return ()=>((seed=seed*16807%2147483647)/2147483647)
}

test('the whole club can draw and accept its first action on a fresh canvas',()=>{
  for(const item of Object.values(clubs)){
    const game=item.make(),calls=[]
    const c=new Proxy({},{get:(_,k)=>(...args)=>{calls.push(k);assert.ok(!args.some(Number.isNaN))}})
    game.draw(c)
    assert.ok(calls.includes('fill'))
    game.act(0);advance(game,.3);game.draw(c)
    assert.ok(game.status().length)
    assert.equal(game.finished,false)
  }
})

test('two-pawn Ludo enforces launch rolls and finishes a race against the CPU',()=>{
  const fixed=ludo(()=>.39)
  fixed.act(0);fixed.act(2)
  assert.match(fixed.status(),/Move 1$/)
  fixed.act(1)
  assert.match(fixed.status(),/^Shila/)
  for(const seed of [2,7,21]){
    const game=ludo(dice(seed))
    for(let i=0;i<500&&!game.finished;i++){
      game.act(0);game.act(2);game.act(1)
      advance(game,.56)
    }
    assert.ok(game.finished)
    assert.equal(Math.max(game.player,game.rivalScore),2)
  }
})

test('a football match ends at three goals or at full time',()=>{
  const g=football()
  for(let i=0;i<360&&!g.finished;i++){
    if(g.status().includes('In range'))g.act(i%2)
    advance(g,.2)
  }
  assert.equal(g.finished,true)
  assert.ok(g.elapsed>=55||Math.max(g.player,g.rivalScore)===3)
})

test('boxing requires an active fighter and grants a counter after a timed block',()=>{
  const inactive=boxing()
  advance(inactive,40)
  assert.equal(inactive.won,false)
  const fighter=boxing(dice(387))
  advance(fighter,2.5)
  assert.match(fighter.status(),/Guard!/)
  fighter.act(2);advance(fighter,.49)
  assert.match(fighter.status(),/Counter now/)
  fighter.act(1)
  assert.match(fighter.status(),/Counter  −39/)
  for(let i=0;i<500&&!fighter.finished;i++){
    advance(fighter,.5)
    if(fighter.finished)break
    fighter.act(fighter.status().includes('Guard!')?2:fighter.status().includes('Counter now')?1:0)
  }
  assert.equal(fighter.won,true)
  assert.equal(fighter.player,3)
})

test('cue contact transfers momentum and recognises a corner pocket',()=>{
  const striker={x:70,y:90,vx:330,vy:0},target={x:93,y:90,vx:0,vy:0}
  const balls=[striker,target],shot={potted:[]}
  rollBalls(balls,1/120,shot)
  assert.equal(shot.first,target)
  assert.ok(target.vx>300&&striker.vx<18)
  Object.assign(target,{x:49,y:51,vx:0})
  rollBalls(balls,1/120,shot)
  assert.deepEqual(shot.potted,[target])
})

test('a scratched cue loses the turn and a snooker foul awards penalty points',()=>{
  for(const snooker of [false,true]){
    const game=billiards(snooker)
    game.point(38,40)
    game.act(3)
    assert.match(game.status(),/Rolling/)
    for(let i=0;i<600&&game.status().startsWith('Rolling');i++)advance(game,1/120)
    assert.match(game.status(),/Salah aims.*Foul/)
    assert.equal(game.rivalScore,snooker?4:0)
    advance(game,1)
    assert.match(game.status(),/Rolling/)
  }
})

test('fuchka rewards accurate streaks and overheated players must cool down',()=>{
  const game=fuchka(()=>.9)
  for(let i=0;i<3;i++){game.act(2);advance(game,.17)}
  assert.match(game.status(),/Too hot/)
  game.act(2)
  assert.equal(game.player,3)
  const mint=fuchka(()=>.51)
  for(let i=0;i<20;i++){mint.act(1);advance(mint,.2)}
  assert.equal(mint.player,24)
  advance(mint,30)
  assert.equal(mint.rivalScore,21)
  assert.ok(mint.won)
})

test('daily prize is paid once, retaining high scores on repeat plays and losses',()=>{
  const g={cash:500,rep:0,clock:{ordinal:17},ledger:{events:{}},saveWallet(){}}
  const game=football()
  assert.equal(award(g,'football',game),0)
  game.player=2;game.finish()
  assert.equal(award(g,'football',game),375)
  game.player=3
  assert.equal(award(g,'football',game),0)
  assert.equal(g.ledger.events['adda-football'].score,3)
  g.clock.ordinal++
  game.won=false
  assert.equal(award(g,'football',game),0)
  game.player=1;game.won=true
  assert.equal(award(g,'football',game),375)
  assert.equal(g.cash,1250)
  assert.equal(g.rep,24)
  assert.equal(g.ledger.events['adda-football'].score,3)
})
