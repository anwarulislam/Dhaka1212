// Reads the plain text scripts in art/voices/scripts. One file is one
// programme or one set of short lines. Everything else in this folder starts
// from here, so a word is only ever changed in one place.
//   node scripts/voices/script.mjs          counts and complaints
//   node scripts/voices/script.mjs --json   for the Python side
import {existsSync,readFileSync,readdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'

export const art=new URL('../../art/voices/',import.meta.url)
export const acts=['debate','lecture','rehearsal','forum','film','poetry','drama','changeover','welcome','night']
export const places=['lectern','stand','left','right','panel1','panel2','panel3','panel4','floor']
export const reactions=['applause','laugh','murmur','hands']
export const longest=92                               // characters that still fit two rows of captions
export const readCast=()=>JSON.parse(readFileSync(new URL('cast.json',art),'utf8'))

const fields=text=>Object.fromEntries(text.map(t=>t.split('=')).map(([k,v])=>[k,Number.isNaN(Number(v))?v:Number(v)]))

// A block is: label and speaker, the Bangla, an optional `say:` respelling
// for the voice only, the English, and what the audience does after it.
function readLine(block,id,act){
  const [head,bn,...rest]=block.split('\n').map(l=>l.trim()).filter(Boolean),[label,who,...options]=head.split(/\s+/)
  const line={id:act?`${id}-${label}-${who}`:`${id}-${label}`,label,who,bn,en:'',...fields(options)}
  for(const text of rest){
    if(text.startsWith('say:'))line.say=text.slice(4).trim()
    else if(text.startsWith('* ')){
      const [what,after,length]=text.slice(2).split(/\s+/)
      ;(line.crowd??=[]).push({what,after:Number(after),length:Number(length)})
    }else line.en=line.en?line.en+' '+text:text
  }
  return line
}
export function parse(text,file=''){
  const [head,...blocks]=text.trim().split(/\n\s*\n/),[title,...rest]=head.split('\n')
  const script={id:title.replace(/^#\s*/,'').trim(),file}
  for(const row of rest){
    const [,key,value]=/^(\S+)\s+(.*)$/.exec(row.trim())||[]
    if(key)script[key]=value.trim()
  }
  script.act=acts.includes(script.kind)
  if(script.people)script.people=Object.fromEntries(script.people.split(',').map(p=>p.trim().split(/\s+/)))
  script.lines=blocks.map(b=>readLine(b,script.id,script.act))
  return script
}
export function readScripts(folder=new URL('scripts/',art)){
  return readdirSync(folder).filter(f=>f.endsWith('.txt')).sort().map(f=>parse(readFileSync(new URL(f,folder),'utf8'),f))
}
// The ears lose the thread after half a minute, and the voice after two long
// sentences. Whatever is longer is spoken in pieces, which build.mjs joins.
const breath=110
function pieces(l){
  if((l.say||l.bn).length<=breath)return [l]
  const cut=t=>t.split(/(?<=[।?!])\s+/),bn=cut(l.bn),out=[]
  for(const [i,t] of cut(l.say||l.bn).entries()){
    const p=out.at(-1)
    if(p&&(p.say+' '+t).length<=breath){p.say+=' '+t;p.bn+=' '+bn[i]}else out.push({say:t,bn:bn[i]})
  }
  return out.map((p,i)=>({...l,bn:p.bn,say:l.say&&p.say,piece:'-p'+(i+1)}))
}
// Lines that belong to another part of the game and are only spoken here, one
// list per file in lines/. A person there names a voice of cast.json, or has
// one of their own as <file>-<person>. The sound goes where the file says.
// `label` is the name in the game, all pieces of a long line share it.
export function readGuests(folder=new URL('lines/',art)){
  return !existsSync(folder)?[]:readdirSync(folder).filter(f=>f.endsWith('.json')).sort().map(f=>{
    const {sound,lines,cast}=JSON.parse(readFileSync(new URL(f,folder),'utf8')),id=f.slice(0,-5),voice=new Map(cast.map(c=>[c.id,c.voice||id+'-'+c.id]))
    return {id,file:f,kind:'guest',borrowed:cast.some(c=>c.voice),folder:sound.replace(/<id>.*/,''),
      lines:lines.flatMap(pieces).map(l=>({id:id+'-'+l.id+(l.piece||''),label:l.id,who:voice.get(l.who),bn:l.bn,en:l.en,...l.say&&{say:l.say},...l.call&&{mood:'call'},...l.pace&&{pace:l.pace}}))}
  })
}

// Everything a reader would trip over, before anybody speaks a word.
export function complaints(scripts,cast){
  const out=[],ids=new Set()
  const say=(where,what)=>out.push(where+': '+what)
  for(const s of scripts){
    if(ids.has(s.id))say(s.id,'the id is used twice')
    ids.add(s.id)
    if(s.act)for(const key of ['bn','en','note-bn','note-en','people'])if(!s[key])say(s.id,'no '+key)
    for(const [who,place] of Object.entries(s.people||{})){
      if(!places.includes(place))say(s.id,who+' stands at '+place)
      if(!s.lines.some(l=>l.who===who))say(s.id,who+' never speaks')
    }
    for(const l of s.lines){
      if(ids.has(l.id))say(l.id,'the id is used twice')
      ids.add(l.id)
      if(!cast[l.who]&&!(l.who==='crowd'&&s.kind==='march'))say(l.id,'nobody is called '+l.who)
      if(s.act&&!s.people[l.who])say(l.id,l.who+' has no place')
      if(!l.bn||!l.en)say(l.id,'one language is missing')
      if([...l.bn].length>longest)say(l.id,[...l.bn].length+' characters')
      if(l.en.length>118)say(l.id,l.en.length+' English characters')
      if(/[A-Za-z0-9]/.test(l.bn))say(l.id,'Latin letters or digits in the Bangla')
      if(/[\u0980-\u09ff]/.test(l.en))say(l.id,'Bangla letters in the English')
      if(/['"]|\.\.\.|--/.test(l.bn+l.en))say(l.id,'typewriter punctuation')
      if(!/[।?!…]$/.test(l.bn)&&l.mood!=='recite'&&!l.open)say(l.id,'the Bangla does not end')
      for(const c of l.crowd||[])if(!reactions.includes(c.what)||!(c.length>0))say(l.id,'the crowd cannot '+c.what)
    }
  }
  return out
}
export const wordsOf=text=>text.split(/[\s,।?!…‘’“”]+/).filter(Boolean).length

if(process.argv[1]===fileURLToPath(import.meta.url)){
  const scripts=readScripts()
  if(process.argv.includes('--json'))process.stdout.write(JSON.stringify([...scripts,...readGuests()]))
  else{
    const cast=existsSync(new URL('cast.json',art))?readCast():{}
    for(const s of scripts){
      const words=s.lines.reduce((n,l)=>n+wordsOf(l.bn),0)
      console.log(s.id.padEnd(18),String(s.lines.length).padStart(3)+' lines',String(words).padStart(4)+' words',(s.kind||'').padEnd(10),s.bn||'')
    }
    const wrong=complaints(scripts,cast)
    console.log(wrong.length?'\n'+wrong.join('\n'):'\nNothing to complain about.')
  }
}
