import {acts,appealFrame,pigments} from './city-games-state.js'
const tau=Math.PI*2,cream='#fff3d1',ink='#112935',gold='#ffbf52',coral='#ee573a',mint='#69e5ba'
const rect=(c,x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h)}
function dot(c,x,y,r,t,ry=r){
  c.beginPath();c.ellipse(x,y,r,ry,0,0,tau);c.fillStyle=t;c.fill()
}
function poly(c,color,...p){
  c.fillStyle=color;c.beginPath()
  for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
  c.closePath();c.fill()
}
function line(c,x,y,u,v,w,t){
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=t;c.lineWidth=w;c.stroke()
}
function label(c,x,y,s,size=22,color=cream,align='left'){
  c.fillStyle=color;c.font='700 '+size+'px "Barlow Condensed","Noto Sans Bengali",sans-serif'
  c.textAlign=align;c.fillText(s,x,y)
}
function sky(c,a,b,h=440){
  const sky=c.createLinearGradient(0,0,0,h)
  sky.addColorStop(0,a);sky.addColorStop(1,b)
  rect(c,0,0,800,440,sky)
}
function rooftops(c,y,color,offset,night=false){
  for(let i=-1;i<20;i++){
    const x=i*49+offset,top=y+38*Math.sin(i*95+offset)
    rect(c,x,top,51,440-top,color)
    rect(c,x-2,top,54,5,color)
    if(i%3===0){
      rect(c,x+14,top-17,21,17,color);dot(c,x+24,top-17,10,color,4)
      line(c,x+38,top,x+38,top-38,2,color)
    }
    for(let j=0;j<6;j++)for(let k=0;k<3;k++)rect(c,x+6+14*k,top+10+21*j,8,11,
      night&&(j*7+k*13+i*26)%5===0?'#fdbc6199':'#0b203729')
  }
}
function kite(c,x,y,r,color,tilt){
  c.save();c.translate(x,y);c.rotate(tilt);c.scale(r,r)
  poly(c,color,0,-1,1,0,0,1.23,-1,0)
  poly(c,'#19213f52',0,-1,1,0,0,1.23)
  poly(c,cream,-1,0,-.34,-.66,-.4,-.23)
  poly(c,cream,1,0,.34,-.66,.4,-.23)
  line(c,0,-1,0,1.23,.033,ink)
  c.beginPath();c.moveTo(-1,0);c.quadraticCurveTo(0,-.63,1,0);c.stroke()
  poly(c,color,0,1.17,-.29,1.58,.31,1.53)
  c.restore()
}
function gauge(c,caption,value,lo,hi){
  rect(c,0,370,800,70,'#061927eb')
  label(c,25,412,caption,24)
  rect(c,227,398,480,9,'#52626c')
  rect(c,227+480*lo,396,480*(hi-lo),13,gold)
  dot(c,227+480*Math.min(1,Math.max(0,value)),403,12,cream)
  label(c,775,412,Math.round(value*100)+'%',22,cream,'right')
}
function flight(c,r){
  sky(c,'#5583a3','#f6bb85',310)
  dot(c,628,139,61,'#ffdea2')
  rooftops(c,286,'#946269',7)
  rooftops(c,327,'#503e52',25)
  for(let j=0;j<7;j++)kite(c,63+j*108,84+50*Math.sin(j*6.9+r.time*.78),8+j%4,
    [mint,ink,cream,coral][j%4],Math.sin(j*17+r.time*.76))
  const x=300+r.wind*65,y=232-124*r.tension+12*Math.sin(3*r.time)
  const u=680-347*r.phase,v=208-74*r.phase+22*Math.cos(r.time*2.6)
  line(c,108,373,x,y,2.4,cream)
  line(c,745,378,u,v,2.4,ink)
  kite(c,x,y,48,gold,.5*r.wind)
  kite(c,u,v,38,coral,-.24+.22*Math.cos(r.time*2))
  rect(c,22,16,203,44,ink)
  label(c,36,46,'Wind  '+(r.wind>0?'→':'←')+'   '+Math.round(Math.abs(r.wind)*22)+' km/h',23)
  rect(c,20,314,364,42,ink);label(c,34,342,'Pass',21)
  rect(c,88,330,260,8,'#426571')
  rect(c,88,330,260*r.phase,8,cream)
  label(c,770,342,'In gold   '+Math.min(r.progress,2.2).toFixed(1)+' / 2.2 s',23,cream,'right')
  gauge(c,'Line tension',r.tension,.44,.76)
}
function appeal(c,r){
  sky(c,'#648493','#ffe3a8',157)
  for(let row=0;row<4;row++){
    rect(c,0,46+row*23,800,22,'#29404b')
    for(let i=0;i<45;i++)dot(c,14+i*18,49+row*23,6,['#8dbdba',coral,gold,cream,'#293643'][(row*11+i*17)%5])
  }
  rect(c,0,122,800,40,'#134a49')
  for(let i=0;i<4;i++)label(c,15+i*215,148,'মিরপুর   /   MIRPUR',20,cream)
  rect(c,0,162,800,279,'#558761')
  for(let i=0;i<5;i++)poly(c,'#143c3621',i*180,162,90+i*180,162,70+i*180,440,i*180-90,440)
  const {x,y,rope,shoe}=appealFrame(r)
  line(c,rope+32,162,rope-10,440,9,cream)
  for(let i=0;i<8;i++)line(c,rope+32-i*5.25,166+i*35,rope+30-i*5.25,179+i*35,9,coral)
  dot(c,572,363,108,'#0c3f3499',13)
  c.lineCap='round'
  line(c,588,237,543,260,35,'#183452')
  line(c,543,260,559,351,29,'#183452')
  line(c,601,232,646,264,34,'#26415f')
  line(c,646,264,shoe,350,29,'#213858')
  for(const xx of [556,shoe]){
    rect(c,xx-30,345,47,17,cream);dot(c,xx-29,354,10,cream,8)
    line(c,xx-29,364,xx+15,364,5,ink)
  }
  poly(c,'#f08a39',535,163,580,154,627,229,574,255)
  line(c,536,163,575,155,20,ink)
  dot(c,535,127,28,'#a5613d',34)
  dot(c,536,109,30,ink,21);rect(c,484,105,76,8,ink)
  const close=Math.min(1,Math.max(0,(r.phase-.73)*14))
  line(c,544,179,524,217,19,'#f5a844')
  line(c,524,217,524,243+23*close,14,'#a5613d')
  line(c,570,183,559,229,27,'#ed8632')
  line(c,559,229,516,293,19,'#a5613d')
  dot(c,516,300,27,cream,11)
  dot(c,524,243+23*close,24,cream,10)
  dot(c,x,370,12,'#143b3055',4)
  dot(c,x,y,12,'#bc182b');line(c,x-5,y-10,x+5,y+10,2.5,cream)
  rect(c,16,17,220,39,ink);dot(c,36,36,6,coral)
  label(c,54,44,(r.replay===1?'REPLAY':r.replay?'SLOW MOTION':'STILL')+'   '+Math.round(100*r.phase)+'%',22)
  rect(c,0,391,800,49,ink)
  label(c,400,423,'MIRPUR   /   BOUNDARY CAMERA',20,cream,'center')
}
function river(c,r){
  const t=r.time,bite=r.phase==='cast'&&r.time>=r.bite,pull=r.phase==='line'
  sky(c,'#626b93','#ffbb85',182)
  dot(c,203,131,67,'#ffd485')
  rooftops(c,163,'#655468',31)
  rect(c,0,197,800,243,'#27677a')
  for(let i=0;i<84;i++){
    const x=(431*i+Math.sin(t*1.7+i)*14)%810,y=201+(i*71)%208
    line(c,x,y,x+16+(i%6)*5,y,2,x<245&&x>102?'#f1c59199':'#81bdc366')
  }
  const boat=552+18*Math.sin(t*.24)
  poly(c,ink,boat-107,181,boat+121,181,boat+104,207,boat-83,207)
  for(let i=0;i<2;i++){
    rect(c,boat-74,140+21*i,160,20,cream)
    rect(c,boat-81,137+21*i,177,4,coral)
    for(let j=0;j<10;j++)rect(c,boat-68+15*j,144+21*i,9,9,ink)
  }
  line(c,boat-51,107,boat-51,140,4,ink)
  poly(c,'#136353',boat-51,104,boat-7,105,boat-7,124,boat-51,123);dot(c,boat-34,114,7,coral)
  const x=486+32*Math.sin(t)*(pull?2:.5)-175*r.land
  const y=265+4*Math.sin(t*2.4)+(bite?24:0)+(pull?17*Math.sin(5*t):0)
  const height=84+r.tension*93
  line(c,-8,354,255,height,9,'#492b29')
  line(c,-8,351,255,height,4,'#c79055')
  line(c,255,height,x,y,2,cream)
  dot(c,x,y+14,39,'#bce3d680',6)
  dot(c,x,y+14,33,'#27677a',5)
  dot(c,x,y,10,bite?gold:cream,15)
  rect(c,x-3,y-31,6,25,coral)
  if(bite||pull){
    for(let j=0;j<5;j++)dot(c,x+32*Math.sin(j*2.7),y+10-21*Math.abs(Math.cos(7*t+j)),3,cream)
    if(bite){rect(c,x-46,y-87,92,40,ink);label(c,x,y-59,'BITE!',26,gold,'center')}
  }
  for(let i=0;i<7;i++)rect(c,i*39,323+i*3,37,107,'#744635')
  if(pull)gauge(c,'Line tension',r.tension,.22,.78)
}
function flower(c,x,y,r,fill){
  for(let k=0;k<8;k++){
    const a=tau*k/8
    dot(c,x+r*.62*Math.cos(a),y+r*.62*Math.sin(a),.37*r,fill)
  }
  dot(c,x,y,r*.39,gold);dot(c,x,y,r*.21,coral)
}
// The same painting drives the editor preview and the real rear panel.
export function artwork(c,r){
  const main=pigments[r.paint][1],trim=[gold,mint,'#fdb2bf'][r.trim]
  rect(c,0,0,800,440,main);rect(c,16,16,768,408,trim);rect(c,24,24,752,392,main)
  for(let j=0;j<16;j++)for(const y of [49,392])flower(c,55+46*j,y,19,j%2?trim:cream)
  for(let j=0;j<5;j++)for(const x of [57,744])flower(c,x,110+55*j,22,j%2?trim:cream)
  rect(c,95,76,610,289,ink);rect(c,101,82,598,277,'#ffb461')
  dot(c,499,209,103,cream)
  poly(c,'#ad4754',101,173,179,124,338,225,410,141,580,226,699,103,699,274,101,274)
  rect(c,101,245,598,114,'#19818a')
  for(let j=0;j<50;j++){
    const x=112+53*j%522,y=250+27*j%103
    line(c,x,y,x+38,y,3,j%2?mint:cream)
  }
  if(r.motif===0){
    poly(c,ink,195,233,609,233,559,298,232,298)
    line(c,228,280,567,280,8,coral)
    rect(c,270,165,263,68,cream);rect(c,257,158,290,10,coral)
    for(let j=0;j<7;j++)rect(c,282+j*36,181,25,31,main)
    rect(c,311,116,17,42,ink);rect(c,352,116,17,42,ink)
  }else if(r.motif===1){
    for(let j=0;j<4;j++)dot(c,251+j*100,296+7*Math.cos(j*4),93,'#064937',19)
    for(let k=-4;k<=4;k++){
      c.save();c.translate(400,283);c.rotate(.31*k)
      poly(c,k%2?'#fa6876':cream,-34,-85,0,-175,34,-85,0,4)
      c.restore()
    }
    dot(c,400,271,27,gold,12)
  }else{
    line(c,292,186,548,353,4,ink);line(c,526,193,380,351,4,cream)
    kite(c,282,180,73,main,-.31);kite(c,522,190,84,coral,.38)
  }
}
function stage(c,r){
  sky(c,'#16223e','#a45969')
  dot(c,695,86,49,'#fff4dd')
  rooftops(c,242,'#202a47',19,true)
  for(const x of [118,681]){
    poly(c,'#ffddb42b',x,46,263,317,549,317)
    rect(c,x,29,8,265,ink)
    rect(c,x-16,29,40,18,gold)
  }
  for(let i=0;i<32;i++){
    const y=j=>18+51*Math.sin(j*Math.PI/32)
    line(c,25*i,y(i),25*i+25,y(i+1),2,ink);dot(c,i*25,y(i)+6,5,i%2?cream:gold)
  }
  rect(c,132,94,536,106,'#631e47');rect(c,142,103,516,88,'#932e4a')
  label(c,400,159,'ছাদের আসর',42,cream,'center')
  rect(c,0,299,800,141,ink)
  for(const x of [68,655]){
    rect(c,x,187,77,114,'#131521')
    for(const y of [216,267]){dot(c,x+38,y,22,'#3c4659');dot(c,x+38,y,14,'#171625')}
  }
  for(let i=0;i<3;i++){
    const x=232+i*168,k=r.bill[i]
    dot(c,x,295,68,'#de5c5b88',12)
    if(k!=null){
      const bob=Math.sin(i*7+r.time*4)*4
      rect(c,x-16,270,11,28,ink);rect(c,x+6,270,11,28,ink)
      rect(c,x-20,230+bob,40,46,[gold,coral,mint,cream][k])
      dot(c,x,217+bob,16,'#9c603b')
      dot(c,x,208+bob,17,ink,10)
      line(c,x+27,221,x+27,298,4,ink)
      line(c,x+16,221,x+27,221,7,ink)
    }
    label(c,x,328,k==null?'Set '+(i+1):acts[k][0],24,k==null?'#899aaa':cream,'center')
  }
  for(let i=0;i<r.crowd;i++){
    const x=i*137%805,y=376+i*51%79+4*Math.sin(r.time*3+i),color=[coral,'#483458','#0b1824','#8b6038'][i%4]
    rect(c,x-12,y,24,35,color);dot(c,x,y-3,12,ink)
    if(i%5===0)line(c,x+7,y+6,x+19,y-29,6,color)
  }
}
export function drawRound(c,r){
  c.save()
  ;({kite:flight,umpire:appeal,fish:river,paint:artwork,concert:stage})[r.id](c,r)
  c.restore()
}
