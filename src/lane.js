import * as T from 'three'
import {compileSite} from './landmark-kit.js'
import {createCast} from './lane-cast.js'
import {createGames} from './lane-games.js'
import {cardDate,cardImage,drawCard,signaturesFor} from './lane-card.js'
import {boardAt,ceremony,everyday,lanterns,tables,tablesFor} from './lane-set.js'
import {cast,knock,locate,residents,spots,plan} from './lane-people.js'
import {act,advanceWedding,cardsReady,dateFor,headcount,hero,ids,nextWindow,phase,portraitTime,score,startWedding,times,whoHelped} from './lane-story.js'
import {group,keepPrint,print,size} from './lane-photo.js'
import {dinner,finish,newShift,options,target,use} from './lane-serve.js'
import {credit,talk} from './lane-talk.js'
import {nowMinute,stampOf} from './story-clock.js'
import {remember} from './para-life.js'
import {yard} from './moholla-play.js'
import {lanePage} from './lane-phone.js'
import {invitationStart,digits,directions} from './first-invitation.js'
import {routeMetres} from './routes.js'

const day=1440,dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const boardFront=[boardAt[0]+1.35,boardAt[1]]
export const banner=w=>w.cards==='printed'||w.cards==='inked'?w.cards:'blank'
export function createLane(g,scene){
  const host={},people=createCast(g,scene,host),games=createGames(g)
  let shift,site,stage,siteKey='',stageKey='',before=0,world,tray,parcel,picture,pictureKey=''
  const opening=invitationStart()
  const lane=()=>g.ledger.lane
  const w=()=>lane().wedding
  const now=()=>nowMinute(g.clock)
  const save=()=>g.saveWallet()
  const inbox=text=>remember(g.ledger.inbox,text)
  const free=()=>g.type==='foot'&&!g.heat&&!g.delivery&&!g.knockedOut&&!g.fighting&&!g.outings?.busy&&!g.alap?.busy&&!g.shops?.inside&&
    !g.seat&&!g.landmarks?.remote&&!g.roofHop?.active&&!g.traffic.patrol?.detained&&g.pos.y<.55
  // The courtyard belongs to the family from the afternoon of the wedding
  // until noon the next day.
  function staged(at=now()){
    const s=w()
    return !!s.met&&at>=times(s).ceremony-300&&at<times(s).clear
  }
  function booked(){return !!w().met&&now()<times(w()).clear&&g.clock.ordinal>=w().date}
  function skip(minutes){g.calendar.skip(g.time,((g.clock.minute+minutes)%day)/60);g.clock=g.calendar.update(g,0)}
  function until(at){
    const n=at-now()
    if(n<=0||n>=2*day)return
    while(at-now()>=day)skip(day-1)
    skip(at-now());update(0)
  }
  function card(framed=false){
    const s=w(),state=s.cards==='inked'?'inked':s.cards==='printed'?'printed':'blank'
    return cardImage({state,framed,date:cardDate(s.date||dateFor(now())),signatures:s.ending?signaturesFor(s):[]})
  }
  function crew(){
    const u=g.ledger.units.kitchen
    return !!u&&u.staff>0&&u.stock>=6
  }
  // Everything a conversation may read or do. The words live in lane-talk.
  function context(id){
    const s=w(),minute=now(),t=s.met?times(s):{},p=lane().people[id],bit=1<<g.persona
    const c={w:s,now:minute,t,day:g.clock.ordinal,persona:g.persona,state:phase(s,minute),bn:g.settings.subtitle==='বাংলা',
      first:!(p.met&bit),today:dateFor(minute)===g.clock.ordinal,crew:!!g.ledger.units.kitchen,
      roadOpen:s.met&&s.guests==='waiting'&&minute>=t.road&&minute<t.roadEnd,
      person:n=>lane().people[n],card,
      act:(action,value)=>{const ok=act(s,action,now(),g.persona,value);if(ok)save();return ok},
      start(){
        if(!startWedding(s,now(),g.persona))return
        c.state=phase(s,now());c.t=times(s)
        inbox('Jui · '+(c.today?'আজ':'কাল')+' সন্ধ্যা ৭টা, ১২ নম্বর গলি। You’re invited: 19:00, Lane 12.');save()
      },
      remember(n,bond){const q=lane().people[n];q.helped|=bit;q.bond=Math.min(9,q.bond+bond)},
      spend:skip,reward(n){g.rep+=n},
      pay(n,what){
        if(!n)return true
        if(g.cash<n)return false
        g.cash-=n;remember(g.ledger.log,'−৳'+n+' · '+what);return true
      },
      treat(n,rep){p.treat=g.clock.ordinal;g.rep+=rep;p.bond=Math.min(9,p.bond+1);save()},
      connect(){g.contacts++},eat(){g.health=Math.min(100,g.health+45);g.meal='tehari';g.eatAt=g.time},
      mend(){g.health=Math.min(100,g.health+15);g.energyUntil=Math.max(g.energyUntil||0,g.time+90)},
      routeHint(id){
        const f=locate(id,now(),s)
        const path=g.city.route(g.pos,residentSpot(id,f))
        if(!path.length)return ['রাস্তা বন্ধ','Road closed']
        return directions(routeMetres(path),f.here,stampOf(f.back?.at??now()))
      },
      when(n){const f=locate(n,now(),s);return f.here?f.home?'at home':'now':stampOf(f.back.at)},
      sendStaff(){
        if(!crew()||!act(s,'staff',now(),g.persona))return false
        g.ledger.units.kitchen.stock-=6;save();return true
      },
      openCook:()=>games.cook(stars=>{
        if(act(s,'cook',now(),g.persona,stars)){c.remember('munir',2);skip(90);g.rep+=10+5*stars;g.health=Math.min(100,g.health+20)}
        save();g.alert('Three pots sealed  ·  Dinner will be on time',4)
      }),
      openRoad,beginServing,stay,
      get canHouse(){const m=g.ledger.moholla;return s.home==='roof'&&m?.lot===3&&!m.tenant},
      get canPortrait(){return !!s.ending&&!s.portrait&&g.clock.ordinal>=s.date+1},
      settleIn(){
        if(!act(s,'home',now(),g.persona))return
        const m=g.ledger.moholla
        m.tenant=3;m.lastRent=g.clock.ordinal;c.remember('jui',2);c.remember('ratul',2)
        remember(g.ledger.press,'Tatibazar · Jui and Ratul move into the new house on Lane 12.');save()
      },
      portraitTime:()=>s.portraitDay===g.clock.ordinal?'today 15:30':s.portraitDay===g.clock.ordinal+1?'tomorrow 15:30':'15:30',
      roadNews(){
        const site=g.poth?.closure,name=site&&(site.name||site.edge?.name)
        return site?[`রাস্তা কাটা${name?', '+name:''}। ঘুরে যান।`,`Road’s dug up${name?' at '+name:''}. Go round.`]:
          g.clock.hartal?['হরতাল! বাস কম, রিকশা রাজা।','Hartal. Few buses. The rickshaws rule today.']:g.rain>.3?['পানি জমেছে মালিবাগে। আস্তে চালান।','Water’s standing at Malibagh. Take it slow.']:
          ['আজ রাস্তা ফাঁকা। সন্দেহজনক!','Roads are clear today. Suspicious!']
      }
    }
    return c
  }
  function openRoad(){
    const s=w(),t=times(s)
    if(s.guests!=='waiting'||now()<t.road||now()>=t.roadEnd)return false
    games.road(s,Object.values(g.ledger.book).map(p=>({...p,...g.alap.nameOf(p)})),i=>{
      if(!act(s,'route',now(),g.persona,i))return false
      if(s.guests!=='waiting'){
        const p=lane().people
        for(const n of ['hannan','ratul']){p[n].helped|=1<<g.persona;p[n].bond=Math.min(9,p[n].bond+(s.guests==='whole'?2:1))}
        g.rep+=s.guests==='whole'?20:s.guests==='part'?10:0
        inbox('Hannan · '+({whole:'আসছি, সময়ের আগেই! We’ll be early.',part:'আধা দল আসছে। Half of us will make it by seven.',late:'আটটা বাজবে, ভাই। It’ll be past eight.'})[s.guests])
      }
      save();return true
    })
    return true
  }
  // Sadarghat, late afternoon. A stranger can hold the camera, so whoever
  // turned up may stand in the picture too.
  const terminal=()=>g.landmarks.byId.get('sadar')
  const atGhat=()=>dist(g.pos,terminal().world(group.at))<26
  function shoot(self){
    const site=terminal(),[x,z]=group.at,s=w(),actor=g.playerActors[g.persona]
    const six=ids.map(id=>people.people.get(id)?.b),hidden=[]
    if(six.some(b=>!b?.visible))return g.alert('Wait until all six are here',3)
    for(const id of ids)people.pose(id,'ghat')
    for(const b of [...g.traffic.walkers,...g.landmarks.people.map(p=>p.actor).filter(Boolean)]){
      const [u,v]=site.local(b.position.x,b.position.z)
      if(b.visible&&Math.abs(u-x)<4.6&&v>z-3&&v<z+9){b.visible=false;hidden.push(b)}
    }
    six.forEach((b,i)=>{b.userData.detail(true);b.userData.social({time:g.time+i,attention:1,focus:0,gesture:'happy',elapsed:1.2,cover:0})})
    actor.visible=self
    if(self){
      const [u,v]=group.hero,at=site.world([x+u,z+v]),to=site.world([x,z+9])
      actor.position.set(at.x,0,at.z);actor.rotation.y=Math.atan2(at.x-to.x,at.z-to.z)
      actor.userData.conditions?.({dt:0,rain:0,firstPerson:false})
    }
    // Low and close, so the launch's name sits over their heads.
    const eye=site.world([x+(self?.32:0),z+4.9]),at=site.world([x+(self?.32:0),z-.4])
    const canvas=g.capture([eye.x,1.18,eye.z],[at.x,1.36,at.z],self?.86:.74,...size)
    for(const b of hidden)b.visible=true
    for(const b of six)b.userData.detail(false)
    actor.visible=true
    const image=canvas.toDataURL('image/jpeg',.86),photo=1+Math.floor(Math.random()*1.9e9)
    if(!act(s,'portrait',now(),g.persona,{with:63,self,photo}))return
    keepPrint(photo,image)
    for(const id of ids){const p=lane().people[id];p.bond=Math.min(9,p.bond+1)}
    g.rep+=15;if(g.waypoint?.resident)g.waypoint=g.target=null
    remember(g.ledger.press,'Sadarghat · Lane 12’s family portrait, taken by '+(self?'a peanut seller, with '+hero[g.persona]+' in it.':hero[g.persona]+'.'))
    inbox('Mita · ছবিটা ফ্রেম করে গলিতে ঝোলাব। I’ll frame it and hang it on the lane.');save()
    g.openLane('photo')
  }
  function atTheGhat(id,action){
    const s=w(),take=s.portrait==='asked'&&now()>=portraitTime(s)[0]&&now()<portraitTime(s)[1]
    const see=['leave','আচ্ছা','See you']
    if(action==='shot'||action==='join')return {close:true,then:()=>shoot(action==='join')}
    if(!take)return {line:id==='jui'?['বিয়ের দিন কেউ একসঙ্গে দাঁড়াইনি। আজ হলো।','Nobody stood still long enough on the day. Now we’ve got one.']:['ছবিটা বোর্ডে ঝুলবে। গলিতে এলে দেখবেন।','It’s going up on the board. Look for it on the lane.'],actions:[see],gesture:'happy'}
    return {line:({
      jui:['এসেছেন! লঞ্চের নামটা যেন ছবিতে আসে।','You came! Make sure you get the launch’s name in.'],
      ratul:['আমি লম্বা, পেছনে যাই? জুঁই বলছে, না।','I’m tall. Should I stand at the back? Jui says no.'],
      hasib:['ছবিটা আমি ছাপব। এবার সব নাম দেখে।','I’ll print it. And this time I’ll check every name.'],
      munir:['তাড়াতাড়ি তোলেন, চুলায় ডাল বসানো।','Quick, please. I’ve left the lentils on.'],
      mita:['জুঁইয়ের মায়েরও এখানে একটা ছবি আছে। একই লঞ্চঘাট।','There’s one of Jui’s mother here too. Same launch ghat.'],
      hannan:['ঘাটের বাইরে আমার বাস দাঁড়ানো। ওটাও ছবিতে নেবেন?','My bus is parked outside. Can you get that in too?']
    })[id],actions:[['shot','ছবি তুলি','Take the picture'],['join','আমিও দাঁড়াই','Ask someone to take it, and join in'],['leave','একটু পরে','In a minute']],gesture:'greet'}
  }
  function beginServing(){
    if(w().served||shift)return
    shift=newShift(w(),g.time,now()>=times(w()).ceremony+arrivalOf(w()))
    g.alert('Take two plates from the pots, then find the waiting table',5)
  }
  function endServing(){
    if(!shift)return
    const s=w(),n=shift.served
    if(n&&finish(s,shift,now(),g.persona)){
      const p=lane().people.munir;p.helped|=1<<g.persona;p.bond=Math.min(9,p.bond+2)
      g.cash+=60;g.rep+=n*3;remember(g.ledger.log,'+৳60 · Served the wedding')
      g.banner(n>=6?'সবার পেটে ভাত':'যেটুকু পারা গেল',n+' of 8 plates served  ·  +৳60',4);save()
    }
    shift=null
  }
  function stay(){
    const s=w()
    act(s,'attend',now(),g.persona);endServing()
    until(times(s).end);save()
  }
  function rest(at){
    const s=nextWindow(w(),now())
    if(!s||s.at!==at)return false
    // Whatever was being said is hours old by then.
    g.alertTime=0
    until(at)
    if(s.key==='morning')g.health=100
    // The wedding's own headline is already up at the end.
    if(s.key!=='end')g.banner(stampOf(at),({chase:'Hannan is at Naya Bazar',fire:'Munir is lighting the fires',road:'Ratul’s family are on the road',ceremony:'The guests are arriving',morning:'The morning after',portrait:'The family are at Sadarghat'})[s.key],4)
    return true
  }
  function crossed(at){return before&&before<at&&now()>=at}
  function news(){
    const s=w()
    if(!s.met)return
    const t=times(s)
    for(const change of advanceWedding(s,now())){
      if(change==='printed'){inbox('Hasib · ষাটটা কার্ড, বরের নামসহ। Sixty new cards, groom included. I’m going to bed.');g.alert('Hasib · Sixty new cards, groom included',4)}
      if(change==='late'&&whoHelped(s)|s.seen)inbox('Ratul · হান্নান ভাই ফার্মগেটে আটকা। Hannan’s stuck at Farmgate with my whole family.')
      if(change==='ending')outcome(s)
      if(change==='again'&&s.portrait==='asked')ring('Mita · আপনাকে ছাড়া ছবি তুলব না। We waited. Same place tomorrow, 15:30?')
      if(change==='portrait')ring('Mita · এক বাদামওয়ালা ছবিটা তুলে দিয়েছে। A peanut seller took our picture. It’s on the board')
      save()
    }
    if(s.ending){
      if(s.portrait==='asked'&&crossed(portraitTime(s)[0]))ring('Mita · আমরা সদরঘাটে। We’re all at Sadarghat, by the launches')
      return
    }
    if(crossed(t.fire)&&s.food==='none')ring('Munir · চুলা ধরালাম। Fires are lit. Come and help before 16:30')
    if(crossed(t.road)&&s.guests==='waiting')ring('Hannan · বরযাত্রী উঠেছে! Ratul’s family are on the bus. Which way?')
    if(crossed(t.ceremony-60)&&now()<t.ceremony)ring('Mita · আসছেন তো? The guests arrive at seven, Lane 12')
  }
  function ring(text){inbox(text);g.alert(text+(text.startsWith('Hannan')?'  ·  P, Lane 12':''),6)}
  function outcome(s){
    if(shift)shift=null
    const by=credit(whoHelped(s),-1),tag={full:'A full courtyard, hot food and both names on the banner.',mixed:'Not quite as planned, and nobody minded.',bare:'Married, under a banner with half a name.'}[s.ending]
    remember(g.ledger.press,'Lane 12 · Jui and Ratul are married. '+tag+(by.any?' Thanks to '+by.en+'.':''))
    inbox('Jui · '+(s.ending==='full'?'স্বপ্নের মতো! Better than we dreamed. Come by tomorrow.':s.ending==='mixed'?'বিয়ে হয়ে গেছে! We’re married. Come by tomorrow.':'বিয়ে হয়ে গেছে। আপনাকে খুঁজেছি। We’re married. We missed you.'))
    g.banner('শুভ বিবাহ',tag,6)
  }
  // Streaming: the lane's own corners, then the one-night set over them.
  function build(){
    const s=w(),close=dist(g.pos,yard)<(site?131:107)&&!g.landmarks.remote
    if(!close){
      site?.dispose();stage?.dispose();site=stage=null;siteKey=stageKey='';takeDown();return
    }
    const lit=g.clock.night&&g.clock.hour>=18&&g.clock.hour<24&&!g.clock.blackout
    const key=[s.ending,s.cards==='printed',s.food!=='none',lit].join()
    if(key!==siteKey){
      const old=site
      site=compileSite({x:yard.x,z:yard.z,yaw:yard.yaw,name:'Lane 12 · corners',build:b=>everyday(b,s,lit)})
      scene.add(site.node);old?.dispose();siteKey=key;pictureKey=''
    }
    frames(s)
    if(!staged()){if(stage){stage.dispose();stage=null;stageKey=''}return}
    const late=now()>=times(s).ceremony+arrivalOf(s),over=!!s.ending
    const view={banner:banner(s),tables:now()<times(s).ceremony-90&&!over?0:tablesFor(s,late),food:!over&&now()>=times(s).ceremony&&dinner(s,now()),
      flowers:over?s.ending==='bare'?1:score(s):1+Math.min(2,score(s)),over}
    const next=JSON.stringify(view)
    if(next!==stageKey){
      const old=stage
      stage=compileSite({x:yard.x,z:yard.z,yaw:yard.yaw,name:'Lane 12 · wedding',build:b=>ceremony(b,view)})
      scene.add(stage.node);old?.dispose();stageKey=next
    }
    const power=!shift?.dark&&!g.clock.blackout&&(g.clock.night||g.clock.hour>=17)&&now()<times(s).end+90
    for(const mesh of stage.node.children){
      const part=mesh.userData.mechanism
      if(part==='bulbs')mesh.visible=power
      else if(part)mesh.visible=shift?.dark?!!shift.lit[+part.at(-1)]:!!shift?.lit.some(Boolean)||!power&&!!g.clock.night
    }
  }
  const arrivalOf=s=>({whole:0,part:45,late:90,waiting:90})[s.guests]
  function takeDown(){
    if(picture)for(const m of picture.children){m.material.map.dispose();m.material.dispose();m.geometry.dispose()}
    picture?.removeFromParent();picture=null;pictureKey=''
  }
  function frames(s){
    // The framed card, and later the family portrait, hang on the board.
    const key=[s.met&&s.date,s.cards,s.ending,s.blessed,s.portrait,s.photo].join()
    if(key===pictureKey)return
    takeDown();pictureKey=key
    if(!s.met)return
    picture=new T.Group()
    const hang=(image,width,height,x)=>{
      const map=new T.CanvasTexture(image);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
      const m=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map}))
      m.position.set(x,1.42,.055);picture.add(m)
    }
    const canvas=document.createElement('canvas');canvas.width=512;canvas.height=720
    const state=s.cards==='inked'?'inked':s.cards==='printed'?'printed':'blank'
    drawCard(canvas,{state,framed:!!s.ending,date:cardDate(s.date),signatures:s.ending?signaturesFor(s):[]})
    hang(canvas,.8,1.125,s.portrait==='taken'?-.47:0)
    const photo=print(s),at=yard.world(boardAt),board=picture
    if(photo){
      const img=new Image()
      img.onload=()=>{if(picture!==board)return;const c=document.createElement('canvas');c.width=720;c.height=480;const x=c.getContext('2d');x.fillStyle='#4a2a17';x.fillRect(0,0,720,480);x.drawImage(img,22,22,676,436);hang(c,.86,.573,.43)}
      img.src=photo
    }
    picture.position.set(at.x,0,at.z);picture.rotation.y=yard.yaw+Math.PI/2
    scene.add(picture)
  }
  function carry(mesh,on,make,place){
    const hand=on&&g.playerActors?.[g.persona]?.children[0].skeleton.getBoneByName('rightHand')
    if(!on||!hand){mesh?.removeFromParent();return mesh}
    mesh??=make()
    if(mesh.parent!==hand){hand.add(mesh);place(mesh)}
    return mesh
  }
  const plateMesh=()=>{
    const node=new T.Group(),steel=new T.MeshStandardMaterial({color:0xc9cfcc,metalness:.7,roughness:.35}),rice=new T.MeshStandardMaterial({color:0xe6b24e,roughness:.9})
    node.add(new T.Mesh(new T.BoxGeometry(.46,.018,.3),steel))
    for(const x of [-.11,.11]){const m=new T.Mesh(new T.SphereGeometry(.085,12,8),rice);m.scale.y=.4;m.position.set(x,.02,0);node.add(m)}
    return node
  }
  const bundleMesh=()=>{
    const node=new T.Group()
    node.add(new T.Mesh(new T.BoxGeometry(.24,.12,.32),new T.MeshStandardMaterial({color:0xf4e6c4,roughness:.9})))
    for(const [a,b] of [[.25,.03],[.03,.33]])node.add(new T.Mesh(new T.BoxGeometry(a,.13,b),new T.MeshStandardMaterial({color:0xa3182b})))
    return node
  }
  function hands(){
    const on=g.type==='foot'
    tray=carry(tray,on&&!!shift?.carrying,plateMesh,m=>m.position.set(-.16,-.1,-.12))
    parcel=carry(parcel,on&&!shift?.carrying&&w().cards==='carry',bundleMesh,m=>m.position.set(-.12,-.1,-.08))
  }
  function follow(){
    // A pinned person moves. The pin moves with them and says so once.
    const pin=g.waypoint
    if(!pin?.resident)return
    const f=locate(pin.resident,now(),w())
    if(f.spot===pin.spot&&f.here===pin.here&&!!f.home===!!pin.home){
      if(pin.name!==residentName(pin.resident,f))pinTo(pin.resident)
      return
    }
    pinTo(pin.resident);g.alert(g.waypoint.name,4)
  }
  const residentName=(id,f)=>g.settings.subtitle==='বাংলা'?cast[id].bn+' · '+digits(f.line[0]):cast[id].name+' · '+f.line[1]
  function residentSpot(id,f){
    if(!f.here&&f.back)return people.place(f.back.plan.spot,id)
    return f.home?yard.world(knock[f.spot]):people.place(f.spot,id)
  }
  function pinTo(id){
    const f=locate(id,now(),w()),at=residentSpot(id,f)
    g.pathTime=0
    g.waypoint=g.target={x:at.x,z:at.z,resident:id,spot:f.spot,here:f.here,home:f.home,name:residentName(id,f),activity:true}
    return f
  }
  function update(dt){
    if(!g.ledger?.lane||!g.clock||g.story)return
    if(world!==g.ledger.lane){world=g.ledger.lane;before=0;people.reset();shift=null;pictureKey=siteKey=stageKey=''}
    news();build()
    const s=w(),minute=now(),state=phase(s,minute),evening=state==='evening'
    if(evening&&yard.contains(g.pos.x,g.pos.z)&&act(s,'attend',minute,g.persona))save()
    if(shift&&(!evening||!yard.contains(g.pos.x,g.pos.z,14)))endServing()
    const arrived=evening&&minute>=times(s).ceremony+arrivalOf(s)
    people.update(dt,minute,s,{festive:evening||s.met&&g.clock.ordinal===s.date&&minute>=times(s).dress,
      guestCount:evening&&dist(g.pos,yard)<78?tablesFor(s,arrived)*2:0,groomSide:arrived,dining:evening&&minute>=times(s).ceremony&&dinner(s,minute)})
    opening.update(g,people.people.get('jui'))
    hands();follow();before=minute
  }
  function reading(){
    if(!g.ledger?.lane||!w().met||!yard.contains(g.pos.x,g.pos.z))return false
    const [x,z]=here(),yaw=g.camYaw??g.yaw,to=yard.world(boardAt)
    if(Math.hypot(x-boardFront[0],z-boardFront[1])>1.7)return false
    return Math.cos(yaw-Math.atan2(g.pos.x-to.x,g.pos.z-to.z))>.82
  }
  function here(){return yard.local(g.pos.x,g.pos.z)}
  function offer(){
    if(!g.ledger?.lane||!g.clock||games.active||!free()||!yard.contains(g.pos.x,g.pos.z,1))return
    const at=here(),s=w()
    if(shift){
      const o=options(shift,at)
      return o&&{text:o.text,run(){
        const result=use(shift,o,g.time)
        if(result==='serve')g.alert(shift.dark?'বিদ্যুৎ নাই!  ·  Load shedding. Light the three lanterns':shift.late?'They’d started without you. Next table!':'Two plates down  ·  Back to the pots',4)
        if(result==='lamp'&&!shift.dark)g.alert('Light again! And more guests have just sat down',4)
        if(result==='done')endServing()
      }}
    }
    const near=([x,z],r)=>Math.hypot(at[0]-x,at[1]-z)<r
    for(const name of ['door','flat'])if((name==='door'||s.home==='flat')&&near(knock[name],1.75))return {text:'Ring '+spots[name].name,run:()=>doorbell(name)}
    if(s.met&&near(boardFront,1.7))return {text:s.ending?'Look at the framed wedding card':'Read the lane notice board',run:()=>g.openLane('card')}
  }
  function doorbell(name){
    const minute=now(),list=residents(name,minute,w()),awake=list.filter(id=>!plan(id,minute,w()).asleep)
    g.mixer?.effect?.('bell')
    if(!awake.length){
      const id=list[0]||(name==='flat'?'jui':'mita')
      g.alert(list.length?'Everyone’s asleep · '+cast[id].name+' is up at '+stampOf(locate(id,minute,w()).back?.at??0):'Nobody home · '+cast[id].name+' · '+locate(id,minute,w()).line[1],5)
      return
    }
    const wanted=g.waypoint?.resident
    call(awake.includes(wanted)?wanted:awake[0],name)
  }
  function call(id,name){people.answerDoor(id,name);g.footTalk.interact()}
  function prompt(){const o=offer();return o?['E',o.text]:null}
  function interact(){offer()?.run()}
  function waving(){
    const p=people.people.get('jui')
    if(!w().met&&!lane().people.jui.met&&!g.waypoint&&p?.key==='hook'&&p.b.visible&&dist(p.b.position,g.pos)<48)
      return [p.b.position,g.settings.subtitle==='বাংলা'?'জুঁই · বিয়ের কার্ড':'Jui · Wedding cards']
  }
  Object.assign(host,{
    staged,hail:()=>opening.point&&g.type!=='foot'?waving():null,
    // Someone reading the board means the board, not the florist beside it.
    near:rank=>shift||games.active||reading()?null:people.near(rank),
    bystanders:people.bodies,
    prompt(m){
      const s=w(),id=m.role
      if(!s.met&&id==='jui')return g.settings.subtitle==='বাংলা'?'জুঁই · বিয়ের কার্ড':'Jui · Wedding cards'
      const bn=g.settings.subtitle==='বাংলা'
      if(s.cards==='carry'&&id==='ratul')return bn?'রাতুলকে কার্ড দিন':'Give Ratul the cards'
      if(s.portrait==='asked'&&atGhat())return bn?'পারিবারিক ছবি':'Family portrait'
      return bn?m.bn+' · কথা বলুন':'Talk to '+m.name
    },
    place:()=>atGhat()?'সদরঘাট  /  Sadarghat':'১২ নম্বর গলি  /  '+(w().met&&staged()?'Jui & Ratul’s wedding':'Lane 12, Tatibazar'),
    dialogue(m,action){
      const id=m.role,p=lane().people[id],c=context(id)
      if(action?.startsWith('pin:'))return {close:true,then(){pinTo(action.slice(4))}}
      if(action?.startsWith('call:'))return {close:true,then:()=>call(action.slice(5),m.at)}
      if(action==='leave')return {close:true}
      if(atGhat())return {...atTheGhat(id,action),job:m.job}
      const next=talk(c,id,action)
      if(!action){
        // Others at home can be called to the same door.
        const where=people.people.get(id)?.key
        if((where==='door'||where==='flat')&&next.actions){
          m.at=where
          const rest=residents(where,now(),w()).filter(n=>n!==id&&!plan(n,now(),w()).asleep).slice(0,2)
          next.actions=[...next.actions.slice(0,-1).slice(0,4),...rest.map(n=>['call:'+n,cast[n].bn+' আছে?','Is '+cast[n].name+' in?']),next.actions.at(-1)]
        }
        // Found them. The route has done its job.
        if(g.waypoint?.resident===id)g.waypoint=g.target=null
        p.met|=1<<g.persona
        if(p.day!==g.clock.ordinal){p.day=g.clock.ordinal;p.bond=Math.min(9,p.bond+1)}
        save()
      }
      const mark=p.helped?(p.helped&(1<<g.persona)?(c.bn?'আপনার সাহায্য মনে আছে':'Remembers your help'):
        (c.bn?credit(p.helped,-1).bn+' সাহায্য করেছে':'Knows '+credit(p.helped,-1).en)):''
      const doing=action==='look'||next.image?.card?['বিয়ের কার্ড','Wedding invitation']:plan(id,now(),w()).doing
      return {...next,job:[c.bn?cast[id].jobBn:m.job,doing[c.bn?0:1],mark].filter(Boolean).join(' · ')}
    },
    marker(){
      if(!g.ledger?.lane||!g.clock||!free())return
      const s=w(),minute=now()
      if(shift){
        const local=shift.dark?lanterns.find((_,i)=>!shift.lit[i]):target(shift),left=Math.max(0,Math.ceil(shift.due-g.time))
        return [yard.world(local),shift.dark?'Lantern '+(shift.lit.filter(Boolean).length+1)+' of 3':shift.carrying?'Table '+(shift.index+1)+' · '+left+' s':'Take plates · '+left+' s']
      }
      if(!s.met)return waving()
      if(s.cards==='carry'&&!g.waypoint){
        const f=locate('ratul',minute,s),at=f.home?yard.world(knock[f.spot]):people.place(f.spot)
        if(f.here)return [at,'Ratul · Cards']
      }
    }
  })
  function blocked(x,z){
    if(g.pos.y>1.1||!yard.contains(x,z,1))return false
    for(const chunk of [site,stage]){
      if(!chunk)continue
      const [u,v]=yard.local(x,z)
      if(chunk.blocks.height(u,v,g.pos.y,.22)!==null)continue
      const [a,b]=here()
      if(chunk.blocks.height(a,b,g.pos.y,.22)!==null)return true
    }
    return false
  }
  // The stage is one low step above the yard.
  function height(x,z){
    if(!stage||!yard.contains(x,z))return 0
    return stage.blocks.height(...yard.local(x,z),.2,.05)||0
  }
  function reset(){
    games.close();people.reset();shift=null;before=0
    site?.dispose();stage?.dispose();site=stage=null;siteKey=stageKey='';takeDown()
    tray?.removeFromParent();parcel?.removeFromParent()
  }
  const api={opening,update,prompt,interact,blocked,height,reset,openRoad,rest,pinTo,card,near:host.near,marker:host.marker,hail:host.hail,
    frame:games.frame,input:games.input,context,people,
    find:id=>locate(id,now(),w()),
    get panel(){return games.active},get game(){return games.state},get shift(){return shift},
    get staged(){return !!g.ledger?.lane&&!!g.clock&&staged()},get booked(){return !!g.ledger?.lane&&booked()},
    get carrying(){return !!shift?.carrying||w().cards==='carry'},get crowd(){return people.count},
    print:()=>print(w()),
    get dark(){return !!shift?.dark},
    get wedding(){return w()},get now(){return now()},get phase(){return phase(w(),now())}}
  api.page=lanePage(g,api)
  return api
}
export {ids,cardsReady,headcount,hero,tables}
