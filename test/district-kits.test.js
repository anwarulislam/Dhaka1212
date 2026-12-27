import test from 'node:test'
import assert from 'node:assert/strict'
import {load,build,triangles,quarters,tilesOf} from '../scripts/district-survey.mjs'
import {views} from '../scripts/district-views.mjs'
import {districtStyle,zones,zoneAt} from '../src/district.js'
import {kits,storeyLimit} from '../src/district-kits.js'
import {kerbs,rows,racks,stands,hawkers} from '../src/district-kerbs.js'
import {quarters as voices} from '../src/district-sound.js'
import {yardPlan} from '../src/district-yards.js'
import {doorstep} from '../src/district-furniture.js'
import {streetLayout} from '../src/city-life-props.js'
import {onMedian} from '../src/median.js'

const kit=await load('.'),{city,CELL}=kit
const ids=[...new Set(zones.map(zone=>zone.id))]
const plots=[...quarters(kit,5)].filter(({lot})=>lot.zone).map(({id,lot})=>({id:id+' '+lot.zone,lot,...build(kit,lot)})).filter(({a})=>!a.special)
const of=(zone,want=()=>true)=>plots.filter(({a})=>a.zone===zone&&want(a))
const homes=list=>list.flatMap(({a})=>a.look.houses.filter(h=>h.look.form!=='podium'))
const storeys=list=>homes(list).map(h=>h.floors+1)
// A block has to know where it stands, as shell() and trim() tell it.
const block=a=>Object.assign(new kit.CityBlock(kit.atlas.tiles),{x:a.x,z:a.z,fx:a.fx,fz:a.fz,wear:a.wear})
const mean=list=>list.reduce((sum,v)=>sum+v,0)/list.length

test('every named zone has its buildings, kerb stones, kerb row and sound',()=>{
  for(const [name,table] of Object.entries({kits,kerbs,rows,voices}))assert.deepEqual(Object.keys(table).sort(),[...ids].sort(),name)
  for(const id of ids)assert.ok(of(id).length>4,'No plots found in '+id)
})

test('zones lie where the map puts them, and the four old styles stay',()=>{
  for(const [id,{at}] of Object.entries(views))assert.equal(zoneAt(...at),id==='tatibazar'?'shankhari':id,id)
  // Motijheel, Farmgate, Mirpur 10, the campus and the airport apron have none.
  for(const at of [[1320,2800],[-700,300],[-3700,-5230],[-602,3054],[120,-9500]])assert.equal(zoneAt(...at),undefined,at.join())
  const styles=[[[0,4600],'old'],[[1414,-3794],'gulshan'],[[-3702,-5228],'mirpur'],[[-566,818],'central'],[[-12,-11600],'central'],[[1842,-8134],'central']]
  for(const [at,style] of styles)assert.equal(districtStyle(...at),style,at.join())
  // The old town is a zone to its last lane, so nothing falls between.
  for(let x=-2600;x<2300;x+=130)for(let z=3700;z<6450;z+=130)if(districtStyle(x,z)==='old')assert.ok(['shankhari','chawk','old-lanes'].includes(zoneAt(x,z)))
})

test('a kit never changes what a plot sells, who lives there or where it stands',()=>{
  const drawn=new Set(['zone','look','floors','h','kerb','wall','trim','wear'])
  for(const {id,lot} of plots){
    const a=kit.design({...lot}),b=kit.design({...lot,zone:undefined})
    for(const key of new Set([...Object.keys(a),...Object.keys(b)]))if(!drawn.has(key))assert.deepEqual(a[key],b[key],id+' '+key)
  }
})

test('houses fill their plot, side by side, and leave a playable shop its bay',()=>{
  for(const {id,a} of plots){
    const list=a.look.houses.filter(h=>h.look.form!=='podium').sort((p,q)=>p.x-q.x)
    assert.ok(list.length,id)
    list.forEach((h,i)=>{
      assert.ok(Math.abs(h.x)+h.w/2<=a.w/2+1e-6,id+' leaves the plot')
      assert.ok(h.w>2.2,id+' has a sliver of '+h.w.toFixed(2)+' m')
      if(i)assert.ok(h.x-h.w/2>=list[i-1].x+list[i-1].w/2-1e-6,id+' houses overlap')
      if(a.storeWidth)for(const s of [-1,1]){const wall=h.x+s*h.w/2;assert.ok(Math.abs(wall)>a.storeWidth/2-1e-6,id+' party wall over the playable shop')}
    })
    assert.equal(a.h,Math.max(...list.map(h=>h.h)),id)
  }
})

test('the quarters are as low, narrow and high as their sources say',()=>{
  const lanes=[...of('shankhari'),...of('chawk'),...of('old-lanes')]
  const fronts=homes(lanes.filter(({a})=>!a.arterial&&!a.storeWidth)).map(h=>h.w)
  assert.ok(mean(fronts)>3.2&&mean(fronts)<5,'Old lanes '+mean(fronts).toFixed(2))
  assert.ok(storeys(lanes).every(n=>n>=3&&n<=7))
  assert.ok(storeys(of('nikunja-1')).every(n=>n<=storeyLimit('nikunja-1'))&&storeyLimit('nikunja-1')===3,'Nikunja 1 lies under the approach to the airport')
  assert.ok(storeyLimit('chawk')>40&&storeyLimit(undefined)>40)
  const slim=homes(of('nikunja-2',a=>!a.arterial&&!a.storeWidth)).map(h=>h.w)
  assert.ok(mean(slim)<7.2,'Nikunja 2 '+mean(slim).toFixed(2))
  assert.ok(mean(storeys(of('gulshan-avenue')))>11)
  assert.ok(homes(of('gulshan-residential')).filter(h=>h.look.form!=='villa').every(h=>h.floors>=7&&h.floors<=13))
  assert.ok(homes(of('banani-commercial')).every(h=>h.floors>=6&&h.floors<=11))
  assert.ok(homes(of('uttara-sector')).every(h=>h.floors>=5&&h.floors<=6))
  assert.ok(mean(storeys(of('banani-residential')))<7.2)
  // No two zones share their mix of houses.
  const mixes=ids.map(id=>{const list=homes(of(id)),n={};for(const h of list)n[h.look.form]=(n[h.look.form]??0)+1/list.length;return n})
  for(let i=0;i<ids.length;i++)for(let j=0;j<i;j++){
    if([ids[i],ids[j]].every(id=>['shankhari','chawk','old-lanes'].includes(id)))continue
    const forms=new Set([...Object.keys(mixes[i]),...Object.keys(mixes[j])])
    const apart=[...forms].reduce((sum,f)=>sum+Math.abs((mixes[i][f]??0)-(mixes[j][f]??0)),0)/2
    assert.ok(apart>.35,ids[i]+' and '+ids[j]+' look alike: '+apart.toFixed(2))
  }
})

test('red tiled roofs belong to Nikunja 1 and end on their own plot',()=>{
  const share=id=>{const list=homes(of(id));return list.filter(h=>h.look.roof===6).length/list.length}
  for(const id of ids)assert.ok(id==='nikunja-1'?share(id)>.2&&share(id)<.45:!share(id),id+' '+share(id).toFixed(2))
  for(const {id,a,body} of of('nikunja-1'))for(const {t} of triangles(a,body))for(const [x,y] of t)
    if(y>7)assert.ok(Math.abs(x)<a.w/2+.13,id+' roof reaches over to the neighbour')
})

test('walled plots keep shops with a name, and cars find their gate',()=>{
  const walled=plots.filter(({a})=>a.look.walled)
  assert.ok(walled.length>60)
  const shut={}
  for(const {id,a,body} of walled){
    assert.ok(!a.storeWidth&&!a.shops.length,id)
    const {x,gate}=yardPlan(a)
    assert.ok(gate>2.2&&Math.abs(x)+gate/2<a.w/2,id+' gate '+x.toFixed(2)+' of '+a.w.toFixed(2))
    const n=shut[a.zone]??=[0,0];n[0]++
    if(a.kerb?.some(([u,r])=>Math.abs(u-x)<gate/2+r-.35))n[1]++
    // Nothing of the wall or the parked cars reaches the footpath.
    for(const {t} of triangles(a,body))for(const [,y,z] of t)if(y>.2&&y<4.2)assert.ok(z<.3,id+' reaches out '+z.toFixed(2)+' at '+y.toFixed(2))
  }
  // Along Airport Road planters fill the whole kerb. Elsewhere few plots are so
  // narrow that the gate finds no gap between tree and pole.
  const [all,blocked]=Object.entries(shut).filter(([zone])=>zone!=='airport-road').reduce(([m,n],[,[p,q]])=>[m+p,n+q],[0,0])
  assert.ok(blocked<all*.12,blocked+' of '+all+' gates are blocked '+JSON.stringify(shut))
})

test('no gate, guard or parked motorcycle narrows the footpath',()=>{
  let estates=0
  for(const {id,a,body,detail,goods} of plots){
    // Open shops spread their goods as they do everywhere in the city.
    if(!a.look.walled&&a.zone!=='gulshan-avenue')continue
    for(const m of [body,detail,goods])for(const {t} of triangles(a,m)){
      if(Math.min(...t.map(p=>p[1]))>2.6||Math.max(...t.map(p=>p[1]))<.2)continue
      for(const [x,y,z] of t)assert.ok(z<.95,id+' reaches out '+z.toFixed(2)+' at '+x.toFixed(2)+', '+y.toFixed(2))
    }
    estates+=a.look.walled==='estate'
  }
  assert.ok(estates>5)
})

test('chairs, benches and motorcycles stand by the wall and before closed shutters',()=>{
  let things=0
  for(const {id,a} of plots){
    if(a.home)continue
    const f=block(a)
    doorstep(f,a);things+=f.index.length>0
    for(const {t} of triangles(a,f))for(const [x,y,z] of t){
      assert.ok(Math.abs(x)<=a.w/2+.02,id+' leaves the plot at '+x.toFixed(2)+' of '+a.w.toFixed(2))
      assert.ok(y>-.02&&z>.05&&z<.95,id+' stands at '+z.toFixed(2))
      if(a.storeWidth)assert.ok(Math.abs(x)>a.storeWidth/2+.2,id+' blocks the playable door')
      assert.ok(!a.shops.some(s=>!s.shut&&Math.abs(x-s.x)<s.sw/2-1),id+' blocks an open shop')
    }
  }
  assert.ok(things>30,'Only '+things+' plots have furniture')
})

test('kerb rows leave the walking line, the shop doors and the cycle racks free',()=>{
  const layout=streetLayout(city),doors=kit.shops.map(s=>s.door),seen=new Set(),kinds={}
  for(const id of ids)for(const [ix,iz] of tilesOf(id,CELL,8))for(const e of city.nearby((ix+.5)*CELL,(iz+.5)*CELL,90)){
    if(seen.has(e)||e.bridge)continue
    seen.add(e)
    const zone=zoneAt((e.start.x+e.end.x)/2,(e.start.z+e.end.z)/2);if(!zone)continue
    const row=rows[zone],dx=e.dx/e.length,dz=e.dz/e.length,free=row.slots&&stands(e,row)
    for(const p of layout(e)){
      const off=Math.abs((p.x-e.start.x)*dz-(p.z-e.start.z)*dx)-e.width/2,along=(p.x-e.start.x)*dx+(p.z-e.start.z)*dz
      ;(kinds[zone]??=new Set()).add(p.type)
      // Walkers use the band from 1.3 m behind the kerb.
      assert.ok(off>.25&&off<.7,zone+' '+p.type+' stands '+off.toFixed(2)+' m from the kerb')
      const near=doors.reduce((n,d)=>Math.min(n,Math.hypot(d.x-p.x,d.z-p.z)),99)
      assert.ok(near>1.9,zone+' '+p.type+' before a door')
      if(p.type!=='pole'&&p.type!=='bollard')for(const [x,z] of racks)assert.ok(Math.hypot(p.x-x,p.z-z)>3,zone+' '+p.type+' on a cycle rack')
      // A gate looks at the same list when it chooses its place.
      // No yard opens on a median, where hedges grow between the poles.
      const median=onMedian(city,e,Math.sign((p.z-e.start.z)*dx-(p.x-e.start.x)*dz),along)
      if(median)assert.ok(!['cart','tea','spice'].includes(p.type),zone+' '+p.type+' on a median')
      if(free&&p.type!=='bollard'&&!(median&&p.hedge))assert.ok(free.some(([t,r])=>Math.abs(t-along)<.01&&r>.3),zone+' '+p.type+' is not announced')
    }
  }
  // Wires and poles belong everywhere, the rest is what tells kerbs apart.
  for(const id of ids)assert.ok(kinds[id]?.has('pole')&&kinds[id].size>1,id)
  assert.ok(!kinds['nikunja-1'].has('cart')&&!kinds['nikunja-1'].has('tea'),'No hawkers in Nikunja 1')
  assert.ok(!kinds['gulshan-residential'].has('cart')&&kinds.shankhari.has('spice'))
  for(const id of ids)assert.equal(hawkers(id),['cart','tea','spice'].some(kind=>kinds[id].has(kind)),id)
  assert.ok(hawkers(undefined)&&!hawkers('nikunja-1'))
})
