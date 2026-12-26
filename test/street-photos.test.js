import test from 'node:test'
import assert from 'node:assert/strict'
import {setImmediate} from 'node:timers/promises'
import {Group,Scene,Vector3,Vector4} from 'three'
import {createStreetPhotos} from '../src/poth-photo.js'
import {newPoth,pocket} from '../src/poth-state.js'

function fixture(t,quality='High'){
  const news=[],saves=[],captures=[]
  const scene=new Scene(),person=new Group(),local={name:'Salma'}
  person.userData.local=local
  scene.add(person)
  const motion={firstPerson:true,rain:.4,ground:()=>0}
  const hero={motion,conditions({firstPerson=false,rain,ground}){Object.assign(motion,{firstPerson,rain,ground})}}
  const g={time:10,clock:{ordinal:42,stamp:'08:30'},settings:{quality},pos:new Vector3(3,0,1),
    ledger:{poth:newPoth()},rep:20,persona:0,playerActors:[{userData:hero}],
    city:{district:()=>'Mirpur'},alap:{news:message=>news.push(message)},alert(){},
    saveWallet(){saves.push(JSON.stringify(g.ledger))}}
  const image='data:image/jpeg;base64,UEhPVE8='
  const ctx={createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(){}}
  globalThis.document={createElement:()=>({getContext:()=>ctx,toDataURL:format=>format==='image/jpeg'?image:''})}
  t.after(()=>{delete globalThis.document})

  // Let the implementation choose where to render. Observe what the
  // photographer sees and whether the game gets its original state back.
  const original=quality==='High'?{}:null,viewport=new Vector4(3,4,720,405)
  const startViewport=viewport.clone(),startMotion={...motion}
  const gl={isContextLost:()=>false,readPixels(){}}
  let target=original
  const renderer={
    domElement:{width:1440,height:810},getContext:()=>gl,getPixelRatio:()=>2,
    shadowMap:{autoUpdate:true,needsUpdate:true},
    getRenderTarget:()=>target,setRenderTarget:value=>{target=value},
    getViewport:v=>v.copy(viewport),
    setViewport:(x,y,w,h)=>x.isVector4?viewport.copy(x):viewport.set(x,y,w,h),
    readRenderTargetPixels(){},async readRenderTargetPixelsAsync(...args){return args[5]},
    render(object){
      if(object!==scene)return
      captures.push({visible:person.visible,firstPerson:motion.firstPerson})
      if(renderer.failure)throw renderer.failure
    }
  }
  const photos=createStreetPhotos(g,scene,renderer)
  function restored(){
    assert.equal(person.visible,true)
    assert.deepEqual(motion,startMotion)
    assert.equal(target,original)
    assert.deepEqual(viewport,startViewport)
    assert.deepEqual(renderer.shadowMap,{autoUpdate:true,needsUpdate:true})
  }
  async function tick(seconds){
    g.time+=seconds
    await photos.update()
    await setImmediate()
  }
  return {g,person,local,photos,renderer,news,saves,captures,image,tick,restored}
}

test('a requested portrait posts one photo and returns to the first-person street view',async t=>{
  const {g,person,photos,news,saves,captures,image,tick,restored}=fixture(t)
  assert.ok(photos.request(person,g.pos,'Morning walk',true))
  await tick(1)
  assert.equal(photos.photoCard(),'')
  assert.equal(captures.length,0)
  await tick(1)
  restored()
  await tick(.2)
  assert.deepEqual(captures,[{visible:false,firstPerson:false}])
  assert.ok(photos.photoCard().includes(image))
  assert.match(photos.photoCard(),/Salma.*Mirpur.*08:30/)
  assert.equal(news.length,1)
  assert.match(news[0],/Morning walk/)
  assert.equal(saves.length,1)
  assert.doesNotMatch(saves[0],/data:image/)
  assert.equal(g.rep,23)
  await tick(2)
  assert.equal(photos.active,false)
  assert.ok(photos.photoCard().includes(image))
  photos.reset()
  assert.equal(photos.photoCard(),'')
})

test('repeated requested photos earn followers once per neighbourhood per day',async t=>{
  const {g,person,photos,tick,news}=fixture(t)
  async function take(){
    assert.ok(photos.request(person,g.pos,'Hello',true))
    await tick(2)
    await tick(2)
  }
  await take()
  photos.reset()
  await take()
  assert.equal(news.length,2)
  assert.equal(g.rep,23)
  assert.equal(pocket(g.ledger.poth,'Mirpur').photo,1)
  g.city.district=()=>'Gulshan'
  await take()
  assert.equal(g.rep,26)
  g.clock.ordinal++
  await take()
  assert.equal(g.rep,29)
  assert.equal(pocket(g.ledger.poth,'Gulshan').photo,2)
})

test('an unsolicited photo has a cooldown and can be replaced by a requested portrait',async t=>{
  const {g,person,local,photos,news,tick}=fixture(t)
  assert.ok(photos.request(person,g.pos,'Street scene'))
  await tick(2)
  assert.equal(g.rep,20)
  assert.equal(news.length,1)
  await tick(2)
  assert.equal(photos.request(person,g.pos,'Too soon'),false)
  await tick(80)
  assert.ok(photos.request(person,g.pos,'Second street scene'))
  const other=new Group()
  other.userData.local={name:'Aziz'}
  assert.ok(photos.request(other,g.pos,'Portrait',true))
  assert.equal(local.listening,null)
  assert.equal(local.pauseUntil,0)
  assert.equal(local.cameraUntil,0)
  await tick(2)
  assert.equal(news.length,2)
  assert.match(news[1],/Aziz.*Portrait/)
  assert.match(photos.photoCard(),/Aziz/)
})

test('a cancelled shutter releases its resident without interrupting a new conversation',async t=>{
  const {g,person,local,photos,tick,captures,saves}=fixture(t)
  assert.ok(photos.request(person,g.pos,'Street scene'))
  assert.equal(local.listening,g.pos)
  assert.ok(local.cameraUntil>g.time&&local.pauseUntil>g.time)
  person.userData.local={name:'Aziz'}
  await tick(2)
  assert.equal(photos.active,false)
  assert.equal(local.listening,null)
  assert.equal(local.pauseUntil,0)
  assert.equal(local.cameraUntil,0)
  person.userData.local=local
  assert.ok(photos.request(person,g.pos,'Second try'))
  const other=new Vector3()
  local.listening=other
  photos.reset()
  assert.equal(local.listening,other)
  await tick(2)
  assert.equal(captures.length,0)
  assert.equal(saves.length,0)
  assert.equal(g.rep,20)
})

for(const quality of ['Performance','High'])test('failed '+quality+' portrait restores the street and posts nothing',async t=>{
  const {g,person,photos,renderer,captures,saves,news,tick,restored}=fixture(t,quality)
  renderer.failure=new Error('Simulated renderer failure')
  assert.ok(photos.request(person,g.pos,'Interrupted portrait',true))
  try{await tick(2)}catch(error){assert.equal(error,renderer.failure)}
  assert.equal(captures.length,1)
  restored()
  assert.equal(photos.photoCard(),'')
  assert.equal(news.length,0)
  assert.equal(saves.length,0)
  assert.equal(g.rep,20)
  assert.deepEqual(g.ledger.poth,newPoth())
})

test('a pending readback cannot award followers or post into a reset session',async t=>{
  const {g,photos,person,renderer,restored,saves,news}=fixture(t)
  let finish
  renderer.readRenderTargetPixelsAsync=()=>new Promise(resolve=>{finish=resolve})
  assert.ok(photos.request(person,g.pos,'Late portrait',true))
  g.time+=2
  const pending=photos.update()
  restored()
  photos.reset()
  finish()
  await pending
  assert.equal(photos.photoCard(),'')
  assert.equal(news.length+saves.length,0)
  assert.equal(g.rep,20)
})
