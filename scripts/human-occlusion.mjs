// Rebuild the baked contact shadows after changing character geometry.
// Run with node scripts/human-occlusion.mjs and Blender on PATH.
import {createWalker} from '../src/streetlife-people.js'
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
const folder='tmp/people-bake'
mkdirSync(folder,{recursive:true})
const bytes=data=>Buffer.from(data.buffer,data.byteOffset,data.byteLength)
for(let i=0;i<14;i++){
  const geo=createWalker(i).children[0].geometry
  const {position,normal,surface}=geo.attributes
  const data=[new Uint32Array([position.count,geo.index.count]),position.array,normal.array,surface.array,new Uint32Array(geo.index.array)]
  writeFileSync(folder+'/'+i+'.bin',Buffer.concat(data.map(bytes)))
}
execFileSync('blender',['-b','--factory-startup','--python-exit-code','1','--python','scripts/human-occlusion.py'],{stdio:'inherit'})
const shadows=Array.from({length:14},(_,i)=>readFileSync(folder+'/'+i+'.ao').toString('base64'))
writeFileSync('src/human-occlusion.js','// Generated with scripts/human-occlusion.mjs and Blender. One contact shadow per vertex.\nexport const shadows=[\n'+shadows.map(x=>'  '+JSON.stringify(x)).join(',\n')+'\n]\n')
