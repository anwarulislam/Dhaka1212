// What six passengers say, and what they remember. Every scene is
// {line,actions} or an ending. Nothing here draws, drives or pays by itself:
// c.fx carries out money and health, so each story can be tested on its own.
import {people} from './fare-people.js'
import {befriend,promise} from './fare-state.js'

const heroes=[['রাফি','Rafi'],['নীলা','Nila'],['বাবু','Babu']]
const later=['leave','এখন না','Not now']
const say=(bn,en,actions,gesture='talk',more)=>({line:[bn,en],actions,gesture,...more})
// An answer that needs a vehicle. On foot the player offers to fetch one.
const fare=(bn,en,actions,gesture='ask')=>say(bn,en,[...actions,later],gesture,{fares:true})
const nila=c=>c.persona===1
const mama=c=>nila(c)?['আপা','apa']:['মামা','mama']
const tk=n=>'৳'+n
const digits=n=>String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d])
const bnTk=n=>'৳'+digits(n)
const accept=(rate,more)=>({end:'ride',rate,...more})
const walk=more=>({end:'walk',...more})
const paid=(pay,more)=>({end:'pay',pay,...more})
const done={end:'done'}
const thanks=[['pay','সাবধানে যাইয়েন','Go safely']]

const jalil={
  offer(c,a){
    const {p,m}=c,son=nila(c)?['মা','dear']:['বাবাজি','son']
    if(p.step===1&&!m.gift){
      if(a==='take'){m.gift=true;p.step=3;befriend(p,1);c.fx.health(35);return this.ask(c,'বাসায় গিয়া ভাজবা। এখন চলো, লঞ্চ '+digits(c.launch)+'-এ।','Fry it tonight. Now come on, my launch leaves at '+c.launch+'.')}
      if(a==='share'){m.gift=true;p.step=3;befriend(p,3);c.fx.health(20);return this.ask(c,'অর্ধেক? আমার বউও এই কথা কইত। চলো, লঞ্চ '+digits(c.launch)+'-এ।','Half? My wife used to say that. Come on, the launch leaves at '+c.launch+'.')}
      return say('চাঁদপুর থেইকা ফিরছি। ধরো, এই ইলিশটা তোমার।','I’m back from Chandpur. Here, this hilsa is yours.',
        [['take','চাচা, এইটা তো এক কেজির উপরে!','Chacha, this is over a kilo!'],['share','অর্ধেক আপনার বাসায় যাবে','Half of it goes home with you']],'happy')
    }
    if(a==='sixty')return accept(66,{launch:true})
    if(a==='bet')return say('আশি দিমু। কিন্তু লঞ্চ ছুটলে এক পয়সাও না। রাজি?','Eighty, then. But if I miss it, you get nothing. Agreed?',
      [['deal','রাজি','Deal'],['sixty','না, ছেষট্টিই ভালো','No, sixty-six is fine']],'ask')
    if(a==='deal')return accept(80,{launch:true,bet:true})
    if(p.step===3&&p.trips>1)return this.ask(c,...[
      ['আবার তুমি! লঞ্চ '+digits(c.launch)+'-এ। হাল ধরো।','You again! The launch leaves at '+c.launch+'. Take the wheel.'],
      ['ছেলেরা কইছে আমি ঘাটে না গেলে লঞ্চ ছাড়ব না। মিছা কথা, চলো।','The boys say the launch won’t leave without me. They’re lying. Let’s go.']][p.trips%2])
    return this.ask(c,son[0]+', সদরঘাট যাইবা? লঞ্চ ছাড়ব '+digits(c.launch)+'-এ।','Sadarghat, '+son[1]+'? My launch leaves at '+c.launch+'.')
  },
  ask:(c,bn,en)=>fare(bn,en,[['sixty','ছেষট্টি টাকা, উঠেন চাচা','Sixty-six, chacha. Climb on'],['bet','আশি দেন, লঞ্চ ধরায় দিব','Eighty, and you’ll make your launch']]),
  road:c=>[[.04,'চল্লিশ বছর লঞ্চ চালাইছি। তোমার রিকশারও একটা হাল আছে, ধইরা রাখো।','Forty years at a launch’s wheel. This thing has a rudder too. Hold it steady.'],
    [.4,'স্রোতের লগে যাও, উল্টা না। রাস্তাও একটা নদী।','Go with the current, never against it. A road’s a river too.'],
    [.78,'ভেঁপু শুনো? ঐটা আমার লঞ্চ!','Hear that horn? That’s my launch!','horn']],
  arrive(c,a){
    const {p,ride,m}=c,old=p.step===3
    if(ride.made){
      if(a==='master'){m.told=true;return say('পোড়ে। এখন ছেলেরা চালায়, আমি ডেকে বইসা ভুল ধরি।','Every day. Now the boys steer, and I sit on deck finding fault.',thanks,'happy')}
      if(a==='pay'){befriend(p,1);if(!old){p.step=1;promise(p,c.now,people.jalil.window,2)}return paid(ride.rate)}
      return say(ride.bet?'ধরছি! আশি টাকা তোমার পাওনা।':'ধরছি! সিঁড়ি এখনো তোলে নাই।',ride.bet?'Made it! You’ve earned your eighty.':'Made it! They haven’t pulled up the gangplank.',
        [['pay','সাবধানে যাইয়েন চাচা','Safe journey, chacha'],...m.told?[]:[['master','হালের জন্য মন পোড়ে না?','Don’t you miss the wheel?']]],'happy')
    }
    const pay=ride.bet?0:ride.rate
    if(old){
      if(a==='pay')return paid(pay)
      return say('গেছে গা। থাক, এক ঘণ্টা পরেরটা ধরমু।'+(ride.bet?' পয়সা কিন্তু নাই!':''),'Gone. Never mind, I’ll take the next one.'+(ride.bet?' No money for you, though!':''),[['pay','মাফ করেন চাচা','Sorry, chacha']])
    }
    if(['sorry','stay','shrug'].includes(a)){
      p.line={sorry:0,stay:1,shrug:2}[a];p.step=2;promise(p,c.now,people.jalil.window)
      if(a==='shrug')befriend(p,-1)
      return paid(pay,{stranded:true})
    }
    return say('গেছে গা। ঐ যে ধোঁয়া দেখো।'+(ride.bet?' কথা ছিল, এক পয়সাও না।':''),'Gone. See the smoke?'+(ride.bet?' And we agreed, not a taka.':''),
      [['sorry','মাফ করেন চাচা, জ্যামে আটকাইছি','Forgive me, chacha. The traffic held us'],['stay','কালকের লঞ্চে আমি তুলে দিব','I’ll see you onto tomorrow’s launch'],['shrug','আমার দোষ না','That’s not my fault']],'upset')
  },
  leave(c){
    if(c.ride.made){befriend(c.p,1);if(c.p.step!==3){c.p.step=1;promise(c.p,c.now,people.jalil.window,2)}return paid(c.ride.rate)}
    if(c.p.step!==3){c.p.line=2;c.p.step=2;promise(c.p,c.now,people.jalil.window)}
    return paid(c.ride.bet?0:c.ride.rate,{stranded:c.p.step===2})
  },
  // Slept on the ghat with his bundle under his head.
  meet(c,a){
    const {p}=c,end=n=>{c.m.done=true;befriend(p,n);p.step=n>1?1:3;if(n>1)promise(p,c.now,people.jalil.window,2);else p.due=0}
    if(a==='ticket'){c.fx.cash(-100,'Jalil’s deck ticket');end(4);return say('টিকিট? আমারে? চল্লিশ বছর আমি টিকিট দেখছি! …আচ্ছা, দাও।','A ticket? For me? For forty years I checked them! …All right. Give it here.',[['bye','আল্লাহ ভরসা, চাচা','God be with you, chacha']],'happy')}
    if(a==='tea'){c.fx.health(15);end(3);return say('নদীর ধারে চা, আর পাশে একটা মানুষ। লঞ্চ একটু দেরি করলেও পারে।','Tea by the river, and somebody beside me. The launch can take its time.',[['bye','ঐ যে, আপনার লঞ্চ','Look, there’s your launch']],'happy')}
    if(a==='sorry'){end(1);return say('মাফ তো রাতেই কইরা দিছি। ঘাটে রাগ টিকে না, বাতাস বেশি।','I forgave you in the night. Anger doesn’t last at a ghat. Too much wind.',[['bye','দেখা হবে চাচা','See you, chacha']])}
    if(a==='bye')return done
    const first=p.line===1?['আইছ! কথা রাখলা। রাতটা এই ঘাটেই গেছে, পোটলা মাথায় দিয়া।','You came. You kept your word. I spent the night right here, bundle for a pillow.']:
      p.line===2?['তোমার দোষ না, জানি। রাতটা এই ঘাটেই গেছে, পোটলা মাথায় দিয়া।','Not your fault, I know. I spent the night right here, bundle for a pillow.']:
      ['রাতটা এই ঘাটেই গেছে, পোটলা মাথায় দিয়া। মশা তোমার নাম জিগাইছে।','I spent the night right here, bundle for a pillow. The mosquitoes asked after you.']
    return say(...first,[...c.cash>=100?[['ticket','ডেকের টিকিটটা আমি দেই · ৳১০০','Let me buy your deck ticket · ৳100']]:[],['tea','লঞ্চ আসা পর্যন্ত চা খাই','Tea until your launch comes'],['sorry','মাফ করেন চাচা','I’m sorry, chacha']],p.line===2?'upset':'talk')
  },
  lapse(c){
    c.p.step=3;c.p.due=0;c.p.bond=0;c.p.missed=c.now
    return ['লঞ্চে উঠছি। তোমার লাইগা বইসা ছিলাম।','I’m aboard. I sat and waited for you.']
  }
}

const motions=[
  ['আজকের প্রস্তাব: সকাল আটটার ক্লাস অমানবিক। আমি পক্ষে, মন থেকে।','Today’s motion: eight o’clock classes are inhumane. I’m for it, sincerely.'],
  ['আজকের প্রস্তাব: চায়ে চিনি ব্যক্তিগত ব্যাপার। আমি বিপক্ষে।','Today’s motion: sugar in tea is a private matter. I’m against.'],
  ['আজকের প্রস্তাব: ঢাকায় ছাতা একটা যৌথ সম্পত্তি। কঠিন।','Today’s motion: in Dhaka, an umbrella is common property. Tough one.']
]
const oishi={
  offer(c,a){
    const {p}=c,[bn,en]=mama(c)
    if(p.step===3){
      if(a==='go')return accept(67,{final:true})
      return fare(bn+', ফাইনালে যাব, এনএসইউ। আপনার দশ টাকার নোটটা সাথে আছে।','To the final at NSU, '+en+'. I’ve got your ten taka note with me.',[['go','উঠেন। আজকে জিতবেন','Get in. You’ll win this one']],'happy')
    }
    if(p.step>=2){
      if(a==='go')return accept(70)
      return fare(p.trips%2?'সত্তর, জানি। আজকে তর্ক করব না।':'সত্তর টাকা। আপনার সাথে তর্কে হারছি, ভাড়ায় হারব কেন?',p.trips%2?'Seventy, I know. No argument today.':'Seventy taka. I’ve lost one argument to you already.',[['go','উঠেন, লাইব্রেরি','Get in. Library it is']],'happy')
    }
    if(a==='sixty')return say('দশ টাকা বাকি থাকল। আমি হিসাব রাখি।','I owe you ten, then. I keep accounts.',[['go','চলেন','Let’s go']],'happy')
    if(a==='go')return accept(60,{owes:10})
    if(a==='hold')return walk({rival:true,line:['তাহলে ওই রিকশায় যাই।','Then I’ll take that one over there.']})
    const first=p.missed?['গতবার সত্তর চাইছিলেন। আজকেও ষাট, '+bn+'।','Last time you wanted seventy. It’s still sixty, '+en+'.']:
      [bn+', লাইব্রেরি যাবেন? ষাট টাকা দিব।','To the library, '+en+'? I’ll give you sixty.']
    return fare(...first,[['sixty','উঠেন, ষাটই','Get in. Sixty it is'],['hold','সত্তর, এক টাকাও কম না','Seventy. Not a taka less']])
  },
  catch(c,a){
    const {p}=c,[bn,en]=mama(c)
    if(a==='sixty')return accept(60,{owes:10})
    if(a==='go')return walk({final:true,line:['ভালো থাকেন। কালকে দেখা হবে।','Take care, then. Maybe tomorrow.']})
    return say('কী '+bn+', মত বদলাইলেন? এইটাও একটা যুক্তি।','Changed your mind, '+en+'? That’s an argument too.',[['sixty','ষাটেই চলেন','Sixty it is. Come on'],['go','না, ভালো থাকেন','No. Take care']],'happy',{fares:true})
  },
  road(c){
    if(c.ride.final)return [[.05,'এইবার আমি রিকশার পক্ষে। পুরাপুরি।','This time I’m for the rickshaws. All the way.'],[.45,'ফাইনালে তিনজন বিচারক, দুইজন গাড়িতে আসে।','Three judges in the final. Two of them came by car.'],[.8,'ওরা জ্যামের কথা তুলবেই।','They’re sure to bring up the jam.']]
    if(c.p.step>=2)return [[.06,...motions[c.p.trips%motions.length]],[.6,'এইটা লিখেন না, এমনি বললাম।','Off the record, that one.']]
    return [[.05,'প্রস্তাব: মূল সড়কে রিকশা নিষিদ্ধ হোক। আমি পক্ষে।','The motion: ban rickshaws from main roads. I’m for it.'],
      [.42,'পয়েন্ট এক: রিকশা ধীর। পয়েন্ট দুই… রাগ কইরেন না।','Point one: rickshaws are slow. Point two… please don’t take it personally.'],
      [.76,'বিচারক থাকবে তিনজন। আর আপনি।','There’ll be three judges. And you.']]
  },
  arrive(c,a){
    const {p,ride}=c
    if(ride.final){
      if(['seat','lane','ten'].includes(a)){
        p.line={seat:4,lane:5,ten:6}[a]
        return say(...{seat:['একটা গাড়িতে একজন, এক রিকশায় দুইজন… অঙ্কটা ওদের বোর্ডেই লিখে দিব।','One car, one person. One rickshaw, two… I’ll write that sum on their own board.'],
          lane:['আলাদা লেন। নিষেধ না, জায়গা। এইটাই তো আসল কথা!','A lane of our own. Not a ban, just room. That’s the whole case!'],
          ten:['আমাদের দশ টাকার গল্প? …বিচারকরা কাঁদলে দায় আপনার।','Our ten taka? …If the judges cry, that’s on you.']}[a],[['pay','যান, জিতে আসেন','Go on. Win it']],'happy')
      }
      if(a==='pay')return this.leave(c)
      return say('ওরা বলবে, “আর জ্যাম?” আমি কী বলব?','They’ll say, “And the jam?” What do I answer?',
        [['seat','এক গাড়িতে একজন, আমার সিটে দুইজন','One car carries one. My seat carries two'],['lane','আলাদা লেন দেন, জ্যাম থাকবে না','Give us our own lane'],['ten','আমাদের দশ টাকার গল্পটা বলেন','Tell them about our ten taka']],'ask')
    }
    if(p.step>=2){
      if(a==='pay')return this.leave(c)
      return say('সত্তর। গুনে নেন, আমি তো আইনের না, তর্কের ছাত্রী।','Seventy. Count it. I study arguments, not honesty.',[['pay','আপনারে বিশ্বাস করি','I trust you']],'happy')
    }
    if(['bus','eat','fuel'].includes(a)){
      p.line={bus:1,eat:2,fuel:3}[a]
      return say(...{bus:['গলির ভিতরে বাস… এইটা তো ভাবি নাই। কালকে তিনটার পরে এইখানেই থাকব, ফল জানাব।','A bus down a lane… I never thought of that. I’ll be right here tomorrow after three. You’ll hear how it went.'],
        eat:['এইটার উত্তর আমার কাছে নাই। কালকে তিনটার পরে এইখানেই থাকব।','I have no answer to that. I’ll be right here tomorrow after three.'],
        fuel:['এইটা সবাই বলে। তাও লিখলাম। কালকে তিনটার পরে এইখানেই থাকব।','Everyone says that one. Still, noted. I’ll be right here tomorrow after three.']}[a],[['pay','ভালো করে বইলেন','Say it well']],'happy')
    }
    if(a==='pay')return this.leave(c)
    return say('আপনি হলে কী বলতেন?','If it were you, what would you say?',
      [['bus','গলির ভিতরে বাস ঢোকে?','Can a bus get down a lane?'],['eat','বন্ধ করলে আমরা খাব কী?','Ban us, and what do we eat?'],['fuel','আমার গাড়িতে তেল লাগে না','Mine burns no fuel']],'ask')
  },
  leave(c){
    const {p,ride}=c
    befriend(p,1)
    if(ride.final){
      const back=p.owed;p.owed=0;p.step=4
      if(p.line<4)p.line=6
      c.fx.rep(40)
      return paid(ride.rate+back,{note:['জিতি বা হারি, এই নোটটা আপনার। দশ টাকা, শোধ।','Win or lose, this note is yours. Ten taka, paid.'],won:true})
    }
    if(p.step===0){if(!p.line)p.line=9;p.owed=ride.owes||0;p.step=1;p.missed=0;promise(p,c.now,people.oishi.window)}
    return paid(ride.rate)
  },
  // The next afternoon, at the library gate.
  meet(c,a){
    const {p,m}=c,[bn,en]=mama(c),won=p.line===1||p.line===2
    if(a==='then')return won?say('জিতছি! এই নেন আপনার দশ টাকা।','We won! Here’s your ten taka.',this.settle(true),'happy'):
      say(p.line===9?'আমিও আপনার মতো চুপ ছিলাম। হেরে গেছি। তাও, আপনার দশ টাকা।':'ওরা বলল, “আর জ্যাম?” হেরে গেছি। তাও, আপনার দশ টাকা।',p.line===9?'I went quiet, like you did. We lost. Still, your ten taka.':'They said, “And the jam?” We lost. Still, your ten taka.',this.settle(false))
    if(a==='take'){m.done=true;p.owed=0;p.step=2;p.due=0;befriend(p,1);c.fx.cash(10,'Oishi’s ten taka');return say('হিসাব শেষ। বন্ধুত্ব কিন্তু শেষ না।','That’s us even. On the money, anyway.',[['bye','লাইব্রেরি যান, পড়েন','Go on, go and study']],'happy')}
    if(a==='tea'){m.done=true;p.owed=0;p.step=2;p.due=0;befriend(p,3);c.fx.health(20);return say('চা আমার, যুক্তি আপনার। সমান সমান।','My tea, your argument. Fair trade.',[['bye','আরেকদিন আবার','Another day, then']],'happy')}
    if(a==='keep'){m.done=true;p.step=3;befriend(p,2);promise(p,c.now,people.oishi.window)
      return say((won?'তাহলে ফাইনাল পর্যন্ত আমি ঋণী।':'হেরেও ফাইনালে আছি, পয়েন্টে। এইবার ঠিকমতো শুনব।')+' কালকে বসুন্ধরা ডি ব্লক থেকে এনএসইউ।',(won?'Then I’m in your debt until the final.':'We’re through on points anyway. This time I’ll listen.')+' Tomorrow, Bashundhara D Block to NSU.',[['bye','কথা থাকল','It’s a deal']],'happy')}
    if(a==='bye')return done
    return say(...p.line===9?[bn+'! টসে বিপক্ষে পড়ছিলাম। আপনার চুপ থাকাটাই কাজে লাগাইছি।','There you are, '+en+'! The toss put me on the other side. I used your silence.']:
      [bn+'! টসে বিপক্ষে পড়ছিলাম। আপনার কথাটাই বলছি।','There you are, '+en+'! The toss put me on the other side. I used your line.'],[['then','তারপর?','And then?']],'greet')
  },
  settle:won=>[['take','দেন, হিসাব শেষ','Give it here. We’re even'],['tea','টাকা থাক, চা খাওয়ান','Keep it. Buy me a tea'],['keep',won?'ফাইনালের জন্য রাখেন':'পরের বারের জন্য রাখেন',won?'Keep it for the final':'Keep it for next time']],
  lapse(c){
    const {p}=c
    if(!p.missed){p.missed=c.now;promise(p,c.now,people.oishi.window);return ['দশ টাকা হাতে নিয়ে দাঁড়ায় ছিলাম। কালকেও থাকব।','I stood there holding your ten taka. I’ll be back tomorrow.']}
    p.step=2;p.due=0;p.missed=0;p.owed=0;c.fx.cash(10,'Oishi’s ten taka')
    return ['দশ টাকা ফোনে পাঠায় দিলাম। হিসাব আমি রাখি।','I’ve sent your ten taka by phone. I keep accounts.']
  }
}

const memories=[
  ['ওই যে গেট, ওখানে আমার প্রথম স্কুল ছিল। টিনের চাল। বৃষ্টি নামলে পড়া বন্ধ, গান শুরু।','My first school stood by that gate. Tin roof. When it rained, lessons stopped and singing began.'],
  ['এই মোড়ে মকবুল ঘুড়ি বেচত। রোল তেরো। এখন সে জজ, আমাকে দেখলে দাঁড়িয়ে যায়।','Maqbul sold kites at this corner. Roll thirteen. He’s a judge now, and still stands up when he sees me.'],
  ['ওই কৃষ্ণচূড়াটা আমরা পঁয়তাল্লিশ জন মিলে লাগিয়েছিলাম। ছায়াটা দেখো।','Forty-five of us planted that krishnachura. Look at the shade it gives.']
]
const again=['আজ আর গল্প না। আজ শুধু রাস্তাটা দেখি।','No story today. Let’s just look at the street.']
const rowshan={
  offer(c,a){
    const {p,m}=c
    if(a==='go')return accept(72,{way:p.line<2})
    if(a==='eighty')return say('বাহাত্তর ভাগ ছয়?','Seventy-two divided by six?',[['twelve','বারো','Twelve'],['eleven','এগারো','Eleven']],'ask')
    if(a==='twelve')return say('ঠিক। ভাড়াও ঠিক, বাহাত্তর।','Correct. So is the fare. Seventy-two.',[['go','জি আপা, উঠেন','Yes, apa. Climb on'],later],'happy')
    if(a==='eleven')return say('এই জন্যই ভাড়া আমি হিসাব করি। বাহাত্তর।','And that is why I work out the fare. Seventy-two.',[['go','জি আপা, উঠেন','Yes, apa. Climb on'],later],'upset')
    if(a==='way'){p.line=1;m.asked=true;return say('জিজ্ঞেস করলে! পলাশী দিয়ে। ম্যাপটা পকেটে রাখো।','You asked! By way of Polashi. Put that map in your pocket.',[['go','উঠেন আপা','Climb on, apa'],later],'happy')}
    if(p.line>=2)return fare('লালবাগ। তোমার ম্যাপ যেদিকে বলে।','Lalbagh. Whichever way your map says.',[['way','আপা, আপনার রাস্তাটা কোনটা?','Apa, which way is yours?'],['go','উঠেন','Climb on']],'talk')
    if(p.trips)return fare(p.step>=3?'আমার সনদপ্রাপ্ত চালক! লালবাগ, বাহাত্তর।':'এই যে, রোল '+digits(p.trips+1)+'। লালবাগ, বাহাত্তর।',p.step>=3?'My certified driver! Lalbagh, seventy-two.':'There you are, roll number '+(p.trips+1)+'. Lalbagh, seventy-two.',[['go','জি আপা, উঠেন','Yes, apa. Climb on']],'greet')
    return fare('এই যে, লালবাগ যাবে? বাহাত্তর টাকা। আমি হিসাব করে রেখেছি।','You there. Lalbagh? Seventy-two taka. I’ve worked it out.',[['go','জি আপা, উঠেন','Yes, apa. Climb on'],['eighty','আশি দেন','Make it eighty']])
  },
  road(c){
    return c.ride.way?[[.05,'ম্যাপ রাখো। পলাশী দিয়ে চলো, ওইটা আমার রাস্তা।','Never mind the map. Go by Polashi. That’s my road.'],[.36,'সামনের মোড়ে ম্যাপ না, আমার হাত দেখো।','At the next turning, watch my hand, not the map.']]:
      [[.08,'তোমার ম্যাপ কি জানে এখানে কে থাকে?','Does your map know who lives here?']]
  },
  passed(c){return c.p.step<3?memories[c.p.step]:again},
  arrive(c,a){
    const {p,ride,m}=c
    if(a==='pay')return this.leave(c)
    if(a==='read')return say('“এই চালক রাস্তা চেনে, মানুষও চেনে।” সিলও আছে।','“This driver knows the roads, and the people.” It’s even stamped.',[['pay','যত্ন করে রাখব আপা','I’ll look after it, apa']],'happy',{image:'certificate'})
    if(ride.followed){
      if(p.step===2)return say('এই নাও। চারিত্রিক সনদপত্র। আমি যাকে তাকে দিই না।','Here. A character certificate. I don’t hand these to just anyone.',[['read','কী লিখেছেন?','What does it say?']],'happy',{image:'certificate'})
      return say('দেখলে? তিন মিনিট বেশি, তিরিশ বছর কম।','You see? Three minutes longer, thirty years younger.',[['pay','আবার এই রাস্তায় যাব','We’ll go that way again']],'happy')
    }
    if(!ride.way)return say('পৌঁছে গেছি। কিছু দেখলাম না।','Well, we’re here. I didn’t see a thing.',[['pay','জি আপা','Yes, apa']])
    return p.line?say('থাক। আর বলব না।','Never mind. I won’t ask again.',[['pay','জি আপা','Yes, apa']],'upset'):
      say('ম্যাপ রাস্তা চেনে, পাড়া চেনে না।','Your map knows the road. It doesn’t know the neighbourhood.',[['pay','পরের বার আপনার রাস্তায়','Next time, your way']],'upset')
  },
  leave(c){
    const {p,ride}=c
    if(ride.followed){
      befriend(p,2);p.line=0
      if(p.step<3&&++p.step===3)c.fx.rep(30)
    }else if(ride.way)p.line=Math.min(2,p.line+1)
    return paid(ride.rate)
  }
}

const shefali={
  offer(c,a){
    const {p,m}=c,bhai=nila(c)?['আপা','sister']:['ভাই','brother']
    if(p.step===2&&c.hurt&&!m.hand){
      if(a==='show'){m.hand=true;p.step=3;c.fx.heal();return this.ask(c,'এই যে, শেষ। গজটা ওয়ার্ডের না, আমার কেনা। চলেন এইবার।','There, all done. That’s my own gauze, not the ward’s. Now, shall we go?')}
      if(a==='fine'){m.hand=true;return this.ask(c,'সবাই এইটাই কয়। তারপর রাইতে আসে। চলেন।','They all say that. Then they come in at night. Let’s go.')}
      return say('হাতটা দেখি। কাটছে কেমনে? বসেন, নড়বেন না।','Show me that hand. How did you cut it? Sit. Don’t move.',[['show','আচ্ছা, দেখেন','All right, have a look'],['fine','ও কিছু না','It’s nothing']],'ask')
    }
    if(a==='sleep')return accept(142)
    if(a==='fast')return this.ask(c,'তাড়া নাই। আমার খালি ঘুমটা দরকার।','I’m in no hurry. All I need is the sleep.',true)
    if(p.missed&&!p.line&&p.missed===p.last)return this.ask(c,'দুই দিন অন্য গাড়িতে গেছি। হেরা আরও খারাপ চালায়। আসেন।','I took other CNGs for two days. They were worse. Come on, then.')
    if(p.step>=3)return this.ask(c,'বাকি রাইত আপনার গাড়িতেই ঘুমাই। চকবাজার।','I save the last of my sleep for your CNG. Chawk Bazar.')
    if(p.trips)return this.ask(c,p.line?'আইজকা আস্তে, '+bhai[0]+'। কথা দেন।':'আবার আপনে! ভালো, চোখ আর খোলে না।',p.line?'Gently today, '+bhai[1]+'. Promise me.':'You again! Good. I can’t keep my eyes open.')
    return this.ask(c,bhai[0]+', চকবাজার যাইবেন? বারো ঘণ্টা খাড়ায়া ছিলাম। একটু আস্তে চালাইয়েন।','Chawk Bazar, '+bhai[1]+'? I’ve been on my feet twelve hours. Drive gently.')
  },
  ask:(c,bn,en,once)=>fare(bn,en,[['sleep','একশো বিয়াল্লিশ। ঘুমান, আমি ডাকব','One forty-two. Sleep. I’ll wake you'],...once?[]:[['fast','তাড়াতাড়ি পৌঁছায় দিব','I’ll get you there fast']]]),
  road:()=>[[.03,'বাসস্ট্যান্ডে না, গলির মুখে নামায় দিয়েন…','Not at the stand. The mouth of the lane will do…']],
  woke:()=>['কী হইল? আইসা পড়ছি?','What was that? Are we there?'],
  arrive(c,a){
    const {p,ride}=c
    if(a==='pay')return this.leave(c)
    if(a==='rest'){c.m.rest=true;return say('না, পোলাটা স্কুলে যাইব। তয় কথাটা ভালো লাগল।','No, my boy has school. But thank you for asking.',[['pay','তাড়াতাড়ি যান তাইলে','Off you go, then']],'happy')}
    if(!ride.woken)return say('আইসা পড়ছি? পুরা রাস্তা ঘুমাইছি! কত দিন পর।','We’re here? I slept the whole way! I can’t remember the last time.',[['rest','আরেকটু বসেন, মিটার বন্ধ','Sit a while. The meter’s off'],['pay','বাসায় গিয়া ঘুমান','Go home and sleep']],'happy')
    return p.line?say('কালকে থেইকা অন্য গাড়ি দেখমু।','I’ll look for another driver from tomorrow.',[['pay','মাফ করবেন','I’m sorry']],'upset'):
      say('প্রত্যেকটা গর্ত আমি গুনছি। একুশটা।','I counted every pothole. Twenty-one.',[['pay','পরের বার আস্তে চালাব','Next time, gently']],'upset')
  },
  leave(c){
    const {p,ride,m}=c
    if(!ride.woken){befriend(p,m.rest?3:2);p.line=0;if(p.step<2)p.step++}
    else if(p.line){p.line=0;p.missed=c.now;befriend(p,-2);promise(p,c.now,people.shefali.window,3);return paid(ride.rate,{skip:true})}
    else p.line=1
    return paid(ride.rate)
  }
}

const kuddus={
  offer(c,a){
    const {p}=c,boss=nila(c)?['আপা','sister']:['ওস্তাদ','boss']
    if(p.step===1){
      if(a==='go')return accept(190,{guest:'Moti'})
      return fare('কুদ্দুস ভাই পাঠাইছে। কইছে, এই গাড়ির মানুষ ঠিক। একশো নব্বই দিমু, দুই বস্তা পেঁয়াজ।','Kuddus sent me. He says this driver is straight. One ninety, with two sacks of onions.',[['go','কুদ্দুস ভাইয়ের লোক? উঠেন','A friend of Kuddus? Get in']],'greet')
    }
    if(p.debt){
      const less=Math.max(60,160-p.debt)
      if(a==='back'){c.fx.cash(-p.debt,'Returned to Kuddus');p.debt=0;p.step=3;p.line=1;befriend(p,3);return fare('ফেরত? …কারওয়ান বাজারে এই জিনিস দেখি নাই। চলেন, একশো ষাট।','You’re giving it back? …I’ve never seen that at Kawran Bazar. Come on, one sixty.',[['fair','উঠান বস্তা','Load the sacks']],'happy')}
      if(a==='even')return accept(less,{even:true})
      if(a==='no')return walk({final:true,line:['তাইলে হাঁইটা যামু। মরিচও হাঁটব।','Then I’ll walk. The chillies will walk too.']})
      return fare('আজকে মরিচের দাম বাড়ছে, ভাড়া কমছে। '+bnTk(less)+'।','Chillies are up today, so fares are down. '+tk(less)+'.',
        [['even','ঠিক আছে, শোধবোধ · '+bnTk(less),'Fine. We’re even · '+tk(less)],...c.cash>=p.debt?[['back','গতবারের '+bnTk(p.debt)+' ফেরত নেন','Take back last time’s '+tk(p.debt)]]:[],['no','একশো ষাট, নাইলে না','One sixty or nothing']])
    }
    const extra=c.rain?60:40
    if(a==='fair')return accept(160,{wet:!!c.rain})
    if(a==='extra')return say('দিমু। কিন্তু কুদ্দুস হিসাব ভোলে না।','I’ll pay it. But Kuddus never forgets a sum.',[['sure','লিখে রাখেন','Write it down, then'],['fair','থাক, একশো ষাটই','Forget it. One sixty']],'upset')
    if(a==='sure')return accept(160+extra,{extra,wet:!!c.rain})
    const first=p.trips?p.line===1?['মতি কইল আপনে ভালো চালান। আমি তো আগেই জানি। ইন্দিরা রোড!','Moti says you drive well. I told him so. Indira Road!']:['আবার দেখা, '+boss[0]+'। বস্তা তিনটা, হিসাব পরিষ্কার।','We meet again, '+boss[1]+'. Three sacks, and a clean account.']:
      c.rain?[boss[0]+', ইন্দিরা রোড! বৃষ্টিতে মরিচ ভিজলে আমি শেষ। একশো ষাট।','Indira Road, '+boss[1]+'! If the rain gets my chillies, I’m finished. One sixty.']:
      [boss[0]+', ইন্দিরা রোড! তিন বস্তা কাঁচামরিচ। একশো ষাট।','Indira Road, '+boss[1]+'! Three sacks of green chillies. One sixty.']
    return fare(...first,[['fair',c.rain?'বৃষ্টি তো আপনারও। একশো ষাটই':'উঠান বস্তা, একশো ষাট',c.rain?'It’s raining on you too. One sixty':'Load them up. One sixty'],
      ['extra',c.rain?'বৃষ্টির ভাড়া দুইশো বিশ':'বস্তার ভাড়া আলাদা, দুইশো',c.rain?'Rain fare. Two twenty':'Sacks cost extra. Two hundred']])
  },
  road(c){
    if(c.ride.guest)return [[.05,'পেঁয়াজ। কান্দলে আমার দোষ না।','Onions. If you cry, it’s not my fault.'],[.55,'কুদ্দুস ভাই হাসে কম, কিন্তু মনে রাখে বেশি।','Kuddus doesn’t smile much. He remembers, though.']]
    return [[.04,'মরিচ ঝাঁকাইয়েন না। রাগ হয়।','Don’t shake the chillies. They get angry.'],[.4,'আমাগো দিন শুরু রাইত তিনটায়। আপনেরা তখন স্বপ্ন দেখেন।','Our day starts at three in the morning. You’re all still dreaming.'],
      [.74,c.ride.extra?'লেইখা রাখলাম। তারিখসহ।':'হিসাব সোজা থাকলে ঘুম ভালো হয়।',c.ride.extra?'I’ve written it down. With the date.':'Keep a straight account and you sleep well.']]
  },
  arrive(c,a){
    const {ride}=c
    if(a==='pay')return this.leave(c)
    if(ride.guest)return say('একশো নব্বই। কুদ্দুস ভাইরে কমু, কথা ঠিক।','One ninety. I’ll tell Kuddus he was right.',[['pay','সালাম দিয়েন','Give him my salaam']],'happy')
    if(ride.even)return say(bnTk(ride.rate)+'। শোধবোধ। এইবার আমরা সমান।',tk(ride.rate)+'. That’s us even. Now we can be friends.',[['pay','আর হবে না ওস্তাদ','It won’t happen again, boss']],'happy')
    if(ride.extra)return say('এই নেন '+bnTk(ride.rate)+'। '+bnTk(ride.extra)+' বেশি। মনে থাকব।','Here’s '+tk(ride.rate)+'. '+tk(ride.extra)+' over. I’ll remember.',[['pay','ভালো থাকেন','Take care']],'upset')
    return say(ride.wet?'বৃষ্টিতেও একশো ষাট! এই নেন, একটা লাউও নেন।':'একশো ষাট। আর এই লাউটা… দুইটা না, একটা।',ride.wet?'One sixty, even in the rain! Here. Have a gourd as well.':'One sixty. And a gourd for you… no, not two. One.',[['pay','রান্না করব আজকেই','I’ll cook it tonight']],'happy')
  },
  leave(c){
    const {p,ride}=c
    if(ride.guest){p.step=3;p.line=1;befriend(p,1)}
    else if(ride.even){p.debt=0;p.step=3;p.line=0}
    else if(ride.extra){p.debt=ride.extra;p.step=2;befriend(p,-1)}
    else{c.fx.health(ride.wet?25:15);befriend(p,ride.wet?2:1);if(p.step===0)p.step=1}
    return paid(ride.rate)
  }
}

const gias={
  offer(c,a){
    const {p,m}=c,bhai=nila(c)?['আপা','sister']:['ভাইজান','brother']
    if(p.debt){
      if(a==='back'){c.fx.cash(-p.debt,'Returned to Gias');p.debt=0;p.step=1;p.due=0;m.pitha=m.fair=true;befriend(p,4);return fare('ফেরত দিলেন! এখন বুঝলাম কার গাড়িতে উঠব।','You gave it back! Now I know whose CNG to take.',[['fair','একশো আটাশ, উঠেন','One twenty-eight. Get in']],'happy')}
      if(a==='tough'){p.step=8;p.bond=0;c.fx.rep(-15);return walk({final:true,days:3,line:['তাহলে ঢাকা আমিও শিখলাম।','Then I’ve learned Dhaka too.']})}
      if(a==='count')return accept(128,{cold:true})
      if(p.step===8)return fare('একশো আটাশ। গুনে দিব।','One twenty-eight. I’ll count it out.',[...c.cash>=p.debt?[['back','আগের '+bnTk(p.debt)+' ফেরত নেন','Take back the '+tk(p.debt)]]:[],['count','উঠেন','Get in']],'upset')
      return fare('অফিসের পিয়ন বলল ভাড়া একশো তিরিশ। আপনি নিলেন '+bnTk(128+p.debt)+'।','The office peon says it’s one thirty. You took '+tk(128+p.debt)+'.',
        [...c.cash>=p.debt?[['back','ভুল হইছে। '+bnTk(p.debt)+' ফেরত নেন','I was wrong. Take back '+tk(p.debt)]]:[['count','আজকে টাকা নাই, পরে দিব','I haven’t got it today. I’ll pay you back']],['tough','ঢাকায় এমনই হয়','That’s Dhaka for you']],'upset')
    }
    if(p.step===1&&p.trips&&!m.pitha){
      if(a==='eat'){m.pitha=true;p.step=3;befriend(p,2);c.fx.health(30);return this.ask(c,'আম্মারে বলব, আপনি দুইটা খাইছেন। অফিস, একশো তিরিশ।','I’ll tell her you ate two. The office, please. One thirty.',130)}
      return say(bhai[0]+'! আম্মা ভাপা পিঠা পাঠাইছে। একটা আপনার নাম করে।',bhai[1][0].toUpperCase()+bhai[1].slice(1)+'! My mother sent bhapa pitha. One has your name on it.',[['eat','খালাম্মারে সালাম','My salaam to your mother']],'happy')
    }
    if(p.step>=3){
      if(a==='fair')return accept(130)
      return this.ask(c,...[['আজকে একজন আমারে রাস্তা জিগাইল। আমি বলতে পারছি! অফিস, একশো তিরিশ।','Someone asked me the way today, and I knew it! The office. One thirty.'],
        ['নতুন একটা ছেলে আসছে মেসে। বলছি, ভাড়া আগে জিগাবা।','A new boy has moved into our lodgings. I told him, always ask the fare first.']][p.trips%2],130)
    }
    if(a==='fair')return m.fair?accept(128):(m.fair=true,say('সত্যি? গ্রামে বলছিল ঢাকায় সবাই ঠকায়।','Really? Back home they said everyone in Dhaka cheats you.',[['fair','সবাই না। উঠেন','Not everyone. Get in']],'happy'))
    if(a==='two')return accept(200,{extra:72})
    if(a==='three')return accept(300,{extra:172})
    return fare(bhai[0]+', মতিঝিল যাবেন? তিনশো দিলে হবে?','Motijheel, '+bhai[1]+'? Would three hundred be enough?',
      [['fair','তিনশো না, একশো আটাশ','Not three hundred. One twenty-eight'],['two','দুইশো দেন','Two hundred will do'],['three','তিনশোই দেন','Three hundred’s fine']])
  },
  ask:(c,bn,en,n)=>fare(bn,en,[['fair','উঠেন, '+digits(n)+' টাকা','Get in. '+tk(n)]],'greet'),
  road(c){
    if(c.p.step===8)return [[.1,'…','…']]
    if(c.p.trips)return [[.06,'আজকে জ্যাম কম। আমি এখন জ্যাম চিনি।','Not much of a jam today. I can tell now.'],[.6,'প্রথম দিন আপনার গাড়ির জানালা দিয়াই ঢাকা দেখছি।','The first I saw of Dhaka was from this CNG.']]
    return [[.04,'আজকে প্রথম চাকরির দিন। শার্টটা ঠিক আছে?','First day at my first job. Is my shirt all right?'],[.38,'এত গাড়ি! সবাই যায় কই?','So many cars! Where’s everyone going?'],[.72,'শাপলা চত্বর কোন দিকে? টিভিতে দেখছি।','Which way is the Shapla fountain? I’ve seen it on TV.']]
  },
  arrive(c,a){
    const {p,ride}=c
    if(a==='pay')return this.leave(c)
    if(a==='head'||a==='lunch'){befriend(p,1);return say(...a==='head'?['জি। মাথা উঁচু। …লিফট কোন দিকে?','Yes. Head high. …Which way is the lift?']:['গলির হোটেল। মনে রাখব। আপনার নামটা?','The place in the lane. I’ll remember. What’s your name?'],[['pay','আমি '+heroes[c.persona][0]+'। দেখা হবে','I’m '+heroes[c.persona][1]+'. See you around']],'happy')}
    if(p.step===8)return say('একশো পঁচিশ, ছাব্বিশ, সাতাশ… আটাশ।','One twenty-five, twenty-six, twenty-seven… twenty-eight.',[['pay','ঠিক আছে','That’s right']],'upset')
    if(p.trips&&ride.rate<130)return say('একশো আটাশ। ঠিক ভাড়া।','One twenty-eight. The right fare.',[['pay','কাজ ভালো চলুক','Have a good day at work']])
    if(p.trips)return say('একশো তিরিশ। দুই টাকা বেশি, ইচ্ছা করে।','One thirty. Two extra, on purpose.',[['pay','চাকরি কেমন চলে?','Enjoy the office']],'happy')
    return say('এইটাই অফিস? আট তলা!','This is the office? Eight floors!',[['head','প্রথম দিন। মাথা উঁচু রাখেন','First day. Hold your head high'],['lunch','দুপুরে গলির হোটেলে খাইয়েন, সস্তা','Eat in the lane at lunch. It’s cheaper']],'ask')
  },
  leave(c){
    const {p,ride}=c
    if(ride.extra){p.debt=ride.extra;p.step=2}
    else if(p.step!==8){befriend(p,1);if(p.step===0)p.step=1}
    return paid(ride.rate)
  }
}

export const stories={jalil,oishi,rowshan,shefali,kuddus,gias}
// One hard knock, one remark. Shefali wakes up instead.
const knocks={
  jalil:['আস্তে! ঘাটেও এমনে লাগাই নাই কোনোদিন।','Easy! I never hit a ghat that hard.'],
  oishi:['পয়েন্ট তিন: নিরাপত্তা। এইটা কিন্তু আপনি দিলেন।','Point three: safety. You handed me that one.'],
  rowshan:['তোমার রোল নম্বর কত? মনে রাখব।','What’s your roll number? I shall remember it.'],
  kuddus:['গেল! এখন এইটা মরিচ না, ভর্তা।','There! Those aren’t chillies now. That’s bhorta.'],
  moti:['পেঁয়াজ ফাটলে কিন্তু আপনেও কানবেন।','If an onion splits, you’ll be crying too.'],
  gias:['এইটা কি ঢাকায় নরমাল?','Is that normal in Dhaka?']
}
export const knock=(id,ride)=>knocks[ride.guest?'moti':id]
const bring={rickshaw:['bring','দাঁড়ান, রিকশা আনি','Wait, I’ll bring a rickshaw'],cng:['bring','দাঁড়ান, সিএনজি আনি','Wait, I’ll bring a CNG']}
// Whoever is at the wheel, they know which of the three drove them before.
function newFace(c){
  const {p,m,persona}=c
  if(m.hello||!p.met||p.met>>persona&1)return null
  m.hello=true
  const old=heroes[[0,1,2].find(i=>p.met>>i&1)],me=heroes[persona]
  return say('আপনি নতুন? '+old[0]+' কই?','You’re new. Where’s '+old[1]+'?',[['hello',me[0]+'। আমরা একসাথেই থাকি','I’m '+me[1]+'. We’re a team']],'ask')
}
export function talk(id,c,action){
  if(action===undefined&&c.at!=='arrive'){const first=newFace(c);if(first)return first}
  if(action==='hello')action=undefined
  const fetched=action==='bring'
  if(fetched){c.ready=c.m.loan=true;action=undefined}
  const next=stories[id][c.at](c,action)
  if(fetched)next.line=['এইটা? চলবে।','This one? It’ll do.']
  if(next.fares&&!c.ready){
    if(c.wrong)next.line=[next.line[0]+(people[id].need==='cng'?' সিএনজি লাগবে।':' রিকশা লাগবে।'),next.line[1]+(people[id].need==='cng'?' I need a CNG.':' I need a rickshaw.')]
    next.actions=[...next.actions.filter(([a])=>['tough','no','go'].includes(a)&&c.at==='catch'),bring[people[id].need],later]
  }
  return next
}
// One passenger mentions the next, so nobody has to search the whole city.
export const leads={
  jalil:['shefali','আমার ভাগ্নি শেফালী ঢাকা মেডিকেলে রাইতের ডিউটি করে। সকালে একটু নামায় দিও।','My niece Shefali works nights at Dhaka Medical. Drive her home one morning.'],
  oishi:['rowshan','আমার স্কুলের রওশন আপা সকালে আলিয়ার সামনে থাকেন। অঙ্ক ধরবেন, সাবধান।','My old teacher Rowshan apa waits by Alia in the mornings. She’ll test your sums.'],
  rowshan:['jalil','জলিল সাহেব বিকেলে তাঁতীবাজারে রিকশা খোঁজেন। লঞ্চ ছাড়া কিছু বোঝেন না।','Mr Jalil looks for a rickshaw at Tatibazar in the afternoons. He thinks of nothing but launches.'],
  shefali:['kuddus','কুদ্দুস ভাই ভোরে কারওয়ান বাজারে সিএনজি খোঁজে। দরদামে সাবধান।','Kuddus looks for a CNG at Kawran Bazar at dawn. Watch him when you bargain.'],
  kuddus:['gias','কমলাপুরে রোজ নতুন মানুষ নামে। গিয়াস নামে একটা পোলা, দেইখেন কেউ না ঠকায়।','New people get off at Kamalapur every day. There’s a boy called Gias. Don’t let anyone cheat him.'],
  gias:['oishi','আমার চাচাতো বোন ঐশী, নিউ মার্কেটে বিকালে রিকশা খোঁজে। খালি তর্ক করে।','My cousin Oishi looks for a rickshaw at New Market in the afternoons. All she does is argue.']
}
// One line for the phone. It says what they remember, not what to press.
export function memory(id,p){
  const L=(bn,en)=>[bn,en]
  if(!p.met)return L('এখনো দেখা হয়নি','You haven’t met yet')
  if(id==='jalil')return [L('সদরঘাট যেতে চান','Wants to get to Sadarghat'),L('লঞ্চ ধরিয়ে দিয়েছেন। চাঁদপুর থেকে ফিরছেন','You got him to his launch. He’s on his way back from Chandpur'),
    L('লঞ্চ ছুটে গেছে। রাতটা ঘাটে কাটাচ্ছেন','He missed his launch and is sleeping at the ghat'),L('পুরোনো যাত্রী','An old regular')][Math.min(3,p.step)]
  if(id==='oishi')return [p.missed?L('সত্তর টাকায় রাজি হননি','Wouldn’t pay seventy'):L('ভাড়া নিয়ে তর্ক করেন','Argues about the fare'),L('আপনাকে দশ টাকা দেবেন','Owes you ten taka'),
    L('হিসাব শোধ','All square'),L('ফাইনালের জন্য দশ টাকা রেখেছেন','Keeping your ten taka for the final'),L('আপনার যুক্তিতে ফাইনাল জিতেছেন','Won the final with your line')][Math.min(4,p.step)]
  if(id==='rowshan')return p.step>=3?L('আপনাকে সনদ দিয়েছেন','Gave you a character certificate'):p.line>=2?L('রাস্তা দেখানো বন্ধ করেছেন','Has stopped offering her way'):p.step?L('পাড়ার গল্প শোনাচ্ছেন · '+digits(p.step)+'/৩','Telling you about the neighbourhood · '+p.step+'/3'):L('পলাশী দিয়ে যেতে চান','Likes to go by Polashi')
  if(id==='shefali')return p.line?L('পথে ঘুম ভেঙেছে','You woke her on the way'):p.step>=3?L('আপনার হাত বেঁধে দিয়েছেন','Bandaged your hand'):p.step?L('আপনার সিএনজিতে ঘুমান','Sleeps in your CNG'):L('অন্য গাড়ি নিচ্ছেন','Has been taking other CNGs')
  if(id==='kuddus')return p.debt?L('বাড়তি '+bnTk(p.debt)+' লিখে রেখেছেন','Wrote down the extra '+tk(p.debt)):p.step===1?L('একজন বন্ধুকে পাঠাচ্ছেন','Is sending a friend your way'):L('হিসাব পরিষ্কার','A clean account')
  return p.step===8?L('আপনাকে আর বিশ্বাস করেন না','Doesn’t trust you any more'):p.debt?L('ভাড়া আসলে কত, জেনে গেছেন','Has found out the real fare'):p.step>=3?L('রোজকার যাত্রী','Rides with you to work'):L('ঢাকায় প্রথম চেনা মানুষ আপনি','You’re the first person he knows in Dhaka')
}
