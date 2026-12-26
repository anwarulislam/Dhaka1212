import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {readCity} from '../src/city.js'
import {sitesFor} from '../src/landmarks.js'
import {compileSite} from '../src/landmark-kit.js'
import {createNeighborhoodLife} from '../src/neighborhoods.js'
import {newLedger} from '../src/para-life.js'
import {shopSites} from '../src/shop-stock.js'

const city=readCity(JSON.parse(readFileSync('public/dhaka/streets.json')))
const byId=new Map(sitesFor(city).map(a=>[a.id,a]))
const lane=byId.get('tatibazar'),chawk=byId.get('chawk')
const walk=(a,points,start=0)=>{
  const {blocks}=compileSite(a,false)
  let y=start
  for(let i=1;i<points.length;i++){
    const [u,v]=points[i-1],[x,z]=points[i],n=Math.ceil(Math.hypot(x-u,z-v)*12)
    for(let j=0;j<=n;j++){
      const p=u+(x-u)*j/n,q=v+(z-v)*j/n
      const next=blocks.height(p,q,y)
      assert.notEqual(next,null,a.id+' blocked '+[p,q]+' from '+y)
      y=next
    }
  }
  return y
}
test('The silversmiths face mapped Tatibazar, close to spawn and clear of playable shops',()=>{
  const {x,z}=lane.entry,spawn=city.spawn()
  assert.ok(Math.hypot(x-spawn.x,z-spawn.z)<15)
  assert.equal(city.nearest(x,z).edge.name,'Tatibazar')
  for(const p of shopSites(city))assert.equal(lane.contains(p.wall.x,p.wall.z,2),false,p.name)
  assert.equal(walk(lane,[lane.spawn,[5,1],[-9.7,1],[-9.7,13.22]]),0)
})
const roofRoute=[[-2.8,13.22],[-2.8,5.18],[.32,5.18],[.32,-2.25],[-2.8,-2.25],[-2.8,1.55],
  [-7,1.55],[-7,-10.48],[18.92,-10.48],[18.92,6.98],[-4.56,6.98]]
test('Workshop, pump, stairways, three roofs, arch crossing and dispatch desk form a reversible walk',()=>{
  const top=walk(lane,roofRoute)
  assert.equal(top,7.25)
  assert.equal(walk(lane,roofRoute.toReversed(),top),0)
  const plan=compileSite(lane,false).blocks
  assert.equal(plan.height(5,7,0),0)
  assert.equal(plan.height(5,7,7.25),7.25)
  assert.equal(plan.height(5,2,7.25),null,'no walk off the bridge')
})
function visit(a){
  const g={pos:{},type:'foot',clock:{ordinal:100},landmarks:{current:a},health:70,cash:110,rep:0,ledger:newLedger(),alert(){}}
  const life=createNeighborhoodLife(g,byId)
  function move(u,v,y=0){g.pos={...a.world([u,v]),y};return life.prompt()?.[1]}
  return {g,move,life}
}
test('Silver deliveries persist, pay once, require the right height and renew the next day',()=>{
  const {g,move,life}=visit(lane)
  move(-4.56,6.98,7.25);life.interact()
  assert.equal(g.cash,110)
  assert.match(move(-3.38,5.15),/Collect/)
  life.interact()
  g.ledger=newLedger(JSON.parse(JSON.stringify(g.ledger)))
  assert.match(move(-2.8,-2.25),/Rinse/)
  life.interact()
  assert.doesNotMatch(move(-4.56,6.98)||'',/Deliver/)
  assert.match(move(-4.56,6.98,7.25),/Deliver/)
  life.interact();life.interact()
  assert.equal(g.cash,245);assert.equal(g.rep,8)
  assert.equal(move(-3.38,5.15),undefined)
  g.clock.ordinal++
  assert.match(move(-3.38,5.15),/Collect/)
})
test('The rose sherbet counter is reachable from the Chawk Bazar stalls and accepts payment',()=>{
  const path=[chawk.spawn,[-7,33],[11.21,33],[11.21,28.12],[18.5,28.12]]
  assert.equal(walk(chawk,path),0)
  const {g,move,life}=visit(chawk)
  assert.match(move(18.5,28.12),/Rose sherbet/)
  life.interact()
  assert.equal(g.cash,70);assert.equal(g.health,88)
})
