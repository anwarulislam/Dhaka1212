import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {readCity} from '../src/city.js'
import {streetLayout} from '../src/city-life-props.js'
import {sitesFor} from '../src/landmarks.js'
import {stackSites} from '../src/market-physics.js'
import {compileSite} from '../src/landmark-kit.js'
import {lanes,shopsOf} from '../src/old-lane-plan.js'
import {shankhari} from '../src/shankhari-plan.js'
import {posts,beats} from '../src/old-lane-craft.js'
import {goods} from '../src/old-lane-goods.js'
import {planOf,stopsOf,waysOf} from '../src/old-lane-life.js'
import {crowdFor,date,dayOf,isOpen,spanOf,statusOf} from '../src/old-lane-hours.js'
import * as lines from '../src/old-lane-lines.js'
import {render,soundKinds} from '../src/living-sound.js'
import {bars,createCart,createJam,depth} from '../src/old-lane-ride.js'
import {built} from '../scripts/compile-old-lanes.mjs'

const paint=new Proxy({},{get:(o,k)=>k==='measureText'?()=>({width:50}):o[k]??(()=>paint),set:(o,k,v)=>{o[k]=v;return true}})
let city,sites
const walls=new Map(),of=id=>sites.find(s=>s.id===id)
const solid=(id,u,v,r=.24)=>{
  if(!walls.has(id))walls.set(id,compileSite(of(id),false).blocks)
  const y=walls.get(id).height(u,v,.1,r)
  return y===null||y>.5
}
test.before(()=>{
  globalThis.document={createElement:()=>({getContext:()=>paint}),querySelector:()=>null}
  city=readCity(JSON.parse(readFileSync('public/dhaka/streets.json')));sites=sitesFor(city)
})
test.after(()=>{delete globalThis.document})
const ids=['tatibazar-lane','shankhari','chawk-lane']

// Free cells of a plot on a grid. A cell on the edge of the plot that touches
// a public street, asphalt or pavement, is a way out.
const S=.12,grids=new Map()               // finer than the room left beside a rickshaw
function grid(id){
  if(grids.has(id))return grids.get(id)
  const {w,d}=planOf(id).plot,W=Math.floor(w/S),H=Math.floor(d/S),free=new Uint8Array(W*H),out=new Uint8Array(W*H),site=of(id)
  const at=(i,j)=>[-w/2+(i+.5)*S,-d/2+(j+.5)*S]
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){
    const [u,v]=at(i,j);if(solid(id,u,v))continue
    free[j*W+i]=1
    if(j<2||j>H-3||i<2||i>W-3){const p=site.world([u+(i<2?-.7:i>W-3?.7:0),v+(j<2?-.7:j>H-3?.7:0)]);if(city.surface(p.x,p.z,2.44))out[j*W+i]=j<H/2?1:2}
  }
  const g={W,H,free,out,at,cell:(u,v)=>Math.floor((v+d/2)/S)*W+Math.floor((u+w/2)/S)}
  grids.set(id,g);return g
}
// Everything that can be reached from the seeds, with something in the way.
function flood({W,H,free},seeds,shut=()=>false){
  const seen=new Uint8Array(W*H),list=[...seeds];for(const k of list)seen[k]=1
  while(list.length){
    const k=list.pop(),i=k%W,j=(k-i)/W
    for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=i+a,y=j+b,n=y*W+x;if(x<0||y<0||x>=W||y>=H||seen[n]||!free[n]||shut(n))continue;seen[n]=1;list.push(n)}
  }
  return seen
}

test('from every spot of each place there is a way out to the street, and in a lane to both streets',()=>{
  for(const id of ids){
    const g=grid(id),ends=[1,2].map(e=>[...g.out.keys()].filter(k=>g.out[k]===e))
    const reach=ends.map(list=>flood(g,list)),total=g.free.reduce((n,v)=>n+v,0)
    assert.ok(total*S*S>60,id+' has '+(total*S*S).toFixed(0)+' m² to walk on')
    const lost=[...g.free.keys()].filter(k=>g.free[k]&&!(id==='shankhari'?reach[0][k]||reach[1][k]:reach[0][k]&&reach[1][k])).map(k=>g.at(k%g.W,Math.floor(k/g.W)).map(q=>q.toFixed(1)).join(' '))
    assert.equal(lost.length,0,id+' closed in at '+lost.slice(0,6).join(' | '))
  }
})

test('the yard in Shankhari Bazar has two ways in, and the shop with the step can be entered',()=>{
  const g=grid('shankhari'),{houses,yard}=shankhari,start=g.cell(yard.u-3,yard.v+1.6),street=k=>g.out[k]>0
  for(const [name,u] of [['corridor',9.25],['passage',-4.5]]){
    // Shut one of the two ways and take the other.
    const seen=flood(g,[start],k=>{const [a,b]=g.at(k%g.W,Math.floor(k/g.W));return Math.abs(a-u)<1&&b>4&&b<9})
    assert.ok([...seen.keys()].some(k=>seen[k]&&street(k)),'out through the '+name)
  }
  const h=houses.find(q=>q.step),inside=g.cell(h.u,h.v-1.4)
  assert.ok(g.free[inside]||g.free[inside+1]);assert.ok(flood(g,[g.free[inside]?inside:inside+1]).some((v,k)=>v&&street(k)))
})

test('the lanes are as wide as the plan says, narrow for two metres and never narrower',()=>{
  for(const [id,plan] of Object.entries(lanes)){
    let tight=Infinity
    for(let i=1;i<plan.lane.length;i++)for(let k=0;k<=8;k++){
      const [a,b,w]=plan.lane[i-1],[c,d,q]=plan.lane[i],t=k/8,u=a+(c-a)*t,v=b+(d-b)*t,l=Math.hypot(c-a,d-b),nx=-(d-b)/l,nz=(c-a)/l
      let room=0
      for(const s of [-1,1])for(let e=0;e<4;e+=.05){if(solid(id,u+nx*e*s,v+nz*e*s,.02))break;room+=.05}
      tight=Math.min(tight,room)
      assert.ok(room>min(w,q)-.22,id+' '+v.toFixed(1)+' is '+room.toFixed(2)+' wide')
    }
    assert.ok(tight<2&&tight>1.7,id+' narrowest '+tight.toFixed(2))
    const wide=plan.lane.filter(p=>p[2]>=2.4&&p[2]<=3.2).length;assert.ok(wide>=plan.lane.length-3,id)
  }
})
const {min}=Math

test('the overlay for the map says what is built and where the measures come from',()=>{
  const d=JSON.parse(readFileSync('public/dhaka/overlay/old-lanes.json'))
  assert.match(d.source,/OpenStreetMap/);assert.match(d.licence,/ODbL/)
  assert.deepEqual(d.lanes.map(l=>l.id),ids.slice(0,1).concat('chawk-lane','shankhari'))
  for(const l of d.lanes){
    assert.equal(l.name,null,'no invented names');assert.ok(l.modes.includes('foot')&&l.note.length>40)
    assert.deepEqual(l.built,JSON.parse(JSON.stringify(built(planOf(l.id)))),l.id+': run scripts/compile-old-lanes.mjs')
    assert.ok(l.measured.path.length>9&&l.measured.narrowest>1)
  }
  assert.ok(d.lanes[0].measured.narrowest<2&&d.lanes[1].measured.narrowest>2.3)
})

test('walkers have open ground under their feet, and so has every place where they stop',()=>{
  for(const id of ids){
    const {w,d}=planOf(id).plot,in_=(u,v)=>Math.abs(u)<w/2-.1&&Math.abs(v)<d/2-.1,bad=[],free=(u,v)=>!in_(u,v)||!solid(id,u,v,.15);let stops=0
    for(const [i,[way]] of waysOf(id).entries()){
      for(let s=0;s<=way.length;s+=.25)for(const o of [-1,0,1]){const p=way.at(s,o*Math.max(0,way.half(s)-.23));if(in_(p.x,p.z)&&solid(id,p.x,p.z,.16))bad.push(i+': '+p.x.toFixed(1)+' '+p.z.toFixed(1))}
      const list=id==='shankhari'&&i===2?[]:stopsOf(id,way,false,free);stops+=list.length
      for(const q of list){
        const spot=way.at(q.s,q.o),room=Math.max(0,way.half(q.s)-.27);assert.ok(Math.hypot(spot.x-q.u,spot.z-q.v)<.1,id+' '+q.shop+' lands '+spot.x.toFixed(2)+' '+spot.z.toFixed(2)+' for '+q.u.toFixed(2)+' '+q.v.toFixed(2))
        assert.ok(q.from.length,'nobody can get to '+q.shop)
        for(const dir of q.from)for(let t=0;t<=1;t+=.1){const p=way.at(q.s-dir*1.4*(1-t),q.o*t);if(!free(p.x,p.z))bad.push('to '+(q.shop||'awning')+' '+p.x.toFixed(1)+' '+p.z.toFixed(1))}
        assert.ok(Math.abs(q.home)<=room+1e-9);for(let t=0;t<=1;t+=.1){const p=way.at(q.s,q.home+(q.o-q.home)*t);if(!free(p.x,p.z))bad.push('from '+(q.shop||'awning')+' '+p.x.toFixed(1)+' '+p.z.toFixed(1))}
      }
    }
    assert.deepEqual([...new Set(bad)].slice(0,8),[],id);assert.ok(stops>=16,id+' has '+stops+' places to stop')
  }
})

// Beyond the plots the pavement belongs to the city, with its own rows behind
// the kerb. Sizes: half the depth and half the length of what stands there.
test('people pass behind the stalls, poles and crates that the city has put on the pavement',()=>{
  const size={cart:[.61,1.12],spice:[.61,1.37],tea:[.61,1.37],tree:[.25,.25],pole:[.15,.15],crate:[.4,.4]}
  const city=readCity(JSON.parse(readFileSync('public/dhaka/streets.json'))),all=sitesFor(city),bad=new Set(),at={};let near=0
  city.reserved=(x,z,r=0)=>all.some(a=>a.contains(x,z,r))
  const row=streetLayout(city)
  for(const id of ids){
    const site=all.find(s=>s.id===id),middle=site.world([0,0]),things=city.nearby(middle.x,middle.z,60).flatMap(row)
    for(const {x,z,yaw} of stackSites(city,middle))things.push({x,z,type:'crate',dx:Math.sin(yaw),dz:Math.cos(yaw)})
    for(const [way] of waysOf(id))for(let s=0;s<=way.length;s+=.2)for(const k of [-1,0,1]){
      way.at(s,k*(way.half(s)-.24),at);const w=site.world([at.x,at.z])
      for(const p of things){
        const a=w.x-p.x,b=w.z-p.z,l=Math.hypot(p.dx,p.dz)
        if(Math.hypot(a,b)>4)continue
        const [deep,long]=size[p.type];near++
        if(Math.abs(a*p.dx+b*p.dz)/l<long+.17&&Math.abs(a*p.dz-b*p.dx)/l<deep+.17)bad.add(id+' '+p.type+' at '+site.local(p.x,p.z).map(n=>n.toFixed(1)))
      }
    }
  }
  assert.ok(near>500,near+' comparisons');assert.deepEqual([...bad],[])
})

test('the corners behind which people turn round out of sight are the corners of real houses',()=>{
  for(const id in lanes)for(const [u,v,side] of lanes[id].way.corners){
    const k=v<0?-1:1
    for(const a of [.2,1,2,4])assert.ok(solid(id,u+side*a,v-k*.3,.05),id+' has no wall at '+(u+side*a).toFixed(1))
    for(const a of [.2,.5,1])assert.ok(!solid(id,u-side*a,v-k*.3,.05),id+' is closed at '+(u-side*a).toFixed(1))
  }
})

test('two rickshaws meet, one backs up, and the lane is free again every time',()=>{
  let argued=0,gave=[]
  const jam=createJam({first:2,on:{argue:()=>argued++,give:c=>gave.push(c.i)}}),edge=c=>{
    const s=Math.sin(c.yaw),k=Math.cos(c.yaw),out=[];for(const a of [-1,1])for(let f=-1;f<=1;f+=.25)out.push([c.x-s*f*c.long+k*a*c.wide,c.z-k*f*c.long-s*a*c.wide]);return out}
  let since=0,longest=0,was=jam.cars.map(c=>[c.x,c.z])
  for(let t=0;t<900;t+=.05){
    jam.update(.05,null,true)
    // They roll all the way, also from the end of one line to the start of the next.
    for(const c of jam.cars){const leap=Math.hypot(c.x-was[c.i][0],c.z-was[c.i][1]);assert.ok(leap<.08,c.from+' leaps '+leap.toFixed(2)+' m');was[c.i]=[c.x,c.z]}
    since=jam.phase==='rest'?0:since+.05;longest=Math.max(longest,since)
    const [a,b]=jam.cars
    for(const [u,v] of edge(a))assert.ok(depth(b,u,v,0)<-.08,'they touch at '+u.toFixed(1)+' '+v.toFixed(1))
    // Paint may scrape a wall by a hand's breadth, a wheel may not climb it.
    for(const c of [a,b])for(const [u,v] of edge({...c,wide:c.wide-.1,long:c.long-.1}))if(Math.abs(v)<25.3)assert.ok(!solid('tatibazar-lane',u,v,.01),c.from+' '+jam.phase+' in a wall at '+u.toFixed(2)+' '+v.toFixed(2))
  }
  assert.ok(jam.rounds>=5&&argued>=5,jam.rounds+' rounds');assert.ok(longest<110,'one meeting took '+longest.toFixed(0)+' s')
  assert.ok(gave.includes(0)&&gave.includes(1),'they take turns');assert.equal(gave[0]===gave[1],false)
})

test('the handcart keeps off the walls, turns at both ends and stops for the night',()=>{
  const cart=createCart({}),{body}=cart,seen=new Set(),men=[body.puller,body.pusher];let was=men.map(p=>p.yaw),busy=0
  for(let t=0;t<700;t+=.05){
    cart.update(.05,null,true);seen.add(cart.phase+body.dir)
    // The men turn round like people. While they load they look at the cart.
    busy=body.lifts?busy+.05:0
    for(const [i,p] of men.entries()){
      assert.ok(Math.abs(p.yaw-was[i])<.251,cart.phase+': turned '+(p.yaw-was[i]).toFixed(2)+' at once');was[i]=p.yaw
      if(busy>1){const a=body.x-p.x,b=body.z-p.z;assert.ok(-(a*Math.sin(p.yaw)+b*Math.cos(p.yaw))>.94*Math.hypot(a,b),cart.phase+' behind his back')}
    }
    const s=Math.sin(body.yaw),k=Math.cos(body.yaw)
    for(const a of [-1,1])for(const f of [-1,0,1]){const u=body.x-s*f*body.long+k*a*body.wide,v=body.z-k*f*body.long-s*a*body.wide;if(Math.abs(v)<26.2)assert.ok(!solid('chawk-lane',u,v,.01),cart.phase+' at '+u.toFixed(2)+' '+v.toFixed(2))}
    for(const p of [body.puller,body.pusher])if(Math.abs(p.z)<26.2)assert.ok(!solid('chawk-lane',p.x,p.z,.2),'somebody in a wall at '+p.x.toFixed(2)+' '+p.z.toFixed(2))
  }
  for(const p of ['load1','go1','drop1','turn1','load-1','go-1','drop-1','turn-1'])assert.ok(seen.has(p),p)
  for(let t=0;t<400;t+=.05)cart.update(.05,null,false)
  assert.equal(cart.phase,'load');assert.equal(body.v,0);assert.equal(body.load,0)
})

test('somebody who has just arrived is not in the way of the rickshaws',()=>{
  const jam=createJam({first:1}),[u,v]=planOf('tatibazar-lane').plot.spawn
  let near=9
  for(let t=0;t<900;t+=.05){jam.update(.05,[u,v],true);for(const c of jam.cars)near=Math.min(near,-depth(c,u,v,0))}
  assert.ok(jam.rounds>=5&&near>1,jam.rounds+' rounds, nearest '+near.toFixed(2))
})

test('nobody is ever shut in between wheels and walls, wherever they stand',()=>{
  // The last two of the lane: a corner beside the tea stall, and where two
  // rickshaws side by side fill the whole width.
  const scenes={
    'tatibazar-lane':{spots:[[2.4,12],[3.9,9.6],[1.6,3.8],[-.25,-.6],[-.7,-1.4],[-2.5,-4.3],[.4,-9.5],[-1.2,-12],[4,-22.5],[-1.2,-4.8],[3.8,17]],make(){const j=createJam({first:1});return {step:(dt,you)=>j.update(dt,you,true),bodies:j.cars}}},
    'chawk-lane':{spots:[[4.3,-24],[4.3,-16],[.3,-7],[1.9,-2],[1.2,6],[1.5,10.4],[2.3,14],[.4,24.5]],make(you){const c=createCart({first:1,you});return {step:(dt,you)=>c.update(dt,you,true),bodies:[c.body]}}}
  }
  for(const [id,{spots,make}] of Object.entries(scenes)){
    const g=grid(id)
    for(const you of spots){
      const world=make(you),from=g.cell(...you);let shut=0
      assert.ok(g.free[from],id+' '+you+' is a wall')
      for(let t=0;t<170;t+=.05){
        world.step(.05,you)
        for(const c of world.bodies)assert.ok(depth(c,you[0],you[1],0)<-.1,id+': touched at '+you)
        if(Math.round(t/.05)%60)continue
        const seen=flood(g,[from],k=>{const [u,v]=g.at(k%g.W,Math.floor(k/g.W));return world.bodies.some(c=>bars(c,u,v,you[0],you[1]))})
        const free=[1,2].map(e=>g.out.some((v,k)=>v===e&&seen[k]))
        assert.ok(free[0]||free[1],id+' shut in at '+you+' after '+t.toFixed(0)+' s')
        // The way to the other street opens again by itself, also when nobody moves.
        shut=free[0]&&free[1]?0:shut+3;assert.ok(shut<40,id+' waits too long at '+you)
      }
    }
  }
})

test('a driver who has waited long enough rolls back, and goes on when the way is free',()=>{
  const said=[],jam=createJam({first:1,on:{please:()=>said.push('please'),wave:()=>said.push('wave')}}),you=[.4,-12];let back=0,last=null
  for(let t=0;t<75;t+=.05){jam.update(.05,you,true);const {s,give}=jam.cars[1];if(give===1&&last!==null)back+=Math.max(0,last-s);last=s}
  assert.ok(said.indexOf('please')>=0&&said.indexOf('wave')>said.indexOf('please'),said.join());assert.ok(back>3,'back '+back)
  for(let t=0;t<200;t+=.05)jam.update(.05,[-9,20],true)
  assert.ok(jam.rounds>=1,'the scene goes on')
})

test('whoever walks up behind the driver who gives way is let through, because both of them roll back',()=>{
  const g=grid('tatibazar-lane')
  for(const [you,when] of [[[1.91,7.43],5.8],[[2.9,5.56],5.4],[[3.6,12.9],10.6]]){
    const jam=createJam({first:1});let shut=0,longest=0
    for(let t=0;t<200&&!(jam.phase==='back'&&jam.yields.z>when);t+=.05)jam.update(.05,null,true)
    assert.equal(jam.yields.from,'west')
    for(let i=1;i<900;i++){
      jam.update(.05,you,true);for(const c of jam.cars)assert.ok(depth(c,you[0],you[1],0)<-.05,'touched at '+you)
      if(i%10)continue
      const seen=flood(g,[g.cell(...you)],k=>{const [u,v]=g.at(k%g.W,Math.floor(k/g.W));return jam.cars.some(c=>bars(c,u,v,you[0],you[1]))})
      shut=[1,2].every(e=>g.out.some((v,k)=>v===e&&seen[k]))?0:shut+.5;longest=Math.max(longest,shut)
    }
    assert.ok(longest<11,'no way on at '+you+' for '+longest+' s')
    for(let t=0;t<200;t+=.05)jam.update(.05,[-9,20],true)
    assert.ok(jam.rounds>=1,'the scene goes on')
  }
})

test('in a bend neither tail nor nose swings over somebody who stands beside the wheels',()=>{
  const two=()=>createJam({first:1}),one=()=>createCart({first:1})
  for(const [make,you,when] of [[two,[8.16,-24.31],88],[two,[1.15,-22.39],4],[two,[-.16,2.58],38],[one,[.29,-9.04],57]]){
    const q=make(),bodies=q.cars||[q.body];for(let t=0;t<when;t+=.05)q.update(.05,null,true)
    for(const c of bodies)assert.ok(depth(c,you[0],you[1],.18)<=0,'there is nothing where he turns up')
    for(let t=0;t<12;t+=.05){q.update(.05,you,true);for(const c of bodies)assert.ok(depth(c,you[0],you[1],0)<-.1,'a wheel comes too near at '+you)}
  }
})

test('shutters go up one after another and stay down when the sources say so',()=>{
  const day=date(2026,11,17),shops=id=>shopsOf(planOf(id))      // a Tuesday without a feast
  const open=(id,minute,more={})=>{const list=shops(id),c={ordinal:day,minute,...more};return list.filter((s,i)=>isOpen(spanOf(id,s,i,list.length,c),minute))}
  for(const id of ids){
    const list=shops(id),spans=list.map((s,i)=>spanOf(id,s,i,list.length,{ordinal:day,minute:0})),starts=[...new Set(spans.map(s=>Math.round(s[0])))]
    assert.ok(starts.length>=list.length*.6,id+' opens in '+starts.length+' steps')
    assert.equal(open(id,720).length,list.length,id+' at noon')
    assert.ok(open(id,450).length<=3,id+' at 7:30');assert.equal(open(id,1410).length,0,id+' at 23:30')
    const friday=open(id,720,{friday:true});assert.ok(friday.every(s=>['grocer','bakery'].includes(s.trade)),id+' on Friday')
    assert.ok(open(id,720,{eid:'Eid'}).every(s=>['grocer','bakery'].includes(s.trade)))
  }
  // The cutters are at it from early on, hours before the shops.
  assert.deepEqual([...new Set(open('shankhari',480).map(s=>s.trade))],['conch'])
  assert.ok(!open('shankhari',1230).some(s=>s.trade==='conch')&&open('shankhari',1230).length>=5)
  // Late before Durga Puja, idle saws at Bishwakarma Puja.
  assert.ok(open('shankhari',1400,{ordinal:date(2026,10,12)}).length>=5)
  assert.ok(!open('shankhari',720,{ordinal:date(2026,9,17)}).some(s=>s.trade==='conch'))
  const {feast}=dayOf({ordinal:date(2027,1,8)});assert.equal(feast.id,'shakrain');assert.equal(feast.left,6)
})

test('twenty walkers on Performance and forty on High, fewer at night, on Friday morning and in the rain',()=>{
  const at=(id,quality,clock)=>crowdFor(id,{ordinal:date(2026,11,17),minute:720,...clock},quality).walkers
  for(const id of ids){
    assert.equal(at(id,'Performance'),20);assert.equal(at(id,'High'),40)
    assert.ok(at(id,'High',{minute:1410})<=6&&at(id,'High',{minute:1410})>=1);assert.ok(at(id,'High',{minute:150})<=4)
    assert.ok(at(id,'High',{friday:true,minute:600})<=14);assert.ok(at(id,'High',{rain:true})<=22)
  }
  assert.ok(at('shankhari','High',{ordinal:date(2026,10,12)})>45);assert.ok(at('shankhari','High',{ordinal:date(2027,2,11)})>45)
  const school=m=>crowdFor('shankhari',{ordinal:date(2026,11,17),minute:m},'High').school
  assert.ok(school(450)&&school(735)&&!school(900));assert.ok(!crowdFor('shankhari',{ordinal:1,minute:450,friday:true},'High').school)
})

test('one card for each lane says what is going on',()=>{
  const clock=(minute,more={})=>({ordinal:date(2026,11,17),minute,...more}),card=(id,c)=>statusOf(id,shopsOf(planOf(id)),c)
  assert.match(card('shankhari',clock(720)).info,/^Shell cutters at work until 19:\d\d$/)
  assert.match(card('tatibazar-lane',clock(720)).info,/hammers/);assert.match(card('chawk-lane',clock(960)).info,/ঘুগনি/)
  assert.equal(card('shankhari',clock(720,{friday:true})).tag,'Closed');assert.match(card('shankhari',clock(120)).info,/first shutters go up at \d\d:\d\d/)
  assert.match(card('shankhari',{ordinal:date(2026,10,12),minute:720}).info,/দুর্গাপূজা · 4 days/)
  for(const id of ids)for(let m=0;m<1440;m+=35)for(const more of [{},{friday:true},{eid:'Eid'},{ramadan:true}]){const c=card(id,clock(m,more));assert.ok(c.info&&c.tag&&!/undefined|NaN/.test(c.info+c.tag),id+' '+m)}
})

test('everything that is said is there in both languages, and every shop has somebody with a remark',()=>{
  const list=lines.all();assert.ok(lines.adda.length>=4);assert.ok(list.length>90)
  assert.equal(new Set(list.map(l=>l.id)).size,list.length)
  for(const l of list){
    assert.match(l.bn,/[\u0980-\u09ff]/,l.id);assert.ok(l.en.length>3&&!/[\u0980-\u09ff]/.test(l.en),l.id);assert.ok(l.who&&l.name&&l.silent,l.id)
    assert.ok(!/[0-9]/.test(l.bn),l.id+' has Latin digits');assert.ok(l.bn.length<100,l.id+' is long')
  }
  for(const talk of lines.adda)for(const l of talk.lines)assert.ok(l.role in lines.seats||l.role==='hashem',l.id)
  for(const id of ids)for(const s of shopsOf(planOf(id))){assert.ok(lines.remarks[s.trade],s.trade);assert.ok(posts[s.trade]&&goods[s.trade],s.trade)}
})

test('hammer, anvil and saw move on the beat of their sounds',()=>{
  // Listen to the tapes: loud right after each beat, quiet right before it.
  for(const tape of ['hammer','anvil','saw','rub'].filter(t=>soundKinds.includes(t))){
    const [seconds,list,long=.06]=beats[tape],rate=22050,out=render(tape,rate),level=(from,to)=>{
      let sum=0,n=0
      for(let i=Math.round(from*rate);i<to*rate;i++,n++)sum+=out[(i+out.length)%out.length]**2
      return Math.sqrt(sum/n)
    }
    assert.equal(out.length,Math.floor(seconds*rate),tape)
    for(const at of list)assert.ok(level(at,at+long)>2.5*level(at-.05,at-.005),tape+' at '+at+': '+level(at,at+long).toFixed(3)+' after '+level(at-.05,at-.005).toFixed(3))
  }
})
