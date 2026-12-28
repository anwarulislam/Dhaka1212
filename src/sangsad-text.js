// What the visitors' desk by the Parliament gate can tell. Every card names
// its source. Only the walk itself, its hours and the desk are ours.
export const cards=[
  {id:'building',bn:'দালানটি',en:'The building',
    text:['নয়টি ব্লক মিলে একটি দালান। বাইরের আটটি প্রায় ৩৩.৫ মিটার উঁচু, মাঝেরটি প্রায় ৪৭ মিটার। অধিবেশন কক্ষ আছে মাঝের ব্লকে, আর চারদিকের দেয়াল নেমে গেছে সোজা লেকের পানিতে।',
      'Nine blocks make one building. The eight outer ones are about 33.5 m high, the middle one about 47 m. The chamber is in the middle block, and the walls around it stand straight in the lake.'],
    source:'Banglapedia, “Jatiya Sangsad Bhaban”'},
  {id:'years',bn:'দুই দশকের কাজ',en:'Two decades of work',
    text:['স্থপতি মাজহারুল ইসলাম এই কাজের জন্য তাঁর শিক্ষক লুই কানকে আনতে সাহায্য করেন। ১৯৬৪ সালে নির্মাণ শুরু হয়, ১৯৭১ সালে যুদ্ধের জন্য থেমে যায়। উদ্বোধন হয় ২৮ জানুয়ারি ১৯৮২, প্রথম অধিবেশন ১৫ ফেব্রুয়ারি ১৯৮২।',
      'The architect Muzharul Islam helped to bring in his teacher Louis Kahn. Building began in 1964 and stopped for the war in 1971. It was inaugurated on 28 January 1982 and first used for a session on 15 February 1982.'],
    source:'Banglapedia; Wikipedia, “Jatiya Sangsad Bhaban”'},
  {id:'lines',bn:'দেয়ালের সাদা দাগ',en:'The white lines in the walls',
    text:['কংক্রিট ঢালা হয়েছে পাঁচ ফুট করে। প্রতি ধাপের জোড়ায় বসানো হয়েছে ছয় ইঞ্চির সাদা মার্বেলের পট্টি। দাগ গুনে দালানের উচ্চতা মাপা যায়।',
      'The concrete was poured five feet at a time. A six inch strip of white marble covers every joint. Count the lines and you can measure the building.'],
    source:'Knowlton School Library, Ohio State University; ArchEyes'},
  {id:'plaza',bn:'দক্ষিণ প্লাজা',en:'South Plaza',
    text:['দক্ষিণ প্লাজা লাল ইটের, আয়তন ২ লাখ ২৩ হাজার বর্গফুট। চওড়া সিঁড়ি লন থেকে ২০ ফুট ৬ ইঞ্চি ওপরে উঠে মূল দরজায় পৌঁছায়।',
      'South Plaza is laid in red brick and covers 223,000 square feet. Its broad steps climb 20 feet 6 inches from the lawn to the main entrance.'],
    source:'Banglapedia, “Jatiya Sangsad Bhaban”'},
  {id:'closed',bn:'ভেতরে কেন যাওয়া যায় না',en:'Why the inside stays closed',
    text:['মূল ভবনে শুধু অনুমতি পাওয়া মানুষ ঢুকতে পারেন। দল বেঁধে গেলে সংসদ সচিবালয়ের দর্শনার্থী শাখা ঘুরিয়ে দেখায়। এই খেলার হাঁটাপথ আর সময়সূচি আমাদের সাজানো।',
      'Only people with permission may enter the main building. Groups are shown round by the Visitor Branch of the Parliament Secretariat. The walk and its hours in this game are our own arrangement.'],
    source:'BSS, 25 June 2026; Wikipedia, “Jatiya Sangsad Bhaban”'}]
// The guide of the group says some of them aloud. Recordings can be added by
// id, see `spoken` in july-text.js.
// The guide tells three of them on the way. The others are read at the table.
export const spoken=Object.fromEntries(cards.filter(c=>/^(lines|plaza|building)$/.test(c.id)).map(c=>[c.id,{id:'parliament-'+c.id,who:'দর্শনার্থী শাখা',name:'Visitor Branch',bn:c.text[0],en:c.text[1],silent:true}]))
export const lines={
  door:['ভেতরে ঢুকতে সংসদ সচিবালয়ের পাস লাগে','The inside needs a pass from the Parliament Secretariat'],
  gate:['দর্শনার্থী টেবিলে নাম লেখান','Put your name down at the visitors’ table'],
  shut:['আজ আর দল যাবে না · রবি থেকে বৃহস্পতি, ১০টা–১২টা','No more groups today · Sunday to Thursday, 10:00–12:00'],
  off:['শুক্র ও শনিবার বন্ধ · রবি থেকে বৃহস্পতি, ১০টা–১২টা','Closed on Friday and Saturday · Sunday to Thursday, 10:00–12:00'],
  welcome:['পূর্ব গেট খোলা। প্লাজা হয়ে সেতুর মাথা পর্যন্ত যেতে পারেন','The east gate is open. You may walk over the plaza to the end of the bridge'],
  late:['দর্শনের সময় শেষ। পূর্ব গেট দিয়ে বেরিয়ে যান','The visit is over. Please leave by the east gate']}
