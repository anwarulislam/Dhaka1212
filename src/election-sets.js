// The workshop behind election-props.js. It builds one set at a time from
// boxes, tubes and painted canvases, puts it into the frame of its site and
// takes it away again when its hour is over or the visitor is gone.
import * as T from 'three'
import {Batch} from './streetlife-geometry.js'
import {hang,paper} from './ducsu-art.js'
import {posterSheet} from './election-art.js'
import {createLamps} from './living-lamps.js'

const {sin,cos,PI,abs,min}=Math
// Boxes and tubes that can be turned as a group.
export class Builder extends Batch{
  turn(x,y,z,yaw,draw){
    const k=this.p.length,s=sin(yaw),c=cos(yaw)
    draw(this)
    for(let i=k;i<this.p.length;i+=3){const a=this.p[i],b=this.p[i+2];this.p[i]=x+a*c+b*s;this.p[i+1]+=y;this.p[i+2]=z-a*s+b*c}
  }
  tri3(p,q,r,col){const k=this.p.length/3;this.point(...p,col);this.point(...q,col);this.point(...r,col);this.tri(k,k+1,k+2)}
}
let solid,clear,sheet,wind,glare,shaft
const solidMaterial=()=>solid??=new T.MeshStandardMaterial({vertexColors:true,roughness:.84,side:T.DoubleSide})
const clearMaterial=()=>clear??=new T.MeshStandardMaterial({color:0xd9eef2,roughness:.2,transparent:true,opacity:.34,depthWrite:false,side:T.DoubleSide})
const glareMaterial=()=>glare??=new T.MeshBasicMaterial({vertexColors:true,color:new T.Color(1.8,1.65,1.3),side:T.DoubleSide})
// Light in the haze under a lamp. It fades towards its edge, and close to the
// eye, or one would look through a brown pane when standing under a lamp.
function shaftMaterial(){
  if(shaft)return shaft
  shaft=new T.MeshBasicMaterial({vertexColors:true,blending:T.AdditiveBlending,transparent:true,depthWrite:false,side:T.DoubleSide,fog:false})
  shaft.onBeforeCompile=shader=>{
    shader.vertexShader='attribute vec3 around;varying vec3 vAround,vPlace;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n  vAround=normalMatrix*around;vPlace=mvPosition.xyz;')
    shader.fragmentShader='varying vec3 vAround,vPlace;\n'+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n  diffuseColor.rgb*=pow(abs(dot(normalize(vAround),normalize(vPlace))),1.6)*smoothstep(3.,14.,length(vPlace));')
  }
  shaft.customProgramCacheKey=()=>'election-shaft'
  return shaft
}
// One sheet with all six posters, shared by walls, strings and the ground.
// The strings move a little, in the shader and not on the processor.
function sheetMaterial(low){
  if(sheet)return sheet
  const map=new T.CanvasTexture(posterSheet(low?.6:1));map.colorSpace=T.SRGBColorSpace;map.anisotropy=low?2:8
  wind={value:0}
  sheet=new T.MeshStandardMaterial({map,roughness:.9,side:T.DoubleSide,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.1})
  sheet.onBeforeCompile=shader=>{
    shader.uniforms.wind=wind
    shader.vertexShader='attribute float sway;varying float vSway;uniform float wind;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      float gust=sin(wind*1.7+position.x*1.3+position.z*.9)+.5*sin(wind*3.9+position.x*2.7);
      transformed.xz+=normal.xz*gust*sway*.055;transformed.y+=abs(gust*sway)*.008;vSway=sway;`)
    // From behind it is a sheet of plain paper. On a string the other half hangs
    // there, a few millimetres away.
    shader.fragmentShader='varying float vSway;\n'+shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n  if(!gl_FrontFacing&&abs(vSway)>.002)discard;\n  if(!gl_FrontFacing)diffuseColor.rgb=vec3(.74,.7,.58);')
      .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n  if(!gl_FrontFacing)totalEmissiveRadiance=vec3(.06);')
  }
  sheet.customProgramCacheKey=()=>'election-sheet'
  return sheet
}

export function bakery(g,scene,sets){
  const made=new Map(),queue=[],lamps=createLamps(scene)
  let wait=0,check=0
  const low=()=>g.settings.quality==='Performance'
  function open(name,site){
    const root=new T.Group(),b=new Builder(),glass=new Builder(),drop=[],solids=[],low1=low()
    root.name='Election · '+name;root.position.set(site.x,0,site.z);root.rotation.y=site.yaw
    const k={name,site,root,b,glass,solids,few:low1,sheet:()=>sheetMaterial(low1),
      solid(u,v,w,d,yaw=0){solids.push({u,v,w:w/2,d:d/2,s:sin(yaw),c:cos(yaw)})},
      // A painted surface. draw() paints it again, for example the tally.
      board(w,h,pw,ph,at,draw,glow){
        const scale=low1?.6:1,[canvas,ctx]=paper(Math.round(pw*scale),Math.round(ph*scale))
        ctx.scale(scale,scale);draw(ctx,pw,ph)
        const mesh=hang(root,canvas,w,h,at,glow)
        drop.push(()=>{mesh.material.map.dispose();mesh.material.dispose();mesh.geometry.dispose()})
        return {mesh,draw(next){next(ctx,pw,ph);mesh.material.map.needsUpdate=true}}
      },
      many(geometry,list){
        const mesh=new T.InstancedMesh(geometry,solidMaterial(),list.length),ob=new T.Object3D()
        list.forEach(([u,y,v,yaw],i)=>{ob.position.set(u,y,v);ob.rotation.y=yaw;ob.updateMatrix();mesh.setMatrixAt(i,ob.matrix)})
        mesh.castShadow=!low1;mesh.receiveShadow=true;mesh.computeBoundingSphere();root.add(mesh)
        drop.push(()=>{geometry.dispose();mesh.dispose()})
        return mesh
      },
      paper(mesh){mesh.receiveShadow=true;root.add(mesh);drop.push(()=>mesh.geometry.dispose())},
      // Lamp heads, their shafts of light and the entry in the street list.
      beams(heads,cone,fade,spots,around){
        const lit=new T.Mesh(heads.geometry(),glareMaterial()),geo=new T.BufferGeometry(),tint=new Float32Array(fade.length*3)
        fade.forEach((f,i)=>tint.set([.075*f,.066*f,.046*f],i*3))
        geo.setAttribute('position',new T.Float32BufferAttribute(cone,3));geo.setAttribute('color',new T.BufferAttribute(tint,3));geo.setAttribute('around',new T.Float32BufferAttribute(around,3))
        const beam=new T.Mesh(geo,shaftMaterial());lit.visible=beam.visible=false
        root.add(lit,beam);drop.push(()=>{lit.geometry.dispose();geo.dispose();lamps.set(name,null)})
        const points=spots.map(([u,y,v])=>{const w=site.world([u,v]);return [w.x,y,w.z]})
        k.glow=dark=>{const on=dark>.3&&!g.blackout;if(on===lit.visible)return;lit.visible=on;beam.visible=on&&cone.length>0;lamps.set(name,on?points:null)}
      },
      close(){root.removeFromParent();for(const f of drop)f()}}
    return k
  }
  function build(name,set,site,state,key){
    const k=open(name,site)
    set.build(k,state)
    for(const [batch,material,cast] of [[k.b,solidMaterial(),true],[k.glass,clearMaterial(),false]])if(batch.i.length){
      const mesh=batch.mesh(material,cast&&!low());k.root.add(mesh);const {geometry}=mesh,{close}=k
      k.close=()=>{close();geometry.dispose()}
    }
    k.b=k.glass=null;k.key=key;k.set=set
    scene.add(k.root);made.set(name,k)
    return k
  }
  const drop=name=>{made.get(name)?.close();made.delete(name)}
  return {
    lamps,made,
    // `states` holds what each awake site needs to know, or nothing.
    update(dt,time,siteOf,states,now=false){
      if(wind)wind.value=time
      wait-=dt
      // Ten looks a second at what should stand here are plenty.
      if((check-=dt)>0&&!now)return lamps.update()
      check=.1;queue.length=0
      for(const name in sets){
        const set=sets[name],state=states[set.site],k=made.get(name),wanted=!!state&&set.when(state),key=wanted?String(set.key(state)):''
        if(!wanted){if(k)drop(name);continue}
        if(!k||k.key!==key)queue.push(name)
        else set.update?.(k,state)
      }
      // One set at a time, so that walking up never costs a frame.
      if(wait<=0||now)for(const name of now?[...queue]:queue.slice(0,1)){
        wait=.07
        const set=sets[name],state=states[set.site];drop(name)
        const k=build(name,set,siteOf(set.site),state,String(set.key(state)))
        set.update?.(k,state)
      }
      lamps.update()
    },
    // Does a table, a pole or a screen stand here? In the frame of the site.
    blocked(site,u,v,r=.24){
      for(const k of made.values())if(k.site.id===site)for(const s of k.solids){
        const a=u-s.u,b=v-s.v
        if(abs(a*s.c-b*s.s)<s.w+r&&abs(a*s.s+b*s.c)<s.d+r)return true
      }
      return false
    },
    has:name=>made.has(name),get waiting(){return queue.length},
    dispose(){for(const name of [...made.keys()])drop(name);lamps.dispose();queue.length=0}
  }
}
export {PI,min}
