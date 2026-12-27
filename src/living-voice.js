// One person near the player who says one thing. Food stalls, the usher and
// overheard adda all use this single voice, so nobody talks over anybody.
// The caption stays for a reading time when the sound is off or missing.
import {assetUrl} from './assets.js'
import {captionLine} from './cinematic.js'

const {min,max,hypot}=Math
// Time to read a line, for lines that have no recording.
export const reading=line=>min(7,max(1.7,.9+line.bn.length*.062))

// The caption strip shared by the hall, the march and every passer-by of this
// module. Whoever is speaking (`by`) keeps it until they stop, and nobody
// wipes away the words of somebody else.
let strip
export function caption(name,bn,en,by=''){
  if(typeof document==='undefined')return
  if(!strip){
    strip=document.createElement('div')
    strip.className='voice-cue living-cue';strip.hidden=true
    document.body.appendChild(strip)
  }
  const now=performance.now()
  if(strip.by!==by&&!strip.hidden&&(!bn||now-strip.at<300))return
  strip.by=by;strip.at=now
  const key=bn?name+'|'+bn:''
  if(strip.key===key)return
  strip.key=key;strip.hidden=!bn
  if(!bn)return
  strip.innerHTML='<b></b>'+captionLine(bn,en)
  strip.firstChild.textContent=name
}
// Talks, photographs and rides stop the frames in which somebody would take
// their words down again. The mixer runs on, so it does that instead.
function fade(){
  if(strip&&!strip.hidden&&performance.now()-strip.at>400){strip.hidden=true;strip.key=''}
}
export const nameOf=(g,p)=>g.settings?.subtitle==='বাংলা'?p.who:p.name||p.who
// An older system may be showing somebody's words at the same spot.
export const captionBusy=()=>typeof document!=='undefined'&&!!document.querySelector('.voice-cue:not(.living-cue):not([hidden])')

export function createLineVoice(g,folder){
  const {mixer}=g
  let media,graph,line=null,at=null,since=0,length=0,sound=false,waiting=[],clear=false,late=0
  const heardBy=()=>{const o=g.settings||{};return !!mixer?.ctx&&!o.mute&&o.voices>0&&o.volume>0}
  function build(){
    const ctx=mixer?.ctx
    if(graph||!ctx||typeof Audio==='undefined')return
    media=new Audio();media.preload='auto'
    media.addEventListener('error',()=>{sound=false})
    const tone=ctx.createBiquadFilter(),pan=ctx.createStereoPanner(),gain=ctx.createGain()
    tone.type='lowpass';tone.frequency.value=16000;gain.gain.value=0
    ctx.createMediaElementSource(media).connect(tone).connect(pan).connect(gain).connect(mixer.bus)
    graph={ctx,tone,pan,gain}
  }
  function level(){
    if(!at)return 0
    const dx=at.x-g.pos.x,dz=at.z-g.pos.z,d=hypot(dx,dz)
    if(graph)graph.pan.pan.setTargetAtTime(max(-.7,min(.7,(dx*Math.cos(g.camYaw)-dz*Math.sin(g.camYaw))/max(d,2.2)*.75)),graph.ctx.currentTime,.08)
    return max(0,1-d/(at.reach||15))**1.6
  }
  const show={
    // The street steps back a little while somebody near is speaking.
    owner:g,quiet:1,get hush(){return line&&sound&&clear?.5:1},
    mix(opts,enabled){
      fade()
      if(!graph)return
      const v=line&&sound&&enabled&&!opts.mute&&!document.hidden?level()*opts.voices/100:0
      graph.gain.gain.setTargetAtTime(v,graph.ctx.currentTime,.06)
      if(line&&sound&&enabled&&!document.hidden){if(media.paused&&!media.ended)media.play().catch(()=>{})}
      else if(!media.paused)media.pause()
    }
  }
  mixer?.shows?.add(show)
  function begin(next){
    line=next.line;at=next.at;since=0;late=0;clear=false;length=max(line.seconds||0,line.seconds&&heardBy()?0:reading(line))
    build()
    sound=!!graph&&!!line.seconds&&!line.silent
    if(sound)media.src=assetUrl(folder+line.id+'.mp3')
  }
  return {
    // `where` is {x,z,reach}. Several lines wait for each other.
    say(next,where,{now=false}={}){
      if(!next)return
      if(now){waiting=[];line=null}
      waiting.push({line:next,at:where})
      if(waiting.length>12)waiting.shift()
    },
    update(dt){
      if(!line){
        if(waiting.length)begin(waiting.shift())
        return
      }
      // A file that is still loading does not eat up the line, for two seconds at most.
      if(!(sound&&media.readyState<3&&!media.error&&(late+=dt)<2))since+=dt
      const near=level()
      // Off when nobody could hear it, or when it has been said.
      if(since>length+.25||near<=0&&since>.4){
        if(near<=0)waiting=[]
        line=null;at=null;caption('','','','line')
        return
      }
      // The older strip stands at the same place: while it is used, ours goes.
      clear=near>.1
      if(clear){if(captionBusy())caption('','','','line');else caption(nameOf(g,line),line.bn,line.en,'line')}
    },
    stop(){waiting=[];if(line)caption('','','','line');line=at=null},
    // `heard` is true while the words are near enough to be shown.
    get speaking(){return line},get heard(){return !!line&&clear},get busy(){return !!line||waiting.length>0},
    dispose(){this.stop();media?.pause();mixer?.shows?.delete(show)}
  }
}
