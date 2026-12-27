import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import {Scene,PerspectiveCamera} from 'three'
import {readCity} from '../src/city.js'
import {sitesFor} from '../src/landmarks.js'
import {createLiving} from '../src/living.js'

// Two parts bring a style sheet, which only the page can use.
registerHooks({load:(url,context,next)=>url.endsWith('.css')?{format:'module',source:'',shortCircuit:true}:next(url,context)})
const city=readCity(JSON.parse(readFileSync('public/dhaka/streets.json','utf8'))),byId=new Map(sitesFor(city).map(s=>[s.id,s]))
const names=['tsc','march','election','bijoySarani','novotheatre','militaryMuseum','pierArt','campusSouth','campusWest','july','oldLanes','gulshanBanani','uttaraNikunja','arrivals']
// The hub alone: the parts themselves are tested elsewhere. Without the city a
// part is an empty one, which is enough to see when it is fetched.
const hub=(x,z)=>{const g={pos:{x,y:0,z},settings:{quality:'High'}};g.living=createLiving(g,new Scene(),new PerspectiveCamera());return g}
// Two looks around at least, and as long as a slow computer needs.
const settle=async(g,part)=>{for(let i=0;i<160||part&&!g[part]&&i<4000;i++){g.living.update(1/30);await new Promise(r=>setTimeout(r,5))}}

test('a player far from everything loads no part',async()=>{
  const g=hub(9000,9000);await settle(g)
  assert.deepEqual(names.filter(n=>g[n]),[]);assert.equal(g.living.complete,false)
  assert.equal(g.living.prompt(),undefined);assert.equal(g.living.blocked(9000,9000),false)
})
test('at Gulshan only Gulshan is fetched, and only once',async()=>{
  const g=hub(1100,-3340);await settle(g,'gulshanBanani')
  assert.deepEqual(names.filter(n=>g[n]),['gulshanBanani'])
  const part=g.gulshanBanani;await settle(g);assert.equal(g.gulshanBanani,part)
})
test('the parts keep their order however late they come',async()=>{
  const g=hub(1251,-9587);await settle(g,'arrivals');assert.ok(g.arrivals)
  await g.living.all()
  assert.deepEqual(g.living.parts.map(p=>p.name),['campus',...names]);assert.equal(g.living.complete,true)
})
test('every new destination lies where its part is already there',()=>{
  // From the edge of what one sees of a site there is time to fetch it.
  const text=readFileSync('src/living.js','utf8'),at=[...text.matchAll(/\[(-?\d+),(-?\d+)\]/g)].map(m=>[+m[1],+m[2]])
  for(const id of ['tsc','arts','library','charukala','hakim','curzon','doyel','minar','ducsu','modhu','sangsad','july-museum','novotheatre','military-museum','shankhari','tatibazar-lane','chawk-lane','gulshan-lane','gulshan-school','banani-11','banani-lake','nikunja-1','nikunja-2','uttara-park','rajlaxmi']){
    const s=byId.get(id);assert.ok(s,id);const d=Math.min(...at.map(([x,z])=>Math.hypot(s.x-x,s.z-z)))
    assert.ok(d<640,id+' is '+d.toFixed(0)+' m from the nearest point that fetches a part')
  }
})
