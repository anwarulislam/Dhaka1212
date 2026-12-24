import * as THREE from 'three'
import {assetUrl} from './assets.js'
import { Block } from './architecture.js'
import { cityMaterial } from './arch-material.js'

const white=0xffffff,cream=0xefe2c2,teal=0x0a564f,yellow=0xeaac32,red=0xad3526
const steel=0x42494a,black=0x222226,concrete=0xb7afa2,rust=0x7a4433,metal=0x8e9494
const kilns=[[-61,-274,32],[61,-266,26],[68,-275,34],[0,-312,41],[-125,-308,28]]
const TAU=2*Math.PI

// Repeating factory glazing and local transport signs share a single 2k atlas.
function industrialAtlas(random) {
  const a=document.createElement('canvas')
  a.width=a.height=2048
  const g=a.getContext('2d'),tiles={}
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
  function grad(x,y,w,h,c1,c2,across=false){
    const gr=g.createLinearGradient(x,y,across?x+w:x,across?y:y+h)
    gr.addColorStop(0,c1);gr.addColorStop(1,c2);rect(x,y,w,h,gr)
  }
  function type(s,x,y,h,w,c){
    g.fillStyle=c;g.textAlign='center';g.font='bold '+h+'px "Noto Sans Bengali",sans-serif';g.fillText(s,x,y,w)
  }
  function patch(name,x,y,w,h,paint) {
    tiles[name]=[(x+3)/2048,1-(y+h-3)/2048,(x+w-3)/2048,1-(y+3)/2048]
    g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();paint(w,h);g.restore()
  }
  function grime(w,h) {
    for(let j=0;j<100;j++)grad(random()*w,-4,random()**2*10+1,random()**3*h*.82+12,'#27150857','#27150800')
    for(let j=0;j<16000;j++)rect(random()*w,random()*h,2+random()*2,1+random()*2,random()<.6?'#0806071a':'#f7e7be12')
    grad(0,h*.75,w,h*.25,'#32251700','#17151a5f')
  }
  function sign(name,x,y,w,h,bangla,english,bg,fg='#fff3d0') {
    patch(name,x,y,w,h,()=>{
      rect(0,0,w,h,bg)
      rect(8,8,w-16,h-16,fg);rect(12,12,w-24,h-24,bg)
      type(bangla,w*.5,142,112,w*.89,fg)
      type(english,w*.5,218,57,w*.89,fg)
      grad(0,0,w,h,'#ffffee21','#11091515')
    })
  }
  sign('gate',0,0,1024,256,'গাজীপুর টেক্সটাইলস','G A Z I P U R   T E X T I L E S','#143d54')
  sign('north',1024,0,1024,256,'গাজীপুর  ↑','GAZIPUR    •    INDUSTRIAL AREA','#065137')
  sign('workshop',0,256,1024,256,'রূপসা নিটওয়্যার','RUPSHA KNITWEAR  LTD.','#7d2826')
  sign('south',1024,256,1024,256,'ঢাকা  ↑','D H A K A','#07513a')
  function brick(w,h) {
    rect(0,0,w,h,'#aa8e79')
    const colors=['#8b4731','#b05e3e','#8a4d3b','#9b5035','#b87052','#8f543d']
    for(let y=-3,j=0;y<h;y+=11,j++)for(let x=-26+13*(j%2);x<w;x+=26)rect(x,y,25,10,colors[Math.floor(random()*colors.length)])
  }
  for(let k=0;k<2;k++)patch('mill'+k,1024*k,512,1024,512,(w,h)=>{
    if(k===0)brick(w,h)
    else rect(0,0,w,h,'#e3d6be')
    grime(w,h)
    rect(38,83,947,310,'#19252b')
    for(let i=0;i<16;i++) for(let j=0;j<3;j++) {
      const x=45+58.5*i,y=90+99*j
      const glow=random()<.065
      grad(x,y,53,94,glow?'#9d7254':'#364349',glow?'#f8d790':random()<.4?'#202632':'#7d9697')
      rect(x+1,y,1,94,'#b2b5a895')
      if(j===0)rect(x+3,y+22,47,5,random()<.75?'#ffe1ae':'#e2d4ba33')
      if(i%4===0)rect(x-11,y-4,7,103,'#60584d')
    }
    rect(28,393,966,11,'#978978')
    grad(28,403,966,27,'#2314049e','#23140400')
    grad(0,0,w,80,'#21140b77','#29160f00')
  })
  patch('sheet',0,1024,512,512,(w,h)=>{
    rect(0,0,w,h,'#d3d6d2')
    for(let x=0;x<w;x+=22) {
      grad(x,0,13,h,'#adadaa','#eeeeec',true)
      rect(x+13,0,5,h,'#777b7c')
      rect(x+18,0,3,h,'#bfc1bb')
      for(let y=40;y<h;y+=146)rect(x+17,y,4,3,'#312f2c')
    }
    grime(w,h)
  })
  patch('shutter',512,1024,512,512,(w,h)=>{
    for(let y=0;y<h;y+=12) {
      grad(0,y,w,12,'#bdc0b5','#4b4f4a')
      rect(0,y,w,2,'#353b3c')
    }
    grime(w,h)
    for(let x=0;x<512;x+=36){
      g.save();g.translate(x,443);g.transform(1,0,-.55,1,0,0)
      rect(0,0,36,36,'#121212');rect(0,0,18,36,'#df9d1f');g.restore()
    }
    rect(232,451,47,36,'#1c2629')
    rect(245,468,19,27,'#aea37c')
  })
  patch('brick',1024,1024,512,512,(w,h)=>{brick(w,h);grime(w,h)})
  patch('concrete',1536,1024,512,512,(w,h)=>{rect(0,0,w,h,'#ece3d7');grime(w,h)})
  patch('passenger',0,1536,512,256,(w,h)=>{
    rect(0,0,w,h,'#2b3935')
    for(let k=0;k<2;k++){
      const x=9+k*251
      grad(x,9,238,238,'#242422','#759193')
      rect(x,78,238,8,'#282627')
      rect(x,16,238,8,'#e1bc77')
      for(let j=0;j<2;j++){
        const dx=x+48+j*124
        g.fillStyle='#212422'
        g.beginPath();g.arc(dx,170+14*j,32,0,TAU);g.fill()
        rect(dx-27,194,54,51,'#28231f')
        rect(dx-43,218,86,29,'#26241d')
      }
      rect(x,173,238,4,'#2f3431')
      rect(x,212,238,4,'#2f3431')
    }
  })
  patch('fence',512,1536,512,256,(w,h)=>{
    for(let x=-250;x<w+260;x+=27)for(const s of [-1,1]) {
      g.strokeStyle='#656b68';g.lineWidth=2.5
      g.beginPath();g.moveTo(x,0);g.lineTo(x+s*h,h);g.stroke()
    }
  })
  sign('cargo',1024,1536,512,256,'প্ল্যাটফর্ম ০২','PLATFORM  02','#e4bb49','#151e23')
  sign('rail',1536,1536,512,256,'আন্তঃনগর','INTERCITY','#ebe0be','#86232b')
  patch('trim',0,1792,512,256,(w,h)=>rect(0,0,w,h,'#fffefc'))
  patch('end',512,1792,512,256,(w,h)=>{
    rect(0,0,w,h,'#f2b832')
    for(let j=0;j<3;j++) {
      g.fillStyle='#1c1c18';g.beginPath()
      for(const [x,y] of [[0,0],[92,0],[168,128],[92,256],[0,256],[76,128]])g.lineTo(x+170*j,y)
      g.fill()
    }
  })
  patch('walk',1024,1792,512,256,(w,h)=>{
    rect(0,0,w,h,'#bcb5a4')
    for(let i=0;i<9000;i++)rect(random()*w,random()*h,3,3,random()<.52?'#28231c21':'#ede7c51f')
    for(let j=0;j<4;j++)for(let k=0;k<6;k++) {
      rect(85*k,64*j,85,3,'#524a3c88');rect(85*k,64*j,3,64,'#50473c77')
      grad(85*k,64*j+3,84,20,'#fffad52b','#f3ecd200')
    }
  })
  patch('vent',1536,1792,512,256,(w,h)=>{
    rect(0,0,w,h,'#35383b')
    for(let j=0;j<h;j+=16)grad(0,j,w,13,'#93908b','#242425')
    rect(w/2-4,0,8,h,'#74767a')
  })
  const map=new THREE.CanvasTexture(a)
  map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4
  return {map,tiles}
}

function roads(scene,b) {
  const loader=new THREE.TextureLoader()
  function read(name,srgb=false) {
    const map=loader.load(assetUrl('texture/road_'+name+'.jpg'))
    if(srgb)map.colorSpace=THREE.SRGBColorSpace
    map.wrapS=map.wrapT=THREE.RepeatWrapping;map.anisotropy=4
    return map
  }
  const asphalt=new THREE.MeshLambertMaterial({color:0x898485,map:read('diff',true),normalMap:read('nor_gl'),normalScale:new THREE.Vector2(.31,.31)})
  function stretch(x,z,w,d) {
    const geo=new THREE.PlaneGeometry(w,d)
    const uv=geo.getAttribute('uv')
    for(let i=0;i<4;i++)uv.setXY(i,(x+171-w/2+uv.getX(i)*w)*73/342,(171-z-d/2+uv.getY(i)*d)*73/342)
    const mesh=new THREE.Mesh(geo,asphalt)
    mesh.rotation.x=-Math.PI/2;mesh.position.set(x,0,z)
    mesh.name='Gazipur road';mesh.receiveShadow=true;scene.add(mesh)
  }
  function sidewalk(x,z,w,d) {
    const n=Math.max(1,Math.round(Math.max(w,d)/6))
    const dx=w>d?w/n:w,dz=d>w?d/n:d
    for(let j=0;j<n;j++)b.box(x-w/2+dx/2+(w>d?j*dx:0),-.04,z-d/2+dz/2+(d>w?j*dz:0),dx,.17,dz,white,'walk')
  }
  b.face(0,0)
  b.box(0,-.3,-288,360,.264,122,0x8f7b62,'walk')
  stretch(0,-240,176,16)
  // Existing city pavement reaches the inner curb at -232, except across X=0.
  sidewalk(0,-249.5,182,3);sidewalk(0,-230.5,16,3)
  for(const side of [-1,1]){
    const x=side*80
    stretch(x,-201.5,16,61)
    sidewalk(x+side*9.5,-240,3,16)
    b.box(x,.002,-201.5,.125,.009,60,yellow)
    b.box(x,.002,-230,15.8,.009,.3,cream)
    for(const s of [-1,1]) {
      b.box(x+s*7.5,.002,-201.5,.145,.009,60,cream)
      if(side>0)b.box(0,.003,-240+s*7.5,141,.009,.134,cream)
      for(let j=0;j<8;j++)b.box(x+s*3.9,.003,-175-j*7.3,.12,.009,3.7,cream)
    }
    for(let j=0;j<31;j++)b.box(x+side*7.98,.009,-172-j*2,.23,.15,1.985,j%2?black:cream)
    // Overhead signs mark the entry in each direction.
    for(const s of [-1,1])b.box(x+s*8.4,.08,-179,.18,7.76,.18,metal)
    for(let j=0;j<2;j++)b.box(x,6.61+j*.82,-179,16.8,.11,.13,steel)
    b.box(x,6.05,-179,8.98,2.13,.28,steel)
    b.panel(x,6.08,-178.85,8.89,2.06,'north')
    b.face(x,-179,2);b.panel(0,6.08,.15,8.89,2.06,'south')
    b.face(0,0)
    // Guard rails at the connector's two ends.
    for(const z of [-231,-235,-239,-243,-247])b.box(side*89.3,.13,z,.18,.98,.18,metal)
    for(const y of [.5,.84])b.box(side*89.25,y,-239,.12,.18,16.8,steel)
    b.face(side*89.4,-239,side<0?1:3)
    b.box(0,1.04,0,4,1.35,.19,steel)
    b.panel(0,1.08,.11,3.9,1.26,'end')
    b.face(0,0)
  }
  for(let j=0;j<2;j++)b.box(0,.003,-240+(j?-.118:.118),141,.01,.103,yellow)
  for(let j=0;j<20;j++)for(const z of [-244,-236])b.box(-68+j*7.17,.002,z,3.84,.01,.12,cream)
  for(let j=0;j<90;j++)b.box(-89+j*2,.014,-248.04,1.99,.152,.27,j%2?black:yellow)
  return asphalt
}

function mill(b,x,z,w,n,side,brick,pickup,random) {
  b.face(x,z,side)
  const depth=side===0?21:10
  const tint=brick?0xf9eee1:0xd4d6d0
  const h=5.45+3.63*n,count=Math.round(w/6.25)
  const col=w/count
  b.box(0,-.04,-depth/2,w,h,depth,tint,brick?'brick':'concrete')
  b.box(0,0,.13,w,.66,.4,steel,'concrete')
  for(let j=0;j<count;j++){
    const u=-w/2+col*(j+.5)
    b.box(u,.12,.11,col-.49,4.5,.28,0x766d60)
    b.panel(u,.17,.265,col-.74,4.28,'shutter',j%3===0?0xa4c4c3:cream)
    if(j%2===0)b.panel(u,4.79,.18,2.82,.52,'vent')
    for(let level=0;level<n;level++){
      b.panel(u,5.47+level*3.63,.018,col,3.64,'mill'+(brick?0:1))
    }
  }
  for(let j=0;j<=count;j++) {
    const u=-w*.5+j*col
    b.box(u,.02,.135,.34,h+.18,.42,concrete,'concrete')
    b.box(u,.08,.394,.41,1.39,.12,black)
    for(let k=0;k<3;k++) b.box(u,.33+k*.43,.462,.41,.173,.039,yellow)
    if(j%3===1) b.box(u+.21,.21,.33,.12,h,.14,red)
  }
  for(let j=0;j<=n;j++)b.box(0,5.36+j*3.63,.28,w,.14,.7,brick?cream:teal)
  b.box(0,h-.13,-depth/2,w+.64,.38,depth+.7,metal,'sheet')
  b.box(0,h+.24,.019,w,.52,.26,concrete,'concrete')
  for(let j=0;j<Math.floor(w/8);j++) {
    const u=-w*.5+4+j*8
    b.box(u,h+.22,-3.65,4.3,1.79,2,concrete,'sheet')
    b.panel(u,h+.55,-2.64,3.95,1.17,'vent')
    const alt=1.17+random()*2.85
    b.lathe(u,h+.26,-6.22,[[0,.6],[alt,.56],[alt+.19,.9],[alt+.27,.92],[alt+.43,0]],metal,'trim',12)
  }
  if(pickup) {
    // The marked textile collection gate remains reachable along the sidewalk.
    b.box(0,4.55,.9,16.8,3.06,.31,steel)
    b.panel(0,4.61,1.07,16.64,2.94,'gate')
    b.box(0,4.32,.82,17.36,.23,1.93,teal,'sheet')
    b.box(0,3.13,.51,4.18,1.21,.22,black)
    b.panel(0,3.18,.64,4.07,1.1,'cargo')
    for(const s of [-1,1]){
      b.box(3.14*s,.01,.39,.27,4.53,.27,steel)
      b.box(3.14*s,0,.39,.4,1.3,.4,yellow)
      for(let j=0;j<3;j++)b.box(3.14*s,.13+j*.39,.39,.407,.17,.407,black)
      b.box(6.9*s,4.18,1.17,1.88,.09,.16,0xffde86)
    }
    b.box(0,h+.39,-1.3,19.84,3.75,.44,steel)
    b.panel(0,h+.45,-1.069,19.72,3.6,'gate')
  } else if(w>=35) {
    b.box(0,4.31,.66,11.3,2.18,.34,steel)
    b.panel(0,4.35,.841,11.13,2.06,'workshop')
  }
  if(side!==0)return
  // External steel stairs run alternately between landings on the end wall.
  for(const s of [-1,1]) {
    b.face(x+s*w/2,z-depth/2,s===1?1:3)
    const flights=n+1
    const rise=h/flights
    for(const u of [-4.27,4.27]){
      b.box(u,0,2.02,.152,h+1,.152,steel)
      b.box(u,0,.16,.134,h+1,.134,steel)
    }
    for(let f=0;f<flights;f++){
      const sign=f%2===0?1:-1
      const y=f*rise,landing=3.68*sign
      for(let j=0;j<20;j++){
        const u=(j/20-.5)*6.11*sign,step=y+rise*(j+1)/20
        b.box(u,step,1.16,.335,.062,1.55,metal)
        if(j%2===0)b.box(u,step,1.907,.041,1,.041,steel)
      }
      const l=-3.1,r=3.1
      const yl=y+(sign>0?.18:rise+.18),yr=y+(sign>0?rise+.18:.18)
      for(const dh of [-.11,.47,1]) {
        const thickness=dh<0?.21:.055
        b.quad([l,yl+dh,1.95],[r,yr+dh,1.95],[r,yr+dh+thickness,1.95],[l,yl+dh+thickness,1.95],dh<0?steel:yellow)
      }
      b.box(landing,y+rise,.99,1.49,.133,2.17,steel)
      b.box(landing,y+rise+1.1,2.06,1.5,.069,.06,yellow)
      if(f<flights-1) {
        b.box(landing,y+rise+.13,.043,1.12,2.21,.08,teal)
        b.box(landing+.31,y+rise+1.02,.11,.23,.04,.05,metal)
      }
    }
    for(const u of [-7.59,-6.92,7.97]) {
      b.lathe(u,.06,.34,[[0,.19],[h+.6,.19],[h+.66,0]],u>0?red:metal,'trim',9)
      for(let y=1.5;y<h;y+=3.75)b.box(u,y,.27,.43,.095,.6,steel)
    }
  }
}

function plant(b,random) {
  mill(b,20,-251.48,44.8,4,0,false,true,random)
  mill(b,-35,-253.3,36,2,0,true,false,random)
  mill(b,-40,-228.93,35.5,2,2,true,false,random)
  mill(b,18,-228.93,48,1,2,false,false,random)
  for(const s of [-1,1])mill(b,116*s,-255,36,3,0,s<0,false,random)
  b.face(0,0)
  // The middle boulevard ends here. The two signed entrances continue north.
  b.box(0,0,-178,22,7.31,13.84,0x9c8a75,'brick')
  b.panel(0,.04,-171.06,11,4.94,'shutter')
  b.panel(0,4.99,-171.06,10.87,2.06,'workshop')
  // A continuous low boundary lets passengers and the train remain visible.
  for(const [x1,x2] of [[-92,-3],[43,92]]){
    const w=x2-x1
    b.box((x1+x2)/2,.01,-251.2,w,.51,.42,cream,'concrete')
    for(let j=x1;j<x2;j+=4.4){
      const n=Math.min(4.4,x2-j)
      b.box(j,.03,-251.29,.18,2.06,.18,steel)
      b.panel(j+n/2,.51,-251.17,n,1.31,'fence')
      b.box(j+n/2,1.8,-251.17,n,.07,.065,metal)
    }
  }
  // Freight loading bays along the opposite side.
  for(const x of [-14,49]){
    b.box(x,0,-222.44,14,6.2,12.6,0x365d6b,'sheet')
    b.box(x,.12,-228.83,11.81,5.75,.31,steel)
    b.face(x,-228.98,2)
    b.panel(0,.14,.04,11.66,5.7,'shutter')
    b.face(0,0)
  }
  // Brick chimneys, cap flashing, access ladders and wraparound service bands.
  for(const [x,z,h] of kilns) {
    b.lathe(x,0,z,[[0,3.25],[3,3.2],[3.6,2.55],[h-.5,1.14],[h,1.04]],white,'brick',20)
    for(let j=0;j<9;j++){
      const y=3.64+(h-4)*j/8,r=2.6-1.4*j/8
      b.lathe(x,y,z,[[0,r],[.12,r]],steel,'trim',20)
    }
    b.lathe(x,h-1.48,z,[[0,1.33],[1.49,1.32],[1.5,.91]],0x4c3935,'trim',20)
    for(let j=0;j<2;j++)b.lathe(x+(j-.5)*.65,1,z+2.87,[[0,.04],[h+.44,.04]],steel,'trim',5)
    for(let j=0;j<h*2.12;j++)b.box(x,1+.47*j,z+2.87,.68,.04,.05,steel)
    for(let j=0;j<9;j++) {
      const y=3.66+(h-4)*j/8,d=.53+1.39*j/8
      for(const u of [-.32,.32])b.box(x+u,y,z+2.88-d/2,.07,.08,d,steel)
    }
  }
  for(const x of [-133,-126,-118,-103,-97,-93,-58,50,55,105,112,119]){
    const h=6.3+random()*8
    b.lathe(x,.12,-301,[[0,3],[h,3],[h+.39,2.7],[h+1,.22]],concrete,'sheet',18)
    for(const y of [1,h*.7,h-.7])b.lathe(x,y,-301,[[0,3.026],[.21,3.026]],red,'trim',18)
  }
  // Rooftop exhaust ducts and tank farm beyond the rail line.
  for(let k=-8;k<=8;k++){
    const h=4+random()*8
    b.box(k*18,0,-331,17.92,h,21,random()<.5?0x959184:0x797b72,'sheet')
    b.panel(k*18,h-3.1,-320.48,17.83,2.8,'mill0')
    b.box(k*18,h,-331,18.46,.37,21.4,steel)
    if(k%2===1)b.lathe(k*18,h,-327,[[0,.87],[7,.85],[7.24,1.3],[7.57,0]],steel,'trim',10)
  }
  // Goods awaiting transfer, corrugated containers, locking bars and hinges.
  const palette=[red,0x29485f,0x286456,0xb16738]
  for(const x of [-112,-96,-65,-56,-13,50,62,96]){
    const z=-259-random()*5
    for(let k=0;k<1+Math.floor(random()*2.5);k++){
      const y=.13+2.52*k
      b.box(x,y,z,8.04,2.51,2.6,palette[Math.floor(random()*4)],'sheet')
      for(const u of [x-3.95,x,x+3.95])b.box(u,y,z+1.32,.11,2.48,.1,steel)
      for(const h of [y+.06,y+2.4])b.box(x,h,z+1.31,8.08,.14,.12,steel)
      b.panel(x-3.17,y+1.49,z+1.34,1.33,.36,'gate')
    }
  }
  for(const side of [-1,1]){
    let last
    for(const x of [-84,-57,-31,-5,34,56,86]){
      const z=-240+side*10.3
      b.lathe(x,.1,z,[[0,.17],[1.2,.17],[1.3,.096],[8.3,.07]],metal,'trim',7)
      b.box(x,8.26,z-side*1.34,.088,.079,2.7,metal)
      b.box(x,8.13,z-side*2.58,.43,.16,1.11,steel)
      b.box(x,8.11,z-side*2.58,.32,.05,.87,0xffda93)
      if(last!==undefined) {
        for(let j=0;j<2;j++)for(let k=0;k<11;k++){
          const point=(i,dy)=>{
            const t=i/11
            return [last+(x-last)*t,7.96-j*.26-4*t*(1-t)*(.82+j*.37)+dy,z]
          }
          b.quad(point(k,0),point(k+1,0),point(k+1,.038),point(k,.038),black)
          b.quad(point(k+1,0),point(k,0),point(k,.038),point(k+1,.038),black)
        }
      }
      last=x
    }
  }
}

// A diesel and eleven coaches. Bogies, windows, silhouettes and destination
// boards travel as one rigid mesh on the straight line behind the mills.
function train(scene,material,tiles,b) {
  b.face(0,-282)
  b.box(0,.025,0,372,.15,4.6,0x5c5244,'concrete')
  for(const s of [-1,1])b.box(0,.237,s*.79,372,.145,.105,metal)
  for(let i=-218;i<218;i++)b.box(i*.85,.173,0,.21,.12,2.47,0x635040)
  const cars=new Block(tiles)
  cars.face(0,0)
  function wheel(x) {
    for(let k=0;k<12;k++){
      const p=(j,r)=>[x+Math.cos(j*TAU/12)*r,.861+Math.sin(j*TAU/12)*r,1.153]
      cars.quad(p(k,.48),p(k+1,.48),p(k+1,.06),p(k,.06),0x282521)
    }
    cars.box(x,.766,1.18,.227,.183,.12,metal)
  }
  for(let k=0;k<12;k++){
    const x=-21*k
    cars.box(x,1.22,0,20.65,.42,3.18,steel)
    cars.box(x,.88,0,9.41,.55,1.93,black)
    for(const side of [-1,1]){
      const u=x+side*7.4
      cars.box(u,.755,0,3.89,.66,2.226,black)
      wheel(u-1.17);wheel(u+1.17)
      cars.box(u,.96,1.22,2.34,.16,.11,steel)
    }
    if(k===0) {
      const cobalt=0x14558a
      cars.box(x,1.59,0,20.43,1.31,2.91,cobalt)
      cars.box(x-1.55,2.87,0,16.83,1.6,2.42,cobalt)
      cars.box(x+7.34,2.88,0,4.08,2.12,3.02,cobalt)
      cars.box(x+7.34,4.96,0,4.28,.23,3.26,0xddd0b4)
      cars.panel(x+7.4,3.44,1.53,3.65,1.29,'passenger')
      cars.box(x,2.29,0,20.49,.51,3.08,yellow)
      cars.box(x,1.58,0,20.59,.19,3.11,red)
      cars.box(x-2.35,4.45,0,1.66,.63,.53,black)
      for(let j=0;j<5;j++)cars.panel(-8.29+j*2.93,3.16,1.235,2.67,1.15,'vent')
      cars.face(10.26,0,1)
      cars.box(0,1.49,0,3,.89,.2,red)
      cars.box(0,2.34,0,2.74,.68,.21,yellow)
      cars.panel(0,3.44,-.86,2.94,1.29,'passenger')
      for(const x0 of [-1,1])cars.box(x0,2.45,.16,.32,.28,.14,0xfff5d0)
      cars.face(0,0)
    } else {
      const body=k%4===1?0x734134:0x105648
      cars.box(x,1.61,0,20.27,2.81,3.12,body)
      cars.box(x,2.72,0,20.32,1.59,3.165,cream)
      cars.box(x,2.37,0,20.33,.33,3.18,0xbc312d)
      cars.box(x,4.31,0,20.44,.18,3.215,metal)
      cars.box(x,4.45,0,20.4,.22,2.81,0xb9b5ab)
      cars.box(x,4.64,0,20.18,.15,2.31,0x9a9c95)
      cars.box(x+10.48,1.66,0,.92,2.41,1.89,0x2e302d)
      for(let l=0;l<9;l++)cars.panel(x-7.76+l*1.94,2.96,1.605,1.66,1.09,'passenger')
      for(const side of [-1,1]){
        const q=x+side*9.34
        cars.box(q,1.47,1.59,1.13,2.83,.08,0x962f28)
        cars.panel(q,2.91,1.64,.91,1.13,'passenger')
        cars.box(q,1.33,1.59,1.14,.13,.31,metal)
      }
      cars.panel(x,1.79,1.591,3.88,.77,'rail')
    }
  }
  const rolling=cars.add(scene,material,'Gazipur Intercity')
  rolling.position.z=-282
  return rolling
}

function smoke(scene,random) {
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=128
  const g=canvas.getContext('2d')
  for(let k=0;k<145;k++) {
    const a=random()*TAU,r=random()**.73*41
    const x=64+Math.sin(a)*r,y=64+Math.cos(a)*r
    const grad=g.createRadialGradient(x,y,0,x,y,8+random()*17)
    grad.addColorStop(0,'#80736c44');grad.addColorStop(1,'#504e4a00')
    g.fillStyle=grad;g.fillRect(0,0,128,128)
  }
  const tex=new THREE.CanvasTexture(canvas)
  tex.colorSpace=THREE.SRGBColorSpace
  const geo=new THREE.BufferGeometry()
  const n=15,count=kilns.length*n
  const pos=new THREE.BufferAttribute(new Float32Array(count*12),3).setUsage(THREE.DynamicDrawUsage)
  const colors=new THREE.BufferAttribute(new Float32Array(count*16),4).setUsage(THREE.DynamicDrawUsage)
  const uv=[],ids=[]
  for(let k=0;k<count;k++){
    const j=k*4
    uv.push(0,0,1,0,1,1,0,1)
    ids.push(j,j+1,j+2,j,j+2,j+3)
  }
  geo.setAttribute('position',pos);geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
  geo.setAttribute('color',colors);geo.setIndex(ids)
  geo.boundingSphere=new THREE.Sphere(new THREE.Vector3(-18,35,-295),132)
  const clouds=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:tex,vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide}))
  clouds.material.forceSinglePass=true
  clouds.name='Wind over Gazipur';scene.add(clouds)
  return (time,player)=>{
    clouds.visible=!player||player.z<25
    if(!clouds.visible)return
    for(let j=0;j<count;j++) {
      const [x,z,y]=kilns[Math.floor(j/n)]
      const age=(j/n+time*.098)%1
      const w=1.49+9.21*age
      const q=x+age*age*28+age*Math.sin(time+.37*j)*3
      const h=y+age*23.9
      const a=Math.atan2((player?.x??0)-q,(player?.z??0)-z)
      const dx=w*Math.cos(a),dz=-w*Math.sin(a)
      const alpha=Math.min(1,age*12)*(1-age)**1.5*.6
      for(let k=0;k<4;k++){
        const dir=k===0||k===3?-1:1
        pos.setXYZ(j*4+k,q+dir*dx,h+(k<2?-w:w),z+dir*dz)
        colors.setXYZW(j*4+k,1,1,1,alpha)
      }
    }
    pos.needsUpdate=colors.needsUpdate=true
  }
}

export function buildIndustry(scene) {
  let seed=945732
  function random(){ seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296 }
  const {map,tiles}=industrialAtlas(random)
  const b=new Block(tiles)
  const material=cityMaterial(scene,map)
  const asphalt=roads(scene,b)
  plant(b,random)
  const rail=train(scene,material,tiles,b)
  const district=b.add(scene,material,'Gazipur industrial area')
  const wind=smoke(scene,random)
  return (dt,time,blackout,player)=>{
    material.userData.lighting(blackout)
    district.visible=!player||player.z<110
    rail.visible=!player||player.z<20
    rail.position.x=(time*15.1+245)%594-180
    asphalt.color.setHex(blackout?0x706e6a:0x8c8988)
    wind(time,player)
  }
}
