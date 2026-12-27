// The voice of the TSC microphone. One clip plays at a time and the next one
// is cued shortly before a cut. The calendar is the only clock: the player
// asks where the programme stands and keeps the sound there, so a pause, a
// phone call, a mute, a slow connection or a skipped evening all end on the
// right sentence. It has its own place in the mixer and never touches the
// campus show of NSU.
import {assetUrl} from './assets.js'
import {expressionMeter} from './viseme.js'

const {min,max,abs}=Math
const cueAhead=14                                     // seconds before a cut to fetch the next clip
const retry=25                                        // seconds before a failed clip is tried again

// How far the sound may run from the calendar. Small differences are pulled
// in without a jump. A larger one is a skip, a pause or a late start.
export function correction(drift){
  if(abs(drift)>.42)return {seek:true,rate:1}
  return {seek:false,rate:abs(drift)<.045?1:drift>0?1.035:.965}
}

// Sound of a hard, high room, made here from decaying noise.
function* room(ctx,seconds=1.25){
  const n=Math.floor(ctx.sampleRate*seconds),buffer=ctx.createBuffer(2,n,ctx.sampleRate)
  for(let c=0;c<2;c++){
    const data=buffer.getChannelData(c)
    let low=0,seed=c?7919:104729
    for(let i=0;i<n;i++){
      if(i%6000===5999)yield
      seed=seed*16807%2147483647
      const t=i/n,white=seed/1073741823.5-1
      low+=(white-low)*(.55-.4*t)
      data[i]=low*(1-t)**2*Math.exp(-4.2*t)*min(1,i/(ctx.sampleRate*.012))
    }
  }
  return buffer
}

export function createPlayer(mixer,{folder='audio/tsc/',where,owner}){
  // `where(out)` fills {clip,offset,left,next,frozen} for this moment.
  const spot={clip:null,offset:0,left:0,next:null,frozen:true},failed=new Map(),loops=new Map()
  let decks=null,active=0,graph=null,level=0,quiet=1,hush=1,started=0
  let analyser,window,pcm,echo=null
  const meter=expressionMeter()
  const mix={left:0,right:0,panL:0,panR:0,horn:0,hornPan:0,room:0,tone:18000,hand:false}

  function build(){
    const ctx=mixer.ctx
    if(graph||!ctx||typeof Audio==='undefined')return
    const gain=(to,v=0)=>{const g=ctx.createGain();g.gain.value=v;g.connect(to);return g}
    const pan=to=>{const p=ctx.createStereoPanner();p.connect(to);return p}
    const filter=(type,hz,q=.7)=>{const f=ctx.createBiquadFilter();f.type=type;f.frequency.value=hz;f.Q.value=q;return f}
    const out=gain(mixer.bus,0),input=ctx.createGain()
    analyser=ctx.createAnalyser();analyser.fftSize=2048
    input.connect(analyser)
    window=new Float32Array(analyser.fftSize)
    pcm={sampleRate:ctx.sampleRate,duration:window.length/ctx.sampleRate,getChannelData:()=>window}
    // A small PA has no deep bass. A hand microphone during a power cut has
    // even less of everything.
    const body=filter('highpass',150),air=filter('lowpass',9500),tone=filter('lowpass',18000)
    input.connect(body).connect(air).connect(tone)
    const panL=pan(out),panR=pan(out),left=gain(panL),right=gain(panR)
    tone.connect(left);tone.connect(right)
    const hornHigh=filter('highpass',520,1),hornLow=filter('lowpass',2900,1.1),panH=pan(out),horn=gain(panH)
    body.connect(hornHigh).connect(hornLow).connect(horn)
    const wet=gain(out)
    if(mixer.lightRoom){
      // Two short echoes stand in for the room on Performance.
      for(const [time,v] of [[.047,.5],[.093,.32]]){const d=ctx.createDelay(.2);d.delayTime.value=time;tone.connect(d).connect(gain(wet,v))}
    }else{
      const verb=ctx.createConvolver(),drawn=room(ctx)
      // The echo is worked out over the next frames. Until then the hall is dry.
      echo=()=>{const {done,value}=drawn.next();if(done){verb.buffer=value;echo=null}}
      tone.connect(verb).connect(wet)
    }
    decks=[0,1].map(()=>{
      const media=new Audio()
      media.preload='auto';media.preservesPitch=true
      const deck={media,clip:null,ready:false}
      media.addEventListener('error',()=>{if(deck.clip)failed.set(deck.clip,performance.now()/1000)})
      ctx.createMediaElementSource(media).connect(input)
      return deck
    })
    graph={ctx,out,body,air,tone,left,right,panL,panR,horn,panH,wet}
  }
  function load(deck,id){
    if(deck.clip===id)return
    deck.clip=id
    deck.media.src=assetUrl(folder+id+'.mp3')
  }
  function unload(){
    for(const deck of decks||[]){
      deck.media.pause()
      if(deck.clip){deck.clip=null;deck.media.removeAttribute('src');deck.media.load()}
    }
  }
  const broken=id=>{
    const at=failed.get(id)
    if(at===undefined)return false
    if(performance.now()/1000-at<retry)return true
    failed.delete(id)
    for(const deck of decks)if(deck.clip===id)deck.clip=null
    return false
  }
  const set=(param,value,time=.09)=>{
    if(param.want===value)return
    param.want=value
    param.setTargetAtTime(value,graph.ctx.currentTime,time)
  }

  // Called by the mixer on every frame, and once when the game pauses.
  const show={
    owner,
    get quiet(){return quiet},
    get hush(){return hush},
    mix(opts,enabled){
      echo?.()
      const near=level>.0015
      if(near&&!graph)build()
      if(!graph)return
      where(spot)
      const audible=near&&enabled&&!spot.frozen&&!opts.mute&&opts.voices>0&&opts.volume>0&&!document.hidden
      set(graph.out.gain,audible?opts.voices/100:0,.07)
      for(const [id,loop] of loops)loop.mix(opts,enabled&&!spot.frozen,id)
      if(!near){
        if(started&&performance.now()/1000-started>4){unload();started=0}
        return
      }
      started=performance.now()/1000
      const {clip,offset}=spot
      if(!audible||!clip||broken(clip)){
        for(const deck of decks)if(!deck.media.paused)deck.media.pause()
        return
      }
      let deck=decks[active]
      if(deck.clip!==clip){
        // The other deck usually has the next clip waiting.
        if(decks[1-active].clip===clip){deck.media.pause();active=1-active;deck=decks[active]}
        else load(deck,clip)
      }
      const other=decks[1-active]
      if(!other.media.paused)other.media.pause()
      if(spot.next&&spot.left<cueAhead&&!broken(spot.next))load(other,spot.next)
      const {media}=deck
      if(media.readyState>0){
        const fix=correction(offset-media.currentTime)
        if(fix.seek&&!media.seeking&&offset<(media.duration||Infinity)-.05)media.currentTime=offset
        if(media.playbackRate!==fix.rate)media.playbackRate=fix.rate
      }
      if(media.paused&&!media.ended)media.play().catch(()=>{})
      set(graph.left.gain,mix.left);set(graph.right.gain,mix.right)
      set(graph.panL.pan,mix.panL);set(graph.panR.pan,mix.panR)
      set(graph.horn.gain,mix.horn);set(graph.panH.pan,mix.hornPan)
      set(graph.wet.gain,mix.room);set(graph.tone.frequency,mix.tone,.14)
      set(graph.body.frequency,mix.hand?430:150);set(graph.air.frequency,mix.hand?3400:9500)
    }
  }
  mixer?.shows?.add(show)

  // Applause, a murmur, chairs. Each is one small file and one voice. The
  // player stays for the next visit and only the file is let go, because a
  // new one for every visit would stay connected for good.
  function effect(id,{loop=false,gain=1}={}){
    let entry=loops.get(id)
    if(!entry&&graph){
      const media=new Audio()
      media.preload='auto';media.loop=loop
      const node=graph.ctx.createGain(),side=graph.ctx.createStereoPanner(),tone=graph.ctx.createBiquadFilter()
      node.gain.value=0;tone.type='lowpass';tone.frequency.value=16000
      graph.ctx.createMediaElementSource(media).connect(tone).connect(side).connect(node).connect(mixer.bus)
      entry={media,node,side,tone,level:0,pan:0,hz:16000,loop,playing:loop,file:false,
        mix(opts,on){
          const v=on&&!opts.mute&&!document.hidden?entry.level*opts.voices/100:0
          set(node.gain,v,.12);set(side.pan,entry.pan);set(tone.frequency,entry.hz)
          if(v>0&&entry.playing&&media.paused)media.play().catch(()=>{})
          else if((v===0||!entry.playing)&&!media.paused&&entry.loop)media.pause()
        }}
      media.addEventListener('ended',()=>{entry.playing=false})
      loops.set(id,entry)
    }
    if(!entry)return
    if(!entry.file){entry.file=true;entry.playing=loop;entry.media.src=assetUrl(folder+id+'.mp3')}
    entry.level=gain
    return entry
  }
  return {
    // Loudness at the listener and the shape of the sound. See tsc.js.
    place(next){Object.assign(mix,next);level=next.level;quiet=next.quiet??1;hush=next.hush??1},
    effect,
    strike(id,options){
      const e=effect(id,options)
      if(!e)return
      e.playing=true
      if(e.media.readyState>0)e.media.currentTime=0
      if(e.level>0&&mixer.ctx)e.media.play().catch(()=>{})
    },
    // The mouth of whoever holds the microphone.
    mouth(dt){
      const deck=decks?.[active]
      if(!deck||deck.media.paused||!analyser)return null
      analyser.getFloatTimeDomainData(window)
      return meter.sample(dt,pcm,pcm.duration-.014,0,pcm.duration)
    },
    get heard(){const deck=decks?.[active];return !!deck&&!deck.media.paused&&deck.media.readyState>2&&level>.0015},
    get failed(){return failed.size>0},
    get clip(){return decks?.[active].clip||null},
    get time(){return decks?.[active].media.currentTime??null},
    // The city must not stay hushed when the listener is suddenly elsewhere.
    release(){level=0;quiet=hush=1;unload();for(const e of loops.values()){e.media.pause();e.level=0;e.file=e.playing=false;e.media.removeAttribute('src')}},
    dispose(){this.release();mixer?.shows?.delete(show)}
  }
}
