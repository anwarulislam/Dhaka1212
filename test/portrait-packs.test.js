import test from 'node:test'
import assert from 'node:assert/strict'
import {readdirSync,readFileSync} from 'node:fs'
import {portraitPacks} from '../src/portrait-packs.js'
import {installPortrait,portraitPack,portraitsReady,wantPortrait} from '../src/portrait-art.js'

const dir=new URL('../public/art/portraits/',import.meta.url)

test('the list of packs matches the files that ship',()=>{
  assert.deepEqual([...portraitPacks].sort(),readdirSync(dir).filter(f=>f.endsWith('.bin')).map(f=>f.slice(0,-4)).sort())
})

test('only packs that ship are requested, each one once',async t=>{
  const asked=[]
  t.mock.method(globalThis,'fetch',async url=>{
    asked.push(url)
    // Somebody else wants the same person while the file is on its way.
    wantPortrait(url.split('/').at(-1).slice(0,-4),2)
    return new Response(readFileSync(new URL(url.split('/').at(-1),dir)))
  })
  globalThis.document={}
  t.after(()=>{delete globalThis.document})
  for(let round=0;round<2;round++){
    for(let id=0;id<16;id++)wantPortrait('face-'+id,round)
    wantPortrait('face-99')
    await portraitsReady()
  }
  assert.deepEqual(asked.map(u=>u.split('/').at(-1)).sort(),portraitPacks.filter(n=>n.startsWith('face-')).map(n=>n+'.bin').sort())
  for(const name of portraitPacks)if(name.startsWith('face-'))assert.ok(portraitPack(name)?.length)
  assert.equal(portraitPack('face-99'),undefined)
})

test('a pack can be installed by hand under any name',async()=>{
  const file=readFileSync(new URL(portraitPacks[0]+'.bin',dir))
  await installPortrait('face-99',file.buffer.slice(file.byteOffset,file.byteOffset+file.length))
  assert.ok(portraitPack('face-99').some(p=>p.part==='skin'))
})
