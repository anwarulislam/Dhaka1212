// What is said in Uttara and Nikunja. Everybody here is made up. There are no
// recordings, so every line is `silent` and shows as a caption in both
// languages. The speech is everyday চলিত, as in a drawing room or at a tea
// stall, without a caricature of any district.
//
// Facts that people mention: Uttara's shops close on Wednesdays, traders of
// the Azampur kitchen market lost their stalls in December 2026 and a
// playground is planned on cleared land, the metro needs about forty minutes
// from Uttara North to Motijheel, no hawkers enter Nikunja 1 (see the notes of
// this task). Prices are plausible, not quoted.
const people={
  guard:['আজগর','Azgar'],driver:['শফিক','Shafiq'],
  seller:['সবজিওয়ালা','Vegetable seller'],help:['রহিমা খালা','Rahima khala',true],help2:['শিউলি','Shiuli',true],
  uncle:['কবির সাহেব','Mr. Kabir'],aunt:['নাজমা আপা','Nazma apa',true],elder:['হালিম সাহেব','Mr. Halim'],elder2:['মোর্শেদ সাহেব','Mr. Morshed'],
  leader:['ক্লাবের লিডার','Club leader'],mother:['আম্মু','Ammu',true],pupil:['তাহমিদ','Tahmid'],
  bowler:['রাইয়ান','Rayan'],batter:['আদিব','Adib'],keeper:['সামি','Sami'],
  hawker:['হকার জাহাঙ্গীর','Jahangir, hawker'],hawker2:['হকার লিটন','Liton, hawker'],shopper:['ক্রেতা','Shopper',true],student:['ইমন','Emon'],student2:['ফাহিম','Fahim'],
  conductor:['কন্ডাক্টর','Conductor'],puller:['কুদ্দুস','Quddus'],puller2:['মজনু','Mojnu'],jeweller:['চুড়িওয়ালা','Bangle seller'],muri:['ঝালমুড়িওয়ালা','Jhalmuri seller'],
  greens:['সোবহান','Sobhan'],fish:['মন্টু','Montu'],buyer:['ক্রেতা','Customer'],buyer2:['ক্রেতা','Customer',true],porter:['কুলি','Porter'],kid:['নাহিদ','Nahid'],kid2:['সজীব','Sajib'],
  gate:['হারুন','Harun, guard'],angler:['জহির','Zahir'],old:['মতিন সাহেব','Mr. Matin'],lubna:['লুবনা','Lubna',true],sharmin:['শারমিন','Sharmin',true],
  tea:['চা মামা','Cha mama'],rashed:['রাশেদ','Rashed'],tuhin:['তুহিন','Tuhin'],caretaker:['লোকমান','Lokman, caretaker'],mitu:['মিতু','Mitu',true],
  striker:['বাপ্পি','Bappi'],cover:['সুমন','Sumon'],store:['মুদি দোকানদার','Shopkeeper'],nowshin:['নওশীন','Nowshin',true],pitha:['পিঠাওয়ালি খালা','Pitha khala',true]
}
export const roles=Object.keys(people)
const L=(id,who,bn,en)=>({id:'un-'+id,who:people[who][0],name:people[who][1],female:!!people[who][2],role:who,bn,en,silent:true})
const talk=(id,rest,...lines)=>({id,...rest,lines:lines.map(([who,bn,en],i)=>L(id+'-'+(i+1),who,bn,en))})
const one=(id,who,bn,en,rest={})=>({...L(id,who,bn,en),...rest})

// ---- Sector 7 ---------------------------------------------------------------
export const sector=[
  talk('whistle',{at:'gate'},
    ['driver','আজগর ভাই, আপনার বাঁশির জন্য রাতে ঘুমাতে পারিনি।','Azgar bhai, your whistle kept me awake all night.'],
    ['guard','বাঁশি না দিলে স্যার ভাবেন, আমিই ঘুমাচ্ছি।','If I don’t blow it, the boss thinks I’m the one asleep.'],
    ['driver','স্যার তো নিজেই নাক ডাকেন। গ্যারেজ থেকে শোনা যায়।','The boss snores himself. You can hear it from the garage.']),
  talk('five',{at:'gate',before:755},
    ['guard','গাড়ি বের করবেন কখন?','When are you taking the car out?'],
    ['driver','ম্যাডাম বলেছেন পাঁচ মিনিট। মানে চল্লিশ মিনিট।','Madam said five minutes. So, forty.'],
    ['guard','তাহলে চা খেয়ে আসেন, আমি আছি।','Then go and have your tea. I’m here.']),
  talk('jam',{at:'gate',after:900},
    ['driver','মহাখালী থেকে উত্তরা, দুই ঘণ্টা দশ মিনিট।','Mohakhali to Uttara, two hours and ten minutes.'],
    ['guard','আমি এই চেয়ারে বসে থেকে আপনার আগে পৌঁছেছি।','I sat on this chair and still got here before you.']),
  talk('tomato',{at:'van'},
    ['help','টমেটো কত করে?','How much are the tomatoes?'],
    ['seller','ষাট টাকা কেজি, খালা। একদম টাটকা।','Sixty a kilo, khala. Perfectly fresh.'],
    ['help','কালকে তো পঞ্চাশ ছিল!','Yesterday it was fifty!'],
    ['seller','কালকের টমেটো তো কালকেই শেষ।','Yesterday’s tomatoes were finished yesterday.']),
  talk('gourd',{at:'van'},
    ['help2','লাউটা কচি তো?','Is this gourd tender?'],
    ['seller','নখ দিয়ে দেখেন। না হলে টাকা ফেরত।','Try it with your nail. If not, you get your money back.'],
    ['help2','আপা কিন্তু রান্নার পরে বলবেন।','Apa will tell you after she’s cooked it.']),
  talk('doctor',{at:'loop',before:720},
    ['uncle','ডাক্তার বলেছে, রোজ তিন কিলোমিটার হাঁটতে হবে।','The doctor says three kilometres every day.'],
    ['aunt','আর হাঁটা শেষে যে পরোটা খান, সেটা বলেছেন?','And did you tell him about the parathas afterwards?'],
    ['uncle','সব কথা কি আর ডাক্তারকে বলা যায়?','One can’t tell a doctor everything.']),
  talk('sons',{at:'bench'},
    ['elder','ছেলে বলল, এবার ঈদে আসতে পারবে না।','My son says he can’t come home for Eid this year.'],
    ['elder2','আমারটা রোজ ভিডিও কল দেয়। তাতে কি আর ঘর ভরে?','Mine calls on video every day. Does that fill a house?'],
    ['elder','চলেন, আরেক চক্কর দিই।','Come, let’s walk one more round.']),
  talk('village',{at:'bench'},
    ['elder2','পঁচাশি সালে এখানে ধানক্ষেত ছিল। সন্ধ্যায় শেয়াল ডাকত।','In eighty-five these were rice fields. Jackals called at dusk.'],
    ['elder','এখন ডাকে গাড়ির অ্যালার্ম।','Now it’s the car alarms.']),
  talk('noball',{at:'pitch'},
    ['bowler','আউট! আউট!','Out! Out!'],
    ['batter','নো বল ছিল! পা দেখেছিস?','That was a no-ball! Did you see your foot?'],
    ['keeper','ব্যাট যার, আম্পায়ারও সে।','Whoever owns the bat is the umpire too.']),
  talk('window',{at:'pitch'},
    ['keeper','আস্তে মার। গতবার তিনতলার জানালা ভেঙেছিস।','Easy. Last time you broke a window on the second floor.'],
    ['batter','ওই আন্টি এখনও বলটা ফেরত দেয়নি।','That aunty still has our ball.']),
  talk('bag',{at:'street'},
    ['pupil','আম্মু, আজকে ব্যাগটা তুমি নাও।','Ammu, you carry the bag today.'],
    ['mother','ক্লাস ফোরে উঠেছ, এখনও ব্যাগ আমি নেব?','You’re in class four now, and I should still carry it?'],
    ['pupil','ব্যাগটাও তো ক্লাস ফোরে উঠেছে। ভারী হয়ে গেছে।','The bag is in class four too. It got heavier.']),
  talk('friday',{at:'gate',friday:true},
    ['guard','শুক্রবারে রাস্তাটা এত চুপ যে পাখির ডাকও জোরে লাগে।','On Fridays the street is so quiet that even the birds sound loud.']),
  talk('sehri',{at:'gate',ramadan:true},
    ['guard','সেহরির পর সবাই ঘুমায়। তখন রাস্তাটা শুধু আমার আর বিড়ালটার।','After sehri everyone sleeps. Then the street belongs to me and the cat.']),
  talk('winter',{at:'gate',cold:true},
    ['driver','এই ঠান্ডায় মোজা পরেননি?','No socks in this cold?'],
    ['guard','মোজা মেয়েকে দিয়েছি। ওর স্কুল সকালে।','I gave them to my daughter. Her school starts early.'])
]
export const vanCalls={
  winter:[one('van-w1','seller','এই সবজি! ফুলকপি, শিম, টমেটো, লাউ! টাটকা সবজি!','Vegetables! Cauliflower, beans, tomatoes, gourd! All fresh!'),
    one('van-w2','seller','নতুন আলু, ধনেপাতা, পালং শাক! এই সবজি!','New potatoes, coriander, spinach! Vegetables!')],
  summer:[one('van-s1','seller','এই সবজি! পটল, ঢেঁড়স, বেগুন, কাঁচা মরিচ! টাটকা সবজি!','Vegetables! Pointed gourd, okra, aubergine, green chillies! All fresh!'),
    one('van-s2','seller','কাঁচা পেঁপে, করলা, পুঁই শাক! এই সবজি!','Green papaya, bitter gourd, pui greens! Vegetables!')]
}
export const clubCalls=[
  one('club-1','leader','হাত উপরে… হো হো, হা হা হা!','Arms up… ho ho, ha ha ha!'),
  one('club-2','leader','আরেকবার! আজ কেউ অফিসের কথা ভাববেন না!','Once more! Nobody thinks of the office now!'),
  one('club-3','leader','কবির সাহেব, এটা হাসি না, কাশি!','Mr. Kabir, that’s not a laugh, that’s a cough!')
]
export const ball={
  please:one('ball-1','keeper','ভাইয়া, বলটা একটু দেবেন?','Could you throw us the ball, please?'),
  thanks:[one('ball-2','keeper','থ্যাংক ইউ! দারুণ থ্রো!','Thank you! What a throw!'),one('ball-3','bowler','আমাদের টিমে খেলবেন? একজন কম আছে।','Want to join us? We’re one short.')]
}
export const nightWatch=[
  one('night-1','guard','এত রাতে? কাউকে খুঁজছেন?','This late? Are you looking for somebody?'),
  one('night-2','guard','আস্তে হাঁটেন, পাড়া ঘুমায়।','Walk softly, the neighbourhood is asleep.')
]
export const lightOff=one('off-1','guard','কারেন্ট গেল। জেনারেটর এখনই ছাড়বে।','The power’s gone. The generator will start any moment.')

// ---- Rajlaxmi ---------------------------------------------------------------
export const highStreet=[
  talk('shirt',{at:'vans',when:'vans'},
    ['shopper','এই শার্টটা কত?','How much is this shirt?'],
    ['hawker','সাড়ে তিনশ, আপা। এক্সপোর্টের মাল।','Three-fifty, apa. Export quality.'],
    ['shopper','দুইশ দেব।','I’ll give you two hundred.'],
    ['hawker','কেনা দামই দুইশ ষাট! আচ্ছা, তিনশ দেন।','I paid two-sixty myself! All right, make it three hundred.'],
    ['shopper','আড়াইশ। না হলে যাই।','Two-fifty, or I’m going.'],
    ['hawker','আরে শোনেন, শোনেন… নেন, নিয়ে যান।','Wait, wait… fine, take it.']),
  talk('hoodie',{at:'vans',when:'vans',cold:true},
    ['student','একটা হুডি কিনব। বাজেট তিনশ।','I want a hoodie. My budget is three hundred.'],
    ['student2','এই বাজেটে শুধু হুডির টুপিটা পাবি।','For that you’ll get just the hood.']),
  talk('selfie',{at:'arcade'},
    ['student2','তুই তো বললি পাঁচ মিনিট লাগবে।','You said this would take five minutes.'],
    ['student','পাঁচ মিনিটই তো। দোকান দশটা।','It does. Five minutes a shop. Ten shops.']),
  talk('fares',{at:'rank'},
    ['puller','মেট্রো হওয়ার পর লম্বা খ্যাপ আর নেই।','Since the metro came, the long fares are gone.'],
    ['puller2','কিন্তু স্টেশনের খ্যাপ বেড়েছে। বিকেলে বসে থাকতে হয় না।','But the station runs have grown. In the evening I never wait.'],
    ['puller','ব্যাটারিতে পা বাঁচে, চার্জে টাকা যায়।','The battery saves your legs, and charging it eats the money.']),
  talk('forty',{at:'rank'},
    ['puller2','আগে মতিঝিলের যাত্রী বাসে দুই ঘণ্টা বসে থাকত।','People for Motijheel used to sit two hours on a bus.'],
    ['puller','এখন স্টেশনে নামাই, চল্লিশ মিনিটে মতিঝিল। আমাদের দশ মিনিটটাই বেশি আরামের।','Now I drop them at the station and it’s forty minutes. Our ten are still the nicest part.']),
  talk('wednesday',{at:'vans',when:'shut'},
    ['shopper','ভেতরের দোকান সব বন্ধ কেন?','Why are all the shops inside shut?'],
    ['hawker','আজ বুধবার, আপা। আজ মার্কেট আমাদের।','It’s Wednesday, apa. Today the market is ours.']),
  talk('iftar',{at:'vans',ramadan:true},
    ['student','আজান দিতে আর কয় মিনিট?','How long until the azan?'],
    ['hawker','ছোলার গন্ধ বলছে, দশ মিনিট।','Ten minutes, by the smell of the chickpeas.'])
]
export const hawkerCalls=[
  one('call-1','hawker','দেখে নেন, বেছে নেন! একদাম দেড়শ!','Look and choose! One price, a hundred and fifty!'),
  one('call-2','hawker2','শার্ট, টি-শার্ট, ট্রাউজার! যেটা নেন দুইশ!','Shirts, T-shirts, trousers! Take any for two hundred!'),
  one('call-3','jeweller','চুড়ি একশ, দুল পঞ্চাশ! আয়না আছে, দেখে নেন!','Bangles a hundred, earrings fifty! Here’s a mirror, have a look!'),
  one('call-4','hawker2','সোয়েটার, মাফলার, কানটুপি! শীত এসে গেছে!','Sweaters, mufflers, woolly hats! Winter is here!',{cold:true})
]
export const busCalls=[
  one('bus-1','conductor','টঙ্গী, স্টেশন রোড, চৌরাস্তা! ওঠেন, ওঠেন!','Tongi, Station Road, Chowrasta! Get in, get in!'),
  one('bus-2','conductor','খিলক্ষেত, মহাখালী, ফার্মগেট, গুলিস্তান! সিট খালি!','Khilkhet, Mohakhali, Farmgate, Gulistan! Seats free!'),
  one('bus-3','conductor','আস্তে, মহিলা নামবেন!','Slow down, a lady is getting off!')
]
export const rainCall=one('rain-1','hawker2','পলিথিন টান! কাপড় ভিজে যাচ্ছে!','Pull the plastic over! The clothes are getting wet!')
export const jhalmuri={ask:[one('muri-1','muri','ঝাল বেশি, না কম?','Extra hot, or mild?'),one('muri-2','muri','সরিষার তেলটা খাঁটি, খেলেই বুঝবেন।','The mustard oil is pure. One bite and you’ll know.')],
  poor:one('muri-3','muri','খুচরা না থাকলে পরে দিয়েন।','No change? Come back later, then.')}
export const ride={
  start:one('ride-1','puller','মেট্রো স্টেশন? ওঠেন, শক্ত করে বসেন।','The metro station? Get on, and hold tight.'),
  talk:[one('ride-2','puller','সকালে অফিসের লোক, রাতে ক্লান্ত লোক। রাস্তা একই।','Office people in the morning, tired people at night. The road is the same.'),
    one('ride-3','puller','ব্রেকটা নতুন। আগেরটার কথা না বলাই ভালো।','The brakes are new. Let’s not talk about the old ones.'),
    one('ride-4','puller','এই রাস্তা আগে ফাঁকা ছিল। এখন সবাই স্টেশনে যায়।','This road used to be empty. Now everybody goes to the station.')],
  poor:one('ride-5','puller','ভাড়াটা একটু বেশি হয়ে গেল? হেঁটে গেলে কিন্তু এক ঘণ্টা।','Is the fare too much? On foot it’s an hour.')
}

// ---- Azampur ----------------------------------------------------------------
export const kitchen=[
  talk('ledger',{at:'greens',when:'open'},
    ['greens','ভেতরে দোকান ছিল। এখন এই চৌকিটাই দোকান।','I had a shop inside. Now this platform is my shop.'],
    ['fish','বাকির খাতাটা বাঁচিয়েছ তো?','Did you at least save the credit ledger?'],
    ['greens','খাতা আছে। যারা বাকি রেখেছে, তাদের দেখছি না।','The ledger’s here. It’s the ones who owe me I can’t see.']),
  talk('tomorrow',{at:'greens',when:'open'},
    ['buyer2','কালকেও এখানে বসবেন তো?','Will you still be here tomorrow?'],
    ['greens','ইনশাআল্লাহ। না পেলে ফোন দিয়েন, লাউ বাসায় দিয়ে আসব।','Inshallah. If not, ring me, and I’ll bring the gourd to your door.']),
  talk('hilsa',{at:'fish',when:'fish'},
    ['buyer','ইলিশ কত?','How much is the hilsa?'],
    ['fish','দুই হাজার কেজি, স্যার। পদ্মার।','Two thousand a kilo, sir. From the Padma.'],
    ['buyer','তাহলে একটা ছবি তুলি। কেনা তো আর হবে না।','Then let me take a photo. Buying it is out of the question.']),
  talk('pieces',{at:'fish',when:'fish'},
    ['buyer','রুইটা কেটে দেন। মাথাটা আস্ত রাখবেন।','Cut the rui for me. Leave the head whole.'],
    ['fish','মাথা আস্তই থাকবে। আমারটা গরম হয়ে গেছে।','The head stays whole. It’s mine that’s splitting.']),
  talk('field',{at:'field'},
    ['kid','এখানে নাকি আমাদের খেলার মাঠ হবে।','They say this will be a playground for us.'],
    ['kid2','ততদিন এই ইটগুলোই স্টাম্প।','Until then these bricks are the stumps.'])
]
export const marketCalls=[
  one('mkt-1','greens','লাউ, শিম, ফুলকপি! সন্ধ্যার আগে সস্তা!','Gourd, beans, cauliflower! Cheap before evening!'),
  one('mkt-2','fish','জ্যান্ত মাছ! নড়ে দেখেন!','Live fish! Look how it moves!'),
  one('mkt-3','porter','সাইড, সাইড! মাথায় ঝুড়ি!','Mind your backs! Basket coming!')
]

// ---- Nikunja 1 --------------------------------------------------------------
export const lakeside=[
  talk('let-go',{at:'deck'},
    ['old','সকাল থেকে কয়টা ধরলেন?','How many since this morning?'],
    ['angler','একটা। সেটাও ছেড়ে দিয়েছি।','One. And I let that go.'],
    ['old','কেন?','Why?'],
    ['angler','কেমন করে যেন তাকিয়ে ছিল।','It was giving me a certain look.']),
  talk('planes',{at:'deck'},
    ['old','একটা করে প্লেন যায়, আর কথা থেমে যায়।','Each time a plane goes over, the talk stops.'],
    ['angler','আমার সংসার এভাবেই টিকে আছে।','That’s what keeps my marriage together.']),
  talk('outside',{at:'path'},
    ['lubna','এদিকে এলে মনে হয় ঢাকার বাইরে আছি।','Here it feels as if we’d left Dhaka.'],
    ['sharmin','লেকের ওপারেই হাইওয়ে। চোখ বন্ধ করিস না।','The highway is right across the lake. Just don’t open your eyes.']),
  talk('steps',{at:'path'},
    ['sharmin','আজ আট হাজার কদম হলো।','That’s eight thousand steps today.'],
    ['lubna','ফোনটা দে তো। হাত নেড়ে নেড়ে হয়নি তো?','Give me that phone. You weren’t just waving it about?']),
  talk('boom',{at:'gate',night:true},
    ['gate','রাতে গাড়ির নম্বর লিখে রাখি। হেঁটে এলে নাম।','At night I write down the number plates. On foot, your name.'])
]
export const gateAsk=[
  one('gate-1','gate','কোন বাসায় যাবেন?','Which house are you going to?'),
  one('gate-2','gate','লেকের পাড়ে? যান, হাঁটেন। শুধু পানিতে কিছু ফেলবেন না।','To the lake? Go ahead. Just don’t throw anything into the water.')
]
export const feeding=[
  one('feed-1','old','একমুঠ করে দেন। বেশি দিলে ওরা অলস হয়ে যায়।','A handful at a time. Too much makes them lazy.'),
  one('feed-2','old','ওই বড়টাকে আমি চিনি। নাম দিয়েছি চেয়ারম্যান।','I know that big one. I call him the Chairman.'),
  one('feed-3','old','মুড়ি শেষ। কাল আবার আনব।','That was the last of the puffed rice. I’ll bring more tomorrow.')
]

// ---- Nikunja 2 --------------------------------------------------------------
export const corner=[
  talk('bachelor',{at:'tea'},
    ['rashed','টু-লেট দেখে ফোন দিলাম। প্রথম প্রশ্ন, ব্যাচেলর?','I rang about a to-let sign. First question: bachelor?'],
    ['tuhin','বলিসনি, এমবিএ পাস, ভদ্র ছেলে?','Didn’t you say MBA, quiet, well-behaved?'],
    ['rashed','বলেছি। বলল, তাহলে বিয়ে করে আসেন।','I did. He said: then come back married.']),
  talk('rent',{at:'notice'},
    ['caretaker','জানুয়ারি থেকে ভাড়া এক হাজার বাড়বে।','From January the rent goes up by a thousand.'],
    ['mitu','লিফট তো তিন মাস ধরে নষ্ট!','The lift has been broken for three months!'],
    ['caretaker','ওটা ঠিক করতেই তো এক হাজার।','That’s what the thousand is for.']),
  talk('viva',{at:'tea'},
    ['tuhin','ভাইভা কেমন হলো?','How was the interview?'],
    ['rashed','বলল, নিজের সম্পর্কে বলেন। ওখানেই আটকে গেলাম।','They said, tell us about yourself. That’s where I got stuck.'],
    ['tea','চা খান। নিজেকে নিয়ে কেউ একদিনে বলতে পারে না।','Have some tea. Nobody can explain himself in one day.']),
  talk('trucks',{at:'tea',after:1140},
    ['tuhin','মামা, হাইওয়ের আওয়াজে ঘুম হয়?','Mama, can you sleep with that highway?'],
    ['tea','রাত বারোটার পর ট্রাক ছাড়ে। তখন গ্লাসগুলোও গল্প করে।','After midnight the trucks start. Then even the glasses begin to talk.']),
  talk('two',{at:'tea'},
    ['rashed','লোকে জিজ্ঞেস করে, নিকুঞ্জে থাকো? তাহলে তো বড়লোক।','People say: you live in Nikunja? You must be rich.'],
    ['tuhin','বলবি, নিকুঞ্জ দুই। একে লেক, দুইয়ে লোক।','Tell them Nikunja 2. One has the lake, Two has the people.']),
  talk('red',{at:'carrom'},
    ['cover','রেড কভার দে আগে!','Cover the red first!'],
    ['striker','চাপ দিস না, হাত কাঁপে।','Don’t rush me, my hand shakes.'],
    ['cover','হাত কাঁপে, নাকি চায়ের বিলের ভয়?','Your hand, or the tea bill you’ll have to pay?']),
  talk('exam',{at:'store'},
    ['store','পরীক্ষা শেষ? তাহলে আজ খাতা না, চিপস।','Exams over? Then it’s crisps today, not notebooks.'],
    ['nowshin','খাতাও দেন, মামা। আরেকটা বাকি আছে।','The notebook too, mama. There’s one more to go.']),
  talk('dark',{at:'tea',blackout:true},
    ['tea','কারেন্ট গেলেই সবাই নিচে নামে।','As soon as the power goes, everybody comes downstairs.'],
    ['tuhin','ওয়াইফাই নেই, তাই মানুষের কথা মনে পড়ে।','No wifi, so one remembers people.']),
  talk('ramadan',{at:'tea',ramadan:true},
    ['tea','সারা দিনের চা এখন দুই ঘণ্টায় বেচি।','I sell a whole day’s tea in two hours now.'],
    ['rashed','আমি সারা দিনের চা এখন এক ঘণ্টায় খাই।','And I drink a whole day’s tea in one.']),
  talk('cold',{at:'tea',cold:true},
    ['rashed','গ্লাসটা একটু ধরে রাখি মামা, চা পরে খাব।','Let me just hold the glass, mama. I’ll drink it later.'],
    ['tea','হাত গরম করতেও দশ টাকা।','Ten taka for warming your hands as well.'])
]
export const teaTalk={
  welcome:[one('tea-1','tea','বসেন মামা। চিনি কম, না ঠিকঠাক?','Sit down, mama. Less sugar, or as it should be?'),one('tea-2','tea','এই নেন, ধোঁয়া ওঠা চা।','Here you are, steaming hot.')],
  poor:one('tea-3','tea','টাকা পরে দিয়েন। বসেন।','Pay me later. Sit down.'),leave:one('tea-4','tea','আবার আসবেন।','Come again.')
}
export const carrom={
  invite:one('car-1','cover','একটা শট মারবেন? স্ট্রাইকার নেন।','Fancy a shot? Here, take the striker.'),
  good:[one('car-2','cover','বাহ্‌! পাড়ার লোক নাকি?','Nice! Are you from round here?'),one('car-3','striker','এই হাত নিয়ে এতদিন কোথায় ছিলেন?','Where have you been hiding with a hand like that?')],
  red:one('car-4','striker','রেড! মামা, ওনার চা আমার হিসাবে।','The red! Mama, their tea is on me.'),
  miss:[one('car-5','cover','ব্যাপার না। বোর্ডে পাউডার কম।','Never mind. The board needs powder.'),one('car-6','striker','কাছাকাছি ছিল। চোখ বন্ধ করলে ভালো দেখায়।','Close. It looks better with your eyes shut.')],
  foul:one('car-7','cover','স্ট্রাইকার গেল! একটা গুটি ফেরত।','There goes the striker! One coin comes back.')
}
export const pithaTalk={ask:[one('pit-1','pitha','ভাপা না চিতই? সর্ষে ভর্তা আছে।','Bhapa or chitoi? There’s mustard mash with it.'),one('pit-2','pitha','গরম গরম খান, ঠান্ডা হলে শুধু চালের গুঁড়া।','Eat it hot. Cold, it’s only rice flour.')],
  poor:one('pit-3','pitha','দশ টাকাও নেই? আচ্ছা, কাল দিয়েন।','Not even ten taka? All right, tomorrow then.')}

export const talks={'uttara-7':sector,rajlaxmi:highStreet,azampur:kitchen,'nikunja-1':lakeside,'nikunja-2':corner}
export const singles=[...vanCalls.winter,...vanCalls.summer,...clubCalls,ball.please,...ball.thanks,...nightWatch,lightOff,...hawkerCalls,...busCalls,rainCall,...jhalmuri.ask,jhalmuri.poor,
  ride.start,...ride.talk,ride.poor,...marketCalls,...gateAsk,...feeding,...teaTalk.welcome,teaTalk.poor,teaTalk.leave,carrom.invite,...carrom.good,carrom.red,...carrom.miss,carrom.foul,...pithaTalk.ask,pithaTalk.poor]
