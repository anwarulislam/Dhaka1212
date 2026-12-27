// The dimensioned drawing of TSC and the metro line beside it, as one SVG.
//   node scripts/draw-du-sheet.mjs [docs/living-dhaka/du-metro-drawing.svg]
// Nothing is typed in by hand: every length is read from the modules that the
// game itself uses for walls, seats, sound, streets and piers. Run it again
// after changing one of them.
import {readFileSync,writeFileSync} from 'node:fs'
import {readCity} from '../src/city.js'
import {sitesFor} from '../src/landmarks.js'
import * as du from '../src/du-plan.js'
import {alongTrack,metroStations,piers,railHeight,columnRadius} from '../src/metro-corridor.js'
import {box as hallBox,climb,entry,flight,floorUnder,frame,platformOver,stationPlan} from '../src/metro-plan.js'

const out=process.argv[2]||'docs/living-dhaka/du-metro-drawing.svg'
const city=readCity(JSON.parse(readFileSync('public/dhaka/streets.json','utf8')))
const site=sitesFor(city).find(s=>s.id==='tsc')
const tsc=frame(site.x,site.z,site.yaw),toWorld=(u,v)=>{const p=tsc.world(u,v);return [p.x,p.z]}
const ink='#22303a',soft='#7c8a92',road='#d9d5cb',kerbs='#a49d8e',red='#b2402e',teal='#1f7a70',blue='#2f5f9e',amber='#c07a1c'
const f=n=>+n.toFixed(2),parts=[]
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;')
const metre=n=>(Math.round(n*100)/100).toFixed(2).replace(/0$/,'')+' m'

// A drawing area with its own scale. Y grows downwards in every panel.
function panel(x,y,w,h,title,scale,centre,flip=1){
  const X=a=>f(x+w/2+(a-centre[0])*scale),Y=b=>f(y+h/2+(b-centre[1])*scale*flip)
  const id='c'+parts.length
  parts.push(`<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fbfaf6" stroke="${soft}"/><text x="${x}" y="${y-12}" class="h">${esc(title)}</text><g clip-path="url(#${id})">`)
  const p={X,Y,scale,
    poly:(pts,o='')=>parts.push(`<path d="M${pts.map(q=>X(q[0])+' '+Y(q[1])).join('L')}Z" ${o}/>`),
    line:(pts,o='')=>parts.push(`<path d="M${pts.map(q=>X(q[0])+' '+Y(q[1])).join('L')}" fill="none" ${o}/>`),
    dot:(a,b,r,o='')=>parts.push(`<circle cx="${X(a)}" cy="${Y(b)}" r="${f(r*scale)}" ${o}/>`),
    text:(a,b,s,c='t',o='')=>parts.push(`<text x="${X(a)}" y="${Y(b)}" class="${c}" ${o}>${esc(s)}</text>`),
    rect:(a,b,c,d,o='')=>p.poly([[a,b],[c,b],[c,d],[a,d]],o),
    // A dimension with ticks. `off` moves it sideways from what it measures.
    dim(a,b,off=0,label){
      const l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[(a[1]-b[1])/l*off,(b[0]-a[0])/l*off]
      const p1=[a[0]+n[0],a[1]+n[1]],p2=[b[0]+n[0],b[1]+n[1]],x1=X(p1[0]),y1=Y(p1[1]),x2=X(p2[0]),y2=Y(p2[1])
      let turn=Math.atan2(y2-y1,x2-x1)*180/Math.PI
      if(turn>90.1||turn<=-89.9)turn+=180
      if(off)parts.push(`<path d="M${X(a[0])} ${Y(a[1])}L${x1} ${y1}M${X(b[0])} ${Y(b[1])}L${x2} ${y2}" stroke="${red}" stroke-width=".6" stroke-dasharray="3 3"/>`)
      parts.push(`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${red}" stroke-width="1" marker-start="url(#tick)" marker-end="url(#tick)"/>`)
      parts.push(`<text transform="translate(${f((x1+x2)/2)} ${f((y1+y2)/2)}) rotate(${f(turn)})" y="-4" text-anchor="middle" class="d">${esc(label||metre(l))}</text>`)
    },
    end:()=>parts.push('</g>')}
  return p
}

// 1 · The block in game metres: +x east, +z south.
const raju={x:toWorld(2,64)[0],z:toWorld(2,64)[1]}  // landmark-du.js puts the memorial here
const station=metroStations.find(s=>s.id==='dhaka-university')
const near=piers.filter(p=>Math.hypot(p.x-site.x,p.z-site.z)<150)
const streets=city.nearby(site.x,site.z,150)
const gap=(p,e)=>{const t=Math.max(0,Math.min(1,((p.x-e.start.x)*(e.end.x-e.start.x)+(p.z-e.start.z)*(e.end.z-e.start.z))/(e.length*e.length)))
  return Math.hypot(p.x-e.start.x-(e.end.x-e.start.x)*t,p.z-e.start.z-(e.end.z-e.start.z)*t)}
{
  const p=panel(60,130,1080,880,'1 · Site plan in game metres (+x east, +z south)',5.4,[site.x+4,site.z-22])
  const half=[site.w/2,site.d/2],edges=[[-half[0],-half[1]],[half[0],-half[1]],[half[0],half[1]],[-half[0],half[1]]].map(q=>toWorld(...q))
  p.poly(edges,`fill="#e6ecd9"`)
  for(const e of streets)p.line([[e.start.x,e.start.z],[e.end.x,e.end.z]],`stroke="${road}" stroke-width="${f(e.width*p.scale)}" stroke-linecap="round"`)
  for(const e of streets)p.line([[e.start.x,e.start.z],[e.end.x,e.end.z]],`stroke="${kerbs}" stroke-width=".8" stroke-dasharray="9 5"`)
  for(let x=-580;x<=-280;x+=20){p.line([[x,2900],[x,3300]],`stroke="${soft}" stroke-width="${x%100?.25:.6}"`);p.text(x+.6,site.z-104,x,'s')}
  for(let z=2960;z<=3240;z+=20){p.line([[-620,z],[-220,z]],`stroke="${soft}" stroke-width="${z%100?.25:.6}"`);p.text(site.x-95,z-.6,z,'s')}
  p.poly(edges,`fill="none" stroke="${teal}" stroke-width="1.2" stroke-dasharray="10 6"`)
  const {radius:r,length:l,canopy:c}=du.hall,H=(x,z)=>toWorld(...du.toPlot(x,z))
  p.poly([H(-r,-l/2),H(r,-l/2),H(r,l/2),H(-r,l/2)],`fill="#d8c5a6" stroke="${ink}" stroke-width="1.6"`)
  p.poly([H(-c.half,c.from),H(c.half,c.from),H(c.half,c.to),H(-c.half,c.to)],`fill="#ece2cd" stroke="${ink}" stroke-width=".8"`)
  for(const s of [du.cart,du.tong]){const [x,z]=toWorld(s.u,s.v);p.dot(x,z,1,`fill="${amber}"`);p.text(x+1.6,z+.6,s===du.cart?'ফুচকা':'চা','t')}
  for(const [u,v,t] of [[0,33,'Gate'],[du.horn.u,du.horn.v,'Horn']]){const [x,z]=toWorld(u,v);p.dot(x,z,.55,`fill="${teal}"`);p.text(x+1.2,z+.5,t,'t')}
  const [hx,hz]=H(0,2);p.text(hx-10,hz,'TSC auditorium','b')
  // Deck, station and columns.
  const track=[];for(let s=near[0].at-60;s<near.at(-1).at+60;s+=6){const q=alongTrack(s);track.push([q.x,q.z])}
  p.line(track,`stroke="${blue}" stroke-opacity=".16" stroke-width="${f(8.6*p.scale)}"`);p.line(track,`stroke="${blue}" stroke-width=".9" stroke-dasharray="14 4 2 4"`)
  const plan=stationPlan(station,piers),W=(a,b)=>{const q=plan.hub.world(a,b);return [q.x,q.z]}
  p.poly([W(-hallBox.wall,-hallBox.half),W(hallBox.wall,-hallBox.half),W(hallBox.wall,hallBox.half),W(-hallBox.wall,hallBox.half)],`fill="${blue}" fill-opacity=".1" stroke="${blue}"`)
  const mid=W(0,-34);p.text(mid[0]-14,mid[1],'Dhaka University station','b')
  for(const q of near){
    p.dot(q.x,q.z,columnRadius,`fill="${q.number===541?red:blue}"`)
    p.text(q.x+1.8,q.z+.5,q.number+(q.documented?' (documented)':''),q.number===541?'b':'s')
  }
  p.dot(raju.x,raju.z,1.2,`fill="${ink}"`);p.text(raju.x+1.8,raju.z-1,'Raju','b')
  const first=near.find(q=>q.number===541)
  if(first){
    p.dim([first.x,first.z],[raju.x,raju.z],0,'541 to Raju '+metre(Math.hypot(first.x-raju.x,first.z-raju.z)))
    const next=near.find(q=>q.number===542)||near.find(q=>q.number===540)
    if(next)p.dim([first.x,first.z],[next.x,next.z],-9)
  }
  const g=toWorld(0,33)
  p.dim([raju.x,raju.z],g,9,'gate to Raju '+metre(Math.hypot(g[0]-raju.x,g[1]-raju.z)));p.dim(H(-r,l/2),H(-r,-l/2),6);p.dim(H(-r,-l/2),H(r,-l/2),4)
  p.end()
}

// 2 · Plan of the hall. x runs across the seats, z from the stage to the doors.
{
  const {hall:h,seating:t,stage:s}=du
  const p=panel(1200,130,820,880,'2 · Hall plan (x across, z from stage to doors)',19.4,[0,1.6])
  p.rect(-h.radius,-h.length/2,h.radius,h.length/2,`fill="#f3eee2" stroke="${ink}" stroke-width="1.5"`)
  for(const k of [-1,1])p.line([[k*h.wall,-h.length/2+1.3],[k*h.wall,h.gable]],`stroke="${ink}" stroke-width="3"`)
  p.line([[-h.wall,h.inner],[h.wall,h.inner]],`stroke="${ink}" stroke-width="3"`);p.line([[-h.wall,h.gable],[h.wall,h.gable]],`stroke="${ink}" stroke-width="3"`)
  for(const d of h.doors.inner)p.line([[d.x-d.w/2,h.inner],[d.x+d.w/2,h.inner]],'stroke="#f3eee2" stroke-width="5"')
  for(const d of h.doors.street)p.line([[d.x-d.w/2,h.gable],[d.x+d.w/2,h.gable]],'stroke="#f3eee2" stroke-width="5"')
  p.rect(-h.stage.half,h.stage.back,h.stage.half,h.stage.front,`fill="#d3a878" stroke="${ink}" stroke-width="1.4"`)
  for(const k of [-1,1])p.rect(k*(h.wings.x-h.wings.w/2),h.stage.front,k*(h.wings.x+h.wings.w/2),h.stage.front-h.wings.run,`fill="#e3cba8" stroke="${ink}"`)
  for(const c of du.seats)p.rect(c.x-.24,c.z-.22,c.x+.24,c.z+.22,`fill="#7fa9a2" stroke="#fff" stroke-width=".4"`)
  for(const k of [-1,1])for(const x of h.canopy.posts)p.dot(k*x,h.canopy.line,.17,`fill="${ink}"`)
  p.rect(-h.canopy.half,h.canopy.from,h.canopy.half,h.canopy.to,`fill="none" stroke="${soft}" stroke-dasharray="6 4"`)
  for(const k of du.speakers){p.dot(k.x,k.z,.28,`fill="${blue}"`);p.text(k.x+(k.x<0?.5:-3.2),k.z-.35,'Speaker '+k.id,'t')}
  for(const [n,m] of Object.entries(du.mics))p.dot(m.x,m.z,.13,`fill="${red}"`),p.text(m.x+.25,m.z-.15,n,'s')
  p.rect(du.soundDesk.x-du.soundDesk.w/2,du.soundDesk.z-du.soundDesk.d/2,du.soundDesk.x+du.soundDesk.w/2,du.soundDesk.z+du.soundDesk.d/2,`fill="${blue}" fill-opacity=".35" stroke="${blue}"`)
  p.text(du.soundDesk.x-1,du.soundDesk.z+1,'Sound desk','s');p.text(-1.6,-15.9,'Stage','b');p.text(-1.1,16.2,'Foyer','b')
  p.text(-h.wall+.2,t.first-.45,'Row '+du.rowNames[0],'s');p.text(-h.wall+.2,du.rowZ(t.rows-1)+.9,'Row '+du.rowNames[t.rows-1],'s')
  p.dim([-h.radius,-h.length/2],[-h.radius,h.length/2],1.3);p.dim([-h.radius,-h.length/2],[h.radius,-h.length/2],1)
  p.dim([-h.stage.half,h.stage.back],[h.stage.half,h.stage.back],-.6);p.dim([0,h.stage.front],[0,h.stage.back],0)
  p.dim([-t.aisle,3.1],[t.aisle,3.1],0,'aisle '+metre(2*t.aisle))
  const edge=t.aisle+t.side*t.gap;p.dim([edge,1.1],[h.clear,1.1],0,metre(h.clear-edge));p.dim([-edge,1.1],[-t.aisle,1.1],0,`12 × ${metre(t.gap)}`)
  p.dim([edge+.7,du.rowZ(10)],[edge+.7,du.rowZ(11)],0,'row '+metre(t.pitch));p.dim([3.4,h.stage.front],[3.4,t.first],0,'front '+metre(t.first-h.stage.front))
  p.dim([-1.5,h.inner+.35],[1.5,h.inner+.35],0,'doors '+metre(h.doors.inner[0].w));p.dim([-1.8,h.gable+.5],[1.8,h.gable+.5],0,metre(h.doors.street[0].w));p.dim([7.8,h.inner],[7.8,h.gable],0)
  p.end()
}

// 3 · Section along the middle aisle, heights above the hall floor.
{
  const {hall:h,seating:t,stage:s}=du
  const p=panel(60,1090,1240,420,'3 · Section through the middle (z and height in metres)',26,[1.6,5.2],-1)
  p.line([[-22,0],[25,0]],`stroke="${ink}" stroke-width="2"`)
  p.rect(-h.length/2,0,h.length/2,h.rise,`fill="#f3eee2" stroke="${ink}"`)
  p.rect(h.stage.back,0,h.stage.front,h.stage.height,`fill="#d3a878" stroke="${ink}"`)
  p.rect(h.stage.back,h.stage.height+h.stage.opening,h.stage.front,h.rise,`fill="#cdbfa6" stroke="${ink}"`)
  p.rect(h.inner,0,h.gable,h.foyer,`fill="#e8f0ee" stroke="${ink}"`);p.line([[h.inner,0],[h.inner,h.rise]],`stroke="${ink}" stroke-width="3"`)
  p.rect(h.canopy.from,h.canopy.height,h.canopy.to,h.canopy.height+.3,`fill="#b9ab93" stroke="${ink}"`);p.line([[h.canopy.line,0],[h.canopy.line,h.canopy.height]],`stroke="${ink}" stroke-width="3"`)
  for(let r=0;r<t.rows;r++){const z=du.rowZ(r);p.line([[z-.2,0],[z-.2,t.height],[z+.22,t.height],[z+.22,t.back]],`stroke="${teal}" stroke-width="1.6"`);p.dot(z+.05,1.22,.11,`fill="${teal}"`)}
  // The view of the last row over the heads to the edge of the stage.
  const eye=[du.rowZ(t.rows-1),1.2],aim=[s.lectern.z,h.stage.height+1.55]
  p.line([eye,aim],`stroke="${blue}" stroke-dasharray="5 4"`);p.text(1,2.35,'last row to a face at the lectern','s')
  p.dot(s.lectern.z,h.stage.height+1.55,.13,`fill="${red}"`);p.line([[s.lectern.z,h.stage.height],[s.lectern.z,h.stage.height+1.68]],`stroke="${red}" stroke-width="3"`)
  for(const k of du.speakers.slice(0,1)){p.dot(k.z,k.y,.24,`fill="${blue}"`);p.text(k.z+.45,k.y+.15,'Speakers at '+metre(k.y),'s')}
  p.dim([-19.2,0],[-19.2,h.rise],0);p.dim([-18.1,0],[-18.1,h.stage.height],0);p.dim([-12.6,h.stage.height],[-12.6,h.stage.height+h.stage.opening],0)
  p.dim([16.6,0],[16.6,h.foyer],0);p.dim([20.6,0],[20.6,h.canopy.height],0);p.dim([h.inner-.8,0],[h.inner-.8,h.doors.innerHeight],0,'door '+metre(h.doors.innerHeight))
  p.dim([-h.length/2,-.75],[h.length/2,-.75],0)
  p.end()
}

// 4 · Metro line across the street at pier 541, and the clearances to lanes.
const rows=near.map(q=>{
  // A column in the middle of a two-way street: drivers pass on both sides, a
  // quarter of the width from the middle.
  const lanes=streets.filter(e=>!e.elevated).map(e=>{const d=gap(q,e);return {e,d:d<columnRadius?e.width/4-d:d}}).sort((a,b)=>a.d-b.d)
  return {q,lanes}
})
{
  const q=near.find(n=>n.number===541),h=railHeight(q.at),lanes=rows.find(r=>r.q===q).lanes.slice(0,2)
  const p=panel(1360,1090,660,420,'4 · Metro cross-section at pier 541, behind Raju',19,[0,8.4],-1)
  p.line([[-20,0],[20,0]],`stroke="${ink}" stroke-width="2"`)
  p.rect(-columnRadius,0,columnRadius,q.height-1.2,`fill="#c9ccca" stroke="${ink}"`)
  p.poly([[-columnRadius,q.height-2.4],[-4.2,q.height],[4.2,q.height],[columnRadius,q.height-2.4]],`fill="#c9ccca" stroke="${ink}"`)
  p.poly([[-4.3,h-.2],[-4.3,h+.9],[-4,h+.9],[-4,h-.05],[4,h-.05],[4,h+.9],[4.3,h+.9],[4.3,h-.2],[2.4,h-1.92],[-2.4,h-1.92]],`fill="#dfe1df" stroke="${ink}"`)
  for(const k of [-1,1])p.rect(k*2.2-1.45,h+.1,k*2.2+1.45,h+4,`fill="${blue}" fill-opacity=".12" stroke="${blue}"`)
  let i=0
  for(const {e,d} of lanes){
    const side=i++?1:-1
    p.rect(side*(d-e.width/2),-.12,side*(d+e.width/2),.04,`fill="${kerbs}"`)
    p.text(side*d-3.4,-.95,`edge ${e.id} · ${e.width} m`,'s')
    p.dim([side*columnRadius,.9],[side*d,.9],0,metre(d-columnRadius));p.text(side*(d+.4)-(side<0?5.4:0),1.4,'to lane centre','s')
  }
  p.dim([7.6,0],[7.6,h],0,'rails '+metre(h));p.dim([-9.4,0],[-9.4,q.height],0,'column '+metre(q.height));p.dim([-columnRadius,4.6],[columnRadius,4.6],0)
  p.dim([-4.3,h+4.6],[4.3,h+4.6],0,'deck '+metre(8.6))
  p.end()
}

// 5 · What the player walks through at Dhaka University station.
{
  const plan=stationPlan(station,piers),run=flight(plan.floor)
  const p=panel(60,1590,1240,330,'5 · Dhaka University station, concourse plan (w along the tracks, p across them)',8.8,[0,0])
  p.rect(-hallBox.half,-hallBox.wall,hallBox.half,hallBox.wall,`fill="#eef2f7" stroke="${blue}"`)
  p.line([[-70,0],[70,0]],`stroke="${blue}" stroke-dasharray="14 4 2 4"`)
  for(const k of [-1,1]){
    p.rect(-59,k*4.52,59,k*7.2,`fill="${blue}" fill-opacity=".1" stroke="${blue}" stroke-width=".5"`)
    p.rect(climb.top,k*climb.lo,climb.foot,k*climb.hi,`fill="#b9cbe2" stroke="${blue}"`)
  }
  for(const c of plan.columns)p.dot(c.w,c.p,columnRadius,`fill="${blue}"`)
  p.line([[plan.line,-7.9],[plan.line,7.9]],`stroke="${red}" stroke-width="2.4"`);p.text(plan.line+.8,-5.9,'Ticket gates','t')
  for(const g of plan.gates){
    const at=(a,b)=>{const w=g.at(a,b),[u,v]=plan.hub.local(w.x,w.z);return [v,u]}
    p.poly([at(-entry.left,0),at(entry.hall+run.run+entry.landing,0),at(entry.hall+run.run+entry.landing,entry.deep),at(-entry.left,entry.deep)],`fill="#dfe9d8" stroke="${teal}"`)
    p.poly([at(g.top-1.4,0),at(g.top+1.4,0),at(g.top+1.4,-g.reach),at(g.top-1.4,-g.reach)],`fill="#e7eefa" stroke="${teal}"`)
    const ends=[at(-entry.left,2),at(entry.hall+run.run+entry.landing,2)];p.text(Math.max(ends[0][0],ends[1][0])+1.2,ends[0][1]+.5,`Street stairs · ${run.n} steps of ${metre(run.rise)} · lift`,'t')
  }
  p.text(-58,11.4,`Platforms ${metre(plan.platform)} above the street, concourse ${metre(plan.floor)}, six cars`,'t')
  p.dim([-hallBox.half,-11.4],[hallBox.half,-11.4],0);p.dim([-64.5,-hallBox.wall],[-64.5,hallBox.wall],0)
  p.end()
}

// 6 · Columns of the block, their place and the room they leave.
{
  const x=1360,y=1590
  parts.push(`<text x="${x}" y="${y-12}" class="h">6 · Columns beside the block and the room to the driving lines</text>`)
  parts.push(`<text x="${x}" y="${y+16}" class="t">Pier</text><text x="${x+90}" y="${y+16}" class="t">x, z (game metres)</text><text x="${x+290}" y="${y+16}" class="t">Kind</text><text x="${x+380}" y="${y+16}" class="t">Lane centre to column face</text>`)
  rows.slice(0,13).forEach(({q,lanes},i)=>{
    const near=lanes.slice(0,2).map(l=>`${metre(l.d-columnRadius)} (edge ${l.e.id})`).join(' · ')
    parts.push(`<text x="${x}" y="${y+38+i*21}" class="${q.number===541?'b':'t'}">${q.number}</text><text x="${x+90}" y="${y+38+i*21}" class="t">${f(q.x)}, ${f(q.z)}</text><text x="${x+290}" y="${y+38+i*21}" class="t">${q.kind}</text><text x="${x+380}" y="${y+38+i*21}" class="t">${near}</text>`)
  })
}
const notes=['Documented: parabolic concrete vault, level floor, loose seats, large stage with dressing rooms (A. Z. Morshed, The Daily Star, 6 Aug 2018 and 26 Oct 2020). Hall footprint about 52 × 21 m and the DU station from OpenStreetMap (ODbL). Pier 541 behind Raju: BSS, 29 Dec 2024.',
  'Interpretation: our hall is 40 m long with 384 seats; rows, doors, foyer, stage height, speakers and microphones are ours. No measured plan of the hall was found. Rail heights and column sizes follow published typical values and the game’s own models.',
  'Pier numbers are counted between two documented ones (433 at Farmgate, 541 at Raju). The line is eased by up to 12.7 m from the mapped tracks onto the median the piers stand on.']
notes.forEach((n,i)=>parts.push(`<text x="60" y="${1966+i*22}" class="t">${esc(n)}</text>`))
writeFileSync(out,`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2080 2040" font-family="Helvetica, Arial, 'Noto Sans Bengali', sans-serif">
<style>.h{font-size:19px;font-weight:700;fill:${ink}}.b{font-size:15px;font-weight:700;fill:${ink}}.t{font-size:13px;fill:${ink}}.s{font-size:11px;fill:${soft}}.d{font-size:12.5px;fill:${red}}</style>
<defs><marker id="tick" viewBox="0 0 8 8" refX="4" refY="4" markerWidth="8" markerHeight="8" orient="auto"><path d="M2 7L6 1" stroke="${red}" stroke-width="1.4"/></marker></defs>
<rect width="2080" height="2040" fill="#fff"/><text x="60" y="52" font-size="28" font-weight="700" fill="${ink}">Living Dhaka · TSC auditorium and MRT Line 6 at Raju, dimensioned drawing</text>
<text x="60" y="78" class="t">Made by scripts/draw-du-sheet.mjs from the numbers the game uses. Metres throughout. TSC site origin ${f(site.x)}, ${f(site.z)}, turned ${f(site.yaw)} rad.</text>
${parts.join('\n')}
</svg>
`)
console.log(out,rows.length+' columns drawn; smallest room between a column and a lane centre '+metre(Math.min(...rows.flatMap(r=>r.lanes.slice(0,1).map(l=>l.d-columnRadius)))))
