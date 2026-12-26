import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {places,readCity} from '../src/city.js'

const at=(x,z=0)=>({x,z})
const metres=path=>path.slice(1).reduce((sum,p,i)=>sum+Math.hypot(p.x-path[i].x,p.z-path[i].z),0)
const modes=['car','rickshaw','foot']
function graph(nodes,edges){
  return readCity({
    nodes,edges,streets:['','Avenue'],water:[],green:[],
    types:['residential','tertiary','secondary','primary','trunk','motorway']
  })
}

// On this divided avenue ambient traffic runs east on z=0 and west on z=12.
function avenue(name=1){
  return graph([0,0, 100,0, 0,12, 100,12, -600,0],
    [0,1,2,name, 2,3,2,name, 0,2,0,0, 1,3,0,0, 0,4,0,0])
}

test('both projected ends count towards the direction of a same-street trip',()=>{
  const city=avenue(),a=at(85,-2),b=at(15,-4)
  const direct=[a,at(85),at(15),b]
  const loop=[a,at(85),at(100),at(100,12),at(0,12),at(0),at(15),b]
  for(const mode of ['car','rickshaw']){
    const result=city.route(a,b,{mode})
    assert.deepEqual(result,loop)
    assert.deepEqual(city.route(b,a,{mode}),[...direct].reverse())
    assert.deepEqual(city.route(at(85,12),at(15,12),{mode}),[at(85,12),at(85,12),at(15,12),at(15,12)])
    assert.deepEqual(result,loop,'later solves do not mutate the previous result')
  }
  assert.deepEqual(city.route(a,b),direct)
  assert.deepEqual(city.route(a,b,{}),direct)
  assert.deepEqual(city.route(a,b,{mode:'foot'}),direct)
  assert.deepEqual(avenue(0).route(a,b,{mode:'car'}),direct,'unnamed streets are still two-way')
})

test('a small opposing departure is avoided when affordable, but can escape an isolated lane',()=>{
  const city=avenue()
  for(const mode of ['car','rickshaw']){
    const route=x=>city.route(at(5),at(x),{mode})
    assert.deepEqual(route(-500).slice(2,-2),[at(100),at(100,12),at(0,12),at(0)])
    assert.deepEqual(route(-100).slice(2,-2),[at(0)],'avoid a loop longer than the trip')
    city.flooded=e=>e.id===2||e.id===3
    assert.deepEqual(route(-500).slice(2,-2),[at(0)],'a closure overrides inferred flow')
    assert.deepEqual(city.route(at(5),at(20,12),{mode}),[])
    delete city.flooded
  }
})

// Two stubs joined by a straight street and a longer bypass.
function bypass(rank=0){
  return graph([0,0, 100,0, 200,0, 300,0, 100,100, 200,100],
    [0,1,0,0, 1,2,rank,0, 2,3,0,0, 1,4,0,0, 4,5,0,0, 5,2,0,0])
}
for(const kind of ['flooded','strikeBlocked','constructionBlocked']){
  test(kind+' closes full and partial streets, then reopens without a stale route',()=>{
    const city=bypass(),a=at(25),b=at(275)
    const closed=new Set()
    city[kind]=e=>closed.has(e.id)
    for(const mode of modes){
      const route=(s=a,t=b)=>city.route(s,t,{mode})
      const normal=route()
      assert.equal(metres(normal),250)
      closed.add(1)
      assert.equal(metres(route()),450)
      closed.add(4)
      assert.deepEqual(route(),[])
      closed.clear()
      closed.add(0)
      assert.deepEqual(route(),[])
      assert.deepEqual(route(b,a),[])
      assert.deepEqual(route(a,at(75)),[])
      assert.equal(metres(route(at(100),b)),175,'open side of a junction remains reachable')
      closed.clear()
      assert.deepEqual(route(),normal)
    }
  })
}

test('rickshaws and pedestrians avoid motorway shortcuts and can exit from a motorway pin',()=>{
  const city=bypass(5),a=at(25),b=at(275)
  assert.equal(metres(city.route(a,b,{mode:'car'})),250)
  for(const mode of ['rickshaw','foot']){
    assert.equal(metres(city.route(a,b,{mode})),450)
    assert.equal(metres(city.route(at(175),b,{mode})),100)
    city.strikeBlocked=e=>e.id===4
    assert.deepEqual(city.route(a,b,{mode}),[])
    delete city.strikeBlocked
  }
})

test('a pin on a multi-link flyover can exit even with a dead-end ramp',()=>{
  const city=graph([0,0,100,0,200,0,300,0,400,0,500,0,200,50],
    [0,1,0,0, 1,2,5,0, 2,3,5,0, 3,4,5,0, 4,5,0,0, 2,6,0,0])
  for(const mode of ['rickshaw','foot']){
    const route=(a,b)=>city.route(at(a),at(b),{mode})
    assert.equal(metres(route(250,50)),200)
    assert.equal(metres(route(450,250)),200)
    assert.deepEqual(route(50,450),[],'unrelated through trips cannot use the flyover')
    city.constructionBlocked=e=>e.id===1
    assert.deepEqual(route(250,50),[])
    delete city.constructionBlocked
  }
})

test('Dhaka trapped starts stay connected and airport detours stay under twice the legacy distance',()=>{
  const city=readCity(JSON.parse(readFileSync(new URL('../public/dhaka/streets.json',import.meta.url),'utf8')))
  const spawn=name=>city.spawn(places.find(place=>place.name===name).id)
  for(const mode of modes){
    for(const [a,b] of [['Banani','Gulshan'],['Kawran Bazar','Farmgate'],['Uttara','Airport'],['Airport','Khilkhet']]){
      const from=spawn(a),to=spawn(b),path=city.route(from,to,{mode})
      assert.ok(path.length>4&&metres(path)<2*metres(city.route(from,to)),mode+' '+a+' to '+b)
    }
  }
})
