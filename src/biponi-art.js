import {speckle, text} from './shop-interior-kit.js'
import {STAIR_RUN, WELL_END, WELL_HALF} from './biponi-layout.js'

const pi=Math.PI
const bn='"Noto Sans Bengali", sans-serif'
function paint(c, label,x,y,sz,col,width) {
  c.textAlign='center';c.textBaseline='middle';c.font='800 '+sz+'px '+bn
  c.fillStyle=col;c.fillText(label,x,y,width)
}
function star(c,x,y,r,fill) {
  c.save()
  c.translate(x,y)
  c.fillStyle=fill
  for(let i=0;i<8;i++){
    c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-r*.3,-r*.55,0,-r)
    c.quadraticCurveTo(r*.3,-r*.55,0,0);c.fill()
    c.rotate(pi/4)
  }
  c.restore()
}

// A continuous mosaic with brass inlay, edge wear and baked roof light. The
// same metre-to-pixel transform cuts the stairwell opening as the rail layout.
export function mosaic(k,upper) {
  return k.texture(1536,2048,(c,w,h)=>{
    const n=64
    c.fillStyle='#625445';c.fillRect(0,0,w,h)
    for(let row=0;row<32;row++) for(let col=0;col<24;col++){
      const x=col*n,y=row*n
      const edge=col===2||col===21||row===3||row===28
      const patterned=edge || col===3 || col===20 || (row===15 && !upper)
      c.fillStyle=edge?'#145452':patterned?'#31847b':(col+row)%2?'#f2dcbc':'#ead0a9'
      c.fillRect(x,y,63,63)
      c.fillStyle='#fffcee5c';c.fillRect(x,y,1,63);c.fillRect(x,y,63,1)
      if(patterned)star(c,x+32,y+32,25,edge?'#f1b76b':'#f7e7b9')
      else if((row+col)%2===0){
        c.save();c.translate(x,y);c.rotate(pi/4);c.fillStyle='#754c36'
        c.fillRect(-5,-5,10,10);c.restore()
      }
    }
    c.save();c.translate(w/2,h*.694)
    for(const [r,col] of [[280,'#533121'],[276,'#d5a25b'],[268,'#1e4948'],[218,'#f0d6a8'],[210,'#8c3426'],[193,'#d5a25b'],[181,'#1a5e5d']]){
      c.fillStyle=col;c.beginPath();c.arc(0,0,r,0,pi*2);c.fill()
    }
    for(let i=0;i<24;i++){
      c.rotate(pi/12);star(c,0,243,20,'#fff7d6')
    }
    star(c,0,0,174,'#e9c278')
    c.rotate(pi/8);star(c,0,0,142,'#d98550');star(c,0,0,86,'#faf2bd')
    c.restore()
    const shade=c.createRadialGradient(w*.49,h*.54,148,w*.54,h*.49,1000)
    shade.addColorStop(0,'#fff9e227');shade.addColorStop(.46,'#42291b26')
    shade.addColorStop(.83,'#2a140c91');shade.addColorStop(1,'#2a140cdc')
    c.fillStyle=shade;c.fillRect(0,0,w,h)
    c.save();c.translate(w*.48,h*.49);c.transform(1,-.18,.39,1,0,0)
    c.shadowBlur=18;c.shadowColor='#fff0b9';c.fillStyle='#fff7cb47'
    for(let x=-4;x<4;x++)for(let y=-6;y<6;y++)c.fillRect(x*95,y*106,87,98)
    c.restore()
    speckle(c,w,h,46000)
    if(upper) c.clearRect((9-WELL_HALF)*w/18,(12-STAIR_RUN)*h/24,2*WELL_HALF*w/18,(STAIR_RUN+WELL_END)*h/24)
  })
}

export function nameplate(k,title,sub,bg,fg='#ffdd8a') {
  return k.texture(1024,192,(c,w,h)=>{
    c.fillStyle=bg;c.fillRect(0,0,w,h)
    const shine=c.createLinearGradient(0,0,0,h)
    shine.addColorStop(0,'#ffffff48');shine.addColorStop(.55,'#ffffff03');shine.addColorStop(1,'#060f1599')
    c.fillStyle=shine;c.fillRect(0,0,w,h)
    c.strokeStyle=fg;c.lineWidth=3;c.strokeRect(9,9,w-18,h-18)
    for(const x of [76,948]){
      c.beginPath();c.arc(x,96,42,0,pi*2);c.stroke()
      star(c,x,96,37,fg)
    }
    paint(c,title,516,82,93,'#11090992',740)
    paint(c,title,512,78,93,fg,740)
    text(c,sub,512,151,33,'#fff6d8',720)
    speckle(c,w,h,7300)
  })
}

export function marketMural(k) {
  return k.texture(2048,384,(c,w,h)=>{
    const sky=c.createLinearGradient(0,0,0,h)
    sky.addColorStop(0,'#202e4b');sky.addColorStop(.56,'#a44956');sky.addColorStop(.81,'#ff9962')
    sky.addColorStop(1,'#fef0ad');c.fillStyle=sky;c.fillRect(0,0,w,h)
    c.fillStyle='#ffdc7c';c.beginPath();c.arc(308,186,114,0,pi*2);c.fill()
    for(let i=0;i<48;i++){
      const x=i*43,y=265-49*Math.cos(i*7)-38*Math.sin(i*4)-30*Math.cos(i*5)
      c.fillStyle='#2c3348';c.fillRect(x,y,48,h-y)
      for(let j=0;j<4;j++)for(let n=0;n<3;n++){
        c.fillStyle=(i+j+n)%5?'#4f4452':'#ffb659';c.fillRect(x+4+j*10,y+8+n*16,5,8)
      }
    }
    for(const x of [105,1755,1915]){
      c.fillStyle='#152133';c.fillRect(x-14,101,28,h)
      c.beginPath();c.arc(x,102,15,pi,2*pi);c.fill()
      c.fillRect(x-2,68,4,48)
      for(let j=0;j<3;j++)c.fillRect(x-19,115+j*31,38,6)
      c.fillRect(x+12,228,108,h);c.beginPath();c.arc(x+66,228,54,pi,2*pi);c.fill()
    }
    c.fillStyle='#12222e';c.fillRect(0,326,w,60)
    c.fillStyle='#0f4042';c.beginPath();c.roundRect(495,28,1058,318,124);c.fill()
    c.strokeStyle='#dbad5d';c.lineWidth=6;c.stroke()
    paint(c,'বিপণি বিতান',1024,150,156,'#fff5c7',840)
    text(c,'N E W   M A R K E T     •     D H A K A',1024,271,52,'#ffc161',808)
    star(c,582,175,47,'#ffc065');star(c,1465,175,47,'#ffc065')
    speckle(c,w,h,25000)
  })
}

// Coloured glazing with an arched teak frame and a view over the rooftops.
export function lattice(k){
  return k.texture(512,640,(c,w,h)=>{
    c.fillStyle='#522d20';c.fillRect(0,0,w,h)
    c.strokeStyle='#eca457';c.lineWidth=10;c.strokeRect(6,6,w-12,h-12)
    c.beginPath();c.moveTo(42,604);c.lineTo(42,241)
    c.bezierCurveTo(42,128,153,117,256,39)
    c.bezierCurveTo(359,117,470,128,470,241)
    c.lineTo(470,604);c.closePath();c.stroke();c.clip()
    const glow=c.createLinearGradient(0,0,0,h)
    glow.addColorStop(0,'#79ada4');glow.addColorStop(.5,'#ffdf9e');glow.addColorStop(1,'#ffd789')
    c.fillStyle=glow;c.fillRect(0,0,w,h)
    for(let i=0;i<8;i++){
      const x=i*72,y=371+79*Math.sin(i*7)
      c.fillStyle='#a05d44';c.fillRect(x,y,84,360)
      c.fillStyle='#8d5741';c.fillRect(x,y-9,86,8)
      c.fillStyle='#573a31'
      for(let j=0;j<5;j++)for(let a=0;a<2;a++)c.fillRect(x+7+a*33,y+7+j*53,22,34)
    }
    c.strokeStyle='#58311e';c.lineWidth=4
    for(let i=0;i<5;i++){
      c.beginPath();c.moveTo(0,174+i*21);c.quadraticCurveTo(157,303+i*25,w,118+i*32);c.stroke()
    }
    c.fillStyle='#fff9dc77';c.fillRect(0,0,w,h)
    c.fillStyle='#422e24'
    for(let i=-2;i<=2;i++)c.fillRect(251+72*i,58,10,551)
    for(let i=1;i<=5;i++)c.fillRect(24,101*i,470,9)
    c.save();c.translate(256,204);star(c,0,0,89,'#863719');star(c,0,0,56,'#edaf61');c.restore()
    speckle(c,w,h,10800)
  })
}

// Recessed pierced screens beneath the stairs. The dark backing is opaque
// so a low camera cannot see the back of a tread through the metalwork.
export function jaali(k){
  return k.texture(384,512,(c,w,h)=>{
    const shadow=c.createLinearGradient(0,0,0,h)
    shadow.addColorStop(0,'#140f0e');shadow.addColorStop(.46,'#492619');shadow.addColorStop(1,'#1b1618')
    c.fillStyle=shadow;c.fillRect(0,0,w,h)
    for(let row=0;row<9;row++)for(let col=0;col<7;col++){
      const x=col*64,y=row*64
      c.save();c.translate(x,y)
      for(let i=0;i<4;i++){
        c.rotate(pi/2)
        c.strokeStyle='#a76534';c.lineWidth=6
        c.beginPath();c.moveTo(0,-36)
        c.lineTo(10,-22);c.lineTo(22,-22);c.lineTo(22,-10);c.lineTo(36,0);c.stroke()
        c.strokeStyle='#d3a75c';c.lineWidth=2;c.stroke()
      }
      star(c,0,0,16,'#d98a45');star(c,0,0,11,'#672e19')
      c.restore()
    }
    c.strokeStyle='#1c372c';c.lineWidth=22;c.strokeRect(0,0,w,h)
    c.strokeStyle='#e8934d';c.lineWidth=3;c.strokeRect(15,15,w-30,h-30)
    speckle(c,w,h,9200)
  })
}

export function pennants(k){
  return k.texture(1024,96,(c,w,h)=>{
    const dyes=['#d14633','#eeb241','#1d8778','#f3dcb9','#a8354b','#e36b27']
    for(let j=0;j<12;j++){
      const x=j*w/12
      c.beginPath();c.moveTo(x+5,0);c.lineTo(x+43,92);c.lineTo(x+80,0);c.closePath()
      c.fillStyle=dyes[j%dyes.length];c.fill()
      star(c,x+42,27,15,'#ffe295')
    }
    c.fillStyle='#8e5428';c.fillRect(0,0,w,4)
  })
}
