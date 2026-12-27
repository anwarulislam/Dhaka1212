// Every lettered surface of one station in one picture, so that a whole
// station needs a single texture and a single draw for its signs. The names
// come from metro-stations.js, the fares from the published table.
import {stops,bangla} from './metro-stations.js'
import {ticketFare} from './metro-fares.js'

// [x, y, width, height] on a sheet of 2048 by 2048.
export const tile={
  name:[0,0,2048,290],gate:[0,290,1200,236],plate:[1200,290,848,236],
  south:[0,526,1024,180],north:[1024,526,1024,180],map:[0,706,2048,260],
  tower:[0,966,300,820],fares:[300,966,640,820],
  tickets:[940,966,560,130],lift:[1500,966,548,130],exitA:[940,1096,560,170],exitB:[1500,1096,548,170],
  machine:[940,1266,300,420],info:[1240,1266,420,420],mind:[1660,1266,388,420],
  way:[940,1686,1108,100],hours:[0,1786,2048,120],plain:[0,1920,64,64],line6:[80,1906,700,142],change:[780,1906,1268,142]
}
const bn='"Noto Sans Bengali",sans-serif',en='"Barlow Condensed","DM Sans Variable",sans-serif'
const green='#0d5d46',deep='#083c30',cream='#f6f3e4',gold='#f0b83c',ink='#14262a',white='#fbfbf5'
export const sideName=q=>q===0?['উত্তর','North']:q===1?['পূর্ব','East']:q===2?['দক্ষিণ','South']:['পশ্চিম','West']

// A front view of a train. The operator's own mark is not used.
function train(c,x,y,s,body=white,face=green){
  c.save();c.translate(x,y);c.scale(s,s)
  c.fillStyle=body;c.beginPath();c.roundRect(-34,-46,68,80,[26,26,12,12]);c.fill()
  c.fillStyle=face;c.beginPath();c.roundRect(-25,-33,50,30,[14,14,4,4]);c.fill()
  for(const k of [-1,1]){c.beginPath();c.arc(k*19,13,6,0,Math.PI*2);c.fill()}
  c.strokeStyle=body;c.lineWidth=6;c.lineCap='round'
  for(const k of [-1,1]){c.beginPath();c.moveTo(k*16,38);c.lineTo(k*31,54);c.stroke()}
  c.restore()
}
function arrow(c,x,y,s,turn,color){
  c.save();c.translate(x,y);c.rotate(turn);c.scale(s,s)
  c.strokeStyle=color;c.lineWidth=9;c.lineCap=c.lineJoin='round'
  c.beginPath();c.moveTo(0,26);c.lineTo(0,-26);c.moveTo(-20,-6);c.lineTo(0,-27);c.lineTo(20,-6);c.stroke()
  c.restore()
}
// A generator, because Bangla in several sizes takes a few milliseconds.
// `change` are the two lines about buses, see metro-transfers.js.
export function* paintSigns(station,sides,scale=.75,change=null){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=2048*scale
  const c=canvas.getContext('2d')
  c.scale(scale,scale)
  const box=(t,fill)=>{const [x,y,w,h]=tile[t];c.fillStyle=fill;c.fillRect(x,y,w,h);return [x,y,w,h]}
  const text=(s,x,y,size,color,font=bn,align='left',weight=800,max)=>{
    c.font=weight+' '+size+'px '+font;c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y,max)
    return Math.min(max??Infinity,c.measureText(s).width)
  }
  box('plain',white)
  {
    const [x,y,w,h]=box('name',white)
    c.fillStyle=green;c.fillRect(x,y,290,h);c.fillStyle=gold;c.fillRect(x+290,y,14,h)
    train(c,x+145,y+138,2.1)
    const n=text(station.bn,x+360,y+150,176,green,bn,'left',800,960)
    text(station.name,x+360+n+60,y+158,136,ink,en,'left',700,w-n-460)
  }
  yield
  {
    const [x,y,w,h]=box('gate',green)
    c.fillStyle=gold;c.fillRect(x,y+h-14,w,14)
    train(c,x+112,y+108,1.5,white,green)
    text(station.bn,x+222,y+82,104,white,bn,'left',800,w-250)
    text(station.name+'  ·  Metro Rail',x+224,y+176,62,'#ffe7ac',en,'left',700,w-250)
  }
  {
    const [x,y,w,h]=box('plate',deep)
    c.fillStyle=gold;c.fillRect(x,y,w,10);c.fillRect(x,y+h-10,w,10)
    text(station.bn,x+w/2,y+90,98,white,bn,'center',800,w-50)
    text(station.name,x+w/2,y+180,58,'#ffe7ac',en,'center',700,w-60)
  }
  for(const [t,end,n] of [['south',stops.at(-1),1],['north',stops[0],2]]){
    const [x,y,w,h]=box(t,n===1?green:'#7d2a20')
    c.fillStyle=white;c.beginPath();c.arc(x+92,y+h/2,62,0,Math.PI*2);c.fill()
    text(bangla(n),x+92,y+h/2+6,92,n===1?green:'#7d2a20',bn,'center')
    const last=station.id===end.id
    text(last?'শেষ স্টেশন':end.bn+'গামী ট্রেন',x+184,y+66,70,white,bn,'left',800,w-300)
    text(last?'Platform '+n+'  ·  Arrivals':'Platform '+n+'  ·  to '+end.name,x+186,y+138,46,'#ffe7ac',en,'left',700,w-300)
    arrow(c,x+w-66,y+h/2,1.5,0,white)
  }
  yield
  {
    const [x,y,w]=box('map',cream),step=(w-150)/15
    c.fillStyle=green;c.fillRect(x+75,y+118,w-150,14)
    for(const s of stops){
      const u=x+75+s.index*step,here=s.id===station.id
      c.fillStyle=here?'#c03a22':green;c.beginPath();c.arc(u,y+125,here?25:15,0,Math.PI*2);c.fill()
      c.fillStyle=cream;c.beginPath();c.arc(u,y+125,here?11:7,0,Math.PI*2);c.fill()
      const up=s.index%2===0
      text(s.bn,u,y+(up?74:178),here?33:27,here?'#a12c18':ink,bn,'center',800,2*step-14)
      text(s.name.replace('Bangladesh ',''),u,y+(up?36:217),here?29:24,here?'#a12c18':'#3e5553',en,'center',700,2*step-14)
    }
  }
  yield
  {
    const [x,y,w]=box('tower',green)
    train(c,x+w/2,y+140,2.2)
    c.fillStyle=gold;c.fillRect(x,y+282,w,12)
    text('মেট্রোরেল',x+w/2,y+366,62,white,bn,'center',800,w-20)
    text('MRT 6',x+w/2,y+452,78,'#ffe7ac',en,'center',700)
    text('লিফট',x+w/2,y+610,64,white,bn,'center')
    text('Lift',x+w/2,y+684,54,'#ffe7ac',en,'center',700)
    arrow(c,x+w/2,y+762,1.1,0,white)
  }
  {
    const [x,y,w]=box('fares',white)
    c.fillStyle=green;c.fillRect(x,y,w,96)
    text('ভাড়ার তালিকা',x+26,y+50,48,white);text('Single fares',x+w-26,y+52,42,'#ffe7ac',en,'right',700)
    stops.forEach((s,i)=>{
      const v=y+121+i*43,here=s.id===station.id
      if(i%2){c.fillStyle='#e9ece2';c.fillRect(x,v-21,w,43)}
      text(s.bn,x+26,v,28,here?'#a12c18':ink,bn,'left',700,290);text(s.name,x+320,v,29,here?'#a12c18':'#44595a',en,'left',700,215)
      text(here?'—':'৳'+bangla(ticketFare(station.id,s.id)),x+w-26,v,31,here?'#a12c18':green,bn,'right')
    })
  }
  yield
  const small=(t,fill,a,b,turn)=>{
    const [x,y,w,h]=box(t,fill)
    if(turn!=null)arrow(c,x+58,y+h/2,1.15,turn,white)
    const u=x+(turn==null?30:116)
    text(a,u,y+h*.36,h*.4,white,bn,'left',800,w-(u-x)-20);text(b,u,y+h*.76,h*.28,'#ffe7ac',en,'left',700,w-(u-x)-20)
  }
  small('tickets',green,'টিকিট','Tickets')
  small('lift','#27506b','লিফট','Lift',0)
  for(const [t,i] of [['exitA',0],['exitB',1]]){
    const [b,e]=sideName(sides[i]??0)
    small(t,'#2b3a3d','বের হওয়ার পথ '+['ক','খ'][i]+'  ·  '+b+' পাশ','Exit '+['A','B'][i]+'  ·  '+e+' side',i?Math.PI/2:-Math.PI/2)
  }
  {
    const [x,y,w]=box('machine','#10282e')
    c.fillStyle='#d9f0e6';c.fillRect(x+22,y+24,w-44,250)
    c.fillStyle=green;c.fillRect(x+22,y+24,w-44,52);text('টিকিট কিনুন',x+w/2,y+52,31,white,bn,'center')
    for(let i=0;i<8;i++){c.fillStyle=i===3?gold:'#a9cfc0';c.fillRect(x+36+(i%2)*116,y+88+Math.floor(i/2)*45,110,38)}
    c.fillStyle='#50676b';c.fillRect(x+40,y+300,w-80,16);c.fillRect(x+40,y+340,110,46);c.fillStyle='#1d7f5f';c.fillRect(x+178,y+340,82,46)
  }
  {
    const [x,y,w]=box('info',cream)
    c.fillStyle='#27506b';c.fillRect(x,y,w,84);text('যাত্রী তথ্য',x+24,y+44,44,white);
    ;[['একক যাত্রার টিকিট','Single ticket, today only'],['বের হওয়ার গেটে টিকিট জমা দিন','Return the ticket at the exit'],['ট্রেনে কিছু খাবেন না','No eating on the train'],
      ['বয়স্কদের বসতে দিন','Give older people your seat']].forEach(([a,b],i)=>{
      text('•',x+20,y+128+i*76,34,green);text(a,x+48,y+122+i*76,27,ink,bn,'left',700,w-60);text(b,x+48,y+154+i*76,25,'#53696a',en,'left',600,w-60)
    })
  }
  {
    const [x,y,w]=box('mind',gold)
    text('হলুদ দাগের',x+w/2,y+110,52,ink,bn,'center',800,w-30);text('পেছনে দাঁড়ান',x+w/2,y+178,52,ink,bn,'center',800,w-30)
    text('Stand behind',x+w/2,y+278,50,ink,en,'center',700);text('the yellow line',x+w/2,y+336,50,ink,en,'center',700)
  }
  {
    const [x,y,w,h]=box('way',green)
    text('আগে নামতে দিন, পরে উঠুন',x+26,y+h/2+2,46,white,bn,'left',800,w*.55);text('Let people off first',x+w-26,y+h/2+2,46,'#ffe7ac',en,'right',700)
  }
  {
    const [x,y,w,h]=box('hours','#10282e')
    text('প্রথম ট্রেন: উত্তরা উত্তর ৬:৩০, মতিঝিল ৭:১৫  ·  শুক্রবার বিকেল ৩টা থেকে',x+30,y+h*.31,42,white,bn,'left',700,w-60)
    text('First trains: Uttara North 06:30, Motijheel 07:15  ·  Fridays from 15:00',x+30,y+h*.75,42,'#ffe7ac',en,'left',700,w-60)
  }
  {
    const [x,y,w,h]=box('line6',white)
    text('মেট্রোরেল',x+26,y+h/2+4,70,green);text('MRT Line 6',x+w-20,y+h/2+4,72,ink,en,'right',700)
  }
  {
    const [x,y,w,h]=box('change','#27506b')
    if(change){text(change[0],x+28,y+48,54,white,bn,'left',800,w-56);text(change[1],x+28,y+106,46,'#ffe7ac',en,'left',700,w-56)}
  }
  return canvas
}
