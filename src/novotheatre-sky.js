// The sky over Dhaka, worked out from the date and the hour.
//
// Places of the stars are the usual catalogue values for the year 2000 (right
// ascension in hours and minutes, declination in degrees and minutes, typed in
// by hand), turned to the year of the game for the slow swing of the Earth's
// axis. That puts a bright star right to about a tenth of a degree. There is no
// Moon and there are no planets in this sky, and the faint stars are scattered
// at random, only denser along the real line of the Milky Way.
const {PI,abs,acos,asin,atan2,cos,max,min,round,sin}=Math
export const rad=PI/180,latitude=23.764,longitude=90.39,offset=6*36e5

// id, hours, minutes, degrees, minutes, brightness, colour from -1 blue to 2 red.
const list=`sirius 6 45.15 -16 43 -1.46 0|canopus 6 23.95 -52 42 -.74 .15|alphacen 14 39.6 -60 50 -.27 .7|arcturus 14 15.66 19 11 -.05 1.2|vega 18 36.94 38 47 .03 0|capella 5 16.69 46 0 .08 .8|rigel 5 14.54 -8 12 .13 0|procyon 7 39.3 5 13 .34 .4|betelgeuse 5 55.17 7 24 .5 1.8|achernar 1 37.7 -57 14 .46 -.2|hadar 14 3.8 -60 22 .61 -.2|altair 19 50.78 8 52 .76 .2|acrux 12 26.6 -63 6 .76 -.2|aldebaran 4 35.9 16 31 .86 1.5|antares 16 29.4 -26 26 1 1.8|spica 13 25.2 -11 10 .97 -.2|pollux 7 45.3 28 2 1.14 1|fomalhaut 22 57.65 -29 37 1.16 .1|deneb 20 41.43 45 17 1.25 .1|mimosa 12 47.7 -59 41 1.25 -.2|regulus 10 8.37 11 58 1.35 -.1|adhara 6 58.6 -28 58 1.5 -.2|castor 7 34.6 31 53 1.58 0|shaula 17 33.6 -37 6 1.62 -.2|gacrux 12 31.2 -57 7 1.63 1.6|bellatrix 5 25.13 6 21 1.64 -.2|elnath 5 26.3 28 36 1.65 -.1|miaplacidus 9 13.2 -69 43 1.68 0|alnilam 5 36.2 -1 12 1.69 -.2|alnair 22 8.23 -46 58 1.74 -.1|alnitak 5 40.76 -1 57 1.77 -.2|alioth 12 54.03 55 58 1.77 0|dubhe 11 3.73 61 45 1.79 1.1|mirfak 3 24.3 49 52 1.8 .5|wezen 7 8.4 -26 24 1.82 .7|kausaus 18 24.2 -34 23 1.85 0|avior 8 22.5 -59 31 1.86 1.2|alkaid 13 47.54 49 19 1.86 -.2|sargas 17 37.3 -43 0 1.87 .4|menkalinan 5 59.5 44 57 1.9 0|atria 16 48.7 -69 2 1.92 1.4|alhena 6 37.7 16 24 1.92 0|peacock 20 25.65 -56 44 1.94 -.2|mirzam 6 22.7 -17 57 1.98 -.2|polaris 2 31.82 89 16 1.98 .6|alphard 9 27.6 -8 40 1.98 1.4|hamal 2 7.17 23 28 2 1.1|diphda 0 43.6 -17 59 2.02 1|mizar 13 23.93 54 55 2.04 0|nunki 18 55.26 -26 18 2.05 -.2|menkent 14 6.68 -36 22 2.06 1|mirach 1 9.73 35 37 2.05 1.6|alpheratz 0 8.4 29 5 2.06 -.1|rasalhague 17 34.9 12 34 2.07 .2|kochab 14 50.7 74 9 2.08 1.5|saiph 5 47.76 -9 40 2.09 -.2|almach 2 3.9 42 20 2.1 1.3|algol 3 8.17 40 57 2.12 0|denebola 11 49.06 14 34 2.13 .1|algieba 10 19.97 19 51 2.08 1.1|gammacen 12 41.5 -48 58 2.17 0|suhail 9 8 -43 26 2.21 1.6|iotacar 9 17.1 -59 17 2.21 .2|alphecca 15 34.7 26 43 2.22 0|sadr 20 22.23 40 15 2.23 .7|schedar 0 40.5 56 32 2.24 1.2|eltanin 17 56.6 51 29 2.24 1.5|mintaka 5 32 0 -18 2.25 -.2|naos 8 3.6 -40 0 2.25 -.3|caph 0 9.18 59 9 2.28 .3|dschubba 16 0.33 -22 37 2.29 -.1|larawag 16 50.16 -34 18 2.29 1.1|epscen 13 39.9 -53 28 2.3 -.2|alphalup 14 41.9 -47 23 2.3 -.2|etacen 14 35.5 -42 9 2.31 -.2|izar 14 44.99 27 4 2.35 1|merak 11 1.84 56 23 2.37 0|ankaa 0 26.3 -42 18 2.37 1.1|enif 21 44.2 9 53 2.38 1.5|kappasco 17 42.5 -39 2 2.39 -.2|scheat 23 3.78 28 5 2.42 1.6|sabik 17 10.4 -15 44 2.43 .1|phecda 11 53.83 53 42 2.44 0|aludra 7 24.1 -29 18 2.45 -.1|navi 0 56.7 60 43 2.47 -.2|gienahcyg 20 46.2 33 58 2.48 1|markab 23 4.76 15 12 2.48 0|kappavel 9 22.1 -55 1 2.48 -.2|alderamin 21 18.6 62 35 2.51 .2|menkar 3 2.28 4 5 2.53 1.6|zosma 11 14.1 20 31 2.56 .1|acrab 16 5.44 -19 48 2.56 -.1|zetaoph 16 37.16 -10 34 2.56 0|zetacen 13 55.5 -47 17 2.55 -.2|arneb 5 32.7 -17 49 2.58 .2|gienah 12 15.8 -17 33 2.59 -.1|ascella 19 2.6 -29 53 2.6 .1|deltacen 12 8.4 -50 43 2.6 -.1|zubeneschamali 15 17 -9 23 2.61 -.1|thetaaur 5 59.7 37 13 2.62 -.1|unukalhai 15 44.27 6 26 2.63 1.2|sheratan 1 54.64 20 48 2.64 .1|kraz 12 34.4 -23 24 2.65 .9|ruchbah 1 25.8 60 14 2.68 .1|muphrid 13 54.7 18 24 2.68 .6|betalup 14 58.5 -43 8 2.68 -.2|hassaleh 4 57 33 10 2.69 1.5|lesath 17 30.8 -37 18 2.7 -.2|pipup 7 17.1 -37 6 2.7 1.6|kausmed 18 21 -29 50 2.7 1.4|tarazed 19 46.26 10 37 2.72 1.5|etadra 16 24 61 31 2.73 .9|porrima 12 41.7 -1 27 2.74 .4|deltaoph 16 14.3 -3 42 2.74 1.6|zubenelgenubi 14 50.9 -16 3 2.75 .1|iotacen 13 20.6 -36 43 2.75 0|thetacar 10 43 -64 24 2.76 -.2|betaoph 17 43.5 4 34 2.77 1.2|kornephoros 16 30.2 21 29 2.77 .9|rastaban 17 30.4 52 18 2.79 1|deltacru 12 15.1 -58 45 2.79 -.2|kausbor 18 28 -25 25 2.81 1|zetaher 16 41.3 31 36 2.81 .6|tausco 16 35.9 -28 13 2.82 -.2|algenib 0 13.2 15 11 2.83 -.2|vindemiatrix 13 2.2 10 58 2.83 .9|alcyone 3 47.5 24 6 2.87 -.1|deltacyg 19 45 45 8 2.87 0|denebalgedi 21 47 -16 8 2.87 .3|sigmasco 16 21.2 -25 36 2.88 -.1|corcaroli 12 56 38 19 2.89 -.1|pisco 15 58.9 -26 7 2.89 -.2|sadalsuud 21 31.6 -5 34 2.9 .8|algorab 12 29.9 -16 31 2.94 0|epsleo 9 45.85 23 46 2.98 .8|iotasco 17 47.6 -40 8 2.99 .5|zetatau 5 37.6 21 9 3 -.1|musco 16 51.9 -38 3 3 -.2|pherkad 15 20.7 71 50 3 .1|minkar 12 10.1 -22 37 3.02 1.3|albireo 19 30.7 27 58 3.05 1.1|piher 17 15 36 49 3.16 1.4|zetacyg 21 12.9 30 14 3.21 1|sulafat 18 59 32 41 3.25 0|megrez 12 15.42 57 2 3.31 .1|etasco 17 12.2 -43 14 3.32 .4|chertan 11 14.2 15 26 3.33 0|segin 1 54.4 63 40 3.35 -.1|meissa 5 35.1 9 56 3.39 -.2|adhafera 10 16.7 23 25 3.43 .3|etaleo 10 7.3 16 46 3.49 0|etaher 16 42.9 38 55 3.5 .9|sheliak 18 50.1 33 22 3.52 0|zetasco 16 54.6 -42 22 3.62 1.4|alshain 19 55.3 6 24 3.71 .9|yildun 17 32.2 86 35 4.35 0|epsumi 16 46 82 2 4.2 .9|zetaumi 15 44.1 77 48 4.3 0|etaumi 16 17.5 75 45 4.95 .4`
const toward=(ra,dec)=>[cos(dec)*cos(ra),cos(dec)*sin(ra),sin(dec)]
export const stars=list.split('|').map(row=>{
  const [id,h,m,d,s,mag,tone]=row.split(' '),ra=(+h+m/60)*15*rad,below=d[0]==='-'||+s<0,dec=(below?-1:1)*(abs(+d)+abs(+s)/60)*rad
  return {id,ra,dec,mag:+mag,tone:+tone,at:toward(ra,dec)}
})
export const star=Object.fromEntries(stars.map(s=>[s.id,s]))
// What they are called in Dhaka and in English, brightest first.
export const names={
  polaris:['ধ্রুবতারা','Polaris'],sirius:['লুব্ধক','Sirius'],canopus:['অগস্ত্য','Canopus'],arcturus:['স্বাতী','Arcturus'],vega:['অভিজিৎ','Vega'],capella:['ব্রহ্মহৃদয়','Capella'],
  rigel:['বাণরাজা','Rigel'],betelgeuse:['আর্দ্রা','Betelgeuse'],altair:['শ্রবণা','Altair'],aldebaran:['রোহিণী','Aldebaran'],antares:['জ্যেষ্ঠা','Antares'],spica:['চিত্রা','Spica'],regulus:['মঘা','Regulus']}
export const sages={dubhe:['ক্রতু','Dubhe'],merak:['পুলহ','Merak'],phecda:['পুলস্ত্য','Phecda'],megrez:['অত্রি','Megrez'],alioth:['অঙ্গিরা','Alioth'],mizar:['বশিষ্ঠ','Mizar'],alkaid:['মরীচি','Alkaid']}
export const figures={
  seven:'dubhe merak phecda megrez dubhe,megrez alioth mizar alkaid',
  hunter:'betelgeuse bellatrix mintaka rigel saiph alnitak betelgeuse meissa bellatrix,mintaka alnilam alnitak',
  chair:'caph schedar navi ruchbah segin',
  scorpion:'acrab dschubba pisco,dschubba sigmasco antares tausco larawag musco zetasco etasco sargas iotasco kappasco shaula lesath',
  lion:'regulus etaleo algieba adhafera epsleo,algieba zosma denebola chertan regulus',
  cross:'acrux gacrux,mimosa deltacru',
  swan:'deneb sadr albireo,deltacyg sadr gienahcyg',
  bear:'polaris yildun epsumi zetaumi kochab pherkad etaumi zetaumi'}
export const lines=Object.fromEntries(Object.entries(figures).map(([id,text])=>[id,text.split(',').flatMap(run=>{const l=run.split(' ').map(n=>star[n]);return l.slice(1).map((s,i)=>[l[i],s])})]))

// ----- where they stand -----
const day=ms=>ms/864e5-10957.5                              // days since noon of 1 January 2000 in Greenwich
// Local sidereal time as an angle. `ms` is universal time.
export const sidereal=ms=>((18.697374558+24.06570982441908*day(ms)+longitude/15)%24+24)%24*15*rad
const turn=(m,v)=>m.map(r=>r[0]*v[0]+r[1]*v[1]+r[2]*v[2]),times=(a,b)=>a.map(r=>[0,1,2].map(i=>r[0]*b[0][i]+r[1]*b[1][i]+r[2]*b[2][i]))
// The slow swing of the axis since 2000 (Lieske 1977, first terms).
export function swing(ms){
  const t=day(ms)/36525,s=rad/3600,z0=(2306.2181*t+.30188*t*t)*s,z=(2306.2181*t+1.09468*t*t)*s,o=(2004.3109*t-.42665*t*t)*s
  const about=a=>[[cos(a),-sin(a),0],[sin(a),cos(a),0],[0,0,1]]
  return times(about(z),times([[cos(o),0,-sin(o)],[0,1,0],[sin(o),0,cos(o)]],about(z0)))
}
// A matrix that takes a star's catalogue direction to the city's own: +x east,
// +y up, +z south. Rows of three.
export function skyMatrix(ms){
  const l=sidereal(ms),p=latitude*rad
  const here=[[-sin(l),cos(l),0],[cos(p)*cos(l),cos(p)*sin(l),sin(p)],[sin(p)*cos(l),sin(p)*sin(l),-cos(p)]]
  return times(here,swing(ms))
}
// Height above the horizon and compass bearing, both in degrees.
export function place(s,ms){
  const [x,y,z]=turn(skyMatrix(ms),s.at)
  return {alt:asin(max(-1,min(1,y)))/rad,az:(atan2(x,-z)/rad+360)%360}
}
// Universal time of a minute of the game's day.
export const moment=(ordinal,minute)=>ordinal*864e5+minute*6e4-offset
// Where the Sun went down and where it comes up, as compass bearings.
export function sunside(ordinal){
  const n=new Date(ordinal*864e5),day0=Date.UTC(n.getUTCFullYear(),0,0),d=23.44*rad*sin(2*PI*((ordinal*864e5-day0)/864e5-81)/365.25),east=acos(sin(d)/cos(latitude*rad))/rad
  return {rise:east,set:360-east}
}
const points=[['উত্তর','north'],['উত্তর-পূর্ব','north-east'],['পূর্ব','east'],['দক্ষিণ-পূর্ব','south-east'],['দক্ষিণ','south'],['দক্ষিণ-পশ্চিম','south-west'],['পশ্চিম','west'],['উত্তর-পশ্চিম','north-west']]
export const bearing=az=>points[round(az/45)%8]
const digits=n=>String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d])

// ----- the minute of the show -----
export const length=62,dusk=19*60+30,dawn=4*60+40+1440
// Which minute of the night the dome shows, `t` seconds after the lights went
// out: a pause at dusk, then the whole night, then a pause before dawn.
export function nightAt(t){
  const s=min(1,max(0,(t-17)/36)),k=s*s*(3-2*s)
  return dusk+(dawn-dusk)*k
}
// Light in the hall and on the screen at that second.
export const houseLight=t=>t<5?1-t/5:t>length-5?min(1,(t-length+5)/5):0
export const starLight=t=>min(1,max(0,(t-3.5)/4))*min(1,max(0,(length-4.5-t)/4))
const months=[['জানুয়ারি','January'],['ফেব্রুয়ারি','February'],['মার্চ','March'],['এপ্রিল','April'],['মে','May'],['জুন','June'],['জুলাই','July'],['আগস্ট','August'],['সেপ্টেম্বর','September'],['অক্টোবর','October'],['নভেম্বর','November'],['ডিসেম্বর','December']]
// What the presenter says, second by second, from what really is up there.
// `show` names stars and `draw` a figure that appears, `look` is where the
// arrow of light goes. The two programmes of the board share a night: `sky`
// asks what one can see tonight, `seven` how to find the north.
const lowest=(figure,ms)=>min(...lines[figure].flat().map(s=>place(s,ms).alt))
export function script(ordinal,id='sky'){
  const early=moment(ordinal,dusk),d=new Date(ordinal*864e5),n=d.getUTCDate(),[mb,me]=months[d.getUTCMonth()],at=t=>moment(ordinal,nightAt(t))
  const visible=(ms,floor)=>Object.keys(names).filter(id=>id!=='polaris').map(id=>({id,...place(star[id],ms),mag:star[id].mag})).filter(s=>s.alt>floor).sort((a,b)=>a.mag-b.mag)
  const up=visible(early,12),first=up[0],second=up.find(s=>s.id!==first?.id&&abs(((s.az-first.az+540)%360)-180)>40)||up[1],say=s=>[names[s.id],bearing(s.az)]
  const out=[{at:4.5,bn:`ঢাকার আকাশ, ${digits(n)} ${mb}, সন্ধ্যা সাড়ে সাতটা।`,en:`The sky over Dhaka, ${n} ${me}, half past seven.`}]
  const turning={bn:'এবার রাতটা এগিয়ে যাক। আকাশ ঘুরছে, আসলে ঘুরছি আমরা।',en:'Now let the night run on. The sky turns, though in truth we do.'}
  const sages7={bn:'এই সাতটি তারা সপ্তর্ষি। পুলহ থেকে ক্রতু, সেই রেখা ধরে এগোলেই ধ্রুবতারা।',en:'These seven are the Seven Sages. From Merak to Dubhe and straight on, there is the Pole Star.',draw:'seven',show:['dubhe','merak'],look:'dubhe'}
  const pole={bn:'ধ্রুবতারা প্রায় নড়ে না। ঢাকায় সে ২৩.৮ ডিগ্রি উঁচুতে, ঠিক ঢাকার অক্ষাংশের সমান।',en:'The Pole Star hardly moves. In Dhaka it stands 23.8 degrees high, the same as the city’s latitude.',show:['polaris'],look:'polaris'}
  const below={bn:'সপ্তর্ষি এখন দিগন্তের নিচে। এদিকে ক্যাসিওপিয়া, পাঁচ তারার আঁকাবাঁকা রেখা।',en:'The Seven Sages are below the horizon now. Here is Cassiopeia, a zigzag of five stars.',draw:'chair',look:'navi'}
  if(id==='seven'){
    // The Seven Sages are up at some time of almost every night. While they
    // are not, Cassiopeia across the Pole Star from them shows the north.
    let when=0;for(let t=26;t<=48&&!when;t+=1)if(lowest('seven',at(t))>4)when=t
    const evening=!when&&lowest('seven',early)>4
    out.push(evening?{at:9.5,...sages7}:{at:9.5,bn:'উত্তরে তাকান। এটি ধ্রুবতারা। খুব উজ্জ্বল নয়, তবু পথ দেখায়।',en:'Look north. This is the Pole Star. It is not very bright, yet it shows the way.',show:['polaris'],look:'polaris'},{at:17,...turning})
    if(!when||when>32)out.push({at:25,...below})
    if(when){
      out.push({at:when,...sages7})
      if(when<41&&lowest('seven',at(when+8))>0)out.push({at:when+8,bn:'ক্রতু, পুলহ, পুলস্ত্য, অত্রি, অঙ্গিরা, বশিষ্ঠ, মরীচি। সাত ঋষির নামে সাত তারা।',en:'Seven stars named after seven sages: Kratu, Pulaha, Pulastya, Atri, Angira, Vashishtha, Marichi.',draw:'seven',show:Object.keys(sages),look:'alioth'})
      if(when<32)out.push({at:when+17,bn:'বাইরে দুই পাশে সাতটি করে স্তম্ভ, এই সাত তারার জন্যই।',en:'The seven columns on either side of this house stand for these seven stars.',...(lowest('seven',at(when+17))>0?{draw:'seven'}:{}),show:['polaris'],look:'polaris'})
    }else out.push({at:36,...pole})
  }else{
    if(first){
      const [[nb,ne],[pb,pe]]=say(first),two=second&&say(second)
      out.push({at:9.5,bn:`${pb} আকাশে ${nb}, এখনকার উজ্জ্বলতম তারা।`+(two?` ${two[1][0]}ে ${two[0][0]}।`:''),en:`${ne} in the ${pe} is the brightest star now.`+(two?` ${two[0][1]} is in the ${two[1][1]}.`:''),show:up.slice(0,6).map(s=>s.id),look:first.id})
    }
    out.push({at:17,...turning})
    if(lowest('seven',at(26))>4)out.push({at:26,...sages7})
    else out.push({at:26,...below})
    out.push({at:36,...pole})
    const late=visible(at(48),14).filter(s=>!up.slice(0,2).some(u=>u.id===s.id))
    if(late[0]){const [[nb,ne],[pb,pe]]=say(late[0]);out.push({at:46,bn:`ভোরের আগে ${pb} আকাশে ${nb}।`,en:`Before dawn, ${ne} in the ${pe}.`,show:late.slice(0,5).map(s=>s.id),look:late[0].id})}
  }
  out.push({at:55,bn:'ভোর হয়ে এল। আলো জ্বললে ধীরে উঠুন।',en:'It is almost dawn. Get up slowly when the lights come on.'})
  return out
}

// A sentence of the presenter: the stars in it and where they stand, or what
// it is about. The recordings in public/audio/bijoy/ have these names.
export function skyId(en){
  const stars=[...en.matchAll(/([A-Z][a-z]+)(?: is)? in the ([a-z-]+)/g)].map(m=>m[1]+'-'+m[2]),topic=[['sages','Seven Sages. From'],['below','below the horizon'],['pole','hardly moves'],['north','Look north'],['seven','Kratu'],['columns','columns'],['turning','night run on'],['end','almost dawn']].find(([,t])=>en.includes(t))
  if(!topic&&!stars.length)throw Error('No name for: '+en)
  return 'novo-sky-'+(topic?.[0]||(en.startsWith('Before dawn')?'dawn-':'')+stars.join('-').toLowerCase())
}

// ----- the faint ones -----
const galaxy=[[-.0548755604,-.8734370902,-.4838350155],[.4941094279,-.44482963,.7469822445],[-.867666149,-.1980763734,.4559837762]]
export function dust(count,seed=1212){
  let s=seed
  const r=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296),out=[]
  while(out.length<count){
    const l=r()*2*PI,milky=out.length%5>1,b=milky?(r()+r()+r()-1.5)*.34:asin(r()*2-1),v=[cos(b)*cos(l),cos(b)*sin(l),sin(b)]
    // From the plane of the Milky Way back to right ascension and declination.
    out.push({at:[0,1,2].map(i=>galaxy[0][i]*v[0]+galaxy[1][i]*v[1]+galaxy[2][i]*v[2]),mag:milky?4.6+1.5*r():3.6+2*Math.sqrt(r()),tone:-.2+1.3*r()*r()})
  }
  return out
}
