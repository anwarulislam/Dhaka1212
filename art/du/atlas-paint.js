// Paints every texture of the TSC hall on one canvas. Runs inside a browser,
// because only a browser shapes Bangla correctly. Nothing here is a
// photograph: all of it is noise, strokes and type.
//
// `cells` is the plan of the sheet. [x, y, w, h, pad] in pixels, then the size
// of the painted part in metres. A cell with `pad` repeats: its edge pixels
// are copied outwards, so neighbours never bleed in at a distance.
const S=2048
const cells={
  tiles:[0,0,512,512,16,2.4,2.4],mosaic:[512,0,512,512,16,2.4,2.4],vault:[1024,0,512,512,16,4.8,4.8],
  carpet:[1536,0,256,256,8,2.4,2.4],cloth:[1792,0,256,256,8,1.2,1.2],plaster:[1536,256,512,256,8,4.8,2.4],
  planks:[0,512,512,512,16,2.4,2.4],slats:[512,512,256,256,0,1,1],varnish:[768,512,256,256,8,1,1],
  brick:[1024,512,512,512,16,2.4,2.4],boards:[1536,512,256,256,8,2.4,2.4],jali:[1792,512,256,256,0,1.8,.8],
  louvre:[1536,768,256,128,0,1.8,.9],vent:[1792,768,128,128,0,.6,.6],grille:[1920,768,128,128,0,.5,.5],
  day1:[1536,896,128,128,0,1,1],day2:[1664,896,128,128,0,1,1],pane:[1792,896,128,128,0,1,1],clock:[1920,896,128,128,0,.5,.5],
  poster1:[0,1024,216,304,0,.54,.76],poster2:[216,1024,216,304,0,.54,.76],poster3:[432,1024,216,304,0,.54,.76],
  poster4:[648,1024,216,304,0,.54,.76],poster5:[864,1024,216,304,0,.54,.76],poster6:[1080,1024,216,304,0,.54,.76],
  notice:[1296,1024,512,320,0,2,1.25],emblem:[1808,1024,176,176,0,.4,.4],switch:[1808,1200,192,240,0,.8,1],
  mixer:[1296,1344,320,176,0,1.1,.6],lamp:[1616,1344,64,64,0,.2,.2],bulb:[1680,1344,64,64,0,.2,.2],paper:[1744,1344,64,88,0,.21,.29],
  exit:[0,1336,224,80,0,.7,.25],onair:[224,1336,256,80,0,.8,.25],ticket:[480,1336,160,80,0,.4,.2],
  quiet:[640,1336,320,80,0,1,.25],sound:[960,1336,240,80,0,.6,.2],push:[1200,1336,88,80,0,.18,.16],
  rolls:[0,1424,256,256,0,1,1],flat:[256,1424,384,384,0,2,2],extinguisher:[640,1424,128,128,0,.4,.3],
  bottle:[768,1424,64,128,0,.2,.2],laptop:[832,1424,160,104,0,.32,.2],rack:[1000,1424,160,160,0,.5,.5],
  crate:[1168,1520,192,128,0,.9,.6],dressing:[1360,1520,200,72,0,.6,.2],danger:[1560,1520,112,112,0,.3,.3],
  leaf:[1808,1440,128,256,0,.2,.4],steel:[1936,1440,112,112,8,.5,.5],white:[1984,1024,64,64,8,.2,.2],
  banner:[0,1808,1024,224,0,5,1.1],alpona:[1024,1808,1024,128,0,5,.62],trunk:[1168,1660,256,128,0,1,.5],
  tag:[1440,1660,160,64,0,.3,.12],frost:[1680,1520,128,128,0,1,1]
}
const canvas=document.createElement('canvas');canvas.width=canvas.height=S
const c=canvas.getContext('2d',{willReadFrequently:true})
c.fillStyle='#6b5a4a';c.fillRect(0,0,S,S)

// A fixed random stream, so the sheet is the same on every run.
let seed=1212
const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const range=(a,b)=>a+(b-a)*rnd(),pick=a=>a[Math.floor(rnd()*a.length)]
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t
const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)}
const hash=(x,y,s)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s|0,2147483647);h=Math.imul(h^h>>>13,1274126177);return ((h^h>>>16)>>>0)/4294967296}
// Value noise that repeats after `px` by `py` cells.
function noise(x,y,px,py,s){
  const xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy)
  const w=(n,p)=>((n%p)+p)%p
  const a=hash(w(xi,px),w(yi,py),s),b=hash(w(xi+1,px),w(yi,py),s),d=hash(w(xi,px),w(yi+1,py),s),e=hash(w(xi+1,px),w(yi+1,py),s)
  return mix(mix(a,b,u),mix(d,e,u),v)
}
function fbm(x,y,px,py,s,oct=4){
  let v=0,a=.5,t=0
  for(let i=0;i<oct;i++){v+=a*noise(x,y,px,py,s+i*17);t+=a;a*=.5;x*=2;y*=2;px*=2;py*=2}
  return v/t
}
const hex=h=>[h>>16&255,h>>8&255,h&255]
const css=(h,a=1)=>{const [r,g,b]=hex(h);return `rgba(${r},${g},${b},${a})`}

// Fill a cell pixel by pixel. `fn(u,v)` gets 0–1 across the painted part.
function pixels(name,fn){
  const [X,Y,W,H,pad]=cells[name],w=W-pad*2,h=H-pad*2,img=c.createImageData(w,h),d=img.data
  for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){
    const q=fn((x+.5)/w,(y+.5)/h,x,y)
    d[i]=clamp(q[0],0,255);d[i+1]=clamp(q[1],0,255);d[i+2]=clamp(q[2],0,255);d[i+3]=255
  }
  c.putImageData(img,X+pad,Y+pad)
}
// Copy the opposite edges into the margin.
function wrap(name){
  const [X,Y,W,H,p]=cells[name]
  if(!p)return
  const w=W-2*p,h=H-2*p,part=document.createElement('canvas');part.width=w;part.height=h
  part.getContext('2d').drawImage(canvas,X+p,Y+p,w,h,0,0,w,h)
  c.save();c.beginPath();c.rect(X,Y,W,H);c.clip()
  for(const i of [-1,0,1])for(const j of [-1,0,1])if(i||j)c.drawImage(part,X+p+i*w,Y+p+j*h)
  c.restore()
}
// Draw inside a cell with its own origin.
function draw(name,fn){
  const [X,Y,W,H,p]=cells[name]
  c.save();c.beginPath();c.rect(X+p,Y+p,W-2*p,H-2*p);c.clip();c.translate(X+p,Y+p);fn(W-2*p,H-2*p);c.restore()
}
const bn='"Hall Bangla"',latin='"Hall Latin"',tall='"Hall Condensed"',poster='"Hall Poster"',hand='"Hall Hand"'
function text(t,x,y,size,color,{align='center',weight=700,font=bn,stretch=100,max}={}){
  c.font=`${weight} ${size}px ${font}, ${latin}`;c.fontStretch=stretch<80?'extra-condensed':stretch<95?'condensed':'normal'
  c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.fillText(t,x,y,max)
}
const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
const disc=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
const line=(pts,col,w=1)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()}
// Paper and print never stay clean in Dhaka.
function age(w,h,k=1,tint='92,60,30'){
  for(let i=0;i<26*k;i++){c.fillStyle=`rgba(${tint},${range(.01,.05)})`;c.beginPath();c.ellipse(rnd()*w,rnd()*h,range(4,w*.25),range(3,h*.12),rnd()*3,0,7);c.fill()}
  const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(255,246,222,.10)');g.addColorStop(.6,'rgba(0,0,0,0)');g.addColorStop(1,`rgba(${tint},.16)`)
  c.fillStyle=g;c.fillRect(0,0,w,h)
}

// ---- Floors ---------------------------------------------------------------
// Terracotta, eight by eight, 30 cm. Some have been replaced.
pixels('tiles',(u,v)=>{
  const n=8,x=u*n,y=v*n,i=Math.floor(x),j=Math.floor(y),fx=x-i,fy=y-j,h=hash(i,j,5),q=hash(i,j,9)
  let base=[162,99,68].map((k,a)=>k*(.92+.15*h)+[6,-2,-5][a]*(q-.5)*2.2)
  if(q>.95)base=[176,118,86]
  if(q<.05)base=[136,78,55]
  const cloud=fbm(x*1.3+i*7,y*1.3+j*3,64,64,h*97|0,4)-.5,grain=noise(u*230,v*230,230,230,3)-.5
  let k=1+cloud*.3+grain*.07
  const e=Math.min(fx,fy,1-fx,1-fy)
  k*=1+.1*smooth(.05,.02,Math.min(fx,fy))-.12*smooth(.055,.02,Math.min(1-fx,1-fy))
  if(e<.013+.006*noise(x*9,y*9,72,72,8)){const g=.8+.4*fbm(u*40,v*40,40,40,71);return [104*g,72*g,52*g]}
  // Edges worn by sixty years of chair legs.
  if(e<.05&&fbm(x*5,y*5,40,40,33)>.68)k*=.76
  return base.map(b=>b*k)
})
draw('tiles',(w,h)=>{
  for(let i=0;i<70;i++){const x=rnd()*w,y=rnd()*h,a=rnd()*6.3,l=range(5,34);line([[x,y],[x+Math.cos(a)*l*.5+range(-3,3),y+Math.sin(a)*l*.5],[x+Math.cos(a)*l,y+Math.sin(a)*l]],rnd()<.6?`rgba(255,214,170,${range(.05,.16)})`:`rgba(60,28,14,${range(.08,.2)})`,range(.6,1.5))}
})
wrap('tiles')
// Cast mosaic, as in every public building of the time: marble chips in
// cement, brass strips, two tones.
pixels('mosaic',(u,v)=>{
  const n=2,x=u*n,y=v*n,i=Math.floor(x),j=Math.floor(y),fx=x-i,fy=y-j,odd=(i+j)%2
  const e=Math.min(fx,fy,1-fx,1-fy),g=fbm(u*12,v*12,12,12,40,4)-.5
  let base=odd?[176,168,148]:[204,192,166]
  if(e<.075)base=[118,64,48]
  let k=1+g*.14+(noise(u*240,v*240,240,240,2)-.5)*.08
  if(e<.006)return [188*k,148*k,80*k]
  if(Math.abs(e-.075)<.004)return [176*k,140*k,78*k]
  return base.map(b=>b*k)
})
draw('mosaic',(w,h)=>{
  const chip=['236,226,204','86,74,66','166,110,72','120,124,112','226,206,170','58,52,50']
  for(let i=0;i<5200;i++){
    const x=rnd()*w,y=rnd()*h,r=range(.7,2.6),a=rnd()*3
    c.fillStyle=`rgba(${pick(chip)},${range(.25,.75)})`;c.beginPath()
    for(let k=0;k<5;k++){const t=a+k*1.257,q=r*range(.6,1.25);k?c.lineTo(x+Math.cos(t)*q,y+Math.sin(t)*q):c.moveTo(x+Math.cos(t)*q,y+Math.sin(t)*q)}
    c.fill()
  }
  line([[w*.12,0],[w*.16,h*.09],[w*.13,h*.2],[w*.2,h*.33],[w*.19,h*.46]],'rgba(70,56,44,.4)',1)
})
wrap('mosaic')
// Coir matting dyed crimson, trodden flat along the usual ways.
pixels('carpet',(u,v)=>{
  const f=noise(u*120,v*240,120,240,4)-.5,g=fbm(u*7,v*7,7,7,12,4)-.5,seam=Math.abs((u*1.2%1)-.5)<.004?-.3:0
  const k=1+f*.3+g*.34+seam+(noise(u*240,v*60,240,60,8)-.5)*.12
  return [158*k,30*k+4*g,54*k+8*g]
})
wrap('carpet')
// Neutral weave for drapes, curtains and skirts. The vertices give the dye.
pixels('cloth',(u,v)=>{
  const weave=(Math.sin(u*Math.PI*2*60)*.5+Math.sin(v*Math.PI*2*60)*.5)*.05,fold=fbm(u*9,v*2,9,2,21,4)-.5,crease=fbm(u*3,v*14,3,14,55,3)-.5
  const k=.86+weave+fold*.3+crease*.12
  return [236*k,234*k,232*k]
})
wrap('cloth')
// Stage boards, 10 cm wide, along the stage.
pixels('boards',(u,v)=>{
  const n=24,y=v*n,j=Math.floor(y),fy=y-j,off=hash(j,2,3),x=(u+off)%1,cut=Math.min(x,1-x)
  const grain=fbm(u*8,v*160+j*31,8,160,60+j,3)-.5,k=(.8+.34*hash(j,1,1))*(1+grain*.42)*(fy<.07||fy>.95?.45:1)*(cut<.004?.4:1)
  return [150*k,100*k,62*k]
})
wrap('boards')

// ---- Walls and vault ------------------------------------------------------
// The shell was cast on plywood and boards and has been whitewashed since.
// The print of the forms is faint: concrete, not planks.
pixels('vault',(u,v)=>{
  const n=48,x=u*n,i=Math.floor(x),fx=x-i,h=hash(i,Math.floor(v*2),14),edge=smooth(.12,0,Math.min(fx,1-fx))
  const col=Math.floor(u*4),pu=Math.min((u*4)%1,1-(u*4)%1),w=v*2+(col%2)*.5,pv=Math.min(w%1,1-w%1),sheet=hash(col,Math.floor(w)%2,51)
  const cloud=fbm(u*6,v*6,6,6,31,5)-.5,fine=noise(u*240,v*240,240,240,4)-.5,streak=fbm(u*40,v*5,40,5,72,3)-.5
  let k=(.955+.05*sheet+.022*h)*(1+cloud*.13+fine*.035+streak*.045)*(1-.03*edge)
  if(pu<.009||pv<.0046)k*=.8
  else if(pu<.02||pv<.01)k*=1.035
  // Where the wash has come off, the grey cement shows.
  const off=smooth(.7,.8,fbm(u*9+3,v*9,9,9,117,5))
  const wash=[226*k,224*k,214*k],bare=[168*k,163*k,152*k]
  return wash.map((q,a)=>mix(q,bare[a],off*.2))
})
draw('vault',(w,h)=>{
  for(let i=0;i<8;i++)for(let j=0;j<4;j++){const x=(i+.5)*w/8,y=(j+.5)*h/4;disc(x,y,1.7,'rgba(92,84,74,.5)');disc(x-.6,y-.6,.8,'rgba(250,246,236,.6)')}
  for(let i=0;i<5;i++){let x=range(.1,.9)*w,y=range(.1,.7)*h;const p=[[x,y]];for(let k=0;k<9;k++){x+=range(-4,4);y+=range(4,13);p.push([x,y])}line(p,'rgba(96,86,74,.3)',.7)}
})
wrap('vault')
// Lime plaster. The vertices tint it pale blue, cream or charcoal.
pixels('plaster',(u,v)=>{
  const g=fbm(u*10,v*5,10,5,90,5)-.5,t=fbm(u*50,v*14,50,14,91,3)-.5,s=noise(u*248,v*120,248,120,6)-.5
  const k=.93+g*.13+t*.05+s*.035
  return [244*k,242*k,236*k]
})
draw('plaster',(w,h)=>{
  for(let i=0;i<16;i++){c.fillStyle=`rgba(${pick(['255,255,250','170,160,146','206,196,176'])},${range(.06,.2)})`;c.beginPath();c.ellipse(rnd()*w,rnd()*h,range(8,46),range(4,18),rnd()*3,0,7);c.fill()}
  for(let i=0;i<6;i++){let x=rnd()*w,y=range(.02,.5)*h;const p=[[x,y]];for(let k=0;k<8;k++){x+=range(-5,5);y+=range(3,9);p.push([x,y])}line(p,'rgba(96,88,78,.22)',.7)}
  // Old nail holes with a rust tear below.
  for(let i=0;i<7;i++){const x=rnd()*w,y=range(.1,.7)*h,l=range(5,16),g=c.createLinearGradient(0,y,0,y+l);g.addColorStop(0,'rgba(120,64,30,.45)');g.addColorStop(1,'rgba(120,64,30,0)');c.fillStyle=g;c.fillRect(x-.7,y,1.5,l);disc(x,y,1.1,'rgba(50,36,28,.8)')}
})
wrap('plaster')
// Dark teak planks, upright, 15 cm.
pixels('planks',(u,v)=>{
  const n=16,x=u*n,i=Math.floor(x),fx=x-i,h=hash(i,3,8),bend=fbm(v*3,i*5.1,3,80,17,2)
  const g=fbm(x*7+bend*3,v*5,112,5,30+i,4)-.5,ring=Math.sin((fx*5+bend*4+g*2)*Math.PI*2)*.055
  let k=(.8+.36*h)*(1+g*.5+ring)*(fx<.035||fx>.965?.38:fx<.08?1.16:1)
  return [104*k,64*k,42*k]
})
draw('planks',(w,h)=>{
  for(let i=0;i<80;i++){const x=rnd()*w,y=rnd()*h;line([[x,y],[x+range(-2,2),y+range(6,60)]],rnd()<.5?`rgba(214,154,104,${range(.05,.16)})`:`rgba(24,12,8,${range(.1,.28)})`,range(.6,1.4))}
  for(let i=0;i<8;i++){const x=(Math.floor(rnd()*16)+.5)*w/16,y=rnd()*h;disc(x,y,range(2,4),'rgba(38,20,12,.6)');c.strokeStyle='rgba(150,96,60,.4)';c.lineWidth=.8;c.beginPath();c.ellipse(x,y,5,8,0,0,7);c.stroke()}
})
wrap('planks')
// Eight chair slats. Each has a worn, shiny upper edge and a dark lower one.
draw('slats',(w,h)=>{
  const n=8,sh=h/n,tone=[[88,43,29],[78,38,27],[98,50,33],[72,35,25],[93,48,32],[83,41,28],[76,39,29],[164,122,78]]
  for(let k=0;k<n;k++){
    const img=c.createImageData(w,sh),d=img.data
    for(let y=0,i=0;y<sh;y++)for(let x=0;x<w;x++,i+=4){
      const v=(y+.5)/sh,g=fbm(x/w*6,y/sh*7+k*13,64,256,200+k,4)-.5,f=noise(x/w*90,y/2+k*40,90,999,7)-.5
      let q=1+g*.55+f*.1
      q*=1+.62*smooth(.22,.05,v)*(.6+.8*noise(x/w*14,k,14,9,3))-.5*smooth(.74,.98,v)
      const u=x/w;q*=1-.24*smooth(.06,0,Math.min(u,1-u))
      for(let a=0;a<3;a++)d[i+a]=clamp(tone[k][a]*q+(v<.13?16:0),0,255)
      d[i+3]=255
    }
    const [X,Y]=cells.slats;c.putImageData(img,X,Y+k*sh)
  }
})
pixels('varnish',(u,v)=>{
  const b=fbm(u*2,v*1,2,1,5,3),g=fbm(u*30+b*3,v*4,30,4,44,4)-.5,ring=Math.sin((u*8+b*3)*Math.PI*2)*.07
  const k=1+g*.36+ring*.55
  return [152*k,90*k,36*k]
})
wrap('varnish')

// ---- Outside front --------------------------------------------------------
pixels('brick',(u,v)=>{
  const X=10,Y=30,y=v*Y,j=Math.floor(y),fy=y-j,x=u*X+(j%2)*.5,i=((Math.floor(x)%X)+X)%X,fx=x-Math.floor(x),h=hash(i,j,77),q=hash(i,j,78)
  const m=fbm(u*60,v*60,60,60,9,3)-.5
  if(fx<.045||fy<.13)return [146,128,112].map(b=>b*(.86+m*.5))
  const base=q>.9?[92,42,36]:q<.1?[158,82,60]:[126,56,42]
  const k=(.84+.32*h)*(1+m*.38)*(fy<.24?1.12:fy>.9?.82:1)
  return base.map(b=>b*k)
})
wrap('brick')
// A screen of brick with staggered holes, dark behind.
draw('jali',(w,h)=>{
  box(0,0,w,h,'#7a382b')
  const nx=9,ny=8,sx=w/nx,sy=h/ny
  for(let j=0;j<=ny;j++)for(let i=-1;i<=nx;i++){
    const x=(i+(j%2)*.5)*sx,y=j*sy,t=range(.85,1.15)
    c.fillStyle=`rgb(${132*t|0},${62*t|0},${46*t|0})`;c.fillRect(x+1,y+1,sx-2,sy-2)
    c.fillStyle='rgba(255,196,160,.18)';c.fillRect(x+1,y+1,sx-2,2)
    c.fillStyle='#170f0e';c.fillRect(x+sx*.27,y+sy*.24,sx*.46,sy*.56)
    c.fillStyle='rgba(210,130,98,.55)';c.fillRect(x+sx*.27,y+sy*.7,sx*.46,sy*.1)
  }
})
// Glass louvres in a metal frame. One is missing.
draw('louvre',(w,h)=>{
  box(0,0,w,h,'#12181b')
  const n=7
  for(const [x,l] of [[5,w/2-8],[w/2+3,w/2-8]])for(let i=0;i<n;i++){
    if(x>w/2&&i===2)continue
    const y=4+i*(h-8)/n,sh=(h-8)/n,g=c.createLinearGradient(0,y,0,y+sh)
    g.addColorStop(0,'#dbe9ec');g.addColorStop(.16,'#9fb9bf');g.addColorStop(.62,'#4e666d');g.addColorStop(1,'#1a2529')
    c.fillStyle=g;c.fillRect(x,y,l,sh-1);c.fillStyle=`rgba(210,232,240,${range(0,.22)})`;c.fillRect(x+range(4,l*.5),y+1,range(12,l*.4),sh-4)
  }
  c.strokeStyle='#8b8d86';c.lineWidth=5;c.strokeRect(2,2,w-4,h-4);line([[w/2,0],[w/2,h]],'#8b8d86',5)
})
draw('vent',(w,h)=>{
  box(0,0,w,h,'#7a382b');disc(w/2,h/2,w*.47,'#b9b3a4');disc(w/2,h/2,w*.42,'#8d887b');disc(w/2,h/2,w*.385,'#0f1112')
  c.save();c.beginPath();c.arc(w/2,h/2,w*.385,0,7);c.clip()
  for(let i=0;i<8;i++){const y=h*.1+i*h*.105,g=c.createLinearGradient(0,y,0,y+h*.09);g.addColorStop(0,'#c9c6b8');g.addColorStop(.35,'#7f7c72');g.addColorStop(1,'#1b1b1a');c.fillStyle=g;c.fillRect(0,y,w,h*.085)}
  c.restore()
})
draw('grille',(w,h)=>{
  box(0,0,w,h,'#101113')
  for(let j=0;j<32;j++)for(let i=0;i<32;i++){c.fillStyle=(i+j)%2?'#2a2c2f':'#191a1d';c.fillRect(i*4,j*4,3,3)}
  const g=c.createRadialGradient(w*.4,h*.3,4,w/2,h/2,w*.75);g.addColorStop(0,'rgba(190,200,214,.28)');g.addColorStop(1,'rgba(0,0,0,.42)');c.fillStyle=g;c.fillRect(0,0,w,h)
})
// What frosted glass leaves of the garden: sky above, a hedge below.
function daylight(name,trees){
  pixels(name,(u,v)=>{
    const s=fbm(u*4,v*5,9,9,trees,4),deep=fbm(u*7+3,v*6,12,12,trees+9,4),green=smooth(.3,.86,v+(s-.5)*.95),k=.97+.06*(noise(u*60,v*60,60,60,3)-.5)
    const sky=[mix(246,232,v),mix(250,241,v),mix(250,236,v)],leaf=[mix(206,92,deep),mix(220,142,deep),mix(158,64,deep)]
    return sky.map((a,i)=>mix(a,leaf[i],green*.9)*k)
  })
}
daylight('day1',301);daylight('day2',417)
pixels('frost',(u,v)=>{const k=.95+.07*(fbm(u*8,v*8,8,8,12,4)-.5)+.03*(noise(u*90,v*90,90,90,3)-.5);return [240*k,247*k,250*k]})
draw('pane',(w,h)=>{
  const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#20282b');g.addColorStop(.45,'#33403f');g.addColorStop(.5,'#4a5a58');g.addColorStop(.62,'#2a3434');g.addColorStop(1,'#161c1e')
  c.fillStyle=g;c.fillRect(0,0,w,h);age(w,h,1,'190,176,150')
})

// ---- Posters: invented evenings, the same titles as the programme ---------
const frame=(w,h,col,edge=5)=>{c.strokeStyle=col;c.lineWidth=edge;c.strokeRect(edge/2,edge/2,w-edge,h-edge)}
const foot=(w,h,when,extra,fg,bg)=>{box(0,h-40,w,40,bg);text(when,w/2,h-26,14,fg,{weight:700});text(extra,w/2,h-10,10.5,fg,{weight:500})}
draw('poster1',(w,h)=>{ // debate
  box(0,0,w,h,'#f0dfb8');c.fillStyle='#b5332a';c.beginPath();c.moveTo(0,0);c.lineTo(w,0);c.lineTo(w,h*.42);c.lineTo(0,h*.6);c.fill()
  // Shelves, and one lamp still on.
  for(let j=0;j<3;j++){const y=h*.63+j*24;for(let x=8,i=0;x<w-10;i++){const b=range(5,11),q=range(13,20);box(x,y+20-q,b,q,pick(['#1f3b57','#7a2a22','#d99a32','#38553f','#5a3a2a','#e8c98c']));x+=b+1}box(4,y+20,w-8,3,'#4a2c1c')}
  disc(w*.86,30,26,'rgba(255,220,120,.25)');disc(w*.86,30,16,'#ffd977');disc(w*.825,25,14.5,'#b9443a')
  text('বিতর্ক',w*.2,26,19,'#ffe6b0',{weight:700});text('রাতভর',w*.40,72,46,'#fff6df',{weight:900});text('লাইব্রেরি?',w*.44,120,42,'#fff6df',{weight:900})
  foot(w,h,'পক্ষে একজন, বিপক্ষে একজন','টিএসসি মিলনায়তন  ·  সবাই আসতে পারেন','#fff3d6','#2a1a14');age(w,h)
})
draw('poster2',(w,h)=>{ // lecture on rain
  const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#17465c');g.addColorStop(.6,'#2f8a94');g.addColorStop(1,'#e9d9a8');c.fillStyle=g;c.fillRect(0,0,w,h)
  for(let i=0;i<90;i++){const x=rnd()*w,y=rnd()*h*.72,l=range(7,20);line([[x,y],[x-l*.3,y+l]],`rgba(226,244,246,${range(.2,.6)})`,1.2)}
  for(let k=0;k<5;k++){c.strokeStyle=`rgba(20,60,74,${.75-k*.1})`;c.lineWidth=5-k*.6;c.beginPath();for(let x=0;x<=w;x+=6)c[x?'lineTo':'moveTo'](x,h*(.66+k*.045)+Math.sin(x*.045+k*1.4)*6);c.stroke()}
  c.fillStyle='#d9472f';c.beginPath();c.moveTo(w*.6,h*.6);c.arc(w*.6,h*.6,34,Math.PI,0);c.closePath();c.fill();line([[w*.6,h*.6],[w*.6,h*.71]],'#23150f',3)
  text('উন্মুক্ত বক্তৃতা',w/2,18,14,'#d8eef0',{weight:600});text('বৃষ্টির পানি',w/2,62,37,'#fff8e2',{weight:900});text('যায় কোথায়?',w/2,106,35,'#ffd977',{weight:900})
  foot(w,h,'একটা থালা, এক জগ পানি','ঢাকার খাল আর নালার গল্প','#fff3d6','#123442');age(w,h)
})
draw('poster3',(w,h)=>{ // forum about a bed
  box(0,0,w,h,'#e8a83a');for(let i=0;i<9;i++){c.fillStyle=i%2?'rgba(190,60,30,.24)':'rgba(255,240,190,.2)';c.save();c.translate(w/2,h*.62);c.rotate(i*.7);c.fillRect(0,-24,w,48);c.restore()}
  // An iron hall bed with too many pillows.
  line([[34,h*.72],[w-34,h*.72]],'#2a1a16',6);for(const x of [34,w-34])line([[x,h*.5],[x,h*.82]],'#2a1a16',6);line([[34,h*.52],[34,h*.52]],'#2a1a16',6)
  box(37,h*.665,w-74,14,'#c93f2c');for(let i=0;i<5;i++){c.fillStyle=pick(['#f7efd9','#2f7d78','#d9d0b8','#38507a']);c.beginPath();c.ellipse(54+i*27,h*.645,14,8,range(-.2,.2),0,7);c.fill()}
  text('খোলা আলোচনা',w/2,17,14,'#4b2a16',{weight:700});text('সিটটা',w/2,66,46,'#2a1612',{weight:900});text('কার?',w/2,120,52,'#b5291d',{weight:900})
  foot(w,h,'একটা সিট, তিন রকম কথা','হলের সিট নিয়ে শিক্ষার্থীদের ফোরাম','#ffeec8','#2a1612');age(w,h)
})
draw('poster4',(w,h)=>{ // film
  box(0,0,w,h,'#16161c');const g=c.createLinearGradient(0,h*.2,0,h*.8);g.addColorStop(0,'rgba(255,232,170,.95)');g.addColorStop(1,'rgba(255,190,90,.12)')
  c.fillStyle=g;c.beginPath();c.moveTo(w*.5,h*.2);c.lineTo(w*.94,h*.76);c.lineTo(w*.06,h*.76);c.fill()
  box(w*.3,h*.42,w*.4,h*.34,'#24242c');box(w*.32,h*.44,w*.17,h*.32,'#9a9486');box(w*.51,h*.44,w*.17,h*.32,'#c4bba6');box(w*.49,h*.44,w*.02,h*.32,'#101014')
  disc(w*.415,h*.6,7,'#2a1a14');box(w*.385,h*.625,w*.06,h*.135,'#2a1a14');for(let i=0;i<11;i++){box(3,8+i*27,8,14,'#e8dcc0');box(w-11,8+i*27,8,14,'#e8dcc0')}
  text('ছবির পরে',w/2,30,34,'#ffe9b8',{weight:900});text('কথা',w*.24,72,34,'#e2583a',{weight:900})
  foot(w,h,'নয় মিনিট, একটা লিফট','ছবি দেখা আর নির্মাতার সঙ্গে আড্ডা','#ffe9b8','#8a2a20');age(w,h,.6)
})
draw('poster5',(w,h)=>{ // poetry
  box(0,0,w,h,'#2d2a55');for(let i=0;i<60;i++)disc(rnd()*w,rnd()*h*.6,range(.5,1.6),`rgba(255,244,214,${range(.3,.9)})`)
  disc(w*.72,h*.4,26,'#f6e3b0');c.fillStyle='#e86a44';for(let i=0;i<3;i++){const x=w*(.24+i*.26),y=h*.74;c.beginPath();c.arc(x,y-34,10,0,7);c.fill();c.beginPath();c.moveTo(x-17,y+14);c.quadraticCurveTo(x,y-46,x+17,y+14);c.fill()}
  line([[w*.5,h*.82],[w*.5,h*.6]],'#f6e3b0',3);c.fillStyle='#f6e3b0';c.beginPath();c.ellipse(w*.5,h*.58,6,9,0,0,7);c.fill()
  text('তিন কবি,',w/2,42,40,'#fff6dc',{weight:900});text('এক মাইক',w/2,86,40,'#ffb35c',{weight:900})
  foot(w,h,'সন্ধ্যায় নতুন কবিতা','নিজের খাতা সঙ্গে আনতে পারেন','#2d2a55','#f6e3b0');age(w,h)
})
draw('poster6',(w,h)=>{ // comedy with a ghost
  box(0,0,w,h,'#2e6b4a');for(let i=0;i<130;i++){const x=rnd()*w,y=h*range(.66,.9),l=range(14,44);line([[x,y],[x+range(-8,8),y-l]],pick(['#7dbb5c','#a8cf62','#1d4a33','#4f9a55']),2)}
  c.fillStyle='rgba(248,246,232,.94)';c.beginPath();c.moveTo(w*.3,h*.78);c.bezierCurveTo(w*.26,h*.34,w*.74,h*.34,w*.7,h*.78);for(let i=0;i<4;i++)c.quadraticCurveTo(w*(.65-i*.1),h*(.71+(i%2)*.03),w*(.6-i*.1),h*.78);c.fill()
  disc(w*.44,h*.55,5,'#1c2a22');disc(w*.56,h*.55,5,'#1c2a22');c.strokeStyle='#1c2a22';c.lineWidth=3;c.beginPath();c.arc(w*.5,h*.59,9,.2,2.9);c.stroke()
  box(w*.34,h*.42,w*.32,7,'#c23a2a');box(w*.4,h*.36,w*.2,h*.065,'#c23a2a')
  text('ঘাস ছিল',w/2,40,40,'#fff6dc',{weight:900});text('আলাদা',w/2,82,38,'#ffd35c',{weight:900})
  foot(w,h,'নাটক: ভাড়া বাকি একশ বছর','এক বাড়িওয়ালা, এক ভূত','#fff6dc','#173a28');age(w,h)
})

// ---- Notices, signs and labels --------------------------------------------
draw('notice',(w,h)=>{
  box(0,0,w,h,'#2b5a45');for(let i=0;i<900;i++)box(rnd()*w,rnd()*h,1.5,1.5,`rgba(${rnd()<.5?'190,220,190':'10,30,20'},.18)`)
  const sheet=(x,y,W,H,turn,col,fn)=>{c.save();c.translate(x,y);c.rotate(turn);box(2,3,W,H,'rgba(8,20,14,.4)');box(0,0,W,H,col);fn(W,H);disc(W/2,5,3,pick(['#d6402e','#e8b12f','#2f6fb0']));c.restore()}
  const body=(W,from,to,step=8)=>{for(let y=from;y<to;y+=step)box(9,y,(W-18)*range(.7,1),1.6,'rgba(40,36,34,.55)')}
  sheet(18,16,118,150,-.03,'#f6f1e2',(W,H)=>{text('বিজ্ঞপ্তি',W/2,22,17,'#8a1f1a',{weight:800});text('মিলনায়তন বুকিং',W/2,44,12,'#26221e');body(W,58,H-34);text('অফিস কক্ষ, নিচতলা',W/2,H-16,10,'#26221e',{weight:600})})
  sheet(150,24,104,84,.04,'#ffe98a',(W,H)=>{text('হারিয়েছে!',W/2,22,18,'#b5291d',{weight:900});text('একটা কালো ছাতা',W/2,44,12,'#26221e');text('বাঁকা হাতল',W/2,60,11,'#26221e',{weight:500});body(W,70,H-6,7)})
  sheet(148,122,112,140,-.015,'#e9f1f4',(W,H)=>{text('মহড়ার সময়',W/2,20,14,'#1d3f63',{weight:800});for(let i=0;i<6;i++){box(8,34+i*17,W-16,1,'rgba(30,50,80,.5)');text(['শনি','রবি','সোম','মঙ্গল','বুধ','বৃহ.'][i],12,43+i*17,10,'#1d2a3a',{align:'left',weight:600});text(['৪টা–৬টা','৫টা–৭টা','—','৪টা–৬টা','৫টা–৮টা','৩টা–৫টা'][i],W-12,43+i*17,10,'#1d2a3a',{align:'right',weight:500})}})
  sheet(22,184,108,112,.03,'#f7d9d0',(W,H)=>{text('গান শেখাই',W/2,24,17,'#7a1f3a',{weight:800});text('হারমোনিয়াম আছে',W/2,46,11,'#33211f');body(W,60,82);for(let i=0;i<7;i++)line([[8+i*15,H-20],[8+i*15,H]],'rgba(80,40,40,.5)',1)})
  sheet(276,14,214,128,.012,'#fbf6e6',(W,H)=>{box(0,0,W,30,'#1f6a58');text('নতুন সদস্য নেওয়া হবে',W/2,16,16,'#fff',{weight:700});text('আলো  ·  শব্দ  ·  মঞ্চসজ্জা',W/2,50,14,'#26221e');text('কাজ জানা লাগবে না, সময় লাগবে',W/2,72,11.5,'#5a2a1c',{weight:600});body(W,88,H-8)})
  sheet(280,158,98,136,-.04,'#fff',(W,H)=>{text('রক্ত দিন',W/2,26,19,'#c22418',{weight:900});c.fillStyle='#d8291c';c.beginPath();c.moveTo(W/2,42);c.bezierCurveTo(W/2+24,76,W/2+18,96,W/2,96);c.bezierCurveTo(W/2-18,96,W/2-24,76,W/2,42);c.fill();body(W,108,H-6)})
  sheet(394,162,100,64,.05,'#cfe6d2',(W,H)=>{text('পুরোনো বই',W/2,20,14,'#1c4a34',{weight:800});text('অর্ধেক দামে',W/2,40,12,'#26221e')})
  sheet(396,240,96,62,-.03,'#f3efe4',(W,H)=>{text('পানি অপচয় নয়',W/2,22,11.5,'#1d3f63',{weight:700});body(W,34,H-6)})
  frame(w,h,'rgba(20,34,26,.55)',6)
})
const glow=(name,bg,fg,top,sub,size)=>draw(name,(w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,bg[0]);g.addColorStop(1,bg[1]);c.fillStyle=g;c.fillRect(0,0,w,h);text(top,w/2,h*(sub?.4:.54),size,fg,{weight:800});if(sub)text(sub,w/2,h*.8,size*.36,fg,{font:latin,weight:800});frame(w,h,'rgba(0,0,0,.35)',4)})
glow('exit',['#0c7a48','#075a34'],'#f2fff4','বাহির','EXIT',38)
glow('onair',['#b3150f','#7a0b09'],'#ffece0','মাইক চালু','ON AIR',36)
glow('ticket',['#f2e6c6','#e2d0a4'],'#6e1f16','টিকিট','TICKETS',32)
glow('sound',['#22282a','#15191b'],'#e8e2cf','শব্দ নিয়ন্ত্রণ','SOUND',29)
glow('dressing',['#e6dcc2','#cfc09a'],'#4a1f18','সাজঘর','DRESSING ROOM',30)
draw('quiet',(w,h)=>{box(0,0,w,h,'#ece4cf');text('অনুষ্ঠান চলছে, আস্তে কথা বলুন',w/2,30,21,'#7a1c14',{weight:800});text('PROGRAMME IN PROGRESS · PLEASE SPEAK SOFTLY',w/2,58,11,'#3a332c',{font:latin,weight:700});frame(w,h,'#7a1c14',4);age(w,h,.5)})
draw('push',(w,h)=>{box(0,0,w,h,'#b99a4e');const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'rgba(255,246,206,.65)');g.addColorStop(.5,'rgba(120,86,30,.1)');g.addColorStop(1,'rgba(60,40,14,.5)');c.fillStyle=g;c.fillRect(0,0,w,h);text('ঠেলুন',w/2,32,25,'#2c2010',{weight:800});text('PUSH',w/2,62,13,'#2c2010',{font:latin,weight:800})})
draw('danger',(w,h)=>{box(0,0,w,h,'#e8c02c');c.fillStyle='#1a1712';c.beginPath();c.moveTo(w*.56,12);c.lineTo(w*.32,h*.42);c.lineTo(w*.48,h*.42);c.lineTo(w*.4,h*.66);c.lineTo(w*.68,h*.33);c.lineTo(w*.52,h*.33);c.fill();text('সাবধান',w/2,h*.78,21,'#1a1712',{weight:900});text('440 V',w/2,h*.93,10,'#1a1712',{font:latin,weight:800});frame(w,h,'#1a1712',4);age(w,h,.6)})
draw('tag',(w,h)=>{box(0,0,w,h,'#efe8d6');text('বক্তা',w/2,h/2,30,'#33302a',{weight:700});frame(w,h,'#a03a2a',3)})
draw('extinguisher',(w,h)=>{box(0,0,w,h,'#b81f17');box(0,26,w,74,'#f3ecd8');text('আগুন',w/2,46,25,'#b81f17',{weight:900});text('পিন টানুন, চাপ দিন',w/2,74,12,'#26221e',{weight:600});box(0,104,w,4,'rgba(255,220,200,.4)')})
draw('bottle',(w,h)=>{box(0,0,w,h,'#d8ecf2');box(0,h*.34,w,h*.36,'#2f7fb8');text('পানি',w/2,h*.52,20,'#fff',{weight:800})})
draw('laptop',(w,h)=>{box(0,0,w,h,'#0f1a24');for(let i=0;i<4;i++){const y=14+i*22;box(6,y,w-12,18,['#1f4a52','#3a4a2a','#5a3a22','#46325a'][i]);for(let x=8;x<w-9;x+=2){const a=Math.abs(Math.sin(x*.13+i*2)*Math.sin(x*.031+i))*8+1;box(x,y+9-a,1.2,a*2,['#5fd0d8','#b6d45c','#f0a24c','#c08af0'][i])}}box(w*.38,8,1.5,h-14,'#ff5a48')})
draw('paper',(w,h)=>{box(0,0,w,h,'#f4eedc');text('সংলাপ',w/2,10,10,'#3a2a20');for(let y=20;y<h-6;y+=6)box(6,y,(w-12)*range(.55,1),1.4,'rgba(40,36,60,.6)');line([[10,44],[34,43]],'rgba(200,40,30,.7)',1.5)})
// Old distribution board: slate, brass and somebody's handwriting.
draw('switch',(w,h)=>{
  box(0,0,w,h,'#4a4640');const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'rgba(220,210,190,.3)');g.addColorStop(1,'rgba(0,0,0,.35)');c.fillStyle=g;c.fillRect(0,0,w,h)
  box(10,10,w-20,64,'#2a2724');for(const [x,l] of [[50,'V'],[142,'A']]){disc(x,42,26,'#c8b98c');disc(x,42,23,'#f2ead2');c.strokeStyle='#2a2420';c.lineWidth=1.4;c.beginPath();c.arc(x,46,16,3.6,5.8);c.stroke();line([[x,50],[x+(l==='V'?6:-9),32]],'#a8241a',1.8);text(l,x,56,9,'#2a2420',{font:latin})}
  const names=['পাখা ১','পাখা ২','হল','হল','মঞ্চ','মঞ্চ','সিঁড়ি','বারান্দা']
  for(let i=0;i<8;i++){const x=32+(i%4)*43,y=104+Math.floor(i/4)*58;box(x-15,y-15,30,30,'#1b1917');disc(x,y,11,'#5a4028');disc(x-1,y-2,8,'#86603a');box(x-2.5,y-(i%3?9:-1),5,9,'#e6dcc0');box(x-19,y+18,38,13,'#e9dfc4');text(names[i],x,y+25,9.5,'#26201a',{weight:600})}
  for(let i=0;i<3;i++){box(18+i*56,206,44,24,'#d9d2c0');box(24+i*56,212,32,5,'#7a5a34');box(24+i*56,220,32,2,'#8c867a')}
  age(w,h,1)
})
draw('mixer',(w,h)=>{
  box(0,0,w,h,'#26292c');box(4,4,w-8,h-8,'#1c1f22')
  for(let i=0;i<16;i++){const x=16+i*17;for(let j=0;j<5;j++){disc(x,16+j*15,4.6,'#0d0e10');disc(x-.4,15.4+j*15,3.6,['#c23a2e','#3a78c2','#3a78c2','#c9ccd0','#d8a22e'][j]);line([[x,16+j*15],[x+range(-3,3),13+j*15]],'#fff',1)}
    box(x-1,94,2,66,'#050506');const y=range(104,150);box(x-5,y,10,8,'#d5d2c6');box(x-5,y+3.4,10,1.2,'#38342e');disc(x+5.5,90,1.6,rnd()<.6?'#54e070':'#5a2420')}
  box(290,14,20,70,'#0a0d0c');for(let j=0;j<12;j++)for(const k of [0,1])box(293+k*8,78-j*5,6,3.6,j>9?'#e2382a':j>7?'#e8b52c':'#3fcf62')
  box(288,96,24,60,'#101214');text('স্যার, ৩ নং ধরবেন না',w*.33,h-7,8.5,'#e8dfae',{weight:600})
})
draw('rack',(w,h)=>{box(0,0,w,h,'#15171a');for(let i=0;i<4;i++){const y=6+i*38;box(6,y,w-12,33,i%2?'#23272b':'#2b2f34');for(const x of [14,w-14]){disc(x,y+16,4,'#0c0d0f');disc(x,y+16,2,'#8e9499')}if(i===1)for(let k=0;k<20;k++)box(30+k*5,y+6,2.4,20,'#0b0c0e');else if(i<3){disc(w*.35,y+16,11,'#0c0d0f');disc(w*.35,y+16,9,'#7c8288');disc(w*.62,y+16,11,'#0c0d0f');disc(w*.62,y+16,9,'#7c8288')}else for(let k=0;k<6;k++)disc(40+k*15,y+16,3,k%3?'#46d860':'#e8a030')}})
draw('clock',(w,h)=>{
  box(0,0,w,h,'#d8d8d2');disc(w/2,h/2,w*.49,'#3a2418');disc(w/2,h/2,w*.44,'#f6f1e0')
  const digits='১২৩৪৫৬৭৮৯';for(let i=1;i<=12;i++){const a=i*Math.PI/6,t=i>9?'১'+['০','১','২'][i-10]:digits[i-1];text(t,w/2+Math.sin(a)*w*.35,h/2-Math.cos(a)*w*.35,14,'#26201a',{weight:700})}
  disc(w/2,h/2,4,'#26201a');age(w,h,.4)
})
draw('lamp',(w,h)=>{box(0,0,w,h,'#1a1a1c');for(let j=0;j<7;j++)for(let i=0;i<7;i++){const x=(i+.5+(j%2)*.5)*w/7.5,y=(j+.6)*h/7.4;if(Math.hypot(x-w/2,y-h/2)<w*.46){disc(x,y,3.9,'#cfcfcf');disc(x,y,2.4,'#ffffff')}}})
draw('bulb',(w,h)=>{const g=c.createRadialGradient(w/2,h/2,2,w/2,h/2,w/2);g.addColorStop(0,'#fff');g.addColorStop(.55,'#fff6e2');g.addColorStop(1,'#d8c8a8');c.fillStyle=g;c.fillRect(0,0,w,h)})
// The hall's own badge, invented: the vault, an open book, a voice.
draw('emblem',(w,h)=>{
  box(0,0,w,h,'#8a5420');const m=w/2;disc(m,m,m*.98,'#5a3012');disc(m,m,m*.93,'#d9a94e');disc(m,m,m*.84,'#7a241c')
  c.strokeStyle='#f0cf82';c.lineWidth=7;c.beginPath();for(let i=-20;i<=20;i++){const x=i/20;c[i>-20?'lineTo':'moveTo'](m+x*m*.56,m+m*.26-(1-x*x)*m*.82)}c.stroke()
  for(let k=1;k<4;k++){c.lineWidth=3.4;c.beginPath();c.arc(m,m*.98,m*.11*k,Math.PI*1.18,Math.PI*1.82);c.stroke()}
  c.fillStyle='#f6e6bd';for(const s of [-1,1]){c.beginPath();c.moveTo(m,m*1.3);c.quadraticCurveTo(m+s*m*.24,m*1.12,m+s*m*.54,m*1.24);c.lineTo(m+s*m*.54,m*1.46);c.quadraticCurveTo(m+s*m*.24,m*1.36,m,m*1.52);c.fill()}
  line([[m,m*1.3],[m,m*1.52]],'#7a241c',2);text('মিলনায়তন',m,m*1.68,15,'#f0cf82',{weight:700});age(w,h,.4)
})

// ---- Cloth, scenery, props ------------------------------------------------
draw('rolls',(w,h)=>{const cols=['#c9372c','#f2efe2','#2468a4','#e8b02e','#2f7d56','#f2efe2','#b72d63','#d9d4c4'];cols.forEach((k,i)=>{box(0,i*32,w,32,k);for(let j=0;j<5;j++)box(rnd()*w,i*32+range(4,22),range(20,70),range(3,8),pick(['rgba(20,20,40,.45)','rgba(255,255,255,.6)','rgba(180,30,30,.6)']))});for(let i=0;i<8;i++){const g=c.createLinearGradient(0,i*32,0,i*32+32);g.addColorStop(0,'rgba(255,255,255,.28)');g.addColorStop(.5,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.38)');c.fillStyle=g;c.fillRect(0,i*32,w,32)}})
// A painted flat from an old play: a wall, a window, a paper moon.
draw('flat',(w,h)=>{
  box(0,0,w,h,'#b98a52');for(let i=0;i<260;i++){c.fillStyle=`rgba(${pick(['208,160,100','150,100,58','226,184,126'])},${range(.1,.4)})`;c.beginPath();c.ellipse(rnd()*w,rnd()*h,range(8,46),range(3,10),range(-.4,.4),0,7);c.fill()}
  for(let j=0;j<4;j++)for(let i=0;i<5;i++){c.fillStyle=`rgba(150,66,40,${range(.35,.75)})`;c.fillRect(8+i*30+(j%2)*14,h-88+j*20,27,16)}
  box(w*.3,h*.16,w*.5,h*.48,'#4a2a18');box(w*.33,h*.19,w*.44,h*.42,'#1c2f5c');for(let i=0;i<34;i++)disc(w*range(.34,.76),h*range(.2,.56),range(.7,1.8),'rgba(255,240,200,.9)')
  disc(w*.64,h*.31,22,'#f2dc96');disc(w*.62,h*.3,20,'#1c2f5c');c.fillStyle='#152347';c.beginPath();c.moveTo(w*.33,h*.61);c.lineTo(w*.42,h*.5);c.lineTo(w*.5,h*.57);c.lineTo(w*.62,h*.49);c.lineTo(w*.77,h*.61);c.fill()
  box(w*.545,h*.19,5,h*.42,'#4a2a18');box(w*.33,h*.39,w*.44,5,'#4a2a18');box(w*.27,h*.64,w*.56,11,'#6a3e22');text('৩ নং দৃশ্য',w*.17,h*.08,17,'rgba(50,24,12,.75)',{weight:700});age(w,h,1.4)
})
draw('crate',(w,h)=>{box(0,0,w,h,'#4b3a2a');for(let i=0;i<4;i++){box(0,i*32,w,30,['#7c5b3a','#73532f','#81613f','#6b4d2f'][i])}text('নাটকের দল',w/2,42,26,'rgba(30,18,10,.8)',{weight:900});text('সাবধানে',w/2,82,23,'rgba(150,34,20,.85)',{weight:900});age(w,h,1.2)})
draw('trunk',(w,h)=>{box(0,0,w,h,'#2f5168');for(let i=0;i<40;i++){c.fillStyle=`rgba(${pick(['20,34,46','96,130,146','130,82,50'])},${range(.1,.4)})`;c.fillRect(rnd()*w,rnd()*h,range(3,26),range(1,4))}for(const x of [8,w-18])box(x,0,10,h,'#8b8a80');box(0,h*.28,w,5,'#8b8a80');box(w*.44,h*.2,30,26,'#b9b49c');text('পোশাক',w*.28,h*.68,26,'#e9dfc0',{weight:800})})
draw('leaf',(w,h)=>{const g=c.createLinearGradient(0,0,w,0);g.addColorStop(0,'#3f7a35');g.addColorStop(.48,'#6aa848');g.addColorStop(.52,'#d8d27a');g.addColorStop(.56,'#5a9a40');g.addColorStop(1,'#2f6230');c.fillStyle=g;c.fillRect(0,0,w,h);for(let i=0;i<14;i++){const y=h*(i+.5)/14;line([[w/2,y],[4,y-26]],'rgba(206,210,120,.5)',2);line([[w/2,y],[w-4,y-26]],'rgba(30,70,30,.5)',2)}})
pixels('steel',(u,v)=>{const k=.86+.16*(noise(u*4,v*96,4,96,3)-.5)+.1*(fbm(u*5,v*5,5,5,8,3)-.5);return [206*k,208*k,206*k]});wrap('steel')
pixels('white',(u,v)=>{const k=.97+.05*(fbm(u*6,v*6,6,6,3,3)-.5);return [255*k,255*k,255*k]});wrap('white')
// A cloth banner from some festival, never taken down.
draw('banner',(w,h)=>{
  box(0,0,w,h,'#d8472c');const g=c.createLinearGradient(0,0,w,0);g.addColorStop(0,'#b72a45');g.addColorStop(.5,'#d9502c');g.addColorStop(1,'#e59a2f');c.fillStyle=g;c.fillRect(0,0,w,h)
  for(let i=0;i<26;i++){const x=20+i*40;c.fillStyle='rgba(255,236,190,.85)';for(const y of [14,h-14]){c.beginPath();for(let k=0;k<6;k++){const a=k*Math.PI/3;c.ellipse(x+Math.cos(a)*6,y+Math.sin(a)*6,5,2.6,a,0,7)}c.fill();disc(x,y,2.4,'#7a1a1e')}}
  text('আন্তঃহল নাট্য উৎসব',w/2,h*.4,74,'#fff4d6',{weight:900});text('এসো, আলো জ্বালি  ·  মঞ্চটা সবার',w/2,h*.72,33,'#ffe0a0',{weight:700})
  for(let i=0;i<30;i++){c.fillStyle=`rgba(${rnd()<.5?'60,10,14':'255,230,190'},${range(.03,.09)})`;c.beginPath();const x=rnd()*w;c.moveTo(x,0);c.lineTo(x+range(10,40),0);c.lineTo(x+range(-30,60),h);c.fill()}
})
// Alpona along the stage front, half kicked away.
draw('alpona',(w,h)=>{
  const [X,Y]=cells.alpona,p=cells.planks;c.drawImage(canvas,p[0]+16,p[1]+16,480,h,0,0,w/2,h);c.drawImage(canvas,p[0]+16,p[1]+116,480,h,w/2,0,w/2,h)
  c.fillStyle='rgba(30,12,8,.25)';c.fillRect(0,0,w,h);c.strokeStyle='rgba(246,238,216,.9)';c.fillStyle='rgba(246,238,216,.9)';c.lineCap='round'
  const n=8,s=w/n
  for(let i=0;i<n;i++){
    const x=(i+.5)*s,y=h*.52
    for(let k=0;k<8;k++){const a=k*Math.PI/4;c.lineWidth=3;c.beginPath();c.ellipse(x+Math.cos(a)*19,y+Math.sin(a)*19,14,6,a,0,7);c.stroke()}
    disc(x,y,6,'rgba(246,238,216,.92)');disc(x,y,3,'#a5321f')
    for(const q of [-1,1]){c.lineWidth=3.4;c.beginPath();c.moveTo(x+q*36,y);c.bezierCurveTo(x+q*46,y-34,x+q*62,y-26,x+q*56,y-8);c.stroke();c.beginPath();c.moveTo(x+q*36,y);c.bezierCurveTo(x+q*46,y+34,x+q*62,y+26,x+q*56,y+8);c.stroke()}
    for(let k=0;k<8;k++)disc((i+(k+.5)/8)*s,h*.09,2.6,'rgba(246,238,216,.85)')
  }
  line([[0,h*.03],[w,h*.03]],'rgba(214,150,60,.8)',4);line([[0,h*.95],[w,h*.95]],'rgba(214,150,60,.7)',4)
  // Shoes and chair legs, mostly near the floor.
  for(let i=0;i<420;i++){const x=rnd()*w,y=h*(1-rnd()*rnd()*.9),l=range(4,30);line([[x,y],[x+range(-l,l),y+range(-3,3)]],rnd()<.65?`rgba(44,24,16,${range(.2,.6)})`:`rgba(150,104,70,${range(.15,.4)})`,range(1,4))}
})
window.sheet=()=>canvas.toDataURL('image/png')
window.where=Object.fromEntries(Object.entries(cells).map(([k,[x,y,w,h,p,mw,mh]])=>[k,{at:[(x+p)/S,(y+p)/S,(w-2*p)/S,(h-2*p)/S],m:[mw,mh]}]))
// The name above the canopy, large and plain, to be traced into raised letters.
window.lettering=()=>{
  const a=document.createElement('canvas');a.width=4096;a.height=512;const q=a.getContext('2d')
  q.fillStyle='#000';q.fillRect(0,0,4096,512);q.fillStyle='#fff';q.textAlign='center';q.textBaseline='middle'
  q.font='800 330px '+bn;q.fillText('ছাত্র-শিক্ষক কেন্দ্র মিলনায়তন',2048,262,4000)
  return a.toDataURL('image/png')
}
