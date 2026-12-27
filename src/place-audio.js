import {assetUrl} from './assets.js'
import {zoneAt} from './district.js'
import {mix,placeAt,record,made,rate} from './district-sound.js'

// The recorded loop of a site or a quarter, if it has one. A place without an
// entry has none: it never borrows the students of the campus.
export function ambience(site,zone){
  for(const name in placeAt(site,zone)?.beds)if(!made.includes(name))return name
}
// Beds and calls around the player. The table in district-sound.js says what
// belongs to a place at this hour. Recorded loops load when they are first
// heard, made sounds are computed a millisecond per frame. Everything hangs on
// the master bus and obeys mute, pausing and tab focus.
export function soundscape(mixer,game,enabled){
  (mixer.scene??=scene(mixer))(game,enabled)
}
// What is left of the city loop beside a full bed, as a share of its 1.8.
const behind=.46/1.8,beat=.4

function scene(mixer){
  const {ctx}=mixer,layers=[],tapes=new Map(),last=new Map(),queue=[],want={beds:new Map(),calls:new Map(),street:1}
  let due=-1,site,only,nodes,voices=0,air=1,street=1
  // Made sounds share one chain, so rooms and cabins muffle them together. The
  // city loop passes one more gain, which a quiet street turns down slowly.
  // The mixer goes on setting its own levels in front of it.
  function build(){
    const field=ctx.createGain(),open=ctx.createGain(),city=ctx.createGain(),loop=mixer.gains?.city
    open.connect(mixer.bus);city.connect(mixer.bus)
    if(loop){loop.disconnect();loop.connect(city)}
    return {field,city,space:spaceAudio(ctx,field,open,true)}
  }
  function tapeOf(kind){
    const have=tapes.get(kind)
    if(!have){tapes.set(kind,'soon');queue.push([kind])}
    return have==='soon'?null:have
  }
  function develop(ms){
    const next=queue[0]
    if(!next)return
    next[1]??=record(next[0])
    if(!next[1].work(ms))return
    queue.shift()
    const {out}=next[1],b=ctx.createBuffer(1,out.length,rate)
    b.copyToChannel(out,0);tapes.set(next[0],b)
  }
  function layer(name){
    const gain=ctx.createGain(),l={name,gain,own:made.includes(name),goal:0,level:0,seen:0,until:0,on:false}
    gain.gain.value=0
    if(l.own)gain.connect(nodes.field)
    else{
      l.media=new Audio(assetUrl('audio/places/'+name+'.mp3'));l.media.loop=true
      l.space=spaceAudio(ctx,ctx.createMediaElementSource(l.media),gain)
      gain.connect(mixer.bus)
    }
    layers.push(l)
    return l
  }
  function start(l){
    if(l.media){l.media.play().catch(()=>{});l.on=true;return}
    const b=tapeOf(l.name)
    if(!b)return
    l.source=ctx.createBufferSource();l.source.buffer=b;l.source.loop=true
    l.source.connect(l.gain);l.source.start(0,Math.random()*b.duration)
    l.on=true
  }
  function stop(l){
    l.on=false
    if(l.media)l.media.pause()
    else{l.source.stop();l.source.disconnect();l.source=null}
  }
  // One bird, one bell. Somewhere to the left or right, near or some houses
  // away. An aircraft crosses from one side to the other.
  function call(kind,b,gain,now){
    const far=Math.random(),side=Math.random()<.5?-1:1,source=ctx.createBufferSource()
    const tone=ctx.createBiquadFilter(),pan=ctx.createStereoPanner(),out=ctx.createGain()
    source.buffer=b;source.playbackRate.value=.95+.1*Math.random()
    tone.type='lowpass';tone.frequency.value=9000-6600*far
    pan.pan.value=side*(.15+.6*Math.random())
    if(kind==='jet'){pan.pan.setValueAtTime(-.7*side,now);pan.pan.linearRampToValueAtTime(.7*side,now+b.duration)}
    out.gain.value=gain*(1-.7*far)
    source.connect(tone).connect(pan).connect(out).connect(nodes.field)
    source.onended=()=>{out.disconnect();voices--}
    voices++;last.set(kind,now+b.duration+2);source.start()
  }
  function listen(g,now){
    if(only===undefined)mix(site,g.pos&&zoneAt(g.pos.x,g.pos.z),g.clock,!!g.room,want)
    else{
      want.beds.clear();want.calls.clear();want.street=only?behind:1
      if(only)want.beds.set(only,only==='ambulance'?.22:.61)
    }
    if(!nodes){
      if(!want.beds.size&&!want.calls.size&&want.street===1)return
      nodes=build()
    }
    for(const l of layers)l.seen=0
    for(const [name,gain] of want.beds){
      const l=layers.find(l=>l.name===name)||layer(name)
      l.goal=gain;l.seen=1
    }
    for(const l of layers)if(!l.seen)l.goal=0
    for(const [kind,[every,gain]] of want.calls){
      const b=tapeOf(kind)
      if(b&&voices<3&&now>(last.get(kind)||0)&&Math.random()<beat/every)call(kind,b,gain,now)
    }
    if(Math.abs(want.street-street)>.02){street=want.street;nodes.city.gain.setTargetAtTime(street,now,only===''?.2:1.1)}
  }
  function update(g,enabled){
    const now=ctx.currentTime,here=g?.landmarks?.current
    const alone=!enabled||!g||g.shops?.inside?'':g.responding?'ambulance':g.transit?.riding?'metro':g.onFerry?'ghat':undefined
    if(now>=due||here!==site||alone!==only){site=here;only=alone;due=now+beat;listen(g,now)}
    if(!nodes)return
    develop(.9)
    // A cabin keeps the street out, the wind of a fast ride covers the birds,
    // and everything steps back when somebody speaks.
    const near=(g?.type==='sedan'||g?.type==='bus'?.38:1)*(mixer.areaSpeaking?.33:1)*(mixer.hushed??1)
    const soft=only===''?0:near*(1-.75*Math.min(1,Math.abs(g.speed||0)/15))
    if(Math.abs(soft-air)>.03||!soft&&air){air=soft;nodes.field.gain.setTargetAtTime(soft,now,.18)}
    for(let i=0;i<layers.length;i++){
      const l=layers[i],level=l.own?l.goal:l.goal*near
      if(level!==l.level&&(Math.abs(level-l.level)>.003+.03*l.level||!level)){
        l.gain.gain.setTargetAtTime(level,now,l.was===l.goal?.18:.5)
        l.level=level;l.was=l.goal
      }
      if(level){l.until=now+3;if(!l.on)start(l)}
      else if(l.on&&now>l.until)stop(l)
      if(l.on&&enabled&&g)l.space?.(g)
    }
    if(enabled&&g)nodes.space(g)
  }
  // For tools and tests: what plays, and what should.
  return Object.assign(update,{layers,want})
}

// The source is the original recording. Two short, attenuated reflections
// model a hard-walled interior. No feedback loop or generated impulse noise.
// `wide` is for sounds from all around, which do not follow the host of a site.
export function spaceAudio(ctx,source,bus,wide=false){
  const tone=ctx.createBiquadFilter(),pan=ctx.createStereoPanner()
  tone.type='lowpass';tone.frequency.value=19000;tone.Q.value=-2
  source.connect(tone).connect(pan).connect(bus)
  const taps=[.045,.081].map((delay,i)=>{
    const reflection=ctx.createDelay(.15),gain=ctx.createGain(),side=ctx.createStereoPanner()
    side.pan.value=i?.49:-.49
    reflection.delayTime.value=delay;gain.gain.value=0
    tone.connect(reflection).connect(gain).connect(side).connect(bus)
    return gain
  })
  let last=-1
  return (g,voice=false)=>{
    const now=ctx.currentTime
    if(!voice&&now-last<.09)return
    last=now
    const cab=['bus','sedan','ambulance'].includes(g.type),room=g.room
    const focus=wide?null:voice?g.outings?.companion?.live:g.landmarks?.current?.host
    let angle=0
    if(focus){
      const dx=focus.x-g.pos.x,dz=focus.z-g.pos.z
      angle=(dx*Math.cos(g.camYaw)-dz*Math.sin(g.camYaw))/Math.hypot(dx,dz,2.4)
    }
    pan.pan.setTargetAtTime(angle*(voice?.22:.57),now,.085)
    tone.frequency.setTargetAtTime(voice?16500:cab?1150:room?4850:19000,now,.12)
    const level=room?Math.min(.215,.072+room.h*.024):cab?.029:0
    taps.forEach((tap,i)=>tap.gain.setTargetAtTime(level*(i?.45:1),now,.082))
  }
}
