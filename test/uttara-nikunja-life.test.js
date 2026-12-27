// The five places of Uttara and Nikunja, running without a browser.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {readCity} from '../src/city.js'
import {compileSite} from '../src/landmark-kit.js'
import {sitesFor} from '../src/landmarks.js'
import {bridge,bridgeLevel} from '../src/uttara-bridge.js'
import {createUttaraNikunja} from '../src/uttara-nikunja.js'
import {places} from '../src/uttara-places.js'
import {fareOf} from '../src/uttara-ride.js'

const paint=new Proxy({},{get:(o,k)=>k==='measureText'?()=>({width:50}):o[k]??(()=>paint),set:(o,k,v)=>{o[k]=v;return true}})
const spot={'uttara-7':[2.6,43.2],rajlaxmi:[2.6,12.4],azampur:[8.2,3.4],'nikunja-1':[-23.6,12.2],'nikunja-2':[-10.6,8.9]}
const blocks=new Map(),mine=[...new Set([...places.map(p=>p.plot),'uttara-sector'])],{abs,hypot,max}=Math
let sites,city
test.before(()=>{
  globalThis.document={createElement:()=>({getContext:()=>paint,firstChild:{},style:{}}),querySelector:()=>null,body:{appendChild(){}}}
  city=readCity(JSON.parse(readFileSync('public/dhaka/streets.json')));sites=new Map(sitesFor(city).map(s=>[s.id,s]))
})
test.after(()=>{delete globalThis.document})
const wall=id=>{if(!blocks.has(id))blocks.set(id,compileSite(sites.get(id),false).blocks);return blocks.get(id)}
function floor(x,z,prev=.1,r=.24){for(const id of mine){const s=sites.get(id);if(abs(x-s.x)<90&&abs(z-s.z)<90&&s.contains(x,z,.2)){const [a,b]=s.local(x,z);return wall(id).height(a,b,prev,r)}}}

// The game as far as this part needs it, with the player at u, v of a plot.
function world(id,[u,v],{quality='High',minute=720,...clock}={}){
  const def=places.find(p=>p.id===id),site=sites.get(def.plot),p=site.world([u,v]),scene=new T.Scene(),alerts=[]
  const g={city:{...city},type:'foot',settings:{quality,subtitle:'বাংলা'},time:0,cash:900,health:60,pos:new T.Vector3(p.x,.1,p.z),yaw:0,camYaw:0,heat:0,seat:null,saves:0,
    clock:{minute,ordinal:20814,season:'Winter',sunset:1035,rain:false,wet:0,ramadan:false,dark:0,blackout:false,friday:false,eid:null,...clock},ledger:{living:{treats:0}},
    alert:t=>alerts.push(t),banner:(...a)=>alerts.push(a.join(' | ')),clearKeys(){},saveWallet(){this.saves++},living:{sheet:{close(){}}},
    landmarks:{byId:sites,height:floor},calendar:{skip(t,h){g.skipped=(g.skipped||0)+1;g.clock.minute=h*60},update:()=>g.clock}}
  const cam=new T.PerspectiveCamera(50,16/9,.1,900),part=createUttaraNikunja(g,scene,cam)
  return {g,part,scene,site,alerts,def,
    run(seconds,each,dt=.05){
      for(let i=0;i<seconds/dt;i++){
        g.time+=dt;g.clock.minute+=dt/2;if(g.clock.minute>=1440){g.clock.minute-=1440;g.clock.ordinal++}
        cam.position.set(g.pos.x+3,2,g.pos.z+3);cam.lookAt(g.pos.x,1,g.pos.z);cam.updateMatrixWorld();part.update(dt);each?.(i)
      }
      return this
    },
    go([a,b]){const q=site.world([a,b]);g.pos.set(q.x,.1,q.z);return this}}
}
const scene=(q,test)=>q.part.place.scenes.find(test)

test('a place wakes when the player comes near and leaves nothing behind',()=>{
  for(const {id} of places){
    const q=world(id,spot[id],{minute:1000});q.g.pos.x+=600;q.run(1)
    assert.equal(q.part.place,null);assert.equal(q.scene.children.length,0)
    q.go(spot[id]).run(2);assert.equal(q.part.place?.id,id);assert.ok(q.part.place.size>0)
    assert.equal(q.g.ledger.living.visits['un-'+id],20814);assert.equal(q.g.saves,1)
    q.g.pos.x+=600;q.run(1);assert.equal(q.part.place,null);assert.equal(q.scene.children.length,0,id)
  }
})

test('never more than 40 people on High and 20 on Performance, at any hour of any day',()=>{
  const days=[{},{ordinal:20817},{ordinal:20819,friday:true},{ramadan:true,season:'Spring',sunset:1085},{rain:true,wet:1,season:'Monsoon'}]
  for(const {id} of places)for(const [quality,limit] of [['High',40],['Performance',20]]){
    let most=0
    for(const rest of days){
      const q=world(id,spot[id],{quality,minute:5,...rest});q.run(1)
      for(let m=0;m<1440;m+=60){
        q.g.clock.minute=m+1;q.g.clock.dark=m<330||m>1070?1:0;q.run(.4);most=max(most,q.part.place.size)
        for(const f of q.part.place.crowd.people)assert.ok(Number.isFinite(f.x+f.y+f.z+f.yaw),id+' '+f.role)
      }
      q.part.reset();assert.equal(q.scene.children.length,0)
    }
    assert.ok(most<=limit,id+' '+quality+' has '+most);assert.ok(most>=limit*.2,id+' '+quality+' has only '+most)
  }
})

test('whoever walks in Uttara and Nikunja walks on the ground and through nothing',()=>{
  for(const {id} of places){
    const q=world(id,spot[id],{minute:1110});q.run(1);let checked=0
    q.run(25,i=>{
      if(i%10)return
      for(const f of q.part.place.crowd.people){
        if(!f.member||f.y>2)continue
        // The stairs of the overbridge are no part of the plot.
        if(id==='rajlaxmi'&&f.y>.2&&abs(f.y-bridgeLevel(f.x,f.z))<.3){checked++;continue}
        const p=q.site.world([f.x,f.z]),h=floor(p.x,p.z,f.y+.05,.08);checked++
        assert.notEqual(h,null,id+': '+f.member.role+' walks into something at '+f.x.toFixed(1)+', '+f.z.toFixed(1))
        if(typeof h==='number')assert.ok(abs(h-f.y)<.45,id+': '+f.member.role+' floats at '+f.x.toFixed(1)+', '+f.z.toFixed(1)+' '+f.y.toFixed(2)+' over '+h.toFixed(2))
      }
    })
    assert.ok(checked>100,id)
  }
})

test('the rickshaw to the metro charges once, and nothing when the ride does not happen',()=>{
  const q=world('rajlaxmi',[25.1,4.2],{minute:1040});let to=null
  q.g.fastTravel=p=>{to=p;q.g.seat=null;q.g.pos.set(p.x,0,p.z);return true};q.run(3)
  const fare=Number(/৳(\d+)/.exec(q.part.prompt()[1])[1]);assert.match(q.part.prompt()[1],/Uttara North/);assert.ok(fare>=60&&fare<=110,'fare '+fare)
  q.part.interact();assert.ok(q.g.seat?.rickshaw);assert.equal(q.g.cash,900,'you pay on arrival')
  q.run(20);assert.ok(to);assert.equal(q.g.cash,900-fare);assert.equal(q.g.skipped,1);assert.equal(q.g.seat,null)
  // An entrance of Uttara North, on the side where you come from.
  assert.ok(hypot(to.x+3308,to.z+12151)<90,'arrives at '+to.x+', '+to.z);assert.equal(q.part.place,null);assert.equal(q.scene.children.length,0)

  const refused=world('rajlaxmi',[25.1,4.2],{minute:1040});refused.g.fastTravel=()=>false
  refused.run(3).part.interact();refused.run(20);assert.equal(refused.g.cash,900);assert.equal(refused.g.seat,null)
  const [u,v]=refused.site.local(refused.g.pos.x,refused.g.pos.z);assert.ok(hypot(u-25.1,v-4.1)<.5)
  const poor=world('rajlaxmi',[25.1,4.2],{minute:1040});poor.g.cash=40;poor.run(3).part.interact()
  assert.equal(poor.g.seat,null);assert.equal(poor.g.cash,40)
  assert.deepEqual([500,1000,3000].map(fareOf),[30,35,75])
})

test('carrom, tea, fish and the lost ball are there and end by themselves',()=>{
  const c=world('nikunja-2',[-6,4.25],{minute:1230});c.run(3);assert.ok(c.part.prompt());c.part.interact();assert.equal(c.part.holding,true)
  // The very first press comes too early on purpose and does not count.
  let shots=0;c.run(45,i=>{if(c.part.holding&&c.part.prompt()&&i%30===0){c.part.input('KeyE');if(!c.part.prompt())shots++}})
  assert.equal(shots,3);assert.equal(c.part.holding,false)
  // Whoever is taken away in the middle of a game is not held by it.
  const d=world('nikunja-2',[-6,4.25],{minute:1230});d.run(3);d.part.interact();d.go([20,12]).run(.5);assert.equal(d.part.holding,false)

  const t=world('nikunja-2',[-8.5,8.6],{minute:1230});t.run(3).part.interact();assert.ok(t.g.seat);assert.equal(t.g.cash,880)
  t.run(20);assert.equal(t.g.health,75);t.part.input('KeyW');assert.equal(t.g.seat,null)

  const f=world('nikunja-1',[5.4,-3.2],{minute:1010});f.g.pos.y=.34;f.run(3);let fed=0
  for(let i=0;i<5;i++){if(f.part.prompt()){fed++;f.part.interact()}f.run(6)}
  assert.equal(fed,3)

  const b=world('uttara-7',[8,13],{minute:1000});b.run(3);const cricket=scene(b,s=>s.lose);cricket.lose();let asked
  b.run(8,()=>{asked??=b.part.prompt()});const p=cricket.ball.position;b.go([p.x+.5,p.z]).run(.2)
  assert.match(b.part.prompt()[1],/ball/i);b.part.interact();b.run(6);assert.notEqual(cricket.phase,'lost')
})

test('the overbridge carries the player from the market to Sector 4',()=>{
  for(const quality of ['High','Performance']){
    const q=world('rajlaxmi',[13,16.9],{quality,minute:1110});q.run(1);let y=0,top=0
    for(let i=1;i<bridge.way.length;i++){
      const [a,b]=bridge.way[i-1],[c,d]=bridge.way[i],n=Math.ceil(hypot(c-a,d-b)/.12)
      for(let j=1;j<=n;j++){
        const p=q.site.world([a+(c-a)*j/n,b+(d-b)*j/n]);q.g.pos.x=p.x;q.g.pos.z=p.z;q.g.pos.y=y
        assert.equal(q.part.blocked(p.x,p.z),false,'at '+(a+(c-a)*j/n).toFixed(1)+', '+(b+(d-b)*j/n).toFixed(1))
        y=q.part.ground(p.x,p.z)??floor(p.x,p.z,y)??(b+(d-b)*j/n>74?.13:0);top=max(top,y);q.run(.05)
      }
    }
    assert.equal(top,bridge.deck);assert.ok(y<.2);assert.equal(q.part.place?.id,'rajlaxmi')
  }
})

test('one row for each place, and none of them blocks the residents of another site',()=>{
  const q=world('nikunja-1',spot['nikunja-1']),rows=q.part.rows()
  assert.equal(rows.length,5);assert.equal(new Set(rows.map(r=>r.id)).size,5)
  for(const r of rows){assert.ok(r.name&&r.tag&&r.info);assert.ok(q.part.act(r.id));assert.ok(q.g.waypoint)}
  assert.equal(q.part.act('something-else'),false)
  assert.equal(q.part.clears({host:true,a:{id:'nikunja-2'}}),true);assert.equal(q.part.clears({host:true,a:{id:'uttara-sector'}}),false);assert.equal(q.part.clears({host:true,a:{id:'tsc'}}),false)
})
