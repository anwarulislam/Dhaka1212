// Every spoken line of the election and of the tables at Modhur Canteen, in
// Bangla and in English. The English is a natural subtitle and not a word
// for word version. `who` is a key of `cast` in election-cast.js. Ids stay
// fixed, because a recording is named after them: public/audio/election/<id>.mp3
import {cast} from './election-cast.js'

const group=(id,list)=>list.map(([who,bn,en,mood='calm'],i)=>({id:id+'-'+(i+1),who,bn,en,mood}))
const talk=(id,list)=>({id,lines:group(id,list)})

// The forum. One question, two or three answers, nobody wins outright.
export const questions=[
  talk('q-night',[
    ['sadia','পরীক্ষার আগের রাতেও লাইব্রেরি আটটায় বন্ধ হয়ে যায়। রাত দুইটা পর্যন্ত খোলা রাখবেন কীভাবে?','Even the night before an exam the library shuts at eight. How will you keep it open until two?','asks'],
    ['tithi','তিনটা জিনিস লাগবে। দুইজন বাড়তি কর্মী, আলাদা গেট, আর রাতের বিদ্যুৎ বিল। হিসাব করে এনেছি।','It takes three things: two extra staff, a separate gate and the electricity bill. I have done the sums.','sure'],
    ['wasif','হলে থাকলে জানতেন আপু, রাত এগারোটায় হলের গেট বন্ধ হয়। আগে গেট, তারপর লাইব্রেরি।','If you lived in a hall you’d know the gate shuts at eleven. First the gate, then the library.','dry'],
    ['tithi','ঠিক ধরেছেন। গেটের কথাটা আমার তালিকায় ছিল না। এখন লিখে নিলাম।','Fair point. The gate was not on my list. It is now.','open']]),
  talk('q-list',[
    ['polash','ওয়াসিফ ভাই, গত বছরও সিটের তালিকার কথা বলেছিলেন। সেই তালিকা কই?','Wasif, you promised us a seat list last year too. Where is it?','sharp'],
    ['wasif','পারিনি। সেটা আমার ব্যর্থতা, অন্য কারও না। এবার তারিখ দিচ্ছি: ফল বেরোনোর রাতেই টাঙানো হবে।','I failed. That was me and nobody else. This time there is a date: it goes up on the night of the result.','earnest'],
    ['kashfia','শুধু টাঙালে হবে না। কার পরে কে সিট পাবে, কেন পাবে, সেটাও লিখতে হবে।','Pinning it up is not enough. It has to say who gets the next bed, and why.','quick']]),
  talk('q-bus',[
    ['mouri','আমার টিউশনি শেষ হয় রাত নয়টায়। ততক্ষণে শেষ বাস চলে যায়। একা রিকশায় ফিরতে ভয় লাগে।','My tutoring ends at nine, and by then the last bus is gone. I am scared to go back alone in a rickshaw.','worried'],
    ['umeching','টিএসসি থেকে দুইটা বাস, সাড়ে নয়টা আর সাড়ে দশটায়। বাস আছে, চালক আছে। বদলাবে শুধু সময়সূচি।','Two buses from TSC, half past nine and half past ten. We have the buses and the drivers. Only the timetable has to change.','sure'],
    ['toukir','পরিবহন অফিস কি এটা লিখে দিয়েছে?','Has the transport office put that in writing?','asks'],
    ['umeching','না, শুধু মুখে বলেছে। তাই ভোটের পরদিন সকালে সবার আগে ওদের অফিসে গিয়ে বসব।','No, only by word of mouth. So the morning after the vote I will be sitting in their office.','firm']]),
  talk('q-dal',[
    ['rafsan','ডালের বাটিতে ডাল খুঁজতে হয়। দাম কমিয়ে মান বাড়াবেন, এটা কি আসলেই সম্ভব?','You have to search for lentils in the lentil bowl. Cheaper and better at once, is that really possible?','dry'],
    ['ratul','ডাল নিয়ে আমি একদম সিরিয়াস। দামের বোর্ড থাকবে, পরিমাণ লেখা থাকবে, সপ্তাহে দুই দিন ডিম।','I am dead serious about lentils. A price board, the portion written on it, and egg twice a week.','warm'],
    ['umeching','আপনার চাচাতো ভাই এই ক্যান্টিনে সবজি দেন। সেটা আগে বলা উচিত ছিল।','Your cousin sells vegetables to this canteen. You should have told us that first.','firm'],
    ['ratul','দেন, ঠিক কথা। আমি জিতলে দরপত্র সবার সামনে খোলা হবে। ভাইয়েরটাও।','He does, that’s true. If I win, the tenders are opened in front of everybody. His too.','earnest']]),
  talk('q-print',[
    ['lamia','এই সেমিস্টারে শুধু প্রিন্ট করাতেই আটশো টাকা গেছে আমার। এটা কি কমানো যায়?','Printing alone cost me eight hundred taka this semester. Can that come down?','worried'],
    ['kashfia','যায়। পাতায় দুই টাকা, সঙ্গে রসিদ। আজকের তিন টাকার দুইটা কাগজ, একটা লাভ।','It can. Two taka a page, with a receipt. Of the three we pay today, one is pure profit.','quick'],
    ['tithi','কাগজ, কালি, মেরামত, তিনটা খরচ। বাকি টাকাটা আসবে কোথা থেকে?','Paper, ink, repairs: three costs. Where does the rest of the money come from?','asks'],
    ['kashfia','সেটা… উন্নয়ন ফি থেকে চাইব। না দিলে ওই ফির হিসাবটা দেখতে চাইব।','That… we ask for it from the development fee. If they refuse, we ask to see where that fee goes.','caught']]),
  talk('q-field',[
    ['joyonto','বিকেলে মাঠে গেলে দেখি বাইরের লোক খেলছে। আমরা খেলব কখন?','Every afternoon there are outsiders on the field. When do we get to play?','sharp'],
    ['toukir','সন্ধ্যায়! বাতি থাকবে, সময় ভাগ করা থাকবে, আর মেয়েদের খেলার আলাদা সময় থাকবে।','In the evening! There will be lights, fixed time slots, and hours kept for women.','bright'],
    ['kashfia','তৌকির ভাই, সময় ভাগ করার মিটিংটাতেই তো আপনি আসেননি।','Toukir, you missed the very meeting about those time slots.','dry'],
    ['toukir','প্র্যাকটিস ছিল… আচ্ছা, দোষ মানছি। পরেরটায় থাকব, সময়মতো।','There was practice… all right, guilty. I will be at the next one, and on time.','caught']]),
  talk('q-lift',[
    ['nipun','আমি হুইলচেয়ারে চলি। ক্লাস দোতলায়, লিফট নষ্ট তিন মাস ধরে। কে দেখবে এটা?','I use a wheelchair. My class is upstairs and the lift has been broken for three months. Who will see to it?','sharp'],
    ['umeching','ক্লাস নিচতলায় আনা যায় কালই। লিফট সারাতে সময় লাগবে। দুইটাই লিখিত চাইব।','The class can move downstairs tomorrow. The lift will take time. I will ask for both in writing.','firm'],
    ['wasif','হলেও তাই। নিচতলার চারটা সিট আলাদা থাকবে, তালিকায় সেটা লেখা থাকবে।','The same in the halls. Four beds on the ground floor stay reserved, and the list will say so.','earnest']]),
  talk('q-clubs',[
    ['shanta','খেলার ক্লাব টাকা পায়, নাটকের ক্লাব পায় না। এটা কি ঠিক?','The sports club gets money and the drama club does not. Is that right?','sharp'],
    ['toukir','না, ঠিক না। সব ক্লাব একই ফরমে আবেদন করবে, আর সভার দরজা খোলা থাকবে।','No, it isn’t. Every club applies on the same form, and the door of the meeting stays open.','open'],
    ['ratul','সভায় শিঙাড়া থাকলে লোকও আসবে, গ্যারান্টি।','And if there is shingara at the meeting, people will even come. Guaranteed.','warm']]),
  talk('q-find',[
    ['imtiaz','ভোটের আগে সবাইকে পাওয়া যায়। জিতে গেলে আপনাদের পাব কোথায়?','Before a vote you are all easy to find. Once you have won, where do we find you?','dry'],
    ['tithi','ডাকসু অফিসে, রবি থেকে বৃহস্পতি, তিনটা থেকে পাঁচটা। সময়টা দরজায় লেখা থাকবে।','In the DUCSU office, Sunday to Thursday, three to five. The hours will be on the door.','sure'],
    ['wasif','আমি হলের ক্যান্টিনেই থাকি। প্লেট হাতে একটা ডাক দিলেই হবে।','I am always in the hall canteen. Pick up a plate and give me a shout.','warm']]),
  talk('q-room',[
    ['tahmid','আমি প্রথম বর্ষের। এক রুমে একুশ জন থাকি। কবে একটা খাট পাব, কেউ বলতে পারেন?','I am in first year. Twenty-one of us share a room. Can anybody tell me when I will get a bed?','shy'],
    ['wasif','তারিখ নিয়ে মিথ্যা বলব না। তবে তালিকায় আপনার নম্বর কত, সেটা প্রথম রাতেই জানবেন।','I won’t lie to you about a date. But on the first night you will know your number on the list.','earnest'],
    ['umeching','একুশ জনের রুম মানে একুশ জনেরই ঘুম নষ্ট। খাট কোনো দয়া না, এটা প্রাপ্য।','Twenty-one in a room means nobody sleeps. A bed is not a favour. It is owed to you.','firm']]),
  talk('q-form',[
    ['ripa','ফরম পূরণের শেষ দিনে সার্ভার বন্ধ, তারপর আমাকেই জরিমানা। দোষটা কার?','On the last day for the exam form the server went down, and then I was fined. Whose fault was that?','sharp'],
    ['kashfia','সার্ভার বন্ধ তো জরিমানাও বন্ধ। এক লাইনের নিয়ম, আজই লেখা যায়।','No server, no fine. It’s a rule of one line. We could write it today.','quick'],
    ['tithi','আর দ্বিতীয়ত, শেষ তারিখ যেন কখনো ছুটির দিনে না পড়ে।','And secondly, the last day must never fall on a holiday.','sure']]),
  talk('q-dogs',[
    ['tomal','ক্যাম্পাসের কুকুরগুলোর কথা কেউ বলে না। ওরা খাবে কী?','Nobody ever mentions the campus dogs. What are they supposed to eat?','asks'],
    ['ratul','প্লেটের হাড় আলাদা বালতিতে যাবে। ওদের ভোট থাকলে আমি এমনিতেই জিততাম।','The bones go into a separate bucket. If they had a vote I would have won already.','warm'],
    ['toukir','টিকা দেওয়ার দিন আমাকে ডাকবেন। দৌড়াতে পারি, ধরতেও পারি।','Call me on vaccination day. I can run, and I can catch.','bright']]),
  talk('q-lamps',[
    ['shanta','লাইব্রেরি থেকে হলে ফেরার রাস্তায় তিনটা বাতি নষ্ট। মাসের পর মাস অন্ধকার।','Three lamps are out on the path from the library to the halls. It has been dark for months.','worried'],
    ['umeching','বাতির নম্বর লিখে এনেছি: চার, নয় আর বারো। কাল বিদ্যুৎ শাখায় জমা দেব, জিতি বা না জিতি।','I have written down the numbers: four, nine and twelve. They go to the electrical section tomorrow, whether I win or not.','firm'],
    ['tithi','রাতের লাইব্রেরি চাইলে রাস্তায় আলোও চাই। এটা আমার তালিকার চার নম্বর।','If we want a night library we need light on the path. That is number four on my list.','sure']]),
  talk('q-paper',[
    ['polash','আপনাদের লিফলেটে রাস্তা ভরে গেছে। এগুলো পরিষ্কার করবে কে?','The paths are covered with your leaflets. Who is going to clean that up?','dry'],
    ['ratul','ভোটের পরদিন সকালে আমি ঝাড়ু নিয়ে নামব। বিশ্বাস না হলে ছবি তুলে রাখবেন।','The morning after the vote I will be out with a broom. If you don’t believe me, bring a camera.','warm'],
    ['kashfia','আমি কম ছাপিয়েছি। আধা পাতায়, দুই পিঠে।','I printed fewer. Half a page, both sides.','quick']]),
  talk('q-lose',[
    ['sadia','একটা সোজা প্রশ্ন। হেরে গেলে কী করবেন?','A simple question. What will you do if you lose?','asks'],
    ['toukir','প্র্যাকটিসে যাব। না, সত্যি বলছি: যে জিতবে, মাঠের কাগজপত্র তাকে গুছিয়ে দেব।','Go to practice. No, honestly: whoever wins, I will get the papers for the field ready for them.','bright'],
    ['umeching','একই কাজ করব। বাসের দাবিটা আমার চেয়ে বড়।','The same work. The buses matter more than I do.','firm'],
    ['kashfia','যে জিতবে তার কাছে হিসাব চাইব। প্রতি মাসে।','I will ask the winner for the accounts. Every month.','dry']]),
  talk('q-class',[
    ['imtiaz','ক্লাস হয় না, অথচ উপস্থিতির নম্বর কাটা যায়। এটা নিয়ে কথা বলার সাহস আছে কারও?','Classes don’t take place, and we still lose marks for attendance. Does anybody dare to speak about that?','sharp'],
    ['kashfia','আছে। রুটিনের পাশে লেখা থাকবে ক্লাস হয়েছে কি না। কারও বদনাম না, শুধু তারিখ।','I do. Next to the timetable we write whether the class was held. No insults, only dates.','quick'],
    ['wasif','আর যে স্যাররা রাত জেগে খাতা দেখেন, তাঁদের কথাও লেখা থাকবে।','And we also write about the teachers who sit up at night marking our papers.','warm']]),
  talk('q-complain',[
    ['tahmid','হলে কারও বিরুদ্ধে অভিযোগ করলে নামটা জানাজানি হয়ে যায়। তাই কেউ কিছু বলে না।','If you complain about somebody in the hall, your name gets around. So nobody says anything.','shy'],
    ['wasif','নাম ছাড়া অভিযোগের বাক্স থাকবে, চাবি থাকবে হাউস টিউটরের কাছে। আমিও একদিন চুপ করে ছিলাম।','There will be a box for complaints without names, and the house tutor keeps the key. I kept quiet once too.','earnest'],
    ['umeching','আর জবাব আসবে নোটিশ বোর্ডে, সাত দিনের মধ্যে।','And the answer goes on the notice board within seven days.','firm']]),
  talk('q-toilet',[
    ['lamia','পুরো ভবনে মেয়েদের টয়লেট একটা, তিনতলায়, তাও তালা মারা। এটা কারও চোখে পড়ে না?','There is one women’s toilet in the whole building, on the third floor, and it is locked. Has nobody noticed?','sharp'],
    ['kashfia','চাবি নিয়ে লুকোচুরি বন্ধ হবে। প্রতি তলায় একটা, সাবান আর পানিসহ।','No more hide and seek with the key. One on every floor, with soap and water.','quick'],
    ['tithi','হিসাব করেছি। চারটা দরজা আর দুইটা পাইপের কাজ। এটা কোনো মহাপ্রকল্প না।','I have worked it out. Four doors and two pipes. It is hardly a grand project.','sure']])
]
export const opening=[
  talk('f-open1',[['host','শুভ বিকেল। নিয়ম একটাই: প্রশ্ন ছোট, উত্তর আরও ছোট। মাইক সবার জন্য খোলা।','Good afternoon. There is one rule: short questions, shorter answers. The microphone is open to everybody.','bright']]),
  talk('f-open2',[['host','ছয়জন প্রার্থী, একটা মাইক। আগে প্রশ্ন, হাততালি পরে। শুরু করি।','Six candidates and one microphone. Questions first, applause later. Let’s begin.','bright']]),
  talk('f-open3',[['host','বসার জায়গা না পেলে সিঁড়িতে বসেন, গাছের নিচে দাঁড়ান। প্রশ্ন থাকলে হাত তোলেন।','If there is no chair left, take the steps or the shade of the tree. If you have a question, raise your hand.','warm']])
]
export const links=group('f-link',[
  ['host','ধন্যবাদ। পেছনের সারি থেকে একজন বলেন।','Thank you. Somebody from the back row, please.','quick'],
  ['host','এবার অন্য পাশ থেকে একটা প্রশ্ন নিই।','Let’s take one from the other side.','quick'],
  ['host','মাইকটা একটু মুখের কাছে ধরেন, হ্যাঁ, এবার বলেন।','Hold the microphone a little closer. Yes, go on.','warm'],
  ['host','আচ্ছা, পরের প্রশ্ন। যিনি অনেকক্ষণ হাত তুলে আছেন।','All right, next. You there, your hand has been up for a while.','quick'],
  ['host','থামেন, থামেন, একজন একজন করে। প্রশ্ন আসুক।','Hold on, one at a time. Let’s hear a question.','dry'],
  ['host','সময় কমে আসছে। সংক্ষেপে বলেন, প্লিজ।','We are running short of time. Briefly, please.','quick'],
  ['host','এই উত্তরটা আমি লিখে রাখলাম। পরের জন।','I have written that answer down. Next.','dry'],
  ['host','হাততালি পরে। আপনার প্রশ্নটা বলেন।','Applause later. Your question, please.','dry']])
export const closing=[
  talk('f-close1',[['host','আজ এখানেই শেষ। কাল সকাল নয়টা থেকে বিকেল চারটা ভোট। কাকে দেবেন, সেটা নিজের কাছে রাখবেন।','That’s all for today. You can vote tomorrow from nine to four. Whom you choose stays with you.','warm']]),
  talk('f-close2',[['host','ধন্যবাদ সবাইকে। চেয়ারগুলো একটু গুছিয়ে দিয়ে যাবেন। কাল ভোটে দেখা হবে।','Thank you, everybody. Please stack your chair before you go. See you at the vote tomorrow.','warm']])
]

// Candidates going from table to table at Modhur, two scenes each.
export const tables={
  tithi:[talk('t-tithi1',[['tithi','একটু বিরক্ত করি? তিনটা কথা, চা শেষ হওয়ার আগেই।','May I bother you? Three points, before your tea is finished.','bright'],['rafsan','আপু, দুইটা বলেন। চা ঠান্ডা হয়ে যাচ্ছে।','Make it two. My tea is getting cold.','dry'],['tithi','আচ্ছা, দুইটা। রাত দুইটা পর্যন্ত লাইব্রেরি, আর সবার জন্য বসার জায়গা।','Two, then. The library open until two, and a chair for everybody.','warm']]),
    talk('t-tithi2',[['shanta','হলে কোনো দিন থেকেছেন আপনি?','Have you ever lived in a hall?','sharp'],['tithi','না, বাসা থেকে আসি। তাই আজ রাতে আপনাদের হলে যাব, দেখে আসব।','No, I come from home. So tonight I am going to your hall to see for myself.','open'],['shanta','আসেন। তবে খেয়ে আসবেন।','Do come. But eat first.','dry']])],
  wasif:[talk('t-wasif1',[['wasif','আমি ওয়াসিফ। গত বছর একটা কথা দিয়ে রাখতে পারিনি, সেটা দিয়েই শুরু করি।','I’m Wasif. Last year I made a promise and did not keep it. Let me begin with that.','earnest'],['polash','তাহলে এবার বিশ্বাস করব কেন?','Then why should we believe you now?','sharp'],['wasif','করবেন না। ফলের রাতে দেয়ালে তালিকা না দেখলে আমাকে ডেকে জিজ্ঞেস করবেন।','Don’t. If there is no list on the wall on the night of the result, call me and ask.','earnest']]),
    talk('t-wasif2',[['tahmid','ভাই, তালিকায় প্রথম বর্ষের নাম থাকবে তো?','Will first-year students be on the list too?','shy'],['wasif','প্রথম পাতায়। দূরের জেলা থেকে যারা এসেছে, তারা সবার আগে।','On the first page. Those who came from far away come before anybody else.','warm'],['tahmid','আমার বাড়ি পঞ্চগড়।','I’m from Panchagarh.','shy']])],
  umeching:[talk('t-umeching1',[['umeching','সময়সূচিটা দেখেন। সাড়ে নয়টা, সাড়ে দশটা। থামবে চার জায়গায়।','Have a look at the timetable. Half past nine, half past ten. Four stops.','sure'],['mouri','মিরপুরের বাসও থাকবে?','Will there be one for Mirpur?','asks'],['umeching','প্রথমে মিরপুর আর উত্তরা। বাকিটা গুনে দেখে।','Mirpur and Uttara first. The others once we have counted how many need them.','firm']]),
    talk('t-umeching2',[['imtiaz','পরিবহন অফিস তো কাউকে পাত্তা দেয় না।','The transport office never listens to anybody.','dry'],['umeching','একজনকে দেয় না। দুই হাজার স্বাক্ষর নিয়ে গেলে দেবে। আপনারটা দেবেন?','Not to one person. To two thousand signatures it will. May I have yours?','firm'],['imtiaz','কলমটা দেন।','Give me the pen.','warm']])],
  ratul:[talk('t-ratul1',[['ratul','খেতে খেতে শোনেন, উঠতে হবে না। এই ডালটা কেমন?','Keep eating, no need to get up. How is that dal?','warm'],['rafsan','ডাল? কোন ডাল?','Dal? What dal?','dry'],['ratul','ঠিক এই কথাটাই বলতে এসেছি।','That is exactly what I came to talk about.','warm']]),
    talk('t-ratul2',[['lamia','আপনার ভাই নাকি এখানে সবজি দেন?','I hear your cousin sells vegetables here?','sharp'],['ratul','দেন। তাই দামের বোর্ডটা আমি চাই সবচেয়ে বড় অক্ষরে।','He does. That is why I want the price board in the biggest letters you can find.','earnest'],['mama','অক্ষর বড় হলে আমার জন্যও ভালো, চশমা লাগে না।','Big letters suit me too. I won’t need my glasses.','warm']])],
  kashfia:[talk('t-kashfia1',[['kashfia','এক পাতা তিন টাকা, মাসে দেড়শো পাতা, বছরে পাঁচ হাজার চারশো। কেউ হিসাব করেছেন কোনো দিন?','Three taka a page, a hundred and fifty pages a month, five thousand four hundred a year. Has anybody ever added that up?','quick'],['imtiaz','আপা, আমি শুধু পাস করতে চাই।','I just want to pass my exams.','dry'],['kashfia','পাস করতেও প্রিন্ট লাগে।','You need printouts for that as well.','quick']]),
    talk('t-kashfia2',[['sadia','সব ঠিক আছে, কিন্তু টাকাটা দেবে কে?','All very well, but who is going to pay?','asks'],['kashfia','ভালো প্রশ্ন। উত্তরটা অর্ধেক তৈরি, বাকি অর্ধেক কাল ভোটের আগেই পাবেন।','Good question. I have half of an answer. You get the other half before you vote tomorrow.','caught'],['sadia','অর্ধেক উত্তরে অর্ধেক ভোট!','Half an answer gets half a vote!','warm']])],
  toukir:[talk('t-toukir1',[['toukir','দুই মিনিট বসি? আবার প্র্যাকটিসে যেতে হবে।','Can I sit for two minutes? Then I’m off to practice again.','bright'],['shanta','কালকের মিটিংয়েও এই কথা বলেছিলেন।','You said that at yesterday’s meeting too.','dry'],['toukir','ঠিক। আচ্ছা, আজ পাঁচ মিনিট বসলাম। ফোনও বন্ধ।','True. All right, five minutes today. And my phone is off.','caught']]),
    talk('t-toukir2',[['mouri','মেয়েদের জন্য আলাদা সময়টা কি কাগজে লেখা আছে?','Are the hours for women written down anywhere?','asks'],['toukir','আছে। রবি, মঙ্গল, বৃহস্পতি, সাতটা থেকে আটটা। কোচও মেয়ে।','They are. Sunday, Tuesday, Thursday, seven to eight. The coach is a woman as well.','sure'],['mouri','তাহলে র‍্যাকেটটা বের করি।','Then I will dig out my racket.','warm']])]
}
// On the paths, with a bundle of paper in one hand.
export const leaflets=Object.fromEntries([
  ['tithi','লাইব্রেরি রাত দুইটা পর্যন্ত। তিনটা কারণ লেখা আছে, একটু পড়বেন।','The library until two. There are three reasons on it, do read them.','bright'],
  ['wasif','সিটের তালিকা সবার সামনে। গত বছরের ভুলটাও লেখা আছে এতে।','The seat list in the open. It mentions last year’s mistake as well.','earnest'],
  ['umeching','রাতের বাসের সময়সূচি। পেছনে স্বাক্ষরের জায়গা আছে।','The timetable for the late buses. There is space for a signature on the back.','sure'],
  ['ratul','ভালো ডাল, লেখা দাম। কাগজটা ফেলবেন না, পেছনে রান্নার রেসিপি।','Better dal, prices in writing. Don’t throw it away, there’s a recipe on the back.','warm'],
  ['kashfia','প্রিন্ট দুই টাকা, রসিদসহ। হিসাবটা নিজে মিলিয়ে দেখেন।','Two taka a page, with a receipt. Check the sums yourself.','quick'],
  ['toukir','সন্ধ্যায় বাতি, সবার জন্য খেলা। আজ বিকেলে নেট টাঙাব, আসেন।','Lights in the evening, games for all. We put the net up this afternoon, come along.','bright']
].map(([who,bn,en,mood])=>[who,{id:'l-'+who,who,bn,en,mood}]))

// Handing in the forms, and a short exchange in the office.
export const nominations={
  officer:group('n-officer',[['officer','ফরম, ছবি, হলের পরিচয়পত্র। সব ঠিক আছে। এখানে সই করেন।','Form, photograph, hall card. All in order. Sign here.','calm'],['officer','নামের বানানটা একবার দেখে নেন। ব্যালটে এভাবেই ছাপা হবে।','Check the spelling of your name. This is how it goes on the ballot.','calm'],['officer','প্রস্তাবক আর সমর্থকের সইও লাগবে। ধন্যবাদ, হয়ে গেছে।','I need your proposer and your seconder as well. Thank you, that’s done.','calm']]),
  reply:Object.fromEntries([
    ['tithi','সব কাগজ তিন কপি করে এনেছি।','I brought three copies of everything.','sure'],['wasif','গত বছর এই ফরমেই ভুল করেছিলাম। এবার দুবার পড়েছি।','I made a mistake on this form last year. This time I read it twice.','warm'],
    ['umeching','“উমেচিং”, চ-এ হ্রস্ব ই-কার। হ্যাঁ, ঠিক আছে।','“Umeching”, with a short i. Yes, that’s right.','sure'],['ratul','ফরমে ডালের দাগ লেগে গেছে, সমস্যা হবে?','There is a dal stain on it. Is that a problem?','caught'],
    ['kashfia','জমা ফির রসিদটা দেবেন, প্লিজ।','I’d like a receipt for the fee, please.','quick'],['toukir','দেরি হয়নি তো? সোজা মাঠ থেকে আসছি।','I’m not late, am I? I came straight from the field.','bright']
  ].map(([who,bn,en,mood])=>[who,{id:'n-'+who,who,bn,en,mood}])),
  desk:[talk('n-desk1',[['ripa','ব্যালট পেপারে প্রার্থীর ছবি থাকবে না?','Won’t there be photographs on the ballot?','asks'],['officer','না। নম্বর আর নাম। ঘরের ভেতরে গোল দাগ ভরাট করবেন।','No. A number and a name. You fill in the circle.','calm']]),
    talk('n-desk2',[['tomal','আমার হল দূরে। এখানে ভোট দেওয়া যাবে?','My hall is far away. Can I vote here?','asks'],['officer','চার জায়গার যেকোনোটায়। তবে একবারই, আঙুলে কালি পড়বে।','At any of the four places. But only once. Your finger gets the ink.','calm']])]
}

export const poll={
  hello:group('p-hello',[['officer','ভোট দিতে এসেছেন, না দেখতে? দুইটাই ঠিক আছে।','Have you come to vote or to watch? Both are fine.','warm']]),
  refuse:group('p-refuse',[['officer','ঠিক আছে। ভেতরে দাঁড়িয়ে দেখতে পারেন, শুধু বুথের দিকে যাবেন না।','That’s fine. You may stand inside and watch, only keep away from the booths.','warm']]),
  paper:group('p-paper',[['officer','এই আপনার ব্যালট। বুথে একা যাবেন, ভাঁজ করে বাক্সে ফেলবেন।','Here is your ballot. Go into the booth alone, fold it, and put it in the box.','calm']]),
  done:group('p-done',[['officer','আঙুলটা দেন। কালি শুকাতে এক মিনিট লাগে। ধন্যবাদ।','Your finger, please. The ink dries in a minute. Thank you.','warm']]),
  again:group('p-again',[['officer','আপনার আঙুলে কালি আছে। একজন, একবার।','There is ink on your finger. One person, one vote.','warm']]),
  shut:group('p-shut',[['officer','চারটা বাজে। বাক্স সিল করা হলো। সময় লিখে রাখেন।','It is four o’clock. The box is sealed. Write down the time.','calm']]),
  steward:group('p-steward',[['guard','লাইনটা একটু দেয়াল ঘেঁষে দাঁড়ান। পরিচয়পত্র হাতে রাখেন।','Please keep the line close to the wall, and have your card ready.','calm'],['guard','তাড়াহুড়া নাই, চারটা পর্যন্ত সময় আছে।','No need to rush. We are open until four.','warm']]),
  queue:[talk('p-queue1',[['ripa','কাকে দেবে, ঠিক করেছ?','Have you decided whom to vote for?','asks'],['joyonto','করেছি। কিন্তু বলব না, এটাই তো নিয়ম।','I have. But I won’t tell you. That’s the whole idea.','dry']]),
    talk('p-queue2',[['mouri','কলম আনিনি, ভেতরে পাব?','I forgot my pen. Will there be one inside?','worried'],['sadia','সুতা দিয়ে বাঁধা কলম আছে। চুরি যাওয়ার ভয়ে।','There’s one on a string. So that nobody walks off with it.','dry']]),
    talk('p-queue3',[['tahmid','জীবনের প্রথম ভোট। হাত কাঁপছে।','My first vote ever. My hand is shaking.','shy'],['imtiaz','আমারও কেঁপেছিল। ভালো লক্ষণ।','So did mine. That is a good sign.','warm']]),
    talk('p-queue4',[['rafsan','যে লম্বা লাইন, এতক্ষণে একটা শিঙাড়া খাওয়া হয়ে যেত।','A queue this long, I could have eaten a shingara by now.','dry'],['lamia','খেয়ে এসো, জায়গা রাখছি।','Go and eat. I’ll keep your place.','warm']])]
}
export const count={
  open:group('c-open',[['chief','সিলটা সবাই দেখে নেন। অক্ষত আছে। এবার বাক্স খুলছি।','Everybody, please look at the seal. It is unbroken. I am opening the box now.','calm']]),
  read:group('c-read',[['clerk','এই বান্ডিলে একশো। আবার গুনছি… একশো। ঠিক আছে।','A hundred in this bundle. Counting again… a hundred. Correct.','calm'],['clerk','দুই নম্বর, এক দাগ। পাঁচ নম্বর, এক দাগ।','Number two, one stroke. Number five, one stroke.','calm'],['clerk','এই পাতায় দুইটা গোল ভরাট। বাতিল। সবাই দেখলেন তো?','Two circles filled in on this one. Spoilt. Has everybody seen it?','calm'],['clerk','এই বান্ডিলটা শেষ। পরেরটা দেন।','That bundle is done. Pass me the next one.','calm']]),
  watch:[talk('c-watch1',[['polash','এত কাছাকাছি! নখ আর থাকল না।','It’s so close! I have no fingernails left.','worried'],['shanta','গোনা এখনো শেষ হয়নি। একটু বসো।','They aren’t done counting. Sit down for a bit.','dry']]),
    talk('c-watch2',[['joyonto','এক দাগে একশো ভোট, না?','One stroke is a hundred votes, right?','asks'],['ripa','হ্যাঁ। পাঁচটায় এক আঁটি। ওই যে, আরেকটা হলো।','Yes. Five make a bundle. Look, there goes another.','bright']])]
}
export const result={
  intro:group('r-intro',[['chief','সবাই একটু শান্ত হন। চার কেন্দ্রের গণনা শেষ। ফল পড়ছি।','Quiet, please, everybody. All four places have been counted. I am reading the result.','calm']]),
  tie:group('r-tie',[['chief','দুইজনের ভোট একেবারে সমান। দুবার গোনা হয়েছে। নিয়ম মেনে সবার সামনে লটারি হলো।','Two candidates have exactly the same number. We counted twice. As the rules say, lots were drawn in front of everybody.','calm']]),
  name:Object.fromEntries([
    ['tithi','নির্বাচিত হয়েছেন এক নম্বর, তিথি হালদার।','Elected: number one, Tithi Halder.'],['wasif','নির্বাচিত হয়েছেন দুই নম্বর, ওয়াসিফ তালুকদার।','Elected: number two, Wasif Talukder.'],
    ['umeching','নির্বাচিত হয়েছেন তিন নম্বর, উমেচিং মারমা।','Elected: number three, Umeching Marma.'],['ratul','নির্বাচিত হয়েছেন চার নম্বর, রাতুল দেবনাথ।','Elected: number four, Ratul Debnath.'],
    ['kashfia','নির্বাচিত হয়েছেন পাঁচ নম্বর, কাশফিয়া জামান।','Elected: number five, Kashfia Zaman.'],['toukir','নির্বাচিত হয়েছেন ছয় নম্বর, তৌকির আনাম।','Elected: number six, Toukir Anam.']
  ].map(([id,bn,en])=>[id,{id:'r-'+id,who:'chief',bn,en,mood:'calm'}])),
  thanks:{
    tithi:talk('w-tithi',[['tithi','ধন্যবাদ। প্রথমত, যাঁরা আমাকে ভোট দেননি, তাঁদেরও। দ্বিতীয়ত, লাইব্রেরি আজ রাত দুইটা পর্যন্ত।','Thank you. First, that goes for those who did not vote for me too. Second, the library is open until two tonight.','bright'],['tithi','তৃতীয়টা কাল বলব। আজ একটু ঘুমাতে চাই।','The third point comes tomorrow. Tonight I would like some sleep.','warm']]),
    wasif:talk('w-wasif',[['wasif','বেশি কথা বলব না। তালিকাটা এইমাত্র অফিসের দেয়ালে টাঙিয়ে এসেছি। যান, দেখে নেন।','I won’t say much. I have just pinned the list to the office wall. Go and look.','earnest'],['wasif','এক বছর দেরি হলো। সেটার জন্য দুঃখিত।','It is a year late. I am sorry for that.','earnest']]),
    umeching:talk('w-umeching',[['umeching','ধন্যবাদ। প্রথম বাস আজ রাত সাড়ে নয়টায়, টিএসসি থেকে। কাগজটা এখন লিখিত।','Thank you. The first bus leaves TSC at half past nine tonight. It is in writing now.','firm'],['umeching','খালি যেন না যায়, সেটা আপনাদের দায়িত্ব।','Seeing that it doesn’t leave empty is up to you.','warm']]),
    ratul:talk('w-ratul',[['ratul','কাল দুপুরে মধুতে আসেন। ডালে ডাল থাকবে, কথা দিলাম।','Come to Modhur tomorrow at noon. There will be lentils in the lentils, I promise.','warm'],['ratul','আর দরপত্র খোলা হবে সবার সামনে। ভাইয়ার মন খারাপ হলে হোক।','And the tenders get opened in public. If my cousin sulks, he sulks.','earnest']]),
    kashfia:talk('w-kashfia',[['kashfia','ছয় হাজার নয়, একটা ভোট দিয়েই হিসাব শুরু হয়। আজ থেকে প্রিন্ট দুই টাকা।','Every sum begins with a single vote. From today a page costs two taka to print.','quick'],['kashfia','টাকা কোথা থেকে আসছে, সেটা সোমবার দেয়ালে টাঙাব। এবার পুরো উত্তর।','Where the money comes from goes up on the wall on Monday. The whole answer this time.','open']]),
    toukir:talk('w-toukir',[['toukir','ধন্যবাদ! বাতি জ্বলবে, নেট টাঙানো আছে। কে খেলবেন?','Thank you! The lights are coming on and the net is up. Who is playing?','bright'],['toukir','আর হ্যাঁ, কাল সকালের মিটিংয়ে আমি সবার আগে থাকব।','And yes, tomorrow morning I will be the first one at the meeting.','caught']])},
  loser:group('r-loser',[['polash','আমি অন্যজনকে দিয়েছিলাম। তবু হাততালি দিলাম।','I voted for somebody else. I still clapped.','warm'],['lamia','কথাগুলো লিখে রেখেছি। এক মাস পরে মিলিয়ে দেখব।','I wrote it all down. In a month I will check.','dry']])
}
// The days after. One person is glad, somebody else has a question.
export const after={
  library:[talk('a-library',[['sadia','কাল রাত দেড়টা পর্যন্ত পড়েছি। চারপাশে চল্লিশ জন!','I read until half past one last night. There were forty of us!','bright'],['joyonto','রাতে চায়ের দোকানটাও খোলা থাকলে পুরোটা হতো।','Now if the tea stall stayed open too, it would be perfect.','warm']])],
  seats:[talk('a-seats',[['tahmid','তালিকায় আমার নম্বর একশো বারো। অন্তত জানি এখন।','I am number one hundred and twelve on the list. At least I know now.','warm'],['polash','কেউ টপকালে সবাই দেখবে। এটাই আসল লাভ।','If anybody jumps the queue, everybody sees it. That’s the real gain.','sure']])],
  buses:[talk('a-buses',[['mouri','কাল রাতের বাসে ছাব্বিশ জন ছিলাম। আম্মু শুনে খুশি।','There were twenty-six of us on last night’s bus. My mother is relieved.','warm'],['imtiaz','সাড়ে দশটারটা দশ মিনিট দেরি করেছে। লিখে রেখেছি।','The half past ten was ten minutes late. I made a note.','dry']])],
  canteen:[talk('a-canteen',[['rafsan','বোর্ডে দাম, প্লেটে ডাল। চোখে পানি চলে আসছে।','Prices on the board and lentils on the plate. I could cry.','warm'],['lamia','ডিমটা কি সত্যিই সপ্তাহে দুই দিন? গুনছি কিন্তু।','Is it really egg twice a week? I am counting, mind you.','dry']])],
  printing:[talk('a-printing',[['lamia','দুইশো পাতা, চারশো টাকা, রসিদ হাতে। এই প্রথম।','Two hundred pages, four hundred taka, and a receipt. A first.','bright'],['imtiaz','কালি যেন হালকা না হয়ে যায়, সেটা দেখো।','Just see that they don’t thin the ink.','dry']])],
  sports:[talk('a-sports',[['mouri','সন্ধ্যায় বাতি জ্বললে জায়গাটা অন্য রকম লাগে। আমিও খেলেছি।','The place feels different with the lights on. I played as well.','bright'],['tomal','সাড়ে নয়টায় বাতি নেভাতে হবে, পাশে লোকে পড়ে।','The lights must go off at half past nine. People are studying next door.','calm']])]
}
// Three to five in the afternoon, the winner keeps the promised office hours.
export const office={
  tithi:group('o-tithi',[['tithi','লাইব্রেরিতে গিয়েছিলেন? দুইটা জিনিস বাকি: আরও চেয়ার, আর একটা কেটলি।','Have you been to the library? Two things are still missing: more chairs, and a kettle.','bright']]),
  wasif:group('o-wasif',[['wasif','তালিকাটা দেয়ালে আছে। ভুল পেলে পাশে পেনসিলে লিখে দেবেন, কাটবেন না।','The list is on the wall. If you find a mistake, write it beside it in pencil. Don’t cross anything out.','earnest']]),
  umeching:group('o-umeching',[['umeching','কাল বাস দশ মিনিট দেরি করেছে। চালকের সঙ্গে কথা হয়েছে, আজ ঠিক সময়ে ছাড়বে।','Yesterday’s bus was ten minutes late. I spoke to the driver. Tonight it leaves on time.','firm']]),
  ratul:group('o-ratul',[['ratul','ডাল খেয়েছেন? সত্যি করে বলেন, লবণ কি একটু বেশি?','Have you tried the dal? Be honest, is it a little salty?','warm']]),
  kashfia:group('o-kashfia',[['kashfia','এই নেন হিসাব। কাগজ, কালি, মেরামত। যেটা মিলছে না, সেটায় লাল দাগ।','Here are the accounts. Paper, ink, repairs. Whatever doesn’t add up is marked in red.','quick']]),
  toukir:group('o-toukir',[['toukir','আজ মিটিংয়ে সবার আগে ছিলাম! দশ মিনিট একা বসে থেকেছি।','I was the first one at the meeting today! I sat there alone for ten minutes.','bright']])
}
export const desk=group('d-desk',[
  ['nodi','হলের সিট, বৃত্তি, না পরিচয়পত্র? বলেন, কোন ফরম লাগবে।','A bed in a hall, a stipend or an identity card? Tell me which form you need.','warm'],
  ['nodi','ফরমটা নিয়ে যান, নীল কালিতে লিখবেন। ভুল হলে আবার আসবেন, সমস্যা নাই।','Take the form and write in blue ink. If something goes wrong, just come back.','warm']])
export const sweep=group('s-sweep',[['ratul','বলেছিলাম না, ঝাড়ু নিয়ে নামব? ছবি তুলে রাখেন।','I said I would be out with a broom, didn’t I? Go on, take a picture.','warm']])
export const print={
  dear:group('b-dear',[['babul','পাতা তিন টাকা। আমার দোষ না, কাগজের দাম দেখেন।','Three taka a page. Don’t blame me, look at the price of paper.','dry']]),
  cheap:group('b-cheap',[['babul','এখন থেকে দুই টাকা, রসিদসহ। লাইন ধরেন, লাইন ধরেন।','Two taka from now on, with a receipt. Form a line, please.','warm']]),
  done:group('b-done',[['babul','নেন, গরম গরম। কালি শুকাইতে এক মিনিট।','There you go, hot off the press. Give the ink a minute.','warm']])
}
export const lateBus=[talk('v-bus',[['ripa','সাড়ে দশটার বাস তো?','This is the half past ten, isn’t it?','asks'],['joyonto','না, এটা সাড়ে নয়টার। তুই জীবনে প্রথমবার আগে এসেছিস।','No, the half past nine. For the first time in your life you’re early.','dry']]),
  talk('v-last',[['polash','এর পরে আর বাস আছে?','Is there another one after this?','asks'],['shanta','নাই, এটাই শেষ। ওঠো, জায়গা রাখছি।','No, this is the last. Get on, I’ll keep you a seat.','warm']])]
export const court=[talk('g-court',[['mouri','একুশ–উনিশ! আর এক পয়েন্ট বলেছিলে!','Twenty-one nineteen! And you said one more point!','bright'],['toukir','বাতাস ছিল। আচ্ছা, আরেকটা খেলা।','There was a wind. All right, another game.','caught']])]
export const readers=[talk('y-read',[['tahmid','আস্তে। ওই টেবিলে একজন ঘুমাচ্ছে।','Quietly. There’s somebody asleep at that table.','shy'],['sadia','ঘুমাক। দেড়টায় ডেকে দেব, কাল ওর পরীক্ষা।','Let him sleep. I’ll wake him at half past one, he has an exam tomorrow.','warm']])]
// Ordinary talk over tea, on any day.
export const adda=[
  talk('m-exam',[['ripa','কাল মিডটার্ম, আর আমি এখনো স্লাইড খুলিনি।','The midterm is tomorrow and I haven’t opened the slides.','worried'],['joyonto','খোলা না থাকলে বন্ধ করার কষ্ট নাই।','If they’re not open, you needn’t bother closing them.','dry'],['ripa','তোর এই যুক্তিতে গতবার বাইশ পেয়েছি।','That logic got me twenty-two last time.','dry'],['joyonto','একশোতে? উন্নতি করেছিস।','Out of a hundred? You’re improving.','warm']]),
  talk('m-shingara',[['rafsan','মধুর শিঙাড়া ছোট হয়ে গেছে, খেয়াল করেছিস?','The shingara here have got smaller. Have you noticed?','dry'],['lamia','না, তোর মুখ বড় হয়েছে।','No, your mouth has got bigger.','dry'],['mama','মাপ আগের মতোই আছে মামা, ছাঁচ দেখাই?','Same size as ever. Shall I show you the mould?','warm'],['rafsan','থাক মামা, আরও দুইটা দেন।','Never mind. Bring me two more.','warm']]),
  talk('m-home',[['tahmid','বাড়ি যাওয়ার টিকিট পাচ্ছি না।','I can’t get a ticket home.','worried'],['shanta','কমলাপুর গিয়েছিলি?','Did you go to Kamalapur?','asks'],['tahmid','ভোর পাঁচটায়। লাইনে আমার সামনে তিনশো লোক।','At five in the morning. There were three hundred people ahead of me.','dry'],['shanta','আমার মামা বাসে আছেন, দাঁড়া, ফোন দিই।','My uncle works on the buses. Wait, I’ll call him.','warm']]),
  talk('m-song',[['tomal','কাল রাতে একটা গান লিখেছি।','I wrote a song last night.','shy'],['mouri','শোনা!','Let’s hear it!','bright'],['tomal','প্রথম লাইনটাই শুধু হয়েছে। বাকিটা ঘুমিয়ে গেছে।','Only the first line is done. The rest fell asleep.','dry'],['mouri','এক লাইনের গানও গান। টেবিলে তাল দিচ্ছি।','One line is still a song. I’ll keep time on the table.','warm']]),
  talk('m-job',[['imtiaz','মাস্টার্স শেষ হলে সবাই জিজ্ঞেস করে, এখন কী করছ?','Once you finish your master’s everybody asks: so what are you doing now?','dry'],['sadia','তুমি কী বলো?','And what do you say?','asks'],['imtiaz','বলি, চা খাচ্ছি। মিথ্যা তো না।','I say I’m having tea. It’s not a lie.','dry'],['sadia','সেটা সিভিতেও লিখে দাও। অভিজ্ঞতা সাত বছর।','Put it on your CV. Seven years of experience.','warm']]),
  talk('m-rain',[['mouri','বৃষ্টি নামলে নীলক্ষেতের মোড়ে হাঁটুপানি।','When it rains the Nilkhet crossing is knee deep.','calm'],['polash','জুতা হাতে নিয়ে পার হবি, আমরা সবাই তাই করি।','Carry your shoes across. We all do.','warm'],['mouri','কাল একজন নতুন জুতা পরে লাফ দিয়েছিল।','Yesterday somebody jumped it in brand-new shoes.','dry'],['polash','ওটা আমি ছিলাম।','That was me.','caught']]),
  talk('m-play',[['shanta','শুক্রবার আমাদের নাটক। আসবি তো?','Our play is on Friday. You’re coming, right?','bright'],['ripa','তোর চরিত্রটা কী?','What’s your part?','asks'],['shanta','গাছ। কিন্তু খুব গুরুত্বপূর্ণ গাছ।','A tree. But a very important tree.','dry'],['ripa','তাহলে সামনের সারিতে বসব, ছায়া পাব।','Then I’ll sit in the front row, for the shade.','warm']]),
  talk('m-book',[['sadia','বইটা ফেরত দিবি কবে?','When do I get my book back?','sharp'],['tomal','আর বিশ পাতা বাকি।','Twenty pages to go.','calm'],['sadia','গত মাসেও বিশ পাতা বাকি ছিল।','It was twenty pages last month as well.','dry'],['tomal','ভালো বই ধীরে পড়তে হয়।','A good book has to be read slowly.','warm']])
]
export const mama={
  order:group('h-order',[['mama','বসেন মামা। গরম শিঙাড়া এইমাত্র নামল।','Have a seat. The shingara just came out of the oil.','warm'],['mama','কী দেব? চা, শিঙাড়া, না দুইটাই?','What will it be? Tea, shingara, or both?','warm']]),
  serve:group('h-serve',[['mama','নেন। চায়ে চিনি কম দিছি, লাগলে বলেন।','Here you are. I went easy on the sugar, tell me if you want more.','warm'],['mama','সাবধানে ধরেন, গ্লাস গরম।','Careful, the glass is hot.','warm']]),
  poor:group('h-poor',[['mama','আজ থাক, কাল দিয়েন। ছাত্র মানুষ, সমস্যা নাই।','Leave it for today and pay me tomorrow. You’re a student, never mind.','warm']]),
  fast:group('h-fast',[['mama','এখন রোজা, মামা। ইফতারের পর আসেন, সব পাবেন।','It’s Ramadan. Come after iftar and you can have everything.','warm']]),
  closed:group('h-closed',[['mama','আজকের মতো চুলা বন্ধ। সকাল সাতটায় খুলব।','The stove is off for today. We open at seven in the morning.','calm']])
}
export const keeper=group('k-keeper',[['keeper','আস্তে আস্তে দেখেন, তাড়া নাই। প্রতিটা লেখার নিচে সূত্র দেওয়া আছে।','Take your time. The source is printed under every text.','calm'],['keeper','ওই আমগাছের টুকরাটা বায়ান্ন সালের। হাত দেবেন না, শুধু দেখেন।','That piece of the mango tree is from 1952. Please don’t touch, only look.','calm']])

// Every line once, for the recordings and for the tests.
export function everyLine(){
  const out=[],seen=new Set()
  const walk=v=>{
    if(!v||typeof v!=='object')return
    if(typeof v.bn==='string'&&typeof v.id==='string'){if(!seen.has(v.id)){seen.add(v.id);out.push(v)}return}
    for(const next of Object.values(v))walk(next)
  }
  walk([opening,questions,links,closing,tables,leaflets,nominations,poll,count,result,after,office,desk,sweep,print,lateBus,court,readers,adda,mama,keeper])
  return out
}
// A line as the caption and the voice want it, with the two names. The
// lengths of recordings come from public/audio/election/index.json.
const ready=new Map()
export const recorded={}
export function spoken(line){
  if(!line)return null
  if(!ready.has(line.id)){const c=cast[line.who];ready.set(line.id,{...line,by:line.who,who:c.bn,name:c.en})}
  const out=ready.get(line.id)
  out.seconds=recorded[line.id]||undefined
  return out
}
// Time a line takes: its recording, or a comfortable time to read it.
export const timeOf=line=>recorded[line.id]||min(7,max(1.7,.9+line.bn.length*.062))
const {min,max}=Math
