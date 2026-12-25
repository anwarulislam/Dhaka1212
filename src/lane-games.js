import {forks,knows} from './lane-story.js'
import {cast} from './lane-people.js'
import './lane.css'

// Two hands-on jobs that share one sheet. Both pause the street, take the
// keyboard, the mouse or a thumb, and can be left without losing the day.
const steps=[
  ['পেঁয়াজ বেরেস্তা','Brown the onions','সোনালি রং চাই। পুড়লে তেতো।','Golden, not black. Keep the flame in the green.',.34],
  ['মাংস কষানো','Sear the meat','আঁচ চড়া, কিন্তু সমান।','Hotter now, and steady.',.62],
  ['দম','Seal it for dum','কাঠ টেনে নেন। শুধু কয়লার তাপ।','Pull the logs. Embers only.',.22]
]
export function newFire(){return {step:0,heat:.12,hold:0,time:0,score:0,phase:'ready',drift:0}}
export const band=f=>steps[f.step]?.[4]
export function tickFire(f,dt){
  if(f.phase!=='cook')return
  f.time+=dt;f.drift+=dt
  // The fire dies down by itself, and the wind keeps changing its mind.
  f.heat+=dt*(-.052+.062*Math.sin(f.drift*1.7+f.step*2)+.03*Math.sin(f.drift*4.3))
  f.heat=Math.max(0,Math.min(1,f.heat))
  if(Math.abs(f.heat-band(f))<.115)f.hold+=dt
  if(f.hold>=6||f.time>=17){
    f.last=f.hold>=6;f.score+=+f.last
    f.step++;f.time=f.hold=0;f.phase=f.step===3?'done':'next'
  }
}
export const feed=(f,d)=>{if(f.phase==='cook')f.heat=Math.max(0,Math.min(1,f.heat+d*.085))}

export function createGames(g){
  const hud=document.getElementById('hud'),root=document.createElement('aside')
  root.id='lane-panel';root.hidden=true
  root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-labelledby','lane-title')
  hud.append(root)
  let game
  const bn=()=>g.settings.subtitle==='বাংলা'
  const both=(b,e)=>'<b lang="bn">'+b+'</b><span>'+e+'</span>'
  function open(kind,state){
    g.clearKeys();g.hideMarkers?.();g.speed=0
    game={kind,...state};root.hidden=false;hud.classList.add('ft-active');hud.classList.add('lane-open')
    draw()
  }
  function close(){
    if(!game)return
    const done=game.exit;game=null;root.hidden=true
    hud.classList.remove('ft-active','lane-open');g.clearKeys();done?.()
  }
  const button=(id,key,b,e,off='')=>'<button type="button" data-do="'+id+'" '+off+'><kbd>'+key+'</kbd><span>'+(bn()?b:e)+'</span></button>'
  function shell(place,title,body,actions){
    root.innerHTML='<div class="lane-sheet" data-game="'+game.kind+'"><header><small>'+place+'</small><h2 id="lane-title">'+title+'</h2>'+
      '<button type="button" data-do="leave"><kbd>Esc</kbd> '+(bn()?'ফিরি':'Leave')+'</button></header>'+body+'<div class="lane-actions">'+actions+'</div></div>'
  }
  function draw(){
    if(game.kind==='fire'){
      const f=game.fire,s=steps[Math.min(f.step,2)]
      if(f.phase==='done'){
        const text=[['খাওয়া যাবে, তবে একটু পোড়া গন্ধ।','Edible, with a smoky edge.'],['ভালো হয়েছে। এক ডেগ একটু শুকনো।','Good. One pot’s a little dry.'],['দারুণ! শুধু পেঁয়াজটা আরেকটু সোনালি হলে...','Lovely! If the onions had been a shade more golden…'],['একদম নিখুঁত! দেড়শ জনকেও খাওয়ানো যেত।','Perfect! You could feed a hundred and fifty.']][f.score]
        shell('মুনীরের চুলা  /  Munir’s fires','★'.repeat(f.score)+'☆'.repeat(3-f.score),'<div class="lane-say">'+both(...text)+'</div>',button('finish','E','তুলে দিই','Seal the pots'))
        return
      }
      shell('মুনীরের চুলা  /  Munir’s fires',(bn()?s[0]:s[1])+' <i>'+(f.step+1)+' / 3</i>',
        '<div class="lane-say">'+(f.phase==='next'?both(f.last?'ঠিক আছে! এবার পরেরটা।':'হাতছাড়া হলো। পরেরটা দেখেন।',f.last?'That’s it! Next one.':'That one got away. Watch the next.'):both(s[2],s[3]))+'</div>'+
        '<div class="fire"><div class="fire-deg"><i></i><u></u></div><div class="fire-gauge" role="meter" aria-label="Heat" aria-valuemin="0" aria-valuemax="100"><em></em><b></b></div><div class="fire-hold"><i></i></div></div>',
        f.phase==='cook'?button('cool','A','কাঠ টানি','Pull a log')+button('heat','D','কাঠ দিই','Add wood'):button('light','E',f.phase==='ready'?'চুলা ধরাই':'পরের ধাপ','ready'===f.phase?'Light the fire':'Next step'))
      paint()
    }else{
      const w=game.w,list=forks(w),i=Math.min(w.route.length,2),fork=list[i],done=w.route.length===3
      const chips=list.map((f,n)=>{
        const pick=f.options[w.route[n]]
        return '<li class="'+(n<w.route.length?pick.verdict:n===w.route.length?'now':'')+'"><b>'+(bn()?f.bn:f.place)+'</b><small>'+(pick?(pick.cost===5?bn()?'খালি':'clear':'+'+pick.cost+(bn()?' মিনিট':' min')):f.time)+'</small></li>'
      }).join('')
      const map='<ol class="road"><li class="'+(w.route.length?'good':'')+'"><b>'+(bn()?'মিরপুর ১২':'Mirpur 12')+'</b><small>15:00</small></li>'+chips+'<li class="'+(done?w.delay<=20?'good':w.delay<=60?'slow':'bad':'')+'"><b>'+(bn()?'১২ নম্বর গলি':'Lane 12')+'</b><small>'+(done?w.delay<=20?'18:40':w.delay<=60?'19:20':'20:30':'?')+'</small></li></ol>'
      if(done){
        const text=w.delay<=20?['পৌঁছে যাচ্ছি আগেই! ব্যান্ড পার্টি নেমে গেছে।','We’ll be early! The band’s already out of the bus.']:w.delay<=60?['আধা দল রিকশায়, আধা দল বাসে। দেখা হবে!','Half of them took rickshaws and half are with me. See you there!']:['বরের আম্মা কথা বলতে চান। না, থাক।','The groom’s mother wants a word. No, on second thoughts, don’t.']
        shell('হান্নানের ফোন  /  On the phone to Hannan',bn()?'গলির পথে':'On the way',map+'<div class="lane-say">'+both(...text)+'</div>',button('finish','E','দেখা হবে','See you there'))
        return
      }
      const know=knows(w,i,g.persona,game.contacts)
      const who=!know?'':know.by==='you'?(bn()?'নিজে জানেন':'You know this part of town'):know.by==='friend'?(bn()?know.friend.bn:know.friend.name)+' · '+know.friend.area:(bn()?cast[know.by].bn:cast[know.by].name)
      const tip=know?'<p class="road-tip"><strong>'+who+'</strong>'+fork.fact.line[bn()?0:1]+'</p>':
        '<p class="road-tip none"><strong>'+(bn()?'খবর নেই':'No word yet')+'</strong>'+(bn()?cast[fork.fact.who].bn+' জানতে পারে। ফোন রেখে জিজ্ঞেস করা যায়।':cast[fork.fact.who].name+' may know. You can hang up and ask on the lane.')+'</p>'
      shell('হান্নানের ফোন  /  On the phone to Hannan',(bn()?fork.bn:fork.place)+' <i>'+fork.time+'</i>',map+
        '<div class="lane-say">'+both(...[['ভাই, কোনদিকে যাই? পেছনে পঞ্চাশজন গান গাইছে!','Which way? I’ve got fifty people singing behind me!'],['ফার্মগেটে দাঁড়ায়া আছি। তাড়াতাড়ি বলেন!','I’m stopped at Farmgate. Quick, tell me!'],['গুলিস্তান! আর এক কিলোমিটার। কোন রাস্তা?','Gulistan! One more kilometre. Which road?']][i])+'</div>'+tip,
        fork.options.map((o,n)=>button('go'+n,n+1,...o.label)).join(''))
    }
    root.querySelector('.lane-actions button')?.focus({preventScroll:true})
  }
  function paint(){
    const f=game.fire,q=s=>root.querySelector(s),gauge=q('.fire-gauge')
    if(!gauge||f.step>2)return
    q('.fire-gauge em').style.left=(band(f)-.115)*100+'%';q('.fire-gauge b').style.left=f.heat*100+'%'
    gauge.setAttribute('aria-valuenow',Math.round(f.heat*100))
    q('.fire-hold i').style.width=Math.min(100,f.hold/6*100)+'%'
    q('.fire-deg i').style.transform='scaleY('+(.25+f.heat*1.1)+')'
    q('.fire-deg').classList.toggle('good',Math.abs(f.heat-band(f))<.115)
  }
  function act(id){
    if(!game)return
    if(id==='leave')return close()
    if(game.kind==='fire'){
      const f=game.fire
      if(id==='heat')return feed(f,1),paint()
      if(id==='cool')return feed(f,-1),paint()
      if(id==='light'){f.phase='cook';f.heat=f.step?f.heat:.12;return draw()}
      if(id==='finish'){game.exit=null;const {finish}=game;close();return finish(f.score)}
    }else{
      if(id==='finish')return close()
      if(/^go[0-2]$/.test(id)&&game.choose(Number(id[2])))return draw()
    }
  }
  root.onclick=e=>{const b=e.target.closest('[data-do]');if(b&&!b.disabled)act(b.dataset.do)}
  function input(code){
    if(!game)return false
    if(code==='Escape'){close();return true}
    if(game.kind==='fire'&&game.fire.phase==='cook'){
      if(['KeyD','ArrowRight','KeyW','ArrowUp','Digit2'].includes(code))act('heat')
      if(['KeyA','ArrowLeft','KeyS','ArrowDown','Digit1'].includes(code))act('cool')
      return true
    }
    const list=[...root.querySelectorAll('.lane-actions button')],i=list.indexOf(document.activeElement)
    if(/^Digit[1-3]$/.test(code))list[+code[5]-1]?.click()
    else if(['ArrowDown','ArrowRight','Tab','KeyS'].includes(code))list[(i+1)%list.length]?.focus()
    else if(['ArrowUp','ArrowLeft','KeyW'].includes(code))list[(i-1+list.length)%list.length]?.focus()
    else if(['KeyE','Enter','Space'].includes(code))(list[Math.max(0,i)]||list[0])?.click()
    return true
  }
  function frame(dt){
    if(game?.kind!=='fire')return
    const f=game.fire,phase=f.phase
    tickFire(f,Math.min(.1,dt))
    if(f.phase!==phase)draw()
    else if(phase==='cook')paint()
  }
  return {cook:finish=>open('fire',{fire:newFire(),finish}),road:(w,contacts,choose,exit)=>open('road',{w,contacts,choose,exit}),
    input,frame,close,get active(){return !!game},get state(){return game}}
}
