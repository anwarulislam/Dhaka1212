// Measure how many ordinary frontages have a new form, apart from colour, and
// whether anything new reaches into doors, pavements or banner height.
//   node scripts/city-facade-coverage.mjs [baseline folder]
import {load,sample,hosts,build,relief,moved,triangles} from './city-facade-survey.mjs'
const base=await load(process.argv[2]||'tmp/architecture/baseline'),now=await load('.')
const threshold=.2,groups={},forms={},misses=[],places={}
const reach=(built,low,high,half=Infinity,parts=[built.body,built.detail,built.goods])=>{
  let z=0
  for(const {t} of triangles(built.a,...parts)){
    if(Math.min(...t.map(p=>p[1]))>=high||Math.max(...t.map(p=>p[1]))<=low)continue
    if(Math.min(...t.map(p=>p[0]))>=half||Math.max(...t.map(p=>p[0]))<=-half)continue
    z=Math.max(z,...t.map(p=>p[2]))
  }
  return z
}
const beyond={pavement:0,banner:0,upper:0},worst={upperBefore:0,upperAfter:0}
let total=0,ordinary=0,changed=0,recoloured=0
for(const {id,lot,place} of sample(now)){
  const before=build(base,lot),after=build(now,lot),{a}=after
  total++
  // Walking height, banner height and the storeys above the pavement.
  if(reach(after,.3,2.6)>reach(before,.3,2.6)+.02)beyond.pavement++
  if(reach(after,2.6,4.3)>reach(before,2.6,4.3)+.02)beyond.banner++
  const p=reach(before,4.4,99,Infinity,[before.body]),q=reach(after,4.4,99,Infinity,[after.body])
  worst.upperBefore=Math.max(worst.upperBefore,p);worst.upperAfter=Math.max(worst.upperAfter,q)
  if(q>1.52)beyond.upper++
  if(a.special)continue
  ordinary++
  const group=a.district==='central'?'central '+a.style:a.district
  const share=moved(relief(before),relief(after)),g=groups[group]??={plots:0,newForm:0,share:0}
  g.plots++;g.share+=share
  if(share>=threshold){g.newForm++;changed++}else misses.push({id,place,group,form:a.look.form,floors:a.floors,width:+a.w.toFixed(1),share:+share.toFixed(2)})
  if(before.a.wall!==a.wall)recoloured++
  const f=forms[a.look.form]??={plots:0,share:0};f.plots++;f.share+=share
  ;(places[place]??={})[a.look.form]=(places[place][a.look.form]||0)+1
}
for(const table of [groups,forms])for(const row of Object.values(table)){row['average elevation moved']=(100*row.share/row.plots).toFixed(0)+'%';delete row.share}
for(const g of Object.values(groups))g.covered=(100*g.newForm/g.plots).toFixed(1)+'%'
console.log('Sample',total,'plots,',ordinary,'ordinary,',total-ordinary,'special buildings left alone')
console.log('New form (at least '+100*threshold+'% of the front moved by over 12 cm):',changed,'of',ordinary,'=',(100*changed/ordinary).toFixed(1)+'%')
console.log('Wall colour changed, counted separately:',(100*recoloured/ordinary).toFixed(1)+'%')
console.table(groups);console.table(forms)
console.log('Misses',misses.length);console.table(misses.slice(0,12))
console.log('Plots reaching further than before. Walking height',beyond.pavement,' banner height',beyond.banner,' more than 1.52 m out above shops',beyond.upper)
console.log('Furthest projection above shops, before',worst.upperBefore.toFixed(2),'m, after',worst.upperAfter.toFixed(2),'m')
let doors=0,blocked=[]
for(const {store,lot} of hosts(now)){
  doors++
  const before=build(base,lot),after=build(now,lot)
  for(const [low,high] of [[.2,2.6],[2.6,4.3]]){
    const p=reach(before,low,high,2.4),q=reach(after,low,high,2.4)
    if(q>p+.02)blocked.push([store.id,low,p.toFixed(2),q.toFixed(2)])
  }
}
console.log('Playable shops checked',doors,' openings with anything new in front',blocked.length,blocked.slice(0,5))
if(process.argv.includes('--places'))console.table(places)
if(beyond.pavement||beyond.banner||blocked.length||changed/ordinary<.8)process.exitCode=1
