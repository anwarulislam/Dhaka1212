// What a day looks like at Gulshan 2, in front of a school on Road 45, on
// Banani Road 11 and by the lake. Everything is a function of the game clock,
// so nothing is saved and nothing is caught up on after a jump in time.
//
// From sources (links and dates in the notes of this task): people eat in the
// lane off the avenue from sunset until about four, one cart keeps 18:00 to
// 4:00, a guide has the last stalls close about two; public offices keep 9:00
// to 15:30 in Ramadan and the streets jam before iftar; school trips make jams
// around midday; the lake path has guards who send people home. The hours of
// the stalls here are those of the task (20:00 to 1:30). Made up: the hours of
// the rice counter and the school, how many come when, everything on hartal.
import {curve,dayOf,within} from './uttara-hours.js'

const {floor,max,round}=Math
export {dayOf}
// Minutes that go on after midnight, for an evening that ends at three.
const late=(m,turn=600)=>m<turn?m+1440:m
const working=(clock,today)=>today.friday||today.eid||today.holiday?0:today.saturday?.3:today.hartal?.4:1

// ---- Gulshan 2 ---------------------------------------------------------------
export const officeHours={arrive:[510,600],leave:[1050,1140],rice:[735,930],food:[1200,1530]}
export function gulshan(clock,today=dayOf(clock)){
  const {minute:m}=clock,{ramadan,eid,friday,saturday,hartal,sunset}=today,rain=!!clock.rain,k=working(clock,today),n=late(m)
  const [arrive,leave]=ramadan?[[510,600],[925,1015]]:[officeHours.arrive,officeHours.leave]
  const coming=k*curve([[arrive[0]-1,0],[arrive[0]+4,.55],[arrive[0]+30,1],[arrive[0]+62,.95],[arrive[1]-8,.4],[arrive[1],0]],m)
  const going=k*curve([[leave[0]-1,0],[leave[0]+5,.55],[leave[0]+25,1],[leave[0]+60,.95],[leave[1]-10,.45],[leave[1],0]],m)
  const rice=!ramadan&&!eid&&within(m,...officeHours.rice),noon=rice?max(.15,k)*curve([[735,.1],[765,.5],[780,1],[830,.95],[870,.4],[930,.1]],m):0
  // Ramadan: haleem and chotpoti to take home before sunset, then a break for
  // prayer and iftar, and the lane is full until sehri.
  const iftar=ramadan&&within(m,sunset-110,sunset-1),from=ramadan?sunset+75:eid?1140:hartal?1260:officeHours.food[0],to=ramadan?1650:eid||friday?1560:officeHours.food[1]
  const open=n>=from&&n<to,night=open?curve([[from,.35],[from+25,.7],[from+70,1],[to-150,1],[to-90,.7],[to-45,.42],[to-8,.12]],n)*(friday||saturday||today.thursday||eid?1:.88)*(hartal?.6:1):0
  const passers=curve([[300,.04],[400,.2],[500,.6],[560,1],[640,.6],[780,.85],[900,.6],[1040,.9],[1140,.95],[1290,.55],[1400,.25],[1440,.12]],m)*(rain?.5:1)*(k<.5?.6:1)
  const food=(open||iftar)&&!rain
  return {
    work:k,coming,going,arriving:coming>.02,leaving:going>.02,
    rice,noon,tiffin:rice&&k>.25&&within(m,740,815),
    food,iftar:iftar&&!rain,night:food?iftar?.75:night:0,packed:rain&&(open||iftar),sweet:food&&!iftar,boot:food&&!iftar,
    // Colleagues straight from work first, later groups of friends, the last
    // ones after midnight.
    colleagues:food&&!iftar&&k>0&&n<from+110,friends:food&&!iftar&&n>=from+60,
    shop:!eid&&within(m,570,1200),desk:k>0&&within(m,480,1290),
    passers,dark:(clock.dark||0)>.5,quiet:m<330||m>=1410&&!food,
    // The guard at the boom in the hours when cars come, else he sits.
    boom:k>0&&within(m,470,1260),cars:k>.2&&(coming>.1||going>.1)&&!hartal,
    parked:within(m,480,from-40)&&!iftar&&k>.2
  }
}

// ---- the school on Road 45 ----------------------------------------------------
export const schoolHours=[750,840]
export function school(clock,today=dayOf(clock)){
  const {minute:m}=clock,{ramadan}=today,first=ramadan?690:schoolHours[0],rain=!!clock.rain
  const out=today.school&&within(m,first,first+90),k=out?curve([[first,.55],[first+12,1],[first+40,.9],[first+60,1],[first+80,.6],[first+90,.25]],m):0
  const drop=today.school&&within(m,430,485)
  return {out,k,drop,lesson:today.school&&within(m,485,first),early:today.school&&within(m,first-35,first),
    waiting:today.school&&within(m,first-35,first+84)?rain?.6:1:0,guard:today.school&&(within(m,first-20,first+92)||drop),
    snack:!ramadan&&today.school&&!rain&&within(m,first-30,first+95),cars:today.school&&within(m,first-40,first+80),
    passers:curve([[330,.1],[450,.8],[600,.5],[760,.8],[960,.6],[1080,.9],[1290,.5],[1380,.15]],m)*(rain?.5:1),rain,night:m<330||m>=1380}
}

// ---- Banani Road 11 ------------------------------------------------------------
export function eleven(clock,today=dayOf(clock)){
  const {minute:m}=clock,{ramadan,eid,friday,hartal,sunset}=today,rain=!!clock.rain,n=late(m,420)
  const close=ramadan?1590:eid||friday||today.thursday?1470:1425,prayer=friday&&within(m,765,830)
  const cafes=!prayer&&(ramadan?m>=sunset-120||n>=1440&&n<close:n>=(friday?840:630)&&n<close)
  let k=curve([[420,.05],[600,.2],[720,.45],[840,.5],[960,.45],[1050,.75],[1110,1],[1290,1],[1350,.9],[1410,.5],[1470,.25],[1530,.08],[1860,.04]],n)
  if(ramadan)k=curve([[420,.05],[840,.2],[sunset-100,.5],[sunset-25,.6],[sunset-3,.15],[sunset+30,.2],[sunset+95,.95],[1440,1],[1530,.6],[1590,.15],[1860,.05]],n)
  if(rain)k*=.5
  if(hartal)k*=m<1080?.3:.65
  if(prayer)k*=.3
  return {k,open:cafes,window:cafes,rain,hungry:cafes&&!(ramadan&&m<sunset&&m>300),
    friends:cafes&&!rain&&k>.6&&(m>1000||ramadan),riders:cafes?rain?.7:hartal?.8:1:0,pickup:cafes&&!hartal&&k>.3,
    terrace:cafes&&!rain&&k>.35,music:cafes&&(m>=1080||m<120)&&!(ramadan&&m<sunset+90),
    iftar:ramadan&&within(m,sunset-120,sunset),flowers:cafes&&!rain&&within(m,1020,1380),dark:(clock.dark||0)>.5,quiet:k<.12}
}

// ---- the lake --------------------------------------------------------------------
export function lakeside(clock,today=dayOf(clock)){
  const {minute:m}=clock,{friday,eid,ramadan,sunset,sunrise}=today,rain=!!clock.rain
  const morning=curve([[max(290,sunrise-55),0],[max(330,sunrise-15),.75],[425,1],[friday?560:505,.7],[friday?640:570,.15],[930,.12]],m)*(ramadan?.4:1)
  const evening=curve([[930,.12],[sunset-70,.7],[sunset-10,1],[sunset+70,.95],[1230,.6],[1310,.25],[1350,0]],m)
  // Everything stops for a quarter of an hour at sunset, on Fridays at noon.
  const prayer=within(m,sunset-1,sunset+18)||friday&&within(m,775,825),fast=ramadan&&within(m,sunrise-80,sunset)
  const awake=m>=290&&m<1350,k=!awake||rain?0:(m<930?morning:evening)*(prayer?.18:1)*(ramadan&&within(m,sunset-40,sunset+50)?.25:1)
  return {k,morning:m<930,prayer,rain,
    tea:!rain&&!fast&&!eid&&(within(m,345,580)||within(m,ramadan?sunset+20:930,1320)),
    couples:!rain&&!prayer&&!fast&&within(m,960,1310),old:!rain&&!prayer&&(within(m,sunrise+10,540)||within(m,sunset-85,sunset-2)||ramadan&&within(m,sunset+80,1290)),
    late:!rain&&within(m,1300,1350),guard:true,night:m>=1350||m<290,wet:rain&&within(m,400,1300)}
}

// ---- one line for the activity menu --------------------------------------------
const stamp=m=>{m=((round(m/15)*15)%1440+1440)%1440;return String(floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')}
export function statusOf(id,clock){
  const today=dayOf(clock),{minute:m}=clock,{sunset,ramadan}=today
  if(id==='gulshan-2'){
    const t=gulshan(clock,today)
    if(t.packed)return {tag:'Rain',info:'The stalls are packed up'}
    if(t.iftar)return {tag:'Iftar',info:'Haleem to take home before '+stamp(sunset)}
    if(t.food)return {tag:'Now',info:'Kebab, fuchka, haleem and kulfi off the avenue'}
    if(t.arriving)return {tag:'Now',info:'Cards, lifts and a queue at the tower'}
    if(t.leaving)return {tag:'Now',info:'Home time: buses, cars, missed calls'}
    if(t.noon>.3)return {tag:'Now',info:'Rice and three bhortas in the side lane'}
    if(m<600&&t.work&&m>=330)return {tag:stamp(510),info:'The offices fill up from half past eight'}
    return {tag:stamp(ramadan?sunset+75:1200),info:'Food stalls in the lane after dark'}
  }
  if(id==='gulshan-school'){
    const t=school(clock,today)
    if(t.out)return {tag:'Now',info:'School is out on Road 45'}
    if(t.waiting)return {tag:'Now',info:'Guardians wait in the shade'}
    if(t.drop)return {tag:'Now',info:'Children on their way in'}
    if(t.lesson)return {tag:stamp(ramadan?690:750),info:'Lessons. The gate opens at '+stamp(ramadan?690:750)}
    return today.school?{tag:'Quiet',info:'An empty yard until the morning'}:{tag:'Closed',info:'No school today'}
  }
  if(id==='banani-11'){
    const t=eleven(clock,today)
    if(!t.open)return today.friday&&m>=765&&m<840?{tag:stamp(840),info:'Shut for the Friday prayer'}:{tag:stamp(ramadan?sunset-120:today.friday?840:630),info:'Shutters down'}
    if(t.iftar)return {tag:'Iftar',info:'Everybody wants a box before '+stamp(sunset)}
    if(t.rain)return {tag:'Rain',info:'Riders in raincoats, tables inside'}
    return t.friends?{tag:'Now',info:'Friends, riders and a terrace over Road 11'}:{tag:'Now',info:'Coffee and a takeaway window'}
  }
  if(id==='banani-lake'){
    const t=lakeside(clock,today)
    if(t.rain)return {tag:'Rain',info:'Nobody on the benches'}
    if(t.prayer)return {tag:'Now',info:'A quarter of an hour of quiet'}
    if(t.night)return {tag:'Quiet',info:'The guard sends everybody home'}
    if(t.k>.3)return {tag:'Now',info:t.morning?'Morning walkers along the water':'Benches, tea and an evening walk'}
    return {tag:stamp(m<930?930:today.sunrise),info:'Still water behind the houses'}
  }
  return {tag:'',info:''}
}
export {within}
