// What the bodies of the street do not have on their heads: the scarf that
// many women at the university wear, a short beard and curls. So a candidate
// can be told from the next one, and looks like the portrait on the poster.
//
// The scarf is cloth in two pieces, a hood that turns with the head and a
// cape round neck and shoulders that stays with the chest. It hides ears and
// hair that is tied in a bun, which is how bodies 4 and 8 wear it. The long
// hair of 7 and 11 would stick out.
//
// Measured on the resting body in metres. The face looks along -z.
import * as T from 'three'
import {tailoredMaterial} from './human-geometry.js'

const {sin,cos,sqrt,PI,max,min,abs,asin}=Math
const ease=t=>{t=min(1,max(0,t));return t*t*(3-2*t)}
// Height, half a width, depth in front, depth behind, and the bun under it.
const head=[[1.757,0,.01,-.01,0],[1.751,.036,.054,.032,0],[1.736,.062,.083,.06,0],[1.713,.08,.103,.083,0],[1.69,.09,.113,.093,.008],[1.665,.096,.118,.097,.028],
  [1.64,.1,.121,.097,.056],[1.61,.103,.122,.095,.069],[1.58,.103,.121,.092,.07],[1.55,.098,.119,.086,.06],[1.52,.09,.114,.081,.036],[1.495,.083,.107,.079,.012],[1.455,.082,.096,.08,0]]
const neck=[[1.52,.088,.112,.087,0],[1.492,.101,.119,.1,0],[1.468,.135,.121,.112,0],[1.446,.17,.127,.12,0],[1.424,.191,.138,.124,0],[1.4,.202,.147,.126,0],[1.34,.214,.158,.13,0]]
function at(table,y){
  let i=1
  while(i<table.length-1&&table[i][0]>y)i++
  const a=table[i-1],b=table[i],k=min(1,max(0,(a[0]-y)/(a[0]-b[0])))
  return a.map((v,n)=>v+(b[n]-v)*k)
}
// The opening for the face, from the hairline to just below the chin.
const face={y:1.584,h:.0875,w:.072}
const base=new T.Color(),tint=new T.Color()
// Rows of points become one cloth. Rows that are closed meet at the front.
// There the last few points of both ends share a normal, and no seam shows.
function sheet(rows,closed,colour){
  const p=[],c=[],index=[],n=rows[0].length
  base.set(colour)
  for(const row of rows)for(const [x,y,z,light] of row){p.push(x,y,z);tint.copy(base).multiplyScalar(light);c.push(tint.r,tint.g,tint.b)}
  for(let i=1;i<rows.length;i++)for(let j=1;j<n;j++){const a=(i-1)*n+j-1,b=a+1,d=i*n+j-1,e=d+1;index.push(a,d,b,b,d,e)}
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(index);g.computeVertexNormals()
  const q=g.attributes.normal,u=new T.Vector3(),v=new T.Vector3()
  rows.forEach((_,i)=>{
    const ends=[]
    for(let k=0;k<closed(i);k++)ends.push(i*n+k,i*n+n-1-k)
    u.set(0,0,0);for(const k of ends)u.add(v.fromBufferAttribute(q,k))
    u.normalize();for(const k of ends)q.setXYZ(k,u.x,u.y,u.z)
  })
  return g
}
// `a` runs from -PI to PI round the head, 0 is behind.
function hood(colour,columns=18){
  const heights=[1.757,1.751,1.736,1.713]
  for(const d of [0,14,30,52,76,102,128,152,180])heights.push(face.y+face.h*cos(d*PI/180))
  heights.push(1.474,1.455)
  const shut=y=>abs(y-face.y)>=face.h-1e-6
  return sheet(heights.map(y=>{
    const [,w,f,b,bun]=at(head,y),q=(y-face.y)/face.h,open=shut(y)?0:face.w*sqrt(1-q*q)
    const end=PI-(open?asin(min(1,open/w)):0),row=[]
    for(let j=0;j<=columns;j++){
      const a=end*(2*j/columns-1),s=open||j%columns?sin(a):0,k=cos(a),soft=ease((end-abs(a))/.7)
      // Soft folds from the temple down to the shoulder, none at the hem.
      const fold=sin(a*5+(y-1.5)*34)*soft*ease((1.72-y)/.09),r=1+.026*fold
      row.push([w*s*r,y,w?(k>0?b*k+bun*k*k:f*k)*r:-.01,(.89+.11*fold)*(1-.22*ease((1.52-y)/.05)*ease(-k*2))])
    }
    // The edge is turned in, so that it looks like cloth and not like paper.
    const turn=([x,h,z,l])=>open?[x*.93,h+(face.y-h)*-.02,z+.012,l*.72]:[x,h,z,l]
    return [turn(row[0]),...row,turn(row[columns])]
  }),i=>shut(heights[i])?2:0,colour)
}
// One end is laid across the front to the other shoulder. The two straps of
// the bag that every student has lift the cloth a little.
const bell=t=>1/(1+t*t*t*t)
function cape(colour,columns=20){
  const rows=[]
  for(const v of [0,.14,.32,.52,.75,1]){
    const row=[]
    for(let j=0;j<=columns;j++){
      const a=PI*(2*j/columns-1),s=sin(a)*(j%columns?1:0),k=cos(a),side=s*s,front=max(0,-k)
      const top=1.514-.018*front+.012*s*front,low=1.418*side+(k>0?1.38:1.345)*(1-side),y=top+(low-top)*v
      const [,w,f,b]=at(neck,y),fold=sin(a*4+v*3.2+.6)*ease(v*2),over=front*ease((s*.9+v*1.1-.5)*4)*.006+(.046*bell((a-.86)/.4)+.026*bell((a+1.1)/.45))*bell((y-1.462)/.032)
      row.push([(w+over)*s*(1+.014*fold),y,((k>0?b:f)+over)*k*(1+.02*fold),.88+.11*fold-.1*(1-v)*(1-v)-.1*front*ease(1-abs(s*.9+v*1.1-.5)*5)])
    }
    rows.push(row)
  }
  return sheet(rows,()=>1,colour)
}
// Colours one sees at a bus stop on the campus.
const tones=[0x20242b,0xb9a58c,0x7f93a3]
export const scarf=(colour,few=false)=>({hood:hood(colour,few?12:18),cape:cape(colour,few?14:20)})

// For the crowd every colour is two things, one held by the head and one by
// the chest, see `holds` in street-crowd.js.
export const colours=few=>few?2:tones.length
export function scarfHolds(few){
  const holds={}
  for(let i=0;i<colours(few);i++){const s=scarf(tones[i],few);holds['hood'+i]={geometry:s.hood,bone:'head'};holds['cape'+i]={geometry:s.cape,bone:'chest'}}
  return holds
}

// Hair is made from points of the body itself and moves with its joints. It
// has every value the clothes shader wants, so it needs no shader of its own.
const parts=[['position',3],['normal',3],['color',3],['uv',2,[0,0]],['surface',1,[9]],['skinIndex',4],['skinWeight',4]]
function mesh(points,faces){
  const g=new T.BufferGeometry()
  for(const [name,size,same] of parts){
    const list=points.flatMap(q=>same||q[name])
    g.setAttribute(name,name==='skinIndex'?new T.Uint16BufferAttribute(list,size):new T.Float32BufferAttribute(list,size))
  }
  g.setIndex(faces)
  return g
}
// The average colour of the hair on this head.
function shadeOf({attributes:{color,surface,position}}){
  const sum=[0,0,0];let n=0
  for(let i=0;i<color.count;i++)if(Math.round(surface.getX(i))===9&&position.getY(i)>1.6){n++;for(let k=0;k<3;k++)sum[k]+=color.getComponent(i,k)}
  return n?sum.map(v=>v/n):[.012,.008,.007]
}
// `lift(x,y,z,joint)` says how far a point is raised and how much of the hair
// colour it has, the rest being skin. Null leaves it out.
function skin(body,kinds,lift){
  const {position:p,normal:n,surface,skinIndex,skinWeight}=body.attributes,index=body.index.array,at=new Map(),points=[],faces=[],shade=shadeOf(body),{color}=body.attributes
  const point=i=>{
    if(!at.has(i)){
      let joint=0,most=-1
      for(let k=0;k<4;k++){const w=skinWeight.getComponent(i,k);if(w>most){most=w;joint=skinIndex.getComponent(i,k)}}
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i),up=kinds.includes(Math.round(surface.getX(i)))?lift(x,y,z,joint):null
      at.set(i,up?points.length:-1)
      if(up)points.push({position:[x+n.getX(i)*up[0],y+n.getY(i)*up[0],z+n.getZ(i)*up[0]],normal:[n.getX(i),n.getY(i),n.getZ(i)],
        color:shade.map((v,k)=>color.getComponent(i,k)+(v-color.getComponent(i,k))*up[1]),
        skinIndex:[0,1,2,3].map(k=>skinIndex.getComponent(i,k)),skinWeight:[0,1,2,3].map(k=>skinWeight.getComponent(i,k))})
    }
    return at.get(i)
  }
  for(let i=0;i<index.length;i+=3){const f=[point(index[i]),point(index[i+1]),point(index[i+2])];if(f.every(k=>k>=0))faces.push(...f)}
  return {points,faces}
}
const step=(v,a,b)=>min(1,max(0,(v-a)/(b-a)))
// The jaw from ear to ear, the chin and the upper lip. At the edge it sinks
// into the skin, which gives it a soft outline. It moves with the mouth.
export function beard(body){
  const {points,faces}=skin(body,[1],(X,y,z)=>{
    const x=abs(X),top=x<.026?1.53:x<.046?1.53+(x-.026)*1.1:x<.07?1.552+(x-.046)*1.5:1.604
    const jaw=min(step(y,top+.004,top-.006),step(y,1.484,1.494),step(z,-.002,-.018)),lip=min(step(y,1.55,1.554),step(y,1.572,1.566),step(x,.038,.03),z<-.08?1:0)
    const thick=max(jaw,lip)
    return y<max(top,1.572)+.018&&y>1.482&&z<.02?[-.003+.0066*thick,ease((thick-.42)/.5)]:null
  })
  const g=mesh(points,faces)
  g.computeVertexNormals()
  return g
}
// Short curls: small balls over the hair that is there, lit as one head.
// The brows are hair as well, but they have joints of their own.
export function curls(body,few=false){
  const {points:cap,faces:lid}=skin(body,[9,4],(x,y,z,joint)=>joint===2&&y>1.6?[.006,1]:null),spots=[],points=[...cap],faces=[...lid]
  // One ball, every corner once.
  const ball=few?new T.OctahedronGeometry(1,0):new T.IcosahedronGeometry(1,0),q=ball.attributes.position,corners=new Map(),order=[]
  for(let k=0;k<q.count;k++){const c=[q.getX(k),q.getY(k),q.getZ(k)],key=c.map(v=>v.toFixed(3)).join();if(!corners.has(key))corners.set(key,{c,n:corners.size});order.push(corners.get(key).n)}
  ball.dispose()
  for(const o of cap)if(spots.length<90&&spots.every(({position:a})=>(a[0]-o.position[0])**2+(a[1]-o.position[1])**2+(a[2]-o.position[2])**2>.00026))spots.push(o)
  spots.forEach((o,i)=>{
    const r=.0135+.0035*sin(i*7.3),t=i*2.4,l=.75+.5*(.5+.5*sin(i*3.1)),[x,y,z]=o.position,color=o.color.map(v=>v*l)
    for(const n of order)faces.push(points.length+n)
    for(const {c:[u,b,w]} of corners.values()){
      const a=u*cos(t)-w*sin(t),c=u*sin(t)+w*cos(t),e=[a+.7*o.normal[0],b+.7*o.normal[1],c+.7*o.normal[2]],m=Math.hypot(...e)||1
      points.push({...o,position:[x+r*a,y+r*b,z+r*c],normal:e.map(v=>v/m),color})
    }
  })
  return mesh(points,faces)
}

const cut=new Map(),grown=new WeakMap()
let hair
function locks(){
  if(!hair){const base=tailoredMaterial();hair=base.clone();hair.onBeforeCompile=base.onBeforeCompile;hair.customProgramCacheKey=base.customProgramCacheKey}
  return hair
}
// Belongs to one body, and is thrown away together with it.
function grow(body,few,make){
  let g=grown.get(body)
  if(!g){
    grown.set(body,g=make(body,few))
    body.addEventListener('dispose',function gone(){body.removeEventListener('dispose',gone);grown.delete(body);g.dispose()})
  }
  return g
}
// Puts it on somebody with joints of their own, who takes it along when they
// go. Call the answer now and then: a body gets a finer face as soon as its
// pictures have arrived, and hair has to fit the face that is there.
export function adorn(actor,{scarf:colour,beard:bearded,curls:curled},cloth,few=false){
  const [body]=actor.children,{bones,boneInverses}=body.skeleton
  if(colour!==undefined){
    const key=colour+'/'+few,s=cut.get(key)||cut.set(key,scarf(colour,few)).get(key)
    for(const [name,geometry] of [['head',s.hood],['chest',s.cape]]){
      const i=bones.findIndex(b=>b.name===name),m=new T.Mesh(geometry,cloth)
      m.name='Election · scarf';m.castShadow=m.receiveShadow=true
      m.matrixAutoUpdate=false;m.matrix.copy(boneInverses[i]);bones[i].add(m)
    }
  }
  if(!bearded&&!curled)return null
  const make=bearded?beard:curls,m=new T.SkinnedMesh(grow(body.geometry,few,make),locks())
  let worn=body.geometry
  m.name='Election · hair';m.receiveShadow=true;m.boundingSphere=body.boundingSphere
  body.add(m);m.bind(body.skeleton,body.bindMatrix)
  return ()=>{if(worn!==body.geometry){worn=body.geometry;m.geometry=grow(worn,few,make)}}
}
