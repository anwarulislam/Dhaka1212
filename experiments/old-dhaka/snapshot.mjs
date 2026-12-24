// Persist what actually ran. A rebuilt file with identical bytes is fine.
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {resolve,join} from 'node:path'

const dir=resolve(import.meta.dirname,'../../tmp/compare12')
export function digest(path){
  return createHash('sha256').update(readFileSync(path)).digest('hex')
}
export function inputs(){
  return {
    street:digest(join(dir,'assets/street.glb')),
    tea:digest(join(dir,'assets/tea.glb')),
    metadata:digest(join(dir,'assets/metadata.json')),
    route:digest(join(import.meta.dirname,'Unreal/Content/CompareData/route.json'))
  }
}
export function matchesBrowserRun(expected){
  try{
    const saved=JSON.parse(readFileSync(join(dir,'static-web.json'),'utf8'))
    return Object.entries(expected).every(([k,v])=>saved.inputs?.[k]===v)
      && saved.csv===digest(join(dir,'static-web.csv'))
      && ['street','pan','interior','counter'].every(k=>
        saved.images?.[k]===digest(join(dir,'static-web-'+k+'.jpg')))
  }catch{return false}
}
