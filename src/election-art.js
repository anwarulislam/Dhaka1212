// Everything the election prints, paints or writes by hand, drawn from code:
// portraits, posters, the notice board, the tally, the screen outside, the
// price board and the seat list. Bangla first, as on a real campus wall.
import {paper,write,face} from './ducsu-art.js'
import {process} from './ducsu-panels.js'
import {candidates,panels,proposals,seat} from './election-cast.js'
import {places} from './election-cycle.js'
import {bangla,stampOf} from './programme-clock.js'

const {sin,cos,PI,floor,min,max,round}=Math
const noise=n=>{const x=sin(n*127.1+311.7)*43758.5453;return x-floor(x)}
export const placeNames={ducsu:['ডাকসু হলরুম','DUCSU hall'],modhu:['মধুর আমতলা','Mango tree at Modhur'],arts:['কলা ভবন','Arts Building'],library:['লাইব্রেরি চত্বর','Library forecourt']}
export const group=n=>String(n).replace(/(\d)(?=(\d\d)*\d{3}$)/g,'$1,')    // 1,23,456 as in Dhaka
export const count=n=>bangla(group(round(n)))
export const hour=minute=>{
  const h=floor(minute/60)%24,m=floor(minute%60)
  const part=h<4?'রাত':h<6?'ভোর':h<12?'সকাল':h<15?'দুপুর':h<18?'বিকেল':h<20?'সন্ধ্যা':'রাত'
  const k=h%12||12
  // Nobody says 3:30, they say half past three.
  if(m===30)return part+' '+(k===1?'দেড়টা':k===2?'আড়াইটা':'সাড়ে '+bangla(k)+'টা')
  return part+' '+bangla(m?k+':'+String(m).padStart(2,'0'):k)+(m?'':'টা')
}

// A face in flat shapes, in the clothes the person wears in the game.
export function portrait(ctx,x,y,s,c,ground){
  const f=c.face,k=s/100
  ctx.save();ctx.translate(x,y);ctx.scale(k,k)
  if(ground){ctx.fillStyle=ground;ctx.fillRect(0,0,100,100)}
  ctx.beginPath();ctx.rect(0,0,100,100);ctx.clip()
  const fill=(color,path)=>{ctx.fillStyle=color;ctx.beginPath();path();ctx.fill()}
  const el=(a,b,p,q,r=0)=>ctx.ellipse(a,b,p,q,r,0,7)
  const line=(color,w,path)=>{ctx.strokeStyle=color;ctx.lineWidth=w;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();path();ctx.stroke()}
  // What is behind the head.
  if(f.style==='bun')fill(f.hair,()=>{el(50,13,11,9)})
  if(f.style==='scarf')fill(f.trim,()=>{ctx.moveTo(26,46);ctx.bezierCurveTo(20,6,80,6,74,46);ctx.bezierCurveTo(78,66,80,74,84,82);ctx.lineTo(16,82);ctx.bezierCurveTo(20,74,22,66,26,46)})
  fill(f.cloth,()=>{ctx.moveTo(6,100);ctx.bezierCurveTo(8,80,22,75,40,71);ctx.lineTo(60,71);ctx.bezierCurveTo(78,75,92,80,94,100)})
  fill(f.skin,()=>{ctx.moveTo(42,58);ctx.lineTo(41,73);ctx.quadraticCurveTo(50,82,59,73);ctx.lineTo(58,58)})
  fill('rgba(40,16,8,.2)',()=>{ctx.moveTo(42,62);ctx.quadraticCurveTo(50,70,58,62);ctx.lineTo(58.4,67);ctx.quadraticCurveTo(50,75,41.6,67)})
  // Collar, placket or scarf.
  if(f.style==='scarf')fill(f.trim,()=>{ctx.moveTo(29,56);ctx.bezierCurveTo(34,80,66,80,71,56);ctx.bezierCurveTo(76,76,70,92,52,94);ctx.bezierCurveTo(32,92,24,76,29,56)})
  else if(c.female){line(f.trim,7,()=>{ctx.moveTo(24,79);ctx.quadraticCurveTo(48,104,77,80)});line('rgba(0,0,0,.14)',1,()=>{ctx.moveTo(26,82);ctx.quadraticCurveTo(48,108,75,83)})}
  else{line(f.trim,3.4,()=>{ctx.moveTo(41,72);ctx.quadraticCurveTo(50,81,59,72)});line(f.trim,2.6,()=>{ctx.moveTo(50,79);ctx.lineTo(50,99)});for(let i=0;i<3;i++)fill('#fff8e8',()=>el(50,84+i*5,.8,.8))}
  if(f.style!=='scarf')for(const q of [-1,1])fill(f.skin,()=>el(50+q*17.4,43,3,4.6))
  fill(f.skin,()=>{ctx.moveTo(33,36);ctx.bezierCurveTo(33,16,67,16,67,36);ctx.bezierCurveTo(68,52,61,65,50,65.6);ctx.bezierCurveTo(39,65,32,52,33,36)})
  fill('rgba(60,24,10,.13)',()=>{ctx.moveTo(56,19);ctx.bezierCurveTo(68,24,69,48,58,62);ctx.bezierCurveTo(63,48,62,32,56,19)})
  if(f.beard){fill(f.hair,()=>{ctx.moveTo(33,44);ctx.bezierCurveTo(34,60,41,69,50,69);ctx.bezierCurveTo(59,69,66,60,67,44);ctx.bezierCurveTo(64,54,60,56,57,53);ctx.quadraticCurveTo(50,50,43,53);ctx.bezierCurveTo(40,56,36,54,33,44)});fill(f.skin,()=>el(50,57.6,5.2,2))}
  // Hair in front.
  if(f.style==='short')fill(f.hair,()=>{ctx.moveTo(31.5,40);ctx.bezierCurveTo(28,12,50,8,60,14);ctx.bezierCurveTo(72,18,69,32,68.4,40);ctx.bezierCurveTo(66,30,60,27,52,27);ctx.bezierCurveTo(42,27,35,29,31.5,40)})
  if(f.style==='fade')fill(f.hair,()=>{ctx.moveTo(33,33);ctx.bezierCurveTo(32,10,68,10,67,33);ctx.bezierCurveTo(63,25,57,23.5,50,24);ctx.bezierCurveTo(42,23.5,37,25,33,33)})
  if(f.style==='curly')for(let i=0;i<15;i++){const a=PI*(1.04+i*.066);fill(f.hair,()=>el(50+18.5*cos(a),34+19*sin(a),6.4,6.2))}
  if(f.style==='curly')fill(f.hair,()=>el(50,19,15,7))
  if(f.style==='bun')fill(f.hair,()=>{ctx.moveTo(31.6,42);ctx.bezierCurveTo(27,9,73,9,68.4,42);ctx.bezierCurveTo(66,30,59,24,50.6,22);ctx.bezierCurveTo(42,25,34,30,31.6,42)})
  if(f.style==='scarf'){fill(f.trim,()=>{ctx.moveTo(30,48);ctx.bezierCurveTo(24,8,76,8,70,48);ctx.bezierCurveTo(68,28,60,23,50,23);ctx.bezierCurveTo(40,23,32,28,30,48)});line('rgba(40,30,70,.25)',1.1,()=>{ctx.moveTo(34,30);ctx.quadraticCurveTo(50,12,66,30)});line('rgba(40,30,70,.2)',1.1,()=>{ctx.moveTo(33,64);ctx.quadraticCurveTo(50,86,70,62)})}
  for(const q of [-1,1]){
    line(f.hair,1.7,()=>{ctx.moveTo(50+q*4.4,35.2);ctx.quadraticCurveTo(50+q*8.6,32.6,50+q*12.6,35.4)})
    fill('#fbf6ec',()=>el(50+q*8.3,40.6,3.7,2.2));fill('#1c100c',()=>el(50+q*8.1,40.7,1.9,2));fill('#fff',()=>el(50+q*8.1+.6,40.1,.5,.5))
    line('#2a1610',1,()=>{ctx.moveTo(50+q*4.6,40.2);ctx.quadraticCurveTo(50+q*8.4,37.2,50+q*12.2,40.2)})
  }
  line('rgba(70,30,16,.55)',1.1,()=>{ctx.moveTo(51,41);ctx.quadraticCurveTo(53.6,48.6,50.4,49.6)})
  line(c.female?'#8e3734':'#6d2f27',2,()=>{ctx.moveTo(44.6,55.6);ctx.quadraticCurveTo(50,59.8,55.4,55.6)})
  if(f.glasses)for(const q of [-1,1]){line('#23262b',1.3,()=>el(50+q*8.3,40.8,5.9,5.1));line('#23262b',1.1,()=>{ctx.moveTo(50+q*14.2,40);ctx.lineTo(50+q*17.6,41)})}
  if(f.glasses)line('#23262b',1.2,()=>{ctx.moveTo(47.6,40);ctx.quadraticCurveTo(50,38.6,52.4,40)})
  if(f.tip)fill('#a3221f',()=>el(50,31.6,.95,.95))
  ctx.restore()
}
const thumbs=new Map()
// The portrait as a picture for the sheets.
export function thumb(c,size=144){
  if(typeof document==='undefined')return ''
  if(!thumbs.has(c.id)){const [canvas,ctx]=paper(size,size);portrait(ctx,0,0,size,c,panels[c.panel].color+'33');thumbs.set(c.id,canvas.toDataURL())}
  return thumbs.get(c.id)
}

// One ink and one colour on cheap paper, like the posters on every wall.
export function poster(ctx,x,y,w,h,c){
  const ink='#1b1d1c',hue=panels[c.panel].color,k=w/340
  ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();ctx.translate(x,y);ctx.scale(k,k)
  const H=h/k
  ctx.fillStyle='#f6f1e1';ctx.fillRect(0,0,340,H)
  ctx.fillStyle=hue;ctx.fillRect(0,0,340,58);ctx.fillRect(0,H-46,340,46)
  write(ctx,seat.bn+' পদে',170,39,300,25,{weight:700,color:'#fff8e6',align:'center'})
  // Rays behind the head, one colour at two strengths.
  ctx.save();ctx.beginPath();ctx.rect(12,68,316,232);ctx.clip();ctx.fillStyle=hue+'26';ctx.fillRect(0,60,340,250);ctx.fillStyle=hue+'40'
  for(let i=0;i<18;i++){const a=i*PI/9;ctx.beginPath();ctx.moveTo(170,210);ctx.arc(170,210,300,a,a+.17);ctx.fill()}
  ctx.restore()
  portrait(ctx,54,68,232,c)
  ctx.fillStyle=ink;ctx.beginPath();ctx.arc(292,110,33,0,7);ctx.fill();write(ctx,bangla(c.no),292,125,60,44,{weight:800,color:'#ffd75a',align:'center'})
  write(ctx,'ব্যালট',292,158,60,14,{weight:700,color:ink,align:'center'})
  ctx.fillStyle='#f6f1e1';ctx.fillRect(0,300,340,H-346)
  write(ctx,c.bn,170,340,316,38,{weight:800,color:ink,align:'center'})
  write(ctx,c.pitch[0],170,372,306,19,{weight:600,color:'#3a3d3a',align:'center',lead:1.36,lines:3})
  write(ctx,panels[c.panel].bn,170,H-15,300,24,{weight:700,color:'#fff8e6',align:'center'})
  // The press never prints quite evenly.
  ctx.fillStyle='rgba(255,255,255,.06)';for(let i=0;i<9;i++)ctx.fillRect(0,noise(i+c.no)*H,340,1.4)
  ctx.restore()
}
export const sheetCells=candidates.map((c,i)=>[(i%3)/3,floor(i/3)/2,1/3,1/2])
export function posterSheet(scale=1){
  const w=340*scale,h=480*scale,[canvas,ctx]=paper(w*3,h*2)
  candidates.forEach((c,i)=>poster(ctx,(i%3)*w,floor(i/3)*h,w,h,c))
  return canvas
}

// A pinned sheet of paper on a board.
function sheet(ctx,x,y,w,h,tilt,color='#fbf7ea'){
  ctx.save();ctx.translate(x+w/2,y+h/2);ctx.rotate(tilt);ctx.translate(-w/2,-h/2)
  ctx.fillStyle='rgba(0,0,0,.22)';ctx.fillRect(4,6,w,h);ctx.fillStyle=color;ctx.fillRect(0,0,w,h)
  for(const a of [14,w-14]){ctx.fillStyle='#b3302a';ctx.beginPath();ctx.arc(a,12,6,0,7);ctx.fill();ctx.fillStyle='rgba(255,255,255,.5)';ctx.beginPath();ctx.arc(a-2,10,2,0,7);ctx.fill()}
}
const dayName=(date,language='bn')=>date.toLocaleDateString(language==='bn'?'bn-BD':'en-GB',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'})
export const dateOf=(ordinal,language)=>dayName(new Date(ordinal*86400000),language)

// The board in the corridor: what this is, when it happens, who stands, and
// how it went last time.
export function noticeBoard(ctx,W,H,{plan,last,phase}){
  ctx.fillStyle='#8a6a45';ctx.fillRect(0,0,W,H)
  for(let i=0;i<900;i++){ctx.fillStyle=i%2?'rgba(60,34,14,.18)':'rgba(240,206,150,.16)';ctx.fillRect(noise(i)*W,noise(i+.4)*H,5,4)}
  sheet(ctx,26,24,400,H-50,-.008,'#fdf3cf')
  write(ctx,'জানানো যাচ্ছে',26,56,340,29,{weight:800,color:'#8c2f1c'})
  let y=write(ctx,process.bn,26,98,350,22,{weight:600,lead:1.5})
  y=write(ctx,process.en,26,y+16,350,18,{color:'#57564d',lead:1.42})
  ctx.fillStyle='#8c2f1c';ctx.fillRect(26,y+4,90,3)
  write(ctx,'ভোট গোপন। কে কাকে ভোট দিল, কেউ জানবে না।',26,y+38,350,21,{weight:700,lead:1.45})
  write(ctx,'The ballot is secret.',26,y+104,350,18,{color:'#57564d'})
  ctx.restore()
  sheet(ctx,452,34,430,H-70,.006)
  write(ctx,'তফসিল',26,56,300,32,{weight:800,color:'#1a4a94'});write(ctx,'Timetable',200,54,200,20,{color:'#6a6f77'})
  const rows=plan.first==null?[['এবার নির্বাচন হচ্ছে না','No election this time','']]
    :[[dateOf(plan.first),'',''],['মনোনয়ন জমা','Nominations','৯টা – ১১টা'],['প্রচার','Campaigning','১১টা – ৩:৩০'],['উন্মুক্ত ফোরাম','Open forum','৩:৩০ – ৫:৩০'],
      [dateOf(plan.vote),'',''],['ভোট গ্রহণ','Polling','৯টা – ৪টা'],['গণনা, সবার সামনে','Public count','৪:৩০ থেকে'],['ফল ঘোষণা','Result','রাত ৮টা']]
  y=104
  for(const [bn,en,at] of rows){
    const head=!at
    if(head){ctx.fillStyle='#1a4a94';ctx.fillRect(22,y-24,386,34);write(ctx,bn,34,y,362,21,{weight:700,color:'#fff'});y+=44;continue}
    write(ctx,bn,30,y,220,22,{weight:700});write(ctx,en,30,y+22,220,15,{color:'#6a6f77'});write(ctx,at,400,y+4,170,20,{weight:700,align:'right',color:'#8c2f1c'})
    ctx.fillStyle='#d9d2ba';ctx.fillRect(28,y+32,374,1.5);y+=60
  }
  if(plan.why&&plan.first!=null&&plan.start!==2)write(ctx,{Boishakh:'বৈশাখের জন্য',Eid:'ঈদের ছুটির জন্য',Hartal:'হরতালের জন্য'}[plan.why]+' তারিখ পেছানো হয়েছে',30,H-100,372,19,{weight:700,color:'#b3302a'})
  ctx.restore()
  sheet(ctx,908,26,W-936,H*.56,-.006)
  write(ctx,'প্রার্থী তালিকা',24,50,280,27,{weight:800,color:'#1f6b45'});write(ctx,'Candidates',250,48,190,17,{color:'#6a6f77'})
  candidates.forEach((c,i)=>{
    const a=92+i*49
    ctx.fillStyle=panels[c.panel].color;ctx.beginPath();ctx.arc(40,a-8,16,0,7);ctx.fill();write(ctx,bangla(c.no),40,a-1,30,20,{weight:800,color:'#fff',align:'center'})
    write(ctx,c.bn,68,a-4,220,21,{weight:700});write(ctx,panels[c.panel].bn,68,a+15,200,14,{color:panels[c.panel].color,weight:700});write(ctx,proposals[c.proposal].bn,W-960,a,190,15,{align:'right',color:'#57564d'})
  })
  ctx.restore()
  sheet(ctx,918,H*.62,W-956,H*.33,.008,phase==='result'||phase==='after'?'#fdf3cf':'#f4f1e6')
  write(ctx,'সর্বশেষ ফল',24,46,260,25,{weight:800,color:'#8c2f1c'});write(ctx,'Last result',210,44,190,16,{color:'#6a6f77'})
  write(ctx,last.winner.bn,24,90,340,30,{weight:800});write(ctx,count(last.votes[last.order[0]])+' ভোট  ·  '+dateOf(last.day),24,122,380,17,{color:'#57564d',weight:600})
  write(ctx,proposals[last.winner.proposal].see[0],24,156,W-1010,18,{weight:600,color:'#1f6b45',lead:1.4})
  ctx.restore()
}

// Marker strokes in bundles of five. One stroke stands for a hundred votes.
export function tallyBoard(ctx,W,H,{votes,place,done}){
  ctx.fillStyle='#f5f4ee';ctx.fillRect(0,0,W,H);ctx.fillStyle='#e6e4da';for(let i=1;i<7;i++)ctx.fillRect(24,86+i*((H-150)/6),W-48,2)
  write(ctx,'গণনা',28,56,200,38,{weight:800,color:'#1a4a94'});write(ctx,'একটি দাগ = ১০০ ভোট',170,54,340,22,{weight:600,color:'#5d625f'})
  write(ctx,done?'সব কেন্দ্র শেষ':'এখন: '+placeNames[places[place]][0],W-28,54,430,26,{weight:700,align:'right',color:'#b3302a'})
  const row=(H-150)/6
  candidates.forEach((c,i)=>{
    const y=86+i*row,m=y+row/2,n=floor(votes[i]/100)
    ctx.fillStyle=panels[c.panel].color;ctx.beginPath();ctx.arc(52,m,21,0,7);ctx.fill();write(ctx,bangla(c.no),52,m+10,40,28,{weight:800,color:'#fff',align:'center'})
    write(ctx,c.bn,84,m+9,260,27,{weight:700})
    ctx.strokeStyle=['#123a94','#15171b'][i%2];ctx.lineWidth=3.7;ctx.lineCap='round'
    const step=7.2,wide=step*5+7,across=floor((W-620)/wide)
    for(let k=0;k<n;k++){
      const b=floor(k/5),j=k%5,line=floor(b/across),x=356+(b%across)*wide,top=m-row*.3-line*row*.1,h=row*.6,q=noise(i*91+k*3.1)*2.4
      ctx.beginPath()
      if(j<4){ctx.moveTo(x+j*step+q,top+q*.6);ctx.lineTo(x+j*step+1.5-q*.4,top+h)}
      else{ctx.moveTo(x-4,top+h*.8-q);ctx.lineTo(x+step*3+6,top+h*.18+q)}
      ctx.stroke()
    }
    write(ctx,count(votes[i]),W-30,m+13,190,38,{weight:800,align:'right',color:'#22262a'})
  })
  write(ctx,'মোট '+count(votes.reduce((a,b)=>a+b,0)),W-30,H-18,400,25,{weight:700,align:'right',color:'#5d625f'})
  write(ctx,'পর্যবেক্ষকেরা দাগের ওপারে দাঁড়াবেন',28,H-18,520,20,{color:'#8b8f89'})
}
// The picture that a projector throws on the cloth outside.
export function screenPage(ctx,W,H,{phase,votes,place,done,winner,tie}){
  const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0d2740');g.addColorStop(1,'#143a52');ctx.fillStyle=g;ctx.fillRect(0,0,W,H)
  ctx.fillStyle='#e8b84a';ctx.fillRect(0,0,W,8)
  if(winner){
    portrait(ctx,60,120,430,winner,panels[winner.panel].color)
    write(ctx,'নির্বাচিত',540,190,560,40,{weight:700,color:'#e8b84a'});write(ctx,winner.bn,540,276,600,74,{weight:800,color:'#fff'});write(ctx,winner.en,540,326,560,32,{color:'#b9d2df'})
    write(ctx,count(votes[candidates.indexOf(winner)])+' ভোট'+(tie?'  ·  লটারিতে':''),540,400,560,42,{weight:700,color:'#fff'})
    write(ctx,proposals[winner.proposal].bn,540,464,580,34,{weight:600,color:'#e8b84a'})
    return write(ctx,'কাল্পনিক নির্বাচন  ·  Fictional election',W-40,H-28,600,22,{align:'right',color:'#7fa3b8'})
  }
  write(ctx,phase==='count'?'সরাসরি গণনা':'ভোট গণনা',48,78,560,46,{weight:800,color:'#fff'})
  write(ctx,phase==='count'?done?'সব কেন্দ্র শেষ':'কেন্দ্র '+bangla(place+1)+'/৪  ·  '+placeNames[places[place]][0]:'শুরু '+hour(990),W-44,74,560,30,{weight:700,align:'right',color:'#e8b84a'})
  const top=max(1200,...votes)
  candidates.forEach((c,i)=>{
    const y=112+i*89
    portrait(ctx,46,y,76,c,panels[c.panel].color)
    write(ctx,c.bn,140,y+34,300,29,{weight:700,color:'#fff'})
    ctx.fillStyle='rgba(255,255,255,.12)';ctx.fillRect(140,y+48,W-370,24);ctx.fillStyle=['#58c3c0','#f0a35c','#e8cf66'][['window','bench','cups'].indexOf(c.panel)];ctx.fillRect(140,y+48,(W-370)*votes[i]/top,24)
    write(ctx,count(votes[i]),W-46,y+72,170,40,{weight:800,align:'right',color:'#fff'})
  })
  write(ctx,'কাল্পনিক নির্বাচন  ·  Fictional election',W-46,H-20,600,20,{align:'right',color:'#7fa3b8'})
}

// Cloth banners and hand-painted signs. `lines` are [text, size, colour].
export function banner(ctx,W,H,ground,ink,lines,edge){
  ctx.fillStyle=ground;ctx.fillRect(0,0,W,H)
  if(edge){ctx.fillStyle=edge;ctx.fillRect(0,0,W,H*.06);ctx.fillRect(0,H*.94,W,H*.06)}
  // One line each. A long text is printed smaller instead of breaking.
  for(const [text,size,at,color] of lines){
    ctx.font='800 '+size*H+'px '+face
    const fit=min(1,W*.94/max(1,ctx.measureText(text).width))
    write(ctx,text,W/2,H*at,W,size*H*fit*.995,{weight:800,color:color||ink,align:'center'})
  }
  ctx.fillStyle='rgba(0,0,0,.05)';for(let i=0;i<8;i++)ctx.fillRect(W*noise(i*3.3),0,W*.006,H)
}
export function howTo(ctx,W,H,bn,en){
  ctx.fillStyle='#fbf7ea';ctx.fillRect(0,0,W,H);ctx.fillStyle='#1f6b45';ctx.fillRect(0,0,W,H*.2)
  write(ctx,bn,W/2,H*.105,W*.92,H*.062,{weight:800,color:'#fff',align:'center'});write(ctx,en,W/2,H*.168,W*.9,H*.036,{color:'#d8eadf',align:'center'})
  const steps=[['১','নাম মিলিয়ে ব্যালট নিন','Take a paper'],['২','পর্দার আড়ালে একটি গোল ভরাট করুন','Fill in one circle, alone'],['৩','ভাঁজ করে বাক্সে ফেলুন','Fold it, drop it in'],['৪','আঙুলে কালি, তারপর বাইরে','Ink, then out']]
  steps.forEach(([n,b,e],i)=>{
    const y=H*(.27+i*.175)
    ctx.fillStyle='#b3302a';ctx.beginPath();ctx.arc(W*.12,y+H*.035,H*.045,0,7);ctx.fill();write(ctx,n,W*.12,y+H*.055,60,H*.058,{weight:800,color:'#fff',align:'center'})
    write(ctx,b,W*.24,y+H*.03,W*.7,H*.043,{weight:700,lead:1.3,lines:2});write(ctx,e,W*.24,y+H*(b.length>24?.125:.075),W*.7,H*.031,{color:'#6a6f66'})
  })
}
// Modhur after a canteen vote: every price in one place, as promised.
export const menu=[['চা','Tea',15,15],['শিঙাড়া ২টা','Two shingara',20,20],['ভাত, ডাল, ভাজি','Rice, dal, greens',40,30],['ডিম-ভাত, ঘন ডাল','Rice, egg, thick dal',55,40]]
export function priceBoard(ctx,W,H){
  ctx.fillStyle='#17372f';ctx.fillRect(0,0,W,H)
  for(let i=0;i<30;i++){ctx.fillStyle='rgba(224,236,224,'+(.01+.025*noise(i))+')';ctx.beginPath();ctx.ellipse(noise(i*3)*W,noise(i*7)*H,90,20,noise(i)*3,0,7);ctx.fill()}
  ctx.fillStyle='#a8472f';ctx.fillRect(0,0,W,H*.2)
  write(ctx,'আজকের দাম',W*.05,H*.145,W*.5,H*.125,{weight:800,color:'#fdf3cf'});write(ctx,'Prices today',W*.95,H*.135,W*.4,H*.07,{align:'right',color:'#f1cfa9'})
  menu.forEach(([bn,en,,price],i)=>{
    const y=H*(.325+i*.155)
    write(ctx,bn,W*.05,y,W*.5,H*.1,{weight:700,color:'#f4f1e2'});write(ctx,en,W*.05,y+H*.052,W*.5,H*.045,{color:'#a9c3b4'})
    ctx.fillStyle='rgba(244,241,226,.35)';for(let x=W*.52;x<W*.76;x+=16)ctx.fillRect(x,y-4,6,3)
    write(ctx,'৳'+bangla(price),W*.95,y+H*.015,W*.2,H*.12,{weight:800,color:'#ffd75a',align:'right'})
  })
  write(ctx,'ডিম: রবি ও বুধবার বাড়তি · দাম বাড়লে তিন দিন আগে লেখা হবে',W/2,H*.945,W*.92,H*.052,{weight:600,color:'#cfe0d4',align:'center'})
}
export function kioskSign(ctx,W,H,cheap){
  ctx.fillStyle=cheap?'#fbf7ea':'#e9e2cc';ctx.fillRect(0,0,W,H)
  write(ctx,'প্রিন্ট · ফটোকপি',W*.04,H*.4,W*.55,H*.27,{weight:800,color:'#1d2a30'});write(ctx,'Print and copy, one page',W*.04,H*.72,W*.55,H*.15,{color:'#6a6f66'})
  write(ctx,cheap?'৳২':'৳৩',W*.96,H*.68,W*.3,H*.62,{weight:800,color:cheap?'#1f6b45':'#8c2f1c',align:'right'})
  if(cheap){ctx.fillStyle='#b3302a';write(ctx,'আগে ৳৩',W*.7,H*.4,W*.2,H*.17,{weight:700,color:'#b3302a',align:'center'});ctx.fillRect(W*.62,H*.345,W*.16,3);write(ctx,'রসিদসহ',W*.7,H*.7,W*.2,H*.17,{weight:700,color:'#1f6b45',align:'center'})}
}
// Roll numbers only. A list on a wall is no place for names.
export function seatList(ctx,W,H,n){
  ctx.fillStyle='#fbf7ea';ctx.fillRect(0,0,W,H);ctx.fillStyle='#1a4a94';ctx.fillRect(0,0,W,H*.15)
  write(ctx,'হলের সিট: অপেক্ষমাণ তালিকা',W*.04,H*.105,W*.92,H*.077,{weight:800,color:'#fff'})
  write(ctx,'আগে আবেদন, আগে সিট। বাদ পড়লে কারণ লেখা থাকবে।',W*.04,H*.213,W*.92,H*.045,{weight:600})
  write(ctx,'First to apply, first to get a bed. Every refusal has its reason beside it.',W*.04,H*.265,W*.92,H*.033,{color:'#6a6f77'})
  for(let k=0;k<2;k++)for(let i=0;i<11;i++){
    const x=W*(.04+k*.48),y=H*(.34+i*.052),r=noise(n*13+k*40+i*7),given=k*11+i<6
    if(i%2===0){ctx.fillStyle='#eee7d2';ctx.fillRect(x-8,y-H*.036,W*.46,H*.05)}
    write(ctx,bangla(k*11+i+1),x,y,40,H*.036,{weight:700});write(ctx,'রোল '+bangla(String(1000+floor(r*8999))),x+W*.055,y,W*.18,H*.036,{weight:600})
    write(ctx,given?'সিট হয়েছে':r>.83?'কাগজ বাকি':'অপেক্ষায়',x+W*.43,y,W*.17,H*.034,{align:'right',weight:700,color:given?'#1f6b45':r>.83?'#b3302a':'#6a6f77'})
  }
  // Somebody has pencilled a question beside it, which is what it is for.
  ctx.save();ctx.translate(W*.56,H*.962);ctx.rotate(-.02);write(ctx,'১৪ নম্বর এখনো কেন অপেক্ষায়?',0,0,W*.42,H*.04,{color:'#4b5a7c'});ctx.restore()
}
// On the pillar of the library, and on a pole at the kerb of TSC.
export function libraryHours(ctx,W,H){
  ctx.fillStyle='#14343a';ctx.fillRect(0,0,W,H);ctx.strokeStyle='#e8b84a';ctx.lineWidth=W*.014;ctx.strokeRect(W*.03,H*.04,W*.94,H*.92)
  write(ctx,'রাত ২টা পর্যন্ত খোলা',W/2,H*.36,W*.88,H*.17,{weight:800,color:'#ffe9b0',align:'center'})
  write(ctx,'Open until 2 am',W/2,H*.55,W*.88,H*.115,{weight:700,color:'#f4eee0',align:'center'})
  write(ctx,'চেয়ার খালি থাকলেই বসুন, লাইন নাই',W/2,H*.75,W*.88,H*.078,{color:'#a9c6c4',align:'center'})
  write(ctx,'Any free chair is yours, no queue',W/2,H*.87,W*.88,H*.058,{color:'#86a3a4',align:'center'})
}
export function busTimes(ctx,W,H,calls){
  ctx.fillStyle='#fbf7ea';ctx.fillRect(0,0,W,H);ctx.fillStyle='#9c2b24';ctx.fillRect(0,0,W,H*.24)
  write(ctx,'রাতের বাস',W/2,H*.135,W*.92,H*.11,{weight:800,color:'#fff',align:'center'});write(ctx,'Late bus',W/2,H*.205,W*.9,H*.05,{color:'#f4cfc6',align:'center'})
  write(ctx,'রাত ৯:৩০',W/2,H*.38,W*.92,H*.115,{weight:800,color:'#1d2a30',align:'center'});write(ctx,'রাত ১০:৩০',W/2,H*.51,W*.92,H*.115,{weight:800,color:'#1d2a30',align:'center'})
  ctx.fillStyle='#9c2b24';ctx.fillRect(W*.1,H*.555,W*.8,H*.006)
  calls.forEach((name,i)=>{
    const y=H*(.63+i*.075)
    ctx.fillStyle='#9c2b24';ctx.beginPath();ctx.arc(W*.2,y-H*.016,H*.013,0,7);ctx.fill();if(i)ctx.fillRect(W*.195,y-H*.085,W*.01,H*.06)
    write(ctx,name,W*.28,y,W*.66,H*.052,{weight:700})
  })
  write(ctx,'পরিচয়পত্র দেখালেই হবে · Show your student card',W/2,H*.95,W*.92,H*.03,{color:'#6a6f66',align:'center'})
}
export {paper,write,face,stampOf}
