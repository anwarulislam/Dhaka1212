import {assetUrl} from './assets.js'

// The show's own track. It loads the first time somebody comes near the
// plaza, and while it plays its position is the clock the dancers follow.
export function createTrack(mixer){
  let media,gain,on=false,from=0,level=0
  const stage={
    // Radio steps aside for the drums and comes back as the player leaves.
    get quiet(){return on?1-Math.min(1,level*1.3):1},
    mix(opts,enabled){
      if(!media)return
      if(!gain&&mixer.ctx){
        gain=mixer.ctx.createGain();gain.gain.value=0
        mixer.ctx.createMediaElementSource(media).connect(gain).connect(mixer.bus)
      }
      if(!gain)return
      const play=on&&enabled&&!opts.mute&&!document.hidden
      gain.gain.setTargetAtTime(play?level*opts.music/100:0,mixer.ctx.currentTime,.09)
      if(play&&media.paused&&!media.ended){
        if(Math.abs(media.currentTime-from)>.05)media.currentTime=from
        media.play().catch(()=>{})
      }else if(!play&&!media.paused)media.pause()
    }
  }
  if(mixer)mixer.stage=stage
  return {
    load(){
      if(media||typeof Audio==='undefined')return
      media=new Audio()
      media.preload='auto'
      media.src=assetUrl('audio/flashmob.mp3')
    },
    play(){on=true;from=0;if(media&&!media.paused)media.pause()},
    stop(){on=false;media?.pause()},
    // Remember the place in the show, so a pause or an unmute picks it up.
    at(time,near){from=time;level=near},
    get time(){return on&&media&&!media.paused&&!media.ended&&media.readyState>2?media.currentTime:null}
  }
}
