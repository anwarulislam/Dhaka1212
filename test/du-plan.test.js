import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {readCity} from '../src/city.js'
import {sitesFor} from '../src/landmarks.js'
import {compileSite} from '../src/landmark-kit.js'
import {boards,cart,gate,hall,horn,kerb,lanes,mics,rowNames,rowZ,seatById,seating,seats,speakers,stage,toHall,toPlot,tong,vault,walker} from '../src/du-plan.js'

const city=readCity(JSON.parse(readFileSync('public/dhaka/streets.json')))
const site=sitesFor(city).find(s=>s.id==='tsc')
const {blocks}=compileSite(site,false)

// Walk from the gate in quarter-metre steps and keep every height underfoot,
// so a way below a floor cannot hide under the floor itself.
const step=.25,key=(i,j)=>i*4096+j
const reached=new Map(),depths=[]
{
  const queue=[[0,Math.round(gate.v/step),0]]
  reached.set(key(queue[0][0],queue[0][1]),0)
  const levels=new Map([[key(queue[0][0],queue[0][1]),[0]]])
  while(queue.length){
    const [i,j,y]=queue.pop()
    for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){
      const a=i+di,b=j+dj,k=key(a,b)
      if(Math.abs(a*step)>47||b*step< -52||b*step>36)continue
      const h=blocks.height(a*step,b*step,y),known=levels.get(k)||[]
      if(h===null||known.some(o=>Math.abs(o-h)<.05))continue
      known.push(h);levels.set(k,known);depths.push([a*step,b*step,h])
      reached.set(k,Math.max(h,reached.get(k)??-9));queue.push([a,b,h])
    }
  }
}
const standing=(x,z)=>{
  const [u,v]=toPlot(x,z)
  let best
  for(const i of [Math.floor(u/step),Math.ceil(u/step)])for(const j of [Math.floor(v/step),Math.ceil(v/step)]){
    const h=reached.get(key(i,j))
    if(h!==undefined)best=Math.max(best??-1,h)
  }
  return best
}

test('the hall frame turns into the plot and back',()=>{
  for(const [x,z] of [[0,0],[-7.4,8.6],[9.8,-17]]){
    const [a,b]=toHall(...toPlot(x,z))
    assert.ok(Math.hypot(a-x,b-z)<1e-9)
  }
  // The doors face the lawn and the stage is at the far, western end.
  assert.ok(toPlot(0,hall.gable)[0]<toPlot(0,hall.stage.back)[0])
})

test('every seat has its own number, place and standing room',()=>{
  assert.equal(seats.length,384)
  assert.equal(seatById.size,seats.length)
  assert.equal(rowNames.length,seating.rows)
  assert.equal(new Set(seats.map(s=>s.label)).size,seats.length)
  for(const s of seats){
    assert.ok(Math.abs(s.x)>seating.aisle&&Math.abs(s.x)<seating.aisle+seating.side*seating.gap)
    // The gap in front of the seat is on the walk in from the street.
    const y=standing(s.x,s.z-seating.pitch/2+.06)
    assert.ok(y!==undefined,'No way to '+s.label)
    assert.ok(Math.abs(y-s.y)<.05,s.label+' stands at '+y)
    assert.ok(standing(...s.aisle)!==undefined,'No aisle for '+s.label)
  }
})

test('aisles, row gaps and doors leave room for a visitor',()=>{
  assert.ok(lanes.middle>=1.8&&lanes.side>=1.8&&lanes.front>=2)
  assert.ok(lanes.row>=2*walker+.12,'A row gap of '+lanes.row)
  for(const d of [...hall.doors.street,...hall.doors.inner])assert.ok(d.w>=1.5)
  assert.ok(hall.doors.height>=2.1)
  // Heads stay below the vault wherever somebody can walk.
  for(const x of [hall.clear,hall.wings.x+hall.wings.w/2,hall.doors.inner[2].x+hall.doors.inner[2].w/2])assert.ok(vault(x)>=2.1,'Low vault at '+x)
  assert.ok(vault(hall.doors.inner[2].x+hall.doors.inner[2].w/2)>=hall.doors.innerHeight)
  for(const [u,v,h] of depths){
    const [x,z]=toHall(u,v)
    if(Math.abs(x)<hall.radius&&Math.abs(z)<hall.length/2)assert.ok(vault(x)-h>1.78,`A head goes through the vault at ${x},${z}`)
  }
})

test('nobody gets under a floor or into the steps of the stage',()=>{
  const {front,height}=hall.stage,{x:wing,w,run}=hall.wings
  for(const [u,v,h] of depths){
    const [x,z]=toHall(u,v)
    if(Math.abs(x)>hall.clear||z>hall.gable||z< -hall.gable)continue
    const side=Math.abs(Math.abs(x)-wing)<w/2
    const floor=z<front?height:side&&z<front+run?height*(1-(z-front)/run):0
    assert.ok(h>floor-.13,`${x},${z} is ${floor-h} below the floor`)
  }
})

test('the foyer, every aisle, the stage and both wings connect to the street',()=>{
  for(const [x,z,y] of [[0,16.4,0],[-6.8,17.2,0],[6.8,17.2,0],[0,11.5,0],[-8.9,11.5,0],[8.9,11.5,0],
    [0,1,0],[-8.9,1,0],[8.9,1,0],[0,-8.2,0],[-8.55,-12,1],[8.55,-12,1],[0,-11.9,1],[0,-15.6,1]]){
    const h=standing(x,z)
    assert.ok(h!==undefined,`Cannot reach ${x},${z}`)
    assert.ok(Math.abs(h-y)<.16,`${x},${z} is at ${h}, not ${y}`)
  }
})

test('nobody walks through the walls or off the stage',()=>{
  const at=(x,z,prev)=>blocks.height(...toPlot(x,z),prev)
  assert.equal(at(0,-9.2,1),null,'The stage front is a drop')
  assert.equal(at(4,hall.gable,0),null,'The glazing is closed between the doors')
  assert.equal(at(4,hall.inner,0),null);assert.equal(at(hall.wall+.3,0,.4),null)
  assert.equal(at(0,hall.stage.back-.1,1),null)
  assert.equal(at(-4.3,rowZ(5)+.08,0),null,'A row is solid')
  assert.equal(at(0,stage.backdrop.z,1),null,'The backdrop is a wall')
  assert.ok(!reached.has(key(Math.round(30/step),Math.round(-20.5/step)))||blocks.height(30,-20.5,0)===0)
})

test('microphones, loudspeakers and people on stage are where the sound needs them',()=>{
  for(const s of speakers){
    assert.ok(s.y>2.5&&s.y<vault(s.x)-.8,'A loudspeaker under the vault')
    assert.ok(s.z>hall.stage.front,'In front of the stage wall')
    const [u,v]=toPlot(s.x,s.z);assert.ok(Math.abs(u-s.u)+Math.abs(v-s.v)<1e-9)
  }
  for(const m of [mics.lectern,mics.stand])assert.ok(m.y>hall.stage.height+1&&m.y<hall.stage.height+1.7)
  assert.ok(Math.hypot(mics.lectern.x-stage.lectern.x,mics.lectern.z-stage.lectern.z)<.3)
  // A seated head in the last row still sees the face of a standing speaker.
  const last=seats.at(-1),eye=last.y+1.18,face=hall.stage.height+1.5
  for(const s of seats.filter(s=>s.n===last.n&&s.row<last.row)){
    const t=(last.z-s.z)/(last.z-stage.stand.z)
    assert.ok(eye+(face-eye)*t>s.y+1.18,'Row '+s.row+' hides the speaker')
  }
  assert.ok(horn.v>5.9&&horn.y>3.5)
})

test('the board and the food leave the gate, the kerb and both fairs clear',()=>{
  const fairs=[[10,26],[-9,26],[-17,23],[9,24],[-8,26],[18,27]]
  const things=[...boards.filter(b=>!b.hall).map(b=>[b.u,b.v,1.3]),[cart.u,cart.v,1],[tong.u,tong.v,1.2],
    ...cart.stools.map(p=>[...p,.3]),...tong.stools.map(p=>[...p,.3]),...cart.queue.map(p=>[...p,.3])]
  for(const [u,v,r] of things){
    assert.ok(Math.abs(u)-r>gate.half-.2,`${u},${v} narrows the gate`)
    assert.ok(v+r<kerb-1.2,`${u},${v} is on the road`)
    for(const f of fairs)assert.ok(Math.hypot(u-f[0],v-f[1])>r+1.7,`${u},${v} meets a fair at ${f}`)
    assert.notEqual(blocks.height(u,v,0),null,`${u},${v} is inside something`)
    const w=site.world([u,v])
    assert.ok(!city.surface(w.x,w.z,-.1),`${u},${v} is on a carriageway`)
  }
})
