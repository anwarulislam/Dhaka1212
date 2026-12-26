import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {places,readCity} from '../src/city.js'
import {streetRun} from '../src/transit-routes.js'
import {people,stopAt} from '../src/fare-people.js'
import {routeMetres} from '../src/routes.js'
import {createNavigation,navigationPoint,playerRoute} from '../src/navigation.js'
import {nextTurn} from '../src/navigation-turns.js'

const city=readCity(JSON.parse(readFileSync(new URL('../public/dhaka/streets.json',import.meta.url))))

function approach(type,stop){
  const g={city,type,waypoint:stop,target:stop,yaw:stop.yaw,speed:0}
  const nav=createNavigation(g,nextTurn)
  return metres=>{
    g.pos={x:stop.x-stop.dx*metres,z:stop.z-stop.dz*metres}
    nav.update(.2)
    return g
  }
}

test('pickup and drop-off prompts agree with the map and HUD across all district starts',()=>{
  for(const place of places){
    const origin=city.spawn(place.id)
    for(const type of ['bike','rickshaw','cng'])for(let seed=1;seed<=4;seed++){
      const trip=streetRun(city,origin,type,origin.yaw,seed)
      const label=place.name+' · '+type+' · run '+seed
      assert.ok(trip,label)
      for(const stop of trip.stops){
        const move=approach(type,stop)
        move(15)
        const g=move(7)
        assert.equal(g.nav.next?.turn,'arrive',label)
        assert.equal(g.nav.next.metres,7,label)
        assert.equal(g.nav.offRoute,false,label)
        assert.deepEqual(g.path,playerRoute(g,stop),label)
      }
    }
  }
})

test('inching into or out of the fare radius at Uttara overrides the movement threshold',()=>{
  const origin=city.spawn(places.find(p=>p.name==='Uttara').id)
  const {stops}=streetRun(city,origin,'rickshaw',origin.yaw,1)
  const move=approach('rickshaw',stops[1])
  // The stop projects to a different carriageway. Moving just 20 cm can
  // replace a long loop with a drop-off prompt, even if we then stop.
  assert.notEqual(move(11.1).nav.next?.turn,'arrive')
  assert.equal(move(10.9).nav.next?.turn,'arrive')
  assert.notEqual(move(11.1).nav.next?.turn,'arrive')
})

test('Alap pins lead walkers to the actual person and drivers to the lane at every regular pickup',()=>{
  for(const [regular,c] of Object.entries(people)){
    const stop=stopAt(c.from),target={...stop,regular},kerb=stop.kerb
    const g={city,type:'foot',target,waypoint:target,pos:{x:stop.x,z:stop.z}}
    const nav=createNavigation(g,nextTurn)
    nav.update(0)
    assert.equal(navigationPoint(g,target),kerb,regular)
    assert.deepEqual(g.path.at(-1),kerb,regular)
    assert.deepEqual(g.path,playerRoute(g,target),regular)
    assert.equal(g.nav.next.turn,'straight',regular)
    assert.equal(g.nav.next.metres,Math.round(routeMetres(g.path)),regular)
    function move(back){
      g.pos={x:kerb.x-stop.dx*back,z:kerb.z-stop.dz*back}
      nav.update(.2)
      return g.nav.next.turn
    }
    assert.notEqual(move(3.1),'arrive',regular)
    assert.equal(move(2.9),'arrive',regular)
    assert.notEqual(move(3.1),'arrive',regular)
    g.type=c.need
    g.pos={x:stop.x-stop.dx*10,z:stop.z-stop.dz*10}
    nav.update(.2)
    assert.notEqual(g.nav.next.turn,'arrive',regular)
    assert.equal(navigationPoint(g,target),target,regular)
    assert.deepEqual(g.path.at(-1),{x:stop.x,z:stop.z},regular)
    assert.notEqual(move(10.6),'arrive',regular)
    assert.equal(move(10.4),'arrive',regular)
    // A shared transit stop from an active job still uses its 11 m lane radius.
    g.target=stop
    g.type='foot'
    g.pos={x:stop.x-stop.dx*10,z:stop.z-stop.dz*10}
    nav.update(.2)
    assert.equal(g.nav.next.turn,'arrive',regular)
    assert.equal(navigationPoint(g,stop),stop,regular)
  }
})

test('the foot marker follows a walking regular without moving the saved lane pin',()=>{
  const stop=stopAt(people.jalil.from),target={...stop,regular:'jalil'}
  const pos={...stop.kerb},walker={...stop.kerb},regulars={pickup:id=>id==='jalil'?walker:null}
  const g={city,type:'foot',target,waypoint:target,pos,regulars}
  const nav=createNavigation(g,nextTurn)
  nav.update(0)
  assert.equal(g.nav.next.turn,'arrive')
  walker.z+=4
  nav.update(.2)
  assert.equal(g.nav.next.turn,'straight')
  assert.equal(g.nav.next.metres,4)
  assert.equal(g.nav.offRoute,false)
  assert.deepEqual(g.path.at(-1),walker)
  assert.deepEqual(target.kerb,pos)
  assert.equal(g.target,g.waypoint)
})
