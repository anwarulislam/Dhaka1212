// From the repository root: node experiments/old-dhaka/reel.mjs <frame-directory>
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {closeSync, fstatSync, mkdirSync, mkdtempSync, openSync, readSync, readdirSync,
  realpathSync, renameSync, rmSync, statSync} from 'node:fs'
import {join, resolve} from 'node:path'
import {crc32} from 'node:zlib'

assert.ok(process.argv.length===3&&process.argv[2],
  'Usage: node experiments/old-dhaka/reel.mjs <frame-directory>')
const frames=realpathSync(process.argv[2])
const audio=join(import.meta.dirname,'Unreal','Content','CompareData')
const release=resolve('release')
const output=join(release,'DHAKA-1212-Unreal-walkthrough.mp4')
const width=1600,height=900,fps=30,seconds=15,rate=24000
const count=fps*seconds
const filename=i=>'frame-'+String(i).padStart(4,'0')+'.png'
const lines=[['hello.pcm',210],['cup.pcm',300]]

// The input sequence must be complete before FFmpeg opens a temporary output.
// Check both ends without loading hundreds of full-resolution images into RAM.
function validateFrame(name){
  const fd=openSync(join(frames,name),'r')
  try{
    const stat=fstatSync(fd)
    const head=Buffer.alloc(33),tail=Buffer.alloc(12)
    assert.ok(stat.isFile()&&stat.size>head.length+tail.length,'Invalid frame '+name)
    assert.equal(readSync(fd,head,0,head.length,0),head.length,'Short PNG header in '+name)
    assert.ok(head.toString('hex',0,16)==='89504e470d0a1a0a0000000d49484452'&&
      head.readUInt32BE(29)===crc32(head.subarray(12,29)),'Invalid PNG header in '+name)
    assert.ok(head.readUInt32BE(16)===width&&head.readUInt32BE(20)===height,
      'Expected 1600 × 900 in '+name)
    assert.ok(readSync(fd,tail,0,tail.length,stat.size-tail.length)===tail.length&&
      tail.toString('hex')==='0000000049454e44ae426082','Incomplete PNG in '+name)
  }finally{closeSync(fd)}
}

const sequence=new Set(readdirSync(frames).filter(name=>/^frame-\d+\.png$/i.test(name)))
for(let i=0;i<count;i++){
  const name=filename(i)
  assert.ok(sequence.delete(name),'Missing frame '+name)
  validateFrame(name)
}
assert.ok(sequence.size===0,'Unexpected extra frame '+sequence.values().next().value)

const inputs=lines.flatMap(([file])=>{
  const source=join(audio,file),stat=statSync(source)
  assert.ok(stat.isFile()&&stat.size>0&&stat.size%2===0,'Invalid 16-bit PCM in '+file)
  return ['-f','s16le','-ar',String(rate),'-ac','1','-i',source]
})
// Sample offsets are exact, with frame zero at time zero. Pad the two existing
// voice clips with silence, preserving their gain and the original sample rate.
const mix=lines.map(([,frame],i)=>
  '['+(i+1)+':a]adelay='+(frame*rate/fps)+'S[line'+i+']').join(';')+
  ';[line0][line1]amix=inputs=2:duration=longest:normalize=0,'+
  'apad=whole_len='+(seconds*rate)+',atrim=end_sample='+(seconds*rate)+',asetpts=PTS-STARTPTS[voices]'

function run(tool,args){
  const result=spawnSync(tool,args,{cwd:frames,encoding:'utf8',stdio:['ignore','pipe','inherit']})
  if(result.error)throw result.error
  assert.equal(result.status,0,tool+' failed with '+(result.signal||result.status))
  return result.stdout
}

function verify(file){
  const {streams,format}=JSON.parse(run('ffprobe',[
    '-v','error','-count_frames','-show_streams','-show_format','-of','json',file
  ]))
  assert.equal(streams.length,2,'Expected one picture and one dialogue track')
  const [v,a]=streams
  assert.equal(v.codec_name,'h264')
  assert.equal(v.pix_fmt,'yuv420p')
  assert.deepEqual([v.width,v.height],[width,height])
  assert.deepEqual([v.color_space,v.color_primaries,v.color_transfer,v.color_range],
    ['bt709','bt709','bt709','tv'])
  assert.equal(v.avg_frame_rate,fps+'/1')
  assert.equal(v.r_frame_rate,fps+'/1')
  assert.equal(Number(v.nb_read_frames),count,'Incorrect decoded frame count')
  assert.equal(a.codec_name,'aac')
  assert.equal(a.channels,1)
  assert.equal(Number(a.sample_rate),rate)
  for(const stream of [v,a,format]){
    assert.ok(Math.abs(Number(stream.start_time))<=.001,'Unexpected media start time')
    assert.ok(Math.abs(Number(stream.duration)-seconds)<=.001,'Unexpected duration '+stream.duration)
  }
}

mkdirSync(release,{recursive:true})
const temporary=mkdtempSync(join(release,'.unreal-walkthrough-'))
try{
  const file=join(temporary,'walkthrough.mp4')
  run('ffmpeg',[
    '-hide_banner','-nostdin','-loglevel','error','-xerror','-n',
    '-err_detect','explode','-f','image2','-framerate',String(fps),
    '-start_number','0','-start_number_range','1','-i','frame-%04d.png',...inputs,
    '-filter_complex',mix,'-map','0:v:0','-map','[voices]','-map_metadata','-1',
    '-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709:flags=bicubic+accurate_rnd+full_chroma_int,format=yuv420p,setsar=1',
    '-c:v','libx264','-profile:v','high','-preset','slow','-crf','16',
    '-pix_fmt','yuv420p','-fps_mode','cfr','-r',String(fps),
    '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv',
    '-c:a','aac','-b:a','96k','-ac','1','-ar',String(rate),
    '-t',String(seconds),'-movflags','+faststart',file
  ])
  verify(file)
  renameSync(file,output)
  console.log(output+' · 450 frames · 30 fps · 15 s · 1600 × 900 · Rec. 709')
}finally{
  rmSync(temporary,{recursive:true,force:true})
}
