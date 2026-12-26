import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Vector3} from 'three'
import {readCity} from '../src/city.js'
import {sitesFor,landmarkLevel} from '../src/landmarks.js'
import {compileSite} from '../src/landmark-kit.js'
import {coast,neighborhoods,createNeighborhoodLife,scheduleAt,trainPosition} from '../src/neighborhoods.js'

const city=readCity(JSON.parse(readFileSync('public/dhaka/streets.json')))
const sites=sitesFor(city,[...neighborhoods,coast]),byId=new Map(sites.map(a=>[a.id,a]))
const plans=new Map(sites.map(a=>[a.id,compileSite(a,false)]))

test('Mapped plots avoid the road graph and water except the elevated Farmgate crossing',()=>{
  for(const a of sites){
    const {blocks,people}=plans.get(a.id)
    for(const p of people)assert.notEqual(blocks.height(p.x,p.z,p.y),null,a.id+' at '+JSON.stringify(p))
    assert.notEqual(blocks.height(...a.meet),null,a.id+' host')
    assert.notEqual(blocks.height(...a.spawn),null,a.id+' arrival')
    if(a.remote)continue
    for(let u=-a.w/2;u<=a.w/2;u+=1.5)for(let v=-a.d/2;v<=a.d/2;v+=1.5){
      const {x,z}=a.world([u,v])
      if(a.id!=='farmgate-bridge')assert.ok(!city.surface(x,z),a.id+' occupies a traffic lane')
      assert.ok(!city.isWater(x,z),a.id+' overlaps mapped water')
    }
  }
})

const routes=[
  ['kamalapur-rail',0,[0,12.8],[13,12.8]],
  ['kamalapur-rail',0,[0,-25.8]],
  ['airport',0,[0,-10.5]],
  ['bashundhara-city',0,[0,20.3],[11,20.3]],
  ['jamuna',4.8,[0,7],[-1.72,7],[-1.72,-7],[13,-7],[13,-19]],
  ['bashundhara-city',4.8,[0,7],[1.72,7],[1.72,-7],[0,-7],[0,-18]],
  ['bashundhara-city',0,[0,7],[-5,7],[-5,-11],[-9,-11],[-9,-15]],
  ['heritage-court',4.55,[0,8],[6.96,8],[6.96,-12],[-14,-12],[-14,3]],
  ['farmgate-bridge',0,[4,27],[4,-26]],
  ['sarobar',0,[0,-9]],['motijheel-bank',0,[0,0],[7,0],[7,-5]],
  ['geneva',0,[0,-11.48],[-1.9,-11.48]],['townhall',0,[0,-11.48],[-.63,-11.48]],
  ['bashundhara-ra',0,[0,-1],[8.4,-1],[8.4,-11]],
  ['gulshan1',0,[0,-6],[4,-6],[4,-8.3]],
  ['uttara-sector',0,[0,-1],[8.4,-1],[8.4,-11]],
  ['cox-bazar',4.2,[9,37.6],[9,12],[0,12]],
  ['cox-bazar',0,[0,-65]]
]
for(const [id,h,...waypoints] of routes)test(id+' accessible to '+waypoints.at(-1)+' and back',()=>{
  const points=[byId.get(id).spawn,...waypoints]
  let y=0
  for(const path of [points,points.slice().reverse()]){
    for(let i=1;i<path.length;i++){
      const [u,v]=path[i-1],[x,z]=path[i],n=Math.ceil(Math.hypot(x-u,z-v)*9)
      for(let j=0;j<=n;j++){
        const a=u+(x-u)*j/n,b=v+(z-v)*j/n
        const next=plans.get(id).blocks.height(a,b,y)
        assert.notEqual(next,null,id+' blocked '+[a,b]+' from '+y)
        y=next
      }
    }
    assert.ok(Math.abs(y-(path===points?h:0))<.01,'Wrong floor '+y)
  }
})

function visit(id,u,v){
  const a=byId.get(id),p=a.world([u,v])
  const g={type:'foot',time:0,pos:new Vector3(p.x,0,p.z),landmarks:{current:a},clock:{minute:521},cash:1000,alert(){}}
  const life=createNeighborhoodLife(g,byId)
  const moved=new Map(),chunk={...plans.get(id),move(key,...offset){moved.set(key,offset)}}
  const advance=(n=90)=>{for(let i=0;i<n;i++){g.time+=1/60;life.update(a,chunk,1/60)}}
  return {life,a,advance,g,moved}
}
test('The lift reaches both floors, stays in the shaft and resets on travel',()=>{
  const {life,g,advance,moved,a}=visit('jamuna',-9,-15)
  life.interact()
  advance(70)
  assert.ok(g.pos.y>0&&g.pos.y<4.8)
  assert.equal(life.floor(a,0,2,g.pos.y),null)
  advance(61)
  assert.equal(g.pos.y,4.8)
  assert.deepEqual(moved.get('lift'),[0,4.8,0])
  life.interact()
  advance(130)
  assert.equal(g.pos.y,0)
  life.reset()
  assert.equal(life.floor(a,0,2,0),undefined)
})
test('Escalator transports an idle rider and the entrance doors close behind them',()=>{
  const {life,g,advance,moved,a}=visit('jamuna',0,12)
  advance()
  assert.ok(moved.get('door1')[0]>1.95)
  const p=a.world([-1.72,5.39])
  g.pos.set(p.x,0,p.z)
  advance(480)
  assert.equal(g.pos.y,4.8)
  assert.equal(moved.get('door1')[0],0)
  assert.ok(!life.prompt())
})
test('Intercity tickets apply the quoted fare and time only after travel succeeds',()=>{
  for(const [id,x,z,fare] of [['airport',0,-10.5,380],['kamalapur-rail',13,12.8,165],['bashundhara-city',11,20.3,95]]){
    const {life,g}=visit(id,x,z)
    let skips=0
    g.calendar={skip(){skips++}}
    assert.match(life.prompt()[1],/Cox/)
    g.fastTravel=()=>false
    life.interact()
    assert.equal(g.cash,1000)
    g.fastTravel=target=>target.landmark==='cox-bazar'
    life.interact()
    assert.equal(g.cash,1000-fare)
    assert.equal(skips,1)
  }
  assert.deepEqual(scheduleAt(1438.25,60),{stamp:'00:00',wait:1.75})
  assert.equal(trainPosition(58),0)
  assert.equal(trainPosition(64),26)
})
test('Streaming keeps the full model through the near threshold, then retains a shell',()=>{
  assert.equal(landmarkLevel(94,'High','full'),'full')
  assert.equal(landmarkLevel(94,'High','shell'),'shell')
  assert.equal(landmarkLevel(150,'High'),'shell')
  assert.equal(landmarkLevel(150,'Performance'),'hidden')
  assert.equal(landmarkLevel(360,'Ultra'),'unload')
})
