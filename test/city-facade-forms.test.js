import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {design,shell,trim} from '../src/city-build-facades.js'
import {forms,above} from '../src/city-facade-forms.js'
import {bay} from '../src/city-facade-parts.js'
import {plan} from '../src/city-facade-plan.js'
import {CityBlock} from '../src/city-build-textures.js'
import {settle} from '../src/district-kits.js'
import {zones} from '../src/district.js'
import {load,sample,quarters,hosts,build,triangles} from '../scripts/district-survey.mjs'

const kit=await load('.')
// Around the 30 starting points, and a few tiles from every named zone.
const plots=[...new Map([...sample(kit),...quarters(kit)].map(s=>[s.id,s])).values()].map(s=>({...s,a:design({...s.lot})}))
const ordinary=plots.filter(({a})=>!a.special)
const some=ordinary.filter((_,i)=>i%3===0)
// A divided plot counts once per house. The broad base below an avenue tower
// belongs to its tower.
const fronts=a=>a.look.houses?.filter(h=>h.look.form!=='podium')
  .map(h=>({look:h.look,w:h.w,x:a.x+h.x*a.fz,z:a.z-h.x*a.fx,fx:a.fx,fz:a.fz}))??[a]

// Made-up plots, so this stays valid if the street data changes later.
function* synthetic(){
  for(const [district,x,z,styles] of [['old',848,5260,[undefined]],['gulshan',1654,-3280,[undefined]],['mirpur',-3356,-5802,[undefined]],
    ['central',-2300,1200,['mixed','garden','office','mills','historic']]])
    for(const style of styles)for(let i=0;i<40;i++)
      yield {seed:Math.imul(i+7,2654435761)>>>0,x:x+i*11,z,district,...(style&&{style}),w:7+i%9,d:8+i%5,fx:.6,fz:.8,arterial:i%3===0}
}
const fields=a=>[a.seed,a.x,a.z,a.fx,a.fz,a.w,a.d,a.h,a.floors,a.special,a.home,a.glass,a.factory,
  a.shops?.map(s=>[s.x,s.sw,s.sign,s.shut,s.merchandise,s.code,s.label])]

test('visual variety leaves floors, shops and signs exactly as they were',()=>{
  const list=[...synthetic()].map(lot=>fields(design(lot)))
  // Recorded from commit 73329b6, before the facade families existed.
  assert.equal(createHash('sha256').update(JSON.stringify(list)).digest('hex').slice(0,24),'4926190bd53c3a262bb02a6b')
})

test('a plot looks the same on every visit, whatever was built in between',()=>{
  const list=some.filter((_,i)=>i%6===0),first=list.map(({lot})=>build(kit,lot))
  for(const [i,{lot}] of [...list.entries()].reverse()){
    const again=build(kit,lot)
    assert.deepEqual(again.a,first[i].a)
    for(const part of ['body','detail','goods'])for(const key of ['pos','uv','col','finish','index']){
      assert.ok(again[part][key],key)
      assert.deepEqual(again[part][key],first[i][part][key])
    }
  }
})

test('facade meshes are finite, indexed and inside their own plot',()=>{
  for(const {lot,id} of some){
    const made=build(kit,lot)
    for(const mesh of [made.body,made.detail,made.goods]){
      for(const key of ['pos','normal','uv','col'])assert.ok(mesh[key].every(Number.isFinite),id+' '+key)
      assert.equal(mesh.normal.length,mesh.pos.length)
      assert.equal(mesh.finish.length*3,mesh.pos.length)
      assert.ok(mesh.index.every(i=>i>=0&&i<mesh.finish.length))
    }
    for(const {t} of triangles(made.a,made.body))for(const [x,y,z] of t){
      assert.ok(Math.abs(x)<made.a.w/2+.13,id+' '+made.a.look.form+' overhangs a neighbour at '+x)
      assert.ok(y>-.6&&y<made.a.h+18,id+' height '+y)
      // Old shop awnings hang low and wide. Nothing upstairs may pass 1.7 m.
      assert.ok(z<(y<bay?2.2:1.7),id+' '+made.a.look.form+' reaches '+z+' m over the pavement')
    }
  }
})

test('upper storeys stay above shop signs, banners and doors',()=>{
  for(const {a,id} of ordinary){
    if(a.home)continue
    const b=new CityBlock(kit.atlas.tiles),detail=new CityBlock(kit.atlas.tiles)
    settle(a);forms[a.look.form].body(b,a);above(detail,a)
    let low=9
    for(const mesh of [b,detail])for(let i=1;i<mesh.pos.length;i+=3)low=Math.min(low,mesh.pos[i])
    assert.ok(low>=4.3,id+' '+a.look.form+' hangs down to '+low.toFixed(2))
  }
})

test('every playable shop keeps its doorway open',()=>{
  let checked=0
  for(const {store,lot} of hosts(kit)){
    checked++
    const made=build(kit,lot)
    assert.ok(!made.a.home&&!made.a.special,store.id+' sits in a building without a shopfront')
    for(const {t} of triangles(made.a,made.body,made.detail,made.goods)){
      if(Math.min(...t.map(p=>p[1]))>=4.3||Math.max(...t.map(p=>p[1]))<=.2)continue
      if(Math.min(...t.map(p=>p[0]))>=2.4||Math.max(...t.map(p=>p[0]))<=-2.4)continue
      // The shop front itself stands 1.87 m from the wall.
      assert.ok(Math.max(...t.map(p=>p[2]))<1.7,store.id+' is blocked')
    }
  }
  assert.equal(checked,kit.shops.length)
})

test('neighbourhoods mix several families and rarely repeat next door',()=>{
  const mixes={},kerbs={}
  for(const {a,id} of ordinary)for(const p of fronts(a)){
    const m=mixes[p.look.mix]??={total:0};m.total++;m[p.look.form]=(m[p.look.form]||0)+1
    ;(kerbs[id.split('/')[0]+'/'+a.fx.toFixed(3)+'/'+a.fz.toFixed(3)]??=[]).push(p)
  }
  // One mix for each named zone. The ten ordinary neighbourhoods share the
  // rest: the old town lies wholly inside the zones, and of the lake side only
  // a handful of plots is left, too few to judge a mix by.
  const named=new Set(zones.map(zone=>zone.id))
  for(const id of named)assert.ok(mixes[id]?.total>40,'no houses in '+id)
  assert.equal(Object.keys(mixes).filter(id=>!named.has(id)).length,9)
  for(const [name,{total,...families}] of Object.entries(mixes)){
    if(total<40)continue
    assert.ok(Object.keys(families).length>=5,name+' has too few families')
    assert.ok(Math.max(...Object.values(families))/total<.5,name+' leans on one family')
  }
  let pairs=0,same=0,twins=0
  for(const row of Object.values(kerbs)){
    row.sort((p,q)=>(p.x*p.fz-p.z*p.fx)-(q.x*q.fz-q.z*q.fx))
    for(let i=1;i<row.length;i++){
      const p=row[i-1],q=row[i]
      if(Math.hypot(p.x-q.x,p.z-q.z)>(p.w+q.w)/2+2)continue
      pairs++
      if(p.look.form!==q.look.form)continue
      same++;if(p.look.wall===q.look.wall&&p.look.bays===q.look.bays)twins++
    }
  }
  assert.ok(pairs>500)
  assert.ok(same/pairs<.2,'same family next door '+same+' of '+pairs)
  assert.ok(twins/pairs<.01,'near identical neighbours '+twins+' of '+pairs)
})

test('special buildings keep their own drawing',()=>{
  const special=plots.filter(({a})=>a.special)
  assert.ok(special.length)
  for(const {a} of special)assert.equal(plan(a),null)
  for(const a of synthetic()){
    const p=design(a);if(!p.special)assert.ok(forms[p.look.form],p.look.form)
  }
  const b=new CityBlock(kit.atlas.tiles),f=new CityBlock(kit.atlas.tiles)
  shell(b,special[0].a);trim(b,f,special[0].a);assert.ok(b.index.length)
})

test('the back of a tall house has storeys, not one blank sheet',()=>{
  const windows=new Set(['flats','offices','party','redbrick','gallery','townhouse','works','cement']),zonesSeen=new Set()
  let tall=0
  for(const {lot} of ordinary.filter(({a})=>a.look.houses)){
    const quad=kit.CityBlock.prototype.quad,seen=[]
    kit.CityBlock.prototype.quad=function(...p){seen.push(p);return quad.apply(this,p)}
    let a;try{({a}=build(kit,lot))}finally{kit.CityBlock.prototype.quad=quad}
    const top=Math.max(...a.look.houses.map(h=>h.h))
    if(top<10)continue
    tall++;zonesSeen.add(a.zone)
    let tiled=0,all=0
    for(const [A,B,C,D,,tile] of seen){
      // Wide faces that look away from the street, well behind the front.
      if(![A,B,C,D].every(p=>Array.isArray(p)&&Math.abs(p[2]-A[2])<.001)||A[2]>-3||A[0]-B[0]<2.5)continue
      const h=C[1]-A[1]
      if(h<1)continue
      assert.ok(h<bay+.5,'a sheet of '+h.toFixed(1)+' m behind a house in '+a.zone)
      all+=h*(A[0]-B[0]);if(windows.has(tile))tiled+=h*(A[0]-B[0])
    }
    assert.ok(tiled>all*.4,'too much bare wall behind a house in '+a.zone+', '+(tiled/all).toFixed(2))
  }
  assert.ok(tall>60&&zonesSeen.size>=8,tall+' tall houses in '+zonesSeen.size+' zones')
})
