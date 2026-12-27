// What one hears in passing at Curzon Hall, Doyel Chattar and the Shaheed
// Minar. Everybody is invented. No line speaks for a party, a teacher or an
// office. Nobody has recorded these, so only the caption is shown.
//
// A talk is a list of [who, Bangla, English]. `f` is a woman, `m` a man, or
// the name of somebody from campus-south-day.js.
const talk=(id,...lines)=>({id,lines:lines.map(([who,bn,en],i)=>({id:'south-'+id+'-'+(i+1),by:who,female:who[0]==='f'||who==='buyer',
  who:{clay:'মাটির জিনিসের দোকানদার',plants:'নার্সারির মামা',buyer:'ক্রেতা',guard:'প্রহরী'}[who]||(who[0]==='f'?'ছাত্রী':'ছাত্র'),
  name:{clay:'Potter',plants:'Nurseryman',buyer:'Customer',guard:'Guard'}[who]||'Student',bn,en}))})

export const talks={
  // On the steps and the kerb of the Shaheed Minar.
  steps:[
    talk('steps1',['m','ক্লাস শেষ, আর একটু বসি?','Class is over. Shall we sit a little longer?'],['f','বসি। এখানে বসলে মাথাটা ঠান্ডা হয়।','Let’s. My head gets quiet here.']),
    talk('steps2',['f','আব্বু প্রথমবার ঢাকায় এসে আমাকে এখানেই এনেছিল।','The first time my father came to Dhaka with me, he brought me here.'],['m','আমার তো স্কুলের বইয়ের ছবি থেকেই চেনা।','I knew it from the picture in my school book.']),
    talk('steps3',['f','সিঁড়িটা এত চওড়া, পুরো ব্যাচ বসে গেলেও জায়গা থাকবে।','These steps are so wide, our whole batch would fit.'],['m','তাহলে একদিন সবাইকে বলি, একসাথে আসি।','Then let’s ask everybody and come together one day.'])
  ],
  // Those who sit in a circle there keep it quiet too. No jokes at this place.
  ground:[
    talk('ground1',['f','এই আলপনাটা প্রতি বছর নতুন করে আঁকে, জানিস?','They paint this alpana anew every year, did you know?'],['m','জানি। গতবার আমিও রঙের বালতি টেনেছি।','I know. Last year I carried the paint buckets.']),
    talk('ground2',['m','ছোট ভাইকে এবার নিয়ে আসব ভাবছি।','I’m thinking of bringing my little brother this time.'],['f','আনিস। বইয়ে পড়া আর সামনে এসে দেখা এক না।','Do. Reading about it isn’t the same as standing here.'])
  ],
  kerb:[
    talk('kerb1',['m','মাঝখানেরটা যে মাথা নোয়ানো, খেয়াল করেছ?','Have you noticed how the middle one bows its head?'],['f','মা আর তার সন্তানেরা। ছোটবেলায় এভাবেই শুনেছি।','A mother and her children. That’s how I was told as a child.']),
    talk('kerb2',['f','রাতে আলো জ্বললে জায়গাটা একদম অন্যরকম লাগে।','When the lights come on, this place feels different.'],['m','হ্যাঁ, তখন একেবারে চুপচাপ হয়ে যায়।','Yes, it goes completely quiet then.'])
  ],
  circle:[
    talk('circle1',['m','মাইক্রো ল্যাবের রিপোর্ট আমার এখনো অর্ধেক।','My micro lab report is still half done.'],['f','আমারটা দেখে নিও, কিন্তু হুবহু লিখো না।','Look at mine, but don’t copy it word for word.'],['m','হুবহু লিখলেও স্যার বুঝবেন না।','Sir wouldn’t notice if I did.'],['f','গতবার বুঝেছিলেন।','He noticed last time.']),
    talk('circle2',['f','ক্লাসের ফাঁকে এই ঘাসে বসার মতো শান্তি আর নাই।','Nothing beats sitting on this grass between two classes.'],['m','আর পাঁচ মিনিট পর তুমিই বলবা পিঁপড়া কামড়ায়।','In five minutes you’ll say the ants are biting.']),
    talk('circle3',['m','চা খেতে কোথায় যাবি?','Where shall we go for tea?'],['f','চল কার্জনের পেছনে। শিঙাড়া থাকলে শিঙাড়াও।','Behind Curzon. And a singara, if there are any left.'])
  ],
  bench:[
    talk('bench1',['m','এই বিল্ডিংয়ে ক্লাস করতে করতে আর তাকিয়েই দেখি না।','I’ve had so many classes in this building that I don’t even look at it.'],['f','আজকে দেখ। একশো বছরের বেশি পুরোনো।','Look today. It’s more than a hundred years old.']),
    talk('bench2',['f','বাস কয়টায়?','What time is the bus?'],['m','পরেরটা আসতে আরো বিশ মিনিট। বসো।','Twenty more minutes until the next one. Sit.'])
  ],
  gowns:[
    talk('gowns1',['f','টুপিটা সোজা করো, ছবি নষ্ট হবে!','Straighten your cap, you’ll spoil the picture!'],['m','চার বছর পর একদিনের জন্য, একটু বাঁকা থাকুক।','Four years for one day. Let it be crooked.']),
    talk('gowns2',['m','আম্মুকে ভিডিও কল দাও, দেখুক।','Video call Ammu, let her see.'],['f','আম্মু কান্না শুরু করলে আমিও শেষ।','If Ammu starts crying, I’m finished too.'])
  ],
  bargain:[
    talk('bargain1',['buyer','এই ঘোড়াটা কত?','How much is this horse?'],['clay','দেড়শো টাকা, আপা। হাতে রং করা।','A hundred and fifty, Apa. Painted by hand.'],['buyer','একশো রাখেন, দুইটা নিব।','Make it a hundred and I’ll take two.'],['clay','দুইটা আড়াইশো দেন। ভাঙলে বদলায়ে দিব।','Two for two fifty. If one breaks I’ll change it.']),
    talk('bargain2',['buyer','এই পাতিলে গাছ লাগানো যাবে?','Can I put a plant in this pot?'],['clay','যাবে, নিচে একটা ফুটা করে দিচ্ছি।','You can. I’ll make a hole in the bottom.']),
    talk('bargain3',['buyer','রং উঠবে না তো?','The colour won’t come off, will it?'],['clay','পানিতে না ভিজালে দশ বছর থাকবে।','Keep it dry and it lasts ten years.'])
  ],
  lamps:[
    talk('lamps1',['f','হলের রুমে এই লাল ল্যাম্পটা কেমন লাগবে?','How would this red lamp look in my hall room?'],['m','রুমমেট বলবে রেস্টুরেন্ট বানায়ে ফেলছ।','Your roommate will say you’ve opened a restaurant.'])
  ],
  green:[
    talk('green1',['f','বারান্দায় রোদ কম আসে, কোনটা বাঁচবে?','My balcony gets little sun. Which one will survive?'],['plants','মানিপ্ল্যান্ট নেন, আপা। সপ্তাহে দুইদিন পানি দিলেই হবে।','Take a money plant, Apa. Water it twice a week.']),
    talk('green2',['f','আগেরটা তো মরে গেছে, মামা।','The last one died, Mama.'],['plants','পানি বেশি দিছেন। গাছ মরে আদরে।','You watered it too much. Plants die of love.'])
  ]
}
// Said to the player.
const say=(id,who,bn,en)=>talk(id,[who,bn,en]).lines[0]
export const vendors={
  clay:{sold:[say('clay-sold1','clay','কাগজে মুড়ে দিলাম, সাবধানে নিয়েন।','I’ve wrapped it in paper. Carry it carefully.'),say('clay-sold2','clay','আবার আইসেন, সামনের সপ্তাহে নতুন মাল আসবে।','Come again. New things arrive next week.')],
    again:say('clay-again','clay','আজকে তো নিলেন। কাল আসেন, অন্যটা দেখাব।','You bought one today. Come tomorrow, I’ll show you another.'),poor:say('clay-poor','clay','সমস্যা নাই, পরে নিয়েন।','No problem, take it another time.')},
  plants:{sold:[say('plants-sold1','plants','দুইদিন ছায়ায় রাখবেন, তারপর রোদে।','Two days in the shade, then in the sun.'),say('plants-sold2','plants','মাটি শুকালে তবেই পানি।','Water it only when the soil is dry.')],
    again:say('plants-again','plants','আগে আজকেরটা বাঁচান, তারপর আরেকটা।','Keep today’s alive first, then another one.'),poor:say('plants-poor','plants','টাকা লাগবে না এখন, দেখে যান।','No need to pay, just have a look.')}
}
// The rule on the board, for whoever sits down on the altar.
export const guard=say('guard1','guard','মূল বেদিতে উঠলে জুতাটা খুলে উঠবেন।','Please take off your shoes before you step up to the altar.')

// Clay things take turns, one kind a day.
export const wares=[
  {id:'clay-horse',bn:'মাটির ঘোড়া',en:'Clay horse',price:120},{id:'clay-elephant',bn:'মাটির হাতি',en:'Clay elephant',price:140},{id:'clay-bank',bn:'মাটির ব্যাংক',en:'Clay bank',price:100},
  {id:'clay-doll',bn:'টেপা পুতুল',en:'Pinched clay doll',price:80},{id:'clay-vase',bn:'মাটির ফুলদানি',en:'Clay vase',price:150},{id:'clay-plaque',bn:'টেরাকোটার ফলক',en:'Terracotta plaque',price:180}
]
export const seedling={id:'south-plant',bn:'মানিপ্ল্যান্ট',en:'Money plant',price:60,good:'moneyplant'}
export const allTalks=()=>[...Object.values(talks).flat().flatMap(t=>t.lines),...Object.values(vendors).flatMap(v=>[...v.sold,v.again,v.poor]),guard]
