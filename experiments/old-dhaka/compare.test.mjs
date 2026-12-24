import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readTimings,checkRoute,metrics,aggregate,report} from './compare.mjs'

// In-memory parser and calculation fixtures only. These are never saved as runs.
const phases=['street','pan','interior','counter'].map((name,i)=>({name,seconds:i<2?5:4}))
const chunk=(name,n)=>Array(n).fill(name+',20,1600,900\n').join('')
const csv='phase,ms,width,height\n'+phases.map(({name,seconds})=>chunk(name,seconds*50)).join('')

test('route requires all four named phases and the expected durations',()=>{
  checkRoute({phases})
  for(const p of [null,[],phases.slice(1),phases.toReversed(),[...phases,{name:'bonus'}],
      phases.map(item=>({...item,seconds:5}))]){
    assert.throws(()=>checkRoute({phases:p}),/route.json/)
  }
})

test('read ordered decimal frame times, including UTF-8 BOM and Windows line endings',()=>{
  const run=readTimings('\uFEFF'+csv.replaceAll('\n','\r\n').replaceAll(',20,',',20.000000,'))
  assert.deepEqual(Object.values(run).map(times=>times.length),[250,250,200,200])
  assert.equal(aggregate(run).overall.fps,50)
})

test('reject malformed values, row shapes and mismatched dimensions',()=>{
  assert.throws(()=>readTimings(csv.replace('height','x')),/header/)
  assert.throws(()=>readTimings(csv.replace('street,20,','street,')),/four fields/)
  for(const value of ['',' ','NaN','Infinity','2e1','0','-20','0.0','20ms','9'.repeat(500)]){
    assert.throws(()=>readTimings(csv.replace(',20,',','+value+',')),/positive frame time/)
  }
  for(const value of ['1920,1080','1600,899','0,900']){
    assert.throws(()=>readTimings(csv.replace('1600,900',value)),/1600 × 900/)
  }
})

test('reject missing, reordered and extra phases and incomplete or overlong runs',()=>{
  for(const bad of [csv.replace('pan','other'),csv.replace('street','pan'),
      csv+chunk('street',1),csv.replace(chunk('counter',200),'')]){
    assert.throws(()=>readTimings(bad),/phase|missing/)
  }
  assert.throws(()=>readTimings(csv.replace(chunk('street',10),'')),/street lasts/)
  assert.throws(()=>readTimings(csv+chunk('counter',6)),/counter lasts/)
  readTimings(csv.replace(chunk('street',1),'')+chunk('counter',1))
})

test('nearest rank percentiles and strict frame time thresholds',()=>{
  const times=[55,10,33.33,50]
  const {fps,...rest}=metrics(times)
  assert.deepEqual(rest,{frames:4,p50:33.33,p95:55,worst:55,over33:50,over50:25})
  assert.ok(Math.abs(fps-4000/148.33)<1e-9)
  assert.deepEqual(times,[55,10,33.33,50])
  assert.equal(metrics([...Array(19).fill(10),70]).p95,10)
  assert.throws(()=>metrics([]),/No frame/)
})

test('overall statistics use pooled intervals instead of averaged scene rates',()=>{
  const {overall}=aggregate({street:[10,10,10,10],pan:[20],interior:[40],counter:[100]})
  assert.equal(overall.frames,7)
  assert.equal(overall.fps,7000/200)
  assert.equal(overall.p50,10)
})

test('standalone report renders all phases and only adds the gallery with a matched pair',()=>{
  const data=aggregate(readTimings(csv))
  const runs=['Fixture A','Fixture B'].map(name=>({name,data}))
  const plain=report(runs,[])
  assert.equal(plain.match(/<th scope="row">/g).length,10)
  assert.match(plain,/static scenes/i)
  assert.doesNotMatch(plain,/<figure|<script src|https?:\/\//i)
  const gallery=report(runs,[{left:'data:,a',right:'data:,b',scene:'Example'}])
  assert.match(gallery,/<input type="range"/)
  assert.match(gallery,/src="data:,a"/)
  assert.match(gallery,/src="data:,b"/)
})
