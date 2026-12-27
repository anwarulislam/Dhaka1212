// What is pasted, stencilled and left behind on the piers: about 400 pixels
// to a metre. Every notice is invented and carries no real name or number.
import {ink,red,green,yellow,blue,cream,orange,pink,teal,white,random,at,fill,line,dot,oval,rect,poly,words,coat,runs,painted,paper,splash,n} from './kit.mjs'

const scribble=(x,y,w,rows,step=15,color='#5a564e',seed=1)=>{const r=random(seed);return Array.from({length:rows},(_,i)=>line('M'+x+' '+n(y+i*step)+'L'+n(x+w*(i===rows-1?.55:.86+r()*.14))+' '+n(y+i*step),color,3)).join('')}
// Strips with a phone number at the foot of a notice, some already taken.
const strips=(w,h,count,gone)=>Array.from({length:count},(_,i)=>{const x=10+i*(w-20)/count,s=(w-20)/count
  return gone.includes(i)?rect(x,h-52,s,52,'#000','opacity="0"'):line('M'+n(x+s)+' '+(h-50)+'L'+n(x+s)+' '+(h-6),'#8d8778',2)+line('M'+n(x+s*.35)+' '+(h-44)+'L'+n(x+s*.35)+' '+(h-14)+'M'+n(x+s*.65)+' '+(h-42)+'L'+n(x+s*.65)+' '+(h-20),'#57534b',2.5)}).join('')
const torn=(w,h,seed,color,body='')=>{
  const r=random(seed),lost=Array.from({length:4},()=>[r()*w,r()*h,24+r()*w*.2])
  return paper(w,h,body,{seed,torn:1.5,dirt:.7,color,lost})
}
// name: [width, height, drawing]. One hundred pixels are a quarter of a metre.
export const sheets={
  tuition:[168,232,()=>paper(168,232,words('পড়াতে চাই',84,46,31,ink,{weight:900})+line('M16 58L152 58',red,4)+words('অঙ্ক · ইংরেজি',84,86,19,ink,{weight:700})+words('ষষ্ঠ থেকে দশম',84,110,17,ink,{weight:600})+scribble(20,130,128,3,14,'#5a564e',3)+strips(168,232,8,[1,4,5]),{seed:3,dirt:.35})],
  tutor:[168,232,()=>paper(168,232,words('পড়াতে চাই!',84,52,30,'#143f7a',{weight:800,turn:-3,lean:-7})+words('ঢাবি ছাত্রী',84,88,22,'#143f7a',{weight:700,lean:-7})+words('বাসায় গিয়ে',84,116,18,'#143f7a',{weight:600,lean:-7})+scribble(22,136,122,3,14,'#4a6a96',9)+strips(168,232,7,[0,3]),{seed:8,dirt:.3,color:'#f5f0de'})],
  room:[208,150,()=>paper(208,150,rect(6,6,196,48,red)+words('TO-LET',104,44,36,white,{weight:400,latin:true,spacing:3})+words('মেসে সিট খালি',104,84,24,ink,{weight:800})+words('ব্যাচেলর · গ্যাস আছে',104,110,16,ink,{weight:600})+line('M40 126L168 126','#5a564e',4),{seed:12,dirt:.4})],
  stage:[216,304,()=>paper(216,304,rect(4,4,208,296,'#7a1f1a')+fill('M4 4C60 60 60 170 34 300L4 300Z','#a93226')+fill('M212 4C156 60 156 170 182 300L212 300Z','#a93226')+fill('M108 118L52 300L164 300Z','#f4d27a','opacity=".5"')+oval(108,286,62,14,'#f4d27a')+fill('M100 284L96 214C92 196 124 196 120 214L116 284Z',ink)+dot(108,184,16,ink)+line('M98 212L74 184M118 212L144 190',ink,8)+words('টিএসসি',108,48,42,yellow,{weight:900})+words('মিলনায়তন',108,82,28,white,{weight:800})+words('আজ সন্ধ্যায়',108,112,19,white,{weight:700}),{seed:17,dirt:.3,color:'#e8dcc0'})],
  seats:[216,304,()=>paper(216,304,rect(4,4,208,296,'#f2c230')+words('নিয়ম',108,74,66,ink,{weight:900})+words('মেনে',108,130,58,ink,{weight:900})+words('সিট!',108,196,70,'#b8261b',{weight:900})+rect(4,222,208,78,ink)+words('মিছিল',108,256,31,yellow,{weight:900})+words('টিএসসি থেকে শাহবাগ',108,284,17,white,{weight:700}),{seed:21,dirt:.35})],
  vote:[192,272,()=>paper(192,272,rect(4,4,184,264,'#e9eef0')+rect(4,4,184,60,blue)+words('ভোট দিন',96,48,38,white,{weight:900})+rect(44,118,104,86,'#29424c')+fill('M34 118L158 118L146 96L46 96Z','#3a5a67')+rect(72,104,48,7,ink)+at(98,84,rect(-24,-18,48,42,white)+line('M-12 0L-3 10L14-10',green,7),8)+words('ছাত্র সংসদ নির্বাচন',96,236,17,ink,{weight:800})+line('M30 250L162 250',red,4),{seed:26,dirt:.3})],
  blood:[196,196,()=>paper(196,196,rect(4,4,188,188,'#f6efe2')+fill('M98 18C126 58 146 82 146 110C146 138 124 154 98 154C72 154 50 138 50 110C50 82 70 58 98 18Z','#c4201b')+fill('M74 108C72 122 80 134 92 138','none','stroke="#f0a9a0" stroke-width="6" stroke-linecap="round"')+words('রক্ত দিন',98,182,28,'#8e1512',{weight:900}),{seed:31,dirt:.4})],
  lost:[176,216,()=>paper(176,216,words('হারানো',88,42,30,ink,{weight:900})+words('বিজ্ঞপ্তি',88,70,25,ink,{weight:800})+rect(38,86,100,62,'#d9d4c6')+rect(46,94,30,38,'#8b8576')+scribble(84,102,46,3,13,'#77725f',4)+line('M38 86L138 86L138 148L38 148Z',ink,3)+scribble(18,166,140,3,14,'#4c4942',8),{seed:37,dirt:.45})],
  sums:[232,164,()=>paper(232,164,rect(4,4,224,156,'#1f6b4c')+words('অঙ্কে ভয়?',116,62,46,yellow,{weight:900})+words('আর না!',116,104,36,white,{weight:900})+words('a² + b² = c²',116,142,23,'#bfe3cd',{weight:700}),{seed:41,dirt:.35})],
  film:[216,296,()=>paper(216,296,rect(4,4,208,288,'#16242c')+dot(108,130,72,orange)+dot(108,130,72,'none','stroke="#f0e3c3" stroke-width="5"')+[0,72,144,216,288].map(a=>dot(108+Math.cos(a/57.3)*42,130+Math.sin(a/57.3)*42,15,'#16242c')).join('')+dot(108,130,9,'#16242c')+words('ছোট ছবির রাত',108,238,30,cream,{weight:900})+words('সবার জন্য খোলা',108,268,18,orange,{weight:700}),{seed:46,dirt:.3})],
  scrapA:[200,196,()=>torn(200,196,51,'#e9e2cf',words('…নির্বা',96,70,34,'#a03228',{weight:900})+scribble(24,96,150,5,16,'#7b7567',5))],
  scrapB:[200,196,()=>torn(200,196,58,'#e2ddcf',rect(20,30,160,70,'#2a6076')+words('ভর্তি',104,84,44,white,{weight:900})+scribble(24,122,140,3,16,'#7b7567',6))],
  scrapC:[200,196,()=>torn(200,196,66,'#ddd5bf',rect(0,0,200,96,'#c9962e')+scribble(30,118,140,4,15,'#8b8270',2))],
  scrapD:[200,196,()=>torn(200,196,71,'#efe8d6')],
  ban:[330,124,()=>painted(330,124,rect(8,8,314,108,'none','stroke="#7c1a14" stroke-width="7"')+words('পোস্টার লাগানো নিষেধ',165,74,27,'#8e1f18',{weight:900}),{seed:76,wear:.42,wobble:3})],
  washA:[420,300,()=>painted(420,300,coat(8,10,404,276,'#ddd8ca',81,{lanes:6,ragged:44,opacity:.94})+coat(40,30,300,210,'#e8e4d8',83,{lanes:5,ragged:40,opacity:.9}),{seed:84,wear:.5})],
  washB:[420,300,()=>painted(420,300,coat(14,14,390,270,'#c9c6b9',87,{lanes:7,ragged:50,opacity:.95})+runs([[70,264],[190,270],[300,258]],'#c9c6b9',9,{long:26,thick:9}),{seed:88,wear:.58})],
  wash541:[420,300,()=>painted(420,300,coat(10,10,400,280,'#e3dfd2',181,{lanes:5,ragged:26})+rect(56,40,90,190,'#6d7e76','opacity=".1"')+coat(60,60,280,180,'#ece8dc',183,{lanes:4,ragged:20,opacity:.7}),{seed:186,wear:.3})],
  grimeA:[150,410,()=>grime(150,410,91,12)],
  grimeB:[150,410,()=>grime(150,410,97,9)],
  plaque:[236,170,()=>rect(0,0,236,170,'#1d1f1e')+rect(7,7,222,156,'none','stroke="#a78d4c" stroke-width="3"')+words('ঘৃণাস্তম্ভ',118,70,42,'#d8c07b',{weight:800})+[96,114,132].map((y,i)=>line('M'+(44+i*7)+' '+y+'L'+(192-i*9)+' '+y,'#8a7a4c',3)).join('')],
}
for(let d=0;d<10;d++)sheets['digit'+d]=[42,62,()=>painted(42,62,words(String(d),21,53,58,'#1d1e20',{weight:400,latin:true}),{seed:200+d,wear:-.7,wobble:1,grain:.2})]
// Rain washes soot down from the pier head in narrow tongues.
function grime(w,h,seed,count){
  const r=random(seed),id='g'+seed
  return '<defs><linearGradient id="'+id+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b2822" stop-opacity=".62"/><stop offset=".45" stop-color="#39352c" stop-opacity=".34"/><stop offset="1" stop-color="#4a4538" stop-opacity="0"/></linearGradient><filter id="'+id+'f"><feGaussianBlur stdDeviation="3.2 1"/></filter></defs><g filter="url(#'+id+'f)">'+
    Array.from({length:count},()=>{const x=12+r()*(w-24),l=h*(.3+r()*.66),b=4+r()*13;return '<path d="M'+n(x-b)+' 0L'+n(x+b)+' 0L'+n(x+b*.4)+' '+n(l)+'Q'+n(x)+' '+n(l+8)+' '+n(x-b*.35)+' '+n(l*.96)+'Z" fill="url(#'+id+')"/>'}).join('')+'</g>'
}

// Pier 541. The reports of 29 and 30 December 2024 agree on the layers: a
// painted image of Sheikh Hasina, red paint thrown over it since 5 August, a
// coat of paint over part of it in the night before 29 December, and a new
// drawing by students on top. None of them describes the picture itself. So
// this is no copy: it shows the layers, and the face stays under the paint.
export const width541=1024,height541=1536
export function pillar541(){
  const W=width541,H=height541,r=random(541)
  const soft=(body,color,o)=>body.replaceAll('fill="'+color+'"','fill="'+color+'" opacity="'+o+'"').replaceAll('stroke="'+color+'"','stroke="'+color+'" opacity="'+o+'"')
  // Under everything: a flat campaign picture, still open below the new coat.
  const old=coat(26,34,972,1470,'#4d7d76',5411,{lanes:9,ragged:26})+rect(40,1392,944,92,'#c9a24a')+line('M40 1392L984 1392','#efe2bd',8)+
    fill('M120 1392C140 1110 240 950 400 880L624 880C784 950 884 1110 904 1392Z','#d9d0b8')+fill('M400 880C340 1050 372 1250 480 1392L654 1392C530 1230 506 1050 566 880Z','#7c2f35')+
    line('M400 880C340 1050 372 1250 480 1392M566 880C506 1050 530 1230 654 1392','#cfa550',13)+[[228,1010,196,1390],[300,960,300,1390],[716,980,756,1390],[806,1080,836,1390]].map(([a,b,c,d])=>line('M'+a+' '+b+'Q'+(a-10)+' '+(b+d)/2+' '+c+' '+d,'#b3a98f',9)).join('')
  const first=soft(splash(470,560,170,'#a12c24',5413,{drip:9}),'#a12c24',.8)+splash(236,1090,84,'#a83027',5414,{turn:-120})
  const cover=coat(30,40,964,900,'#dcd7c8',5415,{lanes:7,ragged:84,opacity:.95})+coat(96,130,820,760,'#e9e5d9',5416,{lanes:6,ragged:70,opacity:.75})
  // On top the drawing of that night, quick and flat. Colours are a guess.
  const ghost=fill('M512 236C300 246 262 470 292 690C300 800 270 880 176 960C140 1000 126 1050 120 1120L904 1120C898 1050 884 1000 848 960C754 880 724 800 732 690C762 470 724 246 512 236Z','#c7d3c0')
  const hair=fill('M512 316C404 318 356 420 366 560L396 560C400 470 450 424 512 404C574 424 624 470 628 560L658 560C668 420 620 318 512 316Z','#1c1c1e')
  const skin=fill('M396 520C398 450 450 420 512 402C574 420 626 450 628 520C636 640 610 770 512 806C414 770 388 640 396 520Z','#a5714b')+fill('M448 780L448 880C480 912 544 912 576 880L576 780Z','#94623e')
  const b1='M512 236C300 246 262 470 292 690C300 800 270 880 176 960C140 1000 126 1050 120 1120',b2='M512 236C724 246 762 470 732 690C724 800 754 880 848 960C884 1000 898 1050 904 1120'
  const hem='M512 300C366 306 326 440 344 650C352 760 380 830 448 886M512 300C658 306 698 440 680 650C672 760 644 830 576 886'
  const ink2='#17191b',pen=(d,w)=>line(d,ink2,w)+line(d,ink2,w*.4,'transform="translate(6 8)" opacity=".65"')
  const drawn=ghost+hair+skin+line(hem,'#8f2a2a',30)+line(hem,'#d9b25c',7)+pen(b1,17)+pen(b2,17)+pen('M396 520C388 640 414 770 512 806C610 770 636 640 628 520',11)+
    pen('M444 886C420 960 432 1040 470 1118M576 886C640 930 700 1010 716 1118M330 860C300 930 286 1010 290 1118',12)+pen('M404 556L486 550C490 618 410 624 404 556ZM538 550L620 556C614 624 534 618 538 550ZM486 562L538 562',10)+
    Array.from({length:13},(_,i)=>{const t=i/12*Math.PI;return dot(512-Math.cos(t)*62,880+Math.sin(t)*46,7,'#d9b25c')}).join('')
  const later=splash(520,612,186,'#bf231a',5417,{turn:-62,specks:80,drip:17,long:2.1})+splash(560,700,110,'#c62a1f',5431,{turn:-30,drip:7,long:2.4})+splash(300,846,92,'#bf231a',5418,{turn:-140,drip:7})+splash(770,1010,108,'#b81f17',5419,{turn:-20,specks:50,drip:9})+splash(620,1270,62,'#bf231a',5420,{drip:4})
  const waste=soft(splash(800,420,96,'#5d4327',5421,{turn:-35,drip:9,long:2.6}),'#5d4327',.34)+soft(splash(206,1240,84,'#4d3a22',5422,{turn:-100,drip:5}),'#4d3a22',.36)
  const palm=(x,y,s,t)=>at(x,y,fill('M-26 34C-34 6-30-14-20-22L22-22C32-12 32 10 24 34C10 46-12 46-26 34Z','#b8231a')+[[-24,-26,-14],[-9,-34,-4],[8,-34,5],[22,-28,14]].map(([a,b,c])=>oval(a+c*.4,b-18,7,24,'#b8231a',c)).join('')+oval(-42,4,7,20,'#b8231a',-52),t,s)
  const hands=palm(176,1180,1.05,-12)+palm(470,1330,1.15,6)+palm(872,1284,.95,16)
  const marks=Array.from({length:30},()=>{const x=80+r()*860,y=180+r()*1200;return line('M'+n(x)+' '+n(y)+'l'+n((r()-.5)*70)+' '+n((r()-.5)*46),['#6d6558','#8f2a22','#efe9da'][Math.floor(r()*3)],3+r()*4,'opacity=".6"')}).join('')
  return painted(W,H,old+first+cover+drawn+later+waste+hands+marks,{seed:54,wear:.22,wobble:12,grain:.4})
}
