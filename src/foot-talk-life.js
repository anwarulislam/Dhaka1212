import {districtStyle} from './district.js'
import {nextOpening} from './dhaka-calendar.js'

// The names follow the same eleven wardrobe slots as createCrowd. Keep a
// resident's memories on their route, never on the recycled skinned mesh.
const profiles=[
  ['Hasib','হাসিব','Print worker','প্রেস থেকে ফিরছি। হাতে এখনো কালি!','Just clocked off at the press. Still got ink on my hands!'],
  ['Tisha','তিশা','Student','নীলক্ষেত থেকে বই আনলাম। ব্যাগটা কেমন ভারী দেখেন!','Just got my books from Nilkhet. Feel the weight of this bag!'],
  ['Munir','মুনীর','Caterer','আজকে দেড়শ জনের কাচ্চি। রাঁধুনি মাত্র দুইজন!','Kacchi for a hundred and fifty guests today. Just two cooks!'],
  ['Ratul','রাতুল','Tutor','ছাত্র আমার অঙ্কে ভালো। আমারে দেখলেই ঘুমায়!','My pupil’s great at maths. Takes one look at me and falls asleep!'],
  ['Jui','জুঁই','Florist','রজনীগন্ধার দাম বাড়ছে, বিয়ার সিজন তো।','Tuberoses cost more these days. Wedding season.'],
  ['Mita','মিতা','Tailor','ব্লাউজ লাগবে কালকে, মাপ দেবে আজকে। বলেন তো কী করি?','They want a blouse tomorrow and gave me the measurements today!'],
  ['Hannan','হান্নান','Bus conductor','সারাদিন খালি খুচরা খুঁজি। ছুটির দিনও অভ্যাস যায় না!','I’m always hunting for change, even on my day off the bus.'],
  ['Shakila','শাকিলা','Club cricketer','আজকে বলটা ছাদে উঠছে। এখন বাড়িওয়ালারে কে ডাকে?','We hit the ball onto the roof. Who’s going to tell the landlord?'],
  ['Raka','রাকা','Nurse','ডিউটি শেষ। এখন এক কাপ কড়া চা হলেই হয়।','Shift’s over. Now all I need is a strong cup of tea.'],
  ['Aziz','আজিজ','Watch repairer','ঢাকার বাসের সময় আমার ঘড়িতে মেলে না।','My watches never seem to agree with the bus timetable.'],
  ['Kamal','কামাল','Bookbinder','বই বাঁধাই করি। পড়ার ফুরসত কই?','I bind books for a living. Who has time to read them?']
]
const work=[
  ['কাল এক বিয়ের কার্ডে বরের নামটাই বাদ! ভাগ্যিস আগে দেখছি।','Caught a missing name on a wedding invitation yesterday. The groom’s!'],
  ['লাইব্রেরিতে একটা সিট রাখতে বান্ধবীকে বলেছি। এখন ওকেই খুঁজে পাই না।','My friend saved me a seat at the library. If only I could find her.'],
  ['কাচ্চিতে আলু কম হইলে দেখবেন, মাংস দিয়া আর মন ভরে না।','Skimp on the potatoes in kacchi and no amount of meat will save you.'],
  ['ওকে এখন রিকশা ভাড়া দিয়ে ভাগ শেখাই। একদম ঠিকঠাক পারে।','We practise division by splitting rickshaw fares. He gets every one right.'],
  ['মালায় একটা গোলাপ দিলে দেখবেন সাদা ফুলগুলাও ফুটে ওঠে।','Slip one red rose into a garland and the white flowers stand out too.'],
  ['আমার মা হাতেই নকশা করতেন। আমি এখনো তাঁর খাতাটা রাখছি।','Mum drew her own embroidery patterns. I still keep her notebook.'],
  ['একজন তো ভাড়ার বদলে পেয়ারা দিতে চাইল। লবণও ছিল সাথে!','Someone tried paying his fare with a guava. Even had salt for it!'],
  ['ছাদের ট্যাংকির পেছনে গত সপ্তাহে তিনটা বল পেয়েছি। সব আমাদের!','Found three balls behind the rooftop water tank last week. All ours!'],
  ['রাতের শিফটে কেবিনের এক খালা সবার জন্য পিঠা আনছিলেন।','A patient’s aunt brought pitha for the entire night shift.'],
  ['দাদার পকেটঘড়ি একদিন চালু করব। একটা চাকা খুঁজছি।','One day I’ll get my grandfather’s pocket watch working. I need one little gear.'],
  ['পুরোনো বই থেকে মাঝেমধ্যে চিঠি বের হয়। আলাদা করে ফেরত দিই।','I find letters tucked into old books. I always hand them back separately.']
]
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export const residentSlot=i=>(i*7+2)%profiles.length
export function profile(id){
  const [name,bn,job,...hello]=profiles[id]
  return {name,bn,job,hello,work:work[id]}
}
export function passerby(i,path){
  const id=residentSlot(i)
  const [name,bn,job,...hello]=profiles[id]
  return {id,name,bn,job,hello,work:work[id],path,seed:i,offence:null,greeted:false,gossip:0,waiting:false,helped:false,pauseUntil:0}
}

const streets={
  old:[
    ['চকের ইফতারের ভিড় দেখছেন? একজন লাইনে দাঁড়ায়, আরেকজন বাসায় খবর দেয়!','Seen the iftar queues at Chawk? One person gets in line, another updates the family!'],
    ['শাঁখারীবাজারে বাসার ঠিকানা লাগে না। কার ছেলে জিজ্ঞেস করলেই হয়।','In Shankhari Bazar you ask whose kid they are. Nobody needs a house number.'],
    ['ছাদে ঘুড়ি কাটছে, গলিতে সবাই দৌড়। সাবধানে যাইয়েন।','A kite just broke loose. Half the lane’s chasing it. Mind your step.']
  ],
  mirpur:[
    ['আজকাল মিরপুরে সবাই সিলেক্টর। চায়ের দোকানে একেকটা দল বানায়।','Every tea stall in Mirpur’s picked its own national team.'],
    ['দশ নম্বরে দেখা করতে বলছে। রাস্তাটার কোন পাশে সেটা বলে নাই।','Said to meet at Mirpur Ten. Forgot to say which side.'],
    ['বেনারসি পল্লিতে শাড়ি দেখতে গেছিলাম। রং দেখে বাছতেই রাত!','I went to Benarasi Palli for a sari. Took all day just to pick a colour.']
  ],
  gulshan:[
    ['দুই নম্বরে এক কাপ কফির দাম শুনে আমার ঘুম এমনিই গেছে!','Heard the price of coffee at Gulshan Two. Woke me right up!'],
    ['লেকের ধারে হাঁটতে আসছে গাড়ি নিয়ে। এখন পার্কিং খুঁজতেছে।','They drove here to walk by the lake. Still looking for parking.'],
    ['অফিসে সবাই তাড়াতাড়ি আসে। লিফটের লাইনেই দেরি হয়।','Everyone gets to the office early. The lift queue makes them late.']
  ],
  central:[
    ['ফার্মগেটে বাসে উঠলাম। পাশ দিয়ে যে হেঁটে গেল, সে আগে পৌঁছাইছে।','Caught a bus at Farmgate. The fellow walking alongside got there first.'],
    ['টিএসসিতে আড্ডা দিলে সময় যায় উড়ে। বাসায় গিয়ে কী বলব?','Time flies over tea at TSC. What am I telling them back home?'],
    ['কারওয়ান বাজারে ভোরে যান। ঢাকার অর্ধেক তখন ঘুমে, বাকি অর্ধেক বাজারে।','Visit Kawran Bazar at dawn. Half the city’s asleep and the other half’s shopping.']
  ]
}
export function localNews(g,m){
  const n=m.gossip++
  if(n%3===0){
    if(g.blackout)return ['কারেন্ট গেছে। আমাদের গলিতে আবার হারিকেন বের হইছে।','Power’s out. Our lane’s back to hurricane lamps.']
    if(g.rain)return ['গর্তের গভীরতা বুঝতে চান? সামনের রিকশার চাকা দেখেন।','Watch the rickshaw wheels ahead. That’ll tell you how deep the puddles are.']
    if(g.eid)return ['ঈদ মোবারক! বাসার সেমাই শেষ হবার আগেই যাই।','Eid Mubarak! I’d better get home before the shemai runs out.']
    if(g.night)return ['রাত হইছে। এখনো বাসের হর্ন শুনি, ভাবা যায়?','It’s late and the buses are still honking. Can you believe it?']
  }
  const lines=streets[districtStyle(g.pos.x,g.pos.z)]
  return lines[(m.seed+n)%lines.length]
}

export function greeting(m){
  if(m.offence==='hit')return ['আমারে মাইরা এখন কী চান? হাত নামান।','You hit me. What do you want now? Keep your hands down.']
  if(m.offence)return ['আবার কী? খোঁচা দিবেন না।','Back again? Enough with the jokes.']
  if(m.helped)return ['আপনি যে আমার ব্যাগটা খুঁজে দিলেন! চা খাবেন?','It’s you! You found my bag. Fancy a cup of tea?']
  if(m.greeted)return ['আবার দেখা! বলেন, কী খবর?','Good to see you again! What’s new?']
  return m.seed%2?['জি, আমাকে বলছেন?','Oh, were you talking to me?']:['কিছু খুঁজতেছেন?','Looking for something?']
}
export function answer(m,action,g){
  if(action==='apology'){
    const hit=m.offence==='hit'
    m.offence=null
    return hit?['আচ্ছা, বুঝলাম। আর কারও গায়ে হাত তুলবেন না।','I hear you. Keep your hands to yourself next time.']:
      ['থাক, বাদ দেন। চা খাইলে মাথা ঠান্ডা হয়।','Forget it. A little tea cools the temper.']
  }
  if(action==='tease'){
    m.offence='tease'
    return m.seed%2?['আমার হাঁটার গতি নিয়া আপনার এত চিন্তা কেন?','Why are you so worried about how fast I walk?']:
      ['আমারে দৌড়াইতে হইব কেন? বাস তো আপনি ছাড়ছেন না!','Why should I run? You’re not driving the bus!']
  }
  if(action==='news')return localNews(g,m)
  if(m.greeted)return m.work
  m.greeted=true
  return m.hello
}

// Return actual map destinations so a recommendation works with both the
// minimap and fast travel. Advice never targets the shared remote scene.
export function suggestions(g){
  const close=(items,point)=>items.filter(a=>point(a)&&distance(g.pos,point(a))>8)
    .sort((a,b)=>distance(g.pos,point(a))-distance(g.pos,point(b)))[0]
  const shops=g.shops.sites.filter(a=>nextOpening(a,g.clock)==null)
  const tea=close(shops.filter(a=>a.kind==='tea'),s=>s.stop)
  const useful=close(shops.filter(a=>a.kind!=='tea'),s=>s.stop)
  const landmark=close(g.landmarks.sites.filter(s=>!s.remote&&!s.home),s=>s.target)
  const pick=s=>s&&{point:s.stop,bn:s.bn,name:s.name}
  return [pick(tea),pick(useful),landmark&&{point:landmark.target,bn:landmark.bn,name:landmark.name}]
    .filter(Boolean).map(a=>({...a,metres:Math.round(distance(g.pos,a.point))}))
}

export function findBag(g,walker){
  const {path,seed}=walker.userData.local
  if(path.half||path.length<9)return
  const {city}=g,o=walker.position
  const furniture=city.streetProps?.(city.nearest(o.x,o.z).edge)??[]
  const t=(o.x-path.x)*path.dx+(o.z-path.z)*path.dz
  const direction=t>path.length*.5?-1:1
  for(const sign of [direction,-direction]){
    let best
    for(let d=.5;d<=12+seed%8;d+=.5){
      const s=t+sign*d
      if(s<.4||s>path.length-.4)break
      const x=path.x+path.dx*s,z=path.z+path.dz*s
      if(city.surface(x,z,.1)||!city.surface(x,z,2.4)||city.isWater(x,z)||city.reserved?.(x,z,.4)||
        g.takeover?.blocked?.(x,z)||g.outings?.blocked?.(x,z))break
      if(d<7)continue
      const p={x,z,y:.14}
      if(g.shops.sites.some(shop=>distance(shop.door,p)<4))continue
      if(furniture.some(a=>distance(a,p)<({pole:.55,tree:.65,palm:.75,bed:2.5,cart:1.7,spice:1.85,tea:1.85}[a.type]??.82)))continue
      best=p
    }
    if(best)return best
  }
}

// All twelve lines map verbatim to the eleven street voice reels. Topic
// labels and the English subtitle are UI, never substituted speech.
const districtTopics={
  old:[['চকবাজার','Chawk queues'],['শাঁখারীবাজার','Old lanes'],['ঘুড়ি','Rooftop kites']],
  mirpur:[['ক্রিকেট','Cricket'],['দশ নম্বর','Mirpur 10'],['বেনারসি পল্লি','Sari shopping']],
  gulshan:[['কফি','Cafés'],['লেক','The lake'],['অফিস','Rush hour']],
  central:[['ফার্মগেট','Farmgate buses'],['টিএসসি','TSC tea'],['কারওয়ান বাজার','Kawran Bazar']]
}
export function districtStories(pos){
  const id=districtStyle(pos.x,pos.z)
  return districtTopics[id].map(([bn,name],i)=>({bn,name,line:streets[id][i]}))
}
