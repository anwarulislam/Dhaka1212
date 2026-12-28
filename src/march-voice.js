// The sound of the march: one voice through a hand megaphone, everybody's
// answer, and the murmur of people who walk. Three small streams of its own,
// apart from the hall, the stalls and NSU. The march clock decides what is
// heard: arriving in the middle of a sentence means hearing its second half.
// Without sound, and for lines nobody has recorded yet, the captions run on.
import {assetUrl} from './assets.js'
import {correction} from './programme-player.js'
import {caption,captionBusy,nameOf} from './living-voice.js'

const {min,max,hypot,cos,sin}=Math
const folder='audio/march/',cue=9                       // seconds ahead to fetch the next clip
export const reach={call:190,answer:210,murmur:46},reads=34
// How loud something is `d` metres away. A street carries a long way.
export const loudness=(d,far)=>max(0,1-d/far)**2.3

export function createMarchVoice(g){
  const {mixer}=g,places={call:{x:0,z:0},answer:{x:0,z:0}}
  const word={i:0,t:0,now:null,since:0,next:null},failed=new Set()
  let graph=null,decks=null,near=0,inside=false,shown=false,frozen=false,stamp=0
  function deck(ctx,out,horn){
    const media=new Audio();media.preload='auto';media.preservesPitch=true
    const air=ctx.createBiquadFilter(),pan=ctx.createStereoPanner(),gain=ctx.createGain()
    air.type='lowpass';air.frequency.value=9000;gain.gain.value=0
    let node=ctx.createMediaElementSource(media)
    if(horn)for(const [type,hz,q] of [['highpass',430,.9],['peaking',1700,1.1],['lowpass',4200,.8]]){
      const f=ctx.createBiquadFilter();f.type=type;f.frequency.value=hz;f.Q.value=q;if(type==='peaking')f.gain.value=5
      node.connect(f);node=f
    }
    node.connect(air).connect(pan).connect(gain).connect(out)
    const d={media,air,pan,gain,clip:null}
    media.addEventListener('error',()=>{if(d.clip)failed.add(d.clip)})
    return d
  }
  function build(){
    const ctx=mixer?.ctx
    if(graph||!ctx||typeof Audio==='undefined')return
    decks={call:deck(ctx,mixer.bus,true),answer:deck(ctx,mixer.bus,false),murmur:deck(ctx,mixer.bus,false)}
    decks.murmur.media.loop=true
    graph={ctx}
  }
  function load(d,id,path=folder){
    if(d.clip===id||failed.has(id))return
    d.clip=id;d.media.src=assetUrl(path+id+'.mp3')
  }
  function drop(){
    for(const d of Object.values(decks||{})){d.media.pause();if(d.clip){d.clip=null;d.media.removeAttribute('src');d.media.load()}}
  }
  const deckOf=w=>w?.line?.seconds&&!failed.has(w.line.id)?w.kind==='answer'?'answer':'call':null
  function set(param,v,time){if(param.want===v)return;param.want=v;param.setTargetAtTime(v,graph.ctx.currentTime,time)}
  // Where it comes from, and how much air and wall is in between.
  function put(d,at,far,strength,opts,on){
    const dx=at.x-g.pos.x,dz=at.z-g.pos.z,away=hypot(dx,dz),wall=inside?.1:1
    set(d.gain.gain,on?loudness(away,far)*strength*wall*opts.voices/100:0,.07)
    set(d.pan.pan,max(-.75,min(.75,(dx*cos(g.camYaw)-dz*sin(g.camYaw))/max(away,6)*.8)),.09)
    set(d.air.frequency,inside?620:max(1500,11000-away*62),.15)
  }
  const show={
    owner:g,
    get quiet(){return 1-.55*near},get hush(){return 1-.3*near},
    mix(opts,enabled){
      if(!near){if(graph)drop();return}
      // A conversation can keep the mixer running while the march clock stops.
      // Hold the decks without seeking or loading new clips until it resumes.
      if(!enabled||frozen||opts.mute||!opts.voices||!opts.volume||document.hidden||performance.now()-stamp>240){
        if(decks)for(const d of Object.values(decks))if(!d.media.paused)d.media.pause()
        return
      }
      build()
      if(!graph)return
      const {now,next}=word
      for(const kind of ['call','answer']){
        const d=decks[kind],mine=deckOf(now)===kind?now:null
        put(d,places[kind],reach[kind],kind==='call'?1.15:1.3,opts,!!mine)
        if(mine)load(d,mine.line.id)
        else if(next&&deckOf(next)===kind&&next.at-word.t<=cue)load(d,next.line.id)
        const {media}=d
        if(!mine||d.clip!==mine.line.id){if(!media.paused)media.pause();continue}
        if(media.readyState>0){
          const {seek,rate}=correction(word.since-media.currentTime),speech=now.kind==='speech'
          if(seek&&!media.seeking&&word.since<(media.duration||Infinity)-.05)media.currentTime=word.since
          const r=speech?rate:1;if(media.playbackRate!==r)media.playbackRate=r
        }
        if(media.paused&&!media.ended)media.play().catch(()=>{})
      }
      // Clapping after the speech, the murmur of people in between.
      const d=decks.murmur,clap=now?.kind==='clap',id=clap?'applause-small':'murmur'
      if(failed.has(id)){if(!d.media.paused)d.media.pause();return}
      load(d,id,'audio/tsc/')
      d.media.loop=!clap
      put(d,places.answer,clap?120:reach.murmur,clap?1:now?.2:.5,opts,true)
      if(d.media.paused&&!(clap&&d.media.ended))d.media.play().catch(()=>{})
    }
  }
  mixer?.shows?.add(show)
  function subtitle(){
    const {now,since}=word
    let line=null,who=null
    if(now&&now.kind!=='clap'&&!inside){
      const at=places[now.kind==='answer'?'answer':'call'],d=hypot(at.x-g.pos.x,at.z-g.pos.z)
      if(d<(now.kind==='speech'?reads+8:reads)&&!captionBusy()){
        line=now.kind==='speech'?now.line.lines.find(l=>since>=l.at-.05&&since<l.to+.25):now.line
        who=now.kind==='answer'?(g.settings?.subtitle==='বাংলা'?'সবাই':'Everybody'):nameOf(g,now.line)
      }
    }
    if(line){caption(who,line.bn,line.en,'march');shown=true}
    else if(shown){caption('','','','march');shown=false}
  }
  return {
    word,places,
    // `next` is what wordAt() found, `level` how near the march is (0 to 1).
    update(next,level,{indoors=false,still=false}={}){
      Object.assign(word,next);near=level;inside=indoors;frozen=still;stamp=performance.now()
      subtitle()
    },
    get speaking(){return word.now},
    get heard(){return !!decks&&Object.values(decks).some(d=>!d.media.paused)},
    quiet(){near=0;word.now=word.next=null;if(shown){caption('','','','march');shown=false}if(graph)drop()},
    dispose(){this.quiet();mixer?.shows?.delete(show)}
  }
}
