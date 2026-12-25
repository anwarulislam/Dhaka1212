import assert from 'node:assert/strict'
import {test} from 'node:test'
import {readFileSync} from 'node:fs'
import {places,readCity} from '../src/city.js'
import {cycleDocks,dockPoint,cycleRental,avoidRack} from '../src/cycle-rental.js'
import {shopSites} from '../src/shop-stock.js'
import {qrMatrix,readQr} from '../src/qr-scan.js'

const city=readCity(JSON.parse(readFileSync('public/dhaka/streets.json')))
const shops=shopSites(city)
function fresh(){
  const docks=cycleDocks(city,shops)
  const garage={owned:true,type:'sedan',pos:{x:0,z:0},w:2,l:4,yaw:0}
  const g={city,type:'foot',cash:100,speed:0,pos:docks[0].target,
    payments:[],released:[],scanner:{open(opts){this.last=opts}},alert(text){this.notice=text},
    traffic:{parked:[garage],drivers:[]},saveWallet(){this.payments.push(this.cash)},
    mountVehicle(car){this.body=car;this.type=car.type;this.pos=car.pos},
    toFoot(){this.traffic.parked.push(this.body);this.lastRide=this.body;this.type='foot';this.body=null}}
  const rentals=cycleRental(g,docks,(bike,p)=>({type:'cycle',pos:p,obj:{userData:{}},bike}),car=>g.released.push(car))
  const unlock=()=>{
    assert.ok(rentals.interact())
    const scan=g.scanner.last
    scan.onScan(scan.payload)
    return scan
  }
  return {g,rentals,docks,garage,unlock}
}
test('one accessible rack in each mapped district, real QR IDs and no blocked shop entrances',()=>{
  const {rentals,docks}=fresh()
  assert.equal(docks.length,places.length)
  const ids=new Set()
  for(const d of docks){
    const p=d.target
    assert.equal(p.dock,d.id)
    assert.equal(rentals.nearest(p),d)
    assert.ok(Math.hypot(d.x-p.x+2.7*Math.sin(p.yaw),d.z-p.z+2.7*Math.cos(p.yaw))<.001)
    assert.ok(city.surface(p.x,p.z,-.44),d.name)
    assert.ok(!city.surface(d.x,d.z,.42)&&!city.isWater(d.x,d.z),d.name)
    assert.equal(rentals.blocked(d.x,d.z),true)
    assert.equal(rentals.blocked(p.x,p.z),false)
    assert.equal(shops.some(s=>Math.hypot(d.x-s.door.x,d.z-s.door.z)<3.7),false,d.name)
    for(const b of d.bikes){
      assert.ok(!ids.has(b.payload))
      assert.match(b.payload,/^dhaka1212:cycle\/[0-9]{2}[ABC]$/)
      ids.add(b.payload)
    }
  }
  const first=docks[0].bikes[1].payload,qr=qrMatrix(first),size=(qr.length+8)*5
  const pixels=new Uint8ClampedArray(size*size*4).fill(255)
  qr.forEach((line,y)=>line.forEach((dark,x)=>{
    if(!dark)return
    for(let i=0;i<5;i++)for(let j=0;j<5;j++){
      const k=4*((20+y*5+j)*size+(20+x*5+i))
      pixels[k]=pixels[k+1]=pixels[k+2]=0
    }
  }))
  const image={width:size,height:size,data:pixels}
  assert.ok(readQr(image,first))
  assert.ok(!readQr(image,docks[2].bikes[1].payload))
})
test('pedestrian detours stay outside the rack and ease onto original routes',()=>{
  const {rentals,docks}=fresh()
  for(const d of docks){
    for(const v of [-.3,-.55,-.74]){
      let prev
      for(let i=-40;i<=40;i++){
        const p=dockPoint(d,i/10,v),raw={...p}
        avoidRack(d,p,{half:0})
        assert.ok(!rentals.blocked(p.x,p.z))
        if(prev)assert.ok(Math.hypot(p.x-prev.x,p.z-prev.z)<.2)
        if(Math.abs(i)===40)assert.ok(Math.hypot(p.x-raw.x,p.z-raw.z)<1e-6)
        prev=p
      }
    }
    const q=dockPoint(d,.56,.21)
    avoidRack(d,q,{half:1,dx:d.sin,dz:d.cos})
    assert.ok(!rentals.blocked(q.x,q.z))
  }
})
test('only nearby matching scans can debit the wallet, once per request',()=>{
  const {g,rentals,docks}=fresh()
  assert.match(rentals.prompt()[1],/01B/)
  rentals.interact()
  const a=g.scanner.last
  a.onScan('other')
  assert.equal(g.cash,100)
  g.pos=docks[2].target
  a.onScan(a.payload)
  assert.equal(g.type,'foot')
  rentals.interact()
  const b=g.scanner.last
  g.cash=19
  b.onScan(b.payload)
  assert.equal(g.cash,19)
  assert.equal(rentals.rental,null)
  g.cash=30
  rentals.interact()
  const c=g.scanner.last
  rentals.reset()
  c.onScan(c.payload)
  assert.deepEqual(g.payments,[])
  g.pos=dockPoint(docks[2],-.94,1.42)
  assert.match(rentals.prompt()[1],/03A/)
  rentals.interact()
  const current=g.scanner.last
  current.onScan(current.payload)
  current.onScan(current.payload)
  assert.equal(rentals.rental,g.body)
  assert.equal(g.body.bike.number,'03A')
  assert.equal(docks[2].bikes[0],null)
  assert.deepEqual(g.payments,[10])
})
test('one-way ride returns the same physical bike, once, with a refund and preserves the garage',()=>{
  const {g,garage,rentals,docks,unlock}=fresh()
  const before=docks[0].bikes[1]
  const scan=unlock()
  const bike=g.body
  assert.equal(bike.bike,before)
  assert.ok(city.surface(bike.pos.x,bike.pos.z,-.36))
  assert.equal(g.cash,80)
  g.speed=2
  assert.equal(rentals.prompt()[0],'Space')
  rentals.interact()
  assert.equal(rentals.rental,bike)
  g.speed=0;g.pos=bike.pos=docks[4].target
  assert.match(rentals.prompt()[1],/Return/)
  rentals.interact()
  scan.onScan(scan.payload)
  assert.equal(rentals.rental,null)
  assert.equal(g.type,'foot')
  assert.equal(g.lastRide,null)
  assert.equal(docks[4].bikes[1],before)
  assert.equal(docks[0].bikes[1].number,'05B')
  assert.deepEqual(g.traffic.parked,[garage])
  assert.deepEqual(g.released,[bike])
  assert.deepEqual(g.payments,[80,90])
  assert.equal(g.cash,90)
})
test('stepping off elsewhere never issues a second cycle, a pin leads back to the first',()=>{
  const {g,rentals,docks,unlock,garage}=fresh()
  unlock()
  const bike=g.body
  g.toFoot();g.pos=docks[3].target
  assert.match(rentals.prompt()[1],/Locate/)
  rentals.interact()
  assert.equal(g.waypoint.cycle,bike.bike.number)
  assert.equal(g.waypoint.x,bike.pos.x)
  assert.equal(g.cash,80)
  g.pos=docks[0].target
  rentals.interact()
  assert.deepEqual(g.traffic.parked,[garage])
  assert.equal(g.waypoint,null)
  assert.deepEqual(g.payments,[80,90])
})
test('an occupied road, incompatible activity or another vehicle prevents a new rental',()=>{
  const {g,rentals,docks,unlock}=fresh()
  const d=docks[0]
  for(const [k,v] of [['type','sedan'],['knockedOut',true],['heat',1],['flight',{active:true}],['shops',{inside:true}],['delivery',{}]]){
    const prior=g[k];g[k]=v
    assert.equal(rentals.prompt(),undefined)
    assert.equal(rentals.interact(),false)
    g[k]=prior
  }
  g.traffic.parked.push({pos:d.target,yaw:d.yaw,l:12,w:11})
  unlock()
  assert.match(g.notice,/busy/)
  assert.equal(g.type,'foot')
  assert.equal(g.cash,100)
  assert.ok(d.bikes.every(Boolean))
})
