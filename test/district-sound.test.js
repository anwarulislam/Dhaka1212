import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {made,callKinds,record,rate,quarters,grounds,placeAt,mix} from '../src/district-sound.js'
import {ambience,soundscape} from '../src/place-audio.js'
import {zones,zoneAt} from '../src/district.js'

const clock=(more={})=>({minute:720,hour:12,dark:0,rain:false,friday:false,season:'Spring',sunset:1090,...more})
const noon=clock(),night=clock({minute:1410,hour:23,dark:1})
const heard=(site,zone,c,room=false)=>{const m=mix(site,zone,c,room,{});return {beds:Object.fromEntries(m.beds),calls:Object.fromEntries(m.calls),street:m.street}}

test('every made sound is finite, steady in level and computed in short slices',()=>{
  for(const kind of [...made,...callKinds]){
    const job=record(kind);let slices=1
    while(!job.work(1))slices++
    const {out}=job;let top=0,power=0
    for(const v of out){assert.ok(Number.isFinite(v),kind);top=Math.max(top,Math.abs(v));power+=v*v}
    const loud=Math.sqrt(power/out.length)
    assert.ok(out.length>rate*.4&&out.length<rate*20,kind+' length')
    assert.ok(top<=.81,kind+' peak '+top)
    if(made.includes(kind)){
      assert.ok(Math.abs(loud-.05)<.004,kind+' bed level '+loud)
      // A loop may not click where its end meets its start.
      let step=0;for(let i=1;i<out.length;i++)step=Math.max(step,Math.abs(out[i]-out[i-1]))
      assert.ok(Math.abs(out[0]-out.at(-1))<=step,kind+' seam')
    }else assert.ok(top>.49,kind+' call level')
    assert.ok(job.work(1),'stays ready')
  }
})

test('every zone has its own sound, and night is not day',()=>{
  const seen=new Map()
  for(const id of new Set(zones.map(z=>z.id))){
    assert.ok(quarters[id],id+' has a sound')
    const a=heard(null,id,noon),b=heard(null,id,night)
    assert.ok(Object.keys(a.beds).length,id+' day');assert.ok(Object.keys(b.beds).length,id+' night')
    assert.notDeepEqual(a,b,id+' day and night')
    const key=JSON.stringify([a,b])
    assert.ok(!seen.has(key),id+' sounds like '+seen.get(key));seen.set(key,id)
  }
})

test('beds and calls exist: a file in public/audio/places or a made sound',()=>{
  for(const [id,place] of [...Object.entries(quarters),...Object.entries(grounds)]){
    for(const name in place.beds)assert.ok(made.includes(name)||existsSync('public/audio/places/'+name+'.mp3'),id+' bed '+name)
    for(const name in place.calls)assert.ok(callKinds.includes(name),id+' call '+name)
    for(const [,gain] of Object.values(place.beds))assert.ok(gain>0&&gain<=.8,id+' level '+gain)
    assert.ok(place.street>0&&place.street<=1,id)
  }
})

test('only a campus sounds like a campus',()=>{
  assert.equal(ambience({id:'tsc'}),'campus')
  assert.equal(ambience({id:'nsu',university:true}),'campus')
  assert.equal(ambience({id:'dmc'}),'wards')
  assert.equal(ambience({id:'mirpur'}),'stadium')
  assert.equal(ambience({id:'sadar'}),'ghat')
  assert.equal(ambience({id:'chawk'},'chawk'),'bazar')
  for(const id of ['airport','terminal-3','lalbagh','baitul-mukarram','jamuna','kamalapur-rail','cox-bazar','sangsad','july-museum','somewhere-new'])
    assert.notEqual(ambience({id}),'campus',id)
  // Homes and sites nobody listed sound like the street in front of them.
  assert.deepEqual(heard({id:'flat-gulshan',home:'gulshan'},'gulshan-residential',noon),heard(null,'gulshan-residential',noon))
  assert.deepEqual(heard({id:'nikunja-9'},'nikunja-1',noon),heard(null,'nikunja-1',noon))
  assert.deepEqual(heard({id:'somewhere-new'},undefined,noon),{beds:{},calls:{},street:1})
  assert.equal(placeAt({id:'somewhere-new',sound:'park'}),grounds.park)
})

test('hour, rain, Friday, power cuts and walls change what is heard',()=>{
  const street=(id,more)=>heard(null,id,clock(more))
  const birds=street('uttara-sector',{minute:390}),rain=street('uttara-sector',{minute:390,rain:true,wet:1})
  assert.ok(birds.beds.garden>street('uttara-sector').beds.garden,'the dawn chorus')
  assert.ok(rain.beds.garden<birds.beds.garden*.4&&rain.calls.doyel[0]>birds.calls.doyel[0],'birds sit out the rain')
  assert.ok(rain.calls.frog&&!birds.calls.frog,'frogs like it')
  assert.ok(!birds.beds.crickets&&street('uttara-sector',{minute:1410,dark:1}).beds.crickets,'crickets at night')
  assert.ok(street('uttara-sector',{minute:1410,dark:1,season:'Winter'}).beds.crickets<.5*street('uttara-sector',{minute:1410,dark:1}).beds.crickets,'fewer in winter')
  assert.ok(street('chawk',{friday:true}).beds.bazar<.6*street('chawk').beds.bazar,'Friday before the prayer')
  assert.ok(street('gulshan-residential',{minute:1300,dark:1,blackout:true}).beds.generator,'sets behind the towers')
  assert.ok(!street('gulshan-residential',{minute:1300,dark:1,blackout:true}).beds.plant)
  assert.ok(!street('nikunja-2',{minute:1300,dark:1,blackout:true}).beds.generator)
  const out=heard({id:'terminal-3'},undefined,noon),inside=heard({id:'terminal-3'},undefined,noon,true)
  assert.ok(inside.beds.hall>3*out.beds.hall&&inside.beds.avenue<out.beds.avenue)
  assert.ok(heard(null,'gulshan-avenue',night).street<heard(null,'gulshan-avenue',noon).street)
  assert.ok(heard(null,'gulshan-residential',noon).street<.5*heard(null,'gulshan-avenue',noon).street,'side streets are quieter')
})

const chawk={x:-562,z:4902}
test('the point used below lies in Chawkbazar',()=>assert.equal(zoneAt(chawk.x,chawk.z),'chawk'))
// A context that counts nodes and remembers the last value of every gain.
function context(){
  const c={currentTime:1,nodes:0}
  const param=value=>({value,setTargetAtTime(v){this.value=v},setValueAtTime(v){this.value=v},linearRampToValueAtTime(v){this.value=v}})
  const node=(more={})=>(c.nodes++,{to:[],connect(n){this.to.push(n);return n},disconnect(){this.to.length=0},...more})
  Object.assign(c,{createGain:()=>node({gain:param(1)}),createDelay:()=>node({delayTime:param(0)}),createStereoPanner:()=>node({pan:param(0)}),
    createBiquadFilter:()=>node({frequency:param(0),Q:param(0)}),createMediaElementSource:media=>node({media}),
    createBuffer:(n,length,hz)=>({length,duration:length/hz,copyToChannel(){}}),
    createBufferSource:()=>node({playbackRate:param(1),start(){this.playing=true},stop(){this.playing=false}})})
  return c
}
test('the mixer fades between places, computes made beds in passing and stops what is not heard',t=>{
  const sounds=[]
  class Media{paused=true;constructor(url){this.url=url;sounds.push(this)}play(){this.paused=false;return Promise.resolve()}pause(){this.paused=true}}
  const old=globalThis.Audio;globalThis.Audio=Media
  t.after(()=>{if(old)globalThis.Audio=old;else delete globalThis.Audio})
  const ctx=context(),bus=ctx.createGain(),city=ctx.createGain();city.connect(bus)
  const mixer={ctx,bus,gains:{city}}
  const g={type:'foot',speed:0,camYaw:0,pos:{x:0,z:0},clock:noon,landmarks:{current:undefined},shops:{}}
  const run=seconds=>{for(let i=0;i<seconds*30;i++){ctx.currentTime+=1/30;soundscape(mixer,g,true)}}
  run(2)
  assert.equal(city.to[0],bus,'an ordinary street leaves the mixer alone')
  assert.equal(sounds.length,0)
  g.pos=chawk;run(1)
  assert.deepEqual(sounds.map(s=>[s.url,s.paused]),[['/audio/places/bazar.mp3',false]])
  const street=city.to[0];assert.notEqual(street,bus);assert.ok(street.gain.value<.5,'the city steps back')
  const before=ctx.nodes
  g.landmarks.current={id:'lalbagh',host:{x:0,z:0}};run(6)
  assert.ok(sounds[0].paused,'the market is silent in the park')
  assert.equal(sounds.length,1,'and the park needs no file')
  assert.ok(ctx.nodes>before,'the garden was computed and plays')
  // A shop shuts everything out, the street comes back afterwards.
  g.shops.inside={};run(5);assert.equal(street.gain.value,1)
  delete g.shops.inside;g.landmarks.current=undefined;run(1)
  assert.equal(sounds.length,1,'the loop is used again');assert.equal(sounds[0].paused,false)
  g.type='sedan';g.pos={x:0,z:0};run(6)
  assert.ok(sounds[0].paused);assert.equal(street.gain.value,1)
  g.transit={riding:true};run(1);assert.equal(sounds.at(-1).url,'/audio/places/metro.mp3')
  for(let i=0;i<200;i++){ctx.currentTime+=1/30;soundscape(mixer,null,false)}
  assert.ok(sounds.every(s=>s.paused),'the menu is silent')
})
