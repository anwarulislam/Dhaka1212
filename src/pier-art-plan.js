// What is painted and pasted on the piers of Line 6, from Mirpur 10 to
// Motijheel. No three.js here, so tests can read it.
//
// Newspapers report the subjects, the words and the places of some pictures,
// never how they look. Those piers have a page to read with the sources. All
// drawings are inventions of the game, see art/piers. Nothing shows the
// newest state of a pillar: the latest report about 541 is of December 2024.
import atlas from './pier-art-atlas.json' with {type:'json'}
import {metroStations,piers} from './metro-corridor.js'

const {PI,atan2,cos,sin,abs}=Math
export {atlas}
// The shaft has 18 flat sides. Paint lies just outside the rings around it.
export const sides=18,paint=1.078,paste=1.089
// Not quite half way round, so that a reader in front of a picture still sees
// its first and last letter, and bare concrete is left between two of them.
export const wall={width:2.8,from:1.72,height:2.8*408/512}
export const tall={width:3.4,from:1.7,height:3.4*1.5}
const metre=400
export const partOf=(book,name)=>atlas.sheets[book][name]
export const sizeOf=(book,name,scale=1)=>{const [,,w,h,rw=w,rh=h]=partOf(book,name);return [rw/metre*scale,rh/metre*scale]}

function random(seed){
  let s=seed*7919+17|0
  return ()=>((s=Math.imul(s^s>>>15,2246822519)+0x9e3779b9|0)>>>0)/4294967296
}
// Asked for every pier, so the search is done once for each station.
const found=new Map()
const near=(id,n)=>{let k=found.get(id);if(k===undefined){const s=metroStations.find(s=>s.id===id);let best;for(const p of piers)if(!best||abs(p.at-s.at)<abs(best.at-s.at))best=p;found.set(id,k=best.number)}return k+n}
export const spots={hate:541,second:542,demand:520,terror:464,subodh:near('shewrapara',-3),flag:near('shewrapara',-2),
  row:near('farmgate',3),remake:near('mirpur-10',4)}

// Pictures on the campus, east and west of the track, north to south. Letters
// and books by the library, folk beasts by Charukala, July round TSC.
const campus={518:['letters','stop'],519:['','july36'],520:['demand','demand'],521:['water',''],522:['bird','letters'],523:['washA','stop'],524:['together','chain'],
  525:['owl','tiger'],526:['tiger','rickshaw'],527:['rickshaw','owl'],528:['river','tiger'],529:['owl','river'],530:['rickshaw','letters'],531:['letters','washB'],532:['chain','letters'],533:['','bird'],
  534:['july36','water'],535:['stop','together'],536:['demand','july36'],537:['water','chain'],538:['together','stop'],539:['july36','bird'],540:['chain','water'],542:['wash541','wash541'],543:['together','rickshaw'],
  546:['bird','water'],547:['','july36'],548:['chain',''],549:['washB','stop'],550:['demand','letters'],551:['river','owl'],553:['together',''],554:['washA','bird'],555:['letters','washB'],556:['','water'],
  559:['','stop'],561:['july36',''],563:['washA',''],566:['bird','washB'],569:['','together'],572:['demand',''],576:['washB','water'],580:['','chain']}
const series=['shares','papers','reserve','roads','masks','crowd']

// The book of pictures, how many papers hang there, and the walls.
function street(n){
  const r=random(n+3)
  if(n>=517)return n<=583?{book:'campus',walls:campus[n]||['',''],papers:campus[n]?3+(r()*4|0):4+(r()*4|0),ban:n%7===3}
    :{book:'city',walls:['',''],papers:n>=600?5+(r()*4|0):3+(r()*3|0),ban:n%4===1}
  if(n>=spots.row&&n<=near('karwan-bazar',-1))return {book:'city',walls:n===spots.terror?['terror','terror']:[series[(n-spots.row)%6],series[(n-spots.row+3)%6]],papers:r()*3|0}
  if(n>=near('agargaon',1)&&n<=near('bijoy-sarani',-1))return {book:'city',walls:[['crowd','flag','flowers','crowd','roads'][n%5],['','crowd','washB','train','flag'][n%5]],papers:r()*2.4|0}
  if(n>near('karwan-bazar',-1)||n>near('bijoy-sarani',-1))return {book:'city',walls:['',''],papers:2+(r()*4|0),ban:n%5===2}
  if(n>=near('mirpur-10',1)){
    // The posters came down in October 2026, painting goes on.
    const walls=n===spots.subodh?['subodh','washB']:n===spots.flag?['flag','']:[['remake',''],['train','flowers'],['washA','washA'],['crowd','flag'],['','washB'],['flowers','remake'],['washB','train']][(n*5+(n>>3))%7]
    return {book:'city',walls,papers:n===spots.subodh?1:r()<.25?1:0}
  }
  return null
}
const loose={campus:['tuition','tutor','room','stage','seats','vote','blood','lost','sums','film','scrapA','scrapB','scrapC','scrapD'],
  city:['tuition','room','blood','lost','sums','film','scrapA','scrapB','scrapC','scrapD']}

// Compass angle from the middle of a pier, as atan2(z,x). A picture beside a
// carriageway turns a little towards the traffic that comes along there.
export function facing(p,side){
  const nx=side*p.dz,nz=-side*p.dx,dx=-nz,dz=nx,k=25*PI/180
  return atan2(nz*cos(k)-dz*sin(k),nx*cos(k)-dx*sin(k))
}
export const angleTo=(p,x,z)=>atan2(z-p.z,x-p.x)
export const raju=[-440,3046]

// Everything on one pier in the order it was put on: [part, angle, width,
// height above the street, height, tilt, radius]. Null leaves the pier bare.
export function artOf(p){
  const n=p.number,s=p.legs?null:street(n)
  if(!s)return null
  const r=random(n*31+7),list=[],east=facing(p,1),top=p.height-2.1
  const put=(part,angle,y,scale=1,tilt=0,radius=paste)=>{const [w,h]=sizeOf(s.book,part,scale);list.push([part,angle,w,y,h,tilt,radius])}
  // Soot under the head, where the rain comes down.
  for(let i=0;i<3;i++){const a=r()*6.283,k=1.5+r()*1.2;put(i%2?'grimeA':'grimeB',a,top-410/metre*k,k,0,paint)}
  if(n===spots.hate){
    const front=angleTo(p,...raju)
    list.push(['pier-541',front,tall.width,tall.from,tall.height,0,paint])
    put('plaque',front-1.98,1.82)
    put('washB',front+PI,2.1,1.5,0,paint)
    put('scrapA',front+2.5,1.75);put('tuition',front+PI*.94,1.8,1,.05);put('scrapD',front-2.62,1.8)
  }else{
    s.walls.forEach((name,i)=>{
      if(!name)return
      const a=east+i*PI
      if(name.startsWith('wash'))put(name,a+(r()-.5)*.5,1.75+r()*.5,name==='wash541'?2.55:1.7+r()*.6,0,paint)
      else list.push([name,a,wall.width,wall.from+(r()-.5)*.12,wall.height,0,paint])
    })
    const names=loose[s.book]
    // Notices hang where a hand reaches, in bunches, mostly at the edges.
    for(let i=0,a=east+PI/2+(r()-.5)*.6;i<s.papers;i++){
      if(i===3||r()<.24)a+=PI*(.75+r()*.5)
      const name=names[r()*names.length|0],[w]=sizeOf(s.book,name),big=name.startsWith('scrap')?.9+r()*.5:1
      put(name,a,1.02+r()*1.05,big,(r()-.5)*.12)
      a+=(w*big+.05)/paste*(r()<.5?1:-1)*(1+r()*.3)
    }
    if(s.ban)put('ban',east+PI/2+PI*(r()*2|0),2.35,1.35,0)
    if(n===spots.demand)for(const i of [0,1]){put('scrapB',east+i*PI+.5,1.95,2.3,.04);put('film',east+i*PI-.55,2,1.5,-.05)}
  }
  // The number, stencilled over the pictures towards both carriageways.
  const digits=String(n),wide=.25
  for(const i of [0,1]){
    if(n===spots.hate&&!i)continue
    const mid=n===spots.hate?angleTo(p,...raju)+PI:east+i*PI
    ;[...digits].forEach((d,k)=>list.push(['digit'+d,mid-(k-(digits.length-1)/2)*wide/paste,.105*2.2,n===spots.hate?4.2:4.55,.155*2.2,0,paste]))
  }
  return {book:s.book,list}
}

// ----- pages to read -----
const s={
  bss:'BSS, 29 December 2024',ds:'The Daily Star, 29 and 30 December 2024',dt:'Dhaka Tribune, 29 and 30 December 2024',bd:'bdnews24.com, 30 December 2024',
  dr:'Desh Rupantor, 27 January 2025',feature:'bdnews24.com, 20 July 2025',unb:'UNB, 4 August 2025',itt:'Ittefaq, 12 July 2025',aug:'bdnews24.com, 1 August 2025',
  remake:'Dhaka Tribune and Bangla Tribune, 9 October 2026',opened:'Bangla Tribune, 11 October 2026',dw:'Ittefaq from Deutsche Welle, 12 July 2025'
}
// Each: title, English title, facts [when, Bangla, English], what is ours, sources.
export const pages={
  hate:{title:'ঘৃণাস্তম্ভ',en:'Pillar 541, behind the Raju memorial',facts:[
    ['জুলাই–আগস্ট ২০২৪','এই পিলারে তখনকার প্রধানমন্ত্রী শেখ হাসিনার ছবি আঁকা ছিল। ৫ আগস্টের পরে মানুষ তাতে লাল রং আর ময়লা ছোড়ে, জুতার মালা ঝোলায়। কে এঁকেছিল, তা নিয়ে খবরে মিল নেই।','The pillar carried a painted image of Sheikh Hasina, prime minister at the time. After 5 August people threw red paint and rubbish at it and hung a garland of shoes. Reports differ on who had painted it.'],
    ['সেপ্টেম্বর ২০২৪','একদল শিক্ষার্থী এটি সংরক্ষণের ফলক লাগান।','A group of students put up a plaque to preserve it.'],
    ['২৯ ডিসেম্বর ২০২৪','শেষ রাতে ক্রেন এনে ছবির একটা অংশ রং করে ঢেকে দেওয়া হয়। সেদিনই বিশ্ববিদ্যালয় দুঃখ প্রকাশ করে এবং জানায়, পিলারটি ‘ঘৃণাস্তম্ভ’ হিসেবে স্বীকৃতি পাবে।','Before dawn, workers with a crane painted over part of the image. The same day the university apologised and said the pillar would be recognised as a “pillar of hatred”.'],
    ['৩০ ডিসেম্বর ২০২৪','শিক্ষার্থীরা রাতেই আবার আঁকেন। দুপুরে সেখানে জুতা ছোড়া হয়।','Students drew it again overnight. At midday people threw shoes at it.']],
    ours:['স্তরগুলো খবরের কাগজে আছে, ছবিটা দেখতে কেমন ছিল তা নেই। তাই আঁকা, রং আর ফলকের লেখা আমাদের। এর পরের অবস্থা আমরা জানি না।','The layers are reported, the look of the picture is not. Drawing, colours and the words on the plaque are ours. We found no later report of how the pillar looks.'],
    from:[s.bss,s.ds,s.dt,s.bd]},
  second:{title:'দ্বিতীয় পিলার',en:'The second pillar',facts:[
    ['ডিসেম্বর ২০২৪','খবরে দুটি পিলারের কথা আছে। অন্যটিতে শেখ মুজিবুর রহমানের ছবি ছিল। সেটি রং করে ঢেকে দেওয়া হয়।','The reports speak of two pillars. The other one had an image of Sheikh Mujibur Rahman, and it was painted over.']],
    ours:['কোন পাশের পিলার, তা কোথাও লেখা নেই। আমরা এটিকেই ধরেছি।','No report says on which side of 541 it stands. The game chose this one.'],from:[s.ds,s.dt,'UNB, 29 December 2024']},
  demand:{title:'এক দফা',en:'Pillar 520, on the Shahbag road',facts:[
    ['জানুয়ারি ২০২৫','‘এক দফা’ লেখা এই পিলারে তখন একটি দলের পোস্টার সাঁটা। শাহবাগ থেকে টিএসসি পর্যন্ত জুলাইয়ের অনেক গ্রাফিতি পোস্টারে ঢাকা পড়েছিল। সকালে তোলা হলে পরদিন আবার লাগত।','The words “one demand” from July 2024 were found under a party’s poster. Posters covered many of July’s paintings between Shahbag and TSC. Taken down in the morning, they were back the next day.']],
    ours:['ছবি আর পোস্টার আমাদের আঁকা।','Picture and posters are drawn for the game.'],from:[s.dr]},
  terror:{title:'সন্ত্রাস',en:'Pillar 464, Karwan Bazar',facts:[
    ['জুলাই ২০২৫','সিটি করপোরেশনের আঁকা সারিতে এখানে ‘ব্লগার হত্যাকাণ্ড’ নামে একটি ছবি ছিল। অজানা কেউ সেটি মুছে সেখানে লিখে দেয়, নাস্তিকদের ঠাঁই নেই।','The city’s row of paintings had one here called “Blogger Killings”. Unknown people wiped it out and wrote in its place that there was no room for atheists.'],
    ['২০ জুলাই ২০২৫','জায়গাটা তখন সাদা আর খালি, পিলারের দুই পাশে ‘সন্ত্রাস’ নামের ছবি। আগের এক খবরে আছে, সেখানে নতুন ছবি আঁকা হয়েছিল।','By then the spot was white and empty, and pictures called “Terrorism” were on both sides of the pillar. An earlier report says a new picture had been painted there.']],
    ours:['‘সন্ত্রাস’ ছবিটা দেখতে কেমন, খবরে নেই। তাই এখানে শুধু নামটা লেখা, হাতের লেখা আমাদের।','No report describes the picture “Terrorism”, so only its title is written here, in our lettering.'],from:[s.feature,s.dw]},
  subodh:{title:'সুবোধ',en:'Beside Shewrapara station',facts:[
    ['আগস্ট ২০২৪','‘সুবোধ তুই আর পালাস না, থেকে যা আজীবন।’ বছরখানেক পরে লেখাটা ফিকে, পাশে পোস্টার।','“Subodh, stop running away, stay for good.” A year later the words had faded, with a poster beside them.']],
    ours:['সুবোধের পরিচিত ছবিগুলো অন্য শিল্পীর। এখানে শুধু লেখাটা আছে, পিলারটি আমাদের আন্দাজে বাছা।','The well-known pictures of Subodh are by another artist and are not shown. Which pillar it was is our guess.'],from:[s.feature]},
  row:{title:'দেয়ালের ভাষা',en:'Painted pillars from Farmgate to Karwan Bazar',facts:[
    ['জুলাই–আগস্ট ২০২৫','উত্তর সিটি করপোরেশনের আয়োজনে ঢাকা ও জগন্নাথ বিশ্ববিদ্যালয়ের চারুকলার শিক্ষার্থীরা তুলি দিয়ে পিলারগুলো আঁকেন। বছর ধরে ধরে ২০০৯ থেকে ২০২৪।','For the north city corporation, fine arts students of Dhaka University and Jagannath University painted these pillars by hand, year by year from 2009 to 2024.'],
    ['১ আগস্ট ২০২৫','আগারগাঁও মেট্রো স্টেশনের নিচে ছবিগুলোর উদ্বোধন হয়।','The pictures were opened under Agargaon metro station.']],
    ours:['বিষয়গুলো খবর থেকে, আঁকাগুলো আমাদের। রং ফিকে দেখানোটাও আমাদের অনুমান। কোনো মানুষের মুখ আঁকা হয়নি।','The subjects come from the reports, the pictures are ours. That they look faded is our guess. No real person is shown.'],from:[s.itt,s.unb,s.aug]},
  remake:{title:'লেটস রিমেক জুলাই গ্রাফিতি',en:'Mirpur paints again',facts:[
    ['৯ অক্টোবর ২০২৬','মিরপুর-১০ গোলচত্বরের ২৪৮ নম্বর পিলারে নতুন করে আঁকা শুরু হয়। রং আর তুলি দেয় সিটি করপোরেশন, আঁকেন এলাকার মানুষ। তার আগে পোস্টার সরাতে ৭২ ঘণ্টা সময় দেওয়া হয়।','Painting began again, on pillar 248 at the Mirpur 10 roundabout. The city corporation gives paint and brushes, and residents paint. Before that, posters had to come down within 72 hours.'],
    ['১১ অক্টোবর ২০২৬','করপোরেশন জানায়, জুলাইয়ের শহীদদের সঙ্গে জিয়াউর রহমান, খালেদা জিয়া ও অন্য নেতাদের ছবিও থাকবে।','The corporation said that Ziaur Rahman, Khaleda Zia and other leaders would be shown along with the martyrs of July.']],
    ours:['কোন পিলারে কোন ছবি, খবরে নেই। এই ছবিগুলো আমাদের, কোনো নেতার ছবি আমরা আঁকিনি।','The reports do not say which picture is on which pillar. These pictures are ours, and we show no politician.'],from:[s.remake,s.opened]}
}
export const readable=Object.entries(spots).filter(([id])=>pages[id]).map(([id,number])=>({id,number,pier:piers[number-piers[0].number]}))
