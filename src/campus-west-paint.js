// Everything that is written or painted at Kala Bhaban, the library, Charukala
// and Hakim Chattar and changes too often or is too fine for the landmark kit:
// papers on the notice boards, chalk on the black board, the plaque at
// Bottola, the backs of books, animals on the wall of Charukala, and the masks
// of the weeks before Boishakh. All drawn here, after nobody's artwork. That
// the wall of Charukala is yellow with animals on it is in photographs of 2016
// and 2020, which animals and how they look is ours.
import {face,paper,write} from './ducsu-art.js'
import {lessonBoard,notices,oldBooks,plaque} from './campus-west-lines.js'

const {PI,cos,floor,sin}=Math,TAU=PI*2
const noise=n=>{const x=sin(n*127.1+311.7)*43758.5453;return x-floor(x)}
const oval=(c,x,y,w,h,col,turn=0)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,turn,0,TAU);c.fill()}
const shape=(c,points,col,line,w=3)=>{c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();if(col){c.fillStyle=col;c.fill()}if(line){c.strokeStyle=line;c.lineWidth=w;c.stroke()}}
const curve=(c,points,col,w)=>{c.beginPath();c.moveTo(...points[0]);for(let i=1;i<points.length-1;i++){const [x,y]=points[i],[u,v]=points[i+1];c.quadraticCurveTo(x,y,i===points.length-2?u:(x+u)/2,i===points.length-2?v:(y+v)/2)}c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.stroke()}

// ---- paper on cork: five in a row, two rows
export const noticeCells=[5,2]
export function noticeSheet(){
  const w=256,h=340,[canvas,c]=paper(w*5,h*2)
  notices.forEach((n,i)=>{
    const x=i%5*w,y=floor(i/5)*h,light=n.ink>'#c'
    c.fillStyle=n.paper;c.fillRect(x,y,w,h)
    // Creases and a curled corner.
    c.fillStyle='rgba(60,40,20,.05)';c.fillRect(x,y+h*.49,w,3);c.fillRect(x+w*.5,y,2,h)
    c.strokeStyle=n.ink;c.globalAlpha=light?.55:.3;c.lineWidth=3;c.strokeRect(x+11,y+11,w-22,h-22);c.globalAlpha=1
    let at=write(c,n.bn,x+w/2,y+58,w-44,32,{weight:800,color:n.ink,align:'center',lead:1.2})
    c.fillStyle=n.ink;c.fillRect(x+w/2-26,at-18,52,3)
    at=write(c,n.text,x+24,at+18,w-46,20.5,{weight:500,color:n.ink,lead:1.36})
    if(n.id==='cat')for(const k of [0,1,2]){const u=x+66+k*62,v=y+h-44;oval(c,u,v,17,14,['#3b3230','#d98a3d','#8f8a86'][k]);for(const s of [-1,1]){shape(c,[[u+s*15,v-4],[u+s*12,v-22],[u+s*3,v-12]],['#3b3230','#d98a3d','#8f8a86'][k]);oval(c,u+s*6,v-2,2.4,3,'#fff7d6')}}
    if(n.id==='umbrella'){const u=x+w/2,v=y+h-34;c.fillStyle=n.ink;c.beginPath();c.arc(u,v,30,PI,0);c.fill();curve(c,[[u,v],[u,v+14],[u+2,v+20],[u+10,v+16]],n.ink,4)}
    if(n.id==='tuition')for(let k=0;k<7;k++){c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=1.5;c.beginPath();c.moveTo(x+14+k*32.5,y+h-52);c.lineTo(x+14+k*32.5,y+h);c.stroke()}
    oval(c,x+w/2,y+15,6,6,['#c8322b','#2b6fc8','#d9a51e'][i%3])
  })
  return canvas
}
export function blackboard(){
  const [canvas,c]=paper(1024,328)
  c.fillStyle='#21372f';c.fillRect(0,0,1024,328)
  // What was wiped away is still there a little.
  for(let i=0;i<60;i++){c.fillStyle='rgba(220,235,225,'+(.012+.02*noise(i))+')';c.save();c.translate(noise(i*3)*1024,noise(i*5)*328);c.rotate(-.3+.5*noise(i*7));c.fillRect(-120,-9,240,18+20*noise(i));c.restore()}
  const chalk='#eef3ea'
  write(c,lessonBoard.title,46,62,700,42,{weight:700,color:chalk});c.fillStyle=chalk;c.globalAlpha=.7;c.fillRect(46,78,330,3);c.globalAlpha=1
  lessonBoard.rows.forEach((t,i)=>write(c,t,i===1?86:46,136+i*52,900,36,{weight:500,color:i===0?'#ffe39a':chalk}))
  write(c,lessonBoard.home,46,302,900,25,{weight:500,color:'#bfe0ff'})
  // Lines between the parts of the sentence.
  c.strokeStyle='#ffe39a';c.lineWidth=2.5;for(const x of [106,196,300]){c.beginPath();c.moveTo(x,146);c.lineTo(x+6,162);c.stroke()}
  curve(c,[[720,220],[760,150],[830,150],[868,216]],'#f2b8b0',4);curve(c,[[868,216],[852,206],[846,200]],'#f2b8b0',4);curve(c,[[868,216],[874,200],[876,194]],'#f2b8b0',4)
  write(c,'বই পড়ি আমি',700,262,300,30,{color:'#f2b8b0'})
  return canvas
}
export function plaqueStone(){
  const [canvas,c]=paper(512,640)
  c.fillStyle='#474a47';c.fillRect(0,0,512,640)
  for(let i=0;i<500;i++){c.fillStyle='rgba('+(noise(i)>.5?'255,255,255':'0,0,0')+',.05)';c.fillRect(noise(i*3)*512,noise(i*7)*640,3+5*noise(i),2)}
  c.strokeStyle='#b9b2a0';c.lineWidth=4;c.strokeRect(18,18,476,604)
  write(c,plaque.title,256,96,440,62,{weight:800,color:'#f2ead4',align:'center'})
  const at=write(c,plaque.bn,44,156,428,25,{color:'#efe7d2',lead:1.42})
  write(c,plaque.en,44,at+18,428,17.5,{color:'#cfc8b4',lead:1.36})
  return canvas
}
// ---- five shelves of books, one per frame: 150 titles in one go stop the
// picture. Whole sizes of the letters, so that each is made only once.
const cloth=['#7a2f2a','#2f4d42','#2d3f59','#b0925c','#6d4a2c','#4a3b60','#d8cba6','#86321f','#1f5b66','#93814b','#3a3a3a','#a34a56']
export function* bookWall(){
  const [canvas,c]=paper(1024,512),row=512/5
  c.fillStyle='#22170f';c.fillRect(0,0,1024,512)
  for(let r=0;r<5;r++){
   if(r)yield true
   for(let x=4,i=0;x<1018;i++){
    const k=r*97+i,w=9+15*noise(k),h=row*(.62+.26*noise(k*3)),y=(r+1)*row-7,col=cloth[floor(noise(k*5)*cloth.length)]
    if(noise(k*11)>.94){x+=w*1.6;continue}
    // Some lean, some lie flat on top of others.
    const lean=noise(k*13)>.93?.13:0
    c.save();c.translate(x,y);c.rotate(lean)
    c.fillStyle=col;c.fillRect(0,-h,w-1.2,h);c.fillStyle='rgba(255,255,255,.14)';c.fillRect(1,-h,2,h);c.fillStyle='rgba(0,0,0,.24)';c.fillRect(w-3.4,-h,2.2,h)
    c.fillStyle=noise(k*17)>.4?'rgba(240,220,170,.85)':'rgba(30,20,12,.55)';c.fillRect(2.4,-h*.82,w-6,3);c.fillRect(2.4,-h*.24,w-6,2)
    if(w>13&&noise(k*19)>.35){c.save();c.translate(w*.62,-h*.34);c.rotate(-PI/2);c.fillStyle='rgba(245,232,200,.9)';c.font='600 '+Math.round(w*.52)+'px '+face;c.textAlign='left';c.fillText(['নদীর নাম','পুরোনো শহর','বর্ষার চিঠি','অঙ্কের গল্প','মেঘের দিন','দূরের ট্রেন','ব্যাকরণ','ইতিহাস'][floor(noise(k*23)*8)],0,0,h*.44);c.restore()}
    c.restore();x+=w+(lean?h*.13:0)
   }
  }
  return canvas
}
// Covers of the old books of campus-west-lines.js.
export const coverCells=[4,2]
export function coverSheet(){
  const w=160,h=230,[canvas,c]=paper(w*4,h*2)
  oldBooks.forEach(({bn:name,back,ink},i)=>{
    const x=i%4*w,y=floor(i/4)*h
    c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.fillStyle=back;c.fillRect(x,y,w,h);c.fillStyle='rgba(0,0,0,.22)';c.fillRect(x,y,9,h)
    c.strokeStyle=ink;c.globalAlpha=.55;c.lineWidth=2;c.strokeRect(x+17,y+10,w-28,h-20);c.globalAlpha=1
    write(c,name,x+w/2+4,y+50,w-34,25,{weight:800,color:ink,align:'center',lead:1.15})
    c.save();c.translate(x+w/2+4,y+142);const k=i%4
    if(k===0){curve(c,[[-46,18],[-20,0],[6,20],[46,2]],ink,7);curve(c,[[-46,38],[-20,20],[6,40],[46,22]],ink,5)}
    if(k===1){for(let j=0;j<4;j++){c.fillStyle=ink;const t=22+18*noise(i*7+j);c.fillRect(-44+j*23,34-t,17,t)}oval(c,24,-24,12,12,ink)}
    if(k===2){for(let j=0;j<9;j++)curve(c,[[-40+j*10,-20+8*(j%3)],[-44+j*10,-4+8*(j%3)],[-46+j*10,8+8*(j%3)]],ink,3)}
    if(k===3)for(let j=0;j<4;j++){c.fillStyle=ink;c.fillRect(-36,-14+j*14,72-14*(j%2),4)}
    c.restore();c.fillStyle=ink;c.globalAlpha=.8;c.fillRect(x+w/2-20,y+h-28,48,4);c.globalAlpha=1
    // Worn corners.
    for(let j=0;j<14;j++){c.fillStyle='rgba(255,245,220,.13)';c.beginPath();c.arc(x+(j%2?w:9),y+h*noise(i*31+j),5+12*noise(j*7+i),0,TAU);c.fill()}
    c.restore()
  })
  return canvas
}
// ---- the painted wall, two stretches of about nine metres
export const wallSize=[2048,264]
function flower(c,x,y,r,col,mid='#f4e3b0'){for(let i=0;i<7;i++)oval(c,x+cos(i*TAU/7)*r*.62,y+sin(i*TAU/7)*r*.62,r*.36,r*.36,col);oval(c,x,y,r*.32,r*.32,mid)}
function tiger(c,x,y,s,col='#d3452a'){
  const p=(u,v)=>[x+u*s,y+v*s],ink='#221a18'
  shape(c,[p(-1.1,-.2),p(-.7,-.62),p(.5,-.62),p(.95,-.3),p(.95,.05),p(-1.1,.1)],col)
  oval(c,...p(-.2,-.28),s*.98,s*.36,col)
  for(const u of [-.98,-.62,.42,.76]){shape(c,[p(u-.13,-.1),p(u+.13,-.1),p(u+.11,.55),p(u-.12,.55)],col);oval(c,...p(u-.05,.55),s*.17,s*.09,col)}
  curve(c,[p(.95,-.3),p(1.5,-.5),p(1.45,-1.05),p(1.12,-1.0)],col,s*.15)
  oval(c,...p(-1.22,-.55),s*.42,s*.4,col);for(const k of [-1,1])oval(c,...p(-1.22+k*.3,-.92),s*.13,s*.14,col)
  for(const k of [-1,1]){oval(c,...p(-1.22+k*.16,-.62),s*.1,s*.12,'#f7ecc9');oval(c,...p(-1.22+k*.16,-.6),s*.045,s*.06,ink)}
  oval(c,...p(-1.22,-.4),s*.07,s*.05,ink);curve(c,[p(-1.4,-.32),p(-1.22,-.2),p(-1.04,-.32)],ink,s*.035)
  for(const k of [-1,1])for(const j of [0,1])curve(c,[p(-1.22+k*.2,-.38+j*.06),p(-1.22+k*.42,-.42+j*.1),p(-1.22+k*.62,-.4+j*.16)],ink,s*.018)
  for(let i=0;i<8;i++)curve(c,[p(-.75+i*.21,-.62),p(-.68+i*.21,-.4),p(-.78+i*.21,-.18)],ink,s*.06)
}
function bird(c,x,y,s,col,dir=1){
  const p=(u,v)=>[x+u*s*dir,y+v*s]
  shape(c,[p(-.55,0),p(-1.25,-.3),p(-1.2,.02),p(-1.3,.28)],col);oval(c,x,y,s*.68,s*.4,col);oval(c,...p(.62,-.38),s*.27,s*.27,col)
  shape(c,[p(.84,-.46),p(1.18,-.34),p(.84,-.28)],'#e0622a');oval(c,...p(.68,-.42),s*.07,s*.07,'#fff6da');oval(c,...p(.69,-.42),s*.035,s*.035,'#1d1a18')
  for(let i=0;i<4;i++)curve(c,[p(-.42+i*.18,-.18),p(-.34+i*.18,.08),p(-.46+i*.18,.24)],'#f6e6b8',s*.05)
  for(const k of [-.08,.14])curve(c,[p(k,.36),p(k,.55),p(k+.02,.72)],'#1d1a18',s*.045)
}
function cat(c,x,y,s,col){
  const p=(u,v)=>[x+u*s,y+v*s]
  oval(c,...p(0,.2),s*.42,s*.5,col);oval(c,...p(0,-.45),s*.34,s*.3,col);for(const k of [-1,1]){shape(c,[p(k*.32,-.5),p(k*.28,-.95),p(k*.06,-.68)],col);oval(c,...p(k*.13,-.48),s*.075,s*.095,'#f2e27a');oval(c,...p(k*.13,-.48),s*.028,s*.08,'#171514')}
  curve(c,[p(.36,.5),p(.85,.45),p(.8,-.1),p(.62,-.2)],col,s*.11);shape(c,[p(-.05,-.36),p(.05,-.36),p(0,-.3)],'#e08a8a')
}
function fish(c,x,y,s,col){
  const p=(u,v)=>[x+u*s,y+v*s]
  shape(c,[p(.6,0),p(1.05,-.34),p(1.0,.34)],col);oval(c,x,y,s*.75,s*.38,col);for(let i=0;i<4;i++)curve(c,[p(-.25+i*.22,-.24),p(-.12+i*.22,0),p(-.25+i*.22,.24)],'#f6e6b8',s*.05)
  oval(c,...p(-.46,-.08),s*.08,s*.08,'#fff6da');oval(c,...p(-.47,-.08),s*.035,s*.035,'#1d1a18')
}
export function animalWall(){
  const [w,h]=wallSize,[canvas,c]=paper(w,h*2)
  for(const row of [0,1]){
    c.save();c.beginPath();c.rect(0,row*h,w,h);c.clip();c.translate(0,row*h)
    c.fillStyle='#eeb11e';c.fillRect(0,0,w,h)
    for(let i=0;i<150;i++){c.fillStyle='rgba(120,70,10,'+.05*noise(i+row*200)+')';c.fillRect(noise(i*3)*w,noise(i*7)*h,40+90*noise(i),3+16*noise(i*5))}
    // A border of leaves along the foot.
    for(let i=0;i<64;i++){const x=i*32.4+8;curve(c,[[x,h],[x+4,h-22],[x+14,h-34]],'#2f7a45',5);oval(c,x+18,h-36,10,5,'#2f7a45',-.7);oval(c,x+2,h-24,9,4.5,'#3f8d4c',.7)}
    if(!row){
      tiger(c,330,150,104);flower(c,620,66,40,'#c8322b');cat(c,770,156,86,'#25211f');bird(c,1010,120,92,'#2b62a8');flower(c,1210,176,36,'#2b62a8','#f7e08a')
      tiger(c,1500,152,98,'#1f5fa0');fish(c,1800,96,78,'#c8322b');flower(c,1950,170,34,'#8c2f6b')
    }else{
      bird(c,170,130,88,'#23211f',-1);flower(c,350,90,38,'#8c2f6b');fish(c,540,150,92,'#1f7a5a');cat(c,760,158,84,'#c8322b');tiger(c,1090,150,102,'#e0702a');flower(c,1370,80,42,'#2b62a8')
      bird(c,1560,128,92,'#b3322b');bird(c,1790,150,70,'#1f7a5a',-1);flower(c,1950,74,34,'#c8322b')
    }
    c.restore()
  }
  return canvas
}
// ---- masks, painted paper on a cut board: four in a row, two rows
export const maskCells=[4,2]
export function maskSheet(){
  const s=256,[canvas,c]=paper(s*4,s*2),ink='#1d1816',cream='#f8efd6'
  const eyes=(x,y,d,r,col='#f7e08a')=>{for(const k of [-1,1]){oval(c,x+k*d,y,r*1.5,r*1.5,cream);oval(c,x+k*d,y,r*1.15,r*1.15,col);oval(c,x+k*d,y,r*.6,r*.6,ink);oval(c,x+k*d-r*.2,y-r*.25,r*.18,r*.18,'#fff')}}
  const dots=(x,y,r,n,col,q=5)=>{for(let i=0;i<n;i++)oval(c,x+r*cos(i*TAU/n),y+r*sin(i*TAU/n),q,q,col)}
  const draw=[
    (x,y)=>{ // owl
      for(const k of [-1,1])shape(c,[[x+k*40,y-86],[x+k*98,y-116],[x+k*92,y-44]],'#c8322b');oval(c,x,y,104,106,'#c8322b');oval(c,x,y+20,78,82,'#f0a81e');eyes(x,y-26,44,24,'#f7e08a');shape(c,[[x-15,y+4],[x+15,y+4],[x,y+46]],'#e0622a',ink)
      for(let r=0;r<3;r++)for(let i=0;i<4-r;i++)oval(c,x+(i-(3-r)/2)*30,y+56+r*17,10,7,'#1f7a5a');dots(x,y,96,22,cream,4)},
    (x,y)=>{ // tiger
      for(const k of [-1,1]){oval(c,x+k*78,y-80,32,32,'#e8892a');oval(c,x+k*78,y-80,16,16,cream)}oval(c,x,y,106,100,'#e8892a');oval(c,x,y+44,58,42,cream);eyes(x,y-22,46,19,'#9fd06a');shape(c,[[x-20,y+18],[x+20,y+18],[x,y+40]],ink)
      for(const k of [-1,1]){for(let i=0;i<3;i++)curve(c,[[x+k*102,y-30+i*28],[x+k*78,y-24+i*27],[x+k*62,y-26+i*26]],ink,9);curve(c,[[x,y+40],[x+k*16,y+62],[x+k*34,y+52]],ink,5)}for(let i=-1;i<2;i++)curve(c,[[x+i*24,y-98],[x+i*18,y-72],[x+i*20,y-58]],ink,9);shape(c,[[x-26,y+64],[x-14,y+62],[x-20,y+84]],'#fff');shape(c,[[x+26,y+64],[x+14,y+62],[x+20,y+84]],'#fff')},
    (x,y)=>{ // king
      shape(c,[[x-88,y-50],[x-96,y-118],[x-50,y-84],[x,y-124],[x+50,y-84],[x+96,y-118],[x+88,y-50]],'#f0b523',ink);dots(x,y-72,10,3,'#c8322b',6);oval(c,x,y+18,84,96,'#d98a5a');eyes(x,y-8,36,17,'#fff7d6');for(const k of [-1,1]){curve(c,[[x+k*14,y-42],[x+k*38,y-54],[x+k*64,y-36]],ink,9);curve(c,[[x,y+54],[x+k*40,y+40],[x+k*74,y+68]],ink,15);oval(c,x+k*52,y+38,15,12,'#d3452a')}curve(c,[[x,y-6],[x-10,y+30],[x+8,y+34]],ink,5);curve(c,[[x-20,y+80],[x,y+90],[x+20,y+80]],'#b3262e',9)},
    (x,y)=>{ // queen
      oval(c,x,y-14,102,104,ink);oval(c,x,y+16,82,92,'#e3a06e');eyes(x,y-6,36,16,'#fff7d6');for(const k of [-1,1]){curve(c,[[x+k*14,y-38],[x+k*38,y-50],[x+k*62,y-34]],ink,7);oval(c,x+k*92,y+36,13,20,'#f0b523');oval(c,x+k*50,y+38,14,11,'#e0622a')}oval(c,x,y-50,12,12,'#c8322b');curve(c,[[x,y-2],[x-8,y+28],[x+8,y+32]],ink,4);oval(c,x,y+66,24,10,'#b3262e');for(let i=-3;i<4;i++)flower(c,x+i*27,y-92+i*i*3.4,17,i%2?'#f6f1e4':'#e0622a','#f0b523')},
    (x,y)=>{ // sun
      for(let i=0;i<16;i++){const a=i*TAU/16;shape(c,[[x+84*cos(a-.17),y+84*sin(a-.17)],[x+84*cos(a+.17),y+84*sin(a+.17)],[x+122*cos(a),y+122*sin(a)]],i%2?'#c8322b':'#f0b523')}oval(c,x,y,88,88,'#f0a81e');eyes(x,y-16,33,16,'#fff7d6');curve(c,[[x-34,y+32],[x,y+58],[x+34,y+32]],'#b3262e',10);for(const k of [-1,1])oval(c,x+k*50,y+24,14,12,'#d3452a')},
    (x,y)=>{ // crow
      oval(c,x-10,y,92,88,'#23303c');shape(c,[[x+50,y-26],[x+124,y+6],[x+48,y+30]],'#e0a92c',ink);oval(c,x+16,y-24,26,26,cream);oval(c,x+20,y-24,13,13,ink);for(let i=0;i<4;i++)curve(c,[[x-88+i*22,y+18+i*8],[x-66+i*22,y+42+i*5],[x-46+i*22,y+30+i*6]],'#5fa0c0',7);flower(c,x-52,y-34,24,'#c8322b')},
    (x,y)=>{ // fish
      shape(c,[[x+58,y],[x+122,y-62],[x+116,y+62]],'#1f7a5a',ink);oval(c,x-20,y,98,64,'#2b8a9c');for(let i=0;i<4;i++)curve(c,[[x-30+i*28,y-46+i*3],[x-14+i*28,y],[x-30+i*28,y+46-i*3]],'#f7e08a',7);oval(c,x-74,y-12,19,19,cream);oval(c,x-76,y-12,9,9,ink);curve(c,[[x-112,y+20],[x-92,y+26],[x-84,y+18]],ink,5)},
    (x,y)=>{ // cat
      for(const k of [-1,1])shape(c,[[x+k*30,y-74],[x+k*88,y-116],[x+k*92,y-30]],'#6a3d7c');oval(c,x,y,100,90,'#6a3d7c');eyes(x,y-12,42,21,'#a8d86a');oval(c,x,y+38,40,28,cream);shape(c,[[x-13,y+18],[x+13,y+18],[x,y+34]],'#e08a8a');for(const k of [-1,1])for(let i=0;i<3;i++)curve(c,[[x+k*26,y+36+i*8],[x+k*62,y+32+i*12],[x+k*98,y+34+i*16]],cream,3.5);flower(c,x,y-60,22,'#f0a81e')}
  ]
  draw.forEach((d,i)=>d(i%4*s+s/2,floor(i/4)*s+s/2+4))
  return canvas
}
