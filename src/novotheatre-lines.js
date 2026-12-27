// Everything one reads and hears at the planetarium and in front of the
// Military Museum. All speakers are invented. What is said about the houses
// comes from the sources in docs/living-dhaka-sources.md.
import {price,reopening,dayName,digits,time,spoken} from './novotheatre-plan.js'

const line=(id,who,name,bn,en)=>({id,who,name,bn,en})
const guard=(id,bn,en)=>line(id,'নিরাপত্তাকর্মী','Guard',bn,en),teacher=(id,bn,en)=>line(id,'শিক্ষক','Teacher',bn,en),pupil=(id,bn,en)=>line(id,'ছাত্র','Pupil',bn,en)

// Why the gate is shut, in one line.
export function closed(state,clock,plan){
  const {bn,en}=reopening(clock,plan)
  return {
    off:state.off==='wednesday'?['বুধবার বন্ধ থাকে। খুলবে '+bn+'।','Closed on Wednesdays. Opens '+en+'.']:['ছুটির দিন, আজ বন্ধ। খুলবে '+bn+'।','Closed for the holiday. Opens '+en+'.'],
    early:['এখনো খোলেনি। খুলবে '+bn+'।','Not open yet. Opens '+en+'.'],
    break:['জুমার বিরতি চলছে। খুলবে '+bn+'।','Closed for Friday prayers. Opens '+en+'.'],
    late:['আজকের মতো বন্ধ। খুলবে '+bn+'।','Closed for today. Opens '+en+'.']}[state.state]||null
}
export const tells={
  soon:['বিশ মিনিট পর গেট বন্ধ হবে।','The gate closes in twenty minutes.'],
  shut:['নভোথিয়েটার আজকের মতো বন্ধ। গেট দিয়ে বেরিয়ে আসুন।','The Novo Theatre is closed for today. Please leave by the gate.'],
  ticket:['হলে ঢুকতে টিকিট লাগবে, ৳'+digits(price)+'।','You need a ticket for the hall, ৳'+price+'.'],
  none:['আজ আর কোনো প্রদর্শনী নেই।','There is no other show today.'],
  poor:['টিকিটের টাকা নেই, লাগবে ৳'+digits(price)+'।','Not enough cash. A ticket is ৳'+price+'.'],
  last:['টিকিট হয়েছে। আজকের শেষ প্রদর্শনী আপনার জন্য অপেক্ষা করবে। হলের দরজা ভেতরে, ডান দিকে।','Here is your ticket. The last show today will wait for you. The door of the hall is inside, on the right.'],
  bought:['টিকিট হয়েছে। হলের দরজা ভেতরে, ডান দিকে।','Here is your ticket. The door of the hall is inside, on the right.']}
export const presenter=['উপস্থাপক','Presenter']
export const hello=guard('novo-hello','আসুন। টিকিট বাইরের কাউন্টারে, হলের দরজাতেও পাবেন।','Come in. Tickets at the counter outside, or at the door of the hall.')
export const door=line('novo-door','টিকিট চেকার','Ticket checker','সামনের দিকের সিটেও আকাশ একই দেখায়। যেখানে খুশি বসুন।','The sky looks the same from every row. Sit wherever you like.')
// A class on the forecourt. One asks, somebody answers.
export const school=[
  [teacher('novo-class-1','দুজন দুজন করে দাঁড়াও। সিঁড়িতে দৌড়াবে না।','Stand in pairs. No running on the steps.')],
  [teacher('novo-class-2','ধ্রুবতারা কোন দিকে, কে বলবে?','Who can tell me where the Pole Star is?'),pupil('novo-class-3','উত্তর দিকে, স্যার!','In the north, sir!')],
  [pupil('novo-class-4','স্যার, ভেতরে কি সত্যি রাত নামে?','Sir, does it really turn to night in there?'),teacher('novo-class-5','নামে। তবে চুপ করে বসতে হবে।','It does. But you have to sit quietly.')],
  [teacher('novo-class-6','এক, দুই, তিন, চার। আরেকজন কোথায়?','One, two, three, four. Where is the other one?'),pupil('novo-class-7','এই যে, স্যার, পানির কাছে!','Over here, sir, by the water!')]]
export const family=[
  [line('novo-kid-1','মেয়ে','Girl','বাবা, ওই গোলটার ভেতরে কী?','Dad, what is inside that ball?'),line('novo-dad-1','বাবা','Father','রাতের আকাশ। দুপুরবেলাতেও।','The night sky. Even at noon.')],
  [line('novo-mum-1','মা','Mother','পানিতে হাত দিও না, জামা ভিজবে।','Hands out of the water, you will soak your sleeves.')],
  [line('novo-kid-2','ছেলে','Boy','আম্মু, আমি নিজেই আকাশ ঘোরাতে পারব?','Mum, can I turn the sky myself?'),line('novo-mum-2','মা','Mother','আগে জুতার ফিতা বাঁধো।','Tie your laces first.')]]
// In front of the museum next door.
export const outside=[
  [line('museum-kid-1','মেয়ে','Girl','বাবা, এই ট্যাংক কি এখনো চলে?','Dad, does this tank still run?'),line('museum-dad-1','বাবা','Father','না মা, এখন শুধু দাঁড়িয়ে থাকে।','No, dear. These days it only stands here.')],
  [line('museum-mum-1','মা','Mother','পানির ধারে দৌড়াবে না।','No running beside the water.')],
  [line('museum-kid-2','ছেলে','Boy','জাহাজটা কি সত্যি ভাসছে?','Is that ship really floating?'),line('museum-dad-2','বাবা','Father','চলো, নিচে নেমে দেখি।','Come on, let us go down and see.')]]
export const seller=[
  line('novo-balloon-1','বেলুনওয়ালা','Balloon seller','বেলুন! লাল বেলুন, নীল বেলুন!','Balloons! Red ones, blue ones!'),
  line('novo-balloon-2','বেলুনওয়ালা','Balloon seller','নিয়ে যান, বাচ্চা খুশি হবে।','Take one home. It makes a child happy.')]
export const sold=line('novo-balloon-3','বেলুনওয়ালা','Balloon seller','শক্ত করে ধরবেন। আকাশে গেলে আর ফেরত আসে না।','Hold it tight. Once it is in the sky it does not come back.')

// How large the planets on the table are next to the Earth, across the equator.
export const planet=(p,ratio)=>{
  const big=ratio>1.5,k=big?ratio.toFixed(1).replace(/\.0$/,''):Math.round(ratio*100)
  if(p==='Earth')return ['পৃথিবী। বাকিগুলো এর সঙ্গে মাপে মাপে বানানো।','Earth. The others are built to the same scale.']
  return big?['পৃথিবীর '+digits(k)+' গুণ চওড়া।','It is '+k+' times as wide as the Earth.']:['পৃথিবীর '+digits(k)+' শতাংশ চওড়া।','It is '+k+' per cent as wide as the Earth.']
}

// ----- pages -----
export const about=[
  ['নভোথিয়েটার খুলেছে ২০০৪ সালের ২৫ সেপ্টেম্বর। নকশা স্থপতি আলী ইমামের। এখনকার নামটি হয়েছে ২০২৫ সালের মার্চে, এক অধ্যাদেশে।','The Novo Theatre opened on 25 September 2004. Its architect is Ali Imam. An ordinance of March 2025 gave it the name it has today.'],
  ['দুই পাশে সাতটি করে স্তম্ভ, সপ্তর্ষিমণ্ডলের সাত তারার জন্য।','Seven columns stand on either side, for the seven stars of Ursa Major, the Seven Sages.']]
export const aboutSource='বাংলাপিডিয়া, উইকিপিডিয়া; অধ্যাদেশ নং ১০, ২০২৫ · Banglapedia, Wikipedia; Ordinance No. 10 of 2025'
export const invented=['সময়সূচি এই খেলার জন্য বানানো।','The times are made up for this game.']

// ----- next door -----
// The museum keeps its own hours, from its website in December 2026.
export const museum={
  door:['গ্যালারি এই খেলায় খোলা নেই। বাইরের সংগ্রহ ঘুরে দেখুন।','The galleries are not open in this game. The outdoor collection is.'],
  soon:['বিশ মিনিট পর জাদুঘরের গেট বন্ধ হবে।','The museum gate closes in twenty minutes.'],
  shut:['জাদুঘর আজকের মতো বন্ধ। গেট দিয়ে বেরিয়ে আসুন।','The museum is closed for today. Please leave by the gate.'],
  hello:line('museum-hello','নিরাপত্তাকর্মী','Guard','আসুন। ট্যাংকের ওপর কেউ উঠবেন না।','Come in. No climbing on the tanks, please.')}
export const museumHours=['রবি, সোম, মঙ্গল ও বৃহস্পতি ১০:৩০–১৮:০০  ·  শুক্র ১৫:০০–১৯:০০  ·  শনি ১০:৩০–১৯:০০  ·  বুধ বন্ধ','Sun to Tue and Thu 10:30–18:00  ·  Fri 15:00–19:00  ·  Sat 10:30–19:00  ·  Wed closed']
export const museumAbout=[
  ['জাদুঘরটি বিজয় সরণিতে আসে ১৯৯৯ সালে। এখনকার ভবন খুলেছে ২০২২ সালের ৬ জানুয়ারি। কাচের গম্বুজ আছে, সামনে পানি, রাস্তার দিকে দেয়াল নেই।','The museum came to Bijoy Sarani in 1999. The house of today opened on 6 January 2022, with a glass dome, water in front and no wall towards the avenue.'],
  ['জাদুঘরের তালিকায় বাইরে আছে সাতটি ট্যাংক, দুটি সাঁজোয়া যান, দুটি কামান, দুটি বিমান ও একটি নৌকামান।','The museum lists seven tanks, two armoured carriers, two guns, two aircraft and a naval gun out of doors.'],
  ['আসল টিকিট ৳১৫০, স্কুলের দলের জন্য ৳৫০। এই খেলায় বাইরের চত্বর ফ্রি।','The real ticket is ৳150, or ৳50 for schools. In this game the grounds are free.']]
export const museumSource='জাদুঘরের ওয়েবসাইট, ডিসেম্বর ২০২৬; দ্য বিজনেস স্ট্যান্ডার্ড, ২২ মার্চ ২০২২ · Museum website, December 2026; The Business Standard, 22 March 2022'
// What one is told in front of the things on show. The numbers and letters are
// those on the things themselves, as photographs show them.
export const exhibits={
  soldiers:['ধাতুর সৈনিক','Metal soldiers','টুকরো টুকরো ধাতু জুড়ে বানানো পাঁচজন সৈনিক।','Five soldiers, put together from scraps of metal.'],
  mural:['স্বাধীনতার ম্যুরাল','Mural of Independence','একটু সরে দাঁড়ালে ছবিটা জোড়া লাগে।','Step back a little and the picture comes together.'],
  jet:['জঙ্গি বিমান ০০৬','Fighter jet 006','দেয়ালের ওপর থেকে যেন এখনই উড়াল দেবে।','It looks ready to leave the wall at any moment.'],
  tank:['ট্যাংক','Tank','বাইরে এমন ট্যাংক সাতটি।','There are seven of these out here.'],
  carrier:['সাঁজোয়া যান','Armoured carrier','গায়ে লেখা ইউএন, শান্তিরক্ষা মিশনের রঙে।','It says UN on its side, in the colours of a peacekeeping mission.'],
  gunner:['সাঁজোয়া গাড়ি','Tracked carrier','উঁচু দেয়ালের গাড়ি, চাকার বদলে চেইন।','High sides, and tracks in place of wheels.'],
  cannon:['কামান','Field gun','দুই চাকায় টেনে নেওয়া হতো।','It was towed on its two wheels.'],
  missiles:['ক্ষেপণাস্ত্র','Missiles','ভেতরে কিছু নেই, শুধু খোলস।','Empty shells, nothing inside.'],
  fighter:['জঙ্গি বিমান ৪২১','Fighter jet 421','নাকটা সবুজ, গায়ে নম্বর ৪২১।','A green nose, and the number 421 on its side.'],
  naval:['নৌকামান','Naval gun','জাহাজের কামান, দুই নলের।','A gun from a ship, with two barrels.'],
  ships:['জাহাজের মডেল','Model ships','ছোট করে বানানো যুদ্ধজাহাজ, গায়ে এফ ২৫।','A warship on a small scale, with F25 on its side.']}
export const dayLine=(clock,state)=>{const [bn,en]=dayName(clock.ordinal);return ['আজ '+bn+(state.shows.length?', '+digits(state.shows.length)+'টি প্রদর্শনী':''),en+(state.shows.length?', '+state.shows.length+' shows':'')]}
export const showLine=s=>[spoken(s.at)+'  ·  '+s.title[0],time(s.at)+'  ·  '+s.title[1]]
