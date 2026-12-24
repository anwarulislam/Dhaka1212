import * as T from 'three'
import {text,speckle} from './shop-interior-kit.js'
import {clock,fan} from './shop-interior-stock.js'

const PI=Math.PI
const ink=0x161824,white=0xf5f5eb,cream=0xffefc2,gold=0xe9ad4b,chrome=0xaebfcb,wood=0x5b3224
const sides=[-1,1]
export const venues={
  pharmacy:{name:'শাপলা ফার্মেসি',english:'SHAPLA PHARMACY',keeper:7,base:0xe8eeeb,trim:0x79caba,case:0x125c5e,wall:0x1d3942,bg:'#005552',fg:'#ccffdb',strip:0x8bfcec,
    shades:['#cde2de','#dbe7e7','#ddf2ea','#49777e'],lights:[0xecfffa,0x9cf8e6,0xbadaff],furnish:pharmacy},
  books:{name:'বইঘর',english:'BOI GHOR',keeper:13,base:0x41221c,trim:0xae773b,case:0x814c34,wall:0x261518,bg:'#5b1622',fg:'#fcda8f',strip:0xffd672,
    shades:['#8e5034','#6c3e2e','#ad8662','#4b2c20'],lights:[0xffe3b4,0xffb245,0xfca666],furnish:books},
  tailor:{name:'রং টেইলার্স',english:'RONG TAILORS',keeper:11,base:0x4d203b,trim:0xe6b750,case:0x843553,wall:0x241427,bg:'#6e1841',fg:'#ffda70',strip:0xffcede,
    shades:['#d1ac8f','#edcfac','#d49989','#913454'],lights:[0xffefe2,0xff95c0,0xffcc7e],furnish:tailor},
  bakery:{name:'মিষ্টি বাড়ি',english:'MISTI BARI',keeper:6,base:0x8f2328,trim:0xe8a755,case:0x65212b,wall:0x3d1920,bg:'#951f15',fg:'#fff1ae',strip:0xffecaa,
    shades:['#efdcb3','#c3915b','#f3c69c','#ad3b32'],lights:[0xffdf99,0xff9f40,0xffcd66],furnish:bakery},
  gym:{name:'আয়রন ক্লাব',english:'IRON CLUB',keeper:5,base:0x252530,trim:0x777d89,case:0x2d3950,wall:0x0f1222,bg:'#161924',fg:'#e7ff4e',strip:0xd7ff49,
    shades:['#242832','#30323a','#505766','#232331'],lights:[0xe6edf5,0x389cff,0x9f62fb],furnish:gym},
  hotel:{name:'হোটেল পদ্মা',english:'HOTEL PADMA',keeper:8,base:0x382b26,trim:0xd4a355,case:0x0b5052,wall:0x1e2424,bg:'#123636',fg:'#ffdb91',strip:0xffda8e,
    shades:['#f4e4c6','#e5d0aa','#cfaf83','#164346'],lights:[0xffe2ba,0xffab57,0xfccb87],furnish:hotel}
}

// Each sign has a shop-specific glyph cut into both ends.
export function shopSign(c,d,kind){
  const english=kind==='hotel'||kind==='gym'
  c.strokeStyle=d.fg;c.lineWidth=4;c.strokeRect(13,13,998,230)
  text(c,english?d.english:d.name,512,103,english?115:107,d.fg,680,english?'Anton':'"Noto Sans Bengali"')
  text(c,english?d.name:d.english,512,200,english?58:44,'#fff1df',628,english?'"Noto Sans Bengali"':'Anton')
  c.fillStyle=d.fg
  for(const x of [92,932]){
    c.save();c.translate(x,128)
    if(kind==='pharmacy'){
      c.fillRect(-17,-54,34,108);c.fillRect(-54,-17,108,34)
    }else if(kind==='books'){
      for(const s of sides){
        c.save();c.transform(1,-.19*s,0,1,0,0)
        c.strokeRect(7*s,-34,45*s,76)
        for(let i=0;i<4;i++)c.fillRect(17*s,-20+i*13,25*s,4)
        c.restore()
      }
    }else if(kind==='tailor'){
      c.lineWidth=8
      for(const s of sides){
        c.beginPath();c.arc(-27,s*23,18,0,2*PI);c.stroke()
        c.beginPath();c.moveTo(-14,s*11);c.lineTo(53,-s*32);c.stroke()
      }
    }else if(kind==='bakery'){
      c.beginPath();c.arc(0,6,53,0,PI);c.fill()
      for(const [dx,dy] of [[-27,-11],[27,-11],[0,-11],[0,-36]]){
        c.beginPath();c.arc(dx,dy,12,0,2*PI);c.fill()
      }
    }else if(kind==='gym'){
      c.rotate(-.57);c.fillRect(-64,-6,128,12)
      for(const s of sides){
        c.fillRect(21*s,-38,17*s,76);c.fillRect(43*s,-26,12*s,52)
      }
    }else{
      for(let i=-2;i<=2;i++){
        c.save();c.translate(0,27);c.rotate(i*.61)
        c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-25,-37,0,-68)
        c.quadraticCurveTo(25,-37,0,0);c.fill();c.restore()
      }
      c.fillRect(-54,39,108,5)
    }
    c.restore()
  }
  speckle(c,1024,256,7200)
}

function plaque(k,{bg,fg},title,sub,w=768,h=240){
  return k.texture(w,h,c=>{
    c.fillStyle=bg;c.fillRect(0,0,w,h)
    c.strokeStyle=fg;c.lineWidth=5;c.strokeRect(13,13,w-26,h-26)
    text(c,title,w/2,h*.41,h*.44,fg,w-78)
    text(c,sub,w/2,h*.765,h*.19,'#fff9e0',w-54)
    speckle(c,w,h,4200)
  })
}
function pharmacy(k,d){
  const {box,cyl,glow,metal,panel,shadow}=k
  const hues=[0x00afa2,0x1f649c,0xf39143,0xbc3062,0x66a734]
  function cross(x,y,z,r){
    box(x,y,z,r,.32*r,.019,d.strip,glow)
    box(x,y,z+.003,.32*r,r,.019,d.strip,glow)
  }
  function bottle(x,y,z,tint){
    cyl(x,y+.097,z,.077,.195,0x824022,metal)
    cyl(x,y+.11,z,.079,.127,white)
    cyl(x,y+.073,z,.08,.033,tint)
    cyl(x,y+.21,z,.047,.049,white)
  }
  for(const s of sides){
    for(let j=0;j<5;j++)for(let i=0;i<9;i++){
      const x=s*2.93+(i-4)*.177,y=.575+.5*j,z=-3.186
      const color=hues[(j+Math.floor(i/3))%5]
      if(j===1||j===4)bottle(x,y,z,color)
      else{
        const h=.196+.046*((j+Math.floor(i/3))%4)
        box(x,y+h/2,z,.165,h,.22,white)
        box(x,y+.04,z+.112,.164,.079,.008,color)
        box(x,y+h-.046,z+.112,.116,.021,.009,color)
        box(x-.017,y+h-.083,z+.112,.076,.009,.009,chrome)
      }
    }
    // Floor-to-ceiling cold storage with glazed doors and stacked cartons.
    for(let i=0;i<3;i++){
      const z=-.85+i*1.57,x=s*3.68
      box(x,1.9,z,.59,2.24,1.45,d.base)
      box(x-s*.298,1.78,z,.025,1.87,1.35,0x164053)
      for(let t=0;t<5;t++){
        const y=.89+t*.375
        box(x-s*.34,y,z,.16,.031,1.33,d.trim)
        for(let j=0;j<7;j++){
          const Z=z-.539+j*.182
          box(x-s*.337,y+.136,Z,.11,.242,.165,white)
          box(x-s*.395,y+.128,Z,.013,.057,.165,hues[(t+i)%5])
        }
      }
      box(x-s*.415,1.78,z,.018,1.81,1.33,0x5097ae,k.glass)
      box(x-s*.43,1.79,z-.626,.037,.531,.04,chrome,metal)
      box(x-s*.314,2.807,z,.028,.043,1.169,d.strip,glow)
    }
    box(s*1.63,1.336,-3.207,.415,.884,.298,white)
    box(s*1.63,1.336,-3.054,.386,.791,.014,d.case)
    cross(s*1.63,1.382,-3.04,.27)
    cross(s*1.78,.51,-1.453,.43)
    for(let i=0;i<5;i++)bottle(s*(1.64+i*.23),1.029,-1.94,hues[i])
    shadow(s*2.06,1.029,-1.94,1.7,.46)
  }
  panel(0,.53,-1.452,2.18,.68,plaque(k,d,'ওষুধ বিতরণ','PRESCRIPTION  •  COLLECTION'))
  // Illuminated heart-rate display with its own tracking dot.
  const points=[[0,105],[64,105],[75,83],[87,105],[119,105],[130,129],[143,27],[152,163],[164,105],[192,105],[217,76],[244,105],[288,105]]
  const ecg=k.texture(768,256,(c,w,h)=>{
    c.fillStyle='#092831';c.fillRect(0,0,w,h)
    c.strokeStyle='#295354'
    for(let i=0;i<48;i++)c.strokeRect(16*i,0,16,h)
    for(let i=0;i<16;i++)c.strokeRect(0,16*i,w,16)
    c.strokeStyle='#8bffd2';c.lineWidth=6
    c.beginPath()
    for(let n=0;n<2;n++)for(const [x,y] of points)c.lineTo(x+12+n*288,y+16)
    c.stroke()
    text(c,'72',677,106,105,'#b8ff8d',134)
    text(c,'PULSE',677,194,34,'#e6ffdb',147)
    text(c,'ECG   I      25 mm/s',109,225,21,'#b2f1ef',188)
  })
  box(0,1.437,-3.36,2.339,.855,.117,ink)
  panel(0,1.43,-3.295,2.246,.748,ecg,0,0,true)
  const dot=k.sprite(0,1.46,-3.26,.12,.12,0xd1ff7c,.97)
  // A medical case, snap locks and carrying handle.
  box(-.99,1.18,-1.82,.62,.303,.38,d.case)
  box(-.99,1.31,-1.82,.631,.066,.395,0x12a788)
  cross(-.99,1.18,-1.618,.175)
  for(const side of sides)box(-.99+.212*side,1.264,-1.616,.047,.092,.02,chrome,metal)
  box(-.99,1.356,-1.82,.26,.046,.065,ink)
  return t=>{
    const u=t*.6%1*576,x=u%288,i=points.findIndex(([v])=>v>x)
    const [a,b]=points[i-1],[p,q]=points[i]
    dot.position.x=(12+u-384)*.002925
    dot.position.y=1.43+(112-b-(q-b)*(x-a)/(p-a))*.002925
  }
}

const bindings=[0xaa4c26,0x704238,0x29635e,0x612c43,0xc4852a,0x264254,0x37634f,0x824832,0xd1ad68]
function books(k,d){
  const {box,metal,panel,glow,cyl}=k
  const spin=fan(k,0,.85)
  function shelf(x,y,z,s,n,row){
    for(let i=0;i<n;i++){
      const hue=bindings[(i*11+row*13+Math.floor(i/4)*8)%9]
      const h=.271+.139*(.5+.5*Math.sin(i*.78+row*4.2))
      const X=x+(s?0:i*.086),Z=z+(s?i*.086:0),dx=s?-.131*s:0,dz=s?0:.131
      box(X,y+h/2,Z,s?.253:.082,h,s?.082:.253,hue)
      for(const t of [.038,h*.81,h*.9])box(X+dx,y+t,Z+dz,s?.014:.072,.007,s?.072:.014,gold,metal)
    }
  }
  for(const s of sides){
    for(let j=0;j<5;j++)shelf(s*2.93-.773,.58+.5*j,-3.16,0,19,j+2+s)
    box(s*3.90,1.98,.51,.045,2.46,5.852,d.wall)
    for(let j=0;j<5;j++){
      const y=.77+.467*j
      box(s*3.66,y+.434,.51,.441,.061,5.743,d.base)
      for(let i=0;i<4;i++)shelf(s*3.573,y,-2.163+i*1.371,s,15,j+4*i+7+s)
    }
    for(let i=0;i<=4;i++)box(s*3.63,1.932,-2.262+1.371*i,.478,2.332,.072,d.base)
    // Graduated stacks of clothbound novels on the counter.
    for(let j=0;j<3;j++){
      const x=s*(1.48+j*.562),z=-1.95
      k.shadow(x,1.03,z,.83,.68)
      for(let i=0;i<4+(j+s+3)%5;i++){
        const y=1.062+i*.051,a=.155*Math.sin(i+2*j+5*s)
        box(x,y,z,.47,.051,.286,bindings[(i*5+j+3)%9],undefined,a)
        box(x,y,z+.017,.46,.034,.279,cream,undefined,a)
      }
    }
    box(s*2.27,.51,-1.451,1.62,.564,.062,wood)
    for(let i=0;i<11;i++)box(s*2.27+(i-5)*.14,.51,-1.40,.063,.48,.031,d.trim)
  }
  const titles=['শহরের গল্প','নদীপথ','রাতের ঢাকা','শিউলি','গলি থেকে গলি']
  for(let i=0;i<5;i++){
    const cover=k.texture(320,468,(c,w,h)=>{
      c.fillStyle=['#74331f','#144d51','#22243a','#73324c','#164d38'][i];c.fillRect(0,0,w,h)
      c.fillStyle='#f89f35';c.beginPath();c.arc(200,245,78,0,2*PI);c.fill()
      for(let n=0;n<30;n++){
        c.fillStyle=n%2?'#291c1d':'#332629'
        c.fillRect(n*12,313-56*Math.sin(i+n*.23)**2,14,211)
      }
      text(c,titles[i],160,85,57,'#ffefc7',276)
      text(c,'বইঘর',160,419,29,'#ffcc7b',246)
      speckle(c,w,h,14312)
    })
    const x=(i-2)*.282+1.098
    box(x,1.10,-3.15,.251,.411,.073,bindings[i])
    panel(x,1.10,-3.106,.248,.403,cover)
  }
  for(let i=0;i<3;i++){
    const x=(i-1)*.381-1.12
    box(x,1.37,-3.411,.341,.83,.15,d.base)
    for(let j=0;j<5;j++){
      const y=1.05+j*.15
      box(x,y,-3.297,.31,.14,.11,0x925235)
      box(x,y,-3.226,.092,.033,.052,gold,metal)
    }
  }
  // Green enamel banker’s lamp with brass stem.
  cyl(-.857,1.055,-1.866,.151,.044,gold,metal)
  cyl(-.857,1.26,-1.866,.023,.412,gold,metal)
  k.oval(-.857,1.482,-1.832,.277,.121,.145,0x0f6448,metal)
  box(-.857,1.413,-1.83,.432,.035,.247,0xffe37d,glow)
  k.sprite(-.857,1.36,-1.83,.61,.32,0xffc94b,.36)
  panel(0,.53,-1.465,2.12,.645,plaque(k,d,'নতুন বই','BOOKS    •    JOURNALS    •    MAPS'))
  return spin
}

function tailor(k,d){
  const {box,ring,cyl,oval,panel,metal}=k
  const cloth=[0x008877,0xea8831,0x9b244e,0x584483,0xd43832,0x2082ab,0xb43776,0x188650]
  // Gold woven diamonds stretch along the hanging jamdani bolts.
  const swatches=cloth.map(hue=>k.texture(256,768,(c,w,h)=>{
    c.fillStyle='#'+hue.toString(16).padStart(6,'0');c.fillRect(0,0,w,h)
    for(let i=0;i<4;i++)for(let j=0;j<11;j++){
      const x=i*64+16+(j%2)*32,y=j*64+15
      c.save();c.translate(x,y);c.rotate(Math.PI/4)
      c.lineWidth=4;c.strokeStyle='#f4bc68';c.strokeRect(-11,-11,22,22)
      c.fillStyle='#ffe2ac';c.fillRect(-4,-4,8,8);c.restore()
    }
    for(let i=0;i<7;i++){c.fillStyle='#f6cc71';c.fillRect(0,693+i*9,w,i===2?12:3)}
    for(let i=0;i<w;i++){c.fillStyle='rgba(40,10,15,'+(.13+.12*Math.cos(.112*i))+')';c.fillRect(i,0,1,h)}
  }))
  for(const s of sides){
    for(let j=0;j<5;j++)for(let i=0;i<3;i++)for(let n=0;n<6;n++){
      const x=s*2.93+(i-1)*.538,y=.616+j*.5+n*.068,z=-3.174+.02*Math.cos(n+i)
      box(x,y,z,.476,.068,.345,cloth[(n+2*j+i*3)%8])
      box(x+.154,y,z+.175,.024,.061,.016,gold,metal)
    }
    cyl(s*3.59,2.85,.55,.042,5.96,gold,metal,PI/2)
    for(let i=0;i<8;i++){
      const z=-1.89+i*.703,h=2.3+.15*Math.cos(i*12.89),x=s*(3.58+.031*Math.cos(i))
      box(x,2.84-h*.5,z,.12,h,.687,cloth[(i+s+2)%8])
      panel(x-.061*s,2.84-h*.5,z,.685,h,swatches[(i+s+2)%8],-s*PI/2)
      for(const n of sides)ring(x,2.843,z+.203*n,.075,gold,metal)
    }
    box(s*3.64,.17,.51,.55,.32,5.8,d.base)
    // Contrasting inset fabric panels on the cutting table.
    for(let i=0;i<5;i++)panel(s*(.354+.637*i),.535,-1.448,.593,.667,swatches[(i+3+s)%8])
  }
  // A pair of kurti silhouettes on a wood dressmaker's stand.
  for(const s of sides){
    const x=s*1.31,z=-3.112,hue=s<0?cloth[4]:cloth[0]
    cyl(x,.918,z,.184,.053,wood)
    cyl(x,1.354,z,.021,.84,gold,metal)
    cyl(x,1.817,z,.065,.138,wood)
    oval(x,1.608,z,.219,.178,.131,hue)
    oval(x,1.246,z,.248,.301,.148,hue)
    cyl(x,1.429,z,.157,.207,hue)
    cyl(x,1.428,z,.161,.044,gold,metal)
    for(const dir of sides){
      box(x+dir*.232,1.56,z,.115,.337,.184,hue,undefined,0,0,dir*.294)
      box(x+dir*.267,1.452,z,.12,.028,.192,gold,metal,0,0,dir*.294)
    }
    for(let i=0;i<5;i++)oval(x,1.698-i*.042,z+.132,.014,.015,.013,gold,metal)
  }
  // Black cast-iron sewing machine with flywheel, needle and brass decals.
  const x=-1.58,z=-1.819
  k.shadow(x,1.028,z,1.58,.84)
  box(x,1.069,z,1.04,.081,.455,wood)
  box(x,1.122,z,.95,.041,.381,ink,metal)
  box(x+.256,1.322,z,.199,.433,.225,ink,metal)
  box(x,1.49,z,.75,.147,.192,ink,metal)
  box(x,1.487,z+.095,.698,.032,.012,gold,metal)
  box(x-.282,1.42,z,.155,.273,.207,ink,metal)
  ring(x+.405,1.465,z,.179,ink,metal,PI/2)
  cyl(x+.4,1.465,z,.066,.158,gold,metal,0,PI/2)
  cyl(x+.139,1.615,z,.041,.108,cloth[2])
  box(x-.31,1.156,z,.318,.026,.327,cloth[0])
  const needle=k.mesh(k.own(new T.CylinderGeometry(.009,.009,.18,8)),k.own(new T.MeshStandardMaterial({color:chrome})),x-.282,1.213,z)
  for(let i=0;i<8;i++)for(let j=0;j<3;j++){
    const X=1.46+i*.173,Z=-2.055+j*.224,h=.138+(2-j)*.092
    cyl(X,1.04+h*.5,Z,.071,h,cloth[(i+j)%8])
    for(const y of [1.046,1.04+h])cyl(X,y,Z,.08,.021,cream)
    cyl(X,1.053+h,Z,.031,.013,ink)
  }
  for(let i=0;i<29;i++)box(-2.83+i*.138,1.033,-1.448,.011,i%5?.016:.028,.042,ink)
  return t=>{needle.position.y=1.237+Math.sin(t*23.3)*.039}
}

function bakery(k,d){
  const {box,cyl,oval,metal,ring,glow,panel}=k
  const colors=[0xd33236,0xf19828,0x207568,0xbc3356]
  // Boxed sweets and clay doi pots with sealed foil lids.
  for(const s of sides){
    for(let j=0;j<5;j++){
      const y=.578+j*.5
      if(j%2)for(let i=0;i<7;i++){
        const X=s*2.93+(i-3)*.233
        cyl(X,y+.099,-3.17,.103,.203,0xad5422)
        cyl(X,y+.202,-3.17,.111,.03,cream)
        ring(X,y+.206,-3.17,.114,0xf0ad59,metal,0,PI*.5)
        box(X,y+.119,-3.067,.08,.098,.014,0xaf2331)
      }else for(let i=0;i<4;i++)for(let n=0;n<3;n++){
        const x=s*2.93+(i-1.5)*.407
        box(x,y+.058+n*.135,-3.18,.382,.114,.311,colors[(i+j)%4])
        box(x,y+.106+n*.135,-3.18,.387,.037,.313,0xfcbe4d)
        box(x+.112,y+.058+n*.135,-3.021,.032,.123,.012,cream)
      }
    }
    for(let i=0;i<3;i++){
      const z=-.89+1.732*i
      box(s*3.715,1.635,z,.481,1.697,1.559,d.base)
      box(s*3.456,1.635,z,.051,1.512,1.423,ink)
      for(let j=0;j<4;j++){
        const y=1.02+j*.356
        box(s*3.421,y,z,.341,.039,1.4,chrome,metal)
        for(let n=0;n<6;n++)oval(s*3.39,y+.111,z-.567+n*.226,.137,.094,.103,n%2?0xe29539:0xeda95b)
        box(s*3.403,y+.273,z,.08,.017,1.341,0xffa84c,glow)
      }
      box(s*3.241,1.64,z,.022,1.41,1.39,0xf4c79c,k.glass)
      box(s*3.201,1.79,z+.62,.046,.39,.052,chrome,metal)
    }
    // Gold-framed glass cases, each with four trays of individual sweets.
    const x=1.972*s
    k.shadow(x,1.031,-1.871,2.55,.85)
    for(const y of [1.067,1.358,1.673])box(x,y,-1.876,1.971,.051,.712,d.trim,metal)
    box(x,1.643,-1.789,1.881,.019,.23,0xffdf84,glow)
    box(x,1.373,-1.527,1.934,.564,.016,0xf1dec7,k.glass)
    for(const offset of [-.959,0,.959])for(const z of [-1.519,-2.22])box(x+offset,1.374,z,.039,.585,.041,d.base)
    for(let j=0;j<2;j++)for(let i=0;i<2;i++){
      const X=x-.471+i*.959,Y=1.102+.291*j
      box(X,Y,-1.868,.898,.049,.597,chrome,metal)
      for(let m=0;m<5;m++)for(let n=0;n<3;n++){
        const xx=X-.344+m*.171,zz=-2.05+n*.185
        if(i===0&&j===1&&s===1){
          ring(xx,Y+.067,zz,.083,0xef6612,undefined,0,PI/2)
          ring(xx+.012,Y+.087,zz,.056,0xff8d26,undefined,0,PI/2)
          ring(xx-.018,Y+.097,zz,.047,0xe95911,undefined,0,PI/2)
        }else{
          const sweet=s<0?(i?0xf69321:0xfbe9c9):(j?0xf0c284:0x833d20)
          oval(xx,Y+.095,zz,.079,.071,.082,sweet)
          oval(xx,Y+.162,zz,.035,.011,.015,(m+n)%2?0x839548:0x98421f)
        }
      }
    }
  }
  // Floral decorations, a brass pedestal and pyramids of boondi laddus.
  for(const s of sides){
    const x=s*1.31
    cyl(x,1.017,-3.172,.052,.243,gold,metal)
    cyl(x,.904,-3.172,.173,.042,gold,metal)
    cyl(x,1.137,-3.172,.381,.072,gold,metal)
    for(let j=0;j<4;j++)for(let i=0;i<4-j;i++){
      oval(x+(i-(3-j)*.5)*.156,1.244+.135*j,-3.183,.084,.083,.084,0xff9522)
    }
  }
  for(let i=0;i<=51;i++){
    const x=-3.799+.149*i,y=3.339-.261*Math.sin(i*PI/17)**2
    oval(x,y,-2.273,.098,.107,.106,i%3?0xffab19:0xe42220)
  }
  panel(0,.516,-1.43,2.46,.666,plaque(k,d,'রসগোল্লা   •   সন্দেশ   •   দই','FRESH FROM OUR KITCHEN'))
  const embers=[]
  for(const s of sides)for(const x of [1.96,2.86]){
    cyl(s*x,.519,-1.453,.18,.062,gold,metal,PI/2)
    cyl(s*x,.519,-1.41,.127,.029,d.base,undefined,PI/2)
    embers.push(k.sprite(s*x,.519,-1.376,.45,.46,0xffb62d,.26))
  }
  return t=>embers.forEach((o,i)=>{o.material.opacity=.36+.18*Math.sin(t*2.76+i*1.95)})
}

function gym(k,d,scene){
  const {box,cyl,metal,glow,panel}=k
  const blue=0x409bf5
  function weight(x,y,z,r){
    const span=1.76*r
    cyl(x,y,z,r*.145,4.82*r,chrome,metal,0,PI/2)
    for(const s of sides){
      cyl(x+s*span,y,z,r,.73*r,ink,undefined,0,PI/2)
      cyl(x+s*span,y,z,r*1.011,.111*r,s>0?blue:d.strip,undefined,0,PI/2)
      cyl(x+s*span*1.23,y,z,r*.53,r*.32,chrome,metal,0,PI/2)
    }
  }
  for(const s of sides){
    box(s*2.93,1.688,-3.41,1.896,3.282,.263,ink)
    for(let i=0;i<11;i++)box(s*2.93+(i-5)*.16,1.688,-3.255,.058,3.282,.107,d.case)
    for(let j=0;j<4;j++){
      const y=.823+j*.552
      for(let i=0;i<3;i++)weight(s*2.93+(i-1)*.572,y,-2.96,.119-.012*j)
      box(s*2.93,y-.121,-2.96,1.852,.08,.381,d.trim,metal)
    }
    for(let i=0;i<2;i++){
      const x=s*(2.04+i*1.805)
      box(x,1.65,-2.98,.089,3.177,.3,ink)
      box(x,1.65,-2.817,.052,3.031,.022,i?blue:d.strip,glow)
    }
    // Boxing ring ropes, bolted posts and tension ties.
    for(const z of [-2.332,.72,3.882]){
      cyl(s*3.667,1.012,z,.102,2.02,d.case)
      cyl(s*3.667,.092,z,.176,.183,ink)
      for(let i=0;i<3;i++)cyl(s*3.667,.66+i*.492,z,.131,.128,d.trim,metal)
    }
    for(let i=0;i<3;i++)cyl(s*3.667,.66+i*.492,.78,.036,6.13,i===1?white:0xc93842,undefined,PI/2)
    for(let j=0;j<9;j++){
      const z=-1.983+j*.657
      box(s*3.96,1.794,z,.068,3.297,.608,d.wall)
      box(s*3.911,2.521,z,.041,1.591,.049,j%2?blue:d.strip,glow,0,.305)
    }
    box(s*2.707,.045,1.097,.053,.013,4.029,d.strip)
    box(s*2.73,.549,-1.431,.771,.603,.057,ink)
    weight(s*2.61,1.231,-1.88,.207)
    k.shadow(s*2.61,1.028,-1.88,1.4,.708)
    for(let i=0;i<2;i++){
      const x=s*(1.31+i*.401)
      cyl(x,1.235,-1.86,.169,.405,ink)
      cyl(x,1.244,-1.86,.171,.224,i===0?blue:d.strip)
      cyl(x,1.459,-1.86,.148,.069,ink,metal)
      box(x,1.234,-1.693,.172,.099,.016,ink)
      box(x,1.234,-1.68,.128,.035,.019,white)
    }
  }
  panel(0,.523,-1.426,2.394,.65,plaque(k,d,'DHAKA   |   1212','BOXING    •    STRENGTH    •    FITNESS'))
  for(let i=0;i<9;i++){
    const x=(i-4)*.396
    box(x,1.454,-3.419,.38,1.066,.08,d.base)
    box(x,1.45,-3.35,.354,1.004,.064,0x334359)
    box(x+.095,1.388,-3.309,.027,.182,.04,chrome,metal)
    for(let j=0;j<3;j++)box(x,1.734+j*.057,-3.316,.212,.019,.017,ink)
  }
  // The bag pivots from the mounting bolt so that chains and handles
  // follow its motion together. The contact shadow slides below the bag.
  const bag=new T.Group()
  bag.position.set(-3.187,3.477,-.648);scene.add(bag)
  const shape=k.own(new T.CylinderGeometry(1,1,1,28))
  const rubber=k.own(new T.MeshStandardMaterial({color:0x1e1920,roughness:.51}))
  const band=k.own(new T.MeshStandardMaterial({color:0xb92324}))
  const part=(x,y,r,h,m,a=0)=>{
    const o=new T.Mesh(shape,m)
    o.position.set(x,y,0);o.scale.set(r,h,r);o.rotation.z=a;bag.add(o)
  }
  part(0,-1.873,.27,1.569,rubber)
  for(const s of sides){
    part(0,-1.873+.609*s,.274,.194,band)
    part(s*.117,-.562,.019,1.171,k.metal,s*.21)
  }
  const shadow=k.feet.clone();shadow.scale.set(.83,.781,1);scene.add(shadow)
  return t=>{
    bag.rotation.x=.115*Math.sin(2.26*t)+.028*Math.sin(3.112*t)
    shadow.position.set(bag.position.x,.012,bag.position.z-2.62*Math.sin(bag.rotation.x))
  }
}

function hotel(k,d){
  const {box,cyl,oval,metal,panel,glow}=k
  // Pigeonholes for the brass-fob room keys.
  for(const s of sides){
    box(s*2.944,1.786,-3.284,1.693,2.811,.393,wood)
    box(s*2.944,1.856,-3.074,1.516,2.468,.033,0x281c1a)
    for(let i=0;i<=6;i++){
      const x=s*2.944+(i-3)*.247
      box(x,1.844,-3.014,.031,2.482,.188,d.trim,metal)
      for(let j=0;j<7&&i<6;j++){
        const y=.824+j*.344
        if((i*9+j*11)%7<3)continue
        k.ring(x+.124,y+.046,-2.986,.042,gold,metal)
        box(x+.124,y-.033,-2.983,.079,.138,.024,0x9f3b2d,undefined,0,0,.15)
        box(x+.124,y-.036,-2.957,.055,.051,.019,gold,metal)
      }
    }
    for(let j=0;j<=7;j++)box(s*2.944,.648+j*.344,-3.031,1.52,.032,.199,d.trim,metal)
    // A buttoned banquette tucked inside each fluted wall reveal.
    for(let j=0;j<25;j++)box(s*3.937,1.952,-1.635+j*.207,.093,3.306,.052,wood)
    for(let j=0;j<2;j++){
      const z=-.537+j*2.803
      box(s*3.602,.271,z,.735,.452,2.31,d.base)
      box(s*3.602,.524,z,.754,.144,2.31,d.case)
      box(s*3.853,.868,z,.258,.839,2.32,d.case)
      for(const side of sides){
        box(s*3.602,.517,z+side*1.131,.762,.592,.117,d.case)
        box(s*3.602,.811,z+side*1.131,.772,.057,.134,d.trim,metal)
      }
      for(let n=0;n<10;n++)for(let t=0;t<3;t++)oval(s*3.721,.704+t*.213,z-.998+n*.211+t%2*.104,.021,.019,.019,gold,metal)
      box(s*3.813,2.21,z,.18,1.443,2.211,d.trim,metal)
      box(s*3.705,2.21,z,.061,1.344,2.119,d.case)
      // Lit lotus relief.
      for(let n=-3;n<=3;n++)box(s*3.65,2.24+.37*Math.cos(n*.525),z+.244*n,.061,.643,.072,gold,metal,0,.545*n)
      for(let n=0;n<4;n++)box(s*3.638,1.769+.076*n,z,.038,.019,1.683-n*.145,gold,metal)
    }
    // Travel cases with leather straps and brass buckles.
    const x=s*2.491
    box(x,1.249,-1.821,.657,.452,.321,s<0?0x9e532a:0x273d4e)
    box(x,1.512,-1.821,.222,.062,.071,wood)
    for(const n of sides){
      box(x+.191*n,1.249,-1.821,.045,.469,.327,0x442821)
      box(x+.191*n,1.296,-1.648,.072,.059,.021,gold,metal)
    }
    // Cut greenery in a hammered brass vase.
    const vx=s*1.805
    oval(vx,1.226,-1.89,.126,.199,.131,gold,metal)
    cyl(vx,1.411,-1.89,.071,.105,gold,metal)
    for(let j=0;j<9;j++){
      const a=j*2.41,v=.573*Math.sin(a),w=.403*Math.cos(a)
      box(vx+.183*v,1.592,-1.89+.187*w,.013,.423,.013,0x236d47,undefined,0,w,-v)
      oval(vx+.396*v,1.763+.066*Math.sin(j*1.46),-1.89+.376*w,.082,.071,.091,j%3?0xc44231:cream)
    }
    k.shadow(x,1.029,-1.849,1.774,.732)
  }
  const cities=['LONDON','DUBAI','DHAKA','TOKYO']
  for(let i=0;i<4;i++){
    const x=(i-1.5)*.861
    clock(k,x,1.615,-3.314,[-6,-2,0,3][i]*PI/6)
    const city=k.texture(256,64,c=>{
      c.fillStyle=d.bg;c.fillRect(0,0,256,64);text(c,cities[i],128,33,46,d.fg,231)
    })
    panel(x,1.247,-3.302,.53,.131,city,0,0,true)
  }
  // Brass push bell, ink pen and open guest book.
  cyl(-.533,1.06,-1.861,.102,.056,ink)
  oval(-.533,1.103,-1.861,.087,.069,.087,gold,metal)
  cyl(-.533,1.192,-1.861,.021,.047,gold,metal)
  box(-1.032,1.062,-1.871,.68,.063,.463,wood)
  for(const s of sides)box(-1.032+s*.16,1.097,-1.871,.309,.033,.438,cream)
  for(let i=0;i<6;i++)box(-1.20,1.116,-2.016+i*.05,.238,.004,.012,0x8f755b)
  cyl(-.891,1.131,-1.896,.012,.271,ink,undefined,1.653,.43)
  const plaqueMap=plaque(k,d,'RECEPTION','অভ্যর্থনা')
  panel(0,.541,-1.448,2.315,.647,plaqueMap)
  for(const s of sides)for(let i=0;i<8;i++)box(s*(1.338+i*.253),.535,-1.451,.024,.725,.037,gold,metal)
  // Inlaid marble and a teal runner.
  box(0,.001,1.273,2.417,.004,5.693,d.case)
  for(const s of sides)for(const x of [1.071,1.116])box(s*x,.004,1.273,.018,.001,5.694,gold)
  // Ring pendant and staggered glass prisms.
  cyl(0,3.362,.194,.034,.642,gold,metal)
  cyl(0,3.086,.194,.81,.081,d.trim,metal)
  for(let i=0;i<32;i++){
    const h=.308+.19*Math.sin(i*PI/8)**2,a=i*PI/16
    cyl(.738*Math.cos(a),3.05-.5*h,.194+.738*Math.sin(a),.042,h,i%2?0xffc561:0xfff4c1,glow)
  }
  const halo=k.sprite(0,2.847,.196,2.52,1.352,0xffb767,.271)
  return t=>{halo.material.opacity=.246+.037*Math.sin(t*1.89)}
}
