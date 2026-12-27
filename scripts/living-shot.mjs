// Pictures of the running game from fixed places, for review and for before
// and after comparisons. Needs a dev server.
// node scripts/living-shot.mjs shots.json [address] [folder]
// Each shot: {name, pos:[x,y,z] | site:'tsc',local:[u,v], yaw, eye:[x,y,z], at:[x,y,z], fov,
//   hour, weather, festival, quality, type:'bike', frames, width, height, hud:true, run:'js to run in the page before the picture'}
// eye and at may be given as local points of the site with frame:'site' or, at TSC, frame:'hall'.
// Without eye the picture is the player's own view.
import {mkdirSync,readFileSync} from 'node:fs'
import {launch,open} from './city-facade-page.mjs'
const [file,address='http://127.0.0.1:5520/',folder='tmp/living-dhaka/shots']=process.argv.slice(2)
if(!file)throw Error('Give a list of shots')
const shots=JSON.parse(file.trim().startsWith('[')?file:readFileSync(file,'utf8'))
mkdirSync(folder,{recursive:true})
const browser=await launch()
let failed=0
try{
  let page,errors,key
  for(const s of shots){
    const {quality='High',width=1280,height=720}=s,want=[quality,width,height].join()
    if(want!==key){
      await page?.context().close()
      ;({page,errors}=await open(browser,{address,quality,width,height}));key=want
    }
    const before=errors.length
    const at=await page.evaluate(async s=>{
      const wait=ms=>new Promise(r=>setTimeout(r,ms))
      // Districts come on approach, a picture wants them all.
      await g.living?.all?.()
      g.settings.weather=s.weather||'Dynamic';g.settings.festival=s.festival||'None'
      if(s.hour!=null)g.calendar.skip(g.time,s.hour)
      g.viewCamera=null
      const site=s.site&&g.landmarks.byId.get(s.site)
      if(site&&!site.remote&&!s.local&&!s.pos)g.fastTravel(site.target)
      const point=s.pos||(s.local&&(()=>{const w=site.world(s.local);return [w.x,s.local[2]||0,w.z]})())
      if(s.type){g.collectRide(s.type,0x2a597d,{x:point[0],z:point[2],yaw:s.yaw||0})}else if(g.type!=='foot')g.toFoot()
      if(point){g.fastTravel({x:point[0],z:point[2],yaw:s.yaw||0,name:'Review'});g.pos.set(...point);g.speed=0}
      if(s.yaw!=null)g.yaw=g.camYaw=s.yaw+(s.frame==='site'?site.yaw:0)
      g.immunity=99;g.heat=0
      // Streets, models and people arrive over real time as well as frames.
      const frames=s.frames??90
      for(let i=0;i<frames;i++){step(1/60);if(i%6===0)await wait(12)}
      if(point&&!s.free){g.pos.set(...point);step(1/60)}
      if(s.run)await (0,eval)('(async()=>{'+s.run+'})()')
      if(s.eye){
        const hall=s.frame==='hall'?(await import('/src/du-plan.js')).toPlot:null
        const to=([x,y,z])=>{
          if(!s.frame)return [x,y,z]
          const [u,v]=hall?hall(x,z):[x,z],w=site.world([u,v]);return [w.x,y,w.z]
        }
        const eye=to(s.eye),aim=to(s.at)
        g.viewCamera=cam=>{cam.position.set(...eye);cam.lookAt(...aim);cam.fov=s.fov||58;cam.updateProjectionMatrix();cam.updateMatrixWorld()}
      }
      for(let i=0;i<(s.after??4);i++){step(s.freeze?0:1/60);await wait(10)}
      return [g.pos.x,g.pos.y,g.pos.z,g.clock.stamp].map(v=>typeof v==='number'?+v.toFixed(2):v)
    },s)
    if(s.hud)await page.addStyleTag({content:'#hud,#utilities{visibility:visible!important}'})
    const path=folder+'/'+s.name+'.jpg'
    await page.screenshot({path,type:'jpeg',quality:88})
    const bad=errors.slice(before);failed+=bad.length
    console.log(path,at.join(' '),bad.length?'ERRORS '+bad.join(' | ').slice(0,300):'')
  }
}finally{await browser.close()}
if(failed)process.exitCode=1
