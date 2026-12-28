// Writes the two lists of docs/living-dhaka/voices.md that would be out of date
// after every new recording: what there is to hear, and which lines Whisper
// could not confirm. The rest of that page is written by hand.
//   node scripts/voices/report.mjs            after build.mjs and review.py
//   node scripts/voices/report.mjs --check    says whether the page is up to date
import {existsSync,readFileSync,statSync,writeFileSync} from 'node:fs'
import {cast,programmes} from '../../src/tsc-programmes.js'
import * as talk from '../../src/tsc-lines.js'
import {isAct} from '../../src/programme-clock.js'
import {readCast,readGuests,wordsOf} from './script.mjs'

const root=new URL('../../',import.meta.url),page=new URL('docs/living-dhaka/voices.md',root)
const review=JSON.parse(readFileSync(new URL('art/voices/review.json',root),'utf8'))
const size=(folder,id)=>{const f=new URL('public/audio/'+folder+'/'+id+'.mp3',root);return existsSync(f)?statSync(f).size:0}
const sum=(list,f=v=>v)=>list.reduce((n,v)=>n+f(v),0),flat=v=>Array.isArray(v)?v:Object.values(v||{}).flat()
const clock=s=>Math.floor(Math.round(s)/60)+':'+String(Math.round(s)%60).padStart(2,'0'),mb=b=>(b/2**20).toFixed(1)+' MB'
const cell=t=>String(t).replace(/\|/g,'/')

function numbers(){
  const out=['| Programme | Kind | Length | Who speaks | Words a second |','| --- | --- | --- | --- | --- |'],voices=new Map()
  const hears=(name,female)=>voices.set(name,female)
  for(const p of programmes.filter(p=>!p.silent)){
    const who=[...new Set(p.lines.map(l=>l.who))];for(const k of who)hears(cast[k].en,cast[k].female)
    const pace=sum(p.lines,l=>wordsOf(l.bn))/sum(p.lines,l=>l.to-l.at)
    out.push('| '+[p.bn+'<br>'+p.en,p.kind,clock(p.seconds),who.map(k=>cast[k].en).join(', '),pace.toFixed(1)].map(cell).join(' | ')+' |')
  }
  const acts=programmes.filter(isAct),rests=programmes.filter(p=>p.kind==='changeover')
  const sets=[['ফুচকা van','the seller',flat(talk.stall)],['In the queue','two students',flat(talk.queue)],['Tea stall','the tea seller',flat(talk.tea)],
    ...talk.adda.map(a=>['Friends at the tea stall: '+a.en,'conversation',a.lines]),['Hall door','usher, and a neighbour who moves over',flat(talk.door)],['A friend','nudges towards the hall, the canteen and the election',flat(talk.nudge)]]
  const lines=['| Outside | Lines | Sound |','| --- | --- | --- |']
  for(const [name,what,list] of sets){
    for(const l of list)if(l.name&&!l.silent)hears(l.name,l.female)
    lines.push('| '+[name+', '+what,list.length,list.some(l=>l.silent)?list.filter(l=>!l.silent).length+' lines spoken so far':clock(sum(list,l=>l.seconds))].join(' | ')+' |')
  }
  for(const d of talk.march){
    const all=d.calls.flatMap(c=>[c.call,c.answer]),done=all.filter(l=>!l.silent);if(d.address)hears(d.address.name,d.address.female)
    for(const {call} of d.calls)if(!call.silent)hears(call.name,call.female)
    lines.push('| March: '+cell(d.en)+' | '+d.calls.length+' calls and answers, one speech of '+(d.address?.lines.length||0)+' lines | '+(done.length<all.length||!d.address?'not finished':clock(sum(done,l=>l.seconds))+' and '+clock(d.address.seconds))+' |')
  }
  const women=[...voices.values()].filter(Boolean).length
  const tsc=programmes.flatMap(p=>p.clips||[]).map(c=>size('tsc',c.id)),out2=sets.flatMap(s=>s[2]).map(l=>size('tsc',l.id))
  const march=talk.march.flatMap(d=>[...d.calls.flatMap(c=>[c.call.id,c.answer.id]),d.address?.id]).filter(Boolean).map(id=>size('march',id))
  return ['## What there is to hear','',...out,'',
    acts.length+' talks of '+clock(sum(acts,p=>p.seconds))+' together, '+rests.length+' changeovers between them. A public day of the hall takes 22 minutes of play. '+
    voices.size+' voices with a name, '+women+' women and '+(voices.size-women)+' men.','',...lines,'',
    'Mono MP3, 64 kbit/s, 44.1 kHz. Programmes '+mb(sum(tsc))+', short lines '+mb(sum(out2))+', march '+mb(sum(march))+'.',...guests()].join('\n')
}
// Lines of other parts of the game that were spoken here, with the lengths
// that part of the game reads. The election has voices of its own. In the
// districts most people borrow one, so they are counted together.
function guests(){
  const voices=readCast(),lengthOf=s=>{const file=new URL(s.folder+'index.json',root);return existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{}}
  const parts=readGuests().map(s=>{
    const folder=s.folder.replace(/^public\/audio\/|\/$/g,''),index=lengthOf(s),lines=[...new Map(s.lines.map(l=>[l.label,l])).values()],done=lines.filter(l=>size(folder,l.label)),who=[...new Set(done.map(l=>l.who))]
    return {...s,lines,done,who,women:who.filter(k=>voices[k]?.female).length,time:sum(done,l=>index[l.label]||0),bytes:sum(done,l=>size(folder,l.label))}
  }).filter(s=>s.done.length)
  const out=parts.filter(s=>!s.borrowed).flatMap(s=>['','The '+s.id+' brings '+s.lines.length+' lines of its own (`art/voices/lines/'+s.file+'`). '+(s.done.length<s.lines.length?s.done.length+' of them are':'All are')+' spoken, by '+s.who.length+' more voices, '+s.women+' women and '+(s.who.length-s.women)+' men: '+clock(s.time)+' in `'+s.folder+'`, '+mb(s.bytes)+'.'])
  const city=parts.filter(s=>s.borrowed),all=new Set(city.flatMap(s=>s.who)),fresh=[...all].filter(k=>k.startsWith('city-')).length,total=(k)=>sum(city,s=>s[k])
  if(city.length)out.push('','| In the city | Lines | Spoken | Voices | Sound | Size |','| --- | --- | --- | --- | --- | --- |',
    ...city.map(s=>'| '+['`'+s.id+'`',s.lines.length,s.done.length,s.who.length,clock(s.time),mb(s.bytes)].join(' | ')+' |'),
    '| together | '+sum(city,s=>s.lines.length)+' | '+sum(city,s=>s.done.length)+' | '+all.size+' | '+clock(total('time'))+' | '+mb(total('bytes'))+' |','',
    (all.size-fresh)+' of these voices are borrowed from the hall, the stalls and the election, '+fresh+' were made for the districts.')
  return out
}
function doubts(){
  const list=Object.entries(review).filter(([,b])=>b.weak.length||b.gone?.length||b.err>.34),n=Object.keys(review).length
  const mean=k=>(sum(Object.values(review),b=>b[k])/Math.max(1,n)).toFixed(2)
  const why=b=>[...new Set([...b.weak,...(b.gone||[])])].join(', ')||'the line as a whole'
  return ['## Lines Whisper could not confirm','',
    n+' lines were cut back out of the finished files and transcribed. '+(n-list.length)+' passed. The mean difference between script and transcript, by sound, is '+mean('err')+' (0 is the same, 1 is nothing in common). For these '+list.length+' the ears doubt a word. Some are Whisper’s own trouble with everyday spellings, some may be slurred. A listener should start here.','',
    '| Line | Script | In doubt | Whisper wrote |','| --- | --- | --- | --- |',
    ...list.map(([id,b])=>'| `'+id+'` | '+cell(b.bn)+' | '+cell(why(b))+' | '+cell(b.heard)+' |')].join('\n')
}
export function filled(text){
  for(const [name,make] of [['numbers',numbers],['doubts',doubts]]){
    const from='<!-- '+name+', written by scripts/voices/report.mjs -->',to='<!-- end of '+name+' -->',a=text.indexOf(from),b=text.indexOf(to)
    if(a<0||b<a)throw Error('The page has no place for the '+name)
    text=text.slice(0,a+from.length)+'\n'+make()+'\n'+text.slice(b)
  }
  return text
}
const old=readFileSync(page,'utf8'),text=filled(old)
if(process.argv.includes('--check')){console.log(old===text?'voices.md is up to date':'voices.md is out of date');process.exitCode=old===text?0:1}
else{writeFileSync(page,text);console.log('wrote the lists of voices.md')}
