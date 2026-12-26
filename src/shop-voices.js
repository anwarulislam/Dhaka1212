import {assetUrl} from './assets.js'
import {expressionMeter} from './viseme.js'
import {captionLine} from './cinematic.js'
import {lines} from './shop-lines.js'

const players=['rafi','nila','babu']
const names=['Rafi','Nila','Babu']
// Keep dialogue local for the desktop app. Each compressed track contains
// one speaker. Fetch just the pair in the room and cap decoded PCM in memory.
export function shopVoices(g,caption){
  const mixer=g.mixer,tracks=new Map()
  const meter=expressionMeter()
  let generation=0,sources=[],turns=[],previous=null,output
  function track(key){
    if(!mixer.ctx)return Promise.resolve(null)
    if(!tracks.has(key)){
      if(tracks.size===4)tracks.delete(tracks.keys().next().value)
      const data=fetch(assetUrl('audio/shops/'+key+'.mp3'))
        .then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()})
        .then(b=>mixer.ctx.decodeAudioData(b))
        .catch(()=>{tracks.delete(key);return null})
      tracks.set(key,data)
    }
    return tracks.get(key)
  }
  function warm(kind){track(players[g.persona]);track(kind)}
  function stop(){
    generation++
    for(const node of sources){node.stop();node.disconnect()}
    sources=[];turns=[];previous=null;meter.reset()
    mixer.chatting=false
    caption.hidden=true
  }
  async function exchange(shop,question,answer){
    stop()
    const n=generation,hero=players[g.persona]
    const parts=[[hero,question,names[g.persona]],[shop.kind,answer,shop.keeper]]
    const audio=await Promise.all(parts.map(([key])=>track(key)))
    if(n!==generation)return
    const ctx=mixer.ctx
    if(!ctx)return
    if(!output){
      output=ctx.createGain()
      output.connect(mixer.bus)
    }
    output.gain.value=g.settings.voices/100
    let when=ctx.currentTime+.035
    for(const [i,[id,index,name]] of parts.entries()){
      const [offset,duration,bn,en]=lines[id][index]
      const buffer=audio[i]
      if(buffer){
        const node=ctx.createBufferSource()
        node.buffer=buffer
        node.connect(output)
        node.start(when,offset,duration)
        sources.push(node)
      }
      turns.push({player:i===0,name,words:captionLine(bn,en),when,end:when+duration,buffer,offset})
      when+=duration+.17
    }
    mixer.chatting=true
  }
  function update(dt){
    if(!turns.length)return null
    const now=mixer.ctx.currentTime
    if(now>=turns[1].end){stop();return null}
    const turn=now>=turns[1].when?turns[1]:turns[0]
    if(previous!==turn){
      caption.querySelector('b').textContent=turn.name
      caption.querySelector('span').innerHTML=turn.words
      caption.hidden=false;previous=turn
    }
    const shape=meter.sample(dt,turn.buffer,now-turn.when+turn.offset,turn.offset,turn.offset+turn.end-turn.when)
    return {player:turn.player,level:shape.level,shape}
  }
  return {exchange,stop,warm,update}
}
