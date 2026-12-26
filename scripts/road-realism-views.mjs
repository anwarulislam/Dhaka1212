// Matched road views. Camera, calendar date, weather, random stream and number
// of simulation steps are fixed, so a pair differs only in the road surface.
//   node scripts/road-realism-views.mjs after [ids,comma,separated]
// Options: --baseline for the original shader, --performance or --ultra for
// another preset, --sheet for small images.
import {mkdir} from 'node:fs/promises'
import {launch,open} from './road-realism-page.mjs'

const args=process.argv.slice(2),flags=args.filter(a=>a.startsWith('--')),[label='after',only]=args.filter(a=>!a.startsWith('--'))
const [width,height]=flags.includes('--sheet')?[960,540]:[1600,900]
const quality=flags.includes('--performance')?'Performance':flags.includes('--ultra')?'Ultra':'High'
const dir='tmp/road-realism/'+label
await mkdir(dir,{recursive:true})

// along and side are metres from the spawn along the road and right of its
// centre line. A junction view starts back metres from a node with the given
// street widths, on the street called from. Turn is to the left in radians.
const street={along:0,side:0,eye:1.65,turn:0,pitch:-.12,fov:62,weather:'Daylight',steps:150}
// Seconds after the first drop, before the rain fills the road.
const drizzle={weather:'Monsoon',onset:.42}
const views={
  'lane-dry':{place:0,along:16,side:.4},
  'lane-close':{place:0,along:16,side:.6,pitch:-.62,fov:70},
  'lane-drizzle':{place:0,along:16,side:.4,...drizzle},
  'lane-monsoon':{place:0,along:16,side:.4,weather:'Monsoon'},
  'lane-after':{place:0,along:16,side:.4,weather:'After rain'},
  'lane-night-rain':{place:0,along:16,side:.4,weather:'Monsoon',dark:true},
  'lane-pool':{place:0,along:30,side:.9,pitch:-.5,fov:66,weather:'Monsoon'},
  'residential-dry':{place:3,along:42,side:.3},
  'residential-close':{place:3,along:42,side:.3,pitch:-.55,turn:.5,fov:70},
  'residential-after':{place:3,along:42,side:.3,weather:'After rain'},
  'residential-monsoon':{place:3,along:42,side:.3,weather:'Monsoon'},
  'collector-dry':{place:13,along:4,side:1.6},
  'collector-monsoon':{place:13,along:4,side:1.6,weather:'Monsoon'},
  'collector-night':{place:13,along:4,side:1.6,weather:'Night'},
  'avenue-dry':{place:7,along:40,side:2.2},
  'avenue-after':{place:7,along:40,side:2.2,weather:'After rain'},
  'avenue-pool':{place:7,along:46,side:1.6,pitch:-.42,fov:66,weather:'Monsoon'},
  'avenue-sunset':{place:7,along:40,side:2.2,weather:'Sunset'},
  'avenue-kerb':{place:7,along:40,side:4.6,turn:-.35,pitch:-.42},
  'arterial-dry':{place:10,along:12,side:3},
  'arterial-monsoon':{place:10,along:12,side:3,weather:'Monsoon'},
  'arterial-night-wet':{place:10,along:12,side:3,weather:'Monsoon',dark:true},
  'highway-dry':{place:5,along:30,side:4,eye:1.35},
  'highway-close':{place:5,along:30,side:4,pitch:-.55,fov:70},
  'highway-after':{place:5,along:30,side:4,eye:1.35,weather:'After rain'},
  'junction-lane':{place:0,widths:[7,7,7],back:9,eye:1.9,pitch:-.2},
  'junction-mixed':{place:13,widths:[7,10,10],from:10,back:13,eye:2.6,pitch:-.22},
  'junction-mixed-after':{place:13,widths:[7,10,10],from:10,back:13,eye:2.6,pitch:-.22,weather:'After rain'},
  'junction-mixed-side':{place:13,widths:[7,10,10],from:7,back:13,eye:2.6,pitch:-.22},
  'junction-arterial':{place:16,widths:[7,18,18],from:18,back:19,eye:3.4,pitch:-.2},
  'junction-arterial-monsoon':{place:16,widths:[7,18,18],from:18,back:19,eye:3.4,pitch:-.2,weather:'Monsoon'},
  'junction-above':{place:13,widths:[7,10,10],from:10,back:16,eye:15,pitch:-.72},
  'junction-shahbag':{place:6,widths:[13,18,18,18],from:18,back:24,eye:9,pitch:-.36},
  'bend':{place:21,widths:[10,10],bend:.3,back:13,eye:2.4,pitch:-.2},
  'bend-above':{place:21,widths:[10,10],bend:.3,back:13,eye:12,pitch:-.68},
  'ride-lane':{place:0,ride:'Chase',along:4},
  'ride-avenue':{place:7,ride:'Chase',along:30},
  'ride-avenue-monsoon':{place:7,ride:'Chase',along:30,weather:'Monsoon'},
  'ride-cockpit':{place:10,ride:'Cockpit',along:4},
  'ride-cockpit-after':{place:10,ride:'Cockpit',along:4,weather:'After rain'}
}
const list=only?only.split(','):Object.keys(views)
const browser=await launch(),errors=[]
try{
  const {page,errors:found}=await open(browser,{quality,width,height,baseline:flags.includes('--baseline')})
  for(const id of list){
    if(!views[id])throw Error('Unknown view '+id)
    const info=await page.evaluate(async view=>{
      window.reseed()
      g.time=0;g.calendar.reset()
      const forecast=window.forecast??=g.calendar.update
      g.calendar.update=(...args)=>{
        const clock=forecast.apply(g.calendar,args)
        return {...clock,blackout:false,...view.dark?{dark:1,night:true,clear:0}:{}}
      }
      g.settings.weather=view.onset?'Daylight':view.weather
      let x,z,yaw
      const p=g.city.spawn(view.place)
      if(view.widths){
        const want=String(view.widths)
        const angle=(e,n)=>Math.atan2(e.start===n?e.dx:-e.dx,e.start===n?e.dz:-e.dz)
        const node=g.city.nodes.filter(n=>{
          if(String(n.links.map(e=>e.width).sort((a,b)=>a-b))!==want)return false
          if(!view.bend)return true
          const [a,b]=n.links.map(e=>angle(e,n)),turn=Math.PI-Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)))
          return turn>view.bend&&turn<view.bend*2.4&&n.links.every(e=>e.length>18)
        }).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0]
        const road=node.links.filter(e=>!view.from||e.width===view.from).sort((a,b)=>b.length-a.length)[0]
        const a=angle(road,node)
        x=node.x+Math.sin(a)*view.back;z=node.z+Math.cos(a)*view.back;yaw=a
      }else{
        yaw=p.yaw
        const right=view.side+(view.ride?0:p.edge.width*.258)
        x=p.x-Math.sin(yaw)*view.along+Math.cos(yaw)*right
        z=p.z-Math.cos(yaw)*view.along-Math.sin(yaw)*right
      }
      const heading=yaw
      yaw+=view.turn
      const clear=()=>{
        for(const c of [...g.traffic.lake,...g.traffic.drivers,...g.traffic.parked,...g.traffic.cops||[]])
          if(Math.hypot(c.pos.x-x,c.pos.z-z)<(view.ride?15:22))c.rig.visible=false
        for(const w of g.traffic.walkers||[])if(Math.hypot(w.position.x-x,w.position.z-z)<9)w.visible=false
      }
      if(view.ride){
        g.settings.camera=view.ride;g.viewCamera=clear
      }else g.viewCamera=(cam,driven)=>{
        cam.position.set(x,view.eye,z)
        cam.rotation.set(view.pitch,yaw,0,'YXZ')
        cam.fov=view.fov;cam.near=.085;cam.updateProjectionMatrix();cam.updateMatrixWorld()
        if(driven)driven.rig.visible=false
        for(const a of g.playerActors)a.visible=false
        clear()
      }
      g.immunity=999
      const settle=()=>{
        g.pos.set(x,0,z);if(g.body)g.body.pos.copy(g.pos)
        g.speed=0;g.heat=0;g.yaw=view.ride?heading:yaw;g.camYaw=g.yaw
      }
      settle();step(0)
      const count=()=>g.scene.children.filter(m=>m.name?.startsWith('Dhaka ')).length
      let same=0,last=-1
      for(let i=0;i<420&&(i<view.steps||same<40);i++){
        settle();step(1/30)
        const n=count()
        same=n===last?same+1:0;last=n
        if(i%4===0)await new Promise(requestAnimationFrame)
      }
      if(view.onset){
        g.settings.weather='Monsoon'
        for(let t=0;t<view.onset;t+=1/60){settle();step(1/60)}
      }
      settle();g.renderer.info.autoReset=false;g.renderer.info.reset();step(1/30)
      const {triangles,calls}=g.renderer.info.render
      return {triangles,calls,x:+x.toFixed(1),z:+z.toFixed(1),area:g.city.district({x,z}),weather:g.settings.weather}
    },{...street,...views[id]})
    await page.waitForTimeout(80)
    await page.screenshot({path:dir+'/'+id+'.jpg',quality:93})
    console.log(id,JSON.stringify(info))
  }
  errors.push(...found)
}finally{await browser.close()}
if(errors.length){console.log('Errors',errors.length);process.exitCode=1}
