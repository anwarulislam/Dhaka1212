// What is said in the old lanes. Everybody here is made up. There are no
// recordings, so every line is `silent` and shows as a caption in both
// languages. The speech is the everyday চলিত of Old Dhaka, not a caricature.
//
// Facts that people mention: a bhori is a little over eleven grams, the saying
// about the conch saw, the rooftop kites of 14 January, glass bangles at up to
// forty taka a dozen and kites from five taka (see the notes of this task).
const people={
  hashem:['হাশেম চাচা','Hashem chacha'],nitai:['নিতাই কাকা','Nitai kaka'],shawkat:['শওকত','Shawkat'],babul:['বাবুল','Babul'],rahmat:['রহমত চাচা','Rahmat chacha'],
  mokhles:['মোখলেস','Mokhles'],jobbar:['জব্বার','Jobbar'],passer:['পথচারী','Passer-by'],
  anil:['অনিল','Anil'],die:['ডাইয়ের কারিগর','Die maker'],polish:['পালিশের কারিগর','Polisher'],melt:['গলাইয়ের কারিগর','Melter'],
  keeper:['দোকানদার','Shopkeeper'],baker:['বাকরখানিওয়ালা','Baker'],
  subal:['সুবল','Subal'],mala:['মালা দি','Mala di',true],goutam:['গৌতম','Goutam'],shopper:['ক্রেতা','Shopper',true],
  porter:['কুলি','Porter'],puller:['ঠেলাওয়ালা','Cart puller'],crew:['গুদামের লোক','Store hand'],montu:['মন্টু','Montu'],guard:['পাহারাদার','Night watchman'],pupil:['স্কুলের ছেলে','Schoolboy']
}
const L=(id,who,bn,en)=>({id:'lane-'+id,who:people[who][0],name:people[who][1],female:!!people[who][2],role:who,bn,en,silent:true})
const talk=(id,...lines)=>({id,lines:lines.map(([who,bn,en],i)=>L(id+'-'+(i+1),who,bn,en))})

// The regulars at the tea stall and the seat of the plan each one takes. They
// come in this order, so the first talks need only the first of them: early in
// the day Rahmat chacha has nobody but Hashem to argue with.
export const seats={rahmat:0,babul:1,nitai:2,shawkat:3}
export const adda=[
  {...talk('early',
    ['rahmat','আজকে চা পাতলা হইছে।','The tea’s thin today.'],
    ['hashem','চা ঠিকই আছে চাচা, আপনের ঘুমটা কাটে নাই।','The tea’s fine, chacha. It’s you who hasn’t woken up.'],
    ['rahmat','তাইলে আরেক গ্লাস দাও, কাটাই।','Then give me another glass and I will.'],
    ['hashem','এইটাই তো শুনতে চাইছিলাম।','That’s just what I wanted to hear.']),before:600},
  talk('bench',
    ['rahmat','এই বেঞ্চের বয়স কত হইল, হাশেম?','How old is this bench by now, Hashem?'],
    ['hashem','পায়া বদলাইছি তিনবার, তক্তা দুইবার। বেঞ্চ একটাই।','I’ve changed the legs three times and the plank twice. It’s still the same bench.'],
    ['rahmat','আমার হাঁটুর মতো।','Like my knees.']),
  talk('almirah',
    ['babul','চাচা, এই চিপা গলি দিয়া মানুষ আলমারি ঢুকায় কেমনে?','Chacha, how do people get a wardrobe through a lane this tight?'],
    ['rahmat','ঢুকায় না। আগে কাঠ ঢোকে, তারপর মিস্ত্রি। আলমারি হয় ভিতরে।','They don’t. First the wood goes in, then the carpenter. The wardrobe gets made inside.'],
    ['babul','আর বাইর করে কেমনে?','And how do they get it out again?'],
    ['rahmat','বাইর করব কেন? এইখানে যা ঢোকে, থাকতেই ঢোকে।','Why would they? Whatever comes in here comes to stay.']),
  talk('book',
    ['babul','হাশেম চাচা, মোবাইলে টাকা দিলে হইব?','Hashem chacha, can I pay by phone?'],
    ['hashem','হইব। আগে গত মাসের বাকিটা দাও।','You can. Start with what you owe from last month.'],
    ['babul','বাকির খাতা তো আপনে রাখেন না!','But you don’t even keep a book!'],
    ['hashem','খাতা আমার মাথায়। চার্জও লাগে না।','The book’s in my head. It never needs charging.']),
  talk('pigeons',
    ['babul','পাশের বাড়ির কবুতর আবার আমাগো ছাদে আইসা বসছে।','Next door’s pigeons are sitting on our roof again.'],
    ['rahmat','খাইতে দিছিলা?','Did you feed them?'],
    ['babul','একদিন। একমুঠ চাউল।','Once. One handful of rice.'],
    ['rahmat','তাইলে ওইগুলা এখন তোমার। পাশের বাড়িরে খবরটা দিয়া দিও।','Then they’re yours now. Somebody had better tell next door.']),
  talk('hammer',
    ['nitai','চোখ বন্ধ কইরা শোনো। এই যে টুং টুং, এইটা রুপা।','Shut your eyes and listen. That ting-ting, that’s silver.'],
    ['babul','আর সোনা?','And gold?'],
    ['nitai','সোনা চুপচাপ মানুষ। নরম তো, আওয়াজ কম।','Gold is the quiet sort. It’s soft, it doesn’t say much.'],
    ['shawkat','তাইলে আমার দোকানের ফ্যানটা লোহা।','Then the fan in my shop must be iron.'],
    ['nitai','ওইটা লোহা না, মরিচা।','That’s not iron, that’s rust.']),
  talk('bakarkhani',
    ['shawkat','বাকরখানি চায়ে ডুবাইলে কয় সেকেন্ড?','How many seconds do you dunk a bakarkhani?'],
    ['rahmat','তিন। চাইর হইলে গ্লাসের তলায় খুঁজবা।','Three. At four you’ll be looking for it at the bottom of the glass.'],
    ['shawkat','গুনতে গুনতে কথা শুরু হইয়া যায়, তখনই ডোবে।','I start talking while I count, and that’s when it goes under.'],
    ['rahmat','তাইলে দোষ বাকরখানির না।','Then don’t blame the bakarkhani.']),
  talk('roof',
    ['shawkat','বাড়ির কার্নিশে আবার বটগাছ উঠছে।','There’s a banyan growing out of my cornice again.'],
    ['nitai','কাটো না কেন?','Why don’t you cut it?'],
    ['shawkat','বড় চাচা কয়, গাছ কাটলে দেয়াল পইড়া যাইব।','My uncle says cut the tree and the wall comes down.'],
    ['nitai','কথা ভুল না। কে কারে ধইরা রাখছে, এখন আর বোঝা যায় না।','He’s not wrong. By now you can’t tell who’s holding up whom.'],
    ['rahmat','আমাগো মহল্লাও এই রকম।','Our whole neighbourhood’s like that.']),
  talk('jam',
    ['babul','দুইটা রিকশা মুখামুখি, কেউ পিছায় না।','Two rickshaws nose to nose, and nobody will back up.'],
    ['rahmat','পিছাইব। যার যাত্রীর তাড়া বেশি, সে আগে পিছায়।','Somebody will. The one whose passenger is in more of a hurry always backs up first.'],
    ['nitai','আমি একবার এই মোড়ে রিকশায় বইসাই এক গ্লাস চা শেষ করছি।','I once finished a whole glass of tea at this corner, sitting in the rickshaw.'],
    ['shawkat','গ্লাসটা ফেরত দিছিলেন?','Did you give the glass back?'],
    ['nitai','ওই তো, হাশেমের হাতে।','There it is, in Hashem’s hand.']),
  talk('kites',
    ['babul','জানুয়ারির চৌদ্দ তারিখ ছুটি লাগব, কাকা।','I’ll need the fourteenth of January off, kaka.'],
    ['nitai','সাকরাইন? ছাদে উঠবা, না কাজ করবা?','Shakrain? Will you be up on the roof or at work?'],
    ['babul','ছাদে। গত বছর আমার ঘুড়ি কাটছে পাশের গলির পোলাপান।','The roof. The boys from the next lane cut my kite last year.'],
    ['nitai','তাইলে ছুটি মঞ্জুর। এইটা মান-ইজ্জতের ব্যাপার।','Then your leave is granted. This is a matter of honour.']),
  talk('sugar',
    ['shawkat','হাশেম ভাই, চিনি কম কইছিলাম।','Hashem bhai, I said less sugar.'],
    ['hashem','কমই তো। তিন চামচের জায়গায় আড়াই।','It is less. Two and a half spoons instead of three.'],
    ['shawkat','ডাক্তার কইছে একদম বন্ধ।','The doctor said none at all.'],
    ['hashem','ডাক্তার কাল এইখানেই বসছিল। আড়াই চামচই খাইছে।','The doctor sat right here yesterday. He had two and a half.'])
]
// Only while the power is off.
export const dark=talk('dark',
  ['rahmat','কারেন্ট গেলে গলিটা আগের মতো লাগে।','When the power goes, the lane looks the way it used to.'],
  ['babul','আগে কেমন ছিল?','What was it like?'],
  ['rahmat','এই রকমই। শুধু মশা কম ছিল।','Just like this. Only with fewer mosquitoes.'])

export const tea={
  welcome:[
    L('tea-1','hashem','বসেন, বসেন। চা দিতাছি। সাবধানে, গরম।','Sit, sit. Tea’s coming. Careful, it’s hot.'),
    L('tea-2','hashem','একটু চাইপা বসেন সবাই, জায়গা হইয়া যাইব।','Squeeze up a little, everybody, there’s room.')],
  poor:[L('tea-3','hashem','টাকা নাই? বসেন তবু। বসতে টাকা লাগে না।','No money? Sit down anyway. Sitting is free.')],
  leave:[
    L('tea-4','hashem','আবার আইসেন। বেঞ্চ এইখানেই থাকব।','Come again. The bench isn’t going anywhere.'),
    L('tea-5','hashem','গ্লাসটা রাইখা যান, ওইটা নিতাই কাকার স্মৃতি।','Leave the glass here, it has memories for Nitai kaka.')]
}

// Two rickshaws nose to nose. The pullers argue, somebody on foot has a word,
// and whoever backs up this time says so.
export const quarrels=[
  [L('jam-1a','mokhles','ওই, পিছা! আমি আগে ঢুকছি।','Hey, back up! I was in here first.'),
    L('jam-1b','jobbar','আগে ঢুকলে কী, গলিটা কি তোর একার?','So you were first. Is the lane yours alone?'),
    L('jam-1c','passer','একজন পিছান ভাই, মানুষ যাইব না?','One of you back up, brother. People need to get by.')],
  [L('jam-2a','jobbar','ডাইনে চাপেন, ডাইনে! দেয়াল বাঁচায়া।','Keep right, right! Mind the wall.'),
    L('jam-2b','mokhles','ডাইনে তো দেয়ালই, আর কই চাপুম?','There’s only wall on my right. Where am I supposed to go?')],
  [L('jam-3a','mokhles','ক্রিং ক্রিং কইরা লাভ নাই, আমিও এইখানেই আছি।','No use ringing at me, I’m stuck here too.'),
    L('jam-3b','jobbar','আপনে গেলে আমি যামু, আমি গেলে আপনে।','If you go, I can go. If I go, you can.'),
    L('jam-3c','passer','দুইজনই নামেন, এক কাপ চা খায়া আসেন।','Get down, both of you, and have a cup of tea first.')]
]
export const giving={
  mokhles:[L('give-1','mokhles','আইচ্ছা যাও, যাও। পরের বার আমি আগে।','All right, go, go. Next time I’m first.'),L('give-2','mokhles','খাড়ান, আমি পিছাইতাছি। আস্তে আসেন।','Hold on, I’m backing up. Come slowly.')],
  jobbar:[L('give-3','jobbar','লন, আগে আপনে। আমার যাত্রী মোবাইল দেখতাছে।','Go on, you first. My passenger’s busy with his phone.'),L('give-4','jobbar','পিছাইলাম। চাকাটা একটু দেইখা যাইয়েন।','There, I’ve backed up. Mind my wheel as you pass.')]
}
export const please=[L('side-1','mokhles','একটু সাইড দেন ভাই, রিকশাটা বাইর করি।','A little room, please, let me get the rickshaw out.')]
// Who has waited long enough rolls back and lets you walk by.
export const waving={mokhles:L('wave-1','mokhles','আইচ্ছা, আপনে আগে যান। আমি একটু পিছাই।','All right, you go first. I’ll roll back a bit.'),
  jobbar:L('wave-2','jobbar','যান যান, পাশ দিয়া যান। আমার তাড়া নাই।','Go on, go past. I’m in no hurry.')}

// One remark from whoever works there, by the trade of the shop.
export const remarks={
  smith:[L('smith-1','anil','গালার ওপর বসাইয়া নকশা তুলি। হাত কাঁপলে সারা দিনের কাজ শেষ।','The silver sits in pitch while I chase the pattern. One shaky hand and a day’s work is gone.'),
    L('smith-2','anil','হাতুড়িটা দাদার। হাতলটা বাবার আমলের। আমি খালি পিটাই।','The hammer was my grandfather’s, the handle is from my father’s time. I only do the hitting.')],
  die:[L('die-1','die','ছাঁচে এক চাপ দিলে একশোটা দুল এক রকম। হাতেরটা একটাই হয়।','One press and a hundred earrings come out alike. By hand there’s only ever one.')],
  polish:[L('polish-1','polish','ঝকঝকানিটা চাকার কাজ। চোখে যা ঢোকে, ওইটাও চাকার।','The shine comes from the wheel. So does whatever is in my eye.')],
  melt:[L('melt-1','melt','আগুনের রঙ দেইখা বুঝি, কখন ঢালতে হইব। ঘড়ি লাগে না।','The colour of the fire tells me when to pour. I don’t need a clock.')],
  scales:[L('scales-1','keeper','এক ভরি মানে এগারো গ্রামের একটু বেশি। নিক্তি মিছা কয় না, মানুষ কয়।','A bhori is a little over eleven grams. The scales don’t lie, people do.')],
  jewel:[L('jewel-1','keeper','দেখেন, দেখতে টাকা লাগে না। পরলে লাগে।','Look all you like, looking’s free. Wearing isn’t.')],
  thread:[L('thread-1','keeper','পুঁতি গুনতে বইসেন না, সন্ধ্যা হইয়া যাইব।','Don’t start counting beads, you’ll be here till evening.')],
  boxes:[L('boxes-1','keeper','ভিতরে যা-ই থাকুক, বাক্সটা সুন্দর হইতে হইব।','Whatever goes inside, the box has to look good.')],
  cloth:[L('cloth-1','keeper','এই রঙটা রোদে নিয়া দেখেন। দোকানের লাইট সব সুন্দর দেখায়।','Take this colour out into the sun. My shop light makes everything look nice.')],
  bakery:[L('bakery-1','baker','এইমাত্র তন্দুর থেইকা নামছে। কান পাতেন, এখনো মচমচ করে।','Straight from the tandoor. Listen, it’s still crackling.')],
  grocer:[L('grocer-1','keeper','ভাংতি নাই, দুইটা লজেন্স দেই?','No change. Will two sweets do?')],
  conch:[L('conch-1','subal','শাঁখের করাত, আসতেও কাটে যেতেও কাটে। কথাটা আমাগো কাজ থেইকাই নেওয়া।','The conch saw cuts going and cuts coming. That saying comes from our work.'),
    L('conch-2','subal','একটা শঙ্খে কয়টা শাঁখা আছে, কাটার আগে কেউ কইতে পারে না।','How many bangles there are in a shell, nobody knows until it’s cut.'),
    L('conch-3','subal','ধুলাটা সাদা, তাই দাড়ি পাকছে কি না বোঝা যায় না।','The dust is white, so nobody can tell whether my beard has gone grey.')],
  shakha:[L('shakha-1','mala','নতুন বউয়ের শাঁখা আলাদা তাকে। হাতটা দেন, মাপ দেখি।','The ones for brides are on their own shelf. Give me your hand, let’s see the size.'),
    L('shakha-2','mala','টাইট মনে হইলে একটু সাবান লাগে। আর একটু সাহস।','If it feels tight, it takes a little soap. And a little courage.')],
  brass:[L('brass-1','goutam','কাঁসার থালা একবার ফেইলা দেখেন, পুরা গলি জানব।','Drop a bell-metal plate once and the whole lane will know.')],
  music:[L('music-1','goutam','তবলার গাবটা শুকাইতে দেন, তারপর বাজাইয়েন।','Let the black paste on the tabla dry before you play it.')],
  kite:[L('kite-1','keeper','পাঁচ টাকার ঘুড়িও আকাশে গেলে লাখ টাকার।','Even a five-taka kite is worth a fortune once it’s up there.')],
  puja:[L('puja-1','keeper','ধূপের গন্ধ ফ্রি। নাক ভইরা নেন।','The smell of the incense is free. Take as much as you like.')],
  garland:[L('garland-1','mala','গাঁদা আজকের, শোলা সারা বছরের।','The marigolds are today’s. The pith flowers last all year.')],
  cartons:[L('cartons-1','keeper','ডজন হিসাবে দেই। এক পিস চাইলে মন খারাপ করি।','I sell by the dozen. Ask for one and you’ll hurt my feelings.')],
  sacks:[L('sacks-1','crew','এক বস্তা নিলে দাম এক। এক ট্রাক নিলে চা আমি খাওয়ামু।','One sack has one price. Take a truckload and the tea’s on me.')],
  toys:[L('toys-1','keeper','বাঁশিটা বাজায়া দেখেন। না, আমার কানের কাছে না।','Try the whistle. No, not next to my ear.')],
  bangles:[L('bangles-1','keeper','কাচের চুড়ি, ডজন চল্লিশ। ভাঙলে আপনার, বাজলেও আপনার।','Glass bangles, forty a dozen. If they break they’re yours, and if they chime they’re yours too.')],
  plastic:[L('plastic-1','keeper','বালতির ভিতর বালতি, তার ভিতর আরেকটা। দোকান ছোট তো।','A bucket in a bucket in another bucket. It’s a small shop, you see.')],
  perfume:[L('perfume-1','keeper','বেলি, গোলাপ, কস্তুরী। কবজিতে এক ফোঁটা দেন, সন্ধ্যা পর্যন্ত থাকব।','Jasmine, rose, musk. One drop on the wrist and it lasts till evening.')]
}
// In the weeks before a feast the same shop has something else on its mind.
export const rush={
  durga:{shakha:L('rush-1','mala','পূজার আগে ভিড় সামলাইতে ভাইরেও বসাইছি।','I’ve even put my brother behind the counter to get through the days before puja.'),conch:L('rush-2','subal','পূজার অর্ডার। এই কয়দিন ঘুম শাঁখের ভিতরেই।','Orders for the puja. These days I sleep inside the shell.')},
  shakrain:{kite:L('rush-3','keeper','সাকরাইনের আগে সুতা শেষ হইয়া যায়। আগে নেন।','The line always sells out before Shakrain. Buy it early.')},
  saraswati:{garland:L('rush-4','mala','সরস্বতীপূজার গাঁদা, স্কুলের পোলাপান সব নিয়া গেল।','Marigolds for Saraswati Puja. The schoolchildren have taken nearly all of them.')}
}

export const street={
  // The nose knows the place before the eye finds a sign.
  shankhari:[L('smell-1','shopper','ধূপ আর শাঁখের গুঁড়া। চোখ বান্ধা থাকলেও কমু, এইটা শাঁখারী বাজার।','Incense and shell dust. Blindfold me and I’d still say this is Shankhari Bazar.'),
    L('smell-2','passer','এই ঘষাঘষির আওয়াজটা শাঁখের। প্রথম দিন মাথা ধরে, পরে না শুনলে ধরে।','That rasping is the shell. On the first day it gives you a headache, later you get one without it.'),
    L('smell-3','shopper','শাঁখার দোকান কোনটা ভালো? সবাই কয় তারটা। তাই তিন চক্কর দিছি।','Which shop has the best bangles? Everybody says his own. So I’ve been round three times.')],
  'tatibazar-lane':[L('walk-1','passer','হাতুড়ির তালে হাঁটেন, পা আপনেই ঠিক থাকে।','Walk to the beat of the hammers and your feet look after themselves.'),
    {...L('walk-3','passer','বড় রাস্তায় রোদ, দুই কদম ভিতরে আইলেই ঠান্ডা। চিপা গলির এই একটা সুবিধা।','Sun on the main road, and two steps in here it’s cool. That’s the one good thing about a tight lane.'),sun:true},
    L('walk-4','shopper','একটা নাকফুল ঠিক করাইতে আইছি। সেই ছুতায় দশটা দেখা হইয়া গেল।','I came to have one nose pin mended. That was a good excuse to look at ten.')],
  'chawk-lane':[L('walk-2','passer','চকে দাঁড়াইলে মানুষ ভাবে আপনে দাম জিগাইতাছেন।','Stand still at Chawk and people think you’re asking the price.'),
    L('walk-5','shopper','একটা চিরুনি কিনতে আইছিলাম। বারোটা লইয়া যাইতাছি।','I came for one comb. I’m going home with twelve.'),
    L('walk-6','passer','এইখানে হাত খালি রাইখেন না, কেউ একটা বস্তা ধরায়া দিব।','Don’t walk round here with empty hands, somebody will give you a sack to hold.')],
  porter:[L('side-2','porter','সাইড! সাইড! মাল আইতাছে!','Side! Side! Load coming through!'),
    L('side-3','porter','দেইখা ভাই, মাথায় মাল!','Watch it, brother, I’ve a load on my head!'),
    L('side-4','porter','একটু জায়গা দেন, খাড়াইলে ভার বেশি লাগে।','Give me a bit of room, it’s heavier when I stop.')],
  cart:[L('cart-1','puller','গাড়ি আইতাছে, দেয়ালে চাপেন!','Cart coming, up against the wall!'),L('cart-2','puller','ব্রেক নাই ভাই, আমিই ব্রেক।','No brakes, brother. I am the brakes.')],
  hoist:[L('hoist-1','crew','টান! টান! আস্তে… ছাড়!','Pull! Pull! Easy… let go!'),L('hoist-2','crew','উপরে ধর! দড়ি ছাড়িস না!','Catch it up there! Don’t let go of the rope!')],
  rain:[L('rain-1','keeper','ভিজতাছেন কেন? শেডের নিচে আসেন, জায়গা আছে।','Why stand in the rain? Come under the awning, there’s room.')],
  off:[L('power-1','keeper','গেল! কারেন্ট গেল। চার্জারটা জ্বালা।','There it goes! Power’s out. Light the charger lamp.')],
  on:[L('power-2','keeper','আইছে! আইছে!','It’s back! It’s back!')],
  open:[L('open-1','keeper','শাটারটা একটু ধরেন তো ভাই, জং ধরছে।','Give me a hand with the shutter, brother, it’s rusted.')],
  close:[L('close-1','keeper','আজকের মতো শেষ। তালাটা কই রাখলাম?','That’s it for today. Now where did I put the padlock?')],
  guard:[L('guard-1','guard','কে যায়? ও, আপনে। সাবধানে যান, সামনে অন্ধকার।','Who’s there? Oh, it’s you. Mind how you go, it’s dark ahead.')],
  // On the way there, and on the way home.
  school:[L('school-1','pupil','দৌড়া! ঘণ্টা পড়ছে!','Run! That was the bell!'),L('school-2','pupil','যে আগে বাসায় যাইব, আগে ব্যাট তার!','First one home gets to bat first!')]
}
export const ghugni={
  call:[L('ghugni-1','montu','ঘুগনি! গরম ঘুগনি, লেবু দিয়া!','Ghugni! Hot ghugni with lime!'),L('ghugni-2','montu','আদা, কাঁচা মরিচ, একটু তেঁতুল। খায়া কথা কন।','Ginger, green chilli, a little tamarind. Eat first, then talk.')],
  serve:[L('ghugni-3','montu','এই নেন। ঝালটা নিজে মিশায়া খাইয়েন।','Here you are. Stir in the chilli yourself.')],
  poor:[L('ghugni-4','montu','টাকা পরে দিয়েন? না ভাই, আমার বাকির খাতা ভইরা গেছে।','Pay later? No, brother, my book of debts is full.')]
}
// Everything as one list, for the test.
export const all=()=>{
  const out=[],walk=v=>{if(Array.isArray(v))v.forEach(walk);else if(v?.bn!==undefined&&v.id)out.push(v);else if(v&&typeof v==='object')Object.values(v).forEach(walk)}
  walk([adda,dark,tea,quarrels,giving,please,waving,remarks,rush,street,ghugni])
  return out
}
