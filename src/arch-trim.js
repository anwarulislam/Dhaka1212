// Reserved atlas cells for the local cinema, carved doors, commercial signs,
// produce, sacks and foliage. None of this adds a separate material or pass.
export function paintTrim({g,rnd,pick,rect,circ,grad,label,lit,tile,tiles,dirt,age,stains}) {
  g.clearRect(0,768,4096,384)
  g.clearRect(0,1152,1024,384)
  for(let n=16;n<26;n++)tiles['facade'+n]=tiles['facade'+(n-16)]
  function polygon(points,color) {
    g.fillStyle=color
    g.beginPath()
    for(const [x,y] of points)g.lineTo(x,y)
    g.closePath();g.fill()
  }
  function stroke(line,color,w){
    g.beginPath();for(const [x,y] of line)g.lineTo(x,y)
    g.strokeStyle=color;g.lineWidth=w;g.stroke()
  }
  const red='#962b22',egg='#ffd292',night='#18232b',aqua='#2f605e',gold='#d6aa60'
  tile('film',0,768,768,384,(w,h)=>{
    grad(0,0,w,h,'#a6352e','#ffbd55')
    circ(581,172,145,egg)
    for(let j=0;j<130;j++) {
      const x=rnd()*w,y=235+rnd()*85
      rect(x,y,12+rnd()*25,358-y,'#35252e')
      if(j%5===0)rect(x+7,y-rnd()*80,3,101,'#35252e')
    }
    for(let j=0;j<44;j++)rect(rnd()*763,240+rnd()*120,4,3,'#ffcf88')
    for(let j=0;j<2;j++){
      g.save();g.translate(513+j*124,68+j*25);g.scale(j===0?1:-.87,j===0?1:.87)
      polygon([[-125,258],[-95,173],[-33,148],[-31,110],[-58,65],[-34,13],[29,21],[38,79],[55,90],[38,97],[33,131],[4,141],[13,170],[58,211],[78,295]],night)
      polygon([[-51,26],[-55,7],[-33,15],[-39,-5],[-11,5],[23,-7],[53,0],[38,6],[64,14],[41,31],[19,30],[5,45],[7,67],[-13,68],[-43,87]],night)
      polygon([[38,34],[29,62],[7,64],[-1,53],[2,43],[17,42],[21,33]],'#d9703b')
      polygon([[38,74],[46,88],[35,95],[27,94],[3,87],[17,82]],'#ae4c30')
      polygon([[23,101],[38,101],[29,104],[17,103]],'#da8249')
      polygon([[-75,164],[-32,144],[-4,180],[-12,224],[-44,182],[-5,251]],'#ae4c30')
      g.restore()
    }
    grad(0,0,w,h,'#11111500','#150e15bd')
    g.save();g.translate(211,184);g.rotate(-.13);g.transform(1,0,-.08,1,0,0)
    label('শেষ',6,-5,102,351,night);label('লোকাল',6,112,117,384,night)
    label('শেষ',0,-11,102,351,egg);label('লোকাল',0,106,117,384,'#fff0c4')
    g.restore()
    label('আজ থেকে  •  প্রতিদিন ৪টি শো',366,359,36,596,egg)
    stains(w,h,67);dirt(w,h,.8);age(w,h)
  })
  tile('portal',768,768,384,384,(w,h)=>{
    rect(0,0,w,h,'#14100c')
    for(const x of [5,197]) {
      grad(x,23,182,360,'#996038','#3b211b',true)
      for(const row of [56,195,297]){
        const ih=row===56?127:row===195?90:68
        rect(x+13,row,154,ih,'#321b0e')
        rect(x+16,row+3,148,ih-6,'#91603b')
        rect(x+21,row+7,137,ih-14,'#62331b')
        rect(x+25,row+11,129,ih-22,'#46271a')
        const cx=x+90,cy=row+ih/2
        for(let j=0;j<16;j++){
          const r=ih*.22
          circ(cx+Math.cos(j*.393)*r,cy+Math.sin(j*.393)*r,4,'#9d6844')
        }
        circ(cx,cy,ih*.175,'#744326');circ(cx,cy,ih*.094,'#a97743')
      }
    }
    for(const x of [169,215]){
      circ(x,181,11,'#422313');circ(x,181,9,gold);circ(x,181,6,'#4d301c')
    }
    grad(0,0,w,h,'#110b098f','#2d27161a')
    dirt(w,h,.78)
  })
  tile('shutters',1152,768,256,384,(w,h)=>{
    rect(0,0,w,h,'#151a17')
    for(const x of [6,132]) {
      rect(x,8,116,377,'#25463d')
      for(const top of [21,201]){
        rect(x+11,top,94,167,'#141312')
        for(let j=0;j<13;j++)grad(x+13,top+3+j*12,90,10,'#6d8e76','#172823')
      }
      rect(x+5,14,2,365,'#9dba8f')
      stains(w,h,61)
    }
    age(w,h);dirt(w,h,.9)
  })
  tile('mosaic',1408,768,384,384,(w,h)=>{
    rect(0,0,w,h,'#eee7d0')
    for(let y=0;y<=384;y+=64)for(let x=0;x<=384;x+=64) {
      const a=[]
      for(let k=0;k<16;k++){
        const r=k%2?17:31
        a.push([x+r*Math.cos(k*.392699),y+r*Math.sin(k*.392699)])
      }
      polygon(a,(x+y)%128===0?'#236c67':'#205071')
      circ(x,y,13,'#e8cd9e');circ(x,y,10,'#28766d');circ(x,y,4,egg)
      for(let k=0;k<4;k++){
        const u=x+32+19*Math.cos(k*1.57),v=y+32+19*Math.sin(k*1.57)
        circ(u,v,5,gold)
      }
    }
    dirt(w,h,.9)
  })
  const signs=[
    ['farmgate','ফার্মগেট','F A R M G A T E   •   ঢাকা', '#155843', '#fff3d2'],
    ['horizon','নীল দিগন্ত','H O T E L   •   H A T I R J H E E L','#102e3f','#92f2ff'],
    ['arcadia','রূপালী সিনেমা','R U P A L I   •   C I N E M A','#721820','#ffdc8d'],
    ['stadium','মিরপুর ক্রিকেট ক্লাব','M I R P U R    C R I C K E T    C L U B','#154432','#ffe274']
  ]
  signs.forEach(([name,bn,en,bg,fg],i)=>tile(name,1792+i*512,768,512,176,(w,h)=>{
    rect(0,0,w,h,bg)
    rect(7,7,w-14,h-14,fg)
    rect(10,10,w-20,h-20,bg)
    label(bn,256,100,78,443,fg)
    label(en,256,145,28,440,fg,700)
    stains(w,h,40);dirt(w,h,.5)
    lit(12,12,w-24,h-24,.21)
  }))
  tile('clock',3840,768,256,256,(w,h)=>{
    circ(128,128,125,'#382925');circ(128,128,118,gold);circ(128,128,111,'#2e3939');circ(128,128,105,'#eed9ac')
    for(let j=0;j<60;j++){
      g.save();g.translate(128,128);g.rotate(j*Math.PI/30)
      rect(-1.5,-104,3,j%5?7:18,night);g.restore()
    }
    stroke([[161,72],[128,128],[57,99]],night,8)
    circ(128,128,7,red);lit(0,0,w,h,.34)
  })
  tile('arcade',1792,944,512,208,(w,h)=>{
    rect(0,0,w,h,'#ddd3ba')
    for(let j=0;j<6;j++)for(let k=0;k<13;k++) {
      const l=k*40,y=j*35
      rect(l,y,39,34,pick(['#d1bb99','#d1b893','#ccad88','#d8c2aa']))
      rect(l+4,y+4,31,26,'#8b6240');rect(l+7,y+7,25,20,'#26271e')
      circ(l+19.5,y+16.5,7,'#b2885a');circ(l+19.5,y+16.5,4,'#26231b')
    }
    stains(w,h,55);dirt(w,h,.48)
  })
  tile('leaves',2304,944,512,208,(w,h)=>{
    for(let i=0;i<42;i++){
      const x=rnd()*w,y=rnd()*16
      const end=x+rnd()*44-22,len=rnd()**2*150+42
      stroke([[x,y],[end,y+len]],'#4a4a26',3)
      for(let k=0;k<23;k++){
        const yy=rnd()*len
        g.save();g.translate(x+(end-x)*yy/len,y+yy);g.rotate(rnd()*2.25-1.13)
        g.fillStyle=pick(['#3d501d','#51652a','#6b7e2b','#30512e','#829735','#233522'])
        g.beginPath();g.ellipse(0,0,5,11,0,0,2*Math.PI);g.fill();g.restore()
      }
    }
  })
  tile('plank',2816,944,512,208,(w,h)=>{
    rect(0,0,w,h,'#3d2921')
    for(let y=0;y<h;y+=29){
      rect(0,y,w,27,pick(['#68442c','#9c6641','#7a4a2e','#845137']))
      for(let j=0;j<170;j++)rect(rnd()*w,y+rnd()*26,rnd()*95,1,rnd()<.5?'#3b231322':'#c5886027')
      for(const x of [14,488])circ(x+5*rnd(),y+13,2,'#2d241d')
    }
    dirt(w,h,.8)
  })
  tile('bulbs',3328,944,512,208,(w,h)=>{
    for(let k=0;k<25;k++){
      const x=k*20.5+8,y=8+rnd()*15
      const len=40+rnd()*135
      rect(x,y,1,len,'#594a302a')
      for(let j=0;j<len;j+=13)circ(x,y+j,3.3,pick([egg,'#fd9437','#fff4da']))
    }
  })
  tile('lamp',3840,1024,256,128,(w,h)=>rect(0,0,w,h,'#fffcf3'))
  tile('sari',0,1152,512,384,(w,h)=>{
    for(let k=0;k<8;k++){
      const x=4+63*k,len=253+rnd()*112
      const color=pick(['#d77c16','#386c87','#96284a','#c94224','#611934','#3c753a','#686b93','#ebcb88'])
      rect(x+24,0,4,20,'#372c25')
      rect(x,21,56,len,color)
      for(let u=0;u<54;u+=11)grad(x+u,21,11,len,'#ffcd8655','#0c0a0b66',true)
      for(let y=51;y<len-24;y+=28)for(let j=0;j<3;j++)circ(x+8+j*18,y,2,'#f6d790')
      for(let j=0;j<4;j++)rect(x,len-3+j*5,56,2,'#efc073')
    }
  })
  tile('pantry',512,1152,512,192,(w,h)=>{
    for(let k=0;k<16;k++){
      const x=k*32+3,top=rnd()*42+8
      const c=pick(['#ae5027','#975827','#832e1c','#72291d','#a49a33','#be9235'])
      rect(x,top,25,h-top,c)
      rect(x-1,top-3,27,12,'#54181a')
      grad(x,top,25,h-top,'#fff9c44d','#462c1c6e',true)
      rect(x,top+49,25,37,'#f1d8a9')
      rect(x+2,top+59,21,5,'#81261e')
      rect(x+5,top+9,4,h,'#ffeac637')
    }
  })
  tile('sweets',512,1344,512,192,(w,h)=>{
    for(let j=0;j<4;j++) {
      const color=pick(['#db882f','#d6ad47','#7b892a','#ba391a'])
      for(let k=0;k<65;k++) {
        const x=j*127+11+rnd()*104,y=99+rnd()*63-Math.sin((x-127*j)*.025)*52
        circ(x,y,12,'#4f3117');circ(x,y-3,10,color);circ(x-2,y-5,5,'#f5cf7a57')
      }
      rect(j*127,142,124,50,'#986735')
      for(let l=0;l<3;l++)rect(j*127,145+l*17,124,3,'#382112')
    }
  })
  function slice(name,source,x,y,w,h){
    const [l,b,r,t]=tiles[source]
    tiles[name]=[l+x*(r-l),b+y*(t-b),l+(x+w)*(r-l),b+(y+h)*(t-b)]
  }
  slice('screen','shop3',.048,.62,.202,.255)
  slice('goods','shop11',.05,.53,.86,.27)
  slice('restaurant','shop8',.062,.665,.879,.16)
  slice('tailor','shop13',.2,.28,.6,.36)
  slice('cashier','shop1',.08,.11,.84,.28)
  slice('sack','shop18',.08,.32,.84,.39)
  slice('plaster','concrete',.05,.31,.88,.56)
  slice('shopDoor','shop0',.023,.176,.392,.6)
  slice('lantern','lamp',0,0,1,1)
}
