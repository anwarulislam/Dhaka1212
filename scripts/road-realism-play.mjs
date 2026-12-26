// Play checks for the road surface, against the running game.
//   node scripts/road-realism-play.mjs [settings,ride,shimmer,revisit]
// settings  every quality, road finish and weather compiles and draws
// ride      a real ride with the keyboard: flat out, hard turns, full stops
// shimmer   frame-to-frame sparkle on a steady ride, before and after
// revisit   leaving a district and coming back rebuilds the same road
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {launch,open} from './road-realism-page.mjs'

const only=(process.argv[2]||'settings,ride,shimmer,revisit').split(','),dir='tmp/road-realism/play'
await mkdir(dir,{recursive:true})
const browser=await launch()
const run=async(name,job)=>{if(only.includes(name))await job()}

// Hold the rider still on one street and advance the game by hand.
const settle=(page,place,steps=60)=>page.evaluate(async([place,steps])=>{
  const p=g.city.spawn(place)
  g.immunity=1e9
  for(let i=0;i<steps;i++){
    g.pos.set(p.x,0,p.z);if(g.body)g.body.pos.copy(g.pos)
    g.speed=0;g.heat=0;g.yaw=g.camYaw=p.yaw;step(1/30)
    if(i%5===0)await new Promise(requestAnimationFrame)
  }
},[place,steps])
const roadPrograms=page=>page.evaluate(()=>g.renderer.info.programs.filter(p=>/asphalt/.test(p.cacheKey)).map(p=>{
  const gl=g.renderer.getContext()
  return {key:/asphalt-[a-z]+-\d+/.exec(p.cacheKey)[0],linked:gl.getProgramParameter(p.program,gl.LINK_STATUS)}
}))

async function settings(){
  const {page,errors}=await open(browser,{width:960,height:540})
  await settle(page,0,90)
  const seen=new Set()
  for(const [quality,plus] of [['Performance',false],['High',false],['Ultra',false],['Ultra',true]])
    for(const road of ['Polished','Natural','Rain only','Off'])
      for(const weather of ['Daylight','Monsoon','After rain','Night']){
        const drawn=await page.evaluate(async([quality,plus,road,weather])=>{
          Object.assign(g.settings,{quality,ultraPlus:plus,road,weather})
          for(let i=0;i<14;i++){g.speed=0;step(1/15);if(i%5===0)await new Promise(requestAnimationFrame)}
          let mesh
          g.scene.traverse(m=>{if(m.isMesh&&m.visible&&/^Asphalt/.test(m.material?.name))mesh=m})
          return mesh&&{material:mesh.material.name,frame:!!mesh.geometry.attributes.roadPath,gl:g.renderer.getContext().getError()}
        },[quality,plus,road,weather])
        assert.ok(drawn,'no road at '+[quality,road,weather])
        assert.ok(drawn.frame,'the road was drawn without its street frame at '+[quality,road,weather])
        assert.equal(drawn.material.includes('reduced'),quality==='Performance')
        assert.equal(drawn.gl,0)
        seen.add(quality+(plus?'+':'')+' '+road+' '+weather)
        if(road!=='Polished'&&weather==='After rain'&&quality!=='Performance'&&!plus)
          await page.screenshot({path:dir+'/'+quality+'-'+road.replace(' ','-')+'.jpg',quality:88})
      }
  const programs=await roadPrograms(page)
  assert.ok(programs.every(p=>p.linked)&&new Set(programs.map(p=>p.key)).size===2,JSON.stringify(programs))
  assert.deepEqual(errors,[])
  console.log('Settings:',seen.size,'combinations drawn,',programs.length,'road programs linked, no GLSL or WebGL errors')
  await page.context().close()
}

async function ride(){
  const {page,errors}=await open(browser,{width:1280,height:720,weather:'Monsoon'})
  await page.evaluate(()=>{g.frame=window.step;g.immunity=1e9;window.swaps=0;window.bare=0
    let last=null
    // Count road rebuilds, and any frame drawn without its description.
    const old=g.renderer.render.bind(g.renderer)
    g.renderer.render=(scene,camera)=>{
      if(scene===g.scene)scene.traverse(m=>{
        if(m.isMesh&&/^Asphalt/.test(m.material?.name)&&m.visible){
          if(m.geometry!==last){swaps++;last=m.geometry}
          if(!m.geometry.attributes.roadPath)bare++
        }
      })
      old(scene,camera)
    }
  })
  await page.waitForTimeout(1500)
  if(!await page.evaluate(()=>!!g.body||g.speed!==undefined))throw Error('No rider')
  const from=await page.evaluate(()=>({x:g.pos.x,z:g.pos.z})),speeds=[]
  let far=0
  const script=[['w',2600],['w a',500],['w',900],['w d',700],['w',1500],['s',1500],['w',1800],['w d',900],['w',1300],['w a',900],['s',1600]]
  for(const [i,[keys,ms]] of script.entries()){
    for(const k of keys.split(' '))await page.keyboard.down(k)
    await page.waitForTimeout(ms)
    const now=await page.evaluate(()=>({x:g.pos.x,z:g.pos.z,v:g.speed}))
    far=Math.max(far,Math.hypot(now.x-from.x,now.z-from.z));speeds.push(+Math.abs(now.v).toFixed(1))
    if([3,5,7].includes(i))await page.screenshot({path:dir+'/ride-'+i+'.jpg',quality:88})
    for(const k of keys.split(' '))await page.keyboard.up(k)
  }
  const {swaps,bare}=await page.evaluate(()=>({swaps,bare}))
  assert.deepEqual(errors,[])
  assert.ok(far>25,'rode only '+far.toFixed(1)+' m')
  assert.ok(bare<=1,'drew '+bare+' frames without the street frame')
  console.log('Ride:',far.toFixed(0),'m out, speeds at each checkpoint',speeds.join(' '),'| road builds',swaps,'| undescribed frames',bare)
  await page.context().close()
}

async function shimmer(){
  // The second difference of three frames ignores steady motion and shading
  // that slides past evenly. What is left is sparkle and flicker.
  const rows={}
  for(const baseline of [true,false]){
    const {page,errors}=await open(browser,{width:960,height:540,baseline})
    for(const [place,weather] of [[0,'Daylight'],[7,'Daylight'],[0,'Monsoon'],[10,'After rain']]){
      const value=await page.evaluate(async([place,weather])=>{
        reseed();g.time=0;g.calendar.reset();g.settings.weather=weather;g.immunity=1e9
        const p=g.city.spawn(place)
        let s=0,x,z
        const put=()=>{
          x=p.x-Math.sin(p.yaw)*s+Math.cos(p.yaw)*1.2;z=p.z-Math.cos(p.yaw)*s-Math.sin(p.yaw)*1.2
          g.pos.set(x,0,z);if(g.body)g.body.pos.copy(g.pos);g.speed=0;g.yaw=g.camYaw=p.yaw
        }
        g.viewCamera=(cam,driven)=>{
          cam.position.set(x,1.5,z);cam.rotation.set(-.3,p.yaw,0,'YXZ');cam.fov=62;cam.near=.085;cam.updateProjectionMatrix();cam.updateMatrixWorld()
          if(driven)driven.rig.visible=false
          for(const a of g.playerActors)a.visible=false
          for(const c of [...g.traffic.lake,...g.traffic.drivers,...g.traffic.parked])c.rig.visible=false
          for(const w of g.traffic.walkers||[])w.visible=false
        }
        for(let i=0;i<90;i++){put();step(1/30);if(i%5===0)await new Promise(requestAnimationFrame)}
        const c=document.createElement('canvas'),q=c.getContext('2d',{willReadFrequently:true})
        // The lower middle of the picture is road and nothing else.
        c.width=360;c.height=200
        const shots=[]
        let sum=0,n=0
        for(let i=0;i<40;i++){
          s+=8/60;put();step(1/60)
          q.drawImage(g.canvas,g.canvas.width*.36,g.canvas.height*.56,g.canvas.width*.28,g.canvas.height*.4,0,0,360,200)
          const d=q.getImageData(0,0,360,200).data,y=new Float32Array(72000)
          for(let k=0;k<72000;k++)y[k]=d[k*4]*.3+d[k*4+1]*.59+d[k*4+2]*.11
          shots.push(y);if(shots.length>3)shots.shift()
          if(shots.length===3)for(let k=0;k<72000;k++){sum+=Math.abs(shots[0][k]-2*shots[1][k]+shots[2][k]);n++}
        }
        return sum/n
      },[place,weather])
      ;(rows[place+' '+weather]??=[]).push(+value.toFixed(2))
    }
    assert.deepEqual(errors,[])
    await page.context().close()
  }
  for(const [id,[a,b]] of Object.entries(rows))console.log('Shimmer',id,a,'→',b)
}

async function revisit(){
  const {page,errors}=await open(browser,{width:960,height:540})
  const mark=()=>page.evaluate(()=>{
    let out
    g.scene.traverse(m=>{
      if(!m.isMesh||!/^Asphalt/.test(m.material?.name)||!m.visible)return
      const {roadPath,roadTone,roadCut,position}=m.geometry.attributes,p=g.city.spawn(0),near=[]
      for(let i=0;i<position.count;i++)if(Math.hypot(position.getX(i)-p.x,-position.getY(i)-p.z)<120)
        near.push([position.getX(i).toFixed(1),position.getY(i).toFixed(1),...[roadPath.getX(i),roadPath.getY(i),roadPath.getW(i),roadTone.getX(i),roadTone.getZ(i),roadCut.getX(i),roadCut.getZ(i)].map(v=>v.toFixed(2))].join())
      out={count:near.length,text:near.sort().join('\n')}
    })
    return out
  })
  await settle(page,0,140);const first=await mark()
  await settle(page,3,200);await settle(page,0,200)
  const second=await mark()
  assert.ok(first.count>100)
  assert.equal(second.text,first.text)
  assert.deepEqual(errors,[])
  console.log('Revisit:',first.count,'road vertices around the first street came back identical')
  await page.context().close()
}
try{
  await run('settings',settings);await run('ride',ride);await run('shimmer',shimmer);await run('revisit',revisit)
}finally{await browser.close()}
