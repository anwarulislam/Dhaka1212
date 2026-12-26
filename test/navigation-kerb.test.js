import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {places,readCity} from '../src/city.js'
import {streetRun} from '../src/transit-routes.js'
import {createNavigation,playerRoute} from '../src/navigation.js'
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
