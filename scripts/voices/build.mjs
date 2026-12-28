// Cuts the spoken lines into the clips the game plays, and writes the data
// that says who speaks when. Every number in src/tsc-programmes.js and
// src/tsc-lines.js comes out of this edit.
//   node scripts/voices/build.mjs                everything that is ready
//   node scripts/voices/build.mjs library-hours  only this one, the rest stays
//   node scripts/voices/build.mjs --check        measure what is there
// A line is taken from the first place that has it:
//   .sound/living/recorded/<line>.wav   a person at a microphone
//   .sound/living/<line>.wav            the voice model, see speak.py
//                 crowd/<line>.wav      many voices, see crowd.py
//   public/audio/tsc/<clip>.mp3         cut back out of the last edit
import {existsSync,readFileSync,readdirSync,rmSync,statSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {complaints,readCast,readGuests,readScripts} from './script.mjs'
import {arrange,cuts,frame,groupOf} from './edit.mjs'
import {lengths} from './lines.mjs'
import {db,finish,lay,limit,loudness,rate,read,truePeak,writeMp3} from './sound.mjs'

const root=new URL('../../',import.meta.url),path=p=>fileURLToPath(new URL(p,root))
const store='.sound/living/',tsc='public/audio/tsc/',marchFolder='public/audio/march/'
const {round,max}=Math,r2=v=>round(v*100)/100,r3=v=>round(v*1000)/1000
const recorded=['wav','flac','m4a','aiff','mp3'].map(e=>['.sound/living/recorded/','.'+e])
export const slack=.25                                // the game waits this long between two short lines by itself

const names=process.argv.slice(2).filter(a=>!a.startsWith('-'))
const cast=readCast(),scripts=readScripts(),byId=new Map(scripts.map(s=>[s.id,s]))
const before={programmes:{programmes:[]},lines:{}}
for(const [key,file] of [['programmes','src/tsc-programmes.js'],['lines','src/tsc-lines.js']])
  if(existsSync(path(file)))before[key]=await import(new URL(file,root)+'?'+Date.now())
const older=new Map(before.programmes.programmes.map(p=>[p.id,p]))
const book=existsSync(path('art/voices/takes.json'))?JSON.parse(readFileSync(path('art/voices/takes.json'),'utf8')):{}

const said=l=>l.say||l.bn
// Everything that was said outside in the last edit, by the id of the line.
const spoken=new Map(),addresses=new Map()
const collect=v=>{
  if(Array.isArray(v))v.forEach(collect)
  else if(v&&typeof v==='object'){if(v.id&&v.seconds&&v.bn)spoken.set(v.id,v);if(v.address)addresses.set(v.address.id,v.address);Object.values(v).forEach(collect)}
}
Object.values(before.lines).forEach(collect)

// The master of a line, or null while nobody has spoken it.
const tapes=new Map()
const tape=file=>{if(!tapes.has(file))tapes.set(file,read(file));return tapes.get(file)}
// Without the masters a line is cut back out of the clip it went into.
function cutOut(lines,clips,folder,line,k){
  const old=lines[k]
  if(!old||old.bn!==line.bn)return null
  let start=0
  for(const clip of clips){
    const file=path(folder+clip.id+'.mp3')
    if(old.at<start+clip.seconds){
      if(!existsSync(file))return null
      // It is finished already: levelled, and we know where the voice begins.
      const lead=Math.min(.045,old.at-start),x=tape(file).slice(round((old.at-start-lead)*rate),round((old.to-start+.1)*rate)),up=.02*rate,down=.06*rate
      for(let i=0;i<up;i++)x[i]*=i/up
      for(let i=0;i<down;i++)x[x.length-1-i]*=i/down
      return {sound:x,voice:[lead,lead+old.to-old.at]}
    }
    start+=clip.seconds
  }
  return null
}
function lastEdit(script,line){
  if(script.act){
    const p=older.get(script.id)
    return p&&!p.silent&&p.lines.length===script.lines.length?cutOut(p.lines,p.clips,tsc,line,script.lines.indexOf(line)):null
  }
  const all=script.lines.filter(l=>l.label.startsWith('say-')),old=addresses.get(script.id+'-address')
  return old&&all.includes(line)&&old.lines.length===all.length?cutOut(old.lines,[old],marchFolder,line,all.indexOf(line)):null
}
const person='a person, '
let noted=false
function master(script,line){
  for(const [folder,end] of recorded)if(existsSync(path(folder+line.id+end))){
    // The book learns which words a person has read, so the review listens to
    // it again and nobody takes an old placeholder for it later.
    const x=read(path(folder+line.id+end)),take=person+x.length+' samples'
    if(book[line.id]?.take!==take||book[line.id].text!==said(line)){book[line.id]={text:said(line),take,seconds:r2(x.length/rate)};noted=true}
    return {x,from:'recorded'}
  }
  const file=path(store+(line.who==='crowd'?'crowd/':'')+line.id+'.wav'),known=book[line.id]
  // A take of older words is worse than no take.
  if(existsSync(file)&&known?.text===said(line)&&!known.take.startsWith(person))return {x:read(file),from:'model'}
  const done=lastEdit(script,line)
  return done&&{done,from:'last edit'}
}
// Pauses pull a whole programme down to -18 LUFS.
const cut=(line,m)=>m.done||finish(m.x,{lufs:-17.8+(line.level||0)})

// The finished lines on one strip of tape, and the times that go with them.
function edit(script){
  const cuts=script.lines.map(l=>cut(l,master(script,l))),e=arrange(script,cuts.map(({voice:[a,b]})=>b-a))
  return {...e,parts:cuts.map(({sound,voice},i)=>({sound,at:max(0,e.lines[i].at-voice[0])}))}
}
function programme(script){
  const e=edit(script),at=cuts(e),tape=lay(at.at(-1)+.1,e.parts),list=[]
  for(let i=1;i<at.length;i++){
    const id=script.id+(at.length>2?'-'+i:''),x=tape.slice(round(at[i-1]*rate),round(at[i]*rate))
    writeMp3(path(tsc+id+'.mp3'),limit(x));list.push({id,seconds:r3(x.length/rate)})
  }
  for(const f of readdirSync(path(tsc)))if(new RegExp('^'+script.id+'(-\\d)?\\.mp3$').test(f)&&!list.some(c=>c.id+'.mp3'===f))rmSync(path(tsc+f))
  return {id:script.id,kind:script.kind,bn:script.bn,en:script.en,note:[script['note-bn'],script['note-en']],
    seconds:r3(list.reduce((s,c)=>s+c.seconds,0)),clips:list,people:script.people,lines:e.lines,crowd:e.crowd}
}

// Short lines outside. The game adds a quarter of a second between two of
// them, the rest of a longer pause is silence at the end of the first file.
function single(script,l,folder=tsc,tail=0){
  const c=cast[l.who],about={id:l.id,...(c?{who:c.bn,name:c.en,female:c.female}:{}),bn:l.bn,en:l.en},m=master(script,l),file=path(folder+l.id+'.mp3')
  if(script.stall)about.stall=script.stall
  if(!m){
    // No master here, but the finished sound of the same words is.
    const old=spoken.get(l.id)
    return old?.bn===l.bn&&existsSync(file)?{...about,seconds:old.seconds}:{...about,silent:true}
  }
  const {sound,voice}=cut(l,m),x=new Float32Array(max(sound.length,round((voice[1]+tail)*rate)))
  x.set(sound);writeMp3(file,x)
  return {...about,seconds:r2(x.length/rate)}
}
function talk(script){
  const list=script.lines.map((l,i)=>{const next=script.lines[i+1];return single(script,l,tsc,next?max(.05,(next.gap??.4)-slack):.1)})
  let t=0
  for(const l of list)if(l.seconds){l.at=r2(t+.04);l.to=r2(t+l.seconds);t+=l.seconds+slack}
  return {id:script.id.replace(/^adda-/,''),bn:script.bn,en:script.en,seconds:r2(t-slack),lines:list}
}
function march(script){
  const id=script.id+'-address',demand={id:script.id.replace(/^march-/,''),bn:script.bn,en:script.en,calls:[]},address=[]
  for(const l of script.lines){
    const [kind,n]=l.label.split('-')
    if(kind==='say')address.push(l)
    else if(kind==='call')demand.calls.push({call:single(script,l,marchFolder)})
    else demand.calls[n-1].answer=single(script,l,marchFolder)
  }
  const from=address.map(l=>master(script,l)?.from)
  if(from.every(f=>f==='last edit')&&!names.length)demand.address=addresses.get(id)
  else if(from.length&&from.every(Boolean)){
    const e=edit({...script,lines:address}),x=lay(Math.ceil(e.seconds/frame)*frame,e.parts),c=cast[address[0].who]
    writeMp3(path(marchFolder+id+'.mp3'),limit(x))
    demand.address={id,who:c.bn,name:c.en,female:c.female,seconds:r3(x.length/rate),lines:e.lines.map(({at,to,bn,en})=>({at,to,bn,en}))}
  }
  return demand
}

// Lines of another part of the game: one file each, in the folder it asked for.
function guests(set){
  let made=0,seconds=0
  const files=new Map()
  for(const l of set.lines)files.set(l.label,[...files.get(l.label)||[],l])
  for(const [label,lines] of files){
    const takes=lines.map(l=>master(set,l))
    for(const l of lines)if(book[l.id]&&book[l.id].text!==said(l))console.log(l.id+' was spoken with other words')
    if(takes.some(m=>!m))continue
    // The pieces of a long line follow each other after a breath. The book
    // keeps where each of them lies, for review.py.
    const parts=lines.map((l,i)=>cut(l,takes[i]).sound),rest=Math.round(.38*rate),all=new Float32Array(parts.reduce((n,p)=>n+p.length+rest,-rest));let o=0
    for(const [i,p] of parts.entries()){
      all.set(p,o)
      if(parts.length>1){const at=[r2(o/rate),r2((o+p.length)/rate)],b=book[lines[i].id];if(b&&String(b.at)!==String(at)){b.at=at;noted=true}}
      o+=p.length+rest
    }
    writeMp3(path(set.folder+label+'.mp3'),all);made++;seconds+=all.length/rate
  }
  console.log(set.id+': '+made+' of '+files.size+' lines, '+seconds.toFixed(0)+' s in '+set.folder)
  // The election has its own script for this, art/ducsu/lines.mjs --index.
  if(set.borrowed){const {odd}=lengths(set.folder,set.lines.map(l=>l.label));if(odd.length)console.log('No line has the name '+odd.join(', '))}
}

// Plain JavaScript in the style of the house, so a diff can be read.
const text=s=>"'"+s.replace(/\\/g,'\\\\').replace(/'/g,"\\'")+"'"
export function js(v){
  if(Array.isArray(v))return '['+v.map(js).join(',')+']'
  if(v&&typeof v==='object')return '{'+Object.entries(v).filter(([,x])=>x!==undefined).map(([k,x])=>(/^[a-z_]\w*$/i.test(k)?k:text(k))+':'+js(x)).join(',')+'}'
  return typeof v==='string'?text(v):String(v).replace(/^(-?)0\./,'$1.')
}
const rows=(list,pad='  ')=>'[\n'+list.map(v=>pad+js(v)).join(',\n')+'\n'+pad.slice(2)+']'
function writeProgrammes(list){
  const people=new Set(list.flatMap(p=>Object.keys(p.people)))
  const names=Object.entries(cast).filter(([k])=>people.has(k)).map(([k,c])=>`  ${k}:${js({bn:c.bn,en:c.en,female:c.female,note:c.note})}`)
  const body=list.map(p=>{
    const row=(...keys)=>keys.map(k=>k+':'+js(p[k])).join(',')
    return '  {'+[row('id','kind','bn','en'),row('note'),row('seconds','clips'),row('people'),'lines:'+rows(p.lines,'      '),row('crowd')].join(',\n    ')+'}'
  })
  writeFileSync(path('src/tsc-programmes.js'),`// The spoken programme of the TSC hall. Written by scripts/voices/build.mjs
// from art/voices, with the times of the finished edit. Change the script
// there, not here. All people are fictional, all texts are ours, and the
// voices are placeholders for a non-commercial build, see
// docs/living-dhaka/voices.md. \`at\` and \`to\` are seconds from the start of
// the programme, and clips play back to back.
export const cast={
${names.join(',\n')}
}
export const programmes=[
${body.join(',\n')}
]
`)
}
function writeLines(out){
  const parts=Object.entries(out).map(([name,v])=>{
    if(name==='adda')return `export const adda=[\n${v.map(a=>{const {lines,...top}=a;return '  {'+js(top).slice(1,-1)+',lines:'+rows(lines,'    ')+'}'}).join(',\n')}\n]`
    if(name==='march')return `export const march=[\n${v.map(d=>`  {id:${js(d.id)},bn:${js(d.bn)},en:${js(d.en)},\n    calls:${rows(d.calls,'      ')}${d.address?`,\n    address:${js(d.address).replace(/,lines:\[/,',lines:[\n      ').replace(/\},\{at:/g,'},\n      {at:')}`:''}}`).join(',\n')}\n]`
    if(Array.isArray(v))return `export const ${name}=${rows(v)}`
    return `export const ${name}={\n${Object.entries(v).map(([k,list])=>`  ${k}:${rows(list,'    ')}`).join(',\n')}\n}`
  })
  writeFileSync(path('src/tsc-lines.js'),`// What people say outside the hall and on the march, one sound per line.
// Written by scripts/voices/build.mjs from art/voices. \`seconds\` is the
// length of public/audio/tsc/<id>.mp3 (march: public/audio/march/<id>.mp3).
// A line without a recording is marked silent and shows as a caption only.
${parts.join('\n')}
`)
}

const grouped=(id,keep)=>{
  const s=byId.get(id),out={}
  if(!s)return keep
  for(const l of s.lines)(out[groupOf(l.label)]??=[]).push(single(s,l))
  return out
}
// Measures the files that ship, not the masters.
function check(){
  const {programmes}=before.programmes,size=f=>statSync(path(f)).size/1024,voices=new Map();let all=0,kb=0
  const hears=(who,name,female)=>voices.set(name||who,female)
  for(const p of programmes.filter(p=>!p.silent)){
    const x=p.clips.map(c=>read(path(tsc+c.id+'.mp3'))),n=x.reduce((s,v)=>s+v.length,0),whole=new Float32Array(n);let o=0
    for(const v of x){whole.set(v,o);o+=v.length}
    let words=0,talking=0,quiet=0
    for(const l of p.lines){words+=l.bn.split(/\s+/).length;talking+=l.to-l.at;hears(l.who,cast[l.who].en,cast[l.who].female)}
    for(let i=1;i<p.lines.length;i++)quiet=max(quiet,p.lines[i].at-p.lines[i-1].to)
    const own=p.clips.reduce((s,c)=>s+size(tsc+c.id+'.mp3'),0);all+=p.seconds;kb+=own
    console.log(p.id.padEnd(16),String(p.seconds.toFixed(1)).padStart(6)+' s',p.clips.map(c=>c.seconds.toFixed(1)).join(' + ').padEnd(28),'file '+(n/rate).toFixed(2),
      'lufs '+loudness(whole).toFixed(1),'peak '+db(truePeak(whole)).toFixed(1),(words/talking).toFixed(2)+' words/s','longest pause '+quiet.toFixed(1),round(own)+' KB')
  }
  console.log('programmes together '+all.toFixed(1)+' s, '+(kb/1024).toFixed(1)+' MB')
  const {stall,queue,tea,adda=[],door,nudge,march:demands=[]}=before.lines,flat=v=>Array.isArray(v)?v:Object.values(v||{}).flat()
  const sets=[['stall',flat(stall)],['tea',flat(tea)],['queue',flat(queue)],['door',flat(door)],['nudge',flat(nudge)],...adda.map(a=>['adda '+a.id,a.lines]),
    ...demands.flatMap(d=>[['march '+d.id+' calls',d.calls.map(c=>c.call)],['march '+d.id+' answers',d.calls.map(c=>c.answer)],['march '+d.id+' address',d.address?[d.address]:[]]])]
  for(const [name,list] of sets){
    const made=list.filter(l=>l.seconds),folder=name.startsWith('march')?marchFolder:tsc
    if(!made.length){console.log(name.padEnd(24),list.length+' lines, none spoken');continue}
    const x=made.map(l=>read(path(folder+l.id+'.mp3'))),lufs=x.map(loudness),own=made.reduce((s,l)=>s+size(folder+l.id+'.mp3'),0);kb+=own
    for(const l of made)if(l.name)hears(l.who,l.name,l.female)
    console.log(name.padEnd(24),(made.length+' of '+list.length).padEnd(9),made.reduce((s,l)=>s+l.seconds,0).toFixed(1).padStart(6)+' s','lufs '+Math.min(...lufs).toFixed(1)+' to '+max(...lufs).toFixed(1),
      'peak '+max(...x.map(v=>db(truePeak(v)))).toFixed(1),'off by '+max(...made.map((l,i)=>Math.abs(l.seconds-x[i].length/rate))).toFixed(3)+' s',round(own)+' KB')
  }
  const women=[...voices.values()].filter(Boolean).length
  console.log(voices.size+' voices with a name, '+women+' women and '+(voices.size-women)+' men, '+(kb/1024).toFixed(1)+' MB of speech')
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
  const wrong=complaints(scripts,cast)
  if(process.argv.includes('--check'))check()
  else if(names.length&&names.every(n=>readGuests().some(s=>s.id===n)))readGuests().filter(s=>names.includes(s.id)).forEach(guests)
  else{
    if(wrong.length)console.log(wrong.join('\n'))
    const wanted=s=>!names.length||names.includes(s.id),list=[]
    for(const s of scripts.filter(s=>s.act)){
      const from=s.lines.map(l=>master(s,l)?.from),gone=from.filter(f=>!f).length,old=older.get(s.id)
      // Without a new take the finished clips stay as they are, every copy of
      // an MP3 loses a little. Give the name to cut it again all the same.
      const same=!names.length&&from.every(f=>f==='last edit')
      if(wanted(s)&&!gone&&!same){list.push(programme(s));console.log('cut',s.id,list.at(-1).seconds+' s')}
      else{
        if(gone)console.log(s.id+' waits for '+gone+' of '+s.lines.length+' lines')
        if(old&&!old.silent&&old.clips.every(c=>existsSync(path(tsc+c.id+'.mp3'))))list.push(old)
      }
    }
    if(list.filter(p=>p.kind!=='changeover'&&p.kind!=='welcome').length>=3)writeProgrammes(list)
    else console.log('Fewer than three programmes, the data file stays as it is.')
    const old=before.lines
    if(!names.length||names.some(n=>['stall','queue','tea','door','friend'].includes(n)||/^(adda|march)/.test(n))){
      const door=grouped('door',null),friend=grouped('friend',null)
      writeLines({stall:grouped('stall',old.stall),queue:grouped('queue',old.queue),tea:grouped('tea',old.tea),
        adda:scripts.some(s=>s.kind==='adda')?scripts.filter(s=>s.kind==='adda').map(talk):old.adda||[],
        usher:door?door.usher:old.usher||[],door:door||{},scoot:door?door.scoot:old.scoot||[],nudge:friend||{},
        march:scripts.filter(s=>s.kind==='march').map(march)})
    }
  }
  if(noted)writeFileSync(path('art/voices/takes.json'),JSON.stringify(book,null,1)+'\n')
}
