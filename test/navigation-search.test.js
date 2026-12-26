import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {places,readCity} from '../src/city.js'
import {shopSites} from '../src/shop-stock.js'
import {sitesFor} from '../src/landmarks.js'
import {createPlaceSearch,mapDestinations} from '../src/place-search.js'
import {districtName,streetNames} from '../src/navigation-search-names.js'

const city=readCity(JSON.parse(readFileSync(new URL('../public/dhaka/streets.json',import.meta.url))))
const shops=shopSites(city),landmarks=sitesFor(city),start=city.spawn(0)
const destinations=mapDestinations(city,shops,landmarks)
const search=createPlaceSearch(city,destinations)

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
