// What people say at the arrivals canopy: short, quiet, overheard. Nobody
// here is a real person. `who` and `name` stand before the line.
import {seconds} from './arrivals-voices.js'

const say=(who,name,bn,en,id)=>({id,who,name,bn,en})
export const lines={
  mother:{
    see:say('মা','Mother','ওই যে, আমার বাবা!','There he is, my boy!'),
    hold:say('মা','Mother','এত শুকিয়ে গেছিস কেন?','Why have you grown so thin?'),
    son:say('ছেলে','Son','আর কেঁদো না, মা। এই তো আমি।','Don’t cry any more, Ma. I am here.'),
    father:say('বাবা','Father','থাক বাবা, থাক। বেঁচে থাকো।','That will do, son. Live long.'),
    go:say('বাবা','Father','চলো, তোমার চাচা গাড়ি নিয়ে আসছে।','Come, your uncle is bringing the car.')
  },
  child:{
    see:say('মা','Mother','দেখো তো, কে এসেছে?','Look, who is that?'),
    shy:say('মা','Mother','যাও মা, আব্বু এসেছে।','Go on, love. It is Abbu.'),
    father:say('বাবা','Father','আমাকে চিনতে পারছ না?','Don’t you know me?'),
    up:say('বাবা','Father','কত বড় হয়ে গেছ তুমি!','How big you have grown!'),
    wife:say('মা','Mother','রোজ রাতে তোমার ছবি দেখে ঘুমায়।','Every night she looks at your picture before she sleeps.')
  },
  couple:{
    see:say('স্ত্রী','Wife','এদিকে! এই যে!','Over here!'),
    ask:say('স্ত্রী','Wife','পথে কষ্ট হয়নি তো?','Was the journey hard?'),
    answer:say('স্বামী','Husband','এখন আর মনে নেই।','I have forgotten it already.'),
    go:say('স্ত্রী','Wife','চলো, বাসায় সবাই বসে আছে।','Come, everybody is waiting at home.')
  },
  friends:{
    see:say('বন্ধু','Friend','ওই যে নাঈম! নাঈম!','There he is! Naim!'),
    hug:say('নাঈম','Naim','কিরে, তোরা সবাই এসেছিস?','You all came?'),
    photo:say('বন্ধু','Friend','দাঁড়া, আগে একটা ছবি তুলি।','Wait, a picture first.'),
    go:say('বন্ধু','Friend','এখন সোজা টং দোকানে।','And now straight to the tea stall.')
  },
  elder:{
    see:say('মেয়ে','Daughter','আম্মা! আব্বা! এই যে আমরা।','Amma! Abba! Here we are.'),
    boy:say('নাতি','Grandson','নানা, কেমন আছ?','Nana, how are you?'),
    nana:say('নানা','Grandfather','আলহামদুলিল্লাহ। কত লম্বা হয়ে গেছিস!','Well, thank God. How tall you are!'),
    hand:say('মেয়ে','Daughter','হাতটা দাও, আম্মা।','Give me your hand, Amma.'),
    helper:say('সহকারী','Helper','আস্তে আস্তে, কোনো তাড়া নেই।','Slowly, there is no hurry.')
  },
  board:{
    see:say('ড্রাইভার','Driver','এদিকে আসুন, এই যে।','This way, please.'),
    ask:say('যাত্রী','Passenger','অনেকক্ষণ দাঁড়িয়ে আছেন?','Have you been waiting long?'),
    answer:say('ড্রাইভার','Driver','না না, এই তো এলাম।','No, no, I have only just come.')
  },
  wait:[
    say('বাবা','Father','বোর্ডে তো লেখা, নেমে গেছে।','The board says it has landed.'),
    say('মা','Mother','লাগেজ পেতে এত দেরি হয়!','It takes so long to get the luggage!'),
    say('বোন','Sister','ভাইয়া ফোন ধরছে না, বেল্টের সামনে মনে হয়।','He isn’t picking up. He must be at the belt.'),
    say('চাচা','Uncle','এই দরজা, নাকি দুই নম্বরটা?','This door, or the other one?')
  ],
  fog:[
    say('চাচা','Uncle','কুয়াশা না কাটলে নামতে পারবে না।','They cannot land until the fog lifts.'),
    say('বোন','Sister','সেই ভোর থেকে দাঁড়িয়ে আছি।','We have been standing here since dawn.'),
    say('বাবা','Father','একটা চট্টগ্রামে নেমেছে, শুনলাম।','I hear one of them landed at Chattogram.')
  ],
  eid:[
    say('মা','Mother','তিন বছর পর একসঙ্গে ঈদ।','Our first Eid together in three years.'),
    say('চাচা','Uncle','ঈদের আগে পুরো দেশ যেন এখানে।','Before Eid the whole country seems to be here.')
  ],
  hajj:[say('ছেলে','Son','হাজি সাহেবদের জন্য একটু জায়গা দিন।','Please make some room for the pilgrims.')],
  night:[say('ড্রাইভার','Driver','ভোরের ফ্লাইট। ততক্ষণ একটু চোখ বুজি।','The dawn flight. I’ll close my eyes until then.')],
  marshal:[
    say('মার্শাল','Marshal','সামনে আগান, দুই মিনিটের বেশি না।','Move up. Two minutes, no more.'),
    say('মার্শাল','Marshal','একটু দাঁড়ান, লোক পার হোক।','Wait, let the people cross.'),
    say('মার্শাল','Marshal','গাড়িটা আপনার? বেশিক্ষণ রাখবেন না কিন্তু।','Is that your car? Don’t leave it here for long, please.')
  ],
  cng:[
    say('সিএনজি চালক','CNG driver','কই যাবেন? উত্তরা, মিরপুর?','Where to? Uttara, Mirpur?'),
    say('সিএনজি চালক','CNG driver','ভেতরে দাঁড়াতে দেয় না, তাই এখানেই থাকি।','They don’t let us stand inside, so we wait here.'),
    say('সিএনজি চালক','CNG driver','রাতের ফ্লাইটটা নামুক, তারপর যাই।','Let the night flight land, then I’ll go.')
  ],
  porter:[say('ট্রলি কর্মী','Trolley boy','একটু সাইড দেন, ট্রলি।','Mind your back, trolleys.')],
  taxi:[
    say('ট্যাক্সি কাউন্টার','Taxi counter','কোথায় যাবেন? ভাড়াটা এখানেই দিয়ে দিন।','Where to? You pay the fare here.'),
    say('ট্যাক্সি কাউন্টার','Taxi counter','এই নিন রসিদ। গাড়ি লাগানো আছে।','Here is your receipt. The car is waiting.')
  ],
  bye:{
    mother:say('মা','Mother','পৌঁছেই একটা ফোন দিস।','Call me as soon as you get there.'),
    son:say('ছেলে','Son','দোয়া করো, মা।','Pray for me, Ma.'),
    father:say('বাবা','Father','কাগজপত্র সব হাতে আছে তো?','You have all your papers in your hand?'),
    wife:say('স্ত্রী','Wife','এবার কিন্তু তাড়াতাড়ি এসো।','Come back sooner this time.'),
    guard:say('নিরাপত্তাকর্মী','Guard','টিকিট আর পাসপোর্ট দেখান। যাত্রী ছাড়া কেউ ভেতরে না।','Ticket and passport, please. Only passengers go in.')
  },
  // To the player, who can be a woman or a man.
  info:{
    hello:say('তথ্যকেন্দ্র','Information','বলুন, কোন ফ্লাইট?','Yes, which flight?'),
    thanks:say('তথ্যকেন্দ্র','Information','বোর্ডে লেখা থাকবে, খেয়াল রাখুন।','Keep an eye on the board.')
  },
  tea:{serve:say('চায়ের দোকান','Tea kiosk','এই নিন, গরম আছে।','Here you are, it is hot.')},
  help:{
    ask:say('যাত্রী','Passenger','একটু ধরবেন? অনেক ভারী।','Could you give me a hand? It is so heavy.'),
    thanks:say('যাত্রী','Passenger','অনেক উপকার করলেন। ভালো থাকবেন।','That was a great help. Take care.')
  },
  guest:{
    see:say('যাত্রী','Passenger','এই যে, আমার নামই তো!','Ah, that is my name!'),
    thanks:say('যাত্রী','Passenger','ধন্যবাদ। একা হলে খুঁজেই পেতাম না।','Thank you. I would never have found it on my own.')
  }
}
// Every line gets an id. A recording belongs to it, see art/arrivals/lines.mjs.
for(const [key,set] of Object.entries(lines))for(const [k,l] of Object.entries(set))l.id??='arr-'+key+'-'+(Array.isArray(set)?+k+1:k)
export const allLines=()=>Object.values(lines).flatMap(set=>Object.values(set))
for(const l of allLines())if(seconds[l.id])l.seconds=seconds[l.id]
