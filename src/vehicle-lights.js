import * as T from 'three'

const lightPatterns=new Map()
function pattern(type,front,width,length){
  const key=type+front
  if(lightPatterns.has(key))return lightPatterns.get(key)
  const c=document.createElement('canvas')
  c.width=256;c.height=384
  const ctx=c.getContext('2d')
  const pair=type!=='bike'&&type!=='cycle'&&(type!=='cng'||!front)
  // A soft lamp footprint on tarmac. Multiple bulbs share one quad.
  ctx.globalCompositeOperation='lighter'
  for(const side of pair?[-1,1]:[0]){
    const center=128+side*(width*.34*256)/(width+1.85)
    ctx.save()
    ctx.translate(center,front?260:80)
    ctx.scale(pair?.59:.76,front?1.81:1.62)
    const blur=ctx.createRadialGradient(0,0,6,0,0,138)
    blur.addColorStop(0,front?'#ffddb29c':'#ed261862')
    blur.addColorStop(.28,front?'#ffe1a569':'#f9201a47')
    blur.addColorStop(.57,front?'#ebdfa42e':'#ae160f1f')
    blur.addColorStop(1,'#00000000')
    ctx.fillStyle=blur;ctx.fillRect(-140,-140,280,280)
    ctx.restore()
  }
  // Feather the quad perimeter so the wet reflection never cuts off sharply.
  ctx.globalCompositeOperation='destination-in'
  const falloff=ctx.createLinearGradient(0,0,0,c.height)
  for(const [x,shade] of [[0,0],[.23,1],[.79,1],[1,0]])falloff.addColorStop(x,'rgba(0,0,0,'+shade+')')
  ctx.fillStyle=falloff;ctx.fillRect(0,0,c.width,c.height)
  const map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace
  const l=type==='cycle'?(front?3.84:1.18):front?(pair?7.92:5.6):2.01
  const geometry=new T.PlaneGeometry(width+1.85,l).rotateX(-Math.PI/2)
  geometry.translate(0,.027,(front?-1:1)*(length*.5+l*.5-(front?.46:.304)))
  const item={map,geometry}
  lightPatterns.set(key,item)
  return item
}
export function lampSpill(scene,group,type,width,length){
  if(type==='rickshaw')return
  const beams=[true,false].map(front=>{
    const {map,geometry}=pattern(type,front,width,length)
    const mat=new T.MeshBasicMaterial({map,blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:0,toneMapped:false,fog:false})
    const obj=new T.Mesh(geometry,mat)
    obj.visible=false
    group.add(obj)
    return obj
  })
  return (brake,speed,active)=>{
    const dim=1-T.MathUtils.smoothstep(scene.environmentIntensity,.24,.78)
    const mode=group.userData.headlights
    beams[0].material.opacity=mode==='off'?0:mode==='on'?.18+.31*dim:.38*dim
    beams[1].material.opacity=(brake?1.22:.26)*(.36+.74*dim)
    if(type==='cycle'){
      beams[0].material.opacity*=.72
      beams[1].material.opacity=beams[0].material.opacity*.49
      group.userData.cycleLamp(active&&beams[0].material.opacity>.035)
    }
    for(const b of beams){
      b.visible=active&&b.material.opacity>.035
      if(b.visible)b.quaternion.copy(group.quaternion).invert()
    }
  }
}
