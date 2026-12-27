// What the quarters sound like. Two things are here: quiet beds and single
// calls, made from noise and a few tones in the manner of living-sound.js,
// and the table that says which of them, and which of the recorded loops in
// public/audio/places, belong to a site or a zone at this hour. The mixing is
// in place-audio.js.
//
// The birds, frogs and dogs are drawn after common descriptions of their
// calls, not after recordings. All levels are a matter of taste, not measured.
import {rng} from './human-geometry.js'
import {render as spot} from './living-sound.js'

const {PI,abs,cos,exp,floor,max,min,sin,sqrt}=Math,TAU=PI*2
export const rate=22050

// ---- Tapes -------------------------------------------------------------
// Voices wait in a list and are mixed a slice at a time, because a bed of
// fifteen seconds takes longer to compute than a frame may last.
function tape(seconds,seed){
  const n=floor(rate*seconds),out=new Float32Array(n),dice=rng(seed),voices=[]
  const add=(at,length,fn)=>{voices.push([floor(at*rate),floor(length*rate),fn])}
  // A sound without beginning or end. What runs over the end fades into the
  // start, so the loop has no seam.
  const carpet=(fn,fade=1)=>add(0,seconds+fade,t=>fn(t)*(t<fade?sin(PI/2*t/fade):t>seconds?cos(PI/2*(t-seconds)/fade):1))
  // Noise through one resonance. It has to run forward in time.
  const hiss=(hz,q=1)=>{
    const w=2*sin(PI*min(.16,hz/rate/2));let low=0,band=0
    return ()=>{const x=dice()*2-1;for(let i=0;i<2;i++){band+=w*(x-low-band/q);low+=w*band}return band}
  }
  return {seconds,out,dice,voices,add,carpet,hiss}
}
// A whistled note that glides from one pitch to another.
const note=(from,to,len,a=1,edge=.6)=>t=>t<len?a*sin(TAU*t*(from+(to-from)*t/len/2))*sin(PI*t/len)**edge:0
// A throat: a buzz through one resonance. `rough` is a flutter in hertz.
const throat=(from,to,formant,len,a=1,rough=0)=>{
  const w=2*sin(PI*formant/rate);let low=0,band=0
  return t=>{
    const x=2*((t*(from+(to-from)*t/len/2))%1)-1
    band+=w*(x-low-band/3);low+=w*band
    return t<len?a*band*sin(PI*t/len)**.6*(rough?.6+.4*sin(TAU*rough*t):1):0
  }
}
// Struck metal: every overtone dies at its own speed.
const struck=(partials,decay,a=1)=>t=>{
  let v=0
  for(const [hz,b,d=1] of partials)v+=b*sin(TAU*hz*t)*exp(-t*decay*d)
  return a*v
}
const phrase=(s,notes,a=1)=>{for(const [at,from,to,len,b=1] of notes){s.add(at,len,note(from,to,len,a*b));s.add(at,len,note(from*2,to*2,len,a*b*.1))}}

const beds={
  // A street of houses by day: far traffic, leaves, sparrows in the eaves.
  garden:[14,s=>{
    const far=s.hiss(150,.7),leaf=s.hiss(3300,.6)
    s.carpet(t=>.5*far()+.12*leaf()*(.35+.65*sin(TAU*t/14)**2))
    for(let i=0;i<9;i++){
      const at=s.dice()*14,n=3+floor(s.dice()*5),hz=3500+900*s.dice(),a=.09+.15*s.dice()
      for(let k=0;k<n;k++)s.add(at+k*(.13+.05*s.dice()),.055,note(hz*1.12,hz*.86,.055,a))
    }
  }],
  // The same street at night. Every cricket keeps its own pitch and pace.
  crickets:[9,s=>{
    const far=s.hiss(150,.7)
    s.carpet(t=>.34*far()+.035*sin(TAU*3150*t)*(.55+.45*sin(TAU*38*t)))
    for(const [hz,every,strokes,a,from] of [[4350,.45,3,.26,0],[4780,.5,4,.13,.2],[3980,.6,3,.09,.33]])
      for(let at=from;at<9;at+=every)for(let k=0;k<strokes;k++)s.add(at+k*.026,.019,note(hz,hz*.985,.019,a*(.8+.4*s.dice())))
  }],
  // A large hall: moving air, voices too far off to be words, case wheels.
  hall:[16,s=>{
    const air=s.hiss(210,.6),duct=s.hiss(900,.5)
    s.carpet(()=>.5*air()+.15*duct())
    for(let i=0;i<46;i++){
      const hz=(i%3?108:190)+55*s.dice(),n=3+floor(s.dice()*5),a=.05+.1*s.dice();let at=s.dice()*16
      for(let k=0;k<n;k++){
        const len=.11+.12*s.dice(),f=hz*(1.07-.03*k)
        s.add(at,len,throat(f,f*.96,420+520*s.dice(),len,a));at+=len+.02+.05*s.dice()
      }
    }
    for(const from of [1.4,8.6]){const wheel=s.hiss(1500,1.2);for(let k=0;k<15;k++)s.add(from+k*.21,.05,t=>.24*wheel()*exp(-t*75)*sin(PI*(k+.5)/15))}
  }],
  // A wide road heard from the footpath. Every third vehicle is a bus.
  avenue:[18,s=>{
    const deep=s.hiss(95,.8),tyres=s.hiss(760,.6)
    s.carpet(()=>.75*deep()+.17*tyres())
    for(let i=0;i<9;i++){
      const big=i%3===0,len=big?4.4:2.7,roll=s.hiss(big?330:800+320*s.dice(),.7),hz=46+9*s.dice(),a=.35+.35*s.dice()
      s.add(i*2+1.1*s.dice(),len,t=>{
        const u=(t/len-.5)*5.2
        return a*exp(-u*u)*(roll()+(big?.3*sin(TAU*hz*t)+.2*sin(TAU*hz*2.01*t)+.1*sin(TAU*hz*3*t):0))
      })
    }
  }],
  // Three waves on a flat beach.
  surf:[17,s=>{
    const far=s.hiss(120,.6)
    s.carpet(()=>.5*far())
    for(const [at,len,a] of [[0,6.6,1],[5.3,7.4,.78],[11.2,6.8,.94]]){
      const swell=s.hiss(420,.6),foam=s.hiss(2600,.5)
      s.add(at,len,t=>{const u=t/len;return a*(.9*swell()*sin(PI*min(1,u*1.2))**2+.45*foam()*sin(PI*max(0,u*1.25-.25))**2)})
    }
  }],
  // Air conditioners on a wall of flats.
  plant:[4,s=>{
    const fan=s.hiss(430,.8)
    s.add(0,4,t=>.3*sin(TAU*100*t)+.12*sin(TAU*200*t+1)+.06*sin(TAU*300*t+2))
    s.carpet(()=>.4*fan())
  }],
  // The sets that start behind the towers when the power fails.
  generator:'generator'
}
const calls={
  bulbul:[.6,s=>phrase(s,[[0,1900,2500,.1],[.13,2700,2100,.12],[.29,2050,2650,.09],[.41,2550,1750,.17]])],
  // দোয়েল, the national bird: a thin whistle with sudden turns.
  doyel:[1.4,s=>phrase(s,[[0,2700,2560,.2,.8],[.27,3350,3750,.14],[.47,3050,2250,.24],[.78,4050,3800,.1,.7],[.93,2600,3350,.2],[1.19,3350,2900,.17,.8]])],
  dove:[2.7,s=>{for(const from of [0,1.4])phrase(s,[[from,560,590,.17,.7],[from+.24,590,560,.15,.7],[from+.47,640,545,.5]])}],
  crow:[1.5,s=>{
    for(const [at,hz] of [[0,520],[.5,505],[1.02,535]]){
      const dry=s.hiss(1700,1.4)
      s.add(at,.32,throat(hz,hz*.88,1500,.32,1,88));s.add(at,.3,t=>.5*dry()*sin(PI*t/.3))
    }
  }],
  // Only in the hot months. Each call starts a little higher than the last.
  koel:[3.4,s=>{for(let i=0;i<5;i++){const k=1+.05*i;phrase(s,[[i*.66,760*k,830*k,.13,.7],[i*.66+.15,840*k,1260*k,.36]])}}],
  dog:[1.7,s=>{
    for(const at of [0,.36,1.05,1.36]){
      const breath=s.hiss(1100,1.1)
      s.add(at,.15,throat(390,230,880,.15,1));s.add(at,.12,t=>.4*breath()*exp(-t*28))
    }
  }],
  frog:[2.2,s=>{for(let i=0;i<6;i++)s.add(i*.34+.04*s.dice(),.2,throat(i%2?170:205,150,i%2?620:900,.2,1,46))}],
  // Lunch in a walk-up: the weight on the pressure cooker lifts.
  cooker:[2.6,s=>{
    const steam=s.hiss(5200,.9),pipe=s.hiss(2450,5)
    s.add(0,2.55,t=>(.55*steam()+.8*pipe())*min(1,t/.35)**2*min(1,(2.55-t)/.7))
  }],
  // Two long blasts of the man who walks the block at night.
  guard:[1.8,s=>{const w=spot('whistle',rate);for(const at of [0,.95])s.add(at,.7,t=>w[floor(t*rate)]||0)}],
  jet:[19,s=>{
    const roar=s.hiss(125,.6),air=s.hiss(640,.6)
    s.add(0,19,t=>{const u=t/19;return sin(PI*u)**2.4*(roar()+.42*air()*(1.1-u))})
  }],
  // A diesel engine on the line beside Airport Road.
  train:[3.1,s=>{
    for(const [at,len] of [[0,.5],[.85,2.1]])for(const [hz,a] of [[311,.5],[370,.42],[466,.36]])
      s.add(at,len,t=>a*min(1,t*14)*min(1,(len-t)*7)*(sin(TAU*hz*t)+.45*sin(TAU*hz*2*t+.6)+.28*sin(TAU*hz*3*t)+.12*sin(TAU*hz*5*t)))
  }],
  // The thumb bell of a rickshaw, twice.
  bell:[1.5,s=>{for(const from of [0,.52])for(let i=0;i<5;i++)s.add(from+i*.055,.7,struck([[2210,.5,.6],[3530,.4,.8],[5460,.2]],11,.5+.1*i))}],
  // A small hammer on brass, some doors away.
  hammer:[3.3,s=>{
    for(const [i,at] of [0,.31,.63,.95,1.62,1.93,2.24,2.55].entries()){
      const click=s.hiss(2300,1.4)
      s.add(at+.012*s.dice(),.3,struck([[1760,.5],[2840,.34,1.3],[4130,.25,1.7]],24,.9+.1*(i%3)));s.add(at,.05,t=>.5*click()*exp(-t*150))
    }
  }],
  shutter:'shutter'
}
export const made=Object.keys(beds),callKinds=Object.keys(calls)

// Starts a tape. `work(ms)` computes for about so long and says whether the
// tape is ready. Beds are as loud on average as the recorded loops, calls
// share one peak.
export function record(kind){
  const plan=beds[kind]||calls[kind],bed=kind in beds
  if(!plan)throw Error('No sound '+kind)
  if(typeof plan==='string'){
    let out
    return {bed,work(){out??=level(spot(plan,rate).slice(),bed);return true},get out(){return out}}
  }
  const s=tape(plan[0],kind.length*7919+kind.charCodeAt(0)*31)
  plan[1](s)
  const {out,voices}=s,n=out.length
  let v=0,i=0
  return {bed,out,work(ms=Infinity){
    const end=performance.now()+ms
    while(v<voices.length){
      const [from,count,fn]=voices[v],stop=min(count,i+1024)
      for(;i<stop;i++)out[(from+i)%n]+=fn(i/rate)
      if(i>=count){v++;i=0}
      if(performance.now()>end)return false
    }
    if(voices.length){voices.length=v=0;level(out,bed)}
    return true
  }}
}
function level(out,bed){
  let mean=0,power=0,top=0
  for(const x of out)mean+=x
  mean/=out.length
  for(const x of out){const y=x-mean;power+=y*y;top=max(top,abs(y))}
  const k=!top?0:bed?min(.05/sqrt(power/out.length),.8/top):.5/top
  for(let i=0;i<out.length;i++)out[i]=(out[i]-mean)*k
  return out
}

// ---- The day -----------------------------------------------------------
const day=(m,points)=>{
  let i=1;while(i<points.length-1&&points[i][0]<m)i++
  const [a,p]=points[i-1],[b,q]=points[i]
  return p+(q-p)*max(0,min(1,(m-a)/(b-a)))
}
// Friday keeps shops shut until the prayer is over, a hartal empties the
// roads, and at iftar the city sits down to eat.
function stir(c){
  let v=1
  if(c.friday&&c.minute<840)v*=c.minute>=750?.3:.55
  if(c.hartal)v*=.4
  if(c.eid)v*=.55
  if(c.ramadan&&abs(c.minute-(c.sunset||1080)-8)<18)v*=.3
  return v
}
const near=(m,at,width)=>exp(-(((m-at)/width)**2))
const pace={
  always:()=>1,
  market:c=>stir(c)*(c.rain?.65:1)*day(c.minute,[[0,.07],[300,.07],[420,.3],[600,.9],[720,1],[1140,1],[1260,.7],[1380,.2],[1440,.07]]),
  road:c=>(.35+.65*stir(c))*day(c.minute,[[0,.34],[210,.2],[360,.55],[510,1],[1290,1],[1410,.5],[1440,.34]]),
  cafes:c=>stir(c)*(c.rain?.8:1)*day(c.minute,[[0,.25],[90,.06],[480,.1],[660,.45],[840,.75],[1020,.65],[1140,1],[1320,.95],[1440,.25]]),
  study:c=>(c.friday?.6:1)*day(c.minute,[[0,.12],[330,.06],[480,.75],[600,1],[1140,1],[1290,.6],[1440,.12]]),
  river:c=>(c.rain?.8:1)*day(c.minute,[[0,.4],[240,.3],[360,.8],[1080,1],[1290,1],[1440,.4]]),
  sport:c=>c.victory?1:day(c.minute,[[0,.05],[480,.1],[660,.8],[1260,.8],[1380,.1],[1440,.05]]),
  kitchen:c=>day(c.minute,[[0,0],[420,.4],[570,.3],[660,1],[810,1],[870,0],[1080,0],[1140,.8],[1260,.8],[1320,0],[1440,0]]),
  opening:c=>stir(c)*max(near(c.minute,560,70),near(c.minute,1275,70)),
  // Birds go by the light: most at sunrise and before dusk, few in rain.
  birds:c=>(1-(c.dark||0))*(c.rain?.25:1)*(.55+.45*max(near(c.minute,1470-(c.sunset||1080),75),near(c.minute,(c.sunset||1080)-40,60))),
  heat:c=>c.season==='Spring'||c.season==='Summer'?pace.birds(c):0,
  dark:c=>(c.dark||0)*(c.rain?.35:1),
  // Crickets are a sound of the warm nights. In winter a few are left.
  insects:c=>pace.dark(c)*(c.season==='Winter'?.35:c.season==='Late autumn'?.65:1),
  watch:c=>(c.dark||0)*(c.minute>1350||c.minute<300?1:.15),
  puddles:c=>c.rain||(c.wet||0)>.35?.25+.75*(c.dark||0):0,
  // Cooling runs in the hot half of the year and stops with the power.
  cooling:c=>c.blackout?0:(c.season==='Winter'||c.season==='Late autumn'?.15:1)*(.55+.45*(c.dark||0)),
  outage:c=>c.blackout?1:0
}

// ---- The places --------------------------------------------------------
// beds:{name:[pace, gain at its loudest]}, calls:{kind:[pace, mean seconds
// between two, gain]}, street: how much of the general city loop is left.
const garden=(level,more={})=>({beds:{garden:['birds',level],crickets:['insects',level*.37],...more.beds},
  calls:{bulbul:['birds',19,.2],doyel:['birds',26,.17],crow:['birds',38,.15],dove:['birds',46,.2],koel:['heat',70,.17],dog:['dark',70,.14],...more.calls},
  street:more.street??.24})
export const quarters={
  shankhari:{beds:{bazar:['market',.66],crickets:['insects',.09]},street:.4,
    calls:{bell:['market',8,.2],hammer:['market',42,.12],crow:['birds',26,.2],shutter:['opening',24,.2],dog:['dark',38,.2]}},
  chawk:{beds:{bazar:['market',.8],crickets:['insects',.05]},street:.34,
    calls:{bell:['market',7,.2],crow:['birds',38,.17],shutter:['opening',22,.2],dog:['dark',32,.2]}},
  'old-lanes':{beds:{bazar:['market',.52],crickets:['insects',.11]},street:.4,
    calls:{bell:['market',10,.2],hammer:['market',80,.1],crow:['birds',22,.2],shutter:['opening',34,.17],dog:['dark',30,.2]}},
  'gulshan-avenue':{beds:{gulshan:['road',.5],plant:['cooling',.07],generator:['outage',.22]},street:.6,calls:{}},
  'gulshan-residential':garden(.64,{beds:{plant:['cooling',.13],generator:['outage',.2]},calls:{guard:['watch',55,.13]}}),
  'banani-commercial':{beds:{gulshan:['cafes',.6],plant:['cooling',.08],generator:['outage',.24]},street:.45,
    calls:{bell:['cafes',26,.15],crow:['birds',60,.13]}},
  'banani-residential':garden(.5,{street:.3,beds:{gulshan:['cafes',.12],plant:['cooling',.11],generator:['outage',.17]},
    calls:{doyel:['birds',60,.13],cooker:['kitchen',55,.12],guard:['watch',70,.13]}}),
  'uttara-sector':garden(.64,{calls:{dove:['birds',32,.2],jet:['always',150,.24],frog:['puddles',26,.16],guard:['watch',75,.12]}}),
  'uttara-highstreet':{beds:{avenue:['road',.6],bazar:['market',.36]},street:.6,
    calls:{bell:['market',15,.17],shutter:['opening',40,.15],jet:['always',170,.22]}},
  'nikunja-1':garden(.7,{calls:{dove:['birds',28,.21],jet:['always',85,.3],frog:['puddles',24,.17],train:['always',330,.1],guard:['watch',65,.13]}}),
  // Walk-ups close together: kitchens, bells and street dogs, few birds.
  'nikunja-2':garden(.34,{street:.34,beds:{bazar:['market',.32]},
    calls:{doyel:['birds',120,.12],bulbul:['birds',50,.15],cooker:['kitchen',20,.19],bell:['market',14,.19],jet:['always',95,.28],train:['always',240,.14],dog:['dark',26,.21]}}),
  'airport-road':{beds:{avenue:['road',.7],garden:['birds',.1],crickets:['insects',.09]},street:.55,
    calls:{jet:['always',75,.32],train:['always',210,.16],crow:['birds',55,.13]}}
}
// Kinds of site. Most follow the quarter's idea with a stronger centre.
const site=(beds,calls={},street=.26)=>({beds,calls,street})
export const grounds={
  campus:site({campus:['study',.61],crickets:['insects',.13]},{crow:['birds',45,.14],doyel:['birds',50,.14]}),
  bazar:site({bazar:['market',.61],crickets:['insects',.04]},{bell:['market',10,.17],shutter:['opening',26,.17],dog:['dark',40,.18]}),
  street:site({gulshan:['cafes',.61],plant:['cooling',.07],generator:['outage',.2]}),
  offices:site({gulshan:['study',.42],plant:['cooling',.08],generator:['outage',.2]},{crow:['birds',40,.15]},.4),
  // Restaurants in a side street: the room itself is quiet.
  eatery:site({gulshan:['cafes',.28],plant:['cooling',.06]},{},.4),
  canteen:site({bazar:['cafes',.32]},{bell:['market',20,.13]},.4),
  river:site({ghat:['river',.61]},{crow:['birds',30,.17]}),
  stadium:site({stadium:['sport',.61],crickets:['insects',.06]}),
  hospital:site({wards:['always',.5]},{crow:['birds',60,.1]}),
  airport:site({hall:['always',.52],avenue:['road',.46]},{jet:['always',48,.36]},.42),
  station:site({hall:['road',.44],avenue:['road',.2]},{train:['always',70,.24],crow:['birds',45,.14]},.4),
  platform:site({avenue:['road',.24],garden:['birds',.12],crickets:['insects',.12]},{train:['always',80,.24],crow:['birds',40,.15]},.4),
  mall:site({hall:['cafes',.5],gulshan:['road',.2]},{},.35),
  park:garden(.7),
  lake:garden(.6,{calls:{frog:['puddles',18,.2]}}),
  // Prayer and remembrance: birds and little else.
  quiet:garden(.44,{street:.18,calls:{dove:['birds',30,.18],dog:['dark',160,.08]}}),
  homes:garden(.44,{street:.28,calls:{cooker:['kitchen',70,.1]}}),
  beach:site({surf:['always',.6]},{},.05)
}
const list=(kind,ids)=>ids.split(' ').map(id=>[id,kind])
const byId=Object.fromEntries([
  ...list('campus','tsc curzon arts library doyel minar charukala modhu hakim ducsu alia bangla-academy shilpakala viqarunnisa st-joseph'),
  ...list('bazar','nilkhet newmarket kawran farmgate townhall geneva farmgate-bridge'),
  ...list('street','gulshan gulshan1 banani banani-11'),...list('offices','motijheel-bank'),
  ...list('river','sadar ahsan'),...list('stadium','mirpur'),...list('hospital','dmc'),
  ...list('airport','airport terminal-3'),...list('station','airport-rail kamalapur-rail'),
  ...list('platform','cantonment-rail banani-rail tejgaon-rail'),...list('mall','bashundhara-city jamuna'),
  ...list('park','lalbagh sangsad bashundhara-ra'),...list('lake','sarobar crescent-lake'),
  ...list('quiet','baitul-mukarram tara-masjid sat-gambuj bait-ur-rouf airport-mosque july-museum ganabhaban'),
  ...list('beach','cox-bazar')
])
// A site can bring its own with `sound:'park'`. Homes and unknown sites sound
// like the quarter around them, and where that has no name like nothing.
export function placeAt(site,zone){
  if(!site)return quarters[zone]
  const kind=site.sound||byId[site.id]||(site.university?'campus':site.dining?site.style==='copper'||site.style==='scarlet'?'canteen':'eatery':'')
  return grounds[kind]||quarters[zone]||(site.home?grounds.homes:undefined)
}
const indoor=new Set(['hall','wards'])
const noon={minute:720,dark:0,season:'Autumn'}
// Everything to be heard here and now. `out` is reused from call to call.
export function mix(site,zone,clock,room,out={}){
  const beds=out.beds??=new Map(),rates=out.calls??=new Map(),place=placeAt(site,zone),c=clock||noon
  beds.clear();rates.clear();out.street=1
  if(!place)return out
  for(const name in place.beds){
    const [way,gain]=place.beds[name],own=indoor.has(name)
    const v=gain*pace[way](c)*(own?room?1:.22:room?.4:1)
    if(v>.004)beds.set(name,v)
  }
  for(const kind in place.calls){
    const [way,every,gain]=place.calls[kind],often=pace[way](c)
    if(often>.02)rates.set(kind,[every/often,gain*(room?.4:1)])
  }
  // The general loop of the city thins out at night, and behind a wall.
  out.street=place.street*(.55+.45*pace.road(c))*(room?.6:1)
  return out
}
