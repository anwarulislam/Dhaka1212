// Coordinates are [east, south, floor] in the parent building's frame.
// A counter can be approached from the street or pinned in the city guide.
export const places=[
  ['press','charukala',[0,-23,0],'চারুকলা','Block printing','Walk to the print workshop at the back of the gallery.'],
  ['modhu','modhu',[0,-5,.44],'মধুর ক্যান্টিন','Modhur Canteen','Find the counter behind the tables.'],
  ['hakim','hakim',[0,-6,0],'হাকিম চত্বর','Outdoor adda','Across the courtyard by the tea stalls.'],
  ['bench','tsc',[-8,-19.1,0],'চায়ের আড্ডা','Sit for tea','A seat facing the lawn. Listen for a neighbourhood tip.'],
  ['canteen','tsc',[-13.5,-61,0],'টিএসসি ক্যাফেটেরিয়া','TSC cafeteria','Follow the covered walk to the back of the student centre.'],
  ['lecture','curzon',[0,-37,.51],'বিজ্ঞান','Lecture theatre','Go through the arches and down the centre aisle.'],
  ['pharmacy','dmc',[15,2,0],'ওষুধের দোকান','Hospital pharmacy','Inside the hospital, across from the waiting area.'],
  ['folio','alia',[0,0,0],'পাণ্ডুলিপি','Manuscript case','Find the display in the reading hall.'],
  ['spices','chawk',[14,-3,0],'মসলা ঘর','Spice merchant','Follow the market lane to the covered shop on the right.'],
  ['food','chawk',[-17,31,0],'ইফতার বাজার','Iftar stalls','Take a left at the entrance for hot jilapi.'],
  ['bindery','nilkhet',[0,-6,0],'পুরোনো বই','Used books','Walk down the booksellers’ passage.'],
  ['fabric','newmarket',[29,37,0],'কাপড়ের দোকান','Textile counter','Look for the bolts of cloth to the right of the entrance.'],
  ['dome','ahsan',[0,-9,5.79],'রংমহল','Palace gallery','Ascend the grand staircase and walk inside.'],
  ['garden','lalbagh',[0,11,0],'বাগান','Garden path','Walk up the red brick path towards the tomb.'],
  ['dining','gulshan',[0,-12,0],'লেক অ্যান্ড স্কাই','Lake & Sky','The restaurant desk is inside the glass frontage.']
].map(([id,site,point,bn,title,hint])=>({id,site,point,bn,title,hint}))

// Short museum labels. Sources and building interpretation in docs/free-roam.md.
export const leaves={
  folio:['1961','Moving a library','Dhaka Alia moved to Bakshibazar in 1961. Imagine packing up a collection of rare manuscripts, then bringing them across the city to a new reading room.'],
  garden:['1678','A garden inside a fort','Lalbagh was planned as a fortified residence for Mughal governors. The audience hall, mosque and tomb of Bibi Pari still stand within its walls.'],
  dome:['1888','A new skyline','A storm in April 1888 damaged the palace. The repairs included a new dome over the Rang Mahal. The city would see that silhouette from the Buriganga.'],
  lecture:['1921','From town hall to science','The foundation stone was laid in 1904. Curzon Hall became part of the university’s science section when Dhaka University opened in 1921.']
}
export const goods={
  // name, English label, taka, health restored, seconds of sprint, optional dye
  jilapi:['শাহী জিলাপি','Shahi jilapi',35,17,30],
  kebab:['কাবাব','Seekh kebab',95,40,70],
  haleem:['হালিম','Haleem',85,45,40],
  dates:['খেজুর','Dates',25,12,65],
  sherbet:['শরবত','Rose sherbet',20,8,85],
  feast:['বড় বাপের পোলায় খায়','Chawk special',180,100,180],
  tea:['দুধ চা','Milk tea',15,12,15],
  chotpoti:['চটপটি','Chotpoti',40,26,60],
  fuchka:['ফুচকা','Fuchka',45,30,60],
  lunch:['ভাত ডাল','Rice and dal',55,42,45],
  sweets:['পান্তা ইলিশ','Panta ilish',135,65,180],
  biryani:['কাচ্চি','Kacchi biryani',285,100,240],
  borhani:['বোরহানি','Borhani',75,30,120],
  bandage:['ব্যান্ডেজ','Bandages',45,35,0],
  aid:['প্রাথমিক চিকিৎসা','First aid pouch',105,95,0],
  salt:['স্যালাইন','Saline',30,0,90],
  masala:['চাট মসলা','Chaat masala',38,0,0],
  memoir:['স্মৃতিকথা','Dhaka memoir',85,0,0],
  design:['নকশা','Pattern book',70,0,0],
  indigo:['নীল','Indigo cotton',140,0,0,0x26459a],
  red:['আলতা','Vermilion dye',110,0,0,0xb32934],
  teal:['ফিরোজা','Turquoise cotton',130,0,0,0x078677],
  mango:['পাকা আম','Ripe mango',36,23,35],
  greenmango:['কাঁচা আম','Green mango',26,15,20],
  banana:['কলা','Banana',13,17,40],
  guava:['পেয়ারা','Guava',20,20,25],
  riverbook:['নদীর চিঠি','Letters from the River',56,0,0],
  kitebook:['লাল ঘুড়ি','The Red Kite',56,0,0],
  busbook:['শেষ বাস','The Last Bus',56,0,0],
  roses:['গোলাপ','Red roses',60,0,0],
  marigolds:['গাঁদা','Marigold bouquet',30,0,0],
  jasmine:['বেলি','Jasmine bouquet',45,0,0],
  bouquet:['ফুলের তোড়া','Mixed bouquet',45,0,0],
 // From the stalls opposite Curzon Hall. New goods go last: a price depends on the place in this list.
 claytoy:['মাটির খেলনা','Clay toy',120,0,0],
 moneyplant:['মানিপ্ল্যান্ট','Money plant',60,0,0]
}
export const stalls={modhu:['tea','lunch','fuchka'],hakim:['tea','chotpoti','sherbet'],food:['jilapi','haleem','kebab','sherbet','dates','feast'],canteen:['tea','chotpoti','fuchka','lunch'],
  spices:['masala','sherbet','feast'],bindery:['memoir','design'],fabric:['indigo','red','teal'],pharmacy:['bandage','aid','salt'],dining:['biryani','borhani','kebab']}
export const books={
  riverbook:'At the ghat, Ma tied a blue thread to my wrist. “Follow the river home.” Years later I found the same blue thread around every letter she had sent me.',
  kitebook:'Everyone on our roof claimed the red kite. Only my little brother knew the truth. He had written his name inside the tail, where the wind would read it.',
  busbook:'The last bus stopped outside the bakery. Nobody got on. The conductor held out a paper bag, and a boy on the pavement smiled. His father had remembered the bread.'
}
export const bouquets=['roses','marigolds','jasmine','bouquet','claytoy','moneyplant']
export function benefit(key){
  if(books[key])return 'Read an excerpt or swap at a bookshop'
  if(bouquets.includes(key))return 'Gift to a friend at a campus or landmark'
  const [,,price,hp,energy,dye]=goods[key]
  if(dye)return 'Change your current character’s outfit colour'
  if(key==='masala')return 'Adds 25 health to a street snack. You can also offer it to a local.'
  if(!hp&&!energy)return 'Read and review for +'+Math.round(price*.62)+' followers'
  return [hp?'+'+hp+' health':'',energy?energy+'s sprint':''].filter(Boolean).join(' · ')
}
export function useItem(g,bag,key){
  const [label,,price,hp,energy,dye]=goods[key]
  if(!bag[key])return false
  if(books[key])return books[key]
  if(bouquets.includes(key))return benefit(key)
  if(key==='masala')return 'Use with a street snack.'
  let text=label+' · '+benefit(key)
  if(dye){
    g.outfits[g.persona]=dye
    g.playerActors[g.persona].userData.setOutfit(dye)
  }else if(!hp&&!energy)g.rep+=Math.round(price*.62)
  else{
    const spice=bag.masala>0&&['kebab','chotpoti','fuchka','lunch'].includes(key)
    if(spice){bag.masala--;text+=' · Masala +25'}
    g.health=Math.min(100,g.health+hp+(spice?25:0))
    if(energy)g.energyUntil=Math.max(g.time,g.energyUntil||0)+energy
  }
  bag[key]--
  return text
}
export function offer(clock,stock,shop,key){
  const idx=Object.keys(goods).indexOf(key),price=goods[key][2]
  const seed=(clock.ordinal*17+idx*7+shop.length)%13
  const demand=clock.eid||clock.ramadan||clock.boishakh
  const cost=Math.ceil(price*(1+seed*.006+(demand?.065:0)))
  // Customers arrive at different times. The second seller has a separate allotment.
  const demandSoFar=shop==='food'?Math.max(0,Math.floor((clock.minute-clock.sunset+134+seed*4)/38)):Math.floor(clock.hour/6)
  const sold=stock.day===clock.ordinal?stock[shop+'/'+key]||0:0
  const left=Math.max(0,(shop==='food'?3:6)+seed%4-demandSoFar-sold)
  return {left,cost,min:Math.ceil(cost*(.72+.015*seed))}
}
export function debit(state,clock,shop,key){
  if(state.stock.day!==clock.ordinal)state.stock={day:clock.ordinal}
  const id=shop+'/'+key
  state.stock[id]=(state.stock[id]||0)+1
}
export const capacity=items=>Object.keys(goods).reduce((n,id)=>n+(items[id]||0),0)
// A neighbour keeps the same tastes across visits, even when their route
// or position changes. The stored record is one meal per person.
const favourites={
  student:['fuchka','chotpoti','tea','masala'],
  medic:['lunch','sherbet','dates','tea'],
  staff:['tea','lunch','borhani','jilapi'],
  seller:['masala','kebab','haleem','sherbet'],
  visitor:['jilapi','biryani','kebab','fuchka']
}
const treats=[...new Set(Object.values(favourites).flat()),'sweets','feast','mango','greenmango','banana','guava']
export function snackOffer(state,person,day){
  const choices=favourites[person.role]||favourites.visitor
  const favourite=choices[(person.seed>>>8)%choices.length]
  const memory=state.meals[person.key]
  const done=memory?.day===day
  const item=done?null:state.bag[favourite]>0?favourite:treats.find(id=>state.bag[id]>0)
  const flowers=done?null:bouquets.find(id=>state.bag[id]>0)
  const hint=memory&&(treats.includes(memory.item)||bouquets.includes(memory.item))?'Last shared · '+goods[memory.item][1]+'. ':''
  const label=person.name+'’s favourite · '+goods[favourite][1]
  return {item,flowers,favourite,description:hint+(done?'Come back tomorrow.':label)}
}
export function shareSnack(state,person,day,item){
  const offer=snackOffer(state,person,day)
  if(!item||offer.item!==item&&offer.flowers!==item)return
  state.bag[item]--
  state.meals[person.key]={day,item}
  return item===offer.flowers?'flowers':item===offer.favourite?'favourite':'shared'
}
export function closestPlace(g,site){
  if(!site||g.type!=='foot')return
  const [x,z]=site.local(g.pos.x,g.pos.z)
  return places.find(a=>a.site===site.id&&Math.abs(g.pos.y-a.point[2])<1.1&&Math.hypot(x-a.point[0],z-a.point[1])<2.65)
}
export function guidePoint(a,sites){
  const s=sites.get(a.site)
  return {...s.world(a.point),y:a.point[2],name:a.title,activity:true,place:a.id}
}
export function savePrint(site,canvas,clock){
  // Store small contact prints separately so full storage cannot discard progress.
  try{
    const image=document.createElement('canvas')
    const scale=Math.min(352/canvas.width,456/canvas.height)
    image.width=Math.round(canvas.width*scale);image.height=Math.round(canvas.height*scale)
    image.getContext('2d').drawImage(canvas,0,0,image.width,image.height)
    localStorage.setItem('dhaka-print-'+site,JSON.stringify({image:image.toDataURL('image/jpeg',.78),stamp:clock.label+' · '+clock.stamp}))
  }catch{}
}
export function album(board,sites,photos){
  const root=board.querySelector('.prints')
  for(const key of photos){
    if(!sites.has(key))continue
    try{
      const data=JSON.parse(localStorage.getItem('dhaka-print-'+key))
      if(!data?.image?.startsWith('data:image/jpeg;base64,'))continue
      const fig=document.createElement('figure'),img=new Image(),title=document.createElement('figcaption')
      img.alt=sites.get(key).name;img.src=data.image
      title.textContent=img.alt+' · '+data.stamp
      fig.append(img,title);root.appendChild(fig)
    }catch{}
  }
}
