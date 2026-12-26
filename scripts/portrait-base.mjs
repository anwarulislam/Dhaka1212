// Hand the current sculpts to Blender: head and hand templates in millimetres.
import {anatomy} from '../src/human-anatomy.js'
import {mkdirSync,writeFileSync} from 'node:fs'
export function exportBase(dir='tmp/portrait/build'){
  mkdirSync(dir,{recursive:true})
  for(const i of [0,1,2,6]){
    const {vertices:v,triangles:t}=anatomy(i),head=new Uint32Array([v.length/4,t.length])
    const bytes=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength)
    writeFileSync(dir+'/template'+i+'.bin',Buffer.concat([bytes(head),bytes(Int16Array.from(v)),bytes(Uint16Array.from(t))]))
  }
}
if(process.argv[1]?.endsWith('portrait-base.mjs'))exportBase()
