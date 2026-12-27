// The sounds of the room, made here from numbers: clapping, chairs, a tapped
// microphone, sleeves, and a sound system that loses its power. Laughter, the
// surprised crowd and the murmur are mixed from designed voices, crowd.py
// leaves those in .sound/living/crowd. Nothing is a recording.
//   node scripts/voices/foley.mjs              all of it
//   node scripts/voices/foley.mjs applause mic only these
import {existsSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {biquad,db,filter,gain,limit,loudness,rate,read,truePeak,writeMp3} from './sound.mjs'

const root=new URL('../../',import.meta.url),path=p=>fileURLToPath(new URL(p,root))
const {PI,sin,cos,exp,abs,min,max,round,sqrt}=Math
// The same seed gives the same clap, today and in a year.
function dice(seed){
  let s=seed>>>0||1
  const next=()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296}
  const around=(m=0,d=1)=>m+d*sqrt(-2*Math.log(next()+1e-9))*cos(2*PI*next())
  return {next,between:(a,b)=>a+(b-a)*next(),around}
}
const strip=s=>[new Float32Array(round(s*rate)),new Float32Array(round(s*rate))]
function drop(out,x,at,left=1,right=left){
  const o=round(at*rate)
  for(let i=0;i<x.length;i++){const k=o+i;if(k>=0&&k<out[0].length){out[0][k]+=x[i]*left;out[1][k]+=x[i]*right}}
}
// Where a sound sits between the ears, equal in power.
const sides=p=>[cos((p+1)*PI/4),sin((p+1)*PI/4)]
const band=(x,low,high)=>filter(filter(x,biquad('highpass',low)),biquad('lowpass',high))
const noise=(n,d)=>Float32Array.from({length:round(n*rate)},()=>d.next()*2-1)
const shape=(x,f)=>{for(let i=0;i<x.length;i++)x[i]*=f(i/rate);return x}
// Brings a part to a known strength, so a mix can be written as numbers.
const even=(x,to)=>{const e=sqrt(x.reduce((s,v)=>s+v*v,0)/x.length);return x.map(v=>v*to/max(e,1e-9))}
const add=(a,b,k=1)=>{for(let i=0;i<min(a.length,b.length);i++)a[i]+=b[i]*k;return a}

// A hard hall with 520 seats: a few early walls, then a dense tail that
// loses its treble first. Four delay lines that feed each other.
function room(sound,{wet=.3,time=1.15,seed=5,dull=4200}={}){
  const d=dice(seed),n=sound[0].length,out=sound.map(c=>Float32Array.from(c)),send=sound.map(c=>filter(c,biquad('highpass',260)))
  const lines=[.0297,.0371,.0411,.0437,.0533,.0617].map(s=>round((s+d.between(-.001,.001))*rate)),store=lines.map(l=>new Float32Array(l)),low=lines.map(()=>0)
  const back=lines.map(l=>10**(-3*l/rate/time)),k=1-exp(-2*PI*dull/rate),early=[[.011,.5,-.7],[.019,.42,.8],[.027,.33,-.2],[.036,.28,.5]].map(([s,g,p])=>[round(s*rate),g,...sides(p)])
  for(let i=0;i<n;i++){
    const x=(send[0][i]+send[1][i])*.5
    for(const [s,g,l,r] of early)if(i+s<n){out[0][i+s]+=x*g*l*wet;out[1][i+s]+=x*g*r*wet}
    let sum=0;const v=store.map((b,j)=>b[i%lines[j]])
    for(const q of v)sum+=q
    for(let j=0;j<v.length;j++){
      out[j&1][i]+=v[j]*wet*.9*(j&2?-1:1)
      low[j]+=((v[j]-sum/3)*back[j]+x-low[j])*k
      store[j][i%lines[j]]=low[j]
    }
  }
  return out
}
// One pair of hands: a burst of air through the hollow between the palms.
function clap(d,hz,q,far){
  const x=noise(.075,d),t0=d.between(.0004,.0014)
  shape(x,t=>(t<t0?t/t0:exp(-(t-t0)/d.last))+(t>.009?.16*exp(-(t-.009)/.012):0))
  let y=filter(x,biquad('bandpass',hz*d.between(.93,1.08),q))
  y=add(y,filter(x,biquad('bandpass',min(9000,hz*2.7),.9)),.34)
  return filter(filter(y,biquad('highpass',240)),biquad('lowpass',max(2600,11000-far*420)))
}
function clapping({people,seconds,seed,hold,wet}){
  const d=dice(seed),out=strip(seconds)
  for(let p=0;p<people;p++){
    const hz=640*(3.6**d.next()),q=d.between(.9,2.6),far=d.between(2.5,17),each=d.between(.205,.34),[l,r]=sides(d.between(-.95,.95))
    const start=.03+abs(d.around(0,.34))+far*.003,stop=min(seconds-.35,start+hold+abs(d.around(0,(seconds-hold)*.38))-(p%5?0:hold*.45)),strong=d.between(.55,1.2)/sqrt(far)
    d.last=d.between(.0022,.0052)
    let t=start
    while(t<stop){
      // Hands get tired: the last claps come later and softer.
      const age=(t-start)/(stop-start),v=strong*(.55+.45*min(1,(t-start)*2.6))*(1-.62*age**2.2)*d.between(.72,1.1)
      drop(out,clap(d,hz,q,far),t,l*v,r*v)
      t+=each*(1+.22*age**3)*d.between(.93,1.07)
    }
  }
  return room(out,{wet,time:1.2,seed})
}

function scrape(d,seconds,{from=130,to=78,body=[340,910,1630,2750]}={}){
  // Rubber feet on mosaic stick and slip, and the steel tube sings along.
  const n=round(seconds*rate),x=new Float32Array(n),air=noise(seconds,d);let next=0
  for(let i=0;i<n;i++){
    if(i>=next){const p=i/n,hz=(from+(to-from)*p)*d.between(.75,1.3);next=i+rate/hz;for(let k=0;k<40&&i+k<n;k++)x[i+k]+=(d.next()*2-1)*exp(-k/9)*d.between(.4,1)}
    x[i]+=air[i]*.05
  }
  const y=new Float32Array(n)
  for(const [k,hz] of body.entries())add(y,filter(x,biquad('bandpass',hz*d.between(.94,1.06),7+k*2)),1/(1+k*.45))
  add(y,filter(x,biquad('bandpass',1100,.6)),.5)
  return shape(y,t=>min(1,t/.05)*min(1,(seconds-t)/.07)*(.7+.3*sin(t*23+d.last)))
}
function knock(d,hz=140,hard=1){
  const x=new Float32Array(round(.28*rate)),click=filter(noise(.28,d),biquad('bandpass',1900*d.between(.8,1.25),1.2))
  for(let i=0;i<x.length;i++){const t=i/rate;x[i]=sin(2*PI*hz*t*(1-.35*t))*exp(-t/.026)+.45*sin(2*PI*hz*2.63*t)*exp(-t/.016)+click[i]*exp(-t/.006)*2*hard}
  return shape(x,t=>min(1,t/.0008))
}

const made={
  applause:()=>[clapping({people:78,seconds:5,seed:1212,hold:1.9,wet:.24}),{lufs:-17,kbps:96}],
  'applause-small':()=>[clapping({people:15,seconds:4,seed:77,hold:1.35,wet:.2}),{lufs:-20,kbps:96}],
  chairs(){
    const d=dice(31),out=strip(3.4)
    d.last=1
    // A folding chair closes, is dragged along and lands on the stack.
    for(const [at,what,p,v] of [[.05,'scrape',-.4,.55],[.62,'knock',-.35,.8],[.7,'knock',-.35,.45],[1.22,'scrape',.35,.42],[1.72,'scrape',.3,.5],[2.2,'knock',.15,1],[2.29,'knock',.15,.5],[2.52,'knock',.1,.28]]){
      const [l,r]=sides(p),x=what==='scrape'?even(scrape(d,d.between(.34,.52)),.1):even(knock(d,d.between(170,240)),.085)
      drop(out,x,at,l*v,r*v)
    }
    return [room(out,{wet:.3,time:1.4,seed:9}),{lufs:-24,kbps:64}]
  },
  mic(){
    const d=dice(8),out=strip(2.5),x=new Float32Array(out[0].length),one=[x,x]
    for(const [at,v] of [[.16,1],[.52,.82]]){
      const n=round(.3*rate),t=new Float32Array(n),skin=band(noise(.3,d),700,4200)
      for(let i=0;i<n;i++){const s=i/rate;t[i]=(sin(2*PI*92*s)*exp(-s/.05)+.7*sin(2*PI*171*s+.4)*exp(-s/.032)+.35*sin(2*PI*410*s)*exp(-s/.012))*min(1,s/.0012)+skin[i]*exp(-s/.005)*.8}
      drop(one,t,at,v*.5,v*.5)
    }
    // Somebody breathes in before the first word, close to the grille.
    const b=noise(.8,d),air=add(add(filter(b,biquad('bandpass',1450,1.1)),filter(b,biquad('bandpass',2900,1.6)),.7),filter(b,biquad('bandpass',5200,1)),.35)
    shape(air,t=>.3*(t<.52?(t/.52)**1.7:exp(-(t-.52)/.035))*(1+.12*sin(t*61)))
    drop(one,air,1.12,.5,.5)
    // A small speaker box carries all of it.
    const box=filter(filter(band(x,130,6200),biquad('peak',1700,1,4)),biquad('peak',320,1.2,2.5))
    return [room([box,Float32Array.from(box)],{wet:.22,time:1,seed:3}),{lufs:-21,kbps:64}]
  },
  hands(){
    const d=dice(404),out=strip(1.3)
    // Three sleeves and a bracelet, no more than a hint.
    for(const [at,s,p,v] of [[.02,.42,-.5,1],[.2,.5,.45,.8],[.46,.45,0,.6]]){
      const n=noise(s,d),wave=d.between(20,34),x=band(n,1300,6400),[l,r]=sides(p)
      shape(x,t=>sin(PI*t/s)**1.4*(.45+.55*abs(sin(t*wave+at*9)))*(.8+.2*sin(t*140)))
      drop(out,x,at,l*v,r*v)
    }
    for(const at of [.31,.37]){const x=new Float32Array(round(.12*rate));for(let i=0;i<x.length;i++){const t=i/rate;x[i]=.12*(sin(2*PI*4180*t)+.6*sin(2*PI*6710*t))*exp(-t/.02)}drop(out,x,at,.5,.7)}
    return [room(out,{wet:.16,time:.9,seed:6}),{lufs:-37,kbps:64}]
  },
  laugh(){const x=voices('laugh');return x&&[room(x,{wet:.2,time:1.1,seed:12}),{lufs:-18.5,kbps:96}]},
  murmur(){
    // Played in a circle, so its end is folded into its beginning.
    const x=voices('murmur');if(!x)return null
    const wet=room(x,{wet:.38,time:1.1,seed:21,dull:3000}),n=round(20*rate),over=wet[0].length-n
    const ring=wet.map(c=>{const y=c.slice(0,n);for(let i=0;i<over;i++){const k=i/over;y[i]=c[i]*sqrt(k)+c[n+i]*sqrt(1-k)}return y})
    return [ring,{lufs:-20,kbps:96,loop:true}]
  },
  powercut(){
    const people=voices('surprise');if(!people)return null
    const d=dice(50),out=strip(4.2),n=round(1.1*rate),hum=new Float32Array(n),hiss=band(noise(1.1,d),900,5200)
    let turn=0
    for(let i=0;i<n;i++){
      const t=i/rate,off=max(0,t-.22),hz=50*exp(-off*2.1),v=t<.22?min(1,t/.03):exp(-off/.16)
      turn+=2*PI*hz/rate
      hum[i]=v*(.1*sin(turn)+.34*sin(2*turn)+.2*sin(3*turn+.5)+.16*sin(4*turn+1)+.1*sin(6*turn)+.05*sin(10*turn))+hiss[i]*.045*v
    }
    const [l,r]=[.72,.72];drop(out,hum,0,l,r)
    drop(out,knock(d,64,1.5),.22,.95,.95)                // the relay in the wall lets go
    const fan=band(noise(2.6,d),120,520);shape(fan,t=>.13*exp(-t/.75)*(1+.3*sin(2*PI*t*(7-2.2*t))));drop(out,fan,.2,.8,.7)
    for(const c of [0,1])for(let i=0;i<people[c].length;i++){const k=i+round(.5*rate);if(k<out[c].length)out[c][k]+=people[c][i]*1.15}
    const y=room(out,{wet:.26,time:1.2,seed:4}),end=y[0].length,fade=round(.5*rate)
    for(const c of y)for(let i=0;i<fade;i++)c[end-1-i]*=i/fade
    return [y,{lufs:-18.5,kbps:96}]
  }
}
function voices(id){
  const file=path('.sound/living/crowd/'+id+'.wav')
  if(!existsSync(file)){console.log(id+' waits for crowd.py');return null}
  const x=read(file,2);return [0,1].map(c=>Float32Array.from({length:x.length/2},(_,i)=>x[i*2+c]))
}
// Loudness of two ears is the sum of both.
const loud=([l,r])=>10*Math.log10(10**(loudness(l)/10)+10**(loudness(r)/10))
function save(id,[sound,{lufs,kbps,loop}]){
  let y=sound.map(c=>filter(c,biquad('highpass',loop?110:42)))
  if(loop){
    // A filter that starts from silence would click where the ring closes.
    y=sound.map(c=>{const n=c.length,two=new Float32Array(n+rate);two.set(c.slice(n-rate));two.set(c,rate);return filter(two,biquad('highpass',110)).slice(rate)})
  }
  for(let k=0;k<3;k++){const g=gain(lufs-loud(y));y=y.map(c=>limit(c.map(v=>v*g),-2.6))}
  const both=new Float32Array(y[0].length*2)
  for(let i=0;i<y[0].length;i++){both[i*2]=y[0][i];both[i*2+1]=y[1][i]}
  const file=path('public/audio/tsc/'+id+'.mp3')
  writeMp3(file,both,{kbps,channels:2})
  console.log(id.padEnd(15),(y[0].length/rate).toFixed(2)+' s','lufs '+loud(y).toFixed(1),'peak '+db(max(...y.map(truePeak))).toFixed(1))
}
const names=process.argv.slice(2)
for(const [id,make] of Object.entries(made))if(!names.length||names.includes(id)){const x=make();if(x)save(id,x)}
