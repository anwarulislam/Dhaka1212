import {loaderStops} from './kawran-route.js'

// The first stop is the meeting point. Subsequent stops are reached in the
// world with normal walking / riding controls, never by teleporting.
export const tours=[
  ['rare','Just before the rain','tsc',710,0,'Photograph the Boishakh masks at TSC and a monsoon downpour at the Shaheed Minar.'],
  ['wedding','The marigold album','curzon',810,0,'Photograph the wedding couple at Curzon Hall and their family at Doyel Chattar. Deliver the album to TSC.'],
  ['investigation','Nila investigates','kawran',930,0,'Check a dispatch note in Kawran Bazar, photograph the delivery at Farmgate and file a verified story.'],
  ['relief','Through the downpour','dmc',740,255,'Collect dry supplies at Dhaka Medical and match two requests from families sheltering on campus.'],
  ['postcards','Postcards from DU','curzon',680,0,'Photograph three public landmarks as Nila.'],
  ['rush','ইফতার বাজার · Iftar rush','chawk',510,108,'Pick up five dishes and get back before sunset.'],
  ['ambulance','Ambulance dispatch','dmc',1250,300,'Pick up a patient in a hospital van. Brake gently and return to Dhaka Medical.'],
  ['shift','Dhaka Medical night shift','dmc',725,320,'Collect a sealed package, drive carefully and hand it to a waiting family.'],
  ['party','Banani rooftop social','banani',720,0,'Take the café lift, learn the guests’ orders and serve the right snacks for a tip.'],
  ['book','The missing edition','alia',940,0,'Follow a reading list to Nilkhet. Find the right edition within budget.'],
  ['roof','Sakrain on the roof','chawk',385,0,'Climb the warehouse stairs to fly a kite.'],
  ['tour','Bashundhara campus relay','nsu',650,245,'Take a debate invitation to IUB and AIUB before registration closes.'],
  ['heron','Campus press pass','brac',620,0,'Photograph BRAC and East West University for the student paper.'],
  ['treasure','Heritage trail','lalbagh',975,0,'Collect the three old city seals at the fort, palace and river terminal.'],
  ['courier','The first edition','kawran',530,170,'Get newspapers to Farmgate before the first screening.'],
  ['missing','হারানো ফোন · Missing phone','chawk',380,90,'Check the lane, find the lost phone on the roof and return it.'],
  ['books','Library exchange','library',520,0,'Collect a stack of books and take it to the Arts Faculty.'],
  ['porter','Last launch','sadar',395,140,'Find the passenger at Ahsan Manzil and take their bag to the launch.'],
  ['tailors','New Market sample run','newmarket',665,370,'Get a fabric sample to the Chawk Bazar wholesalers.'],
  ['sprint','Crosstown express','farmgate',1650,475,'A timed document drop at Gulshan 2. Watch the clock.'],
  ['exposure','Dhaka in three lights','tsc',1050,0,'As Nila, capture a clear morning, a monsoon shower and a night skyline. Wait at each marked spot.'],
  ['loader','Kawran unloading shift','kawran',460,105,'Unload three baskets at the right market stalls. Walk carefully to avoid bruising fruit.'],
  ['boishakh','শুভ নববর্ষ · Boishakh fair','charukala',895,0,'Print a festival owl at Charukala. Deliver it to the TSC fair via Modhur Canteen and Hakim Chattar.'],
  ['contract','The client upstairs','gulshan',425,0,'Use the Lake & Sky lift to retrieve a contract, meet the client and check the reserved bay.'],
  ['final','Match day','mirpur',880,0,'Collect team passes at BUBT and check in at Mirpur stadium.']
].map(([id,name,start,pay,limit,info])=>({id,name,start,pay,limit,info}))
export const snacks=[
  ['লেবু চা','Lemon tea'],['ফুচকা','Fuchka'],['ঝালমুড়ি','Jhalmuri'],['লাচ্ছি','Lassi'],['সিঙ্গারা','Singara']
]
export const editions=[
  ['নকশী কাঁথার মাঠ','Nakshi Kanthar Math',1987],
  ['সোনার তরী','Sonar Tori',1974],
  ['পদ্মা নদীর মাঝি','Padma Nadir Majhi',1992],
  ['পথের পাঁচালী','Pather Panchali',1984]
]
export function bookChoices(n){
  const book=editions[n%editions.length]
  const sellers=['Anis','Mita','Rasel','Bakul','Jasim','Abir']
  const seller=i=>sellers[(n*5+i)%sellers.length]
  const choices=[[book[2]+1,85+n*3%30,seller(0)],[book[2],123+n*11%28,seller(1)],[book[2],158+n*17%21,seller(2)]]
  return {book,choices:choices.map((_,i)=>choices[(i+n)%choices.length])}
}
export function itinerary(id,sites,round=0){
  function visit(site,label,kind='stop',coords,y=0){
    const s=sites.get(site)
    if(!s)throw new Error('Unknown stop '+site)
    const p=coords?s.world(coords):kind==='photo'?s.entry:s.host
    return {...p,y,kind,site,label,name:s.name,activity:true,yaw:s.yaw}
  }
  const photo=id=>visit(id,'Frame the building · E for camera','photo')
  const booth=(x,z,label)=>visit('chawk',label,'stand',[x,z])
  const roof=label=>visit('chawk',label,'roof',[10.52,6],4.8)
  switch(id){
    case 'party':{
      const {lift,service,guests}=sites.get('banani'),y=lift[2]
      const stops=[visit('banani','Take the lift to the roof','lift',lift)]
      for(let n=0;n<3;n++){
        const table=(n+round)%3,dish=(n*3+round)%snacks.length
        const name='Table '+(table+1)
        stops.push({...visit('banani',name+' · Take order','order',guests[table],y),dish})
        stops.push({...visit('banani','Pick up the order','tray',service,y),dish})
        stops.push({...visit('banani',name+' · Serve '+snacks[dish][1],'serve',guests[table],y),dish})
      }
      return stops
    }
    case 'ambulance':{
      const pickup=['minar','tsc','arts','nilkhet'][round%4]
      const curb=(id,label)=>({...sites.get(id).road,site:id,label,activity:true,kind:'medical',y:0,name:sites.get(id).name})
      return [curb(pickup,'Pick up patient'),curb('dmc','Hand over to the medical team')]
    }
    case 'rush':{
      const sellers=[booth(-17,31,'Pick up shahi jilapi'),booth(-7,30.9,'Collect the kebab'),booth(3.55,35.45,'Pack the haleem'),booth(-13.4,35.6,'Collect the dates'),booth(-13,31,'Fill the sherbet bottle')]
      sellers.forEach((v,i)=>v.food=['jilapi','kebab','haleem','dates','sherbet'][i])
      return sellers.map((_,i)=>sellers[(i+round)%sellers.length]).concat(visit('chawk','Hand over the iftar bag'))
    }
    case 'rare':return [
      {...photo('tsc'),light:'Daylight',hour:9,label:'Frame the Boishakh masks at TSC'},
      {...photo('minar'),light:'Monsoon',hour:15,label:'Capture the first monsoon downpour'}]
    case 'wedding':return [
      {...photo('curzon'),shoot:'couple',label:'Frame the couple under the marigolds'},
      {...photo('doyel'),shoot:'family',label:'Take the family portrait'},
      visit('tsc','Deliver the family album')]
    case 'investigation':return [
      visit('kawran','Read the dispatch note','dispatch'),
      {...photo('farmgate'),shoot:'crates',label:'Photograph the delivered crates'},
      visit('farmgate','File the verified headline','report')]
    case 'relief':return [
      visit('dmc','Collect dry aid parcels','supplies'),
      {...visit('minar','Check the first family’s request','relief'),need:round%2},
      {...visit('tsc','Bring the other parcel to the shelter','relief'),need:1-round%2}]
    case 'postcards':return [photo('curzon'),photo('doyel'),photo('tsc')]
    case 'loader':return loaderStops(sites.get('kawran'),round)
    case 'boishakh':return [
      visit('charukala','Print the owl mask','print',[0,-23]),
      visit('modhu','Collect tea for the artists','stop',[0,-5]),
      visit('hakim','Deliver the tea','stop',[0,-6]),
      visit('tsc','Hang the mask at the fair','stop',[0,12])]
    case 'contract':{
      const lift=(from,to,label)=>({...visit('gulshan','Lift · '+label,'officeLift',[-9,-22],from),to})
      return [lift(0,12.26,'select 3 · Offices'),visit('gulshan','Collect the contract','stop',[4,-14],12.26),
        lift(12.26,4.55,'select L · Lounge'),visit('gulshan','Get the client’s signature','stop',[0,-12],4.55),
        lift(4.55,8.21,'select P1 · Parking'),visit('gulshan','Leave the signed envelope','stop',[4,-15.5],8.21)]
    }
    case 'exposure':return [['tsc','Daylight',7],['minar','Monsoon',15],['ahsan','Night',20]].map(([s,light,hour])=>({
      ...photo(s),light,hour,label:light+' · '+sites.get(s).name+' · E to set up'
    }))
    case 'heron':return [photo('brac'),photo('ewu')]
    case 'tour':return [visit('nsu','Collect invitations'),visit('iub','Invite the IUB team'),visit('aiub','Check in with AIUB')]
    case 'roof':return [visit('chawk','Find the stairs on the right','stand',[10.52,19.5]),roof('Fly a kite on the roof')]
    case 'shift':return [visit('dmc','Collect the signed order'),visit('minar','Pick up the sealed parcel'),visit('dmc','Deliver to the family')]
    case 'book':return [visit('alia','Ask about the edition','list'),visit('nilkhet','Choose the correct book','book'),visit('alia','Return the book to the reader')]
    case 'treasure':return ['lalbagh','ahsan','sadar'].map(s=>visit(s,'Collect a heritage stamp'))
    case 'courier':return [visit('kawran','Pick up the papers'),visit('farmgate','Drop off the morning edition')]
    case 'missing':return [booth(-13,31,'Ask the last vendor'),visit('chawk','Climb the warehouse stairs','stand',[10.52,19.5]),roof('Retrieve the phone'),visit('chawk','Return the phone')]
    case 'books':return [visit('library','Sign for the books'),visit('arts','Drop off the books')]
    case 'porter':return [visit('ahsan','Load the heavy bag'),visit('sadar','Register the bag at the pier')]
    case 'tailors':return [visit('newmarket','Choose a fabric sample'),visit('chawk','Show it at the wholesale counter')]
    case 'sprint':return [visit('farmgate','Sign out the envelope'),visit('gulshan','Confirm delivery')]
    case 'final':return [visit('bubt','Collect match passes'),visit('mirpur','Bring the passes to the stadium')]
    default:throw Error('Unknown activity '+id)
  }
}
export const homes=[
  ['chawk','Old Dhaka rooftop room',850],
  ['newmarket','New Market apartment',3200],
  ['dhanmondi','Dhanmondi Road 10A apartment',4500],
  ['gulshan','Gulshan penthouse',9000]
]
export const fleet=[['bike','Motorbike',1150,0xd53a28],['rickshaw','Painted rickshaw',850,0x9c1845],['cng','CNG',2300,0x04784e],['sedan','Pearl sedan',5100,0xccccca],['bus','Local bus',8200,0xde5e38]]
export const produce=[['textiles','Cotton rolls',170],['toys','Tin toys',90],['spice','Spices',120],['cosmetics','Cosmetics',265],['wares','Kitchenware',155],['fruit','Fresh fruit',140]]
export function price(item,site,minute,rain,festival=''){
  const idx=produce.indexOf(item)
  const multiplier={chawk:.72,kawran:.8,newmarket:1.07,gulshan:1.45,farmgate:1.12}[site]||1
  const demand=1+Math.sin(idx*2+Math.floor(minute/60)*.9+site.length)*.14+(rain&&idx===0?.15:0)
  const seasonal=(festival==='Ramadan'&&[2,4,5].includes(idx)||festival==='Eid'&&[0,1,3].includes(idx)||festival==='Boishakh'&&[0,5].includes(idx))?1.22:1
  return Math.round(item[2]*multiplier*demand*seasonal)
}
export function readLife(raw){
  const base={cup:{},teaRuns:[],rentDay:0,favours:{},meals:{},exhibits:[],bag:{},locker:{},stock:{},leaves:[],hair:[0,0,0],garage:{},starters:{},visits:{},friends:{},wins:{},stamps:[],homes:[],rides:[],furniture:[],guest:'',cargo:null,staff:false,stall:false,photos:[],heat:0}
  try{
    const data=JSON.parse(raw)
    for(const [k,v] of Object.entries(base)){
      const value=data?.[k]
      if(k==='cargo'){if(produce.some(it=>it[0]===value?.id))base.cargo=value}
      else if(value!=null&&Array.isArray(value)===Array.isArray(v)&&typeof value===typeof v)base[k]=value
    }
  }catch{}
  return base
}


// Reconstruct the same consignment from the number of completed reports.
// Count the crates at the second stop before choosing a headline.
export function consignment(round){
  const issued=5+round%3,delivered=3+round%2
  return {issued,delivered,short:issued-delivered}
}
export function dispatchChoice(task,round){
  if(task.kind==='report'){
    const {issued,short}=consignment(round)
    const answers=[short,short+1,short-1].map(difference=>[
      difference+(difference===1?' crate':' crates')+' unaccounted for','Farmgate received '+(issued-difference)+' of '+issued+' crates.',difference===short])
    answers.push(...answers.splice(0,(round+1)%3))
    return {title:'File the headline',note:'Kawran Bazar sent '+issued+' crates. Count the crates in your photo.',answers}
  }
  if(task.kind==='relief')return {
    title:task.need?'ভিজে গেছি · We’re soaked':'খাবার লাগবে · We need food',
    note:task.need?'The bedding got wet in the rain.':'The stove is under water.',
    answers:[['Dry food','Flattened rice and molasses',task.need===0],['Dry bedding','Blankets and a sleeping mat',task.need===1]]}
}
