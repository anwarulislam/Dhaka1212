// Play back the street geometry in short steps without vehicle physics.
// This catches instructions which get stuck on a previous intersection,
// or mistake a bend already on the route for a missed turn.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {places,readCity} from '../src/city.js'
import {nextTurn} from '../src/navigation-turns.js'
import {createNavigation} from '../src/navigation.js'

const city=readCity(JSON.parse(readFileSync(new URL('../public/dhaka/streets.json',import.meta.url))))
const type=process.env.MODE||'car'
assert.ok(['car','rickshaw','foot'].includes(type))
let samples=0,trips=0
for(const a of places)for(const b of places){
  if(a===b)continue
  const g={city,pos:city.spawn(a.id),type,target:{...city.spawn(b.id),transit:true}}
  const nav=createNavigation(g,nextTurn)
  nav.update(0)
  const path=g.path,label=a.name+' → '+b.name
  assert.ok(path.length,label)
  for(let i=1;i<path.length;i++){
    const p=path[i-1],q=path[i],dx=q.x-p.x,dz=q.z-p.z
    const steps=Math.ceil(Math.hypot(dx,dz)/8)
    for(let j=1;j<=steps;j++){
      g.pos={x:p.x+dx*j/steps,z:p.z+dz*j/steps}
      nav.update(.2)
      assert.ok(!g.nav.blocked&&!g.nav.offRoute&&g.nav.next,label+' at link '+i)
      samples++
    }
  }
  assert.equal(g.nav.next.turn,'arrive',label)
  trips++
}
console.log(type,trips,'arrivals across',samples,'positions with no spurious reroutes')
