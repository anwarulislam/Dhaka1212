// What the quarters sound like in the running game, as numbers and as WAV
// files: every named zone by day and by night, recorded from the master bus
// with the radio off. The browser itself stays silent.
//   node scripts/district-listen.mjs <folder> [ids,with,commas] [--seconds=6]
//     [--address=http://127.0.0.1:5521/] [--hours=12,23] [--sites=airport,lalbagh] [--rain] [--friday]
// A site is heard from where a journey ends. `terminal-3@0:2` stands at x 0,
// z 2 of its own plan instead, in the middle of the hall.
import {mkdirSync,writeFileSync} from 'node:fs'
import {launch,open} from './city-facade-page.mjs'
import {views} from './district-views.mjs'

const args=process.argv.slice(2),flags=args.filter(a=>a.startsWith('--')),[folder='tmp/living-dhaka/kits/listen',only]=args.filter(a=>!a.startsWith('--'))
const option=(name,other)=>flags.find(f=>f.startsWith('--'+name+'='))?.split('=')[1]??other
const seconds=+option('seconds',6),hours=option('hours','12,23').split(',').map(Number),sites=option('sites','').split(',').filter(Boolean)
const rain=flags.includes('--rain'),friday=flags.includes('--friday')
function wav(samples,rate){
  const b=Buffer.alloc(44+samples.length*2)
  b.write('RIFF',0);b.writeUInt32LE(36+samples.length*2,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22)
  b.writeUInt32LE(rate,24);b.writeUInt32LE(rate*2,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(samples.length*2,40)
  samples.forEach((v,i)=>b.writeInt16LE(Math.round(Math.max(-1,Math.min(1,v))*32767),44+i*2))
  return b
}
mkdirSync(folder,{recursive:true})
const browser=await launch()
let failed
try{
  const {page,errors}=await open(browser,{address:option('address','http://127.0.0.1:5520/'),width:640,height:360,quality:'Performance'})
  await page.evaluate(()=>{
    g.settings.mute=false;g.settings.music=0;g.settings.volume=80;g.radio=0;g.mixer.start()
    const {ctx,bus}=g.mixer,tap=ctx.createScriptProcessor(4096,2,1)
    window.tape=[]
    tap.onaudioprocess=e=>{if(!window.taping)return;const l=e.inputBuffer.getChannelData(0),r=e.inputBuffer.getChannelData(1);window.tape.push(Float32Array.from(l,(v,i)=>(v+r[i])/2))}
    bus.connect(tap);tap.connect(ctx.destination)
  })
  const places=[...(only?only.split(','):sites.length?[]:Object.keys(views)).map(id=>({id,at:views[id].at,yaw:views[id].yaw})),...sites.map(s=>{const [site,local]=s.split('@');return {id:local?site+'-inside':site,site,local:local?.split(':').map(Number)}})]
  for(const p of places)for(const hour of hours){
    const got=await page.evaluate(async([p,hour,seconds,rain,friday])=>{
      const wait=ms=>new Promise(r=>setTimeout(r,ms))
      g.settings.weather=rain?'Monsoon':hour>=19||hour<5?'Night':'Daylight'
      if(g.type!=='foot')g.toFoot()
      g.radio=0;g.immunity=999;g.heat=0
      if(p.site){const s=g.landmarks.byId.get(p.site);g.fastTravel(s.target);if(p.local)Object.assign(g.pos,s.world(p.local))}else g.fastTravel({x:p.at[0],z:p.at[1],yaw:p.yaw,name:'Review'})
      const x=g.pos.x,z=g.pos.z
      g.calendar.skip(g.time,hour)
      const frame=async()=>{g.pos.x=x;g.pos.z=z;g.speed=0;if(friday&&g.clock)g.clock.friday=true;step(1/30);await wait(28)}
      // Enough for the tapes to be made and the old place to fade out.
      for(let i=0;i<170;i++)await frame()
      window.tape=[];window.taping=true
      const end=performance.now()+seconds*1000
      while(performance.now()<end)await frame()
      window.taping=false
      const all=new Float32Array(window.tape.reduce((n,t)=>n+t.length,0));let at=0;for(const t of window.tape){all.set(t,at);at+=t.length}
      const {scene}=g.mixer
      return {rate:g.mixer.ctx.sampleRate,samples:[...all].map(v=>+v.toFixed(5)),hour:g.clock.stamp,place:g.landmarks.current?.id??'',room:!!g.room,area:g.city.district({x,z}),
        beds:scene?.layers?.filter(l=>l.on&&l.level).map(l=>l.name+' '+l.level.toFixed(2)).join(', ')??g.mixer.zone??'',street:scene?.want?.street,city:+(g.mixer.gains.city.targetLevel??0).toFixed(2)}
    },[p,hour,seconds,rain,friday])
    const {samples,rate,...rest}=got,power=samples.reduce((n,v)=>n+v*v,0)/Math.max(1,samples.length)
    const name=p.id+'-'+String(hour).padStart(2,'0')+(rain?'-rain':'')+(friday?'-friday':'')
    writeFileSync(folder+'/'+name+'.wav',wav(samples,rate))
    console.log(name.padEnd(26),(10*Math.log10(power||1e-12)).toFixed(1).padStart(6)+' dB',JSON.stringify(rest))
  }
  if(errors.length){console.log('ERRORS',errors.join(' | ').slice(0,600));failed=true}
}finally{await browser.close()}
if(failed)process.exitCode=1
