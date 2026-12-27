// Everybody in this election is invented: the six people on the ballot, the
// three loose panels, the officers and the students who ask questions. No
// name on the ballot belongs to a candidate of the 2019 or 2025 DUCSU polls
// that we could find, see test/election.test.js. Candidates have numbers
// and not symbols, because symbols belong to real parties.
export const seat={bn:'ক্যাম্পাস প্রতিনিধি',en:'Campus representative'}
export const panels={
  window:{bn:'খোলা জানালা',en:'Open Window',color:'#1f7f86'},
  bench:{bn:'শেষ বেঞ্চ',en:'Back Bench',color:'#a8472f'},
  cups:{bn:'দুই কাপ চা',en:'Two Cups of Tea',color:'#7a5a1f'}
}
// `look` is a body of the street crowd, a dye and a cut, and `wears` is what
// election-heads.js puts on its head: a scarf, a beard, curls. `face` draws
// the portrait on posters and leaflets of the same person. Body 4 has glasses
// and a bun, body 8 only the bun.
export const candidates=[
  {no:1,id:'tithi',bn:'তিথি হালদার',en:'Tithi Halder',female:true,panel:'window',proposal:'library',look:[4,0x8d2f4c,2],age:22,
    study:['অর্থনীতি, চতুর্থ বর্ষ','Economics, fourth year'],
    pitch:['রাত ২টা পর্যন্ত লাইব্রেরি, পড়ার জন্য লাইন নয়','The library open until 2 am, and no queue for a chair'],
    manner:['সব কথা তালিকা করে বলেন','Speaks in numbered lists'],
    doubt:['কমিটি চেনেন ভালো, হলের জীবন কম জানেন','Knows every committee, but little about life in the halls'],
    face:{skin:'#b57a52',hair:'#1c1413',style:'bun',cloth:'#8d2f4c',trim:'#2a2024',glasses:true,tip:true}},
  {no:2,id:'wasif',bn:'ওয়াসিফ তালুকদার',en:'Wasif Talukder',female:false,panel:'bench',proposal:'seats',look:[6,0x35608f,2],wears:{beard:true},age:23,
    study:['ইতিহাস, মাস্টার্স','History, master’s'],
    pitch:['হলের সিটের তালিকা সবার সামনে টাঙানো থাকবে','The list for hall beds, pinned up where everybody can read it'],
    manner:['আস্তে বলেন, নিজের ভুল মানেন','Quiet, and owns up to mistakes'],
    doubt:['গত বছরও একই তালিকার কথা দিয়েছিলেন, হয়নি','Promised the same list last year, and it never came'],
    face:{skin:'#9a633e',hair:'#17110f',style:'short',cloth:'#35608f',trim:'#b3302a',beard:true}},
  {no:3,id:'umeching',bn:'উমেচিং মারমা',en:'Umeching Marma',female:true,panel:'cups',proposal:'buses',look:[8,0x2c7d6d,2],age:22,
    study:['ভূগোল, চতুর্থ বর্ষ','Geography, fourth year'],
    pitch:['টিএসসি থেকে রাত সাড়ে ৯টা ও সাড়ে ১০টায় বাস','Buses from TSC at half past nine and half past ten'],
    manner:['অল্প কথা, পরিষ্কার সময়','Few words, exact times'],
    doubt:['পরিবহন অফিস এখনো লিখিত কিছু দেয়নি','Has nothing in writing from the transport office yet'],
    face:{skin:'#c99467',hair:'#14100f',style:'bun',cloth:'#2c7d6d',trim:'#20282a'}},
  {no:4,id:'ratul',bn:'রাতুল দেবনাথ',en:'Ratul Debnath',female:false,panel:'bench',proposal:'canteen',look:[3,0xd58a2c,2],wears:{curls:true},age:21,
    study:['পুষ্টিবিজ্ঞান, তৃতীয় বর্ষ','Nutrition science, third year'],
    pitch:['দামের বোর্ড, ঘন ডাল, সপ্তাহে দুই দিন ডিম','A price board, thick lentils, and egg twice a week'],
    manner:['সব কথায় খাবারের উদাহরণ','Explains everything with food'],
    doubt:['তাঁর চাচাতো ভাই ক্যান্টিনে সবজি দেন','His cousin sells vegetables to the canteen'],
    face:{skin:'#a86f47',hair:'#1a1312',style:'curly',cloth:'#d58a2c',trim:'#a52c24'}},
  {no:5,id:'kashfia',bn:'কাশফিয়া জামান',en:'Kashfia Zaman',female:true,panel:'window',proposal:'printing',look:[8,0x5c4a86,0],wears:{scarf:0x9d86bb},age:21,
    study:['গণিত, তৃতীয় বর্ষ','Mathematics, third year'],
    pitch:['প্রিন্ট পাতায় ২ টাকা, প্রতিটা ফির রসিদ','Two taka a page to print, and a receipt for every fee'],
    manner:['দ্রুত বলেন, টাকার অঙ্ক মুখস্থ','Talks fast and knows every figure'],
    doubt:['টাকা কোথা থেকে আসবে, সেটা বলেন না','Never says where the money will come from'],
    face:{skin:'#bd8259',hair:'#241815',style:'scarf',cloth:'#5c4a86',trim:'#9d86bb'}},
  {no:6,id:'toukir',bn:'তৌকির আনাম',en:'Toukir Anam',female:false,panel:'cups',proposal:'sports',look:[10,0xb23a34,0],age:22,
    study:['আইন, চতুর্থ বর্ষ','Law, fourth year'],
    pitch:['সন্ধ্যায় বাতি জ্বেলে খেলা, সব ক্লাবের এক নিয়ম','Floodlit games in the evening, one rule for all clubs'],
    manner:['হাসিখুশি, সব সময় দৌড়ের ওপর','Cheerful and always in a hurry'],
    doubt:['প্র্যাকটিসের জন্য মিটিং বাদ দেন','Skips meetings because of practice'],
    face:{skin:'#8f5a38',hair:'#120d0c',style:'fade',cloth:'#b23a34',trim:'#f2efe6'}}
]
export const byId=Object.fromEntries(candidates.map(c=>[c.id,c]))

// What the winner changes, and where a visitor can see it.
export const proposals={
  library:{bn:'রাত ২টা পর্যন্ত লাইব্রেরি',en:'Library open until 2 am',see:['লাইব্রেরির আলো রাত ২টা পর্যন্ত জ্বলে','The library stays lit until 2 am'],site:'library'},
  seats:{bn:'হলের সিটের তালিকা',en:'A public list for hall beds',see:['ডাকসু অফিসে সিটের তালিকা টাঙানো','The seat list hangs in the DUCSU office'],site:'ducsu'},
  buses:{bn:'টিএসসির শেষ বাস',en:'Late buses from TSC',see:['রাত সাড়ে ৯টা ও সাড়ে ১০টায় টিএসসি থেকে বাস','Buses leave TSC at 9:30 and 10:30 pm'],site:'tsc'},
  canteen:{bn:'মধুর ভালো প্লেট',en:'A better plate at Modhur',see:['মধুতে দামের বোর্ড আর ভরা প্লেট','A price board and fuller plates at Modhur'],site:'modhu'},
  printing:{bn:'কম দামে প্রিন্ট',en:'Cheaper printing',see:['ডাকসুর সামনে প্রিন্ট এখন ২ টাকা','Printing at DUCSU now costs ৳2 a page'],site:'ducsu'},
  sports:{bn:'বাতি জ্বেলে খেলা',en:'Floodlit evenings',see:['সন্ধ্যায় ডাকসুর সামনে ব্যাডমিন্টন','Badminton under lights in front of DUCSU after dark'],site:'ducsu'}
}

// Speaking parts besides the candidates, for captions and for the voices
// that are recorded later. `who` in election-lines.js is a key of this list.
export const cast={
  ...Object.fromEntries(candidates.map(c=>[c.id,{bn:c.bn,en:c.en,look:c.look,wears:c.wears,female:c.female,age:c.age,note:c.manner[1]+', '+c.study[1]}])),
  host:{bn:'রুবাইয়া',en:'Rubaiya',look:[8,0xb98a2e,0],female:true,age:24,note:'moderator of the forum, debate club, dry and quick'},
  officer:{bn:'নির্বাচনী কর্মকর্তা',en:'Polling officer',look:[7,0x59666e,0],female:true,age:47,note:'a teacher on polling duty, exact and kind'},
  chief:{bn:'প্রধান নির্বাচনী কর্মকর্তা',en:'Chief polling officer',look:[5,0x8a8f8c,0],female:false,age:58,note:'reads numbers slowly, tired and fair'},
  clerk:{bn:'সহকারী',en:'Clerk',look:[9,0x9aa3a0,0],female:false,age:34,note:'reads out ballots and stacks bundles'},
  guard:{bn:'কেন্দ্রের কর্মী',en:'Steward',look:[13,0x5f7a8f,0],female:false,age:39,note:'keeps the queue moving'},
  mama:{bn:'হারুন মামা',en:'Harun mama',look:[9,0xb09a74,2],female:false,age:52,note:'has carried tea in the canteen for thirty years'},
  keeper:{bn:'সংগ্রহশালার কর্মী',en:'Keeper',look:[12,0xddd6c4,0],female:false,age:56,note:'looks after the collection room, soft voice'},
  sadia:{bn:'সাদিয়া',en:'Sadia',look:[11,0xb0707f,2],female:true,age:21,note:'student, straightforward'},
  polash:{bn:'পলাশ',en:'Polash',look:[6,0x66744a,0],female:false,age:22,note:'student, lives in a hall, sceptical'},
  mouri:{bn:'মৌরি',en:'Mouri',look:[4,0xa85a2c,0],female:true,age:20,note:'student, gives private lessons in the evening'},
  rafsan:{bn:'রাফসান',en:'Rafsan',look:[3,0x4f7a94,0],female:false,age:20,note:'student, always hungry'},
  lamia:{bn:'লামিয়া',en:'Lamia',look:[7,0x2f6f7a,2],female:true,age:22,note:'student, counts her money'},
  joyonto:{bn:'জয়ন্ত',en:'Joyonto',look:[10,0x3d7a4a,0],female:false,age:21,note:'student, plays football'},
  nipun:{bn:'নিপুণ',en:'Nipun',look:[6,0x96493a,0],female:false,age:23,note:'student, uses a wheelchair'},
  shanta:{bn:'শান্তা',en:'Shanta',look:[8,0x3a6a8a,0],female:true,age:22,note:'student, drama club'},
  imtiaz:{bn:'ইমতিয়াজ',en:'Imtiaz',look:[9,0x7d6a52,0],female:false,age:24,note:'student, has seen two elections'},
  tahmid:{bn:'তাহমিদ',en:'Tahmid',look:[10,0xa59c62,2],female:false,age:19,note:'first year, shy'},
  ripa:{bn:'রিপা',en:'Ripa',look:[4,0x84467a,2],wears:{scarf:0x6d3f4b},female:true,age:20,note:'student, late for everything'},
  nodi:{bn:'নদী',en:'Nodi',look:[8,0x7c8f5a,0],wears:{scarf:0x2f5a57},female:true,age:22,note:'volunteer at the union office, patient'},
  babul:{bn:'বাবুল ভাই',en:'Babul bhai',look:[13,0x7f8c93,0],female:false,age:45,note:'runs the print stall, dry'},
  tomal:{bn:'তমাল',en:'Tomal',look:[3,0x66584a,2],female:false,age:21,note:'student, feeds the campus dogs'}
}
