import * as T from 'three'
import {standardKinds,signStyle,paintShopSign} from './shop-sign-art.js'
import {weatherSign} from './sign-weather.js'
import {assetUrl} from './assets.js'
import {businesses} from './arch-atlas.js'
import {boards} from './city-build-textures.js'

let mapped={},loading
export function loadStreetNames(){
  return loading??=fetch(assetUrl('dhaka/frontages.json')).then(async r=>{
    if(!r.ok)throw Error('Could not load the Dhaka street names')
    mapped=(await r.json()).plots
  })
}

// For an unmapped bay, use the trade that its display case was built for.
// The proprietor, type, colours and district remain stable on every visit.
const owners='ফারুক মুক্তা হাসিব লাবণী মিতা সোহেল নাসির রাজীব পলাশ বিল্লাল কামাল তাহমিনা হোসেন তপন মঈন তানিয়া গৌরব সাহা সীমা আরিফ সেলিম হৃদয় নাঈম আবীর আলম মামুন স্বপন জাহিদ বাবু মিলন রফিক ইমন তামিম তুহিন ছায়া শাওন আফরিন কুসুম মিনার তুলি স্বর্ণা মাহি জুঁই তিতাস পূর্ণিমা ফারহান প্রভাত মেঘ রঙধনু উদয় শিউলি আকাশ তাসনিম রানা মায়া দীপা তাজ নূর অনন্যা'.split(' ')
const roman='Faruk Mukta Hasib Laboni Mita Sohel Nasir Rajib Palash Billal Kamal Tahmina Hossain Tapan Moin Tania Gourab Saha Seema Arif Selim Hridoy Naim Abir Alam Mamun Swapan Zahid Babu Milon Rafique Emon Tamim Tuhin Chhaya Shawon Afrin Kusum Minar Tuli Swarna Mahi Jui Titas Purnima Farhan Provat Megh Rongdhonu Uday Shiuli Akash Tasnim Rana Maya Dipa Taj Noor Ananya'.split(' ')
const suffix='বিরিয়ানি|ফার্মেসি|স্টোর|ইলেকট্রনিক্স|ফ্যাশন|মোটরস|জুয়েলার্স|ট্রেডার্স|বেকারি|হোটেল|টেলিকম|প্রিন্টার্স|কসমেটিক্স|বস্ত্রালয়|অপটিক্স|হার্ডওয়্যার|সাইকেল|মিষ্টান্ন|বাণিজ্যালয়|টেইলার্স|ডেন্টাল|কাবাব ঘর|অটো সার্ভিস|ডেকোরেটর|স্টুডিও|লাইব্রেরি|শু স্টোর|পরিবহন|গেস্ট হাউস|ফল ভাণ্ডার|কম্পিউটার|মেডিকেল|সেলুন|এন্টারপ্রাইজ|মার্কেট|ওয়াচ|মোবাইল|রেস্তোরাঁ|হস্তশিল্প'.split('|')
const local='শিল্পালয়|জামদানি|বিরিয়ানি|মিষ্টান্ন|জুয়েলার্স|আতর ঘর|বাখরখানি|মসলার আড়ত|Residences|Couture|Capital|Café|Studio|Suites|Finance|Jewels|স্পোর্টস|বেনারসি|মোটরস|কোচিং|গার্মেন্টস|টেক্সটাইল|সুইং মেশিন|ক্রিকেট একাডেমি'.split('|')
const tower='Aranya Padma Juniper Monsoon Olive Bonolota Neem Shapla Firoza Indigo Bakul Kanak Meghna Kheya Bhor Tamarind Niloy Palash Nishi Kashful Keya Jasmine Bagan Raintree Jui Alta Kusum Shoili Nishat Asha Jhora'.split(' ')
const towerBn='অরণ্য পদ্মা জুনিপার মনসুন অলিভ বনলতা নিম শাপলা ফিরোজা ইন্ডিগো বকুল কনক মেঘনা খেয়া ভোর তেঁতুল নিলয় পলাশ নিশি কাশফুল কেয়া জেসমিন বাগান রেইনট্রি জুঁই আলতা কুসুম শৈলী নিশাত আশা ঝরা'.split(' ')
const towerTrade='আবাসন|ফ্যাশন হাউস|ক্যাপিটাল|ক্যাফে|স্টুডিও|সুইটস|ফাইন্যান্স|জুয়েলার্স'.split('|')
const services={tech:'SALES  •  SERVICE  •  ACCESSORIES',garage:'SPARES  •  SERVICE',photo:'DIGITAL PRINT  •  PASSPORT PHOTO',optics:'FRAMES  •  LENSES',beauty:'SKIN CARE  •  MAKEUP',dental:'DENTAL CLINIC',gym:'FITNESS CLUB',sports:'BAT  •  BALL  •  JERSEY',clothes:'READY TO WEAR',shoes:'FOOTWEAR  •  BAGS'}
// These parallel the display cases in arch-atlas and the district boards.
// Mapped names are always printed verbatim, in the script from the map.
const localKinds='jewellery clothes food bakery jewellery beauty bakery general tower clothes tower tea tower hotel tower jewellery sports clothes garage books tailor clothes hardware sports'.split(' ')
const english='Biriyani|Pharmacy|General Store|Electronics|Fashion|Motors|Jewellers|Traders|Bakery|Hotel & Restaurant|Telecom|Printers|Cosmetics|Fabrics|Optics|Hardware|Cycle Works|Sweets|Trading Co.|Tailors|Dental Care|Kabab House|Auto Service|Decorators|Photo Studio|Book House|Shoes|Paribahan|Guest House|Fruit Corner|Computers|Medical|Hair Salon|Enterprise|Market|Watch Co.|Mobile|Restaurant|Crafts'.split('|')
const regional='Shankha Shilpa|Jamdani|Biriyani|Sweets|Jewellers|Attar House|Bakarkhani|Spice Traders|Residences|Couture|Capital|Café|Studio|Suites|Finance|Jewels|Sports|Benarasi|Motors|Coaching|Apparels|Textiles|Sewing Machine|Cricket Academy'.split('|')
// Trade -> sign type and display case.
const trades={
  pharmacy:[1,1],general:[2,2],tech:[3,3],clothes:[4,4],garage:[5,7],jewellery:[6,6],
  bakery:[8,8],food:[9,9],beauty:[12,12],optics:[14,14],hardware:[15,7],bikes:[16,16],
  dental:[20,14],photo:[24,3],books:[25,11],shoes:[26,19],hotel:[28,14],fruit:[29,18],hair:[32,14]
}
export function identify(a,area,data=mapped){
  a.area=area
  a.boards=[]
  const match=!a.storeWidth&&data[Math.round(a.x*10)+','+Math.round(a.z*10)]
  if(match?.site){
    a.civic=match.site
    a.shops=[]
  }else if(a.special==='mosque'){
    // A generic prayer hall gets ornament only, never a borrowed name.
    a.civic=['mosque',null]
  }else if(match){
    for(const [index,[kind,name]] of Object.entries(match)){
      const shop=a.shops[index]
      if(!shop||!trades[kind])continue
      const [sign,items]=trades[kind]
      shop.mapped=name
      shop.trade=kind
      shop.sign=sign
      shop.label=-1
      if(!shop.shut)shop.merchandise=items
      if(a.upscale)a.logo=({food:11,clothes:9,jewellery:15,hotel:13})[kind]??12
    }
  }
  for(const shop of a.shops){
    if(shop.shut||a.upscale)continue
    if(shop.merchandise===8||shop.merchandise===9){
      const name=shop.mapped||''
      const pizza=/pizza|burger|পিজ[া্জ]|বার্গার/i.test(name)
      const cafe=/café|cafe|coffee|bakery|tea\b|কফি|বেকারি/i.test(name)
      shop.counter=pizza?'oven':cafe?'cafe':[null,'cafe','oven',null][shop.code%4]
    }
  }
  return a
}

function lettering(a,shop,label){
  const seed=(a.seed^(shop?.code||0))>>>0
  const district=label>=0&&!shop?.mapped
  const idx=district?label:shop.sign
  const kind=shop?.trade||(district?localKinds:standardKinds)[idx]
  const style=signStyle(kind,seed,a.boards)
  const sub=(district?boards:businesses)[idx][1]
  if(shop?.mapped){
    const bn=/[\u0980-\u09ff]/.test(shop.mapped)
    const category=kind==='food'?(bn?'Food & Drink':'খাবার ও পানীয়'):(bn?english[idx]:suffix[idx])
    if(shop.mapped.length>27&&shop.mapped.includes(' '))style.layout='long'
    return {...style,name:shop.mapped,caption:category+'  •  '+a.area}
  }
  if(district&&idx>=8&&idx<16){
    const i=seed%tower.length
    const en=tower[i]+' '+local[idx],bn=towerBn[i]+' '+towerTrade[idx-8]
    if((seed>>>8)%5===0)return {...style,name:bn,caption:en}
    return {...style,name:en,caption:seed%3===0?sub.replace('G U L S H A N',a.area.toUpperCase()):bn}
  }
  const owner=seed%owners.length
  const bn=owners[owner]+' '+(district?local:suffix)[idx]
  const en=roman[owner]+' '+(district?regional:english)[idx]
  // Old market lanes lean towards Bangla. Phone shops, studios and
  // opticians more often lead in English. Language is part of the facade,
  // independent of the player's menu setting.
  const modern=kind==='tech'||kind==='photo'||kind==='optics'||kind==='garage'
  // Shop codes only vary the low 20 bits within a row of neighbours.
  const choice=Math.imul(seed^(seed>>>16),0x45d9f3b)>>>0
  const lead=(choice>>>17)%100 < (a.old?14:modern?66:34)
  const bilingual=(choice>>>9)%100 < (a.old?62:70)
  const name=lead?en.toUpperCase():bn
  const detail=district?sub:(services[kind]||sub)
  const caption=lead?(bilingual?bn:detail):(bilingual?en:sub)
  return {...style,name,caption}
}

// The far shell carries plain enamel. The matching lettering and both
// projecting faces share one atlas cell when street detail streams in.
export function streetBoard(b,a,x,y,z,w,h,original,shop,label=shop?.label){
  if(!a.boards)return b.panel(x,y,z,w,h,original)
  const style=a.civic?{name:a.civic[1],caption:a.area+'  •  ঢাকা',bg:a.civic[0]==='mosque'?'075046':'193d64',ink:'ffedbd',seed:a.seed}:lettering(a,shop,label)
  // Fit a shallow lightbox or inset painted board inside the existing
  // backing plate. Leave the shop opening, awning and hanging brackets clear.
  if(shop&&shop.sw&&!a.upscale&&!a.civic){
    const inset=style.layout==='atelier'||style.layout==='filigree'
    const trim=inset?.17:style.layout==='painted'?.09:0
    y+=trim*.5;h-=trim;w-=trim*1.4
  }
  b.panel(x,y,z,w,h,'trim',parseInt(style.bg,16))
  const board={...style,x,y,z,w,h,wear:a.wear}
  a.boards.push(board)
  if(shop)shop.board=board
}

function paintCivic(ctx,{name,caption,bg,ink,seed}){
  const fg='#'+ink,base='#'+bg
  ctx.fillStyle=base;ctx.fillRect(0,0,320,80)
  ctx.strokeStyle=fg;ctx.lineWidth=1.6;ctx.strokeRect(5,5,310,70)
  const text=(str,size,y,width,color)=>{
    ctx.fillStyle=color
    const family=seed%4===2?'Georgia,serif':seed%4===3?'"Barlow Condensed",sans-serif':'"DM Sans Variable",sans-serif'
    ctx.font='800 '+size+'px "Noto Sans Bengali",'+family
    ctx.fillText(str,160,y,width)
  }
  if(name.length>27&&name.includes(' ')){
    const mid=name.length/2
    const cut=[...name.matchAll(/ /g)].map(m=>m.index).sort((a,b)=>Math.abs(a-mid)-Math.abs(b-mid))[0]
    text(name.slice(0,cut),28,30,288,fg);text(name.slice(cut+1),28,59,288,fg)
    return
  }
  if(seed%4===2){
    ctx.fillStyle=fg;ctx.fillRect(80,53,160,1.5)
    text(name,39,33,288,fg)
    text(caption,16,66,270,fg)
    return
  }
  const stripe=seed%3!==1
  if(stripe){ctx.fillStyle=fg;ctx.fillRect(5,52,310,23)}
  if(seed%3===0){
    for(const x of [20,300]){
      ctx.save();ctx.translate(x,29);ctx.rotate(Math.PI/4);ctx.fillStyle=fg
      ctx.fillRect(-6,-6,12,12);ctx.fillStyle=base;ctx.fillRect(-3,-3,6,6);ctx.restore()
    }
  }
  text(name,37,34,seed%3===0?253:293,fg)
  text(caption,17,65,287,stripe?base:fg)
}

// At most one extra draw per detailed 80 m block, no textures per business.
// Draw in small groups. A cancelled pass has no allocated GPU resources.
export function* makeStreetSigns(lots,quality){
  const count=lots.reduce((n,a)=>n+a.boards.length,0)
  if(!count)return null
  const cell=quality==='Performance'?192:quality==='Ultra'?320:256
  const cols=Math.min(8,Math.ceil(Math.sqrt(count/4))),rows=Math.ceil(count/cols)
  const canvas=document.createElement('canvas')
  canvas.width=cols*cell;canvas.height=rows*cell/4
  const ctx=canvas.getContext('2d',{alpha:false})
  ctx.scale(cell/320,cell/320);ctx.textAlign='center';ctx.textBaseline='middle'
  const pos=[],uv=[],indices=[]
  let n=0
  for(const a of lots)for(const board of a.boards){
    if(n&&n%5===0)yield
    const i=n%cols,j=Math.floor(n++/cols)
    ctx.save();ctx.translate(i*320,j*80)
    if(board.layout)paintShopSign(ctx,board)
    else{
      paintCivic(ctx,board)
      weatherSign(ctx,board)
    }
    ctx.restore()
    const {x,y,z,w,h,blade}=board
    function quad(l,p,r,q,bottom,top){
      const k=pos.length/3
      for(const [u,v,t] of [[l,p,bottom],[r,q,bottom],[r,q,top],[l,p,top]])
        pos.push(a.x+u*a.fz+v*a.fx,t,a.z+v*a.fz-u*a.fx)
      const u0=(i+.007)/cols,u1=(i+.993)/cols,v0=1-(j+.975)/rows,v1=1-(j+.025)/rows
      uv.push(u0,v0,u1,v0,u1,v1,u0,v1)
      indices.push(k,k+1,k+2,k,k+2,k+3)
    }
    quad(x-w/2,z+.023,x+w/2,z+.023,y,y+h)
    if(blade)for(const s of [-1,1]){
      const u=blade.x+s*.095
      quad(u,blade.z+s*.749,u,blade.z-s*.749,blade.y+.042,blade.y+.651)
    }
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geometry.setIndex(indices)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({map,toneMapped:false}))
  mesh.name='Dhaka street signs';mesh.layers.set(1)
  return mesh
}
