import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {readCity} from '../src/city.js'
import {nextTurn,formatTurn} from '../src/navigation-turns.js'

const point=([x,z])=>({x,z})
const road=(...ps)=>[ps[0],...ps,ps.at(-1)].map(point)
const nameOnly=name=>({nearest:()=>({edge:{name}})})

test('world X points east and Z south, so the right hand changes with heading',()=>{
  for(const [x,z] of [[0,-1],[1,0],[0,1],[-1,0]]){
    const incoming=[-80*x,-80*z]
    for(const [turn,k] of [['right',1],['left',-1]]){
      const path=road(incoming,[0,0],[-40*z*k,40*x*k])
      assert.deepEqual(nextTurn(nameOnly('Mirpur Road'),path),{
        turn,metres:80,street:{en:'Mirpur Road',bn:'মিরপুর রোড'}
      })
    }
  }
})

test('street projections ignore driveways, keep counting down to the next real turn and leave it behind',()=>{
  const path=[[6,80],[0,80],[0,0],[-40,0],[-40,3]].map(point)
  const city=nameOnly('Side street')
  assert.deepEqual(nextTurn(city,path),{turn:'left',metres:80,street:{bn:'Side street',en:'Side street'}})
  path[0].z=path[1].z=4
  assert.equal(formatTurn(nextTurn(city,path)),'Left now')
  const passed=[point([-5,1]),point([-5,0]),...path.slice(3)]
  assert.deepEqual(nextTurn(city,passed),{turn:'straight',metres:39,street:{bn:'Side street',en:'Side street'}})
  assert.equal(nextTurn(city,[[0,50],[0,50],[0,0],[2,0],[2,1]].map(point)).turn,'straight')
})

test('short parallel doglegs and duplicated points disappear, compound junctions produce a single cue',()=>{
  const straight=road([0,0],[0,-15],[0,-15],[4,-15],[4,-35],[5,-55],[7,-80])
  assert.equal(nextTurn(null,straight).turn,'straight')
  const left=road([0,0],[0,-15],[2,-17],[1,-18],[-30,-18])
  assert.deepEqual(nextTurn(null,left),{turn:'left',metres:15,street:{bn:'',en:''}})
  const reverse=road([0,0],[20,0],[0,0])
  assert.equal(nextTurn(null,reverse).turn,'uturn')
  const median=road([0,0],[0,-45],[17,-45],[17,20])
  const uturn=nextTurn(nameOnly('Airport Road'),median)
  assert.equal(uturn.turn,'uturn')
  assert.equal(uturn.metres,45)
  assert.equal(uturn.street.bn,'বিমানবন্দর সড়ক')
})

test('a bend on a continuous road with no exits is not an intersection',()=>{
  const city=readCity({nodes:[0,0, 50,0, 70,20, 90,40, 70,60, 110,60],
    edges:[0,1,0,0, 1,2,0,0, 2,3,0,0, 3,4,0,1, 3,5,0,2],
    types:['residential'],streets:['Curve','বাবর রোড','Other'],water:[],green:[]})
  const path=city.route({x:10,z:0},{x:75,z:55})
  const turn=nextTurn(city,path)
  assert.equal(turn.turn,'right')
  assert.equal(turn.metres,Math.round(40+40*Math.SQRT2))
  assert.deepEqual(turn.street,{en:'বাবর রোড',bn:'বাবর রোড'})
})

test('arrival requires proximity and a remaining path that is also short',()=>{
  assert.equal(nextTurn(null,[]),null)
  assert.equal(nextTurn(null,[{x:10,z:10}]),null)
  assert.equal(nextTurn(null,[{x:0,z:0},{x:NaN,z:1}]),null)
  assert.equal(nextTurn(null,[[0,0],[0,0],[4,2]].map(point)).turn,'arrive')
  assert.equal(nextTurn(null,[[0,0],[0,20],[4,25]].map(point)).turn,'straight')
  const across=[[0,-35],[0,0],[0,0],[0,1]].map(point)
  assert.equal(nextTurn(null,across).turn,'straight')
  const uturn=road([0,0],[0,-65],[6,-65],[6,0])
  assert.equal(nextTurn(null,uturn).turn,'uturn')
})

test('directions are concise and localise both the instruction and distance',()=>{
  assert.equal(formatTurn(null),'')
  assert.equal(formatTurn({turn:'left',metres:80}),'Left in 80 m')
  assert.equal(formatTurn({turn:'left',metres:80},true),'৮০ মিটার পরে বাঁয়ে')
  assert.equal(formatTurn({turn:'right',metres:6},true),'এখন ডানে')
  assert.equal(formatTurn({turn:'uturn',metres:1234}),'U-turn in 1.2 km')
  assert.equal(formatTurn({turn:'straight',metres:1234},true),'১.২ কিমি সোজা যান')
  assert.equal(formatTurn({turn:'arrive',metres:5},true),'পৌঁছে গেছেন')
})

test('Dhaka: Tatibazar bends stay quiet before English Road, and a circle joins the opposite carriageway',()=>{
  const city=readCity(JSON.parse(readFileSync(new URL('../public/dhaka/streets.json',import.meta.url))))
  const old=city.route(city.spawn(0),city.spawn(18))
  const first=nextTurn(city,old)
  assert.equal(first.turn,'right')
  assert.equal(first.street.en,'English Road')
  assert.ok(first.metres>170&&first.metres<205)
  const loop=nextTurn(city,city.route(city.spawn(16),city.spawn(5)))
  assert.equal(loop.turn,'uturn')
  assert.equal(loop.street.en,'Kazi Nazrul Islam Avenue')
  assert.ok(loop.metres>185&&loop.metres<220)
})

test('straight rides include both kerbs when rounding distances near a kilometre boundary',()=>{
  const trip=[[0,-3],[0,0],[1046,0],[1046,3]].map(point)
  const next=nextTurn(null,trip)
  assert.equal(next.metres,1052)
  assert.equal(formatTurn(next),'Continue 1.1 km')
})
