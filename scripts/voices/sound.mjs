// Small audio tools for the voice builder and the foley: read, level, limit
// and write. Only Node and ffmpeg, so a recording can be swapped on any Mac.
import {spawnSync} from 'node:child_process'
import {mkdirSync} from 'node:fs'
import {dirname} from 'node:path'

export const rate=44100
const {abs,min,max,sin,cos,PI,log10,round,ceil,floor,sqrt}=Math
export const db=v=>20*log10(max(v,1e-9)),gain=d=>10**(d/20)
const ffmpeg=(args,input)=>{
  const r=spawnSync('ffmpeg',['-v','error','-nostdin',...args],{input,maxBuffer:1<<30})
  if(r.status!==0)throw Error('ffmpeg: '+(r.stderr||r.error))
  return r.stdout
}
export function read(file,channels=1){
  const raw=ffmpeg(['-i',file,'-f','f32le','-ac',String(channels),'-ar',String(rate),'pipe:1'])
  return new Float32Array(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength))
}
const bytes=x=>Buffer.from(x.buffer,x.byteOffset,x.byteLength)
// LAME quietly multiplies everything with .95. Undone here, or a clip would
// lose half a decibel every time it is cut again.
const lame=.95
export function writeMp3(file,x,{kbps=64,channels=1}={}){
  mkdirSync(dirname(file),{recursive:true})
  ffmpeg(['-f','f32le','-ar',String(rate),'-ac',String(channels),'-i','pipe:0','-c:a','libmp3lame','-b:a',kbps+'k','-compression_level','0',
    '-map_metadata','-1','-id3v2_version','0','-fflags','+bitexact','-flags:a','+bitexact','-y',file],bytes(x.map(v=>v/lame)))
}
export function writeWav(file,x,channels=1){
  mkdirSync(dirname(file),{recursive:true})
  ffmpeg(['-f','f32le','-ar',String(rate),'-ac',String(channels),'-i','pipe:0','-c:a','pcm_s16le','-y',file],bytes(x))
}

// One second-order filter, Audio EQ Cookbook.
export function biquad(type,hz,q=.7071,g=0,fs=rate){
  const w=2*PI*hz/fs,c=cos(w),a=sin(w)/(2*q),A=10**(g/40),s=2*sqrt(A)*a
  const [b0,b1,b2,a0,a1,a2]=type==='highpass'?[(1+c)/2,-1-c,(1+c)/2,1+a,-2*c,1-a]:type==='lowpass'?[(1-c)/2,1-c,(1-c)/2,1+a,-2*c,1-a]
    :type==='bandpass'?[a,0,-a,1+a,-2*c,1-a]:type==='peak'?[1+a*A,-2*c,1-a*A,1+a/A,-2*c,1-a/A]
    :[A*(A+1+(A-1)*c+s),-2*A*(A-1+(A+1)*c),A*(A+1+(A-1)*c-s),A+1-(A-1)*c+s,2*(A-1-(A+1)*c),A+1-(A-1)*c-s]
  return [b0/a0,b1/a0,b2/a0,a1/a0,a2/a0]
}
export function filter(x,[b0,b1,b2,a1,a2]){
  const y=new Float32Array(x.length)
  let x1=0,x2=0,y1=0,y2=0
  for(let i=0;i<x.length;i++){
    const v=b0*x[i]+b1*x1+b2*x2-a1*y1-a2*y2
    x2=x1;x1=x[i];y2=y1;y1=v;y[i]=v
  }
  return y
}
// Loudness as broadcasters measure it, ITU-R BS.1770-4 with both gates.
const shelf=(()=>{const f=1681.974450955533,G=3.999843853973347,Q=.7071752369554196,K=Math.tan(PI*f/rate),V=10**(G/20),B=V**.4996667741545416,a=1+K/Q+K*K
  return [(V+B*K/Q+K*K)/a,2*(K*K-V)/a,(V-B*K/Q+K*K)/a,2*(K*K-1)/a,(1-K/Q+K*K)/a]})()
const cutLow=(()=>{const f=38.13547087602444,Q=.5003270373238773,K=Math.tan(PI*f/rate),a=1+K/Q+K*K;return [1,-2,1,2*(K*K-1)/a,(1-K/Q+K*K)/a]})()
export function loudness(x){
  const n=round(.4*rate),hop=round(.1*rate),y=filter(filter(x.length<n?pad(x,n):x,shelf),cutLow),blocks=[]
  const sum=new Float64Array(y.length+1)
  for(let i=0;i<y.length;i++)sum[i+1]=sum[i]+y[i]*y[i]
  for(let i=0;i+n<=y.length;i+=hop)blocks.push((sum[i+n]-sum[i])/n)
  const lufs=v=>-.691+10*log10(max(v,1e-12)),mean=list=>list.reduce((s,v)=>s+v,0)/max(1,list.length)
  const heard=blocks.filter(v=>lufs(v)>-70),gate=lufs(mean(heard))-10
  return lufs(mean(heard.filter(v=>lufs(v)>gate)))
}
const pad=(x,n)=>{const y=new Float32Array(n);y.set(x);return y}

// Peaks between the samples, four times finer than the samples.
const taps=24,kernels=[1,2,3].map(p=>Float64Array.from({length:taps},(_,k)=>{const t=k-taps/2+1-p/4,s=abs(t)<1e-9?1:sin(PI*t)/(PI*t);return s*(.5+.5*cos(PI*t/(taps/2)))}))
export function peaks(x){
  const out=new Float32Array(x.length)
  for(let i=0;i<x.length;i++){
    let top=abs(x[i])
    if(top>.12)for(const k of kernels){
      let v=0
      for(let j=0;j<taps;j++){const n=i+j-taps/2+1;if(n>=0&&n<x.length)v+=x[n]*k[j]}
      top=max(top,abs(v))
    }
    out[i]=top
  }
  return out
}
export const truePeak=x=>peaks(x).reduce((a,b)=>max(a,b),0)
// Turns down a loud syllable before it arrives and lets go slowly, so the
// waves inside a vowel keep their shape.
export function limit(x,ceiling=-2.6){
  const top=gain(ceiling),p=peaks(x),n=x.length,L=round(.004*rate),slow=1-Math.exp(-1/(.07*rate))
  if(!p.some(v=>v>top))return x
  const want=Float32Array.from(p,v=>v>top?top/v:1),low=new Float32Array(n),sum=new Float64Array(n+1),y=new Float32Array(n),line=[]
  let head=0
  for(let i=0;i<n+L;i++){
    if(i<n){while(line.length>head&&want[line.at(-1)]>=want[i])line.pop();line.push(i)}
    while(line[head]<i-2*L)head++
    if(i>=L)low[i-L]=want[line[head]]
  }
  for(let i=1;i<n;i++)low[i]=min(low[i],low[i-1]+(1-low[i-1])*slow)
  for(let i=0;i<n;i++)sum[i+1]=sum[i]+low[i]
  for(let i=0;i<n;i++){const a=max(0,i-L),b=min(n,i+L+1);y[i]=x[i]*(sum[b]-sum[a])/(b-a)}
  return y
}
// The level under which nobody speaks: `below` dB under the voice, or a little
// over the hiss of this take, whichever is higher.
const quiet=(level,below,over)=>{const s=[...level].sort((a,b)=>a-b),voice=s[floor(s.length*.88)];return max(voice-below,min(voice-20,s[floor(s.length*.03)]+over))}
// The breath of the voice model between two words is a faint hiss. It is
// turned down there by up to `deep` dB, and left alone under the words.
export function hush(x,{deep=12}={}){
  const hop=round(.005*rate),n=ceil(x.length/hop),level=new Float32Array(n),g=new Float32Array(n+1).fill(1)
  for(let k=0;k<n;k++){let s=0,m=0;for(let i=max(0,(k-1)*hop);i<min(x.length,(k+2)*hop);i++){s+=x[i]*x[i];m++}level[k]=10*log10(s/m+1e-12)}
  const from=quiet(level,30,8)
  let now=1
  for(let k=0;k<n;k++){
    const want=gain(-min(deep,max(0,from-level[k])*1.2)),ahead=level[min(n-1,k+2)]>from
    now=ahead?1:now+(want-now)*(want>now?.6:.07);g[k]=now
  }
  g[n]=g[n-1]
  return x.map((v,i)=>{const k=i/hop,a=floor(k);return v*(g[a]+(g[min(n,a+1)]-g[a])*(k-a))})
}

// Where the voice starts and stops, in samples.
export function edges(x,below=33){
  const hop=round(.005*rate),n=floor(x.length/hop),level=new Float32Array(n)
  for(let k=0;k<n;k++){let s=0;for(let i=k*hop;i<(k+1)*hop;i++)s+=x[i]*x[i];level[k]=10*log10(s/hop+1e-12)}
  const loud=quiet(level,below,5)
  // A single click is not a voice: three frames in a row have to be loud.
  const on=k=>level[k]>loud&&level[k+1]>loud&&level[k+2]>loud
  let a=0,b=n-3
  while(a<b&&!on(a))a++
  while(b>a&&!on(b))b--
  return [a*hop,min(x.length,(b+3)*hop)]
}
// Many takes begin with a long, faint breath, and the caption would stand there
// before anybody speaks. The first word starts at the last quiet moment before
// the voice, so a soft শ or হ in front of it stays whole.
export function begins(x){
  const [soft]=edges(x),[firm]=edges(x,22),hop=round(.005*rate),far=round(.22*rate)
  if(firm-soft<far)return soft
  const level=[]
  for(let i=firm-far;i<firm;i+=hop){let s=0;for(let k=i;k<i+2*hop;k++)s+=x[k]*x[k];level.push(10*log10(s/hop/2+1e-12))}
  const low=min(...level)+4
  return firm-far+level.findLastIndex(v=>v<low)*hop
}
// A line on its own: no rumble, no air before and after, the same loudness
// as every other line. `lead` and `rest` are the seconds left at the ends.
export function finish(x,{lufs=-18,lead=.045,rest=.1,ceiling=-2.6}={}){
  const raw=filter(filter(x,biquad('highpass',75)),biquad('highpass',75)),y=hush(raw),a=begins(raw),[,b]=edges(raw)
  const from=max(0,a-round(lead*rate)),to=min(y.length,b+round(rest*rate)),z=y.slice(from,to)
  const up=round(min(lead,.02)*rate),down=round(rest*.8*rate)
  for(let i=0;i<up;i++)z[i]*=i/up
  for(let i=0;i<down;i++)z[z.length-1-i]*=(i/down)**1.5
  // The limiter takes a little loudness away, so it is asked twice.
  let sound=z,want=gain(lufs-loudness(z))
  for(let k=0;k<3;k++){
    sound=limit(z.map(v=>v*want),ceiling)
    const miss=lufs-loudness(sound)
    if(abs(miss)<.15)break
    want*=gain(min(3,miss))
  }
  return {sound,voice:[(a-from)/rate,(b-from)/rate]}
}
// Several finished lines on one strip of tape.
export function lay(seconds,parts){
  const out=new Float32Array(ceil(seconds*rate))
  for(const {sound,at} of parts){const o=round(at*rate);for(let i=0;i<sound.length&&o+i<out.length;i++)out[o+i]+=sound[i]}
  return out
}
// The length a browser will report: MP3 frames less the padding of LAME.
export function mp3Seconds(file){return Number(spawnSync('ffprobe',['-v','error','-show_entries','stream=duration','-of','csv=p=0',file]).stdout.toString().trim())}
