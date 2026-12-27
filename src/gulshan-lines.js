// What is said at Gulshan 2, in front of the school on Road 45, on Banani Road
// 11 and by the lake. Everybody here is made up. There are no recordings, so
// every line is `silent` and shows as a caption in both languages: everyday
// চলিত as people talk in a lift queue or over a plate, nobody a caricature.
//
// Facts behind the jokes (see the notes of this task): riders wait at kitchens
// and gates, get vague addresses and are blamed for both, many are students;
// guards by the lake send people home; the lane off the avenue eats until late.
const people={
  nabil:['নাবিল','Nabil'],tania:['তানিয়া','Tania',true],arif:['আরিফ','Arif'],rumana:['রুমানা','Rumana',true],shuvo:['শুভ','Shuvo'],
  boom:['হানিফ','Hanif, guard'],desk:['সেলিনা','Selina, front desk',true],lane:['বাবুল','Babul, guard'],tiffin:['বারেক','Barek, tiffin carrier'],
  cook:['রাজু মামা','Raju mama'],helper:['সোহাগ','Sohag'],
  grill:['কাবাব মামা','Kebab mama'],luchi:['রতন','Ratan'],fuchka:['ফুচকা মামা','Fuchka mama'],pot:['খালেক চাচা','Khalek chacha'],boot:['ইশতি','Ishti'],sweet:['কুলফি মামা','Kulfi mama'],
  mother:['সাবিহা','Sabiha',true],mother2:['ফারজানা','Farzana',true],grandpa:['ওয়াহেদ সাহেব','Mr. Wahed'],crossing:['জলিল মামা','Jalil mama'],pupil:['অর্ক','Orko'],pupil2:['নিহা','Niha',true],
  rider:['সাকিব','Sakib, rider'],rider2:['মামুন','Mamun, rider'],lost:['রিপন','Ripon, rider'],barista:['নাফিসা','Nafisa, barista',true],window:['কাউন্টার','Counter'],waiter:['জনি','Joni, waiter'],driver:['গাড়ির চালক','Driver'],
  mim:['মিম','Mim',true],rafid:['রাফিদ','Rafid'],ony:['অনি','Ony',true],turjo:['তূর্য','Turjo'],flowers:['ফুলওয়ালি','Flower seller',true],
  teaman:['ফ্লাস্ক মামা','Flask mama'],couple:['ইরা','Ira',true],couple2:['সাদ','Saad'],old:['মাহবুব সাহেব','Mr. Mahbub'],old2:['রেজা সাহেব','Mr. Reza'],guard:['লেকের গার্ড','Lake guard'],parvin:['পারভীন আপা','Parvin apa',true],shirin:['শিরিন আপা','Shirin apa',true]
}
export const cast=Object.keys(people)
const L=(id,who,bn,en)=>({id:'gb-'+id,who:people[who][0],name:people[who][1],female:!!people[who][2],role:who,bn,en,silent:true})
const talk=(id,rest,...lines)=>({id,...rest,lines:lines.map(([who,bn,en],i)=>L(id+'-'+(i+1),who,bn,en))})
const say=(id,who,...lines)=>lines.map(([bn,en],i)=>L(id+(i+1),who,bn,en))

export const talks={
  'gulshan-2':[
    talk('card',{when:'arriving'},
      ['nabil','আমার কার্ড আবার কাজ করছে না।','My card isn’t working again.'],
      ['tania','ওটা তো তোমার বাসের কার্ড।','That’s your bus card.'],
      ['nabil','তাই তো বলি, বাসে কেন অফিসের দরজা খোলে না।','So that’s why the bus never lets me into the office.']),
    talk('nine',{when:'arriving'},
      ['shuvo','মহাখালী থেকে এইটুকু আসতে এক ঘণ্টা।','An hour, just from Mohakhali to here.'],
      ['rumana','হেঁটে এলে চল্লিশ মিনিট।','On foot it’s forty minutes.'],
      ['shuvo','হেঁটে এসে দেরি করলে তখন জ্যামের দোষ দেব কীভাবে?','And if I walk and I’m late, how do I blame the traffic?']),
    talk('lift',{when:'arriving'},
      ['tania','লিফটের লাইন কোথায় শেষ?','Where does the queue for the lift end?'],
      ['arif','যেখানে গত সপ্তাহের জিমের প্রতিজ্ঞা শেষ। সিঁড়ির সামনে।','Where last week’s gym promise ended. In front of the stairs.']),
    talk('tiny',{when:'leaving'},
      ['rumana','পাঁচটা পঞ্চান্নতে মেইল এসেছে, “ছোট্ট একটা কাজ”।','At five fifty-five I got an email: “just a tiny thing”.'],
      ['arif','ছোট্ট কাজগুলোই রাত নয়টা পর্যন্ত চলে।','It’s the tiny things that go on until nine.'],
      ['rumana','কাল সকালে দেখব। আমার ফোনে তো চার্জ নেই, তাই না?','I’ll see it in the morning. My phone is out of charge, isn’t it?'],
      ['arif','একদম নেই। আমিও ফোন দিয়ে পাইনি।','Completely. I couldn’t reach you either.']),
    talk('twomin',{when:'leaving'},
      ['nabil','অ্যাপে দেখাচ্ছে, গাড়ি দুই মিনিট দূরে।','The app says my ride is two minutes away.'],
      ['tania','দশ মিনিট আগেও তো দুই মিনিটই ছিল।','It said two minutes ten minutes ago.'],
      ['nabil','দূরত্ব ঠিকই আছে। সময়টাই নড়ে না।','The distance is right. It’s the time that won’t move.']),
    talk('bhorta',{when:'rice'},
      ['shuvo','মামা, আজ কী কী ভর্তা?','Mama, which bhortas today?'],
      ['cook','আলু, বেগুন, টাকি মাছ, শুঁটকি। ডাল যত খুশি।','Potato, aubergine, taki fish, dried fish. As much dal as you like.'],
      ['shuvo','শুঁটকি দেন।','Dried fish, please.'],
      ['rumana','তিনটায় কিন্তু আমরা একই রুমে মিটিংয়ে।','At three we’re in the same meeting room, remember.'],
      ['shuvo','তাহলে আলু।','Potato, then.']),
    talk('bill',{when:'rice'},
      ['arif','আজকের বিল কার?','Whose turn is the bill today?'],
      ['tania','যার বেতন আগে ঢুকেছে।','Whoever got paid first.'],
      ['arif','সবার বেতন তো একই দিনে।','We all get paid on the same day.'],
      ['tania','তাহলে যার বেতন এখনো আছে।','Then whoever still has some left.']),
    talk('boxes',{when:'tiffin'},
      ['tiffin','ছয় তলার স্যার কালকের বাটি ফেরত দেননি।','The sir on the sixth floor didn’t give back yesterday’s box.'],
      ['lane','উনি বলেছেন, রান্না খুব ভালো হয়েছে।','He said the food was excellent.'],
      ['tiffin','প্রশংসায় করে তো আর কাল ভাত আনা যাবে না।','I can’t carry tomorrow’s rice in a compliment.']),
    talk('diet',{when:'colleagues'},
      ['arif','কাল থেকে ডায়েট।','My diet starts tomorrow.'],
      ['rumana','গত রবিবারও “কাল” ছিল।','Last Sunday it was “tomorrow” too.'],
      ['arif','তাই তো আজ শেষবারের মতো খাচ্ছি। আবার।','That’s why I’m eating for the last time. Again.']),
    talk('smoke',{when:'food'},
      ['nabil','মামা, ধোঁয়া সব আমার দিকে কেন?','Mama, why does all the smoke come to me?'],
      ['grill','ধোঁয়া চেনে, কার খিদে বেশি।','Smoke knows who is hungriest.'],
      ['nabil','তাহলে মাংসটাও আমার দিকেই দেন।','Then send the meat my way as well.']),
    talk('onenight',{when:'friends'},
      ['turjo','রাত একটায় কাবাব খেলে ঘুম আসে?','Can you sleep after a kebab this late?'],
      ['mim','না খেলে আসে না।','I can’t without one.'],
      ['turjo','বাসায় কী বলবি?','What will you tell them at home?'],
      ['mim','বলব, তুই খেয়েছিস, আমি শুধু সঙ্গে ছিলাম।','That you ate and I only kept you company.'])
  ],
  'gulshan-school':[
    talk('exam',{when:'waiting'},
      ['mother','কাল বাংলা পরীক্ষা, আর ও বলছে বই নাকি স্কুলে।','Bangla exam tomorrow, and he says the book is at school.'],
      ['mother2','কাল পরীক্ষা? আমারটা তো কিছুই বলেনি!','Exam tomorrow? Mine never said a word!']),
    talk('bottles',{when:'waiting'},
      ['grandpa','এ মাসে তিনটা পানির বোতল হারাল।','That’s three water bottles lost this month.'],
      ['mother','হারায় না চাচা, অদলবদল হয়। আমাদের বাসায় এখন পাঁচটা।','They don’t get lost, chacha, they get swapped. We have five at home now.'],
      ['grandpa','আপনাদের পাঁচটা?','Five of your own?'],
      ['mother','একটাও আমাদের না।','Not one of them is ours.']),
    talk('crisps',{when:'out'},
      ['pupil','আম্মুকে বলিস না, আমি চিপস খেয়েছি।','Don’t tell Ammu I had crisps.'],
      ['pupil2','তোর মুখে এখনো লেগে আছে।','They’re still all over your face.']),
    talk('horn',{when:'waiting'},
      ['crossing','ভাই, হর্ন দিলে ক্লাস তাড়াতাড়ি শেষ হয় না।','Brother, the lesson won’t end sooner because you honk.'],
      ['grandpa','ঠিক কথা। আমি চল্লিশ বছর পড়িয়েছি, হয় না।','Quite right. I taught for forty years. It doesn’t.'])
  ],
  'banani-11':[
    talk('anything',{when:'friends'},
      ['mim','কী খাবি?','What do you want to eat?'],
      ['ony','যেকোনো কিছু।','Anything.'],
      ['mim','বার্গার?','Burgers?'],
      ['ony','না।','No.'],
      ['rafid','তাহলে “যেকোনো কিছু” মানে কী?','Then what does “anything” mean?'],
      ['mim','মানে, ও কী খাবে জানে না, কিন্তু আমরা যে ভুল বলছি, সেটা জানে।','It means she doesn’t know what she wants, but she knows we’re wrong.']),
    talk('mosque',{when:'riders'},
      ['rider','ঠিকানায় লেখা “মসজিদের পাশের বিল্ডিং”।','The address says “the building beside the mosque”.'],
      ['rider2','ফোন দাও।','Call them.'],
      ['rider','দিয়েছি। বলে, “আমি বারান্দা থেকে হাত নাড়ছি।”','I did. He says, “I’m waving from the balcony.”'],
      ['rider2','কোন বারান্দা?','Which balcony?'],
      ['rider','সেটাই তো ঠিকানা না!','Exactly. That is not an address!']),
    talk('study',{when:'riders'},
      ['rider2','তোমার না কাল পরীক্ষা?','Don’t you have an exam tomorrow?'],
      ['rider','আর দুইটা অর্ডার, তারপর হলে ফিরে পড়ব।','Two more orders, then I go back to the hall and study.'],
      ['rider2','আগে খেয়ে নিও। অন্যের খাবার টেনে নিজের পেট ভরে না।','Eat first. Carrying other people’s dinner doesn’t fill you up.']),
    talk('waiting',{when:'riders'},
      ['rider2','কত নম্বর চলে?','Which number are they on?'],
      ['rider','সাতচল্লিশ। আমারটা একান্ন। বিশ মিনিট ধরে সাতচল্লিশ।','Forty-seven. Mine is fifty-one. It’s been forty-seven for twenty minutes.'],
      ['rider2','আর কাস্টমার রেটিং দেবে আমাদের।','And the customer will rate us for it.'])
  ],
  'banani-lake':[
    talk('walk',{when:'couples'},
      ['couple2','বাসায় কী বলে এসেছ?','What did you tell them at home?'],
      ['couple','বলেছি, হাঁটতে যাচ্ছি।','That I was going for a walk.'],
      ['couple2','আমরা তো বসে আছি।','But we’re sitting down.'],
      ['couple','হেঁটেই তো এসেছি।','I walked here, didn’t I?']),
    talk('wider',{when:'old'},
      ['old','এই লেক আগে আরও চওড়া ছিল।','This lake used to be wider.'],
      ['old2','আমরাও তো আগে আরও চিকন ছিলাম।','And we used to be thinner.'],
      ['old','দুইটার জন্যই লোকে দায়ী।','People are to blame for both.']),
    talk('steps',{when:'morning'},
      ['parvin','আজ দশ হাজার কদম হবেই।','Ten thousand steps today, no excuses.'],
      ['shirin','কাল তুমি ফোনটা মেয়ের হাতে দিয়ে দৌড়াতে পাঠিয়েছিলে।','Yesterday you gave your phone to your daughter and sent her running.'],
      ['parvin','পরিবার মানেই তো দলগত কাজ।','A family is teamwork.']),
    talk('ten',{when:'late'},
      ['guard','ভাই, দশটার পর এখানে বসা যায় না। সোসাইটির নিয়ম।','Brother, no sitting here after ten. Rule of the society.'],
      ['couple2','দাঁড়িয়ে লেক দেখা যায়?','May we look at the lake standing up?'],
      ['guard','দেখেন, দেখেন। শুধু আমাকে দেখিয়ে দেখেন না।','Look, look. Just don’t let me see you look.'])
  ]
}

// ---- one line at a time ---------------------------------------------------------
export const boomLines=say('boom','boom',['স্যার, কার্ডটা দেখি।','Your pass, please, sir.'],['আসেন, আসেন। সোজা গিয়ে নামবেন।','Come in. Straight on, you get out over there.'],['গাড়ি ভেতরে দাঁড়াবে না, শুধু নামিয়ে যাবেন।','No waiting inside, please, only drop off.'])
export const deskLines=say('desk','desk',['ভিজিটর হলে খাতায় নামটা লিখে যান।','Visitors, please write your name in the book.'],['কার্ড না থাকলে ফোন নম্বর হলেও চলবে।','No card? A phone number will do.'])
export const lights=[L('dark1','lane','কারেন্ট গেছে। স্টলের বাতি কিন্তু যায় নাই।','The power is out. The stalls still have their lights.')]
export const rainCalls=[L('wet1','grill','বৃষ্টি থামলে আবার আগুন ধরাব। আজ আর আশা কম।','If the rain stops I’ll light it again. Not much hope tonight.'),L('wet2','fuchka','ফুচকা আর বৃষ্টি, দুইজনে দুইজনকে সহ্য করে না।','Fuchka and rain can’t stand each other.')]
export const lookout=say('look','crossing',['একে একে, কেউ দৌড়াবে না!','One after the other, no running!'],['দাঁড়াও দাঁড়াও। এবার আসো।','Wait, wait. Now come.'],['ব্যাগটা ঠিক করে নাও, বাবা।','Put your bag on properly, son.'])
export const schoolCalls=say('ma','mother',['এই যে, এদিকে! এদিকে!','Here! Over here!'],['আজ টিফিন শেষ করেছ?','Did you finish your tiffin today?'],['জুতার ফিতা কই গেল?','Where did your shoelace go?'])
export const flowerCalls=say('rose','flowers',['গোলাপ নেন, আপা। বিশ টাকা।','Take a rose, apa. Twenty taka.'],['বেলির মালা আছে, একদম টাটকা।','Jasmine garlands, quite fresh.'])
export const numberCalls=say('num','window',['সাতচল্লিশ নম্বর! সাতচল্লিশ!','Number forty-seven! Forty-seven!'],['রাইডার ভাইয়েরা একটু দাঁড়ান, দুই মিনিট।','Rider brothers, a moment, two minutes.'],['বক্স রেডি, গরম গরম!','Box ready, piping hot!'])
export const hush=[L('azan1','teaman','আজান দিয়েছে। পনেরো মিনিট পরে আবার চা।','That’s the call to prayer. Tea again in fifteen minutes.')]

// ---- the friends of Road 11 ---------------------------------------------------------
export const friends={
  first:[L('f1','mim','সবাই বলেছে পাঁচ মিনিট। মানে আমি একাই এসেছি।','They all said five minutes. So I’m the only one here.')],
  phone:[L('f2','mim','তুই বলছিস রাস্তায়, তাহলে শাওয়ারের শব্দ কেন?','You say you’re on the road. Then why can I hear a shower?')],
  second:[L('f3','rafid','আমি তো ওপাশে দাঁড়িয়ে ছিলাম! তোকে খুঁজছি বিশ মিনিট।','I was standing over there! I’ve been looking for you for twenty minutes.')],
  third:[L('f4','ony','সরি সরি, রিকশা পাচ্ছিলাম না।','Sorry, sorry, I couldn’t find a rickshaw.')],
  fourth:[L('f5','turjo','আমি আগেই এসেছিলাম। চা খেতে গিয়েছিলাম।','I was here first. I only went for tea.')],
  seek:[L('f8','rafid','কোথায় তোরা? আমি তো ক্যাফের সামনেই!','Where are you all? I’m right in front of the café!')],
  found:[L('f9','rafid','আরে, ওই যে! থ্যাংক ইউ, ভাই। এরা পনেরো মিটার দূরে লুকিয়ে ছিল।','Oh, there! Thank you, bro. They were hiding fifteen metres away.')],
  go:[L('f6','rafid','ঝগড়া ভেতরে গিয়ে করি, এসির নিচে।','Let’s fight inside, under the air conditioning.'),L('f7','ony','যেখানে আগে টেবিল পাব, সেখানেই।','Wherever we get a table first.')]
}

// ---- when you order --------------------------------------------------------------------
const stall=(id,who,ask,wait,serve,poor,rest={})=>({ask:say(id+'-ask',who,...ask),wait:say(id+'-wait',who,...wait),serve:say(id+'-serve',who,...serve),poor:say(id+'-poor',who,...poor),...rest})
export const orders={
  grill:stall('grill','grill',[['কী দেব? সব কয়লার আঁচে।','What will it be? All of it over charcoal.']],[['একটু দাঁড়ান, কাঁচা তো আর দেওয়া যায় না।','One moment, I can’t give it to you raw.']],[['ধরেন, গরম আছে। লুচি এখনই ভাজা।','Here, careful, it’s hot. The luchi is just out of the oil.']],[['টাকা কম আছে, ভাই। কাবাব কাল পর্যন্ত থাকবে।','You’re a little short, brother. The kebab will be here tomorrow.']]),
  fuchka:stall('fuchka','fuchka',[['ঝাল কেমন দেব?','How hot do you want it?']],[['আপনার আগে দুইজন, তারপর আপনি।','Two before you, then it’s you.']],[['নেন, টক আরেকটু নিয়েন।','Here. Take some more of the tamarind.']],[['টাকা মিলছে না, ভাই।','That isn’t enough, brother.']]),
  pot:stall('pot','pot',[['হালিম না খিচুড়ি?','Haleem or khichuri?']],[['নিচ থেকে নেড়ে দিই, আসল জিনিস নিচে।','Let me stir from the bottom, the good part is down there.']],[['লেবুটা চিপে নেন। তারপর কথা।','Squeeze the lemon first. Then talk.']],[['পরে আসেন বাবা, হাঁড়ি তো যাচ্ছে না।','Come later, son, the pot isn’t going anywhere.']]),
  boot:stall('boot','boot',[['হাই! চাট না বার্গার?','Hi! Chaat or a burger?']],[['গাড়িটা আব্বুর, রান্নাটা আমার।','The car is my father’s, the cooking is mine.']],[['চিপস চাট, এক্সট্রা চানাচুর। এনজয়!','Chips chaat, extra chanachur. Enjoy!']],[['ইশ, একটু কম পড়ছে।','Oh no, that’s a bit short.']]),
  sweet:stall('sweet','sweet',[['মটকা চা না কুলফি?','Tea in a clay cup or kulfi?']],[['মাটির কাপ একটু গরম করে নিই।','Let me warm the clay first.']],[['শেষ করে কাপটা ফেলবেন না, বাসায় নিয়ে যান।','Don’t throw the cup away after, take it home.']],[['ভাংতি না থাকলে কাল দিয়েন। এত রাতে আর হিসাব না।','No change? Bring it tomorrow. It’s too late for sums.']]),
  rice:stall('rice','cook',[['ভাত, তিন ভর্তা, ডাল। আর কিছু?','Rice, three bhortas, dal. Anything else?']],[['লাইনে থাকেন, দুই মিনিট।','Stay in the queue, two minutes.']],[['কাঁচামরিচ নিজে নেন। ডাল আরও আছে।','Help yourself to chillies. There’s more dal.']],[['টাকা কম পড়ছে, ভাই।','That’s a little short, brother.']]),
  window:stall('win','window',[['হ্যালো, কী নেবেন?','Hello, what would you like?']],[['আপনার নম্বর ডাকব, পাশে দাঁড়ান।','We’ll call your number, please wait at the side.']],[['আপনার বক্স। সস ভেতরে।','Your box. The sauce is inside.']],[['একটু কম পড়ছে, পরে আসেন।','That’s a little short. Come back later.']]),
  cafe:stall('cafe','barista',[['হ্যালো! কফি, না ঠান্ডা কিছু?','Hello! Coffee, or something cold?']],[['বসেন, নাম ধরে ডাকব। বানান ভুল হলে মাফ করবেন।','Have a seat, I’ll call your name. Forgive me if I spell it wrong.']],[['এই যে, সাবধানে, কাপটা গরম।','Here you are. Careful, the cup is hot.']],[['সমস্যা নেই, পানিটা ফ্রি।','No problem. The water is free.']]),
  tea:stall('tea','teaman',[['রং চা না দুধ চা?','Black tea or milk tea?']],[['ফ্লাস্কের চা, সকাল থেকে গরম।','From the flask. Hot since the morning.']],[['বসে খান, লেক তো পালাবে না।','Sit and drink. The lake won’t run away.']],[['পরে দিয়েন।','Pay me another time.']])
}
// The rider with half an address, see banani-scenes.js.
export const lost={
  ask:[L('lost1','lost','ভাই, একটু দেখবেন? কাস্টমার ফ্ল্যাট নম্বর দেয়নি, ফোনও ধরে না।','Could you help me? The customer left out the flat number and doesn’t pick up.')],
  name:name=>L('lost2-'+name.id,'lost','নাম লেখা “'+name.bn+'”। বোর্ডে সবার নাম আছে, কিন্তু আমি বাইক ছেড়ে যেতে পারছি না।','It says “'+name.en+'”. The names are on the bell board, but I can’t leave the bike.'),
  right:[L('lost3','lost','ধরেছেন! আল্লাহ আপনার ভালো করুক।','That’s the one! God bless you.')],
  wrong:[L('lost4','lost','উনি বললেন, তিনি কিছু অর্ডার করেননি। তবে খেতে রাজি।','They say they didn’t order anything. But they’re willing to eat it.')],
  thanks:[L('lost5','lost','আজকের প্রথম পাঁচ তারা আপনার।','The first five stars of the day are yours.')]
}
export const terrace=[L('ter1','waiter','ওপরে বসেন, হাওয়া আছে।','Sit upstairs, there’s a breeze.'),L('ter2','waiter','অর্ডার নিচে, দেখা ওপরে।','You order downstairs and look from upstairs.')]
export const allLines=()=>{
  const out=[]
  const take=v=>{if(!v||typeof v==='function')return;if(Array.isArray(v))return v.forEach(take);if(v.bn&&v.id)return out.push(v);if(typeof v==='object')Object.values(v).forEach(take)}
  take([talks,boomLines,deskLines,lights,rainCalls,lookout,schoolCalls,flowerCalls,numberCalls,hush,friends,orders,lost,terrace])
  return out
}
