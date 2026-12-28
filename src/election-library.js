// The central library after a vote for longer hours. From dusk until two at
// night its reading room is lit and full, and one can see that from the road.
// The measures follow library() in landmark-du.js, x along the front and z
// towards the forecourt. That the real library keeps such hours is invented.
import * as T from 'three'
import {paper} from './ducsu-art.js'

const {sin,floor,PI}=Math,sides=[-1,1]
const noise=n=>{const x=sin(n*127.1+311.7)*43758.5453;return x-floor(x)}
export const shuts=120                                    // two at night, in minutes
// Before that the library shuts at ten, as Sadia says in the open forum.
export const late=clock=>clock.minute>=1080||clock.minute<shuts

const tables=[]
for(const k of [0,1,2])for(const s of sides)tables.push({u:s*(8+k*9.6),v:-3})
// Five chairs in front, two behind and room for two on the stone bench.
export const chairs=tables.flatMap(t=>[...[-2,-1,0,1,2].map(i=>({u:t.u+i*1.29,v:-1.92,yaw:0})),...[-2.58,2.58].map(d=>({u:t.u+d,v:-4.08,yaw:PI}))])
const benches=tables.flatMap(t=>[-.56,.56].map(d=>({u:t.u+d,v:-4.17,yaw:PI,y:.065})))
// Friends sit near each other, with gaps, and nearer the door first.
export const readers=[...chairs,...benches].map((s,i)=>({y:0,...s,id:'y'+i,seed:300+i*13,rank:Math.abs(s.u)*.35+noise(i*3.1)*9})).sort((a,b)=>a.rank-b.rank)
export const outside=[[-5.6,12.6,-1],[-4.9,13.5,2.2],[3.4,8.6,-1.2],[4.3,8.1,1.9],[2.2,14.6,.4],[1.3,14.1,-1.9]].map(([u,v,yaw],i)=>({u,v,yaw,id:'o'+i,seed:41+i*7}))

// One bay of the lit room, seen from outside: tubes under the ceiling, rows
// of books and people bent over a page.
function bay(c,x,y,w,h,k,upper){
  c.save();c.beginPath();c.rect(x,y,w,h);c.clip()
  const g=c.createLinearGradient(0,y,0,y+h)
  g.addColorStop(0,'#fff0c9');g.addColorStop(.55,'#f6cf8c');g.addColorStop(1,'#c98f51')
  c.fillStyle=g;c.fillRect(x,y,w,h)
  c.fillStyle='#fffdf2'
  for(let i=0;i<2;i++)c.fillRect(x+w*(.08+.5*i+.06*noise(k+i)),y+h*(.07+.05*i),w*.34,h*.022)
  // Shelves along the wall behind them.
  const top=h*(upper?.2:.3),rows=upper?6:4
  for(let r=0;r<rows;r++){
    const q=y+top+r*h*.095
    c.fillStyle='#8a5c34';c.fillRect(x,q+h*.075,w,h*.012)
    for(let i=0,p=x-noise(k+r)*8;p<x+w;i++){
      const b=w*(.018+.02*noise(k*7+r*31+i))
      if(noise(k*3+r*17+i*5)>.13){c.fillStyle=['#7c4030','#5a6a58','#4f5668','#93683a','#6d4256','#a1824f'][floor(noise(k+r*13+i*3)*6)];const t=h*(.05+.022*noise(i+r));c.fillRect(p,q+h*.075-t,b*.86,t)}
      p+=b
    }
  }
  const floorline=y+h*(upper?.93:.9)
  c.fillStyle='#6b452a';c.fillRect(x,floorline-h*.1,w,h*.035)
  // Heads and shoulders against the light, some with a hand at the temple.
  const n=2+floor(noise(k*5)*2.4)
  for(let i=0;i<n;i++){
    const p=x+w*((i+.5)/n+.07*(noise(k+i*9)-.5)),r=h*.052,q=floorline-h*(.24+.03*noise(k+i)),lean=(noise(k*2+i)-.5)*r*1.4
    c.fillStyle=['#33251d','#3d2b28','#2c2c33','#43302a'][floor(noise(k+i*4)*4)]
    c.beginPath();c.ellipse(p+lean,q,r*.82,r,lean*.01,0,7);c.fill()
    c.beginPath();c.ellipse(p,q+r*2.75,r*1.75,r*1.85,0,PI,0);c.fill();c.fillRect(p-r*1.75,q+r*2.7,r*3.5,h*.08)
    if(noise(k*11+i)>.55){c.fillStyle='#2f6a4c';c.fillRect(p+r*2.1,floorline-h*.2,r*1.5,r*.62);c.fillStyle='#fffbe4';c.fillRect(p+r*2.25,floorline-h*.2+r*.62,r*1.2,r*.3)}
  }
  if(noise(k*13)>.6){
    // Somebody reaches for a book.
    const p=x+w*(.2+.6*noise(k+2)),s=h*.05
    c.fillStyle='#2b2522';c.beginPath();c.ellipse(p,y+h*.42,s*.75,s*.95,0,0,7);c.fill();c.fillRect(p-s*1.1,y+h*.47,s*2.2,h*.33)
    c.save();c.translate(p+s,y+h*.5);c.rotate(-.75);c.fillRect(0,-s*.3,s*3,s*.6);c.restore()
  }
  c.restore()
}
const cells=4
let sheet
function lit(low){
  if(!sheet){
    const s=low?160:256,[canvas,c]=paper(s*cells,s*2)
    for(let i=0;i<cells;i++){bay(c,i*s,0,s,s,i*3+1,true);bay(c,i*s,s,s,s,i*3+20,false)}
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
    sheet=new T.MeshBasicMaterial({map,color:new T.Color(1.1,1.03,.9),polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-4})
  }
  return sheet
}
// Every bay is one quad just in front of the dark glass.
export function windows(){
  const pos=[],uv=[],index=[]
  const pane=(x,y,z,w,h,k,row)=>{
    const n=pos.length/3,u=(floor(noise(k*3.7)*cells)%cells)/cells,flip=noise(k*1.9)>.5,a=flip?u+1/cells:u,b=flip?u:u+1/cells
    pos.push(x-w/2,y,z,x+w/2,y,z,x+w/2,y+h,z,x-w/2,y+h,z)
    uv.push(a,row/2,b,row/2,b,row/2+.5,a,row/2+.5);index.push(n,n+1,n+2,n,n+2,n+3)
  }
  for(const s of sides)for(let i=0;i<7;i++)pane(s*(6.2+i*4.35),.72,5.875,3.66,3.16,i*2+(s>0?1:0),0)
  // Not every bay upstairs: the stacks at the far ends stay dark.
  for(const [j,y] of [4.74,9.35].entries())for(let i=-10;i<10;i++)if(noise(i*2.3+j*17)>.14)pane((i+.5)*3.44,y,5.566,3.2,3.66,40+i+j*30,1)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(index);g.computeVertexNormals();g.computeBoundingSphere()
  return g
}
const lampsAt=[...tables.map(t=>[t.u,3.96,-2.4]),[0,3.96,2.4],[0,4.4,8.4],[-11,4.4,8.8],[11,4.4,8.8]]

export function createLibrary(g,scene,site,lamps){
  let mesh=null,on=false,hours=false
  function light(yes){
    if(yes===on)return
    on=yes
    if(yes&&!mesh){
      mesh=new T.Mesh(windows(),lit(g.settings.quality==='Performance'))
      mesh.name='Library · late reading room';mesh.position.set(site.x,0,site.z);mesh.rotation.y=site.yaw
      scene.add(mesh)
    }
    if(mesh)mesh.visible=yes
    lamps.set('library',yes?lampsAt.map(([u,y,v])=>{const w=site.world([u,v]);return [w.x,y,w.z]}):null)
  }
  return {
    // `open` says that the vote went that way. A power cut still wins, and by
    // daylight nobody needs the lamps.
    update(open,clock){hours=open&&late(clock)&&!g.blackout;light(hours&&clock.dark>.25)},
    get lit(){return on},
    get open(){return hours},
    release(){hours=false;light(false);if(mesh){mesh.removeFromParent();mesh.geometry.dispose();mesh=null}}
  }
}
