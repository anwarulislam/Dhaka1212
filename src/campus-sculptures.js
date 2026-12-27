// The three public sculptures in the middle of the campus: Raju at TSC,
// Aparajeyo Bangla and the birds of Doyel Chattar. All three are simplified
// models of our own (art/sculptures), made by looking at published
// photographs. The rights in the works stay with their sculptors, so they are
// named wherever the game speaks about them, and nothing here claims to be exact.
//
// The plain shape is always there. The finished one is fetched when somebody
// comes near and takes its place; if that fails, the plain one simply stays.
import * as T from 'three'
import {shells} from './campus-sculptures-shell.js'
import {footMesh,foots} from './campus-sculptures-plinth.js'
import {tones} from './campus-sculptures-stone.js'

// Origin: the middle of the plinth's top, front towards +z. size: width, height
// and depth in metres; radius: what the group needs on top of its plinth.
export const sculptures={
  raju:{
    file:'dhaka/du/raju.glb',size:[4.44,3.18,4.33],radius:2.3,triangles:45000,
    bn:'সন্ত্রাসবিরোধী রাজু স্মারক ভাস্কর্য',en:'Anti-Terrorism Raju Memorial Sculpture',
    by:{bn:'শ্যামল চৌধুরী, সহযোগী গোপাল পাল',en:'Shyamal Chowdhury, with Gopal Pal'},year:1997
  },
  aparajeyo:{
    file:'dhaka/du/aparajeyo.glb',size:[6.1,4.12,6.1],radius:3.12,triangles:45000,
    bn:'অপরাজেয় বাংলা',en:'Aparajeyo Bangla',
    by:{bn:'সৈয়দ আব্দুল্লাহ খালিদ',en:'Syed Abdullah Khalid'},year:1979
  },
  doyel:{
    file:'dhaka/du/doyel.glb',size:[11.36,3.66,8.28],radius:3.1,triangles:45000,
    bn:'দোয়েল চত্বরের দুই দোয়েল',en:'The two magpie-robins of Doyel Chattar',
    // One source only, and no year in any of them.
    by:{bn:'আজিজুল জলিল পাশা',en:'Azizul Jalil Pasha'},year:null
  }
}

// ---- the plain shape --------------------------------------------------------
const plans=new Map(),color=new T.Color()
function tinted(hex,r,g,b){color.set(hex);return color.setRGB(color.r*r,color.g*g,color.b*b).getHex()}
// The points in the sculpture's own metres, and [[i,j,k,colour],…] between them
function plan(name){
  if(plans.has(name))return plans.get(name)
  const bytes=Uint8Array.from(atob(shells[name]||''),c=>c.charCodeAt(0)),points=[],faces=[]
  if(bytes.length>4){
    const d=new DataView(bytes.buffer),[r,g,b]=tones[name],n=d.getUint16(0,true),count=d.getUint16(2,true),from=4+n*6
    for(let i=0;i<n;i++)points.push([0,2,4].map(k=>d.getInt16(4+i*6+k,true)/1000))
    for(let i=0,q=from;i<count;i++,q+=9)faces.push([d.getUint16(q,true),d.getUint16(q+2,true),d.getUint16(q+4,true),tinted(bytes[q+6]<<16|bytes[q+7]<<8|bytes[q+8],r,g,b)])
  }
  const made={points,faces};plans.set(name,made)
  return made
}
// [[a,b,c,colour],…]
export function plainShape(name){
  const made=plan(name),{points,faces}=made
  return made.list??=faces.map(([i,j,k,col])=>[points[i],points[j],points[k],col])
}
// For the far version of a site: goes into the site's one coloured mesh. The
// plain foot under it is drawFoot in campus-sculptures-plinth.js.
export function drawSculpture(b,name,{u=0,v=0,y=0,yaw=0}={}){
  b.with(u,y,v,yaw,()=>{for(const [p,q,r,col] of plainShape(name))b.tri(p,q,r,color.set(col).multiplyScalar(lift).getHex())})
}
// The site's own triangles get sun but no light from the sky, so they are
// painted lighter than the stone is.
const lift=2.1
let matt
function plainMesh(name){
  const {points,faces}=plan(name),p=[],n=[],c=[],g=new T.BufferGeometry()
  // Rounded by the slope around each point. Cement also blends its colour from
  // point to point; the paint of the birds keeps its edge.
  const slope=points.map(()=>new T.Vector3()),tint=points.map(()=>[0,0,0,0]),[a,b,e]=[0,0,0].map(()=>new T.Vector3())
  for(const [i,j,k,col] of faces){
    a.fromArray(points[i]);b.fromArray(points[j]).sub(a);e.fromArray(points[k]).sub(a);b.cross(e);color.set(col)
    for(const q of [i,j,k]){slope[q].add(b);const t=tint[q];t[0]+=color.r;t[1]+=color.g;t[2]+=color.b;t[3]++}
  }
  for(const v of slope)v.normalize()
  for(const f of faces){
    color.set(f[3])
    for(const q of f.slice(0,3)){
      const t=tint[q]
      p.push(...points[q]);n.push(slope[q].x,slope[q].y,slope[q].z)
      if(name==='doyel')c.push(color.r,color.g,color.b)
      else c.push(t[0]/t[3],t[1]/t[3],t[2]/t[3])
    }
  }
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3))
  matt??=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.93,metalness:0})
  const m=new T.Mesh(g,matt);m.castShadow=m.receiveShadow=true;m.name=name+' plain'
  return m
}

// ---- the finished one -------------------------------------------------------
const reach={Performance:42,High:64,Ultra:84}             // metres from its plinth
// Call it in a site's prepare(chunk,ready), after anything else that sets
// chunk.focus (the TSC hall does). u, v, y and yaw as in the site's build().
// Collision stays in build(): this draws, and nothing more.
export function placeSculpture(chunk,name,{u=0,v=0,y=0,yaw=0,ready}={},load=n=>import('./campus-sculptures-model.js').then(m=>m.loadSculpture(n))){
  const work=sculptures[name],focus=chunk.focus,release=chunk.dispose
  if(!work)throw Error('No sculpture called '+name)
  const visit={name,plain:plainMesh(name),foot:foots[name]?footMesh(name):null,model:null,busy:false,closed:false,near:false,tries:0,quality:null}
  const set=o=>{o.position.set(u,y,v);o.rotation.y=yaw}
  set(visit.plain);chunk.node.add(visit.plain)
  // y is the top of the plinth, the foot counts from the ground of the site
  if(visit.foot){visit.foot.root.position.set(u,y-foots[name].top,v);visit.foot.root.rotation.y=yaw;chunk.node.add(visit.foot.root)}
  async function bring(){
    visit.busy=true
    let model
    try{
      model=await load(name)
      // It hangs in the scene only when its shader is there, so nothing blinks.
      await ready?.(model.root)
      if(visit.closed||!visit.near)return model.dispose()
      set(model.root);model.quality?.(visit.quality);model.root.castShadow=visit.plain.castShadow
      visit.model=model;chunk.node.add(model.root);visit.plain.visible=false
    }catch(error){
      visit.tries++
      model?.dispose()
      console.warn('Sculpture '+name+' unavailable',error)
    }finally{visit.busy=false}
  }
  function drop(){
    const {model}=visit
    if(!model)return
    visit.model=null;visit.plain.visible=true;model.root.removeFromParent();model.dispose()
  }
  chunk.focus=(at,quality)=>{
    focus?.(at,quality)
    const d=Math.hypot(at[0]-u,at[1]-v)-work.radius,far=reach[quality]??reach.High
    visit.quality=quality;visit.foot?.quality(quality);visit.near=d<far+(visit.model?16:0)
    if(!visit.near)return drop()
    visit.model?.quality?.(quality)
    if(!visit.model&&!visit.busy&&visit.tries<3)bring()
  }
  chunk.dispose=()=>{
    visit.closed=true;drop()
    visit.plain.removeFromParent();visit.plain.geometry.dispose();visit.foot?.dispose()
    release?.()
  }
  ;(chunk.sculptures??={})[name]=visit
  return visit
}
