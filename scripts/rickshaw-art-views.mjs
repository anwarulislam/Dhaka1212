// Matched views of both vehicles in free roam. The place, calendar, weather,
// random stream, camera and number of steps are fixed, so two runs differ
// only in the paint.
//   node scripts/rickshaw-art-views.mjs after [ids,comma,separated]
// Options: --baseline for the original paint, --performance for that preset.
import {mkdir} from 'node:fs/promises'
import {launch,open} from './rickshaw-art-page.mjs'

const args=process.argv.slice(2),flags=args.filter(a=>a.startsWith('--')),[label='after',only]=args.filter(a=>!a.startsWith('--'))
const quality=flags.includes('--performance')?'Performance':'High'
const dir='tmp/rickshaw-art/'+label
await mkdir(dir,{recursive:true})

// Camera in vehicle space: metres to the right, up and behind the origin.
// Chase uses the camera of the game itself with the player at the controls.
const rear={eye:[.25,1.32,3.15],look:[0,1.02,1.1],fov:44}
const views={
  'rickshaw-rear':{type:'rickshaw',...rear},
  'rickshaw-rear-night':{type:'rickshaw',...rear,weather:'Night'},
  'rickshaw-rear-dusk':{type:'rickshaw',...rear,weather:'Sunset'},
  'rickshaw-rear-rain':{type:'rickshaw',...rear,weather:'Monsoon'},
  'rickshaw-quarter':{type:'rickshaw',eye:[2.3,1.55,3.3],look:[.1,.95,.6],fov:42},
  'rickshaw-left':{type:'rickshaw',eye:[-3.1,1.1,.75],look:[0,.85,.55],fov:46},
  'rickshaw-right':{type:'rickshaw',eye:[3.1,1.1,.75],look:[0,.85,.55],fov:46},
  'rickshaw-street':{type:'rickshaw',eye:[1.1,1.7,8.5],look:[0,1,0],fov:50},
  'rickshaw-far':{type:'rickshaw',eye:[1.6,1.7,18],look:[0,1.1,0],fov:50},
  'rickshaw-chase':{type:'rickshaw',chase:true},
  'rickshaw-chase-moving':{type:'rickshaw',chase:true,speed:5.5},
  'rickshaw-chase-night':{type:'rickshaw',chase:true,speed:5.5,weather:'Night'},
  'cng-rear':{type:'cng',...rear,look:[0,1.05,1.1]},
  'cng-rear-night':{type:'cng',...rear,look:[0,1.05,1.1],weather:'Night'},
  'cng-rear-dusk':{type:'cng',...rear,look:[0,1.05,1.1],weather:'Sunset'},
  'cng-rear-rain':{type:'cng',...rear,look:[0,1.05,1.1],weather:'Monsoon'},
  'cng-quarter':{type:'cng',eye:[2.3,1.6,3.5],look:[.1,.95,.6],fov:42},
  'cng-left':{type:'cng',eye:[-3.3,1.2,.4],look:[0,.95,.2],fov:48},
  'cng-right':{type:'cng',eye:[3.3,1.2,.4],look:[0,.95,.2],fov:48},
  'cng-street':{type:'cng',eye:[1.1,1.7,8.5],look:[0,1,0],fov:50},
  'cng-far':{type:'cng',eye:[1.6,1.7,18],look:[0,1.1,0],fov:50},
  'cng-chase':{type:'cng',chase:true},
  'cng-chase-moving':{type:'cng',chase:true,speed:11},
  'cng-chase-night':{type:'cng',chase:true,speed:11,weather:'Night'}
}
const list=only?only.split(','):Object.keys(views)
const browser=await launch(),errors=[]
try{
  const {page,errors:found}=await open(browser,{quality,baseline:flags.includes('--baseline')})
  for(const id of list){
    const view=views[id]
    if(!view)throw Error('Unknown view '+id)
    const info=await page.evaluate(async view=>{
      reseed();g.time=0;g.calendar.reset()
      g.settings.weather=view.weather||'Daylight';g.settings.camera='Chase';g.immunity=1e9;g.heat=0
      g.viewCamera=null
      // Clear earlier test vehicles before parking a fresh one.
      if(g.type!=='foot')g.toFoot()
      for(const c of g.traffic.parked)if(c.paintTest)c.pos.set(0,0,-9999)
      const p=g.city.spawn(3),x=p.x-Math.sin(p.yaw)*24,z=p.z-Math.cos(p.yaw)*24
      g.pos.set(x,0,z)
      if(!g.collectRide(view.type,view.type==='cng'?0x07814c:0xc8233f,{x,z}))throw Error('No ride')
      g.lastRide.paintTest=true
      const {x:x0,z:z0}=g.pos,yaw=g.yaw
      const [dx,dz]=[Math.sin(yaw),Math.cos(yaw)]
      let travelled=0
      const hold=dt=>{
        travelled+=(view.speed||0)*dt
        g.pos.set(x0-dx*travelled,0,z0-dz*travelled);g.yaw=yaw;g.speed=view.speed||0;g.heat=0
        g.body.pos.copy(g.pos)
      }
      g.viewCamera=(cam,driven)=>{
        for(const c of [...g.traffic.drivers,...g.traffic.parked,...g.traffic.lake,...g.traffic.cops])
          if(c!==driven&&Math.hypot(c.pos.x-g.pos.x,c.pos.z-g.pos.z)<14)c.rig.visible=false
        for(const w of g.traffic.walkers||[])if(Math.hypot(w.position.x-g.pos.x,w.position.z-g.pos.z)<9)w.visible=false
        if(view.chase)return
        const at=([a,b,c])=>[g.pos.x+dz*a+dx*c,b,g.pos.z-dx*a+dz*c]
        cam.position.set(...at(view.eye));cam.fov=view.fov;cam.near=.085
        cam.up.set(0,1,0);cam.lookAt(...at(view.look));cam.updateProjectionMatrix();cam.updateMatrixWorld()
      }
      for(let i=0;i<200;i++){hold(1/30);step(1/30);if(i%4===0)await new Promise(requestAnimationFrame)}
      g.renderer.info.autoReset=false;g.renderer.info.reset();hold(0);step(1/30)
      const {triangles,calls}=g.renderer.info.render
      return {triangles,calls,x:+g.pos.x.toFixed(1),z:+g.pos.z.toFixed(1),speed:+g.speed.toFixed(1)}
    },view)
    await page.waitForTimeout(80)
    await page.screenshot({path:dir+'/'+id+'.jpg',quality:92})
    console.log(id,JSON.stringify(info))
  }
  errors.push(...found)
}finally{await browser.close()}
if(errors.length){console.log('Errors',errors.length);process.exitCode=1}
