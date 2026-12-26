import * as T from 'three'
import {random,hash} from './city-build-plots.js'
import {visibility} from './city-build-stream.js'
import {local} from './flight-runway.js'

// Coarse buildings sit on the actual road alignments. Near the aircraft
// these recede under the regular footprint and authored frontage layers.
// Work only the incoming edge of a 7×7 ring. Never expand street LOD radii.
const tile=398
const walls=[0x838a92,0xb1937e,0xbd8d77,0xb3a593,0x797d7a,0x67818f,0xa28877,0x9c614e]
function distantMaterial(){
  const uniforms={nearRadius:{value:181},nightMix:{value:0}}
  const mat=new T.MeshLambertMaterial()
  mat.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,uniforms)
    shader.vertexShader='uniform float nearRadius; varying vec3 farWall;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float d=distance(cameraPosition.xz,instanceMatrix[3].xz);
      float h=length(instanceMatrix[1].xyz);
      float w=abs(normal.x)>.5?length(instanceMatrix[2].xyz):length(instanceMatrix[0].xyz);
      farWall=vec3(uv*vec2(w,h),abs(normal.y));
      if(h>1.) transformed.y-=(1.-smoothstep(nearRadius*.78,nearRadius*1.14,d))*(position.y+.5+1.42/h);`)
    shader.fragmentShader='uniform float nightMix; varying vec3 farWall;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      if(farWall.z<.5&&farWall.y>1.2){
        vec2 grid=farWall.xy/vec2(3.18,3.59);
        vec2 cell=fract(grid);
        float lit=step(.63,fract(dot(floor(grid),vec2(44.377,17.913))));
        float mask=step(.2,cell.x)*step(cell.x,.81)*step(.35,cell.y)*step(cell.y,.772);
        float ledge=step(.898,cell.y);
        diffuseColor.rgb*=.72+.28*smoothstep(0.,12.,farWall.y);
        diffuseColor.rgb=mix(diffuseColor.rgb*(1.-.23*ledge),diffuseColor.rgb*.41+vec3(1.1,.8,.41)*lit*nightMix,mask);
      }
    `)
  }
  return {mat,uniforms}
}
function skylineTile(city,box,material,i,j){
  const X=i*tile,Z=j*tile
  const list=[],paint=new T.Color(),object=new T.Object3D()
  const rng=random(hash(X,Z))
  const area=city.district({x:X+tile/2,z:Z+tile/2})
  const tall=['Gulshan','Banani','Motijheel','Badda','Dhanmondi'].includes(area)
  const inside=(x,z)=>x>=X&&x<X+tile&&z>=Z&&z<Z+tile
  const add=(x,y,z,w,h,d,yaw,col)=>{
    list.push([x,y,z,w,h,d,yaw,col])
    if(h>6&&y<h*.5){
      // Low foundations anchor the blocks where real street detail ends.
      list.push([x-h*.13,-1.124,z-h*.095,w+h*.22,.033,d+h*.2,yaw,0x555649])
    }
  }
  for(const edge of city.nearby(X+tile/2,Z+tile/2,tile/2+32)){
    if(edge.length<.1)continue
    const {x,z}=edge.start,yaw=Math.atan2(edge.dx,edge.dz)
    const dx=edge.dx/edge.length,dz=edge.dz/edge.length
    const n=Math.max(1,Math.ceil(edge.length/41))
    if(inside(x+edge.dx/2,z+edge.dz/2))add(x+edge.dx*.5,-.286,z+edge.dz*.5,edge.width+1,.021,edge.length,yaw,0x626767)
    for(let p=0;p<n;p++){
      const v=(p+.5)/n,side=((p+edge.id)%2?1:-1)
      const w=11+rng()*16,l=12+rng()*18,q=(edge.width+w)*.5+3.126
      const u=x+edge.dx*v+dz*q*side,t=z+edge.dz*v-dx*q*side
      if(!inside(u,t)||city.reserved?.(u,t,13)||city.isWater(u,t)||city.isPark(u,t))continue
      const height=4.9+Math.floor((tall?22:11)*Math.pow(rng(),1.95))*3.14
      add(u,height/2-.29,t,w,height,l,yaw,walls[Math.floor(rng()*walls.length)])
    }
  }
  // Low-rise patches soften the view between sparse peripheral roads.
  for(let n=0;n<107;n++){
    const x=X+rng()*tile,z=Z+rng()*tile
    const {u,v}=local(x,z)
    if(Math.abs(u)<143&&Math.abs(v)<1060||city.reserved?.(x,z,13)||city.isWater(x,z))continue
    if(city.isPark(x,z))continue
    const h=5+Math.pow(rng(),2)*(tall?52:24),bearing=Math.floor(rng()*6)*.56
    const w=13+rng()*10,d=11+rng()*12
    add(x,h/2-.282,z,w,h,d,bearing,walls[n%walls.length])
    if(h>12)add(x+1,h*.5+.923,z+1,w*.39,h+2.4,d*.53,bearing,0xa29787)
  }
  if(!list.length)return
  const mesh=new T.InstancedMesh(box,material,list.length)
  for(const [idx,[x,y,z,w,h,d,a,c]] of list.entries()){
    object.position.set(x,y,z);object.rotation.y=a;object.scale.set(w,h,d);object.updateMatrix()
    mesh.setMatrixAt(idx,object.matrix)
    mesh.setColorAt(idx,paint.set(c))
  }
  mesh.name='Dhaka · airspace '+i+'/'+j
  return mesh
}
// A moving, consistently lit base far beyond the street mesh. A few octaves
// of world-space variation keep the airfield grass anchored while turning.
function terrain(){
  const mat=new T.MeshLambertMaterial({color:0x7b795c})
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 fieldCoords;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      fieldCoords=(modelMatrix*vec4(position,1.)).xz;
    `)
    shader.fragmentShader=`
      varying vec2 fieldCoords;
      float speckle(vec2 p){
        vec3 v=fract(vec3(p.xyx)*.1031);
        v+=dot(v,v.yzx+33.33);
        return fract((v.x+v.y)*v.z);
      }
      float grass(vec2 p){
        vec2 i=floor(p),f=fract(p);f*=f*(3.-2.*f);
        return mix(mix(speckle(i),speckle(i+vec2(1.,0.)),f.x),
          mix(speckle(i+vec2(0.,1.)),speckle(i+vec2(1.)),f.x),f.y);
      }
    `+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 p=fieldCoords*.033;
      float a=grass(p)*.42+grass(p*4.2)*.225+grass(p*21.7)*.215+grass(p*.158)*.56;
      diffuseColor.rgb*=mix(vec3(.48,.66,.57),vec3(1.32,1.17,1.04),a);
    `)
  }
  return new T.Mesh(new T.PlaneGeometry(4600,4600).rotateX(-Math.PI/2),mat)
}

// The regular 415 m street layer owns nearby animated ripples. Tessellate
// the same source polygons at a lower grade beyond it once per tile shift.
function wetlands(city){
  const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  const mesh=new T.Mesh(new T.BufferGeometry(),mat)
  const cache=new WeakMap()
  mesh.name='Dhaka · rivers and parks'
  function update(x,z){
    const coords=[],colours=[],triangles=[]
    function add(polygons,y,colour){
      const tint=new T.Color(colour)
      for(const ps of polygons){
        if(ps.length<8)continue
        const base=coords.length/3
        let indices=cache.get(ps)
        if(!indices){
          const loop=[]
          for(let n=0;n<ps.length-2;n+=2)loop.push(new T.Vector2(ps[n],ps[n+1]))
          indices=T.ShapeUtils.triangulateShape(loop,[])
          cache.set(ps,indices)
        }
        for(let n=0;n<ps.length-2;n+=2){
          coords.push(ps[n],y,ps[n+1]);colours.push(tint.r,tint.g,tint.b)
        }
        for(const [i,j,k] of indices)triangles.push(base+i,base+k,base+j)
      }
    }
    add(city.parkAt(x,z,1480),-.769,0x47633c)
    add(city.waterAt(x,z,1480),-.469,0x335c5f)
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(coords,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(colours,3))
    geo.setIndex(triangles);geo.computeVertexNormals()
    mesh.geometry.dispose();mesh.geometry=geo
    mesh.visible=!!triangles.length
  }
  return {mesh,update}
}

export function airspace(scene,city){
  const group=new T.Group(),tiles=new Map(),box=new T.BoxGeometry()
  group.name='Meghna · horizon'
  const {mat,uniforms}=distantMaterial()
  const pad=terrain(),lakes=wetlands(city)
  group.add(pad,lakes.mesh)
  let tx,tz,span,queue=[]
  function update(g){
    const x=g.pos.x,z=g.pos.z,i=Math.floor(x/tile),j=Math.floor(z/tile)
    uniforms.nearRadius.value=visibility(g.settings.quality).radius
    uniforms.nightMix.value=g.blackout?0:g.clock?.dark??0
    pad.position.set(x,-1.47,z)
    const ring=g.settings.quality==='Performance'?2:3
    if(i!==tx||j!==tz||span!==ring){
      span=ring
      lakes.update(x,z)
      tx=i;tz=j;queue=[]
      for(const [key,item] of tiles){
        if(Math.abs(item.i-i)<=span&&Math.abs(item.j-j)<=span)continue
        item.mesh?.removeFromParent();item.mesh?.dispose()
        tiles.delete(key)
      }
      for(let a=i-span;a<=i+span;a++)for(let b=j-span;b<=j+span;b++){
        const key=a*10000+b
        if(!tiles.has(key))queue.push({i:a,j:b,key,d:(i-a)**2+(j-b)**2})
      }
      queue.sort((a,b)=>b.d-a.d)
    }
    const start=performance.now()
    while(queue.length&&performance.now()-start<1.28){
      const item=queue.pop()
      item.mesh=skylineTile(city,box,mat,item.i,item.j)
      if(item.mesh)group.add(item.mesh)
      tiles.set(item.key,item)
    }
  }
  function clear(){
    for(const item of tiles.values())item.mesh?.dispose()
    group.removeFromParent();pad.geometry.dispose();pad.material.dispose()
    lakes.mesh.geometry.dispose();lakes.mesh.material.dispose()
    group.clear();box.dispose();mat.dispose()
    tiles.clear();queue=[]
  }
  scene.add(group)
  return {update,clear}
}
