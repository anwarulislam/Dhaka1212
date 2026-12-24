import {spaceAudio} from './place-audio.js'
import {assetUrl} from './assets.js'
export const speakers={student:'Sakib',guide:'Nishat',attendant:'Runa',merchant:'Kamal'}
export const dialogue={
  "student": [
    "কী খবর?",
    "ক্যারম চলছে।",
    "চলুন!",
    "কার্জন হলের সামনে ছবি তুলেছেন?",
    "আচ্ছা, কাল আবার দেখা হবে।",
    "চা খাবেন?",
    "চায়ের দোকানে চলেন।",
    "আজকে ক্যাম্পাসে মেলা বসেছে।",
    "শুভ নববর্ষ!",
    "বইটা কি পেয়েছেন?"
  ],
  "guide": [
    "আমাদের ক্যাম্পাসে স্বাগতম!",
    "এদিকে আসুন।",
    "আপনার কার্ডে সিল দিয়ে দিলাম।",
    null,
    "বন্ধুদের সঙ্গেও পরিচয় করিয়ে দেব।"
  ],
  "attendant": [
    "বলুন।",
    "সামনের কাউন্টারে নামটা লিখুন।",
    null,
    "একটু বসুন।",
    "ধন্যবাদ। ভালো থাকবেন।"
  ],
  "merchant": [
    "আসেন ভাই, কী লাগবে?",
    "পাইকারি নিলে দাম কম পড়বে।",
    "আজকে কিন্তু মাল বেশি নাই।",
    "গরম জিলাপি, এইমাত্র নামাইলাম!",
    "কথা দিলাম, ঠকবেন না।",
    "আচ্ছা, ঠিক আছে।",
    "না ভাই, এত কমে হবে না।",
    "আপনার জন্য এইটাই শেষ দাম।",
    "সব শেষ হয়ে গেছে ভাই।",
    "আর কিছু লাগবে?"
  ],
  "passenger": [
    "মামা, যাবেন?",
    "এইখানে নামিয়ে দেন। ধন্যবাদ।",
    "ভাড়া একটু কম রাখেন না!",
    null,
    "আস্তে চালাবেন, মামা।",
    "মামা, সামনে বাঁয়ে যাবেন।",
    "সামনে ডানে মোড় নেন।",
    "সোজা যান, আমি বলতেছি।",
    "একটু সামনে থামেন।",
    "মামা, ওই যে হলুদ দাগটা!"
  ],
  "conductor": [
    "পেছনে যান, পেছনে জায়গা আছে!",
    "নামলে সামনে আসেন।",
    "মামা, ভাড়াটা দেন।",
    "দরজার সামনে দাঁড়াবেন না।",
    "চলেন, ওস্তাদ!",
    "ফার্মগেট, ফার্মগেট!",
    "শাহবাগ, গুলিস্তান!",
    "পিছনে খালি আছে!",
    "আরেকটা বাস আইসা পড়ছে!"
  ],
  "rafi": [
    "আচ্ছা মামা, কোন দিকে যাবেন?",
    "সামনে অনেক জ্যাম। গলি দিয়ে যাই?",
    "রাস্তা ছাড়েন, অ্যাম্বুলেন্স আসছে!",
    null,
    null
  ],
  "nila": [
    "আলোটা দারুণ! একটা ছবি তুলি।",
    "এই তো, কার্জন হল।",
    "এই বইটার পুরনো সংস্করণ আছে?",
    "আচ্ছা, আমি একটু খোঁজ নিয়ে দেখি।",
    "এই ছবিটাই রাখব। বেশ হয়েছে!"
  ],
  "babu": [
    "চকবাজারের ব্যাপারই আলাদা!",
    "পাইকারি নিলে কত রাখবেন?",
    "অনেক দিন পরে দেখা, কী খবর?",
    "আরে, দোকান তো জমে গেছে!",
    "চলেন, এক হাত ক্যারম খেলি।"
  ],
  "iqbal": [
    "বইটার ছাপার সাল দেখে নেবেন।",
    "নীলক্ষেতে খুঁজে দেখেন, পেয়ে যাবেন।",
    "ভুল কপি আনলে কিন্তু ফেরত নেবে না।",
    "ঠিক এই বইটাই খুঁজছিলাম!",
    "ধন্যবাদ, আবার আসবেন।"
  ],
  "farah": [
    "ওষুধের প্যাকেটটা একটু নিয়ে যাবেন?",
    "ঢাকা মেডিকেলের সামনে লোক আছে।",
    "সাবধানে যাবেন, তাড়াহুড়া করবেন না।",
    null,
    "খুব উপকার করলেন, ধন্যবাদ।"
  ]
}
const english={
  student:['How’s it going?','They’re playing carrom.','Let’s go!','Have you taken a photo outside Curzon Hall?','See you again tomorrow.',"Tea?","Let’s go to the tea stall.","There’s a fair on campus today.","Happy New Year!","Did you find the book?"],
  guide:['Welcome to our campus!','This way, please.','I’ve stamped your card.',null,'I’ll introduce you to my friends too.'],
  attendant:['How can I help?','Write your name at the front desk.',null,'Please sit for a moment.','Thanks and take care.'],
  merchant:['Come in, brother. What can I get you?','Buy wholesale for a better price.','I don’t have much stock today.','Hot jilapi, just out of the fryer!','You have my word. It’s a fair deal.',"All right. It’s a deal.","No, brother. That’s too low.","For you, that’s my best price.","All sold out, brother.","Anything else?"],
  passenger:['Going my way, mama?','Let me off here. Thanks.','Can you lower the fare?',null,'Slow down, mama!',"Take a left up ahead, mama.","Turn right up ahead.","Straight on. I’ll tell you when.","Stop just up ahead.","Mama, see the yellow marker?"],
  conductor:['Move back, there’s room!','Come forward to get off.','Your fare, please.','Don’t stand at the door.','Let’s go, driver!',"Farmgate, Farmgate!","Shahbag, Gulistan!","There’s room in the back!","Another bus is coming!"],
  rafi:['Where are you heading, mama?','Traffic is bad ahead. Shall I take a side street?','Make way for the ambulance!'],
  nila:['Great light. Let me take a picture.','There it is. Curzon Hall.','Do you have an older edition of this book?','Let me look into it.','This one is a keeper!'],
  babu:['Nothing beats Chawk Bazar!','What is your wholesale price?','Long time no see! How are you?','Business is booming!','How about a round of carrom?'],
  iqbal:['Check the year it was printed.','Try Nilkhet. You should find it there.','They won’t take the wrong copy back.','That’s exactly the book I wanted!','Thanks. Come again!'],
  farah:['Could you take a package of medicine?','Someone is waiting outside Dhaka Medical.','Take care. Don’t rush.',null,'You’ve been a great help. Thank you.']
}
export function wireSpeech(g){
  const voice=new Audio()
  const caption=document.createElement('div')
  caption.className='voice-cue';caption.hidden=true
  document.body.appendChild(caption)
  let output,timeout
  function end(){
    clearTimeout(timeout);g.speakingSite=null
    g.mixer.areaSpeaking=false
    caption.hidden=true;voice.pause()
  }
  g.playLine=(key,i=0)=>{
    if(!dialogue[key]?.[i]||!g.mixer.ctx)return
    end()
    if(!output){
      output=spaceAudio(g.mixer.ctx,g.mixer.ctx.createMediaElementSource(voice),g.mixer.bus)
    }
    output(g,true)
    g.speakingSite=g.landmarks.current?.id
    g.mixer.areaSpeaking=true
    const label=speakers[key]||key[0].toUpperCase()+key.slice(1)
    caption.textContent=label+'  ·  '+(g.settings.subtitle==='বাংলা'?dialogue:english)[key][i]
    caption.hidden=false
    voice.src=assetUrl('audio/places/'+key+'-'+i+'.mp3')
    voice.volume=g.settings.voices/100
    voice.play().catch(()=>{})
    voice.onended=()=>{clearTimeout(timeout);timeout=setTimeout(end,Math.max(200,1800-voice.duration*1000))}
    timeout=setTimeout(end,5500)
  }
  return end
}
