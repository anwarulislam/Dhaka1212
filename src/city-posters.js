// The two adjacent 512 × 320 poster cells already belong to the facade
// sheet. Both maps use them as a single row of eight pasted flyers.
// A column samples one sheet. Wider panels include neighbours and sometimes
// the run of small classified ads along the foot of the wall.
import {hash,random} from './city-build-plots.js'

const pitch=128,flyers=8
const key=(start,count,h)=>'paste'+start+'-'+count+'-'+h
export function posterStrip(seed,aspect){
  // The callers already filter by seed % 3 or % 4. Mix the high bits too.
  const n=hash(seed,417),h=aspect>1&&aspect<2.8&&(n&1)?320:240
  const count=Math.max(1,Math.min(flyers-1-(n&1),Math.round(aspect*h/pitch)))
  return key((n>>>1)%(flyers+1-count),count,h)
}

// Scuffed ink and fibres belong to the sheet, independent of the dirt on
// its host wall. Draw once into the original cell, with a separate random
// stream so a new tear never moves a flyer or changes a street prop.
export function wornPaper(g,x,y,w,h,seed){
  const rnd=random(hash(seed,821)),height=h*128/w,short=height<90
  g.save();g.translate(x,y);g.scale(w/128,w/128)
  g.beginPath();g.rect(0,0,128,height);g.clip()
  g.lineJoin='round';g.lineCap='round'

  // Tide marks left by damp paste. Concentrate them near the margins.
  for(let i=0;i<(short?2:4);i++){
    g.save()
    g.translate(i%2?127:1,rnd()*height);g.rotate((rnd()-.5)*.87)
    g.scale(.39+rnd()*.43,1.3)
    const r=19+rnd()*38
    const wash=g.createRadialGradient(0,0,0,0,0,r)
    wash.addColorStop(0,'#6a472343');wash.addColorStop(.72,'#955d300e')
    wash.addColorStop(.86,'#70391015');wash.addColorStop(1,'#65341100')
    g.fillStyle=wash;g.fillRect(-r,-r,2*r,2*r);g.restore()
  }
  // Fine buckles catch light on one side. A raised ridge peters out
  // part-way across the print rather than crossing the whole design.
  const folds=short?2:3+Math.floor(rnd()*3)
  for(let i=0;i<folds;i++){
    g.save();g.translate(i%2?128:0,rnd()*height)
    g.scale(i%2?-1:1,1);g.rotate((rnd()-.5)*1.55)
    const d=14+rnd()*51,k=rnd()*7-3.5
    g.beginPath();g.moveTo(0,0);g.lineTo(d*.29,k);g.lineTo(d*.69,k*.4);g.lineTo(d,1)
    g.strokeStyle='#41230823';g.lineWidth=1.5;g.stroke()
    g.beginPath();g.moveTo(0,-1.5);g.lineTo(d*.29,k-1);g.lineTo(d*.69,k*.4-.9)
    g.strokeStyle='#fff4cf42';g.lineWidth=1.2;g.stroke()
    g.restore()
  }
  // Fragments of an older print remain under the ragged, white pulp.
  const tears=short?3:3+Math.floor(rnd()*5)
  for(let i=0;i<tears;i++){
    g.save()
    if(i%3===0){
      g.translate(rnd()*128,i%2?height:0);g.rotate(i%2?-Math.PI/2:Math.PI/2)
    }else{
      g.translate(i%2?128:0,rnd()*height);g.scale(i%2?-1:1,1)
    }
    const length=4+rnd()*16,depth=1+rnd()**2*9
    g.beginPath();g.moveTo(-4,-length)
    for(let v=-length;v<length;v+=1+rnd()*2.6){
      const reach=depth*(1-Math.abs(v)/length)
      g.lineTo(reach*(.5+.6*rnd())+rnd()*2,v)
    }
    g.lineTo(-4,length)
    g.lineWidth=2.7;g.strokeStyle='#3c201538';g.stroke()
    g.lineWidth=1.6;g.strokeStyle='#ede0c4df';g.stroke()
    g.fillStyle=rnd()<.5?'#b3a087':'#c9bc9c';g.fill()
    g.clip();g.rotate((rnd()-.5)*.68)
    g.fillStyle=rnd()<.5?'#86412b91':'#30404488'
    g.fillRect(-6,-7,18,3);g.fillRect(-6,-1,12,1);g.fillRect(-6,2,12,1)
    g.restore()
  }
  g.restore()
}

export function paintStreetPosters(g,tiles,size){
  // Recover the logical pixel origin before the three-pixel UV inset.
  const left=Math.round(tiles.poster0[0]*size)-3,top=Math.round((1-tiles.poster0[3])*size)-3
  for(const h of [240,320])for(let start=0;start<flyers;start++){
    for(let count=1;count<flyers&&start+count<=flyers;count++){
      const name=key(start,count,h),x=left+start*pitch
      tiles[name]=[(x+3)/size,1-(top+h-3)/size,(x+count*pitch-3)/size,1-(top+3)/size]
    }
  }
  const rnd=random(72331),cream='#fff0c9',coal='#1d2930',red='#b72d22',gold='#ffc648'
  function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
  function oval(x,y,w,h,c,angle=0){
    g.beginPath();g.ellipse(x,y,w,h,angle,0,2*Math.PI);g.fillStyle=c;g.fill()
  }
  function path(c,width,x,y,...points){
    g.beginPath();g.moveTo(x,y)
    for(let i=0;i<points.length;i+=2)g.lineTo(points[i],points[i+1])
    if(width){g.strokeStyle=c;g.lineWidth=width;g.stroke()}
    else{g.fillStyle=c;g.fill()}
  }
  function type(text,y,size,color,w=108,x=64){
    g.font=/\p{Script=Bengali}/u.test(text)?'900 '+size+'px "Noto Sans Bengali",sans-serif':'400 '+size+'px Anton,sans-serif'
    g.fillStyle=color;g.fillText(text,x,y,w)
  }
  function band(text,y,h,bg,ink,size=h*.72){
    rect(4,y,120,h,bg);type(text,y+h*.53,size,ink)
  }
  function rays(x,y,n,length,c){
    g.save();g.translate(x,y)
    for(let i=0;i<n;i++){
      path(c,0,0,0,length,-4,length,4)
      g.rotate(2*Math.PI/n)
    }
    g.restore()
  }

  function tuition(){
    const blue='#183662'
    rect(4,5,120,230,cream)
    band('SSC  •  HSC',7,30,blue,cream,21)
    type('দিশা',67,41,blue);type('কোচিং সেন্টার',96,18,red)
    // Open exercise book and a pencil silhouetted against a sunrise.
    oval(64,145,31,31,gold)
    path(blue,0,15,129,64,146,113,129,113,159,64,175,15,159)
    for(const s of [-1,1]){
      path(cream,0,64,141,64+s*42,124,64+s*42,151,64,168)
      for(let y=147;y<164;y+=5)path(blue,1.2,64+s*4,y,64+s*37,y-13)
    }
    path(red,8,70,147,88,113);path(blue,0,68,144,73,147,65,154)
    type('গণিত ও ইংরেজি',190,16,blue)
    band('ভর্তি চলছে',202,31,red,cream)
  }

  function recharge(){
    const sea='#064c50',lime='#c5e356'
    rect(4,5,120,230,sea)
    type('ALL SIM',32,35,lime)
    path('#159085',0,4,81,124,45,124,122,4,164)
    g.save();g.translate(58,103);g.rotate(-.24)
    rect(-29,-51,58,101,coal);rect(-25,-46,50,85,cream)
    oval(0,44,3,3,cream);rect(-11,-44,22,4,coal)
    for(let i=0;i<4;i++)rect(-20+11*i,15-9*i,8,11+i*9,sea)
    type('4G',-22,27,sea,40,0);g.restore()
    oval(95,128,24,24,'#ed5b2e');type('৳',129,37,cream,40,95)
    type('রিচার্জ',180,36,cream)
    band('ডাটা প্যাক',202,31,lime,sea)
  }

  function biryani(){
    const curry='#932222'
    rect(4,5,120,230,curry)
    type('পুরান ঢাকার',23,18,cream)
    type('কাচ্চি',61,41,gold)
    rays(64,128,26,53,'#ffe76f5e')
    oval(64,137,55,40,'#532125');oval(64,133,55,39,cream)
    oval(64,132,48,32,'#c86b27')
    for(let i=0;i<138;i++){
      const a=rnd()*6.28,r=Math.sqrt(rnd())
      oval(64+46*r*Math.cos(a),129+29*r*Math.sin(a),3,1.3,i%3?gold:cream,a+i)
    }
    oval(46,123,14,11,'#743719',-.34);oval(53,119,10,5,'#a75424',.43)
    oval(83,117,11,15,cream,-.52);oval(83,119,7,8,'#f49c25')
    path('#307031',5,61,132,72,145,89,147)
    path('#429443',2,61,131,72,144,96,147)
    type('দুপুরের স্পেশাল',191,17,cream)
    band('KACCHI HOUSE',204,28,gold,curry,19)
  }

  function cycle(){
    const blue='#104755',paper='#f0e7ca'
    rect(4,5,120,230,paper)
    type('CYCLE',37,48,blue);type('DOCTOR',77,32,red)
    for(const x of [31,97]){
      oval(x,146,24,24,blue);oval(x,146,20,20,paper)
      for(let i=0;i<9;i++)path(blue,.9,x,146,x+19*Math.cos(.7*i),146+19*Math.sin(.7*i))
    }
    path(red,4,31,146,48,117,84,117,59,146,31,146)
    path(red,4,59,146,45,107);path(blue,5,39,106,51,106)
    path(blue,3.6,97,146,79,101,90,101,93,108)
    oval(59,146,7,7,blue);oval(59,146,3,3,paper)
    type('সাইকেল মেরামত',189,18,blue)
    band('PARTS + SERVICE',204,28,blue,paper,17)
  }

  function festival(){
    const plum='#732344',petal='#f95532'
    rect(4,5,120,230,gold)
    // Rickshaw-painted flowers around the neck of an ektara.
    for(const [x,y,r] of [[36,42,14],[95,75,16],[27,102,10]]){
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4
        oval(x+r*Math.cos(a),y+r*Math.sin(a),r*.88,r*.42,petal,a)
      }
      oval(x,y,r*.65,r*.65,plum)
      oval(x,y,r*.36,r*.36,cream)
    }
    g.save();g.translate(60,121);g.rotate(.27)
    path(plum,5,-20,-5,0,-86,20,-5)
    path(plum,4,-9,-92,10,-92);path(plum,4,0,-84,0,-100)
    oval(0,-101,5,5,plum)
    oval(0,0,24,18,plum);oval(0,2,18,12,petal)
    path(cream,1.5,0,0,0,-75);path(cream,3,-7,0,7,0);g.restore()
    type('বসন্ত',161,38,plum);type('উৎসব',193,30,plum)
    band('রমনা বটমূল',211,21,plum,cream,15)
  }

  function rent(){
    rect(4,5,120,230,cream)
    band('TO-LET',8,55,red,cream,42)
    type('ফ্ল্যাট ভাড়া',82,23,coal)
    for(const [x,y,w,col] of [[16,129,30,'#bd9069'],[78,115,34,'#ab633e'],[39,101,46,coal]]){
      rect(x,y,w,73-(y-101),col);rect(x-3,y-2,w+6,4,col)
      for(let j=y+8;j<168;j+=13)for(let k=x+4;k<x+w-6;k+=10)rect(k,j,6,7,cream)
    }
    rect(11,174,106,4,coal)
    type('দুই বেডরুম',193,21,red)
    band('যোগাযোগ নিচতলায়',208,24,coal,cream,14)
  }

  function chai(){
    const green='#136239'
    rect(4,5,120,230,green)
    type('মালাই',39,39,cream);type('চা',82,48,gold)
    oval(64,151,53,17,'#09352c');oval(64,147,51,16,gold);oval(64,146,43,11,cream)
    oval(96,122,17,14,cream);oval(96,122,11,9,green)
    path(cream,0,26,108,39,148,85,148,96,108)
    path('#c7af83',0,26,108,44,109,51,148,39,148)
    oval(61,108,35,12,cream);oval(61,109,31,9,'#aa5927')
    oval(65,107,18,5,'#d89649')
    path(red,4,31,123,47,127,72,127,90,123)
    type('গরম গরম',187,24,cream)
    band('TEA  STALL',205,27,gold,green,18)
  }

  function studio(){
    const indigo='#20255a',rose='#be305b',sky='#88d5e1'
    rect(4,5,120,230,indigo)
    type('STUDIO',37,42,cream)
    for(const [i,color] of [rose,gold,sky].entries())rect(4,72+15*i,120,15,color)
    rect(19,78,90,60,coal);rect(24,70,22,9,coal);rect(49,65,33,15,coal)
    rect(19,78,90,12,cream);rect(93,81,11,6,rose)
    for(const [r,color] of [[34,cream],[30,coal],[25,sky],[23,indigo],[15,coal]])oval(64,111,r,r,color)
    oval(55,102,7,7,cream);oval(69,116,4,4,sky)
    type('পাসপোর্ট ছবি',165,23,cream);type('৫ মিনিটে',193,25,sky)
    band('PHOTO  •  PRINT',209,23,rose,cream,16)
  }

  const classifieds=[
    ['প্রাইভেট ব্যাচ','SPOKEN ENGLISH'],['কুরিয়ার','SAME DAY'],['টিফিন সার্ভিস','হোম ডেলিভারি'],['বাসা বদল','PICKUP VAN'],
    ['গানের স্কুল','ভর্তি চলছে'],['AC SERVICE','বাসায় গিয়ে মেরামত'],['ফটোকপি','LASER PRINT'],['সেলাই','শেখানো হয়']
  ]
  g.save();g.translate(left,top)
  g.beginPath();g.rect(0,0,pitch*flyers,320);g.clip()
  g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineCap='round'
  rect(0,0,1024,320,'#93867370')
  for(const [i,paint] of [tuition,recharge,biryani,cycle,festival,rent,chai,studio].entries()){
    g.save();g.translate(i*pitch,0)
    // Wavering paste lines, dog ears and cheap overprinted slips.
    g.translate(64,117);g.rotate((rnd()-.5)*.044);g.translate(-64,-117)
    rect(3,5,124,234,'#463831');rect(1,3,125,233,'#e7dbc3')
    paint()
    const seed=Math.floor(rnd()*65536)
    if(i%3!==1){
      const l=i%2?124:4,s=i%2?-1:1,d=10+i
      path('#39201577',0,l,236-d,l+s*d,236,l,236)
      path('#e5d7b8',0,l,236-d,l+s*d*.88,236-d*.6,l+s*d,236)
    }
    wornPaper(g,1,3,125,233,seed)
    g.translate(0,241+rnd()*8);g.rotate(.09*(rnd()-.5))
    const [a,b]=classifieds[i],ink=i%3?coal:red
    rect(2,1,125,78,['#f2b7a8','#efe7c5','#aaccc1','#ead37b'][i%4])
    rect(6,6,116,2,ink);type(a,26,24,ink);type(b,50,15,ink)
    for(let k=0;k<11;k++)rect(8+10*k,63,1,13,ink)
    wornPaper(g,2,1,125,78,seed+1)
    g.restore()
  }
  // A little paper loss across seams helps break up the regular grid.
  for(let i=0;i<800;i++){
    const x=rnd()*1024,y=rnd()*320
    rect(x,y,1+rnd()**3*5,1+rnd()*2,i%2?'#3615062c':'#fff6cf50')
  }
  g.restore()
}
