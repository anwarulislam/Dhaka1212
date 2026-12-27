// What one hears in passing at Kala Bhaban, the Central Library, Charukala and
// Hakim Chattar, and what is written on the boards there. Everybody and
// everything is invented: no line speaks for a party, a teacher or an office,
// and no notice was ever put up. The ids are fixed, so a recording can take the
// name of its line. Nobody has recorded these, so only the caption is shown.
//
// A talk is a list of [who, Bangla, English]. `f` is a woman, `m` a man, or
// the name of somebody from campus-west-day.js. `when` says at which hours it
// makes sense.
const bnNames={teacher:'শিক্ষক',counter:'ব্যাগ কাউন্টারের মামা',tea:'চায়ের মামা',books:'বইয়ের মামা',printer:'ছাপাখানার ছাত্র',guitar:'গিটারওয়ালা ছাত্র'}
const names={teacher:'Teacher',counter:'Bag counter',tea:'Tea seller',books:'Bookseller',printer:'Printmaker',guitar:'Student with guitar'}
export const line=(id,who,bn,en)=>({id:'west-'+id,by:who,female:who[0]==='f',who:bnNames[who]||(who[0]==='f'?'ছাত্রী':'ছাত্র'),name:names[who]||'Student',bn,en})
const talk=(id,...lines)=>({id,lines:lines.map(([who,bn,en],i)=>line(id+'-'+(i+1),who,bn,en))})
const only=(when,t)=>({...t,when})
const open=c=>!c.ramadan||c.minute>=(c.sunset||1080)

export const talks={
  // The lesson that is on the black board as well.
  lesson:[
    talk('lesson1',['teacher','বাংলায় সাধারণত আগে কর্তা, তারপর কর্ম, শেষে ক্রিয়া।','In Bangla the subject usually comes first, then the object, and the verb last.'],['teacher','‘আমি বই পড়ি’। এবার জায়গা বদলে বলো, ‘বই পড়ি আমি’। মানে এক, কিন্তু জোরটা কোথায় গেল?','“I books read.” Now switch it: “Books read I.” Same meaning, but where did the stress go?'],['f','আমির ওপর।','On the I.']),
    talk('lesson2',['teacher','‘ও আমার বন্ধু’। এই বাক্যে ক্রিয়াটা কোথায়?','“She my friend.” Where is the verb in this sentence?'],['m','ক্রিয়া তো নাই!','There is no verb!'],['teacher','ঠিক। বর্তমানে আমরা ওটা না বলেই বুঝি। অতীতে নিলেই ফিরে আসে, ‘ও আমার বন্ধু ছিল’।','Right. In the present we understand it unsaid. Put it in the past and it comes back: “She was my friend.”']),
    talk('lesson3',['teacher','পেছনের বেঞ্চ, শোনা যাচ্ছে?','Back bench, can you hear me?'],['m','জি, শোনা যাচ্ছে।','Yes, we can.'],['teacher','তাহলে একটা উদাহরণ দাও। নিজের কথা থেকে, বই থেকে না।','Then give me an example. From your own talk, not from the book.'])
  ],
  notice:[
    talk('notice1',['f','রুটিনটা আবার বদলাইছে!','They changed the timetable again!'],['m','কোনটা? দাঁড়া, ছবি তুলে গ্রুপে দিই।','Which one? Wait, I’ll take a picture for the group.']),
    talk('notice2',['m','টিউশনির বিজ্ঞাপনটা দেখছিস? মোহাম্মদপুর, সপ্তাহে তিন দিন।','Did you see the tutoring ad? Mohammadpur, three days a week.'],['f','যাইতে-আইতেই তো দুই ঘণ্টা।','You’d lose two hours just getting there and back.']),
    talk('notice3',['f','নীল ছাতাটা কে হারাইছে, এক মাস ধরে নোটিশ ঝুলতেছে।','Whoever lost that blue umbrella, the notice has been hanging for a month.'],['m','ছাতা এতদিনে অন্য কারো হয়ে গেছে।','That umbrella belongs to somebody else by now.'])
  ],
  bottola:[
    talk('bottola1',['f','এই গাছটা কিন্তু প্রথমটা না। একাত্তরে পাকিস্তানি সেনারা আগেরটা উপড়ে ফেলছিল।','This isn’t the first tree, you know. In seventy-one the Pakistani army tore out the old one.'],['m','তাহলে এটা পরে লাগানো?','So this one was planted later?'],['f','হ্যাঁ, বাহাত্তরের ফেব্রুয়ারিতে।','Yes, in February of seventy-two.']),
    talk('bottola2',['m','ক্লাস ছিল এগারোটায়, স্যার আসেন নাই।','Class was at eleven, but Sir didn’t come.'],['f','তাই তো সবাই এখানে।','That’s why everybody is here.'],['m','বটতলা মানেই ছুটির ঘণ্টা।','Bottola means the holiday bell has rung.']),
    talk('bottola3',['f','গরম যতই হোক, এই গাছের নিচে বাতাস থাকে।','However hot it gets, there’s a breeze under this tree.'],['m','বাতাস থাকে, আর থাকে তোর গল্প।','There’s a breeze, and there are your stories.']),
    talk('bottola4',['m','নাটকের রিহার্সালে আসবি আজ?','Coming to the play rehearsal today?'],['f','আসব, কিন্তু গাছের পার্ট আর করব না।','I’ll come, but I’m not playing a tree again.'])
  ],
  corridor:[
    talk('corridor1',['m','অ্যাসাইনমেন্ট জমা দেওয়ার শেষ দিন কবে?','When is the assignment due?'],['f','গতকাল ছিল।','It was yesterday.'],['m','মজা করিস না।','Don’t joke.']),
    talk('corridor2',['f','তিন তলার ওই রুমে ফ্যান একটাও ঘোরে না।','Not one fan turns in that room on the third floor.'],['m','জানালার পাশের সিট ধর। আমি তাই করি।','Take a seat by the window. That’s what I do.']),
    talk('corridor3',['m','দুপুরে কোথায় খাবি?','Where will you have lunch?'],['f','মধুর ওখানে ভিড়। চল হাকিমে খিচুড়ি খাই।','Modhu’s is packed. Let’s have khichuri at Hakim.'])
  ],
  counter:[
    talk('counter1',['counter','ব্যাগ এখানে। মোবাইল আর মানিব্যাগ সাথে রাখেন।','Bag stays here. Keep your phone and wallet with you.'],['m','ল্যাপটপটা নিয়ে যেতে পারব?','Can I take my laptop in?'],['counter','পারবেন, খালি ব্যাগটা না।','You can. Just not the bag.']),
    talk('counter2',['m','মামা, টোকেনটা হারায়ে ফেলছি।','Mama, I’ve lost my token.'],['counter','ব্যাগের ভিতরে কী আছে বলেন, মিললে দিয়া দিমু।','Tell me what’s in the bag. If it matches, you get it.'],['m','দুইটা খাতা, একটা ছাতা আর… আধা প্যাকেট বিস্কুট।','Two notebooks, an umbrella and… half a packet of biscuits.'])
  ],
  line:[
    talk('line1',['f','কয়টা থেকে দাঁড়ায়ে আছ?','How long have you been standing here?'],['m','সাতটার আগে আসছি। তবু সামনে তিনটা ব্যাগ।','I came before seven. Still three bags ahead of me.'],['f','ব্যাগেরও লাইন হয়!','Even bags stand in line!']),
    talk('line2',['m','সিট না পেলে আজকে পড়াই হবে না।','If I don’t get a seat, I won’t study at all today.'],['f','জানালার পাশেরটা কিন্তু আমার।','The one by the window is mine, though.']),
    only(c=>c.minute<480,talk('line3',['f','আর কয় মিনিট?','How many more minutes?'],['m','আটটা বাজলেই খুলবে।','They open at eight.'],['f','আটটা বাজতে বাজতে আমার আর পড়ার ইচ্ছা থাকবে না।','By eight I won’t feel like studying any more.']))
  ],
  steps:[
    talk('steps1',['f','তোর পাশে যে বসছিল, পুরা সময় ঘুমাইছে।','The one next to you slept the whole time.'],['m','ফ্যানের নিচের সিট, ঘুম তো আসবেই।','A seat under the fan. Of course he slept.']),
    talk('steps2',['m','দশ মিনিটের ব্রেক বলছিলা।','You said a ten-minute break.'],['f','বলছিলাম। চল্লিশ মিনিট আগে।','I did. Forty minutes ago.']),
    talk('steps3',['f','বইটা পাইছ?','Did you find the book?'],['m','ক্যাটালগে আছে, তাকে নাই।','It’s in the catalogue, but not on the shelf.'],['f','তার মানে কেউ অন্য তাকে লুকায়ে রাখছে।','Then somebody has hidden it on another shelf.'])
  ],
  night:[
    talk('night1',['m','কয় চ্যাপ্টার বাকি?','How many chapters left?'],['f','চারটা। আর চা দুই কাপ।','Four. And two cups of tea.'],['m','তাহলে সকাল হয়ে যাবে।','Then it’ll be morning.']),
    talk('night2',['f','এই প্রশ্নটা আসবেই, লিখে রাখ।','This question will come up. Write it down.'],['m','গতবারও তুই এই কথা বলছিলি।','You said that last time too.'],['f','গতবার আসে নাই, তাই এবার আসবে।','It didn’t come last time, so this time it will.']),
    talk('night3',['m','রুমে গেলে ঘুমায়ে পড়ব, এখানেই ভালো।','I’d fall asleep in my room. It’s better here.'],['f','মশা কিন্তু তোকে জাগায়েই রাখবে।','The mosquitoes will keep you awake, at least.'])
  ],
  rain:[
    talk('rain1',['m','ছাতা আনছিস?','Did you bring an umbrella?'],['f','আনছি। রুমে রাখা আছে।','I did. It’s in my room.']),
    talk('rain2',['f','থামবে মনে হয়?','Do you think it will stop?'],['m','যখন ক্লাস শুরু হবে, ঠিক তখন।','Exactly when class begins.']),
    talk('rain3',['m','দৌড় দিব?','Shall we run for it?'],['f','খাতা ভিজলে তুই লিখে দিবি?','Will you rewrite my notes if they get wet?'],['m','…আর পাঁচ মিনিট দাঁড়াই।','…Let’s wait five more minutes.'])
  ],
  // ---- Charukala
  draw:[
    talk('draw1',['f','পানিটা আঁকিস না, পানির ওপর আলোটা আঁক।','Don’t draw the water. Draw the light on it.'],['m','আলো তো প্রতি মিনিটে সরে যায়।','The light moves every minute.'],['f','তাহলে তাড়াতাড়ি কর।','Then be quick.']),
    talk('draw2',['m','আজ বিশটা স্কেচ জমা দিতে হবে।','I have to hand in twenty sketches today.'],['f','কয়টা হলো?','How many so far?'],['m','এটা ধরলে চারটা।','Four, if you count this one.']),
    talk('draw3',['f','রবার দে তো।','Give me the eraser.'],['m','মুছবি কেন? ভুল দাগটাই তো ভালো হইছে।','Why rub it out? The wrong line is the best one.'])
  ],
  press:[
    talk('press1',['f','কালি বেশি হয়ে গেছে, সূক্ষ্ম দাগগুলো ভরে যাচ্ছে।','Too much ink. The fine lines are filling up.'],['printer','ন্যাকড়া দিয়ে একবার মুছে আবার রোল কর।','Wipe it once with the rag and roll again.']),
    talk('press2',['printer','কাগজটা আগে একটু ভেজাতে হয়, নইলে রং ধরে না।','You have to damp the paper first, or it won’t take the ink.'],['f','ভেজা কতটা?','How damp?'],['printer','ভেজা কাপড়ের মতো না, সকালের ঘাসের মতো।','Not like wet cloth. Like grass in the morning.']),
    talk('press3',['f','উল্টা ছাপা আসছে! লেখাটা তো আয়নার মতো খোদাই করার কথা।','It printed backwards! The letters should have been cut like in a mirror.'],['printer','প্রথমবার সবাই এটা করে।','Everybody does that the first time.'])
  ],
  clay:[
    talk('clay1',['f','মাঝখানে না বসালে পুরাটা দুলতে থাকে।','If it isn’t in the middle, the whole thing wobbles.']),
    talk('clay2',['f','এটা কলসি হওয়ার কথা ছিল। এখন বাটি।','This was going to be a pitcher. Now it’s a bowl.']),
    talk('clay3',['f','শুকাতে দুই দিন, তারপর ভাটা। এর আগে হাত দিলেই শেষ।','Two days to dry, then the kiln. Touch it before that and it’s over.'])
  ],
  masks:[
    talk('masks1',['f','চোখটা আরেকটু বড় কর, দূর থেকে দেখা যাবে না।','Make the eye bigger, nobody will see it from afar.'],['m','আর বড় করলে প্যাঁচা না, ভূত হবে।','Any bigger and it’s a ghost, not an owl.']),
    talk('masks2',['m','লাল রং শেষ!','We’re out of red!'],['f','পাশের টেবিলে দেখ। না থাকলে কমলা দে, উৎসব তো।','Try the other table. If not, use orange. It’s a festival.']),
    talk('masks3',['f','রাতে কয়টা পর্যন্ত থাকবি?','How late are you staying tonight?'],['m','পাখিটার ডানা শেষ না হওয়া পর্যন্ত।','Until the wings of that bird are done.']),
    talk('masks4',['m','আঠা না শুকালে রং করিস না।','Don’t paint until the glue is dry.'],['f','আর কয়দিন বাকি, জানিস? শুকানোর সময় নাই!','Do you know how few days are left? There’s no time to dry!'])
  ],
  garden:[
    talk('garden1',['m','এই বিল্ডিংয়ের ভিতর দিয়ে বাগান দেখা যায়, খেয়াল করছ?','Have you noticed that one sees the garden right through this building?'],['f','দেয়াল কম, তাই গরমও কম।','Fewer walls, less heat.']),
    talk('garden2',['f','আমার ছবিটা গ্যালারিতে উঠছে।','My picture is up in the gallery.'],['m','কোন দিকে?','Which side?'],['f','দরজা দিয়ে ঢুকেই বামে। উল্টা ঝুলাইছে।','Left of the door. They hung it upside down.']),
    talk('garden3',['m','সিরামিকের ক্লাসে যাবি না?','Aren’t you going to the ceramics class?'],['f','যাব। আগে বাগানে দশ মিনিট।','I am. Ten minutes in the garden first.'])
  ],
  // ---- Hakim Chattar
  tea:[
    talk('tea1',['m','মামা, দুইটা লেবু চা। একটায় চিনি কম।','Mama, two lemon teas. Less sugar in one.'],['tea','কম মানে কত কম? সবাই খালি কম কয়।','How much less? Everybody just says less.'],['m','অর্ধেক।','Half.']),
    talk('tea2',['m','মামা, আজকেরটা লিখে রাখেন।','Mama, put today’s on my account.'],['tea','গত সপ্তাহেরটাও লেখা আছে, বাবা।','Last week’s is on it too, son.']),
    talk('tea3',['f','শিঙাড়া গরম আছে?','Are the shingaras hot?'],['tea','এই মাত্র নামাইছি। হাত পুড়লে আমার দোষ নাই।','Just out of the pan. Don’t blame me if you burn your hand.'])
  ],
  table:[
    talk('table1',['f','তুই নাকি সিনেমা বানাবি?','I hear you’re making a film?'],['m','বানাব। ক্যামেরা, টাকা আর গল্প ছাড়া সবই আছে।','I am. I have everything but a camera, money and a story.']),
    talk('table2',['m','একটা চা খেয়েই উঠব।','One tea and I’m off.'],['f','এটা তোর তিন নম্বর ‘একটা চা’।','This is your third “one tea”.'])
  ],
  books:[
    talk('books1',['f','মামা, এই উপন্যাসটার দ্বিতীয় খণ্ড আছে?','Mama, do you have part two of this novel?'],['books','প্রথম খণ্ড যে নিছে, দ্বিতীয়টাও সে-ই নিয়া গেছে।','Whoever took part one took part two as well.']),
    talk('books2',['m','এটার দাম কত?','How much is this?'],['books','আশি। ভিতরে একজনের নাম লেখা আছে, ওইটা ফ্রি।','Eighty. Somebody’s name is written inside. That’s free.']),
    talk('books3',['m','পাতাগুলো কেমন হলুদ হয়ে গেছে।','The pages have gone all yellow.'],['books','গন্ধটা নেন। নতুন বইয়ে এই গন্ধ পাইবেন না।','Smell it. You won’t get that from a new book.'])
  ],
  carrom:[
    talk('carrom1',['m','লালটা কিন্তু আমি ধরব।','The red one is mine.'],['m2','আগে তোর সাদা শেষ কর।','Finish your whites first.']),
    talk('carrom2',['m2','পাউডার বেশি দিছিস, সব গুটি উড়ে যাচ্ছে।','Too much powder. The pieces are flying.'],['m','হারলেই পাউডারের দোষ।','When you lose, it’s always the powder.']),
    talk('carrom3',['m','এটা লাস্ট বোর্ড।','This is the last board.'],['m2','এক ঘণ্টা আগেও লাস্ট বোর্ড ছিল।','It was the last board an hour ago, too.'])
  ],
  iftar:[
    only(c=>c.minute<(c.sunset||1080),talk('iftar1',['f','সবার প্লেটে খেজুর গেছে?','Has everybody got a date on the plate?'],['m','একটা কম। আমারটা ভাগ করে নিচ্ছি।','One short. I’ll share mine.'])),
    talk('iftar2',['m','বাড়ির বাইরে এটা আমার প্রথম রোজা।','It’s my first Ramadan away from home.'],['f','তাহলে বেগুনিটা তুমি নাও।','Then you take the beguni.'])
  ],
  adda:[
    talk('adda1',['m','আচ্ছা, ঢাকা শহরের সবচেয়ে ভালো জায়গা কোনটা?','So, what’s the best place in Dhaka?'],['f','যেখানে বসে এই প্রশ্নটা করছিস।','The one where you’re sitting and asking that.']),
    talk('adda2',['f','কাল মেট্রোতে একজন পুরা রাস্তা কবিতা শোনাইছে।','Yesterday somebody on the metro recited poems the whole way.'],['m','নিজের লেখা?','His own?'],['f','সেটাই তো সমস্যা ছিল।','That was the problem.']),
    talk('adda3',['m','বাড়ি যাব না এই ছুটিতে।','I’m not going home this holiday.'],['f','তোর মা জানে?','Does your mother know?'],['m','মা টিকিট কেটে ফেলছে।','Mother has already bought the ticket.']),
    talk('adda4',['f','চাকরির পরীক্ষা, নাকি মাস্টার্স?','Job exams, or a master’s?'],['m','আগে চা, তারপর ভবিষ্যৎ।','Tea first, then the future.']),
    only(open,talk('adda5',['m','কাপটা কার হাতে সবচেয়ে বেশি সময় ছিল? সে বিল দিবে।','Who held on to the cup longest? They pay.'],['f','আমার হাতে তো কাপই ছিল না!','I never even had a cup!']))
  ]
}
export const allTalks=()=>Object.values(talks).flat().flatMap(t=>t.lines)

// Said to the player. `sit` when they sit down with somebody, in turn.
export const greet={
  adda:[line('greet-adda1','f','আসেন, বসেন। জায়গা আছে।','Come, sit down. There’s room.'),line('greet-adda2','m','চা লাগবে? মামাকে বললেই দিবে।','Want tea? Just tell Mama.'),line('greet-adda3','f','আপনি কোন পক্ষে? না, আগে শোনেন।','Whose side are you on? No, listen first.')],
  bottola:[line('greet-bottola1','f','বসেন, এখানে সবার জায়গা হয়।','Sit down. Everybody fits here.'),line('greet-bottola2','m','ছায়া ভাগ করলে কমে না।','Shade doesn’t get less when you share it.')],
  class:[line('greet-class1','teacher','দেরি হলেও ক্লাসে আসছ, ভালো। বসো।','Late, but you came. Good. Sit down.'),line('greet-class2','teacher','নতুন মুখ দেখছি। প্রশ্ন থাকলে হাত তুলবে।','A new face, I see. Raise your hand if you have a question.')],
  guitar:[line('greet-guitar1','guitar','গলা থাকলে ধরেন, না থাকলে তালি দেন।','Sing if you have a voice. If not, clap.')]
}
// The glass the player buys at Hakim Chattar.
export const teaTalk={
  sold:[line('tea-sold1','tea','নেন মামা, লেবু চা। গরম, সাবধানে ধরেন।','Here, Mama, lemon tea. It’s hot, hold it carefully.'),line('tea-sold2','tea','আদা দিছি একটু। গলায় আরাম পাইবেন।','I put in a little ginger. Good for the throat.'),line('tea-sold3','tea','গ্লাসটা কিন্তু ফেরত দিয়া যাইয়েন।','Do bring the glass back.')],
  poor:line('tea-poor','tea','আজকে না হয় থাক, কাইলকা দিয়েন।','Never mind today. Pay me tomorrow.')
}
// At the shut grille of the library. `days` are the days until it opens, if
// that can be known.
const weekdays=[['রবিবার','Sunday'],['সোমবার','Monday'],['মঙ্গলবার','Tuesday'],['বুধবার','Wednesday'],['বৃহস্পতিবার','Thursday'],['শুক্রবার','Friday'],['শনিবার','Saturday']]
export const shut={
  closing:['লাইব্রেরি বন্ধ হচ্ছে। এবার বেরিয়ে আসুন।','The library is closing. Please come out now.'],
  why(clock,days){
    if(days===0)return ['লাইব্রেরি সকাল ৮টায় খুলবে।','The library opens at 8:00.']
    const [bn,en]=clock.eid?['ঈদের ছুটিতে লাইব্রেরি বন্ধ।','The library is closed for Eid.']:['লাইব্রেরি এখন বন্ধ।','The library is closed now.']
    if(!days)return [bn,en]
    const name=weekdays[(clock.ordinal+days+4)%7],[on,when]=days===1?['কাল','tomorrow']:days===2?['পরশু','the day after tomorrow']:[name[0],'on '+name[1]]
    return [bn+' খুলবে '+on+' সকাল ৮টায়।',en+' It opens '+when+' at 8:00.']
  }
}
export const allLines=()=>[...allTalks(),...Object.values(greet).flat(),...teaTalk.sold,teaTalk.poor]

// ---- written things --------------------------------------------------------
export const lessonBoard={title:'বাংলা বাক্যের গঠন',rows:['কর্তা  +  কর্ম  +  ক্রিয়া','আমি   বই   পড়ি','ও আমার বন্ধু  →  ক্রিয়া কোথায়?'],home:'বাড়ির কাজ: নিজের কথা থেকে দশটি বাক্য'}
export const plaque={title:'বটতলা',bn:'২ মার্চ ১৯৭১ এই বটতলায় ছাত্রদের সমাবেশে স্বাধীন বাংলাদেশের পতাকা প্রথম ওড়ে। সে বছর পাকিস্তানি বাহিনী পুরোনো বটগাছটি উপড়ে ফেলে। ১৪ ফেব্রুয়ারি ১৯৭২ মার্কিন সিনেটর এডওয়ার্ড কেনেডি নতুন চারা রোপণ করেন।',
  en:'Bottola, the foot of the banyan. At a rally of students here on 2 March 1971 the flag of independent Bangladesh was raised for the first time. That year the Pakistani army tore out the old tree. On 14 February 1972 the American senator Edward Kennedy planted a new one.'}
// Paper on the boards: title, words, colour of the sheet. All invented.
export const notices=[
  {id:'routine',bn:'ক্লাস রুটিনে পরিবর্তন',text:'সোমবারের ৯টার ক্লাস এখন থেকে বুধবার ১১টায়, একই কক্ষে।',en:'Timetable change. Monday’s nine o’clock class is now on Wednesday at eleven, same room.',ink:'#1c2b4a',paper:'#fbf8ee'},
  {id:'reading',bn:'পাঠচক্র',text:'প্রতি মঙ্গলবার বিকেল ৫টা, বটতলা। এ সপ্তাহে ছোটগল্প। যে কেউ আসতে পারেন।',en:'Reading circle. Every Tuesday at five in the afternoon, Bottola. Short stories this week. Anyone may come.',ink:'#4a2413',paper:'#f7e3a6'},
  {id:'umbrella',bn:'ছাতা হারিয়েছে',text:'নীল রঙের, বাঁকা হাতল। বাংলা বিভাগের করিডোরে রেখে গিয়েছিলাম। পেলে নিচতলার অফিসে দিন।',en:'Lost umbrella. Blue, curved handle, left in the corridor of the Bangla department. Please hand it in at the office on the ground floor.',ink:'#1d4f86',paper:'#ffffff'},
  {id:'tuition',bn:'টিউটর চাই',text:'অষ্টম শ্রেণি, বাংলা ও ইংরেজি। সপ্তাহে তিন দিন, মোহাম্মদপুর। দারোয়ানের কাছে নাম লিখে যান।',en:'Tutor wanted. Class eight, Bangla and English, three days a week, Mohammadpur. Leave your name with the doorkeeper.',ink:'#222222',paper:'#dff0d8'},
  {id:'play',bn:'নাটকের জন্য মুখ চাই',text:'অভিনয় না জানলেও চলবে। মহড়া শুরু রবিবার, টিএসসি।',en:'Faces wanted for a play. No experience needed. Rehearsals begin on Sunday at TSC.',ink:'#f6efe0',paper:'#8c2a2f'},
  {id:'bus',bn:'বাসের নতুন সময়',text:'বিকেলের শেষ বাস এখন ৫টা ৪০ মিনিটে ছাড়ে। দশ মিনিট আগে আসুন।',en:'New bus time. The last afternoon bus now leaves at 5:40. Come ten minutes early.',ink:'#0f3f33',paper:'#fbf8ee'},
  {id:'book',bn:'বই ফেরত দিন',text:'পরীক্ষার আগে ধার করা বই ফেরত দিন। অন্য কেউ অপেক্ষা করছে।',en:'Return your books. Please bring back borrowed books before the exams. Somebody else is waiting.',ink:'#5b1d1d',paper:'#f3ead2'},
  {id:'blood',bn:'রক্তদান কর্মসূচি',text:'বৃহস্পতিবার সকাল ১০টা থেকে, নিচতলার বারান্দা। পরিচয়পত্র সঙ্গে আনুন।',en:'Blood donation. Thursday from ten in the morning, ground floor corridor. Bring your identity card.',ink:'#ffffff',paper:'#b3262e'},
  {id:'cat',bn:'বিড়ালছানা ঘর খুঁজছে',text:'তিনটি ছানা, খুব ভদ্র, একটি একটু কম। করিডোরের শেষ মাথায় ঝুড়িতে।',en:'Kittens looking for a home. Three of them, very polite, one a little less. In the basket at the end of the corridor.',ink:'#33291f',paper:'#fbd8c4'}
]
export const boardOf={hallLeft:['routine','reading','tuition','bus','cat'],hallRight:['play','umbrella','routine','blood','book'],wingLeft:['book','cat','reading','routine'],wingRight:['blood','bus','play','umbrella'],library:['book','routine','reading']}
// Old books on the mat. Nobody wrote them, nobody printed them.
export const oldBooks=[
  {bn:'নদীর নাম',back:'#1f5b66',ink:'#f4e3b0',text:'এক মাঝি, বারোটা নদী, আর একটা নাম সে কাউকে বলে না।',en:'The Name of the River. One boatman, twelve rivers, and a name he tells nobody.'},
  {bn:'পুরোনো শহর',back:'#7a2f2a',ink:'#f1d9a0',text:'গলির ভেতর গলি। শেষ পাতায় একটা হাতে আঁকা মানচিত্র আছে।',en:'The Old City. A lane inside a lane, with a map drawn by hand on the last page.'},
  {bn:'বর্ষার চিঠি',back:'#2d3f59',ink:'#cfe0ea',text:'চল্লিশটা চিঠি, একটারও উত্তর আসেনি।',en:'Letters in the Rain. Forty letters, and not one was answered.'},
  {bn:'ব্যাকরণ',back:'#d8cba6',ink:'#4a2413',text:'মার্জিনে কেউ পেনসিলে লিখেছে, ‘এটা পরীক্ষায় আসবে’।',en:'Grammar. Somebody has written in the margin in pencil: “This will be in the exam.”'},
  {bn:'মেঘের দিন',back:'#93814b',ink:'#fff6da',text:'কবিতা। তেত্রিশ পাতায় একটা শুকনো শিউলি ফুল।',en:'Days of Cloud. Poems. On page thirty-three lies a dried night jasmine.'},
  {bn:'দূরের ট্রেন',back:'#a34a26',ink:'#ffe7b8',text:'ট্রেনটা আসে, কিন্তু শুধু উপন্যাসের শেষে।',en:'The Distant Train. The train does come, but only at the end of the novel.'},
  {bn:'অঙ্ক নবম',back:'#2f4d42',ink:'#e8f0d8',text:'আগের মালিক সব উত্তর লিখে রেখেছে। অর্ধেক ভুল।',en:'Mathematics for class nine. The last owner has filled in every answer. Half of them are wrong.'},
  {bn:'বিচিত্র কথা',back:'#c8a13a',ink:'#3a1f14',text:'কেন কাক বৃষ্টির আগে চুপ করে, আর আরও উনপঞ্চাশটি প্রশ্ন।',en:'Curious Things. Why crows fall silent before the rain, and forty-nine other questions.'}
]
