import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {transportArt} from '../src/vehicle-livery.js'
import {paintPanel,panels} from '../src/rickshaw-art.js'

// A canvas that paints nothing and remembers every call and colour in order.
function recorder(){
  const log=[],base={canvas:null}
  const ctx=new Proxy(base,{
    get(o,k){
      if(k==='log')return log
      if(k in o)return o[k]
      if(/Gradient$/.test(k))return (...a)=>{
        const g=[k,...a]
        return {addColorStop:(...s)=>g.push(s),toJSON:()=>g}
      }
      return (...a)=>{log.push([k,...a.map(v=>v?.getContext?'canvas':v)])}
    },
    set(o,k,v){o[k]=v;log.push(['set '+String(k),v]);return true}
  })
  return ctx
}
const before=globalThis.document
let sheets=[]
test.beforeEach(()=>{
  sheets=[]
  globalThis.document={createElement:()=>{
    const c=recorder();sheets.push(c)
    return {width:0,height:0,getContext:()=>c}
  }}
})
test.after(()=>{globalThis.document=before})
function livery(paint=transportArt){
  const c=recorder(),tiles={}
  let from=0,now=null
  const cut=()=>{if(now!==null)tiles[now]=c.log.slice(from);from=c.log.length}
  paint(c,(n,bg)=>{cut();now=n;c.log.push(['tile',n,bg])},(...a)=>c.log.push(['label',...a]))
  cut()
  return tiles
}
const print=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex').slice(0,24)

// Taken from the livery at be85dd1, before these paintings existed.
const original={
  32:'e48c1ffbd527ed3e9795f4d8',33:'5fb8b13201f5cd98fdee5f8f',
  34:'76390622f5e83d1ba43a82e8',35:'603c58975dd709f9ea3a3bae',
  36:'15f4093368229ff5767c82c5',38:'38769d45d78f04f8930451b9',
  39:'6eed975bc376a8a7d7e7e14b'
}

test('bus windows, route boards and the other coach panels keep every stroke',()=>{
  const tiles=livery()
  assert.deepEqual(Object.keys(tiles).map(Number),[9,10,32,33,34,35,36,37,38,39])
  for(const [n,want] of Object.entries(original))assert.equal(print(tiles[n]),want,'tile '+n)
})

test('each painting stays in its tile and hands the canvas back untouched',()=>{
  assert.deepEqual(Object.keys(panels).map(Number),[9,10,37])
  for(const n of [9,10,37]){
    const c=recorder()
    paintPanel(c,n)
    assert.deepEqual(c.log.slice(0,4),[['save'],['beginPath'],['rect',0,0,512,256],['clip']])
    let depth=0
    c.log.forEach(([call],i)=>{
      if(call==='save')depth++
      if(call==='restore')depth--
      assert.ok(depth>0||i===c.log.length-1,'tile '+n+' leaks '+call)
      assert.ok(!/^(setTransform|resetTransform|reset|clearRect)$/.test(call),call)
    })
    assert.equal(depth,0)
    assert.ok(!c.log.flat().some(v=>typeof v==='number'&&!Number.isFinite(v)),'tile '+n+' has a broken number')
  }
})

test('paintings repeat exactly and never touch the game random stream',()=>{
  const random=Math.random
  Math.random=()=>{throw Error('Math.random was used')}
  try{
    for(const n of [9,10,37]){
      const [a,b]=[recorder(),recorder()]
      paintPanel(a,n);paintPanel(b,n)
      assert.equal(print(a.log),print(b.log))
    }
  }finally{Math.random=random}
})

test('Bangla is spelled in full and the mirrored band carries no letters',()=>{
  const words=n=>{
    sheets=[]
    const c=recorder()
    paintPanel(c,n)
    return new Set([c,...sheets].flatMap(s=>s.log).filter(([k])=>/Text$/.test(k)).map(([,text])=>text.normalize('NFC')))
  }
  const has=(set,text)=>assert.ok(set.has(text.normalize('NFC')),text)
  has(words(9),'ঢাকা')
  has(words(37),'মায়ের দোয়া');has(words(37),'সি.এন.জি চালিত')
  assert.equal(words(10).size,0)
})

test('the dots of য় and র are painted apart, below their letters',()=>{
  const c=recorder()
  paintPanel(c,37)
  const dots=sheets.find(s=>s.log.some(([k,v])=>k==='set globalCompositeOperation'&&v==='destination-out')&&s.log.some(([k])=>k==='fillText'))
  assert.ok(dots)
  const [whole,...bare]=dots.log.filter(([k])=>k==='fillText').map(([,t])=>t)
  assert.equal(whole.normalize('NFC'),'মায়ের দোয়া'.normalize('NFC'))
  assert.ok(bare.length&&bare.every(t=>!/[\u09bcর]/.test(t)))
  const drops=sheets[sheets.indexOf(dots)-1].log.filter(([k])=>k==='drawImage').map(a=>a[3])
  assert.ok(drops.length&&drops.reduce((a,b)=>a+b)/drops.length>8)
})

test('the art is made in the game, with no pictures or downloads',()=>{
  for(const file of ['rickshaw-art','rickshaw-art-brush','rickshaw-art-letters']){
    const source=readFileSync(new URL('../src/'+file+'.js',import.meta.url),'utf8')
    assert.doesNotMatch(source,/https?:|fetch\(|new Image|data:image|TextureLoader|Math\.random/)
  }
})
