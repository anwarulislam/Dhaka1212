import {districtStyle} from './district.js'

// The map's building palettes are quite broad. The smaller walks take
// precedence, especially where Sadarghat overlaps the Old Dhaka palette.
export function streetDistrict({x,z}){
  if(Math.hypot(x+1650,z-3011)<415)return 'market'
  if(Math.hypot(x-850,z+9630)<1120)return 'airport'
  if(Math.hypot(x-955,z-5995)<435)return 'sadar'
  if(Math.hypot(x+570,z-850)<385)return 'kawran'
  if(x> -1000&&x<410&&z>2680&&z<3800)return 'du'
  return districtStyle(x,z)
}

// Topic title, trade, shift start, and the resident's own account of work.
export const streetTrades={
  market:[
    ['দরদাম','Bargains','Bargain shopper',10,'দাম শুনে হাঁটা দিলাম। পেছন থেকে ডাক দিল, আপা, কত দিবেন?','I walked away at that price. A voice behind me called, “What would you pay?”'],
    ['সেলাই','Alterations','Tailor',9,'এক হাতা আধ ইঞ্চি ছোট। খুলে আবার সেলাই করলাম।','One sleeve was half an inch short. I unpicked it and started again.'],
    ['বই','Textbooks','Student',12,'বইয়ের পাতায় গত বছরের প্রশ্ন পেলাম। আজকে তো আমার লাভ!','The last owner tucked exam questions between the pages. Lucky me!'],
    ['গাঁটরি','Fabric bales','Porter',7,'বৃষ্টির আগে গাঁটরিটা দোতলায় তুলতে হবে।','I need to get this bale upstairs before it rains.']
  ],
  airport:[
    ['দেশে ফেরা','Homecoming','Returning expatriate',18,'চার বছর পর ফিরলাম। ছোট ভাইটা এখন আমার চেয়ে লম্বা!','Four years abroad and my little brother’s taller than me!'],
    ['আগমন','Arrivals','Waiting relative',13,'মায়ের জন্য ফুল আনলাম। এখন দেখি উনিই আমাকে খুঁজছেন।','I brought flowers for Mum. Turns out she’s the one looking for me.'],
    ['গাড়ি','Pickup lane','Pickup driver',5,'নামটা বড় করে লিখেছি। তিনজন এসে বলল, এই তো আমার নাম!','I printed a big pickup sign. Three people said that was their name!'],
    ['ব্যাগ','Baggage claim','Airline staff',21,'একই রকম কালো ব্যাগ। লাল ফিতাটা দেখেই মালিক পেলাম।','Two identical black bags. One red ribbon sorted it out.']
  ],
  old:[
    ['রুপা','Silver','Silversmith',9,'রুপার তার পাকিয়ে আজ একটা নূপুর বানালাম।','I twisted silver wire into an anklet today.'],
    ['রুটি','Bakarkhani','Baker',4,'ভোরের বাখরখানি চুলা থেকে নামতেই শেষ।','The dawn batch of bakarkhani sold before the trays cooled.'],
    ['আড়ত','Wholesale','Wholesaler',6,'গলিতে ভ্যান ঢুকলে সবার দরজা একসাথে খুলে যায়।','When the goods van fits down our lane, every door opens at once.'],
    ['ঘুড়ি','Kite string','Kite maker',13,'সুতার টান একটু ছাড়লেই ঘুড়ি ওপরে ওঠে।','Ease the string a little and the kite will climb.']
  ],
  gulshan:[
    ['সভা','Meetings','Business owner',8,'সভার ঘর খালি ছিল না। লেকের পাড়েই চুক্তি হলো।','Our meeting room was booked. We shook on the deal by the lake.'],
    ['নিরাপত্তা','Night watch','Security guard',20,'রাতের পাহারায় বিড়ালটাই আমার সঙ্গী।','A stray cat keeps me company on night watch.'],
    ['দাওয়াত','Reservations','Restaurant guest',17,'জানালার টেবিলটা পেতে দুই দিন আগে ফোন করলাম।','I called two days ahead for the table by the window.']
  ],
  mirpur:[
    ['মাঠ','Practice','Club cricketer',6,'এক হাতে ক্যাচ ধরলাম। আম্পায়ার বলল পা দাগে ছিল।','I caught it one-handed. The umpire says my foot touched the line.'],
    ['পোশাক','Shift change','Garment worker',7,'শিফট শেষ। এখন ছোট বোনকে সেলাই শেখাই।','After my shift I teach my little sister to sew.'],
    ['গ্যারেজ','Repairs','Mechanic',10,'শব্দ শুনেই বুঝলাম চেইন ঢিলা।','I could hear that loose chain before I saw the bike.']
  ],
  du:[
    ['আড্ডা','Tea money','Student',9,'এক কাপ চা নিয়ে টিএসসিতে পুরো বিকেল কাটালাম।','One cup of tea lasted a whole afternoon at TSC.'],
    ['গবেষণা','Field notes','Researcher',7,'কার্জন হলে পাখি গুনছি। একই শালিক বারবার ঘুরে আসে।','I count birds at Curzon Hall. The same myna keeps coming back.'],
    ['মিছিল','Campus march','Student organiser',14,'বটতলায় দেখা হবে। পোস্টারগুলো নিয়ে আসবেন।','Meet us under the banyan. Bring the posters.'],
    ['চারুকলা','Street art','Street artist',11,'আলপনা শেষ হতেই সবাই ছবি তুলতে এল।','The moment I finished the alpona everyone wanted a photo.']
  ],
  sadar:[
    ['নৌকা','River crossing','Boatman',5,'নদীর হাওয়া ঘুরলেই নৌকার মুখ ঘুরাই।','When the wind turns on the river, I turn the bow.'],
    ['লঞ্চ','Last launch','Launch passenger',18,'শেষ লঞ্চটা ধরতে পারলে ভোরে ঘরে চা খাব।','If I catch the last launch, I’ll have tea at home by dawn.'],
    ['মাছ','Ice boxes','Fish trader',3,'বরফ গলার আগেই মাছ বাজারে নিতে হবে।','I need these fish at market before the ice melts.']
  ],
  kawran:[
    ['নিলাম','Dawn auction','Produce wholesaler',3,'ভোরে যে আগে দর হাঁকে তার ঝুড়িতেই ভালো আম যায়।','The first bidder at dawn gets the best mangoes.'],
    ['ট্রাক','Night delivery','Truck driver',21,'রাতে রওনা দিই যাতে ভোরের বাজারটা ধরি।','I drive through the night to catch the morning market.'],
    ['ঝুড়ি','Unloading','Market labourer',4,'কাঁচা আর পাকা আম আলাদা ঝুড়িতে তুলি।','We unload ripe and green mangoes into separate baskets.']
  ]
}

// Each pair belongs to one occupation in streetTrades. The first line is
// for meeting the resident, the second for a follow-up about the same job.
const introductions={
  market:[
    ['একটু দাঁড়ান, ওই দোকানের দামটা শুনে আসি।','One moment, let me check the price across the aisle.','দুই দোকানে এক দাম। এখন দেখি কে ব্যাগটা ফ্রি দেয়।','Both stalls quoted the same price. Let’s see who throws in a bag.'],
    ['মাপের ফিতাটা দেখেছেন? এই তো গলায়!','Seen my tape measure? Oh, it’s round my neck!','কাপড় কাটার আগে দুই হাতা একসঙ্গে মিলিয়ে নিই।','I match the two sleeves before I cut the cloth.'],
    ['এই বইটা সিলেবাসে আছে কি না দেখছি।','Just checking whether this book is on the syllabus.','খাতার চেয়ে পুরোনো বইতেই এখন বেশি নোট পাই।','Some of these used books have better notes than my own.'],
    ['বাঁ দিকটা একটু ছাড়েন, গাঁটরি নিয়ে উঠব।','Mind the left side, please. I’ve got a bundle to carry upstairs.','দড়িটা দুবার বাঁধি। সিঁড়ির মোড়েই বেশি টান পড়ে।','I tie a second knot. That turn on the stairs pulls hard on the rope.']
  ],
  airport:[
    ['এত দিন পর ঢাকায় নেমে গন্ধটা চেনা লাগল।','All this time away and I still know the smell of Dhaka.','বিদেশ থেকে কী এনেছি জানেন? মায়ের জন্য এক বাক্স খেজুর।','Know what I brought back? A whole box of dates for Mum.'],
    ['মা নামলেই যেন দেখতে পান, তাই এখানে দাঁড়িয়েছি।','I’m standing here so Mum can spot me as soon as she comes out.','ভিডিও কলে ঠিক করেছি, ফুলগুলো মাথার ওপর তুলে ধরব।','We agreed on a video call that I’d hold the flowers over my head.'],
    ['গাড়িটা লাইনে রেখেছি। যাত্রী খুঁজছি।','My car’s in the pickup lane. I’m looking for my passenger.','এখন নামের পাশে ফ্লাইট নম্বরটাও লিখে রাখি।','Now I write the flight number beside the name.'],
    ['ব্যাগের ট্যাগটা হাতে রাখবেন।','Keep your baggage stub handy.','ট্যাগের শেষ চারটা সংখ্যা মেলালেই কাজটা সহজ।','The last four digits on the tag save a lot of guesswork.']
  ],
  old:[
    ['আলোতে ধরলেই রুপার কাজটা ভালো দেখবেন।','Hold it up to the light and you’ll see the silverwork.','নূপুরের শেষ ঘুঙুরটা বসাতে সবচেয়ে বেশি সময় লাগে।','Fitting the last little bell on an anklet takes the longest.'],
    ['গরম বাখরখানি খাবেন? একটু পরেই নামবে।','Fancy some hot bakarkhani? The next tray’s nearly ready.','ময়দার ভাঁজ ঠিক হলে ভাঙতেই মচমচ শব্দ হয়।','When the folds are right, you can hear the bread crackle.'],
    ['পুরো কার্টন নেবেন? খুচরা পরের গলিতে।','Taking a whole carton? Retail’s one lane over.','সকালের চালান গুনে তারপর দুপুরের দর বলি।','I count the morning shipment before quoting the noon price.'],
    ['ঘুড়িটা দেখেন, লেজে দুটো রং দিয়েছি।','See that kite? I gave it a two-colour tail.','বাঁশের কাঠি দুটো সমান না হলে ঘুড়ি একদিকে টানে।','If the bamboo spars don’t balance, the kite pulls to one side.']
  ],
  gulshan:[
    ['একটু বসুন, আমার পরের সভার এখনও সময় আছে।','Have a seat. I’ve got a minute before my next meeting.','এখন লেকের ধারে হাঁটতে হাঁটতেই নতুন হিসাব বুঝিয়ে দিই।','These days I walk clients through the figures on a lap of the lake.'],
    ['কোন বাসায় যাবেন? গেটে নামটা লিখে যান।','Which flat are you visiting? Sign in at the gate.','শেষ চক্করে দেখি বিড়ালটা পাহারার চেয়ারে ঘুমাচ্ছে।','On my last round I found the cat asleep in my guard chair.'],
    ['জানালার পাশের টেবিলটা বুক করেছি।','I booked the table by the window.','মেনু দেখে সবাই আলাদা খাবার নিল, ভাগ করে খাবে বলে।','Everyone ordered a different dish so we could share.']
  ],
  mirpur:[
    ['নেটে একটু বল করবেন? ব্যাটটা নতুন।','Bowl me a few in the nets? This bat’s new.','আজ সীমানার দড়ি থেকে এক পা ভেতরে দাঁড়িয়ে অনুশীলন করছি।','Today I’m practising a pace inside the boundary rope.'],
    ['কারখানার বাসের জন্য দাঁড়িয়েছি।','Just waiting for the factory bus.','প্রথমে কলারের সেলাই শিখেছি। এখন কাফও পারি।','I started out stitching collars. Now I do cuffs too.'],
    ['বাইকটা একটু পাশে আনেন, চেইনটা দেখি।','Wheel the bike over and I’ll check the chain.','চেইন ঠিক করে চাকাটা ঘুরিয়ে আবার শব্দ শুনি।','After adjusting the chain I spin the wheel and listen again.']
  ],
  du:[
    ['টিএসসিতে চা খাবেন? ক্লাস এখনও শুরু হয়নি।','Tea at TSC? Class hasn’t started yet.','চায়ের কাপের নিচে রুটিনটা রেখে ভুলেই গেছি।','I left my class timetable under the tea glass.'],
    ['আস্তে বলবেন? শালিকটা আবার এসেছে।','A little quieter, please. The myna’s back.','খাতায় ঠোঁটের পাশের দাগটা এঁকে রেখেছি, চিনতে সুবিধা হয়।','I sketched the mark by its beak so I’ll recognise it next time.'],
    ['মিছিলের পোস্টারগুলো শুকাতে দিয়েছি।','I’ve laid the posters out to dry before the march.','বড় অক্ষরে লিখছি, যেন রাস্তার ওপার থেকেও পড়া যায়।','I’m lettering them big enough to read from across the road.'],
    ['আলপনাটা এখনও ভেজা, একটু ঘুরে আসুন।','The alpona’s still wet. Mind going round it?','বৃষ্টিতে রং উঠে গেলে আবার পাপড়িগুলো আঁকব।','If the rain washes off the paint, I’ll draw the petals again.']
  ],
  sadar:[
    ['ওপারে যাবেন? নৌকা ওই যে বাঁধা।','Crossing the river? My boat’s tied up just there.','স্রোত বাড়লে একটু উজান ধরে বৈঠা টানি।','When the current picks up, I row a little upstream.'],
    ['টিকিট হাতে, এখন শুধু লঞ্চটা খুঁজে পাই!','Got my ticket. Now to find the launch!','রাতের যাত্রার জন্য জানালার পাশে জায়গা চেয়েছি।','I asked for a window berth for the night crossing.'],
    ['মাছের ঝুড়িটা ছায়ায় রাখি, তারপর বলুন।','Let me get this fish basket into the shade first.','বড় মাছের নিচেও বরফ দিই, ওপরেও দিই।','I pack the big fish between two layers of ice.']
  ],
  kawran:[
    ['দর ডাকবে এখনই। কোন ঝুড়িটা নেবেন?','Bidding’s about to start. Which basket are you after?','প্রথম লটের দর খাতায় লিখি, পরের চালানের সঙ্গে মিলিয়ে দেখি।','I note the first bid and compare it with the next truckload.'],
    ['ট্রাকটা খালি হলেই এক কাপ চা খাব।','I’ll get some tea once the truck’s empty.','ফেরার পথে খালি খাঁচাগুলো চাষির কাছে দিয়ে যাই।','On the way back I drop the empty crates off at the farm.'],
    ['এই ঝুড়িটা নামিয়ে নিই, তারপর কথা বলি।','Give me a second to put this basket down.','পাকা আমগুলো ওপরে রাখি, নিচে রাখলে চেপে যায়।','I put the ripe mangoes on top so they won’t bruise.']
  ]
}

export function localTrade(id,area){
  const rows=streetTrades[area]
  if(!rows||id>=rows.length*2)return
  const index=id%rows.length
  const [,,job,shift,...work]=rows[index]
  const [bn,en,...followUp]=introductions[area][index]
  return {job,shift,work,hello:[bn,en],followUp,area}
}

// These stories can be told by any resident or Alap caller. They report
// what neighbours are doing, independently of the speaker's occupation.
const localTopics={
  market:[
    ['দরদাম','Bargains','নিউ মার্কেটে দুই বোন আলাদা দোকানে দর করে। শেষে দুজনই সস্তা দোকানটায় ফেরে।','Two sisters at New Market bargain at different stalls. Then both head back to the cheaper one.'],
    ['সেলাই','Alterations','দোতলার দর্জি নাকি বেঁচে যাওয়া কাপড় দিয়ে পুতুলের জামা বানান।','The tailor upstairs makes dolls’ dresses out of leftover cloth.'],
    ['বই','Textbooks','নীলক্ষেতের এক বইওয়ালা পাতার ভেতর পাওয়া ছবি আলাদা করে রাখেন। মালিক খুঁজতে এলে ফেরত দেন।','A Nilkhet bookseller saves the photos he finds between pages in case their owners come back.']
  ],
  airport:[
    ['দেশে ফেরা','Homecoming','চার বছর পর বড় ভাই ফিরছে বলে ছোটটা নাকি ভোর থেকে গেটে দাঁড়িয়ে।','A boy’s been at the gate since dawn. His brother’s coming home after four years away.'],
    ['আগমন','Arrivals','আগমন গেটে এক পরিবার সবাই হলুদ পরেছে। ভিড়েও চিনতে ভুল হবে না।','A whole family turned up at arrivals in yellow. Nobody’s losing them in this crowd.'],
    ['গাড়ি','Pickup lane','এক চালকের বোর্ডে একই নাম দেখে তিনজন হাত তুলেছেন। এখন তিনি ফ্লাইট নম্বরও লেখেন।','Three people waved at one driver’s sign. Now he puts the flight number on it too.']
  ],
  du:[
    ['টিএসসি','TSC tea','টিএসসিতে আড্ডা এত জমেছিল যে দোকানি চা গরম করে দিলেন দুবার।','The debate at TSC ran so long the tea seller warmed up the tea twice.'],
    ['গবেষণা','Field notes','কার্জন হলের এক গবেষক শালিক গুনতে গিয়ে দেখেন একই পাখি বারবার ফিরছে।','A researcher counting mynas at Curzon Hall caught one bird making repeat appearances.'],
    ['চারুকলা','Street art','চারুকলার ছেলেমেয়েরা বটতলা পর্যন্ত আলপনা এঁকেছে। পথচারীরা পাপড়ি বাঁচিয়ে হাঁটছে।','Art students painted flowers all the way to the banyan. People are stepping between the petals.']
  ],
  sadar:[
    ['নৌকা','River crossing','সদরঘাটের এক মাঝি নৌকার নাম রেখেছেন মেয়ের নামে। মেয়েই নামটা লিখে দিয়েছে।','A Sadarghat boatman named his boat after his daughter. She painted the name herself.'],
    ['লঞ্চ','Last launch','শেষ লঞ্চের বাঁশি বাজলেই চাওয়ালা নাকি কাপ গুনতে শুরু করেন।','The tea seller starts counting glasses when the last launch blows its whistle.'],
    ['মাছ','Ice boxes','মাছের আড়তে আজ বরফের ভ্যান আগে এসেছে। মাছের গাড়ি এখনও পথে।','The ice van beat the fish truck to the river market today. The fish are still on the road.']
  ],
  kawran:[
    ['নিলাম','Dawn auction','কারওয়ান বাজারে আজ প্রথম ঝুড়ি আমের দর ডেকেছে এক নতুন দোকানি। পুরোনোরা চুপ!','A new shopkeeper opened the bidding on the first basket of mangoes at Kawran Bazar. The regulars went quiet.'],
    ['ট্রাক','Night delivery','রাতের ট্রাকচালকেরা চায়ের দোকানে খালি খাঁচা রেখে বসার জায়গা বানিয়েছেন।','The night drivers turned empty crates into seats outside the tea stall.'],
    ['ঝুড়ি','Unloading','কুলিরা কাঁচা আমের ঝুড়িতে সবুজ দড়ি বাঁধেন। অন্ধকারেও হাত দিয়ে চিনতে পারেন।','The porters tie green rope round baskets of unripe mangoes. They recognise the knots in the dark.']
  ]
}

const streets={
  old:[
    ['চকের ইফতারের ভিড় দেখছেন? একজন লাইনে দাঁড়ায়, আরেকজন বাসায় খবর দেয়!','Seen the iftar queues at Chawk? One person gets in line, another updates the family!'],
    ['শাঁখারীবাজারে বাসার ঠিকানা লাগে না। কার ছেলে জিজ্ঞেস করলেই হয়।','In Shankhari Bazar you ask whose kid they are. Nobody needs a house number.'],
    ['ছাদে ঘুড়ি কাটছে, গলিতে সবাই দৌড়। সাবধানে যাইয়েন।','A kite just broke loose. Half the lane’s chasing it. Mind your step.']
  ],
  mirpur:[
    ['আজকাল মিরপুরে সবাই সিলেক্টর। চায়ের দোকানে একেকটা দল বানায়।','Every tea stall in Mirpur’s picked its own national team.'],
    ['দশ নম্বরে দেখা করতে বলছে। রাস্তাটার কোন পাশে সেটা বলে নাই।','Said to meet at Mirpur Ten. Forgot to say which side.'],
    ['বেনারসি পল্লিতে শাড়ি দেখতে গেছিলাম। রং দেখে বাছতেই রাত!','I went to Benarasi Palli for a sari. Took all day just to pick a colour.']
  ],
  gulshan:[
    ['দুই নম্বরে এক কাপ কফির দাম শুনে আমার ঘুম এমনিই গেছে!','Heard the price of coffee at Gulshan Two. Woke me right up!'],
    ['লেকের ধারে হাঁটতে আসছে গাড়ি নিয়ে। এখন পার্কিং খুঁজতেছে।','They drove here to walk by the lake. Still looking for parking.'],
    ['অফিসে সবাই তাড়াতাড়ি আসে। লিফটের লাইনেই দেরি হয়।','Everyone gets to the office early. The lift queue makes them late.']
  ],
  central:[
    ['ফার্মগেটে বাসে উঠলাম। পাশ দিয়ে যে হেঁটে গেল, সে আগে পৌঁছাইছে।','Caught a bus at Farmgate. The fellow walking alongside got there first.'],
    ['টিএসসিতে আড্ডা দিলে সময় যায় উড়ে। বাসায় গিয়ে কী বলব?','Time flies over tea at TSC. What am I telling them back home?'],
    ['কারওয়ান বাজারে ভোরে যান। ঢাকার অর্ধেক তখন ঘুমে, বাকি অর্ধেক বাজারে।','Visit Kawran Bazar at dawn. Half the city’s asleep and the other half’s shopping.']
  ]
}
// All twelve lines map verbatim to the eleven street voice reels. Topic
// labels and the English subtitle are UI, never substituted speech.
const districtTopics={
  old:[['চকবাজার','Chawk queues'],['শাঁখারীবাজার','Old lanes'],['ঘুড়ি','Rooftop kites']],
  mirpur:[['ক্রিকেট','Cricket'],['দশ নম্বর','Mirpur 10'],['বেনারসি পল্লি','Sari shopping']],
  gulshan:[['কফি','Cafés'],['লেক','The lake'],['অফিস','Rush hour']],
  central:[['ফার্মগেট','Farmgate buses'],['টিএসসি','TSC tea'],['কারওয়ান বাজার','Kawran Bazar']]
}
export function topicsAt(area){
  if(districtTopics[area])return districtTopics[area].map(([bn,name],i)=>({bn,name,line:streets[area][i]}))
  return localTopics[area]?.map(([bn,name,...line])=>({bn,name,line}))
}
