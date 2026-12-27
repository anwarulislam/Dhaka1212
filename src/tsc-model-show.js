// What the big screen of the TSC auditorium shows: the title of the talk on a
// printed looking banner, a painted night for poems and plays, the next title
// during a break. All drawn here, for the invented programmes of the hall.
import {bangla,stampOf} from './programme-clock.js'
import {kindOf} from './tsc-board.js'

const face='"Noto Sans Bengali Variable","Noto Sans Bengali","DM Sans Variable",sans-serif'
export const screenSize=[1440,500]
const [W,H]=screenSize
const looks={
  debate:['#0c4a46','#12716a','#f6c453'],lecture:['#123a63','#1f6791','#ffd37a'],forum:['#5c1f2c','#93343a','#ffd98f'],
  film:['#171b26','#2f3a50','#f1d9a4'],welcome:['#17503a','#2c7d58','#ffe08a'],changeover:['#232a3c','#36425e','#ffcf78']
}
const calm=new Set(['poetry','recital','rehearsal','drama'])

// Same item, same picture. Null keeps the screen off.
export function showOf(state){
  const slot=state?.slot,item=slot?.item
  if(!item||item.kind==='night')return null
  if(item.kind!=='changeover')return {key:item.id,kind:item.kind,item}
  const next=state.next
  return next?{key:'next:'+next.item.id+next.start,kind:'changeover',item:next.item,start:next.start}:null
}

function text(c,line,x,y,size,color,{align='left',weight=800,width=W-150,shade=true}={}){
  c.font=weight+' '+size+'px '+face;c.textAlign=align;c.textBaseline='alphabetic'
  // Shrink a long title instead of squeezing its letters together.
  const w=c.measureText(line).width
  if(w>width)c.font=weight+' '+Math.floor(size*width/w)+'px '+face
  if(shade){c.fillStyle='rgba(0,0,0,.32)';c.fillText(line,x+3,y+4)}
  c.fillStyle=color;c.fillText(line,x,y)
}
// A quarter of an alpona: petals and dots around a corner.
function alpona(c,x,y,r,color,turn=0){
  c.save();c.translate(x,y);c.rotate(turn);c.strokeStyle=c.fillStyle=color;c.lineWidth=r*.022;c.lineCap='round'
  for(const [k,n] of [[.34,5],[.62,9],[.9,13]])for(let i=0;i<n;i++){
    const a=(i+.5)/n*Math.PI*.5,p=r*k,s=r*.125
    c.save();c.rotate(a);c.translate(p,0)
    c.beginPath();c.moveTo(-s,0);c.quadraticCurveTo(0,-s*.75,s,0);c.quadraticCurveTo(0,s*.75,-s,0);c.stroke()
    c.beginPath();c.arc(s*1.45,0,r*.014,0,7);c.fill();c.restore()
  }
  for(const k of [.2,.48,.76,1.04]){c.beginPath();c.arc(0,0,r*k,0,Math.PI/2);c.stroke()}
  c.restore()
}
function banner(c,{kind,item,start}){
  const [a,b,gold]=looks[kind]||looks.lecture,g=c.createLinearGradient(0,0,W,H)
  g.addColorStop(0,a);g.addColorStop(.62,b);g.addColorStop(1,a);c.fillStyle=g;c.fillRect(0,0,W,H)
  c.save();c.beginPath();c.rect(0,0,W,H);c.clip()
  alpona(c,0,0,250,'rgba(255,248,226,.34)');alpona(c,W,H,330,'rgba(255,248,226,.34)',Math.PI)
  c.restore()
  // A woven border along the foot.
  for(let i=0;i<72;i++){
    const x=i*20;c.fillStyle=i%2?gold:'#f8efdc'
    c.beginPath();c.moveTo(x,H);c.lineTo(x+10,H-17);c.lineTo(x+20,H);c.fill()
  }
  c.fillStyle=gold;c.fillRect(0,H-24,W,4)
  const mid=W/2,pick=(bn,en)=>{text(c,bn,mid,86,41,gold,{align:'center',weight:700});text(c,en,mid,124,24,'rgba(255,248,230,.84)',{align:'center',weight:600,shade:false})}
  if(kind==='welcome'){
    pick('টিএসসি মিলনায়তন','TSC Auditorium')
    text(c,item.bn,mid,278,150,'#fffaf0',{align:'center'});text(c,item.en,mid,356,56,gold,{align:'center',weight:600})
    return
  }
  if(kind==='changeover')pick('এরপর  ·  '+bangla(stampOf(start)),'Up next  ·  '+stampOf(start))
  else{const [bn,en]=kindOf(item);pick('টিএসসি মিলনায়তন  ·  '+bn,'TSC Auditorium  ·  '+en)}
  text(c,item.bn,mid,274,118,'#fffaf0',{align:'center',width:W-330})
  text(c,item.en,mid,346,50,gold,{align:'center',weight:600,width:W-330})
  if(kind==='changeover')text(c,'ফোনটা নীরব রাখুন  ·  Please silence your phone',mid,424,27,'rgba(255,248,230,.8)',{align:'center',weight:600,shade:false})
}
// Night over the river: a painted flat more than a slide.
function night(c,{kind,item}){
  const g=c.createLinearGradient(0,0,0,H),warm=kind==='drama'
  g.addColorStop(0,warm?'#171233':'#0f1a3d');g.addColorStop(.62,warm?'#5a2a4d':'#33407a');g.addColorStop(.63,warm?'#241834':'#182552');g.addColorStop(1,'#0a0e22')
  c.fillStyle=g;c.fillRect(0,0,W,H)
  let n=7;const r=()=>(n=n*16807%2147483647)/2147483647
  for(let i=0;i<130;i++){c.fillStyle='rgba(255,246,220,'+(.2+.6*r())+')';c.beginPath();c.arc(r()*W,r()*H*.55,.8+1.5*r(),0,7);c.fill()}
  const mx=W*.76,my=H*.27,halo=c.createRadialGradient(mx,my,20,mx,my,230)
  halo.addColorStop(0,'rgba(255,236,190,.5)');halo.addColorStop(1,'rgba(255,236,190,0)');c.fillStyle=halo;c.fillRect(0,0,W,H)
  c.fillStyle='#fff0cf';c.beginPath();c.arc(mx,my,57,0,7);c.fill()
  c.fillStyle='rgba(206,176,128,.35)';for(const [x,y,s] of [[-18,-12,13],[14,16,18],[21,-20,8]]){c.beginPath();c.arc(mx+x,my+y,s,0,7);c.fill()}
  for(let i=0;i<34;i++){c.fillStyle='rgba(255,232,184,'+(.5-.012*i)+')';const y=H*.645+i*5,w=(14+i*2.6)*(.5+r());c.fillRect(mx-w/2+(r()-.5)*24,y,w,2.4)}
  // The far bank, with palms and tin roofs.
  c.fillStyle='#0b0f24';c.beginPath();c.moveTo(0,H*.63)
  for(let x=0;x<=W;x+=30)c.lineTo(x,H*.63-12-15*Math.abs(Math.sin(x*.013)+.5*Math.sin(x*.041)))
  c.lineTo(W,H*.64);c.lineTo(0,H*.64);c.fill()
  for(const [x,h] of [[930,64],[968,82],[1300,72],[1345,58],[700,54]]){
    c.lineWidth=4;c.strokeStyle='#0b0f24';c.beginPath();c.moveTo(x,H*.62);c.quadraticCurveTo(x+7,H*.62-h*.6,x+2,H*.62-h);c.stroke()
    for(let i=0;i<8;i++){const a=i/8*6.283,q=h*.36;c.lineWidth=3;c.beginPath();c.moveTo(x+2,H*.62-h);c.quadraticCurveTo(x+2+Math.cos(a)*q*.6,H*.62-h-q*.35+Math.sin(a)*q*.3,x+2+Math.cos(a)*q,H*.62-h+Math.sin(a)*q*.6+4);c.stroke()}
  }
  // One boat with a lamp under its hood.
  const bx=W*.62,by=H*.8;c.fillStyle='#060817'
  c.beginPath();c.moveTo(bx-105,by-16);c.quadraticCurveTo(bx,by+28,bx+112,by-22);c.quadraticCurveTo(bx,by+6,bx-105,by-16);c.fill()
  c.beginPath();c.moveTo(bx-36,by-2);c.quadraticCurveTo(bx-30,by-42,bx+4,by-42);c.quadraticCurveTo(bx+36,by-40,bx+42,by-4);c.fill()
  c.fillStyle='#ffc561';c.beginPath();c.arc(bx+45,by-13,5,0,7);c.fill()
  const glow=c.createRadialGradient(bx+45,by-13,2,bx+45,by-13,60);glow.addColorStop(0,'rgba(255,190,90,.6)');glow.addColorStop(1,'rgba(255,190,90,0)');c.fillStyle=glow;c.fillRect(bx-40,by-90,170,150)
  text(c,item.bn,86,H*.4,96,'#fff4dc',{width:W*.55});text(c,item.en,90,H*.4+58,40,'rgba(255,214,150,.95)',{weight:600,width:W*.55})
  text(c,kindOf(item).join('  ·  '),90,86,29,'rgba(255,246,226,.75)',{weight:600,shade:false})
}
function film(c,show){
  banner(c,show)
  c.fillStyle='#0b0c10';c.fillRect(0,0,W,46);c.fillRect(0,H-46,W,46)
  c.fillStyle='#d8d2c2';for(let i=0;i<30;i++)for(const y of [13,H-33]){c.beginPath();c.roundRect(i*48+12,y,25,20,4);c.fill()}
}
export function drawShow(c,show){
  c.save();c.clearRect(0,0,W,H)
  if(!show){c.fillStyle='#000';c.fillRect(0,0,W,H)}
  else if(calm.has(show.kind))night(c,show)
  else if(show.kind==='film')film(c,show)
  else banner(c,show)
  c.restore()
}
