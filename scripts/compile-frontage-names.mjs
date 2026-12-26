// Use the same 66 cached OpenFreeMap vector tiles as compile-dhaka.mjs.
// © OpenStreetMap contributors · ODbL 1.0. See public/dhaka/NOTICE.txt.
// Choose one compatible, unoccupied building per POI at build time. This
// avoids nearest-neighbour scans in the renderer and duplicates at tile seams.
import {readFileSync,writeFileSync} from 'node:fs'
import {VectorTile} from '@mapbox/vector-tile'
import {PbfReader} from 'pbf'
import {readCity} from '../src/city.js'
import {CELL,frontages} from '../src/city-build-plots.js'
import {design} from '../src/city-build-facades.js'
import {sitesFor} from '../src/landmarks.js'
import {shopSites} from '../src/shop-stock.js'
import {yard} from '../src/moholla-play.js'
import {reserved as runway} from '../src/flight-runway.js'
import {nearDrive} from '../src/gateway-paths.js'
import {onRail} from '../src/gateway-network.js'

const city=readCity(JSON.parse(readFileSync('public/dhaka/streets.json')))
const sites=sitesFor(city),shops=shopSites(city)
const key=(x,z)=>Math.round(x*10)+','+Math.round(z*10)
const hosts=new Set(shops.map(s=>key(s.wall.x,s.wall.z)))
const fold=s=>s.toLowerCase().replace(/[^\p{L}\p{N}\p{M}]/gu,'')
const branches=Object.values(JSON.parse(readFileSync('src/shop-identity-data.json')))
const occupied=new Set(branches.filter(s=>Number.isFinite(s.x)).map(s=>key(s.x,s.z)))
const used=new Set([...shops,...branches,...sites].flatMap(s=>[fold(s.name),fold(s.bn||'')]))
const kinds=new Map()
for(const [k,v] of Object.entries({
  mosque:'muslim',school:'school college kindergarten',food:'restaurant fast_food cafe food_court',
  pharmacy:'pharmacy chemist',general:'general convenience supermarket department_store',
  tech:'mobile_phone electronics computer',clothes:'clothes tailor fabric',garage:'car_parts car_repair motorcycle',
  jewellery:'jewelry',bakery:'bakery confectionery',beauty:'beauty cosmetics',hardware:'hardware',
  bikes:'bicycle',optics:'optician',dental:'dentist',photo:'photo',books:'books stationery copyshop',
  shoes:'shoes',fruit:'greengrocer',hair:'hairdresser',hotel:'hotel'
}))for(const type of v.split(' '))kinds.set(type,k)
const phi=23.76*Math.PI/180,scale=40075016.686*Math.cos(phi)/16384
const x0=(90.4+180)*16384/360,z0=(1-Math.asinh(Math.tan(phi))/Math.PI)*8192
const poi=[],seen=new Set(),pins=new Set(),buckets=new Map()
function clean(t){
  return String(t||'').normalize('NFC').replace(/\s+/g,' ').trim()
    .replace(/^\d+\.\d+,\s*\d+\.\d+\s+/,'').replace(/^\(([^()]+)\)$/,'$1')
    .replace(/(?:beauty )?beauty_parlour/ig,'Beauty Parlour').replaceAll('_',' ')
    .replace(/\(\s*beside\b.*$/i,'').replace(/,(?=(?:fast food restaurant|electronics store)\b)/ig,', ')
    .split(/;|,\s+(?![^,]*(?:branch|campus|শাখা))/i)[0]
    .replace(/^[\s.,;:|*-]+|[\s.,;:|*-]+$/g,'')
}
const placeholders=/^(?:none|null|undefined|dddf|frghxfh|GGG|(?:temporary )?(?:street )?vendors?(?: \(.*\))?|clothes|confection[ae]ry|medicine|restur[ea]nt|optics|s[ae]lo{1,2}n|photocopy|bakery|shoes|hardware?|electronics|tailors?|cafeteria|(?:street )?food (?:cart|court)|fast food|tea st(?:all|ol)|(?:book|stationery|rice|electronic[s]?|garments|grocery|general|retail|departmental|cloth(?:e|ing)?|shoe|optical|vegetable|fast food) (?:shops?|store|outlet))$/i
const labels=/^(?:corner shop|school library|college canteen|medicine (?:house|center)|parlour|telecom|drug supply|(?:optical|computer) services|(?:motor )?workshop|g[ae]rments|automobile repairing shop|hom[ei]opathy|beauty parlar|canteen|hardware store)$/i
const generic=/^(?:jame |central |local )?(?:masjid|mosjid|mosque|school|shop|restaurant|pharmacy|hotel|মসজিদ|জামে মসজিদ|স্কুল|দোকান|ফার্মেসি)$/i
const usable=s=>s.length>=3&&s.length<=65&&/[\p{L}]/u.test(s)&&!/[<>{}@\u0000-\u001f]|\d{7}|https?:|www\.|\b(?:closed|proposed|unknown|under construction|unnamed|abandoned)\b/i.test(s)
for(let i=12303;i<=12308;i++)for(let j=7071;j<=7081;j++){
  const layer=new VectorTile(new PbfReader(readFileSync('tmp/osm/'+i+'-'+j+'.pbf'))).layers.poi
  if(!layer)continue
  for(let n=0;n<layer.length;n++){
    const f=layer.feature(n),p=f.properties,kind=kinds.get(p.subclass||p.class)
    if(!kind||f.type!==1)continue
    const pt=f.loadGeometry()[0][0],x=Math.round((i+pt.x/layer.extent-x0)*scale),z=Math.round((j+pt.y/layer.extent-z0)*scale)
    const raw=clean(p.name_en||p['name:en']||p['name:latin']||p.name)
    const bn=clean(p['name:bn']||p['name:nonlatin']||(/[\u0980-\u09ff]/.test(p.name)?p.name:''))
    const name=usable(bn)&&/[\u0980-\u09ff]/.test(bn)?bn:raw
    const id=fold(name)
    if(occupied.has(key(x,z))||!usable(name)||!usable(raw)||!id||used.has(fold(raw))||used.has(fold(name))||pins.has(id+key(x,z)))continue
    if([raw,name].some(s=>labels.test(s)||generic.test(s)||placeholders.test(s)))continue
    if(kind!=='mosque'&&kind!=='school'&&/(?:\b(?:school|masjid|mosque)|স্কুল|মসজিদ|বিদ্যালয়)$/i.test(name))continue
    if(kind==='mosque'&&!/mosque|m[ao]sj[iae]d|মসজিদ/i.test(name+' '+raw))continue
    if(kind==='school'&&!/school|college|academy|kindergarten|বিদ্যালয়|স্কুল|কলেজ|একাডেমি/i.test(name+' '+raw))continue
    // The public landmark models already carry these identities.
    if(sites.some(s=>s.contains(x,z,3)||s.civic&&Math.hypot(x-s.x,z-s.z)<175&&(kind===s.civic||s.civic==='academy'&&kind==='school')))continue
    pins.add(id+key(x,z))
    const civic=kind==='mosque'||kind==='school',r=civic?42:24
    const place={x,z,kind,name,civic,r,options:[],repeat:seen.has(id)}
    seen.add(id)
    poi.push(place)
    for(let u=Math.floor((x-r-12)/CELL);u<=Math.floor((x+r+12)/CELL);u++)
      for(let v=Math.floor((z-r-12)/CELL);v<=Math.floor((z+r+12)/CELL);v++){
        const id=u+','+v
        if(!buckets.has(id))buckets.set(id,[])
        buckets.get(id).push(place)
      }
  }
}
console.log(poi.length,'named POIs in',buckets.size,'tiles')
for(const [tile,group] of buckets){
  const [i,j]=tile.split(',').map(Number)
  const nearby=sites.filter(s=>Math.hypot(s.x-(i+.5)*CELL,s.z-(j+.5)*CELL)<s.radius+180)
  for(const lot of frontages(city,i,j)){
    const {x,z,w,d,fx,fz}=lot,u=x-fx*d*.5,v=z-fz*d*.5,r=Math.max(w,d)*.55
    const plot=key(x,z)
    if(hosts.has(plot)||yard.contains(u,v,r)||runway(u,v,r)||nearDrive(u,v,r)||onRail(u,v,r)||nearby.some(s=>s.contains(u,v,r)||s.path(u,v,r)))continue
    const a=design(lot)
    if(a.special&&a.special!=='mosque')continue
    for(const p of group){
      const dist=Math.hypot(x-p.x,z-p.z)
      if(dist>p.r)continue
      if(p.civic){
        if(w<(p.kind==='mosque'?7.2:8.8)||d<5.2||a.special&&p.kind!=='mosque')continue
        const score=dist-Math.min(w,16)*.35-(a.special?12:0)
        p.options.push({plot,score})
      }else{
        if(a.special||!a.upscale&&(a.home||a.glass&&a.seed%3!==0)||!a.shops.length)continue
        if(a.upscale&&!['tech','food','clothes','hotel','jewellery','beauty','optics'].includes(p.kind))continue
        for(const [index,shop] of a.shops.entries()){
          const offset=Math.hypot(x+shop.x*fz-p.x,z-shop.x*fx-p.z)
          if(offset<=p.r)p.options.push({plot,index,score:offset+(shop.shut?6:0)})
        }
      }
    }
  }
}
const out={},counts={},campuses=new Set()
for(const p of poi.sort((a,b)=>Number(b.civic)-Number(a.civic)||Number(a.repeat)-Number(b.repeat)||a.options.length-b.options.length)){
  if(used.has(fold(p.name))||p.civic&&campuses.has(key(p.x,p.z)))continue
  const a=p.options.sort((a,b)=>a.score-b.score).find(a=>p.civic?!out[a.plot]:!out[a.plot]?.site&&!out[a.plot]?.[a.index])
  if(!a)continue
  used.add(fold(p.name))
  if(p.civic)campuses.add(key(p.x,p.z))
  const record=out[a.plot]??={}
  record[a.index??'site']=[p.kind,p.name,p.x,p.z]
  counts[p.kind]=(counts[p.kind]||0)+1
}
const counters=branches.filter(s=>Number.isFinite(s.x))
writeFileSync('public/dhaka/frontages.json',JSON.stringify({plots:out,counters})+'\n')
console.log('Named plots',Object.keys(out).length,'signs',Object.values(counts).reduce((a,b)=>a+b,0),counts)
