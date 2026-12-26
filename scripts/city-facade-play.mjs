// Play the redesigned streets through the public controls: drive, walk into
// shops behind different facades, buy, leave the area and come back.
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {launch,open} from './city-facade-page.mjs'
const dir='tmp/architecture/play';await mkdir(dir,{recursive:true})
const part=process.argv[2]||'all',browser=await launch()
const run=(name,job)=>part==='all'||part===name?job():null

async function start(){
  const {page:p,errors}=await open(browser,{quality:'High',width:1280,height:720,hooks:false})
  p.setDefaultTimeout(15000)
  await p.evaluate(()=>{g.immunity=1e9})
  return {p,errors,key:k=>p.keyboard.press(k),shot:name=>p.screenshot({path:dir+'/'+name+'.jpg',quality:88})}
}
const where=p=>p.evaluate(()=>({x:g.pos.x,z:g.pos.z}))
// A checksum of every building mesh in the block around the player.
const block=p=>p.evaluate(()=>{
  const ix=Math.floor(g.pos.x/80),iz=Math.floor(g.pos.z/80),name='Dhaka '+ix+' / '+iz,out={}
  for(const m of g.scene.children){
    if(m.name!==name&&!m.name?.startsWith(name+' '))continue
    let h=2166136261
    for(const key of ['position','uv','color']){const a=m.geometry.attributes[key]?.array;if(a)for(let i=0;i<a.length;i++)h=Math.imul(h^Math.round(a[i]*997),16777619)}
    out[m.name]=[m.geometry.attributes.position.count,h>>>0]
  }
  return {name,out}
})
async function travel(p,key,place){
  await key('m');await p.selectOption('#destination',{label:place}).catch(()=>p.selectOption('#destination',place))
  await p.click('#travel')
  await p.waitForTimeout(2600)
}

async function driving(){
  const {p,errors,shot}=await start()
  const a=await where(p)
  await p.waitForTimeout(1500)
  await p.keyboard.down('w');await p.waitForTimeout(6500);await shot('driving');await p.keyboard.up('w')
  const b=await where(p),far=Math.hypot(a.x-b.x,a.z-b.z)
  assert.ok(far>25,'drove only '+far.toFixed(1)+' m')
  assert.deepEqual(errors,[])
  console.log('Drove',far.toFixed(0),'m from the start with the keyboard')
}
async function shopping(){
  const {p,errors,key,shot}=await start()
  if(await p.isVisible('#speed strong'))await key('f')
  await p.waitForTimeout(500)
  const ids=(process.argv[3]||'tea,tech,garage,pharmacy,bakery,books,gym,hotel,tailor').split(',')
  let entered=0
  for(const id of ids){
    const site=await p.evaluate(id=>{
      const s=g.shops.sites.find(s=>s.id===id)
      const x=s.wall.x+Math.sin(s.yaw)*6.2,z=s.wall.z+Math.cos(s.yaw)*6.2
      g.pos.set(x,0,z);g.yaw=g.camYaw=s.yaw;g.speed=0
      return {name:s.name,x,z}
    },id)
    await p.waitForTimeout(1700)
    await p.keyboard.down('w')
    try{await p.waitForSelector('.store-marker.enter',{timeout:9000})}
    catch(e){await shot('stuck-'+id);throw Error(id+' could not be reached on foot from '+JSON.stringify(site))}
    finally{await p.keyboard.up('w')}
    if(entered<3)await shot('door-'+id)
    await key('e');await p.waitForSelector('.visit .clerk')
    if(id==='tea'){
      await key('e');await p.waitForSelector('.counter');await key('ArrowDown')
      const before=await p.evaluate(()=>g.cash)
      await key('Enter')
      const {cash,saved}=await p.evaluate(()=>({cash:g.cash,saved:JSON.parse(localStorage.getItem('dhaka-free-wallet-v1')).cash}))
      assert.ok(cash<before,'the purchase changed nothing: '+cash)
      assert.equal(saved,cash,'wallet should persist the new balance')
      console.log('Bought from the tea shop, wallet',before,'→',cash)
      await key('Escape')
    }
    await key('Escape');await p.waitForSelector('#mountButton')
    entered++
  }
  assert.deepEqual(errors,[])
  console.log('Walked into',entered,'shops through their own doors:',ids.join(', '))
}
async function revisiting(){
  const {p,errors,shot}=await start()
  const put=(x,z)=>p.evaluate(([x,z])=>{g.pos.set(x,0,z);g.speed=0},[x,z])
  const home=await where(p)
  await p.waitForTimeout(6000)
  const first=await block(p);await shot('visit-1')
  assert.ok(Object.keys(first.out).length>=2,'near detail is missing')
  const away=await p.evaluate(()=>{const s=g.city.spawn(3);return {x:s.x,z:s.z}})
  await put(away.x,away.z);await p.waitForTimeout(6000)
  assert.equal(await p.evaluate(n=>g.scene.children.filter(m=>m.name===n).length,first.name),0,'the old block should unload')
  await put(home.x,home.z);await p.waitForTimeout(6000)
  const second=await block(p);await shot('visit-2')
  assert.deepEqual(second,first)
  assert.deepEqual(errors,[])
  console.log('Block',first.name,'unloaded and came back identical:',Object.keys(first.out).length,'meshes',JSON.stringify(first.out))
}
try{
  await run('drive',driving);await run('shops',shopping);await run('revisit',revisiting)
}finally{await browser.close()}
