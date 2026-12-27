// The crowd of the old lanes, simulated for minutes at a time.
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {planOf} from '../src/old-lane-life.js'
import {close,ids,members,open,sight,wall,world} from './old-lanes-lab.js'

test.before(open);test.after(close)

test('forty walk on High and twenty on Performance, and nobody walks through a wall',()=>{
  const where={'tatibazar-lane':[3.15,12],shankhari:[-4.5,11.6],'chawk-lane':[1.9,2]}
  for(const id of ids)for(const quality of ['High','Performance']){
    const q=world(id,where[id],{quality}),{w,d}=planOf(id).plot,bad=new Map();q.run(2)
    let least=Infinity,moved=0;const from=new Map(members(q.part.place).map(m=>[m.p,m.p.x+m.p.z]))
    q.run(150,i=>{
      if(i%10)return
      const list=members(q.part.place);least=Math.min(least,list.length)
      for(const {p,role,stop,wait} of list)if(Math.abs(p.x)<w/2-.1&&Math.abs(p.z)<d/2-.1){
        const y=wall(id).height(p.x,p.z,.1,.08)
        if(y===null||y>.5){const k=[role,stop?'stop':'walk',p.x.toFixed(1),p.z.toFixed(1)].join(' ');bad.set(k,(bad.get(k)||0)+1)}
      }
    })
    const most=quality==='High'?40:20
    assert.ok(least>=most*.85,id+' '+quality+' down to '+least);assert.ok(members(q.part.place).length<=most*1.15)
    for(const [p,at] of from)moved+=Math.abs(p.x+p.z-at)>3?1:0
    assert.ok(moved>from.size*.6,id+' only '+moved+' of '+from.size+' got anywhere')
    assert.deepEqual([...bad.keys()].slice(0,8),[],id+' '+quality);q.part.reset()
  }
})

test('people go from the street through the corridor into the yard and out again',()=>{
  const q=world('shankhari',[-4.5,11.8],{quality:'High'});q.run(2)
  const [street,,yard]=q.part.place.flows,seen=new Set(yard.flow.list.map(m=>m.p)),out=new Set();let came=0,sum=0,n=0
  q.run(240,()=>{n++;sum+=yard.flow.list.length;for(const m of yard.flow.list)if(!seen.has(m.p)){seen.add(m.p);came++}for(const m of street.flow.list)if(seen.has(m.p))out.add(m.p)})
  assert.ok(came>=5,came+' came in');assert.ok(out.size>=5,out.size+' went out');assert.ok(sum/n>=5,(sum/n).toFixed(1)+' in the yard')
  // Nobody is in two streams at once.
  const all=q.part.place.flows.flatMap(f=>f.flow.list.map(m=>m.p));assert.equal(new Set(all).size,all.length);q.part.reset()
})

test('the crowd never comes to a stand, even with the player in the middle of the narrowest place',()=>{
  const where={'tatibazar-lane':[-.25,-1.2],shankhari:[-4.5,6],'chawk-lane':[1.9,10.4]}
  for(const id of ids){
    const q=world(id,where[id],{quality:'High'});q.run(2);let n=0,still=0,longest=0
    q.run(200,i=>{if(i%10===0)for(const m of members(q.part.place)){n++;still+=m.dead>3?1:0;longest=Math.max(longest,m.dead)}})
    assert.ok(still/n<.02,id+': '+(still/n*100).toFixed(1)+' % stand about');assert.ok(longest<12,id+' '+longest.toFixed(0)+' s');q.part.reset()
  }
})

test('the crowd is in the lane where you are, not round the corner, and it keeps walking',()=>{
  // Averages over two minutes, with the player at a mouth, in the way of a
  // rickshaw and in the way of the cart. Before people came back from the
  // corners and kept to their half it was 16 of 40, at .4 m/s and less.
  for(const [id,at,quality] of [['tatibazar-lane',[7.5,24.5],'High'],['tatibazar-lane',[4.2,-21],'High'],['tatibazar-lane',[2.6,8],'High'],['tatibazar-lane',[2.6,8],'Performance'],['chawk-lane',[10,-24.6],'Performance'],['chawk-lane',[1.9,0],'High']]){
    const q=world(id,at,{quality});q.run(12);let n=0,inside=0,pace=0,going=0
    q.run(120,i=>{if(i%10)return;n++;for(const m of members(q.part.place))if(Math.abs(m.p.z)<20){inside++;if(!m.stop){going++;pace+=m.wait>0?0:m.v}}})
    const most=quality==='High'?40:20
    assert.ok(inside/n>most*.48,id+' '+at+' '+quality+': '+(inside/n).toFixed(1)+' in the lane');assert.ok(pace/going>.6,id+' '+at+' '+quality+': '+(pace/going).toFixed(2)+' m/s')
    assert.ok(members(q.part.place).length<=most+1);q.part.reset()
  }
})

test('one rickshaw does not plug the narrow place while the other one is held up in the street',()=>{
  // The player stands right in front of the driver who wants to come in.
  const q=world('tatibazar-lane',[4.2,-21],{quality:'High'});q.run(2);const {jam}=q.part.place.scenes[0]
  q.run(120);const [w]=jam.cars;assert.equal(jam.phase,'come');assert.ok(w.z>8.5,'waits at '+w.z.toFixed(1))
  // Once the way is free, both come and get past each other.
  q.go([7.5,24.5]);let met=false;q.run(200,()=>{met||=jam.phase==='argue'});assert.ok(met&&jam.rounds>=1);q.part.reset()
})

test('people who meet pass each other, they do not walk through each other',()=>{
  // Pairs whose middles are nearer than 25 cm, at any moment, of 780 pairs.
  for(const [id,at,most] of [['tatibazar-lane',[2.6,8],.3],['chawk-lane',[10,-24.6],.45],['shankhari',[-4.5,11.8],.35],['chawk-lane',[1.9,0],1.4],['tatibazar-lane',[-.25,-1],1.8]]){
    const q=world(id,at,{quality:'High'});q.run(10);let n=0,close=0
    q.run(100,i=>{if(i%5)return;n++;const list=members(q.part.place);for(const [k,a] of list.entries())for(const b of list.slice(k+1))if(Math.hypot(a.p.x-b.p.x,a.p.z-b.p.z)<.25)close++})
    assert.ok(close/n<most,id+' '+at+': '+(close/n).toFixed(2)+' pairs');q.part.reset()
  }
})

test('nobody walks through the cart or a rickshaw, also while you hold it up',()=>{
  // Well inside it, not a sleeve that brushes the side. Before people went
  // round the wheels this was a third of a person at any moment.
  for(const [id,at] of [['chawk-lane',[4.3,-15]],['chawk-lane',[.4,20]],['tatibazar-lane',[0,-9]],['tatibazar-lane',[4.7,24.9]]]){
    const q=world(id,at,{quality:'High'});q.run(2);let n=0,inside=0
    const [scene]=q.part.place.scenes,bodies=scene.jam?.cars||[scene.body]
    q.run(240,i=>{
      if(i%5)return;n++
      for(const {p} of members(q.part.place))for(const c of bodies){const dx=p.x-c.x,dz=p.z-c.z,s=Math.sin(c.yaw),k=Math.cos(c.yaw);if(Math.abs(dx*k-dz*s)<c.wide-.1&&Math.abs(dx*s+dz*k)<c.long-.1)inside++}
    })
    assert.ok(inside/n<.06,id+' '+at+': '+(inside/n).toFixed(3)+' people inside');q.part.reset()
  }
})

test('people walk round the city’s own pedestrians on the same pavement',()=>{
  const close=known=>{
    const q=world('shankhari',[-4.5,12],{quality:'High'}),{g,site}=q
    // Three of them go up and down in front of the shops and give way to nobody.
    const line=[-9,-2,6].map((u,i)=>({visible:true,u,dir:i%2?1:-1,position:new T.Vector3()})),set=b=>{const p=site.world([b.u,11.9]);b.position.set(p.x,.13,p.z)}
    line.forEach(set);if(known)g.traffic={walkers:line}
    q.run(2);let n=0
    q.run(90,i=>{for(const b of line){b.u+=b.dir*1.2*.05;if(Math.abs(b.u)>14)b.dir=-Math.sign(b.u);set(b);if(i%4===0)for(const m of members(q.part.place))if(Math.hypot(m.p.x-b.u,m.p.z-11.9)<.3)n++}})
    q.part.reset();return n
  }
  const without=close(false),now=close(true)
  assert.ok(without>40&&now<without*.2,'inside each other '+now+' times, before '+without)
})

test('the rickshaws get past each other with the whole lane full of people, and the player is never touched',()=>{
  const q=world('tatibazar-lane',[-.25,-9],{quality:'High'});q.run(2)
  const {jam}=q.part.place.scenes[0],spots=[[-.25,-9],[-.2,-1],[2.2,5],[3,14]];let k=0,phases=new Set(),clear=false
  q.run(520,i=>{
    phases.add(jam.phase)
    if(i%600===599){q.go(spots[++k%spots.length]);clear=false;return}
    const [u,v]=q.part.place.you,hit=jam.cars.some(c=>{const dx=u-c.x,dz=v-c.z,s=Math.sin(c.yaw),n=Math.cos(c.yaw);return Math.abs(dx*n-dz*s)<c.wide&&Math.abs(dx*s+dz*n)<c.long})
    // Set down in the middle of a scene he may stand inside; after that never.
    if(!hit)clear=true
    assert.ok(!hit||!clear,'run over at '+u.toFixed(1)+' '+v.toFixed(1))
  })
  // He stands in their line most of the time, and still they get through.
  assert.ok(jam.rounds>=1,jam.rounds+' rounds');assert.deepEqual([...phases].sort(),['argue','back','come','on','pass','rest']);q.part.reset()
})

test('side by side two rickshaws close the way for seconds only, because people turn round in front of them',()=>{
  const q=world('tatibazar-lane',[7.5,24.5],{quality:'High'});q.run(2);const {jam}=q.part.place.scenes[0],dirs=new Map(),turns=new Map();let one=0,longest=0
  q.run(600,()=>{
    const [a,b]=jam.cars,shut=Math.abs(a.z-b.z)<a.long+b.long&&Math.abs(a.x-b.x)<2.2&&Math.abs(a.z)<21
    one=shut?one+.05:0;longest=Math.max(longest,one)
    for(const m of members(q.part.place)){if(jam.phase==='pass'&&dirs.has(m)&&dirs.get(m)!==m.dir)turns.set(m,(turns.get(m)||0)+1);dirs.set(m,m.dir)}
  })
  assert.ok(jam.rounds>=2,jam.rounds+' rounds');assert.ok(longest>2&&longest<11,longest.toFixed(1)+' s')
  // Once is enough: nobody goes to and fro between the two.
  assert.ok(turns.size>2&&Math.max(...turns.values())<5,[...turns.values()].join());q.part.reset()
})

// Somebody stands there from morning to midnight and looks one way. The day
// passes fifteen times as fast as in the game.
test('nobody and nothing appears, vanishes or leaps before the eyes of the player, all day long',()=>{
  for(const [id,from,to] of [['chawk-lane',[3.9,-20],[1.9,0]],['chawk-lane',[1.2,17],[1.9,5]],['tatibazar-lane',[-13,25.7],[-9,25.7]],['tatibazar-lane',[-.25,-16],[-.2,-4]],['shankhari',[-1,12],[3,12]],['shankhari',[1,21],[1,11]]]){
    const q=world(id,from,{quality:'High',minute:400,cam:new T.PerspectiveCamera()});q.look(from,to).run(2)
    const {root,crowd,shops}=q.part.place,back=root.matrixWorld.clone().invert(),spot=new T.Vector3(),l=Math.hypot(to[0]-from[0],to[1]-from[1]),bad=[];let last=null,most=0
    // Behind a shutter that is still down a shopkeeper may take his place.
    const shut=([u,v])=>shops.some(({h,k})=>{const a=u-h.u,b=v-h.v,s=Math.sin(h.yaw),c=Math.cos(h.yaw),z=a*s+b*c;return k<.1&&Math.abs(a*c-b*s)<h.w/2&&z<0&&z>-5})
    const seen=([u,v])=>{const a=u-from[0],b=v-from[1],d=Math.hypot(a,b);return d>.5&&(a*(to[0]-from[0])+b*(to[1]-from[1]))/l>.6*d&&sight(id,from,[u,v])}
    q.run(1030/7.5,i=>{
      q.g.clock.minute+=.35
      if(i%2)return
      const now=new Map(crowd.people.filter(p=>p.visible).map(p=>[p,[p.x,p.z,p.member?.role||p.gait]]))
      root.traverseVisible(o=>{if(o.isMesh&&!o.isInstancedMesh&&o.name!=='Box in their hands'){o.updateWorldMatrix(true,false);spot.setFromMatrixPosition(o.matrixWorld).applyMatrix4(back);now.set(o,[spot.x,spot.z,o.name||o.parent.name])}})
      const time=Math.floor(q.g.clock.minute/60)+':'+Math.floor(q.g.clock.minute%60),note=(what,p)=>{if(seen(p)&&!shut(p))bad.push([time,what,p[2],p[0].toFixed(1),p[1].toFixed(1)].join(' '))}
      if(last){
        for(const [k,p] of now){const o=last.get(k);if(!o)note('appears',p);else if(Math.hypot(o[0]-p[0],o[1]-p[1])>.45)note('leaps',p)}
        for(const [k,p] of last)if(!now.has(k))note('vanishes',p)
      }
      last=now;if(i%200===0)most=Math.max(most,[...now].filter(([k,p])=>k.data&&seen(p)).length)
    })
    assert.deepEqual(bad.slice(0,6),[],id+' from '+from);assert.ok(most>=5,'only '+most+' people in view of '+id+' from '+from);q.part.reset()
  }
})
