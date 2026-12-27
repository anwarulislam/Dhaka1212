import test from 'node:test'
import assert from 'node:assert/strict'
import {compileSite} from '../src/landmark-kit.js'
import {legacyTerminals} from '../src/airport-legacy.js'
import * as plan from '../src/arrivals-plan.js'
import {allSigns} from '../src/arrivals-signs.js'

const site=compileSite({id:'airport',w:250,d:116,x:0,z:0,build:legacyTerminals},false),{blocks,people}=site
const free=(u,v,r)=>Math.abs(u)>124.9||v>58||blocks.height(u,v,0,r)===0
// Points of a way, a hand's breadth apart, at which somebody of this size
// would touch something.
function touched(c,way,r){
  const bad=[]
  for(let i=1;i<way.length;i++){
    const [a,b]=way[i-1],[x,z]=way[i],n=Math.ceil(Math.hypot(x-a,z-b)*8)
    for(let k=0;k<=n;k++){const u=c.u+a+(x-a)*k/n,v=b+(z-b)*k/n;if(!free(u,v,r))bad.push([u,v].map(p=>p.toFixed(1)).join('/'))}
  }
  return bad
}
const clear=(name,c,way,r=.4)=>assert.deepEqual(touched(c,way,r),[],name)

test('A way through a column, a rail or a counter is noticed',()=>{
  const [c]=plan.canopies
  for(const way of [[[4.5,22],[4.5,26]],[[7,17],[7,20]],[[c.taxi.x,18],[c.taxi.x,15.5]],[[-3.4,3],[-3.4,0]],[[18.98,23],[18.98,25.5]]])assert.ok(touched(c,way,.3).length,JSON.stringify(way))
})
for(const c of plan.canopies){
  test('Canopy '+c.id+': everybody finds a clear way from the customs hall to the door of a car',()=>{
    for(const lane of [-1,0,1]){
      clear('out',c,plan.wayOut(c,lane),.44)
      clear('bus',c,plan.toBus(c,lane));clear('taxi',c,plan.toTaxi(c,lane))
      for(const q of [-1,1])clear('end',c,plan.toEnd(c,q,lane))
      for(const k of c.spots.keys())clear('spot '+k,c,plan.toSpot(c,k,lane))
    }
    for(const [k,s] of c.spots.entries()){
      const q=Math.sign(s.x),from=[s.x-q*1.4,s.z+.62]
      for(const b of c.bays)clear('spot '+k+' to bay '+b.no,c,plan.toBay(c,from,b,q))
      clear('spot '+k+' to the car park',c,plan.toPark(c,q,0,from))
    }
    for(const lane of [-1,0,1])clear('straight to the car park',c,plan.toPark(c,1,lane))
    for(const [x] of c.busQueue)clear('without a bus',c,plan.pastShelter(x))
    const {x,z}=c.queue[0]
    for(const b of c.bays){
      for(let n=0;n<3;n++)clear('trolley back from bay '+b.no,c,plan.trolleyUp(c,b,n),.3)
      // From there the trolley boy takes it to the row between two bars, which
      // may be nearly full.
      for(let n=0;n<3;n++)for(const end of [16.6,17.7,19.1]){
        const way=plan.toRow([plan.trolleyUp(c,b,n).at(-1)[0],plan.parked-.85],end)
        clear('to the row from bay '+b.no,c,way.slice(0,-1));clear('into the row',c,way.slice(-2),.3)
      }
      if(b.use==='taxi')clear('counter to bay '+b.no,c,plan.toBay(c,[x,z+.85],b,c.out))
    }
  })
  test('Canopy '+c.id+': relatives reach the rail and stand on free ground',()=>{
    for(let k=0;k<3;k++)for(const s of [...c.stands,...c.boards,...c.early])clear('way '+k+' to '+s.x,c,plan.enter(c,k,[s.x,s.z]),.28)
    const places={stand:c.stands,squeeze:c.squeeze,board:c.boards,early:c.early,queue:c.queue,marshal:c.marshal.map(([x,z])=>({x,z})),guard:[{x:c.guard[0],z:c.guard[1]}],bus:c.busQueue.map(([x,z])=>({x,z}))}
    for(const [name,list] of Object.entries(places))for(const {x,z} of list)assert.ok(free(c.u+x,z,.27),name+' '+x+' '+z)
    for(const {x,z} of c.spots)assert.ok(free(c.u+x,z,1.2),'room for a family at '+x)
    // The rail is where the relatives lean, and it cannot be walked through.
    for(const s of c.stands)assert.ok(!free(c.u+s.x,plan.rail.z,.05))
  })
  test('Canopy '+c.id+': waiting families, passage and corridor do not share ground',()=>{
    const backs=Math.max(...c.stands.map(s=>s.z))+.3,meet=c.spots[0].z,room=1
    assert.ok(meet-room>backs)
    assert.ok(plan.passage-.36>meet+.62+.3)
    // The way to the outer places leads round the inner ones.
    for(const k of [2,3])for(const lane of [-1,0,1]){
      const inner=c.spots[k-2],way=plan.toSpot(c,k,lane)
      for(let i=1;i<way.length;i++)for(let t=0;t<=1;t+=.05){
        const x=way[i-1][0]+(way[i][0]-way[i-1][0])*t,z=way[i-1][1]+(way[i][1]-way[i-1][1])*t
        assert.ok(Math.abs(x-inner.x)>1.4||z-.33>inner.z+.62+.33,x.toFixed(1)+' '+z.toFixed(1))
      }
    }
  })
}
test('Cars have the lane, every bay and both slip roads to themselves',()=>{
  const world={u:0}
  clear('lane',world,plan.carWay,1.05)
  for(const b of plan.bays)for(const x of [-2.2,-1,0,1,2.2])assert.ok(free(b.u+plan.ahead+x,plan.bayZ,.95),'bay '+b.no)
  // No bay lies on a crossing and none on the place of another one.
  for(const b of plan.bays){
    for(const c of plan.crossings)assert.ok(Math.abs(b.u-c.u)>c.half+plan.bayLength/2-.1,'bay '+b.no)
    for(const o of plan.bays)if(o!==b)assert.ok(Math.abs(o.u-b.u)>=plan.bayLength-.01)
  }
  assert.deepEqual(plan.bays.map(b=>b.no),[...Array(16)].map((_,i)=>i+1))
})
test('Standing residents of the terminal leave the canopies to the arrivals',()=>{
  for(const c of plan.canopies)for(const p of people)if(p.y<1)assert.ok(Math.abs(p.x-c.u)>25||p.z<-2||p.z>26,[p.x,p.z].join(' '))
})
test('Signs hang clear of heads and point to the right side',()=>{
  const signs=allSigns()
  assert.ok(signs.length>60)
  for(const s of signs){
    assert.ok(s.flat||s.y>=1.95||!free(s.cx,s.cz,.1)||s.z<2.2||s.z>40||s.y+s.h<1.1,JSON.stringify(s.parts.map(p=>p.bn||p.no)))
    // Arrows: whoever reads the sign looks along -yaw, their left is to one side.
    for(const p of s.parts){
      const c=plan.canopies.find(c=>Math.abs(c.u-s.cx)<14)
      const no=/(\d+)–(\d+)$/.exec(p.en||'')
      if(!c||!no||p.go!=='left'&&p.go!=='right')continue
      const from=Math.min(+no[1],+no[2]),target=plan.bay(from).u-s.cx,left=Math.cos(s.yaw)>0?-1:1
      assert.equal(Math.sign(target),p.go==='left'?left:-left,p.en)
    }
  }
})
