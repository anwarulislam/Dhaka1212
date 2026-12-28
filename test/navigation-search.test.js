import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {places,readCity} from '../src/city.js'
import {shopSites} from '../src/shop-stock.js'
import {sitesFor} from '../src/landmarks.js'
import {createPlaceSearch,mapDestinations} from '../src/place-search.js'
import {districtName,streetNames} from '../src/navigation-search-names.js'
import {metroRows} from '../src/metro-map.js'

const city=readCity(JSON.parse(readFileSync(new URL('../public/dhaka/streets.json',import.meta.url))))
const shops=shopSites(city),landmarks=sitesFor(city),start=city.spawn(0)
const destinations=mapDestinations(city,shops,landmarks)
const search=createPlaceSearch(city,destinations)

test('the full map distinguishes station names from shops, districts and the TSC gate',()=>{
  const catalog=new Map(destinations)
  const stations=metroRows({city,pos:start,type:'foot'})
  for(const row of stations)catalog.set(row.id,row)
  const find=createPlaceSearch(city,catalog)
  for(const row of stations)for(const name of [row.name,row.bn])assert.equal(find(name,start)[0]?.id,row.id,name)
  for(const query of ['metro','Metro Rail','মেট্রো রেল','মেট্রোরেল']){
    const hits=find(query,start)
    assert.equal(hits.length,8)
    assert.ok(hits.every(r=>r.kind==='metro'),query)
  }
  for(const [id,terms] of Object.entries({
    'metro-dhaka-university':['DU metro','TSC metro','ঢাবি মেট্রো','টিএসসি স্টেশন'],
    'metro-shahbag':['Shahbagh metro','Shahbagh station'],
    'metro-karwan-bazar':['Kawran Bazar metro'],
    'metro-uttara-center':['Uttara Centre metro'],
    'visit-tsc':['TSC','টিএসসি']
  }))for(const term of terms)assert.equal(find(term,start)[0]?.id,id,term)
  for(const term of ['সংসদ ভবন','জুলাই স্মৃতি জাদুঘর'])assert.ok(find(term,start)[0]?.rank<=1,term)
})

test('English, Bengali, compact initials and mixed whitespace reach the same NSU gate',()=>{
  for(const query of ['NSU','  nSu ','n. s. u.','north    SOUTH university','নর্থ সাউথ বিশ্ববিদ্যালয়','নর্থ সাউথ বিশ্ববিদ্যালয়','এন এস ইউ','নর্থ সাউথ ইউনিভার্সিটি','Bashundhara nsu']){
    const [result]=search(query,start)
    assert.equal(result.id,'visit-nsu',query)
    assert.equal(result.district,'Bashundhara')
    assert.equal(result.point,landmarks.find(s=>s.id==='nsu').target)
  }
})

test('all 30 districts, shops and landmarks retain their original IDs, names and stops',()=>{
  assert.equal(destinations.size,30+shops.length+landmarks.length)
  for(const place of places){
    const bn=districtName(place.name,true)
    assert.match(bn,/\p{Script=Bengali}/u)
    for(const name of [bn,place.name]){
      const match=search(name,start).find(r=>r.id===String(place.id))
      assert.equal(match?.rank,0,name)
      assert.equal(match.point.name,place.name)
    }
  }
  for(const shop of shops)assert.equal(destinations.get(shop.id).point,shop.stop)
  for(const site of landmarks)assert.equal(destinations.get('visit-'+site.id).point,site.target)
  for(const [query,id] of [['Tara Masjid','visit-tara-masjid'],['বাংলা একাডেমি','visit-bangla-academy'],['BRACU','visit-brac'],['গুলশান 2','visit-gulshan'],['Gulshan ২','visit-gulshan'],['Karwan Bazar','16'],['tea mirpur','tea-10']]){
    assert.equal(search(query,start)[0].id,id,query)
  }
  assert.equal(search('হাজী চা ঘর',start)[0].point,shops.find(s=>s.id==='tea').stop)
})

test('search resolves Bengali digits, numbered roads, aliases and fallback street names',()=>{
  for(const query of ['রোড ১১ বনানী','road ১১ banani','Rd. #11 Banani','সড়ক নং ১১ বনানী']){
    const [hit]=search(query,start)
    assert.equal(hit.kind,'street',query)
    assert.equal(hit.district,'Banani')
    assert.equal(city.nearest(hit.point.x,hit.point.z).edge.name,'Road 11')
  }
  for(const [query,name] of [['প্রগতি সরণি','Pragati Sarani'],['Gulshan Avenue','Gulshan Ave'],['ইংলিশ সড়ক','English Road'],['NSU Main Campus Road','NSU Main Campus Road']]){
    assert.equal(search(query,start)[0].name,name)
  }
  assert.deepEqual(streetNames('Road 11'),{bn:'রোড ১১',en:'Road 11'})
  assert.deepEqual(streetNames('বকুল গলি'),{bn:'বকুল গলি',en:''})
  assert.deepEqual(streetNames('Unnamed Lane'),{bn:'',en:'Unnamed Lane'})
})

test('exact names then aliases outrank prefixes, with duplicate names sorted from each new position',()=>{
  const catalog=new Map()
  function add(id,x,name,aliases=[]){
    catalog.set(id,{kind:'shop',point:{x,z:0},id,name,district:'Mirpur',aliases})
  }
  add('far',1000,'Tea House')
  add('near',10,'Tea House')
  add('prefix',1,'Tea House Central')
  add('alias',2,'Cha Ghar',['tea house'])
  const find=createPlaceSearch({segments:[]},catalog)
  assert.deepEqual(find('Tea House',{x:0,z:0}).map(r=>r.id),['near','far','alias','prefix'])
  assert.equal(find('Tea House',{x:950,z:0})[0].id,'far')
  assert.deepEqual(find('  ',{x:0,z:0},2).map(r=>r.id),['prefix','alias'])
  assert.deepEqual(find('???',start),[])
  assert.deepEqual(find('ZZZ-404',start),[])
})

test('Nikunja by either spelling, Sector 7 and Rajlaxmi are found, not Kuril or Khilkhet',()=>{
  // Without a number both halves come first, in either order.
  for(const query of ['Nikunja','Nikunjo','নিকুঞ্জ','nikunja '])
    assert.deepEqual(search(query,start).slice(0,2).map(r=>r.id).sort(),['visit-nikunja-1','visit-nikunja-2'],query)
  for(const [id,queries] of Object.entries({
    'visit-nikunja-1':['Nikunja 1','Nikunjo-1','নিকুঞ্জ ১','নিকুঞ্জ-১'],'visit-nikunja-2':['Nikunja 2','Nikunjo 2','নিকুঞ্জ ২','নিকুঞ্জ-২'],
    'visit-uttara-sector':['Uttara Sector 7','উত্তরা সেক্টর ৭'],'visit-azampur':['Azampur','আজমপুর'],
    'visit-rajlaxmi':['Rajlaxmi','Rajlakshmi','Raj Lakshmi','রাজলক্ষ্মী','রাজলক্ষী','Rajlaxmi Overbridge']
  }))for(const query of queries){
    const [hit]=search(query,start);assert.equal(hit.id,id,query);assert.doesNotMatch(hit.district,/Kuril|Khilkhet/,query)
  }
  for(const id of ['nikunja-1','nikunja-2'])assert.equal(destinations.get('visit-'+id).district,'Nikunja')
  // The districts themselves are still there.
  for(const name of ['Kuril','Khilkhet','Uttara'])assert.equal(search(name,start)[0].name,name)
})

test('every place of the living city is found in the spellings people type',()=>{
  const said={tsc:['TSC','টিএসসি','TSC auditorium','Raju','রাজু ভাস্কর্য'],ducsu:['DUCSU','ডাকসু ভবন','ducsu building'],modhu:['Modhur Canteen','Madhur canteen','মধুর ক্যান্টিন'],
    arts:['Kala Bhaban','Kola Bhobon','কলা ভবন','Arts building','Aparajeyo Bangla','অপরাজেয় বাংলা','Bottola','বটতলা'],library:['Central Library','কেন্দ্রীয় গ্রন্থাগার'],
    ruqayyah:['Rokeya Hall','রোকেয়া হল'],charukala:['Charukola','Charukala','চারুকলা','Fine Arts'],hakim:['Hakim Chattar','হাকিম চত্বর'],curzon:['Curzon Hall','কার্জন হল'],doyel:['Doyel Chattar','Doel Chattar','দোয়েল চত্বর'],minar:['Shahid Minar','শহীদ মিনার'],
    smhall:['SM Hall','Salimullah Muslim Hall'],jagannath:['Jagannath Hall','জগন্নাথ হল'],dhakagate:['Dhaka Gate','Mir Jumla gate'],
    sangsad:['Parliament','সংসদ ভবন'],'july-museum':['July museum','জুলাই জাদুঘর','July Mass Uprising Memorial Museum'],ganabhaban:['Ganabhaban','গণভবন'],
    novotheatre:['Novotheatre','planetarium','নভোথিয়েটার'],'military-museum':['Military Museum','সামরিক জাদুঘর'],
    'nikunja-1':['Nikunja 1','Nikunjo 1','নিকুঞ্জ ১','নিকুঞ্জ-১'],'nikunja-2':['Nikunja 2','Nikunjo 2','নিকুঞ্জ ২'],rajlaxmi:['Rajlaxmi','Rajlokkhi','রাজলক্ষ্মী'],
    shankhari:['Shankhari Bazar','Sakhari bazar','শাঁখারী বাজার','শাঁখারিবাজার'],chawk:['Chawk Bazar','Chawkbazar','চকবাজার'],tatibazar:['Tantibazar'],'gulshan-lane':['Gulshan night market'],airport:['Shahjalal airport']}
  for(const [id,list] of Object.entries(said))for(const query of list)assert.equal(search(query,start)[0]?.id,'visit-'+id,query)
  // The lanes behind the main streets come right after them.
  for(const [query,id] of [['Tatibazar','tatibazar-lane'],['চকবাজার','chawk-lane'],['Banani Road 11','banani-11']])assert.ok(search(query,start).some(r=>r.id==='visit-'+id),query)
})
