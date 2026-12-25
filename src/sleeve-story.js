// State survives travelling, closing a conversation, changing heroes and
// restoring a slot. Only a specific choice or an elapsed promise advances it.
const stages=['book','choose','ready','search','found','reunited','missed','paid']
export function readSleeve(raw){
  const pattern=['blue','red'].includes(raw?.pattern)?raw.pattern:null
  const stage=stages.includes(raw?.stage)?raw.stage:'book'
  const value=v=>Number.isSafeInteger(v)&&v>=0?v:0
  const visits={}
  for(const key of ['aunt','stitch','pickup','trolley','apprentice','porter','market'])
    visits[key]=Math.min(100000,value(raw?.visits?.[key]))
  return {stage:!pattern&&stages.indexOf(stage)>1?'book':stage,pattern,visits,
    deadline:value(raw?.deadline),extended:!!raw?.extended,photo:!!raw?.photo,
    promise:!!raw?.promise,wearers:value(raw?.wearers)&7,clue:!!raw?.clue}
}
export const nowMinute=clock=>clock.ordinal*1440+Math.floor(clock.minute)
export const stitchName=pattern=>pattern==='blue'?'Blue flowers':'Red vine'
export const gate=pattern=>pattern==='blue'?'Taxi':'Bus'
export function progress(s,action,clock,persona=0){
  const stage=s.stage
  if(action==='book'&&stage==='book')s.stage='choose'
  else if(['blue','red'].includes(action)&&stage==='choose'){
    s.stage='ready';s.pattern=action;s.photo=false
  }else if(action==='photo'&&s.visits.aunt&&!s.pattern&&!s.photo)s.photo=true
  else if(action==='seek'&&s.visits.aunt&&(stage==='ready'||s.photo&&['book','choose'].includes(stage))){
    // Without a market visit, the only clue is her aunt's old blue cuff.
    s.pattern??='blue';s.stage='search';s.deadline||=nowMinute(clock)+90
  }else if(action==='miss'&&['book','choose','ready','search'].includes(stage)&&s.visits.aunt){
    if(!s.pattern){s.pattern='blue';s.photo=true}
    s.stage='missed'
  }else if(action==='wait'&&stage==='search'&&persona===2&&!s.extended){
    s.extended=true;s.deadline+=45
  }else if(action==='clue'&&stage==='search'&&!s.clue)s.clue=true
  else if(action==='recognise'&&stage==='search')s.stage='found'
  else if(action==='reunite'&&stage==='found')s.stage='reunited'
  else if(action==='fit'&&stage==='missed')s.stage='paid'
  else return false
  return true
}

export const speech={
  stitch:[
    ['হাতায় নীল ফুল দেব, নাকি লাল লতা?','Blue flowers on the sleeves, or a red vine?'],
    ['নীল ফুলই সই। খালাকে আনতে আজ এই কুর্তিটাই পরব।','Blue flowers it is. I’ll wear this kurti to pick up my aunt today.'],
    ['লাল লতা দিই। খালাকে আনতে আজ এই কুর্তিটাই পরব।','A red vine, then. I’ll wear this kurti to pick up my aunt today.'],
    ['খালাকে দেখেছেন? ফোনটা বন্ধ হয়ে গেছে।','Have you seen my aunt? My phone’s dead.'],
    ['খালা! এই যে আমি! ভাগ্যিস আপনি হাতাটা চিনেছেন।','Khala! Here I am! Thank goodness you recognised my sleeve.'],
    ['শেষে মাইকে নাম শুনে খালাকে পেলাম। কী যে ভয় পেয়েছিলাম!','They called my name over the loudspeaker. That’s how I found her. I was so scared!'],
    ['আপনার হাতাতেও এই নকশা করে দেব। আশি টাকা লাগবে।','I can stitch the same design on your sleeves for eighty taka.'],
    ['আপনার হাতায় নকশাটা বেশ মানিয়েছে!','That pattern really suits you!']
  ],
  aunt:[
    ['রূপার ফোনটা বন্ধ। ও কোন গেটে দাঁড়িয়ে আছে জানেন?','Rupa’s phone is off. Do you know which gate she’s at?'],
    ['এই পুরোনো ছবিটা দেখুন। মেয়েটা এখনো নিজের জামায় নকশা করে।','Look at this old photo. She still embroiders her own clothes.'],
    ['গাড়িটা চলে যাবে। দয়া করে ওকে একটু খুঁজে দেবেন?','Our car’s about to leave. Could you please find her?'],
    ['আমি এখানেই আছি। ওকে নিয়ে আসবেন।','I’ll wait here. Bring her back with you.'],
    ['রূপা! এতক্ষণ কোথায় ছিলি মা? আপনাকে অনেক ধন্যবাদ।','Rupa! Where have you been, sweetheart? Thank you so much.']
  ],
  porter:[
    ['সকালে বোঝা বই, বিকেলে দোকানে দোকানে কাপড় পৌঁছে দিই।','I haul loads in the morning and deliver fabric to the stalls after lunch.'],
    ['রূপাকে খুঁজছেন? নিচতলায় কাপড়ের দোকানের পাশে দেখেন।','Looking for Rupa? Try by the fabric stall downstairs.'],
    ['উপরের তলায় পুঁথিঘর। খাতাটা ওখানেই পাবেন।','Puthighar is upstairs. You’ll find the book there.'],
    ['সেদিনের শরবতটা এখনো মনে আছে!','I still remember that sherbet you brought me!']
  ],
  apprentice:[
    ['শিরিন আপার কাছে কাজ শিখছি। আজ প্রথম হাতা সেলাই করলাম।','I’m learning from Shirin apa. I stitched my very first sleeve today.'],
    ['নীল সুতোয় ফুলটা ভালো ফুটবে। লাল লতাও মন্দ না।','The flowers would stand out in blue thread. I like the red vine too.'],
    ['রূপার খালা আজই ফিরছেন। ওকে একটু দেখে রাখবেন।','Rupa’s aunt is coming home today. Keep an eye out for her.'],
    ['ফুচকার টকটা দারুণ ছিল। ধন্যবাদ!','That tamarind sauce with the fuchka was lovely. Thanks!']
  ],
  trolley:[
    ['সকালের ফ্লাইটে ভিড় বেশি। ট্রলি নিয়ে ডান দিকে যান।','Morning flights get crowded. Take your trolley to the right.'],
    ['নীল ফুল? ট্যাক্সির দিকে যেতে দেখেছি।','Blue flowers? She went towards the taxis.'],
    ['লাল লতা? বাসের দিকটায় দেখেন।','A red vine? Try the bus side.'],
    ['একটা মেয়ে ফোনের চার্জার খুঁজছিল। মনে হয় ওদিকেই গেছে।','Someone was looking for a phone charger. I think she went that way.']
  ],
  pickup:[
    ['ফোনে বলল তিন নম্বর টার্মিনাল। এখন বলে গেট বদলেছে!','They said Terminal 3 on the phone. Now the gate’s changed!'],
    ['বাবু ভাই, আপনি বললে আরেকটু অপেক্ষা করি।','For you, Babu bhai, I can wait a little longer.'],
    ['গাড়ি এখানেই থাকবে। আপনারা খুঁজে দেখেন।','The car’s staying here. Go and look.'],
    ['পেয়ে গেছেন? উঠুন, রাস্তায় খুব জ্যাম।','Found her? Get in, traffic’s terrible.']
  ]
}
export function cue(role,index){return {line:speech[role][index],voice:[role,index]}}
export function nextStep(s){
  switch(s.stage){
    case 'book':return s.photo?'Return to Runa with the old photo or meet Rupa at New Market.':'Meet Rupa at New Market. She needs a pattern book from upstairs.'
    case 'choose':return 'Choose a stitch with Rupa at New Market.'
    case 'ready':return stitchName(s.pattern)+(s.deadline?' · Runa is waiting at arrivals.':' · Meet Runa at Terminal 3 arrivals.')
    case 'search':return 'Find the '+stitchName(s.pattern).toLowerCase()+' near '+(s.clue?gate(s.pattern):'the arrivals doors')+'.'
    case 'found':return 'Meet Rupa and Runa at the middle arrivals door.'
    case 'missed':return 'They found each other. Visit Rupa at New Market for a fitting.'
    case 'paid':return 'Fitted at New Market · '+stitchName(s.pattern)
    case 'reunited':return 'Together again · '+stitchName(s.pattern)+' unlocked'
  }
}
