// Approximate rain-day frequency for gameplay based on Dhaka climate normals
// https://worldweather.wmo.int/en/city.html?cityId=1163 . One game day = 48 min.
// Days on which offices, schools and the university stay shut besides Eid:
// 21 February, 26 March, the first of Boishakh and 16 December.
export const monthDay=ordinal=>{const d=new Date((ordinal||0)*864e5);return (d.getUTCMonth()+1)*100+d.getUTCDate()}
export const publicHoliday=clock=>!!clock.boishakh||[221,326,414,1216].includes(monthDay(clock.ordinal))
// The weeks in which the university of the game sits its examinations. Ours.
export const examWeeks=ordinal=>{const at=monthDay(ordinal);return at>=520&&at<=615||at>=1120&&at<=1215}
export const weatherOptions=['Dynamic','Sunset','Monsoon','Night','Daylight','After rain']
const wetDays=[1,3,4,8,15,18,21,20,16,8,1,1]
const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
const dow=['Sun','Mon','Tue','Wed','Thu','Fri','Sat']
const yearPart=['Winter','Spring','Spring','Summer','Summer','Monsoon','Monsoon','Monsoon','Autumn','Autumn','Late autumn','Winter']
const lunar=new Intl.DateTimeFormat('en-u-ca-islamic-civil',{timeZone:'UTC',month:'numeric',day:'numeric'})
const day=86400000
const roll=(seed,salt)=>{
  let t=Math.imul(seed^salt,0x45d9f3b)
  t=Math.imul(t^(t>>>16),0x45d9f3b)
  return ((t^(t>>>16))>>>0)/4294967296
}
export function schedule(date){
  const ord=Math.floor(date/day),d=new Date(ord*day)
  const m=d.getUTCMonth(),w=d.getUTCDay(),q=d.getUTCDate()
  const moon=lunar.formatToParts(d)
  const month=+moon.find(v=>v.type==='month').value,dom=+moon.find(v=>v.type==='day').value
  const adha=month===12&&dom>=9&&dom<=12
  const ramadan=month===9,eid=(month===10&&dom<=3)||(month===12&&dom>=9&&dom<=12)
  const label=dow[w]+' '+q+' '+months[m],rainy=roll(ord,6821)<wetDays[m]/30.44
  const showers=[]
  if(rainy)for(let i=0;i<(wetDays[m]>=16&&roll(ord,190)<.41?2:1);i++){
    const at=50+roll(ord,773+i)*1180
    showers.push([at,at+25+roll(ord,903+i)*(wetDays[m]>10?160:50)])
  }
  const daylight=Math.cos((m-5)*Math.PI/6)
  return {label,adha,bookFair:m===1,boishakh:m===3&&q===14,month:m,friday:w===5,eid,ramadan,season:yearPart[m],showers,
    sunrise:360-45*daylight,sunset:1080+45*daylight,
    outage:roll(ord,831)<.29?1170+roll(ord,152)*192:-100}
}
const clamp=x=>Math.min(1,Math.max(0,x))
export function makeCalendar(epoch=Date.now()){
  const origin=Math.floor((epoch+6*3600000)/day)
  let last,forecast,offset=14*60+30,wet=0
  function update(g,dt){
    // Cancelling fractional play time after a skip can land a few floating
    // point units before the requested opening or delivery, even at midnight.
    const elapsed=offset+g.time*.5,nearest=Math.round(elapsed)
    const total=Math.abs(elapsed-nearest)<1e-8?nearest:elapsed
    const minute=total%1440
    const ord=origin+Math.floor(total/1440)
    if(last!==ord){forecast=schedule(ord*day);last=ord}
    const mode=g.exposure||g.settings.weather,dynamic=mode==='Dynamic'
    const rain=mode==='Monsoon'||(dynamic&&forecast.showers.some(([a,b])=>minute>=a&&minute<b))
    const solar=Math.min(minute-forecast.sunrise,forecast.sunset-minute)
    const dark=dynamic?clamp((15-solar)/55):+(mode==='Night')
    const dusk=dynamic?clamp((solar-2)/78):+(mode==='Daylight'||mode==='After rain')
    const blackout=dark>.7&&minute>=forecast.outage&&minute<forecast.outage+24
    const hour=Math.floor(minute/60)
    const stamp=String(hour).padStart(2,'0')+':'+String(Math.floor(minute%60)).padStart(2,'0')
    wet=clamp(wet+(rain?dt/55:-dt/95))
    // A clear-sky, wet pavement preset. It must never generate a shower,
    // close streets or carry a synthetic flood into the seasonal simulation.
    const roadFilm=mode==='After rain'?.84:wet*.7
    const festival=g.settings.festival||'Calendar'
    const eid=festival==='Eid'||(festival==='Calendar'&&forecast.eid)
    const ramadan=festival==='Ramadan'||(festival==='Calendar'&&forecast.ramadan)
    const boishakh=festival==='Boishakh'||(festival==='Calendar'&&forecast.boishakh)
    const adha=festival==='Eid-ul-Adha'||festival==='Calendar'&&forecast.adha
    const bookFair=festival==='Book Fair'||festival==='Calendar'&&forecast.bookFair
    const hartal=festival==='Hartal'||festival==='Calendar'&&!eid&&!ramadan&&!boishakh&&roll(ord,8335)<.08&&hour>=8&&hour<15
    const victory=festival==='Cricket'||festival==='Calendar'&&roll(ord,497)<.135&&hour>=18&&hour<22
    return {ordinal:ord,fixed:festival==='Calendar'?null:festival,boishakh,adha,bookFair,hartal,victory,minute,hour,rain,night:dark>.5,dark,clear:dusk,blackout,eid:eid||adha,ramadan,wet,roadFilm,friday:forecast.friday,
      stamp,season:forecast.season,label:forecast.label,sunset:forecast.sunset,festival:boishakh?'Boishakh':adha?'Eid-ul-Adha':eid?'Eid':ramadan?'Ramadan':hartal?'Hartal':victory?'Cricket':bookFair?'Book Fair':''}
  }
  // Resume at the saved time of day. The date only moves when the save falls
  // outside today's calendar. Returns that move in days for open stories.
  return {update,restore(ledger){
    const from=ledger?.lastDay
    if(!from)return 0
    const to=from>=origin&&from<=origin+366?from:origin
    offset=(to-origin)*1440+(ledger.lastMinute||0)
    return to-from
  },skip(time,hour){offset+=((hour*60-(offset+time*.5)%1440)+1440)%1440},reset(){offset=870;wet=0;last=null}}
}

// Fictional neighbourhood hours. The original nine branches, pharmacies
// and hotels stay available on late shifts, regardless of the calendar.
const trading={tea:[5,23],books:[9,20],tech:[10,21],garage:[8,20],tailor:[9,21],bakery:[6,22],gym:[6,23]}
export function tradingHours(site,clock){
  const hours=trading[site.kind]
  if(!hours||site.primary)return null
  const [open,end]=hours
  return [open,clock?.ramadan||clock?.eid?Math.min(end+2,24):end]
}
export function nextOpening(site,clock){
  const hours=tradingHours(site,clock)
  if(!clock||!hours)return null
  const [open,close]=hours
  // Only participating branches lower their shutters. Essentials, flagship
  // counters and enough open food sellers remain available on hartal days.
  if(clock.hartal&&clock.hour>=8&&clock.hour<15){
    const offset={books:0,tech:1,garage:2,tailor:3,gym:4}[site.kind]
    if(offset!=null&&((site.district??0)+offset)%3!==0)return 15
  }
  if(clock.hour<open||clock.hour>=close)return open
  if(clock.friday&&clock.minute>=750&&clock.minute<840)return 14
  return null
}
