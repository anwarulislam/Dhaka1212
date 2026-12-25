import {quote,sell} from './shop-economy.js'
import {diningHall} from './dining-hall.js'

// Fictional businesses, deliberately sited beside playable roads. Rents,
// menus and prices are part of the game. Facing +Z at the public entrance.
const venues=[
  ['bangshal','Old Dhaka','Dum Bari','দম বাড়ি',833.65,4737.082,3.11887,'copper','kacchi'],
  ['gulshan','Gulshan','Kopi & Co.','কপি অ্যান্ড কোং',1467.49,-3171.041,-1.20362,'mint','coffee'],
  ['dhanmondi','Dhanmondi','Lakehouse Coffee','লেকহাউস কফি',-2526.23,1621.05,-2.58334,'indigo','cold'],
  ['mirpur','Mirpur','Mirpur Handi','মিরপুর হাঁড়ি',-3612.2,-5834.972,.18165,'scarlet','tehari'],
  ['banani','Banani','Bagan Kitchen','বাগান কিচেন',800.808,-3433.651,1.42016,'mint','fish'],
  ['mohammadpur','Mohammadpur','Shahi Paratha','শাহী পরোটা',-3579.705,-162.685,1.89195,'copper','paratha'],
  ['shahbag','Shahbag','Cha O Golpo','চা ও গল্প',-430.051,2704.61,-1.60875,'scarlet','singara'],
  ['uttara','Uttara','Kashful Café','কাশফুল ক্যাফে',-694.474,-12210.108,.03076,'indigo','lassi'],
  ['bashundhara','Bashundhara','Block F Canteen','ব্লক এফ ক্যান্টিন',3613.821,-6719.285,-3.04025,'mint','khichuri'],
  ['motijheel','Motijheel','Lunch Bell','লাঞ্চ বেল',2103.714,3627.512,-.59103,'scarlet','fish'],
  ['khilkhet','Khilkhet','Hearth & Bean','হার্থ অ্যান্ড বিন',2234.722,-8593.097,1.49097,'indigo','coffee'],
  ['farmgate','Farmgate','Dhaka Bhoj','ঢাকা ভোজ',-1157.23,291.242,1.49661,'copper','khichuri'],
  ['ramna','Ramna','Bela Café','বেলা ক্যাফে',835.479,2314.654,1.5458,'mint','cold'],
  ['khilgaon','Khilgaon','Nokshi Pitha','নকশি পিঠা',3722.055,1437.565,-2.87947,'scarlet','pitha']
]
export const diningSites=venues.map(([key,district,name,bn,x,z,yaw,style,special])=>({
  id:'dine-'+key,dining:true,district,name,bn,x,z,yaw,w:20,d:18,build:diningHall,
  style,special,digital:style==='indigo'||style==='mint',spawn:[0,8.34],meet:[4.83,-6.52]
}))

const recipes={
  kacchi:['Kacchi biryani','কাচ্চি বিরিয়ানি','Mutton, saffron rice and a golden potato',265,37,'rice'],
  tehari:['Beef tehari','গরুর তেহারি','Mustard oil, green chilli and fragrant rice',165,30,'rice'],
  fish:['Rui machh & rice','রুই মাছ ভাত','Rohu curry with steamed rice and lime',155,27,'fish'],
  khichuri:['Bhuna khichuri','ভুনা খিচুড়ি','Yellow lentils, ghee and a fried egg',105,23,'rice'],
  paratha:['Paratha & dal','পরোটা ডাল','Flaky flatbread and a bowl of lentils',60,15,'bread'],
  singara:['Two singaras','দুইটা শিঙাড়া','Crisp potato parcels and tamarind sauce',30,9,'snack'],
  pitha:['Patishapta','পাটিসাপটা','Coconut and date molasses crêpes',65,13,'bread'],
  cha:['Dudh cha','দুধ চা','Strong milk tea with cardamom',20,4,'tea'],
  coffee:['Flat white','ফ্ল্যাট হোয়াইট','Double espresso with steamed milk',125,8,'coffee'],
  cold:['Iced coffee','আইসড কফি','Coffee, ice and condensed milk',135,9,'iced'],
  lassi:['Sweet lassi','মিষ্টি লাচ্ছি','Chilled yoghurt and rose water',75,12,'iced'],
  juice:['Mango juice','আমের রস','Kawran mango, crushed ice and fresh mint',75,12,'iced'],
  lemon:['Lebu shorbot','লেবুর শরবত','Fresh lime, mint and black salt',45,6,'iced']
}
export const dishes=Object.fromEntries(Object.entries(recipes).map(([id,[name,bn,note,price,health,kind]])=>
  [id,{id,name,bn,note,price,health,kind,drink:['tea','coffee','iced'].includes(kind)}]))
const kitchen={
  copper:'kacchi tehari paratha singara cha coffee lassi lemon',
  scarlet:'tehari fish singara pitha cha coffee lemon lassi',
  mint:'fish khichuri paratha pitha coffee cold cha lemon',
  indigo:'khichuri kacchi singara pitha cold coffee lassi cha'
}
export function tableMenu(site,g){
  const list=kitchen[site.style].split(' ').map(id=>dishes[id])
  const special=dishes[site.special]
  if(!list.includes(special))list[special.drink?7:3]=special
  if(site.id==='dine-mohammadpur')list[7]=dishes.juice
  list.sort((a,b)=>Number(b.id===site.special)-Number(a.id===site.special))
  return g?list.map(item=>({...item,...quote(g,site.id,item.id,item.price)})):list
}

// Validate the complete ticket first so a last-minute shortage can't take
// a drink off the shelf, or earn a meal, without settling the matching bill.
export function serveOrder(g,site,items){
  if(!items.length||new Set(items.map(i=>i.id)).size!==items.length)return false
  const menu=tableMenu(site,g)
  if(items.some(i=>!menu.find(x=>x.id===i.id)?.left))return false
  for(const item of items)sell(g,site.id,item.id,item.price)
  return true
}
export const menuPayload=site=>'dhaka1212:menu/'+site.id.slice(5)
