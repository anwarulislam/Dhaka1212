// Stream just the supplied NSU architecture. The GLB has neutral material
// slots and separate origin-centred prototypes for the furniture and trees.
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {DRACOLoader} from 'three/addons/loaders/DRACOLoader.js'
import wrapper from 'three/addons/libs/draco/gltf/draco_wasm_wrapper.js?url'
import decoder from 'three/addons/libs/draco/gltf/draco_decoder.wasm?url'
import {assetUrl} from './assets.js'
import {leafMaterial} from './landmark-leaves.js'
import {campusFinish} from './nsu-surfaces.js'
import {alponaGeometry} from './nsu-alpona.js'

const paint={
  brick:0xd3bba4,frame:0x373c38,glassBlind:0x587371,glassDark:0x274345,ochre:0xc28131,roof:0x908372,
  trim:0xcbbaa5,bridgeGlass:0x7aabac,concrete:0x978f86,cream:0xe8d7bd,truss:0x3b3830,
  brickDark:0x977761,bulb:0xffd88e,ceiling:0xa59886,court:0xcebba6,courtBrown:0x896753,
  courtGrey:0x84847d,hallTile:0xb7a488,kicker:0x76513a,ply:0x976546,steel:0xa7aeab,stone:0xcac4b8,
  stoneDark:0x69645f,glassClear:0x96c2c4,gate:0x485456,boardBlack:0x242729,galleryTile:0xb1a28c,
  lampWhite:0xffedce,plasterCream:0xe3cfb7,plasterWhite:0xede9de,redGranite:0x854339,ringSteel:0x8a8982,
  seatTile:0xc2ad98,slate:0x504d4d,soil:0x58412c,stageNotes:0xdea561,woodDark:0x653821,
  gardenTile:0xc8b49a,pathTile:0xb8aa98,sandstone:0xdfc59e,brickWhite:0xd8cebb,ceilingGrey:0x8d8782,
  copper:0xad6b36,corridorTile:0xc4bcae,marble:0xe3dac8,plazaTile:0xd8c5ae,screenBlack:0x1e2324,
  signGreen:0x195852,wood:0x955736,blackGranite:0x242427,blindLight:0xc5c1a6,books:0x916049,
  drape:0x9baaaa,letterBlue:0x203a62,libraryTile:0xdcd6c8,paintCream:0xf5e6cb,panelLight:0xfff5e5,
  redPaint:0xa12e21,rope:0x902923,steelPlate:0x99938a,tableTop:0x79442a,soffit:0xbeb0a6,paving:0xd5c1a6,
  binBlue:0x275e8e,leaf:0x588b4a,chairTeal:0x12615d,tubeBlack:0x242c30,litter:0xb29c75,palmSheath:0x71563b,
  palmTrunk:0x826d55,slat:0x8b5434,chairWhite:0xb3aea2,trunk:0x624832,brickRed:0xb65e36,upperTile:0xc5b29d,
  glassBlue:0x335573,spandrel:0x33535c
}
function kind(name){
  if(name.startsWith('brick'))return 1
  if(/Tile$|^court|^paving|^marble/.test(name))return 2
  if(/^glass|^bridgeGlass/.test(name))return 3
  if(/^(bulb|lampWhite|panelLight)$/.test(name))return 4
  if(name==='books')return 5
  if(/^(wood|slat|tableTop)/.test(name))return 6
  if(/steel|truss|frame/i.test(name))return 8
  if(name==='alpona')return 9
  if(/^(stone|stoneDark|concrete)$/.test(name))return 10
  return 0
}

// Replace the continuous wall with the two brick cheeks of the passage.
// Only the two broad faces and the foot trim cross this opening.
function acrossPassage(p,a,b,c){
  return Math.abs(p.getZ(a)-15.39)<.04&&Math.abs(p.getZ(b)-15.39)<.04&&Math.abs(p.getZ(c)-15.39)<.04&&
    Math.min(p.getX(a),p.getX(b),p.getX(c))< -20.8&&Math.max(p.getX(a),p.getX(b),p.getX(c))> -13.6
}

// One indexed mesh per building, plus instanced prop families. Keep local
// coordinates for procedural finishes, without a texture per brick or book.
function combine(parts){
  let n=0
  for(const {geometry} of parts)n+=geometry.attributes.position.count
  const xyz=new Float32Array(n*3),normals=new Float32Array(n*3),colors=new Float32Array(n*3)
  const finishes=new Uint8Array(n),indices=[]
  let start=0
  for(const {name,geometry} of parts){
    const {position:p,normal,color}=geometry.attributes,id=name.split('__')[1]
    const tone=new T.Color(name.startsWith('bridge__')&&['cream','trim'].includes(id)?0xd69c4d:paint[id])
    const mat=kind(id),ix=geometry.index
    for(let i=0;i<p.count;i++){
      const j=(start+i)*3
      xyz[j]=p.getX(i);xyz[j+1]=p.getY(i);xyz[j+2]=p.getZ(i)
      normals[j]=normal.getX(i);normals[j+1]=normal.getY(i);normals[j+2]=normal.getZ(i)
      colors[j]=color?color.getX(i):tone.r
      colors[j+1]=color?color.getY(i):tone.g
      colors[j+2]=color?color.getZ(i):tone.b
      finishes[start+i]=mat
    }
    const cut=name==='court__brick'||name==='court__stoneDark'
    for(let i=0;i<ix.count;i+=3){
      const a=ix.getX(i),b=ix.getX(i+1),c=ix.getX(i+2)
      if(cut&&acrossPassage(p,a,b,c))continue
      indices.push(start+a,start+b,start+c)
    }
    start+=p.count
  }
  const g=new T.BufferGeometry()
  for(const [id,values] of [['position',xyz],['normal',normals],['color',colors],['finish',finishes]])
    g.setAttribute(id,new T.BufferAttribute(values,id==='finish'?1:3))
  g.setIndex(indices)
  return g
}

// The GLB's foliage colours encode variations along a leaf card, not
// display RGB. Use the same cutout atlas as the rest of the city's gardens.
function foliage(geometry,name){
  const {color}=geometry.attributes
  for(let i=0;i<color.count;i++){
    const shade=color.getX(i),tip=color.getY(i),variety=color.getZ(i)
    const flower=name==='PROTO_bougainvillea'&&variety>.48
    const light=(.47+.68*shade)*(.59+.55*tip)
    color.setXYZ(i,(flower?.98:.18+variety*.14)*light,
      (flower?.084:.43+.13*variety)*light,(flower?.45:.116)*light)
  }
  return geometry
}

function assemble(scene,plan,sky){
  const root=new T.Group(),groups=new Map(),opaque=campusFinish(sky,plan,paint.court)
  const glass=new T.MeshPhongMaterial({color:0x8ac8c5,transparent:true,opacity:.25,
    shininess:86,specular:0xc4ddd9,depthWrite:false,side:T.DoubleSide})
  root.name='NSU campus'
  scene.traverse(mesh=>{
    if(!mesh.isMesh)return
    const [group,slot]=mesh.name.split('__')
    // The city already supplies the surrounding roads, sky and skyline.
    if(group==='city'||slot==='asphalt')return
    const key=group+(slot==='leaf'?'/leaf':['glassClear','bridgeGlass'].includes(slot)?'/pane':'')
    if(!groups.has(key))groups.set(key,[])
    groups.get(key).push(mesh)
  })
  // Paint before paving, so the slabs beneath are never shaded twice.
  groups.get('court')?.unshift({name:'court__alpona',geometry:alponaGeometry()})
  const ob=new T.Object3D()
  for(const [name,parts] of groups){
    const [group,kind]=name.split('/'),pane=kind==='pane',leaf=kind==='leaf'
    const geo=leaf?foliage(parts[0].geometry,group):combine(parts)
    const material=leaf?leafMaterial():pane?glass:opaque
    const props=group.startsWith('PROTO_')?plan.props[group.slice(6)]:
      name.startsWith('DOOR_')?plan.doors.map(d=>[...d.p,d.yaw+d.open,1]):null
    const mesh=props?new T.InstancedMesh(geo,material,props.length):new T.Mesh(geo,material)
    if(props)for(const [i,[x,y,z,yaw,s]] of props.entries()){
      ob.position.set(x,y,z);ob.rotation.y=yaw;ob.scale.setScalar(s)
      ob.updateMatrix();mesh.setMatrixAt(i,ob.matrix)
    }
    mesh.name=name
    mesh.receiveShadow=!pane
    mesh.castShadow=!pane&&!name.startsWith('PROTO_')
    root.add(mesh)
  }
  return root
}

let pending
export function loadCampus(plan){
  return pending??=decode(plan).catch(error=>{pending=undefined;throw error})
}
async function decode(plan){
  // Resolve the worker libraries through Vite so packaged builds work offline.
  const manager=new T.LoadingManager()
  manager.setURLModifier(url=>url==='draco_wasm_wrapper.js'?wrapper:url==='draco_decoder.wasm'?decoder:url)
  const draco=new DRACOLoader(manager).setWorkerLimit(2)
  try{
    const loader=new GLTFLoader().setDRACOLoader(draco)
    const [{scene},sky]=await Promise.all([
      loader.loadAsync(assetUrl('dhaka/nsu/campus.glb')),
      fetch(assetUrl('dhaka/nsu/campus-sky.bin')).then(async res=>{
        if(!res.ok)throw Error('Missing NSU light grid')
        return new Uint8Array(await res.arrayBuffer())
      })
    ])
    return assemble(scene,plan,sky)
  }finally{draco.dispose()}
}
