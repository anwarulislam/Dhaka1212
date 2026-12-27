// One ordinary street in every named zone, always from the same place, to
// compare the building kits before and after a change, by day and by night.
//   node scripts/district-views.mjs <folder> [ids,with,commas]
// --address=http://127.0.0.1:5521/   another server than the live checkout
// --light=day,night,dusk,rain        one picture for each (day)
// --bare                             no people, vehicles or lettering
// --performance or --ultra           another preset than High
// --small                            smaller pictures for a contact sheet
// --spots=file.json                  more places: {name:{at:[x,z],yaw,pitch,eye,fov}}
// Every line it prints holds the draw calls and triangles of that camera with
// traffic and walkers hidden, so two runs differ only in what is built there.
import {mkdirSync,writeFileSync,existsSync,readFileSync} from 'node:fs'
import {launch,open} from './city-facade-page.mjs'

const args=process.argv.slice(2),flags=args.filter(a=>a.startsWith('--')),[folder='tmp/living-dhaka/kits/views',only]=args.filter(a=>!a.startsWith('--'))
const option=(name,other)=>flags.find(f=>f.startsWith('--'+name+'='))?.split('=')[1]??other
const has=name=>flags.includes('--'+name)
const quality=has('performance')?'Performance':has('ultra')?'Ultra':'High'
const [width,height]=has('small')?[960,540]:[1440,810]
const weathers={day:'Daylight',night:'Night',dusk:'Sunset',rain:'Monsoon'}

// Standing on the road, looking along it. Yaw 0 looks north.
export const views={
  'tatibazar':{at:[855.6,5345],yaw:.066,pitch:.16},
  'shankhari':{at:[948,5570],yaw:1.638,pitch:.16},
  'chawk':{at:[-562,4902],yaw:-1.637,pitch:.16},
  'gulshan-avenue':{at:[1562,-3567],yaw:.52,pitch:.26},
  'gulshan-residential':{at:[1351,-3600],yaw:.098,pitch:.2},
  'banani-commercial':{at:[872,-3363],yaw:1.421,pitch:.2},
  'banani-residential':{at:[944.5,-3480],yaw:-.118,pitch:.18},
  'uttara-sector':{at:[-495.5,-12228],yaw:-.006,pitch:.16},
  'uttara-highstreet':{at:[-12,-11600],yaw:.5,pitch:.18},
  'nikunja-1':{at:[1981,-7325],yaw:.136,pitch:.16},
  'nikunja-2':{at:[1842,-8134.5],yaw:1.719,pitch:.16},
  'airport-road':{at:[987,-9955],yaw:.665,pitch:.1}
}

async function picture(page,view,light,bare){
  return page.evaluate(async([view,weather,bare])=>{
    window.reseed()
    g.time=0;g.calendar.reset()
    g.settings.weather=weather
    const [x,z]=view.at,{yaw}=view
    const moving=()=>[...g.traffic.lake,...g.traffic.drivers,...g.traffic.parked,...g.traffic.cops||[]]
    window.quiet=false
    g.viewCamera=(cam,driven)=>{
      cam.position.set(x,view.eye??1.7,z)
      cam.rotation.set(view.pitch,yaw,0,'YXZ')
      cam.fov=view.fov??64;cam.near=.085;cam.updateProjectionMatrix();cam.updateMatrixWorld()
      if(driven)driven.rig.visible=false
      for(const a of g.playerActors)a.visible=false
      for(const c of moving())if(window.quiet||Math.hypot(c.pos.x-x,c.pos.z-z)<13)c.rig.visible=false
      for(const w of g.traffic.walkers||[])if(window.quiet||Math.hypot(w.position.x-x,w.position.z-z)<5)w.visible=false
      // Lettering is hidden only while counting, and put back as it was.
      for(const m of g.scene.children)if(m.name==='Dhaka street signs'){
        if(window.quiet&&m.visible){m.visible=false;m.userData.counted=true}
        else if(!window.quiet&&m.userData.counted){m.visible=true;m.userData.counted=false}
      }
    }
    g.immunity=999
    if(g.type!=='foot')g.toFoot()
    const settle=()=>{g.pos.set(x,0,z);if(g.body)g.body.pos.copy(g.pos);g.speed=0;g.heat=0;g.yaw=g.camYaw=yaw}
    settle();step(0)
    const blocks=()=>g.scene.children.filter(m=>m.isMesh&&/^Dhaka (-?\d+ \/|street signs)/.test(m.name))
    let same=0,last=-1
    for(let i=0;i<420&&(i<150||same<40);i++){
      settle();step(1/30)
      const n=blocks().length
      same=n===last?same+1:0;last=n
      if(i%4===0)await new Promise(requestAnimationFrame)
    }
    const {info}=g.renderer
    window.quiet=true
    settle();info.autoReset=false;info.reset();step(1/30)
    const {triangles,calls}=info.render
    // Everything that is built around this spot, seen or not.
    const sum={shell:0,near:0,goods:0,signs:0}
    for(const m of blocks()){
      const key=m.name.endsWith('storefronts')?'near':m.name.endsWith('goods')?'goods':m.name.endsWith('signs')?'signs':'shell'
      sum[key]+=(m.geometry.index?.count??0)/3
    }
    let street=0
    for(const m of g.scene.children)if(m.isInstancedMesh&&m.visible)street+=m.count*(m.geometry.index?.count??m.geometry.attributes.position.count)/3
    window.quiet=!!bare
    settle();step(1/30)
    await new Promise(requestAnimationFrame)
    return {calls,triangles,...sum,street:Math.round(street),textures:info.memory.textures,area:g.city.district({x,z})}
  },[view,weathers[light],bare])
}

if(process.argv[1]?.endsWith('district-views.mjs')){
  mkdirSync(folder,{recursive:true})
  const spots=option('spots');if(spots)Object.assign(views,JSON.parse(readFileSync(spots,'utf8')))
  const list=only?only.split(','):Object.keys(views),lights=option('light','day').split(',')
  for(const id of list)if(!views[id])throw Error('Unknown view '+id)
  const file=folder+'/numbers.json',numbers=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{}
  const browser=await launch()
  let failed
  try{
    const {page,errors}=await open(browser,{address:option('address','http://127.0.0.1:5520/'),quality,width,height})
    for(const light of lights)for(const id of list){
      const got=await picture(page,views[id],light,has('bare'))
      const name=id+(light==='day'?'':'-'+light)+(has('bare')?'-bare':'')+(quality==='High'?'':'-'+quality.toLowerCase())
      await page.waitForTimeout(60)
      await page.screenshot({path:folder+'/'+name+'.jpg',type:'jpeg',quality:86})
      numbers[name]=got
      console.log(name,JSON.stringify(got))
    }
    if(errors.length){console.log('ERRORS',errors.join(' | ').slice(0,600));failed=true}
  }finally{await browser.close()}
  writeFileSync(file,JSON.stringify(numbers,null,1))
  if(failed)process.exitCode=1
}
