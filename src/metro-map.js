// Metro Rail on the city map: the line, all sixteen stations with their names
// at every zoom, and the entrances once streets can be told apart.
import {corridor,metroStations} from './metro-corridor.js'
import {box} from './metro-plan.js'
import {stationRooms} from './transit-platform.js'

const INK='#06181c',LINE='#35c48c',PALE='#eafff4',TEXT='#b6f5d9'
const font=size=>'700 '+size+'px "Barlow Condensed","Noto Sans Bengali",sans-serif'
export const metroGlyph='M-7 -10H7Q9 -10 9 -7V5H-9V-7Q-9 -10 -7 -10ZM-9 -2H9M-4 6L-7 11M4 6L7 11'
export const metroColor='#62dba9'

let line
const track=()=>{
  if(!line){
    line=new Path2D()
    corridor.forEach(([x,z],i)=>i?line.lineTo(x,z):line.moveTo(x,z))
  }
  return line
}
const stroke=(c,p,color,w)=>{c.lineWidth=w;c.strokeStyle=color;c.stroke(p)}
// In metres, below everything that has a name. From afar a line of constant
// width; close by the deck in its real width, with the street visible below.
export function drawMetro(c,x,z,r,scale){
  c.lineCap='round';c.lineJoin='round'
  if(scale<.62){
    stroke(c,track(),INK,8/scale);stroke(c,track(),LINE,4.6/scale)
    return
  }
  c.save();c.globalAlpha=.5;stroke(c,track(),'#1f7a5c',8.9);c.restore()
  stroke(c,track(),LINE,Math.max(1.1,2.6/scale))
  for(const s of metroStations){
    if(Math.abs(s.x-x)>r+80||Math.abs(s.z-z)>r+80)continue
    c.save();c.translate(s.x,s.z);c.rotate(-s.yaw)
    c.globalAlpha=.82;c.fillStyle='#d9efe3';c.fillRect(-box.wall,-box.half,box.wall*2,box.half*2)
    c.globalAlpha=1;c.lineWidth=Math.max(.5,1.8/scale);c.strokeStyle='#14815e';c.strokeRect(-box.wall,-box.half,box.wall*2,box.half*2)
    c.restore()
    for(const q of stationRooms(s).plan.gates){
      const a=q.at(q.top,-q.reach),b=q.at(q.top,1.4),d=q.at(0,1.4)
      c.beginPath();c.moveTo(a.x,a.z);c.lineTo(b.x,b.z);c.lineTo(d.x,d.z)
      c.lineWidth=Math.max(2.8,3.4/scale);c.strokeStyle='#d9efe3';c.stroke()
    }
  }
}

// Every entrance with its letter, as on the signs.
export const entrances=metroStations.flatMap(station=>stationRooms(station).plan.gates.map(gate=>
  ({station,gate,letter:gate.side>0?0:1,x:gate.door.x,z:gate.door.z})))
export const letters=[['A','B'],['ক','খ']]

// Where a route to a station ends: before the door for somebody on foot, in
// the lane along the pavement for a driver.
export function metroTarget(g,station,gate){
  const {plan}=stationRooms(station)
  gate??=plan.gates.reduce((a,b)=>Math.hypot(b.door.x-g.pos.x,b.door.z-g.pos.z)<Math.hypot(a.door.x-g.pos.x,a.door.z-g.pos.z)?b:a)
  const o=gate.at(0,0),n=gate.at(0,1),nx=n.x-o.x,nz=n.z-o.z
  const p=g.type==='foot'?gate.at(-.3,-1.5):gate.at(-1,-4.6)
  return {x:p.x,z:p.z,yaw:g.type==='foot'?Math.atan2(-nx,-nz):Math.atan2(nz,-nx),name:station.name+' metro',bn:station.bn+' মেট্রো'}
}
// Rows for the list of destinations and for the search.
// Use station-specific spellings ahead of fuzzy district matches. Both DU
// and Shahbag are in the same district, so distance alone picks the wrong one.
const otherNames={
  'uttara-center':['Uttara Centre'],
  'karwan-bazar':['Kawran Bazar','Karwan Bazaar'],
  shahbag:['Shahbagh'],
  'dhaka-university':['DU','TSC','University of Dhaka','ঢাবি','টিএসসি']
}
export function metroRows(g){
  return metroStations.map(s=>({id:'metro-'+s.id,kind:'metro',point:metroTarget(g,s),name:s.name+' metro',bn:s.bn+' মেট্রো',
    aliases:[s.name,s.bn,'MRT '+s.name,s.name+' station',s.bn+' স্টেশন',
      'Metro','Metro Rail','মেট্রো','মেট্রো রেল','মেট্রোরেল',
      ...(otherNames[s.id]||[]).flatMap(name=>/\p{Script=Bengali}/u.test(name)
        ?[name+' মেট্রো',name+' স্টেশন']:[name+' metro',name+' station'])],district:g.city.district(s)}))
}

// Names next to their stations without touching each other or anything in
// `taken`. The two sides of the line take turns, which leaves each name twice
// the room. A name that finds no free place close by gets one further out and
// a short line to its station.
const crosses=(l,b)=>{
  const n=Math.ceil(Math.hypot(l[2]-l[0],l[3]-l[1])/7)
  for(let i=0;i<=n;i++)if(Math.abs(l[0]+(l[2]-l[0])*i/n-b.x)<b.dx&&Math.abs(l[1]+(l[3]-l[1])*i/n-b.y)<b.dy)return true
  return false
}
export function placeNames(marks,{measure,size,taken,w,h}){
  const placed=[],free=(x,y,dx,dy)=>x-dx>4&&x+dx<w-4&&y-dy>4&&y+dy<h-4&&
    !taken.some(p=>Math.abs(p.x-x)<dx+p.dx&&Math.abs(p.y-y)<dy+p.dy)&&!placed.some(p=>Math.abs(p.x-x)<dx+p.dx&&Math.abs(p.y-y)<dy+p.dy)
  const dots=marks.map(m=>({x:m.u,y:m.v,dx:m.r+1,dy:m.r+1,id:m.id}))
  for(const [i,m] of marks.entries()){
    const dx=measure(m.text)/2+size*.22,dy=size*.6,near=m.r+size*.2
    const side=m.side??(i%2?1:-1),spots=[]
    for(const s of [side,-side])spots.push([s*(near+dx),0],[s*(near+dx),-dy*.8],[s*(near+dx),dy*.8])
    spots.push([0,-near-dy],[0,near+dy],[side*dx*.7,near+dy],[-side*dx*.7,near+dy],[side*dx*.7,-near-dy],[-side*dx*.7,-near-dy])
    for(const far of [1.3,2.4,3.6,5]){
      for(const s of [side,-side])for(const v of [0,-1.4,1.4,-2.8,2.8])spots.push([s*(near+dx+size*far),v*size])
      spots.push([0,-near-dy-size*far],[0,near+dy+size*far])
    }
    for(const [a,b] of spots){
      const x=m.u+a,y=m.v+b
      if(!free(x,y,dx,dy)||dots.some(d=>d.id!==m.id&&Math.abs(d.x-x)<dx+d.dx&&Math.abs(d.y-y)<dy+d.dy))continue
      const name={id:m.id,text:m.text,x,y,dx,dy},gap=Math.max(Math.abs(a)-dx,Math.abs(b)-dy)
      if(gap>near+2){
        name.lead=Math.abs(a)>dx?[m.u,m.v,x-Math.sign(a)*dx,y]:[m.u,m.v,x,y-Math.sign(b)*dy]
        if(placed.some(p=>crosses(name.lead,p)))continue
      }
      if(placed.some(p=>p.lead&&crosses(p.lead,name)))continue
      placed.push(name)
      break
    }
  }
  return placed
}
function badge(c,x,y,color,r){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill()}
// On the finished map, in pixels. Returns what can be tapped and the room that
// is taken, so that names of streets and districts keep away.
// `css` is how many of them make one pixel of the screen: names stay readable
// and stations large enough for a finger on a phone.
export function drawStations(c,g,project,scale,{size,css=1,w,h,bn,taken=[],icon}){
  const hits=[],used=[],marks=[],big=scale>=.3,r=big?12.5*size*(scale>.52?1:.8):7.4*size
  for(const s of metroStations){
    const [u,v]=project(s)
    if(u<-r||v<-r||u>w+r||v>h+r)continue
    marks.push({id:s.id,station:s,u,v,r,text:bn?s.bn:s.name})
  }
  // Letters at the doors, once the two sides of a road lie apart, and the
  // building itself, on which a name could not be read.
  const doors=[],d=9.5*size
  if(scale>.8)for(const e of entrances){
    const [u,v]=project(e)
    if(u<d||v<d||u>w-d||v>h-d)continue
    doors.push([u,v,letters[+!!bn][e.letter]])
    hits.push({u,v,radius:d*1.4,id:'metro-'+e.station.id,target:metroTarget(g,e.station,e.gate)})
    used.push({x:u,y:v,dx:d+2,dy:d+2})
  }
  if(scale>=.62)for(const m of marks)for(let k=-4;k<=4;k++){
    const [x,y]=project(stationRooms(m.station).plan.hub.world(0,k*box.half/4.5)),e=(box.wall+3)*scale
    used.push({x,y,dx:e,dy:e})
  }
  for(const m of marks){
    if(big)icon(c,m.u,m.v,r/20)
    else{badge(c,m.u,m.v,INK,r+2.4);badge(c,m.u,m.v,LINE,r);badge(c,m.u,m.v,PALE,r*.56)}
    hits.push({u:m.u,v:m.v,radius:Math.max(r,10*css),id:'metro-'+m.id,target:metroTarget(g,m.station)})
    used.push({x:m.u,y:m.v,dx:r+2,dy:r+2})
  }
  const text=Math.round(Math.max((big?22:20)*size,Math.min(46,11.5*css)))
  c.save();c.font=font(text);c.textAlign='center';c.textBaseline='middle';c.lineJoin='round'
  const names=placeNames(marks,{measure:t=>c.measureText(t).width,size:text,taken:[...taken,...used.slice(0,used.length-marks.length)],w,h})
  for(const n of names){
    if(n.lead){
      const [a,b,d,e]=n.lead
      c.beginPath();c.moveTo(a,b);c.lineTo(d,e);c.lineWidth=3.4;c.strokeStyle=INK;c.stroke();c.lineWidth=1.6;c.strokeStyle=TEXT;c.stroke()
    }
    c.lineWidth=text*.27;c.strokeStyle='#05201cf2';c.strokeText(n.text,n.x,n.y);c.fillStyle=TEXT;c.fillText(n.text,n.x,n.y)
    used.push({x:n.x,y:n.y,dx:n.dx,dy:n.dy})
    const {id}=n;hits.push({u:n.x,v:n.y,dx:n.dx,dy:n.dy,id:'metro-'+id,target:metroTarget(g,marks.find(m=>m.id===id).station)})
  }
  c.restore()
  // To be drawn after parked vehicles, which stand in front of the doors.
  function letterDoors(){
    c.save();c.textAlign='center';c.textBaseline='middle';c.font=font(Math.round(15*size))
    for(const [u,v,letter] of doors){
      c.fillStyle=INK;c.fillRect(u-d-2,v-d-2,d*2+4,d*2+4);c.fillStyle='#14815e';c.fillRect(u-d,v-d,d*2,d*2)
      c.fillStyle=PALE;c.fillText(letter,u,v+size)
    }
    c.restore()
  }
  return {hits,used,names,letterDoors}
}
