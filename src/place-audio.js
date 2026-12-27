import {assetUrl} from './assets.js'
export function ambience(site){
  if(!site)return
  if(site.id==='mirpur')return 'stadium'
  if(site.id==='gulshan'||site.id==='banani'||site.home==='gulshan')return 'gulshan'
  if(site.home)return
  if(site.id==='dmc')return 'wards'
  if(['sadar','ahsan'].includes(site.id))return 'ghat'
  if(['chawk','nilkhet','newmarket','kawran','farmgate'].includes(site.id))return 'bazar'
  return 'campus'
}
// Media is loaded only when first entering the neighbourhood. A shared gain
// is attached to the normal master bus and obeys mute, pausing and tab focus.
export function soundscape(mixer,game,enabled){
  const next=enabled&&!game?.shops?.inside&&(game?.responding?'ambulance':game?.transit?.riding?'metro':
    game?.onFerry?'ghat':ambience(game?.landmarks?.current))
  const inside=game?.type==='sedan'||game?.type==='bus'
  const volume=next==='ambulance'?.22:inside?.23:.61
  const level=volume*(mixer.areaSpeaking?.33:1)*(mixer.hushed??1)
  if(mixer.layer&&mixer.layer.level!==level){
    mixer.layer.gain.gain.setTargetAtTime(level,mixer.ctx.currentTime,.18)
    mixer.layer.level=level
  }
  if(enabled&&game)mixer.layer?.space(game)
  if(mixer.zone===next)return
  mixer.zone=next
  const ctx=mixer.ctx
  if(mixer.layer){
    const old=mixer.layer
    old.gain.gain.setTargetAtTime(0,ctx.currentTime,.18)
    setTimeout(()=>{if(old!==mixer.layer)old.media.pause()},800)
  }
  mixer.layer=null
  if(!next)return
  const bank=mixer.ambient??={}
  if(!bank[next]){
    const media=new Audio(assetUrl('audio/places/'+next+'.mp3'))
    media.loop=true
    const gain=ctx.createGain()
    gain.gain.value=0
    const space=spaceAudio(ctx,ctx.createMediaElementSource(media),gain)
    gain.connect(mixer.bus)
    bank[next]={media,gain,space}
  }
  const pair=mixer.layer=bank[next]
  pair.media.play().catch(()=>{})
  pair.level=level
  pair.gain.gain.setTargetAtTime(level,ctx.currentTime,.27)
}

// The source is the original recording. Two short, attenuated reflections
// model a hard-walled interior. No feedback loop or generated impulse noise.
export function spaceAudio(ctx,source,bus){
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
    const focus=voice?g.outings?.companion?.live:g.landmarks?.current?.host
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
