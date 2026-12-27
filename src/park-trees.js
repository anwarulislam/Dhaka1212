// Trees and walks of the two parks that are not part of the campus, see
// scripts/campus-parks.mjs. They use the campus trees, so both share shapes,
// colours and wind. Nothing is loaded before somebody comes near.
import {Sphere,Vector3} from 'three'
import {assetUrl} from './assets.js'
import {ahead} from './build-ahead.js'
import {createTrees} from './campus-trees.js'
import {createGround,layer} from './campus-surface.js'

const {hypot,max}=Math,load=640,come=330,leave=430
// Outline boxes in metres, known before the file is.
export const boxes=[[-263,2021,409,2911],[-2585,-952,-1723,-548]]
const gap=([a,b,c,d],x,z)=>hypot(max(a-x,0,x-c),max(b-z,0,z-d))
export function parkTrees(scene,city){
  let parks,loading,failed=0,wait=0
  function* plant(p,g){
    const trees=createTrees(scene,p.trees),ground=createGround()
    yield* trees.prepare()
    let n=0
    for(const [earth,w,flat] of p.ways){
      const ps=[];for(let i=0;i<flat.length;i+=2)ps.push([flat[i]/10,flat[i+1]/10])
      ground.strip(ps,w/10,layer.path,earth?'earth':'brick')
      if(++n%6===0)yield
    }
    yield
    const [a,b,c,d]=p.box,walks=p.ways.length?ground.mesh(new Sphere(new Vector3((a+c)/2,0,(b+d)/2),hypot(c-a,d-b)/2)):null
    yield
    // A trunk never grows where somebody already stands.
    const rings=trees.trunks((x,z)=>hypot(x-g.pos.x,z-g.pos.z)>1).map(r=>r.map(([x,y])=>({x,y})))
    p.release=city.footpaths?.register([],rings)
    if(walks){walks.name='Park walks '+p.id;scene.add(walks)}
    p.trees2=trees;p.walks=walks
  }
  function clear(p){
    p.trees2.dispose();p.release?.();p.walks?.removeFromParent();p.walks?.geometry.dispose()
    p.trees2=p.release=p.walks=null
  }
  return (dt,g)=>{
    wait-=dt
    if(wait>0)return
    wait=.25
    const {x,z}=g.pos
    if(!parks){
      if(!loading&&failed<4&&boxes.some(b=>gap(b,x,z)<load))loading=fetch(assetUrl('dhaka/overlay/parks.json')).then(r=>{if(!r.ok)throw Error('Could not load the parks');return r.json()}).then(d=>{parks=d.parks}).catch(e=>{failed++;wait=4;console.warn(e.message)}).finally(()=>{loading=null})
      return
    }
    for(const p of parks){
      const d=gap(p.box,x,z)
      if(p.trees2){if(d>leave)clear(p);else p.trees2.update(x,z,g.settings.quality)}
      else if(d<come)ahead('park '+p.id,()=>plant(p,g),d<60)
    }
  }
}
