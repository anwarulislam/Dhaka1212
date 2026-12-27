import test from 'node:test'
import assert from 'node:assert/strict'
import {freshCity} from './metro-stage.js'
import {metroStations} from '../src/metro-corridor.js'
import {searchKinds} from '../src/navigation-search-names.js'

const city=freshCity()
globalThis.Path2D??=class{moveTo(){}lineTo(){}}
const {drawMetro,drawStations,entrances,letters,metroRows,metroTarget,placeNames}=await import('../src/metro-map.js')
const w=1680,h=1230,wide=(t,size,bn)=>[...t].length*size*(bn?.5:.42)
// A canvas that only remembers what was written on it.
const canvas=(size=22)=>{const said=[];return {said,save(){},restore(){},beginPath(){},moveTo(){},lineTo(){},arc(){},fill(){},stroke(){},translate(){},rotate(){},fillRect(){},strokeRect(){},
  measureText:t=>({width:wide(t,size,/[ঀ-৿]/.test(t))}),strokeText(){},fillText(t){said.push(t)}}}
const g={city,type:'foot',pos:{x:-391,z:2288}}
const look=(x,z,scale)=>p=>[(p.x-x)*scale+w/2,(p.z-z)*scale+h/2]

test('at every zoom, place and size, in both languages, station names are there and lie apart',()=>{
  let names=0;const gone=[]
  for(const bn of [false,true])for(const text of [20,23,30,38,46])for(let scale=.048;scale<=6;scale*=1.3)for(const c of [{x:-1040,z:-3400},...metroStations]){
    const see=look(c.x,c.z,scale),r=scale>=.3?12.5:7.4*text/20
    const marks=metroStations.map(s=>({id:s.id,u:see(s)[0],v:see(s)[1],r,text:bn?s.bn:s.name})).filter(m=>m.u>0&&m.u<w&&m.v>0&&m.v<h)
    const put=placeNames(marks,{measure:t=>wide(t,text,bn),size:text,taken:[],w,h})
    names+=marks.length
    for(const m of marks)if(!put.some(n=>n.id===m.id))gone.push([m.id,m.u,m.v])
    for(const [i,a] of put.entries()){
      assert.ok(a.x-a.dx>=0&&a.x+a.dx<=w&&a.y-a.dy>=0&&a.y+a.dy<=h,'inside the picture')
      for(const b of put.slice(i+1))assert.ok(Math.abs(a.x-b.x)>=a.dx+b.dx||Math.abs(a.y-b.y)>=a.dy+b.dy,a.id+' over '+b.id)
    }
  }
  assert.ok(names>10000);assert.ok(gone.length<names*.002,gone.length+' of '+names)
  // Only a station cut by the edge of the picture may lose its name.
  for(const [id,u,v] of gone)assert.ok(u<60||v<60||u>w-60||v>h-60,id+' at '+u+','+v)
})

test('names keep off the marks of others, or are left out when there is no room at all',()=>{
  const marks=[{id:'a',u:400,v:400,r:8,text:'Shahbag'}],measure=t=>t.length*9
  const block={x:455,y:400,dx:40,dy:12},[n]=placeNames(marks,{measure,size:20,taken:[block],w:900,h:900})
  assert.ok(Math.abs(n.x-block.x)>=n.dx+block.dx||Math.abs(n.y-block.y)>=n.dy+block.dy)
  assert.deepEqual(placeNames(marks,{measure,size:20,taken:[{x:450,y:450,dx:450,dy:450}],w:900,h:900}),[])
})

test('the whole line shows sixteen stations to read and to tap, from the overview down to the street',()=>{
  for(const bn of [false,true]){
    const c=canvas(),see=look(-1040,-4400,.066)
    const {hits,names}=drawStations(c,g,see,.066,{size:1,css:1,w,h,bn,icon(){}})
    assert.equal(names.length,16);for(const s of metroStations)assert.ok(c.said.includes(bn?s.bn:s.name),s.id)
    assert.equal(new Set(hits.map(q=>q.id)).size,16)
    // A phone has two or three pixels of the picture under one of the screen.
    const phone=drawStations(canvas(),g,see,.066,{size:1,css:2.4,w,h,bn,icon(){}})
    assert.ok(phone.hits.filter(q=>q.radius).every(q=>q.radius>=24))
  }
  const s=metroStations[12],c=canvas(),near=drawStations(c,g,look(s.x,s.z,3),3,{size:1,w,h,bn:true,icon(){}})
  near.letterDoors();assert.ok(c.said.includes('ক')&&c.said.includes('খ')&&c.said.includes('শাহবাগ'))
  assert.equal(near.hits.filter(q=>q.id==='metro-shahbag').length,4,'two doors, the station and its name')
  for(const scale of [.05,.3,.7,3])drawMetro(canvas(),s.x,s.z,900,scale)
})

test('both entrances are on the map with the letters of the signs, and a route ends in front of a door',()=>{
  assert.equal(entrances.length,32);assert.deepEqual(letters,[['A','B'],['ক','খ']])
  for(const s of metroStations){
    assert.deepEqual(entrances.filter(e=>e.station.id===s.id).map(e=>e.letter).sort(),[0,1])
    const foot=metroTarget({...g,pos:s},s),drive=metroTarget({...g,type:'bike',pos:s},s)
    assert.ok(!city.surface(foot.x,foot.z)&&city.surface(foot.x,foot.z,2.44),s.id+' pavement')
    assert.ok(city.surface(drive.x,drive.z),s.id+' road')
    assert.ok(foot.name.startsWith(s.name)&&foot.bn.startsWith(s.bn))
  }
})

test('all sixteen can be chosen from the list and found by the search',()=>{
  const rows=metroRows(g)
  assert.equal(rows.length,16);assert.equal(new Set(rows.map(r=>r.id)).size,16)
  for(const r of rows){assert.ok(r.name&&/[ঀ-৿]/.test(r.bn)&&Number.isFinite(r.point.x)&&r.aliases.length>3);assert.equal(r.kind,'metro')}
  assert.ok(searchKinds.metro.length>3)
})
