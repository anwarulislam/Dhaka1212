import test from 'node:test'
import assert from 'node:assert/strict'
import {jamRadio} from '../src/jam-radio.js'

function queue(){
  const car=z=>({active:true,pos:{x:0,y:0,z},yaw:0,w:1.8,l:4.4,speed:.2,rig:{visible:true}})
  const body=car(0),a=car(-6),b=car(-12)
  const traffic={drivers:[b,a],lake:[],parked:[]}
  const g={traffic,body,time:0,speed:.4,type:'sedan',keys:new Set()}
  const starts=[]
  const ad={paused:true,currentTime:0,readyState:4,preload:'none',pause(){this.paused=true},
    async play(){this.paused=false;starts.push([g.time,this.currentTime])}}
  const cue=jamRadio(ad)
  cue.reset()
  function run(seconds,enabled=true){
    const end=g.time+seconds
    while(g.time<end){cue.update(g,enabled);g.time+=.25}
    cue.update(g,enabled)
  }
  return {g,traffic,body,a,b,cue,run,ad,starts}
}

test('a real queue must persist, clears immediately at speed, and has a cooldown across jams',()=>{
  const {g,run,starts,ad,b}=queue()
  run(4.5)
  assert.deepEqual(starts,[])
  b.speed=5;run(1)
  b.speed=0;run(5.5)
  assert.deepEqual(starts,[[10.75,0]])
  ad.currentTime=2.4
  g.speed=8;run(0)
  assert.ok(ad.paused)
  assert.equal(ad.currentTime,0)
  g.speed=.5;run(116)
  assert.equal(starts.length,1)
  run(1)
  assert.deepEqual(starts[1],[127.75,0])
  // An unusually long single jam is still one episode.
  ad.pause();run(200)
  assert.equal(starts.length,2)
})

test('two physically linked, slow vehicles must block the driver on the same level',()=>{
  for(const [name,configure] of Object.entries({
    empty:({traffic})=>traffic.drivers=[],
    light:({traffic,a})=>traffic.drivers=[a],
    parked:({traffic,a,b})=>{traffic.drivers=[];traffic.parked=[a,b]},
    inactive:({b})=>b.active=false,
    pickup:({a})=>a.braked=14,
    busStop:({b})=>b.doors=true,
    hidden:({b})=>b.rig.visible=false,
    oncoming:({a})=>a.yaw=Math.PI,
    crossing:({b})=>b.yaw=Math.PI/2,
    beside:({a,b})=>a.pos.x=b.pos.x=2.4,
    abreast:({b})=>{b.pos.z=-6;b.pos.x=1.1},
    behind:({a})=>a.pos.z=5,
    bridge:({b})=>b.pos.y=5,
    longGap:({b})=>b.pos.z=-16,
    receding:({a})=>a.speed=4,
    reverse:({g})=>g.speed=-1,
    cruising:({g})=>g.speed=9,
    idle:({g})=>g.speed=0,
    handbrake:({g})=>{g.speed=0;g.keys.add('Space').add('KeyW')},
    parkedDriver:({traffic,body})=>traffic.parked.push(body),
    foot:({g})=>g.type='foot',
    passenger:({g})=>g.alap={riding:true},
    train:({g})=>g.onTrain=true,
    ferry:({g})=>g.ferry={active:true},
    flight:({g})=>g.flight={active:true}
  })){
    const q=queue()
    configure(q);q.run(180)
    assert.deepEqual(q.starts,[],name)
  }
})

test('slow media cannot queue a play request that starts on an open road',()=>{
  const {run,ad,starts,b}=queue()
  ad.readyState=2
  run(6)
  assert.equal(ad.preload,'auto')
  assert.equal(starts.length,0)
  b.speed=8;ad.readyState=4;run(5)
  assert.equal(starts.length,0)
  b.speed=0;run(6)
  assert.equal(starts.length,1)
})

test('a stationary driver can wait behind a bus and a bike after approaching the queue',()=>{
  const {g,traffic,body,a,b,run,starts,ad}=queue()
  traffic.drivers=[a];traffic.lake=[b];delete b.active
  a.l=9.6;b.l=2.1
  body.yaw=a.yaw=b.yaw=Math.PI/2
  a.pos={x:-8,y:0,z:0};b.pos={x:-15,y:0,z:0}
  g.speed=7;run(1)
  g.speed=0;run(6)
  assert.equal(starts.length,1)
  ad.currentTime=1
  b.pos.x=-35;run(.25)
  assert.ok(ad.paused)
  assert.equal(ad.currentTime,0)
})

test('pausing, dismounting or disabling the radio interrupts a jam spot without stale playback',()=>{
  for(const reason of ['off','foot','reset']){
    const {g,run,starts,ad,cue}=queue()
    g.speed=0;g.keys.add('ArrowUp')
    run(6);assert.equal(starts.length,1)
    ad.currentTime=1.75
    if(reason==='reset')cue.reset()
    else if(reason==='foot'){g.type='foot';run(0)}
    else run(0,false)
    assert.ok(ad.paused)
    assert.equal(ad.currentTime,0)
    g.type='sedan';run(4)
    assert.equal(starts.length,1)
  }
})
