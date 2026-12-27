// Measures the ways between the houses of Tatibazar, Shankhari Bazar and Chawk
// and writes them down beside what the game has built there.
//
//   node scripts/compile-old-lanes.mjs          write public/dhaka/overlay/old-lanes.json
//   node scripts/compile-old-lanes.mjs --check  only compare
//
// Reads art/old-lanes/footprints.json (building outlines of OpenStreetMap
// around the three ways) and the plans of the three sites. The road graph has
// no street narrower than 7 m and stays as it is, so these ways live in a file
// of their own. A name appears only where the map has one.
import {existsSync,readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {lanes} from '../src/old-lane-plan.js'
import {shankhari} from '../src/shankhari-plan.js'

const {cos,floor,hypot,max,min,round,sin}=Math
const root=new URL('..',import.meta.url),read=path=>JSON.parse(readFileSync(new URL(path,root),'utf8'))
const cm=v=>+v.toFixed(2),dm=v=>+v.toFixed(1)

// The widest way between footprints from one point to another: half the width
// at a place is its distance to the nearest wall, and room is worth a detour.
export function widest(houses,[ax,az],[bx,bz],step=.2){
  const x0=min(ax,bx)-14,z0=min(az,bz)-14,W=round((max(ax,bx)+14-x0)/step),H=round((max(az,bz)+14-z0)/step)
  const walls=houses.flatMap(h=>h.map((p,i)=>[...h[(i||h.length)-1],...p]))
  const within=(x,z)=>houses.some(h=>{let on=false;for(let i=0,j=h.length-1;i<h.length;j=i++){const [a,b]=h[i],[c,d]=h[j];if(b>z!==d>z&&x<(c-a)*(z-b)/(d-b)+a)on=!on}return on})
  const room=new Float32Array(W*H),cost=new Float64Array(W*H).fill(Infinity),from=new Int32Array(W*H).fill(-1)
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){
    const x=x0+(i+.5)*step,z=z0+(j+.5)*step;let d=9
    if(within(x,z))d=0
    else for(const [a,b,c,e] of walls){const u=c-a,v=e-b,t=max(0,min(1,((x-a)*u+(z-b)*v)/(u*u+v*v||1)));d=min(d,hypot(x-a-t*u,z-b-t*v))}
    room[j*W+i]=d
  }
  const cell=(x,z)=>floor((z-z0)/step)*W+floor((x-x0)/step),a=cell(ax,az),b=cell(bx,bz),open=[[0,a]]
  cost[a]=0
  while(open.length){
    let k=0;for(let i=1;i<open.length;i++)if(open[i][0]<open[k][0])k=i
    const [c,q]=open[k];open[k]=open[open.length-1];open.pop()
    if(c>cost[q])continue
    if(q===b)break
    const i=q%W,j=(q-i)/W
    for(let dj=-1;dj<2;dj++)for(let di=-1;di<2;di++){
      if(!di&&!dj||i+di<0||i+di>=W||j+dj<0||j+dj>=H)continue
      const n=q+dj*W+di
      if(room[n]<.3)continue
      const v=c+hypot(di,dj)*step*(1+4/room[n]**2)
      if(v<cost[n]-1e-9){cost[n]=v;from[n]=q;open.push([v,n])}
    }
  }
  if(cost[b]===Infinity)throw Error('No way through')
  const path=[];for(let q=b;q>=0;q=from[q])path.push([x0+(q%W+.5)*step,z0+(floor(q/W)+.5)*step,room[q]*2])
  path.reverse()
  const out=[];let s=0,last=-9
  for(const [i,p] of path.entries()){
    if(i)s+=hypot(p[0]-path[i-1][0],p[1]-path[i-1][1])
    if(s-last>=3||i===path.length-1){last=s;out.push([dm(p[0]),dm(p[1]),cm(p[2])])}
  }
  return {length:dm(s),narrowest:cm(min(...path.map(p=>p[2]))),path:out}
}
// The way of a plan in the metres of the city, with its clear width.
export function built(plan){
  const {x,z,yaw}=plan.plot,c=cos(yaw),s=sin(yaw)
  return {narrowest:min(...plan.lane.map(p=>p[2])),path:plan.lane.map(([u,v,w])=>[dm(x+c*u+s*v),dm(z-s*u+c*v),w])}
}
const text={
  'tatibazar-lane':{map:'tatibazar',from:[857,5286],to:[907,5281],modes:['foot','cart','rickshaw'],pass:'One rickshaw at a time in the narrow place. Whoever meets there takes turns.',
    note:'The bend, the narrow place and the opening behind it follow the gap between the mapped houses, moved by a few metres to fit the plot. The map gives this way no name.'},
  'chawk-lane':{map:'chawk',from:[-503.5,4853],to:[-513.5,4909],modes:['foot','cart'],pass:'Handcarts in one direction at a time.',
    note:'The narrow place is built at 1.9 m. The gap between the mapped houses is 2.4 to 2.6 m there, before steps, goods and shutters. The map gives this way no name.'},
  shankhari:{map:'shankhari',from:[876,5567.3],to:[928,5570],modes:['foot'],pass:'On foot only: a corridor through a house, a yard, and a passage back to the street.',
    note:'The measured line is Shankhari Bazar Road itself between its houses. The corridor, the yard and the passage are invented after descriptions of such houses; no such way is on the map.'}
}
export function compile(){
  const data=read('art/old-lanes/footprints.json'),house=f=>f.reduce((out,v,i)=>(i%2?out[out.length-1].push(v):out.push([v]),out),[])
  return {
    about:'Old Dhaka: ways between houses that are narrower than the road graph allows. Metres of the game, x east, z south; every point is x, z, clear width. Made by scripts/compile-old-lanes.mjs.',
    source:data.source,licence:data.licence,
    lanes:Object.entries(text).map(([id,t])=>{
      const plan=id==='shankhari'?shankhari:lanes[id]
      return {id,site:id,name:null,modes:t.modes,pass:t.pass,note:t.note,measured:widest(data.footprints[t.map].map(house),t.from,t.to),built:built(plan)}
    })
  }
}
export function print(d){
  const line=o=>JSON.stringify(o)
  return '{\n"about":'+line(d.about)+',\n"source":'+line(d.source)+',\n"licence":'+line(d.licence)+',\n"lanes":[\n'+
    d.lanes.map(l=>'{"id":'+line(l.id)+',"site":'+line(l.site)+',"name":'+line(l.name)+',"modes":'+line(l.modes)+',\n"pass":'+line(l.pass)+',\n"note":'+line(l.note)+',\n"measured":'+line(l.measured)+',\n"built":'+line(l.built)+'}').join(',\n')+'\n]\n}\n'
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const path=new URL('public/dhaka/overlay/old-lanes.json',root),data=compile(),out=print(data)
  for(const l of data.lanes)console.log(l.id.padEnd(16),'measured',l.measured.length+' m, narrowest',l.measured.narrowest,'  built narrowest',l.built.narrowest)
  if(process.argv.includes('--check'))console.log(existsSync(path)&&readFileSync(path,'utf8')===out?'up to date':'differs from the file')
  else{writeFileSync(path,out);console.log('wrote',fileURLToPath(path),out.length,'bytes')}
}
