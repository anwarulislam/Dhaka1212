import * as T from 'three'

// Road depressions in the game world are synthetic. Keep trunk roads clear,
// collect water in small basins on slower streets, drain after a shower.
export function pooling(edge){
  if(edge.bridge||edge.tunnel||edge.rank>1||edge.length<12)return 0
  const a=(Math.imul(edge.id+34,1103515245)>>>0)%31
  return a<=6?.58+.064*a:0
}
export function floodLayer(scene,city,normalMap){
  const material=new T.MeshStandardMaterial({color:0x837765,metalness:.21,roughness:.2,normalMap,transparent:true,
    normalScale:new T.Vector2(.38,.36),opacity:0,depthWrite:false})
  const seconds={value:0}
  material.onBeforeCompile=shader=>{
    shader.uniforms.seconds=seconds
    shader.fragmentShader='uniform float seconds;\n'+shader.fragmentShader
      .replace('#include <normal_fragment_maps>',`
        vec2 a=texture2D(normalMap,vNormalMapUv*.18+seconds*vec2(.012,.007)).rg-.5;
        vec2 b=texture2D(normalMap,vNormalMapUv.yx*.33-seconds*.013).gr-.5;
        normal=normalize(mat3(viewMatrix)*normalize(vec3((a.x+b.x)*.59,1.,(a.y+b.y)*.69)));
        diffuseColor.a*=smoothstep(.0,.09,min(min(vUv.x,1.-vUv.x),min(vUv.y,1.-vUv.y)));
      `)
  }
  material.defines={USE_UV:''}
  const patches=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),material,90)
  patches.frustumCulled=false;patches.count=0;patches.visible=false;scene.add(patches)
  const piece=new T.Object3D()
  let x0=Infinity,z0=Infinity,last=-1,slow=false
  return g=>{
    seconds.value=g.time
    const wet=g.clock.wet,p=g.pos
    g.flood=0
    // Deep basins close at peak water. Reopen after partial drainage to
    // avoid repeated route changes when the weather switches.
    if(wet>=.93&&!city.flooded){city.flooded=edge=>pooling(edge)>.92;g.pathTime=0}
    if(wet<.84&&city.flooded){city.flooded=null;g.pathTime=0}
    if(wet<.32){patches.visible=false;slow=false;return}
    const amount=(wet-.32)/.68
    if((x0-p.x)**2+(z0-p.z)**2>26**2||Math.abs(amount-last)>.05){
      last=amount;x0=p.x;z0=p.z;patches.count=0
      for(const edge of city.nearby(p.x,p.z,130)){
        const depth=pooling(edge)
        if(!depth)continue
        const x=(edge.start.x+edge.end.x)*.5,z=(edge.start.z+edge.end.z)*.5
        piece.position.set(x,.017+.116*depth*amount,z)
        piece.rotation.y=Math.atan2(edge.dx,edge.dz)
        piece.scale.set(edge.width*(.7+.32*amount),1,edge.length*.94)
        piece.updateMatrix()
        patches.setMatrixAt(patches.count++,piece.matrix)
        if(patches.count>=90)break
      }
      patches.instanceMatrix.needsUpdate=true
    }
    patches.visible=patches.count>0;material.opacity=.18+.52*amount
    if(g.type!=='foot'&&!g.transit?.riding&&!g.onFerry){
      const hit=city.surface(p.x,p.z,0)
      if(hit&&hit.t>.08&&hit.t<.92)g.flood=pooling(hit.edge)*amount*(g.body.tyres?.56:1)
      if(g.flood>.44&&!slow&&g.alertTime<0)g.alert('Standing water · Use a wider road')
      slow=g.flood>.44
    }
  }
}
