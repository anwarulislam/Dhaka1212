import test from 'node:test'
import assert from 'node:assert/strict'
import {createNavigation,playerRoute,travelMode} from '../src/navigation.js'
import {nextTurn} from '../src/navigation-turns.js'

const p=(x,z=0)=>({x,z})
function trip(){
  const calls=[]
  const city={route(a,b,options){
    calls.push(options?.mode)
    if(this.flooded?.()||this.constructionBlocked?.()||this.strikeBlocked?.())return []
    return [{...a},p(a.x),p(b.x),{...b}]
  }}
  const marker={...p(200),name:'Gate',transit:true}
  const g={city,type:'cng',pos:p(0),waypoint:marker,target:marker,cash:75,transit:{active:true}}
  const navigation=createNavigation(g,nextTurn)
  function tick(x=g.pos.x,z=g.pos.z,dt=.18){
    Object.assign(g.pos,p(x,z))
    return navigation.update(dt)
  }
  return {g,tick,calls,marker,reset:navigation.reset}
}

test('the map and live directions request the same travel mode',()=>{
  const {g,tick,calls}=trip()
  for(const [type,mode] of Object.entries({foot:'foot',bike:'car',cng:'car',sedan:'car',rickshaw:'rickshaw',cycle:'rickshaw'})){
    g.type=type
    assert.equal(travelMode(type),mode)
    g.pathTime=0
    tick()
    assert.deepEqual(g.path,playerRoute(g,g.waypoint))
    assert.deepEqual(calls.slice(-2),[mode,mode])
    assert.equal(g.nav.offRoute,false)
  }
})

test('a trip advances without solving the city graph every frame or while stationary',()=>{
  const {g,tick,calls}=trip()
  tick()
  for(let i=0;i<900;i++)tick(0,0,1/60)
  for(let i=1;i<=38;i++)tick(i*5,2)
  assert.equal(calls.length,1)
  assert.equal(g.nav.next.metres,10)
  assert.deepEqual(g.path[0],g.pos)
  tick(195)
  assert.equal(g.nav.next.turn,'arrive')
})

test('a missed turn gets a grace period, then one reroute signal without touching the fare',()=>{
  const {g,tick,calls,marker}=trip()
  tick()
  tick(9,14);tick(10,14)
  assert.equal(g.nav.offRoute,false)
  tick(11,3)
  assert.equal(calls.length,1)
  tick(11,17);tick();tick()
  assert.equal(g.nav.offRoute,true)
  assert.equal(calls.length,2)
  for(let i=0;i<16;i++)tick()
  assert.equal(g.nav.offRoute,false)
  tick(14,35)
  assert.equal(calls.length,3)
  assert.equal(g.nav.offRoute,false)
  assert.equal(g.target,marker)
  assert.equal(g.waypoint,marker)
  assert.equal(g.cash,75)
  assert.deepEqual(marker,{x:200,z:0,name:'Gate',transit:true})
})

test('new pins, edited targets, jumps, clearing and session reset do not carry a stale instruction',()=>{
  const {g,tick,reset}=trip()
  tick()
  tick(9,37)
  assert.equal(g.nav.offRoute,true)
  g.target=g.waypoint=p(350)
  tick(10,0,.01)
  assert.equal(g.nav.offRoute,false)
  assert.equal(g.nav.next.metres,340)
  g.target.x=400
  tick(10,0,.01)
  assert.equal(g.nav.next.metres,390)
  tick(312,0)
  assert.equal(g.nav.next.metres,88)
  assert.equal(g.nav.offRoute,false)
  g.target=g.waypoint=null
  tick(312,0,.01)
  assert.equal(g.nav.next,null)
  assert.deepEqual(g.path,[])
  g.target=p(480)
  tick()
  reset()
  assert.deepEqual(g.nav,{next:null,offRoute:false,blocked:false})
  assert.deepEqual(g.path,[])
})

test('traffic closures invalidate a stationary path, including a change to an existing work site',()=>{
  const {g,tick,calls}=trip()
  tick()
  for(const key of ['flooded','strikeBlocked','constructionBlocked']){
    let closed=true
    g.city[key]=()=>closed
    tick(0,0,.01)
    assert.equal(g.nav.blocked,true)
    assert.equal(g.nav.next,null)
    assert.deepEqual(g.path,[])
    const count=calls.length
    for(let i=0;i<60;i++)tick()
    assert.equal(calls.length,count)
    closed=false
    g.pathTime=0
    tick(0,0,.01)
    assert.equal(g.nav.blocked,false)
    assert.equal(g.nav.offRoute,false)
    assert.equal(g.nav.next.metres,200)
    delete g.city[key]
  }
})

test('authored lines take priority, as do non-driving activities',()=>{
  for(const [key,method] of [['transit','path'],['alap','busPath'],['rally','path']]){
    const {g,tick,calls}=trip()
    const line=[p(0),p(10,34),p(200)]
    g[key]={[method]:()=>line}
    tick()
    assert.equal(g.path,line)
    assert.equal(g.nav.next,null)
    assert.equal(calls.length,0)
    delete g[key]
    tick(2,0,.6)
    assert.equal(g.nav.next.turn,'straight')
    g.alap={riding:true}
    tick()
    assert.equal(g.nav.next,null)
    assert.equal(calls.at(-1),undefined)
  }
})

test('crossing a campus to join a street or walking to the gate does not signal a missed turn',()=>{
  const {g,tick,calls}=trip()
  g.type='foot'
  g.target.z=40
  for(let z=45;z>=0;z-=3)tick(0,z)
  for(let x=5;x<=200;x+=5)tick(x,0)
  for(let z=2;z<=40;z+=2)tick(200,z)
  assert.equal(g.nav.next.turn,'arrive')
  assert.equal(g.nav.offRoute,false)
  assert.equal(calls.length,1)
})

test('only a moving driver facing away gets an immediate U-turn',()=>{
  const {g,tick}=trip()
  g.yaw=Math.PI/2
  g.speed=4
  tick()
  assert.equal(g.nav.next.turn,'uturn')
  assert.equal(g.nav.next.metres,0)
  g.yaw=-Math.PI/2
  tick(2)
  assert.equal(g.nav.next.turn,'straight')
  g.type='foot'
  g.yaw=Math.PI/2
  tick(3)
  assert.equal(g.nav.next.turn,'straight')
})

test('a passenger in talking range wins over a detour to the other carriageway',()=>{
  for(const [owner,radius] of [['transit',11],['alap',10]]){
    const {g,tick}=trip()
    g.target=g.waypoint={x:200,z:0,[owner]:true,activity:true}
    g.city.route=(a,b)=>[{...a},p(a.x),p(500),p(b.x),{...b}]
    tick(199-radius)
    assert.notEqual(g.nav.next.turn,'arrive')
    tick(201-radius)
    assert.equal(g.nav.next.turn,'arrive')
    assert.equal(g.nav.offRoute,false)
    assert.deepEqual(g.path,playerRoute(g,g.target))
    tick(195)
    assert.equal(g.nav.next.turn,'arrive')
    tick(180)
    assert.notEqual(g.nav.next.turn,'arrive')
  }
})

test('passing a drop-off across the median preserves the planned loop if the driver keeps going',()=>{
  const {g,tick}=trip()
  let solves=0
  g.target=g.waypoint={x:50,z:8,transit:true}
  g.city.route=(a,b)=>{
    solves++
    return [{...a},p(a.x),p(100),p(100,8),p(50,8),{...b}]
  }
  for(let x=0;x<=50;x+=5)tick(x)
  assert.equal(g.nav.next.turn,'arrive')
  for(let x=55;x<=90;x+=5)tick(x)
  assert.equal(g.nav.next.turn,'right')
  assert.equal(g.nav.offRoute,false)
  assert.equal(solves,1)
})
