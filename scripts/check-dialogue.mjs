import {execFileSync} from 'node:child_process'
import {cues} from '../src/people-lines.js'
import {lines} from '../src/shop-lines.js'
import {sampleMouth} from '../src/viseme.js'
for(const [dir,manifest] of Object.entries({people:cues,shops:lines})){
 let total=0,clips=0,silent=0,over=0,gaps=0,peak=0,startActive=0,endActive=0
 const issues=[]
 for(const [key,regions] of Object.entries(manifest)) {
  const file='public/audio/'+dir+'/'+key+'.mp3'
  const raw=execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-i',file,'-f','f32le','-ac','1','-ar','24000','-'],{maxBuffer:25000000})
  const pcm=new Float32Array(raw.buffer,raw.byteOffset,raw.byteLength/4)
  const buffer={getChannelData(){return pcm},sampleRate:24000,duration:pcm.length/24000}
  let prev=0
  for(const [j,[offset,len]] of regions.entries()) {
   total+=len;clips++
   const end=offset+len
   if(offset<prev-.002){gaps++;issues.push([key,j,'overlap',prev-offset])}
   if(end>buffer.duration+.01){over++;issues.push([key,j,'past end',end-buffer.duration])}
   let m=0,first=-1,last=-1
   for(let t=offset;t<end;t+=.02) {
    const v=sampleMouth(buffer,t,offset,end)
    m=Math.max(m,v.level)
    if(v.level>.25){if(first<0)first=t;last=t}
   }
   if(m<.15){silent++;issues.push([key,j,'quiet',m])}
   if(first-offset<.024)startActive++
   if(end-last<.024)endActive++
   if(first-offset>.57||end-last>.57)issues.push([key,j,'long silence',+(first-offset).toFixed(2),+(end-last).toFixed(2)])
   peak=Math.max(peak,m);prev=end
  }
 }
 console.log(dir,{total,clips,silent,over,gaps,peak,startActive,endActive},issues.slice(0,28))
 if(issues.length)process.exitCode=1
}
