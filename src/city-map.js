import {field as clubPoint,yaw as clubYaw} from './flight-runway.js'
import {drawMetro,drawStations,entrances,metroColor,metroGlyph,metroRows} from './metro-map.js'
import {concourses,facilityIcons} from './gateway-map.js'
import {shuttles,stopTarget} from './gateway-network.js'
import {drives} from './gateway-paths.js'
import {places} from './city.js'
import {areaLabels} from './nikunja-names.js'
import {clamp,dist} from './routes.js'
import {symbol} from './map.js'
import * as footprints from './city-build-footprints.js'
import {navigationPoint,playerRoute} from './navigation.js'
import {mapDestinations} from './place-search.js'
import {banglaDigits,districtName,streetNames} from './navigation-search-names.js'
import {mapDistance,mountPlaceSearch} from './navigation-search-box.js'
import './city-map.css'

const OFFWHITE='#fff3dc',INK='#06181c',GOLD='#ffba57',MINT='#72ebd2'
const font=size=>'700 '+size+'px "Barlow Condensed","Noto Sans Bengali",sans-serif'
const objects=new WeakMap()
function path(p,line){
  p.moveTo(line[0],line[1])
  for(let j=2;j<line.length;j+=2)p.lineTo(line[j],line[j+1])
}
function drawApproach(path){
  for(const line of drives){
    path.moveTo(line[0].x,line[0].z)
    for(const p of line)path.lineTo(p.x,p.z)
  }
}
function features(city){
  if(objects.has(city))return objects.get(city)
  const roads=city.data.types.map(()=>new Path2D()),water=new Path2D(),land=new Path2D(),rails=new Path2D()
  for(const {start:a,end:b,rank} of city.segments){roads[rank].moveTo(a.x,a.z);roads[rank].lineTo(b.x,b.z)}
  drawApproach(roads[2])
  for(const p of city.data.water)path(water,p)
  for(const p of city.data.green)path(land,p)
  for(const p of city.data.rails)path(rails,p)
  const outside={}
  for(const [key,lines] of Object.entries(city.data.context)){
    outside[key]=new Path2D()
    for(const line of lines)path(outside[key],line)
  }
  const cache={water,land,roads,rails,outside}
  objects.set(city,cache);return cache
}
function stroke(c,line,color,w){
  c.lineWidth=w;c.strokeStyle=color;c.stroke(line)
}
function mapBase(c,g,x,z,scale,angle,w,h,mini=false){
  const city=g.city,atlas=features(city)
  const project=p=>[(p.x-x)*scale+w/2,(p.z-z)*scale+h/2]
  const r=Math.max(w,h)*.72/scale
  c.fillStyle='#172c30';c.fillRect(0,0,w,h)
  c.save()
  c.translate(w/2,h/2);c.rotate(angle);c.scale(scale,scale);c.translate(-x,-z)
  const [a,b,d,e]=city.data.bounds
  if(!mini){
    const o=atlas.outside
    c.fillStyle='#223735';c.fill(o.cover)
    c.fillStyle='#0b3a49';c.fill(o.water)
    stroke(c,o.minor,'#364b4b',1.1/scale);stroke(c,o.major,'#526462',1.7/scale)
  }
  c.fillStyle='#22383b';c.fillRect(a,b,d-a,e-b)
  c.lineCap='round';c.lineJoin='round'
  if(scale>.62||mini){
    c.fillStyle=mini?'#30484a':'#324a4b'
    footprints.drawBlocks(c,x,z,r)
  }
  c.fillStyle='#375d45';c.fill(atlas.land)
  stroke(c,atlas.water,'#558686',Math.max(1.1/scale,.64))
  c.fillStyle='#0a5061';c.fill(atlas.water)
  if(!mini){
    c.setLineDash([5/scale,4/scale]);stroke(c,atlas.rails,'#6a8380',1.1/scale);c.setLineDash([])
  }
  const segmentColors=['#748481','#8ea39e','#c0c9b9','#e5d6b3','#edc887','#e29e67']
  const widths=[7,10,13,16,18,17]
  const visible=r>1500?null:city.nearby(x,z,r)
  const lines=visible?widths.map(()=>new Path2D()):atlas.roads
  if(visible)for(const e of visible){
    const l=lines[e.rank]
    l.moveTo(e.start.x,e.start.z);l.lineTo(e.end.x,e.end.z)
  }
  if(visible&&z-r< -8900&&z+r> -10500)drawApproach(lines[2])
  for(let pass=0;pass<2;pass++)for(let i=0;i<6;i++){
    const width=Math.max([.83,1.8,2.6,3.45,4.15,4.4][i]/scale,widths[i])
    let col=segmentColors[i]
    if(scale<.22&&i===0)col='#49605e'
    else if(scale<.22&&i===1)col='#7f9692'
    if(!pass&&i===0&&scale<.55)continue
    stroke(c,lines[i],pass?col:INK,width+(pass?0:Math.max(1.7/scale,1.1)))
  }
  if(g.flight&&z-r< -8200&&z+r> -10200&&scale>.09){
    const start=clubPoint(0,120)
    c.save()
    c.translate(start.x,start.z);c.rotate(-clubYaw)
    c.fillStyle='#14262a';c.fillRect(-22,-880,44,1760)
    c.lineWidth=1.9/scale;c.strokeStyle='#9fc8c6';c.strokeRect(-21,-879,42,1758)
    c.fillStyle='#b0d9ce'
    for(let dz=-850;dz<867;dz+=46)c.fillRect(-1.35/scale,dz,2.7/scale,25)
    c.fillStyle='#f0b970';c.fillRect(-93,-97,34,34)
    c.restore()
  }
  concourses(c,g,x,z,scale,r,mini)
  drawMetro(c,x,z,r,scale)
  if(scale>.96){
    c.setLineDash([3.7,4])
    for(const l of lines.slice(1))stroke(c,l,'#23393866',.76)
    c.setLineDash([])
  }
  c.restore()
  return project
}
function routeLine(c,points,m,size=1){
  if(points.length<2)return
  const p=new Path2D()
  for(const [i,[x,y]] of points.entries())if(i===0)p.moveTo(x,y);else p.lineTo(x,y)
  c.lineCap='round';c.lineJoin='round'
  stroke(c,p,'#391e12',m?17:11*size);stroke(c,p,'#ff8b23',m?11:7*size)
  stroke(c,p,'#ffdb8b',m?3:1.8*size)
}
function badge(c,x,y,color,r){
  c.beginPath();c.arc(x,y,r,0,Math.PI*2)
  c.fillStyle=color;c.fill()
}
const placesIcons={
  plane:{color:'#a9d9ff',kind:'plane'},helicopter:{color:'#a9d9ff',kind:'helicopter'},
  cycle:{color:'#84efaf',kind:'cycle'},dining:{color:'#ffbb74',kind:'dining'},
  metro:{color:metroColor,kind:'metro'}
}
const glyphs={
  plane:'M0 -11V10M-10 2L0 -4L10 2M-4 10L0 8L4 10',
  helicopter:'M-8 -9H8M0 -9V-5M-10 -5L-5 1H8Q7 -5 1 -5H-5V1M3 1V6M-2 1V6M-6 6H8',
  cycle:'M-3 4A4 4 0 1 1 -11 4A4 4 0 1 1 -3 4M11 4A4 4 0 1 1 3 4A4 4 0 1 1 11 4M-7 4L-3 -4H4L-1 4H-7M-1 4L-4 -7M-6 -7H-2M7 4L3 -8H6',
  dining:'M-8 -10V-3Q-5 1 -2 -3V-10M-5 -10V10M7 10V-10Q2 -7 3 1H7',
  metro:metroGlyph,
  tea:'M-9 -4H5V1Q5 7 0 7H-4Q-9 7 -9 1ZM5 -3H7Q13 0 7 3H5M-9 10H7M-5 -8V-10M1 -8V-10',
  tech:'M-6 -10H6V10H-6ZM-1 6H1',
  garage:'M-10 6L-2 -2Q-4 -10 5 -10L1 -6L6 -1L10 -5Q10 4 2 2L-6 10Z',
  pharmacy:'M-3 -10H3V-3H10V3H3V10H-3V3H-10V-3H-3Z',
  books:'M0 8Q-4 5 -10 6V-9Q-3 -9 0 -6Q3 -9 10 -9V6Q4 5 0 8V-6',
  tailor:'M-4 4L9 -9M4 4L-9 -9M-3 7A3 3 0 1 1 -9 7A3 3 0 1 1 -3 7M9 7A3 3 0 1 1 3 7A3 3 0 1 1 9 7',
  bakery:'M-10 8V-3H10V8ZM-10 1Q-8 -1 -5 1T0 1T5 1T10 1M-5 -7V-9M0 -7V-9M5 -7V-9',
  gym:'M-10 -4V4M-6 -8V8M-6 0H6M6 -8V8M10 -4V4',
  hotel:'M-10 -8V7M-10 3H10V7M-10 -2H-4V3M-1 3V-5H9V3'
}
const symbols=new Map()
function shopIcon(c,x,y,shop,size,selected=false){
  c.save();c.translate(x,y);c.scale(size,size)
  if(selected){badge(c,0,0,INK,27);badge(c,0,0,OFFWHITE,24)}
  badge(c,0,0,INK,20);badge(c,0,0,shop.color,17)
  if(!symbols.has(shop.kind))symbols.set(shop.kind,new Path2D(glyphs[shop.kind]))
  c.lineJoin=c.lineCap='round'
  stroke(c,symbols.get(shop.kind),INK,2.65)
  c.restore()
}

// The overview shows the nine flagships. Close to the ground, groups of
// neighbouring stores open up. Each pin keeps its own clickable screen area.
function shopPins(shops,project,hero,scale,selected,area,size,w,h){
  const pins=[],r=20*size
  const [hx,hy]=hero
  const placed=[{x:hx,y:hy,r:36},{x:60,y:75,r:36}]
  for(const shop of shops){
    const active=shop.id===selected
    if(!active&&(area==='primary'?(!shop.primary&&scale<.78): String(shop.district)!==area))continue
    const [u,v]=project(shop.door)
    if(u<0||v<0||u>w||v>h)continue
    const radius=active?1.35*r:r
    let x,y
    // Slide overlapping symbols one ring at a time. Leaders point back
    // to their true street positions. Screen coordinates also drive hits.
    for(let i=0;i<80;i++){
      const a=2.4*i,d=i===0?0:(1.9+(i-1)*.072)*r
      x=clamp(u+Math.cos(a)*d,radius,w-radius)
      y=clamp(v+Math.sin(a)*d,radius,h-radius)
      if(!placed.some(p=>Math.hypot(x-p.x,y-p.y)<p.r+radius+5))break
    }
    const pin={shop,x,y,u,v,active,r:radius}
    placed.push(pin);pins.push(pin)
  }
  return pins
}

function drawPins(c,pins,size,scale,w,h,hero,display){
  const avoid=pins.map(p=>({x:p.x,y:p.y,dx:p.r+6,dy:p.r+5}))
  avoid.push({x:hero[0],y:hero[1],dx:24,dy:28})
  for(const {x,y,u,v} of pins)if(Math.hypot(x-u,y-v)>size*20){
    const p=new Path2D()
    p.moveTo(x,y);p.lineTo(u,v);stroke(c,p,INK,5);stroke(c,p,OFFWHITE,2)
    badge(c,u,v,OFFWHITE,3.8)
  }
  c.save()
  for(const pin of pins){
    const {x,y,shop,active,r}=pin
    shopIcon(c,x,y,shop,size,active)
    if(scale<.75&&!active)continue
    c.font=font(Math.round(size*21))
    const name=display(shop),dx=c.measureText(name).width/2+10,dy=size*14
    for(const side of [1,-1]){
      const cy=y+side*(r+dy+6)
      if(x<dx||x>w-dx||cy<dy||cy>h-dy||avoid.some(p=>Math.abs(x-p.x)<dx+p.dx&&Math.abs(cy-p.y)<dy+p.dy))continue
      avoid.push(pin.label={x,y:cy,dx,dy})
      c.fillStyle='#06181cef';c.fillRect(x-dx,cy-dy,dx*2,dy*2)
      c.textAlign='center';c.textBaseline='middle';c.fillStyle=shop.color
      c.fillText(name,x,cy);break
    }
  }
  c.restore()
}
export function cityMini(canvas,g){
  const c=canvas.getContext('2d')
  const flying=g.flight?.active
  const scale=220/(flying?305+Math.min(410,g.pos.y*2):g.transit?.connection?157:g.type==='foot'?66:108+Math.abs(g.speed)*1.9)
  const angle=g.type==='foot'?g.camYaw:g.yaw
  c.save();c.beginPath();c.arc(220,220,220,0,2*Math.PI);c.clip()
  const campus=g.landmarks?.remote
  if(campus){
    c.fillStyle='#254539';c.fillRect(0,0,440,440)
    const [x,z]=campus.local(g.pos.x,g.pos.z)
    c.save();c.translate(220,220);c.rotate(angle-campus.yaw);c.scale(scale,scale);c.translate(-x,-z)
    c.fillStyle='#788176';c.fillRect(-campus.w/2,-campus.d/2,campus.w,campus.d)
    c.fillStyle='#e6d1a1';c.fillRect(-2,-18,4,campus.d*.5+18)
    for(const [point,color] of [[campus.spawn,'#87f5df'],[campus.meet,'#ffb84b']]){
      c.fillStyle=color;c.beginPath();c.arc(...point,2.7,0,2*Math.PI);c.fill()
    }
    c.restore()
  }else mapBase(c,g,g.pos.x,g.pos.z,scale,angle,440,440,true)
  const sn=Math.sin(angle),cs=Math.cos(angle)
  const project=p=>{
    const x=(p.x-g.pos.x)*scale,z=(p.z-g.pos.z)*scale
    return [220+cs*x-sn*z,220+sn*x+cs*z]
  }
  const shade=c.createRadialGradient(220,220,100,220,220,220)
  shade.addColorStop(0,'#03171b11');shade.addColorStop(1,'#001116be')
  c.fillStyle=shade;c.fillRect(0,0,440,440)
  const link=g.transit?.connection
  if(link?.line){
    const line=link.line,end=line.length-1
    const at=Math.round(link.at/line[end].at*end),part=[project(g.pos)]
    for(let i=at;i>=0&&i<=end&&Math.abs(i-at)<170;i+=link.sign){
      if((line[i].at-link.end)*link.sign>0)break
      part.push(project(line[i]))
    }
    routeLine(c,part,true)
  }
  if(g.waypoint&&g.path?.length)routeLine(c,[[220,220],...g.path.slice(1,26).map(project)],true)
  const near=[]
  if(!flying)for(const car of g.traffic.parked){
    let [x,y]=project(car.pos)
    const d=Math.hypot(x-220,y-220)
    if(d>219||near.some(([a,b])=>Math.hypot(a-x,b-y)<32))continue
    if(d>0&&d<47){x=220+(x-220)*47/d;y=220+(y-220)*47/d}
    symbol(c,'parked',x,y,1.11);near.push([x,y])
  }
  for(const cop of g.traffic.cops)if(cop.active)symbol(c,'police',...project(cop.pos),1.24)
  if(g.waypoint){
    const [x,y]=project(navigationPoint(g,g.waypoint)),d=Math.max(1,Math.hypot(x-220,y-220)/182)
    symbol(c,'target',220+(x-220)/d,220+(y-220)/d,1.4)
  }
  if(!flying)for(const shop of g.shops?.sites||[]){
    if(Math.abs(shop.door.x-g.pos.x)*scale>211||Math.abs(shop.door.z-g.pos.z)*scale>211)continue
    const [x,y]=project(shop.door),d=Math.hypot(x-220,y-220)
    if(d<211){
      const k=52/Math.max(.01,Math.min(d,52))
      shopIcon(c,220+(x-220)*k,220+(y-220)*k,shop,1.23)
    }
  }
  if(!campus){
    const drawPoint=(p,kind)=>{
      const [x,y]=project(p),d=Math.hypot(x-220,y-220)
      if(d<210){
        const k=54/Math.max(1,Math.min(d,54))
        shopIcon(c,220+(x-220)*k,220+(y-220)*k,placesIcons[kind],1.17)
      }
    }
    if(!flying)for(const dock of g.cycles?.docks||[])drawPoint(dock,'cycle')
    if(!flying)for(const e of entrances)drawPoint(e,'metro')
    for(const target of g.flight?.targets||[])drawPoint(target,target.kind)
    if(!flying)for(const site of g.landmarks?.sites||[])if(site.dining)drawPoint(site.entry,'dining')
  }
  facilityIcons(c,g,project)
  if(g.rally?.rival){
    const [x,y]=project(g.rally.rival),d=Math.max(1,Math.hypot(x-220,y-220)/192)
    badge(c,220+(x-220)/d,220+(y-220)/d,INK,12)
    badge(c,220+(x-220)/d,220+(y-220)/d,'#55f7d6',9)
  }
  const nx=220+sn*194,ny=220-cs*194
  badge(c,nx,ny,OFFWHITE,21);badge(c,nx,ny,INK,19)
  c.fillStyle=OFFWHITE;c.textAlign='center';c.textBaseline='middle';c.font=font(30);c.fillText('N',nx,ny)
  c.translate(220,220);c.rotate(angle-g.yaw)
  symbol(c,'hero',0,0,1.65);c.restore()
}
function drawNames(c,city,project,scale,x,z,w,h,g,pins,district,street,size,taken=[]){
  const occupied=[...pins.map(p=>({x:p.x,y:p.y,dx:p.r,dy:p.r})),...taken]
  function label(name,u,v,size,color,rotation=0,padding=14){
    if(u<15||v<18||u>w-15||v>h-18)return
    c.font=font(size)
    const length=c.measureText(name).width/2
    const dx=padding+length*Math.abs(Math.cos(rotation)),dy=size*.58+length*Math.abs(Math.sin(rotation))
    if(u<dx||u>w-dx||occupied.some(p=>Math.abs(p.x-u)<dx+p.dx&&Math.abs(p.y-v)<dy+p.dy+10))return
    occupied.push({x:u,y:v,dx,dy})
    c.save();c.translate(u,v);c.rotate(rotation)
    c.strokeStyle='#082025ee';c.lineWidth=size*.262
    c.textBaseline='middle';c.textAlign='center';c.lineJoin='round'
    c.strokeText(name,0,0);c.fillStyle=color;c.fillText(name,0,0);c.restore()
    return true
  }
  const now=city.district(g.pos),here=project(g.pos)
  occupied.push({x:here[0],y:here[1],dx:18,dy:17})
  const list=places.slice().sort((a,b)=>(b.name===now)-(a.name===now))
  for(const place of list){
    const [u,v]=project(place),major=place.id<12
    if(!major&&scale<.093)continue
    // Where the metro line has names already, the district moves aside.
    const text=district(place.name).toUpperCase(),tall=(major?32:25)*size
    c.font=font(tall)
    const aside=c.measureText(text).width/2+30*size
    for(const [a,b] of [[0,-24*size],[0,34*size],[aside,-8*size],[-aside,-8*size],[aside*1.5,-30*size],[-aside*1.5,-30*size]])
      if(label(text,u+a,v+b,tall,place.name===now?GOLD:major?OFFWHITE:'#c8d6cd'))break
  }
  // The two halves of Nikunja, by the name their people use.
  if(scale>.093)for(const [x,z,name] of areaLabels){
    const [u,v]=project({x,z})
    label(district(name).toUpperCase(),u,v,25*size,'#c8d6cd')
  }
  if(scale>.16)for(const [x,z,name] of city.data.labels){
    if(places.some(a=>a.name===name))continue
    const [u,v]=project({x,z})
    label(name,u,v,21*size,'#afc6b9')
  }
  if(scale<.36)return
  const seen=new Set()
  const roads=city.nearby(x,z,Math.max(w,h)/scale*.6).sort((a,b)=>b.rank-a.rank||b.length-a.length)
  for(const edge of roads){
    const name=edge.name
    if(!name||seen.has(name)||edge.length*scale<35)continue
    const [u,v]=project({x:edge.start.x+edge.dx*.5,z:edge.start.z+edge.dz*.5})
    const angle=Math.atan(edge.dz/edge.dx)
    if(label(street(name),u,v,(edge.rank?21:17)*size,'#f8eed6',angle,8))seen.add(name)
  }
}
export function cityMap(canvas,info,g){
  const c=canvas.getContext('2d'),city=g.city,view=canvas.parentElement
  const w=canvas.width=1680,h=canvas.height=1230
  const [west,north,east,south]=city.data.bounds
  const scaleMin=.048
  let x=clamp(g.pos.x,-1300,500),z=clamp(g.pos.z,north+4140,south-4310),scale=.144
  // Keep the HUD's current carriageway until a pin changes or guidance expires.
  const guided=g.waypoint===g.target&&g.nav?.next&&g.pathTime>0&&g.path?.length&&g.path
  let route=g.waypoint?g.rally?.path?.()||g.transit?.path?.()||g.alap?.busPath?.()||guided||playerRoute(g,g.waypoint):[]
  let drag,click,needDraw=false
  const $=id=>view.querySelector('#'+id)
  const shops=g.shops?.sites||[],flagships=shops.filter(s=>s.primary)
  const byId=new Map(shops.map(s=>[s.id,s]))
  const visited=new Set(g.visited)
  const here=city.district(g.pos)
  const areas=places.slice().sort((a,b)=>Number(b.name===here)-Number(a.name===here)||a.name.localeCompare(b.name))
  let pins=[]
  const bn=g.settings?.subtitle==='বাংলা',t=(en,local)=>bn?local:en
  const district=name=>districtName(name,bn)
  const street=name=>bn?streetNames(name).bn||name:streetNames(name).en||name
  const display=row=>bn&&row.bn||row.name
  const digits=value=>bn?banglaDigits(value):value
  const locked=!!(g.delivery||g.outings?.busy||g.alap?.busy||g.transit?.active||g.rally?.active)
  const lockedMessage=t('Finish the current job first.','আগে বর্তমান কাজ শেষ করুন।')
  const header=view.querySelector('header')
  if(bn){
    header.querySelector('h2').textContent='ঢাকা'
    header.querySelector('button').setAttribute('aria-label','ফিরুন')
    view.lang='bn'
  }
  const control=document.createElement('div')
  control.className='mapSide'
  control.innerHTML=`
    <small>${t('Current location','আপনার অবস্থান')}</small><h3 id="here"></h3><div id="hereRoad"></div>
    <div class="mapRule"></div><small>${t('Places, shops & districts','স্থান, দোকান ও এলাকা')}</small>
    <select id="shopArea" aria-label="${t('Filter shops by district','এলাকা অনুযায়ী দোকান')}"></select>
    <select id="destination" aria-label="${t('Choose a destination','গন্তব্য বাছুন')}"></select>
    <div id="visitedCount"></div>
    <small>${t('Waypoint','গন্তব্য')}</small><h3 id="toPlace"></h3><div id="toRoad"></div>
    <button id="travel" class="primary">${t('Fast travel','দ্রুত যান')} <span>→</span></button>
    <button id="clearRoute">${t('Clear route','পথ মুছুন')}</button>
    <div class="mapRule"></div>
    <div class="mapKeys"><button id="zoomIn" aria-label="${t('Zoom in','বড় করুন')}">+</button><button id="zoomOut" aria-label="${t('Zoom out','ছোট করুন')}">−</button><button id="centre">${t('My location','আমার অবস্থান')}</button><button id="allRoads">${t('All','সব')}</button></div>
    <div class="mapLegal">OpenFreeMap · © OpenMapTiles<br>© OpenStreetMap contributors · ODbL 1.0</div>`
  view.appendChild(control)
  $('here').textContent=district(here)
  $('hereRoad').textContent=street(city.nearest(g.pos.x,g.pos.z).edge.name)||t('Dhaka','ঢাকা')
  const area=$('shopArea'),destination=$('destination')
  area.add(new Option(t('Citywide · Flagships','শহরের প্রধান দোকান'),'primary'))
  for(const p of areas)area.add(new Option(district(p.name)+(p.name===here?t(' · Here',' · এখানে'):''),p.id))
  info.textContent=t('Search by name or tap the map · Filter shops by district · Drag to pan · Scroll to zoom · M to resume',
    'নাম খুঁজুন বা মানচিত্রে চাপ দিন · এলাকা অনুযায়ী দোকান বাছুন · টেনে সরান · স্ক্রল করে বড় করুন · M দিয়ে ফিরুন')
  const landmarks=g.landmarks?.sites||[]
  const extras=new Map()
  for(const point of g.flight?.targets||[])extras.set('fly-'+point.kind,{...point,flight:point.kind,
    bn:point.bn||'মেঘনা ফ্লাইং ক্লাব · '+(point.kind==='plane'?'বিমান':'হেলিকপ্টার')})
  for(const dock of g.cycles?.docks||[])extras.set('cycle-'+dock.id,{...dock.target,dock:dock.id,
    bn:districtName(dock.name,true)+' · সাইকেল ভাড়া'})
  if(g.landmarks?.byId.has('airport'))for(const {id,spot,bn} of shuttles)if(spot)
    extras.set('visit-'+id,{...stopTarget(g,id),bn})
  const destinations=mapDestinations(city,shops,landmarks,extras)
  for(const row of metroRows(g))destinations.set(row.id,row)
  const rows=[...destinations.values()]
  let landmarkPins=[]
  function menu(filter,selected=''){
    area.value=filter
    const primary=filter==='primary'
    const kinds=primary?flagships:shops.filter(s=>String(s.district)===filter)
    destination.replaceChildren(new Option(t('Choose a destination','গন্তব্য বাছুন'),''))
    function group(label,items,format=display){
      if(!items.length)return
      const list=document.createElement('optgroup')
      list.label=label
      for(const item of items)list.appendChild(new Option(format(item),item.id))
      destination.appendChild(list)
    }
    const ofKind=(...types)=>rows.filter(r=>types.includes(r.kind))
    const civic=s=>display(s)+(bn||!s.bn?'':' · '+s.bn)
    const shopLabel=showArea=>s=>display(s)+(showArea?' · '+district(places[s.district].name):'')+(visited.has(s.id)?' ✓':'')
    group(t('Flying club','ফ্লাইং ক্লাব'),ofKind('flight'))
    group(t('Restaurants & coffee','রেস্তোরাঁ ও কফি'),landmarks.filter(s=>s.dining).map(s=>({...s,id:'visit-'+s.id})),
      s=>display(s)+' · '+district(s.district)+(s.digital?' · QR':t(' · Book',' · বুকিং')))
    group(t('Bicycle hire','সাইকেল ভাড়া'),ofKind('cycle'))
    group(t('Metro Rail · MRT 6','মেট্রোরেল · এমআরটি ৬'),ofKind('metro'))
    group(t('Airport & railway','বিমানবন্দর ও রেলস্টেশন'),ofKind('airport','rail'),r=>r.point.spot?t('Shahjalal · ','শাহজালাল · ')+display(r):display(r))
    group(t('Mosques','মসজিদ'),ofKind('mosque'),civic)
    group(t('Schools & academies','স্কুল ও একাডেমি'),ofKind('school','academy'),civic)
    group(t('Landmarks','দর্শনীয় স্থান'),ofKind('landmark'))
    group(t('Private universities','বেসরকারি বিশ্ববিদ্যালয়'),ofKind('university'))
    group(t('Walk-in shops','দোকান'),kinds,shopLabel(primary))
    if(!primary)group(t('Other flagships','অন্যান্য প্রধান দোকান'),flagships.filter(s=>!kinds.includes(s)),shopLabel(true))
    group(t('Districts','এলাকা'),ofKind('district'))
    if(selected.startsWith('street-'))destination.add(new Option(display(destinations.get(selected)),selected))
    destination.value=selected
    const seen=(primary?shops:kinds).filter(s=>visited.has(s.id)).length
    $('visitedCount').textContent=digits(seen)+' / '+digits(primary?shops.length:kinds.length)+
      t(' shops visited'+(primary?' in Dhaka':' here'),' টি দোকান ঘুরেছেন')
  }
  const start=byId.get(g.waypoint?.shop)
  const selected=g.waypoint?.mapId||(g.waypoint?.flight?'fly-'+g.waypoint.flight:g.waypoint?.dock?'cycle-'+g.waypoint.dock:
    g.waypoint?.landmark?'visit-'+g.waypoint.landmark:'')
  if(selected.startsWith('street-'))destinations.set(selected,{...g.waypoint,id:selected,kind:'street',point:g.waypoint})
  menu(start&&!start.primary?String(start.district):'primary',start?.id||selected)
  area.disabled=destination.disabled=locked
  function update(){
    const point=g.waypoint
    const d=route.reduce((sum,p,i)=>sum+(i?dist(p,route[i-1]):0),0)
    const shop=byId.get(point?.shop)
    const label=point&&(point.bn||shop?.bn||g.landmarks?.byId.get(point.landmark)?.bn)
    const title=point?(bn&&label||point.name||district(city.district(point))):t('No route','পথ বাছা হয়নি')
    $('toPlace').textContent=$('toPlace').title=title
    const road=point&&street(city.nearest(point.x,point.z).edge.name)
    const length=route.length?mapDistance(d,bn):t('Road closed · No route','রাস্তা বন্ধ · পথ নেই')
    $('toRoad').textContent=point?[length,shop?district(places[shop.district].name):'',road!==title&&road].filter(Boolean).join(' · '):t('Choose a destination or tap the map','গন্তব্য বাছুন বা মানচিত্রে চাপ দিন')
    $('travel').disabled=!point||g.heat>0||g.knockedOut||locked
    $('clearRoute').disabled=!point||locked
    if(g.delivery)$('travel').textContent=t('Delivery in progress','ডেলিভারি চলছে')
    else if(g.alap?.busy)$('travel').textContent=t('Alap route in progress','আলাপ যাত্রা চলছে')
    else if(g.transit?.active)$('travel').textContent=t('Trip in progress','যাত্রা চলছে')
    else if(locked)$('travel').textContent=t('Activity in progress','কাজ চলছে')
    else if(g.heat>0)$('travel').textContent=t('Lose police first','আগে পুলিশ এড়ান')
  }
  function draw(){
    needDraw=false
    if(!canvas.isConnected)return
    x=clamp(x,west,east);z=clamp(z,north,south)
    const project=mapBase(c,g,x,z,scale,0,w,h)
    const size=clamp(830/(canvas.clientWidth||800),1.15,2.3)
    pins=shopPins(shops,project,project(g.pos),scale,g.waypoint?.shop,area.value,size,w,h)
    const factor=Math.max(1,size*.84)
    landmarkPins=[]
    const mapped=landmarks.map(site=>['visit-'+site.id,site.target,site.dining?'dining':null,site.university,site.civic])
    for(const [id,p] of extras)if(!p.spot)mapped.push([id,p,p.flight||'cycle'])
    const radius=scale>.52?15*size:7*size,seen=scale<.14?[]:mapped
      .map(([id,target,kind,university,civic])=>[id,target,kind,university,civic,...project(target)])
      .filter(([,,,,,u,v])=>u>=0&&u<=w&&v>=0&&v<=h)
    // Station names look for room between the pins, and the names of
    // districts and streets between those.
    const taken=pins.map(p=>({x:p.x,y:p.y,dx:p.r+3,dy:p.r+3}))
    const [hx,hy]=project(g.pos);taken.push({x:hx,y:hy,dx:30*factor,dy:30*factor},{x:60,y:70,dx:50,dy:62},{x:110,y:h-60,dx:120,dy:50})
    c.font=font(19*size)
    for(const [id,,,,,u,v] of seen){
      taken.push({x:u,y:v,dx:radius+3,dy:radius+3})
      if(scale>.52)taken.push({x:u,y:v+radius+3+12.5*size,dx:c.measureText(display(destinations.get(id))).width/2+8,dy:12.5*size})
    }
    const metro=drawStations(c,g,project,scale,{size:factor,css:w/(canvas.clientWidth||800),w,h,bn,taken,icon:(c,u,v,k)=>shopIcon(c,u,v,placesIcons.metro,k)})
    drawNames(c,city,project,scale,x,z,w,h,g,pins,district,street,factor,[...taken.slice(pins.length),...metro.used])
    landmarkPins.push(...metro.hits)
    for(const [id,target,kind,university,civic,u,v] of seen){
      if(kind)shopIcon(c,u,v,placesIcons[kind],size*(scale>.52?.9:.63))
      else{
        badge(c,u,v,INK,radius+3);badge(c,u,v,university?'#bda8ff':civic==='mosque'?'#8aedd8':civic?'#ffd585':MINT,radius)
        if(scale>.52){
          c.save();c.font=font(19*size);c.textAlign='center';c.fillStyle=INK;c.fillText(civic==='mosque'?'☾':civic?'অ':'◆',u,v+7*size);c.restore()
        }
      }
      if(scale>.52){
        c.save();c.font=font(19*size);c.textAlign='center';c.fillStyle=INK
        const name=display(destinations.get(id)),tw=c.measureText(name).width
        c.fillRect(u-tw/2-6,v+radius+3,tw+12,25*size)
        c.fillStyle=OFFWHITE;c.fillText(name,u,v+radius+3+19*size);c.restore()
      }
      landmarkPins.push({u,v,radius:kind?Math.max(radius,12*size):radius,id,target})
    }
    for(const car of g.traffic.parked)if(scale>.6&&dist(car.pos,g.pos)*scale>36)symbol(c,'parked',...project(car.pos),1.22)
    metro.letterDoors()
    routeLine(c,route.map(project),false,factor)
    if(g.waypoint)symbol(c,'target',...project(navigationPoint(g,g.waypoint)),1.63*factor)
    for(const cop of g.traffic.cops)if(cop.active)symbol(c,'police',...project(cop.pos),1.3)
    drawPins(c,pins,size,scale,w,h,project(g.pos),display)
    const [px,py]=project(g.pos)
    c.save();c.translate(px,py);c.rotate(-g.yaw);badge(c,0,0,'#71eadc45',37*factor);symbol(c,'hero',0,0,1.29*factor);c.restore()
    const northGradient=c.createLinearGradient(0,h,0,h-141)
    northGradient.addColorStop(0,'#031318aa');northGradient.addColorStop(1,'#03131800')
    c.fillStyle=northGradient;c.fillRect(0,h-150,w,150)
    badge(c,60,75,INK,32);symbol(c,'hero',60,75,1)
    c.fillStyle=OFFWHITE;c.font=font(26);c.fillText('N',53,32)
    const metres=[2000,1000,500,250,100,50,25,10].find(v=>v*scale<=170)||10
    const bar=new Path2D();bar.moveTo(36,h-43);bar.lineTo(36,h-34);bar.lineTo(36+metres*scale,h-34);bar.lineTo(36+metres*scale,h-43)
    stroke(c,bar,OFFWHITE,3.4)
    c.font=font(26*factor);c.fillText(mapDistance(metres,bn),36,h-57)
    c.textAlign='right';c.font=font(23*factor);c.fillStyle='#dbece5';c.fillText(Math.round(city.data.metres/1000).toLocaleString(bn?'bn':'en')+t(' KM  /  ROAD NETWORK',' কিমি  /  সড়ক নেটওয়ার্ক'),w-30,h-32);c.textAlign='left'
  }
  function redraw(){if(!needDraw){needDraw=true;requestAnimationFrame(draw)}}
  function set(point,mapId){
    if(locked){info.textContent=lockedMessage;return}
    g.waypoint=point?{x:point.x,z:point.z,yaw:point.yaw,flight:point.flight,dock:point.dock,shop:point.shop,landmark:point.landmark,spot:point.spot,name:point.name,bn:destinations.get(mapId)?.bn||point.bn,mapId}:null
    route=playerRoute(g,g.waypoint)
    g.pathTime=0;update();redraw()
  }
  function pixel(e){
    const r=canvas.getBoundingClientRect()
    return [(e.clientX-r.left)*w/r.width,(e.clientY-r.top)*h/r.height]
  }
  function zoom(amount,u=w/2,v=h/2){
    const next=clamp(scale*amount,scaleMin,6)
    x+=(u-w/2)*(1/scale-1/next);z+=(v-h/2)*(1/scale-1/next)
    scale=next;redraw()
  }
  area.onchange=()=>{
    if(locked)return
    menu(area.value)
    if(area.value==='primary'){
      x=(west+east)/2;z=(north+south)/2;scale=scaleMin
    }else{
      const district=shops.filter(s=>String(s.district)===area.value)
      const xs=district.map(s=>s.door.x),zs=district.map(s=>s.door.z)
      const X=Math.min(...xs),Z=Math.min(...zs),dx=Math.max(...xs)-X,dz=Math.max(...zs)-Z
      x=X+dx/2;z=Z+dz/2
      scale=clamp(Math.min(w/(dx+100),h/(dz+100))*.81,.8,5)
    }
    redraw()
  }
  function select(row){
    if(!row||locked)return
    const {id,point:p}=row,shop=byId.get(id)
    if(row.kind==='street'){
      destinations.set(id,row)
      menu(area.value,id)
    }else if(shop){
      const filter=shop.primary&&String(shop.district)!==area.value?'primary':String(shop.district)
      if(filter!==area.value)menu(filter,id)
    }
    destination.value=id
    set(p,id)
    // A legal route can go well outside the box around its endpoints.
    let left=g.pos.x,right=left,top=g.pos.z,bottom=top
    for(const point of [p,...route]){
      left=Math.min(left,point.x);right=Math.max(right,point.x)
      top=Math.min(top,point.z);bottom=Math.max(bottom,point.z)
    }
    x=(left+right)/2;z=(top+bottom)/2
    scale=clamp(Math.min(w/(right-left+700),h/(bottom-top+700))*.77,scaleMin,.9)
  }
  destination.onchange=()=>select(destinations.get(destination.value))
  mountPlaceSearch(header,g,destinations,locked,select)
  $('zoomIn').onclick=()=>zoom(1.78);$('zoomOut').onclick=()=>zoom(.563)
  $('clearRoute').onclick=()=>{$('destination').value='';set(null)}
  $('centre').onclick=()=>{menu('primary');x=g.pos.x;z=g.pos.z;scale=1.36;redraw()}
  $('allRoads').onclick=()=>{menu('primary');x=(west+east)/2;z=(north+south)/2;scale=scaleMin;redraw()}
  $('travel').onclick=()=>{
    if(g.waypoint?.flight){
      if(g.dining?.seated)g.dining.reset()
      if(!g.flight.visit(g.waypoint.flight))info.textContent='Finish your current activity before flying.'
    }else if(g.waypoint)g.fastTravel(g.waypoint)
  }
  canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.002),...pixel(e))}
  canvas.onpointerdown=e=>{
    if(e.button!==0)return
    canvas.setPointerCapture(e.pointerId);drag=pixel(e);click=true
  }
  canvas.onpointermove=e=>{
    if(!drag)return
    const [u,v]=pixel(e),dx=u-drag[0],dz=v-drag[1]
    if(click&&Math.hypot(dx,dz)<5)return
    click=false;x-=dx/scale;z-=dz/scale;drag=[u,v]
    redraw()
  }
  canvas.onpointerup=e=>{
    if(!drag)return
    drag=null
    if(!click)return
    const [u,v]=pixel(e)
    if(locked){info.textContent=lockedMessage;return}
    $('destination').value=''
    const location={x:x+(u-w/2)/scale,z:z+(v-h/2)/scale}
    const distanceToTap=p=>Math.hypot(u-p.u,v-p.v)
    const hit=landmarkPins.filter(p=>p.dx?Math.abs(u-p.u)<p.dx&&Math.abs(v-p.v)<p.dy:distanceToTap(p)<p.radius+4)
      .sort((a,b)=>distanceToTap(a)-distanceToTap(b))[0]
    if(hit){destination.value=hit.id;set(hit.target,hit.id);return}
    const closest=(a,b)=>Math.hypot(a.x-u,a.y-v)-Math.hypot(b.x-u,b.y-v)
    const pin=pins.slice().sort(closest).find(p=>Math.hypot(p.x-u,p.y-v)<=p.r*1.28)
      ||pins.find(p=>p.label&&Math.abs(u-p.label.x)<=p.label.dx&&Math.abs(v-p.label.y)<=p.label.dy)
      ||pins.find(p=>Math.hypot(p.u-u,p.v-v)<13)
    if(pin){
      const {shop}=pin
      menu(shop.primary&&area.value==='primary'?'primary':String(shop.district),shop.id)
      set(shop.stop,shop.id);return
    }
    const point=city.nearest(location.x,location.z)
    if(point.distance>Math.max(500,26/scale)){
      info.textContent=t('Outside the playable area. Choose a highlighted road or a district.','এই এলাকা মানচিত্রের বাইরে। অন্য রাস্তা বা এলাকা বাছুন।')
      return
    }
    info.textContent=t('Select a new destination or use Fast travel   ·   Right-click to clear   ·   M to resume','নতুন গন্তব্য বাছুন বা দ্রুত যান · ডান ক্লিকে পথ মুছুন · M দিয়ে ফিরুন')
    set(point)
  }
  canvas.onlostpointercapture=()=>drag=null
  canvas.oncontextmenu=e=>{e.preventDefault();$('clearRoute').click()}
  update();draw()
}
