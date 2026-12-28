import test from 'node:test'
import assert from 'node:assert/strict'
import {createFlow,createParked,createWay,parkedAt,walk} from '../src/street-flow.js'

const {abs,hypot,PI}=Math
const person=()=>({x:0,z:0,yaw:0,rest:'idle'})
const run=(flow,seconds,each,player)=>{for(let i=0;i<seconds*60;i++){flow.update(1/60,typeof player==='function'?player(i/60):player);each?.(i)}}

test('a way knows its places, its width and which side is right',()=>{
  const way=createWay([[0,0],[0,-10],[10,-10]],[1,1,2])
  assert.equal(way.length,20)
  const a=way.at(4,1)                                    // north, one metre to the right is east
  assert.ok(abs(a.x-1)<.25&&abs(a.z+4)<1e-9&&abs(a.yaw)<1e-9)
  assert.ok(abs(way.at(19,0).yaw+PI/2)<1e-9,'east is -90 degrees')
  assert.ok(abs(way.half(15)-1.5)<1e-9)
  const n=way.near(5,-9)
  assert.ok(abs(n.s-15)<1e-9&&abs(n.o-1)<1e-9&&abs(n.d-1)<1e-9)
  // Whoever walks beside the middle line goes round the corner without a jump.
  let last=way.at(8,.8,{})
  for(let s=8;s<12;s+=.02){const p=way.at(s,.8,{});assert.ok(hypot(p.x-last.x,p.z-last.z)<.05);last=p}
})

test('forty people in a lane of 2.6 m pass each other and all get on',()=>{
  const way=createWay([[0,0],[0,-22],[7,-31],[7,-48]],1.3),flow=createFlow(way)
  const all=Array.from({length:40},(_,i)=>flow.add(person(),{s:1.15*i+.6,dir:i%2?1:-1,speed:.85+.6*((i*7)%10)/10}))
  const far=all.map(()=>0),last=all.map(m=>[m.p.x,m.p.z]);let worst=0,stuck=0
  run(flow,150,i=>{
    for(const [k,m] of all.entries()){
      const d=hypot(m.p.x-last[k][0],m.p.z-last[k][1])
      assert.ok(d<.09,'a jump of '+d);far[k]+=d;last[k]=[m.p.x,m.p.z]
      assert.ok(abs(m.o)<=1.3-m.wide+1e-6);stuck=Math.max(stuck,m.dead)
    }
    if(i>120&&i%6===0)for(let a=0;a<40;a++)for(let b=a+1;b<40;b++)worst=Math.max(worst,.54-hypot(all[a].p.x-all[b].p.x,all[a].p.z-all[b].p.z))
  })
  assert.ok(Math.min(...far)>65,'the slowest went '+Math.min(...far)+' m')
  assert.ok(stuck<6,'somebody stood for '+stuck+' s')
  assert.ok(worst<.2,'two bodies overlap by '+worst)
})

test('people go round the player, whether they stand, walk or block the middle',()=>{
  const way=createWay([[0,0],[0,-40]],1.5),flow=createFlow(way,{seed:3})
  const all=Array.from({length:16},(_,i)=>flow.add(person(),{s:2.4*i,dir:i%2?1:-1}))
  let near=9
  run(flow,60,i=>{if(i>90)for(const m of all)near=Math.min(near,hypot(m.p.x,m.p.z+20))},[0,-20])
  assert.ok(near>.42,'somebody came within '+near)
  near=9
  run(flow,25,()=>{},t=>[.3,-2-1.4*t])
  const far=all.map(m=>m.s);run(flow,8,null,[.3,-38]);assert.ok(all.filter((m,i)=>abs(m.s-far[i])>3).length>12)
})

test('a handcart takes its crew along, holds its lane and is in the way',()=>{
  const way=createWay([[0,0],[0,-40]],1.4),flow=createFlow(way)
  const cart=person(),push=person(),m=flow.add(cart,{s:2,speed:.7,wide:.5,long:1.1,solid:true,keep:-.8,crew:[{p:push,ahead:-1.5}]})
  const others=Array.from({length:12},(_,i)=>flow.add(person(),{s:5+2.6*i,dir:-1}))
  let worst=0
  run(flow,30,i=>{if(i>30)for(const q of others){const ds=abs(q.s-m.s),over=Math.min(1.1+q.long-ds,.5+q.wide-abs(q.o-m.o));worst=Math.max(worst,over)}})
  assert.ok(m.s>19,'the cart came '+m.s+' m');assert.ok(worst<.12,'somebody stood '+worst+' m inside the cart')
  assert.ok(abs(hypot(push.x-cart.x,push.z-cart.z)-1.5)<1e-6&&push.z>cart.z)
  assert.ok(flow.blocks(cart.x,cart.z)&&flow.blocks(cart.x,cart.z-1.2)&&!flow.blocks(cart.x+1.2,cart.z))
})

test('passers-by stop at a shop one at a time and then walk on',()=>{
  const stop={s:12,o:1.7,yaw:-PI/2,rest:'talk',time:[3,5],odds:1},way=createWay([[0,0],[0,-24]],1.1)
  const flow=createFlow(way,{stops:[stop]}),all=Array.from({length:6},(_,i)=>flow.add(person(),{s:i*3}))
  let visits=0,by=null
  run(flow,60,()=>{
    if(stop.by&&stop.by!==by&&stop.by.wait>0){by=stop.by;visits++;assert.equal(by.p.rest,'talk');assert.ok(hypot(by.p.x-1.7,by.p.z+12)<.06)}
    assert.ok(all.filter(m=>m.stop&&m.wait>0).length<=1)
  })
  assert.ok(visits>4);assert.ok(all.filter(m=>m.p.rest==='talk').length<=1)
  stop.shut=true;run(flow,12);assert.equal(stop.by,null)
})

test('the end of a way turns people round, sends them on or lets them go',()=>{
  const way=createWay([[0,0],[0,-10]],1),flow=createFlow(way);let handed=0
  const back=flow.add(person(),{s:8}),loop=flow.add(person(),{s:9,end:'loop',keep:.6}),gone=flow.add(person(),{s:5,end(){handed++}})
  run(flow,8)
  assert.equal(back.dir,-1);assert.equal(loop.dir,1);assert.ok(loop.s<9);assert.equal(handed,1);assert.ok(!flow.list.includes(gone))
  const ring=createWay([[0,0],[0,-10],[10,-10],[10,0]],1,{closed:true}),round=createFlow(ring),p=person(),m=round.add(p,{s:38,speed:1.4})
  assert.equal(ring.length,40)
  let x=p.x,z=p.z
  run(round,6,()=>{assert.ok(hypot(p.x-x,p.z-z)<.06);x=p.x;z=p.z});assert.ok(m.s<10)
})

test('one person follows a path of points and turns to face the friend',()=>{
  const p={...person(),path:[[2,0],[2,-3]],face:PI/2};let t=0
  while(!walk(p,1/60)&&t<10)t+=1/60
  assert.ok(abs(t-5/1.24)<.1);assert.deepEqual([p.x,p.z],[2,-3])
  for(let i=0;i<90;i++)walk(p,1/60)
  assert.ok(abs(p.yaw-PI/2)<.02)
})

test('people go round a bike that was left in the lane, and back where it shuts the whole of it',()=>{
  const deep=(m,c)=>{const dx=m.p.x-c.x,dz=m.p.z-c.z,s=Math.sin(c.yaw),k=Math.cos(c.yaw);return Math.min(c.w/2-abs(dx*k-dz*s),c.l/2-abs(dx*s+dz*k))}
  for(const [half,car,passes] of [[1.6,{x:.3,z:-20,yaw:.3,w:.8,l:2.1},true],[1.3,{x:0,z:-20,yaw:PI/2,w:1.9,l:4.6},false]]){
    const way=createWay([[0,0],[0,-40]],half),flow=createFlow(way,{seed:3}),look=createParked(flow),crossed=new Set()
    const all=Array.from({length:12},(_,i)=>flow.add(person(),{s:i<6?i*2.5:40-(i-6)*2.5,dir:i<6?1:-1})),side=m=>m.p.z<car.z-3?1:m.p.z>car.z+3?-1:0,from=all.map(side)
    look([car]);let worst=0,time=0
    run(flow,90,i=>{for(const [k,m] of all.entries()){if(i>60&&deep(m,car)>.02)time+=1/60;worst=Math.max(worst,deep(m,car));if(side(m)===-from[k])crossed.add(k);assert.ok(m.dead<9,'stands there for ever')}})
    assert.ok(time<1,'inside it for '+time.toFixed(1)+' s, '+worst.toFixed(2)+' m deep')
    if(passes)assert.ok(crossed.size>9,'only '+crossed.size+' got past');else assert.equal(crossed.size,0,'through a car that fills the lane')
    // Driven away: nothing is left of it.
    look([]);assert.equal(flow.size,12)
  }
  const site={x:100,z:0,yaw:0,local:(x,z)=>[x-100,z]},g={traffic:{parked:[{pos:{x:103,z:2},yaw:1,w:.8,l:2.1},{pos:{x:900,z:0},yaw:0,w:2,l:4}]}}
  assert.deepEqual(parkedAt(g,site,50),[{x:3,z:2,yaw:1,w:.8,l:2.1}]);assert.deepEqual(parkedAt({},site,50),[])
})
