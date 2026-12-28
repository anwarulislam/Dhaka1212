// Hands the captions of the districts, the campus outside, the airport, the
// museums and the planetarium to the voice studio, and takes the lengths of
// the recordings back. The words live in the modules of the game, change them
// there. The election has an exporter of its own, art/ducsu/lines.mjs.
//   node scripts/voices/lines.mjs                 write art/voices/lines/*.json
//   node scripts/voices/lines.mjs old-lanes       only this part
//   node scripts/voices/lines.mjs --check         say what is out of date
//   node scripts/voices/lines.mjs --index [part]  read the lengths of the MP3
//                                                 files into index.json
// A person here is somebody the player meets, a voice is a name in cast.json.
// There are more people than voices, so a voice comes back in another part of
// the city. Whoever talks to each other or stands in the same place never
// shares one, `clashes` looks after that.
import {existsSync,mkdirSync,readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {readCast} from './script.mjs'

const root=new URL('../../',import.meta.url),src=name=>import(new URL('src/'+name+'.js',root))
const flat=v=>Array.isArray(v)?v.flatMap(flat):v&&typeof v==='object'?v.bn&&v.id?[v]:Object.values(v).flatMap(flat):[]
// Who says a line: the first rule that fits its id, else the role it has.
const rule=(rules,role)=>l=>rules.find(([test])=>test.test(l.id))?.[1]??role(l)

// lines()  every line of the part, as the game has it
// who(l)   the person who says it
// people   person: [voice, age, what they are like]
// near     people who are heard in one place without talking to each other
// calls    lines that are shouted, they start from the shouted clip
// say      spelling for the voice where the caption has digits or quotes
export const parts={
  'old-lanes':{
    about:'Shopkeepers, craftsmen, rickshaw pullers and the regulars of a tea stall in Tatibazar, Shankhari Bazar and Chawk. The speech of Old Dhaka, close and unhurried, never as in an advertisement.',
    lines:async()=>(await src('old-lane-lines')).all(),
    who:rule([[/-(cloth|grocer|kite|puja|rush-3)/,'keeper2'],[/-(cartons|toys|bangles|plastic|perfume)-/,'keeper3'],[/-(boxes|thread)-/,'keeper4']],l=>l.role),
    calls:/-(side-2|side-3|cart-1|hoist-1|hoist-2|ghugni-1|school-1|jam-1a)$/,
    people:{
      hashem:['bashir',52,'Keeps the tea stall, dry'],rahmat:['city-old2',74,'Sits on the same bench every day'],nitai:['election-chief',60,'Goldsmith, a little pompous'],
      shawkat:['election-guard',40,'His shop and his cornice are both falling apart'],babul:['saad',24,'Works for Nitai, keeps pigeons'],
      mokhles:['touhid',38,'Rickshaw puller, gives in last'],jobbar:['election-clerk',44,'Rickshaw puller, tired of it all'],passer:['imran',30,'Wants to get by'],
      anil:['mansur',45,'Silversmith with his grandfather’s hammer'],die:['election-imtiaz',35,'Stamps earrings'],polish:['fahim',28,'Polisher, something in his eye'],melt:['election-keeper',56,'Reads the colour of the fire'],
      keeper:['election-mama',50,'Scales and jewellery'],keeper2:['election-babul',45,'Cloth, kites, incense'],keeper3:['bappi',36,'Sells by the dozen at Chawk'],keeper4:['kashem',57,'Beads and boxes'],baker:['election-tomal',33,'Bakarkhani straight from the tandoor'],
      subal:['nuru',63,'Shell cutter, white with dust'],mala:['shiuli',36,'Sells shell bangles and garlands'],goutam:['zahid',39,'Brass and drums'],shopper:['election-lamia',31,'Has been round three times'],
      porter:['roni',30,'A sack on his head'],puller:['election-polash',34,'Pulls a handcart without brakes'],crew:['election-joyonto',27,'Works the hoist'],montu:['tuhin',19,'Sells ghugni'],guard:['kashem',58,'Night watchman'],pupil:['city-boy1',10,'Runs to school, and home faster']
    },
    near:[['hashem','rahmat','nitai','shawkat','babul','anil','die','polish','melt','keeper','keeper4','mokhles','jobbar','passer'],['subal','mala','keeper2','baker','goutam','shopper','passer','guard'],['keeper3','porter','puller','crew','montu','shopper','passer','pupil']],
    say:{'lane-kites-1':'জানুয়ারির চোদ্দ তারিখ ছুটি লাগব, কাকা।','lane-boxes-1':'ভিতরে যাই থাকুক, বাক্সটা সুন্দর হইতে হইব।'}
  },
  'uttara-nikunja':{
    about:'Guards, joggers, hawkers, stall keepers and neighbours in Uttara Sector 7, at Rajlaxmi, in the Azampur kitchen market and in both Nikunjas. Everyday speech, as in a drawing room or at a tea stall.',
    lines:async()=>{const m=await src('uttara-lines');return [...Object.values(m.talks).flat().flatMap(t=>t.lines),...m.singles]},
    who:l=>l.role,
    calls:/-(van-|club-1|call-|bus-|rain-1|mkt-)/,
    people:{
      guard:['election-babul',47,'Night and day at the same gate'],driver:['election-guard',38,'Waits more than he drives'],seller:['bashir',51,'Vegetables on a van'],help:['city-khala',57,'Knows yesterday’s prices'],help2:['rupa',22,'Buys for somebody else'],
      uncle:['mansur',55,'Walks because the doctor says so'],aunt:['city-apa',46,'Walks faster and knows about the parathas'],elder:['city-old1',72,'His son is abroad'],elder2:['city-old2',74,'Remembers rice fields'],
      leader:['election-mama',58,'Leads the laughing club'],mother:['shiuli',36,'On the way home from school'],pupil:['city-boy1',10,'Class four, tired'],bowler:['city-boy2',12,'Bowls'],batter:['city-boy3',10,'Owns the bat'],keeper:['city-boy1',11,'Keeps the wicket and the peace'],
      hawker:['zahid',34,'Shirts from a van'],hawker2:['roni',27,'Louder than his neighbour'],shopper:['sharmi',29,'Knows how to bargain'],student:['arif',21,'Shops for hours'],student2:['dipto',21,'Carries the bags'],
      conductor:['bappi',28,'Hangs out of the bus door'],puller:['election-mama',50,'Rickshaw with a battery'],puller2:['touhid',33,'Waits at the station'],jeweller:['election-clerk',40,'Bangles and a mirror'],muri:['nuru',61,'Jhalmuri with pure mustard oil'],
      greens:['election-keeper',56,'Lost his shop, kept the ledger'],fish:['election-polash',37,'Sells fish, has a headache'],buyer:['election-imtiaz',42,'Takes a photo of the hilsa'],buyer2:['rehana',52,'A regular'],porter:['fahim',26,'A basket on his head'],kid:['city-boy2',12,'Waits for a playground'],kid2:['city-boy3',10,'Has found bricks'],
      gate:['election-clerk',41,'Writes down the numbers at Nikunja 1'],angler:['election-guard',39,'Lets them go again'],old:['election-chief',68,'Feeds the fish, a dry widower'],lubna:['ila',24,'Walks by the lake'],sharmin:['mouri',25,'Counts her steps'],
      tea:['bashir',52,'The tea stall of Nikunja 2'],rashed:['tanvir',26,'Looks for a flat and a job'],tuhin:['election-joyonto',26,'His friend'],caretaker:['election-guard',44,'Announces the rent'],mitu:['tonni',27,'Third floor, no lift'],
      striker:['election-rafsan',20,'Holds the striker'],cover:['imran',23,'Holds the opinions'],store:['election-mama',50,'Grocery on the corner'],nowshin:['jui',16,'One exam to go'],pitha:['city-khala',58,'Steams rice cakes']
    },
    near:[['guard','driver','seller','help','help2','uncle','aunt','elder','elder2','leader','mother','bowler','batter','keeper'],['hawker','hawker2','shopper','student','student2','conductor','puller','puller2','jeweller','muri'],['greens','fish','buyer','buyer2','porter','kid','kid2'],['gate','angler','old','lubna','sharmin'],['tea','rashed','tuhin','caretaker','mitu','striker','cover','store','nowshin','pitha']],
    say:{'un-car-2':'বাহ! পাড়ার লোক নাকি?','un-tomorrow-2':'ইনশাল্লাহ। না পেলে ফোন দিয়েন, লাউ বাসায় দিয়ে আসব।'}
  },
  'gulshan-banani':{
    about:'Office people, guards, cooks, parents, riders and friends at Gulshan 2, on Road 45, on Banani Road 11 and by the lake.',
    lines:async()=>{const m=await src('gulshan-lines'),{flats}=await src('banani-scenes');return [...m.allLines(),...flats.map(m.lost.name)]},
    who:l=>l.role||l.by,
    calls:/^gb-(look1|ma1|num1|num3)$/,
    people:{
      nabil:['tanvir',27,'His card never works'],tania:['election-sadia',27,'Notices everything'],arif:['bappi',30,'Starts his diet tomorrow'],rumana:['sharmi',31,'Answers mails in the morning'],shuvo:['election-joyonto',28,'Late with a reason'],
      boom:['election-guard',42,'Guard at the barrier'],desk:['election-nodi',28,'Front desk'],lane:['election-babul',45,'Guard of the lane'],tiffin:['nuru',60,'Carries lunch boxes'],
      cook:['kashem',54,'Rice and bhorta'],grill:['election-mama',52,'Kebab, and an answer to everything'],fuchka:['zahid',41,'Fuchka'],pot:['election-keeper',61,'Haleem from the bottom of the pot'],boot:['dipto',24,'Cooks in his father’s car'],sweet:['election-clerk',46,'Kulfi and tea in clay cups'],
      mother:['city-apa',38,'Waits at the gate of the school'],mother2:['shiuli',36,'Has just heard about the exam'],grandpa:['city-old1',71,'Taught for forty years'],crossing:['bashir',53,'Stops the cars for the children'],pupil:['city-boy1',9,'Has had crisps'],pupil2:['city-girl',8,'Has seen it'],
      rider:['saad',22,'Has an exam tomorrow'],rider2:['imran',27,'An older rider, looks after him'],lost:['election-tomal',24,'Half an address'],barista:['orpa',25,'Cannot spell names'],window:['election-polash',27,'Calls the numbers'],waiter:['tuhin',20,'Sends people upstairs'],
      mim:['rimi',23,'Always first'],rafid:['election-rafsan',23,'Stood on the other side'],ony:['election-shanta',22,'Anything, but not that'],turjo:['fahim',23,'Went for tea'],flowers:['rupa',17,'Roses, twenty taka'],
      teaman:['nuru',58,'Tea from a flask'],couple:['ila',24,'Went for a walk'],couple2:['election-imtiaz',26,'Sits down'],old:['election-chief',70,'Remembers a wider lake'],old2:['city-old2',72,'Remembers being thinner'],guard:['election-clerk',44,'Sends people home, kindly'],parvin:['city-apa',47,'Ten thousand steps'],shirin:['rehana',50,'Her friend, no illusions']
    },
    near:[['nabil','tania','arif','rumana','shuvo','boom','desk','lane','tiffin','cook'],['nabil','arif','rumana','grill','fuchka','pot','boot','sweet','turjo','mim','lane'],['mother','mother2','grandpa','crossing','pupil','pupil2'],['rider','rider2','lost','barista','window','waiter','mim','rafid','ony','turjo','flowers'],['teaman','couple','couple2','old','old2','guard','parvin','shirin']]
  },
  arrivals:{
    about:'Families, drivers and staff at the arrivals canopies of Shahjalal airport, quiet and close. The ten announcements are meant for a loudspeaker.',
    // Who says what is written down in art/arrivals/lines.mjs already.
    lines:async()=>{
      const {sheet}=await import('../../art/arrivals/lines.mjs'),{allLines}=await src('arrivals-lines'),{cities}=await src('arrivals-timetable'),by=new Map(sheet().lines.map(l=>[l.id,l.who]))
      return [...allLines().map(l=>({...l,by:by.get(l.id)})),
        // The time of a landing is never the same, the city is one of ten.
        ...Object.entries(cities).map(([id,[en,bn]])=>({id:'arr-landed-'+id,by:'announcer',who:'ঘোষণা',name:'Announcement',bn:bn+' থেকে আসা ফ্লাইট নেমেছে।',en:'The flight from '+en+' has landed.'}))]
    },
    who:l=>l.by,
    calls:/^arr-(friends-see|couple-see)$/,
    people:{
      amma:['rehana',56,'Close to tears and happy'],baba:['election-chief',61,'Few words, holds himself together'],son:['imran',27,'Back after three years on a building site'],'young-mother':['shiuli',29,'Speaks to a girl of four'],abbu:['election-clerk',34,'Careful, he does not want to frighten her'],
      wife:['orpa',26,'Has waited behind the rail for two hours'],husband:['election-nipun',31,'Tired and glad'],friend:['election-joyonto',24,'Loud for a moment'],naim:['tanvir',25,'Did not expect all of them'],daughter:['city-apa',38,'Takes care of everybody'],grandson:['tutul',17,'Shy'],nana:['city-old1',73,'Slow, warm'],
      helper:['election-babul',35,'Pushes the wheelchair'],driver:['mansur',42,'Polite with guests'],passenger:['election-mama',45,'A business traveller'],worker:['zahid',36,'With more luggage than he can push'],uncle:['bashir',55,'Knows everything better'],marshal:['touhid',40,'Hoarse, not unfriendly'],
      cng:['election-keeper',47,'Dry'],porter:['tuhin',19,'In passing'],taxi:['election-polash',33,'Routine'],guard:['election-guard',38,'Firm and correct'],clerk:['election-nodi',28,'Patient'],tea:['nuru',50,'Hands over a hot cup'],announcer:['city-announcer',33,'The loudspeaker, calm and even']
    },
    near:[['amma','baba','uncle','daughter'],['driver','passenger'],['taxi','porter','marshal','helper','guard','cng','clerk','tea']]
  },
  'campus-west':{
    about:'Students, a teacher and the mamas of Kala Bhaban, the Central Library, Charukala and Hakim Chattar, overheard in passing.',
    lines:async()=>(await src('campus-west-lines')).allLines(),
    who:l=>/^(f|m)/.test(l.by)?l.by+'-'+group(l):l.by,
    people:{
      teacher:['mansur',50,'Teaches Bangla grammar with patience'],counter:['kashem',56,'The bag counter of the library'],tea:['election-keeper',55,'Lemon tea at Hakim Chattar'],books:['nuru',62,'Old books on a mat'],printer:['zahid',24,'Printmaker'],guitar:['roni',22,'Has a guitar with him'],
      ...pairs({lesson:['tonni','tanvir'],notice:['rimi','arif'],bottola:['mouri','saad'],corridor:['ila','election-tomal'],rain:['election-sadia','dipto'],counter:[null,'roni'],line:['shapla','sohel'],steps:['orpa','election-imtiaz'],night:['meghla','election-polash'],
        draw:['ridi','election-joyonto'],press:['joya'],clay:['election-lamia'],masks:['jui','election-rafsan'],garden:['nusrat','election-nipun'],tea:['election-shanta','bappi'],table:['mitu','tushar'],books:['election-mouri','fahim'],carrom:[null,'tuhin','touhid'],iftar:['election-ripa','election-tahmid'],adda:['sharmi','imran']})
    },
    near:[['f-lesson','m-lesson','teacher','f-corridor','m-corridor','f-notice','m-notice'],['f-tea','m-tea','f-table','m-table','f-adda','m-adda','f-books','m-books','tea','books','guitar'],['f-draw','f-press','f-clay','f-masks','f-garden']],
    say:{'west-books1-2':'প্রথম খণ্ড যে নিছে, দ্বিতীয়টাও সেই নিয়া গেছে।','west-rain3-3':'আর পাঁচ মিনিট দাঁড়াই।'}
  },
  'campus-south':{
    about:'Students at Curzon Hall and on the steps of the Shaheed Minar, and the stalls of Doyel Chattar. Quiet at the Minar.',
    lines:async()=>(await src('campus-south-lines')).allTalks(),
    who:l=>/^(f|m)$/.test(l.by)?l.by+'-'+group(l):l.by,
    people:{
      clay:['election-mama',52,'Sells painted clay'],plants:['nuru',60,'Plants die of love, he says'],buyer:['city-apa',37,'Bargains for two horses'],guard:['election-babul',45,'Watches over the altar, polite'],
      ...pairs({steps:['election-shanta','election-polash'],ground:['mouri','imran'],kerb:['ila','saad'],circle:['tonni','election-tomal'],bench:['orpa','election-joyonto'],gowns:['election-ripa','election-rafsan'],lamps:['rimi','dipto'],green:['election-sadia']})
    },
    near:[['clay','plants','buyer','f-lamps','m-lamps','f-green'],['f-steps','m-steps','f-ground','m-ground','f-kerb','m-kerb','guard']]
  },
  civic:{
    about:'One quiet line in each room of the July memorial museum, and what the Visitor Branch tells in front of the Parliament. Calm, factual, no emotion laid on top.',
    lines:async()=>[...Object.values((await src('july-text')).spoken),...Object.values((await src('sangsad-text')).spoken)],
    who:l=>l.id==='museum-hello'?'attendant':l.id.startsWith('museum')?'guide':'branch',
    people:{attendant:['election-nodi',28,'Welcomes people softly'],guide:['city-announcer',33,'The written guide, read quietly'],branch:['election-clerk',42,'Shows groups round the Parliament']},
    say:{
      'museum-landing':'দেয়ালে পয়লা জুলাই থেকে পাঁচই আগস্ট। রঙিন দিনগুলোর ফলক সামনের ঘরগুলোতে।',
      'museum-first':'ষোলোই জুলাই রাতে সব শিক্ষাপ্রতিষ্ঠান বন্ধ ঘোষণা করা হয়। খালি চেয়ারগুলো তার প্রতীক।',
      'museum-dark':'আঠারোই জুলাই রাতে ইন্টারনেট পুরোপুরি বন্ধ হয়ে যায়। নিভে থাকা পর্দাগুলো তার প্রতীক।',
      'museum-third':'চাকতিতে চব্বিশ ঘণ্টা। উজ্জ্বল অংশটুকু কারফিউর প্রথম দিনের দুই ঘণ্টার বিরতি।',
      'museum-corridor':'ত্রিশে জুলাই অনেকে প্রোফাইল ছবি লাল করেছিলেন। লাল চৌকো আর কাপড় সেই দিনের প্রতীক।',
      'parliament-building':'নয়টি ব্লক মিলে একটি দালান। বাইরের আটটি প্রায় তেত্রিশ দশমিক পাঁচ মিটার উঁচু, মাঝেরটি প্রায় সাতচল্লিশ মিটার। অধিবেশন কক্ষ আছে মাঝের ব্লকে, আর চারদিকের দেয়াল নেমে গেছে সোজা লেকের পানিতে।',
      'parliament-plaza':'দক্ষিণ প্লাজা লাল ইটের, আয়তন দুই লাখ তেইশ হাজার বর্গফুট। চওড়া সিঁড়ি লন থেকে বিশ ফুট ছয় ইঞ্চি ওপরে উঠে মূল দরজায় পৌঁছায়।'
    }
  },
  bijoy:{
    about:'Guards, a school class, families and a balloon seller at the planetarium and the Military Museum on Bijoy Sarani, and the presenter under the dome.',
    lines:async()=>{
      const m=await src('novotheatre-lines'),{script,skyId}=await src('novotheatre-sky'),sky=new Map()
      // The presenter reads from the sky of the day. In a year that is a date
      // for each evening, which stays a caption, and some forty sentences. The
      // two stars of the evening have seven seconds.
      for(let d=20800;d<21166;d++)for(const show of ['sky','seven'])for(const {bn,en} of script(d,show).slice(1))sky.set(skyId(en),{id:skyId(en),who:m.presenter[0],name:m.presenter[1],bn,en,say:aloud(bn),pace:/উজ্জ্বলতম/.test(bn)?1.15:undefined})
      return [...flat([m.hello,m.door,m.school,m.family,m.outside,m.seller,m.sold,m.museum.hello]),...[...sky.values()].sort((a,b)=>a.id<b.id?-1:1)]
    },
    who:l=>l.id.startsWith('novo-sky-')?'presenter':({'museum-hello':'museum-guard','novo-hello':'guard','novo-door':'checker'})[l.id]||(l.id.startsWith('museum')?'museum-':'')+({Girl:'girl',Boy:'boy',Father:'dad',Mother:'mum','Balloon seller':'seller'}[l.name]||l.name.toLowerCase()),
    calls:/^novo-balloon-1$/,
    people:{
      presenter:['city-narrator',46,'Speaks into the dark, in no hurry'],guard:['election-babul',45,'At the door, helpful'],checker:['imran',29,'Tears tickets in the dark'],teacher:['mansur',47,'Counts his class all day'],pupil:['city-boy2',11,'Knows where the Pole Star is'],
      girl:['city-girl',7,'Asks about everything'],boy:['city-boy3',9,'Wants to turn the sky himself'],dad:['election-guard',37,'Answers patiently'],mum:['shiuli',35,'Thinks of the wet sleeves'],seller:['bashir',50,'Balloons'],
      'museum-guard':['election-mama',49,'Keeps children off the tanks'],'museum-girl':['city-girl',7,'Asks about everything'],'museum-boy':['city-boy3',9,'Has seen a ship'],'museum-dad':['election-clerk',39,'Was here as a boy'],'museum-mum':['city-apa',37,'Has an eye on the water']
    },
    near:[['guard','checker','teacher','pupil','girl','boy','dad','mum','seller'],['museum-guard','museum-girl','museum-boy','museum-dad','museum-mum','seller']],
    say:{'novo-sky-pole':'ধ্রুবতারা প্রায় নড়ে না। ঢাকায় সে তেইশ দশমিক আট ডিগ্রি উঁচুতে, ঠিক ঢাকার অক্ষাংশের সমান।'}
  }
}
// Two stars are not said as they are written, and the voice does not know that.
const aloud=bn=>/স্বাতী|ব্রহ্মহৃদয়/.test(bn)?bn.replace(/স্বাতী/g,'শাতী').replace(/ব্রহ্মহৃদয়/g,'ব্রম্মহৃদয়'):undefined
// Two or three students for each corner of the campus: a woman, a man, and a
// second man. The same faces stay in one corner, so the voices do, too.
function pairs(list){
  return Object.fromEntries(Object.entries(list).flatMap(([g,[f,m,m2]])=>[f&&['f-'+g,[f,21,'A student']],m&&['m-'+g,[m,22,'A student']],m2&&['m2-'+g,[m2,22,'A student']]].filter(Boolean)))
}
function group(l){return l.id.replace(/^(west|south)-(greet-)?/,'').replace(/\d*(-\d+)?$/,'')}

const cut=(o,keys)=>Object.fromEntries(keys.filter(k=>o[k]!==undefined&&o[k]!==false).map(k=>[k,o[k]]))
export async function sheet(name){
  const p=parts[name],found=await p.lines(),said=new Map(),voices=readCast()
  // One id is one recording. The same line may be used twice, two lines may not.
  for(const l of found){if(said.has(l.id)&&said.get(l.id).bn!==l.bn)throw Error(name+': two lines are called '+l.id);said.set(l.id,l)}
  const lines=[...said.values()].filter(l=>!p.skip?.test(l.id)).map(l=>({...l,by:p.who(l)})),used=new Set(lines.map(l=>l.by)),names=new Map()
  for(const l of lines){
    if(!p.people[l.by])throw Error(name+': nobody says '+l.id+', '+l.by)
    if(!names.has(l.by))names.set(l.by,l)
  }
  return {
    about:p.about+' Everybody here is invented. Made by scripts/voices/lines.mjs from the modules of the game.',
    sound:'public/audio/'+name+'/<id>.mp3',
    cast:Object.entries(p.people).filter(([id])=>used.has(id)).map(([id,[voice,age,note]])=>({id,bn:names.get(id).who,en:names.get(id).name,gender:voices[voice]?.female?'female':'male',age,note,voice})),
    lines:lines.map(l=>cut({id:l.id,who:l.by,bn:l.bn,en:l.en,say:p.say?.[l.id]??l.say??(/[‘’“”]/.test(l.bn)?l.bn.replace(/[‘’“”]/g,''):undefined),call:p.calls?.test(l.id),pace:l.pace},['id','who','bn','en','say','call','pace']))
  }
}
// How alike two voices are, as audition.py measures it. Below 1 is nearly one
// person, below .7 nobody would tell them apart.
export function apart(a,b){
  let t=0;for(let i=0;i<14;i++)t+=(a.timbre[i]-b.timbre[i])**2
  return Math.hypot(Math.sqrt(t)/26,12*Math.log2(a.hz/b.hz)/3.2)
}
// People who would be taken for each other.
export async function clashes(name,least=.7){
  const p=parts[name],voices=readCast(),out=[],talks=new Map(),seen=new Set()
  for(const l of await p.lines()){const k=l.id.replace(/-?\d+[a-z]?$/,'');talks.set(k,(talks.get(k)||new Set()).add(p.who(l)))}
  for(const group of [...talks.values(),...(p.near||[])]){
    const list=[...group]
    for(const [i,a] of list.entries())for(const b of list.slice(i+1)){
      const key=[a,b].sort().join();if(seen.has(key)||a===b)continue
      seen.add(key)
      const [x,y]=[a,b].map(k=>p.people[k]?.[0])
      if(x===y)out.push(name+': '+a+' and '+b+' share the voice of '+x)
      else if(voices[x]?.face&&voices[y]?.face){const d=apart(voices[x].face,voices[y].face);if(d<least)out.push(name+': '+a+' ('+x+') and '+b+' ('+y+') sound alike, '+d.toFixed(2))}
    }
  }
  return out
}
// The lengths of what is in the folder, for the game.
export function lengths(folder,ids){
  const dir=new URL(folder,root),known=new Set(ids),index={},odd=[]
  for(const f of existsSync(dir)?readdirSync(dir).filter(f=>f.endsWith('.mp3')).sort():[]){
    const id=f.slice(0,-4)
    if(!known.has(id)){odd.push(id);continue}
    const t=+spawnSync('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',fileURLToPath(new URL(f,dir))],{encoding:'utf8'}).stdout
    if(t>0)index[id]=+t.toFixed(2)
  }
  if(existsSync(dir))writeFileSync(new URL('index.json',dir),JSON.stringify(index)+'\n')
  return {index,odd}
}
export const fileOf=name=>new URL('art/voices/lines/'+name+'.json',root)
export const textOf=async name=>JSON.stringify(await sheet(name),null,1)+'\n'

if(process.argv[1]===fileURLToPath(import.meta.url)){
  const flags=process.argv.slice(2).filter(a=>a.startsWith('-')),names=process.argv.slice(2).filter(a=>!a.startsWith('-')),voices=readCast()
  for(const name of names.length?names:Object.keys(parts)){
    const s=await sheet(name)
    if(flags.includes('--index')){
      const {index,odd}=lengths('public/audio/'+name+'/',s.lines.map(l=>l.id))
      console.log(name+': '+Object.keys(index).length+' recordings of '+s.lines.length+' lines'+(odd.length?', no line for '+odd.join(', '):''));continue
    }
    const text=await textOf(name),same=existsSync(fileOf(name))&&readFileSync(fileOf(name),'utf8')===text
    if(flags.includes('--check')){console.log(name+(same?' is up to date':' is out of date'));if(!same)process.exitCode=1}
    else{mkdirSync(new URL('./',fileOf(name)),{recursive:true});writeFileSync(fileOf(name),text)}
    const none=[...new Set(s.cast.map(c=>c.voice))].filter(v=>!voices[v])
    console.log(name.padEnd(15),s.lines.length+' lines, '+s.cast.length+' people, '+new Set(s.cast.map(c=>c.voice)).size+' voices'+(none.length?', still to design: '+none.join(' '):''))
    for(const c of await clashes(name))console.log('  '+c)
    for(const l of s.lines)if(/[0-9০-৯A-Za-z]/.test(l.say||l.bn))console.log('  '+l.id+' needs a spelling: '+l.bn)
  }
}
