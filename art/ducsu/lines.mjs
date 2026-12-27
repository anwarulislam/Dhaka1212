// Writes every spoken line of the fictional election, and the people who say
// them, to art/voices/lines/election.json for whoever records the voices.
// The words themselves live in src/election-lines.js. Change them there.
//   node art/ducsu/lines.mjs          write the file
//   node art/ducsu/lines.mjs --check  say whether it is up to date
//   node art/ducsu/lines.mjs --index  read the lengths of recorded files
// A recording goes to public/audio/election/<id>.mp3. After --index the game
// plays it in place of a silent caption, see createElection in src/election.js.
import {existsSync,mkdirSync,readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import {cast} from '../../src/election-cast.js'
import {everyLine} from '../../src/election-lines.js'

const root=new URL('../../',import.meta.url),file=new URL('art/voices/lines/election.json',root),audio=new URL('public/audio/election/',root)
export function document(){
  const lines=everyLine().map(({id,who,bn,en,mood})=>({id,who,bn,en,mood})),used=new Set(lines.map(l=>l.who))
  return {
    about:'The fictional campus election at DUCSU Bhaban and Modhur Canteen. Everybody here is invented. Two or three lines at a time, spoken as in the street or over a small loudspeaker, never as in an advertisement. Made by art/ducsu/lines.mjs from src/election-lines.js.',
    sound:'public/audio/election/<id>.mp3',
    cast:Object.entries(cast).filter(([id])=>used.has(id)).map(([id,c])=>({id,bn:c.bn,en:c.en,gender:c.female?'female':'male',age:c.age,note:c.note})),
    lines
  }
}
export const text=()=>JSON.stringify(document(),null,1)+'\n'
if(process.argv[1]&&import.meta.url.endsWith(process.argv[1].split('/').pop())&&process.argv[1].includes('ducsu')){
  if(process.argv.includes('--check')){
    const same=existsSync(file)&&readFileSync(file,'utf8')===text()
    console.log(same?'election.json is up to date':'election.json is out of date');process.exitCode=same?0:1
  }else if(process.argv.includes('--index')){
    const known=new Set(everyLine().map(l=>l.id)),index={}
    for(const name of readdirSync(audio).filter(n=>n.endsWith('.mp3')).sort()){
      const id=name.slice(0,-4)
      if(!known.has(id)){console.log('No line has the name '+id);continue}
      const t=+spawnSync('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',new URL(name,audio).pathname],{encoding:'utf8'}).stdout
      if(t>0)index[id]=+t.toFixed(2)
    }
    writeFileSync(new URL('index.json',audio),JSON.stringify(index)+'\n');console.log(Object.keys(index).length+' recordings of '+known.size+' lines')
  }else{
    mkdirSync(new URL('./',file),{recursive:true});writeFileSync(file,text())
    const d=document();console.log(d.lines.length+' lines, '+d.cast.length+' people')
  }
}
