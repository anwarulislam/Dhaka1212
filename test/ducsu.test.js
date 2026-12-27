// DUCSU Bhaban and Modhur Canteen as places: apart from each other, open to
// the street, every room and every chair within reach on foot.
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {floorAt,heightAt,onFoot,sites,stopOf,town,wallsOf} from './election-lab.js'
import {compileSite} from '../src/landmark-kit.js'
import {nets,treads,wayTo} from '../src/election-ways.js'
import {texts,process as notice,madhur as bust} from '../src/ducsu-panels.js'
import {benchPlan} from '../src/freedom-seats.js'
import {places} from '../src/neighbourhood.js'
import * as ducsu from '../src/ducsu-plan.js'
import * as madhur from '../src/madhur-plan.js'

const {hypot,abs,sin,cos}=Math,all=sites(),D=all.get('ducsu'),M=all.get('modhu')
// From the road beside the site to a point, by the net the people use.
const reach=(id,to,from='road')=>{const a=nets[id].points[from];return stopOf(id,[a,...wayTo(id,a,to)],{y:floorAt(id,...a)})}
const corners=(s,w=s.w/2,d=s.d/2)=>[[-w,-d],[w,-d],[w,d],[-w,d]].map(p=>s.world(p))

test('DUCSU Bhaban and Modhur Canteen are two sites, each with its own way in',()=>{
  assert.ok(D&&M);assert.equal(M.name,'Modhur Canteen');assert.equal(M.bn,'মধুর ক্যান্টিন')
  const between=(p,q)=>hypot(p.x-q.x,p.z-q.z)
  assert.ok(between(D.world([ducsu.gate.u,ducsu.gate.v]),M.world([0,madhur.hall.v[1]]))>45,'the gate of one and the door of the other')
  assert.ok(between(D.target,M.target)>25,'their pins on the map')
  // The outlines on the map have their middles about 65 metres apart.
  const [a,b]=[D.world([-6.35,-12.75]),M.world([0,-2])]
  assert.ok(abs(between(a,b)-65)<6,'the middles are '+between(a,b).toFixed(1)+' m apart')
  // No wall of one reaches into the ground of the other or of the TSC.
  const boxOf=s=>{const c=corners(s);return [Math.min(...c.map(p=>p.x)),Math.max(...c.map(p=>p.x)),Math.min(...c.map(p=>p.z)),Math.max(...c.map(p=>p.z))]}
  for(const [s,t] of [[D,M],[M,D],[D,all.get('tsc')],[M,all.get('tsc')]]){
    const [x0,x1,z0,z1]=boxOf(t)
    for(const e of wallsOf(s.id).blocks.elements){
      if(e.h<.3)continue
      const p=s.world([e.x,e.z])
      assert.ok(p.x<x0||p.x>x1||p.z<z0||p.z>z1||t.id==='tsc'&&hypot(p.x-t.x,p.z-t.z)>40,s.id+' stands in '+t.id+' at '+[e.x,e.z].map(v=>v.toFixed(1)))
    }
  }
})

test('the two buildings keep clear of the mapped roads',()=>{
  const lanes=[]
  for(const s of [D,M])for(const {start:a,end:b,width} of town().nearby(s.x,s.z,160))lanes.push([s,a,b,width])
  assert.ok(lanes.length)
  for(const [s,a,b,w] of lanes){
    const n=Math.ceil(hypot(a.x-b.x,a.z-b.z))
    for(let i=0;i<=n;i++){
      const [u,v]=s.local(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n)
      if(abs(u)>s.w/2||abs(v)>s.d/2)continue
      assert.notEqual(heightAt(s.id,u,v,0,Math.min(1.1,w/4)),null,s.id+' blocks a road at '+u.toFixed(1)+', '+v.toFixed(1))
    }
  }
})

test('every room of DUCSU Bhaban can be walked to from the road',()=>{
  const rooms={gate:[ducsu.gate.u,ducsu.gate.v+.3],lobby:[15.15,-4.4],corridor:[9.6,-4.6],office:[9.1,-2],passage:[2.4,-.6],hall:[2.4,7],collection:[16.6,-8.3],stage:[19.6,1.35],kiosk:[ducsu.kiosk.u,ducsu.kiosk.v+1.05]}
  for(const [name,p] of Object.entries(rooms)){
    assert.equal(reach('ducsu',p),null,name)
    assert.equal(stopOf('ducsu',[p,...wayTo('ducsu',p,nets.ducsu.points.road)],{y:floorAt('ducsu',...p)}),null,'back from '+name)
  }
  // The museum has a door of its own on the west side, as photographed.
  const {west,u}=ducsu.collection
  assert.equal(stopOf('ducsu',[[u[1]+2.6,west.v],[u[1]-1,west.v]]),null,'the west door of the collection')
})

test('one can stand in front of every panel, board and desk',()=>{
  const points=[...ducsu.panels,ducsu.notice,ducsu.seatBoard].map(p=>[p.id||'board',p.u+sin(p.yaw)*.8,p.v+cos(p.yaw)*.8])
  points.push(['kiosk',ducsu.kiosk.u,ducsu.kiosk.v+1.05])
  for(const [name,u,v] of points){
    const y=floorAt('ducsu',u,v)
    assert.ok(abs((heightAt('ducsu',u,v,y)??9)-y)<.05,name+' at '+u.toFixed(2)+', '+v.toFixed(2))
    assert.ok(onFoot('ducsu',nets.ducsu.points.road)(u,v,y),'the way to '+name)
  }
  assert.ok(abs(heightAt('modhu',madhur.bust.u,madhur.bust.v-.95,madhur.F)-madhur.F)<.05,'in front of the bust')
  assert.ok(onFoot('modhu',nets.modhu.points.road)(madhur.bust.u,madhur.bust.v-.95,madhur.F),'the way to the bust')
})

test('the canteen keeps its counter, its benches and its way through the middle',()=>{
  assert.ok(places.some(p=>p.site==='modhu'&&p.point.join()==='0,-5,0.44'),'the counter in the city guide')
  assert.equal(stopOf('modhu',[[0,13.6],[0,-5],[0,13.6]]),null)
  assert.ok(abs(heightAt('modhu',0,-5,madhur.F)-madhur.F)<.05)
  // Somebody to talk to stands on the floor, not in a wall.
  const {people}=wallsOf('modhu')
  assert.ok(people.length>=4)
  for(const p of people)assert.ok(abs((heightAt('modhu',p.x,p.z,p.y,.15)??9)-p.y)<.12,'a person at '+p.x+', '+p.z)
  assert.notEqual(heightAt('modhu',...M.meet),null);assert.notEqual(heightAt('ducsu',...D.meet),null)
  const benches=benchPlan('modhu')
  assert.equal(benches.length,2)
  for(const {x,z} of benches){
    assert.equal(stopOf('modhu',[[0,14],[x,14],[x,z+.9]]),null,'the way to a bench')
    assert.equal(heightAt('modhu',x,z,0),null,'a bench to sit on')
  }
})

test('a visitor reaches the canteen chairs, each between its table and the aisle',()=>{
  // Two chairs on the far side of a terrace table can only be reached over
  // the planter, so nobody is ever sent to them.
  const far=['t8-1','t10-0']
  let free=0
  for(const c of madhur.chairs){
    if(far.includes(c.id))continue
    assert.equal(reach('modhu',c.out),null,c.id)
    assert.notEqual(heightAt('modhu',c.u,c.v,madhur.F,.2),null,c.id+' stands in something')
    free++
  }
  assert.ok(free>=36,free+' chairs')
  for(const t of madhur.tables)for(const p of madhur.visitOf(t))assert.equal(reach('modhu',[p.u,p.v]),null,'a stop at table '+t.n)
})

test('the ways that people take lead through doors, in both directions',()=>{
  for(const [id,net] of Object.entries(nets)){
    for(const [k,p] of Object.entries(net.points))assert.notEqual(heightAt(id,...p,treads[id](...p)),null,id+' '+k)
    for(const link of net.links.split(' '))for(const [a,b] of [link.split('-'),link.split('-').reverse()]){
      const p=net.points[a],q=net.points[b]
      assert.ok(p&&q,link);assert.equal(stopOf(id,[p,q],{y:treads[id](...p)}),null,id+' '+a+' to '+b)
    }
  }
  // The quick answer for the height underfoot agrees with the real floor.
  for(const id of ['ducsu','modhu'])for(const p of Object.values(nets[id].points))assert.ok(abs(heightAt(id,...p,treads[id](...p))-treads[id](...p))<.2,id+' '+p)
})

test('every history panel has a year, both languages and a source',()=>{
  assert.deepEqual(ducsu.panels.map(p=>p.id).sort(),Object.keys(texts).sort())
  for(const [id,t] of Object.entries(texts)){
    assert.match(t.year,/[০-৯]{4}|[০-৯]{4}–/,id);assert.equal(t.bn.length,2);assert.equal(t.en.length,2)
    assert.match(t.source,/The Daily Star|Prothom Alo|Banglapedia|Dhaka Tribune|BSS/,id)
    assert.ok(!/[0-9A-Za-z]/.test(t.bn.join('')),id+' has Latin letters or digits in its Bangla')
    assert.ok(t.bn[1].length<330&&t.en[1].length<420,id+' is short enough for a panel')
  }
  for(const word of ['language','upsurge','war','poll2019','poll2025'])assert.ok(texts[word],word)
  assert.match(bust.en[1],/26 March 1971/);assert.match(bust.source,/2013|2014/)
  assert.match(notice.en,/fictional/i);assert.match(notice.bn,/কাল্পনিক/);assert.match(notice.en,/2025/)
})

// Boxes that a room does not light, although they stand in it, look like
// dark bars from outside that stick through the wall.
test('nothing from outside sticks through a wall into a room',()=>{
  const inside=[['ducsu',-7,8.55,.5,3.85,1.9,13.4],['ducsu',5.3,13,.5,3.55,-2.95,1.4],['ducsu',-6.5,13.2,.5,3.55,-5.7,-3.3],['ducsu',13.5,16.8,.5,3.55,-5.7,-1.8],['ducsu',14.85,21.9,.5,3.55,-17,-6.1],['modhu',-3.9,3.9,.6,4,-8.6,7.2]]
  const m=new T.Matrix4(),b=new T.Box3(),unit=new T.Box3(new T.Vector3(-.5,-.5,-.5),new T.Vector3(.5,.5,.5))
  for(const id of ['ducsu','modhu']){
    const chunk=compileSite(all.get(id),true)
    let seen=0
    for(const mesh of chunk.node.children){
      if(!mesh.isInstancedMesh||mesh.userData.primitive!=='box')continue
      const room=mesh.geometry.attributes.roomSize.array
      for(let i=0;i<mesh.count;i++){
        mesh.getMatrixAt(i,m);b.copy(unit).applyMatrix4(m)
        for(const [site,u0,u1,y0,y1,v0,v1] of inside)if(site===id&&b.max.x>u0&&b.min.x<u1&&b.max.y>y0&&b.min.y<y1&&b.max.z>v0&&b.min.z<v1){
          seen++
          assert.ok(room[i*4]>0,id+' box '+[b.min.x,b.min.y,b.min.z].map(v=>v.toFixed(2))+' to '+[b.max.x,b.max.y,b.max.z].map(v=>v.toFixed(2)))
        }
      }
    }
    assert.ok(seen>60,id+' has furniture')
  }
})

// Two faces in one plane that look the same way flicker as soon as their
// colour or their light differs. Hidden ones do not matter.
test('no two faces lie in one plane where a visitor can see them',()=>{
  const m=new T.Matrix4(),b=new T.Box3(),unit=new T.Box3(new T.Vector3(-.5,-.5,-.5),new T.Vector3(.5,.5,.5)),tone=new T.Color(),turn=new T.Euler(),q=new T.Quaternion(),p=new T.Vector3(),size=new T.Vector3()
  const square=v=>abs(v/(Math.PI/2)-Math.round(v/(Math.PI/2)))<.004,ends=['min','max'],keys=['x','y','z']
  for(const id of ['ducsu','modhu']){
    const boxes=[]
    for(const mesh of compileSite(all.get(id),true).node.children){
      if(!mesh.isInstancedMesh||mesh.userData.primitive!=='box')continue
      const {finish,roomSize,roomCenter}=mesh.geometry.attributes
      for(let i=0;i<mesh.count;i++){
        mesh.getMatrixAt(i,m);m.decompose(p,q,size);turn.setFromQuaternion(q);mesh.getColorAt(i,tone);b.copy(unit).applyMatrix4(m)
        boxes.push({min:b.min.toArray(),max:b.max.toArray(),flat:square(turn.x)&&square(turn.y)&&square(turn.z),look:[tone.getHex(),finish.getX(i),...[0,1,2].map(k=>roomSize.getComponent(i,k)+roomCenter.getComponent(i,k))].join()})
      }
    }
    const inside=(o,v)=>v[0]>o.min[0]&&v[0]<o.max[0]&&v[1]>o.min[1]&&v[1]<o.max[1]&&v[2]>o.min[2]&&v[2]<o.max[2]
    for(let i=0;i<boxes.length;i++)for(let j=i+1;j<boxes.length;j++){
      const a=boxes[i],c=boxes[j]
      if(!a.flat||!c.flat||a.look===c.look)continue
      for(let k=0;k<3;k++)for(const end of ends){
        // From below only what is over one's head.
        if(abs(a[end][k]-c[end][k])>.0018||k===1&&end==='min'&&a.min[1]<1.7)continue
        const [x,y]=[0,1,2].filter(n=>n!==k),lo=[x,y].map(n=>Math.max(a.min[n],c.min[n])),hi=[x,y].map(n=>Math.min(a.max[n],c.max[n]))
        if(hi[0]-lo[0]<.02||hi[1]-lo[1]<.02||(hi[0]-lo[0])*(hi[1]-lo[1])<.012)continue
        // Step back from the shared part: is there room to look at it?
        for(let g=.1;g<1;g+=.2)for(let h=.1;h<1;h+=.2){
          const v=[0,0,0];v[x]=lo[0]+(hi[0]-lo[0])*g;v[y]=lo[1]+(hi[1]-lo[1])*h
          let t=.004;for(;t<.35;t+=.05){v[k]=a[end][k]+(end==='max'?t:-t);if(v[1]<.01||boxes.some(o=>o!==a&&o!==c&&inside(o,v)))break}
          assert.ok(t<.35,`${id}: two faces at ${keys[k]} ${a[end][k].toFixed(3)} near ${v.map(n=>n.toFixed(2))}`)
        }
      }
    }
    assert.ok(boxes.length>800,id+' '+boxes.length+' boxes')
  }
})

test('a far view of each building stays small',()=>{
  const cost=(id,draw)=>{let n=0;compileSite(all.get(id),draw).node.traverse(o=>{if(o.isMesh)n+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3*(o.isInstancedMesh?o.count:1)});return n}
  for(const id of ['ducsu','modhu']){
    const near=cost(id,true),far=cost(id,'shell')
    assert.ok(near<70000,id+' '+near+' triangles near');assert.ok(far<near*.1,id+' '+far+' of '+near+' triangles from afar')
  }
})
