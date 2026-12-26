// Original paintings for the rickshaw backboard, its bands and the CNG hood.
// Every picture works in its own proportions: a circle drawn here is still a
// circle on the vehicle, although the atlas tile itself is always 512 x 256.
import {enamel,ink} from './rickshaw-art-brush.js'
import {painted} from './rickshaw-art-letters.js'

const tau=Math.PI*2
const cream='#fff1cf',gold='#ffc62e',red='#e3251f',teal='#0f9d98',maroon='#7a1036'
const row=(n,draw)=>{for(let i=0;i<n;i++)draw(n>1?i/(n-1):.5,i)}

// Scalloped tin edge. The gold line sits just inside the wooden trim, which
// hides the top 32 and the bottom 19 units of the board.
function scallops(k){
  const [l,t,r,b]=[9,30,503,274]
  for(const [x,y,w,h] of [[0,0,512,t+11],[0,b-11,512,40],[0,0,l+11,292],[r-11,0,20,292]])k.rect(maroon,x,y,w,h)
  const tooth=(x,y,a,i)=>k.local(x,y,a,1,1,()=>{
    k.oval(i%2?teal:'#0b6f86',(k.rand()-.5)*.7,(k.rand()-.5)*.7,9.4,8.4,0,ink,1.1);k.rect(maroon,-12,-14,24,13)
    k.oval(i%2?cream:gold,0,3.6,2.8,2.8)
  })
  row(23,(u,i)=>{tooth(l+18+u*(r-l-36),t+10,0,i);tooth(l+18+u*(r-l-36),b-10,Math.PI,i)})
  row(11,(u,i)=>{tooth(l+10,t+22+u*(b-t-44),-Math.PI/2,i);tooth(r-10,t+22+u*(b-t-44),Math.PI/2,i)})
  for(const y of [t+3.5,b-3.5])k.line(gold,2.4,[[l+3,y],[256,y+.5],[r-3,y]])
  for(const x of [l+3.5,r-3.5])k.line(gold,2.4,[[x,t+3],[x+.4,150],[x,b-3]])
}

// Shiuli, the night jasmine: small white pinwheels on an orange stalk.
function shiuli(k,x,y,r,turn=0){
  row(6,(u,i)=>k.local(x,y,turn+i*tau/6,1,1,()=>{
    k.form(k.blend(0,-r,0,0,'#ffffff','#fff6e6','#ffb26a'),[[0,0,1],[-r*.36,-r*.5],[-r*.2,-r*.98],[r*.16,-r*.9],[r*.4,-r*.62]],ink,1.2)
    k.comma('#e9cdb6',r*.12,-r*.78,-r*.08,r*.5,r*.09)
  }))
  k.oval('#ff6a1a',x,y,r*.24,r*.24,0,ink,.9);k.oval(gold,x-r*.05,y-r*.06,r*.09)
}

// Old Dhaka against the evening sun, with one tall new block at each side.
function skyline(k){
  const wall='#9c1a4c',far='#d8502f'
  k.form(far,[[160,176,1],[166,150],[190,146],[214,152],[256,144],[300,152],[322,146],[346,150],[352,176,1]],null)
  k.mirror(256,s=>{
    k.rect(wall,48,s>0?128:136,17,48);k.rect(wall,51,s>0?122:130,8,8)
    k.rect(wall,27,116,5.4,60);k.form(wall,[[25.6,117,1],[27,110],[29.7,104,1],[32.4,110],[33.8,117,1]],null)
    k.rect(gold,26,124,7.4,1.8);k.rect(gold,26,142,7.4,1.8)
    k.rect(wall,33,156,16,20);k.form(wall,[[34,157,1],[34.6,150],[40.5,143,1],[46.4,150],[47,157,1]],null)
    for(let i=0;i<8;i++)k.rect(i%3?gold:'#ffe9a0',51+i%2*7,(s>0?133:141)+(i>>1)*8,3.6,4)
    for(const x of [15.6,40.5]){k.oval('#ffb030',x,164,3,5);k.rect('#ffb030',x-3,164,6,10)}
  })
  k.rect(wall,233,150,46,28);k.rect(wall,240,145,32,6);k.form(wall,[[241,146,1],[238.5,137],[245,128.5],[256,120,1],[267,128.5],[273.5,137],[271,146,1]],null)
  k.line(wall,1.6,[[256,122],[256,112]]);k.oval(gold,256,113,1.9)
  k.comma('#f08a4a',246,140,4,-11,3.6);k.oval('#ffb030',256,162,4.4,8);k.rect('#ffb030',251.6,162,8.8,12)
  k.rect(k.blend(0,174,0,212,'#ffb03a','#b81f45'),160,174,192,60)
  row(12,(u,i)=>k.comma(i%2?'#ffe9a0':'#7c1030',184+k.rand()*140,179+k.rand()*16,16,0,2.2,.06))
}

// Doyel, the magpie robin and national bird. Painted once, facing left, on
// the right half of the board.
function doyel(k){
  k.line(ink,11.5,[[252,216],[190,198],[130,206],[60,192]]);k.line('#7a4526',7.6,[[252,216],[190,198],[130,206],[60,192]])
  k.line('#d79a55',2,[[246,211],[190,195],[130,203],[70,191]])
  for(const [x,y,l,a] of [[70,191,30,-1.2],[150,200,28,.5],[166,202,26,2.5]])k.leaf(x,y,l,l*.48,a)
  // Cocked tail: black above, white outer feathers below
  k.form(cream,[[126,152,1],[152,116],[184,64],[194,59],[204,66],[199,80],[173,130],[148,172,1]],ink,1.6)
  k.form('#11132b',[[124,152,1],[150,114],[182,64],[192,60],[199,68],[169,124],[142,167,1]],null)
  row(4,u=>k.comma('#4f86d8',150+u*32,118-u*50,-9,15,2.6))
  k.line(ink,1.2,[[201,76],[173,128],[150,166]])
  const body=[[53,100],[57,90],[68,84],[82,90],[92,105],[114,125],[144,150,1],[140,168],[118,185],[90,185],[68,170],[57,146],[53,124]]
  k.form('#11132b',body,cream,2.8)
  k.within(()=>k.trace(body,true),()=>{
    k.form(k.blend(60,144,110,190,'#ffffff','#f4e3cc','#c9b7c6'),[[50,140,1],[74,151],[108,160],[150,152,1],[150,196,1],[50,196,1]],null)
    k.form(k.glow(66,92,40,'#4a6fd0','#1c2250','#11132b00'),[[50,80],[90,80],[100,120],[50,130]],null)
    row(7,(u,i)=>k.comma('#b9a3bd',80+u*50,178-Math.abs(u-.4)*12,-7,-9,2.4,.1))
    row(6,u=>k.comma('#5f95e6',60+u*8,118+u*18,2,13,2.6,-.1))
  })
  k.form(k.blend(90,118,160,166,'#2b3f9a','#141736'),[[86,117],[104,118],[132,138],[166,168,1],[128,163],[98,146]],'#8cc4f4',1.2)
  k.form('#ffffff',[[95,130],[104,130],[146,157,1],[124,155],[102,142]],null)
  row(4,u=>k.comma('#8cc4f4',106+u*26,122+u*19,12,11,2.8))
  row(5,u=>k.comma('#7cc0f2',74+u*22,91+u*26,9,8,3.2,.1))
  k.form('#23263a',[[54,97,1],[43,99],[33,104,1],[44,107],[54,108,1]],cream,1.5);k.line('#8cc4f4',.9,[[36,103.6],[52,102.4]])
  k.oval(cream,67,99,5.6,5.6);k.oval(ink,66.4,99,4);k.oval('#fff',65,97.4,1.5)
  for(const x of [92,110]){k.line(cream,5,[[x,184],[x-3,199]]);k.line('#2a2a3a',2.6,[[x,183],[x-3,200],[x-9,202]])}
}

function backboard(k){
  k.rect(k.blend(0,30,0,282,'#ffc928','#ff9a1c','#f2472b','#c4144e'),0,0,512,292)
  // Wet strokes left in the ground coat
  row(54,(u,i)=>k.comma(['#ffffff22','#c0201c1c','#fff39a22'][i%3],k.rand()*500,44+u*216,40+k.rand()*70,k.rand()*6-3,6+k.rand()*7,.05))
  row(23,(u,i)=>{
    const a=(u-.5)*3.6,l=i%2?72:50
    k.comma(i%2?'#fff2a8':'#ffe25a',256+Math.sin(a)*90,140-Math.cos(a)*90,Math.sin(a)*l,-Math.cos(a)*l,i%2?10:8)
  })
  k.oval('#c3143c',256,140,93,93,0,ink,2)
  row(30,(u,i)=>{const a=i*tau/30;k.oval(i%2?gold:cream,256+Math.sin(a)*87,140-Math.cos(a)*87,3.3)})
  const sun=()=>{k.c.beginPath();k.c.ellipse(256,140,81,81,0,0,tau)}
  k.within(sun,()=>{
    k.rect(k.glow(256,96,112,'#ffe45c','#ffb526','#fb7a1f','#e8432a'),170,50,172,180)
    row(46,(u,i)=>{const a=i*tau/46+k.rand()*.1;k.comma(i%2?'#fff3a038':'#e0401f2c',256+Math.sin(a)*78,130-Math.cos(a)*78,-Math.sin(a)*44,Math.cos(a)*44,7)})
    skyline(k)
  })
  painted(k,'ঢাকা',256,85,39,{weight:700,fill:['#e8232c','#c0112f','#8c0d33'],edge:'#fff3cf',contour:.075,depth:.05,shade:'#a8430f',shine:'#ff9a86',max:120})
  k.mirror(256,()=>{
    doyel(k)
    k.leaf(212,150,30,14,2.4);k.leaf(212,134,28,13,.9);shiuli(k,208,147,18,.4);shiuli(k,217,117,12.5,.1);shiuli(k,223,172,10,.7)
    row(4,(u,i)=>k.leaf(220,206,46,21,.5+i*1.55));k.rose(220,206,28)
    k.leaf(176,226,34,16,-1.7);k.leaf(176,226,36,17,1.9);k.rose(176,226,20,'#c04a00','#ffb200','#ffe98a')
    k.leaf(30,252,66,30,1.18);k.leaf(26,257,62,25,1.6)
  })
  k.lily(256,257,82,'#d3125f','#ffffff')
  k.wear(512,292)
  scallops(k)
}

// Rui carp: long enough to survive every strip it is stretched over.
function carp(k,x,y,l,back,belly){
  k.local(x,y,0,l/100,l/100,()=>{
    k.form(back,[[56,-3],[72,-16],[90,-25,1],[80,0],[90,25,1],[72,16],[56,4]],ink,2.8)
    for(const s of [-1,1])row(3,u=>k.comma(cream,84-u*4,s*(19-u*6),-16,-s*(11-u*4),3))
    k.form(back,[[-10,-19],[4,-33],[14,-36,1],[34,-17]],ink,2.6);row(3,u=>k.comma(cream,4+u*12,-31+u*8,2,11-u*4,2.8))
    k.form(back,[[2,18],[8,31,1],[24,17]],ink,2.4);k.form(back,[[34,12],[44,25,1],[50,9]],ink,2.4)
    k.form(k.blend(0,-24,0,24,back,back,belly,'#fff8dc'),[[-54,3,1],[-36,-14],[0,-23],[36,-14],[64,-2],[64,4],[36,14],[0,22],[-36,15]],ink,2.8)
    for(let j=-1;j<2;j++)row(5-Math.abs(j),(u,i)=>k.comma('#fff4c4',-6+i*13+Math.abs(j)*5,j*8-4,1,9,4.2,-.45))
    k.form('#d3202a',[[-24,-16,1],[-18,0],[-24,16,1],[-29,0]],ink,1.6);k.oval('#fff',-36,-3,5.8,5.8,0,ink,1.4);k.oval(ink,-37,-3,3);k.oval('#fff',-38,-4.4,1.1)
  })
}
function jewel(k,x,s,colour,petals){
  k.poly(cream,[[x-34*s,60],[x,60-43*s],[x+34*s,60],[x,60+43*s]],ink,1.6)
  k.poly(colour,[[x-27*s,60],[x,60-34*s],[x+27*s,60],[x,60+34*s]],ink,1.3)
  row(8,(u,i)=>{const a=i*tau/8;k.comma(petals,x+Math.sin(a)*17*s,60-Math.cos(a)*17*s,-Math.sin(a)*13*s,Math.cos(a)*13*s,8*s)})
  k.oval(gold,x,60,4.6*s,4.6*s,0,ink,1.1)
}
// One tile, four strips. The sides are mirrored, so the band is symmetrical
// and never carries letters.
function band(k){
  k.rect(k.blend(0,0,0,119,'#0b3f94','#0f86b4','#0b3f94'),0,0,512,119)
  row(40,(u,i)=>k.comma(i%2?'#ffffff18':'#06205a22',k.rand()*490,16+k.rand()*86,40+k.rand()*50,0,5,.05))
  k.mirror(256,()=>{
    row(9,()=>k.comma('#a4f0f2',52+k.rand()*96,26+k.rand()*68,15,0,2.6,.2))
    k.leaf(18,97,46,20,1.02);k.leaf(18,99,44,17,1.5)
    carp(k,107,58,92,'#ff7420','#ffd34a')
    jewel(k,221,.84,red,cream)
    for(const y of [28,92])for(const x of [195,247])k.comma('#5fd6a0',x,y,0,y<60?15:-15,7)
  })
  k.lily(256,96,62,'#e0216f','#fff0ee')
  for(const [y,s] of [[0,1],[119,-1]]){
    k.rect(ink,0,Math.min(y,y+s*15),512,15);k.rect(gold,0,Math.min(y,y+s*13.4),512,13.4)
    row(27,(u,i)=>k.poly(i%2?cream:red,[[i*19.7-9,y+s*2],[i*19.7+9,y+s*2],[i*19.7,y+s*12.2]],ink,.9))
  }
  k.wear(512,119,110)
}

// CNG hood back. The colours are brighter than emerald enamel looks in a
// photograph, because daylight in the game cools and darkens them.
function hoodBack(k){
  k.rect(k.blend(0,0,0,256,'#17a869','#0d8f5a','#086a43'),0,0,512,256)
  row(60,(u,i)=>k.comma(['#ffffff14','#04402a1e','#b6ff9a14'][i%3],k.rand()*500,20+u*216,60+k.rand()*90,k.rand()*6-3,7+k.rand()*8,.04))
  const box=(inset,style,w)=>{
    const [l,t,r,b]=[inset,inset-2,512-inset,258-inset]
    for(const pts of [[[l,t],[256,t+.7],[r,t]],[[l,b],[256,b-.6],[r,b]],[[l,t],[l+.6,128],[l,b]],[[r,t],[r-.5,128],[r,b]]])k.line(style,w,pts)
  }
  box(17,ink,7.6);box(17,gold,5);box(24,red,2.6)
  k.mirror(256,()=>{
    row(3,(u,i)=>k.comma(i%2?red:gold,226,30,-22+u*20,2+u*20,6.5))
    k.oval(cream,226,30,3.6,3.6,0,ink,1)
  })
  const cloth=[[92,165,1],[256,161],[420,165,1],[430,191,1],[420,217,1],[256,213],[92,217,1],[82,191,1]]
  k.form(cream,cloth.map(([x,y])=>[x+3,y+4]),'#06301f',1.5);k.form('#fff8e6',cloth,ink,2)
  for(const y of [169.5,210.5])k.line(red,2.2,[[100,y+1],[256,y-2.4],[412,y+1]])
  painted(k,'সি.এন.জি চালিত',256,192,35,{weight:700,nib:.05,fill:['#1c5fc4','#0f3488'],contour:0,shine:null,max:300})
  k.mirror(256,()=>{
    for(const [a,l] of [[-1.95,54],[-1.15,56],[-.35,52],[2.9,44],[1.2,44]])k.leaf(188,188,l,27,a)
    k.rose(188,188,35)
    k.leaf(150,214,24,12,-1.5);k.rose(158,216,11,'#c04a00','#ffb200','#ffe98a')
  })
  painted(k,'মায়ের দোয়া',256,97,94,{arch:14,swell:.06,max:410,fill:['#fff07a','#ffc42a','#ff8a1f','#e8321f']})
  k.wear(512,256)
}

// [height in the picture's own units, random stream, painter]
export const panels={9:[292,911,backboard],10:[119,502,band],37:[256,801,hoodBack]}
// Call with the canvas origin at the tile's top left corner. Paint stays
// inside the tile, and the canvas is handed back exactly as it was.
export function paintPanel(c,tile){
  const [height,seed,paint]=panels[tile]
  c.save()
  c.beginPath();c.rect(0,0,512,256);c.clip()
  c.scale(1,256/height)
  paint(enamel(c,seed))
  c.restore()
}
