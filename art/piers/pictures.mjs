// Wall pictures for the piers, each 512 x 408. All drawn for this game.
// Words on the student pictures are short slogans that newspapers report from
// Dhaka's walls and pillars, see docs/living-dhaka-sources.md. The pictures
// themselves are inventions: no photograph was traced and no artist copied.
import {ink,red,green,yellow,blue,cream,orange,pink,teal,white,brown,sky,random,at,fill,line,dot,oval,rect,poly,words,coat,runs,splash,painted,n} from './kit.mjs'
export const W=512,H=408

const fist=(x,y,s,skin,edge,sleeve)=>at(x,y,
  fill('M-17 120L-14 12L16 12L21 120Z',skin)+(sleeve?fill('M-22 124L-19 66L20 66L27 124Z',sleeve):'')+
  fill('M-25 14C-33-8-32-34-24-44C-12-52 14-54 24-46C33-36 32-6 25 14Z',skin)+
  line('M-11-44L-10-20M2-47L2-20M14-46L14-20',edge,4)+
  fill('M-28-8C-14-20 8-20 19-14C25-7 19 2 10 2L-20 8Z',skin)+line('M-28-8C-14-20 8-20 19-14C25-7 19 2 10 2L-16 7',edge,4)+
  line('M-14 12C-33 0-32-34-24-44C-12-52 14-54 24-46C33-36 32-6 16 12',edge,4.5)+line('M-14 12L-16 66M16 12L18 66',edge,4.5),0,s)
const bird=(x,y,s,color,turn=0,edge)=>at(x,y,
  fill('M-40 6L-26 0C-18-8-8-8 2-2C14-30 44-50 86-52C70-36 56-20 44 0C64 0 82 8 100 24C72 20 52 24 34 24C22 34 2 34-14 24C-24 20-30 14-40 6Z',color)+
  (edge?line('M2-2C10 8 26 10 44 0M34 24C50 20 62 16 72 13M20-24C32-20 40-14 48-8',edge,3):'')+dot(-24,6,2.6,edge||ink),turn,s)
const bottle=(x,y,s,turn=0)=>at(x,y,
  rect(-7,-58,14,10,blue)+fill('M-6-48L6-48L8-38C18-32 18-26 18-18L18 46C18 54 12 56 0 56C-12 56-18 54-18 46L-18-18C-18-26-18-32-8-38Z','#e6f5f8')+
  rect(-18,-6,36,26,teal)+line('M-12-22L-12 48',white,4)+line('M-6-48L6-48L8-38C18-32 18-26 18-18L18 46C18 54 12 56 0 56C-12 56-18 54-18 46L-18-18C-18-26-18-32-8-38Z',ink,3.5),turn,s)
const flower=(x,y,r,color,heart,count=8)=>Array.from({length:count},(_,i)=>oval(x+Math.cos(i/count*6.283)*r*.62,y+Math.sin(i/count*6.283)*r*.62,r*.42,r*.2,color,n(i/count*360))).join('')+dot(x,y,r*.32,heart)
const lotus=(x,y,s,color)=>at(x,y,[-64,-38,-14,14,38,64].map(a=>'<g transform="rotate('+a+')">'+fill('M0 0C-14-18-12-42 0-60C12-42 14-18 0 0Z',color)+line('M0-8L0-46',white,2.5)+'</g>').join('')+fill('M-34 2C-16 12 16 12 34 2C18-6-18-6-34 2Z',green),0,s)
// A folk border of dots and leaves along the top and the bottom.
const border=(y,color,mark,step=32)=>rect(10,y,W-20,22,color)+Array.from({length:Math.floor((W-30)/step)},(_,i)=>i%2?dot(28+i*step,y+11,5.5,mark):fill('M'+(16+i*step)+' '+(y+11)+'q12-13 24 0q-12 13-24 0Z',mark)).join('')

// One walker seen from the front, as flat as a poster.
const student=(x,y,h,{top=green,legs=ink,skin='#8d5a38',hair=ink,girl=false,arms=0}={})=>at(x,y,
  (girl?fill('M-20-62L20-62L30-14L-30-14Z',top)+rect(-13,-16,10,18,legs)+rect(3,-16,10,18,legs):fill('M-18-60L18-60L17-28L-17-28Z',top)+rect(-15,-30,13,32,legs)+rect(2,-30,13,32,legs))+
  line('M-18-54Q-30-46-36-'+(arms?70:36),skin,8)+line('M18-54Q30-46 36-'+(arms?70:36),skin,8)+line('M-17-55L-25-48M17-55L25-48',top,11)+
  rect(-5,-70,10,12,skin)+dot(0,-80,13,skin)+(girl?fill('M-14-78C-16-98 16-98 14-78C16-66 18-58 20-54L10-60C12-76 8-84 0-86C-8-84-12-76-10-60L-20-54C-18-58-16-66-14-78Z',hair):fill('M-13-80C-15-98 15-98 13-80C8-88-4-88-13-80Z',hair)),0,h/96)

export const pictures={
  // "36 July": the calendar that did not turn to August. Written on TSC's own
  // front wall (bdnews24, 20 July 2025).
  july36:()=>{
    const small=(t,x,y,k)=>words(t,x,y,42,'#8b8574',{weight:700,turn:k})+line('M'+(x-24)+' '+(y-30)+'L'+(x+24)+' '+(y+2),red,6)
    const r=random(4)
    const arms=Array.from({length:15},(_,i)=>{const x=24+i*33,l=52+r()*46,k=(r()-.5)*24;return line('M'+n(x)+' 412L'+n(x+k)+' '+n(408-l),ink,13)+dot(x+k,404-l,11,ink)}).join('')
    return painted(W,H,coat(8,10,496,390,cream,3)+
      small('৩১',62,96,-6)+small('৩২',88,164,4)+small('৩৩',58,232,-4)+small('৩৪',452,108,5)+small('৩৫',430,186,-5)+
      at(256,176,rect(-108,-134,216,276,'#d5c8a6')+rect(-114,-140,216,276,white)+rect(-114,-140,216,62,red)+
        [-84,-42,0,42,72].map(x=>line('M'+(x-6)+'-152L'+(x-6)+'-126',ink,7)).join('')+words('জুলাই',-6,-94,44,white,{weight:800})+
        words('৩৬',-6,82,176,red,{weight:900,shade:ink,shift:.035}),-2)+arms,{seed:5,wear:.32})
  },
  // "One demand": pillar 520 carried it (Desh Rupantor, 27 January 2025).
  demand:()=>painted(W,H,coat(8,8,496,392,'#b8261b',9)+fill('M8 300C120 262 380 262 504 306L504 400L8 400Z','#8b170f')+
    fist(120,276,1.35,'#a8693f',ink,cream)+fist(394,282,1.28,'#8a5230',ink,yellow)+fist(257,262,1.7,'#9b603a',ink,green)+
    words('এক দফা',256,128,118,white,{weight:900,shade:ink,shift:.05,turn:-3})+line('M96 158C190 146 320 142 424 134',yellow,9),{seed:14,wear:.42}),
  // Water for the marchers, a line that stands on many walls and pillars
  // (bdnews24, 20 July 2025; Desh Rupantor, 27 January 2025).
  water:()=>{
    const drop=(x,y,s)=>fill('M'+x+' '+(y-14*s)+'C'+(x+11*s)+' '+(y+2*s)+' '+(x+9*s)+' '+(y+13*s)+' '+x+' '+(y+13*s)+'C'+(x-9*s)+' '+(y+13*s)+' '+(x-11*s)+' '+(y+2*s)+' '+x+' '+(y-14*s)+'Z','#eaf6f8')
    const hand=(x,y,flip,skin,sleeve)=>at(x,y,'<g transform="scale('+flip+' 1)">'+fill('M-150 40L-150-14L-34-18C-20-34 6-32 20-22L52-12C60-8 58 0 50 0L58 6C64 12 58 20 50 18L46 26C44 34 34 34 26 30L-18 36Z',skin)+line('M20-22L52-12C60-8 58 0 50 0L16-4M50 0L58 6C64 12 58 20 50 18L18 12M46 26C44 34 34 34 26 30L10 24',ink,4)+fill('M-154 48L-154-24L-86-22L-84 42Z',sleeve)+'</g>')
    return painted(W,H,coat(8,8,496,392,'#4fa3c0',21)+fill('M8 262C90 236 150 286 250 260C350 236 420 288 504 252L504 400L8 400Z','#2f7fa3')+
      fill('M8 316C110 292 190 334 280 310C370 290 430 330 504 306L504 400L8 400Z','#205f82')+
      drop(76,92,1.5)+drop(450,96,1.3)+drop(420,196,1)+drop(98,196,1.1)+drop(40,150,.8)+drop(480,150,.9)+
      bottle(214,212,1.35,-9)+bottle(300,208,1.35,8)+bottle(257,196,1.5,0)+hand(196,268,1,'#8f5a37',cream)+hand(318,276,-1,'#a96f48',red)+
      words('পানি লাগবে পানি?',256,88,62,white,{weight:900,edge:'#123c57',edgeWidth:.2,turn:-2}),{seed:31,wear:.3})
  },
  // Birds and an open cage (a flying bird is named by bdnews24, 20 July 2025).
  bird:()=>{
    const bars=[-54,-27,0,27,54].map(x=>line('M'+x+' 78C'+x+' 10 '+x*.8+'-40 0-74',ink,5)).join('')
    return painted(W,H,coat(8,8,496,392,'#ec9a2f',33)+dot(330,214,118,'#f6cf57')+dot(330,214,82,'#fbe59a')+
      Array.from({length:14},(_,i)=>{const a=-Math.PI*i/13;return line('M'+n(330+Math.cos(a)*132)+' '+n(214+Math.sin(a)*132)+'L'+n(330+Math.cos(a)*(i%2?166:182))+' '+n(214+Math.sin(a)*(i%2?166:182)),'#c8541c',9)}).join('')+
      fill('M8 322C120 292 300 330 504 296L504 400L8 400Z',green)+at(112,250,bars+line('M-58 78L58 78M-52 26L52 26',ink,7)+dot(0,-82,7,ink)+fill('M26 74L72 88L74 18L28 24Z','none')+line('M27 76L70 92L70 20L27 26',ink,5))+
      bird(236,206,.86,white,-22,'#a1977f')+bird(318,142,1.02,white,-14,'#a1977f')+bird(400,86,.8,white,-26,'#a1977f')+bird(196,104,.62,white,-34,'#a1977f')+bird(292,58,.5,white,-20,'#a1977f'),{seed:44,wear:.3})
  },
  // The broken bolt. The song itself is only named, no line of it is painted.
  chain:()=>{
    const link=(x,y,turn,c=yellow,open)=>at(x,y,open?line('M-34-16C-46-16-52-8-52 0C-52 10-46 17-34 17L-6 17M34-16C46-16 52-8 52 0C52 10 46 17 34 17M-34-16L-14-16',c,15)+line('M-34-16C-46-16-52-8-52 0C-52 10-46 17-34 17L-6 17M34-16C46-16 52-8 52 0C52 10 46 17 34 17M-34-16L-14-16','#fff0b8',3.5):
      line('M-30-17L30-17C54-17 54 17 30 17L-30 17C-54 17-54-17-30-17Z',c,15)+line('M-28-19L28-19',"#fff0b8",3.5),turn)
    const r=random(8),chips=Array.from({length:17},()=>{const a=r()*6.283,q=60+r()*92,s=4+r()*9;return at(260+Math.cos(a)*q,186+Math.sin(a)*q*.8,poly([[-s,-s*.6],[s*.8,-s],[s,s*.7],[-s*.5,s]],r()>.5?yellow:red),r()*360)}).join('')
    return painted(W,H,coat(8,8,496,392,'#1f2b33',51)+fill('M260 186L196 60L226 118L178 96L218 150L120 150L206 176L132 214L220 204L188 282L246 222L268 316L282 222L352 286L306 204L402 214L318 176L412 132L304 154L346 74L282 136Z','#d8421f')+
      link(40,120,22)+link(118,150,14)+link(476,104,-24)+link(402,142,-16)+at(256,184,link(0,0,0,yellow,true),-8)+chips+
      at(256,322,fill('M-52-8L-52 54C-52 64 52 64 52 54L52-8Z',cream)+line('M-34-10L-34-40C-34-74 30-80 34-48',cream,14)+dot(0,20,10,ink)+rect(-4,22,8,24,ink))+
      line('M92 376C180 366 330 366 420 376',yellow,7),{seed:57,wear:.3})
  },
  // "I, you, we" (a flyover pillar, Desh Rupantor, 27 January 2025).
  together:()=>{
    const row=[[58,green,0,96],[118,pink,1,100],[178,yellow,0,104],[238,blue,1,98],[298,orange,0,106],[358,teal,1,99],[418,cream,0,103],[470,red,1,97]]
    return painted(W,H,coat(8,8,496,392,'#f0bd3c',61)+coat(8,300,496,100,'#134f3b',63,{ragged:14})+
      row.map(([x,c,girl,h],i)=>student(x,344,h*1.42,{top:c,girl:!!girl,skin:['#8d5a38','#a87049','#7a4c2f'][i%3],legs:girl?white:'#26313a'})).join('')+
      words('আমি তুমি আমরা',256,98,66,'#8f1d14',{weight:900,edge:white,edgeWidth:.15})+line('M66 126L446 120',green,6),{seed:66,wear:.3})
  },
  // Three from the workshop of Charukala: owl, tiger and a painted face, as on
  // the masks of the Boishakh procession. Own drawings in that manner.
  owl:()=>{
    const eye=x=>dot(x,150,58,white)+dot(x,150,46,yellow)+dot(x,150,32,red)+dot(x,150,18,ink)+dot(x-6,143,5,white)
    const feathers=[0,1,2,3].map(j=>Array.from({length:7-j},(_,i)=>{const x=256+(i-(6-j)/2)*40,y=246+j*34;return fill('M'+(x-20)+' '+y+'C'+(x-20)+' '+(y+34)+' '+(x+20)+' '+(y+34)+' '+(x+20)+' '+y+'Z',[red,yellow,white,green][(i+j)%4])+line('M'+(x-20)+' '+y+'C'+(x-20)+' '+(y+34)+' '+(x+20)+' '+(y+34)+' '+(x+20)+' '+y,ink,3.5)}).join('')).join('')
    const wing=s=>at(256+s*166,250,fill('M0-90C40-60 44 40 '+(-s*22)+' 116C'+(-s*50)+' 60-50-40 0-90Z',teal)+[-40,-8,24,56].map((y,i)=>line('M-24 '+y+'Q4 '+(y+18)+' 24 '+(y-4),i%2?yellow:white,6)).join('')+line('M0-90C40-60 44 40 '+(-s*22)+' 116',ink,5))
    return painted(W,H,coat(8,8,496,392,'#a4211b',71)+border(10,yellow,ink)+border(376,yellow,ink)+wing(-1)+wing(1)+
      fill('M256 66C330 40 372 58 392 40C392 90 388 116 384 150C404 260 360 366 256 368C152 366 108 260 128 150C124 116 120 90 120 40C140 58 182 40 256 66Z',orange)+
      line('M256 66C330 40 372 58 392 40C392 90 388 116 384 150C404 260 360 366 256 368C152 366 108 260 128 150C124 116 120 90 120 40C140 58 182 40 256 66Z',ink,6)+feathers+
      eye(196)+eye(316)+fill('M256 152L276 190L256 222L236 190Z',yellow)+line('M256 152L276 190L256 222L236 190Z',ink,4)+
      [-1,1].map(s=>line('M'+(256+s*16)+' 100Q'+(256+s*66)+' 66 '+(256+s*122)+' 92',ink,8)).join('')+dot(256,96,9,white)+dot(256,96,4,red),{seed:75,wear:.26})
  },
  tiger:()=>{
    const stripes=[[150,150,-14],[188,142,-6],[228,140,2],[268,142,6],[306,150,12]].map(([x,y,t])=>at(x,y,fill('M-9-6C-2 30-4 66 6 96C12 62 14 26 9-8Z',ink),t)).join('')
    return painted(W,H,coat(8,8,496,392,'#14655a',81)+border(10,red,cream)+border(376,red,cream)+
      line('M118 190C40 180 34 96 78 70C104 56 112 88 92 96',orange,24)+line('M58 156L84 142M50 118L76 118M66 82L86 96',ink,8)+
      fill('M110 160C160 110 300 112 360 150L366 262C300 290 180 288 118 262Z',orange)+line('M110 160C160 110 300 112 360 150M366 262C300 290 180 288 118 262L110 160',ink,6)+
      [128,176,296,336].map((x,i)=>fill('M'+x+' 246L'+(x-6)+' 346L'+(x+36)+' 346L'+(x+34)+' 246Z',i%2?orange:'#c8581a')+line('M'+x+' 246L'+(x-6)+' 346L'+(x+36)+' 346L'+(x+34)+' 246',ink,5)+line('M'+(x+4)+' 330L'+(x+4)+' 344M'+(x+16)+' 330L'+(x+16)+' 344',ink,4)).join('')+stripes+
      dot(396,176,74,orange)+line('M396 102A74 74 0 1 0 397 102',ink,6)+dot(340,112,18,orange)+dot(452,112,18,orange)+dot(340,112,9,pink)+dot(452,112,9,pink)+
      line('M396 108L396 138M372 112L378 138M420 112L414 138M330 176L352 178M462 176L440 178M334 200L354 194M458 200L438 194',ink,7)+
      [368,424].map(x=>oval(x,166,17,13,white)+dot(x,167,8,ink)).join('')+fill('M384 192L408 192L396 206Z',ink)+line('M396 206L396 218C388 232 366 230 362 218M396 218C404 232 426 230 430 218',ink,5)+
      line('M350 208L306 200M352 218L308 222M442 208L486 200M440 218L484 222',white,3.5)+flower(74,316,30,yellow,red)+flower(442,322,34,pink,yellow),{seed:85,wear:.24})
  },
  // Rickshaw painting: peacocks, lotus and a sunset, bordered like a seat back.
  rickshaw:()=>{
    const peacock=(x,flip)=>at(x,196,'<g transform="scale('+flip+' 1)">'+
      Array.from({length:9},(_,i)=>{const a=-168+i*15;return '<g transform="rotate('+a+')">'+oval(78,0,58,13,i%2?green:'#1a7d64')+oval(122,0,16,12,yellow)+oval(122,0,10,8,blue)+dot(122,0,4,red)+'</g>'}).join('')+
      fill('M-20 58C-30 26-16 0 6-8C2-40 12-66 34-70C54-72 58-54 46-48C36-40 40-14 40 4C46 34 26 62 2 66Z',blue)+dot(38,-58,4,white)+fill('M52-60L72-56L52-50Z',yellow)+line('M30-72L24-92M36-73L36-95M42-71L49-91',blue,4)+dot(24,-94,4,yellow)+dot(36,-97,4,yellow)+dot(50,-93,4,yellow)+
      [0,1,2].map(i=>line('M'+(-8+i*3)+' '+(8+i*15)+'q14 10 30 0',sky,4)).join('')+line('M0 64L-6 98M14 62L18 98',orange,6)+'</g>')
    return painted(W,H,coat(8,8,496,392,'#7c1f5a',91)+rect(34,34,444,340,'#f2843a')+rect(34,150,444,90,'#f7b54a')+rect(34,232,444,142,'#1d7fa0')+dot(256,206,62,'#ffe48c')+rect(34,232,444,142,'#1d7fa0')+
      line('M190 250L322 250M206 266L306 266M222 282L290 282','#ffe48c',5)+peacock(152,1)+peacock(360,-1)+lotus(112,350,1.05,pink)+lotus(256,356,1.3,'#f3a4bd')+lotus(400,350,1.05,pink)+
      Array.from({length:15},(_,i)=>dot(30+i*32.2,21,8,i%2?yellow:white)+dot(30+i*32.2,387,8,i%2?white:yellow)).join('')+Array.from({length:11},(_,i)=>dot(21,52+i*30.4,7,i%2?yellow:white)+dot(491,52+i*30.4,7,i%2?white:yellow)).join('')+
      line('M34 34L478 34L478 374L34 374Z',yellow,5),{seed:97,wear:.2,wobble:5})
  },
  // An open book that grows letters. For the library side of the road.
  letters:()=>{
    const r=random(17),list='অআইউএওকখগচজটতদনপবমরলশসহ'.split(''),leaves=list.map((c,i)=>{
      const a=-Math.PI*(.06+.88*((i*7)%list.length)/(list.length-1)),q=66+(i%4)*32
      const x=256+Math.cos(a)*q*1.35,y=198+Math.sin(a)*q
      return oval(x,y-9,25,20,[green,teal,yellow,red,orange][i%5],n((r()-.5)*70))+words(c,x,y+4,29,i%5===2?ink:white,{weight:800,turn:n((r()-.5)*26)})
    }).join('')
    return painted(W,H,coat(8,8,496,392,'#e9dcc0',101)+line('M256 312C250 260 262 220 256 176M256 256C232 226 200 222 172 196M256 240C286 214 318 210 344 184M256 206C240 176 218 160 206 134M256 204C274 172 292 158 304 130',brown,15)+leaves+
      fill('M256 318C206 284 130 282 74 302L74 372C134 352 206 356 256 388C306 356 378 352 438 372L438 302C382 282 306 284 256 318Z',white)+line('M256 318C206 284 130 282 74 302L74 372C134 352 206 356 256 388C306 356 378 352 438 372L438 302C382 282 306 284 256 318ZM256 318L256 388',ink,6)+
      [0,1,2].map(i=>line('M98 '+(314+i*15)+'C146 '+(302+i*15)+' 196 '+(306+i*15)+' 236 '+(328+i*15)+'M414 '+(314+i*15)+'C366 '+(302+i*15)+' 316 '+(306+i*15)+' 276 '+(328+i*15),'#9d9480',4)).join(''),{seed:103,wear:.28})
  },
  // Boats on a wide river under the monsoon, the everyday subject of any wall.
  river:()=>{
    const boat=(x,y,s,sail)=>at(x,y,fill('M-86 0C-70 34 66 36 92-6C50 8-40 10-86 0Z',ink)+line('M-60 4C-20 14 40 12 70 4',yellow,5)+line('M0 6L0-104',brown,7)+fill('M4-100C54-92 62-44 52-16L4-16Z',sail)+fill('M-4-94C-38-80-44-44-38-20L-4-18Z',cream)+line('M8-74L50-70M8-46L56-44',ink,3)+fill('M-58 0C-56-26-28-28-24 2Z',brown),0,s)
    const palm=(x,y,s)=>at(x,y,line('M0 0C6-40-4-80 6-116',brown,9)+[-160,-130,-95,-60,-25,8].map(a=>'<g transform="translate(6 -116) rotate('+a+')">'+fill('M0 0C20-10 46-8 62 8C42 6 20 10 0 0Z',green)+'</g>').join(''),0,s)
    return painted(W,H,coat(8,8,496,392,'#7fb9c2',111)+rect(8,8,496,120,'#4c7f93')+[40,130,230,330,430].map((x,i)=>oval(x+20,46+i%2*20,64,24,'#e7e6dc',0,'opacity=".85"')).join('')+dot(404,134,38,'#f3d068')+
      fill('M8 206C60 186 120 196 170 188C260 176 330 196 504 180L504 226L8 226Z','#2c6b49')+rect(8,220,496,180,'#2b7f97')+[244,272,304,338,372].map((y,i)=>line('M'+(20+i*13)+' '+y+'q30-10 60 0t60 0t60 0t60 0t60 0t60 0',i%2?'#8fd0d8':'#1c5f78',5)).join('')+
      palm(66,212,.9)+palm(104,210,.7)+palm(462,206,.85)+boat(164,268,.9,red)+boat(350,322,1.24,orange),{seed:115,wear:.3})
  },
  // An open hand. "Stop killing" stands on pillars (bdnews24, 20 July 2025).
  stop:()=>painted(W,H,coat(8,8,496,392,'#22262b',121)+at(256,238,fill('M-70 140L-66 34C-96 4-116-22-122-46C-126-64-104-70-92-54L-58-14L-62-112C-62-136-32-136-30-112L-22-26L-14-136C-12-160 18-160 18-134L16-26L36-120C42-142 70-136 66-112L52-10L78-66C88-86 112-76 106-54L78 40L72 140Z',white)+
      line('M-44 40C-20 62 34 60 60 34M-34 86C-10 98 26 96 46 84','#a49b86',6)+dot(4,62,40,red)+runs([[-16,94],[2,100],[20,92]],red,7,{long:58,thick:8}),0,1.06)+
      words('স্টপ',88,128,66,yellow,{weight:900,turn:-7})+words('কিলিং',418,134,58,yellow,{weight:900,turn:6}),{seed:127,wear:.34}),
}
