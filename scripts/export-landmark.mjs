/**
 * Export a free-roam location as an editable metric glTF 2.0 asset.
 *
 *   node scripts/export-landmark.mjs --list
 *   node scripts/export-landmark.mjs jamuna
 *   node scripts/export-landmark.mjs kamalapur-rail tmp/station.glb --verify
 *
 * Open the GLB in Blender using File > Import > glTF 2.0. The origin belongs
 * to the site. The root object's custom properties record world placement.
 * Mesh data is linked by shape and paint so repeated windows can be edited
 * together. Make an object single-user before changing only that instance.
 * Moving parts have named parents. Sign planes retain their original text
 * and colours as custom properties. Runtime type, foliage cutouts, weather,
 * lighting, collision and people remain in the web game. This is an art
 * export, not an automatic round trip into the game's JavaScript floor plans.
 *
 * --verify requires Blender on PATH, or BLENDER=/path/to/blender.
 */
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs'
import {dirname,join,resolve} from 'node:path'
import {Color,Matrix4,PlaneGeometry,Vector3,Quaternion} from 'three'
import {readCity} from '../src/city.js'
import {sitesFor} from '../src/landmarks.js'
import {compileSite} from '../src/landmark-kit.js'
import {remoteSites} from '../src/landmark-uni.js'
import {coast} from '../src/neighborhoods.js'

const types=['plain','plaster','brick','tile','stone','wood','metal','glass','grass','darkglass','light']
export function catalog(){
  const city=readCity(JSON.parse(readFileSync(join(import.meta.dirname,'../public/dhaka/streets.json'),'utf8')))
  return [...sitesFor(city),...sitesFor(city,[...remoteSites,coast])]
}

const uint=n=>{const b=Buffer.alloc(4);b.writeUInt32LE(n);return b}
const pad=(b,fill=0)=>Buffer.concat([b,Buffer.alloc((4-b.length%4)%4,fill)])
function chunk(key,data){return Buffer.concat([uint(data.length),Buffer.from(key,'ascii'),data])}
const linear=c=>[c.r,c.g,c.b].map(x=>Math.max(0,Math.min(1,x)))

// Emit conventional linked nodes instead of GPU instancing extensions. That
// gives Blender editable transforms without duplicating any vertex buffers.
export function exportLandmark(site){
  assert.ok(site?.build,'Unknown site. Use --list to see valid IDs.')
  const doc={asset:{version:'2.0',generator:'DHAKA 1212 · landmark kit'},scene:0,
    scenes:[{nodes:[0]}],nodes:[],meshes:[],materials:[],accessors:[],bufferViews:[]}
  const buffers=[],materialKeys=new Map(),parents=new Map()
  let size=0
  const root={name:site.name,children:[],extras:{landmark:site.id,bangla:site.bn,
    worldX:site.x,worldZ:site.z,worldYaw:site.yaw,spawn:site.spawn,metresPerUnit:1}}
  doc.nodes.push(root)
  function group(name){
    if(!parents.has(name)){
      const object={name,children:[]}
      root.children.push(doc.nodes.push(object)-1)
      parents.set(name,object)
    }
    return parents.get(name)
  }
  function accessor(attribute,semantic){
    const index=semantic==='indices',width=attribute.itemSize
    const data=index?Uint32Array.from(attribute.array):Float32Array.from(attribute.array,
      semantic==='COLOR_0'?v=>Math.max(0,Math.min(1,v)):v=>v)
    assert.ok(data.every(Number.isFinite),'Non-finite '+semantic)
    const view=doc.bufferViews.push({buffer:0,byteOffset:size,byteLength:data.byteLength,target:index?34963:34962})-1
    buffers.push(Buffer.from(data.buffer))
    size+=data.byteLength
    const out={bufferView:view,componentType:index?5125:5126,count:attribute.count,type:index?'SCALAR':'VEC'+width}
    if(semantic==='POSITION'){
      out.min=[Infinity,Infinity,Infinity];out.max=[-Infinity,-Infinity,-Infinity]
      for(let j=0;j<data.length;j++){
        const k=j%3
        out.min[k]=Math.min(out.min[k],data[j])
        out.max[k]=Math.max(out.max[k],data[j])
      }
    }
    return doc.accessors.push(out)-1
  }
  function geometry(geo){
    const attributes={POSITION:accessor(geo.attributes.position,'POSITION')}
    for(const [key,semantic] of [['normal','NORMAL'],['uv','TEXCOORD_0'],['color','COLOR_0']]){
      if(geo.attributes[key])attributes[semantic]=accessor(geo.attributes[key],semantic)
    }
    const base={attributes}
    if(geo.index)base.indices=accessor(geo.index,'indices')
    const library=new Map()
    return function mesh(paint,finish){
      const key=finish+' #'+paint.getHexString()
      if(!materialKeys.has(key)){
        const metal=finish==='metal',pane=finish.includes('glass'),lit=finish==='light'
        const material={name:key,doubleSided:true,pbrMetallicRoughness:{
          baseColorFactor:[...linear(paint),1],metallicFactor:metal?.51:pane?.327:.015,
          roughnessFactor:metal?.41:pane?.19:.79}}
        if(lit)material.emissiveFactor=linear(paint)
        materialKeys.set(key,doc.materials.push(material)-1)
      }
      const material=materialKeys.get(key)
      if(!library.has(material))library.set(material,doc.meshes.push({name:key,primitives:[{...base,material}]})-1)
      return library.get(material)
    }
  }
  const asset=compileSite(site,'asset')
  try{
    const transform=new Matrix4(),tint=new Color()
    for(const part of asset.node.children){
      const {mechanism,primitive}=part.userData,geo=part.geometry,reference=geometry(geo)
      const parent=group(mechanism?'Motion · '+mechanism:'Structure')
      for(let n=0;n<(part.count??1);n++){
        let finish=primitive==='foliage'?'foliage':'plain'
        if(part.isInstancedMesh){
          part.getMatrixAt(n,transform);part.getColorAt(n,tint)
          if(primitive!=='foliage')finish=types[geo.attributes.finish.getX(n)]
        }else{transform.identity();tint.set(0xffffff)}
        const matrix=transform.toArray()
        assert.ok(matrix.every(Number.isFinite)&&Number.isFinite(tint.r),'Invalid transform or paint')
        const node={name:finish+' · '+(primitive||'arches')+' '+n,mesh:reference(tint,finish),matrix}
        parent.children.push(doc.nodes.push(node)-1)
      }
    }
    if(asset.signs.length){
      const plane=new PlaneGeometry(1,1),reference=geometry(plane)
      for(const sign of asset.signs){
        const {x,y,z,w,h,yaw,label,fg,bg}=sign
        const rotation=new Quaternion().setFromAxisAngle(new Vector3(0,1,0),yaw)
        const location=new Vector3(x+.008*Math.sin(yaw),y+h/2,z+.008*Math.cos(yaw))
        const matrix=transform.compose(location,rotation,new Vector3(w,h,1)).toArray()
        const node={name:'Sign · '+label.replaceAll('\n',' '),mesh:reference(tint.set(bg),'sign'),matrix,
          extras:{label,ink:'#'+tint.set(fg).getHexString(),background:'#'+tint.set(bg).getHexString()}}
        group('Signs').children.push(doc.nodes.push(node)-1)
      }
      plane.dispose()
    }
    doc.buffers=[{byteLength:size}]
    const meta=chunk('JSON',pad(Buffer.from(JSON.stringify(doc)),32))
    const binary=chunk('BIN\0',pad(Buffer.concat(buffers)))
    return Buffer.concat([Buffer.from('glTF'),uint(2),uint(12+meta.length+binary.length),meta,binary])
  }finally{asset.dispose()}
}

if(import.meta.main){
  const args=process.argv.slice(2),verify=args.includes('--verify')
  const [id,out]=args.filter(s=>s!=='--verify'),sites=catalog()
  if(id==='--list')for(const a of sites)console.log(a.id+'  '+a.name)
  else{
    const site=sites.find(s=>s.id===id)
    const buffer=exportLandmark(site),path=resolve(out??'tmp/landmarks/'+id+'.glb')
    assert.match(path,/\.glb$/i)
    mkdirSync(dirname(path),{recursive:true})
    writeFileSync(path,buffer,{flag:'wx'})
    console.log(path+' · '+buffer.length+' bytes')
    if(verify){
      const script=[
        'import bpy, sys, math',
        'bpy.ops.wm.read_factory_settings(use_empty=True)',
        'assert "FINISHED" in bpy.ops.import_scene.gltf(filepath=sys.argv[-2])',
        'objects = list(bpy.context.scene.objects)',
        'assert any(o.get("landmark") == sys.argv[-1] for o in objects)',
        'meshes = [o for o in objects if o.type == "MESH"]',
        'assert meshes and all(o.data.polygons for o in meshes)',
        'assert all(math.isfinite(v) for o in meshes for row in o.matrix_world for v in row)',
        'print("Verified",len(meshes),"objects in Blender", bpy.app.version_string)'
      ].join('\n')
      execFileSync(process.env.BLENDER||'blender',['--background','--factory-startup','--python-exit-code','1',
        '--python-expr',script,'--',path,id],{stdio:'inherit'})
    }
  }
}
