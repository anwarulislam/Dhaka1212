// The bases under Raju and Aparajeyo Bangla, with a corner in front, as
// photographs show them. Raju: eight sloping sides of stone-chip tiles in about
// eight courses and two plaques in frames of white tiles on neighbouring sides.
// Aparajeyo Bangla: a sloping foot of cement with upright grooves. Sizes are
// the game's, estimated against people in the pictures. The words on our
// plaques are our own and name the sculptors; the real ones at Raju, one
// Bangla and one English, tell who opened it.
//
// The site draws a plain cylinder with eight sides (drawFoot) that is seen from
// afar, throws the shadow and stops the player. Close by the finished side
// surface stands 2 cm in front of it.
import * as T from 'three'
import {bases,sculptureSurface} from './campus-sculptures-stone.js'

const {PI,sin,cos}=Math,half=PI/8
// Metres, y from the ground of the site. cells and courses: tiles or ribs.
export const foots={
  raju:{foot:.2,top:1.86,wide:2.78,narrow:2.22,cells:5,courses:8,colour:0x7d7468,t:.56,
    plaques:{[-1]:['সন্ত্রাসবিরোধী রাজু','স্মারক ভাস্কর্য · ১৯৯৭','শ্যামল চৌধুরী, গোপাল পাল'],[-2]:['ANTI-TERRORISM RAJU','MEMORIAL SCULPTURE · 1997','Shyamal Chowdhury, Gopal Pal']}},
  aparajeyo:{foot:.56,top:1.83,wide:3.78,narrow:3.16,cells:15,courses:1,colour:0x978f80,t:.41,
    plaques:{[-1]:['অপরাজেয় বাংলা','ভাস্কর সৈয়দ আব্দুল্লাহ খালিদ','১৬ ডিসেম্বর ১৯৭৯'],0:['APARAJEYO BANGLA','Sculptor Syed Abdullah Khalid','16 December 1979']}}
}
// A point of side k: t from -1 to 1 along it, y up, out in front of the plain foot.
function point({foot,top,wide,narrow},k,t,y,out){
  const r=wide+(narrow-wide)*(y-foot)/(top-foot),d=r*cos(half)+out,u=t*(r*sin(half)+out*Math.tan(half)),a=half+k*2*half
  return [d*sin(a)+u*cos(a),y,d*cos(a)-u*sin(a)]
}
const plaque={from:.36,to:1.50}                      // on a base of 1.66 m, from its foot

// Inside the site's build(), turned as the sculpture is. The letters of each
// line are a sign of their own, upright, a few centimetres off the slope.
export function drawFoot(b,name){
  const p=foots[name],{foot,top,wide,narrow,colour}=p,rise=(top-foot)/1.66
  b.cyl(0,foot,0,wide,top-foot,colour,narrow,8,'stone')
  if(b.distant)return
  for(const [k,text] of Object.entries(p.plaques)){
    const a=half+k*2*half
    b.with(0,0,0,a,()=>text.forEach((line,i)=>{
      const y=foot+(1.12-i*.23)*rise,[x,,z]=point(p,0,0,y,.045)
      b.sign(0,y,x*sin(half)+z*cos(half),i?.78:.80,(i?.15:.17)*rise,line,'transparent',0x38322a)
    }))
  }
}

// The finished sides: one mesh, one draw call. It throws no shadow, because
// a surface this close to its own shadow would show stripes.
export function footMesh(name){
  const p=foots[name],{foot,top,cells,courses}=p,place=[],face=[],measure=[],shade=[],index=[]
  const a=new T.Vector3(),b=new T.Vector3(),n=new T.Vector3()
  function sheet(k,t0,t1,y0,y1,out,across,up,uv,light){
    const first=place.length/3
    a.set(...point(p,k,1,y0,out)).sub(b.set(...point(p,k,-1,y0,out)));n.set(...point(p,k,-1,y1,out)).sub(b);n.crossVectors(a,n).normalize()
    for(let j=0;j<=up;j++)for(let i=0;i<=across;i++){
      const u=i/across,v=j/up,y=y0+(y1-y0)*v,l=light(u,v,y)
      place.push(...point(p,k,t0+(t1-t0)*u,y,out));face.push(n.x,n.y,n.z);measure.push(...uv(u,v));shade.push(l,l*(.97+.03*l),l*(.93+.07*l))
      if(i&&j){const q=first+j*(across+1)+i;index.push(q-across-2,q-across-1,q,q-across-2,q,q-1)}
    }
  }
  const rise=(top-foot)/1.66
  for(let k=0;k<8;k++)sheet(k,-1,1,foot,top,.02,6,8,(u,v)=>[u*cells,v*courses],
    // darker where it meets the ground, and under the edge of the sculpture's bed
    (u,v)=>1-.42*Math.exp(-v*7)-.30*Math.exp(-(1-v)*9))
  for(const k of Object.keys(p.plaques))sheet(+k,-p.t,p.t,foot+plaque.from*rise,foot+plaque.to*rise,.034,1,1,(u,v)=>[u-10,v],()=>1)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(place,3));g.setAttribute('normal',new T.Float32BufferAttribute(face,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(measure,2));g.setAttribute('color',new T.Float32BufferAttribute(shade,3));g.setIndex(index)
  const surface=sculptureSurface(name,bases[name]),mesh=new T.Mesh(g,surface.material),root=new T.Group()
  mesh.name=name+' foot';mesh.receiveShadow=true;root.add(mesh)      // in a group, so nobody turns its shadow on
  return {root,mesh,quality(q){surface.fine.value=q==='Performance'?0:1},dispose(){root.removeFromParent();g.dispose();surface.free()}}
}
