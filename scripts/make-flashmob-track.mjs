// Compose public/audio/flashmob.mp3 from nothing but this file. The drums,
// strings, flute, claps and cheers are all synthesised, and the sections come
// from the same cues as the choreography. Run it again after changing a cue:
//   node scripts/make-flashmob-track.mjs
import {execFileSync} from 'node:child_process'
import {rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {beat,cue} from '../src/flashmob-moves.js'

const rate=44100,seconds=cue.end*beat+1.2,size=Math.ceil(seconds*rate)
const dry=[new Float32Array(size),new Float32Array(size)],wet=new Float32Array(size)
const {PI,sin,cos,exp,abs,min,max,floor,tanh}=Math,TAU=PI*2
let seed=1212
const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const noise=()=>random()*2-1
const at=b=>b*beat

// Mix one voice. fn gives the sample t seconds after its start.
function voice(b,length,level,pan,room,fn){
  const start=floor(at(b)*rate),n=floor(length*rate)
  const l=level*cos((pan+1)*PI/4)*1.41,r=level*sin((pan+1)*PI/4)*1.41
  for(let i=0;i<n&&start+i<size;i++){
    if(start+i<0)continue
    const v=fn(i/rate,i)
    dry[0][start+i]+=v*l;dry[1][start+i]+=v*r;wet[start+i]+=v*level*room
  }
}
// The big barrel drum: a falling fundamental, a skin mode and a stick click.
function dhamsa(b,level=1,pitch=58){
  let phase=0,skin=0
  voice(b,.85,.92*level,0,.2,t=>{
    phase+=(pitch+86*exp(-t*34))/rate
    skin+=(pitch*2.3+60*exp(-t*50))/rate
    return tanh(1.7*sin(TAU*phase)*exp(-t*5.2))+.3*sin(TAU*skin)*exp(-t*15)+.36*noise()*exp(-t*210)
  })
}
// A madol pair. The low head bends upwards as the palm presses in.
function madol(b,low,level=1,pan=.1){
  let phase=0
  if(low)voice(b,.42,.52*level,pan-.3,.14,t=>{
    phase+=(104+34*(1-exp(-t*13)))/rate
    return sin(TAU*phase)*exp(-t*9.5)+.23*noise()*exp(-t*260)
  })
  else voice(b,.24,.36*level,pan+.2,.24,t=>
    exp(-t*21)*(sin(TAU*392*t)+.55*sin(TAU*392*1.51*t)+.34*sin(TAU*392*1.99*t))+.44*noise()*exp(-t*330))
}
function bells(b,open,level=1){
  const parts=[[4170,1],[4391,.8],[6890,.6],[9120,.35]]
  voice(b,open?.6:.09,.05*level,.42,.5,t=>parts.reduce((s,[hz,a])=>s+a*sin(TAU*hz*t),0)*exp(-t*(open?7:55)))
}
function claps(b,level=1,people=9){
  for(let k=0;k<people;k++){
    const late=(random()-.35)*.026,tone=900+random()*900,pan=random()*1.5-.75
    let low=0,band=0
    voice(b+late/beat,.1,.2*level*(.6+.4*random()),pan,.5,t=>{
      const x=noise()*exp(-t*68),f=2*sin(PI*tone/rate)
      low+=f*band;const high=x-low-.45*band;band+=f*high
      return band*2.1
    })
  }
}
// Plucked string, for the dotara riff.
function pluck(b,hz,level=1,length=.85,pan=-.35){
  const n=Math.round(rate/hz),ring=Float32Array.from({length:n},(_,i)=>noise()*.6+.5*sin(TAU*i/n))
  let last=0
  voice(b,length,.3*level,pan,.26,(t,i)=>{
    const k=i%n,v=ring[k]
    ring[k]=.4985*(v+last);last=v
    return v*min(1,t*700)*exp(-t*1.6)
  })
}
function bansuri(b,length,hz,level=1,from=hz){
  let phase=0,breath=0
  const long=length*beat
  voice(b,long+.12,.24*level,.18,.62,t=>{
    const slide=min(1,t/.075),vib=1+.0062*sin(TAU*5.3*t)*min(1,max(0,t-.16)*4)
    phase+=(from+(hz-from)*slide)*vib/rate
    breath+=.21*(noise()-breath)
    const env=min(1,t/.045)*(t>long-.03?exp(-(t-long+.03)*24):1)
    return env*(sin(TAU*phase)+.27*sin(TAU*2*phase)+.09*sin(TAU*3*phase)+.22*breath)
  })
}
function drone(from,to,root,level){
  const long=at(to-from),voices=[1,1.5,2,3].flatMap((m,k)=>[root*m*.998,root*m*1.003].map(hz=>[hz,.5/(k+1)]))
  voice(from,long,.075*level,0,.5,t=>{
    const env=min(1,t/1.1)*min(1,(long-t)/.7)
    let v=0
    for(const [hz,a] of voices){const x=(hz*t)%1;v+=a*(x*2-1+.4*sin(TAU*hz*t))}
    return env*v*(.72+.28*sin(TAU*.31*t))
  })
}
// A crowd is many throats. Each has its own pitch, its own vowel and its own
// moment to start and stop.
function cheer(b,length,level,people=46){
  for(let k=0;k<people;k++){
    const high=k%2,base=(high?330:190)*(1+.5*random()),late=random()*.55,own=length*(.45+.55*random())
    const f1=620+260*random(),f2=1150+500*random(),bend=.18+.3*random(),pan=random()*1.8-.9
    let phase=random(),l1=0,b1=0,l2=0,b2=0
    voice(b+late/beat,own,.062*level*(.5+.5*random()),pan,.7,t=>{
      const u=t/own
      phase+=base*(1+bend*sin(PI*min(1,u*1.35)))*(1+.015*sin(TAU*6*t+k))/rate
      const x=(phase%1)*2-1+.42*noise()
      const w1=2*sin(PI*f1/rate),w2=2*sin(PI*f2/rate)
      l1+=w1*b1;b1+=w1*(x-l1-.22*b1)
      l2+=w2*b2;b2+=w2*(x-l2-.2*b2)
      return (b1+.7*b2)*min(1,t*13)*(1-u)**.75
    })
  }
}

// A folk mode on G with no fourth or seventh. Everything below was written
// for this show and borrows no tune.
const G=196,degree=n=>{const steps=[0,2,4,7,9],o=floor(n/5);return G*2**(o+steps[n-o*5]/12)}
// Twelve pulses to four beats: long, short, long, short.
function groove(from,to,{low=1,high=1,bell=1,clap=0,fill=true}={}){
  for(let b=from;b<to;b++){
    const c=(b-from)%4,last=fill&&(b-from)%8===7
    if(low&&(c===0||c===2))dhamsa(b,low*(c?.78:1),c?63:56)
    if(low&&c===3)dhamsa(b+2/3,low*.6,66)
    madol(b,c%2===0,high*.95)
    madol(b+2/3,c===1,high*.74)
    if(c===1||c===3)madol(b+1/3,false,high*.46)
    if(last)for(let k=0;k<6;k++)madol(b+k/6,k%2===0,high*(.5+.09*k))
    if(bell){bells(b,true,bell*.8);bells(b+2/3,false,bell)}
    if(clap&&c%2===1)claps(b,clap)
  }
}
const riff=[[0,0],[2/3,2],[1,3],[5/3,2],[2,4],[8/3,3],[3,2],[11/3,1]]
function dotara(from,to,level=1,shift=0){
  for(let b=from;b<to;b+=4)for(const [t,n] of riff)if(b+t<to)pluck(b+t,degree(n+shift-5+((b-from)%8===4&&t>=2?1:0)),level*(t%1?.72:1))
}
const verse=[[0,1.6,7],[1.67,.33,8],[2,1,9],[3,.6,8],[3.67,.33,7],[4,1.6,5],[5.67,.33,6],[6,1.8,7]]
const answer=[[0,1.6,9],[1.67,.33,10],[2,1.3,9],[3.33,.6,8],[4,.6,7],[4.67,.33,6],[5,.6,7],[5.67,.33,6],[6,1.8,5]]
function tune(from,notes,level=1,up=0){
  let before
  for(const [t,n,d] of notes){
    const hz=degree(d+up)
    bansuri(from+t,n,hz,level,before&&abs(before-hz)<hz*.3?before:hz*.985)
    before=hz
  }
}

// Gather: a call on the flute over a drone.
drone(0,cue.line+6,G/2,1)
tune(0,verse,.8)
for(let b=0;b<cue.link;b+=2){madol(b,true,.5);bells(b,true,.7)}
dotara(4,cue.line,.6)
groove(cue.link,cue.line,{low:.55,high:.7})
for(let k=0;k<9;k++)dhamsa(cue.line-1.5+k/6,.3+.07*k,60+k)
// The line steps in unison.
groove(cue.line,cue.glide,{low:1,high:1,clap:.55,fill:false})
dotara(cue.line,cue.glide,1)
tune(cue.line,verse.slice(0,7),.9)
claps(cue.glide-1,.9);claps(cue.glide-.5,.9)
// The passage under the line. The tune drops out, the claps close in and
// the drone climbs until somebody stands up on the far side.
drone(cue.glide,cue.through+1,G/2,1.2)
drone(cue.glide+8,cue.through+1.4,G*3/4,1)
for(let b=cue.glide;b<cue.through;b++){
  const u=(b-cue.glide)/(cue.through-cue.glide)
  dhamsa(b,.66+.34*u,54+9*u)
  madol(b+.5,false,.45+.5*u)
  if(u>.35)madol(b+1/3,true,.7*u)
  if(u>.6)madol(b+5/6,false,.8*u)
  claps(b,.4+.5*u,6+floor(8*u))
  if(u>.64)claps(b+.5,.3+.5*u,10)
  bells(b,true,.4+.7*u)
  pluck(b,degree(floor(u*7)-5),.55+.4*u)
  pluck(b+.5,degree(floor(u*7)-3),.4+.45*u)
}
cheer(cue.glide+6,2.4,.32,20)
cheer(cue.glide+14,3.4,.55,30)
for(let k=0;k<16;k++)dhamsa(cue.through+k/8,.24+.045*k,60+1.3*k)
// Up, and the whole plaza goes with it.
dhamsa(cue.pop,1.25,48);dhamsa(cue.pop,.7,72);claps(cue.pop,1.3,18);bells(cue.pop,true,2)
cheer(cue.pop-.35,5.2,1.25,70)
groove(cue.pop,cue.bloom,{low:1,high:1,bell:1.1,clap:.65})
dotara(cue.pop,cue.bloom,1.05)
tune(cue.pop,answer,.95)
tune(cue.sway,verse,1)
drone(cue.pop,cue.clap,G/2,.75)
groove(cue.bloom,cue.clap,{low:.9,high:.9,bell:1.2})
dotara(cue.bloom,cue.clap,.95,2)
tune(cue.bloom,answer,1)
// Call and answer between the drum and the hands.
for(let b=cue.clap;b<cue.again;b+=2){
  dhamsa(b,1,56);claps(b,1.05,14);claps(b+1,1.2,16)
  for(const [t,l] of [[1/3,.6],[2/3,.8],[4/3,.7],[5/3,.9]])madol(b+t,t%1>.5,l)
  bells(b,true,1)
}
for(let k=0;k<6;k++)dhamsa(cue.again-1+k/6,.35+.1*k,62+2*k)
groove(cue.again,cue.final,{low:1.05,high:1.05,bell:1.3,clap:.8,fill:false})
dotara(cue.again,cue.final,1.1,2)
tune(cue.again,answer.slice(0,8),1.05)
drone(cue.again,cue.final+3,G/2,1)
for(let k=0;k<8;k++)madol(cue.final-1+k/8,k%2===0,.6+.07*k)
// Hold the last pose on one hit and let the crowd have the rest.
dhamsa(cue.final,1.4,46);dhamsa(cue.final,.8,69);claps(cue.final,1.4,18);bells(cue.final,true,2.4)
for(const n of [0,2,3,5])pluck(cue.final,degree(n),.7,2.6,-.4+.25*n)
bansuri(cue.final,3.6,degree(10),1.05,degree(9))
cheer(cue.final-.2,6.4,1.3,76)
cheer(cue.bows-2,5,.75,46)
for(let b=cue.final+2;b<cue.end-1;b+=.31+.07*random()){
  const fade=min(1,(cue.end-b)/9)
  claps(b,.42*fade,8)
}
tune(cue.bows,verse.slice(0,4),.42)

// One small room for everything: four damped combs into two all-passes.
const room=[new Float32Array(size),new Float32Array(size)]
for(const [side,delays] of [[0,[1557,1617,1491,1422]],[1,[1580,1640,1514,1445]]]){
  const out=room[side]
  for(const d of delays){
    const line=new Float32Array(d);let damp=0
    for(let i=0;i<size;i++){
      const v=line[i%d];damp=v*.62+damp*.38
      line[i%d]=wet[i]+damp*.79;out[i]+=v*.25
    }
  }
  for(const d of [225,556]){
    const line=new Float32Array(d)
    for(let i=0;i<size;i++){const v=line[i%d],x=out[i];line[i%d]=x+v*.5;out[i]=v-x*.5}
  }
}
let peak=0
for(let side=0;side<2;side++)for(let i=0;i<size;i++){
  // Round the peaks off gently instead of squaring them.
  const v=tanh(.66*(dry[side][i]+.5*room[side][i]))
  dry[side][i]=v;peak=max(peak,abs(v))
}
const wav=Buffer.alloc(44+size*4)
wav.write('RIFF',0);wav.writeUInt32LE(36+size*4,4);wav.write('WAVEfmt ',8);wav.writeUInt32LE(16,16)
wav.writeUInt16LE(1,20);wav.writeUInt16LE(2,22);wav.writeUInt32LE(rate,24);wav.writeUInt32LE(rate*4,28)
wav.writeUInt16LE(4,32);wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(size*4,40)
for(let i=0;i<size;i++)for(let side=0;side<2;side++){
  const fade=min(1,(size-i)/(rate*1.4))
  wav.writeInt16LE(Math.round(dry[side][i]/peak*.84*fade*32767),44+i*4+side*2)
}
const raw=join(tmpdir(),'flashmob-'+process.pid+'.wav'),out=process.argv[2]||'public/audio/flashmob.mp3'
writeFileSync(raw,wav)
execFileSync('ffmpeg',['-y','-v','error','-i',raw,'-codec:a','libmp3lame','-b:a','128k','-map_metadata','-1',out])
rmSync(raw)
console.log(out,seconds.toFixed(1)+' s')
