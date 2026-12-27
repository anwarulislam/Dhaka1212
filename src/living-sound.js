// Small sounds of a street that come from somewhere: a hammer in a workshop,
// a spoon in a glass, a trolley on tiles. All of them are made here, from
// noise and a few tones, so there is nothing to download and nothing to
// license. Whatever is nearest to the player gets one of a few channels, so a
// lane with thirty sounding things costs as much as one with four.
//
//   const sound=createStreetSound(g)
//   const kettle=sound.place({kind:'kettle',x,z,reach:9,level:.6})
//   kettle.on=false;kettle.x=…;kettle.end()
//   sound.ring('bell',x,z,{reach:18,level:.7,pitch:1.05})     once
//   sound.update(dt)   sound.dispose()
import {rng} from './rng.js'
import {ahead,complete,underway} from './build-ahead.js'

const {PI,abs,cos,exp,hypot,max,min,sin,floor}=Math,TAU=PI*2

// Sound as numbers. `add(at,seconds,fn)` puts a voice on the list. They are
// mixed a slice at a time, because a tape takes longer to compute than a
// frame may last. What runs over the end goes on at the start, so a loop has
// no seam.
function tape(rate,seconds,seed){
  const n=floor(rate*seconds),out=new Float32Array(n),dice=rng(seed),voices=[]
  const add=(at,length,fn)=>{voices.push([floor(at*rate),floor(length*rate),fn])}
  // Noise through one resonance, as a function of time that must run forward.
  // Two steps per sample keep the filter calm at the top of its range.
  const hiss=(hz,q=1)=>{
    const w=2*sin(PI*min(.16,hz/rate/2));let low=0,band=0
    return ()=>{const x=dice()*2-1;for(let i=0;i<2;i++){band+=w*(x-low-band/q);low+=w*band}return band}
  }
  return {out,add,hiss,dice,seconds,voices}
}
const struck=(partials,decay)=>t=>{
  let v=0
  for(const [hz,a,d=1] of partials)v+=a*sin(TAU*hz*t)*exp(-t*decay*d)
  return v
}
const metal=k=>struck([[1870*k,.5],[2960*k,.34,1.3],[4270*k,.27,1.7],[6120*k,.16,2.4]],26)
const glass=k=>struck([[2890*k,.4],[5230*k,.22,1.5],[7410*k,.1,2.2]],34)

const kinds={
  // A small hammer on copper or iron, in the uneven rhythm of handwork.
  hammer(r){
    const s=tape(r,4.3,11),h=s.hiss(2300,1.4)
    for(const [i,at] of [0,.31,.62,.94,1.6,1.9,2.21,2.86,3.15,3.47].entries())s.add(at+.012*s.dice(),.34,(m=>t=>.5*m(t)+.5*h()*exp(-t*150))(metal(.92+.05*(i%3))))
    return s
  },
  // Heavier: a sheet or a wheel rim on an anvil.
  anvil(r){
    const s=tape(r,5.2,12),h=s.hiss(900,1.2)
    for(const at of [0,.55,1.1,1.66,3.05,3.6])s.add(at,.8,(m=>t=>.55*m(t)+.45*sin(TAU*146*t)*exp(-t*24)+.35*h()*exp(-t*90))(struck([[780,.5,.45],[1330,.36,.6],[2210,.24],[3550,.16,1.6]],15)))
    return s
  },
  // A spoon going round in a glass of tea.
  spoon(r){
    const s=tape(r,6,13)
    for(const start of [.1,3.3])for(let i=0;i<9;i++)s.add(start+i*.118+.01*s.dice(),.16,(m=>t=>.4*m(t))(glass(.97+.07*s.dice())))
    return s
  },
  kettle(r){
    const s=tape(r,3.1,14),a=s.hiss(5200,1.1),b=s.hiss(420,2)
    s.add(0,s.seconds,t=>.16*a()+.34*b()*(.6+.4*sin(TAU*t*5/s.seconds*3)))
    return s
  },
  // Oil in a pan: a carpet of hiss with crackles on top.
  frying(r){
    const s=tape(r,3.7,15),a=s.hiss(6100,1),b=s.hiss(3300,1.6)
    s.add(0,s.seconds,()=>.2*a())
    for(let i=0;i<70;i++)s.add(s.seconds*s.dice(),.02,(v=>t=>v*b()*exp(-t*320))(.4+.9*s.dice()))
    return s
  },
  // A hand saw: push, pull, push.
  saw(r){
    const s=tape(r,4,16),a=s.hiss(2500,1.5),b=s.hiss(1300,2)
    for(let i=0;i<5;i++)s.add(i*.52+(i%2?.02:0),.42,t=>(i%2?.3:.5)*(a()+.7*b())*sin(PI*min(1,t/.42))**1.4)
    return s
  },
  // A ring of shell rubbed on a wet stone, in the rhythm of the hand saw.
  rub(r){
    const s=tape(r,4,24),a=s.hiss(4200,1.1),b=s.hiss(620,2.2)
    for(let i=0;i<5;i++)s.add(i*.52+(i%2?.02:0),.42,t=>(i%2?.36:.5)*(.55*a()*(.55+.45*sin(TAU*71*t))+.8*b())*sin(PI*min(1,t/.42))**1.2)
    return s
  },
  // A lathe or a small press behind an open shutter.
  machine(r){
    const s=tape(r,2,17),h=s.hiss(1750,1.4)
    s.add(0,s.seconds,t=>.2*sin(TAU*98*t)+.13*sin(TAU*196*t+.4)+.07*sin(TAU*491*t)+.12*h()*(.55+.45*sin(TAU*12*t)))
    return s
  },
  sewing(r){
    const s=tape(r,4.6,18),h=s.hiss(3100,1.3)
    for(const [from,to] of [[0,1.5],[2.2,3.1],[3.5,4.3]])for(let at=from;at<to;at+=.071)s.add(at,.03,t=>.5*h()*exp(-t*170)+.18*sin(TAU*640*t)*exp(-t*140))
    return s
  },
  // Luggage wheels on tiles, with a loose basket.
  trolley(r){
    const s=tape(r,2.4,19),a=s.hiss(240,1.6),b=s.hiss(2700,1.5)
    s.add(0,s.seconds,()=>.6*a())
    for(let at=0;at<2.4;at+=.3)s.add(at,.07,t=>.42*b()*exp(-t*70)+.3*sin(TAU*118*t)*exp(-t*48))
    return s
  },
  // Wooden wheels of a handcart on broken paving.
  cart(r){
    const s=tape(r,3.4,20),a=s.hiss(170,1.8),b=s.hiss(980,1.8)
    s.add(0,s.seconds,t=>.8*a()*(.7+.3*sin(TAU*t*2/s.seconds*2)))
    for(const at of [.2,.86,1.4,2.3,2.72])s.add(at,.13,t=>.5*b()*exp(-t*42)+.4*sin(TAU*92*t)*exp(-t*30))
    return s
  },
  // Diesel for the lights of a night stall.
  generator(r){
    const s=tape(r,1.5,21),h=s.hiss(620,1.4)
    for(let at=0;at<1.49;at+=1/22)s.add(at,.045,t=>.42*sin(TAU*74*t)*exp(-t*52)+.4*h()*exp(-t*95))
    return s
  },
  fountain(r){
    const s=tape(r,3.3,22),a=s.hiss(1900,.8),b=s.hiss(700,1.1)
    s.add(0,s.seconds,()=>.2*a()+.17*b())
    return s
  },
  // Somebody on the lawn with a guitar: four chords, one string after another.
  guitar(r){
    const s=tape(r,9.6,23),beat=.3
    // A plucked string is a short noise that goes round and loses its top.
    const string=(hz,level)=>{
      const n=max(2,floor(r/hz)),ring=new Float32Array(n);let i=0
      for(let k=0;k<n;k++)ring[k]=(s.dice()*2-1)*level
      for(let pass=0;pass<2;pass++)for(let k=0;k<n;k++)ring[k]=.5*(ring[k]+ring[(k+1)%n])
      return ()=>{const v=ring[i],next=ring[(i+1)%n];ring[i]=.4975*(v+next);i=(i+1)%n;return v}
    }
    const chords=[[110,165,220,262,330],[87.3,175,220,262,349],[131,196,262,330,392],[98,196,247,294,392]],order=[0,2,3,4,3,2,4,1]
    for(let c=0;c<4;c++)for(const [k,o] of order.entries())
      s.add((c*8+k)*beat+.012*s.dice(),1.9,(f=>t=>.5*f()*min(1,(1.9-t)*6))(string(chords[c][o],k%4?.62:1)))
    return s
  },
  // Once only.
  clink:r=>{const s=tape(r,.3,31);s.add(0,.29,glass(1));return s},
  coins:r=>{const s=tape(r,.5,32);for(const at of [0,.07,.16,.2])s.add(at,.26,(m=>t=>.5*m(t))(metal(1.5+.3*s.dice())));return s},
  bell:r=>{const s=tape(r,1.1,33);for(let i=0;i<7;i++)s.add(i*.062,.62,(m=>t=>.34*m(t))(struck([[2140,.5,.5],[3420,.4,.6],[5380,.2]],11)));return s},
  chime:r=>{const s=tape(r,2.6,34);for(const [at,hz] of [[0,659],[.42,523],[.84,784]])s.add(at,1.7,struck([[hz,.42],[hz*2,.13,1.6],[hz*3,.05,2.2]],2.6));return s},
  whistle:r=>{const s=tape(r,.7,35),h=s.hiss(2900,3);let phase=0;s.add(0,.66,t=>{phase+=TAU*(2780+120*sin(TAU*31*t))/r;return (.3*sin(phase)+.1*h())*min(1,t*40)*min(1,(.66-t)*25)});return s},
  shutter:r=>{const s=tape(r,1.4,36),h=s.hiss(1500,1.2);for(let i=0;i<22;i++)s.add(i*.05+.008*s.dice(),.06,t=>(.25+.02*i)*h()*exp(-t*60));s.add(1.12,.25,t=>.7*sin(TAU*88*t)*exp(-t*22));return s},
  thud:r=>{const s=tape(r,.35,37),h=s.hiss(500,1);s.add(0,.33,t=>.8*sin(TAU*(96-60*t)*t)*exp(-t*21)+.4*h()*exp(-t*55));return s},
  beep:r=>{const s=tape(r,.22,38);s.add(0,.2,t=>.32*sin(TAU*1980*t)*min(1,t*220)*min(1,(.2-t)*90));return s}
}
export const soundKinds=Object.keys(kinds)
const slice=2400                                        // samples between two pauses
// A finished tape. A hum that never stops is kept below a few loud taps.
export const render=(kind,rate)=>complete(rendering(kind,rate))
export function* rendering(kind,rate=22050){
  const {out,voices}=kinds[kind](rate),n=out.length
  yield
  for(const [from,count,fn] of voices)for(let i=0;i<count;){
    for(const to=min(count,i+slice);i<to;i++)out[(from+i)%n]+=fn(i/rate)
    yield
  }
  let top=0,mean=0,power=0
  for(const v of out)mean+=v
  mean/=out.length
  for(let i=0;i<out.length;i++){out[i]-=mean;top=max(top,abs(out[i]));power+=out[i]*out[i]}
  const k=top?min(.86/top,(out.length>rate*1.45?.12:.22)/Math.sqrt(power/out.length)):0
  for(let i=0;i<out.length;i++)out[i]*=k
  return out
}

// How loud something at (x,z) is, and on which side of the head.
export function hear(g,at,out=[0,0]){
  const dx=at.x-g.pos.x,dz=at.z-g.pos.z,d=hypot(dx,dz,at.y===undefined?0:at.y-(g.pos.y||0))
  out[0]=max(0,1-d/(at.reach||12))**1.7*(at.level??1)
  out[1]=max(-.8,min(.8,(dx*cos(g.camYaw)-dz*sin(g.camYaw))/max(d,2)*.8))
  return out
}

const tapes=new WeakMap()                                // one set per context
export function createStreetSound(g,{channels=4}={}){
  const {mixer}=g,spots=[],lines=[],few=g.settings?.quality==='Performance',room=few?min(3,channels):channels,ears=[0,0]
  let since=0,open=false
  const ctx=()=>mixer?.ctx
  function buffer(kind,urgent=false){
    const c=ctx();let bank=tapes.get(c)
    if(!bank)tapes.set(c,bank={})
    if(bank[kind])return bank[kind]
    const job=function*(){
      const data=yield* rendering(kind),b=c.createBuffer(1,data.length,22050)
      b.copyToChannel(data,0)
      return bank[kind]=b
    }
    if(!underway())return complete(job())
    ahead('sound/'+kind,job,urgent);return null
  }
  function line(){
    const c=ctx(),tone=c.createBiquadFilter(),pan=c.createStereoPanner(),gain=c.createGain()
    tone.type='lowpass';tone.frequency.value=9000;gain.gain.value=0
    tone.connect(pan).connect(gain).connect(mixer.bus)
    return {tone,pan,gain,source:null,spot:null,once:false,until:0}
  }
  function stop(l){
    if(l.spot)l.spot.line=null
    l.spot=null;l.once=false
    const {source}=l;l.source=null
    if(source)try{source.stop(ctx().currentTime+.12)}catch{}
    l.gain.gain.setTargetAtTime(0,ctx().currentTime,.03)
  }
  function start(l,kind,loop,pitch){
    const b=buffer(kind)
    if(!b)return false
    const source=ctx().createBufferSource()
    source.buffer=b;source.loop=loop;source.playbackRate.value=pitch||1
    source.connect(l.tone)
    source.start(0,loop?Math.random()*b.duration:0)
    l.source=source;l.until=ctx().currentTime+b.duration/(pitch||1)
    return true
  }
  function set(l,volume,side,far){
    const t=ctx().currentTime
    l.gain.gain.setTargetAtTime(volume,t,.07);l.pan.pan.setTargetAtTime(side,t,.07)
    l.tone.frequency.setTargetAtTime(1500+7500*far,t,.1)
  }
  let volume=0
  const show={
    owner:g,quiet:1,hush:1,
    mix(opts,enabled){
      open=!!ctx()&&enabled&&!opts.mute&&!(typeof document!=='undefined'&&document.hidden)
      volume=open?.62*(opts.voices??95)/100*(mixer.areaSpeaking?.5:1):0
      if(!ctx())return
      for(const l of lines){
        if(!l.spot){if(l.source)stop(l);continue}
        const [v,side]=hear(g,l.spot,ears);set(l,v*volume,side,v)
      }
    }
  }
  mixer?.shows?.add(show)

  // Ten times a second the nearest sounding things get the channels.
  function update(dt){
    if((since-=dt)>0||!ctx())return
    since=.1
    const now=ctx().currentTime
    for(const l of lines)if(l.once&&now>l.until){l.source=null;l.spot=null;l.once=false}
    if(!open){for(const l of lines)if(l.spot&&!l.once)stop(l);return}
    while(lines.length<room)lines.push(line())
    for(let i=late.length;i--;){const q=late[i];if((q.left-=.1)<0||ring(q.kind,q.x,q.z,q.how,true))late.splice(i,1)}
    const near=spots.filter(s=>s.on).map(s=>[hear(g,s,ears)[0]*(s.line?1.25:1),s]).filter(q=>q[0]>.012).sort((a,b)=>b[0]-a[0])
    const free=room-lines.filter(l=>l.once).length,want=new Set(near.slice(0,free).map(q=>q[1]))
    for(const l of lines)if(l.spot&&!l.once&&!want.has(l.spot))stop(l)
    for(const s of want){
      if(s.line)continue
      const l=lines.find(q=>!q.spot)
      if(l&&start(l,s.kind,true,s.pitch)){l.spot=s;s.line=l}
    }
  }
  function place({kind,x=0,z=0,reach=10,level=1,pitch=1,on=true,y}){
    if(!kinds[kind])throw Error('No sound '+kind)
    const s={kind,x,z,y,reach,level,pitch,on,line:null,end(){const i=spots.indexOf(s);if(i>=0)spots.splice(i,1);if(s.line)stop(s.line)}}
    spots.push(s)
    return s
  }
  // Rings once. The quietest channel makes room for it. The first time its
  // tape may still be in the making, then it rings a moment later.
  const late=[]
  function ring(kind,x,z,how={},again=false){
    const {reach=14,level=1,pitch=1,y}=how
    if(!kinds[kind])throw Error('No sound '+kind)
    if(!open||!lines.length)return false
    const s={x,z,y,reach,level},v=hear(g,s,ears)[0]
    if(v<.02)return false
    if(!buffer(kind,true)){if(!again&&late.length<6)late.push({kind,x,z,how,left:.7});return false}
    const l=lines.find(q=>!q.spot)||lines.filter(q=>!q.once).sort((a,b)=>hear(g,a.spot)[0]-hear(g,b.spot)[0])[0]
    if(!l)return false
    if(l.spot)stop(l)
    if(!start(l,kind,false,pitch))return false
    l.spot=s;l.once=true
    return true
  }
  return {place,ring,update,spots,
    get playing(){return lines.filter(l=>l.spot).length},
    dispose(){for(const l of lines){stop(l);l.gain.disconnect?.()}lines.length=spots.length=0;mixer?.shows?.delete(show)}}
}
