import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {readCity} from '../src/city.js'
import {sitesFor} from '../src/landmarks.js'
import {compileSite} from '../src/landmark-kit.js'
import {neighborhoods,createNeighborhoodLife} from '../src/neighborhoods.js'
import {drives,sample,shuttleAt,driveway,nearDrive} from '../src/gateway-paths.js'
import {approach} from '../src/gateway-approach.js'

const city=readCity(JSON.parse(readFileSync('public/dhaka/streets.json')))
const sites=new Map(sitesFor(city,neighborhoods).map(a=>[a.id,a]))
const grounds=compileSite({x:0,z:0,build:approach},'asset')

test('The flyover stays on its deck from either end, and each approach joins a drivable public street',()=>{
  for(const line of drives){
    const end=line.at(-1)
    assert.ok(city.surface(end.x,end.z,-1.2))
    for(const sign of [-1,1]){
      let prev=0
      for(let n=0;n<=end.at;n+=.48){
        const {x,y,z}=sample(line,sign<0?end.at-n:n)
        const proposed=driveway(x,z,prev,1.25)
        assert.ok(proposed!==undefined,'blocked at '+n+' m')
        assert.ok(proposed>=0&&proposed<=5.761)
        assert.ok(Math.abs(proposed-y)<.03)
        assert.ok(Math.abs(proposed-prev)<.05)
        prev=proposed
      }
      assert.equal(prev,0)
    }
    for(const p of line){
      assert.ok(nearDrive(p.x,p.z))
      if(p.y<.17)assert.notEqual(grounds.blocks.height(p.x,p.z,0,5.9),null,'scenery at '+p.x+','+p.z)
      for(const a of sites.values())assert.ok(!a.contains(p.x,p.z,7),'lane overlaps '+a.id)
    }
  }
  assert.ok(city.surface(drives[0][0].x,drives[0][0].z,-1.2))
  assert.equal(driveway(803,-9980),undefined)
})

test('The departures footbridge spans the gap to the drivable flyover and allows a return crossing',()=>{
  const a=sites.get('terminal-3'),building=compileSite(a,false)
  for(const sign of [-1,1]){
    let h=5.76
    for(let i=0;i<=900;i++){
      const v=sign>0?21+i*.1:111-i*.1
      const {x,z}=a.world([80,v])
      h=a.contains(x,z,.2)?building.blocks.height(80,v,h):driveway(x,z,h,.26,true)
      assert.ok(Math.abs(h-5.76)<.02,'bridge at '+v)
    }
  }
  const at=sample(drives[0],shuttleAt['terminal-3'])
  assert.equal(driveway(at.x,at.z,0),undefined)
  assert.ok(driveway(at.x,at.z,5.76)>5.7)
  assert.equal(driveway(at.x+9*Math.cos(at.yaw),at.z-9*Math.sin(at.yaw),5.76),undefined)
})

test('Platform, ticket and shuttle actions open Transport. Flights, tea and rest have distinct effects',()=>{
  let page,skip
  const g={type:'foot',pos:{},cash:500,health:61,clock:{minute:120},landmarks:{},saveWallet(){},alert(){},
    calendar:{skip(t,h){skip=h}},fastTravel(p){return p.landmark==='cox-bazar'},
    openActivities(id){page=id}}
  const bank=new Map(sites).set('cox-bazar',{target:{landmark:'cox-bazar'}})
  const life=createNeighborhoodLife(g,bank)
  const go=(id,u,v,y=0)=>{
    const a=g.landmarks.current=sites.get(id)
    g.pos={...a.world([u,v]),y}
    page=null
    assert.ok(life.prompt(),id+' '+u+' '+v)
    life.interact()
  }
  for(const p of [['terminal-3',-7,28.5],['airport',54,19],['airport',-54,49],
    ['airport-rail',-9,4.4],['airport-rail',0,-11.7],['kamalapur-rail',-13,12.8],['kamalapur-rail',0,-25.8]]){
    go(...p);assert.equal(page,'transit')
  }
  go('airport-mosque',0,-8);assert.equal(g.health,71);assert.equal(skip,130/60)
  go('airport-rail',27,0);assert.equal(g.cash,485)
  go('terminal-3',21,-20.3,5.76);assert.equal(g.cash,105)
  go('terminal-3',7,28.5);assert.equal(g.cash,105)
  g.heat=1;assert.equal(life.prompt(),null)
})
