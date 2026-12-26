import {assetUrl} from './assets.js'
import {expressionMeter} from './viseme.js'
import {cues,streetResponses} from './people-lines.js'

// Never derive a voice from a recycled mesh. These are the stable cast slots
// in foot-talk-life and biponi-visitors, respectively.
export const streetCast=['hasib','tisha','munir','ratul','jui','mita','hannan','shakil','raka','aziz','kamal']
export const marketCast=['rupa','masud','asha','kamalshop','farid','joy']
export function streetCue(person,line){
  if(!person.area&&line===person.hello[0])return 0
  if(!person.area&&line===person.work[0])return 1
  const index=streetResponses.indexOf(line)
  return index<0?-1:index+2
}

// A single foreground voice owns the channel. One mono reel per person,
// loaded at first contact. Skip stale decodes if a second reply wins the race.
export function createPeopleVoices(g){
  const meter=expressionMeter(),cache=new Map()
  let request=0,active,bus
  function stop(){
    request++
    if(active){
      const {source,gain}=active,now=g.mixer.ctx.currentTime
      gain.gain.cancelScheduledValues(now)
      gain.gain.setTargetAtTime(0,now,.004)
      source.stop(now+.02)
      active=null
      g.mixer.chatting=false
    }
    meter.reset()
  }
  function warm(key){
    const ctx=g.mixer?.ctx
    if(!ctx||!cues[key])return
    let track=cache.get(key)
    if(track)cache.delete(key)
    else{
      // Decode only two long reels plus the current one, also on phones.
      if(cache.size>=3)cache.delete(cache.keys().next().value)
      track=fetch(assetUrl('audio/people/'+key+'.mp3'))
        .then(response=>response.ok?response.arrayBuffer():Promise.reject())
        .then(bytes=>ctx.decodeAudioData(bytes))
        .catch(()=>{if(cache.get(key)===track)cache.delete(key);return null})
    }
    cache.set(key,track)
    return track
  }
  async function speak(key,index){
    stop()
    const region=cues[key]?.[index],ctx=g.mixer?.ctx
    if(!region||!ctx)return false
    const token=request
    const buffer=await warm(key)
    if(!buffer||token!==request)return false
    const [offset,duration]=region
    const source=ctx.createBufferSource(),gain=ctx.createGain()
    source.buffer=buffer
    bus??=g.mixer.bus
    source.connect(gain);gain.connect(bus)
    const when=ctx.currentTime+.025
    gain.gain.value=g.settings.voices/100
    active={key,index,source,buffer,gain,offset,duration,when}
    source.onended=()=>{
      source.disconnect();gain.disconnect()
      if(token!==request)return
      active=null;g.mixer.chatting=false;meter.reset()
    }
    source.start(when,offset,duration)
    g.mixer.chatting=true
    return true
  }
  function sample(dt){
    if(!active)return meter.reset()
    const {when,buffer,offset,duration}=active
    const now=g.mixer.ctx.currentTime
    return meter.sample(dt,buffer,offset+now-when,offset,offset+duration)
  }
  return {warm,speak,stop,sample,get playing(){return !!active}}
}
