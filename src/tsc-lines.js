// What people say outside the hall and on the march, one sound per line.
// Written by scripts/voices/build.mjs from art/voices. `seconds` is the
// length of public/audio/tsc/<id>.mp3 (march: public/audio/march/<id>.mp3).
// A line without a recording is marked silent and shows as a caption only.
export const stall={
  call:[
    {id:'stall-call-1',who:'বশির মামা',name:'Bashir mama',female:false,bn:'ফুচকা, চটপটি! টক ঝাল দেইখা দেই!',en:'Fuchka, chotpoti! Hot and sour, made to measure!',stall:'food',seconds:2.2},
    {id:'stall-call-2',who:'বশির মামা',name:'Bashir mama',female:false,bn:'আসেন আপা, আসেন ভাই। পরীক্ষা খারাপ হইলে ঝাল বেশি, ভালো হইলে টক বেশি।',en:'Come on, come on. Bad exam, extra chilli. Good exam, extra tamarind.',stall:'food',seconds:5.09},
    {id:'stall-call-3',who:'বশির মামা',name:'Bashir mama',female:false,bn:'গরম আলু, ঠান্ডা টক। দাঁড়ায় থাকলে শুধু গন্ধ, লাইনে আসলে প্লেট।',en:'Warm potato, cold tamarind. Stand there and you get the smell. Stand in line and you get the plate.',stall:'food',seconds:4.48}
  ],
  ask:[
    {id:'stall-ask-1',who:'বশির মামা',name:'Bashir mama',female:false,bn:'ঝাল কেমন? কম, মাঝারি, নাকি কান দিয়া ধোঁয়া?',en:'How hot? A little, medium, or smoke out of your ears?',stall:'food',seconds:2.83},
    {id:'stall-ask-2',who:'বশির মামা',name:'Bashir mama',female:false,bn:'টক বেশি, না কম? তেঁতুল আজকে ভালো।',en:'Lots of tamarind or a little? It’s good today.',stall:'food',seconds:2.2}
  ],
  order:[
    {id:'stall-order-1',who:'বশির মামা',name:'Bashir mama',female:false,bn:'আচ্ছা, বুঝছি। দুই মিনিট খাড়ান, হাত তো দুইটাই।',en:'Right, got it. Give me two minutes, I’ve only the two hands.',stall:'food',seconds:3.34},
    {id:'stall-order-2',who:'বশির মামা',name:'Bashir mama',female:false,bn:'হইব। লাইনে থাকেন, আপনারটা মনে আছে।',en:'Will do. Stay in line, I’ll remember yours.',stall:'food',seconds:2.82}
  ],
  serve:[
    {id:'stall-serve-1',who:'বশির মামা',name:'Bashir mama',female:false,bn:'এই নেন। আগে মুখে দেন, তারপর কথা কন। নাইলে গইলা যাইব।',en:'Here you are. Eat first, talk later, or it’ll go soft.',stall:'food',seconds:4.05},
    {id:'stall-serve-2',who:'বশির মামা',name:'Bashir mama',female:false,bn:'ধরেন। পুরাটা একবারে মুখে। অর্ধেক কামড় দিলে জামা শেষ।',en:'Take it. The whole thing in one go. Bite it in half and that’s your shirt gone.',stall:'food',seconds:3.8},
    {id:'stall-serve-3',who:'বশির মামা',name:'Bashir mama',female:false,bn:'নেন মামা, যেমন চাইছেন, ঠিক তেমন। বেশি লাগলে আমারে বকা দিয়েন না।',en:'There you go, just as you asked. If it’s too much, don’t shout at me.',stall:'food',seconds:4.55}
  ],
  change:[
    {id:'stall-change-1',who:'বশির মামা',name:'Bashir mama',female:false,bn:'এই নেন ভাংতি। গুইনা নেন, আমি অঙ্কে কাঁচা।',en:'Here’s your change. Count it, I was never any good at sums.',stall:'food',seconds:2.8},
    {id:'stall-change-2',who:'বশির মামা',name:'Bashir mama',female:false,bn:'বড় নোট? সকাল থেইকা সবাই খালি বড় নোটই দেয়।',en:'A big note? It’s been nothing but big notes since morning.',stall:'food',seconds:3.34}
  ],
  poor:[
    {id:'stall-poor-1',who:'বশির মামা',name:'Bashir mama',female:false,bn:'টাকা কম? থাক মামা। কাল দিয়া খাইয়েন, আমি এইখানেই আছি।',en:'A bit short? Never mind. Come and eat tomorrow, I’ll be right here.',stall:'food',seconds:3.59},
    {id:'stall-poor-2',who:'বশির মামা',name:'Bashir mama',female:false,bn:'পকেট খালি থাকা দোষের কিছু না। টক পানিটা খায়া যান, এইটা ফ্রি।',en:'No shame in an empty pocket. Have a sip of the tamarind water, that’s free.',stall:'food',seconds:4.01}
  ],
  wait:[
    {id:'stall-wait-1',who:'বশির মামা',name:'Bashir mama',female:false,bn:'এক মিনিট, সামনে দুইজন আছে। লাইন ভাঙলে ফুচকাও ভাঙব।',en:'One minute, there are two ahead of you. Break the line and I’ll break the fuchka.',stall:'food',seconds:3.82}
  ],
  extra:[
    {id:'stall-extra-1',who:'বশির মামা',name:'Bashir mama',female:false,bn:'একটা ফাও? আচ্ছা, একটা। দুইটা না।',en:'One on the house? All right, one. Not two.',stall:'food',seconds:2.38}
  ],
  rain:[
    {id:'stall-rain-1',who:'বশির মামা',name:'Bashir mama',female:false,bn:'বৃষ্টি নামছে, ছাতার নিচে আসেন। ভিজলে ফুচকা আর ফুচকা থাকে না।',en:'Here comes the rain, get under the umbrella. Wet fuchka isn’t fuchka any more.',stall:'food',seconds:4.4},
    {id:'stall-rain-2',who:'বশির মামা',name:'Bashir mama',female:false,bn:'বৃষ্টির পানি ফ্রি। টকের পানি হিসাব করা।',en:'Rainwater’s free. Tamarind water I count.',stall:'food',seconds:2.48}
  ],
  close:[
    {id:'stall-close-1',who:'বশির মামা',name:'Bashir mama',female:false,bn:'আজকের মতো শেষ। হাঁড়ি খালি, আমিও খালি।',en:'That’s it for today. The pot’s empty and so am I.',stall:'food',seconds:2.53},
    {id:'stall-close-2',who:'বশির মামা',name:'Bashir mama',female:false,bn:'কালকে আসেন, একটু আগে আসেন।',en:'Come tomorrow. Come a little earlier.',stall:'food',seconds:1.95}
  ]
}
export const queue={
  order:[
    {id:'queue-order-1',who:'রিমি',name:'Rimi',female:true,bn:'দুই প্লেট ফুচকা দেন, একটায় ঝাল কম।',en:'Two plates of fuchka, please. One with not much chilli.',seconds:2.43},
    {id:'queue-order-2',who:'তানভীর',name:'Tanvir',female:false,bn:'মামা, এক প্লেট, ঝাল বেশি। আজকে পরীক্ষা শেষ।',en:'One plate, mama, extra hot. Exams finished today.',seconds:2.38},
    {id:'queue-order-3',who:'রিমি',name:'Rimi',female:true,bn:'মামা, আমারটায় পেঁয়াজ দিয়েন না।',en:'No onion in mine, please, mama.',seconds:2.1}
  ],
  extra:[
    {id:'queue-extra-1',who:'তানভীর',name:'Tanvir',female:false,bn:'মামা, একটা ফাও দিবেন না?',en:'Not even one on the house, mama?',seconds:1.28}
  ],
  chat:[
    {id:'queue-chat-1',who:'তানভীর',name:'Tanvir',female:false,bn:'লাইনটা ফুচকার, না চটপটির?',en:'Is this the line for fuchka or for chotpoti?',seconds:1.84},
    {id:'queue-chat-2',who:'রিমি',name:'Rimi',female:true,bn:'দুইটারই। দাঁড়ায় থাকেন, কিছু একটা তো পাবেন।',en:'Both. Just stand here, you’ll end up with something.',seconds:2.68},
    {id:'queue-chat-3',who:'তানভীর',name:'Tanvir',female:false,bn:'কালকে আটটা খাইছি। আজকে ডায়েট, ছয়টা।',en:'I had eight yesterday. Today I’m on a diet. Six.',seconds:2.15},
    {id:'queue-chat-4',who:'রিমি',name:'Rimi',female:true,bn:'ক্লাসে দেরি হইলে স্যারকে বলব, লাইন লম্বা ছিল। এইটা তো সত্যি কথা।',en:'If I’m late for class I’ll say the line was long. It’s true, after all.',seconds:4.57},
    {id:'queue-chat-5',who:'রিমি',name:'Rimi',female:true,bn:'আপনি কি লাইনে, না এমনি দাঁড়ায় আছেন?',en:'Are you in the line, or just standing there?',seconds:2.06},
    {id:'queue-chat-6',who:'তানভীর',name:'Tanvir',female:false,bn:'এমনি দাঁড়াইছিলাম। গন্ধ পাইয়া লাইন হয়ে গেছি।',en:'I was just standing. Then I got the smell, and now I’m a line.',seconds:2.56},
    {id:'queue-chat-7',who:'তানভীর',name:'Tanvir',female:false,bn:'অ্যাসাইনমেন্ট জমা কবে, জানেন?',en:'When’s the assignment due, do you know?',seconds:1.59},
    {id:'queue-chat-8',who:'রিমি',name:'Rimi',female:true,bn:'গতকাল ছিল। আগে খান, তারপর স্যারের কাছে যাইয়েন।',en:'It was yesterday. Eat first, then go and see sir.',seconds:3.3}
  ],
  welcome:[
    {id:'queue-welcome-1',who:'রিমি',name:'Rimi',female:true,bn:'বসেন, এখানে খালি আছে।',en:'Sit down, there’s a stool free.',seconds:1.72},
    {id:'queue-welcome-2',who:'তানভীর',name:'Tanvir',female:false,bn:'আসেন, বসেন। প্লেটটা এইদিকে রাখেন।',en:'Come, sit. Put your plate here.',seconds:2.05}
  ],
  eat:[
    {id:'queue-eat-1',who:'রিমি',name:'Rimi',female:true,bn:'মামার টকটাই আসল। বাকি সব তো আলু।',en:'It’s all about his tamarind. The rest is just potato.',seconds:2.22},
    {id:'queue-eat-2',who:'তানভীর',name:'Tanvir',female:false,bn:'শেষেরটা কে খাবে, এই নিয়া বন্ধুত্ব নষ্ট হয়।',en:'Friendships have ended over who gets the last one.',seconds:2.51},
    {id:'queue-eat-3',who:'রিমি',name:'Rimi',female:true,bn:'কথা পরে। আগে মুখেরটা শেষ করেন।',en:'Talk later. Finish what’s in your mouth.',seconds:2.08},
    {id:'queue-eat-4',who:'তানভীর',name:'Tanvir',female:false,bn:'একটা মুখে দিলে আরেকটা ডাকে। আলুর দোষ না, টকের দোষ।',en:'You eat one and the next one calls you. Don’t blame the potato, blame the tamarind.',seconds:3.05},
    {id:'queue-eat-5',who:'রিমি',name:'Rimi',female:true,bn:'ছয়টায় পেট ভরে না, মন ভরে।',en:'Six won’t fill you up. They’ll cheer you up, though.',seconds:1.79},
    {id:'queue-eat-6',who:'তানভীর',name:'Tanvir',female:false,bn:'পেটের জন্য আরেক প্লেট তাহলে। মনেরটা পরে দেখা যাবে।',en:'Another plate for the stomach, then. We’ll see about the mood later.',seconds:2.98}
  ],
  hot:[
    {id:'queue-hot-1',who:'তানভীর',name:'Tanvir',female:false,bn:'উফ্! পানি, পানি! মামা, কী দিছেন এইটা?',en:'Oof! Water, water! Mama, what did you put in this?',seconds:2.17},
    {id:'queue-hot-2',who:'রিমি',name:'Rimi',female:true,bn:'আপনার মুখ তো লাল হয়ে গেছে! পানি না, একটু টক খান, কমবে।',en:'You’ve gone all red! Not water. Take some tamarind, it helps.',seconds:3.53},
    {id:'queue-hot-3',who:'তানভীর',name:'Tanvir',female:false,bn:'কানে শুনতেছি না। আরেক প্লেট দেন।',en:'I can’t hear a thing. Another plate, please.',seconds:1.83}
  ]
}
export const tea={
  call:[
    {id:'tea-call-1',who:'নূরু চাচা',name:'Nuru chacha',female:false,bn:'রং চা, দুধ চা, আদা চা! বসেন, বেঞ্চ খালি আছে।',en:'Black tea, milk tea, ginger tea! Sit down, the bench is free.',stall:'tea',seconds:3.31},
    {id:'tea-call-2',who:'নূরু চাচা',name:'Nuru chacha',female:false,bn:'চা খাইবেন মামা? চিনি কম, না বেশি?',en:'Tea for you? Easy on the sugar or plenty?',stall:'tea',seconds:2.75}
  ],
  ask:[
    {id:'tea-ask-1',who:'নূরু চাচা',name:'Nuru chacha',female:false,bn:'আদা দিমু একটু? গলা ভালো থাকব।',en:'A bit of ginger? Good for the throat.',stall:'tea',seconds:2.26}
  ],
  wait:[
    {id:'tea-wait-1',who:'নূরু চাচা',name:'Nuru chacha',female:false,bn:'বসেন, পানি ফুটতেছে। পানিরে তাড়া দেওয়া যায় না।',en:'Sit, the water’s coming up. You can’t hurry water.',stall:'tea',seconds:3.46}
  ],
  serve:[
    {id:'tea-serve-1',who:'নূরু চাচা',name:'Nuru chacha',female:false,bn:'এই নেন। গরম, আস্তে খান।',en:'Here you are. It’s hot, take your time.',stall:'tea',seconds:2.25},
    {id:'tea-serve-2',who:'নূরু চাচা',name:'Nuru chacha',female:false,bn:'নেন, আদা একটু বেশি দিছি। দাম একই।',en:'There you go, I put in extra ginger. Same price.',stall:'tea',seconds:3.06},
    {id:'tea-serve-3',who:'নূরু চাচা',name:'Nuru chacha',female:false,bn:'কাপটা রাইখা যাইয়েন। কালকে একজন পকেটে কইরা নিয়া গেছে।',en:'Leave the cup when you go. Somebody walked off with one in his pocket yesterday.',stall:'tea',seconds:4.44}
  ],
  poor:[
    {id:'tea-poor-1',who:'নূরু চাচা',name:'Nuru chacha',female:false,bn:'পরে দিয়েন। খাতায় লিখলাম, খাতা কিন্তু মোটা।',en:'Pay me later. I’ve put it in the book, and it’s a thick book.',stall:'tea',seconds:3.26}
  ],
  rain:[
    {id:'tea-rain-1',who:'নূরু চাচা',name:'Nuru chacha',female:false,bn:'টিনের নিচে আসেন। বৃষ্টির শব্দ শুনেন, এইটার দাম রাখি না।',en:'Come under the tin. Listen to the rain, there’s no charge for that.',stall:'tea',seconds:4.55}
  ],
  close:[
    {id:'tea-close-1',who:'নূরু চাচা',name:'Nuru chacha',female:false,bn:'চুলা নিভাইলাম। কাইল সকালে আবার।',en:'That’s the stove out. Again tomorrow morning.',stall:'tea',seconds:2.66}
  ]
}
export const adda=[
  {id:'umbrella',bn:'ছাতাটা কোথায়?',en:'Where is the umbrella?',seconds:44.14,lines:[
    {id:'adda-umbrella-01',who:'রিদি',name:'Ridi',female:true,bn:'আমার ছাতাটা দেখছিস কেউ?',en:'Has anybody seen my umbrella?',seconds:1.69,at:.04,to:1.69},
    {id:'adda-umbrella-02',who:'সাদ',name:'Saad',female:false,bn:'কোনটা? ওই হলুদটা?',en:'Which one? The yellow one?',seconds:1.71,at:1.98,to:3.65},
    {id:'adda-umbrella-03',who:'রিদি',name:'Ridi',female:true,bn:'হলুদ, একটা শিক ভাঙা। বাসে ছিল আমার সাথে।',en:'Yellow, one rib broken. It was with me on the bus.',seconds:2.89,at:3.94,to:6.79},
    {id:'adda-umbrella-04',who:'বাপ্পি',name:'Bappi',female:false,bn:'বাসে ছিল, নাকি বাসে আছে?',en:'It was on the bus, or it is on the bus?',seconds:2.57,at:7.08,to:9.61},
    {id:'adda-umbrella-05',who:'রিদি',name:'Ridi',female:true,bn:'আছে। ধুর, বাসেই আছে।',en:'It is. Damn. It’s still on the bus.',seconds:1.78,at:9.9,to:11.64},
    {id:'adda-umbrella-06',who:'সাদ',name:'Saad',female:false,bn:'তাহলে বাসটা ধর। ওই যে, মোড়ে দাঁড়ায় আছে।',en:'Then catch it. Look, it’s standing at the corner.',seconds:2.87,at:11.93,to:14.76},
    {id:'adda-umbrella-07',who:'রিদি',name:'Ridi',female:true,bn:'ওইটা? ওইটা তো ছেড়ে দিল!',en:'That one? That one’s leaving!',seconds:1.82,at:15.05,to:16.83},
    {id:'adda-umbrella-08',who:'বাপ্পি',name:'Bappi',female:false,bn:'থাক, আর ধরতে পারবি না। হাত নাড়।',en:'Leave it, you won’t catch it now. Wave.',seconds:2.98,at:17.12,to:20.06},
    {id:'adda-umbrella-09',who:'রিদি',name:'Ridi',female:true,bn:'হাত নাড়ব কেন?',en:'Why would I wave?',seconds:1.08,at:20.35,to:21.39},
    {id:'adda-umbrella-10',who:'বাপ্পি',name:'Bappi',female:false,bn:'বিদায় দে। ছাতাটা একা একা উত্তরা যাইতেছে।',en:'Say goodbye. That umbrella is going to Uttara all by itself.',seconds:3.73,at:21.68,to:25.37},
    {id:'adda-umbrella-11',who:'সাদ',name:'Saad',female:false,bn:'কালকে একই বাসে উঠিস। ড্রাইভারের মাথার উপরে ঝুলায় রাখে, আমি দেখছি।',en:'Take the same bus tomorrow. They hang them up above the driver, I’ve seen it.',seconds:4.85,at:25.66,to:30.47},
    {id:'adda-umbrella-12',who:'রিদি',name:'Ridi',female:true,bn:'আর আজকে বৃষ্টি নামলে?',en:'And if it rains today?',seconds:1.67,at:30.76,to:32.39},
    {id:'adda-umbrella-13',who:'সাদ',name:'Saad',female:false,bn:'আজকে আমার ছাতা আছে।',en:'Today I’ve got mine.',seconds:1.57,at:32.68,to:34.21},
    {id:'adda-umbrella-14',who:'রিদি',name:'Ridi',female:true,bn:'তুই ছাতা আনছিস?',en:'You brought an umbrella?',seconds:1.99,at:34.5,to:36.45},
    {id:'adda-umbrella-15',who:'সাদ',name:'Saad',female:false,bn:'আনছিলাম। সকালে। বাসে।',en:'I did. This morning. On the bus.',seconds:2.28,at:36.74,to:38.98},
    {id:'adda-umbrella-16',who:'বাপ্পি',name:'Bappi',female:false,bn:'মামা, তিনটা চা দেন। আর ছাতা দুইটার জন্য এক মিনিট নীরবতা।',en:'Three teas, mama. And a minute’s silence for two umbrellas.',seconds:4.91,at:39.27,to:44.14}
  ]},
  {id:'drama',bn:'সন্ধ্যায় নাটক',en:'The play tonight',seconds:43.47,lines:[
    {id:'adda-drama-01',who:'মৌরি',name:'Mouri',female:true,bn:'আজকে সন্ধ্যায় নাটক আছে। যাবি?',en:'There’s a play tonight. Are you coming?',seconds:1.9,at:.04,to:1.9},
    {id:'adda-drama-02',who:'বাপ্পি',name:'Bappi',female:false,bn:'কয় ঘণ্টা?',en:'How long is it?',seconds:.78,at:2.19,to:2.93},
    {id:'adda-drama-03',who:'মৌরি',name:'Mouri',female:true,bn:'দেড়।',en:'Hour and a half.',seconds:.79,at:3.22,to:3.97},
    {id:'adda-drama-04',who:'বাপ্পি',name:'Bappi',female:false,bn:'মাঝখানে বিরতি আছে? না মানে, চায়ের জন্য।',en:'Is there an interval? I mean, for tea.',seconds:3.27,at:4.26,to:7.49},
    {id:'adda-drama-05',who:'সাদ',name:'Saad',female:false,bn:'তুই গতবার বিরতিতে বাইর হয়ে আর ফিরিস নাই।',en:'Last time you went out in the interval and never came back.',seconds:3,at:7.78,to:10.74},
    {id:'adda-drama-06',who:'বাপ্পি',name:'Bappi',female:false,bn:'ফিরছি তো। পরের দিন।',en:'I did come back. The next day.',seconds:1.96,at:11.03,to:12.95},
    {id:'adda-drama-07',who:'রিদি',name:'Ridi',female:true,bn:'কে কে আছে নাটকে?',en:'Who’s in it?',seconds:1.72,at:13.24,to:14.92},
    {id:'adda-drama-08',who:'মৌরি',name:'Mouri',female:true,bn:'আমি।',en:'I am.',seconds:1,at:15.21,to:16.17},
    {id:'adda-drama-09',who:'সাদ',name:'Saad',female:false,bn:'তুই? তুই কবে থেকে?',en:'You? Since when?',seconds:1.44,at:16.46,to:17.86},
    {id:'adda-drama-10',who:'মৌরি',name:'Mouri',female:true,bn:'তিন মাস। তোদের বলি নাই, কারণ তোরা আসবি, সামনে বসবি, আর হাসবি।',en:'Three months. I didn’t tell you, because you’d come, sit in front, and laugh.',seconds:4.15,at:18.15,to:22.26},
    {id:'adda-drama-11',who:'রিদি',name:'Ridi',female:true,bn:'হাসব না! কী চরিত্র?',en:'We won’t laugh! What’s your part?',seconds:2.27,at:22.55,to:24.78},
    {id:'adda-drama-12',who:'মৌরি',name:'Mouri',female:true,bn:'একটা গাছ।',en:'A tree.',seconds:1.67,at:25.07,to:26.7},
    {id:'adda-drama-13',who:'বাপ্পি',name:'Bappi',female:false,bn:'গাছের সংলাপ আছে?',en:'Does the tree have lines?',seconds:1.16,at:26.99,to:28.11},
    {id:'adda-drama-14',who:'মৌরি',name:'Mouri',female:true,bn:'একটা। শেষ দৃশ্যে। ওইটার জন্যই তো আসবি।',en:'One. In the last scene. That’s the one you’re coming for.',seconds:2.52,at:28.4,to:30.88},
    {id:'adda-drama-15',who:'সাদ',name:'Saad',female:false,bn:'কী সংলাপ?',en:'What does it say?',seconds:.8,at:31.17,to:31.93},
    {id:'adda-drama-16',who:'মৌরি',name:'Mouri',female:true,bn:'বলব না। টিকিট লাগে না, আসলে শুনবি।',en:'Not telling. There’s no ticket, just come and hear it.',seconds:2.62,at:32.22,to:34.8},
    {id:'adda-drama-17',who:'বাপ্পি',name:'Bappi',female:false,bn:'আচ্ছা, যাব। দূরে বসব। গাছ দূর থেকেই ভালো দেখায়।',en:'All right, I’ll come. I’ll sit far back. Trees look best from a distance.',seconds:3.78,at:35.09,to:38.83},
    {id:'adda-drama-18',who:'রিদি',name:'Ridi',female:true,bn:'আমি সামনে বসব। গাছের ছবি তুলব।',en:'I’m sitting in front. I’ll take pictures of the tree.',seconds:2.64,at:39.12,to:41.72},
    {id:'adda-drama-19',who:'মৌরি',name:'Mouri',female:true,bn:'তুললে পাতা দিয়ে মুখ ঢাকব।',en:'Then I’ll hide behind my leaves.',seconds:1.5,at:42.01,to:43.47}
  ]},
  {id:'results',bn:'রেজাল্ট দিছে',en:'The results are out',seconds:41.75,lines:[
    {id:'adda-results-01',who:'সাদ',name:'Saad',female:false,bn:'রেজাল্ট দিছে।',en:'The results are out.',seconds:1.23,at:.04,to:1.23},
    {id:'adda-results-02',who:'রিদি',name:'Ridi',female:true,bn:'জানি।',en:'I know.',seconds:.63,at:1.52,to:2.11},
    {id:'adda-results-03',who:'মৌরি',name:'Mouri',female:true,bn:'দেখছিস?',en:'Did you look?',seconds:.99,at:2.4,to:3.35},
    {id:'adda-results-04',who:'রিদি',name:'Ridi',female:true,bn:'না। ফোনটা ব্যাগে রাখছি। ব্যাগটা চেয়ারের নিচে।',en:'No. The phone’s in my bag. The bag’s under the chair.',seconds:2.88,at:3.64,to:6.48},
    {id:'adda-results-05',who:'সাদ',name:'Saad',female:false,bn:'আমি দেখে দেই?',en:'Shall I look for you?',seconds:.83,at:6.77,to:7.56},
    {id:'adda-results-06',who:'রিদি',name:'Ridi',female:true,bn:'দেখবি, কিন্তু বলবি না। মুখ দেখেই বুঝব।',en:'Look, but don’t say anything. I’ll know from your face.',seconds:3.93,at:7.85,to:11.74},
    {id:'adda-results-07',who:'সাদ',name:'Saad',female:false,bn:'আচ্ছা। দেখলাম।',en:'Okay. I’ve seen it.',seconds:2.02,at:12.03,to:14.01},
    {id:'adda-results-08',who:'মৌরি',name:'Mouri',female:true,bn:'সাদ, তোর মুখ এমন কেন?',en:'Saad, why’s your face like that?',seconds:1.55,at:14.3,to:15.81},
    {id:'adda-results-09',who:'সাদ',name:'Saad',female:false,bn:'আমার মুখ এমনই!',en:'My face is always like this!',seconds:1.67,at:16.1,to:17.73},
    {id:'adda-results-10',who:'রিদি',name:'Ridi',female:true,bn:'বল, এখন বল।',en:'Say it. Say it now.',seconds:1.75,at:18.02,to:19.73},
    {id:'adda-results-11',who:'সাদ',name:'Saad',female:false,bn:'পাস। একটা বিষয়ে আবার বসতে হবে। পরিসংখ্যান।',en:'You passed. There’s one you have to sit again. Statistics.',seconds:3.65,at:20.02,to:23.63},
    {id:'adda-results-12',who:'রিদি',name:'Ridi',female:true,bn:'একটা? শুধু একটা?',en:'One? Only one?',seconds:1.75,at:23.92,to:25.63},
    {id:'adda-results-13',who:'মৌরি',name:'Mouri',female:true,bn:'আমারও গত বছর একটা ছিল। ওই একই।',en:'I had one last year. The same one.',seconds:2.57,at:25.92,to:28.45},
    {id:'adda-results-14',who:'রিদি',name:'Ridi',female:true,bn:'তুই তো বলিস নাই!',en:'You never said!',seconds:1.39,at:28.74,to:30.09},
    {id:'adda-results-15',who:'মৌরি',name:'Mouri',female:true,bn:'তখন কেউ জিজ্ঞেস করে নাই। আজকে তুই জিজ্ঞেস করলি।',en:'Nobody asked me then. Today you did.',seconds:3.28,at:30.38,to:33.62},
    {id:'adda-results-16',who:'সাদ',name:'Saad',female:false,bn:'নোট আছে?',en:'Do you still have the notes?',seconds:.8,at:33.91,to:34.67},
    {id:'adda-results-17',who:'মৌরি',name:'Mouri',female:true,bn:'আছে। সাথে আমিও আছি। শুক্রবার সকালে, এইখানে।',en:'I do. And you’ve got me as well. Friday morning, right here.',seconds:2.96,at:34.96,to:37.88},
    {id:'adda-results-18',who:'রিদি',name:'Ridi',female:true,bn:'চায়ের দাম কে দিবে?',en:'Who’s paying for the tea?',seconds:1.45,at:38.17,to:39.58},
    {id:'adda-results-19',who:'সাদ',name:'Saad',female:false,bn:'যে পাস করছে। মানে, তিনজনই।',en:'Whoever passed. So, all three of us.',seconds:1.92,at:39.87,to:41.75}
  ]}
]
export const usher=[
  {id:'door-usher-1',who:'পারুল',name:'Parul',female:true,bn:'পেছন দিয়ে যান, সামনে আলোচনা চলছে।',en:'Go round the back, they’re in the middle of it at the front.',seconds:2.43},
  {id:'door-usher-2',who:'পারুল',name:'Parul',female:true,bn:'আস্তে আসেন, শুরু হয়ে গেছে। ডান পাশে জায়গা আছে।',en:'Come in quietly, it’s started. There’s room on the right.',seconds:3.2},
  {id:'door-usher-3',who:'পারুল',name:'Parul',female:true,bn:'ফোনটা একটু সাইলেন্ট করেন। দরজাটা আমি ধরছি।',en:'Put your phone on silent, please. I’ve got the door.',seconds:3.29}
]
export const door={
  usher:[
    {id:'door-usher-1',who:'পারুল',name:'Parul',female:true,bn:'পেছন দিয়ে যান, সামনে আলোচনা চলছে।',en:'Go round the back, they’re in the middle of it at the front.',seconds:2.43},
    {id:'door-usher-2',who:'পারুল',name:'Parul',female:true,bn:'আস্তে আসেন, শুরু হয়ে গেছে। ডান পাশে জায়গা আছে।',en:'Come in quietly, it’s started. There’s room on the right.',seconds:3.2},
    {id:'door-usher-3',who:'পারুল',name:'Parul',female:true,bn:'ফোনটা একটু সাইলেন্ট করেন। দরজাটা আমি ধরছি।',en:'Put your phone on silent, please. I’ve got the door.',seconds:3.29}
  ],
  pause:[
    {id:'door-pause-1',who:'পারুল',name:'Parul',female:true,bn:'এখন মঞ্চ গোছাচ্ছে। চাইলে সামনে গিয়ে বসতে পারেন।',en:'They’re setting the stage. You can go and sit at the front if you like.',seconds:3.62},
    {id:'door-pause-2',who:'পারুল',name:'Parul',female:true,bn:'ঠিক টাইমে আসছেন। দুই মিনিটে শুরু হবে।',en:'You’re just in time. It starts in two minutes.',seconds:2.7}
  ],
  closed:[
    {id:'door-closed-1',who:'পারুল',name:'Parul',female:true,bn:'হল আজকের মতো বন্ধ। কাল সকাল দশটায় আসেন।',en:'The hall’s closed for today. Come tomorrow at ten.',seconds:3.17}
  ],
  friday:[
    {id:'door-friday-1',who:'পারুল',name:'Parul',female:true,bn:'হল আজকের মতো বন্ধ। কাল দুপুর আড়াইটায় আসেন।',en:'The hall’s closed for today. Come tomorrow at half past two.',seconds:3.44}
  ],
  eid:[
    {id:'door-eid-1',who:'পারুল',name:'Parul',female:true,bn:'হল আজকের মতো বন্ধ। কাল বিকাল চারটায় আসেন।',en:'The hall’s closed for today. Come tomorrow at four.',seconds:3.31}
  ],
  wait:[
    {id:'door-wait-1',who:'পারুল',name:'Parul',female:true,bn:'এখনো শুরু হয় নাই। কখন কী আছে, বোর্ডে লেখা আছে।',en:'It hasn’t started yet. The times are on the board.',seconds:3.38},
    {id:'door-wait-2',who:'পারুল',name:'Parul',female:true,bn:'হলটা ঘুরে দেখতে পারেন। শুরু হতে দেরি আছে।',en:'You can have a look round the hall. It’s a while before it starts.',seconds:2.73}
  ],
  leave:[
    {id:'door-leave-1',who:'পারুল',name:'Parul',female:true,bn:'চলে যাচ্ছেন? আবার আসবেন। বোর্ডে সময় লেখা আছে।',en:'Off already? Come again. The times are on the board.',seconds:3.26}
  ],
  scoot:[
    {id:'door-scoot-1',who:'ইমরান',name:'Imran',female:false,bn:'বসেন, এখানে খালি আছে।',en:'Sit here, it’s free.',seconds:1.71},
    {id:'door-scoot-2',who:'ইমরান',name:'Imran',female:false,bn:'এক সেকেন্ড, ব্যাগটা সরাই। এই নেন, বসেন।',en:'One second, I’ll move my bag. There, sit down.',seconds:3.1},
    {id:'door-scoot-3',who:'ইমরান',name:'Imran',female:false,bn:'আসেন, একটু চাপি। আপনি কিছু মিস করেন নাই।',en:'Come on, I’ll move over. You haven’t missed anything.',seconds:2.88}
  ]
}
export const scoot=[
  {id:'door-scoot-1',who:'ইমরান',name:'Imran',female:false,bn:'বসেন, এখানে খালি আছে।',en:'Sit here, it’s free.',seconds:1.71},
  {id:'door-scoot-2',who:'ইমরান',name:'Imran',female:false,bn:'এক সেকেন্ড, ব্যাগটা সরাই। এই নেন, বসেন।',en:'One second, I’ll move my bag. There, sit down.',seconds:3.1},
  {id:'door-scoot-3',who:'ইমরান',name:'Imran',female:false,bn:'আসেন, একটু চাপি। আপনি কিছু মিস করেন নাই।',en:'Come on, I’ll move over. You haven’t missed anything.',seconds:2.88}
]
export const nudge={
  hall:[
    {id:'friend-hall-1',who:'তন্বী',name:'Tonni',female:true,bn:'মাইকের আওয়াজ শুনতেছ? হলে কিছু একটা শুরু হইছে। চলো, দেখি।',en:'Hear the microphone? Something’s started in the hall. Come on, let’s see.',seconds:3.5},
    {id:'friend-hall-2',who:'তন্বী',name:'Tonni',female:true,bn:'হলে একটু ঢুকি? দশ মিনিট বসব, খারাপ লাগলে বের হয়ে আসব।',en:'Shall we look into the hall? Ten minutes. If it’s bad, we leave.',seconds:3.5},
    {id:'friend-hall-3',who:'তন্বী',name:'Tonni',female:true,bn:'বোর্ডটা দেখো তো, এরপর কী আছে।',en:'Have a look at the board. What’s on next?',seconds:1.95}
  ],
  madhu:[
    {id:'friend-madhu-1',who:'তন্বী',name:'Tonni',female:true,bn:'মধুর ক্যান্টিনে যাবা? কেউ না কেউ তর্ক করতেছেই। চা খাইতে খাইতে শুনি, চলো।',en:'Shall we go to Modhur Canteen? Somebody is always arguing there. Let’s listen over tea.',seconds:4.52},
    {id:'friend-madhu-2',who:'তন্বী',name:'Tonni',female:true,bn:'মধুতে যাবা? শিঙাড়া গরম থাকতে থাকতে।',en:'Want to go to Modhur? While the shingaras are still hot.',seconds:2.24}
  ],
  stall:[
    {id:'friend-stall-1',who:'তন্বী',name:'Tonni',female:true,bn:'লাইনটা ছোট এখন। ফুচকা খাইলে এখনই।',en:'The line’s short. If it’s fuchka, it’s now.',seconds:2.23}
  ],
  campaign:[
    {id:'friend-campaign-1',who:'তন্বী',name:'Tonni',female:true,bn:'মধুতে প্রার্থীরা টেবিলে টেবিলে ঘুরতেছে। চলো, শুনি কে কী বলে।',en:'The candidates are going from table to table at Modhur. Come on, let’s hear what they say.',seconds:3.23},
    {id:'friend-campaign-2',who:'তন্বী',name:'Tonni',female:true,bn:'ডাকসুর সামনে আজকে খোলা বিতর্ক, সাড়ে তিনটায়। যাবা?',en:'There’s an open debate in front of DUCSU today, at half past three. Coming?',seconds:2.88}
  ],
  forum:[
    {id:'friend-forum-1',who:'তন্বী',name:'Tonni',female:true,bn:'ডাকসুর সামনে বিতর্ক শুরু হইছে। প্রার্থীরা প্রশ্নের জবাব দিতেছে।',en:'The debate in front of DUCSU has begun. The candidates are taking questions.',seconds:3.87}
  ]
}
export const march=[
  {id:'seats',bn:'নিয়ম মেনে সিট',en:'Beds by the rules',
    calls:[
      {call:{id:'march-seats-call-1',who:'জাহিদ',name:'Zahid',female:false,bn:'সিটের তালিকা কোথায়?',en:'Where is the list of beds?',seconds:1.16},answer:{id:'march-seats-answer-1',bn:'দেয়ালে চাই, দেয়ালে!',en:'On the wall, on the wall!',seconds:1.09}},
      {call:{id:'march-seats-call-2',who:'জাহিদ',name:'Zahid',female:false,bn:'মেঝেতে আর কত রাত?',en:'How many more nights on the floor?',seconds:1.4},answer:{id:'march-seats-answer-2',bn:'একটাও না, একটাও না!',en:'Not one more, not one more!',seconds:1.62}},
      {call:{id:'march-seats-call-3',who:'জাহিদ',name:'Zahid',female:false,bn:'সিট দেবে কে?',en:'Who gives out the beds?',seconds:1.04},answer:{id:'march-seats-answer-3',bn:'প্রশাসন, প্রশাসন!',en:'The hall office, the hall office!',seconds:1.44}},
      {call:{id:'march-seats-call-4',who:'জাহিদ',name:'Zahid',female:false,bn:'কারও ভাইয়ের সুপারিশ?',en:'A word from somebody’s bhai?',seconds:1.35},answer:{id:'march-seats-answer-4',bn:'লাগবে না, লাগবে না!',en:'Don’t need it, don’t need it!',seconds:1.26}},
      {call:{id:'march-seats-call-5',who:'জাহিদ',name:'Zahid',female:false,bn:'খালি সিট পড়ে আছে!',en:'There are beds standing empty!',seconds:1.32},answer:{id:'march-seats-answer-5',bn:'খাতা খোলো, খাতা খোলো!',en:'Open the book, open the book!',seconds:1.78}},
      {call:{id:'march-seats-call-6',who:'জাহিদ',name:'Zahid',female:false,bn:'চার খাটে কয়জন?',en:'Four beds, how many people?',seconds:1.27},answer:{id:'march-seats-answer-6',bn:'চারজন, চারজন!',en:'Four of us, four of us!',seconds:1.36}}
    ],
    address:{id:'march-seats-address',who:'শর্মী',name:'Sharmi',female:true,seconds:47.203,lines:[
      {at:.6,to:2.95,bn:'বন্ধুরা, একটু দাঁড়াই। পেছনের সবাই আসুক।',en:'Friends, let’s stop a moment. Let the people at the back catch up.'},
      {at:3.45,to:7.16,bn:'আমার হলের একটা রুমে বাইশজন থাকি। খাট আটটা, বাকিরা মেঝেতে।',en:'In my hall there are twenty-two of us in one room. Eight beds. The rest sleep on the floor.'},
      {at:7.66,to:9.93,bn:'আমাদের দাবি তিনটা, তিনটাই এক পাতায় ধরে।',en:'We have three demands. All three fit on one page.'},
      {at:10.43,to:14.45,bn:'এক, প্রতিটা হলে সিটের তালিকা দেয়ালে টাঙাতে হবে। রুম, সিট, নাম, মেয়াদ।',en:'One, in every hall the list of beds goes on the wall. Room, bed, name, until when.'},
      {at:14.95,to:19.42,bn:'দুই, সিট দেবে হল প্রশাসন, নিয়ম মেনে। কোনো বড় ভাই না, কোনো বড় আপুও না।',en:'Two, the hall gives out the beds, by the rules. No senior bhai does, and no senior apu.'},
      {at:19.92,to:24.1,bn:'কে আগে পাবে, সেটাও লেখা থাকুক। যার বাড়ি দূরে, যার টানাটানি বেশি, সে আগে।',en:'Write down who comes first, too. Whoever lives furthest away and has the least.'},
      {at:24.6,to:30.17,bn:'তিন, গণরুম বলেন আর বড় রুম বলেন, সেখানে যারা আছে, এই মাসেই সবার একটা করে খাট চাই।',en:'Three, call it a mass room or a big room, everyone in it needs a bed of their own this month.'},
      {at:30.67,to:33.74,bn:'আর পাস করে চলে গেছে, এমন মানুষের নামে সিট থাকবে না।',en:'And no bed stays in the name of someone who has graduated and gone.'},
      {at:34.54,to:38.51,bn:'এই কাজ হল প্রাধ্যক্ষের অফিসের। চিঠিটা আমরা আজ তাঁদের হাতেই দেব।',en:'That is the job of the hall provost’s office. Today we put the letter in their hands.'},
      {at:39.31,to:43.16,bn:'আমরা কাউকে হারাতে আসিনি। একটা ঘুমানোর জায়গা চাইতে এসেছি।',en:'We didn’t come to beat anyone. We came to ask for a place to sleep.'},
      {at:43.66,to:46.29,bn:'উত্তর চাই লিখিত, তারিখসহ। চলুন, এগোই।',en:'We want the answer in writing, with a date. Come, let’s go on.'}]}},
  {id:'canteen',bn:'থালায় ন্যায্য খাবার',en:'A fair plate',
    calls:[
      {call:{id:'march-canteen-call-1',who:'শর্মী',name:'Sharmi',female:true,bn:'ডালের ভেতর ডাল কই?',en:'Where’s the dal in the dal?',seconds:1.56},answer:{id:'march-canteen-answer-1',bn:'খুঁজে দেখো, খুঁজে দেখো!',en:'Look for it, look for it!',seconds:1.43}},
      {call:{id:'march-canteen-call-2',who:'শর্মী',name:'Sharmi',female:true,bn:'দাম বেড়েছে, মাছের টুকরা?',en:'The price went up. And the fish?',seconds:1.76},answer:{id:'march-canteen-answer-2',bn:'ছোট হয়েছে, ছোট হয়েছে!',en:'It got smaller, it got smaller!',seconds:1.48}},
      {call:{id:'march-canteen-call-3',who:'শর্মী',name:'Sharmi',female:true,bn:'দামের তালিকা?',en:'The price list?',seconds:1.11},answer:{id:'march-canteen-answer-3',bn:'টাঙাতে হবে, টাঙাতে হবে!',en:'Put it up, put it up!',seconds:1.76}},
      {call:{id:'march-canteen-call-4',who:'শর্মী',name:'Sharmi',female:true,bn:'রান্নাঘর বন্ধ কেন?',en:'Why is the kitchen shut?',seconds:1.29},answer:{id:'march-canteen-answer-4',bn:'খুলে দাও, খুলে দাও!',en:'Open it up, open it up!',seconds:1.69}},
      {call:{id:'march-canteen-call-5',who:'শর্মী',name:'Sharmi',female:true,bn:'পেট ভরলে কী চাই?',en:'With a full stomach, what do we want?',seconds:1.13},answer:{id:'march-canteen-answer-5',bn:'পড়তে চাই, পড়তে চাই!',en:'We want to study, want to study!',seconds:1.39}},
      {call:{id:'march-canteen-call-6',who:'শর্মী',name:'Sharmi',female:true,bn:'ভালো খাবার কার হক?',en:'Who has a right to good food?',seconds:1.31},answer:{id:'march-canteen-answer-6',bn:'সবার হক, সবার হক!',en:'Everyone, everyone!',seconds:1.54}}
    ],
    address:{id:'march-canteen-address',who:'জাহিদ',name:'Zahid',female:false,seconds:50.86,lines:[
      {at:.6,to:3.37,bn:'একটু থামি। গলা জমিয়ে রাখেন, এখন কাজের কথা।',en:'Let’s stop here. Save your voices, now to business.'},
      {at:3.87,to:7.81,bn:'এক মাস ধরে আমরা খাতায় লিখেছি, কোন দিন কী দাম, থালায় কী ছিল।',en:'For a month we wrote it down. Every day the price, and what was on the plate.'},
      {at:8.31,to:11.31,bn:'একই দামে মাছের টুকরা ছোট হয়েছে, ডাল পাতলা হয়েছে।',en:'For the same money the fish got smaller and the dal got thinner.'},
      {at:11.81,to:16.46,bn:'দাবি এক, দামের তালিকা দরজায় টাঙান। দাম বাড়ানোর আগে আমাদের সঙ্গে বসেন।',en:'One, hang the price list on the door. Before you raise a price, sit down with us.'},
      {at:16.96,to:21.65,bn:'দুই, প্রতি সপ্তাহে রান্নাঘর দেখবে একটা দল। সেই দলে ছাত্রছাত্রীরাও থাকবে।',en:'Two, every week a team looks at the kitchen, and there are students on that team.'},
      {at:22.15,to:25.31,bn:'ওরা দেখবে তেলটা কবেকার, পানিটা কোথাকার, হাঁড়ি ধোয়া কি না।',en:'They check how old the oil is, where the water comes from, and whether the pots are clean.'},
      {at:25.81,to:29.98,bn:'তিন, খাবারের জন্য হল কত টাকা দেয়, কোথায় যায়, সেটা নোটিশ বোর্ডে চাই।',en:'Three, what the hall pays towards food, and where it goes. Put that on the notice board.'},
      {at:30.48,to:34.76,bn:'ভালো খাবার মানে পোলাও-মাংস না। পরিষ্কার ভাত, ডালের মতো ডাল, একটা তরকারি।',en:'Good food doesn’t mean polao and meat. Clean rice, dal that is dal, one curry.'},
      {at:35.56,to:40.57,bn:'রান্নাঘরের মামাদের সঙ্গে আমাদের কোনো ঝগড়া নেই। ওনাদের বেতনও সময়মতো চাই।',en:'We have no quarrel with the men in the kitchen. They should be paid on time, too.'},
      {at:41.07,to:45.63,bn:'এই কাজ হল প্রশাসন আর ক্যান্টিন কমিটির। চিঠিতে দুইটা নামই লেখা আছে।',en:'This is for the hall administration and the canteen committee. Both are on the letter.'},
      {at:46.43,to:49.94,bn:'সাত দিন সময় দিলাম। সাত দিন পরে আবার আসব, থালা হাতে।',en:'You have seven days. In seven days we’ll be back, with our plates in our hands.'}]}},
  {id:'buses',bn:'রাতের শেষ বাস',en:'A last bus home',
    calls:[
      {call:{id:'march-buses-call-1',who:'জাহিদ',name:'Zahid',female:false,bn:'রাত নয়টার পরে?',en:'After nine at night?',seconds:1.11},answer:{id:'march-buses-answer-1',bn:'বাস চাই, বাস চাই!',en:'We want a bus, want a bus!',seconds:1.61}},
      {call:{id:'march-buses-call-2',who:'জাহিদ',name:'Zahid',female:false,bn:'মোড়ের বাতি?',en:'The light on the corner?',seconds:.83},answer:{id:'march-buses-answer-2',bn:'জ্বলতে হবে, জ্বলতে হবে!',en:'Must be on, must be on!',seconds:1.39}},
      {call:{id:'march-buses-call-3',who:'জাহিদ',name:'Zahid',female:false,bn:'রাতের রাস্তা কাদের?',en:'Whose street is it at night?',seconds:1.25},answer:{id:'march-buses-answer-3',bn:'আমাদেরও, আমাদেরও!',en:'Ours as well, ours as well!',seconds:1.18}},
      {call:{id:'march-buses-call-4',who:'জাহিদ',name:'Zahid',female:false,bn:'ভয় নিয়ে ঘরে ফেরা?',en:'Going home afraid?',seconds:1.28},answer:{id:'march-buses-answer-4',bn:'আর না, আর না!',en:'No more, no more!',seconds:1.35}},
      {call:{id:'march-buses-call-5',who:'জাহিদ',name:'Zahid',female:false,bn:'ক্লাস শেষ, টিউশন শেষ?',en:'Class is over, tuition is over?',seconds:1.41},answer:{id:'march-buses-answer-5',bn:'বাস কোথায়, বাস কোথায়?',en:'Where’s the bus, where’s the bus?',seconds:1.57}},
      {call:{id:'march-buses-call-6',who:'জাহিদ',name:'Zahid',female:false,bn:'শেষ বাস ছাড়বে কখন?',en:'When does the last bus leave?',seconds:1.26},answer:{id:'march-buses-answer-6',bn:'সবাই উঠলে, সবাই উঠলে!',en:'When everyone’s on, when everyone’s on!',seconds:1.46}}
    ],
    address:{id:'march-buses-address',who:'শর্মী',name:'Sharmi',female:true,seconds:46.184,lines:[
      {at:.6,to:3.42,bn:'সবাই একটু কাছে আসেন। কথাটা রাতের রাস্তা নিয়ে।',en:'Come a little closer, everyone. This is about the street at night.'},
      {at:3.92,to:8.17,bn:'ল্যাব শেষ হয় রাতে। টিউশনি শেষ হয় রাতে। কিন্তু বাস শেষ হয় সন্ধ্যায়।',en:'Labs finish at night. Tuition finishes at night. But the buses finish in the evening.'},
      {at:8.67,to:13.14,bn:'আমার এক বান্ধবী রোজ রাতে ফোন কানে দিয়ে হাঁটে। ওপাশে কেউ নেই, শুধু ভান করে।',en:'A friend of mine walks home every night with the phone to her ear. Nobody’s there. She pretends.'},
      {at:13.64,to:16.99,bn:'এক, রাত দশটা পর্যন্ত প্রতিটা রুটে অন্তত একটা বাস চাই।',en:'One, until ten at night we want at least one bus on every route.'},
      {at:17.49,to:21.48,bn:'দুই, বাস যাবে মেয়েদের হলের গেট পর্যন্ত। মোড়ে নামিয়ে দিলে হবে না।',en:'Two, it goes right to the gates of the women’s halls. Dropping us at the corner won’t do.'},
      {at:21.98,to:26.02,bn:'চালক আর হেল্পার ভাইদের রাতের ভাতা দেন। ওনাদেরও তো বাড়ি ফিরতে হয়।',en:'And pay the driver and the helper for the late shift. They have to get home, too.'},
      {at:26.52,to:31.5,bn:'তিন, ক্যাম্পাসের নষ্ট বাতি ঠিক করতে হবে। কোনটা কোনটা নষ্ট, তালিকা আমাদের কাছে আছে।',en:'Three, fix the broken lights on campus. We have a list of every one that’s out.'},
      {at:32.3,to:36.94,bn:'বাস দেবে পরিবহন অফিস, বাতি দেবে প্রকৌশল দপ্তর। চিঠি দুই জায়গাতেই যাচ্ছে।',en:'Buses are for the transport office, lights for the engineers. Both are getting this letter.'},
      {at:37.74,to:41.2,bn:'রাতের রাস্তা শুধু সাহসীদের না। যে ভয় পায়, রাস্তাটা তারও।',en:'The night isn’t only for the brave. If you’re afraid, it’s your street, too.'},
      {at:41.7,to:45.27,bn:'এই কথা শুধু মেয়েদের না। যার বাড়ি দূরে, যার পকেট খালি, সবার।',en:'And this isn’t only about women. It’s for everyone who lives far away with an empty pocket.'}]}}
]
