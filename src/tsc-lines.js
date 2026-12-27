// PLACEHOLDER by the integrator, replaced by the voices worker.
const mama=(id,bn,en)=>({id,who:'ফুচকা মামা',name:'Fuchka mama',bn,en,stall:'food',silent:true})
const cha=(id,bn,en)=>({id,who:'চা মামা',name:'Tea mama',bn,en,stall:'tea',silent:true})
const say=(id,who,name,bn,en)=>({id,who,name,bn,en,silent:true})
export const stall={call:[mama('c1','ফুচকা, ফুচকা! গরম গরম পুরি!','Fuchka! Fresh and crisp!')],
  order:[mama('o1','ঝাল কতটুকু দেব মামা?','How hot do you want it?')],
  serve:[mama('s1','নেন, সাবধানে ধরেন, টক পড়ে যাবে।','Here you go, careful, the tamarind spills.')],
  poor:[mama('p1','সমস্যা নাই, পরে আইসেন।','No problem, come back later.')],rain:[mama('r1','বৃষ্টি থামুক, তারপর ভাজা দিই।','Let the rain stop first.')]}
export const tea={call:[cha('t1','চা লাগবে মামা?','Tea?')],serve:[cha('t2','এই নেন, আদা দিছি একটু।','Here, I put some ginger in.')],poor:[cha('t3','পরে দিয়েন।','Pay me later.')]}
export const queue={welcome:[say('q1','রিমি','Rimi','বসেন, এখানে খালি আছে।','Sit, this one is free.')],
  eat:[say('q2','রিমি','Rimi','মামার টকটাই আসল।','It’s all about his tamarind water.')],hot:[say('q3','তানভীর','Tanvir','পানি দেন মামা, আপনার মুখ লাল হয়ে গেছে!','Water, quick, you’re all red!')]}
export const adda=[{id:'umbrella',lines:[say('a1','জিসান','Zisan','ছাতাটা বাসে ফেলে আসছি।','I left my umbrella on the bus.'),say('a2','লাবণ্য','Labanya','আবার? এই মাসে তিনটা হলো।','Again? That’s three this month.')]}]
export const usher=[say('u1','আয়োজক','Organiser','পেছন দিয়ে যান, সামনে আলোচনা চলছে।','Go round the back, they’re in the middle of it.')]
export const scoot=[say('u2','পাশের জন','Neighbour','বসেন, এখানে খালি আছে।','Sit down, it’s free.')]
// The march. `seconds` is the length of public/audio/march/<id>.mp3. A line
// without a recording is marked silent and shows as a caption only.
export const march=[
  {id:'seats',bn:'নিয়ম মেনে সিট',en:'Beds by the rules',
    calls:[
      {call:{id:'march-seats-call-1',who:'জাহিদ',name:'Zahid',female:false,bn:'সিটের তালিকা কোথায়?',en:'Where is the list of beds?',silent:true},answer:{id:'march-seats-answer-1',bn:'দেয়ালে চাই, দেয়ালে!',en:'On the wall, on the wall!',silent:true}},
      {call:{id:'march-seats-call-2',who:'জাহিদ',name:'Zahid',female:false,bn:'মেঝেতে আর কত রাত?',en:'How many more nights on the floor?',silent:true},answer:{id:'march-seats-answer-2',bn:'একটাও না, একটাও না!',en:'Not one more, not one more!',silent:true}},
      {call:{id:'march-seats-call-3',who:'জাহিদ',name:'Zahid',female:false,bn:'সিট দেবে কে?',en:'Who gives out the beds?',silent:true},answer:{id:'march-seats-answer-3',bn:'নিয়ম দেবে, নিয়ম!',en:'The rules do, the rules!',silent:true}},
      {call:{id:'march-seats-call-4',who:'জাহিদ',name:'Zahid',female:false,bn:'কারও ভাইয়ের সুপারিশ?',en:'A word from somebody’s bhai?',silent:true},answer:{id:'march-seats-answer-4',bn:'লাগবে না, লাগবে না!',en:'Don’t need it, don’t need it!',silent:true}},
      {call:{id:'march-seats-call-5',who:'জাহিদ',name:'Zahid',female:false,bn:'খালি সিট পড়ে আছে!',en:'There are beds standing empty!',silent:true},answer:{id:'march-seats-answer-5',bn:'খাতা খোলো, খাতা খোলো!',en:'Open the book, open the book!',silent:true}},
      {call:{id:'march-seats-call-6',who:'জাহিদ',name:'Zahid',female:false,bn:'চার খাটে কয়জন?',en:'Four beds, how many people?',silent:true},answer:{id:'march-seats-answer-6',bn:'চারজন, চারজন!',en:'Four of us, four of us!',silent:true}}
    ]},
  {id:'canteen',bn:'থালায় ন্যায্য খাবার',en:'A fair plate',
    calls:[
      {call:{id:'march-canteen-call-1',who:'শর্মী',name:'Sharmi',female:true,bn:'ডালের ভেতর ডাল কই?',en:'Where’s the dal in the dal?',silent:true},answer:{id:'march-canteen-answer-1',bn:'খুঁজে দেখো, খুঁজে দেখো!',en:'Look for it, look for it!',silent:true}},
      {call:{id:'march-canteen-call-2',who:'শর্মী',name:'Sharmi',female:true,bn:'দাম বেড়েছে, মাছের টুকরা?',en:'The price went up. And the fish?',silent:true},answer:{id:'march-canteen-answer-2',bn:'ছোট হয়েছে, ছোট হয়েছে!',en:'It got smaller, it got smaller!',silent:true}},
      {call:{id:'march-canteen-call-3',who:'শর্মী',name:'Sharmi',female:true,bn:'দামের তালিকা?',en:'The price list?',silent:true},answer:{id:'march-canteen-answer-3',bn:'টাঙাতে হবে, টাঙাতে হবে!',en:'Put it up, put it up!',silent:true}},
      {call:{id:'march-canteen-call-4',who:'শর্মী',name:'Sharmi',female:true,bn:'রান্নাঘরের দরজা?',en:'The kitchen door?',silent:true},answer:{id:'march-canteen-answer-4',bn:'খুলে দাও, খুলে দাও!',en:'Open it up, open it up!',silent:true}},
      {call:{id:'march-canteen-call-5',who:'শর্মী',name:'Sharmi',female:true,bn:'পেট ভরে খেয়ে?',en:'With a full stomach?',silent:true},answer:{id:'march-canteen-answer-5',bn:'পড়তে চাই, পড়তে চাই!',en:'We want to study, want to study!',silent:true}},
      {call:{id:'march-canteen-call-6',who:'শর্মী',name:'Sharmi',female:true,bn:'ভালো খাবার কার হক?',en:'Who has a right to good food?',silent:true},answer:{id:'march-canteen-answer-6',bn:'সবার হক, সবার হক!',en:'Everyone, everyone!',silent:true}}
    ]},
  {id:'buses',bn:'রাতের শেষ বাস',en:'A last bus home',
    calls:[
      {call:{id:'march-buses-call-1',who:'জাহিদ',name:'Zahid',female:false,bn:'রাত নয়টার পরে?',en:'After nine at night?',silent:true},answer:{id:'march-buses-answer-1',bn:'বাস চাই, বাস চাই!',en:'We want a bus, want a bus!',silent:true}},
      {call:{id:'march-buses-call-2',who:'জাহিদ',name:'Zahid',female:false,bn:'মোড়ের বাতি?',en:'The light on the corner?',silent:true},answer:{id:'march-buses-answer-2',bn:'জ্বলতে হবে, জ্বলতে হবে!',en:'Must be on, must be on!',silent:true}},
      {call:{id:'march-buses-call-3',who:'জাহিদ',name:'Zahid',female:false,bn:'রাতের রাস্তা কার?',en:'Whose street is it at night?',silent:true},answer:{id:'march-buses-answer-3',bn:'আমাদেরও, আমাদেরও!',en:'Ours as well, ours as well!',silent:true}},
      {call:{id:'march-buses-call-4',who:'জাহিদ',name:'Zahid',female:false,bn:'ভয় নিয়ে ঘরে ফেরা?',en:'Going home afraid?',silent:true},answer:{id:'march-buses-answer-4',bn:'আর না, আর না!',en:'No more, no more!',silent:true}},
      {call:{id:'march-buses-call-5',who:'জাহিদ',name:'Zahid',female:false,bn:'ল্যাব শেষ, টিউশন শেষ?',en:'Lab’s over, tuition’s over?',silent:true},answer:{id:'march-buses-answer-5',bn:'বাস কোথায়, বাস কোথায়?',en:'Where’s the bus, where’s the bus?',silent:true}},
      {call:{id:'march-buses-call-6',who:'জাহিদ',name:'Zahid',female:false,bn:'শেষ বাস ছাড়বে কখন?',en:'When does the last bus leave?',silent:true},answer:{id:'march-buses-answer-6',bn:'সবাই উঠলে, সবাই উঠলে!',en:'When everyone’s on, when everyone’s on!',silent:true}}
    ]}
]
