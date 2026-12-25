import test from 'node:test'
import assert from 'node:assert/strict'
import {compileSite} from '../src/landmark-kit.js'
import {terminalThree,animateTerminalThree,prepareTerminalThree} from '../src/airport-three.js'
import {deck} from '../src/airport-three-hall.js'

const site={x:1115,z:-9240,yaw:2.18,id:'terminal-3',build:terminalThree}
const full=compileSite(site,'asset')
function travel(positions,level=0){
  for(let i=1;i<positions.length;i++){
    const [x,z]=positions[i-1],[u,v]=positions[i],count=Math.ceil(Math.hypot(u-x,v-z)/.058)
    for(let k=0;k<=count;k++){
      const a=x+(u-x)*k/count,b=z+(v-z)*k/count
      const h=full.blocks.height(a,b,level,.29)
      assert.notEqual(h,null,'Obstruction at '+[a,b,level])
      level=h
    }
  }
  return level
}
const route=[[0,89],[0,29],[-7,28.5],[7,28.5],[1.73,28.5],[1.73,16],[1.73,4],
  [1.73,-9.44],[21,-9.44],[21,-20.3],[21,-9.44],[0,-9.44],[0,-31.4]]
test('Terminal 3 walk from ground transport and tickets to check-in and aircraft gallery works in both directions',()=>{
  assert.equal(travel(route),deck)
  assert.equal(travel(route.toReversed(),deck),0)
  assert.equal(travel([[0,89],[0,21],[-7,21],[-7,0],[-21,0]]),0)
  assert.equal(travel([[0,89],[0,21],[7,21],[7,0],[21,0]]),0)
  assert.equal(travel([[0,28.5],[0,-31]]),deck)
})
test('Terminal 3 upper walkway connects the east flyover and gallery above the arrivals floor',()=>{
  const east=[[80,94.99],[80,21],[80,-9],[0,-9],[0,-31.4]]
  assert.equal(travel(east,deck),deck)
  assert.equal(travel(east.toReversed(),deck),deck)
  assert.equal(travel([[-48,48],[-48,21],[-48,-9],[0,-9]],deck),deck)
  assert.equal(full.blocks.height(80,47),0)
  assert.equal(full.blocks.height(80,47,deck),deck)
  assert.equal(full.blocks.height(82.51,72,deck),null,'guardrail')
  assert.equal(full.blocks.height(82.51,72,0),0)
})
test('Terminal 3 walls and fixtures stop feet, both passenger levels stay contained, the shuttle route stays open',()=>{
  for(const [x,z,y] of [[12,38,0],[12,38,deck],[49,-34,deck],[0,-34,0],[-7,27,0],[10,24,0],[-21,-2.9,0],[0,-57,0],[34,12,deck]])
    assert.equal(full.blocks.height(x,z,y),null,'Expected a barrier at '+[x,z,y])
  for(const p of full.people)assert.equal(full.blocks.height(p.x,p.z,p.y,.31),p.y,JSON.stringify(p))
  for(const z of [55.1,59,62,66.75])for(let x=-189;x<190;x+=.5)
    assert.equal(full.blocks.height(x,z,0,1.02),0,'Blocked shuttle at '+[x,z])
  const labels=full.signs.map(s=>s.label).join(' ')
  for(const term of ['টার্মিনাল','বিমানবন্দর','Cox’s Bazar','Biman Bandar','Sky deck','বহির্গমন'])assert.ok(labels.includes(term))
})
test('Terminal 3 moving assemblies open, carry passengers, and complete a closed circuit with no frame dependence',()=>{
  const get=id=>full.node.children.find(o=>o.userData.mechanism===id).position
  const player={type:'foot',pos:{y:deck/2,set(x,y,z){Object.assign(this,{x,y,z})}}}
  const a={world:([x,z])=>({x,z})}
  animateTerminalThree(full,0,38,0)
  const start=get('dac-case0').clone()
  assert.ok(get('dac-door0/1').x>3.5)
  assert.equal(get('dac-door80/1').x,0)
  animateTerminalThree(full,1.73,10,3,player,a,.1)
  assert.equal(get('dac-door0/1').x,0)
  assert.ok(player.pos.y>deck/2&&player.pos.z<10)
  assert.ok(get('dac-case0').distanceTo(start)>2.8)
  animateTerminalThree(full,1.73,10,2*(13.8+Math.PI*.891)/.96)
  assert.ok(get('dac-case0').distanceTo(start)<1e-8)
  player.type='bike'
  const y=player.pos.y
  animateTerminalThree(full,-1.73,10,5,player,a,.1)
  assert.equal(player.pos.y,y)
})
test('Terminal 3 has a transparent glass packet, finite transforms and a reduced skyline shell',()=>{
  prepareTerminalThree(full)
  const pane=full.node.children.find(m=>m.userData.mechanism==='dac-pane')
  assert.equal(pane.material.transparent,true)
  const shell=compileSite(site,'shell')
  assert.equal(shell.distant,true)
  function count(site){
    return site.node.children.reduce((n,m)=>{
      assert.ok(m.geometry.attributes.position.array.every(Number.isFinite))
      if(m.isInstancedMesh)assert.ok(m.instanceMatrix.array.every(Number.isFinite))
      return n+(m.geometry.index?.count??m.geometry.attributes.position.count)/3*(m.count||1)
    },0)
  }
  assert.ok(count(full)<310000)
  assert.ok(count(shell)<40000)
  assert.ok(full.node.children.length<36)
  shell.dispose()
  full.dispose()
})

import {reunionPath} from '../src/sleeve.js'
test('both sleeve searches and Rupa’s walk back clear the canopy piers and trolley racks',()=>{
  for(const side of [-1,1]){
    for(let i=0;i<=525;i++){
      const x=i*.04
      for(const [u,v] of [[side*x,45.3],reunionPath(side,x)])
        assert.equal(full.blocks.height(u,v,0,.34),0,'Blocked at '+[u,v])
    }
  }
})
