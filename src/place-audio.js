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
  const level=volume*(mixer.areaSpeaking?.33:1)
  if(mixer.layer&&mixer.layer.level!==level){
    mixer.layer.gain.gain.setTargetAtTime(level,mixer.ctx.currentTime,.18)
    mixer.layer.level=level
  }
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
    ctx.createMediaElementSource(media).connect(gain).connect(mixer.bus)
    bank[next]={media,gain}
  }
  const pair=mixer.layer=bank[next]
  pair.media.play().catch(()=>{})
  pair.level=level
  pair.gain.gain.setTargetAtTime(level,ctx.currentTime,.27)
}
