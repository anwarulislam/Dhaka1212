// Windows after dark. The kit lights a third of all panes by itself, the whole
// night long. Where people live, light tells who is at home: it comes on about
// sunset, goes out one window after the other, and some of it is back before
// dawn. Nothing is kept: every window is a function of the clock.
import * as T from 'three'
import {within} from './uttara-hours.js'

const {abs,cos,floor,max,min,sin}=Math

// Runs a builder once more and only writes down where its panes are. So there
// is no second list of windows that could get out of step with the houses.
export function panesOf(build,{above=0}={}){
  const list=[]
  let x0=0,y0=0,z0=0,turn=0,c=1,s=0
  const b={distant:false,
    box(x,y,z,w,h,d,col,tex,yaw=0){
      if(tex!=='darkglass'||w<.5||h<.6||d>.12)return
      const px=x+sin(yaw)*d/2,pz=z+cos(yaw)*d/2,at=[x0+c*px+s*pz,y0+y+h/2,z0-s*px+c*pz]
      if(at[1]>above)list.push({at,w,h,yaw:turn+yaw})
    },
    with(x,y,z,yaw,make){
      const old=[x0,y0,z0,turn,c,s]
      ;[x0,y0,z0]=[x0+c*x+s*z,y0+y,z0-s*x+c*z];turn+=yaw;c=cos(turn);s=sin(turn)
      try{make(b)}finally{[x0,y0,z0,turn,c,s]=old}
    },
    moving(id,make){make(b)}}
  build(new Proxy(b,{get:(o,k)=>k in o?o[k]:()=>{}}))
  return list
}
const share=n=>{const s=sin(n*78.233+1.7)*43758.5453;return s-floor(s)}
// When the light in window `i` burns. `late` is the share of people who are up
// long after midnight, which is more where students live.
export function habits(i,late=.15){
  const [a,b,c,d,e]=[1,2,3,4,5].map(k=>share(i*7.3+k*3.1))
  return {never:a<.3,on:-14+52*b,off:c<late?1505+130*d:1275+140*d,dawn:e<.22?300+40*b:0,sehri:e<.72}
}
export function burns(q,clock,today){
  const {minute:m}=clock,evening=m<720?m+1440:m
  if(q.never||clock.blackout)return false
  if(today.ramadan&&q.sehri&&within(m,205,today.sunrise-52))return true
  return evening>=today.sunset+q.on&&evening<q.off||!!q.dawn&&within(m,q.dawn,today.sunrise+8)
}
let pane
// A lit room behind curtains: brighter above, darker where the cloth hangs.
function room(){
  if(pane)return pane
  pane=new T.PlaneGeometry(1,1,8,3);const p=pane.attributes.position,tint=new Float32Array(p.count*3)
  for(let i=0;i<p.count;i++){const x=abs(p.getX(i)),y=p.getY(i)+.5,k=(.5+.5*y)*(x>.3?.5:x>.2?.8:1);tint.set([k,k,k],i*3)}
  pane.setAttribute('color',new T.BufferAttribute(tint,3))
  return pane
}
const lamps=[0xffd6a0,0xffc98a,0xffe6c2,0xe6efff,0xffdcae,0xe9a878,0xcfd9a4]
export function createWindows(w,panes,{late=.15}={}){
  if(!panes.length)return null
  const mat=new T.MeshBasicMaterial({vertexColors:true,blending:T.AdditiveBlending,transparent:true,depthWrite:false,fog:false}),mesh=new T.InstancedMesh(room(),mat,panes.length)
  mesh.name='Windows · '+w.id;mesh.count=0;mesh.visible=false;mesh.frustumCulled=false;w.root.add(mesh)
  const list=panes.map((p,i)=>({...p,...habits(i,late),i})),m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),at=new T.Vector3(),size=new T.Vector3(),c=new T.Color()
  let last='',wait=0
  function look(){
    const {clock}=w.g,dark=clock.dark||0,on=dark>.22?list.filter(p=>burns(p,clock,w.today)):[],key=on.map(p=>p.i).join()
    mat.color.setScalar(min(1,max(0,(dark-.22)*1.7))*.82);mesh.visible=on.length>0
    if(key===last)return
    last=key
    for(const [n,p] of on.entries()){
      mesh.setMatrixAt(n,m.compose(at.set(p.at[0]+sin(p.yaw)*.008,p.at[1],p.at[2]+cos(p.yaw)*.008),q.setFromEuler(e.set(0,p.yaw,0)),size.set(p.w-.04,p.h-.04,1)))
      mesh.setColorAt(n,c.setHex(lamps[floor(share(p.i*3.7)*lamps.length)]).multiplyScalar(.62+.38*share(p.i*5.1)))
    }
    mesh.count=on.length;mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
  }
  return {mesh,list,get lit(){return mesh.visible?mesh.count:0},
    set:look,update(dt){if((wait-=dt)<=0){wait=1;look()}},
    dispose(){mesh.removeFromParent();mesh.dispose();mat.dispose()}}
}
