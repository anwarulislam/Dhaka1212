// Writes the inventory of the University of Dhaka campus: one machine-readable
// list, the readable tables made from it and a map coloured by what the game
// really shows. Called by scripts/compile-campus.mjs with everything it found.
import {mkdirSync,writeFileSync} from 'node:fs'
import {area,bounds,toLine} from '../src/campus-plan.js'

const {abs,atan2,hypot,max,min,PI,round}=Math
const one=v=>+v.toFixed(1)
const length=ps=>ps.slice(1).reduce((n,p,i)=>n+hypot(p[0]-ps[i][0],p[1]-ps[i][1]),0)
export const clusters=[['arts','Arts, Library, DUCSU and Madhur Canteen'],['tsc','TSC and Raju'],['science','Science, Curzon Hall and Doyel Chattar'],['charukala','Charukala and Shahbag'],['business','Business Studies and Social Sciences'],['halls','Halls of residence'],['sports','Sports grounds'],['nilkhet','Nilkhet edge and teachers’ housing'],['other','Institutes, registrar, mosque and other parcels']]
export const statuses=['unlocated','located','blocked out','modelled','reviewed']
const meaning={
  unlocated:'known from a source, no position found',
  located:'position known, nothing of it is drawn',
  'blocked out':'drawn from the mapped outline, with a façade that is usual for its kind',
  modelled:'façade, colour or storeys follow a photograph or a description of this very building, or a landmark site shows it',
  reviewed:'modelled, and compared with that evidence in pictures from the running game'
}
// Façade and roof by family, and by look where a building has its own.
const facades={
  modern:['concrete frame of the 1950s and 60s with bands of windows','flat roof with parapet'],
  'modern/isrt':['white concrete frame, a pair of upright posts at every bay and a ledge on every floor','flat roof with parapet'],
  'modern/annexe':['pale blue, open galleries on every floor over a strip of cast lattice, iron grilles below','flat roof with a thin projecting slab'],
  'modern/infill':['white posts and ledges with dark red brick between them','flat roof with parapet'],
  'modern/ledges':['white frame with thin ledges above and below every row of windows','flat roof with parapet'],
  'modern/school':['grey walls with paler bands and small windows','flat roof with parapet'],
  'modern/bands':['white concrete frame with bands of windows and an open porch for cars','flat roof with parapet'],
  'modern/white':['white plastered walls with plain windows','flat roof with parapet'],
  'modern/mohsin':['pale frame with a small gable over every window, a yellow name board between leaning posts before the entrance','flat roof with parapet'],
  'modern/senate':['portico of eight tall columns under eleven round-arched windows, closed white ends with a round window','flat roof behind a stepped cornice'],
  'modern/scilib':['dark red brick with strips of windows and white panels behind a row of slender white posts','wide flat roof slab carried by the posts'],
  'modern/eaves':['floors set back behind slender posts that reach from the ground to deep folded eaves','flat roof'],
  'modern/blankend':['white frame with closed end walls','flat roof'],
  'modern/admin':['cream front with a closed entrance tower of pointed panels','flat roof with parapet'],
  'modern/hoods':['white concrete with a slanting hood over every window, closed end walls','flat roof'],
  plain:['plastered walls with single windows and thin sunshades','flat roof with parapet'],
  'plain/zoology':['white plaster with single windows, a portico of four columns over two floors, a third floor over the middle','flat roof with parapet'],
  'plain/redgate':['red gate wall that falls to both sides, yellow under the slopes, a small gable over the way in','none'],
  gallery:['plastered hall with open galleries on every floor','flat roof with parapet and water tanks'],
  'gallery/verandah':['weathered white verandas with balusters between tall flat piers','flat roof with parapet'],
  'gallery/drums':['pale hall with open galleries, red end walls and a closed red stair drum where the wings meet','flat roof with water tanks'],
  'gallery/iswr':['white, open galleries on three floors, a closed stair tower in the middle with the name on a dark band','flat roof, the tower one storey higher'],
  'gallery/pink':['dark red brick below, pink plaster above, single shuttered windows, round corner bays','flat roof with eaves slab'],
  tile:['plain tiled or painted block of recent years with large windows','flat roof'],
  'tile/march':['beige brick with thin pale joints between grey window strips','flat roof with a tall grey parapet that carries the name'],
  'tile/sun':['blue-white frame with orange parapets on some bays, ends of orange brick','flat roof'],
  'tile/terraces':['white, in steps, pairs of wide dark windows between broad upright slabs, grooved bands','flat roof behind a grooved cornice'],
  'tile/blue':['pale blue frames with orange brick ends','flat roof'],
  quarters:['staff flats with balconies','flat roof with stair head and tank'],
  tower:['high-rise with regular bands of windows and brick ends','flat roof with machine room'],
  brick:['exposed red brick','flat roof with parapet'],
  'brick/geology':['dark red brick, eaves on wooden brackets at every floor, single windows with ochre frames, a porch of three arches','flat roof with a coping of tiles'],
  'brick/iit':['red brick, barred round arches at the ground, a closed storey, tall arched recesses with white panels above','flat roof with parapet'],
  'brick/solar':['exposed red brick','flat roof with solar panels'],
  concrete:['bare concrete frame','flat roof'],
  'concrete/slab':['bare concrete slab with balconies on ochre walls','flat roof'],
  curzon:['red brick with pointed or cusped arcades and white lattice','flat roof with parapet'],
  'curzon/sm':['cream plaster with ochre bands, pointed arcades on two tall floors','flat roof with small domed turrets'],
  'curzon/towers':['red brick arcades, two eight-sided stair towers at the entrance','flat roof, pavilions with domes on the towers'],
  'curzon/drumtowers':['red brick with cream bands, two round towers at the entrance','flat roof'],
  blank:['closed walls without windows','flat roof'],
  shed:['low walls with high windows','corrugated sheet roof'],
  'shed/hall':['tall hall with high windows','corrugated sheet roof'],
  stalls:['row of open shop stalls','tin awning'],
  kiosk:['small kiosk','tin roof'],
  platform:['raised base without a building','open'],
  bungalow:['garden house with a deep verandah','flat roof'],
  temple:['small terracotta temple','ribbed spire'],
  gurdwara:['white hall with round arches','flat roof with ribbed gold dome'],
  dome:['white shrine','the dome of the hall stands for it'],
  musa:['lime-washed Mughal mosque on a vaulted platform','three domes'],
  mosque:['white verandah of pointed arches with brick lattice, higher prayer hall','flat, sloping down to the east'],
  minaret:['white round tower with a balcony and a lantern','small dome'],
  hip:['one-storey house','hipped tile roof'],
  portico:['thin posts and dark louvres, open in the middle','one long flat slab'],
  open:['pink columns and low walls, open sides','pitched sheet roof'],
  stand:['steps in red, white and blue behind white columns','flat roof with a green edge']
}
const wallWords={wall:'plastered boundary wall',fence:'low wall with railings',brick:'brick boundary wall',white:'low white wall with railings'}
const compass=(x,z)=>['east','south-east','south','south-west','west','north-west','north','north-east'][(round(atan2(z,x)/(PI/4))+8)%8]
const known={map:'map',photograph:'photo',measured:'measured',guess:'guess',description:'text'}
// A name of its own, not just what kind of building it is.
export const named=v=>!!v.bn||!/unnamed|^Building|^Residential block|^Small building|^Block |^Low |^Row|^Shed|^Kiosk|^House/.test(v.en)

export function takeInventory({evidence,groups,structures,walls,links,statusOf}){
  return structures.map(b=>{
    const near=walls.map(w=>[toLine(b.x,b.z,w.ps,false).d,w.style]).sort((p,q)=>p[0]-q[0])[0]
    const link=links.find(l=>l.to===b.id),kind=b.e.look&&facades[b.family+'/'+b.e.look]||facades[b.family]||['','']
    const front=b.shown?'at the landmark site':b.dropped?'not drawn':b.passes?.length&&!b.door?'open passage through the building':b.door?'door on the '+compass(b.door[2],b.door[3])+' side'+(link?', path of '+round(length(link.ps))+' m':b.street?', from the street':', across open ground'):b.family==='platform'||b.family==='dome'?'none':'no door drawn'
    return {
      id:b.id,cluster:b.cluster,group:b.group,en:b.e.en||groups[b.group].en+', unnamed building',bn:b.e.bn||'',at:[one(b.x),one(b.z)],
      size:b.size,area:round(b.area),storeys:b.levels,storeysFrom:b.known,height:one(b.levels*3.4),
      facade:kind[0],roof:kind[1],family:b.family+(b.e.look?'/'+b.e.look:''),
      boundary:near&&near[0]<80?wallWords[near[1]]:'open ground',approach:front,
      access:b.access,status:statusOf(b),...b.shown&&{site:b.shown},confidence:b.confidence,sources:b.e.src||['OSM'],
      note:[b.e.note,b.dropped&&'Not drawn, in the way of '+b.dropped+'.',b.cut&&!b.dropped&&'Cut back by '+b.cut.map(w=>w[0]+' ('+w[1]+' m²)').join(', ')+'.'].filter(Boolean).join(' ')
    }
  })
}
const count=(list,f)=>{const o={};for(const v of list){const k=f(v);o[k]=(o[k]||0)+1}return o}
const row=cells=>'| '+cells.map(c=>String(c).replace(/\|/g,'/')).join(' | ')+' |'
const table=(head,rows)=>[row(head),row(head.map(()=>'---')),...rows.map(row)].join('\n')
const number=n=>n.toLocaleString('en-US')

export function writeInventory(d){
  const {evidence,design,inventory,points,ways,links,walls,gates,mouths,fields,ponds,trees,lamps,cuts,problems,reach,land,blocks,all:drawnGround,neighbours,ours,plots,roads}=d
  mkdirSync('docs/living-dhaka',{recursive:true})
  const lost=(evidence.unlocated||[]).map(v=>({...v,status:'unlocated'}))
  const all=c=>[...inventory.filter(v=>v.cluster===c),...points.filter(v=>v.c===c),...lost.filter(v=>v.c===c)]
  const totals=clusters.map(([id,name])=>{
    const s=inventory.filter(v=>v.cluster===id),o=count(all(id),v=>v.status)
    return {id,name,buildings:s.length,named:s.filter(named).length,points:points.filter(v=>v.c===id).length,unlocated:lost.filter(v=>v.c===id).length,...Object.fromEntries(statuses.map(k=>[k,o[k]||0])),footprint:s.reduce((n,v)=>n+v.area,0)}
  })
  const sum=k=>totals.reduce((n,t)=>n+t[k],0)
  const wayKinds={service:'service lanes',minor:'side streets',driveway:'driveways',footway:'footpaths',path:'paths',pedestrian:'walking streets',corridor:'covered corridors',steps:'steps'}
  const paths=Object.entries(wayKinds).map(([k,name])=>({kind:k,name,count:ways.filter(w=>w.kind===k).length,metres:round(ways.filter(w=>w.kind===k).reduce((n,w)=>n+length(w.ps),0))})).filter(w=>w.count)
  const namedWays=Object.entries(ways.reduce((o,w)=>{if(w.name)o[w.name]=(o[w.name]||0)+length(w.ps);return o},{})).map(([name,m])=>({name,metres:round(m)})).sort((a,b)=>b.metres-a.metres)
  const groundWords={lawn:'lawns and gardens',bed:'flower beds',wood:'wooded ground',field:'playing fields',yard:'paved yards'}
  const greens=Object.entries(groundWords).map(([k,name])=>({kind:k,name,count:fields.filter(f=>f.k===k&&!f.drawn).length,area:round(fields.filter(f=>f.k===k&&!f.drawn).reduce((n,f)=>n+f.a,0)),added:fields.filter(f=>f.k===k&&f.drawn).length}))
  const wallMetres=count2(walls)
  const head={
    about:'Building-by-building inventory of the University of Dhaka campus as the game knows it. Made by scripts/compile-campus.mjs, do not edit by hand.',
    date:evidence.read||'2026-12-27',
    coordinates:'Game metres, x east, z south. Latitude and longitude convert with fromLatLon in scripts/campus-geometry.mjs.',
    source:'OpenStreetMap contributors through OpenFreeMap tiles, planet 20261220_080001, zoom 14, © OpenStreetMap contributors, ODbL 1.0',
    boundary:'The campus is not one polygon. It is taken as the mapped university area (relation of the University of Dhaka) with the Teacher-Student Centre, the central playground and the science annexe, which are mapped on their own.'+(design.land||[]).map(l=>' '+l.why+'.').join('')+' The Bangla Academy, the Atomic Energy Centre, Dhaka Medical College and Suhrawardy Udyan lie between them and are not campus.',
    statuses:meaning,
    totals:Object.fromEntries(totals.map(t=>[t.id,t]))
  }
  const lines=(k,list)=>JSON.stringify(k)+':[\n'+list.map(v=>JSON.stringify(v)).join(',\n')+'\n]'
  const text='{\n'+[...Object.entries(head).map(([k,v])=>JSON.stringify(k)+':'+JSON.stringify(v)),
    lines('structures',inventory),
    lines('points',points.map(p=>({id:p.id,cluster:p.c,en:p.en,bn:p.bn||'',at:p.at,...p.stand&&{drawnAt:[p.x,p.z]},status:p.status,...p.site&&{site:p.site},confidence:p.conf,sources:p.src,note:p.note||''}))),
    lines('unlocated',lost),
    lines('gates',gates.map(g=>({at:[one(g.x),one(g.z)],name:g.name,...g.at?{opening:g.at.map(one)}:{status:'located'}}))),
    lines('openings',mouths.map(m=>({at:[one(m.x),one(m.z)],width:one(m.w),...m.style&&{shape:m.style},...m.en&&{en:m.en},...m.label&&{bn:m.label.replace('\n',' · ')},from:m.mapped?'mapped gate':m.style?'photograph':'a lane or path crosses the wall here'}))),
    lines('ways',ways.map(w=>({kind:w.kind,...w.name&&{name:w.name},metres:round(length(w.ps)),width:w.w,from:w.ps[0].map(one),to:w.ps.at(-1).map(one)}))),
    lines('grounds',fields.map(f=>({kind:groundWords[f.k],at:[one(f.x),one(f.z)],area:round(f.a),...f.drawn&&{from:'our reading of a photograph'}}))),
    lines('ponds',ponds.map(p=>({kind:p.kind,at:[one(p.x),one(p.z)],area:round(p.a)}))),
    '"sources":'+JSON.stringify(evidence.sources)
  ].join(',\n')+'\n}\n'
  JSON.parse(text);writeFileSync('docs/living-dhaka/campus-inventory.json',text)

  // Readable tables.
  const md=[],say=(...t)=>md.push(...t,'')
  const src=list=>(list||[]).join(', ')
  say('# University of Dhaka campus inventory')
  say('Made by `node scripts/compile-campus.mjs` from `docs/living-dhaka/campus-evidence.json` (names, façades, sources), `docs/living-dhaka/campus-design.json` (walls and gates, our reading) and open map data. Do not edit this file by hand. The full record of every building, way, gate, field and pond is `docs/living-dhaka/campus-inventory.json`, what the game loads is `public/dhaka/overlay/campus.json`.')
  say('Evidence read on '+head.date+'. '+head.coordinates+' Map data: '+head.source+'. No Google imagery was used, stored or traced.')
  say('![Campus map, coloured by status](living-dhaka/campus-map.png)')
  say('The same map as a drawing one can zoom into: [campus-map.svg](living-dhaka/campus-map.svg).')
  say('## What the words mean')
  say(statuses.map(s=>'- **'+s+'**: '+meaning[s]+'.').join('\n'))
  say('Storeys: *map* means the height in the map data, *photo* counted in a photograph, *measured* from a published survey, *guess* means that nobody mapped it and the outline alone suggested a number. Access: *public*, *students* (students and their visitors), *restricted* (residents or staff), *unknown*.')
  say('**Boundary.** '+head.boundary)
  say('**Not on any map and therefore our reading:** boundary walls and railings, the exact place of doors, single trees, lamps, kerbs and the paving of the paths. Mapped gates and the ways that cross the edge decide where the walls open.')
  say('## Totals')
  say(table(['Cluster','Buildings','of these named','Points','Unlocated','Located','Blocked out','Modelled','Reviewed','Footprint m²'],[...totals.map(t=>[t.name,t.buildings,t.named,t.points,t.unlocated,t.located,t['blocked out'],t.modelled,t.reviewed,number(t.footprint)]),['**All**',sum('buildings'),sum('named'),sum('points'),sum('unlocated'),sum('located'),sum('blocked out'),sum('modelled'),sum('reviewed'),number(sum('footprint'))]]))
  say('Points are statues, memorials, graves and gates. The status columns count buildings, points and unlocated entries together.')
  const drawnOnes=inventory.filter(v=>!['located','unlocated'].includes(v.status)),guess=inventory.filter(v=>v.storeysFrom==='guess')
  say('- '+inventory.length+' buildings are mapped on campus ground, '+drawnOnes.length+' of them stand in the game. '+inventory.filter(v=>v.site).length+' belong to the landmark sites that were there before.\n- Storeys come from the map for '+inventory.filter(v=>v.storeysFrom==='map').length+', from a photograph, a text or a survey for '+inventory.filter(v=>!['map','guess'].includes(v.storeysFrom)).length+' and are a guess for '+guess.length+' buildings.\n- '+number(round(blocks.reduce((n,r)=>n+area(r),0)))+' m² of campus ground are drawn, houses and ponds included, out of '+number(round(land.reduce((n,r)=>n+abs(area(r)),0)))+' m² mapped as university land including its roads.')
  const homes=neighbours.filter(b=>b.outline&&!b.shown),extra=round(drawnGround.reduce((n,r)=>n+area(r),0)-blocks.reduce((n,r)=>n+area(r),0))
  if(homes.length)say('**Beside the campus, not counted anywhere above.** '+(design.beside||[]).map(l=>l.why).join('. ')+'. The game draws '+number(extra)+' m² of that ground and '+homes.length+' mapped buildings on it as plain blocks without names, because everybody walks past them between TSC, Doyel Chattar and the Shaheed Minar.')
  say('### Ways, gates and grounds')
  say(table(['Ways','Pieces','Metres'],[...paths.map(p=>[p.name,p.count,number(p.metres)]),['paths to doors, our reading',links.length,number(round(links.reduce((n,l)=>n+length(l.ps),0)))]]))
  if(namedWays.length)say('Named ways: '+namedWays.map(w=>w.name+' ('+w.metres+' m)').join(', ')+'. Streets of the game, such as Fuller Road or Nilkhet Road, are not counted here.')
  say(table(['Ground','Mapped','m²','Added by us'],[...greens.filter(g=>g.count||g.added).map(g=>[g.name,g.count,number(g.area),g.added||'']),['ponds and pools',ponds.length,number(round(ponds.reduce((n,p)=>n+p.a,0))),'']]))
  say('- '+gates.length+' gates are mapped, '+gates.filter(g=>g.at).length+' of them opened a wall in the game. '+mouths.length+' openings lead through the walls, '+mouths.filter(m=>m.style).length+' of them with a gate drawn after a photograph.\n- Walls and railings, our reading: '+Object.entries(wallMetres).map(([k,m])=>number(m)+' m '+wallWords[k]).join(', ')+'.\n- Trees '+number(trees.length)+' and lamps '+lamps.length+', placed by rule along lanes, ponds and lawns.\n- Openings, walls, trees and lamps are counted with those of the blocks beside the campus.')
  const open=mouths.filter(m=>m.style)
  if(open.length)say(table(['Gate drawn after a photograph','Bangla lettering','At x, z'],open.map(m=>[m.en,(m.label||'').replace('\n',' · ')+(m.sub?' · '+m.sub:''),one(m.x)+', '+one(m.z)])))
  for(const [id,name] of clusters){
    const mine=inventory.filter(v=>v.cluster===id),t=totals.find(t=>t.id===id)
    say('## '+name)
    say(t.buildings+' buildings, '+t.named+' named. '+statuses.map(s=>t[s]&&t[s]+' '+s).filter(Boolean).join(', ')+'.')
    const own=mine.filter(named).sort((a,b)=>b.area-a.area)
    if(own.length)say(table(['Building','At x, z','Size m','Floors','Outside','Boundary and way in','Access','In the game','Sure','Sources'],own.map(v=>[
      v.en+(v.bn?' <br>'+v.bn:''),v.at.join(', '),v.size.join(' × '),v.storeys+' ('+(known[v.storeysFrom]||v.storeysFrom)+')',v.facade+'; '+v.roof,v.boundary+'; '+v.approach,v.access,v.status+(v.site?', site '+v.site:''),v.confidence,src(v.sources)])))
    const notes=own.filter(v=>v.note)
    if(notes.length)say('Notes:\n\n'+notes.map(v=>'- **'+v.en+'**: '+v.note).join('\n'))
    const pts=[...points.filter(p=>p.c===id),...lost.filter(p=>p.c===id)]
    if(pts.length)say(table(['Statue, memorial, gate or missing part','At x, z','In the game','Sure','Sources','Note'],pts.map(p=>[p.en+(p.bn?' <br>'+p.bn:''),p.at?p.at.join(', '):'unknown',p.status+(p.site?', site '+p.site:''),p.conf||'',src(p.src),p.note||p.why||''])))
    const rest=mine.filter(v=>!named(v))
    if(rest.length)say('<details><summary>'+rest.length+' buildings without a name</summary>\n\n'+rest.map(v=>'- `'+v.id+'` '+v.at.join(', ')+' · '+v.size.join(' × ')+' m · '+v.storeys+' floor'+(v.storeys>1?'s':'')+' ('+(known[v.storeysFrom]||v.storeysFrom)+') · '+v.facade+' · '+v.status+(v.note?' · '+v.note:'')).join('\n')+'\n\n</details>')
  }
  say('## Exceptions and open questions')
  const gone=inventory.filter(v=>v.status==='located'),thinner=cuts.filter(c=>!c.b.dropped)
  say('**Mapped but not drawn, '+gone.length+' buildings.** The streets of the game are wider than the real ones and older landmark plots keep their place.\n\n'+(gone.map(v=>'- '+v.en+' (`'+v.id+'`, '+v.at.join(', ')+'): '+(v.note||'covered by an older plot')).join('\n')||'- none'))
  say('**Cut back, '+thinner.length+' buildings.**\n\n'+thinner.sort((a,b)=>a.left-b.left).map(c=>'- '+(c.b.e.en||'`'+c.b.id+'`')+': '+round(c.left*100)+' % left, '+c.why.map(w=>w[0]).join(', ')).join('\n'))
  say('**Storeys are a guess, '+guess.length+' buildings.** Named ones among them: '+(guess.filter(named).map(v=>v.en).join('; ')||'none')+'.')
  const weak=inventory.filter(v=>named(v)&&v.confidence==='low')
  say('**Name, use or outline uncertain, '+weak.length+' named buildings:** '+(weak.map(v=>v.en).join('; ')||'none')+'.')
  say('**Known, but without a place:**\n\n'+(lost.map(v=>'- '+v.en+(v.bn?' ('+v.bn+')':'')+': '+v.why).join('\n')||'- none'))
  const lonely=gates.filter(g=>!g.at)
  say('**Mapped gates that found no wall of ours, '+lonely.length+':** '+(lonely.map(g=>(g.name||'unnamed')+' at '+one(g.x)+', '+one(g.z)).join('; ')||'none')+'.')
  const shut=problems.filter(p=>/closed|no way|without a way|outside|holes|no wall|chosen/.test(p[0]))
  say('**Places where our plan and the map disagree:**\n\n'+[...shut.map(p=>'- '+p[0]+': '+p[1]),reach.door.length&&'- doors that cannot be reached: '+reach.door.join(', '),reach.pocket.length&&'- closed corners: '+reach.pocket.map(p=>p.x+', '+p.z+' ('+p.area+' m²'+(p.court?', court of '+p.court:'')+')').join('; ')].filter(Boolean).join('\n')+(shut.length||reach.door.length||reach.pocket.length?'':'- none'))
  say('**Interiors.** Only the older landmark sites have rooms. Nothing is drawn behind the walls of the buildings above, and nothing was invented to fill them.')
  say('## Sources')
  say(table(['Key','What','By','Date','Rights','Address'],Object.entries(evidence.sources).map(([k,s])=>[k,s.title+' ('+s.kind+')',s.author||'',s.date||'',s.rights||'facts only',s.url?'<'+s.url+'>':''])))
  writeFileSync('docs/du-campus-inventory.md',md.join('\n').trimEnd()+'\n')
  drawMap(d,totals)
  return totals
}
function count2(walls){const o={};for(const w of walls)o[w.style]=(o[w.style]||0)+length(w.ps);for(const k in o)o[k]=round(o[k]);return o}

// The map picture. Colour is the status, a dashed outline marks what is
// uncertain, red what is missing or cut.
export const colours={unlocated:'#c43b3b',located:'#e08a3c','blocked out':'#9fb3c4',modelled:'#5d8a66',reviewed:'#2f6b45'}
function drawMap({evidence,inventory,structures,neighbours,all,points,ways,links,walls,mouths,fields,ponds,blocks,plots,ownPlots,roads,cuts},totals){
  const b=blocks.map(bounds).reduce((a,c)=>[min(a[0],c[0]),min(a[1],c[1]),max(a[2],c[2]),max(a[3],c[3])]),pad=42,side=430
  const x0=round(b[0]-pad),z0=round(b[1]-pad-70),w=round(b[2]-b[0]+2*pad+side),h=round(b[3]-b[1]+2*pad+70)
  const at=ps=>ps.map(p=>one(p[0])+','+one(p[1])).join(' ')
  const out=[],put=s=>out.push(s)
  const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;')
  const status=new Map(inventory.map(v=>[v.id,v]))
  put('<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+[x0,z0,w,h].join(' ')+'" font-family="Helvetica,Arial,sans-serif">')
  put('<title>University of Dhaka campus in DHAKA 1212, by status</title>')
  put('<rect x="'+x0+'" y="'+z0+'" width="'+w+'" height="'+h+'" fill="#f6f3ea"/>')
  put('<g stroke="#d3d0c8" stroke-linecap="round">'+roads.map(e=>'<line x1="'+one(e.start.x)+'" y1="'+one(e.start.z)+'" x2="'+one(e.end.x)+'" y2="'+one(e.end.z)+'" stroke-width="'+one(e.width+5.7)+'"/>').join('')+'</g>')
  put('<g fill="#eeece4" stroke="#d3cdbb" stroke-width="1" stroke-dasharray="5 4">'+all.map(r=>'<polygon points="'+at(r)+'"/>').join('')+'</g>')
  put('<g fill="#e9e5d3" stroke="#cfc8ae" stroke-width="1">'+blocks.map(r=>'<polygon points="'+at(r)+'"/>').join('')+'</g>')
  const green={lawn:'#cfe0b4',bed:'#e6cfd9',wood:'#b4cd9b',field:'#bfdba2',yard:'#dcd8cb'}
  put('<g>'+fields.map(f=>'<polygon points="'+at(f.ring)+'" fill="'+green[f.k]+'"/>').join('')+ponds.map(p=>'<polygon points="'+at(p.ring)+'" fill="#8fbcd4"/>').join('')+'</g>')
  put('<g fill="none" stroke="#fffdf6" stroke-linecap="round" stroke-linejoin="round">'+[...ways,...links].map(l=>'<polyline points="'+at(l.ps)+'" stroke-width="'+l.w+'"/>').join('')+'</g>')
  put('<g fill="none" stroke="#7a4b3a" stroke-width="1.3">'+walls.map(l=>'<polyline points="'+at(l.ps)+'"/>').join('')+'</g>')
  put('<g fill="none" stroke="#3a5d8f" stroke-width="1.6" stroke-dasharray="6 4">'+[...plots,...ownPlots].map(p=>'<polygon points="'+at(p.ring)+'"/>').join('')+'</g>')
  put('<g fill="#d9d5ca" stroke="#a49d8c" stroke-width=".8">'+neighbours.filter(b=>b.outline).map(b=>'<path fill-rule="evenodd" d="'+b.outline.map(r=>'M'+at(r).replaceAll(' ','L')+'Z').join('')+'"><title>not university</title></path>').join('')+'</g>')
  put('<g stroke-width="1">'+structures.map(s=>{
    const v=status.get(s.id),shaky=v.confidence==='low'||v.storeysFrom==='guess',gone=v.status==='located'
    const d=(gone||s.shown?s.rings:s.outline).map(r=>'M'+at(r).replaceAll(' ','L')+'Z').join('')
    return '<path d="'+d+'" fill="'+colours[v.status]+'" fill-opacity="'+(gone?.45:1)+'" fill-rule="evenodd" stroke="'+(gone?'#c43b3b':shaky?'#5b5348':'#3e3a34')+'"'+(shaky||gone?' stroke-dasharray="2.4 2"':'')+'><title>'+esc(v.en+(v.bn?' · '+v.bn:'')+' · '+v.storeys+' floors ('+v.storeysFrom+') · '+v.status)+'</title></path>'
  }).join('')+'</g>')
  put('<g fill="none" stroke="#c43b3b" stroke-width="1.8">'+cuts.filter(c=>!c.b.dropped&&c.left<.93).map(c=>'<polygon points="'+at(c.b.rings[0])+'"/>').join('')+'</g>')
  put('<g>'+mouths.map(m=>'<circle cx="'+one(m.x)+'" cy="'+one(m.z)+'" r="'+(m.style?4.4:2.2)+'" fill="'+(m.style?'#7d3fa0':'#fff')+'" stroke="#4a2b5e" stroke-width=".9"/>').join('')+points.map(p=>'<rect x="'+one(p.at[0]-4)+'" y="'+one(p.at[1]-4)+'" width="8" height="8" transform="rotate(45 '+one(p.at[0])+' '+one(p.at[1])+')" fill="'+colours[p.status]+'" stroke="#201c18"><title>'+esc(p.en+' · '+p.status)+'</title></rect>').join('')+'</g>')
  // Names: large ones for the picture, all others for whoever zooms in.
  const taken=[],hit=q=>taken.some(t=>q[0]<t[2]&&q[2]>t[0]&&q[1]<t[3]&&q[3]>t[1])
  const list=inventory.filter(named).sort((p,q)=>(q.area+(q.site?4e3:0)+(q.family.includes('/')?900:0))-(p.area+(p.site?4e3:0)+(p.family.includes('/')?900:0)))
  const big=[],small=[]
  for(const v of list){
    const s=11,text=v.en.replace(/, (University of Dhaka|main building).*$/,''),wide=text.length*s*.55,q=[v.at[0]-wide/2,v.at[1]-s*1.05,v.at[0]+wide/2,v.at[1]+s*.65]
    if(v.area>650&&text.length<34&&!hit(q)){taken.push(q);big.push([v.at,text])}else small.push([v.at,text+(v.bn?' · '+v.bn:'')])
  }
  const letters=(list,s,extra='')=>'<g '+extra+' font-size="'+s+'" text-anchor="middle" fill="#1d1a16" stroke="#f6f3ea" stroke-width="'+s*.24+'" paint-order="stroke" stroke-linejoin="round">'+list.map(([p,t])=>'<text x="'+p[0]+'" y="'+p[1]+'">'+esc(t)+'</text>').join('')+'</g>'
  put(letters(small,3,'class="small"'));put(letters(big,11,'class="big"'))
  // Title and legend.
  const lx=x0+w-side+16
  let y=z0+46
  put('<text x="'+(x0+24)+'" y="'+(z0+48)+'" font-size="34" font-weight="700" fill="#1d1a16">University of Dhaka campus, what the game shows</text>')
  put('<text x="'+(x0+24)+'" y="'+(z0+76)+'" font-size="17" fill="#4b463d">Outlines © OpenStreetMap contributors (ODbL). North is up. One square of the grid is 100 m.</text>')
  put('<g stroke="#8d8676" stroke-width=".35">'+Array.from({length:Math.ceil(w/100)},(_,i)=>{const x=Math.ceil(x0/100)*100+i*100;return x<lx-20?'<line x1="'+x+'" y1="'+(z0+92)+'" x2="'+x+'" y2="'+(z0+h)+'"/>':''}).join('')+Array.from({length:Math.ceil(h/100)},(_,i)=>{const z=Math.ceil((z0+92)/100)*100+i*100;return z<z0+h?'<line x1="'+x0+'" y1="'+z+'" x2="'+(lx-20)+'" y2="'+z+'"/>':''}).join('')+'</g>')
  const item=(mark,text)=>{put(mark);put('<text x="'+(lx+36)+'" y="'+(y+6)+'" font-size="17" fill="#1d1a16">'+esc(text)+'</text>');y+=29}
  const box=(fill,more='')=>'<rect x="'+lx+'" y="'+(y-9)+'" width="26" height="18" fill="'+fill+'" stroke="#3e3a34" '+more+'/>'
  const sum=k=>totals.reduce((n,t)=>n+t[k],0)
  put('<text x="'+lx+'" y="'+y+'" font-size="21" font-weight="700" fill="#1d1a16">Status</text>');y+=30
  item(box(colours.reviewed),'reviewed · '+sum('reviewed'));item(box(colours.modelled),'modelled · '+sum('modelled'));item(box(colours['blocked out']),'blocked out · '+sum('blocked out'))
  item(box(colours.located,'fill-opacity=".45" stroke-dasharray="3 2"'),'located, not drawn · '+sum('located'));item('<text x="'+lx+'" y="'+(y+6)+'" font-size="17" fill="'+colours.unlocated+'">?</text>','unlocated, not on this map · '+sum('unlocated'))
  if(neighbours.length)item(box('#d9d5ca'),'neighbour, not university, not counted')
  item(box('#fff','stroke-dasharray="3 2"'),'dashed: storeys guessed or name unsure');item(box('none','stroke-width="2.4" style="stroke:#c43b3b"'),'red: mapped outline that was cut back')
  item('<circle cx="'+(lx+13)+'" cy="'+y+'" r="7" fill="#7d3fa0"/>','gate drawn after a photograph');item('<circle cx="'+(lx+13)+'" cy="'+y+'" r="5" fill="#fff" stroke="#4a2b5e" stroke-width="1.6"/>','other opening in the wall')
  item('<rect x="'+(lx+7)+'" y="'+(y-6)+'" width="12" height="12" transform="rotate(45 '+(lx+13)+' '+y+')" fill="'+colours.modelled+'" stroke="#201c18"/>','statue, memorial, grave');item('<rect x="'+lx+'" y="'+(y-9)+'" width="26" height="18" fill="none" stroke="#3a5d8f" stroke-width="2" stroke-dasharray="6 4"/>','plot of a landmark site')
  item('<line x1="'+lx+'" x2="'+(lx+26)+'" y1="'+y+'" y2="'+y+'" stroke="#7a4b3a" stroke-width="2.4"/>','wall or railing, our reading')
  y+=16;put('<text x="'+lx+'" y="'+y+'" font-size="21" font-weight="700" fill="#1d1a16">Buildings by cluster</text>');y+=28
  for(const t of totals){put('<text x="'+lx+'" y="'+y+'" font-size="15.5" fill="#1d1a16">'+esc(t.name)+'</text><text x="'+lx+'" y="'+(y+18)+'" font-size="14" fill="#5b5348">'+t.buildings+' mapped, '+t.named+' named, '+(t.modelled+t.reviewed)+' after evidence</text>');y+=43}
  y+=8;put('<text x="'+lx+'" y="'+y+'" font-size="21" font-weight="700" fill="#1d1a16">Known, but without a place</text>');y+=26
  put('<text font-size="14.5" fill="'+colours.unlocated+'">'+(evidence.unlocated||[]).map((v,i)=>'<tspan x="'+lx+'" y="'+(y+i*20)+'">'+esc(v.en.split(',')[0])+'</tspan>').join('')+'</text>')
  put('</svg>')
  writeFileSync('docs/living-dhaka/campus-map.svg',out.join('\n')+'\n')
}
