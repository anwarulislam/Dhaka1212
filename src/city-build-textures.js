// A shared extension to the free-roam atlas. The campaign keeps its original
// texture. No storefront or apartment ever allocates its own texture.
import {Block} from './architecture.js'
import {makeAtlas} from './arch-atlas.js'
import {cityMaterial} from './arch-material.js'
import {random} from './city-build-plots.js'
import {paintFacades} from './city-facade-tiles.js'

const finish=new Map([['sheet',9],['shutter',9],['tank',9],['rail',9]])
export class CityBlock extends Block{
  quad(a,b,c,d,tint,tex,dim,lower){
    super.quad(a,b,c,d,tint,tex,dim,lower)
    if(finish.has(tex))this.finish.fill(finish.get(tex),this.finish.length-4)
  }
}

// Geometry uses metres in an arbitrary street bearing. Project dirt along the
// wall tangent so it won't stretch into a solid stripe on a diagonal street.
// Glass catches a moving reflection of the sky and an approximate skyline.
export function streetMaterial(scene,map){
  const mat=cityMaterial(scene,map),load=mat.onBeforeCompile
  mat.onBeforeCompile=shader=>{
    load(shader)
    shader.vertexShader=shader.vertexShader.replace('position.x+position.z','position.x*normal.z-position.z*normal.x')
    // Rooms are only faintly lit behind their curtains by day. After dark the
    // same windows warm up, homes more than offices. A blackout still wins.
    shader.fragmentShader=shader.fragmentShader
      .replace('float glow = clamp((1.0-diffuseColor.a)*2.0,0.0,1.0);',`
        float glow = clamp((1.0-diffuseColor.a)*2.0,0.0,1.0);
        float evening = smoothstep(.3,.85,blueHour);
        bool home = abs(kind-8.)<.5;
        if(home||abs(kind-3.)<.5)glow=min(1.,glow*mix(.35,1.6,evening));
      `)
      .replace('cityPower*glow*diffuseColor.rgb*(1.08+.56*blueHour);',
        'cityPower*glow*diffuseColor.rgb*(1.08+.56*blueHour)*(home?mix(vec3(1.),vec3(2.5,1.7,.9),evening):vec3(1.));')
      .replace(
      'outgoingLight+=mask*(office?.23:.088)*(.64+fresnel*2.6)*skyStrength*glaze*(.18+reflection)*visibility;',
      `
      vec2 crossing=vec2(uv.x*143.,bounce.y*36.);
      float rooms=fract(sin(dot(floor(crossing),vec2(12.81,43.28)))*5178.3);
      vec2 windows=step(vec2(.27,.28),fract(crossing));
      float reflectedWindows = windows.x*windows.y*rooms;
      float sheen = office ? .35 : .124;
      vec3 opposite=vec3(.12,.157,.19)*(.74+.5*tower+reflectedWindows);
      vec3 reflectedSky=glaze*(.27+reflection*.88);
      vec3 mirror=mix(opposite,reflectedSky,visibility);
      outgoingLight+=mask*sheen*(.74+fresnel*2.35)*skyStrength*mirror;
      `)
  }
  mat.customProgramCacheKey=()=>'metro-wall-06-'+Boolean(scene.environment)
  return mat
}

export const boards=[
  // Old Dhaka
  ['শাঁখারী শিল্পালয়','শাঁখা  •  পলা  •  চুড়ি','742430','ffda8d'],
  ['ঢাকাই জামদানি','হস্তচালিত তাঁতের শাড়ি','174e4b','ffeabc'],
  ['বাদশা বিরিয়ানি','কাচ্চি  •  তেহারি  •  বোরহানি','952a18','ffdb63'],
  ['নবাব মিষ্টান্ন','পুরান ঢাকার ছানার মিষ্টি','c16d23','ffefbc'],
  ['সোনার বাংলা','জুয়েলার্স  •  স্বর্ণ ও রৌপ্য','3b2822','fed081'],
  ['বাবুল আতর ঘর','দেশি ও বিদেশি সুগন্ধি','155043','ffe9ad'],
  ['শাহি বাখরখানি','খাঁটি ঘিয়ে তৈরি','922f20','ffe7ab'],
  ['ঢাকা মসলার আড়ত','পাইকারি ও খুচরা বিক্রেতা','e2b263','532319'],
  // Gulshan
  ['NIVAS','G U L S H A N   •   R E S I D E N C E S','222d30','e6ce99'],
  ['AARUSH','C O U T U R E    /    D H A K A','29201c','ffe5ad'],
  ['MERIDIAN','C A P I T A L   P A R T N E R S','112331','d9f5ff'],
  ['OLIVE & CO.','B A K E H O U S E    •    C A F É','2a3a33','ffebca'],
  ['ATELIER 12','A R T    +    I N T E R I O R S','dddcd2','242e2b'],
  ['LAKE HOUSE','H O T E L    •    G U L S H A N','252328','ffd381'],
  ['BENGAL ARC','P R I V A T E    B A N K I N G','0c4951','e5fbf5'],
  ['SAHIL','F I N E    J E W E L S','312327','fac889'],
  // Mirpur
  ['মিরপুর স্পোর্টস','ক্রিকেট  •  ফুটবল  •  জার্সি','106343','fff291'],
  ['পল্লবী বেনারসি','বেনারসি  •  কাতান  •  লেহেঙ্গা','772254','ffdf80'],
  ['মিরপুর মটরস','যন্ত্রাংশ ও মেরামত','194481','ffec63'],
  ['উত্তরণ কোচিং','স্কুল ও কলেজ শাখা','eef1e1','104776'],
  ['মুক্তি গার্মেন্টস','MUKTI APPARELS   •   DHAKA','135968','fffad6'],
  ['মিরপুর টেক্সটাইল','KNITWEAR  •  EXPORTS','285594','fcf1da'],
  ['ঢাকা সুইং মেশিন','সেলাই মেশিন ও যন্ত্রাংশ','b52a24','ffffdf'],
  ['ছক্কা ক্রিকেট একাডেমি','MIRPUR   •   TRAINING CENTRE','075145','ffeca6']
]

// Some devices return a 2D context even when the canvas has no backing
// pixels. Probe the far corner before doing any work or consuming the seed.
function facadeSurface(width,height){
  for(const scale of [1,.5,.25]){
    const canvas=document.createElement('canvas')
    canvas.width=width*scale;canvas.height=height*scale
    try{
      const g=canvas.getContext('2d')
      if(g){
        const x=canvas.width-1,y=canvas.height-1
        g.fillRect(x,y,1,1)
        const pixel=g.getImageData(x,y,1,1)
        if(pixel?.data?.[3]===255){
          g.clearRect(x,y,1,1)
          if(scale!==1)g.scale(scale,scale)
          return {canvas,g}
        }
      }
    }catch{
      // A rejected allocation can also throw when the surface is read.
    }
    canvas.width=canvas.height=0
  }
  throw Error('Not enough canvas memory for the Dhaka buildings')
}

export function districtAtlas(base){
  const W=4096,H=5120,surface=facadeSurface(W,H)
  const {canvas,g}=surface,rnd=random(345123)
  const pick=a=>a[Math.floor(rnd()*a.length)]
  // Paint directly into the final surface instead of also holding a 4096²
  // scratch canvas. All artwork and UVs keep their original logical units.
  if(base)g.drawImage(base.map.image,0,0,W,W)
  else{
    g.save()
    base=makeAtlas(random(27512719),surface)
    g.restore()
  }
  const {map,tiles}=base
  for(const tile of new Set(Object.values(tiles))){
    tile[1]=1-(1-tile[1])*W/H
    tile[3]=1-(1-tile[3])*W/H
  }
  paintFacades({g,tiles,finish,width:W,height:H})
  function cell(key,n,type,paint){
    const w=512,h=n<16?320:128
    const x=n%8*w,y=W+(n<16?Math.floor(n/8)*320:640+Math.floor((n-16)/8)*128)
    tiles[key]=[(x+3)/W,1-(y+h-3)/H,(x+w-3)/W,1-(y+3)/H]
    finish.set(key,type)
    g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip()
    paint(w,h);g.restore()
  }
  function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
  function fade(x,y,w,h,c1,c2,side=false){
    const l=g.createLinearGradient(x,y,side?x+w:x,side?y:y+h)
    l.addColorStop(0,c1);l.addColorStop(1,c2);rect(x,y,w,h,l)
  }
  function stroke(c,w,fn){g.beginPath();fn();g.strokeStyle=c;g.lineWidth=w;g.stroke()}
  function ellipse(x,y,w,h,c){g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fillStyle=c;g.fill()}
  function text(t,x,y,size,width,color,family='"Noto Sans Bengali", sans-serif',weight=780){
    g.font=weight+' '+size+'px '+family;g.fillStyle=color;g.textAlign='center';g.fillText(t,x,y,width)
  }
  function glow(x,y,w,h,amount){
    g.save();g.globalCompositeOperation='destination-out'
    rect(x,y,w,h,'rgba(0,0,0,'+amount+')');g.restore()
  }
  function brick(){
    rect(0,0,512,320,'#b2967d')
    for(let j=0;j<34;j++)for(let k=-1;k<=22;k++){
      const x=k*24+12*(j%2),y=j*10
      rect(x,y,23,9,pick(['#9b533d','#a15f49','#8d503c','#c67351','#9d5539','#c48a67','#b76a47']))
      rect(x,y,23,1,'#612e2555')
      rect(x,y+8,23,1,'#f7bc825f')
    }
  }
  function stains(){
    for(let k=0;k<120;k++){
      const x=rnd()*512,y=rnd()<.7?0:265+rnd()*33
      fade(x,y,1+rnd()**3*18,6+rnd()**3*245,'#21160e55','#29170900')
      for(let j=0;j<23;j++)rect(x+rnd()*15,y+rnd()*14,1+rnd()*3,1+rnd()*4,rnd()>.6?'#3e251c19':'#fbe7c11f')
    }
    fade(0,0,512,75,'#190f0d99','#281c1400')
    fade(0,284,512,36,'#37241f00','#321b134d')
  }
  for(let i=0;i<3;i++)cell('heritage'+i,i,8,()=>{
    if(i===1)brick()
    else{
      rect(0,0,512,320,i===0?'#eadcc3':'#ddd4bd')
      for(let j=0;j<23;j++){
        const x=rnd()*505,y=rnd()*297
        for(let k=0;k<16;k++)rect(x+rnd()*21,y+rnd()*31,5+rnd()*14,1+rnd()*5,'#714e2a1e')
      }
    }
    for(const x of [130,382]){
      for(const [r,col] of [[103,'#4e301fa1'],[100,'#e2c28d'],[94,'#ac7657'],[90,'#f0d3a1'],[84,'#2e231c']]){
        g.beginPath();g.arc(x,119,r,Math.PI,2*Math.PI);g.lineTo(x+r,286);g.lineTo(x-r,286);g.fillStyle=col;g.fill()
      }
      for(let k=1;k<9;k++){
        const t=Math.PI*k/9
        stroke('#967250',3,()=>{g.moveTo(x,119);g.lineTo(x+83*Math.cos(t),119-83*Math.sin(t))})
      }
      rect(x-88,112,176,9,'#d1b48d')
      for(const s of [-1,1]){
        const u=x-39+s*40
        rect(u,126,78,152,'#161e1c')
        if(i===2&&s===1){
          fade(u+3,128,71,148,'#734526','#fbc884')
          for(let j=0;j<6;j++)fade(u+3+11*j,128,10,148,'#6c2f266e','#fef0c56e',true)
          glow(u+3,129,71,146,.36)
          continue
        }
        rect(u+3,127,72,150,i===1?'#65513c':'#486b5a')
        for(let j=0;j<14;j++){
          const y=132+j*10
          fade(u+10,y,59,9,i===1?'#958172':'#729385','#121a15')
        }
      }
      rect(x-103,280,206,8,'#d9bf99');rect(x-109,288,218,4,'#a0866a')
      fade(x-106,292,212,26,'#221307ab','#37211200')
    }
    stains()
  })
  cell('castIron',3,2,()=>{
    for(let k=0;k<10;k++){
      const x=1+51*k
      rect(x,0,6,320,'#4c4637');rect(x,0,2,320,'#b6a588')
      for(const s of [-1,1]){
        stroke('#463a2c',6,()=>g.ellipse(x+28,154+68*s,21,52,0,0,Math.PI*2))
        stroke('#aea18b',2,()=>g.ellipse(x+27,154+68*s,21,52,0,0,Math.PI*2))
      }
      ellipse(x+28,154,14,27,'#655842');ellipse(x+28,149,8,19,'#c3a886')
    }
    for(const y of [0,30,148,277,300])fade(0,y,512,13,'#b69d72','#413020')
  })
  for(let j=0;j<3;j++)cell('garment'+j,4+j,8,()=>{
    if(j===0)brick();else rect(0,0,512,320,j===1?'#cad4cd':'#f2e8d0')
    const count=j===1?2:1,p=480/count
    for(let t=0;t<count;t++){
      const x=16+t*p
      rect(x,38,p-3,215,'#2d2923')
      for(let c=0;c<8/count;c++){
        const left=x+4+c*59
        fade(left,43,54,197,j===2&&c===5?'#a16f49':'#1d373e',pick(['#6b898e','#a2b0aa','#919d99','#446169']))
        if(c%3===1){
          for(let u=0;u<8;u++)fade(left+7*u,102,7,138,'#ded3b388','#22171d88',true)
        }else if(c%3===0){rect(left+5,76,44,3,'#fff9db');glow(left+5,75,44,5,.54)}
        rect(left,43,1,195,'#b2c7ba')
      }
      for(let u=0;u<5;u++)rect(x,48+u*39,p-4,u===1?6:2,'#313931')
      rect(x-5,251,p+7,9,'#d4cdb3')
      fade(x-5,260,p+7,18,'#261d14aa','#21191400')
    }
    stains()
  })
  cell('sportswear',7,7,()=>{
    for(let j=0;j<5;j++){
      const x=j*102,main=pick(['#145243','#0c7259','#ad2926','#dbac36','#2c446c'])
      stroke('#49382f',2,()=>{g.moveTo(x+34,48);g.lineTo(x+51,17);g.lineTo(x+69,48)})
      g.beginPath()
      for(const [u,v] of [[4,56],[37,33],[64,33],[98,56],[101,124],[85,133],[80,112],[81,291],[21,291],[22,112],[16,133],[1,124]])
        g.lineTo(x+u,v)
      g.fillStyle=main;g.fill()
      rect(x+22,228,58,26,j%2?'#ece0c2':'#8c2020');rect(x+21,283,60,5,'#dbc994')
      text(['12','21','93','7','17'][j],x+51,183,77,54,'#ece2c2','"Barlow Condensed", sans-serif')
      text('DHAKA',x+51,94,26,54,'#eeeade','sans-serif')
      fade(x+19,42,64,237,'#ffffff44','#05060691',true)
      for(let n=0;n<8;n++)fade(x+23+7*n,134,7,153,'#05121333','#e8f4ec22',true)
    }
  })
  for(let j=0;j<4;j++)cell('glazing'+j,8+j,3,()=>{
    rect(0,0,512,320,'#202a2f')
    for(let k=0;k<4;k++){
      const x=4+127*k,blue=['#457081','#6f928f','#608298','#688285'][j]
      fade(x,4,123,311,blue,'#243841')
      fade(x,4,123,311,'#121e23'+pick(['19','46','3f','62']),'#12223208',true)
      if(rnd()>.55){
        for(let n=0;n<6;n++)fade(x+n*20,63,20,228,'#ddd2a955','#13212444',true)
      }else{
        if(rnd()<.55){
          rect(x+10,45,99,4,'#f8ddb8');glow(x+10,45,99,4,.41)
          fade(x,51,123,46,'#fec89128','#ffce7500')
        }
        for(let n=0;n<9;n++)rect(x+13*n,214+rnd()*33,13,rnd()*50,'#0c141a42')
        if(k===1)for(let n=0;n<12;n++)rect(x,59+9*n,122,3,'#a3b1ac40')
      }
      rect(x,4,2,311,'#c7dbe1a6')
      rect(x+121,4,1,311,'#132124d7')
    }
    rect(0,278,512,3,'#5f767e');rect(0,281,512,6,'#233139')
    fade(0,287,512,34,'#33414a','#233039')
    fade(0,0,512,46,'#06182166','#1d253900')
  })
  cell('glassRail',12,3,()=>{
    for(let n=0;n<4;n++){
      const x=n*128
      fade(x,0,127,320,'#5f949a','#2d4d59')
      rect(x,0,2,320,'#b6c6c8')
      rect(x+121,0,7,320,'#4e5d5f')
      for(let j=0;j<58;j++)rect(x+12+j,270-rnd()*118,1+rnd()*14,75,'#202c321b')
    }
    rect(0,0,512,12,'#a7babd')
    fade(0,293,512,27,'#324755','#61767a')
  })
  cell('battens',13,0,()=>{
    for(let n=0;n<32;n++){
      const x=16*n
      fade(x,0,16,320,'#3a2622','#1a1a1a',true)
      fade(x+4,0,9,320,pick(['#d69b6d','#aa7657','#b1845a']),'#674233',true)
      rect(x+4,0,2,320,'#e0ab79')
      for(let m=0;m<33;m++)rect(x+4+8*rnd(),rnd()*319,1,rnd()*41,'#44271d34')
    }
  })
  cell('cricketClub',14,6,()=>{
    fade(0,0,512,320,'#11654f','#0a2f33')
    ellipse(389,136,121,121,'#c42b27')
    g.save();g.translate(354,126);g.rotate(.58)
    for(let j=0;j<2;j++){
      g.rotate(-1.22*j)
      rect(-11,-138,22,95,'#462f26')
      for(let y=-133;y<-53;y+=7)rect(-11,y,22,2,'#c86228')
      fade(-23,-45,46,180,'#fff4cd','#dca966',true)
      rect(-22,-24,44,30,'#183840')
    }
    g.restore()
    text('মিরপুর',139,108,86,244,'#f6e6a3')
    text('ক্রিকেট',134,192,86,232,'#fff7d7')
    text('M I R P U R   C R I C K E T   C L U B',255,292,28,474,'#fff1c4','sans-serif')
    fade(0,0,512,29,'#0000005e','#00000000')
  })
  cell('clinic',15,6,()=>{
    rect(0,0,512,320,'#123f5f')
    rect(4,9,504,105,'#d9e2cb')
    text('ভর্তি চলছে',256,89,82,452,'#b0241a')
    text('উত্তরণ কোচিং',256,204,80,461,'#ffe76c')
    text('মিরপুর শাখা   •   দ্বিতীয় তলা',256,275,45,467,'#e8fff4')
    stains()
  })
  boards.forEach(([upper,lower,bg,ink],n)=>cell('front'+n,16+n,6,(w,h)=>{
    rect(0,0,w,h,'#'+bg)
    const color='#'+ink
    if(n>=8&&n<16){
      fade(0,0,w,h,'#0000005d','#19141400')
      rect(91,91,330,1,color)
      text(upper,256,73,56,454,color,n%2?'Georgia, serif':'"DM Sans",sans-serif',n%2?500:700)
      text(lower,256,112,16,429,color,'sans-serif',500)
      if(n!==12)glow(9,17,494,98,.26)
    }else{
      for(const y of [6,119])rect(7,y,498,2,color)
      text(upper,258,77,65,464,'#2d110980')
      text(upper,256,74,65,464,color)
      text(lower,256,111,28,458,color,'sans-serif',700)
      fade(0,0,w,33,'#0c171e80','#11161900')
      for(let j=0;j<60;j++)fade(rnd()*512,0,1+rnd()*4,rnd()**2*89,'#241c1333','#2a120e00')
      for(const x of [13,499])for(const y of [15,111])ellipse(x,y,3,3,'#6b746d')
    }
  }))
  map.image=canvas;map.needsUpdate=true
  return base
}
