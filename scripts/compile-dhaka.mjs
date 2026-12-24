// Rebuild the offline derived database. Cache only the 66 vector tiles in
// the playable bounds. The shipped game reads public/dhaka/streets.json.
import {readFileSync,writeFileSync,existsSync,mkdirSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {VectorTile} from '@mapbox/vector-tile'
import {PbfReader} from 'pbf'
import RBush from 'rbush'
const root='tmp/osm/'
mkdirSync(root,{recursive:true})
const meta=root+'free.json'
if(!existsSync(meta))execFileSync('curl',['-fsSL','--compressed','https://tiles.openfreemap.org/planet','-o',meta])
const tileURL=JSON.parse(readFileSync(meta)).tiles[0]
const φ=23.76*Math.PI/180
const scale=40075016.686*Math.cos(φ)/16384
const x0=(90.4+180)*16384/360,z0=(1-Math.asinh(Math.tan(φ))/Math.PI)*8192
const X=x=>Math.round((x-x0)*scale),Z=z=>Math.round((z-z0)*scale)
const bounds=[X(12303),Z(7071),X(12309),Z(7082)]
const points=[],roads=[],green=[],water=[],labels=[],rails=[],streetNames=[],types=['minor','tertiary','secondary','primary','trunk','motorway']
const names=new Set()
const nameOf=p=>p.name_en||p['name:en']||p['name:latin']||p.name||''
function clip(a,b,c,d){
  const x=c-a,z=d-b
  let u=0,v=1
  for(const [p,q] of [[-x,a],[x,4096-a],[-z,b],[z,4096-b]]){
    if(!p&&q<0)return
    if(p<0)u=Math.max(u,q/p)
    if(p>0)v=Math.min(v,q/p)
  }
  return u<v?[a+u*x,b+u*z,a+v*x,b+v*z]:null
}
const box=(a,b,x,z)=>({minX:Math.min(a,x),maxX:Math.max(a,x),minY:Math.min(b,z),maxY:Math.max(b,z)})
for(let x=12303;x<=12308;x++)for(let y=7071;y<=7081;y++){
  const file=root+x+'-'+y+'.pbf'
  if(!existsSync(file))execFileSync('curl',['-fsSL','--compressed','--retry','2',tileURL.replace('{z}',14).replace('{x}',x).replace('{y}',y),'-o',file])
  const layers=new VectorTile(new PbfReader(readFileSync(file))).layers
  const tx=a=>X(x+a/4096),tz=a=>Z(y+a/4096)
  for(const key of ['transportation_name','transportation','place','water','landcover','landuse','park']){
    const l=layers[key]
    if(!l)continue
    for(let i=0;i<l.length;i++){
      const f=l.feature(i),p=f.properties,kind=types.indexOf(p.class)
      if(key==='transportation'&&kind<0&&p.class!=='rail')continue
      if(key==='landcover'&&!['grass','wood','forest','farmland'].includes(p.class))continue
      if(key==='landuse'&&!['pitch','recreation_ground','stadium','playground','park','garden','cemetery'].includes(p.class))continue
      if(key==='water'&&p.class==='swimming_pool')continue
      for(const line of f.loadGeometry()){
        if(key==='place'&&f.type===1){
          const n=nameOf(p)
          if(n&&!names.has(n)&&p.class==='suburb'){names.add(n);labels.push([tx(line[0].x),tz(line[0].y),n])}
        }else if(f.type===3){
          if(key.startsWith('transportation'))continue
          const poly=line.flatMap(v=>[tx(v.x),tz(v.y)])
          if(poly.length<8)continue
          let area=0
          for(let i=2;i<poly.length;i+=2)area+=poly[i-2]*poly[i+1]-poly[i]*poly[i-1]
          if(area>1200)(key==='water'?water:green).push(poly)
        }else if(f.type===2){
          if(p.class==='rail'){rails.push(line.flatMap(v=>[tx(v.x),tz(v.y)]));continue}
          if(kind<0)continue
          for(let j=1;j<line.length;j++){
            const r=clip(line[j-1].x,line[j-1].y,line[j].x,line[j].y)
            if(!r)continue
            const a=tx(r[0]),b=tz(r[1]),c=tx(r[2]),d=tz(r[3])
            if(a===c&&b===d)continue
            if(key==='transportation_name'){
              const name=nameOf(p)
              if(name)streetNames.push({...box(a,b,c,d),a,b,c,d,name})
            }else if(key==='transportation')roads.push([a,b,c,d,kind])
          }
        }
      }
    }
  }
}
const tree=new RBush().load(streetNames)
function distance(x,z,a,b,c,d){
  const dx=c-a,dz=d-b,k=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
  return (x-a-dx*k)**2+(z-b-dz*k)**2
}
function street(a,b,c,d){
  const x=(a+c)*.5,z=(b+d)*.5
  let best=5,name=''
  for(const candidate of tree.search(box(x-2,z-2,x+2,z+2))){
    const {a,b,c,d}=candidate,v=distance(x,z,a,b,c,d)
    if(v<best){name=candidate.name;best=v}
  }
  return name
}
const grid=new Map()
function node(x,z){
  const i=Math.floor(x/10),j=Math.floor(z/10),id=i+j*10000
  let nearest,best=6.1**2
  for(let y=j-1;y<=j+1;y++)for(let k=i-1;k<=i+1;k++)for(const p of grid.get(k+y*10000)??[]){
    const d=(p.x-x)**2+(p.z-z)**2
    if(d<best){best=d;nearest=p}
  }
  if(nearest)return nearest
  const p={x,z,links:new Map()}
  if(!grid.has(id))grid.set(id,[])
  grid.get(id).push(p);points.push(p);return p
}
const link=(a,b,kind,name)=>{
  if(a===b||a.links.has(b))return
  const edge={kind,name}
  a.links.set(b,edge);b.links.set(a,edge)
}
for(const [a,b,c,d,kind] of roads.sort((a,b)=>b[4]-a[4]))link(node(a,b),node(c,d),kind,street(a,b,c,d))
const length=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
for(let i=0;i<5;i++)for(const p of points){
  if(p.links.size===2){
    const [a,b]=p.links.keys(),e=p.links.get(a),f=p.links.get(b)
    if(length(a,b)<78&&e.kind===f.kind&&distance(p.x,p.z,a.x,a.z,b.x,b.z)<(i===0?.25:1.72**2)){
      a.links.delete(p);b.links.delete(p);p.links.clear()
      link(a,b,e.kind,e.name||f.name)
    }
  }else if(p.links.size===1){
    const [a]=p.links.keys()
    if(length(a,p)<17){p.links.clear();a.links.delete(p)}
  }
}
// Only retain the connected component reachable from central Dhaka.
let mainland=[]
for(const start of points){
  if(start.seen)continue
  const queue=[start];start.seen=true
  for(const p of queue)for(const q of p.links.keys())if(!q.seen){q.seen=true;queue.push(q)}
  if(queue.length>mainland.length)mainland=queue
}
const nodes=[],edges=[],streets=[''],lookup=new Map([['',0]])
for(const v of mainland){v.id=nodes.length/2;nodes.push(v.x,v.z)}
let metres=0
for(const a of mainland)for(const [b,e] of a.links)if(a.id<b.id){
  if(!lookup.has(e.name)){lookup.set(e.name,streets.length);streets.push(e.name)}
  edges.push(a.id,b.id,e.kind,lookup.get(e.name));metres+=length(a,b)
}
const data={source:tileURL,license:'OpenStreetMap contributors, ODbL 1.0',bounds,types,nodes,edges,metres:Math.round(metres),streets,water,green,labels,rails}
writeFileSync('public/dhaka/streets.json',JSON.stringify(data))
console.log({bounds,raw:points.length,nodes:mainland.length,edges:edges.length/4,km:metres/1000,streets:streets.length,water:water.length,green:green.length,labels:labels.length})
console.log(labels.filter(a=>/hatir|farmgate|dhanmondi|mirpur|motijheel|shahbag|badda|sadarghat|gulshan|uttara|banani|lalbag|paltan|ramna|azimpur|mohammadpur|kawran|tejgaon/i.test(a[2])).slice(0,45))

// Low-detail land and water beyond the playable boundary give geographic
// context when the atlas is zoomed all the way out. No navigation out here.
const outside={water:[],minor:[],major:[],cover:[]}
for(let x=1536;x<=1540;x++)for(let y=882;y<=886;y++){
  const file=root+x+'-'+y+'.pbf'
  if(!existsSync(file))execFileSync('curl',['-fsSL','--compressed','--retry','2',tileURL.replace('{z}',11).replace('{x}',x).replace('{y}',y),'-o',file])
  const layers=new VectorTile(new PbfReader(readFileSync(file))).layers
  for(const k of ['water','landcover','transportation']){
    const l=layers[k];if(!l)continue
    for(let i=0;i<l.length;i++){
      const f=l.feature(i),p=f.properties,kind=types.indexOf(p.class)
      if(k==='transportation'&&kind<1)continue
      const group=k==='water'?outside.water:k==='landcover'?outside.cover:kind>2?outside.major:outside.minor
      for(const line of f.loadGeometry()){
        const ps=line.flatMap(v=>[X((x+v.x/4096)*8),Z((y+v.y/4096)*8)])
        if(!ps.some((v,i)=>!(i%2)&&Math.abs(v)<22800&&Math.abs(ps[i+1]+3900)<24900))continue
        group.push(ps)
      }
    }
  }
}
writeFileSync('public/dhaka/context.json',JSON.stringify(outside))
