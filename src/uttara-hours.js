// What a day looks like in Uttara and Nikunja: who is out at which hour, when
// shutters go up, what a Wednesday, a Friday, Ramadan, rain and winter change.
// Everything is a function of the game clock, so nothing has to be saved and
// nothing is caught up on after a jump in time.
//
// From sources (links and dates in the notes of this task): shops in Uttara,
// Nikunja 1 and 2 are shut on Wednesdays; the Rajlaxmi complex also takes half
// of Thursday; clothes shops there open about ten to nine; the street behind
// it is fullest in the evening; the Azampur kitchen market has a morning and
// an afternoon; Nikunja 1 lets no hawker in; Uttara walks at six and at dusk.
// Made up: that the free half of Thursday is the morning, that pavement
// hawkers stay on Wednesdays, the laughter club, and every other hour here.
import {publicHoliday} from './dhaka-calendar.js'
const {floor,max,min,round}=Math

export const within=(m,a,b)=>a<=b?m>=a&&m<b:m>=a||m<b
// Straight lines between [minute,value].
export function curve(points,m){
  if(m<=points[0][0])return points[0][1]
  for(let i=1;i<points.length;i++)if(m<=points[i][0]){
    const [a,x]=points[i-1],[b,y]=points[i]
    return x+(y-x)*(m-a)/(b-a)
  }
  return points.at(-1)[1]
}

// 0 is Sunday. The calendar only tells Fridays, the rest follows from the day.
export const weekday=clock=>((floor(clock.ordinal||0)+4)%7+7)%7
export function dayOf(clock){
  const w=weekday(clock),{season,minute:m}=clock,winter=season==='Winter',late=season==='Late autumn'
  const sunset=clock.sunset||1080,friday=!!clock.friday||w===5
  return {
    weekday:w,wednesday:w===3,thursday:w===4,friday,saturday:w===6,
    eid:!!(clock.eid||clock.adha),ramadan:!!clock.ramadan,hartal:!!clock.hartal,
    holiday:publicHoliday(clock),school:!friday&&w!==6&&!publicHoliday(clock)&&!clock.eid&&!clock.adha&&!clock.hartal,
    winter,season,sunset,sunrise:1440-sunset,
    // Shawls and woollen caps: December and January, mornings and evenings.
    cold:winter&&(m<615||m>1080)||late&&(m<500||m>1260),
    hot:season==='Summer'||season==='Monsoon'&&!clock.rain
  }
}
const dry=clock=>!clock.rain&&(clock.wet||0)<.5
const dark=clock=>(clock.dark||0)>.5

// ---- Sector 7 ---------------------------------------------------------------
export const club=[390,426]                                    // 6:30 to 7:06
export function sector(clock,today=dayOf(clock)){
  const {minute:m}=clock,{friday,eid,ramadan,sunset,sunrise,winter,season}=today,rain=!!clock.rain
  const morning=curve([[max(300,sunrise-70),0],[max(345,sunrise-25),.6],[405,1],[friday?500:465,.8],[friday?590:535,0]],m)
  const evening=curve([[sunset-85,0],[sunset-35,.8],[sunset+45,1],[1200,.75],[1290,.35],[1365,0]],m)
  const quiet=m>=1380||m<290
  return {
    quiet,morning:m<720,
    walkers:rain||quiet?0:max(ramadan&&m<720?.35*morning:morning,ramadan&&m>sunset-45&&m<sunset+50?.1:evening)*(eid?.4:1),
    club:!rain&&!ramadan&&!eid&&within(m,...club),
    schoolOut:today.school&&within(m,425,490),schoolHome:today.school&&within(m,735,800),
    van:!eid&&!rain&&within(m,465,700),
    cricket:dry(clock)&&!eid&&(within(m,945,sunset-6)||friday&&within(m,480,690)),
    cycling:dry(clock)&&within(m,955,sunset+12),
    elders:!rain&&!quiet&&(within(m,420,560)||within(m,ramadan?sunset+70:sunset-75,sunset+(ramadan?150:85))),
    // The net hangs there all winter, the bulbs burn for the players only.
    net:winter||season==='Late autumn',badminton:(winter||season==='Late autumn')&&!rain&&!clock.blackout&&!ramadan&&within(m,sunset+45,1345),
    // People who were caught by the rain stand under the round roof.
    shelter:rain&&within(m,360,1320),
    passers:quiet?0:m<360?.3:rain?.35:1,
    drivers:!eid&&(within(m,470,755)||within(m,900,1160)),
    helps:!eid&&!rain&&within(m,470,640),
    night:quiet
  }
}

// ---- Rajlaxmi ---------------------------------------------------------------
export const shopHours=[600,1260],vanHours=[930,1320]
export function high(clock,today=dayOf(clock)){
  const {minute:m}=clock,{wednesday,thursday,eid,ramadan,sunset}=today
  const late=ramadan?60:0,[from,to]=shopHours
  const shut=wednesday&&!ramadan,open=!eid&&!shut&&!clock.hartal&&within(m,thursday&&!ramadan?840:from,to+late)
  const vans=!eid&&within(m,vanHours[0]-(shut?150:0),vanHours[1]+late*1.6)
  let k=curve([[330,.05],[420,.26],[540,.45],[620,.6],[780,.66],[960,.72],[1080,1],[1260,1],[1320,.45],[1400,.12],[1440,.06]],m)
  if(m<330)k=.05
  if(ramadan)k*=curve([[960,.9],[sunset-45,.75],[sunset-6,.16],[sunset+25,.2],[sunset+80,1],[1440,1]],m)
  if(!open&&!vans)k*=.55
  else if(!open)k*=.7
  if(clock.rain)k*=.6
  if(eid)k*=.4
  return {open,vans,shut,
    shoppers:min(1,k),rank:within(m,360,1410),yard:vans&&!clock.rain,
    iftar:ramadan&&within(m,900,sunset),conductor:within(m,380,1350)&&!clock.hartal,
    jhalmuri:!eid&&within(m,ramadan?sunset+8:900,1290)}
}

// ---- Azampur ----------------------------------------------------------------
export const marketHours=[[430,735],[950,1200]]
export function kitchen(clock,today=dayOf(clock)){
  const {minute:m}=clock,{eid,ramadan,friday,sunset}=today
  const [[a,b],[c,d]]=marketHours,first=within(m,a,b+(friday?45:0)),second=within(m,c,ramadan?sunset-4:d)
  const busy=m<840?curve([[a-10,0],[a+45,.7],[540,1],[660,.9],[735,.45],[790,.1]],m):curve([[c-40,.1],[c+20,.6],[1040,1],[1150,.8],[1200,.35],[1225,0]],m)
  return {open:!eid&&(first||second),busy:eid?0:min(1,busy*(friday&&m<840?1.2:1))*(clock.rain?.5:1),
    // Between the two halves of the day whoever has no home nearby stays put.
    nap:!eid&&within(m,b+(friday?45:0),c),play:dry(clock)&&!eid&&within(m,940,sunset-6),fish:!eid&&(within(m,455,735)||within(m,c,1150))}
}

// ---- Nikunja ----------------------------------------------------------------
export function lakeside(clock,today=dayOf(clock)){
  const {minute:m}=clock,{sunset,sunrise,friday,eid,ramadan}=today,rain=!!clock.rain
  const morning=curve([[max(300,sunrise-60),0],[max(350,sunrise-20),.7],[430,1],[friday?560:510,.6],[friday?640:585,.12],[930,.12]],m)
  const evening=curve([[930,.12],[sunset-45,.85],[sunset+50,1],[1215,.7],[1290,.3],[1350,0]],m)
  return {
    walkers:rain||m>=1350||m<290?0:m<930?(ramadan?.4:1)*morning:ramadan&&within(m,sunset-40,sunset+45)?.1:evening,
    anglers:!clock.rain&&!eid&&(within(m,sunrise-5,friday?720:640)||within(m,930,sunset+12)),
    bench:!rain&&(within(m,415,600)||within(m,sunset-70,1250)),
    boom:within(m,1380,300),night:within(m,1380,300),passers:within(m,360,1350)?1:0
  }
}
export const teaHours=[385,1430]
export function corner(clock,today=dayOf(clock)){
  const {minute:m}=clock,{wednesday,friday,eid,ramadan,sunset}=today,rain=!!clock.rain
  const tea=within(m,ramadan?sunset+3:teaHours[0],teaHours[1]),store=!eid&&within(m,430,1405)
  let k=curve([[300,.05],[400,.3],[480,.85],[560,.7],[660,.4],[900,.45],[1020,.8],[1110,1],[1290,.95],[1380,.45],[1440,.15]],m)
  if(m<300)k=.05
  if(friday&&m<840)k*=.6
  if(ramadan)k*=curve([[960,1],[sunset-30,.7],[sunset-4,.2],[sunset+30,.5],[sunset+70,1],[1440,1]],m)
  return {tea,store,
    // The weekly closed day is for the shops with a shutter. Tea never stops.
    laundry:!eid&&!wednesday&&within(m,540,1290),salon:!eid&&within(m,570,1320)&&!wednesday,
    walkers:min(1,k*(rain?.55:1)*(eid?.5:1)),
    carrom:tea&&!rain&&(within(m,1005,1420)||(friday||today.saturday)&&within(m,600,780)),
    students:today.school&&within(m,985,1130)&&!rain,tenants:within(m,500,640)||within(m,1080,1350),
    // Like every food of the street: not on Eid, and in Ramadan after sunset.
    pitha:today.winter&&!rain&&!eid&&(ramadan?within(m,sunset+8,1290):within(m,395,560)||within(m,1020,1290)),curtain:ramadan&&m<sunset&&within(m,teaHours[0],sunset)}
}

// ---- one line for the activity menu -----------------------------------------
const stamp=m=>{m=((round(m/15)*15)%1440+1440)%1440;return String(floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')}
export function statusOf(id,clock){
  const today=dayOf(clock),{minute:m}=clock,{sunset}=today
  if(id==='uttara-7'){
    const t=sector(clock,today)
    if(t.quiet)return {tag:'Quiet',info:'Only the guards are awake'}
    if(t.club)return {tag:'Now',info:'Laughter club on the grass until '+stamp(club[1])}
    if(t.schoolOut)return {tag:'Now',info:'School bags on Road 27'}
    if(t.van)return {tag:'Now',info:'The vegetable van goes from gate to gate'}
    if(t.cricket)return {tag:'Now',info:'Cricket in the park until sunset'}
    if(t.badminton)return {tag:'Now',info:'Badminton under two bulbs'}
    if(t.walkers>.3)return {tag:'Now',info:m<720?'Morning walkers in the park':'Evening walk round the park'}
    if(t.shelter)return {tag:'Rain',info:'Everybody under the round roof'}
    return m<930?{tag:stamp(945),info:'A quiet street until the children come out'}:{tag:'Now',info:'Doves, a guard on a chair, a cat'}
  }
  if(id==='rajlaxmi'){
    const t=high(clock,today)
    if(t.shut)return {tag:'Wednesday',info:t.vans?'Shutters down, vans on the pavement':'The market takes its day off'}
    if(clock.hartal&&!t.open&&!t.vans&&!today.eid)return {tag:'Hartal',info:'Shutters down until three'}
    if(t.open||t.vans)return {tag:'Now',info:t.shoppers>.85?'The evening crowd, shoulder to shoulder':t.open?'Three floors of shops until '+stamp(shopHours[1]+(today.ramadan?60:0)):'Clothes from vans until '+stamp(vanHours[1])}
    return today.eid?{tag:'Eid',info:'Shutters down, rickshaws to the metro'}:{tag:stamp(today.thursday?840:shopHours[0]),info:'The shops open at '+stamp(today.thursday?840:shopHours[0])}
  }
  if(id==='azampur'){
    const t=kitchen(clock,today)
    if(t.open)return {tag:'Now',info:t.fish?'Fish, greens and loud prices':'The last greens go cheap'}
    if(today.eid)return {tag:'Eid',info:'Empty stalls today'}
    return m<marketHours[0][0]||m>=marketHours[1][1]?{tag:stamp(marketHours[0][0]),info:'Stalls open in the morning and at four'}:{tag:stamp(marketHours[1][0]),info:'A nap between two markets'}
  }
  if(id==='nikunja-1'){
    const t=lakeside(clock,today)
    if(t.night)return {tag:'Quiet',info:'The guard notes every number plate until five'}
    if(t.anglers)return {tag:'Now',info:'Anglers on the deck, fish to feed'}
    return t.walkers>.3?{tag:'Now',info:'Walkers along the lake'}:{tag:stamp(m<930?930:today.sunrise),info:'Still water behind the gate'}
  }
  if(id==='nikunja-2'){
    const t=corner(clock,today)
    if(t.carrom)return {tag:'Now',info:'Carrom and tea on Road 13'}
    if(t.pitha)return {tag:'Now',info:'Hot pitha beside the tea'}
    if(t.tea)return {tag:'Now',info:'Tea on Road 13 until '+stamp(teaHours[1])}
    return today.ramadan&&m<sunset?{tag:stamp(sunset),info:'Tea after iftar'}:{tag:stamp(teaHours[0]),info:'The kettle goes on at '+stamp(teaHours[0])}
  }
  return {tag:'',info:''}
}
