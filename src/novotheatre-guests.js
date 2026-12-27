// Who else sits in the hall: the bodies of the city's pedestrians, baked once
// as they lean back in the chairs. No lamp of the game reaches in here, so
// light and shade are painted on, and the colour of the cloth they all share
// makes them bright or dark together with the hall.
import * as T from 'three'
import {bakeSteps} from './flashmob-crowd.js'
import {prepareBody} from './streetlife-people.js'
import {P,sit} from './hall-poses.js'
import {later} from './build-ahead.js'

const {PI,exp,floor,max}=Math
const men=[3,10,6],women=[4,8,7],few=[3,4,8]
const shirts=[0x8fa5b5,0xb9a184,0x7d8a84,0xcfc8b4,0x5f6f86,0x8a5a44,0x4f7a5a],dresses=[0xa83256,0x2f6b8a,0xb9622a,0x2e7d5b,0xb57a9a,0xc79a3a]
export const headcount=low=>low?6:14

// A word with the neighbour first. Once it gets dark the eyes go up.
export function leans(p,up,side=1){
  sit(p,.43)
  p[P.turn]=.14;p[P.chest]=up?.2:.05;p[P.head]=up?.3:.02;p[P.head+1]=up?0:side*.55
  const put=(i,...v)=>{for(let k=0;k<v.length;k++)p[i+k]=v[k]}
  put(P.handL,-.17,.6,-.34);put(P.handR,.17,.6,-.34);put(P.flareL,.3,.3)
  return p
}
// The white of the dome lights them from above and in front. A shirt leaves
// little of the chest free, which the thinned body does not know.
function shaded(geo,shirt){
  const {position,color,normal,dyed}=geo.attributes
  for(let i=0;i<color.count;i++){
    const y=position.getY(i)
    if(shirt&&dyed.getX(i)<.5&&y>.78&&y<1.02&&Math.abs(position.getX(i))<.14&&color.getX(i)>1.6*color.getZ(i)){dyed.setX(i,1);color.setXYZ(i,.84,.84,.84)}
    const k=.44+.4*(.5+.5*normal.getY(i))+.26*max(0,-normal.getZ(i));color.setXYZ(i,color.getX(i)*k,color.getY(i)*k,color.getZ(i)*k)
  }
  geo.deleteAttribute('normal')
  return geo
}
function fabric(){
  const m=new T.MeshBasicMaterial({vertexColors:true,fog:false,side:T.DoubleSide})
  m.onBeforeCompile=s=>{
    s.vertexShader='attribute vec3 lifted,dye;attribute float dyed,up;varying vec4 vDye;\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=mix(position,lifted,up);vDye=vec4(dye,dyed);')
    s.fragmentShader='varying vec4 vDye;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      diffuseColor.rgb=mix(diffuseColor.rgb,vDye.rgb*dot(diffuseColor.rgb,vec3(.24,.61,.15))*1.19,step(.5,vDye.a));`)
  }
  m.customProgramCacheKey=()=>'planetarium guests'
  return m
}
export function createGuests(low){
  const group=new T.Group(),material=fabric(),kinds=[],room=headcount(low),ob=new T.Object3D(),tint=new T.Color()
  group.name='Planetarium guests'
  let up=0
  return {group,material,room,
    get people(){return kinds.flatMap(k=>k.list)},
    *build(){
      for(const [i,body] of (low?few:[...men,...women]).entries()){
        // In a hurry nobody waits, and the body is made on the spot.
        for(let n=0;n<600&&!prepareBody(body,true,true);n++)yield later
        const geo=shaded(yield* bakeSteps(body,(p,open)=>leans(p,open,i%2?1:-1),low?.088:.055),!women.includes(body));yield
        const slot=(name,size)=>{const a=new T.InstancedBufferAttribute(new Float32Array(room*size),size);a.setUsage(T.DynamicDrawUsage);geo.setAttribute(name,a);return a}
        const m=new T.InstancedMesh(geo,material,room);m.count=0;m.frustumCulled=false;m.name='Planetarium guest '+body
        kinds.push({m,woman:women.includes(body),dye:slot('dye',3),up:slot('up',1),list:[]});group.add(m);yield
      }
    },
    // Somebody for every entry: a seat, whether a woman or a child sits there,
    // and three numbers between 0 and 1.
    put(list){
      for(const k of kinds)k.list=[]
      for(const q of list){
        const fit=kinds.filter(k=>k.woman===q.woman),k=fit[floor(q.dice[0]*fit.length)],i=k.list.push({seat:q,own:q.dice[2],up})-1,s=q.child?.74:.96+.07*q.dice[2],shade=q.woman?dresses:shirts
        ob.position.set(q.a,q.y+(1-s)*.42,q.c);ob.rotation.y=PI+(q.dice[1]-.5)*.24;ob.scale.setScalar(s);ob.updateMatrix()
        k.m.setMatrixAt(i,ob.matrix);k.dye.setXYZ(i,...tint.setHex(shade[floor(q.dice[1]*shade.length)]).toArray());k.up.setX(i,up)
      }
      for(const k of kinds){k.m.count=k.list.length;k.m.instanceMatrix.needsUpdate=k.dye.needsUpdate=k.up.needsUpdate=true}
    },
    // `dark` runs from 0 to 1. Not everybody looks up at the same moment.
    update(dt,dark){
      up=dark
      for(const k of kinds){
        let moved=false
        for(const [i,p] of k.list.entries()){const want=dark>.25+.5*p.own?1:0;if(Math.abs(want-p.up)>.002){p.up+=(want-p.up)*(1-exp(-dt*(.9+p.own)));k.up.setX(i,p.up);moved=true}}
        if(moved)k.up.needsUpdate=true
      }
    }
  }
}
