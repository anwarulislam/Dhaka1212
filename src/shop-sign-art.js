import {weatherSign} from './sign-weather.js'
// All coordinates are in one existing 320 x 80 sign cell. The larger walk-in
// counter signs use the same artwork at their own texture resolution.
const swatches={
  chilli:'b62020 fff2af ffbe1b', turmeric:'ffce32 a00d13 136749', sweet:'922544 fff9de f6b62f',
  clay:'922c15 fff4d7 ffbc30', leaf:'185b39 fff7de ffc639', mango:'ffad17 202934 952117',
  clinic:'f6faf0 067654 b81c48', violet:'672883 ffffff ffd038', green:'00714e fffff1 a6e148',
  marine:'113f9d ffffff 42cce1', data:'092945 f4ffff 03dce4', signal:'da1734 ffffff ffde1c',
  chrome:'202529 fff3d6 f44020', diesel:'ffcd1b 192836 c8251c', cobalt:'204586 fff8df f49725',
  brass:'382425 ffe6a3 d89a48', velvet:'662036 ffe6a8 e9ae50', rose:'ad1550 fff2df f1b12a',
  silk:'371943 fdeccf db9787', peacock:'11525a fde8bd d7b064', cream:'fff0d6 9b1830 22745b',
  ink:'182d4d fff6d9 e45337', paper:'fffae9 193875 d33637', sea:'04648f fffff2 ffcd32',
  bronze:'1d3232 f5e4be b68c55', onyx:'222029 f9eee3 c79163', linen:'efe5ce 233335 97663b'
}
for(const name in swatches)swatches[name]=swatches[name].split(' ')
// Trade, rather than shop number, determines the printing process and colours.
const recipes={
  food:['chilli turmeric clay leaf','feast ribbon painted'],
  tea:['leaf clay turmeric sea','painted ribbon corner'],
  bakery:['sweet cream chilli mango','feast painted ribbon'],
  pharmacy:['clinic green violet sea','dispensary panel'],
  dental:['paper clinic marine green','panel dispensary'],
  tech:['marine signal data sea','electric panel split'],
  photo:['cobalt chilli ink diesel','split panel'],
  garage:['chrome diesel cobalt chilli','speed split'],
  bikes:['cobalt leaf turmeric chrome','speed corner'],
  sports:['green cobalt diesel chilli','speed corner'],
  gym:['chrome signal data diesel','speed electric'],
  shoes:['chrome ink cream clay','split corner atelier'],
  transport:['sea chilli leaf ink','speed split'],
  clothes:['rose peacock cream silk','loom atelier painted'],
  tailor:['ink silk velvet peacock','loom atelier'],
  jewellery:['brass velvet bronze silk','filigree atelier'],
  beauty:['rose sweet silk cream','atelier loom'],
  hotel:['bronze ink brass marine','filigree panel'],
  hair:['ink chrome sweet cream','barber corner'],
  books:['paper ink cream leaf','corner panel ribbon'],
  optics:['data violet paper sea','panel atelier'],
  fruit:['leaf turmeric chilli cream','painted ribbon'],
  hardware:['diesel chrome chilli cobalt','split speed'],
  general:['paper leaf chilli marine mango cream','painted split corner ribbon'],
  tower:['bronze onyx linen ink','atelier filigree']
}
for(const key in recipes)recipes[key]=recipes[key].map(row=>row.split(' '))

// The fixed Story map has named businesses, including mission locations.
// Use the same trade as each Explore display case and keep their actual names.
export const standardKinds='food pharmacy general tech clothes garage jewellery general bakery food tech books beauty clothes optics hardware bikes bakery general tailor dental food garage general photo books shoes transport hotel fruit tech pharmacy hair hardware general jewellery tech food clothes'.split(' ')
const storyNames='Madina Biriyani|Shapla Pharmacy|Bismillah Store|Rana Electronics|Priyo Fashion|New Dhaka Motors|Afsana Jewellers|Janata Traders|Azad Bakery|Tajmahal Hotel|Swapnil Telecom|Dhaka Printers|Meghna Cosmetics|Sonali Fabrics|City Optics|Hasan Hardware|Bhai Bhai Cycle|Mishtimukh|Khan Trading|Nawab Tailors|Sandhani Dental|Kabab Ghar|Rahim Auto Service|Mumtaz Decorators|Rupali Studio|Surma Library|Bengal Leather|Padma Paribahan|Nil Akash|Mukta Fruit Corner|Desh Computer|Sagor Medical|Sathi Salon|Pragati Enterprise|Notun Bazar|Zaman Watch|Mobile Jagat|Daruchini|Deshi Products'.split('|')
export function storySign(i,bn,services){
  const kind=standardKinds[i],en=storyNames[i]
  const style=signStyle(kind,Math.imul(i+3,2654435761)>>>0)
  const lead=['garage','tech','photo','dental','optics','beauty','shoes'].includes(kind)
  return {...style,name:lead?en.toUpperCase():bn,caption:lead?bn:i%5===0?services:en}
}

export function signStyle(kind,seed,neighbors=[]){
  const [palette,layouts]=recipes[kind]
  const choose=(list,offset,key)=>{
    const first=offset%list.length
    for(let i=0;i<list.length;i++){
      const item=list[(first+i)%list.length]
      if(!neighbors.some(s=>s[key]===item))return item
    }
    return list[first]
  }
  const paper=choose(palette,seed>>>7,'paper')
  const layout=choose(layouts,seed>>>13,'layout')
  const [bg,ink,accent]=swatches[paper]
  return {kind,seed,paper,layout,bg,ink,accent}
}

function box(c,col,x,y,w,h){
  c.fillStyle=col;c.fillRect(x,y,w,h)
}
function oval(c,col,x,y,w,h=w){
  c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill()
}
function poly(c,col,...points){
  c.fillStyle=col;c.beginPath();c.moveTo(points[0],points[1])
  for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
  c.closePath();c.fill()
}
const cream='#fff4d6',dark='#152237',red='#b71921'
const bengali=/[\u0980-\u09ff]/
function type(c,str,x,y,width,size,col,face='sans'){
  const bangla=bengali.test(str)
  const f=bangla?'850 '+size+'px "Noto Sans Bengali",sans-serif'
    :face==='bold'?'400 '+size+'px Anton,sans-serif'
    :face==='classic'?'bold '+size+'px Georgia,serif'
    :'850 '+size+'px "DM Sans Variable",sans-serif'
  c.font=f;c.fillStyle=col
  c.fillText(str,x,y+(bangla?size*.094:0),width)
}

// A small, recognisable product at street distance, painted directly into
// the sign. Keep silhouettes legible even in the 192 px Performance cells.
function product(c,kind,x,y,size,ink,base){
  c.save();c.translate(x,y);c.scale(size/60,size/60)
  if(kind==='food'||kind==='bakery'||kind==='fruit'){
    oval(c,'#30190966',1,9,29,13);oval(c,cream,0,5,29,14);oval(c,'#c7772c',0,4,26,11)
    if(kind==='food'){
      oval(c,'#ffcd56',-2,1,23,11)
      for(let i=0;i<22;i++)box(c,i%4?'#fff2a7':'#d88213',(i*13)%35-18,(i*7)%13-6,3,1.6)
      oval(c,'#7a290b',9,-4,10,8);oval(c,'#bc4a13',8,-6,9,6)
      oval(c,'#fff7cf',-10,-6,6,8);oval(c,'#f9a215',-10,-6,4,4)
      poly(c,'#168344',-15,6,2,0,8,1,-3,5)
    }else{
      for(let i=0;i<6;i++){
        const u=[-15,0,15,-8,8,0][i],v=[5,7,5,-5,-5,-13][i]
        oval(c,kind==='fruit'?['#b41516','#ffbd22','#87aa1f'][i%3]:i%2?'#ff9722':'#fff4cd',u,v,8)
        oval(c,'#ffffff92',u-2,v-3,3,1.7)
      }
      if(kind==='fruit')oval(c,'#3f922c',5,-22,7,3)
    }
  }else if(kind==='tea'){
    oval(c,ink,0,19,26,3)
    oval(c,ink,18,3,10);oval(c,base,18,3,6)
    c.fillStyle=ink;c.beginPath();c.arc(-2,-3,19,0,Math.PI);c.fill()
    oval(c,cream,-2,-3,19,4);oval(c,'#cd661c',-2,-3,16,2.6)
    for(const a of [-10,-2,6]){
      c.strokeStyle=ink;c.lineWidth=2.5;c.beginPath();c.moveTo(a,-10);c.bezierCurveTo(a+9,-16,a-8,-19,a+2,-26);c.stroke()
    }
  }else if(kind==='dental'){
    c.fillStyle=ink;c.beginPath();c.moveTo(0,-19)
    for(const s of [1,-1]){
      c.bezierCurveTo(24*s,-33,23*s,-6,17*s,3)
      c.bezierCurveTo(13*s,12,17*s,26,9*s,24)
      c.bezierCurveTo(4*s,23,6*s,3,0,4)
      if(s===1){c.fill();c.beginPath();c.moveTo(0,-19)}
    }
    c.fill()
  }else if(kind==='pharmacy'){
    box(c,ink,-24,-8,48,16);box(c,ink,-8,-24,16,48)
    c.rotate(-.7);oval(c,base,0,0,17,7);box(c,base,-9,-6,18,12)
    oval(c,'#ff8038',-8,0,5);box(c,'#ff8038',-8,-5,8,10)
  }else if(kind==='photo'){
    box(c,ink,-26,-14,52,34);box(c,ink,-12,-21,23,8)
    box(c,'#ed392c',15,-10,7,4);box(c,base,-7,-18,13,4)
    oval(c,base,0,3,15);oval(c,ink,0,3,12);oval(c,'#0f293d',0,3,10)
    oval(c,'#4e90b3',-3,1,5);oval(c,'#ffffff',-5,-1,2.6)
  }else if(kind==='tech'){
    for(const side of [-1,1]){
      c.save();c.translate(side*9,side*3);c.rotate(side*.24)
      box(c,'#b6dcde',-12,-21,24,43);box(c,'#101822',-11,-20,22,41)
      box(c,side===1?'#4ed4ca':'#ff9326',-9,-17,18,34)
      poly(c,side===1?'#1679d9':'#d92d61',-9,5,9,-15,9,17,-9,17)
      poly(c,side===1?'#142f83':'#82174b',-9,15,9,1,9,17,-9,17)
      box(c,'#192734',-4,-18,8,3);c.restore()
    }
  }else if(kind==='bikes'){
    for(const u of [-17,17]){oval(c,ink,u,7,12);oval(c,base,u,7,9)}
    c.strokeStyle=ink;c.lineWidth=3.2;c.beginPath()
    c.moveTo(17,7);c.lineTo(10,-17);c.lineTo(18,-17)
    c.moveTo(12,-9);c.lineTo(-6,-9);c.lineTo(-17,7);c.lineTo(0,7);c.lineTo(12,-9)
    c.moveTo(0,7);c.lineTo(-8,-14);c.stroke();box(c,ink,-14,-17,12,4)
  }else if(kind==='hardware'){
    c.rotate(.68);box(c,ink,-4,-12,8,31)
    oval(c,ink,0,-14,12);box(c,base,-6,-27,12,15)
    oval(c,ink,0,17,8);oval(c,base,0,17,4)
  }else if(kind==='garage'){
    for(const [r,col] of [[25,'#171b20'],[20,'#414853'],[17,'#12151a'],[15,'#dde6ed'],[12,'#4d5867']])oval(c,col,0,0,r)
    for(let i=0;i<5;i++){c.rotate(Math.PI*2/5);box(c,'#e8e9e3',-2,-14,4,15)}
    oval(c,'#8b969c',0,0,5)
  }else if(kind==='shoes'){
    c.rotate(-.12)
    poly(c,dark,-27,-12,-16,-6,-7,-18,9,-5,23,-1,28,5,27,13,-27,13)
    poly(c,cream,-25,-9,-15,-4,-7,-15,8,-4,22,0,26,5,25,11,-25,11)
    poly(c,'#235586',-24,-6,-13,0,-7,-12,9,-2,21,1,24,6,-24,6)
    poly(c,'#de4129',-24,-4,-17,-1,-9,6,-24,6)
    for(let j=0;j<3;j++)poly(c,cream,j*4-5,j*2-9,j*4-3,j*2-8,j*4-6,j*2-3,j*4-8,j*2-4)
  }else if(kind==='transport'){
    box(c,cream,-26,-15,52,28)
    box(c,red,-26,4,52,7)
    for(let i=0;i<5;i++)box(c,dark,i*10-24,-12,8,12)
    for(const j of [-16,16]){oval(c,dark,j,13,6);oval(c,cream,j,13,2)}
  }else if(kind==='sports'){
    c.rotate(.47)
    box(c,ink,-14,-27,6,16);box(c,'#aa5624',-20,-13,18,40)
    box(c,'#ffdb8b',-18,-13,16,38);box(c,'#b51827',-18,-9,16,10)
    oval(c,'#8f1419',12,8,12);oval(c,'#d92125',11,6,10)
    box(c,cream,9,-4,1.5,22);box(c,cream,12,-4,1.5,22)
  }else if(kind==='hair'){
    for(const s of [-1,1]){
      oval(c,ink,s*11,15,9);oval(c,base,s*11,15,5)
      poly(c,ink,s*10,9,s*6,10,-s*15,-23,-s*15,-15)
    }
  }else if(kind==='gym'){
    box(c,ink,-27,-3,54,6)
    for(const side of [-1,1])for(let i=0;i<2;i++)box(c,ink,side*(11+i*8),-16+i*6,side*6,32-i*12)
  }else if(kind==='books'){
    for(const s of [-1,1]){
      poly(c,ink,0,-13,23*s,-19,23*s,12,0,19)
      for(let i=0;i<3;i++)poly(c,base,4*s,i*6-7,19*s,i*6-11,19*s,i*6-9,4*s,i*6-5)
    }
  }else if(kind==='optics'){
    box(c,ink,-22,-5,44,4)
    for(const u of [-13,13]){oval(c,ink,u,2,12,10);oval(c,base,u,2,9,7)}
  }else if(kind==='beauty'){
    for(let i=0;i<3;i++){
      const a=[-17,-1,14][i],v=i===1?-12:-6
      box(c,'#ffcf81',a-3,v-10,6,10);box(c,dark,a-6,v-3,12,4)
      box(c,cream,a-7,v+1,14,22);box(c,['#ed6e50','#8e3158','#4fb9bc'][i],a-6,v+5,12,17)
      box(c,'#ffffffa6',a-4,v+5,1.5,15)
    }
  }else if(kind==='clothes'||kind==='tailor'){
    c.rotate(-.12)
    for(let j=0;j<4;j++){
      const v=10-j*9,u=j%2*5-23
      box(c,[red,'#f59e30','#12736a','#b42360'][j],u,v,40,9)
      box(c,'#ffda87',u+5,v,3,8);box(c,cream,u+11,v,1,8)
      box(c,'#29152066',u,v+7,40,2)
    }
  }else{
    // A cut stone or a small geometric rosette.
    c.strokeStyle=ink;c.lineWidth=2.1
    for(let j=0;j<4;j++){c.rotate(Math.PI/4);c.strokeRect(-15,-15,30,30)}
    c.rotate(Math.PI/4);box(c,ink,-7,-7,14,14)
  }
  c.restore()
}

export function paintShopSign(c,board){
  const {name,caption,kind,layout,seed}=board
  const base='#'+board.bg,ink='#'+board.ink,accent='#'+board.accent
  c.save();c.beginPath();c.rect(0,0,320,80);c.clip()
  c.textAlign='center';c.textBaseline='middle'
  box(c,base,0,0,320,80)
  const label=(x,y,w,size=35,face='sans',shadow=false)=>{
    if(shadow)type(c,name,x+1.3,y+2,w,size,'#1c060b88',face)
    type(c,name,x,y,w,size,ink,face)
  }
  const sub=(x,y,w,col=ink,size=15)=>type(c,caption,x,y,w,size,col)
  const icon=(x,y,s,fg=ink,bg=base)=>product(c,kind,x,y,s,fg,bg)
  const band=(x,y,w,h)=>box(c,ink,x,y,w,h)
  switch(layout){
    case 'long': {
      // Long mapped names use both lines instead of squeezing every glyph.
      const words=name.split(' ')
      let cut=1
      while(cut+1<words.length&&words.slice(0,cut+1).join(' ').length<=name.length*.58)cut++
      box(c,accent,0,0,9,80);box(c,accent,311,0,9,80)
      type(c,words.slice(0,cut).join(' '),160,22,282,27,ink)
      type(c,words.slice(cut).join(' '),160,55,282,27,ink)
      break
    }
    case 'feast':
      box(c,accent,0,0,320,4);box(c,accent,0,76,320,4)
      oval(c,'#ffffff29',281,40,40,37);icon(281,40,72)
      label(127,29,232,38,'bold',true)
      band(12,53,230,21);sub(127,64,217,base,16)
      break
    case 'electric':
      poly(c,accent,0,0,105,0,66,80,0,80)
      poly(c,'#ffffff65',0,0,75,0,0,70)
      icon(45,40,68);label(205,28,204,36,'bold')
      box(c,'#101e3188',85,52,235,28);sub(201,65,218,cream,17)
      break
    case 'speed':
      for(let i=0;i<3;i++){const u=231+i*14;poly(c,i===1?ink:accent,u,0,u+9,0,u-31,80,u-40,80)}
      icon(276,40,72)
      c.save();c.transform(1,0,-.13,1,4,0);label(110,29,197,36,'bold',true);c.restore()
      sub(101,62,179,ink,16)
      break
    case 'dispensary':
      oval(c,ink,39,40,32);icon(39,40,58,base,ink)
      label(193,27,228,35,'bold');box(c,accent,83,49,237,3)
      sub(192,63,222,ink,17)
      break
    case 'loom':
      for(let i=0;i<12;i++){
        const t=i*7
        poly(c,i%2?ink:accent,4,t,11,t-5,18,t,11,t+5)
      }
      icon(274,39,78);label(132,30,211,36,'classic');sub(132,62,208)
      break
    case 'filigree':
      for(const x of [29,291])product(c,'jewellery',x,39,46,accent,base)
      box(c,accent,58,9,204,1.5);box(c,accent,58,71,204,1.5)
      label(160,31,206,31,'classic');sub(160,58,202,ink,14)
      break
    case 'atelier':
      icon(43,40,61,accent,base);box(c,accent,81,13,1.4,54)
      label(197,31,208,34,'classic');sub(197,60,209,ink,14)
      break
    case 'barber':
      for(const x of [3,294]){
        box(c,cream,x,0,23,80)
        for(let i=-1;i<5;i++)poly(c,i%2?'#c5232d':'#1b4393',x,i*21,x+23,i*21+14,x+23,i*21+24,x,i*21+10)
      }
      label(160,29,251,35,'classic');sub(160,62,246)
      break
    case 'split':
      poly(c,ink,242,0,320,0,320,80,216,80)
      icon(274,39,63,base,ink);box(c,accent,0,0,227,5)
      label(118,31,215,35,'bold');sub(112,62,204,ink,16)
      break
    case 'panel':
      box(c,ink,0,0,68,80);icon(34,40,58,base,ink)
      label(193,27,227,36,'bold');band(68,51,252,29)
      sub(193,65,227,base,17)
      break
    case 'corner':
      box(c,accent,0,0,8,80);box(c,accent,8,72,312,8)
      icon(46,36,52);label(193,26,221,33,'bold');sub(193,57,222,ink,16)
      break
    case 'ribbon':
      label(160,28,301,39,'bold',true)
      poly(c,ink,0,52,320,52,312,64,320,78,0,78,8,64)
      sub(160,65,284,base,17)
      break
    case 'painted':
      c.strokeStyle=ink;c.lineWidth=1.8;c.strokeRect(5,5,310,70)
      label(160,29,290,38,'classic',true);sub(160,61,272,ink,16)
      break
  }
  // Lip shadow, slight sun fade and fixing screws of outdoor printed boards.
  box(c,'#00000026',0,0,320,3);box(c,'#00000029',0,77,320,3)
  if(seed%3===0)box(c,'#fff7e113',0,3,320,29)
  if(!['atelier','filigree'].includes(layout)){
    for(const u of [5,315])for(const v of [5,75])box(c,'#261d18a6',u,v,2,2)
  }
  weatherSign(c,board)
  c.restore()
}

// Projecting signs are read at a steep angle. Use one product, a short
// trade name and the bilingual opening status on both faces.
const blades={tea:'CHA',tech:'TECH',garage:'AUTO',pharmacy:'PHARMA',books:'BOOKS',tailor:'TAILORS',bakery:'SWEETS',gym:'GYM',hotel:'HOTEL'}
export function paintShopBlade(c,style,shut){
  const base='#'+style.bg,ink='#'+style.ink
  c.save();c.scale(8,8);c.textAlign='center';c.textBaseline='middle'
  box(c,base,0,0,128,172)
  product(c,style.kind,64,39,69,ink,base)
  type(c,blades[style.kind],64,87,116,32,ink,'bold')
  weatherSign(c,style,128,108)
  box(c,shut?'#902a23':'#ffedc4',0,108,128,64)
  const text=shut?'#fff8e3':'#124332'
  type(c,shut?'বন্ধ':'খোলা',64,124,112,22,text)
  type(c,shut?'CLOSED':'OPEN',64,151,109,25,text,'bold')
  c.restore()
}
