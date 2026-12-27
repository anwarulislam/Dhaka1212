// The name on the canopy as solid letters. Blender cannot shape Bangla, so
// the browser sets the words (atlas.mjs) and this traces them.
// node art/du/letters.mjs [raw folder] : writes art/du/letters.json
import {readFileSync,writeFileSync} from 'node:fs'
import {ShapeUtils,Vector2} from 'three'
import {launch} from '../../scripts/city-facade-page.mjs'
const raw=process.argv[2]||'tmp/living-dhaka/hall-art/raw'
const here=new URL('.',import.meta.url).pathname

const browser=await launch()
let W,H,ink
try{
  const page=await browser.newPage()
  const out=await page.evaluate(async src=>{
    const img=new Image();img.src=src;await img.decode()
    const c=document.createElement('canvas');c.width=img.width/2;c.height=img.height/2
    const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(img,0,0,c.width,c.height)
    const d=x.getImageData(0,0,c.width,c.height).data
    return {w:c.width,h:c.height,v:Array.from({length:c.width*c.height},(_,i)=>d[i*4])}
  },'data:image/png;base64,'+readFileSync(raw+'/lettering.png').toString('base64'))
  W=out.w;H=out.h;ink=out.v
}finally{await browser.close()}

// Marching squares: one closed line around every edge of the ink.
const at=(x,y)=>x<0||y<0||x>=W||y>=H?0:ink[y*W+x],cut=127.5
const next=new Map(),key=(x,y)=>x.toFixed(3)+','+y.toFixed(3),pts=new Map()
const add=(a,b)=>{const k=key(...a);pts.set(k,a);next.set(k,b)}
for(let y=-1;y<H;y++)for(let x=-1;x<W;x++){
  const a=at(x,y),b=at(x+1,y),c=at(x+1,y+1),d=at(x,y+1),n=(a>cut)|(b>cut)<<1|(c>cut)<<2|(d>cut)<<3
  if(!n||n===15)continue
  const f=(p,q)=>(cut-p)/(q-p),T=[x+f(a,b),y],R=[x+1,y+f(b,c)],B=[x+f(d,c),y+1],L=[x,y+f(a,d)]
  const go={1:[[L,T]],2:[[T,R]],3:[[L,R]],4:[[R,B]],5:[[L,T],[R,B]],6:[[T,B]],7:[[L,B]],8:[[B,L]],9:[[B,T]],10:[[T,R],[B,L]],11:[[B,R]],12:[[R,L]],13:[[R,T]],14:[[T,L]]}[n]
  for(const [p,q] of go)add(p,q)
}
const loops=[]
while(next.size){
  const [start]=next.keys(),loop=[]
  let k=start
  while(next.has(k)){const q=next.get(k);loop.push(pts.get(k));next.delete(k);k=key(...q)}
  if(loop.length>8)loops.push(loop)
}
// Straighten: keep only points that matter by more than half a pixel.
function thin(list,tol){
  if(list.length<3)return list
  const [a,b]=[list[0],list.at(-1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1
  let far=0,i=0
  for(let k=1;k<list.length-1;k++){const p=list[k],d=l<1e-6?Math.hypot(p[0]-a[0],p[1]-a[1]):Math.abs((p[0]-a[0])*dy-(p[1]-a[1])*dx)/l;if(d>far){far=d;i=k}}
  return far<tol?[a,b]:[...thin(list.slice(0,i+1),tol).slice(0,-1),...thin(list.slice(i),tol)]
}
const area=l=>l.reduce((s,p,i)=>{const q=l[(i+1)%l.length];return s+p[0]*q[1]-q[0]*p[1]},0)/2
const slim=loops.map(l=>{const h=l.length>>1;return [...thin(l.slice(0,h+1),.62).slice(0,-1),...thin([...l.slice(h),l[0]],.62).slice(0,-1)]}).filter(l=>l.length>2&&Math.abs(area(l))>14)
const inside=(p,l)=>{let c=false;for(let i=0,j=l.length-1;i<l.length;j=i++){const [x,y]=l[i],[u,v]=l[j];if(y>p[1]!==v>p[1]&&p[0]<(u-x)*(p[1]-y)/(v-y)+x)c=!c}return c}
const sign=Math.sign(area(slim.reduce((a,b)=>Math.abs(area(a))>Math.abs(area(b))?a:b)))
const outer=slim.filter(l=>Math.sign(area(l))===sign),holes=slim.filter(l=>Math.sign(area(l))!==sign)
const xs=slim.flat().map(p=>p[0]),ys=slim.flat().map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys)
// One unit is the full width of the line, centred, height upwards.
const unit=([x,y])=>[+((x-(x0+x1)/2)/(x1-x0)).toFixed(5),+((y1-y)/(x1-x0)).toFixed(5)]
const shapes=outer.map(o=>{
  const mine=holes.filter(h=>inside(h[0],o)&&!outer.some(p=>p!==o&&inside(h[0],p)&&inside(p[0],o)))
  const flat=[o,...mine].flat(),tri=ShapeUtils.triangulateShape(o.map(p=>new Vector2(...p)),mine.map(h=>h.map(p=>new Vector2(...p))))
  return {points:flat.map(unit),loops:[o,...mine].map(l=>l.length),faces:tri}
})
writeFileSync(here+'letters.json',JSON.stringify({text:'ছাত্র-শিক্ষক কেন্দ্র মিলনায়তন',height:+((y1-y0)/(x1-x0)).toFixed(5),shapes}))
console.log(shapes.length,'shapes',shapes.reduce((s,o)=>s+o.faces.length,0),'front faces',shapes.reduce((s,o)=>s+o.points.length,0),'points, height',(y1-y0)/(x1-x0))
