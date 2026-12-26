// The art branch adds the generated manifest and its assets together.
// Source paths, rather than the build directory, define what must ship.
import {existsSync} from 'node:fs'
import {readFile} from 'node:fs/promises'

const manifest=new URL('../src/portrait-packs.js',import.meta.url)
const directory=new URL('../public/art/portraits/',import.meta.url)
const names=existsSync(manifest)||existsSync(directory)?(await import(manifest)).portraitPacks:[]
export const portraitFiles=names.map(name=>'art/portraits/'+name+'.bin')

export async function checkPortraits(request,game){
  for(const path of portraitFiles){
    const response=await request.get(new URL(path,game).href)
    try{
      if(!response.ok())throw Error('Missing portrait '+path+' (HTTP '+response.status()+')')
      // A missing file can return the SPA fallback with a successful status.
      const expected=await readFile(new URL('../public/'+path,import.meta.url))
      if(!(await response.body()).equals(expected))throw Error('Unexpected content for '+path)
    }finally{await response.dispose()}
  }
}
