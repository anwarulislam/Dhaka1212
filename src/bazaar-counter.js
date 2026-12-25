import {marketCast} from './people-voices.js'
import {replies} from './people-lines.js'
import {regulars,tip,supplier,handover} from './bazaar-favours.js'
import {assetUrl} from './assets.js'
import {arrangeChoices,captionLine,counterSale} from './cinematic.js'
import {counters,marketOffer,order,phoneBoard,readPass,riddles,solved,toggle} from './bazaar-stock.js'
import {goods,benefit} from './neighbourhood.js'

const stampKey='dhaka-biponi-1'
const photoKey=id=>'dhaka-counter-photo-'+id
const get=key=>{try{return localStorage.getItem(key)}catch{}}
const put=(key,data)=>{try{localStorage.setItem(key,data);return true}catch{return false}}
const button=(action,label,price='',off=false)=>`<button data-deal="${action}" ${off?'disabled':''}><span>${label}</span>${price?`<b>${price}</b>`:''}</button>`
const stampsText=pass=>Object.keys(pass.stamps).length+' / 6'
// Match the spoken cue order. Reuse the same greetings and daily riddles
// as the menu so a replay always shows the question that was read aloud.
const english={
  fabric:[counters.fabric[2],'That fits you perfectly!','Take a look in the mirror.','Thanks! Come again.'],
  salon:[counters.salon[2],'Do both sides look right?','Looks great!','All right, see you later.'],
  phone:[counters.phone[2],'It works! Here’s your money.','Watch the lights around it. They’ll change too.','Nice work! Come back another day.'],
  fuchka:[counters.fuchka[2],'I kept the tamarind and chilli separate.','Eat your fuchka while it’s crunchy!',
    'Careful, the chotpoti is hot.','Cold rose sherbet! How do you like it?','Here you go, all packed.'],
  cinema:[counters.cinema[2],'Eyes on the screen! The film is starting.','Keep your ticket.','How was the film? Come again!'],
  books:[counters.books[2],'You got it!','Have another guess.','I put the book in your bag.',...riddles.map(r=>r[1])]
}
export function createCounters(g,root,back,shutter,request,trade){
  const el=root.querySelector('.bz-counter'), film=root.querySelector('.bz-film')
  const finder=root.querySelector('.bz-view')
  const voices=g.peopleVoices
  let lineIndex=0
  function speak(index){
    lineIndex=index
    const voice=shop.person?marketCast[shop.index]:shop.id
    voices.speak(voice,index)
    if(shop.person)return // Shoppers have their own bilingual dialogue.
    const spoken=el.querySelector('.bz-words')
    if(spoken)spoken.innerHTML=dialogue()
  }
  function dialogue(){
    return captionLine(replies[shop.id][lineIndex],english[shop.id][lineIndex])
  }
  function update(dt){
    return voices.sample(dt)
  }
  let extra
  let pass=readPass(get(stampKey)), shop, mode, notice, bits, moves, seat, snack
  const day=()=>g.clock.ordinal
  const quiz=()=>riddles[day()%riddles.length]
  const portrait=()=>mode==='camera'
  const saved=new Map()
  function save(){
    if(!pass.stamps[shop.id]){
      pass.stamps[shop.id]=true
      if(Object.keys(pass.stamps).length===6){
        g.contacts++;g.rep+=150
        notice+=' · Market regular! +1 connection and 150 followers'
        g.post('New Market • All six counters signed your pass.')
      }else notice+=' · Stamped '+stampsText(pass)
    }
    put(stampKey,JSON.stringify(pass))
    g.outings.save()
  }
  function visit(stall){
    shop=stall;mode=shop.person?'guest':'shop';notice='';seat=null;snack='fuchka'
    const key=regulars[request()]?.[2]
    if(key&&supplier(key)===shop.id&&!g.outings.bag[key]){
      if(shop.id==='fuchka')snack=key
      notice='Pack '+goods[key][1]+' for '+regulars[request()][0]+'.'
    }
    const waiting=shop.person&&request()===shop.index&&!g.outings.bag[regulars[shop.index][2]]
    const done=shop.person&&pass.gifts[shop.index]===day()
    extra=shop.person?g.sleeve.openMarket(shop.index,done):null
    if(extra?.voice)voices.speak(...extra.voice)
    else if(extra)voices.stop()
    else speak(done?3:waiting||shop.index===0&&g.sleeve.state.promise?2:0)
    show()
  }
  function stopVideo(){
    const video=film.querySelector('video')
    if(video){video.pause();video.removeAttribute('src');video.load()}
    film.replaceChildren();film.hidden=true
  }
  function clear(){
    voices.stop();stopVideo();el.hidden=finder.hidden=true;shop=null;mode=''
  }
  function close(){
    if(mode==='film'||mode==='camera'||mode==='album'||mode==='repair'){
      if(mode==='film')speak(3)
      if(mode==='album'&&shop.id==='salon')speak(1)
      if(mode==='album'&&shop.id==='fabric')speak(3)
      stopVideo()
      mode='shop';show();return
    }
    clear();back()
  }
  function product(key){
    const [bn,name,price,left,delivery]=marketOffer(g,key)
    return button('pack-'+key,name+' · '+bn+'<small>'+benefit(key)+'</small>',left?'৳'+price:'Sold out · '+delivery,!left||price>g.cash)
  }
  function details(){
    if(mode==='album')return '<img class="bz-print" alt="Your stall portrait">'+button('camera','Take another')+button('back','Return to counter')
    switch(shop.id){
      case 'fabric':
      case 'salon':
        return button('fit',shop.id==='salon'?'Sit for a haircut':'Step into the fitting room',shop.id==='salon'?'৳60':'Try free')
      case 'fuchka':{
        const [bn,name,price,left,delivery]=marketOffer(g,snack)
        const offer=left?'৳'+price:'Sold out · '+delivery
        const tag=root.querySelector('.bz-price')
        tag.textContent=bn+'  ·  '+offer
        tag.dataset.left=left
        return '<div class="bz-tabs">'+['fuchka','chotpoti','sherbet'].map(k=>`<button data-deal="pick-${k}" aria-pressed="${k===snack}">${goods[k][1]}</button>`).join('')+'</div>'+
          '<p>'+bn+' · '+benefit(snack)+'</p>'+button('eat-'+snack,'Have '+name+' here',offer,!left||price>g.cash)+
          button('pack-'+snack,'Pack for later or share',offer,!left||price>g.cash)
      }
      case 'phone':
        if(mode!=='repair')return button('repair','Run the light test',pass.repair===day()?'Practise':'+৳125')
        return '<p>Light all nine. Tap a pad to flip it and its neighbours up, down, left and right.</p><div class="bz-pads">'+
          Array.from({length:9},(_,i)=>`<button data-deal="pad-${i}" aria-label="Pad ${i+1}" aria-pressed="${!!(bits&(1<<i))}">${i+1}</button>`).join('')+'</div>'+
          button('repair','Reset board',moves+' taps')+button('back','Stop repair')
      case 'books':{
        const [bn,en,answers]=quiz()
        return (pass.riddle!==day()?'<p>'+bn+'<br>'+en+' · +40 followers</p>'+button('read','ধাঁধা শুনুন · Hear riddle')+'<div class="bz-tabs">'+answers.map((a,i)=>button('guess-'+i,a)).join('')+'</div>':'<p>Come back tomorrow for another riddle.</p>')+product('design')+product('memoir')
      }
      case 'cinema':
        return '<p>গলি কাপ · Goli Cup<br>Silent short · 22 seconds · Choose a seat</p><div class="bz-seats">'+
          Array.from({length:12},(_,i)=>`<button data-deal="seat-${i}" aria-pressed="${seat===i}" ${[1,6,7,8].includes(i)?'disabled':''}>${'ABC'[i>>2]}${i%4+1}</button>`).join('')+'</div>'+
          button('play','Admit one','৳40',seat===null||g.cash<40)
    }
  }
  const replay='<button class="bz-listen" data-deal="replay" aria-label="Replay Bangla dialogue" title="Replay Bangla dialogue"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.8" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14"/></svg></button>'
  function shopper(){
    const i=shop.index
    const [en,bn,key,ask,local,reply,thanks]=regulars[i]
    const bengali=g.settings.subtitle==='বাংলা'
    const done=pass.gifts[i]===day(),packed=g.outings.bag[key]>0
    const words=extra?.line||[replies[marketCast[i]][lineIndex],
      [ask,reply,'All right, I’ll wait right here.','Good to see you again! How are you?'][lineIndex]]
    const [name,item]=goods[key],store=supplier(key)==='books'?'Puthighar · Upstairs':'Mamar Fuchka · Ground'
    const s=g.sleeve.state
    const label=(bn,en)=>bengali?bn:en
    let choices=''
    if(!i&&s.stage!=='book'){
      if(s.stage==='choose'){
        choices=button('stitch-blue',label('নীল ফুল','Blue flowers'))+
          button('stitch-red',label('লাল লতা','Red vine'))
      }else if(s.stage==='missed'){
        choices=extra?.voice?.[1]===6?button('stitch-fit',label('হাতায় নকশা দিন','Embroider my sleeves'),'৳80',g.cash<80):
          button('stitch-price',label('আমার জন্যও করবেন?','Could you make one for me?'))
      }else if(['reunited','paid'].includes(s.stage)){
        choices=button('stitch-wear',label('নকশা পরি','Wear the pattern'),'Free')
      }else choices='<p>'+g.sleeve.step+' · P → City life</p>'
    }else if(!done){
      choices='<p>'+name+' · '+item+'<br>'+store+'</p>'+
        (packed?button('give','Hand over '+item,'+৳'+tip(key)):button('fetch','I’ll bring it · Walk to stall','→'))
    }
    const job=['The Embroidered Sleeve','Porter','Tailor’s apprentice'][i]
    if(i===1||i===2)choices+=button('work',label('কাজের কথা','Ask about '+(i===1?'deliveries':'stitching')))
    el.hidden=false
    el.innerHTML=`<header><div><small>${job||'বাজারের আড্ডা'}</small><strong>${bengali?bn:en}</strong></div><b>৳${g.cash}</b></header>
      <div class="bz-keeper">${extra&&!extra.voice?'':replay}<b>${bengali?bn:en}</b><span class="bz-words" aria-live="polite">${captionLine(...words)}</span>${notice?'<em>'+notice+'</em>':''}</div>
      ${choices}${button('back',label('আবার দেখা হবে','See you later'))}`
    arrangeChoices(el,'header','.bz-keeper','button[data-deal]')
    el.scrollTop=0
  }
  function show(){
    if(shop.person)return shopper()
    const bn=g.settings.subtitle==='বাংলা', [name,native]=counters[shop.id]
    el.hidden=mode==='film'||portrait()
    finder.hidden=!portrait()
    if(el.hidden)return
    const image=saved.get(shop.id)||get(photoKey(shop.id))
    el.innerHTML=`<header><div><small>${shop.bn} · ${stampsText(pass)}</small><strong>${shop.name}</strong></div><b>৳${g.cash}</b></header>
      <div class="bz-keeper">${replay}<b>${bn?native:name}</b> <span class="bz-words" aria-live="polite">${dialogue()}</span>${notice?'<em>'+notice+'</em>':''}</div>
      ${details()}
      ${mode==='shop'?'<footer>'+button('camera','Portrait')+(image?button('album','View print'):'')+button('back','Done')+'</footer>':''}`
    arrangeChoices(el,'header','.bz-keeper',mode==='repair'?null:'.counter-choices>button[data-deal]')
    if(mode==='album'&&image?.startsWith('data:image/jpeg;base64,'))el.querySelector('img').src=image
    el.scrollTop=0
  }
  function screen(){
    if(seat===null||g.cash<40||mode!=='shop')return
    const seatName='ABC'[seat>>2]+(seat%4+1)
    voices.stop();mode='film';show();film.hidden=false
    film.innerHTML=`<video muted playsinline preload="auto"></video><div>রূপালী সিনেমা · ${seatName}</div>${button('back','Exit film')}`
    const video=film.querySelector('video')
    // Commit the ticket only once a frame is playing. A failed or
    // cancelled download never charges the customer.
    video.onplaying=()=>{
      if(mode!=='film'||!video.isConnected)return
      video.onplaying=null
      g.cash-=40;notice='Seat '+seatName+' · −৳40';save()
    }
    video.onended=close
    video.src=assetUrl('cinema/goli-cup.mp4')
    video.play().catch(()=>{
      if(mode!=='film'||!video.isConnected)return
      notice='Projection interrupted. No ticket charged.';close()
    })
  }
  function select(action){
    if(!shop||g.fitting.active)return
    const [type,key]=action.split('-')
    if(type==='back')return close()
    if(shop.person&&(type==='work'||type==='stitch'&&!shop.index)){
      const cash=g.cash
      extra=type==='work'?g.sleeve.askWork(shop.index,pass.gifts[shop.index]===day()):g.sleeve.marketLine(key)
      if(type==='stitch'){
        shop.person.userData.setEmbroidery(g.sleeve.state.pattern)
        if(key==='blue'||key==='red')put('dhaka-sleeve-'+key,shutter())
      }
      if(cash>g.cash)counterSale(g,{cost:cash-g.cash,name:'Embroidery',venue:'Rupa · New Market'})
      if(extra?.voice)voices.speak(...extra.voice)
      notice=''
      return shopper()
    }
    if(type==='give'&&shop.person){
      if(handover(g,pass,shop.index)){
        notice='+৳'+tip(regulars[shop.index][2])+' · +12 followers'
        put(stampKey,JSON.stringify(pass));g.outings.save()
        extra=shop.index===0?g.sleeve.marketLine('book'):null
        if(extra)voices.speak(...extra.voice)
        else speak(1)
      }
      return shopper()
    }
    if(type==='replay')return extra?(extra.voice&&voices.speak(...extra.voice)):speak(lineIndex)
    if(type==='read')return speak(4+day()%riddles.length)
    if(type==='camera'){voices.stop();mode='camera';notice=''}
    else if(type==='snap'&&portrait()){
      const photo=shutter()
      saved.set(shop.id,photo)
      notice=put(photoKey(shop.id),photo)?'ছবি তুলেছি! · Print saved at this stall.':'Print kept for this visit.'
      mode='album'
    }else if(type==='album')mode='album'
    else if(type==='fit'){
      voices.stop()
      return g.fitting.open(shop.id==='salon'?'salon':'cloth',changed=>{
        if(changed){notice='বাহ্! · That suits you.';save();speak(shop.id==='salon'?2:1)}
        else speak(shop.id==='salon'?3:2)
        show()
      })
    }else if(type==='pick'){snack=key;speak({fuchka:2,chotpoti:3,sherbet:4}[key])}
    else if(type==='eat'||type==='pack'){
      const paid=g.cash
      const result=order(g,g.outings.bag,key,type==='pack')
      if(!result)return
      notice=result.receipt||result.error
      if(result.receipt){
        const cost=paid-g.cash
        trade(key,cost)
        counterSale(g,{name:goods[key][1],cost,venue:shop.name})
        save();speak(shop.id==='books'?3:type==='pack'?5:1)
      }
    }else if(type==='repair'){
      speak(2)
      bits=phoneBoard(day());moves=0;mode='repair';notice=''
    }else if(type==='pad'&&mode==='repair'){
      bits=toggle(bits,+key);moves++
      if(bits===solved){
        mode='shop';notice='চালু হয়েছে! · All lit in '+moves+' taps.'
        speak(pass.repair!==day()?1:3)
        if(pass.repair!==day()){pass.repair=day();g.cash+=125;notice+=' +৳125';save()}
      }
    }else if(type==='guess'&&pass.riddle!==day()){
      if(+key===quiz()[3]){
        speak(1);pass.riddle=day();g.rep+=40;notice='ঠিক ধরেছেন! · +40 followers';save()
      }else {notice='আরেকবার ভাবুন। · Have another guess.';speak(2)}
    }else if(type==='seat'){
      speak(seat===null?2:1)
      seat=+key
    }
    else if(type==='play')return screen()
    show()
    if(type==='pad'||type==='seat'||type==='pick')el.querySelector('[data-deal="'+action+'"]')?.focus({preventScroll:true})
  }
  finder.innerHTML=button('snap','Take portrait · E')+button('back','Back')
  function reload(){pass=readPass(get(stampKey))}
  return {reload,visit,close,clear,select,update,get speaking(){return voices.playing},get line(){return lineIndex},served:i=>pass.gifts[i]===day(),get mode(){return mode},get snack(){return snack},
    get stamps(){return pass.stamps},get count(){return stampsText(pass)}}
}
