// Copies the numbers of src/du-plan.js to plan.json, so that Blender and the
// game read one drawing and nothing is typed twice.
// node art/du/plan.mjs
import {writeFileSync} from 'node:fs'
import {hall,seating,seats,stage,mics,soundDesk,fans,speakers,boards,rowZ} from '../../src/du-plan.js'
const plan={hall,seating:{...seating,z:Array.from({length:seating.rows},(_,i)=>rowZ(i))},
  seats:seats.map(s=>[s.id,s.x,s.z]),stage,mics,soundDesk,fans,speakers,
  board:boards.find(b=>b.id==='foyer')}
writeFileSync(new URL('plan.json',import.meta.url),JSON.stringify(plan,null,1).replace(/\n\s+(-?[\d.]+,?|"r\d+-\d+",?)(?=\n)/g,' $1').replace(/\n\s+\]/g,' ]')+'\n')
console.log('plan.json',plan.seats.length+' seats')
