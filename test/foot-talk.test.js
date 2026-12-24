import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {PerspectiveCamera,Scene,Vector3} from 'three'
import {answer,greeting,localNews,passerby,suggestions,findBag} from '../src/foot-talk-life.js'
import {createWalker} from '../src/streetlife-people.js'

test('residents remember an introduction or an offence only for this encounter',()=>{
  const people=Array.from({length:11},(_,i)=>passerby(i))
  assert.equal(new Set(people.map(m=>m.name)).size,11)
  const m=people[0],hello=greeting(m)
  assert.equal(answer(m,'hello'),m.hello)
  assert.notDeepEqual(answer(m,'hello'),m.hello)
  assert.notDeepEqual(greeting(m),hello)
  answer(m,'tease')
  assert.equal(m.offence,'tease')
  const rebuke=greeting(m)
  m.offence='hit'
  assert.notDeepEqual(greeting(m),rebuke)
  assert.match(answer(m,'apology')[1],/hands/)
  assert.equal(m.offence,null)
  assert.deepEqual(greeting(passerby(0)),hello)
  const news=(x,z,other)=>localNews({pos:{x,z},...other},passerby(0))[1]
  assert.equal(new Set([news(0,0),news(0,4600),news(1340,-3380),news(-3800,-5200)]).size,4)
  assert.match(news(0,0,{rain:true}),/puddles/)
})

test('wayfinding excludes closed branches, private homes, remote campuses and the current spot',()=>{
  const shop=(kind,x,primary=false)=>({kind,primary,stop:{x,z:0,shop:kind}})
  const landmark=(x,extra)=>({target:{x,z:0,landmark:'place'},...extra})
  const g={pos:{x:0,z:0},clock:{hour:1},shops:{sites:[
    shop('tea',15),shop('tea',22,true),shop('garage',60),shop('gym',1,true),shop('pharmacy',34)
  ]},landmarks:{sites:[landmark(21,{home:'flat'}),landmark(28,{remote:true}),landmark(46),landmark(44)]}}
  assert.deepEqual(suggestions(g).map(a=>a.metres),[22,34,44])
  g.clock.hour=9
  assert.deepEqual(suggestions(g).map(a=>a.metres),[15,34,44])
})

function element(){
  const nodes={}
  return {children:[],dataset:{},style:{},classList:{toggle(){},add(){},remove(){}},
    append(...items){this.children.push(...items)},
    replaceChildren(...items){this.children=items},
    setAttribute(){},scrollIntoView(){},
    querySelector(q){return nodes[q]??=element()},
    get firstChild(){return this.children[0]??=element()},
    get lastChild(){return this.children[1]??=element()}}
}
async function setup(t){
  const hooks=registerHooks({load(url,context,next){
    return url.endsWith('.css')?{format:'module',source:'',shortCircuit:true}:next(url,context)
  }})
  const hud=element()
  const scene=new Scene(),walker=createWalker(5),hero=createWalker(0)
  globalThis.document={getElementById:()=>hud,createElement:element}
  t.after(()=>{hooks.deregister();delete globalThis.document})
  const {createFootTalk}=await import('../src/foot-talk.js')
  const cam=new PerspectiveCamera(57,16/9)
  const path={x:0,z:0,dx:1,dz:0,length:22}
  const m=walker.userData.local=passerby(0,path)
  m.portrait=walker.userData.detail
  scene.add(walker);walker.position.set(2,.13,0)
  const g={pos:new Vector3(2,.13,1.75),yaw:0,camYaw:0,time:1,speed:0,persona:0,settings:{},type:'foot',
    city:{district:()=>'Dhaka',surface:(x,z,r)=>r>.6,isWater:()=>false},traffic:{walkers:[walker]},
    shops:{sites:[]},landmarks:{sites:[]},rep:0,saves:0,saveWallet(){this.saves++},post(){},alert(){}}
  const talk=createFootTalk(g,cam,[hero])
  return {g,walker,hero,talk,cam,m,scene}
}
test('E opens only for approachable walkers, animates a portrait, and releases the controls',async t=>{
  const {g,walker,hero,talk,cam,m}=await setup(t)
  for(const key of ['blocking','knockedOut','heat','delivery','seat','fighting']){
    g[key]=1
    assert.equal(talk.prompt(),null)
    g[key]=0
  }
  walker.userData.engaged=true
  assert.equal(talk.prompt(),null)
  walker.userData.engaged=false
  walker.userData.witness={until:4}
  assert.equal(talk.prompt(),null)
  g.time=5
  const bystander={visible:true,userData:{},position:new Vector3(2,.13,.9)}
  g.traffic.walkers.push(bystander)
  assert.deepEqual(talk.prompt(),['E','Talk to '+m.name])
  const jaw=walker.children[0].skeleton.getBoneByName('jaw')
  let speaking=false,stops=0
  g.peopleVoices={
    speak(key,index){assert.ok(key&&index>=0)},
    sample:()=>speaking?{level:.65,round:.24,wide:0,closed:0,accent:.45}:null,
    stop(){stops++}
  }
  assert.ok(talk.interact())
  talk.frame(.1)
  assert.equal(jaw.rotation.x,0)
  speaking=true
  talk.frame(.22)
  assert.ok(jaw.rotation.x<0)
  assert.equal(hero.visible,false)
  assert.equal(bystander.visible,false)
  assert.equal(g.time,5)
  talk.input('Digit4')
  talk.input('Escape')
  assert.equal(stops,1)
  assert.equal(talk.active,false)
  assert.equal(hero.visible,true)
  assert.equal(bystander.visible,true)
  assert.equal(cam.fov,57)
  assert.match(talk.prompt()[1],/Make peace/)
  talk.interact();talk.input('Digit1')
  assert.equal(m.offence,null)
  const stop={x:55,z:45,shop:'tea'}
  g.shops.sites=[{kind:'tea',stop,name:'Tea'}]
  talk.input('Digit3');talk.input('Enter')
  assert.deepEqual(g.waypoint,stop)
  assert.notEqual(g.waypoint,stop)
  talk.reset()
  assert.equal(talk.active,false)
})

test('bag search stays on a pavement, pays once on actual return, and preserves an existing route',async t=>{
  const {g,walker,talk,m,scene}=await setup(t)
  const oldRoute=g.waypoint={x:80,z:30}
  m.path.half=2
  assert.equal(findBag(g,walker),undefined)
  m.path.half=0
  g.city.isWater=x=>x>7
  assert.equal(findBag(g,walker),undefined)
  g.city.isWater=()=>false
  talk.interact();talk.input('Digit5');talk.input('Digit1');talk.update()
  assert.ok(m.waiting)
  assert.equal(scene.children.length,2)
  g.pos.copy(scene.children[1].position)
  assert.match(talk.prompt()[1],/Pick up/)
  talk.interact();talk.update()
  assert.equal(g.rep,0)
  assert.equal(scene.children.length,1)
  g.pos.copy(walker.position)
  assert.match(talk.prompt()[1],/Return bag/)
  talk.interact();talk.close()
  assert.equal(m.waiting,false)
  assert.ok(m.helped)
  assert.equal(g.rep,15)
  assert.equal(g.waypoint,oldRoute)
  assert.equal(g.saves,1)
  talk.interact();talk.input('Digit5');talk.input('Digit1')
  assert.equal(scene.children.length,1)
  assert.equal(g.rep,15)
})
test('an interruption or recycled walker releases the bag and waiting resident',async t=>{
  const {g,walker,talk,m,scene}=await setup(t)
  for(const interrupt of [()=>{g.time+=105},()=>{walker.userData.local=passerby(2)}]){
    talk.interact();talk.input('Digit5');talk.input('Digit1')
    assert.equal(scene.children.length,2)
    interrupt();talk.update()
    assert.equal(m.waiting,false)
    assert.equal(scene.children.length,1)
    assert.equal(g.rep,0)
  }
})

test('the live crowd holds a resident still and distinguishes a punch from a feint',async t=>{
  const {createCrowd}=await import('../src/city-life-people.js')
  // Create the shared headless material before the mock decal canvas.
  createWalker(5)
  globalThis.document={createElement:()=>({getContext:()=>({
    createRadialGradient:()=>({addColorStop(){}}),fillRect(){}
  })})}
  t.after(()=>{delete globalThis.document})
  const edge={id:0,start:{x:0,z:0},end:{x:100,z:0},length:100,width:8}
  const city={surface:()=>false,nearest:()=>({x:30,z:0,distance:5.4,edge})}
  const g={pos:new Vector3(30,.13,5.4),yaw:-Math.PI/2,type:'foot',time:1,
    settings:{quality:'Performance'},traffic:{drivers:[],cops:[],parked:[]}}
  const crowd=createCrowd(new Scene(),city,{},()=>.5)
  crowd.update(0,g,[],true)
  const b=crowd.walkers[1],start=b.position.clone(),m=b.userData.local
  m.waiting=true
  for(let i=0;i<90;i++){
    g.time+=.1
    crowd.update(.1,g,[],false)
  }
  assert.deepEqual(b.position,start)
  m.waiting=false
  b.userData.fight({guard:.5})
  assert.equal(m.offence,null)
  b.userData.fight({hit:.7,side:1})
  assert.equal(m.offence,'hit')
  crowd.update(0,g,[],true)
  assert.notEqual(b.userData.local,m)
  assert.equal(b.userData.local.offence,null)
})
