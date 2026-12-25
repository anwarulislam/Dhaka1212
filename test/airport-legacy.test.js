import {test} from 'node:test'
import assert from 'node:assert/strict'
import {compileSite} from '../src/landmark-kit.js'
import {parkingGardens} from '../src/airport-legacy-gardens.js'
import {drives} from '../src/gateway-paths.js'
import {legacyTerminals,airportMosque} from '../src/airport-legacy.js'

const terminal={id:'airport',w:250,d:116,x:0,z:0,build:legacyTerminals}
const mosque={id:'airport-mosque',w:46,d:44,x:0,z:0,build:airportMosque}
const concourse=compileSite(terminal,false),hall=compileSite(mosque,false)

function journey(plan,expected,...waypoints){
  let y=0
  for(const path of [waypoints,waypoints.slice().reverse()]){
    for(let i=1;i<path.length;i++){
      const [x,z]=path[i-1],[x1,z1]=path[i]
      const steps=Math.max(1,Math.ceil(Math.hypot(x1-x,z1-z)*13))
      for(let j=0;j<=steps;j++){
        const px=x+(x1-x)*j/steps,pz=z+(z1-z)*j/steps
        const next=plan.blocks.height(px,pz,y,.31)
        assert.notEqual(next,null,'blocked at '+[px,y,pz].join(', '))
        assert.ok(Math.abs(next-y)<.12,'unsafe step at '+[px,y,pz].join(', '))
        y=next
      }
    }
    assert.ok(Math.abs(y-(path===waypoints?expected:0))<1e-5,'wrong floor '+y)
  }
}

test('Existing domestic ticket walk remains clear on the ground floor',()=>{
  journey(concourse,0,[0,49],[0,-10.5])
  assert.equal(concourse.blocks.height(3,36),0)
  assert.equal(concourse.blocks.height(0,-12),null)
  assert.ok(concourse.signs.some(p=>p.label.includes('DOMESTIC FLIGHTS')))
})

for(const [t,s] of [[1,-1],[2,1]])test('T'+t+' canopy and departure gallery connect via a two-way staircase',()=>{
  const door=s*54,stairs=s*32
  const arrival=[[door,49],[door,19],[door,14.14]]
  journey(concourse,0,...arrival,[door,-18.5])
  journey(concourse,5,...arrival,[stairs,14.14],[stairs,-2.52],[door,-2.52],[door,1],[door,18.25])
  assert.equal(concourse.blocks.height(door,-20),null)
  assert.equal(concourse.blocks.height(door,-20,5),null)
  assert.equal(concourse.blocks.height(door,26,5),null)
  assert.equal(concourse.blocks.height(door,-39),null)
  assert.equal(concourse.blocks.height(stairs,4.5,2.43),2.5)
  assert.ok(concourse.signs.some(p=>p.label==='TERMINAL-'+t&&p.x===door))
  assert.ok(concourse.signs.some(p=>p.label.includes('CANOPY '+t)&&p.x===door))
})

test('Mosque entrance and stair are walkable, with a protected upper gallery and open central well',()=>{
  journey(hall,0,[0,20],[0,-8],[0,-14])
  journey(hall,4.154,[0,20],[0,4.7],[-11.64,4.7],[-11.64,-11.7],[0,-11.7])
  assert.equal(hall.blocks.height(3,13),0)
  assert.equal(hall.blocks.height(0,-4,4.154),null)
  assert.equal(hall.blocks.height(0,-10.45,4.154),null)
  assert.equal(hall.blocks.height(0,-10.45,0),0)
})

for(const [site,plan,limit] of [[terminal,concourse,130000],[mosque,hall,60000]]){
  test(site.id+' staff, travellers and visitors stand on accessible authored floors',()=>{
    for(const {x,z,y} of plan.people)assert.equal(plan.blocks.height(x,z,y),y,'collision at '+[x,y,z].join(', '))
  })
  test(site.id+' geometry has finite transforms and a reduced distant shell',()=>{
    const count=mode=>{
      const asset=compileSite(site,mode)
      const list=asset.node.children
      let triangles=0
      try{
        for(const m of list){
          const g=m.geometry
          assert.ok(g.attributes.position.array.every(Number.isFinite))
          if(m.instanceMatrix)assert.ok(m.instanceMatrix.array.every(Number.isFinite))
          triangles+=(g.index||g.attributes.position).count/3*(m.count||1)
        }
        assert.ok(list.length<18,'unexpected number of render batches '+list.length)
        return triangles
      }finally{asset.dispose()}
    }
    const near=count('asset'),far=count('shell')
    assert.ok(near<limit,near+' triangles')
    assert.ok(far<near*.5,far+' distant triangles vs '+near+' nearby')
  })
}

test('Parking shade, parked cars and trees clear the shuttle lanes and terminal crossings',()=>{
  const {blocks}=compileSite({build:parkingGardens},false)
  for(const line of drives)for(const p of line)assert.equal(blocks.height(p.x,p.z,0,8.9),0)
  const c=Math.cos(2.22),s=Math.sin(2.22)
  for(const x of [-54,0,54])for(let z=49;z<275;z+=.5){
    assert.equal(blocks.height(512+c*x+s*z,-9760-s*x+c*z,0,2.9),0)
  }
})
