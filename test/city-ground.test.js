import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {readCity} from '../src/city.js'
import {districtMesh} from '../src/city-road.js'
import {renderProfile} from '../src/render-profile.js'
import {frontages,CELL} from '../src/city-build-plots.js'
import {areaOf,clearOf,cutBack,least,meets,samples} from '../src/city-build-cut.js'
import {facesTwin,inMedian,medianAt} from '../src/median.js'
import {metroGround,reserveMetro} from '../src/metro-ground.js'
import {sitesFor} from '../src/landmarks.js'
import {onCampus,treeTrunk} from '../src/campus-plan.js'
import {footpathWidth,rideSurface} from '../src/ride-footpaths.js'
import {streetLayout} from '../src/city-life-props.js'
import {pedestrianSpace} from '../src/pedestrian-space.js'
import {boxes,parkTrees} from '../src/park-trees.js'

const file=f=>readFileSync(new URL('../public/dhaka/'+f,import.meta.url))
const town=()=>readCity(JSON.parse(file('streets.json')))
const city=town(),{floor,hypot,max,min}=Math
const mesh=(x,z,on=()=>{})=>{const g=districtMesh(city,{x,z},renderProfile({quality:'High'}));let s;do{s=g.next();on()}while(!s.done);return s.value}
// Metres from the nearest kerb, below zero on the asphalt.
const kerb=(x,z)=>min(...[...city.nearby(x,z,30)].map(e=>{const u=x-e.start.x,v=z-e.start.z,k=max(0,min(1,(u*e.dx+v*e.dz)/e.length**2));return hypot(u-k*e.dx,v-k*e.dz)-e.width/2}))

test('the strip of a divided road is a bed at the height people walk on',()=>{
  for(const [name,x,z] of [['Uttara highway',84,-11095],['Rabindra Sarani',-234,-11984]]){
    const {position,normal,spot}=mesh(x,z).beds.attributes
    assert.ok(position.count>2000,name+' has '+position.count/4+' beds')
    let odd=0,all=0
    for(let i=0;i<position.count;i+=4){
      const px=[0,1,2,3].reduce((s,k)=>s+position.getX(i+k)/4,0),pz=[0,1,2,3].reduce((s,k)=>s+position.getZ(i+k)/4,0)
      if(hypot(px-x,pz-z)>85)continue
      const y=[0,1,2,3].reduce((s,k)=>s+position.getY(i+k)/4,0),gap=kerb(px,pz),where=name+' '+px.toFixed(1)+', '+pz.toFixed(1)
      assert.ok(gap>-.05,'a bed on the asphalt at '+where)
      assert.ok(normal.getY(i)>.2&&spot.getX(i)>0,'a bed upside down at '+where)
      // game.js: .13 on whatever lies within 2.44 m of a kerb, else -.02. The
      // bed slopes where the game has a step, so a few pieces lie between.
      all++;if(Math.abs(y-(gap<2.44?.13:-.02))>.03){odd++;assert.ok(y>-.03&&y<.14&&gap>1.8&&gap<2.8,'feet and grass apart at '+where+', '+y.toFixed(2))}
    }
    assert.ok(all>300&&odd/all<.4,name+' '+odd+' of '+all)
  }
  // A lane of the old town and a single road have none, and still a mesh.
  assert.equal(mesh(898,5556).beds.index.count,0)
})

test('a median is as wide from both sides, and no plot is built on one',()=>{
  let sides=0
  for(const e of city.nearby(84,-11095,900))for(const side of [1,-1]){
    if(!facesTwin(city,e,side))continue
    sides++
    const wide=medianAt(city,e,side,e.length/2);if(!wide)continue
    const s=side*(e.width/2+wide+.6),u=e.dx/e.length,v=e.dz/e.length
    assert.ok(city.surface((e.start.x+e.end.x)/2-v*s,(e.start.z+e.end.z)/2+u*s,0),'no carriageway behind the strip of '+e.name)
  }
  assert.ok(sides>40,sides+' sides')
  for(let i=-3;i<=3;i++)for(let j=-6;j<=6;j++)for(const l of frontages(city,floor(84/CELL)+i,floor(-11095/CELL)+j)){
    const x=l.x-l.fx*l.d/2,z=l.z-l.fz*l.d/2
    assert.ok(!inMedian(city,x,z,[...city.nearby(x,z,40)]),'a house on the median at '+x.toFixed(0)+', '+z.toFixed(0))
  }
})

test('no hedge closes a median where a two-wheeler could get across',()=>{
  const here=town();here.footpaths=pedestrianSpace(here);here.kerbProps=[]
  const lay=streetLayout(here),g={city:here,body:{type:'bike'},yaw:0,pos:{x:0,y:0,z:0},landmarks:{height:()=>0},traffic:{walkers:[]},motion:{}}
  let hedges=0
  for(const e of here.nearby(300,-11000,1700))for(const p of lay(e)){
    if(p.type!=='bed'||!p.hedge)continue
    const u=e.dx/e.length,v=e.dz/e.length,X=p.x-e.start.x,Z=p.z-e.start.z,s=X*u+Z*v,side=Math.sign(Z*u-X*v),wide=medianAt(here,e,side,s)
    if(!wide)continue
    hedges++;g.yaw=Math.atan2(v*side,-u*side)
    const across=(at,list)=>{here.kerbProps=list;for(let t=e.width/2-1;t<e.width/2+wide+1;t+=.12)if(!rideSurface(g,e.start.x+u*at-v*side*t,e.start.z+v*at+u*side*t,.3))return false;return true}
    if(across(s,[]))assert.ok([-2.7,2.7,-3,3].some(d=>across(s+d,lay(e))),'closed at '+p.x.toFixed(0)+', '+p.z.toFixed(0))
  }
  assert.ok(hedges>200,hedges+' hedges')
})

test('a road tile pauses often enough, also along a street of a kilometre',()=>{
  // Every drawn piece of kerb asks once whether it lies at the water. Road 11
  // used to do all of its 1,600 pieces between two pauses.
  const ask=city.isWater;let asked=0,most=0
  city.isWater=(...p)=>{asked++;return ask(...p)}
  try{for(const [x,z] of [[894,-3382],[960,-3452],[-2182,-480]])mesh(x,z,()=>{most=max(most,asked);asked=0})}finally{city.isWater=ask}
  assert.ok(most>0&&most<330,most+' pieces in one step')
})

test('a house in the way of a street is cut back to its free part',()=>{
  const V=(...p)=>p.map(([x,y])=>new T.Vector2(x,y)),house=V([0,0],[30,0],[30,14],[0,14])
  const street={start:{x:-50,z:-4},end:{x:80,z:-4},dx:130,dz:0,length:130,width:6},plot={x:30,z:7,w:10,d:8,fx:1,fz:0}
  const cut=cutBack(house,[street],[plot])
  assert.ok(clearOf(cut,street)>=8.05&&!meets(cut,plot,.1)&&areaOf(cut)>least&&areaOf(cut)<areaOf(house))
  assert.deepEqual(cutBack(house,[],[]),house)
  // Too little is left between two streets.
  assert.equal(cutBack(V([0,0],[30,0],[30,5.5],[0,5.5]),[street],[]),undefined)
})

test('the houses behind the first row at the metro stand on free ground',async()=>{
  const bytes=file('buildings.bin'),old=globalThis.fetch
  globalThis.fetch=async()=>({ok:true,arrayBuffer:async()=>bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)})
  const {backdropSteps,loadFootprints}=await import('../src/city-build-footprints.js')
  await loadFootprints();globalThis.fetch=old
  const here=town(),sites=sitesFor(here)
  here.reserved=(x,z,r=0)=>sites.some(a=>a.contains(x,z,r)||a.path(x,z,r));reserveMetro(here)
  const block=new Proxy({index:{length:0}},{get:(o,k)=>k in o?o[k]:()=>{}})
  // Every outline as the map has it. Any other one was cut.
  const mapped=new Set(),key=r=>r.map(p=>p.x+','+p.y).join(' ')
  for(let i=4;i<bytes.length;){
    const tag=bytes[i],n=tag&127,wide=tag>=128,x=bytes.readInt16LE(i+2)/2,z=bytes.readInt16LE(i+4)/2,r=[]
    i+=6
    for(let k=0;k<n;k++,i+=wide?4:2)if(hypot(x-1400,z-3320)<700)r.push({x:x+(wide?bytes.readInt16LE(i):bytes.readInt8(i))/2,y:z+(wide?bytes.readInt16LE(i+2):bytes.readInt8(i+1))/2})
    if(r.length)mapped.add(key(r))
  }
  let houses=0,cut=0
  // Between Secretariat and Motijheel.
  for(let i=14;i<=21;i++)for(let j=39;j<=44;j++){
    const rings=[],roads=[...here.nearby((i+.5)*CELL,(j+.5)*CELL,220)],lots=[]
    for(const _ of backdropSteps(block,here,i,j,rings));
    for(let u=-2;u<=2;u++)for(let v=-2;v<=2;v++)for(const l of frontages(here,i+u,j+v))lots.push(here.setBack?.(l)??l)
    for(const r of rings){
      houses++
      const at=r[0].toArray().map(Math.round).join(', '),gap=min(...roads.map(e=>clearOf(r,e)-e.width/2))
      assert.ok(gap>footpathWidth,'a house on the street at '+at)
      // Outlines that were always drawn may touch a plot, a cut one may not.
      if(!mapped.has(key(r))){cut++;assert.ok(!lots.some(l=>meets(r,l,-.05)),'a cut house in a plot at '+at)}
      for(const [x,z] of samples(r,3))assert.ok(!here.isWater(x,z)&&!here.isPark(x,z)&&!metroGround(x,z,0)&&!here.taken(x,z,0),'a house on kept ground at '+at)
    }
  }
  assert.ok(houses>150&&cut>20,houses+' houses, '+cut+' cut')
})

const parks=JSON.parse(file('overlay/parks.json')).parks
test('Ramna Park and Chandrima Udyan have their trees, on nothing else',()=>{
  const sites=sitesFor(city)
  assert.deepEqual(parks.map(p=>p.box),boxes)
  for(const p of parks){
    const n=p.trees.length/4
    assert.ok(Number.isInteger(n)&&p.trees.every(Number.isInteger)&&n/p.ha>25&&n/p.ha<36,p.name+' '+n)
    const ways=p.ways.map(([,w,f])=>{const ps=[];for(let i=0;i<f.length;i+=2)ps.push([f[i]/10,f[i+1]/10]);return {w:w/20,ps}})
    assert.ok(ways.length>5)
    for(let i=0;i<p.trees.length;i+=4){
      const x=p.trees[i]/10,z=p.trees[i+1]/10,r=treeTrunk(p.trees[i+2])||.3,at=p.name+' '+x+', '+z
      assert.ok(city.isPark(x,z)&&!city.isWater(x,z)&&!city.surface(x,z,footpathWidth+r),'a tree on the street or in the water, '+at)
      assert.ok(!metroGround(x,z,r)&&!onCampus(x,z)&&!sites.some(s=>s.contains(x,z,r)||s.path(x,z,r)),'a tree on kept ground, '+at)
      for(const {w,ps} of ways)for(let k=1;k<ps.length;k++){const [a,b]=[ps[k-1],ps[k]],u=b[0]-a[0],v=b[1]-a[1],t=max(0,min(1,((x-a[0])*u+(z-a[1])*v)/(u*u+v*v||1)));assert.ok(hypot(a[0]+u*t-x,a[1]+v*t-z)>w+r,'a tree on a walk, '+at)}
    }
  }
})

test('the park trees come by distance, block the way and leave nothing behind',async()=>{
  const old=globalThis.fetch;let asked=0
  globalThis.fetch=async()=>{asked++;return {ok:true,json:async()=>JSON.parse(file('overlay/parks.json'))}}
  const {work}=await import('../src/build-ahead.js'),{pedestrianSpace}=await import('../src/pedestrian-space.js')
  try{
    const scene=new T.Scene(),here=town(),street=new T.Mesh(new T.BufferGeometry(),new T.MeshLambertMaterial());street.name='Rain tree · far';scene.add(street)
    here.footpaths=pedestrianSpace(here)
    const g={pos:new T.Vector3(3000,0,3000),settings:{quality:'High'}},step=parkTrees(scene,here),run=async n=>{for(let i=0;i<n;i++){step(.3,g);work();await null}}
    await run(5);assert.equal(asked,0);assert.equal(scene.children.length,1)
    g.pos.set(117,0,2475);await run(60);assert.equal(asked,1)
    const drawn=()=>scene.children.filter(m=>m.isInstancedMesh).reduce((n,m)=>n+m.count,0),high=drawn()
    assert.ok(high>200,high+' trees')
    assert.ok(scene.children.filter(m=>m.isInstancedMesh&&m.visible).length<=12)
    g.settings.quality='Performance';await run(2);assert.ok(drawn()<high*.5,'leaner on Performance')
    const [x,z,k]=parks[0].trees.slice(0,3)
    assert.ok(k!==5&&here.footpaths.solid(x/10,z/10,.1),'nobody walks through a trunk')
    g.pos.set(3000,0,3000);await run(4);assert.equal(scene.children.length,1);assert.ok(!here.footpaths.solid(x/10,z/10,.1))
  }finally{globalThis.fetch=old}
})

test('the open ground turns into yards beside the metro and nowhere else',()=>{
  const near=mesh(1199,3320).yard,far=mesh(-2400,5600).yard,n=41*41
  const mean=y=>{let s=0;for(let i=2;i<y.color.length;i+=3)s+=y.color[i];return s/n}
  assert.equal(near.color.length,n*3)
  assert.ok(mean(near)>1.8&&far.color.every(v=>v===1),mean(near).toFixed(2))
  // The same spot keeps its tint while the player walks on.
  const next=mesh(1249,3320).yard;assert.equal(next.x-near.x,50)
  for(let i=0;i<38;i++)assert.equal(next.color[i*3],near.color[(i+2)*3])
})
