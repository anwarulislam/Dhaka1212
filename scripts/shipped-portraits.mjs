// The export manifest defines what must ship. Reading only the build
// directory would miss an asset accidentally left out of that build.
import {readFile} from 'node:fs/promises'
import {portraitPacks} from '../src/portrait-packs.js'

export const portraitFiles=portraitPacks.map(name=>'art/portraits/'+name+'.bin')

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
