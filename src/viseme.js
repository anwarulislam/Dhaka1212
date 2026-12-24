// Read the very same decoded PCM that the AudioContext is playing. A short
// raised-cosine window measures the jaw envelope. Comparing speech bands
// separates bright, spread vowels, darker rounded ones and lip closures.
// No per-actor microphones or live FFT nodes. The window follows seek/skip.
const clamp=n=>Math.max(0,Math.min(1,n))
const quiet=Object.freeze({level:0,round:0,wide:0,closed:1,accent:0})
const kernels=new Map()
function kernel(rate){
  if(kernels.has(rate))return kernels.get(rate)
  const n=2*Math.floor(rate*.013),weights=new Float32Array(n)
  for(let i=0;i<n;i++)weights[i]=.5-.5*Math.cos(i*2*Math.PI/n)
  const filters=[360,1080,2600].map(hz=>1-Math.exp(-2*Math.PI*hz/rate))
  const result={n,weights,filters}
  kernels.set(rate,result)
  return result
}
export function sampleMouth(buffer,at,start=0,end=buffer?.duration){
  if(!buffer||at<start||at>=end||!Number.isFinite(at))return quiet
  const rate=buffer.sampleRate,samples=buffer.getChannelData(0)
  const {n,weights,filters:[a,b,c]}=kernel(rate)
  const mid=Math.round(at*rate),lo=Math.max(0,Math.floor(start*rate)),hi=Math.min(samples.length,Math.ceil(end*rate))
  let sum=0,low=0,vowel=0,bright=0,sibilant=0,l=0,m=0,h=0
  for(let i=0,j=mid-n/2;i<n;i++,j++){
    if(j<lo||j>=hi)continue
    const x=samples[j],w=weights[i]
    l+=a*(x-l);m+=b*(x-m);h+=c*(x-h)
    sum+=x*x*w
    low+=l*l*w;vowel+=(m-l)**2*w;bright+=(h-m)**2*w;sibilant+=(x-h)**2*w
  }
  const rms=Math.sqrt(2*sum/n)
  if(rms<.003)return quiet
  const energy=low+vowel+bright+sibilant+.0001
  const open=clamp((Math.sqrt(rms)-.052)*3.45)
  const hiss=clamp((sibilant/energy-.08)*3.75)
  const wide=clamp((bright/energy-.08)*4.1+hiss*.24)
  const round=clamp((vowel/energy+.42*low/energy-.30)*2.75)*(1-wide)
  const closed=clamp(1-open*2+clamp((low/energy-.85)*7)*.45+hiss*.28)
  return {level:open*(1-.58*hiss),round:round*open,wide:wide*open,closed}
}
export function expressionMeter(){
  const shape={...quiet}
  function reset(){return Object.assign(shape,quiet)}
  function sample(dt,buffer,at,start,end){
    if(!buffer||at<start||at>=end)return reset()
    const frame=sampleMouth(buffer,at,start,end)
    for(const key of ['level','wide','round','closed']){
      const k=key==='level'&&frame.level>shape.level?56:32
      shape[key]+=(frame[key]-shape[key])*(1-Math.exp(-k*dt))
    }
    shape.accent+=(shape.level-shape.accent)*(1-Math.exp(-dt*7))
    if(shape.level<.004)shape.level=0
    return shape
  }
  return {shape,sample,reset}
}
