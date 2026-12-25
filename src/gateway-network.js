import {places} from './city.js'
import {drives,shuttleAt,stretch} from './gateway-paths.js'
import {paving,bench,cream,steel,green,red,white} from './neighborhood-kit.js'
import {counter,sign} from './airport-rail-kit.js'

// Selected points from the same OpenStreetMap corridor as streets.json.
// Offset the first and last tracks to the playable platform centres.
const trace=[
  [816,-10282],[866,-10216],[989,-10066],[1296,-9666],[1594,-9266],[1731,-9066],
  [1832,-8866],[1904,-8666],[1949,-8466],[1980,-8266],[2063,-7666],[2091,-7466],
  [2117,-7266],[2093,-7066],[1984,-6866],[1880,-6770],[1740,-6666],[1070,-6200],
  [602,-5866],[475,-5770],[386,-5666],[332,-5563],[290,-5466],[257,-5266],
  [192,-4866],[131,-4466],[88,-3986],[21,-3666],[-104,-2866],[-248,-1866],
  [-394,-866],[-499,-249],[-565,134],[-575,334],[-596,534],[-584,665],
  [-559,734],[-510,804],[-410,877],[-210,926],[990,1106],[2190,1290],
  [2290,1312],[2390,1355],[2490,1426],[2590,1525],[2655,1635],[2685,1734],
  [2705,1940],[2709,2167],[2679,2424],[2665,2745],[2665,3119]
]
export const railStops=[
  ['airport-rail','Biman Bandar','বিমানবন্দর',0,[0,-11.7]],
  ['cantonment-rail','Cantonment','ক্যান্টনমেন্ট',17,[0,-.4]],
  ['banani-rail','Banani','বনানী',26,[0,-.4]],
  ['tejgaon-rail','Tejgaon','তেজগাঁও',31,[0,-.4]],
  ['kamalapur-rail','Kamalapur','কমলাপুর',52,[0,-25.8]]
].map(([id,name,bn,index,platform],order)=>({id,name,bn,index,platform,order}))
export const shuttles=[
  ['airport-rail','Biman Bandar station','বিমানবন্দর স্টেশন'],
  ['airport-mosque','Airport mosque','বিমানবন্দর মসজিদ'],
  ['t2','Terminal 2','টার্মিনাল ২',[54,49]],
  ['t1','Terminal 1','টার্মিনাল ১',[-54,49]],
  ['terminal-3','Terminal 3','টার্মিনাল ৩']
].map(([id,name,bn,spot])=>({id,name,bn,spot}))
export function stopTarget(g,id){
  const stop=shuttles.find(a=>a.id===id)
  if(!stop?.spot)return g.landmarks.byId.get(id).target
  const a=g.landmarks.byId.get('airport')
  return {...a.target,...a.world(stop.spot),spot:stop.spot,name:stop.name}
}
// The two published commuter stopping patterns are combined for the game.
let local
export function commuter(){
  if(!local){
    const line=stretch(trace,6)
    const stops=railStops.map(({index})=>{
      const [x,z]=trace[index],d=p=>(p.x-x)**2+(p.z-z)**2
      return line.reduce((a,b)=>d(a)<d(b)?a:b).at
    })
    local={line,stops}
  }
  return local
}
// Keep generated buildings clear of the adapted track, including on
// sections sharing a projected centreline with the elevated expressway.
const trackCells=new Map(),rail=commuter().line
for(let i=0;i<rail.length-1;i+=6){
  const {x,z}=rail[i],{x:u,z:v}=rail[Math.min(i+6,rail.length-1)]
  const dx=u-x,dz=v-z
  const segment={x,z,dx,dz,length2:dx*dx+dz*dz}
  for(let a=Math.floor((Math.min(x,u)-50)/128);a<=Math.floor((Math.max(x,u)+50)/128);a++)
    for(let b=Math.floor((Math.min(z,v)-50)/128);b<=Math.floor((Math.max(z,v)+50)/128);b++){
      const cell=a*10000+b
      if(!trackCells.has(cell))trackCells.set(cell,[])
      trackCells.get(cell).push(segment)
    }
}
export function onRail(x,z,r=0){
  const segments=trackCells.get(Math.floor(x/128)*10000+Math.floor(z/128))
  return segments?.some(p=>{
    const t=Math.max(0,Math.min(1,((x-p.x)*p.dx+(z-p.z)*p.dz)/p.length2))
    return (x-p.x-p.dx*t)**2+(z-p.z-p.dz*t)**2<(5+r)**2
  })
}
export function commuterFare(a,b){return 10+5*Math.abs(a.order-b.order)}

function pavilion(b,a){
  paving(b,a)
  b.box(0,4.58,.3,31.9,.16,9.85,0x30587b,'metal')
  b.box(0,4.46,5.14,31.92,.29,.22,cream)
  for(let i=-14;i<=14;i+=4){
    for(const z of [-1.91,3.8]){
      b.solid(i,0,z,.22,4.55,.22,steel,'metal')
      b.box(i,0,z,.34,.88,.34,red,'tile')
      for(const s of [-1,1])b.beam(i,3.55,z,i+1.15*s,4.48,z,.064,steel)
    }
    b.box(i,4.38,1,.135,.183,8.1,steel)
    b.box(i,4.35,1.6,.14,.077,1.77,white,'light')
  }
  for(const z of [-4.5,-3]){
    b.box(0,.045,z,31.95,.084,.1,steel,'metal')
    if(z===-4.5)for(let i=-15;i<=15;i+=.74)b.box(i,0,-3.75,.21,.07,2.44,0x624432,'wood')
  }
  b.block(0,.01,-4.24,32,3.7,3.5)
  b.box(0,.002,-1.56,31.96,.05,.18,0xf8c43e,'tile')
  for(const i of [-12,8,12])bench(b,i,1)
  counter(b,-6.4,.74,'টিকিট   •   TICKETS',green,1)
  sign(b,0,3.12,4,6.37,1.24,a.bn+'\n'+a.name.toUpperCase())
  sign(b,7.7,2.55,1,6,.69,'↑   প্ল্যাটফর্ম    •    PLATFORM',red)
  for(const [x,z] of [[-5,2.97],[3.2,-.31],[10,3],[6.31,1.7]])b.person(x,z,.24)
}
export const intermediate=[
  [1072.16,-6196.93,.61],[92,-3986,1.43],[-503,-249,-1.72]
].map(([x,z,yaw],i)=>{
  const {id,name,bn}=railStops[i+1]
  return {id,name:name+' Railway Station',bn,x,z,yaw,w:32,d:12,build:pavilion,spawn:[0,5.4],meet:[2.6,4.14]}
})
export function interchange(g){
  const a=g.landmarks.current
  if(!a||!a.contains(g.pos.x,g.pos.z,2))return null
  if(a.id==='airport'){
    const [x]=a.local(g.pos.x,g.pos.z)
    return Math.abs(x)<25?'airport':x>0?'t2':'t1'
  }
  if(a.gateway||railStops.some(s=>s.id===a.id))return a.id
  return null
}
export function travelCards(g){
  const id=interchange(g),origin=railStops.find(s=>s.id===id)
  const rows=[],add=(key,label,description)=>rows.push({id:'link-'+key,label,description})
  if(origin){
    const dests=railStops.filter(s=>s!==origin).sort((a,b)=>Math.abs(b.order-origin.order)-Math.abs(a.order-origin.order))
    for(const stop of dests){
      const n=Math.abs(stop.order-origin.order)
      add('train-'+stop.id,stop.name+'  ·  ৳'+commuterFare(origin,stop),
        'লোকাল ট্রেন  ·  '+origin.bn+' → '+stop.bn+'   /   '+n+(n===1?' stop':' stops'))
    }
  }
  if(Object.hasOwn(shuttleAt,id)){
    for(const stop of shuttles)if(stop.id!==id){
      add('shuttle-'+stop.id,stop.name+'  ·  Free','বিমানবন্দর শাটল  /  Airport shuttle  ·  '+stop.bn)
    }
    add('drive','Drive the Terminal 3 flyover','Pick up a loaner sedan on the airport approach. Follow the signs to departures.')
  }
  if(!id){
    add('visit-airport-rail','Airport shuttle & commuter rail','Visit Biman Bandar station for trains to Kamalapur and all three terminals by bus.')
    add('visit-terminal-3','Shahjalal · Terminal 3','Visit the arrivals hall, departures gallery and ground transport desk.')
  }
  if(g.waypoint&&Number.isFinite(g.waypoint.x)&&Number.isFinite(g.waypoint.z))
    add('pin','Ride to '+(g.waypoint.name||'map pin')+'  ·  ৳30','নগর সংযোগ  /  Feeder bus to the nearest public road')
  if(id)for(const p of places){
    add('area-'+p.id,p.name+'  ·  ৳30','নগর সংযোগ  /  City feeder  ·  Drop off in '+p.name)
  }
  return rows
}
export function planRide(g,key){
  const id=interchange(g)
  if(key.startsWith('train-')){
    const a=railStops.find(s=>s.id===id),b=railStops.find(s=>s.id===key.slice(6))
    if(!a||!b||a===b)return
    const {line,stops}=commuter(),start=stops[a.order],end=stops[b.order]
    const via=railStops.map(s=>({...s,at:stops[s.order]})).filter(s=>s.at>Math.min(start,end)&&s.at<Math.max(start,end))
    if(end<start)via.reverse()
    return {line,start,end,via,train:true,from:a.name,to:b.name,fare:commuterFare(a,b),minutes:8*Math.abs(a.order-b.order),
      arrival:{...stopTarget(g,b.id),spot:b.platform,turn:Math.PI}}
  }
  if(key.startsWith('shuttle-')){
    const stop=shuttles.find(s=>s.id===key.slice(8))
    if(!stop||id===stop.id||!Object.hasOwn(shuttleAt,id))return
    return {line:drives[0],start:shuttleAt[id],end:shuttleAt[stop.id],from:shuttles.find(s=>s.id===id)?.name||'Shahjalal',
      to:stop.name,bn:stop.bn,arrival:stopTarget(g,stop.id),fare:0,minutes:6,shuttle:true}
  }
  const area=key.startsWith('area-')&&places.find(p=>String(p.id)===key.slice(5))
  const target=area?g.city.spawn(area.id):key==='pin'?g.waypoint:null
  if(!target||!Number.isFinite(target.x)||!Number.isFinite(target.z))return
  const fromAirport=Object.hasOwn(shuttleAt,id)
  const drive=drives[0],south=id==='terminal-3'
  const pos=fromAirport?drive[south?drive.length-1:0]:g.pos
  const trip=g.city.route(pos,target).slice(1,-1)
  if(trip.length<2)return
  const points=trip.filter((p,i)=>!i||Math.hypot(p.x-trip[i-1].x,p.z-trip[i-1].z)>.1)
  if(points.length<2)return
  // Limit tangent handles on sharp turns from an arterial to an alley.
  // A long unbroken street can otherwise pull the bus inside a nearby lot.
  const anchors=[]
  if(fromAirport){
    const curb=shuttleAt[id]
    const approach=south?drive.filter(p=>p.at>=curb):drive.filter(p=>p.at<=curb).reverse()
    for(const p of approach)anchors.push([p.x,p.z,p.y])
  }
  if(!fromAirport||Math.hypot(pos.x-points[0].x,pos.z-points[0].z)>.1)
    anchors.push([points[0].x,points[0].z])
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],dx=b.x-a.x,dz=b.z-a.z
    const n=Math.ceil(Math.hypot(dx,dz)/9)
    for(let j=1;j<=n;j++)anchors.push([a.x+dx*j/n,a.z+dz*j/n])
  }
  const line=stretch(anchors,3)
  const end=line.at(-1).at
  if(end<10)return
  return {line,start:0,end,from:g.city.district(g.pos),to:target.name||g.city.district(target),
    arrival:{...target},fare:30,minutes:Math.max(2,Math.ceil(end/300))}
}
