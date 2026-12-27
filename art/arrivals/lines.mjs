// Hands the spoken lines of the arrivals canopy to whoever records voices, and
// takes the recordings back. The words live in src/arrivals-lines.js, change
// them there. The announcement of a landing carries a time and a city, is put
// together while the game runs, and stays a caption.
//   node art/arrivals/lines.mjs          write art/voices/lines/arrivals.json
//   node art/arrivals/lines.mjs --check  only say what would be written
//   node art/arrivals/lines.mjs --index  read the lengths of the recorded files
// A recording goes to public/audio/arrivals/<id>.mp3.
import {existsSync,readdirSync,writeFileSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import {allLines} from '../../src/arrivals-lines.js'

const root=new URL('../../',import.meta.url),audio=new URL('public/audio/arrivals/',root)
// Who says it. Everybody is invented, and everybody speaks quietly: these are
// things one overhears while standing next to a family.
const people=[
  ['amma','মা','Mother','female',56,'Close to tears and happy',['mother-see','mother-hold','wait-2','eid-1','bye-mother']],
  ['baba','বাবা','Father','male',61,'Few words, holds himself together',['mother-father','mother-go','wait-1','fog-3','bye-father']],
  ['son','ছেলে','Son','male',27,'Back after three years on a building site',['mother-son','hajj-1','bye-son']],
  ['young-mother','মা','Mother','female',29,'Speaks to a girl of four',['child-see','child-shy','child-wife']],
  ['abbu','বাবা','Father','male',34,'Careful, he does not want to frighten her',['child-father','child-up']],
  ['wife','স্ত্রী','Wife','female',26,'Has waited behind the rail for two hours',['couple-see','couple-ask','couple-go','bye-wife']],
  ['husband','স্বামী','Husband','male',31,'Tired and glad',['couple-answer']],
  ['friend','বন্ধু','Friend','male',24,'Loud for a moment',['friends-see','friends-photo','friends-go']],
  ['naim','নাঈম','Naim','male',25,'Did not expect all of them',['friends-hug']],
  ['daughter','মেয়ে','Daughter','female',38,'Takes care of everybody',['elder-see','elder-hand','wait-3','fog-2']],
  ['grandson','নাতি','Grandson','male',17,'Shy',['elder-boy']],
  ['nana','নানা','Grandfather','male',73,'Slow, warm',['elder-nana']],
  ['helper','সহকারী','Helper','male',35,'Pushes the wheelchair',['elder-helper']],
  ['driver','ড্রাইভার','Driver','male',42,'Polite with guests',['board-see','board-answer','night-1']],
  ['passenger','যাত্রী','Passenger','male',45,'A business traveller',['board-ask','guest-see','guest-thanks']],
  ['worker','যাত্রী','Passenger','male',36,'With more luggage than he can push',['help-ask','help-thanks']],
  ['uncle','চাচা','Uncle','male',55,'Knows everything better',['wait-4','fog-1','eid-2']],
  ['marshal','মার্শাল','Marshal','male',40,'Hoarse, not unfriendly',['marshal-1','marshal-2','marshal-3']],
  ['cng','সিএনজি চালক','CNG driver','male',47,'Dry',['cng-1','cng-2','cng-3']],
  ['porter','ট্রলি কর্মী','Trolley boy','male',19,'In passing',['porter-1']],
  ['taxi','ট্যাক্সি কাউন্টার','Taxi counter','male',33,'Routine',['taxi-1','taxi-2']],
  ['guard','নিরাপত্তাকর্মী','Guard','male',38,'Firm and correct',['bye-guard']],
  ['clerk','তথ্যকেন্দ্র','Information','female',28,'Patient',['info-hello','info-thanks']],
  ['tea','চায়ের দোকান','Tea kiosk','male',50,'Hands over a hot cup',['tea-serve']]
]
const say=new Map(people.flatMap(([id,,,,,,list])=>list.map(l=>['arr-'+l,id])))
export function sheet(){
  const lines=allLines().map(({id,bn,en})=>({id,who:say.get(id),bn,en})),lost=lines.filter(l=>!l.who).map(l=>l.id)
  if(lost.length)throw Error('Nobody says '+lost.join(', '))
  return {
    about:'Families, drivers and staff at the arrivals canopies of Shahjalal airport. Everybody here is invented. One line at a time, quiet and close, never as in an advertisement. Made by art/arrivals/lines.mjs from src/arrivals-lines.js.',
    sound:'public/audio/arrivals/<id>.mp3',
    cast:people.map(([id,bn,en,gender,age,note])=>({id,bn,en,gender,age,note})),lines
  }
}
if(process.argv[1]&&import.meta.url===new URL('file://'+process.argv[1]).href){
  if(process.argv.includes('--index')){
    const known=new Set(allLines().map(l=>l.id)),found={}
    for(const name of existsSync(audio)?readdirSync(audio).filter(n=>n.endsWith('.mp3')).sort():[]){
      const id=name.slice(0,-4)
      if(!known.has(id)){console.log('No line has the name '+id);continue}
      const t=+spawnSync('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',new URL(name,audio).pathname],{encoding:'utf8'}).stdout
      if(t>0)found[id]=+t.toFixed(2)
    }
    writeFileSync(new URL('src/arrivals-voices.js',root),`// How long the recordings in public/audio/arrivals are, by the id of the line.
// Written by art/arrivals/lines.mjs --index. Whatever is not listed here is
// shown as a caption only.
export const seconds=${JSON.stringify(found,null,2).replaceAll('"',"'")}
`)
    console.log(Object.keys(found).length+' recordings of '+known.size+' lines')
  }else{
    const s=sheet()
    if(!process.argv.includes('--check'))writeFileSync(new URL('art/voices/lines/arrivals.json',root),JSON.stringify(s,null,1)+'\n')
    console.log(s.lines.length+' lines, '+s.cast.length+' people')
  }
}
