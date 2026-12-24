// Local painted coach graphics. All panels occupy the shared vehicle atlas.
export function transportArt(c,tile,label){
  let seed=312
  const rand=()=>(seed=seed*48271%2147483647)/2147483647
  const rect=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
  function ellipse(color,x,y,rx,ry,a=0){
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,a,0,Math.PI*2);c.fill()
  }
  function line(color,width,...points){
    c.beginPath();c.strokeStyle=color;c.lineWidth=width
    points.forEach(([x,y])=>c.lineTo(x,y))
    c.stroke()
  }
  function path(color,...points){
    c.fillStyle=color;c.beginPath();points.forEach(([x,y])=>c.lineTo(x,y));c.fill()
  }
  function wash(y,h,...colors){
    const grad=c.createLinearGradient(0,y,0,y+h)
    colors.forEach((v,i)=>grad.addColorStop(i/(colors.length-1),v))
    rect(grad,0,y,512,h)
  }
  function distressed(intensity){
    for(let i=0;i<3400;i++)rect(i%3?'#0b111b13':'#ffffdc1c',rand()*508,rand()*256,intensity*rand(),1.6)
    for(let i=0;i<58;i++){
      const x=rand()*492+6,y=rand()*214+4
      line('#f1d49233',rand()*1.3,[x,y],[x+rand()*12-6,y+rand()*18])
    }
  }
  function blossom(x,y,r,shade){
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4
      ellipse('#431338',x+Math.sin(a)*r*.54,y-Math.cos(a)*r*.54,r*.282,r*.555,a)
      ellipse(shade,x+Math.sin(a)*r*.54,y-Math.cos(a)*r*.54,r*.21,r*.47,a)
      ellipse('#e73828',x+Math.sin(a)*r*.39,y-Math.cos(a)*r*.39,r*.1,r*.258,a)
    }
    ellipse('#f9ed8a',x,y,r*.236,r*.236)
    ellipse('#12744d',x,y,r*.154,r*.154)
  }
  tile(9,'#c44838')
  wash(0,158,'#085680','#1096c7','#efeda0','#ffc33c','#ea4e17')
  for(let i=0;i<61;i++){
    const x=rand()*470+18,y=rand()*74+6
    ellipse('#fff9d953',x,y,rand()*21+6,rand()*2.6)
  }
  ellipse('#e5461c',264,94,32,31);ellipse('#ffe085',264,93,29,29)
  for(let i=0;i<82;i++){
    const x=i*6.39
    ellipse(i%3?'#29575a':'#527340',x,132,16,rand()*14+4)
  }
  wash(133,123,'#688da3','#79b7c1','#2878a2','#113f73')
  for(let i=0;i<720;i++){
    const x=rand()*477+14,y=134+rand()*112
    rect(Math.abs(x-264)<(y-106)*.29?'#fff686ac':i%3?'#fffbd266':'#085b8eaa',x,y,rand()*16+1,rand()*2+.4)
  }
  for(let s=0;s<2;s++){
    c.save();c.translate(s?512:0,0);c.scale(s?-1:1,1)
    for(let j=0;j<32;j++){
      const x=12+rand()*101
      ellipse('#17373c',x,130,rand()*31,rand()*31)
      ellipse('#7aab40',x,122,11,10)
    }
    path('#386333',[0,119],[135,119],[179,140],[82,143],[56,159],[0,166])
    path('#68401e',[0,163],[75,144],[182,138],[140,148],[72,152],[0,173])
    rect('#eaba74',84,112,54,20)
    rect('#522b21',117,115,10,17)
    path('#84241b',[72,115],[87,95],[132,96],[147,115]);path('#f65c28',[74,111],[89,95],[118,96],[105,111])
    for(let j=0;j<2;j++){
      c.save();c.translate(34+40*j,137);c.rotate(j?.126:-.053);c.scale(j?.85:1,j?.85:1)
      line('#491e21',7,[0,0],[7,-49],[6,-82])
      for(let k=0;k<11;k++)line('#d78c4a',1.8,[1+k*.46,-5-k*6],[6+k*.46,-7-k*6])
      for(let k=0;k<11;k++){
        c.save();c.translate(7,-82);c.rotate(-1.93+k*.401)
        path('#113938',[0,0],[6,-25],[2,-38],[-4,-28])
        for(let p=0;p<15;p++){
          const y=-29+2*p
          line(p%2?'#277221':'#1f582d',2,[2,y],[Math.sin(p*1.93)*8,y+8])
        }
        c.restore()
      }
      c.restore()
    }
    c.restore()
  }
  for(let i=0;i<5;i++){
    const x=132+i*24,y=44+rand()*26
    line('#20213f',2,[x-8,y-4],[x,y],[x+8,y-5])
  }
  path('#3d1324',[148,181],[184,191],[304,191],[366,173],[326,205],[198,208])
  line('#ffb43c',3,[162,186],[219,198],[317,195],[350,182])
  line('#5d221e',4,[251,193],[246,59])
  path('#fff7c7',[244,68],[236,173],[164,156],[187,111])
  path('#f03826',[251,65],[328,169],[255,175])
  path('#a4152b',[251,65],[268,141],[319,166],[255,175])
  path('#e5191c',[245,57],[211,63],[247,68])
  for(let j=0;j<3;j++)line('#c08551',1,[244,72+j*13],[173+j*6,151])
  for(let i=0;i<32;i++){
    const x=i*16
    for(let y of [12,244])ellipse(i%2?'#d62933':'#ffab43',x,y,11,9)
  }
  for(let x of [18,494])for(let y of [21,234])blossom(x,y,21,'#ffd948')
  distressed(3)
  tile(10,'#9f1430')
  wash(0,256,'#fa8420','#bf0821','#7e1739','#ba0021','#fa8420')
  for(let j=0;j<2;j++)for(let i=0;i<4;i++){
    const x=i*128+64,y=j*128+64
    for(let s of [-1,1]){
      ellipse('#00b676',x-s*44,y-43,11,28,-s*.867)
      ellipse('#123b39',x+s*44,y+43,6,27,-s*.867)
      ellipse('#f5de7b',x+s*54,y,5,5)
    }
    blossom(x,y,48,i%2?'#ffd638':'#fff39b')
  }
  distressed(4)
  // Curtains, opposite frames and silhouettes make each bus window different.
  for(let pane=0;pane<4;pane++){
    tile(32+pane,'#132233')
    wash(0,256,'#0b1720','#42606b','#876e55','#30313a','#14232a')
    rect('#161b24',39,18,413,29);rect('#112127',62+pane*88,32,13,171)
    rect('#374049',0,72,512,6);rect('#2e3339',0,146,512,5)
    for(let i=0;i<3;i++){
      const x=54+159*i
      line('#2c2a2a',4,[x,24],[x,61],[x+13,65],[x+32,61],[x,24])
      rect('#e6d8af',x-2,36,5,6)
    }
    for(let i=0;i<3;i++){
      const x=42+174*i+rand()*13,h=120+rand()*27
      ellipse('#231f26',x+31,h+73,87,52)
      if((pane+i)%3===1)continue
      rect('#322a2a',x+12,h,27,39);ellipse('#3b2928',x+23,h-8,32,29)
      ellipse('#191720',x+21,h-21,35,23);ellipse('#191720',x+35,h-8,20,21)
      ellipse(['#132738','#4f3434','#363339'][i],x+26,h+52,52,38)
    }
    for(let s=0;s<2;s++){
      for(let i=0;i<7;i++){
        const x=s?512-i*11:i*11
        const t=84+i*3
        path(i%2?'#562f25':'#8d5233',[x,0],[x+(s?-12:12),0],[s?505-i*4:7+i*4,t],[x,239],[x+(s?12:-12),239],[s?509-i*4:3+i*4,t])
      }
    }
    rect('#14273588',0,0,512,256)
    rect('#d8cbc627',6,5,499,7)
  }
  tile(36,'#552018')
  wash(0,256,'#642322','#c12924','#dc3925','#c12924','#61201f')
  for(const y of [12,244])rect('#ffcc42',0,y,512,7)
  label('মহানগর পরিবহন',256,116,117,'#451814')
  label('মহানগর পরিবহন',256,105,117,'#ffdf6d')
  label('ঢাকা  •  সিটি সার্ভিস',256,194,44,'#fff4c6')
  distressed(6)
  tile(37,'#172a24')
  wash(0,256,'#145242','#102d24','#143531','#123d34')
  for(let y of [11,245])rect('#e7a12f',0,y,512,5)
  label('আল্লাহ ভরসা',256,68,75,'#ffdf5d')
  label('C N G',256,151,83,'#f2f6ea')
  label('ঢাকা মহানগর',256,216,32,'#ffda59')
  for(let x of [54,455])blossom(x,148,35,'#e4bc27')
  distressed(4)
  tile(38,'#172a24')
  wash(0,256,'#1c292b','#243236','#071721','#0b1518')
  for(let i=0;i<8;i++)rect('#060d12',0,24+i*30,512,12)
  for(let x of [12,48,462,496])rect('#776656',x,0,4,255)
  tile(39,'#d4bf96')
  wash(0,256,'#5d695c','#1b372e','#15342b','#112d26')
  label('নিরাপদ দূরত্ব',256,76,91,'#ffcf49')
  label('বজায় রাখুন',256,173,97,'#fff0c6')
  distressed(6)
}
