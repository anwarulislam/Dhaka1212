import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {readCity} from '../src/city.js'
import {sitesFor} from '../src/landmarks.js'
import {compileSite} from '../src/landmark-kit.js'
import {pedestrianSpace} from '../src/pedestrian-space.js'
import {area,cell,cut,doorways,edges,inside,onCampus,toLine,treeTrunk,unpack} from '../src/campus-plan.js'
import {fronts,land,piers,plans} from '../src/campus-land.js'
import {inPier,readCampus,solidsOf} from '../src/campus-ground.js'
import {metroGround} from '../src/metro-ground.js'
import {building} from '../src/campus-facades.js'
import {monuments} from '../src/campus-monuments.js'
import {createPen} from '../src/campus-pen.js'
import {gate,postOf} from '../src/campus-gates.js'
import {layoutSigns} from '../src/campus-signs.js'
import {sites as own} from '../src/landmark-campus.js'
import {campusPlan,createStroll,network} from '../src/campus-people.js'

const json=path=>JSON.parse(readFileSync(path,'utf8'))
const city=readCity(json('public/dhaka/streets.json')),sites=sitesFor(city),byId=new Map(sites.map(s=>[s.id,s]))
const data=json('public/dhaka/overlay/campus.json'),inventory=json('docs/living-dhaka/campus-inventory.json'),evidence=json('docs/living-dhaka/campus-evidence.json')
const cells=readCampus(data),all=[...cells.values()],houses=all.flatMap(c=>c.buildings)
const plansOf=new Map(sites.filter(s=>Math.hypot(s.x+700,s.z-3200)<1700).map(s=>[s,compileSite(s,false).blocks]))

// Everything that stands in the way, registered as the game does it.
const space=pedestrianSpace(city)
for(const c of all){
  space.register([],solidsOf(c).map(r=>r.map(([x,y])=>({x,y}))))
  const pen=createPen('shell')
  for(const b of c.buildings)building(pen,b)
  for(const m of c.mouths)gate(pen,m)
  for(const m of c.points)pen.with(m.x,0,m.z,m.yaw,()=>monuments[m.draw](pen,m))
  space.register([],pen.blocks.map(r=>r.map(([x,y])=>({x,y}))))
}
const trunks=[]
for(let i=0;i<data.trees.length;i+=4){
  const [x,z,k]=[data.trees[i]/10,data.trees[i+1]/10,data.trees[i+2]],r=treeTrunk(k)
  if(k!==5)trunks.push([{x:x-r,y:z-r},{x:x+r,y:z-r},{x:x+r,y:z+r},{x:x-r,y:z+r}])
}
space.register([],trunks)
// Inside a plot the plan of that site decides, elsewhere the streamed solids.
const free=(x,z)=>{
  for(const [s,plan] of plansOf)if(s.contains(x,z,.2))return plan.height(...s.local(x,z),0)!==null
  return space.canStand(x,z)&&(onCampus(x,z)||!!city.surface(x,z,3))
}
// Fill a window from one place in steps of half a metre and look at others.
function flood([x0,z0],[a,b,c,d]){
  const w=Math.round((c-a)*2)+1,h=Math.round((d-b)*2)+1,seen=new Uint8Array(w*h),queue=[]
  const visit=(i,j)=>{const k=j*w+i;if(i<0||j<0||i>=w||j>=h||seen[k])return;seen[k]=free(a+i/2,b+j/2)?1:2;if(seen[k]===1)queue.push(i,j)}
  visit(Math.round((x0-a)*2),Math.round((z0-b)*2))
  for(let q=0;q<queue.length;q+=2){const i=queue[q],j=queue[q+1];visit(i+1,j);visit(i-1,j);visit(i,j+1);visit(i,j-1)}
  return (x,z)=>seen[Math.round((z-b)*2)*w+Math.round((x-a)*2)]===1
}

test('the campus file holds sound shapes and says where they come from',()=>{
  assert.match(data.source,/OpenStreetMap/);assert.equal(data.licence,'ODbL 1.0')
  assert.ok(houses.length>430,houses.length+' buildings')
  assert.equal(new Set(houses.map(b=>b.i)).size,houses.length)
  for(const b of houses){
    assert.ok(b.l>=1&&b.l<=22,b.i)
    assert.ok(area(b.r[0])>4,b.i+' has a sound outline')
    for(const r of b.r.slice(1))assert.ok(area(r)<0&&r.every(p=>inside(b.r[0],...p)||toLine(...p,b.r[0]).d<.3),b.i+' court')
    if(b.d)assert.ok(toLine(b.d.x,b.d.z,b.r[0]).d<.3,b.i+' door in its wall')
  }
  assert.equal(data.trees.length%4,0);assert.equal(data.lamps.length%3,0)
  assert.ok(data.trees.every(Number.isInteger)&&data.lamps.every(Number.isInteger))
  for(const flat of land)assert.ok(Math.abs(area(unpack(flat)))>60)
  // The whole campus loads as one file, so it has to stay small.
  assert.ok(readFileSync('public/dhaka/overlay/campus.json').length<300e3)
})

test('the ground closes the seams beside older lawns and between carriageways',()=>{
  // Frayed grass runs along the open sides of the flat lawns of other sites.
  assert.ok(data.rims.length>8)
  for(const flat of data.rims){
    const ps=unpack(flat);assert.ok(ps.length>1&&flat.every(Number.isInteger))
    for(let i=1;i<ps.length;i++){
      const [a,b]=[ps[i-1],ps[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=(b[0]-a[0])/l,v=(b[1]-a[1])/l
      assert.ok(onCampus((a[0]+b[0])/2+v,(a[1]+b[1])/2-u),'open campus ground outside of the lawn at '+a)
    }
  }
  // Corners the street leaves dark. The tip of the Raju island is the largest.
  assert.ok(data.patches.length>=5)
  for(const flat of data.patches){
    const r=unpack(flat),x=r.reduce((n,p)=>n+p[0],0)/r.length,z=r.reduce((n,p)=>n+p[1],0)/r.length
    assert.ok(Math.abs(area(r))>2&&Math.abs(area(r))<40);assert.ok(!onCampus(x,z),'only where no ground is drawn')
    assert.ok(Math.min(...land.map(l=>toLine(x,z,unpack(l)).d))<9,'beside the campus')
  }
  for(const [k,n] of [['rims',data.rims.length],['patches',data.patches.length]])assert.ok(all.reduce((m,c)=>m+c[k].length,0)>=n,k+' reach the squares')
})

test('campus buildings keep off the asphalt and off every older landmark plot',()=>{
  const mine=new Set(own.map(s=>s.id)),old=sites.filter(s=>!mine.has(s.id)&&!s.remote)
  for(const b of houses)for(const [x,z] of b.r[0]){
    assert.ok(!city.surface(x,z,.6),b.i+' stands on a street at '+[x,z])
    const s=old.find(s=>s.contains(x,z,-.2))
    assert.ok(!s,b.i+' stands on the plot '+s?.id)
  }
})

test('nothing of the campus stands on the ground of the metro railway',()=>{
  for(const b of houses)for(const [x,z] of b.r[0])assert.ok(!metroGround(x,z,-.3,city),b.i+' at '+[x,z])
  for(const p of all.flatMap(c=>c.points))assert.ok(!metroGround(p.x,p.z,.5,city),p.id)
  for(let i=0;i<data.trees.length;i+=4)assert.ok(!metroGround(data.trees[i]/10,data.trees[i+1]/10,.3,city),'tree '+i/4)
  for(let i=0;i<data.lamps.length;i+=3)assert.ok(!metroGround(data.lamps[i]/10,data.lamps[i+1]/10,.1,city),'lamp '+i/3)
})

test('the arch over Nilkhet Road leaves both carriageways open',()=>{
  assert.equal(piers.length,3);assert.ok(data.points.some(p=>p.draw==='toron'))
  // `u` runs across the street. Traffic keeps to the left of the middle in two
  // lanes on each side, 3 m and 7.2 m away, and stops at the kerb at 9.7 m.
  const [x,z,,,yaw]=piers[0],at=(u,v=0)=>[x+Math.cos(yaw)*u+Math.sin(yaw)*v,z-Math.sin(yaw)*u+Math.cos(yaw)*v]
  for(const u of [3,7.2,9.7])for(const s of [-1,1])for(let v=-6;v<=6;v+=.5)for(const w of [-.95,0,.95])assert.ok(!inPier(...at(s*u+w,v),.12),'a car at '+s*u)
  for(const s of [-1,0,1])assert.ok(inPier(...at(s*13)),'pier '+s)
  assert.ok(city.surface(...at(3))&&city.surface(...at(-3)),'it spans a street')
})

test('the outside of every building, gate and statue can be drawn',()=>{
  let parts=0,most=0
  const labels=[]
  for(const c of all)for(const layer of ['shell','fine']){
    const pen=createPen(layer)
    for(const b of c.buildings)building(pen,b)
    for(const m of c.mouths)gate(pen,m)
    for(const m of c.points){assert.ok(monuments[m.draw],m.id+' has a drawing');pen.with(m.x,0,m.z,m.yaw,()=>monuments[m.draw](pen,m))}
    parts+=pen.count;most=Math.max(most,pen.count)
    for(const r of pen.blocks)assert.ok(r.flat().every(Number.isFinite),c.key)
    if(layer==='shell'){
      for(const [points] of pen.roofs)assert.ok(points.flat().every(Number.isFinite))
      const {cells:places,wide,tall}=layoutSigns(pen.signs)
      assert.equal(places.length,pen.signs.length);assert.ok(tall<=4096)
      for(const [i,p] of places.entries())for(const q of places.slice(i+1))assert.ok(p.x+p.w<=q.x||q.x+q.w<=p.x||p.y+p.h<=q.y||q.y+q.h<=p.y,'boards overlap on the sheet')
      for(const p of places)assert.ok(p.x+p.w<=wide)
      labels.push(...pen.signs.map(s=>s.label))
    }
  }
  assert.ok(parts>120e3&&parts<330e3,parts+' parts');assert.ok(most<26e3,most+' parts in one square')
  assert.ok(labels.filter(l=>/[ঀ-৿]/.test(l)).length>90)
  // Numbers inside Bangla text are Bangla numbers.
  for(const l of labels)for(const line of l.split('\n'))if(/[ঀ-৿]/.test(line))assert.doesNotMatch(line,/[0-9]/,line)
})

const door=id=>{const {d}=houses.find(b=>b.i===id);return [d.x+d.nx*1.5,d.z+d.nz*1.5]}
test('a visitor can walk from cluster to cluster, through gates and into the courts',()=>{
  // North: TSC, Hakim Chattar, Arts, library, Madhur, Charukala, the Mall.
  const north=flood([-433.2,3078.4],[-1010,2560,-380,3130])
  for(const [name,x,z] of [['Raju circle',-452,3050],['Hakim Chattar',-506,3017],['Arts Building',-736,2978],['library',-567,2915],['Madhur Canteen',-653.4,2825.7],['DUCSU',-653.5,2852],['mosque door',-539.4,2838],['tomb garden',-489,2775],['Business Studies',-826,2777.5],['court of Business Studies',-733,2769],['registrar',...door('registrar')],['Mall',-885,2840],['Social Sciences',-606,2842]])
    assert.ok(north(x,z)||north(x+.5,z)||north(x,z+.5),name+' can be reached')
  // South-west: both old halls with courts and ponds.
  const west=flood([-632,3553],[-1040,3220,-470,3600])
  for(const [name,x,z] of [['Salimullah Hall, gate road',-946.4,3513.5],['its west court',-985,3420],['its east court',-905,3420],['the covered walk',-945.5,3410],['Jagannath Hall, pond',-633,3424],['its northern court',-650,3354],['its southern court',-642,3509],['field',-540,3400]])
    assert.ok(west(x,z)||west(x+.5,z)||west(x,z+.5),name+' can be reached')
  // South-east: Doyel, annexe, Curzon, the pond between the halls.
  const east=flood([26,3580],[-200,3500,520,3890])
  for(const [name,x,z] of [['Mokarram Bhaban',-102.5,3576],['Curzon Hall',194,3659],['bank of the shared pond',214,3802],['far bank',306.8,3800]])
    assert.ok(east(x,z)||east(x+.5,z)||east(x,z+.5),name+' can be reached')
})

test('nearly every door on campus can be reached on foot from a street',()=>{
  // The compile script fills the whole campus. Its result is in the record.
  const shut=inventory.structures.filter(v=>v.approach.startsWith('door')&&/cannot be reached/.test(v.note))
  assert.equal(shut.length,0)
  let near=0,doors=0
  for(const b of houses)if(b.d){doors++;if([.9,1.2,1.6].some(o=>free(b.d.x+b.d.nx*o,b.d.z+b.d.nz*o)))near++}
  assert.ok(near>doors*.985,near+' of '+doors+' doors have room in front')
})

test('gates stand open and wide enough for a person',()=>{
  const mouths=all.flatMap(c=>c.mouths)
  assert.ok(mouths.length>80);assert.ok(mouths.filter(m=>m.style).length>=9)
  for(const m of mouths){
    let way=0
    for(let u=-m.w/2;u<=m.w/2;u+=.1)if([-.6,-.3,0,.3,.6].every(o=>space.canStand(m.x-m.n[1]*u+m.n[0]*o,m.z+m.n[0]*u+m.n[1]*o)))way+=.1
    assert.ok(way>.75,(m.en||'opening')+' at '+[m.x,m.z]+' leaves '+way.toFixed(1)+' m');assert.ok(postOf(m)>0)
  }
  // Street stalls and lamps stay off the pavement in front of them.
  assert.ok(fronts.length>40&&fronts.every(f=>f.length===3&&f[2]>10))
})

test('walls and trees leave the lanes free',()=>{
  const ways=data.ways.map(([k,w,flat])=>({kind:data.surfaces[k],w:w/10,ps:unpack(flat)})).filter(w=>w.kind==='lane')
  assert.ok(ways.length>60)
  let bad=0,n=0
  for(const w of ways)for(let i=1;i<w.ps.length;i++){
    const [a,b]=[w.ps[i-1],w.ps[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1])
    for(let t=.5;t<l;t+=1){n++;const x=a[0]+(b[0]-a[0])*t/l,z=a[1]+(b[1]-a[1])*t/l;if(!free(x,z))bad++}
  }
  assert.ok(bad<n*.012,bad+' of '+n+' metres of lane are blocked')
})

test('passages open the wall where a way leads through a house',()=>{
  const old=houses.find(b=>b.i==='sm'),court=old.r[1],front=old.p[0]
  assert.equal(old.r.length,2,'both courts of Salimullah Hall are one, with a covered walk between')
  assert.ok(inside(court,-985,3420)&&inside(court,-905,3420))
  const wall=edges(old.r[0]).find(e=>doorways(e,[front]).length)
  assert.ok(wall&&wall.nz>.9,'the way in lies in the south front')
  for(const id of ['jh-deb','jh-jyotirmoy'])assert.ok(houses.find(b=>b.i===id).r.length===1,id+' is open to the east')
  assert.ok(houses.filter(b=>b.p.length).length>=8)
})

test('the plots of our own sites know the walls that stand on them',()=>{
  assert.deepEqual(own.map(s=>s.id).sort(),['dhakagate','dumosque','fbs','jagannath','mokarram','ruqayyah','smhall'])
  for(const {id} of own){
    const s=byId.get(id),plan=plansOf.get(s)
    assert.equal(plans[id].length%6,0);assert.ok(/[ঀ-৿]/.test(s.bn),id)
    // Benches, beds and people stand clear of walls, trees and each other.
    const bare=compileSite({...s,build(){}},false).blocks,mine=compileSite({...s,layout:undefined},false)
    for(const e of mine.blocks.elements)if(e.y+e.h>.29)for(const a of [-.96,-.5,0,.5,.96])for(const b of [-.96,0,.96]){
      const u=e.x+e.c*a*e.w+e.s*b*e.d,v=e.z-e.s*a*e.w+e.c*b*e.d
      assert.notEqual(bare.height(u,v,0,.03),null,id+' has a thing in a wall or tree at '+[u,v])
    }
    for(const p of mine.people)assert.notEqual(plan.height(p.x,p.z,0,.18),null,id+' has a person in a wall at '+[p.x,p.z])
    for(const e of [...mine.people,...mine.blocks.elements]){
      const p=s.world([e.x,e.z]),h=houses.find(b=>inside(b.r[0],p.x,p.z)&&!b.r.slice(1).some(r=>inside(r,p.x,p.z)))
      assert.ok(!h,id+' puts something inside '+h?.i+' at '+[e.x,e.z])
    }
    assert.notEqual(plan.height(...s.spawn,0),null,id+' spawn');assert.notEqual(plan.height(...s.meet,0),null,id+' host')
    for(const o of sites)if(o!==s&&!o.remote){
      const [x,z]=[o.x-s.x,o.z-s.z]
      if(Math.hypot(x,z)>s.radius+o.radius)continue
      for(let u=-s.w/2;u<=s.w/2;u+=2)for(let v=-s.d/2;v<=s.d/2;v+=2){const p=s.world([u,v]);assert.ok(!o.contains(p.x,p.z),id+' overlaps '+o.id)}
    }
  }
  const at=(id,x,z)=>plansOf.get(byId.get(id)).height(...byId.get(id).local(x,z),0)
  assert.equal(at('smhall',-946.4,3480),0,'way in');assert.equal(at('smhall',-985,3468.3),null,'wall of its south wing')
  assert.equal(at('smhall',-985,3412),0,'court');assert.equal(at('jagannath',-663.8,3494.9),null,'wall of the southern house')
  assert.equal(at('jagannath',-660,3398.6),null,'pond');assert.equal(at('dumosque',-512.8,2773),null,'nobody steps on the grave')
  assert.equal(at('dumosque',-475,2777.7),0,'through the portico')
})

test('the inventory says what the game really shows',()=>{
  const list=inventory.structures,drawn=new Set(houses.filter(b=>b.g!=='beside').map(b=>b.i)),shown=new Set(sites.map(s=>s.id)),count={}
  assert.equal(new Set(list.map(v=>v.id)).size,list.length)
  for(const v of list){
    assert.ok(['located','blocked out','modelled','reviewed'].includes(v.status),v.id)
    if(v.site)assert.ok(shown.has(v.site),v.id+' names a site that exists')
    else assert.equal(drawn.has(v.id),v.status!=='located',v.id+' is '+v.status)
    if(v.status==='modelled'||v.status==='reviewed')assert.ok(v.site||v.sources.some(s=>/photograph/.test(evidence.sources[s].kind))||v.storeysFrom==='measured',v.id+' has evidence of its own')
    assert.ok(v.sources.length&&v.sources.every(s=>evidence.sources[s]),v.id+' sources');assert.ok(['public','students','restricted','unknown'].includes(v.access),v.id)
  }
  for(const p of inventory.points)assert.equal(data.points.some(q=>q.id===p.id)||shown.has(p.site),p.status!=='located',p.id)
  for(const v of [...list,...inventory.points,...inventory.unlocated])count[v.status]=(count[v.status]||0)+1
  const totals=Object.values(inventory.totals)
  for(const [k,n] of Object.entries(count))assert.equal(totals.reduce((a,t)=>a+t[k],0),n,k)
  assert.equal(drawn.size,list.filter(v=>v.status!=='located'&&!v.site).length)
  // The houses of other institutes between the parts of the campus are plain,
  // carry no name and are not counted.
  const others=houses.filter(b=>b.g==='beside')
  assert.ok(others.length>10&&others.every(b=>!b.b&&!list.some(v=>v.id===b.i)))
  // The nine sites that were there before keep their ids.
  for(const id of ['curzon','tsc','arts','library','doyel','minar','charukala','modhu','hakim'])assert.ok(shown.has(id),id)
})

test('students keep to the ways, walk at a human pace and stay out of walls',()=>{
  const lines=data.ways.filter(w=>!w[3]).map(([k,w,flat])=>({surface:data.surfaces[k],w:w/10,ps:unpack(flat)})),doors=houses.filter(b=>b.d&&b.g!=='beside').map(b=>b.d),net=[...network(lines,doors)]
  const job=network(lines,doors);let step
  do step=job.next();while(!step.done)
  const ways=step.value,long=ways.filter(w=>w.l>25)
  assert.ok(net.length>1&&ways.length>400&&ways.filter(w=>w.door).length>200)
  const stroll=createStroll({free,far:()=>false}),last=new Map()
  for(let i=0;i<36;i++)stroll.add({x:0,z:0,yaw:0},long[i*3%long.length],6,{pal:i%3?null:{x:0,z:0,yaw:0}})
  let n=0,off=0,stuck=0
  for(let k=0;k<20*150;k++){
    stroll.update(1/20,null)
    if(k%10)continue
    for(const m of stroll.list)for(const p of [m.p,m.pal])if(p){
      n++
      const d=Math.min(...ways.filter(w=>p.x>w.b[0]-4&&p.x<w.b[2]+4&&p.z>w.b[1]-4&&p.z<w.b[3]+4).map(w=>toLine(p.x,p.z,w.ps,false).d-w.half))
      if(d>.4)off++
      if(!free(p.x,p.z))stuck++
      const q=last.get(p);if(q)assert.ok(Math.hypot(p.x-q[0],p.z-q[1])<.5*2.4,'nobody jumps')
      last.set(p,[p.x,p.z])
    }
  }
  assert.equal(stroll.list.length,36);assert.ok(off<n*.01,off+' of '+n+' beside the way');assert.ok(stuck<n*.02,stuck+' of '+n+' in a wall')
  const noon=campusPlan({minute:660}),night=campusPlan({minute:1400}),rain=campusPlan({minute:660,rain:true})
  assert.ok(noon.walkers>night.walkers&&rain.walkers<noon.walkers&&!rain.groups)
  assert.ok(campusPlan({minute:660},'Performance').walkers<noon.walkers)
})

test('one square of the campus stays a square',()=>{
  for(const c of all){
    assert.equal(c.x,c.i*cell);assert.ok(c.buildings.length<60)
    for(const r of c.base)for(const [x,z] of r)assert.ok(x>=c.x-.2&&x<=c.x+cell+.2&&z>=c.z-.2&&z<=c.z+cell+.2)
  }
  // Cutting along a line loses no ground.
  const ring=[[0,0],[10,0],[10,10],[6,10],[6,4],[4,4],[4,10],[0,10]],parts=[p=>p[1]-5,p=>5-p[1]].flatMap(f=>cut(ring,f))
  assert.equal(parts.length,3);assert.ok(Math.abs(parts.reduce((n,p)=>n+Math.abs(area(p)),0)-Math.abs(area(ring)))<1e-6)
})
