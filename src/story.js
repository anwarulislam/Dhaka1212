import {pt,dist,closest,legalWaypoint,obstructed} from './routes.js'
export const characters=[
  {name:'Rafi',ability:'Shortcut rider',portrait:'68% 9%'},
  {name:'Nila',ability:'Investigative journalist',portrait:'47% 13%'},
  {name:'Babu',ability:'Local fixer',portrait:'94% 5%'}
]
export const teas=[pt(-9.6,16),pt(89.6,-51)]
export const track=[pt(156,41),pt(160,-79),pt(244,-123),pt(342,-90),pt(362,0),pt(303,93),pt(211,77),pt(159,79),pt(156,41)]
const chapters=[
  'ভাই, ভাড়া বেশি','শেষ লোকাল','বিয়ের দাওয়াত','ঈদের আগে','মামা কে চেনো?','পদ্মার ওপারে'
]
const beat=(chapter,x,z,task,action,speaker,bn,en,details={})=>({chapter,name:chapters[chapter-1],x,z,task,action,speaker,bn,en,...details})
export const script=[
  beat(1,-7,16,'Meet Nila at the tea stall on the left.','Talk to Nila',1,'রাফি, কাল রাতের ডাকাতির পর থেকে বাবুর ফোন বন্ধ। টঙে আয়।','Rafi, Babu’s phone’s been off since the robbery. Meet me at the tea stall.',{npc:1}),
  beat(1,77,-43,'Find the last passenger’s phone in Mirpur.','Trace the call',0,'ভাড়া দিল দুই হাজার, ফোনটা রেখে গেল। এত দামি ট্রিপ আগে পাই নাই।','Two thousand taka for one ride. Then he left his phone. That’s a first.'),
  beat(1,80,163,'Rescue Babu at Sadarghat before the launch leaves.','Free Babu',1,'কাজীর লোকজন বাবুকে ঘাটে নিয়ে গেছে। লঞ্চটা ছাড়ার আগেই যা!','Kazi’s men have Babu at the landing. Get there before the launch leaves!',{npc:2,limit:62}),
  beat(2,20,-247,'Ride to Gazipur Textiles. Board the last train.','Climb onto the train',2,'টাকার ব্যাগে খালি কাগজ! আসল খাতাটা নিয়ে ম্যানেজার গাজীপুর গেছে।','The cash bag was full of paper! The manager took the real ledger to Gazipur.',{train:true}),
  beat(3,-87,-57,'Switch to Nila. Reach the wedding at Kazi Tower.','Put on press pass',1,'খাতায় মন্ত্রীর সই আছে। আজ কাজীর মেয়ের বিয়েতে ওরা সবাই আসবে।','The minister signed that ledger. They’ll all be at Kazi’s daughter’s wedding.',{role:1}),
  beat(3,-73,-57,'Cross the road on foot as Nila. Face Kazi Tower.','Photograph the handoff',1,'ছবি ছাড়া কেউ বিশ্বাস করবে না। রাস্তার ওপাশ থেকে তুলি।','Nobody will believe us without a photo. I need a shot from across the road.',{foot:true,role:1,photo:true}),
  beat(4,-155,3,'Switch to Babu. Pick up the negatives at Farmgate.','Collect the prints',0,'ওরা নীলাকে চিনে ফেলছে! বাবু, তুই ফার্মগেট থেকে ছবিগুলা তুলে নে।','They spotted Nila. Babu, collect the prints at Farmgate.',{role:2}),
  beat(4,87,-51,'Beat the Eid traffic. Take the photos to the Mirpur tea stall.','Hand over the prints',2,'ঈদের আগে ঢাকা ফাঁকা হয়, এইটা কোন পাগলে কইছে?','Who told you Dhaka empties out before Eid?',{role:2,limit:95}),
  beat(5,158,-89,'Get past the hartal and find Babu’s connection.','Meet the fixer',2,'মামা আছে বড় পোস্টে। কোন পোস্ট? ফেসবুক পোস্ট!','My uncle has a very important post. On social media.',{npc:0}),
  beat(5,0,155,'Lose the police or call a connection. Reach the bridge.','Send the file',1,'একটা ফোন করলেই পুলিশ সরে যাবে। কিন্তু খবরটা থামাবি না।','One call will clear the road. Just promise me you’ll publish.',{wanted:2,clear:true}),
  beat(6,0,261,'Switch to Rafi and outrun the convoy on Padma Bridge.','',2,'রাফি, পেছনে দুইটা গাড়ি! থামবি না!','Rafi, two cars behind us! Keep moving!',{role:0,auto:true,limit:35,wanted:3}),
  beat(6,139,340,'Reach the beach and broadcast the evidence.','Go live',1,'পুরো দেশ দেখছে, রাফি। এবার ওরা চুপ করাবে কাকে?','The whole country’s watching, Rafi. Who are they going to silence now?',{limit:50})
]
export function addStory(g){
  g.post=text=>{g.alap?.news(text);g.posts.unshift(text);g.posts.length=Math.min(6,g.posts.length)}
  g.speak=(speaker,bn,en,clip=g.step)=>{
    g.mixer?.say(clip)
    g.line={speaker,bn,en}
    g.talkTime=7.3
  }
  g.save=()=>{
    if(!g.story||g.step>=script.length)return
    const a=closest(g.pos)
    localStorage.setItem('dhaka-story',JSON.stringify({step:g.step,cash:g.cash,contacts:g.contacts,rep:g.rep,persona:g.persona,evidence:g.evidence,x:a.x,z:a.z,yaw:g.yaw,type:g.type}))
  }
  g.beginStep=()=>{
    const b=script[g.step]
    g.timer=b?.limit||0;g.beat=b;g.target=b
    if(!b)return
    g.heat=Math.max(g.heat,b.wanted||0)
    if(b.wanted)g.pursuit=0
    g.speak(b.speaker,b.bn,b.en)
    g.pathTime=0
    g.checkpoint={...closest(g.pos),yaw:g.yaw}
    g.save()
  }
  g.advance=()=>{
    const b=g.beat
    if(b.photo){g.photograph();g.post('Kazi Tower • A minister, a suitcase and a very expensive wedding photograph.')}
    if(b.chapter===5&&b.npc!==undefined)g.contacts++
    const end=b.chapter!==script[g.step+1]?.chapter
    g.cash+=end?1250:250;g.rep+=end?200:50
    if(end){
      g.banner('Chapter '+String(b.chapter).padStart(2,'0')+' complete','৳ 1,250  ·  +200 REP')
      g.post(['Sadarghat • Witnesses see three old friends escape Kazi’s men.','Gazipur • Factory manager loses payroll ledger on last train.','Gulshan • Kazi wedding goes viral. Thousands demand answers.','Mirpur • Wedding photos reach an independent newsroom.','Breaking • Minister denies knowing the minister in the photos.','Live • Kazi exposed. Three friends vanish on the southern coast.'][b.chapter-1])
    }
    g.step++
    if(g.step>=script.length){
      g.story=false;g.beat=null;g.target=null;g.heat=0;g.timer=0
      g.banner('DHAKA 1212','Story complete  ·  Free roam unlocked',6)
      g.speak(0,'শহরটার দাম আছে। আমাদের বন্ধুত্বের নাই।','The city has a price. Our friendship doesn’t.',12)
      localStorage.removeItem('dhaka-story')
    }else g.beginStep()
  }
  g.fail=msg=>{
    g.heist?.reset();g.alert(msg+'  ·  Recovered',4)
    // Nobody wakes up in the chair they were hit in.
    if(g.seat)g.outings?.stand?.()
    g.cash=Math.max(0,g.cash-150);g.heat=0;g.arrest=0;g.speed=0
    if(g.story){
      g.pos.set(g.checkpoint.x,0,g.checkpoint.z);g.yaw=g.checkpoint.yaw;g.camYaw=g.yaw
      g.beginStep()
    }else{
      g.race=0;g.timer=0
      if(g.knockedOut&&g.hospital)g.hospital()
      else g.recover()
    }
  }
  g.call=()=>{
    if(!g.story&&g.traffic?.patrol?.appeal?.(g))return
    if(!g.heat)return g.alert('No police on your trail')
    if(g.contacts<1)return g.alert('No connections left  ·  Visit a tea stall')
    g.rally?.assisted()
    g.contacts--;g.heat=0;g.pursuit=0;g.arrest=0
    g.alert('মামা সিস্টেম  ·  Police called off')
    g.post('Anonymous • Who called off the patrol cars? Asking for a friend.')
  }
  g.nearObjective=()=>g.target&&dist(g.pos,g.target)<(g.target.dock ? .95 : g.beat?.auto||g.race ? 12 : 7.8)
  g.nearTea=()=>teas.some(p=>dist(g.pos,p)<8.3)
  g.prompt=()=>{
    if(g.story&&g.nearObjective()){
      const b=g.beat
      if(b.role!==undefined&&g.persona!==b.role)return [b.role+1,'Switch to '+characters[b.role].name]
      if(b.foot&&g.type!=='foot')return ['F','Get out to take the photo']
      if(b.clear&&g.heat)return ['B','Call a connection or escape']
      if(b.photo&&Math.sin(g.yaw)<.68)return ['A / D','Face the tower across the street']
      if(b.auto)return null
      if(Math.abs(g.speed)>5)return ['Space','Brake to interact']
      return ['E',b.action]
    }
    if(!g.story&&!g.race&&!g.heist?.active){
      if(dist(g.pos,pt(75,164))<10)return ['E','Sadarghat speedboat run']
      const offer=g.heist?.offer()
      if(offer)return ['E',offer]
    }
    if(g.nearTea())return ['E','Tea & gossip  ·  ৳15']
    if(!g.story&&!g.race&&!g.heist?.active&&dist(g.pos,track[0])<10)return ['E','Start Hatirjheel sprint']
    if(g.type==='foot'){
      const c=g.nearCar()
      if(c)return ['F','Enter '+c.type.toUpperCase()]
    }
    return null
  }
  g.interact=()=>{
    const prompt=g.prompt()
    if(prompt?.[0]!=='E')return
    if(g.story&&g.nearObjective()){
      if(g.beat.train)g.startTrain()
      else g.advance()
    }else if(g.nearTea()){
      if(g.time<g.nextTea)return g.alert('Your tea is still brewing')
      if(g.cash<15)return g.alert('Tea costs ৳15')
      g.cash-=15;g.contacts=Math.min(5,g.contacts+1);g.nextTea=g.time+12
      g.alert('চায়ের দোকান  ·  +1 connection')
      g.speak(2,'হাতিরঝিলে রেস হয়। জিতলে নগদ দুই হাজার টাকা।','There’s a race on the east road at Hatirjheel. Two thousand cash if you win.',13)
      g.post('Tea stall tip • Find the chequered flag in Hatirjheel for a night race.')
    }else if(!g.race&&!g.story&&!g.heist?.active){
      if(dist(g.pos,pt(75,164))<10){
        if(g.heat)return g.alert('Lose the police before boarding')
        return g.board()
      }
      if(g.heist?.offer())return g.heist.interact()
      if(g.type==='foot')return g.alert('Bring a vehicle to race')
      g.race=1;g.timer=73;g.pathTime=0;g.waypoint=null;g.banner('Hatirjheel','Midnight sprint  ·  73 seconds')
    }
  }
  g.progress=dt=>{
    if(!g.city&&g.waypoint&&obstructed(g.waypoint.x,g.waypoint.z,g.closed,1.6)){
      g.waypoint=legalWaypoint(g.waypoint,g.closed)
      g.pathTime=0
    }
    g.target=g.beat||g.heist?.target||(g.race?track[g.race]:g.delivery?.dest||g.waypoint)
    if(g.timer>0){
      g.timer=Math.max(0,g.timer-dt)
      if(g.timer===0){g.fail('Out of time');return}
    }
    if(g.nearObjective()){
      if(g.beat?.auto&&g.persona===g.beat.role)g.advance()
      else if(g.race){
        if(++g.race>=track.length){
          const elapsed=(73-g.timer).toFixed(1)
          g.race=0;g.cash+=2000;g.rep+=350;g.timer=0
          g.post('Hatirjheel • '+characters[g.persona].name+' wins the midnight sprint in '+elapsed+' s.')
          g.banner('Race won','৳ 2,000  ·  '+elapsed+' seconds')
        }else g.alert('Checkpoint '+(g.race-1)+' / '+(track.length-1),1)
        g.pathTime=0
      }else if(g.waypoint&&!g.story&&!g.delivery&&!g.waypoint.shop&&!g.waypoint.transit&&!g.waypoint.activity){g.alert('Destination reached');g.waypoint=null}
    }
    if(g.heat&&!g.traffic?.patrol){
      g.pursuit+=dt
      if(g.pursuit>12&&g.arrest===0){
        g.pursuit=0;g.heat=Math.max(0,g.heat-(g.persona===2?2:1))
        if(!g.heat)g.alert('Police evaded')
      }
    }
  }
  g.feed=()=>'<div class="instruction"><b>'+characters[g.persona].name+'</b><span>'+g.rep+' followers &nbsp; · &nbsp; '+g.contacts+' connections</span></div>'+(g.evidence?'<img class="photo" alt="Kazi wedding evidence" src="'+g.evidence+'">':'')+g.posts.slice(0,5).map(post=>'<p>'+post+'</p>').join('')
}
