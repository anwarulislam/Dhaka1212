// Walks through the living parts of the city in the real game, with the keys a
// player has, and checks what a player would notice: doors, seats, prices,
// lights, prompts, saving. Every walk is a list of named checks. A walk in
// several parts starts the game again before each part, with its saves kept.
// node scripts/living-walk.mjs [walk,walk] [address] [quality] [picture folder]
// PHONE=390x844 does it on a touch screen of that size, with everything visible.
import {mkdirSync} from 'node:fs'
import {launch,open} from './city-facade-page.mjs'
import * as walks from './living-walks.mjs'

const [names='',address='http://127.0.0.1:5520/',quality='High',folder='']=process.argv.slice(2)
const list=names&&names!=='all'?names.split(','):Object.keys(walks)
for(const n of list)if(!walks[n])throw Error('No walk called '+n+'. There are: '+Object.keys(walks).join(', '))
if(folder)mkdirSync(folder,{recursive:true})
const [width,height]=(process.env.PHONE||'1280x720').split('x').map(Number),phone=!!process.env.PHONE

// What every walk can use inside the page.
const tools=()=>{
  const wait=ms=>new Promise(r=>setTimeout(r,ms)),results=[]
  const check=(name,ok,detail='')=>{results.push([name,!!ok,String(detail)]);return !!ok}
  // Time passes in the game and a little of it outside, where models load.
  async function pass(seconds,until,dt=1/30){
    for(let t=0,i=0;t<seconds;t+=dt,i++){step(dt);if(i%8===0)await wait(2);if(until?.())return true}
    return !until
  }
  const press=code=>{const used=g.input(code,true);g.input(code,false);return used}
  const open=()=>{const p=document.querySelector('#panel');return p&&!p.hidden?p:null}
  // Walk to a point with W held, looking there, and round whoever stands in the way.
  async function walkTo(x,z,{near=.7,limit=40,run=false}={}){
    let stuck=0,side=1,dodge=0,px=g.pos.x,pz=g.pos.z
    if(run)g.input('ShiftLeft',true)
    g.input('KeyW',true)
    let ok=false
    for(let t=0,i=0;t<limit;t+=1/30,i++){
      const dx=x-g.pos.x,dz=z-g.pos.z,d=Math.hypot(dx,dz)
      if(d<near){ok=true;break}
      if(i%10===9){
        if(Math.hypot(g.pos.x-px,g.pos.z-pz)<.12){if(++stuck>2){dodge=26;side=-side;stuck=0}}else stuck=0
        px=g.pos.x;pz=g.pos.z;await wait(1)
      }
      const a=Math.atan2(-dx,-dz)+(dodge-->0?side*1.3:0)
      g.camYaw=a;g.yaw=a;step(1/30)
    }
    g.input('KeyW',false);g.input('ShiftLeft',false);step(1/30)
    return ok
  }
  // Walk up to something that takes E. Somebody else may be nearer, then step
  // around a little, as a player would.
  async function reach([x,z],offer,o={}){
    const says=()=>offer.test(tools.prompt()),others=new Set()
    for(const [a,b] of [[0,0],[.6,0],[-.6,0],[0,.6],[0,-.6],[0,0]]){
      await walkTo(x+a,z+b,{near:.4,limit:14,...o})
      if(await pass(1.5,says))break
      if(tools.prompt())others.add(tools.prompt())
    }
    if(others.size)results.push(['   on the way E offered: '+[...others].join(' / '),true,''])
    return says()
  }
  async function along(points,o){for(const [x,z] of points)if(!await walkTo(x,z,o))return [x,z];return null}
  async function put(x,z,{y=0,yaw=0,seconds=6}={}){
    if(g.type!=='foot')g.toFoot()
    g.fastTravel({x,z,yaw,name:'Walk'});g.pos.set(x,y,z);g.immunity=99;g.heat=0
    await pass(seconds);g.pos.set(x,y,z);g.speed=0;step(1/60)
  }
  const at=hour=>{g.calendar.skip(g.time,hour);g.clock=g.calendar.update(g,0);step(1/60)}
  // A button of an open sheet, or of the activity menu.
  const row=async id=>{const b=open()?.querySelector('[data-row="'+id+'"],[data-out="'+id+'"]');if(!b||b.disabled)return false;b.click();await wait(30);return true}
  const shut=async()=>{open()?.querySelector('[data-shut]')?.click();await wait(30)}
  const alerts=[],alert=g.alert.bind(g);g.alert=(...a)=>{alerts.push(a[0]);return alert(...a)}
  const tools=window.walkTools={wait,check,pass,press,open,walkTo,along,reach,put,at,row,shut,alerts,results,prompt:()=>{const p=g.prompt();return p?p.slice(0,2).join(' ').replace(/<[^>]+>/g,''):''}}
}

const browser=await launch();let failed=0
try{
  for(const name of list){
    const began=Date.now(),{page,errors,start}=await open(browser,{address,quality,width,height,phone}),shots=[]
    await page.exposeFunction('picture',async label=>{
      if(!folder)return
      // A page needs a moment to fade in.
      if(await page.evaluate(()=>walkTools.open()&&1))await page.waitForTimeout(600)
      const path=folder+'/'+name+'-'+label+'.jpg';await page.screenshot({path,type:'jpeg',quality:86});shots.push(path)
    })
    let problem='',results=[]
    for(const [i,part] of [walks[name]].flat().entries()){
      if(i)await start()
      if(phone)await page.addStyleTag({content:'#hud,#utilities{visibility:visible!important}'})
      await page.evaluate(tools)
      // Parts come on approach. Only the walk about that waits for them itself.
      if(name!=='approach')await page.evaluate(()=>g.living.all?.().then(()=>1))
      try{results.push(...await page.evaluate('('+part+')(walkTools).then(()=>walkTools.results)'))}
      catch(error){problem=error.message.split('\n').slice(0,3).join(' ');results.push(...await page.evaluate(()=>walkTools.results).catch(()=>[]));break}
    }
    const bad=results.filter(r=>!r[1]).length+errors.length+!!problem;failed+=bad
    console.log('\n'+name+' · '+quality+' · '+((Date.now()-began)/1000).toFixed(0)+' s'+(bad?' · '+bad+' PROBLEMS':' · all good'))
    for(const [label,ok,detail] of results)console.log((ok?'  ok   ':'  FAIL ')+label+(detail?'  ('+detail+')':''))
    if(problem)console.log('  STOPPED '+problem)
    for(const e of errors)console.log('  ERROR '+e.slice(0,300))
    await page.context().close()
  }
}finally{await browser.close()}
process.exitCode=failed?1:0
