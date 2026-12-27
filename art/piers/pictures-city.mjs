// Pictures north of the campus, each 512 x 408, drawn for this game.
// Reports describe the subjects and who painted them, never the pictures
// (docs/living-dhaka-sources.md). So the subjects are documented and every
// drawing is an invention that shows things, never a real person.
import {ink,red,green,yellow,blue,cream,orange,pink,teal,white,brown,sky,random,at,fill,line,dot,oval,rect,poly,words,coat,runs,painted,n} from './kit.mjs'
import {W,H} from './pictures.mjs'

// The city corporation's row of 2025 has a year on every pier.
const year=(t,x,y,color=white,edge=ink)=>words(t,x,y,64,color,{weight:900,edge,edgeWidth:.18})
const note=(x,y,turn,s=1)=>at(x,y,rect(-30,-16,60,32,'#7fae86')+rect(-24,-11,48,22,'none','stroke="#2f5c3d" stroke-width="3"')+dot(0,0,8,'#2f5c3d'),turn,s)

export const cityPictures={
  // Share market crash, winter of 2010.
  shares:()=>painted(W,H,coat(8,8,496,392,'#e8dcc2',201)+Array.from({length:7},(_,i)=>line('M40 '+(112+i*40)+'L472 '+(112+i*40),'#c5b48f',3)).join('')+
    [[70,190,96,green],[116,160,126,green],[162,176,110,red],[208,136,150,green],[254,168,118,red],[300,216,84,red],[346,258,60,red],[392,300,40,red]].map(([x,y,h,c])=>rect(x-13,y,26,h,c)+line('M'+x+' '+(y-22)+'L'+x+' '+(y+h+18),ink,4)).join('')+
    line('M52 236L112 176L150 206L208 132L250 178L300 226L352 292L436 372',ink,9)+fill('M456 388L416 380L446 348Z',ink)+[[396,196,20],[438,232,-24],[420,150,40],[466,176,8]].map(([x,y,t])=>note(x,y,t,.9)).join('')+year('২০১০',104,82)+words('শেয়ারবাজার',352,80,46,red,{weight:900}),{seed:203,wear:.3,fade:.3}),
  // The central bank's reserve, 2016.
  reserve:()=>painted(W,H,coat(8,8,496,392,'#24485e',211)+rect(8,340,496,60,'#173243')+
    at(196,214,rect(-130,-130,260,262,'#6f7f86')+rect(-112,-112,224,226,'#33424a')+rect(-112,-112,224,226,'#131b20','opacity=".6"'))+
    at(372,214,dot(0,0,116,'#9aa8ad')+dot(0,0,96,'#78878d')+dot(0,0,34,'#c5cfd2')+[0,45,90,135].map(a=>'<g transform="rotate('+a+')">'+rect(-84,-6,168,12,'#c5cfd2')+dot(-84,0,11,ink)+dot(84,0,11,ink)+'</g>').join('')+dot(0,0,14,red))+
    [[112,170,-20],[156,220,14],[226,176,30],[196,258,-8],[120,276,18],[258,238,-32],[60,226,-30],[34,282,10]].map(([x,y,t])=>note(x,y,t)).join('')+year('২০১৬',110,76,yellow)+words('রিজার্ভ গেল কই?',338,70,40,white,{weight:800}),{seed:213,wear:.3,fade:.28}),
  // School pupils who stopped the traffic for safe roads, 2018.
  roads:()=>painted(W,H,coat(8,8,496,392,'#7db7c8',221)+fill('M8 226L504 226L504 400L8 400Z','#4b4f52')+[34,112,190,268,346,424].map(x=>poly([[x+10,250],[x+58,250],[x+48,400],[x-14,400]],white)).join('')+
    at(394,170,rect(-96,-92,192,142,red)+rect(-82,-78,164,54,'#cfe6ea')+line('M-28-78L-28-24M28-78L28-24',ink,5)+rect(-96,-16,192,12,yellow)+dot(-62,54,22,ink)+dot(62,54,22,ink)+dot(-62,54,9,'#c9c9c4')+dot(62,54,9,'#c9c9c4')+dot(-78,20,9,yellow)+dot(78,20,9,yellow))+
    at(168,214,rect(-52,-82,104,104,blue)+rect(-40,-30,80,46,'#2f74b0')+line('M-32-82C-32-120 32-120 32-82',ink,9)+line('M-52-82L52-82L52 22L-52 22Z',ink,5)+line('M-40-6L40-6',yellow,6)+rect(-9,-12,18,14,yellow))+
    line('M168 236L168 330',brown,9)+words('নিরাপদ সড়ক চাই',256,378,58,'#b8261b',{weight:900,edge:white,edgeWidth:.22})+year('২০১৮',98,78),{seed:223,wear:.28,fade:.2}),
  // Question papers that were out before the exam.
  papers:()=>painted(W,H,coat(8,8,496,392,'#cf9a2b',231)+[[150,214,-12],[208,196,-4],[272,190,5],[334,204,13]].map(([x,y,t],i)=>at(x,y,rect(-66,-92,132,186,'#cbbf9f')+rect(-70,-98,132,186,white)+words('প্রশ্নপত্র',-4,-62,25,ink,{weight:800})+[0,1,2,3,4,5].map(j=>line('M-56 '+(-38+j*20)+'L'+(44-(i+j)%3*16)+' '+(-38+j*20),'#8b8677',5)).join(''),t)).join('')+
    fill('M58 250L454 250L420 392L92 392Z',blue)+line('M58 250L454 250L420 392L92 392Z',ink,6)+[[128,290],[188,302],[250,288],[312,304],[376,290],[160,346],[226,352],[292,344],[350,350]].map(([x,y])=>dot(x,y,11,'#0f2c49')).join('')+runs([[128,300],[188,312],[250,298],[312,314],[376,300]],white,7,{long:84,thick:8})+
    words('ফাঁস!',418,104,78,red,{weight:900,edge:white,edgeWidth:.2,turn:9}),{seed:233,wear:.34,fade:.24}),
  // The pandemic year.
  masks:()=>painted(W,H,coat(8,8,496,392,'#2d7f86',241)+[[128,176,1.05,-8,'#d7e9ec'],[286,142,.9,6,'#a7d3dc'],[412,216,1.1,-4,'#f2f1e8'],[214,282,.94,10,'#f0c9b2']].map(([x,y,s,t,c])=>at(x,y,line('M-66-22C-116-40-116 44-62 30M66-22C116-40 116 44 62 30',ink,6)+fill('M-70-30C-30-52 30-52 70-30L64 32C30 56-30 56-64 32Z',c)+line('M-64-10C-24-24 24-24 64-10M-64 10C-24-2 24-2 64 10','#8aa6ab',4)+line('M-70-30C-30-52 30-52 70-30L64 32C30 56-30 56-64 32Z',ink,5),t,s)).join('')+
    at(446,330,rect(-20,-50,40,96,'#dfe7e6')+rect(-10,-68,20,20,ink)+line('M10-60C54-70 50 6 26 26',ink,5)+words('O₂',0,14,28,red,{weight:900}))+year('২০২০',104,84)+line('M34 372L98 372L118 330L142 392L166 352L180 372L310 372',yellow,8),{seed:243,wear:.3,fade:.25}),
  // The July of the marches, with the title of the city's second row.
  crowd:()=>{
    const r=random(251)
    const heads=Array.from({length:5},(_,j)=>Array.from({length:13},(_,i)=>{const x=18+i*40+(j%2)*18+(r()-.5)*10,y=240+j*38+(r()-.5)*8,c=[red,green,yellow,cream,teal,orange,blue][(i*3+j*5)%7];return fill('M'+n(x-21)+' '+n(y+52)+'C'+n(x-21)+' '+n(y+14)+' '+n(x+21)+' '+n(y+14)+' '+n(x+21)+' '+n(y+52)+'Z',c)+dot(x,y,13,['#8d5a38','#a87049','#74462a'][(i+j)%3])+fill('M'+n(x-14)+' '+n(y)+'C'+n(x-16)+' '+n(y-20)+' '+n(x+16)+' '+n(y-20)+' '+n(x+14)+' '+n(y)+'C'+n(x+6)+' '+n(y-9)+' '+n(x-6)+' '+n(y-9)+' '+n(x-14)+' '+n(y)+'Z',ink)}).join('')).join('')
    const flag=(x,y,s,t)=>at(x,y,line('M0 0L0 150',brown,8)+fill('M0-4C34-18 60 10 104-6L104 62C62 78 36 48 0 64Z',green)+dot(50,30,18,red),t,s)
    return painted(W,H,coat(8,8,496,392,'#f2c85e',253)+fill('M8 8L504 8L504 118C400 86 300 132 200 104C120 84 60 112 8 98Z',red)+flag(96,130,1,-7)+flag(236,112,1.12,3)+flag(388,132,.98,8)+heads+words('জাগ্রত জুলাই',256,82,72,white,{weight:900,shade:'#6d130c',shift:.05}),{seed:255,wear:.28,fade:.2})
  },
  // The flag that school students painted near Shewrapara, August 2024.
  flag:()=>painted(W,H,coat(8,10,496,390,'#0e5a41',261,{lanes:9,ragged:16})+dot(238,204,104,'#c9271d')+at(238,204,dot(0,0,104,'none','stroke="#a81c14" stroke-width="5"'))+
    [[70,340,34],[116,356,26],[438,344,32],[394,360,24]].map(([x,y,s])=>at(x,y,fill('M-9 14C-20-6-22-30-14-32C-8-33-6-20-5-10L-5-40C-5-46 3-46 3-40L4-12L9-34C11-40 18-38 16-32L12-6L20-16C25-20 30-14 26-9L10 16Z',white),0,s/30)).join(''),{seed:263,wear:.38,fade:.1}),
  // Only the reported words (bdnews24, 20 July 2025). The well-known figure
  // behind them belongs to another artist and is not shown.
  subodh:()=>painted(W,H,coat(8,8,496,392,'#b9b5a8',271)+dot(402,116,52,'#e3a63a')+words('সুবোধ',152,124,88,ink,{weight:900,lean:-6})+words('তুই আর পালাস না,',256,222,54,ink,{weight:800,lean:-6})+words('থেকে যা আজীবন',248,312,60,'#8f1d14',{weight:900,lean:-6})+line('M52 346C160 334 330 350 460 336',ink,7),{seed:273,wear:.62,fade:.34}),
  // A pier of autumn 2026 in the middle of being painted again by residents:
  // fresh primer, chalk grid, colour in one half.
  remake:()=>painted(W,H,coat(8,8,496,392,'#ece9df',281)+[72,136,200,264,328,392,456].map(x=>line('M'+x+' 14L'+x+' 394','#8fa3ad',2,'opacity=".8"')).join('')+[72,136,200,264,328].map(y=>line('M14 '+y+'L498 '+y,'#8fa3ad',2,'opacity=".8"')).join('')+
    fill('M14 14L262 14L250 130L270 236L240 394L14 394Z','#f0b429')+at(150,236,fill('M-62 130C-70 40-60-10-10-20C44-10 60 40 54 130Z',green)+dot(-6,-58,40,'#8d5a38')+fill('M-50-56C-54-116 42-118 36-56C20-84-28-88-50-56Z',ink)+line('M-54 20L-98-70L-92-120','#8d5a38',18)+line('M-92-120L-62-176L-40-206',brown,7)+fill('M-64-180C-24-206 20-176 62-196L64-136C24-116-18-146-62-122Z',red))+
    line('M330 394C322 310 330 250 372 240C420 250 436 310 430 394M372 142A40 40 0 1 0 373 142M330 262L300 176M420 262L458 178L462 120','#6d7f88',4)+words('লেটস রিমেক',366,74,38,'#6d7f88',{weight:700})+words('জুলাই গ্রাফিতি',372,116,34,'#6d7f88',{weight:700}),{seed:283,wear:.06}),
  // The line itself, a favourite of children's painting days.
  train:()=>painted(W,H,coat(8,8,496,392,'#8cc7dd',291)+dot(92,92,42,yellow)+[[180,78],[372,64],[452,104]].map(([x,y])=>oval(x,y,50,18,white)+oval(x+22,y-12,28,16,white)).join('')+
    [[20,190,64,140,orange],[92,150,58,180,pink],[158,206,72,120,teal],[330,176,60,150,yellow],[398,138,54,190,red],[458,200,44,130,blue]].map(([x,y,w,h,c],k)=>rect(x,y,w,h,c)+Array.from({length:Math.floor(h/34)},(_,i)=>rect(x+9,y+12+i*32,12,16,k%2?white:'#ffe9a8')+rect(x+w-22,y+12+i*32,12,16,k%2?'#ffe9a8':white)).join('')).join('')+
    rect(8,300,496,26,'#b9b4a6')+[96,256,416].map(x=>rect(x-16,326,32,74,'#a19c8e')).join('')+at(40,236,fill('M0 62L0 12C10 0 24 0 40 0L396 0C424 2 438 30 440 62Z','#e9eeec')+rect(0,40,440,12,green)+rect(0,53,440,6,red)+[34,92,150,208,266,324].map(x=>rect(x,12,42,22,'#29424c')).join('')+fill('M382 12L404 12C418 14 424 24 428 34L382 34Z','#29424c'))+
    line('M8 386C120 372 200 396 300 380C380 368 440 388 504 376',green,14),{seed:293,wear:.24}),
  // Flame tree and sunflowers.
  flowers:()=>{
    const r=random(301)
    return painted(W,H,coat(8,8,496,392,'#173c55',303)+line('M150 404C146 320 172 280 160 214M160 260C190 230 220 226 250 200M160 240C130 214 104 210 84 184',brown,17)+
      Array.from({length:46},(_,i)=>{const a=r()*6.283,q=Math.sqrt(r())*126,x=164+Math.cos(a)*q*1.12,y=134+Math.sin(a)*q*.74;return dot(x,y,15+r()*8,[red,orange,'#e2472f'][i%3])}).join('')+Array.from({length:18},()=>{const a=r()*6.283,q=Math.sqrt(r())*120;return dot(164+Math.cos(a)*q*1.1,134+Math.sin(a)*q*.72,5,yellow)}).join('')+
      [[338,226,56],[428,164,46],[440,302,50],[300,336,40]].map(([x,y,s])=>line('M'+x+' '+y+'Q'+(x-8)+' '+(y+90)+' '+(x-4)+' 404',green,11)+Array.from({length:14},(_,i)=>'<g transform="translate('+x+' '+y+') rotate('+i*25.7+')">'+fill('M'+s*.42+' 0C'+s*.6+'-12 '+s*.95+'-8 '+s*1.1+' 0C'+s*.95+' 8 '+s*.6+' 12 '+s*.42+' 0Z',yellow)+'</g>').join('')+dot(x,y,s*.46,'#5a3417')+dot(x,y,s*.3,'#8a5426')).join(''),{seed:305,wear:.28})
  },
  // Pier 464 at Karwan Bazar: a picture of the city's row was painted over,
  // whitened, and one word was left on both sides (bdnews24, 20 July 2025).
  terror:()=>painted(W,H,coat(14,30,484,340,'#c3bba4',311,{ragged:22})+coat(20,44,470,150,'#dcd6c6',313,{lanes:6,ragged:26})+coat(16,150,480,214,'#e4dfd2',317,{lanes:8,ragged:30})+fill('M70 330C120 316 130 352 190 338L196 372L62 372Z','#8c5146','opacity=".5"')+rect(402,60,70,54,'#4a6a74','opacity=".38"')+
    words('সন্ত্রাস',256,250,132,'#1b1c1e',{weight:800,turn:-4})+runs([[150,262],[214,260],[330,250],[366,246]],'#1b1c1e',5,{long:44,thick:6}),{seed:319,wear:.42}),
}
