import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {carriageways} from '../src/dhaka-junctions.js'
import {readCity} from '../src/city.js'
import {pedestrianSpace} from '../src/pedestrian-space.js'
import {supports} from '../src/metro-corridor.js'
import {median,rideSurface,storyRideSurface,footpathHeight,ridingWidth} from '../src/ride-footpaths.js'
import {blocks,accessible} from '../src/routes.js'

function street(type='bike',x=0,z=0){
  const city=readCity({bounds:[x-120,z-120,x+120,z+120],nodes:[x,z-70,x,z+70],edges:[0,1,1,0],
    streets:['Test lane'],types:['residential','secondary'],green:[],water:[]})
  city.footpaths=pedestrianSpace(city)
  city.kerbProps=[]
  return {city,traffic:{walkers:[]},body:{type},pos:{x,y:0,z},yaw:0,landmarks:{height:()=>undefined}}
}
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' vs '+b)

for(const [type,r,front,rear] of [['bike',.4,.708,.709],['cycle',.345,.55,.55]]){
  test(type+' rolls over either kerb, rides along it and returns to asphalt',()=>{
    const g=street(type)
    for(const side of [-1,1]){
      const across=(gap,z=0)=>rideSurface(g,side*(5+gap),z,r)
      g.yaw=-side*Math.PI/2
      let h=0
      for(let i=-120;i<=120;i++){
        const support=across(i/100)
        assert.ok(support.height>=h&&support.height<=footpathHeight)
        assert.ok(support.pitch>=0)
        h=support.height
      }
      const up=across(0)
      near(up.height+Math.sin(up.pitch)*front,footpathHeight)
      near(up.height-Math.sin(up.pitch)*rear,0)
      g.yaw=0
      for(let z=-45;z<=45;z++){
        const pose=across(1.7,z)
        assert.equal(pose.height,.128)
        assert.equal(pose.pitch,0)
      }
      assert.ok(across(ridingWidth-r-.01))
      assert.equal(across(ridingWidth-r+.01),undefined)
      g.yaw=side*Math.PI/2
      const down=across(0)
      near(down.height+Math.sin(down.pitch)*front,0)
      near(down.height-Math.sin(down.pitch)*rear,footpathHeight)
      assert.deepEqual(across(-1.3),{height:0,pitch:0})
    }
  })
}

test('a wider two-wheeler path does not widen other vehicles, the road query or a dead end',()=>{
  const g=street()
  assert.equal(g.city.surface(6,0),null)
  assert.equal(rideSurface(g,0,76,.4),undefined)
  for(const [type,r] of [['cng',.685],['rickshaw',.63],['sedan',.92],['ambulance',.98],['bus',1.21],['police',.92]]){
    g.body.type=type
    for(const x of [0,4,5.03-r,5.05-r,5.9,8.1]){
      assert.equal(!!rideSurface(g,x,0,r),!!g.city.surface(x,0,.04-r),type)
    }
  }
})

test('open ground, water and buildings cannot extend the riding strip',()=>{
  const g=street()
  assert.ok(g.city.footpaths.canStand(11,0))
  assert.equal(rideSurface(g,11,0,.4),undefined)
  const remove=g.city.footpaths.register([{x:6,z:0,d:3,w:5,fx:-1,fz:0}],[])
  assert.equal(rideSurface(g,6,0,.4),undefined)
  remove()
  assert.ok(rideSurface(g,6,0,.4))
  g.city.isWater=x=>x>5
  assert.equal(rideSurface(g,6,0,.4),undefined)
  g.city.isWater=()=>true
  assert.equal(g.city.footpaths.canStand(6,0),false)
  assert.equal(rideSurface(g,0,0,.4).height,0) // Existing asphalt bridge
  assert.equal(rideSurface(g,6,0,.4).height,.128)
  assert.equal(rideSurface(g,7.3,0,.4),undefined) // Handlebars clear the rail
  const p=supports[4],metro=street('bike',p.x,p.z)
  assert.equal(rideSurface(metro,p.x+1.5,p.z,.4),undefined)
  assert.ok(rideSurface(metro,p.x+1.85,p.z,.4))
})

test('the front tyre cannot clip through a tree, stall, rack, event or landmark wall',()=>{
  const g=street('cycle')
  const step=()=>rideSurface(g,6,0,.345)
  for(const type of ['pole','tree','palm','bed','cart','tea','spice']){
    g.city.kerbProps=[{x:6,z:-.65,type,dx:0,dz:1}]
    assert.equal(step(),undefined,type)
    assert.ok(rideSurface(g,7.1,0,.345))
  }
  g.city.kerbProps=[]
  for(const id of ['cycles','lane','moholla','outings']){
    g[id]={blocked:(x,z)=>z<-.32}
    assert.equal(step(),undefined,id)
    delete g[id]
  }
  g.landmarks.height=(x,z)=>z<-.32?null:undefined
  assert.equal(step(),undefined)
})

test('a nearby pedestrian prevents advancing into them, while backing out remains possible',()=>{
  const g=street(),ped={position:{x:6,z:0},visible:true}
  g.traffic.walkers.push(ped)
  g.pos={x:6,y:.128,z:.5}
  assert.equal(rideSurface(g,6,.4,.4),undefined)
  assert.ok(rideSurface(g,6,.6,.4))
  ped.visible=false
  assert.ok(rideSurface(g,6,.4,.4))
})

test('named and unnamed divided roads allow the outer pavement but not their median',()=>{
  for(const name of ['Begum Rokeya Sharani','']){
    const city=readCity({bounds:[-120,-120,120,120],nodes:[0,-50,0,50,16,50,16,-50],
      edges:[0,1,2,0,2,3,2,0],streets:[name],types:['','','primary'],green:[],water:[]})
    city.footpaths=pedestrianSpace(city)
    city.kerbProps=[]
    const g={...street(),city}
    for(const x of [-8,24])assert.equal(rideSurface(g,x,0,.4).height,.128)
    for(const x of [6.2,7.1,8,8.9,9.8])assert.equal(rideSurface(g,x,0,.4),undefined)
    for(const x of [5.6,10.4])assert.equal(rideSurface(g,x,0,.4).height,0)
  }
})

test('race limits still use asphalt only, independent of normal riding access',()=>{
  for(const type of ['bike','cycle']){
    const g=street(type)
    assert.ok(rideSurface(g,6,0,.4))
    g.rally={active:true}
    assert.equal(rideSurface(g,6,0,.4),undefined)
    assert.equal(rideSurface(g,0,0,.4).height,0)
  }
})

const storyStreet=()=>({walkers:[],kerbBlocked:()=>false})
for(const [type,r] of [['bike',.4],['cycle',.345]]){
  test('Story '+type+' rides the raised grid in either direction and descends at crossings',()=>{
    const g={body:{type},pos:{x:6,z:30},yaw:-Math.PI/2,closed:[]}
    const world=storyStreet(),at=(x,z)=>storyRideSurface(g,x,z,r,world,[])
    assert.deepEqual(at(6,30),{height:0,pitch:0})
    assert.ok(at(8,30).pitch>0)
    assert.deepEqual(at(9.18,30),{height:.13,pitch:0})
    g.yaw=0
    assert.ok(at(10.17-r,30))
    assert.equal(at(10.19-r,30),undefined)
    assert.deepEqual(at(-9,30),{height:.13,pitch:0})
    assert.ok(at(9,8).pitch<0)
    assert.deepEqual(at(9,6),{height:0,pitch:0})
    assert.deepEqual(at(29,-89),{height:.13,pitch:0})
    assert.equal(at(9,9).height,.13)
  })
}

test('Story leaves bridges, bank roads and other vehicle limits intact',()=>{
  const world=storyStreet(),g={body:{type:'bike'},pos:{x:0,z:0},yaw:0,closed:[]}
  const at=(x,z,r=.4)=>storyRideSurface(g,x,z,r,world,[])
  for(const [x,z] of [[0,215],[9,215],[90,-200],[80,-200],[205,0],[205,9],[175,-70.9],[169,0],[169,168],[33,349]]){
    assert.equal(!!at(x,z),accessible(x,z,8.07-.4),x+','+z)
    if(at(x,z))assert.equal(at(x,z).height,0)
  }
  for(const [type,r] of [['rickshaw',.63],['sedan',.92],['cng',.685]]){
    g.body.type=type
    for(const x of [4,7.26,7.62,8.5,9.5])assert.equal(!!at(x,30,r),accessible(x,30,8.07-r))
  }
})

test('Story paving cannot bypass closures, furniture, walkers or mission characters',()=>{
  const world=storyStreet(),g={body:{type:'bike'},pos:{x:9,z:24},yaw:0,closed:blocks}
  const guests=[],at=(x,z)=>storyRideSurface(g,x,z,.4,world,guests)
  for(const side of [-1,1]){
    assert.equal(at(-40,side*9),undefined)
    assert.equal(at(80+side*9,39),undefined)
  }
  g.closed=[]
  assert.equal(at(-40,9).height,.13)
  assert.equal(at(89,39).height,.13)
  world.kerbBlocked=(x,z)=>Math.abs(x-9)<.25&&Math.abs(z-23.29)<.2
  assert.equal(at(9,24),undefined) // front wheel
  world.kerbBlocked=()=>false
  for(const group of [guests,world.walkers]){
    group.push({visible:true,position:{x:9,z:23.5}})
    assert.equal(at(9,23.95),undefined)
    assert.equal(at(9,24.05).height,.13)
    group.pop()
  }
})

test('a single street that is one-way on the map can be left over both kerbs',()=>{
  const city=readCity(JSON.parse(readFileSync('public/dhaka/streets.json')))
  city.footpaths=pedestrianSpace(city);city.kerbProps=[]
  // The western piece of this road stands alone, the eastern one runs beside another.
  const edge=city.nearby(-1505,119,20).find(e=>e.name==='Khamar Bari Road'),dx=edge.dx/edge.length,dz=edge.dz/edge.length,u=edge.width/2+1.2
  assert.notEqual(carriageways(city)(edge),0)
  for(const side of [-1,1])for(const t of [.1,.3,.5,.7,.9]){
    const x=edge.start.x+edge.dx*t,z=edge.start.z+edge.dz*t
    assert.equal(median(city,{edge,x,z,t},x+dz*u*side,z-dx*u*side),false,'side '+side)
  }
})
