import {paintPanel} from './rickshaw-art.js'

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
  // The first backboard had no mask. A few of its leaves and scallops run on
  // to the CNG door and police panels, and those panels keep them exactly. The
  // new backboard then covers everything inside its own tile.
  tile(9,'#7a1036')
  ellipse('#fff9d953',19.024136813834374,19.557451924103056,20.121599945296346,.46440449713934423)
  ellipse('#527340',0,132,16,7.006736752114602)
  ellipse('#29575a',6.39,132,16,4.189761323942692)
  ellipse('#29575a',12.78,132,16,7.968868037671255)
  c.save();c.translate(34,137);c.rotate(-.053);c.translate(7,-82);c.rotate(-1.529)
  path('#113938',[0,0],[6,-25],[2,-38],[-4,-28])
  c.restore()
  for(const y of [12,244])ellipse('#ffab43',0,y,11,9)
  for(const x of [18,494])for(const y of [21,234])blossom(x,y,21,'#ffd948')
  paintPanel(c,9)
  tile(10,'#0b3f94')
  paintPanel(c,10)
  // The painted panels have their own random streams. Continue this one where
  // the coach windows have always started.
  seed=1197185808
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
  tile(37,'#0d8f5a')
  paintPanel(c,37)
  seed=1815401043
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
