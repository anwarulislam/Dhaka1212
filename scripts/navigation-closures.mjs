// Offline guard for the player router. Run again with MODE=rickshaw or MODE=foot.
import assert from 'node:assert/strict'
import {readCity} from '../src/city.js'
import playerRoute from './navigation-routing.mjs'

// Two short road stubs joined by a straight street and a longer bypass.
const city=readCity({
  nodes:[0,0, 100,0, 200,0, 300,0, 100,100, 200,100],
  edges:[0,1,0,0, 1,2,0,0, 2,3,0,0, 1,4,0,0, 4,5,0,0, 5,2,0,0],
  water:[],green:[],streets:['Test'],types:['residential']
})
const a={x:25,z:0},b={x:275,z:0},same={x:75,z:0}
const route=()=>playerRoute(city,a,b)
const normal=route()
assert.ok(normal.length&&normal.every(p=>p.z===0))
for(const kind of ['flooded','strikeBlocked','constructionBlocked']){
  const blocked=new Set([1])
  city[kind]=e=>blocked.has(e.id)
  assert.ok(route().some(p=>p.z===100),'bypass the middle street')
  blocked.add(4)
  assert.deepEqual(route(),[],'disconnected')
  blocked.clear()
  blocked.add(0)
  assert.deepEqual(route(),[],'closed departure')
  assert.deepEqual(playerRoute(city,a,same),[],'two points on a closed street')
  blocked.clear()
  blocked.add(2)
  assert.deepEqual(route(),[],'closed arrival')
  delete city[kind]
  assert.deepEqual(route(),normal,'reopens')
  console.log(kind,'passed detour, disconnection, departure, same street, arrival and reopening')
}
