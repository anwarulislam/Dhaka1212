import { paintTrim } from './arch-trim.js'
import * as THREE from 'three'

// The atlas is painted once, after Bengali fonts load. The alpha channel stores
// cutouts (0), self-lit areas (0.4–0.8) and ordinary surfaces (1).
export const businesses = [
  ['মদিনা বিরিয়ানি', 'পুরান ঢাকার স্বাদ', '8a211e', 'ffd27e'],
  ['শাপলা ফার্মেসি', 'দিন রাত ২৪ ঘণ্টা খোলা', '08645d', 'f3fff5'],
  ['বিসমিল্লাহ স্টোর', 'পাইকারি ও খুচরা বিক্রেতা', '173b76', 'ffd850'],
  ['রানা ইলেকট্রনিক্স', 'ইলেকট্রিক ও ইলেকট্রনিক সামগ্রী', 'b52d24', 'fff8d9'],
  ['প্রিয় ফ্যাশন', 'শাড়ি  •  থ্রি পিস  •  পাঞ্জাবি', '672b5e', 'ffe2d7'],
  ['নিউ ঢাকা মোটরস', 'অটো পার্টস ও সার্ভিসিং', '193343', 'ffc252'],
  ['আফসানা জুয়েলার্স', 'আধুনিক ডিজাইনের স্বর্ণালংকার', '622431', 'ffcf79'],
  ['জনতা ট্রেডার্স', 'আমদানিকারক ও সরবরাহকারী', 'eeb237', '143657'],
  ['আজাদ বেকারি', 'কেক বিস্কুট ও মিষ্টান্ন', '155438', 'fcdea0'],
  ['তাজমহল হোটেল', 'থাই চাইনিজ ও বাংলা খাবার', 'a82c27', 'ffdd7f'],
  ['স্বপ্নীল টেলিকম', 'মোবাইল সার্ভিসিং  |  রিচার্জ', '02689b', 'fffbf1'],
  ['ঢাকা প্রিন্টার্স', 'ছাপা বাঁধাই ও সরবরাহ', 'ebdfcd', '82242b'],
  ['মেঘনা কসমেটিক্স', 'দেশি ও বিদেশি প্রসাধনী', '9a2858', 'ffefe7'],
  ['সোনালী বস্ত্রালয়', 'জামদানি  •  টাঙ্গাইল  •  বেনারসি', 'af441e', 'ffeca7'],
  ['সিটি অপটিক্স', 'চোখ পরীক্ষা করা হয়', '023665', 'fffcf7'],
  ['হাসান হার্ডওয়্যার', 'রং ও স্যানিটারি সামগ্রী', 'f2d693', '29435a'],
  ['ভাই ভাই সাইকেল', 'মেরামত ও যন্ত্রাংশ বিক্রয়', '215c59', 'fff3cb'],
  ['মিষ্টিমুখ', 'দই  •  রসগোল্লা  •  সন্দেশ', '943329', 'fff4db'],
  ['খান বাণিজ্যালয়', 'চাল ডাল ও মসলার আড়ত', '34484b', 'ffc870'],
  ['নবাব টেইলার্স', 'সুট প্যান্ট পাঞ্জাবি', '142846', 'faebbd'],
  ['সন্ধানী ডেন্টাল', 'দাঁত ও মুখের চিকিৎসা', 'd3e3da', '095982'],
  ['কাবাব ঘর', 'তান্দুরি  |  শিক কাবাব  |  নান', '66251f', 'ffbc4b'],
  ['রহিম অটো সার্ভিস', 'মোটরসাইকেল মেরামত', 'e9b130', '622e26'],
  ['মমতাজ ডেকোরেটর', 'বিয়ে  •  উৎসব  •  অনুষ্ঠান', '065943', 'fbda84'],
  ['রূপালী স্টুডিও', 'জরুরি ছবি তোলা হয়', '652345', 'fcf5ed'],
  ['সুরমা লাইব্রেরি', 'বই খাতা ও শিক্ষা উপকরণ', '674c3a', 'ffe3bd'],
  ['বেঙ্গল চামড়া', 'জুতা বেল্ট ও ব্যাগ', '422820', 'dbc396'],
  ['পদ্মা পরিবহন', 'ঢাকা  •  খুলনা  •  যশোর', '17598c', 'eff3eb'],
  ['নীল আকাশ', 'আবাসিক হোটেল', '234781', 'ecd9a8'],
  ['মুক্তা ফল ভাণ্ডার', 'দেশি ও বিদেশি ফল', '326b46', 'ffda62'],
  ['দেশ কম্পিউটার', 'বিক্রয় ও সার্ভিসিং', '244267', 'fbf4df'],
  ['সাগর মেডিকেল', 'ডায়াগনস্টিক সেন্টার', '237c79', 'faf2e4'],
  ['সাথী সেলুন', 'হেয়ার কাটিং ও শেভিং', '462731', 'ffb963'],
  ['প্রগতি এন্টারপ্রাইজ', 'সকল প্রকার নির্মাণ সামগ্রী', 'eaede2', 'b72220'],
  ['নতুন বাজার', 'সুপার শপ  |  সুলভ মূল্য', '9d242c', 'fff7e5'],
  ['জামান ওয়াচ', 'ঘড়ি বিক্রয় ও মেরামত', '303637', 'eac577'],
  ['মোবাইল জগৎ', 'সিম  |  কার্ড  |  রিচার্জ', '076885', 'f5eae0'],
  ['দারুচিনি', 'রেস্তোরাঁ ও কফি হাউস', '62504a', 'ffdead'],
  ['দেশী পণ্য', 'ক্ষুদ্র ও কুটির শিল্প', '64303d', 'fff3c4'],
  ['বায়তুল আমান জামে মসজিদ', 'ঢাকা  •  স্থাপিত ১৯৪৮', '075046', 'ffdb91']
]

export function makeAtlas(rnd, target) {
  const size = 4096
  const canvas = target?.canvas ?? document.createElement('canvas')
  if(!target)canvas.width = canvas.height = size
  const g = target?.g ?? canvas.getContext('2d')
  const tiles = Object.create(null)
  const pick = list => list[Math.floor(rnd() * list.length)]
  const rect = (x,y,w,h,c) => { g.fillStyle = c; g.fillRect(x,y,w,h) }
  function circ(x,y,r,c) {
    g.fillStyle=c; g.beginPath(); g.arc(x,y,r,0,Math.PI*2); g.fill()
  }
  function grad(x,y,w,h,c1,c2,horiz=false) {
    const f=g.createLinearGradient(x,y,horiz?x+w:x,horiz?y:y+h)
    f.addColorStop(0,c1); f.addColorStop(1,c2)
    rect(x,y,w,h,f)
  }
  function label(str,x,y,h,max,color,weight=800) {
    g.fillStyle=color
    g.font=weight+' '+h+'px "Noto Sans Bengali",sans-serif'
    g.textAlign='center'
    g.fillText(str,x,y,max)
  }
  function lit(x,y,w,h,light=.5) {
    g.globalCompositeOperation='destination-out'
    rect(x,y,w,h,'rgba(0,0,0,'+light+')')
    g.globalCompositeOperation='source-over'
  }
  function tile(name,x,y,w,h,fn) {
    // A half-texel inset, plus a few pixels to protect the mip chain.
    tiles[name]=[(x+3)/size,1-(y+h-3)/size,(x+w-3)/size,1-(y+3)/size]
    g.save(); g.translate(x,y); g.beginPath(); g.rect(0,0,w,h); g.clip()
    fn(w,h)
    g.restore()
  }
  // Multiscale grain and water damage. Reuse the randomized plaster across tiles.
  const noiseCanvas=document.createElement('canvas')
  noiseCanvas.width=noiseCanvas.height=512
  const ng=noiseCanvas.getContext('2d')
  const id=ng.createImageData(512,512)
  for(let i=0;i<id.data.length;i+=4) {
    const v=rnd()
    id.data[i]=id.data[i+1]=id.data[i+2]=v*255
    id.data[i+3]=64+rnd()*150
  }
  ng.putImageData(id,0,0)
  function dirt(w,h,strength=.6) {
    g.save()
    g.globalCompositeOperation='overlay'
    for (const k of [512,128,32,8]) {
      g.globalAlpha=strength*(k===512?.66:.27)
      g.drawImage(noiseCanvas,Math.floor(rnd()*(512-k)),Math.floor(rnd()*(512-k)),k,k,0,0,w,h)
    }
    g.restore()
  }
  function stains(w,h,n,top=0) {
    for(let j=0;j<n;j++) {
      const x=rnd()*w,y=top+rnd()*10-10
      const len=h*(.02+rnd()**3*.77)
      grad(x,y,1+rnd()**4*30,len,'#33291e3b','#43332300')
    }
  }
  let dustSeed=421121
  const dust=()=>((dustSeed=Math.imul(1664525,dustSeed)+1013904223>>>0)/4294967296)
  function age(w,h) {
    for(let i=0;i<26;i++){
      const x=dust()*w,y=dust()>.35?h*dust()**4:h-h*dust()**5
      const size=2+dust()**3*48
      for(let j=0;j<35;j++) {
        const dx=(dust()-.5)*size,dy=(dust()-.5)*size*1.52
        if(Math.abs(dx*dy)>size*size*.11)continue
        rect(x+dx,y+dy,1+dust()*7,1+dust()*5,dust()<.66?'#533f2721':'#eff4d129')
      }
      grad(x,y,1+dust()*4,dust()**2*83,'#4e3a3249','#291f1200')
    }
    for(let j=0;j<3;j++){
      let x=dust()*w,y=dust()<.55?0:h
      g.beginPath();g.moveTo(x,y)
      const dir=y===0?1:-1
      for(let k=0;k<9;k++) {
        x+=(dust()-.52)*15;y+=dir*dust()*12;g.lineTo(x,y)
      }
      g.lineWidth=1;g.strokeStyle='#3b221b6b';g.stroke()
    }
  }
  function plaster(w,h) {
    rect(0,0,w,h,'#eee6d5')
    grad(0,0,w,78,'#15131468','#1d1b1a00')
    grad(0,h-65,w,65,'#20231c00','#30292134')
    stains(w,h,110)
    for(let j=0;j<125;j++){
      const x=rnd()*w,y=rnd()<.5?rnd()**4*60:h-rnd()**4*60
      rect(x,y,2+rnd()*7,1+rnd()*4,'#7c776325')
    }
    dirt(w,h,.95);age(w,h)
  }
  function windowPanel(x,y,w,h,grill,litRoom) {
    // Deep jamb, sill, anodized frame and split sliding panes.
    rect(x-6,y-6,w+12,h+13,'#211d1a45')
    rect(x-3,y-4,w+6,h+7,'#292727')
    const col=litRoom?pick(['#ffd888','#ffc890','#ffe1bc']):pick(['#46565d','#324242','#536267','#252d33','#606c74'])
    grad(x+3,y+2,w-6,h-5,litRoom?'#7c6345':'#101416',col)
    if(rnd()<.7) {
      // Curtains and reflected silhouettes.
      const side=rnd()<.5?x+5:x+w*.56
      for(let a=0;a<w*.38;a+=6) grad(side+a,y+4,6,h-9,'#f8e4b534','#fceed300',true)
    }
    for(let a=0;a<12;a++) {
      const dx=rnd()*(w-18), dy=rnd()*h*.38
      rect(x+dx,y+h-6-dy,8,dy,'#0c171922')
    }
    if(litRoom) lit(x+5,y+3,w-10,h-6,.47)
    rect(x+w*.5-3,y,6,h,'#252523'); rect(x+w*.5,y,2,h,'#a49c8b')
    rect(x,y+h*.23,w,5,'#333435'); rect(x,y+h*.23,w,1,'#b4a59c')
    if(grill) {
      for(let a=7;a<w-4;a+=13) rect(x+a,y,2.5,h,'#0b0b0ce3')
      for(let a=h*.4;a<h;a+=h*.25) rect(x,y+a,w,2.5,'#141716')
    }
    rect(x-6,y+h,w+14,7,'#dcd3bf')
    grad(x-5,y+h+7,w+12,10,'#251c18ab','#20181200')
    for(let a=0;a<20;a++) grad(x+rnd()*w,y+h+8,1+rnd()*4,rnd()*50,'#44322257','#43332300')
  }
  function facade(i,w,h) {
    if(i>=26) {
      const col=['#617378','#688b94','#80a4b0','#8e9b9b','#737069','#367e8c'][i-26]
      rect(0,0,w,h,'#192129')
      for(let k=0;k<4;k++) {
        grad(5+127*k,7,124,h-17,col,'#1b303c')
        grad(5+127*k,7,124,h-17,'#151e23'+pick(['00','22','44']),'#15232900',true)
        rect(6+127*k,7,2,h-17,'#abbbc77a')
        rect(5+127*k,266,124,4,'#202830')
        rect(5+127*k,271,124,2,'#9ab1b66a')
        if(rnd()<.2) {
          rect(24+127*k,35,82,4,'#fbe8c5')
          lit(24+127*k,35,82,4,.52)
        }
      }
      return
    }
    plaster(w,h)
    const panel=i%5
    if(panel===0 || panel===4) windowPanel(95,74,322,218,panel===0,rnd()<.2)
    else for(let j=0;j<2;j++) windowPanel(30+j*245,70+rnd()*5,197,panel===1?271:207,panel!==3,rnd()<.15)
    if(i%3===1) {
      grad(0,33,w,44,'#18131066','#18131000')
      rect(0,29,w,4,'#c2baa8')
    }
    if(i%4===0) {
      for(let j=0;j<4;j++) rect(10+j*12,28,5,23,'#433f39')
    }
    if(i%2) {
      const x=rnd()<.5?9:494
      grad(x,0,12,h,'#d4cbbb','#383735',true)
      for(let j=35;j<h;j+=133)rect(x,j,14,4,'#554a3b')
    }
  }
  for(let i=0;i<32;i++) tile('facade'+i,i%8*512,Math.floor(i/8)*384,512,384,(w,h)=>facade(i,w,h))

  const goods=['#b33a24','#8c2429','#aa6521','#a98924','#c9ad70','#d1cbd4','#357048','#16628c','#be8131','#ced4b2','#743b35']
  function shutter(x,w,h) {
    rect(x,0,w,h,pick(['#496768','#526370','#9d7464','#8c9392','#7e7c6c','#ad6055']))
    for(let j=0;j<h;j+=8) {
      rect(x,j,w,2,'#0c131480'); rect(x,j+2,w,1,'#ffffff4a')
    }
    stains(w,h,33)
    grad(x,h*.63,w,h*.37,'#311d0d00','#2f1a0d66')
    rect(x,h-12,w,11,'#302c2a')
    rect(x+w*.5-8,h-26,16,23,'#29251f')
    rect(x+w*.5-5,h-14,10,11,'#9f8b61')
    grad(x,0,w*.19,h,'#00000077','#00000000',true)
    grad(x+w*.81,0,w*.19,h,'#00000000','#00000077',true)
  }
  function specialize(i,w,h) {
    if([0,2,10,14].includes(i))return
    const metal='#99938d'
    function ellipse(x,y,rx,ry,c) {
      g.beginPath();g.ellipse(x,y,rx,ry,0,0,2*Math.PI);g.fillStyle=c;g.fill()
    }
    function glass(x,y,ww,hh) {
      grad(x,y,ww,hh,'#d6f0ed30','#22314246',true)
      rect(x,y,ww,5,'#313a3c');rect(x,y+hh-4,ww,4,'#171f1e')
      for(let j=0;j<=4;j++) {
        const u=x+ww*j/4
        rect(u-3,y,6,hh,'#1e2225');rect(u+1,y,2,hh,'#cabfa8')
        rect(u+5,y,5,hh,'#fcfffa18')
      }
    }
    if(i===5||i===15) {
      // Old folding timber shutters, flaking paint and padlocks.
      for(let x=0;x<800;x+=43) {
        const shade=pick(i===5?['#705138','#574535','#694d35']:['#456355','#436260','#415a56'])
        rect(x,0,40,h,shade);rect(x+39,0,3,h,'#211913')
        rect(x+1,0,2,h,'#bca778')
        for(let j=0;j<240;j++)rect(x+2+rnd()*35,rnd()*h,1,2+rnd()*32,rnd()<.6?'#0e06072d':'#f2c5921e')
      }
      for(const y of [45,209,258]) {
        rect(0,y,w,14,'#2e2a25');rect(0,y,w,2,'#827e72')
        for(let x=38;x<800;x+=43)circ(x,y+7,3,'#0e0f10')
      }
      rect(344,153,112,24,'#201f1a');rect(392,157,23,32,'#a38d65')
      rect(97,77,120,84,'#d9ceb1');label('ভাড়া হবে',157,112,30,110,'#742c22')
      label('যোগাযোগ করুন',157,143,20,108,'#1e1e1d')
      age(w,h)
      return
    }
    rect(0,0,w,h,'#211b19')
    grad(12,0,776,272,pick(['#79624d','#785637','#666b5d','#919a96']),'#171411')
    if(i===1||i===11||i===12) {
      // Daylit medical cabinets, tightly packed book bindings and cosmetics.
      for(let j=0;j<5;j++) {
        const y=57+j*42
        for(let x=33;x<760;){
          const bw=i===11?6+rnd()*8:8+rnd()*20,bh=19+rnd()*17
          const c=pick(goods)
          rect(x,y-bh,bw,bh,i===1?'#e2dbba':c);rect(x,y-bh+5,bw,5,i===1?c:'#dcc18e')
          rect(x+2,y-7,bw-4,3,'#1118178b')
          if(i===12)rect(x+3,y-bh-6,bw-6,7,'#2a221f')
          x+=bw+1
        }
        rect(0,y,w,6,i===1?'#d9d1c2':'#633627');rect(0,y+5,w,2,'#251b1a')
      }
      for(let x=31;x<768;x+=132)rect(x,20,7,224,'#aba392')
      rect(0,193,w,117,i===1?'#285b52':'#533b2c')
      rect(0,186,w,11,'#c3a678')
      if(i===1) {
        rect(137,232,58,14,'#edead4');rect(159,211,14,57,'#edead4')
        label('ফার্মেসি',399,259,58,276,'#f4edd6')
        rect(612,232,58,14,'#edead4');rect(634,211,14,57,'#edead4')
      }
      glass(25,4,748,297)
    } else if(i===3) {
      for(let j=0;j<2;j++)for(let k=0;k<4;k++) {
        const x=34+k*184,y=26+j*114
        rect(x,y,174,102,'#101114');rect(x+68,y+100,36,12,'#23232a')
        grad(x+7,y+6,160,88,pick(['#498992','#22395a','#ae755a','#613748']),'#171e28')
        circ(x+115,y+35,15,'#ecc676')
        for(let l=0;l<16;l++)rect(x+7+l*10,y+78-Math.floor(Math.sin(l*.5)*9),10,16+Math.floor(Math.sin(l*.5)*9),'#123037')
        label('VISION',x+87,y+100,8,40,'#ced1c6')
        lit(x+7,y+6,160,88,.35)
      }
      rect(0,257,w,45,'#5a4337')
      glass(18,8,764,295)
    } else if([4,13,19].includes(i)) {
      const cloth=['#ebbb63','#963428','#97805e','#2c6951','#4d405a','#b22d52','#b38148','#5a8087','#c8bba7','#f2d89d','#415571']
      for(let x=20;x<w;x+=98) {
        for(let j=0;j<17;j++) {
          const y=27+j*14
          rect(x+rnd()*5,y,86,13,pick(cloth));rect(x+4,y+1,82,3,'#f9e4bb66')
          rect(x+61,y,2,12,'#f9db90')
        }
      }
      rect(4,20,w-8,5,'#282220')
      for(let j=0;j<6;j++) {
        if(j===3||(j>3&&i===19)) continue
        const x=28+j*126,y=25+rnd()*27
        const c=pick(cloth)
        rect(x+53,19,3,y-19,metal)
        g.beginPath();g.moveTo(x+28,y);g.lineTo(x+79,y);g.lineTo(x+107,y+18);g.lineTo(x+103,y+80)
        g.lineTo(x+82,y+61);g.lineTo(x+98,y+196);g.lineTo(x+8,y+196);g.lineTo(x+22,y+61)
        g.lineTo(x+5,y+76);g.lineTo(x,y+19);g.closePath();g.fillStyle=c;g.fill()
        ellipse(x+54,y+1,19,11,'#462a22')
        for(let k=0;k<8;k++)grad(x+18+k*9,y+19,9,166,'#fcf4c733','#1d151647',true)
        for(let k=0;k<3;k++)rect(x+10,y+179+k*5,86,2,'#f4cd81')
        rect(x+52,y+8,4,44,'#e9c07b')
        if(i===4)for(let k=0;k<51;k++)circ(x+23+rnd()*57,y+58+rnd()*107,2,'#efcf9c')
      }
      grad(0,253,w,39,'#7d4c38','#38291f')
      if(i===4)glass(16,10,761,287)
    } else if(i===6) {
      rect(0,0,w,h,'#562526')
      for(let j=0;j<2;j++)for(let k=0;k<7;k++) {
        const x=92+k*102,y=43+j*102
        ellipse(x,y+60,41,28,'#e6c7a2');rect(x-25,y,50,74,'#e1c1a0')
        ellipse(x,y,25,8,'#c1a886')
        for(let l=0;l<35;l++) {
          const a=Math.PI*l/34
          circ(x+28*Math.cos(a),y+21+Math.sin(a)*37,3,'#ab742f')
          circ(x+28*Math.cos(a),y+20+Math.sin(a)*37,2,'#ffdc70')
        }
        circ(x,y+61,7,'#bf8041');circ(x,y+60,4,'#ffe271')
      }
      rect(0,207,w,90,'#65402d');rect(0,204,w,7,'#dba85a')
      glass(23,10,748,288)
    } else if(i===7||i===16) {
      // Stacked tyres, spare rims, workshop tool drawers.
      rect(21,42,767,68,'#943320')
      for(let j=0;j<18;j++)rect(40+j*44,52,11,50,metal)
      for(let k=0;k<6;k++) {
        const x=60+k*122
        for(let j=0;j<3;j++){
          const y=169+j*34
          rect(x-42,y,102,34,'#191c1d')
          ellipse(x+9,y,51,12,'#3b3c39');ellipse(x+9,y,34,7,'#151516')
          rect(x-42,y+15,102,4,'#343736')
        }
        const y=127+rnd()*15
        circ(x+9,y,49,'#171819');circ(x+9,y,36,'#aba898');circ(x+9,y,30,'#343537')
        for(let j=0;j<7;j++) {
          g.save();g.translate(x+9,y);g.rotate(j*Math.PI*2/7);rect(-3,-32,6,32,'#b0aea1');g.restore()
        }
        circ(x+9,y,8,'#bebaab')
      }
      shutter(0,191,h)
      if(i===7)shutter(658,139,h)
    } else if(i===8||i===9) {
      // Copper rice pots and a lit wall menu.
      for(let k=0;k<4;k++){
        const x=110+k*182
        rect(x-77,40,151,73,'#873827')
        rect(x-68,51,134,4,'#ffd574')
        for(let j=0;j<4;j++)rect(x-66,63+j*11,118+rnd()*14,3,'#f5ddba')
        grad(x-69,140,138,61,'#f2c791','#77503b',true)
        ellipse(x,197,69,13,'#9a6d4e')
        ellipse(x,138,77,14,'#e7bc80');ellipse(x,135,73,10,'#785b40')
        ellipse(x,129,62,13,'#ebca90')
        ellipse(x,118,9,6,'#453528')
      }
      rect(0,210,w,83,'#683826');rect(0,207,w,8,'#b89c70')
      for(let k=0;k<5;k++)rect(k*159,221,7,76,'#98705a')
      if(i===8)glass(19,22,760,271)
    } else {
      const fruit=['#b8381e','#bbaa19','#799737','#b74917','#c98d1b','#6b8c28','#932e1f','#b59958']
      for(let j=0;j<3;j++)for(let k=0;k<6;k++) {
        const x=27+k*124,y=111+j*66,c=pick(fruit)
        rect(x,y,119,53,'#714630')
        for(let l=0;l<46;l++) {
          const dx=x+9+rnd()*98,dy=y-46+rnd()*49
          circ(dx,dy,10,'#2b250f');circ(dx,dy-2,9,c);circ(dx-2,dy-5,3,'#fbeb9166')
        }
        rect(x,y,119,7,'#b77b44');rect(x,y+14,119,7,'#b77b44')
        rect(x+39,y+3,38,23,'#cbbb8c')
      }
      if(i===17)glass(19,9,762,283)
    }
    for(let j=0;j<3;j++) {
      const x=80+j*244
      rect(x,17,151,7,'#fff9d3');lit(x,17,151,7,.57)
    }
    grad(0,0,w,66,'#0d0c0a80','#19130c00')
    grad(0,0,89,h,'#0d0c0aa6','#19130c00',true)
    grad(w-89,0,89,h,'#19130c00','#0d0c0aa6',true)
  }
  function shop(i,w,h) {
    rect(0,0,w,h,'#352620')
    if(i%5===0) {
      shutter(4,392,h); shutter(404,392,h)
      label(pick(['দোকান ভাড়া','বন্ধ','গ্যারেজ','প্রবেশ নিষেধ']),w*.5,180,70,w*.7,'#211f1c93')
    } else {
      // Recessed rows of shelves, partially hidden behind the shop counter.
      const warm=i%3===0
      const r=rnd()
      rect(0,0,w,h,warm?'#61381e':'#333731')
      for(let j=0;j<5;j++) {
        const base=75+j*46
        for(let x=14;x<786;) {
          const width=6+Math.floor(rnd()*21), height=15+rnd()*26
          if(rnd()<.8) {
            rect(x,base-height,width,height,pick(goods))
            rect(x+2,base-height+6,width-4,6,'#f7e0b377')
            rect(x,base-height+1,width,2,'#100a0960')
            rect(x+1,base-height,2,height,'#f7e3e32d')
          }
          x+=width+1
        }
        rect(0,base,w,6,'#1a130f')
        rect(0,base,w,2,'#856346')
      }
      for(let x=30;x<w;x+=146) rect(x,22,5,h-25,'#231e13')
      grad(0,20,w,174,'#0c0a0d2f','#0d0c0cc0')
      grad(0,h-101,w,101,'#110e0abb','#100e0d')
      for(let j=0;j<3;j++) {
        const x=67+j*245
        const halo=g.createRadialGradient(x+67,42,2,x+67,42,120)
        halo.addColorStop(0,warm?'#ffc353bb':'#ffffff77')
        halo.addColorStop(1,'#fffad400')
        rect(x-58,-75,245,243,halo)
        rect(x,37,135,7,'#fff6cd')
        lit(x-35,24,205,116,.37)
      }
      if(r<.44) {
        // Dangling strips of small snack packets.
        for(let x=20;x<780;x+=22) {
          if(rnd()>.64) continue
          const m=2+Math.floor(rnd()*5)
          for(let j=0;j<m;j++) {
            const y=10+j*22
            rect(x,y,18,28,pick(goods))
            rect(x+1,y+2,15,2,'#12080888')
            circ(x+8,y+14,6,'#f1dc83')
            rect(x+4,y+10,10,3,'#692828')
          }
        }
      }
      if(r<.6) {
        rect(0,178,503,128,'#493426')
        for(let j=0;j<3;j++) {
          const x=15+j*161
          grad(x,185,151,99,'#817061','#3b322a')
          for(let k=0;k<4;k++) rect(x,185+22*k,151,3,'#302721')
        }
        rect(0,173,511,10,'#985c38')
        rect(0,173,511,2,'#edc28e')
        for(let x=24;x<476;x+=39) {
          const dh=32+rnd()*14
          rect(x,173-dh,31,dh,pick(goods)); rect(x-1,171-dh,33,6,'#742f26')
          rect(x,160-dh/2,31,13,'#eac682')
          rect(x+4,174-dh,3,dh-7,'#fff5cb58')
        }
      } else {
        // Glass shop windows.
        for(let j=0;j<5;j++) {
          const x=j*158+5
          grad(x,24,155,272,'#7fadb35e','#444f590a',true)
          rect(x,24,7,280,'#0c1012')
          rect(x,24,1,280,'#b9b6a5')
          rect(x,194,156,4,'#262624')
        }
        rect(321,105,7,87,'#c3c1ad')
      }
      if(i%4===0) shutter(565,231,h)
      if(i%3===1) shutter(0,w,44)
      rect(0,h-11,w,11,'#5e4938')
      rect(0,h-12,w,2,'#a19c84')
    }
    specialize(i,w,h)
    for(const x of [0,777]) {
      rect(x,0,23,h,'#ac9e85')
      rect(x+4,0,3,h,'#241e1b')
      rect(x,92,21,35,'#e4d7ae')
      rect(x,97,21,4,'#8e251c')
    }
    grad(0,0,w,35,'#080604cc','#0c0a0700')
    grad(0,h-38,w,38,'#0b080800','#09090b86')
    dirt(w,h,.7)
  }
  for(let i=0;i<20;i++) tile('shop'+i,i%5*812,1536+Math.floor(i/5)*320,800,320,(w,h)=>shop(i,w,h))

  businesses.forEach(([title,sub,bg,fg],i)=>{
    tile('sign'+i,(i%8)*512,2816+Math.floor(i/8)*128,512,128,(w,h)=>{
      rect(0,0,w,h,'#'+bg)
      rect(6,6,w-12,h-12,'#'+fg); rect(8,8,w-16,h-16,'#'+bg)
      const logo=i%3===1
      const cx=logo?295:256
      if(logo) {
        circ(58,60,38,'#'+fg)
        circ(58,60,33,'#'+bg)
        if(i===1||i===31) {
          rect(35,53,46,14,'#fff'); rect(51,37,14,46,'#fff')
        } else label(title[0],58,78,48,43,'#'+fg)
      }
      label(title,cx+3,74,62,logo?372:468,'#1a181655')
      label(title,cx,71,62,logo?372:468,'#'+fg)
      label(sub,cx,106,23,352,'#'+fg,600)
      grad(0,0,w,h,'#ffffe319','#130a0a22')
      for(let x=15;x<w;x+=479) for(let y=14;y<127;y+=97) circ(x,y,3,'#392f2c')
      dirt(w,h,.42)
      lit(8,8,w-16,h-16,i%3===0?.31:.1)
    })
  })

  function detail(n,name,fn){tile(name,n%8*512,3456+Math.floor(n/8)*320,512,320,fn)}
  detail(0,'concrete',plaster)
  detail(1,'brick',(w,h)=>{
    rect(0,0,w,h,'#a88773')
    for(let y=-4,j=0;y<h;y+=9,j++) for(let x=(j%2)*11-22;x<w;x+=22) rect(x,y,21,8,pick(['#884834','#98503e','#824531','#98503e','#a66448']))
    stains(w,h,130)
    dirt(w,h,.94)
  })
  detail(2,'ac',(w,h)=>{
    rect(0,0,w,h,'#b8b3a3'); rect(11,10,490,300,'#dfdace')
    rect(334,14,8,301,'#b0ac9e')
    circ(171,159,145,'#656660'); circ(171,159,138,'#1d2425')
    for(let j=1;j<15;j++) {
      g.beginPath(); g.arc(171,159,j*10,0,Math.PI*2); g.strokeStyle='#8f9085'; g.lineWidth=4; g.stroke()
    }
    for(let j=0;j<12;j++){
      g.save(); g.translate(171,159); g.rotate(j*Math.PI/6); rect(-3,0,6,141,'#919285'); g.restore()
    }
    circ(171,159,31,'#a6a499')
    rect(363,50,115,31,'#316082')
    label('BREEZE',419,76,27,108,'#fff')
    stains(w,h,40); dirt(w,h,.52)
  })
  detail(3,'rail',(w,h)=>{
    for(let i=0;i<5;i++){
      rect(0,i===0?0:60*i,w,i===0?25:9,'#3a3936')
      rect(0,i===0?0:60*i,w,6,'#9f9988')
    }
    for(let x=3;x<w;x+=23) {
      rect(x,14,5,h,'#2c2c28')
      rect(x,14,2,h,'#b6a988')
    }
    rect(0,h-38,w,38,'#938774')
  })
  detail(4,'cloth',(w,h)=>{
    rect(0,10,w,4,'#383938')
    for(let x=18;x<485;x+=121) {
      g.save()
      g.translate(x,11); g.rotate(rnd()*.17-.08)
      const b=126+rnd()*155
      rect(0,0,105,b,pick(['#ad3942','#f0cb8f','#ddd5b9','#403555','#dd7926','#149192','#6a893e','#bd6166']))
      for(let j=0;j<105;j+=21) grad(j,0,21,b,'#100d0d77','#fff6ee33',true)
      rect(0,b-19,105,8,'#ffdbc4aa')
      rect(0,b-8,105,3,'#ffdbc4aa')
      rect(9,-7,5,17,'#4e3930');rect(89,-7,5,17,'#4e3930')
      g.restore()
    }
  })
  detail(5,'tank',(w,h)=>{
    rect(0,0,w,h,'#303236')
    for(let y=8;y<h;y+=35) {
      grad(0,y,w,16,'#606066','#0e1216')
      rect(0,y+18,w,4,'#111417')
    }
    dirt(w,h,.7)
  })
  detail(6,'awning',(w,h)=>{
    for(let j=0;j<16;j++) rect(j*32,0,32,h,j%2?'#b83526':'#f1ebd5')
    stains(w,h,60); dirt(w,h,.96)
  })
  // The entrance arch and balcony swags share one cell with the plain tint.
  tile('trim',3584,3456,64,320,(w,h)=>rect(0,0,w,h,'#fffefa'))
  function flower(x,y,r,tint) {
    circ(x+1,y+1,r+1,'#481e16')
    for(let k=0;k<5;k++)circ(x+r*.58*Math.cos(k*1.257),y+r*.58*Math.sin(k*1.257),r*.56,tint)
    circ(x,y,r*.4,'#ffcf6d')
  }
  tile('wedding',3648,3456,448,192,(w,h)=>{
    for(const side of [-1,1]) {
      const x=224+side*194
      rect(x-11,24,22,168,'#9a3621');rect(x-9,25,4,167,'#e4a342')
      for(let j=0;j<11;j++){
        const u=x-side*(j*12+17)
        for(let k=0;k<10-j*.76;k++)circ(u,37+6*k,3,pick(['#ffc545','#e98519','#fff8cb']))
      }
      for(let j=0;j<118;j++)flower(x+26*rnd()-13,17+rnd()*176,3+4*rnd(),pick(['#d28522','#ce3e2a','#e6c48b','#d81c28']))
    }
    for(let j=0;j<570;j++) {
      const x=20+rnd()*408
      const y=20+7*(1-Math.cos((x-224)*.032))+rnd()*18-8
      flower(x,y,3+rnd()*6,pick(['#eda144','#a81427','#dc3414','#ffdd9c','#77813c']))
    }
    ellipseSign()
    function ellipseSign(){
      g.beginPath();g.ellipse(224,33,78,27,0,0,Math.PI*2);g.fillStyle='#ffcf7b';g.fill()
      g.beginPath();g.ellipse(224,33,74,24,0,0,Math.PI*2);g.fillStyle='#8c1524';g.fill()
      label('শুভ বিবাহ',224,44,33,123,'#ffe9ac')
    }
    lit(3,4,442,185,.16)
  })
  tile('drape',3648,3648,448,128,(w,h)=>{
    rect(0,0,w,14,'#952d23')
    for(let x=0;x<w;x++) {
      const f=4*x/w*(1-x/w)
      const y=7+f*69
      grad(x,y-46,1,46,'#de5439','#760e19')
      rect(x,y-8,1,5,'#c19242')
      rect(x,y-2,1,2,'#fdd596')
      if(x%17===0)for(let j=0;j<5;j++)circ(x,y+5+j*6,3,pick(['#ffb642','#eb741b','#fff9b0']))
      if(x%11===0) {
        const y2=12+f*35
        circ(x,y2,3.5,'#fff3c7');lit(x-4,y2-4,8,8,.61)
      }
      if(x%7===0)flower(x,5+7*rnd(),4+rnd()*4,pick(['#ffd78e','#f49d22','#a82232']))
    }
  })
  detail(8,'kazi',(w,h)=>{
    rect(0,0,w,h,'#102132')
    rect(16,9,w-32,5,'#d8af6c'); rect(16,h-14,w-32,5,'#d8af6c')
    g.font='bold 174px Georgia,serif'
    g.textAlign='center'; g.fillStyle='#ffdfa5'; g.fillText('KAZI',w/2,191,w-40)
    label('H  O  L  D  I  N  G  S',w*.5,263,45,w-60,'#fff0d6')
    lit(10,15,w-20,h-30,.52)
  })
  detail(9,'entry',(w,h)=>{
    // Brass-framed lobby doors. A second, finer window grid and a marble
    // reception desk beyond the glazing sell the depth of the lit interior.
    rect(0,0,w,h,'#292722')
    grad(0,3,w,99,'#291e17','#c39456')
    for(const y of [16,52,78]){
      rect(0,y,w,3,'#f1a351')
      rect(0,y+3,w,2,'#ffeaa8')
      grad(0,y+5,w,18,'#ffcb656e','#fd992100')
    }
    for(let k=0;k<10;k++) {
      const x=k*54-7
      grad(x,94,49,141,'#ffcb86','#5d3822')
      rect(x+4,108,41,125,'#553931')
      grad(x+6,110,37,128,'#e6b879','#483327')
      rect(x+6,116,1,122,'#f2ce99')
    }
    grad(0,231,w,h-231,'#bc9475','#393026')
    for(let y=238;y<h;y+=11)rect(0,y,w,.75,'#42291e')
    for(let k=-7;k<=7;k++) {
      g.beginPath();g.moveTo(256+k*43,231);g.lineTo(256+k*134,h);g.lineWidth=1.3;g.strokeStyle='#543e36';g.stroke()
    }
    grad(146,199,229,46,'#371c17','#865e3a')
    rect(141,196,239,6,'#fdc873');rect(146,237,229,3,'#fdc873')
    for(let i=0;i<17;i++)rect(151+13*i,206,3,29,'#a27950')
    for(const x of [191,310]){
      rect(x,184,34,12,'#262424');rect(x+14,191,6,6,'#181819')
    }
    for(const x of [50,441]) {
      rect(x-18,200,36,43,'#9f663d')
      for(let j=0;j<25;j++){
        g.beginPath();g.moveTo(x,200)
        const dx=x+Math.cos(j*4)*39
        const dy=160+Math.sin(j*15)*25
        g.quadraticCurveTo(x-6,158,dx,dy)
        g.lineWidth=3;g.strokeStyle=j%3?'#334022':'#718140';g.stroke()
      }
    }
    for(let i=0;i<5;i++){
      const x=256+94*(i-2), y=93+15*(i%2)
      rect(x,32,2,y-32,'#574438')
      circ(x,y,13,'#f6ae54');circ(x,y,9,'#ffeabd')
    }
    lit(2,6,w-4,h-12,.37)
    for(let k=0;k<4;k++){
      const x=4+k*126
      rect(x,2,6,h,'#161e20');rect(x+5,2,1,h,'#99aeb5')
      grad(x+6,5,119,h-10,'#96b6ce44','#1b26315a',true)
      rect(x+6,113,120,4,'#a1b7bac7')
      rect(x+6,121,120,26,'#a7c5c540')
      rect(x+6,151,120,3,'#b1c8c770')
      rect(x,8,126,6,'#28221c')
      rect(x,h-16,126,9,'#40372f')
      rect(x,h-12,126,2,'#ac9670')
    }
    for(const x of [238,272]){
      rect(x,158,6,89,'#4d3d2f');rect(x+2,158,3,89,'#f3c780')
    }
  })
  for(let n=0;n<2;n++) detail(10+n,'poster'+n,(w,h)=>{
    rect(0,0,w,h,'#8d7d65')
    const color=n?'#153b43':'#481319'
    for(let k=0;k<5;k++){
      g.save()
      g.translate(k*109-3,2+rnd()*29);g.rotate(rnd()*.12-.06)
      rect(0,0,109,262,'#d7d5bf')
      rect(2,3,105,36,color)
      label(n?'অভিনন্দন':'পরিবর্তন',55,31,28,95,'#e5dcc4')
      circ(56,89,37,color)
      circ(56,94,36,'#a79077')
      rect(41,103,30,49,'#ad977d')
      circ(55,92,23,color)
      for(let j=0;j<3;j++) circ(28+26*j,78+j*9,13,color)
      circ(56,99,21,'#c6b397')
      rect(37,90,39,7,color); rect(46,109,19,2,color)
      circ(57,158,38,color); rect(3,153,103,28,color)
      label(n?'ঢাকা ১২১২':'জনতার জয়',56,173,18,96,'#e6dfd0')
      for(let j=0;j<9;j++) rect(7,193+6*j,91,3,color)
      g.restore()
    }
    stains(w,h,52); dirt(w,h,1)
  })
  detail(12,'arch',(w,h)=>{
    plaster(w,h)
    for(let i=0;i<3;i++){
      const x=86+171*i
      g.beginPath();g.moveTo(x-70,312);g.lineTo(x-70,120)
      g.quadraticCurveTo(x-70,72,x,32)
      g.quadraticCurveTo(x+70,72,x+70,120)
      g.lineTo(x+70,312);g.closePath()
      g.fillStyle='#1e3834';g.fill()
      g.lineWidth=7;g.strokeStyle='#ac8756';g.stroke()
      for(let j=0;j<9;j++)rect(x-60+15*j,128,3,184,'#4d6a62')
      for(let j=0;j<8;j++)rect(x-68,132+23*j,136,3,'#68857d')
      circ(x,88,16,'#c49a63')
    }
  })
  detail(13,'stripe',(w,h)=>{
    rect(0,0,w,h,'#d8d1bd')
    for(let x=0;x<w;x+=25)grad(x,0,25,h,'#746f63','#f2ebd7',true)
    stains(w,h,90);dirt(w,h,.4)
  })
  const vertical=[['হোটেল','HOTEL','#972535'],['ডেন্টাল','DENTAL','#06767f'],['চা','TEA','#a2492b'],['মোবাইল','MOBILE','#16518a'],['ওষুধ','PHARMA','#155238'],['ক্যাফে','CAFE','#63302c'],['ঘড়ি','WATCH','#26384b'],['ফটো','PHOTO','#993421']]
  for(let j=0;j<8;j++)tile('hanging'+j,3072+j*128,3776,128,320,(w,h)=>{
    const [bn,en,bg]=vertical[j]
    rect(0,0,w,h,'#261f1c')
    rect(4,5,w-8,h-10,'#fff0ae')
    rect(7,8,w-14,h-16,bg)
    label(bn,64,48,35,103,'#fff9eb')
    rect(17,59,94,2,'#fff3bd')
    for(let k=0;k<en.length;k++)label(en[k],64,72+224*(k+.81)/en.length,Math.min(64,218/en.length),85,'#ffeaaf')
    lit(9,10,110,300,.48)
  })
  const [left,bottom,right,top]=tiles.entry
  tiles.lobby=[left,bottom,left+(right-left)*.41,top]
  paintTrim({g,rnd,pick,rect,circ,grad,label,lit,tile,tiles,dirt,age,stains})
  const map=new THREE.CanvasTexture(canvas)
  map.colorSpace=THREE.SRGBColorSpace
  map.anisotropy=4
  map.name='Dhaka street facades and signs'
  return {map,tiles}
}
