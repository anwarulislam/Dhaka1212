import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {businesses} from '../src/arch-atlas.js'
import {boards} from '../src/city-build-textures.js'
import {identify,streetBoard} from '../src/street-signs.js'
import {paintShopSign,paintShopBlade,signStyle,storySign} from '../src/shop-sign-art.js'
import {hash} from '../src/city-build-plots.js'

const block={panel(){}}
function printed(paint){
  const lines=[]
  const c=new Proxy({fillText(text){lines.push(text)}},{get:(obj,key)=>obj[key]??(()=>{})})
  paint(c)
  for(const line of lines)assert.ok(line&&!/undefined|NaN/.test(line))
  return lines
}
function sign(id,j,old=false,district=false){
  const a={seed:hash(73,5),area:'Mirpur',boards:[],old}
  const shop={code:hash(j,3242)%1000000,sw:5,sign:id,label:district?id:-1}
  streetBoard(block,a,0,3.15,0,5,1,'trim',shop)
  return shop.board
}

test('all regular and district trades have complete stable artwork and labels',()=>{
  const forms=new Set(),colours=new Set()
  // The last entry in businesses is a mosque, handled by the civic painter.
  for(const district of [true,false]){
    const n=district?boards.length:businesses.length-1
    for(let id=0;id<n;id++)for(let j=0;j<12;j++){
      const s=sign(id,j,false,district)
      assert.deepEqual(s,sign(id,j,false,district))
      for(const col of [s.bg,s.ink,s.accent])assert.match(col,/^[0-9a-f]{6}$/)
      const lines=printed(c=>paintShopSign(c,s))
      assert.ok(lines.includes(s.name)&&lines.includes(s.caption))
      forms.add(s.layout);colours.add(s.bg)
    }
  }
  assert.ok(forms.size>=12&&colours.size>=24)
})

test('different shops on one facade mix scripts and old markets favour Bangla',()=>{
  const bn=/[\u0980-\u09ff]/
  const row=Array.from({length:200},(_,i)=>sign(1,i))
  const old=Array.from({length:200},(_,i)=>sign(1,i,true))
  const english=list=>list.filter(s=>!bn.test(s.name)).length
  assert.ok(english(row)>30&&english(row)<130)
  assert.ok(english(old)>0&&english(old)<english(row))
  assert.ok(row.some(s=>bn.test(s.name)&&bn.test(s.caption)))
  assert.ok(row.some(s=>bn.test(s.name)&&!bn.test(s.caption)))
  assert.ok(row.some(s=>!bn.test(s.name)&&bn.test(s.caption)))
  const first=signStyle('pharmacy',1),next=signStyle('pharmacy',1,[first])
  assert.notEqual(first.layout,next.layout)
  assert.notEqual(first.bg,next.bg)
})

test('each mapped shop type keeps its own name, including wrapped names',()=>{
  const {plots}=JSON.parse(readFileSync('public/dhaka/frontages.json','utf8'))
  const kinds=new Set()
  for(const slots of Object.values(plots)){
    if(slots.site)continue
    for(const [kind,name] of Object.values(slots)){
      const shop={code:1,sw:5}
      const a=identify({x:1,z:1,seed:13,shops:[shop]},'Mirpur',{'10,10':{0:[kind,name]}})
      streetBoard(block,a,0,3.15,0,5,1,'trim',shop)
      const s=shop.board
      assert.equal(s.kind,kind)
      assert.equal(s.name,name)
      const lines=printed(c=>paintShopSign(c,s))
      assert.equal(s.layout==='long'?lines.join(' '):lines[0],name)
      kinds.add(kind)
    }
  }
  assert.ok(kinds.size>=19)
})

test('every playable trade has a projecting sign with a bilingual opening status',()=>{
  for(const kind of ['tea','tech','garage','pharmacy','books','tailor','bakery','gym','hotel']){
    const design=signStyle(kind,244)
    for(const shut of [false,true]){
      const text=printed(c=>paintShopBlade(c,design,shut))
      assert.deepEqual(text.slice(1),shut?['বন্ধ','CLOSED']:['খোলা','OPEN'])
    }
  }
})

test('Story keeps each original shop name visible in the shared artwork',()=>{
  let latin=0
  for(const [id,[name,services]] of businesses.slice(0,-1).entries()){
    const s=storySign(id,name,services)
    const lines=printed(c=>paintShopSign(c,s))
    assert.ok(lines.includes(name),name)
    if(/[a-z]/i.test(s.name))latin++
  }
  assert.ok(latin>5&&latin<25)
})
