// Rebuild the whole cast from its generators, four Blender processes at a time.
//   node scripts/portrait-build.mjs            everything, about three minutes on eight cores
//   node scripts/portrait-build.mjs heads      only faces and hair
//   node scripts/portrait-build.mjs clothes    pack the clothes again from the last simulation
//   node scripts/portrait-build.mjs limbs      only hands and shoes
// Set BLENDER to use another executable. This overwrites edits made by hand in
// art/portraits/*.blend. To ship such an edit run scripts/portrait-export.py on
// the edited file instead.
import {spawn} from 'node:child_process'
import {homedir} from 'node:os'
import {existsSync} from 'node:fs'
import {exportBase} from './portrait-base.mjs'

const local=homedir()+'/.local/bin/blender',blender=process.env.BLENDER||(existsSync(local)?local:'blender')
const run=(script,...args)=>new Promise((done,fail)=>{
  const job=spawn(blender,['-b','--factory-startup','--python-exit-code','1','--python','scripts/portrait-'+script+'.py','--',...args])
  let log=''
  for(const s of [job.stdout,job.stderr])s.on('data',d=>{log+=d})
  job.on('error',fail)
  job.on('close',code=>{
    for(const line of new Set(log.match(/^PACK .*$/gm)))console.log(line)
    code?fail(Error(script+' '+args.join(' ')+' failed\n'+log.slice(-1800))):done()
  })
})
async function together(jobs,limit=4){
  const queue=[...jobs]
  await Promise.all(Array.from({length:limit},async()=>{while(queue.length)await queue.shift()()}))
}
const cloth=(...a)=>()=>run('cloth',...a)
const only=process.argv[2],start=Date.now()
if(only&&!['heads','clothes','limbs'].includes(only))throw Error('Unknown part '+only)
exportBase()
if(!only){
  // Shirts fall over trousers, and the orna over the kameez.
  await together(['trouser','trouser-large','salwar'].map(n=>cloth(n)))
  await together(['kameez','panjabi','panjabi-large','shirt','shirt-large','jacket','tee','resort'].map(n=>cloth(n)))
  await cloth('orna')()
}
const last=[]
if(!only||only==='clothes')last.push(...['wear-woman','wear-man','wear-large','wear-rafi,wear-babu'].map(n=>cloth('pack',n)))
if(!only||only==='heads')last.push(()=>run('people',Array.from({length:16},(_,i)=>i).join()))
if(!only||only==='limbs')last.push(()=>run('limbs'))
await together(last)
console.log('Rebuilt',only||'everything','in',Math.round((Date.now()-start)/1000)+' s')
