// The words on the panels of the July memorial museum. Every panel has a
// date, a place, a short text in both languages and the source of its facts,
// all read on 27 December 2026, see tmp/living-dhaka/notes/civic.md. Where
// sources give different numbers both stand in the text. These sentences are
// ours. They are not the words of the real museum.
//
// `about` keeps four things apart that must not be mixed up: what happened in
// 2024, the house as the crowd left it, the museum of today, and what we
// arranged ourselves for this game.
export const about={
  event:['২০২৪ সালের ঘটনা','The events of 2024'],
  found:['অভ্যুত্থানের পর যেমন ছিল','The house as found after the uprising'],
  today:['আজকের জাদুঘর','The museum today'],
  ours:['এই খেলায় সাজানো','Arranged for this game']}

// The UN report was read through its press release and through a timeline of the
// EU asylum agency, which quotes its paragraphs and the newspapers of those days.
// The source lines say so.
const OHCHR='OHCHR, Fact-Finding Report on Bangladesh, 12 February 2025'
const press='OHCHR, press release on the Fact-Finding Report, 12 February 2025'
const EUAA='EUAA, Country Focus Bangladesh 2025, Annex 1',cited=', cited in '+EUAA

export const panels=[
  // ----- along the brick path -----
  {id:'circular',about:'event',title:['২০১৮ সালের পরিপত্র','The circular of 2018'],
    date:['৪ অক্টোবর ২০১৮','4 October 2018'],place:['সচিবালয়, ঢাকা','The Secretariat, Dhaka'],
    text:['শিক্ষার্থীদের আন্দোলনের পর সরকার প্রথম ও দ্বিতীয় শ্রেণির সরকারি চাকরিতে কোটা তুলে দেয়। তার আগে এসব পদের ৫৬ শতাংশ নানা কোটায় রাখা ছিল। নিচের শ্রেণির চাকরিতে কোটা থেকে যায়।',
      'After student protests the government ended quotas for first and second class posts in public service. Until then 56 percent of these posts had been reserved for different groups. In the lower classes the quotas stayed.'],
    source:'Dhaka Tribune, 5 June 2024; The Daily Star, 23 July 2024'},
  {id:'ruling',about:'event',title:['হাইকোর্টের রায়','The High Court ruling'],
    date:['৫ জুন ২০২৪','5 June 2024'],place:['হাইকোর্ট, ঢাকা','The High Court, Dhaka'],
    text:['একটি রিটের রায়ে হাইকোর্ট ২০১৮ সালের পরিপত্রকে অবৈধ ঘোষণা করেন। এতে আগের কোটা ফেরার পথ খোলে। ১ জুলাই থেকে বিশ্ববিদ্যালয়গুলোতে আন্দোলন ছড়িয়ে পড়ে।',
      'Ruling on a petition, the High Court declared the circular of 2018 illegal. This opened the way for the old quotas to return. From 1 July a protest movement spread through the universities.'],
    source:'Dhaka Tribune, 5 June 2024; '+EUAA},
  {id:'blockade',about:'event',title:['বাংলা ব্লকেড','Bangla Blockade'],
    date:['৭–১০ জুলাই ২০২৪','7–10 July 2024'],place:['শাহবাগ ও সারা দেশের মোড়','Shahbagh and junctions across the country'],
    text:['কোটা সংস্কারের দাবিতে শিক্ষার্থীরা ৭, ৮ ও ১০ জুলাই মোড়, মহাসড়ক ও রেলপথ অবরোধ করেন। ১০ জুলাই আপিল বিভাগ চার সপ্তাহের স্থিতাবস্থার আদেশ দেন। শিক্ষার্থীরা স্থায়ী সমাধান চেয়ে আন্দোলন চালিয়ে যান।',
      'Students who wanted the quotas reformed blocked junctions, highways and railway lines on 7, 8 and 10 July. On 10 July the Appellate Division ordered a status quo for four weeks. The students went on and asked for a lasting solution.'],
    source:EUAA},
  {id:'night',about:'event',title:['১৪ জুলাইয়ের রাত','The night of 14 July'],
    date:['১৪ জুলাই ২০২৪','14 July 2024'],place:['ঢাকা বিশ্ববিদ্যালয়','University of Dhaka'],
    text:['সংবাদ সম্মেলনে কোটা নিয়ে প্রধানমন্ত্রীর একটি মন্তব্যে শিক্ষার্থীরা ক্ষুব্ধ হন। রাতে ছাত্রীদের হলসহ অনেক হল থেকে শিক্ষার্থীরা মিছিল নিয়ে বেরিয়ে আসেন। অন্য ক্যাম্পাসেও মিছিল হয়।',
      'A remark about the quotas by the prime minister at a press conference angered students. That night they marched out of many halls, the women’s halls among them. There were marches on other campuses too.'],
    source:'Ittefaq, 14 July 2024; The Daily Star Bangla, 15 July 2024'},

  // ----- the hall -----
  {id:'about',about:'ours',title:['এই ঘরগুলো কীভাবে সাজানো','How these rooms were arranged'],
    date:['ডিসেম্বর ২০২৬','December 2026'],place:['এই খেলায়','In this game'],
    text:['বাড়ির আকার নেওয়া হয়েছে মানচিত্র থেকে, ঘরের ক্রম প্রকাশিত প্রতিবেদন থেকে। যেখানে কোনো বর্ণনা নেই, সেখানে সাজানো আমাদের, আর জিনিসগুলো শুধু প্রতীক। এখানে কারও মুখের ছবি নেই, কারও মুখে বানানো কথাও নেই।',
      'The outline of the house comes from the map, the order of the rooms from published reports. Where nothing is published the arrangement is ours and the objects are only symbols. There are no portraits here, and nobody is given words they did not say.'],
    source:'OpenStreetMap contributors; Prothom Alo, 5 August 2026; Ittefaq, 6 August 2026'},
  {id:'house',about:'today',title:['এই বাড়ি','This house'],
    date:['১৯৭৩–২০২৪','1973–2024'],place:['গণভবন, শেরেবাংলা নগর','Ganabhaban, Sher-e-Bangla Nagar'],
    text:['বাড়িটি বানানোর সিদ্ধান্ত হয় ১৯৭৩ সালে। পরে এটি রাষ্ট্রীয় অতিথিশালা ছিল। ১৯৯৬ থেকে ২০০১ এবং ২০১০ থেকে ২০২৪ সাল পর্যন্ত এখানে প্রধানমন্ত্রীর সরকারি বাসভবন ছিল।',
      'The decision to build the house was made in 1973. Later it was a state guest house. From 1996 to 2001 and from 2010 to 2024 it was the official residence of the prime minister.'],
    source:'Prothom Alo English, 27 July 2026; Wikipedia, “Ganabhaban”'},

  // ----- ground floor -----
  {id:'numbers',about:'event',title:['কোটার হিসাব','The quotas in numbers'],
    date:['২০১৮ সালের আগে · ২৩ জুলাই ২০২৪ থেকে','Before 2018 · From 23 July 2024'],place:['সরকারি চাকরি','Public service'],
    text:['২০১৮ সালের আগে ১০০টি পদের ৫৬টি ছিল কোটায়: মুক্তিযোদ্ধার পরিবার ৩০, নারী ১০, জেলা ১০, ক্ষুদ্র নৃগোষ্ঠী ৫, প্রতিবন্ধী ১। ২০২৪ সালের প্রজ্ঞাপনে কোটা ৭টি, বাকি ৯৩টি মেধায়।',
      'Before 2018 quotas held 56 of every 100 posts: families of freedom fighters 30, women 10, districts 10, ethnic minorities 5, people with disabilities 1. Under the notice of 2024 quotas hold 7 and merit 93.'],
    source:'The Daily Star, 23 July 2024; Prothom Alo English, July 2024'},
  {id:'ground',about:'today',title:['নিচতলায় যা দেখানো হয়','What the ground floor shows'],
    date:['৬ আগস্ট ২০২৬ থেকে','Since 6 August 2026'],place:['জাদুঘরের নিচতলা','Ground floor of the museum'],
    text:['আসল জাদুঘরের নিচতলায় আছে আগের ১৬ বছরের ইতিহাস, নথি, প্রামাণ্যচিত্র আর ‘গণতন্ত্রের পথে দীর্ঘ যাত্রা’ নামের প্রদর্শনী। ১৭ আগস্ট থেকে ৬ অক্টোবর ২০২৬ পর্যন্ত এসেছেন ১ লাখ ৫৫ হাজার ৭৭০ জন দর্শনার্থী।',
      'The ground floor of the real museum shows the sixteen years before 2024, with documents, documentaries and an exhibition called the long walk to democracy. From 17 August to 6 October 2026 it had 155,770 visitors.'],
    source:'Prothom Alo, 18 October 2026'},
  {id:'found',about:'found',title:['যেমন পাওয়া গিয়েছিল','As it was found'],
    date:['৫–৬ আগস্ট ২০২৪','5–6 August 2024'],place:['গণভবন, ঢাকা','Ganabhaban, Dhaka'],
    text:['৫ আগস্ট দুপুরের পর জনতা বাড়িতে ঢোকে। ভাঙচুর হয়, অনেক জিনিস নিয়ে যাওয়া হয়। পরদিন সেনাবাহিনী বাড়ির দায়িত্ব নেয়।',
      'On the afternoon of 5 August the crowd entered the house. It was vandalised and many things were carried away. The army took charge of it the next day.'],
    source:'alap.news, 5 August 2026; Wikipedia, “Ganabhaban”'},
  {id:'glass',about:'today',title:['কাচের নিচে ধ্বংসস্তূপ','Rubble under glass'],
    date:['২০২৬ সালে যেমন দেখা যায়','As shown in 2026'],place:['কল রুম, জাদুঘরের নিচতলা','The call room, ground floor'],
    text:['জাদুঘর ভাঙা দেয়াল আর ধ্বংসস্তূপের একটি অংশ ইচ্ছা করেই রেখে দিয়েছে। কল রুমে তার ওপর কাচের মেঝে, দর্শনার্থীরা ওপর দিয়ে হাঁটেন। এই ঘরের ইট আর টুকরোগুলো আমাদের বানানো।',
      'The museum has kept some broken walls and rubble on purpose. In the call room a glass floor lies above it and visitors walk across. The bricks and fragments in this room are our own model.'],
    source:'Prothom Alo, 5 August 2026; Daily Waadaa, 13 September 2026'},
  {id:'making',about:'today',title:['বাড়ি থেকে জাদুঘর','From house to museum'],
    date:['৫ সেপ্টেম্বর ২০২৪ – ৬ আগস্ট ২০২৬','5 September 2024 – 6 August 2026'],place:['শেরেবাংলা নগর, ঢাকা','Sher-e-Bangla Nagar, Dhaka'],
    text:['২০২৪ সালের ৫ সেপ্টেম্বর উপদেষ্টা পরিষদ বাড়িটিকে জাদুঘর করার সিদ্ধান্ত নেয়। অধ্যাদেশ জারি হয় ১৩ নভেম্বর ২০২৫, আইন হয় ১০ এপ্রিল ২০২৬। উদ্বোধন হয় ৫ আগস্ট ২০২৬, পরদিন দরজা খোলে সবার জন্য।',
      'On 5 September 2024 the advisory council decided to turn the house into a museum. An ordinance followed on 13 November 2025 and an act on 10 April 2026. It was inaugurated on 5 August 2026 and opened to everybody the next day.'],
    source:'Prothom Alo English, 27 July 2026; The Daily Star, 6 August 2026'},

  // ----- upper floor, day by day -----
  {id:'july15',about:'event',title:['ক্যাম্পাসে হামলা','Attacks on the campus'],
    date:['১৫ জুলাই ২০২৪','15 July 2024'],place:['ঢাকা বিশ্ববিদ্যালয়','University of Dhaka'],
    text:['আন্দোলনকারীদের ওপর তৎকালীন ক্ষমতাসীন দলের ছাত্রসংগঠনের কর্মীরা হামলা করেন, সংঘর্ষ ছড়িয়ে পড়ে। ঢাকা মেডিকেলে এক শর বেশি মানুষ চিকিৎসা নেন। সারা দেশে আহত হন প্রায় তিন শ।',
      'Members of the student wing of the then ruling party attacked protesters and clashes spread. More than 100 people were treated at Dhaka Medical College Hospital. About 300 were hurt across the country.'],
    source:'Prothom Alo, BenarNews and The Business Standard, 15 July 2024'+cited+', and in Wikipedia, “Timeline of the July Uprising”'},
  {id:'july16',about:'event',title:['প্রথম মৃত্যু','The first deaths'],
    date:['১৬ জুলাই ২০২৪','16 July 2024'],place:['রংপুর, চট্টগ্রাম ও ঢাকা','Rangpur, Chattogram and Dhaka'],
    text:['সেদিন তিন শহরে ছয়জন নিহত হন। রংপুরে পুলিশের গুলিতে মারা যান বেগম রোকেয়া বিশ্ববিদ্যালয়ের শিক্ষার্থী আবু সাঈদ। রাতে সারা দেশের শিক্ষাপ্রতিষ্ঠান বন্ধ ঘোষণা করা হয়।',
      'Six people were killed in three cities that day. In Rangpur police shot Abu Sayed, a student of Begum Rokeya University. At night schools, colleges and universities across the country were ordered to close.'],
    source:'The Daily Star, 16 July 2024; '+OHCHR+', para. 37 and p. 19'+cited},
  {id:'july17',about:'event',title:['গায়েবানা জানাজা','A funeral prayer in absence'],
    date:['১৭ জুলাই ২০২৪','17 July 2024'],place:['ঢাকা বিশ্ববিদ্যালয়','University of Dhaka'],
    text:['নিহতদের জন্য শিক্ষার্থীরা গায়েবানা জানাজা পড়েন। কফিন নিয়ে মিছিল শুরু হলে পুলিশ কাঁদানে গ্যাস ও সাউন্ড গ্রেনেড ছোড়ে। বিশ্ববিদ্যালয় বন্ধ করে সন্ধ্যা ছয়টার মধ্যে হল ছাড়ার নির্দেশ দেওয়া হয়।',
      'Students held a funeral prayer in absence for those who had been killed. When they set out with coffins police fired tear gas and sound grenades. The university was closed and the halls had to be empty by six in the evening.'],
    source:'Prothom Alo English, 17 July 2024'},
  {id:'july18',about:'event',title:['কমপ্লিট শাটডাউন','The complete shutdown'],
    date:['১৮ জুলাই ২০২৪','18 July 2024'],place:['ঢাকা ও সারা দেশ','Dhaka and the whole country'],
    text:['শিক্ষার্থীদের ডাকা শাটডাউনে বেসরকারি বিশ্ববিদ্যালয়ের শিক্ষার্থীরাও রাস্তায় নামেন। নিহতের হিসাব এক নয়। প্রথম আলোর হিসাবে ২৭ জন, জাতিসংঘের মানবাধিকার দপ্তরের হিসাবে প্রায় ১০০ জন।',
      'Students of the private universities joined the shutdown called that day. The counts of the dead differ. Prothom Alo lists 27, the UN human rights office about 100.'],
    source:'Prothom Alo, 18 July 2025; '+OHCHR+', para. 119'+cited},
  {id:'blackout',about:'event',title:['ইন্টারনেট নেই','No internet'],
    date:['১৮–৩১ জুলাই ২০২৪','18–31 July 2024'],place:['সারা দেশ','The whole country'],
    text:['১৮ জুলাই রাত দেড়টার দিকে মোবাইল ইন্টারনেট বন্ধ হয়, সেদিন রাত সাড়ে আটটার দিকে ব্রডব্যান্ডও। কিছু ব্রডব্যান্ড ফেরে ২৩ জুলাই রাতে, মোবাইল ইন্টারনেট ২৮ জুলাই বিকেলে। সামাজিক যোগাযোগমাধ্যম খোলে ৩১ জুলাই।',
      'Mobile data went off at about 1:30 in the morning of 18 July and broadband at about 8:30 that evening. Some broadband came back on the night of 23 July, mobile data on the afternoon of 28 July. Social media opened again on 31 July.'],
    source:'OONI, 31 July 2025'},
  {id:'july19',about:'event',title:['১৯ জুলাই, শুক্রবার','Friday, 19 July'],
    date:['১৯ জুলাই ২০২৪','19 July 2024'],place:['ঢাকা ও সারা দেশ','Dhaka and the whole country'],
    text:['প্রথম আলোর হিসাবে সেদিন ৫৬ জন নিহত হন, তাঁদের ৪৪ জন ঢাকায়। জাতিসংঘের মানবাধিকার দপ্তরের হিসাবে সংখ্যাটি প্রায় ৩০০। সরকার মধ্যরাত থেকে কারফিউ দেয় এবং সেনাবাহিনী নামায়।',
      'Prothom Alo lists 56 people killed that day, 44 of them in Dhaka. The UN human rights office puts the number at almost 300. The government ordered a curfew from midnight and called out the army.'],
    source:'Prothom Alo, 19 July 2025; AP, 19 July 2024; '+OHCHR+', para. 119'+cited},
  {id:'curfew',about:'event',title:['কারফিউ','The curfew'],
    date:['২০ জুলাই ২০২৪','20 July 2024'],place:['সারা দেশ','The whole country'],
    text:['কারফিউয়ের প্রথম দিন দুপুর ১২টা থেকে ২টা পর্যন্ত কেনাকাটার জন্য বিরতি দেওয়া হয়। সেদিনও মানুষ নিহত হন। ডেইলি স্টার ২১ জনের, প্রথম আলো অন্তত ২৬ জনের খবর দেয়।',
      'On the first day of the curfew people had from noon to 2 pm to buy what they needed. More people were killed that day. The Daily Star reported 21, Prothom Alo at least 26.'],
    source:'The Daily Star, 21 July 2024; Prothom Alo, 24 July 2024; '+EUAA},
  {id:'verdict',about:'event',title:['আপিল বিভাগের রায়','The verdict'],
    date:['২১–২৩ জুলাই ২০২৪','21–23 July 2024'],place:['আপিল বিভাগ, ঢাকা','The Appellate Division, Dhaka'],
    text:['আপিল বিভাগ ৯৩ শতাংশ নিয়োগ মেধার ভিত্তিতে দেওয়ার নির্দেশ দেন। মুক্তিযোদ্ধার সন্তানদের জন্য থাকে ৫ শতাংশ, ক্ষুদ্র নৃগোষ্ঠীর জন্য ১, প্রতিবন্ধী ও তৃতীয় লিঙ্গের মানুষের জন্য ১। ২৩ জুলাই প্রজ্ঞাপন জারি হয়।',
      'The Appellate Division ordered that 93 percent of posts go by merit. Children of freedom fighters keep 5 percent, ethnic minorities 1, and people with disabilities or of the third gender 1. The official notice followed on 23 July.'],
    source:'The Daily Star, 23 July 2024; BSS, 23 July 2024'},
  {id:'red',about:'event',title:['লাল কাপড়','Red cloth'],
    date:['৩০ জুলাই ২০২৪','30 July 2024'],place:['সারা দেশ, অনলাইনে','The whole country, online'],
    text:['সরকার দিনটিকে রাষ্ট্রীয় শোক ঘোষণা করে। আন্দোলনকারীরা তা প্রত্যাখ্যান করে চোখে-মুখে লাল কাপড় বেঁধে ছবি দেওয়ার ডাক দেন। অনেকে নিজের প্রোফাইল ছবি লাল করেন।',
      'The government declared a day of national mourning. The protesters rejected it and asked people to post pictures with red cloth over the eyes and the mouth. Many people turned their profile pictures red.'],
    source:'Prothom Alo, 30 July and 2 August 2024'},
  {id:'august3',about:'event',title:['এক দফা','One demand'],
    date:['৩ আগস্ট ২০২৪','3 August 2024'],place:['কেন্দ্রীয় শহীদ মিনার, ঢাকা','Central Shaheed Minar, Dhaka'],
    text:['বিকেল সাড়ে পাঁচটার দিকে শহীদ মিনারের সমাবেশ থেকে একটিই দাবি জানানো হয়, সরকারের পদত্যাগ। পরদিন থেকে অসহযোগের ডাক দেওয়া হয়।',
      'At about half past five in the afternoon a rally at the Shaheed Minar put forward a single demand, that the government resign. It called for non-cooperation from the next day.'],
    source:'Prothom Alo, 3 August 2024'},
  {id:'august4',about:'event',title:['অসহযোগের প্রথম দিন','The first day of non-cooperation'],
    date:['৪ আগস্ট ২০২৪','4 August 2024'],place:['সারা দেশ','The whole country'],
    text:['অনেক জেলায় সংঘর্ষ হয়। ডেইলি স্টার ৯৩ জন, প্রথম আলো অন্তত ৯৭ জন নিহত হওয়ার খবর দেয়, তাঁদের ১৫ জন সিরাজগঞ্জের এনায়েতপুর থানার পুলিশ সদস্য। সন্ধ্যা ছয়টা থেকে আবার কারফিউ শুরু হয়।',
      'There were clashes in many districts. The Daily Star reported 93 people killed and Prothom Alo at least 97, among them 15 police officers at Enayetpur in Sirajganj. A new curfew began at six in the evening.'],
    source:'The Daily Star, 4 August 2024; Prothom Alo, 4 August 2024'+cited},
  {id:'august5',about:'event',title:['৫ আগস্ট','5 August'],
    date:['৫ আগস্ট ২০২৪','5 August 2024'],place:['ঢাকা','Dhaka'],
    text:['ঢাকার পথে মানুষের ঢল নামে। বেলা দুইটার দিকে প্রধানমন্ত্রী হেলিকপ্টারে চলে যান, জনতা তাঁর সরকারি বাসভবনে ঢুকে পড়ে। জাতিসংঘের মানবাধিকার দপ্তরের হিসাবে শুধু সেদিনই প্রায় ৪০০ মানুষ নিহত হন।',
      'Great crowds moved into Dhaka. At about 2 pm the prime minister left by helicopter and people entered her official residence. The UN human rights office estimates that almost 400 people were killed on that day alone.'],
    source:OHCHR+', para. 53 and p. 33'+cited},
  {id:'objects',about:'ours',title:['ছাতা আর বোতল','An umbrella and a bottle'],
    date:['২০২৬ সালে যেমন দেখা যায়','As shown in 2026'],place:['জাদুঘরের দোতলা','Upper floor of the museum'],
    text:['আসল জাদুঘরের দোতলায় ৫২২ জন নিহত মানুষের স্মৃতিচিহ্ন রাখা আছে। এখানে সেগুলোর কোনো নকল নেই। এই ছাতা, বোতল আর খাতা শুধু আকার, জুলাইয়ের বৃষ্টি আর রাস্তার কথা মনে করিয়ে দিতে।',
      'The upper floor of the real museum keeps mementos of 522 people who were killed. None of them is copied here. This umbrella, bottle and notebook are only shapes, to bring back the rain and the streets of that July.'],
    source:'Prothom Alo, 18 October 2026. The three shapes are ours'},
  {id:'names',about:'ours',title:['নামের দেয়াল','A wall of names'],
    date:['২০২৬ সালে যেমন দেখা যায়','As shown in 2026'],place:['জাদুঘর প্রাঙ্গণ','The museum grounds'],
    text:['প্রথম আলো লিখেছে, আসল স্মৃতিস্তম্ভের মার্বেলে প্রায় ৪ হাজার নাম আছে। শুধু জুলাইয়ে নয়, আগের ১৫ বছরে নিহত মানুষের নামও সেখানে আছে। এই দেয়ালের দাগ পড়া যায় না, পরিবারের অনুমতি ছাড়া আমরা কারও নাম লিখিনি।',
      'Prothom Alo reports about 4,000 names on the marble of the real memorial. They are the names of people killed over fifteen years, not in July alone. The marks on this wall cannot be read, as we write no name without the consent of the family.'],
    source:'Prothom Alo, 5 August 2026. The wall is ours'},
  {id:'dead',about:'event',title:['কতজন মারা গেছেন','How many died'],
    date:['১ জুলাই – ১৫ আগস্ট ২০২৪','1 July – 15 August 2024'],place:['সারা দেশ','The whole country'],
    text:['সব সূত্রের সংখ্যা এক নয়: সরকারি গেজেটে শহীদ হিসেবে আছে ৮৪৩ জনের নাম (মে ২০২৬)। জাতিসংঘের মানবাধিকার দপ্তর বলেছে, নিহতের সংখ্যা ১ হাজার ৪০০ পর্যন্ত হতে পারে, তাঁদের ১২–১৩ শতাংশ শিশু। পুলিশের হিসাবে তাদের ৪৪ জন সদস্যও নিহত হন।',
      'The sources do not agree: the official gazette names 843 people as martyrs (May 2026). The UN human rights office says that as many as 1,400 people may have been killed, 12 to 13 percent of them children. Police figures say that 44 officers were killed as well.'],
    source:'Prothom Alo, 18 July 2026; '+press},
  {id:'injured',about:'event',title:['যাঁরা আহত হয়েছেন','Those who were injured'],
    date:['২০২৪–২০২৬','2024–2026'],place:['সারা দেশ','The whole country'],
    text:['সরকারি তালিকায় আহত ১৪ হাজার ৩৭০ জন (জুলাই ২০২৬)। ২০২৫ সালের জুলাই জাতীয় সনদে লেখা আছে ২০ হাজারের বেশি। জাতিসংঘের প্রতিবেদন বলছে, আহত হয়েছেন কয়েক হাজার মানুষ, বেশির ভাগ নিরাপত্তা বাহিনীর গুলিতে।',
      'The official list has 14,370 injured people (July 2026). The July National Charter of 2025 speaks of more than 20,000. The UN report says that thousands were injured, most of them shot by the security forces.'],
    source:'Prothom Alo, 18 July 2026; July National Charter 2025; '+press},
  {id:'august8',about:'event',title:['অন্তর্বর্তী সরকার','The interim government'],
    date:['৮ আগস্ট ২০২৪','8 August 2024'],place:['বঙ্গভবন, ঢাকা','Bangabhaban, Dhaka'],
    text:['রাত নয়টার দিকে বঙ্গভবনে অন্তর্বর্তী সরকার শপথ নেয়। তার আগের তিন দিন দেশে কোনো মন্ত্রিসভা ছিল না।',
      'At about nine in the evening an interim government was sworn in at Bangabhaban. For three days before that the country had no cabinet.'],
    source:'Prothom Alo, 8 August 2024'},

  // ----- last room and garden -----
  {id:'monsoon',about:'today',title:['মনসুন থিয়েটার','Monsoon Theatre'],
    date:['২০২৬ সালে যেমন দেখা যায়','As shown in 2026'],place:['জাদুঘরের নিচতলা','Ground floor of the museum'],
    text:['আসল জাদুঘরে অনেকের দেখা শেষ হয় মনসুন থিয়েটারে, সেখানে জুলাইয়ের দিনগুলো নিয়ে চলচ্চিত্র দেখানো হয়। এখানে শুধু আলোর বৃষ্টি। কোনো ছবি নেই, গুলির শব্দও নেই।',
      'In the real museum the visit ends for many people in the Monsoon Theatre, with a film about the days of July. Here there is only a rain of light, without pictures and without the sound of shots.'],
    source:'Daily Waadaa, 13 September 2026; Prothom Alo, 18 October 2026'},
  {id:'cells',about:'today',title:['প্রতীকী আয়নাঘর','The symbolic cells'],
    date:['২০২৬ সালে যেমন দেখা যায়','As shown in 2026'],place:['জাদুঘর প্রাঙ্গণের দক্ষিণ পাশ','The southern edge of the grounds'],
    text:['গোপন আটককেন্দ্রের কথা মনে রাখতে জাদুঘরে ২২টি প্রতীকী কক্ষ আছে, মানুষ সেগুলোকে আয়নাঘর নামে চেনে। এখানে মাত্র চারটি, সব খালি, দরজা খোলা।',
      'The museum has 22 symbolic cells in memory of secret detention, a place people know as the house of mirrors. Here there are only four. All are empty and their doors are open.'],
    source:'Prothom Alo English, 27 July 2026; TBS, 6 August 2026'},
  {id:'memorial',about:'today',title:['জুলাই স্মৃতিস্তম্ভ','The July Memorial'],
    date:['২০২৬ সালে যেমন দেখা যায়','As shown in 2026'],place:['জাদুঘর প্রাঙ্গণ','The museum grounds'],
    text:['গোল সাদা মার্বেলে নাম, মাঝখানে ঘাসে ঢাকা ঢিবি; নকশা করেছেন স্থপতি মেরিনা তাবাসসুম। আসল মাঠে আড়াই হাজারের বেশি প্রতীকী কবর। এখানে সংখ্যায় কম, আর ঠিক কোথায় তা প্রকাশিত বর্ণনা থেকে অনুমান করা।',
      'Names on a ring of white marble and grass mounds within, designed by the architect Marina Tabassum. The real field has more than 2,500 symbolic graves. Here there are fewer, and their exact place is our reading of published reports.'],
    source:'Daily Waadaa, 13 September 2026; TBS, 6 August 2026'}
]
export const panelById=Object.fromEntries(panels.map(p=>[p.id,p]))

// Lines somebody may leave in the book. Quiet ones, for any opinion.
export const bookLines=[
  ['দেখে গেলাম।','I came and saw.'],
  ['চুপচাপ ঘুরে দেখলাম।','I walked through quietly.'],
  ['অনেক কিছু জানলাম, যা জানতাম না।','I learned much that I did not know.'],
  ['যাঁরা ফেরেননি, তাঁদের কথা মনে থাকবে।','I will remember those who did not come home.'],
  ['আবার আসব।','I will come again.']]

export const rooms={
  hall:['হলঘর','The hall'],east:['কোটার কথা','The quotas'],call:['কল রুম','The call room'],office:['অফিসঘর','The office'],
  atrium:['আঙিনা','The court'],theatre:['মনসুন থিয়েটার','Monsoon Theatre'],
  first:['১৫–১৬ জুলাই','15–16 July'],second:['১৭–১৮ জুলাই','17–18 July'],dark:['ইন্টারনেট নেই','No internet'],
  third:['১৯–২০ জুলাই','19–20 July'],corridor:['২১–৩০ জুলাই','21–30 July'],august:['৩–৪ আগস্ট','3–4 August'],
  fifth:['৫ আগস্ট','5 August'],memory:['স্মৃতি','Memory'],counted:['নিহত ও আহত','The dead and the injured'],after:['তারপর','Afterwards']}

// The written guide. One quiet line when somebody comes into a room. It says
// which part of the room is known from reports and which part is ours.
export const guide={
  hall:['আলোজ্বলা গ্লোব আর লাল টেলিফোনের কথা খবরে এসেছে। কোথায় কোনটা রাখা, সেটা আমাদের সাজানো।','The lit globe and the red telephone are known from press reports. Where they stand is our arrangement.'],
  east:['এই ঘরটি আমাদের সাজানো। একেকটি ঘনক মানে একেকটি সরকারি পদ, মোট একশোটি।','This room is our own. Each cube stands for one government post, a hundred in all.'],
  call:['মেঝের কাচের নিচে ভাঙা ইট। আসল জাদুঘরেও ভাঙচুরের চিহ্ন এভাবে রাখা হয়েছে।','Broken bricks lie under the glass floor. The real museum keeps traces of the damage in this way too.'],
  office:['সাদা মডেলটি মানচিত্রের মাপ ধরে বানানো। দেয়ালে বাড়িটির তারিখগুলো।','The white model follows the outline on the map. The wall gives the dates of the house.'],
  atrium:['সিঁড়ি দিয়ে উপরে জুলাইয়ের দিনগুলো। গোল ঘরটি মনসুন থিয়েটার, দক্ষিণের দরজা দিয়ে বাগান।','The stairs lead up to the days of July. The round room is the Monsoon Theatre, the south door opens to the garden.'],
  theatre:['মনসুন থিয়েটার। এখানে শুধু আলোর বৃষ্টি, কোনো ছবি নেই।','The Monsoon Theatre. Here there is only falling light, and no pictures.'],
  landing:['দেয়ালে ১ জুলাই থেকে ৫ আগস্ট। রঙিন দিনগুলোর ফলক সামনের ঘরগুলোতে।','The wall runs from 1 July to 5 August. The coloured days have panels in the rooms ahead.'],
  first:['১৬ জুলাই রাতে সব শিক্ষাপ্রতিষ্ঠান বন্ধ ঘোষণা করা হয়। খালি চেয়ারগুলো তার প্রতীক।','On the night of 16 July all schools and universities were ordered to close. The empty chairs stand for that.'],
  second:['টেবিলে একটি আলো মানে একজন মানুষ। হল ছাড়ার বাক্সগুলো আমাদের সাজানো।','On the table one light is one person. The trunks of the emptied halls are our own image.'],
  dark:['১৮ জুলাই রাতে ইন্টারনেট পুরোপুরি বন্ধ হয়ে যায়। নিভে থাকা পর্দাগুলো তার প্রতীক।','On the night of 18 July the internet went off completely. The dead screens stand for that.'],
  third:['চাকতিতে ২৪ ঘণ্টা। উজ্জ্বল অংশটুকু কারফিউর প্রথম দিনের দুই ঘণ্টার বিরতি।','The dial holds 24 hours. The bright part is the two hour break on the first day of the curfew.'],
  corridor:['৩০ জুলাই অনেকে প্রোফাইল ছবি লাল করেছিলেন। লাল চৌকো আর কাপড় সেই দিনের প্রতীক।','On 30 July many people turned their profile pictures red. The red squares and the cloth recall that day.'],
  august:['বন্ধ শাটারগুলো অসহযোগের দিনের প্রতীক। সাজানো আমাদের।','The closed shutters stand for the days of non-cooperation. The arrangement is ours.'],
  fifth:['দেয়ালের দাগগুলো ক্রমে ঘন হয়। কোনো মুখ নেই, শুধু মানুষের ঢলের আভাস।','The strokes on the wall stand closer and closer. There are no faces, only the idea of a great crowd.'],
  memory:['ছাতা, পানির বোতল, খাতা। এগুলো সাধারণ আকার, কারও ব্যক্তিগত জিনিস নয়।','An umbrella, a water bottle, a notebook. They are plain shapes, not anybody’s belongings.'],
  counted:['নিহতের সংখ্যা সব সূত্রে এক নয়। টেবিলে দুই হিসাবই আছে।','The sources do not agree on the number of the dead. The table shows both counts.'],
  after:['শেষ ঘরে একটি ছোট গাছ। পাশের দরজা দিয়ে নামার সিঁড়ি।','The last room holds a young tree. The door beside it leads to the stairs down.']}
export const places=['লাল ইটের পথ গেছে বাড়ির উত্তর দরজায়। নিচতলায় কোটার কথা, কল রুম আর অফিসঘর। উপরতলায় ১৫ জুলাই থেকে ৮ আগস্ট। নেমে মনসুন থিয়েটার, তারপর দক্ষিণের দরজা দিয়ে বাগান: পুকুর, প্রতীকী কক্ষ আর স্মৃতিস্তম্ভ।',
  'The red brick path leads to the north door of the house. On the ground floor are the quotas, the call room and the office. Upstairs the visit runs from 15 July to 8 August. Down again you find the Monsoon Theatre, then the south door to the garden with the pond, the symbolic cells and the memorial.']

export const lines={
  hello:['স্বাগতম। মেঝের পিতলের দাগ ধরে এগোলে পুরোটা দেখা হয়ে যাবে।','Welcome. Follow the brass line in the floor and you will see all of it.'],
  notnow:['এখন ঢোকা যাবে না','You cannot come in now'],
  buy:['টিকিট কাউন্টারে টিকিট নিন','Buy a ticket at the counter'],
  welcome:['জাদুঘরে স্বাগত। লাল ইটের পথ ধরে এগিয়ে যান','Welcome. Follow the red brick path'],
  soon:['আর ৩০ মিনিট পর জাদুঘর বন্ধ হবে','The museum closes in 30 minutes'],
  shut:['জাদুঘর বন্ধ হয়ে গেছে। পশ্চিম গেট দিয়ে বেরিয়ে যান','The museum is closed. Please leave by the west gate'],
  south:['ঢোকার গেট মিরপুর রোডে, পশ্চিম পাশে','The entrance is on Mirpur Road, on the west side'],
  quiet:['আস্তে কথা বলুন','Please speak softly']}

// Everything that is said, under the id by which it can be recorded one day.
// The sound then goes to public/audio/civic/<id>.mp3, and `seconds` with its
// length takes the place of `silent`. Until then a line is a caption only.
const said=(id,who,name,[bn,en])=>({id:'museum-'+id,who,name,bn,en,silent:true})
export const spoken={
  hello:said('hello','কর্মী','Attendant',lines.hello),
  ...Object.fromEntries(Object.entries(guide).map(([room,line])=>[room,said(room,'লিখিত গাইড','Written guide',line)]))}

// Short words on walls and tables. The colours of the groups are those of the cubes.
export const labels={
  name:['জুলাই গণ-অভ্যুত্থান স্মৃতি জাদুঘর','July Mass Uprising Memorial Museum'],
  before:['২০১৮ সালের আগে: ১০০টি পদের ৫৬টি কোটায়','Before 2018: 56 of 100 posts by quota'],
  now:['২৩ জুলাই ২০২৪ থেকে: ১০০টি পদের ৭টি কোটায়','Since 23 July 2024: 7 of 100 posts by quota'],
  groups:[['মুক্তিযোদ্ধার পরিবার','Freedom fighters’ families',0x9b4a2e],['নারী','Women',0xc08a35],['জেলা','Districts',0x4f6f73],
    ['ক্ষুদ্র নৃগোষ্ঠী','Ethnic minorities',0x6f7d3f],['প্রতিবন্ধী','People with disabilities',0x5b4a78],['মেধা','Merit',0xc6c0b2]],
  shares:{before:[['৩০','30'],['১০','10'],['১০','10'],['৫','5'],['১','1'],['৪৪','44']],now:[['৫','5'],null,null,['১','1'],['১','1'],['৯৩','93']]},
  light:['একটি আলো, একজন মানুষ','One light, one person'],
  range:['নেভানো আলো অন্য সূত্রের বাড়তি সংখ্যা','The unlit ones are what another source adds'],
  counts:{july16:['৬ জন','6 people'],july18:['২৭ থেকে প্রায় ১০০ জন','27 to about 100 people'],july19:['৫৬ থেকে প্রায় ৩০০ জন','56 to almost 300 people'],
    august4:['৯৩ থেকে অন্তত ৯৭ জন','93 to at least 97 people'],august5:['প্রায় ৪০০ জন','Almost 400 people'],dead:['৮৪৩ থেকে ১,৪০০ জন পর্যন্ত','843 to as many as 1,400 people']},
  days:['১ জুলাই থেকে ৫ আগস্ট ২০২৪','1 July to 5 August 2024'],july:['জুলাই','July'],august:['আগস্ট','August'],
  curfew:['কারফিউর প্রথম দিন: ২৪ ঘণ্টায় ২ ঘণ্টা ছাড়','First day of the curfew: two free hours in 24'],
  third:['৩ আগস্ট','3 August'],fourth:['৪ আগস্ট','4 August'],
  chalk:['মঙ্গলবার, ১৬ জুলাই ২০২৪','ক্লাস বন্ধ','Tuesday, 16 July 2024  ·  No classes'],
  poles:['৩৬ দিন, ৩৬টি খুঁটি','36 days, 36 poles','১ জুলাই থেকে ৫ আগস্ট ২০২৪। বাগানের এই অংশ আমাদের সাজানো।','1 July to 5 August 2024. This part of the garden is our own arrangement.'],
  up:['উপরতলায় জুলাইয়ের দিনগুলো','Upstairs: the days of July'],out:['বের হওয়ার পথ','Way out'],
  steps:[['১৯৭৩','1973','বাড়ি তৈরির সিদ্ধান্ত','The house is planned'],['৫ আগস্ট ২০২৪','5 August 2024','মানুষ ভেতরে ঢোকে','The crowd enters'],
    ['৫ সেপ্টেম্বর ২০২৪','5 September 2024','জাদুঘর করার সিদ্ধান্ত','The museum is decided'],['১৩ নভেম্বর ২০২৫','13 November 2025','অধ্যাদেশ','The ordinance'],
    ['১০ এপ্রিল ২০২৬','10 April 2026','আইন','The act'],['৫ আগস্ট ২০২৬','5 August 2026','উদ্বোধন','The inauguration']]}
