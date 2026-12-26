import {assetUrl} from './assets.js'
import {portraitPacks} from './portrait-packs.js'

// Sculpted people from Blender. Nothing waits for them: the generated cast
// stands in until a pack arrives, and stays for good if one never does.
// See docs/portraits.md for the format and the build.
const packs=new Map(),waiting=new Map(),sent=new Set(),shipped=new Set(portraitPacks)
let version=0,running=null,awake=false
export const portraitVersion=()=>version
export const portraitPack=name=>packs.get(name)
// Everything a person needs, or nothing until the last piece has settled, so
// nobody is rebuilt twice. A piece that does not ship or failed counts as null.
export function portraitSet(names){
  const set={}
  let any=false
  for(const name of names){
    if(shipped.has(name)&&!packs.has(name))return null
    const [kind]=name.split('-'),parts=packs.get(name)
    set[kind]=parts?[...set[kind]??[],...parts]:set[kind]??null
    any||=!!parts
  }
  return any?set:null
}

// Files that ship but have not settled yet, one way or the other.
export const portraitPending=names=>typeof document!=='undefined'&&names.some(name=>shipped.has(name)&&!packs.has(name))

const un=v=>(v>>>1)^-(v&1)
function decode(buffer){
  const bytes=new Uint8Array(buffer),size=new DataView(buffer).getUint32(0,true)
  const list=JSON.parse(new TextDecoder().decode(bytes.subarray(4,4+size)))
  let at=4+size
  const wide=(n,c,scale,low)=>{
    const out=new Float32Array(n*c)
    for(let k=0;k<c;k++){
      let v=0
      for(let i=0;i<n;i++){
        v=v+un(bytes[at+i]|bytes[at+n+i]<<8)&65535
        out[i*c+k]=v*scale[k]+low[k]
      }
      at+=2*n
    }
    return out
  }
  const narrow=(n,c)=>{
    const out=new Uint8Array(n*c)
    for(let k=0;k<c;k++){
      let v=0
      for(let i=0;i<n;i++)out[i*c+k]=v=v+bytes[at+i]&255
      at+=n
    }
    return out
  }
  return list.map(({n,m,lo,span,has,uv,...part})=>{
    part.count=n
    part.position=wide(n,3,span.map(s=>s/65535),lo)
    const o=narrow(n,2),normal=part.normal=new Float32Array(n*3)
    for(let i=0;i<n;i++){
      let x=(o[i*2]<<24>>24)/127,y=(o[i*2+1]<<24>>24)/127
      const z=1-Math.abs(x)-Math.abs(y)
      if(z<0){const q=x;x=(1-Math.abs(y))*(x<0?-1:1);y=(1-Math.abs(q))*(y<0?-1:1)}
      const l=Math.hypot(x,y,z)||1
      normal[i*3]=x/l;normal[i*3+1]=y/l;normal[i*3+2]=z/l
    }
    for(const name of has){
      if(name==='rgb')part.rgb=narrow(n,3)
      else if(name==='uv')part.uv=wide(n,2,[uv[2]/65535,uv[3]/65535],uv)
      else if(name==='seam'){
        const v=wide(n,1,[1],[0])
        // A signed distance from the lip seam, stored in hundredths of a millimetre.
        for(let i=0;i<n;i++)v[i]=(v[i]<<16>>16)/100
        part.seam=v
      }else part[name]=narrow(n,1)
    }
    const index=part.index=new Uint16Array(m)
    for(let i=0,top=0;i<m;i++){
      const back=bytes[at+i]|bytes[at+m+i]<<8
      index[i]=top-back
      if(!back)top++
    }
    at+=2*m
    return part
  })
}
async function inflate(data){
  // Some hosts unpack gzip on the way. Look at the bytes instead of trusting headers.
  const head=new Uint8Array(data,0,2)
  if(head[0]!==31||head[1]!==139)return data
  return new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
}
export async function installPortrait(name,data){
  const parts=decode(await inflate(data))
  packs.set(name,parts);version++
  return parts
}

async function load(name){
  try{
    const res=await fetch(assetUrl('art/portraits/'+name+'.bin'),{priority:'low'})
    if(!res.ok)throw Error('HTTP '+res.status)
    await installPortrait(name,await res.arrayBuffer())
  }catch(e){
    // A missing last piece still settles this outfit. Let visible
    // actors pick up any pieces that succeeded on the next tick.
    packs.set(name,null)
    version++
    console.info('Keeping the generated look for '+name+'. '+e.message)
  }
}

export function portraitPieces(face,form,hero=false){
  const names=['face-'+face,'limb','wear-'+['man','woman','large'][form]]
  if(hero&&face!==1)names.push(face===0?'wear-rafi':'wear-babu')
  return names
}

// During world construction the selected player's small set can load
// alongside the map. Never hold up play for a slow or missing file.
const pending=new Set()
const canLoad=name=>shipped.has(name)&&!packs.has(name)&&!sent.has(name)&&
  typeof fetch==='function'&&typeof document!=='undefined'&&typeof DecompressionStream==='function'
export function preparePlayer(id){
  if(![0,1,2].includes(id))return
  for(const name of portraitPieces(id,id,true)){
    if(!canLoad(name))continue
    waiting.delete(name);sent.add(name)
    const task=load(name)
    pending.add(task)
    task.finally(()=>pending.delete(task))
  }
}

const quiet=timeout=>new Promise(done=>typeof requestIdleCallback==='function'?requestIdleCallback(done,{timeout}):setTimeout(done,60))
async function drain(){
  while(waiting.size){
    // Whoever is being looked at goes first.
    const [name,urgency]=[...waiting].reduce((a,b)=>b[1]>a[1]?b:a)
    waiting.delete(name);sent.add(name)
    await quiet(urgency?150:1200)
    await load(name)
  }
  running=null
}
// The rest of the cast waits until the first frames have been drawn.
export function wantPortrait(name,urgency=0){
  if(!canLoad(name))return
  waiting.set(name,Math.max(urgency,waiting.get(name)??0))
  if(awake)running??=drain()
}
export function wakePortraits(){
  if(awake)return
  awake=true
  if(waiting.size)running??=drain()
}
export async function portraitsReady(){
  wakePortraits()
  while(running||pending.size)await Promise.all([running,...pending])
  return version
}
