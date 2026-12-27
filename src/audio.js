import {soundscape} from "./place-audio.js"
import {assetUrl} from './assets.js'
import {jamRadio} from './jam-radio.js'

// new Audio(url) can start fetching before preload is set. Only the
// theme and city ambience have a non-zero menu gain. The other loops
// still start together in the first user gesture, including on mobile.
function clip(id,preload='none'){
  const a=new Audio()
  a.preload=preload
  a.src=assetUrl('audio/'+id+'.mp3')
  return a
}

export class Mixer {
  constructor() {
    this.clips={}
    // Spoken programmes and processions. Each brings a mix() for its own
    // sources and says how far the radio and the street step back.
    this.shows=new Set()
    this.voice=new Audio()
    this.foley={shop:clip('shop'),door:clip('door')}
    this.ad=clip('ad')
    this.jam=jamRadio(this.ad)
    for(const id of ['theme','engine','rain','city','rock','folk']){
      const a=this.clips[id]=clip(id,id==='theme'||id==='city'?'auto':'none')
      a.loop=true;a.volume=0;a.preservesPitch=false
    }
  }
  start(){
    if(!this.ctx){
      this.ctx=new AudioContext()
      this.bus=this.ctx.createGain()
      this.bus.connect(this.ctx.destination)
      this.gains={}
      for(const a of [this.voice,this.ad,...Object.values(this.foley)])this.ctx.createMediaElementSource(a).connect(this.bus)
      for(const [k,a] of Object.entries(this.clips)){
        const g=this.gains[k]=this.ctx.createGain()
        g.gain.value=0
        this.ctx.createMediaElementSource(a).connect(g).connect(this.bus)
        a.volume=1
      }
    }
    this.ctx.resume().catch(()=>{})
    for(const a of Object.values(this.clips))if(a.paused)a.play().catch(()=>{})
  }
  say(index){
    if(!this.ctx)return
    this.voice.src=assetUrl('audio/vo/'+index+'.mp3')
    this.voice.play().catch(()=>{})
  }
  reset(){
    this.voice.pause();this.voice.removeAttribute('src')
    this.jam.reset()
  }
  update(opts,game,inGame){
    if(!this.ctx)return
    const set=(node,n)=>{
      if(node.targetLevel!==n){
        node.gain.setTargetAtTime(n,this.ctx.currentTime,.11)
        node.targetLevel=n
      }
    }
    soundscape(this,game,inGame)
    set(this.bus,opts.mute||document.hidden?0:opts.volume/100)
    if(!inGame)this.voice.pause()
    else if(this.voice.src&&this.voice.paused&&!this.voice.ended)this.voice.play().catch(()=>{})
    const voice=(!this.voice.paused||this.chatting||this.areaSpeaking)&&opts.voices>0
    this.jam.update(game,inGame&&game?.radio&&!game.shops?.inside&&!voice&&opts.music>0&&
      opts.volume>0&&!opts.mute&&!document.hidden)
    this.ad.volume=opts.music/100
    this.voice.volume=opts.voices/100
    const duck=voice||!this.ad.paused?.37:1
    const s=Math.abs(game?.speed||0)
    const rpm=game?.motion?.rpm??0
    this.clips.engine.playbackRate=game?.onBoat?.6+Math.min(s,32)*.029:game?.type==='bike'?.69+rpm*1.14:game?.type==='bus'?.52+rpm*.53:.6+rpm*.76
    set(this.gains.engine,inGame&&game.type!=='foot'&&game.type!=='rickshaw'&&game.type!=='cycle'&&!game.flight?.active&&!game.onTrain&&!game.transit?.riding?(.72+Math.min(1.4,s*.09))*duck:0)
    const inside=game?.shops?.inside||game?.dining?.seated
    set(this.gains.rain,inGame&&game.rain?(inside?.35:3.8)*(this.hushed??1):0)
    // A live show nearby plays its own music and quietens the radio.
    this.stage?.mix(opts,inGame)
    let quiet=this.stage?.quiet??1,hush=1
    // Two games stay alive side by side. A show of the one that rests says
    // nothing and leaves the sound of the other alone.
    for(const show of this.shows){
      const here=!show.owner||show.owner===game
      show.mix(opts,inGame&&here)
      if(here){quiet=Math.min(quiet,show.quiet);hush=Math.min(hush,show.hush)}
    }
    if(!inGame)quiet=hush=1
    const vol=opts.music/100*duck*(inside?.3:1)*quiet
    set(this.gains.theme,(inGame?(game.radio===1?.23:0):.31)*vol)
    set(this.gains.rock,inGame&&game.radio===2?.38*vol:0)
    set(this.gains.folk,inGame&&game.radio===3?.58*vol:0)
    this.hushed=hush
    set(this.gains.city,inGame?(inside?.46:1.8)*duck*hush:.19)
  }
  effect(kind,traffic){
    if(!this.ctx)return
    if(this.foley[kind]){
      const s=this.foley[kind]
      s.currentTime=0;s.volume=.75;s.play().catch(()=>{})
      return
    }
    // Approaching vehicles sound where they are in the street. All voices
    // still go through the game's volume and mute controls.
    let out=this.bus
    const level=traffic?.level??1
    if(traffic?.pan&&this.ctx.createStereoPanner){
      const pan=this.ctx.createStereoPanner()
      pan.pan.value=Math.max(-1,Math.min(1,traffic.pan))
      pan.connect(out);out=pan
    }
    if(kind==='bell'){
      // A thumb lever strikes twice. The shell's uneven overtones decay at
      // different rates, through the same master bus as the rest of the city.
      const now=this.ctx.currentTime
      if(!traffic&&now<this.nextBell)return
      if(!traffic)this.nextBell=now+.36
      for(const offset of [0,.14]){
        for(const [hz,peak,length] of [[1474,.079,.8],[1491,.039,.69],[3090,.021,.4],[4554,.014,.17]]){
          const start=now+offset,o=this.ctx.createOscillator(),gain=this.ctx.createGain()
          o.frequency.value=hz
          gain.gain.setValueAtTime(.0001,start)
          gain.gain.exponentialRampToValueAtTime(level*peak*(offset?.71:1),start+.002)
          gain.gain.exponentialRampToValueAtTime(.0001,start+length)
          o.connect(gain).connect(out);o.start(start);o.stop(start+length)
        }
      }
      return
    }
    const impact=kind==='crash',horn=kind==='horn',siren=kind==='siren'
    const tones=traffic?.type==='bus'?[223,281]:traffic?.type==='bike'?[525]:traffic?.type==='cng'?[447,535]:[390,486]
    const t=this.ctx.currentTime,length=impact?.27:horn?(traffic?.type==='bus'?.32:level<1?.15:.29):siren?.54:.055
    for(const hz of horn?tones:[impact?147:siren?623:645]){
      const o=this.ctx.createOscillator(),g=this.ctx.createGain()
      o.type=impact?'sawtooth':horn?'sawtooth':siren?'sine':'triangle'
      o.frequency.setValueAtTime(hz,t)
      o.frequency.exponentialRampToValueAtTime(impact?22:horn?hz*.98:siren?1047:250,t+length)
      g.gain.setValueAtTime(.0001,t)
      g.gain.exponentialRampToValueAtTime(impact?.14:(siren?.039:.036)*level,t+.006)
      g.gain.exponentialRampToValueAtTime(.0001,t+length)
      o.connect(g).connect(out);o.start(t);o.stop(t+length)
    }
  }
}
