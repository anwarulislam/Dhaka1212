import {text,speckle} from './shop-interior-kit.js'

const pi=Math.PI, bengali='"Noto Sans Bengali"'

// Two-colour block print for the noticeboards shared by the local shops.
export function fairPrint(k,book=false){
  return k.texture(384,512,(c,w,h)=>{
    const stock=book?'#dac695':'#fee8be',red=book?'#4b2639':'#a3321f',green=book?'#27505a':'#134440'
    c.fillStyle=stock;c.fillRect(0,0,w,h)
    for(let i=0;i<2;i++){
      c.strokeStyle=i?red:green;c.lineWidth=i?3:8;c.strokeRect(8+i*9,8+i*9,w-16-i*18,h-16-i*18)
    }
    text(c,'ঢাকা  •  উৎসব',192,51,34,green,297,bengali)
    text(c,book?'বইমেলা':'বৈশাখী মেলা',192,126,book?85:65,red,319,bengali)
    // Screen-printed sailboats, setting sun and a rickshaw-painted river.
    c.fillStyle=red;c.beginPath();c.arc(223,289,99,0,pi*2);c.fill()
    for(let i=0;i<10;i++){
      c.fillStyle=i%2?green:stock;c.fillRect(24,307+i*9,336,9)
      if(i%2){c.fillStyle=red;c.fillRect(177+i*4,307+i*9,95-i*8,7)}
    }
    for(const [x,y,s] of [[256,342,.46],[113,365,1]]){
      c.save();c.translate(x,y);c.scale(s,s);c.fillStyle=green
      c.fillRect(-8,-182,6,168)
      c.beginPath();c.moveTo(-87,-45);c.lineTo(-11,-179);c.lineTo(-11,-42);c.fill()
      c.beginPath();c.moveTo(2,-45);c.lineTo(2,-153);c.quadraticCurveTo(88,-99,77,-45);c.fill()
      c.beginPath();c.moveTo(-102,-39);c.quadraticCurveTo(-4,-15,115,-44);c.quadraticCurveTo(-8,43,-102,-39);c.fill()
      c.restore()
    }
    c.fillStyle=green;c.fillRect(24,404,336,78)
    text(c,book?'গল্প • কবিতা • প্রবন্ধ':'মৃৎশিল্প • গান • পিঠা',192,447,32,stock,299,bengali)
    speckle(c,w,h,12600)
  })
}

// Mounted above floor level, clear of the walkable area and door swing.
export function vestibule(k,d,kind){
  const {box,cyl,metal,shadow}=k
  const cream=0xe6d6b6,ink=0x231e1a
  for(const s of [-1,1]){
    box(2.639*s,.083,4.48,2.72,.163,.104,d.base,k.wood)
    box(2.639*s,.172,4.45,2.72,.021,.064,d.trim,metal)
    box(1.257*s,1.44,4.47,.1,2.86,.137,d.base,k.wood)
    shadow(2.446*s,.008,4.47,4.41,.48)
    // Suspended light housings and their conduit.
    for(const z of [-2.09,-.03,2.63]){
      cyl(s*2.78,3.503,z,.012,.351,ink)
      box(s*2.78,3.232,z,.267,.125,.029,0x50453c,metal)
    }
    for(const z of [-2.363,3.189])box(s*2.78,3.248,z,.267,.125,.059,0x342e2a)
  }
  const x=-1.588
  cyl(x,2.535,4.412,.018,2.167,cream)
  for(const y of [1.77,2.41,3.165])box(x,y,4.423,.094,.032,.092,0x594c42,metal)
  box(x,1.38,4.457,.381,.228,.126,ink)
  box(x,1.38,4.384,.365,.213,.037,cream)
  for(let i=0;i<4;i++){
    const a=x-.127+i*.085
    box(a,1.38,4.364,.059,.126,.015,0x8d7b5d)
    box(a,1.38,4.343,.047,.116,.034,0xf0e5d3,undefined,0,i%3?.166:-.17)
    box(a,1.411,4.324,.024,.013,.004,i%3?0x9e2b1c:0xff7531,i%3?undefined:k.glow)
  }
  // A fire bottle, banded to a hook with a pressure gauge and flexible hose.
  const a=-1.995
  box(a,.859,4.47,.176,.462,.103,ink)
  cyl(a,.762,4.302,.116,.49,0xc52b19,metal)
  k.oval(a,1.005,4.302,.116,.062,.116,0xc52b19,metal)
  cyl(a,.519,4.302,.12,.052,ink)
  cyl(a,.766,4.302,.117,.194,cream)
  for(const y of [.697,.733,.769,.828])cyl(a,y,4.302,.119,y>.8?.036:.008,y>.8?0x96230f:ink)
  cyl(a,1.084,4.302,.037,.106,0xa16f35,metal)
  box(a-.077,1.134,4.302,.23,.034,.051,ink)
  cyl(a,1.1,4.238,.038,.057,ink,metal,pi/2)
  cyl(a,1.1,4.205,.03,.009,cream,metal,pi/2)
  cyl(a+.147,.933,4.302,.018,.326,ink,undefined,0,-.17)
  cyl(a+.084,1.092,4.302,.018,.132,ink,undefined,0,1.4)
  // Copper-edged cork board with overlapping pasted local notices.
  box(2.32,1.705,4.491,1.63,1.26,.072,d.base,k.wood)
  box(2.32,1.705,4.447,1.54,1.17,.024,0x9b6f4d,k.wood)
  for(const s of [-1,1]){
    const ax=2.32+s*.358
    const print=k.panel(ax,1.69+s*.085,4.412,.705,.94,fairPrint(k,s>0),pi)
    print.rotation.z=s>0?.082:-.03
    for(const t of [-1,1])box(ax+t*.269,2.13+s*.085,4.404,.147,.066,.014,0xd5b784,undefined,0,0,t*.346)
  }
  if(kind==='tea'){
    const map=k.texture(768,128,(c,w,h)=>{
      for(const [i,title] of ['চা পাতা','চিনি','গুঁড়া দুধ'].entries()){
        const x=128+i*256
        c.fillStyle='#f9e2ac';c.fillRect(x-88,8,176,111)
        c.strokeStyle='#74351e';c.lineWidth=5;c.strokeRect(x-80,16,160,95)
        text(c,title,x,69,43,'#482418',144,bengali)
      }
    })
    k.panel(.841,1.094,-3,.72,.12,map).material.alphaTest=.25
    for(const x of [.601,.841,1.081]){
      for(const y of [.929,1.243])cyl(x,y,-3.11,.108,.015,0xd7ac48,metal)
      cyl(x,1.343,-3.11,.029,.03,0xa77830,metal)
    }
  }
  // Till logo, rolls of receipt paper and perforated register grille.
  for(let i=0;i<17;i++)box(.674+.018*i,1.271,-1.845,.008,.046,.006,0x070c10,undefined,0,.16)
  box(.849,1.118,-1.68,.193,.109,.118,0x26221e)
  box(.849,1.173,-1.676,.171,.003,.023,0x060909)
  box(.849,1.219,-1.68,.139,.102,.003,cream,undefined,0,-.144)
  for(let i=0;i<6;i++)box(.849,1.179+.013*i,-1.668-.0019*i,.117,.003,.003,0x42362b)
}
