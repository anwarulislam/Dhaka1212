import './style.css'
import './first-invitation.css'
import './menu-captions.css'
import './qr-scan.css'
import './dining.css'
import './cinematic.css'
import {dialogueDefaults,applyDialogue,counterPad} from './cinematic.js'
import {phoneScreen,desktopRenderer,graphicsOptions,displayQuality,selectQuality} from './render-profile.js'
import {weatherOptions} from './dhaka-calendar.js'
import {Mixer} from './audio.js'

const $=id=>document.getElementById(id)
const paths={
 camera:'<path d="M2 6h5l2-3h6l2 3h5v15H2z"/><circle cx="12" cy="13" r="4.4"/>',
 garage:'<path d="M2 21V7l10-5 10 5v14M6 21V10h12v11M6 14h12M6 18h12"/>',
 play:'<path fill="currentColor" stroke="none" d="M5 3.8Q5 2 7 3l14.3 8q1.7 1 0 2L7 21q-2 1-2-.8z"/>',
 arrow:'<path d="M3 12h17M14 5l7 7-7 7"/>',
 globe:'<circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.7" ry="10"/><path d="M2 12h20M4 6.5q8 3 16 0M4 17.5q8-3 16 0"/>',
 gear:'<path d="m10 2-.8 2.5-2 .9L4.6 5 2.3 9l1.9 1.9v2.3L2.3 15l2.3 4 2.6-.5 2 .9L10 22h4l.8-2.6 2-.9 2.6.5 2.3-4-1.9-1.8v-2.3L21.7 9l-2.3-4-2.6.4-2-.9L14 2Z"/><circle cx="12" cy="12" r="3.5"/>',
 sound:'<path d="M3 9v6h4l5 4V5L7 9H3zm13-1q3 4 0 8m3-11q6 7 0 14"/>',
 silent:'<path d="M3 9v6h4l5 4V5L7 9H3zm13 0 6 6m0-6-6 6"/>',
 full:'<path d="M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5"/>',
 close:'<path d="M5 5l14 14M19 5 5 19"/>',
 map:'<path d="M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3V5zm7-3v17m6-14v17"/>',
 back:'<path d="m10 5-7 7 7 7M3 12h18"/>',
 keys:'<rect x="1" y="5" width="22" height="14" rx="2"/><path d="M5 9h.1M9 9h.1M13 9h.1M17 9h.1M7 12h.1m4 0h.1m4 0h.1M7 15h10"/>',
 phone:'<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 19h2"/>'
}
function icon(name){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths[name]+'</svg>'}
document.querySelectorAll('[data-icon]').forEach(i=>i.innerHTML=icon(i.dataset.icon))
const mixer=new Mixer(),settings=Object.assign({...dialogueDefaults,volume:80,music:65,voices:95,mute:false,quality:phoneScreen()?'Performance':'High',road:'Polished',exposure:50,weather:'Dynamic',subtitle:'English',camera:'Chase'},JSON.parse(localStorage.getItem('dhaka-settings')||'{}'))
const desktop=desktopRenderer()
selectQuality(settings,displayQuality(settings),desktop)
let game,screen='menu',dialog='',selected=0
const menuButtons=[...$('choices').children]
const captionButtons=[...$('menuCaptions').querySelectorAll('button')]
for(const button of captionButtons){
  button.onclick=()=>{
    settings.subtitle=button.value
    applySettings()
  }
  button.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.code))return
    e.preventDefault()
    if(e.repeat)return
    const other=captionButtons.find(b=>b!==button)
    other.focus()
    other.click()
  }
}
const fonts=Promise.all([document.fonts.load('400 300px Anton'),document.fonts.load('800 60px "Noto Sans Bengali"','বাংলা')])
function wordmark(){
  const c=$('wordmark'),ctx=c.getContext('2d')
  ctx.font='400 400px Anton'
  ctx.textBaseline='alphabetic'
  function line(txt,y,height,color){
    ctx.save()
    const b=ctx.measureText(txt)
    ctx.translate(12,y);ctx.scale(1076/(b.actualBoundingBoxRight+b.actualBoundingBoxLeft),height/(b.actualBoundingBoxAscent+b.actualBoundingBoxDescent))
    ctx.fillStyle=color;ctx.fillText(txt,b.actualBoundingBoxLeft,b.actualBoundingBoxAscent);ctx.restore()
  }
  line('DHAKA',9,429,'#fff3d9');line('1212',457,461,'#fb4c21')
  let seed=1212
  const rand=()=>((seed=seed*16807%2147483647)/2147483647)
  ctx.globalCompositeOperation='destination-out'
  for(let j=0;j<18300;j++){
    const x=rand()*1100,y=rand()*932,w=rand()**6*6+.44
    ctx.fillStyle='rgba(0,0,0,'+(.08+rand()*.68)+')'
    ctx.fillRect(x,y,w,w*rand())
    if(j%9===0)for(let i=0;i<20;i++)ctx.fillRect(x+rand()*19,y+rand()*12,rand()*2.2,rand()*2.4)
  }
}
fonts.then(wordmark)
const particles=Array.from({length:80},()=>[Math.random(),Math.random(),Math.random()*1.6+.4])
function sparks(t){
  requestAnimationFrame(sparks)
  if(screen!=='menu'||matchMedia('(prefers-reduced-motion: reduce)').matches)return
  const c=$('embers'),ctx=c.getContext('2d')
  if(c.width!==innerWidth||c.height!==innerHeight){c.width=innerWidth;c.height=innerHeight}
  ctx.clearRect(0,0,c.width,c.height)
  ctx.fillStyle='#ffc078'
  for(const [u,v,r] of particles){
    const pct=(v+t*.000038*r)%1
    ctx.globalAlpha=Math.sin(pct*Math.PI)*.57
    ctx.beginPath()
    ctx.ellipse(u*c.width+pct*95+Math.sin(pct*8)*16,c.height*(1-pct),r*.55,r,.5,0,Math.PI*2);ctx.fill()
  }
}
requestAnimationFrame(sparks)
function applySettings(){
  applyDialogue(settings)
  for(const button of captionButtons)button.setAttribute('aria-pressed',String(button.value===settings.subtitle))
  localStorage.setItem('dhaka-settings',JSON.stringify(settings))
  $('mute').firstChild.innerHTML=icon(settings.mute?'silent':'sound')
  mixer.update(settings,game,screen==='play'&&!dialog)
  game?.applySettings()
}
applySettings()
document.addEventListener('pointerdown',()=>mixer.start(),{once:true})
document.addEventListener('click',e=>{if(e.target.closest('button'))mixer.effect('ui')})
$('mute').onclick=()=>{settings.mute=!settings.mute;applySettings()}
$('fullscreen').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
function menu(){
  game?.flight?.reset();game?.dining?.reset();game?.scanner?.dismiss()
  game?.friend?.close();game?.alap?.stopChat();game?.saveWallet?.()
  game?.outings?.recordRide(game.body)
  game?.footTalk?.reset();game?.rally?.reset()
  mixer.reset();screen='menu';dialog='';$('panel').hidden=$('hud').hidden=true
  $('menu').hidden=$('utilities').hidden=false
  $('story').querySelector('span').textContent=localStorage.getItem('dhaka-story')?'Continue story':'Play story'
  mixer.update(settings,game,false)
}
menu()
let garage
async function openGarage(){
  screen='loading'
  $('load').hidden=false
  $('loading').textContent='Opening the garage'
  $('load').querySelector('progress').value=55
  try{
    await fonts
    garage??=(await import('./garage.js')).createGarage($('showroom'),icon,menu,launch)
    garage.open()
    screen='garage'
    $('menu').hidden=$('utilities').hidden=true
  }catch(e){console.error(e);menu()}
  finally{$('load').hidden=true}
}
const sessions=new Map()
async function launch(story,loadout,metro=!story){
  mixer.start()
  screen='loading';$('load').hidden=false;$('utilities').hidden=true
  const report=(s,n)=>{
    $('loading').textContent=s;$('load').querySelector('progress').value=n
    // Yield to the browser without inserting fixed delays between stages.
    return globalThis.scheduler?.yield?.()??new Promise(r=>setTimeout(r,0))
  }
  try{
    await report('Starting the engine',6)
    await fonts
    const choice=metro?loadout??JSON.parse(localStorage.getItem('dhaka-garage')||'null'):null
    if(game)game.canvas.hidden=true
    game=sessions.get(metro)
    if(!game){
      const {createGame}=await import('./game.js')
      const firstPersona=story?JSON.parse(localStorage.getItem('dhaka-story')||'null')?.persona:choice?.persona
      game=await createGame({settings,report,mixer,panel,metro,firstPersona})
      sessions.set(metro,game)
      if(sessions.size===1)requestAnimationFrame(frame)
    }
    game.canvas.hidden=false
    game.applySettings()
    game.bindHud()
    await report(metro?'Joining Dhaka traffic':'Entering the story district',96)
    await game.reset(story,choice,
      ()=>report('Lighting the street',98))
    screen='play'
    $('menu').hidden=$('load').hidden=true;$('hud').hidden=false
    mixer.update(settings,game,true)
  }catch(e){
    console.error(e)
    $('load').innerHTML='<div><span>Could not start the game</span><small></small><button class="option">Reload</button></div>'
    $('load').querySelector('small').textContent=e.message
    $('load').querySelector('button').onclick=()=>location.reload()
  }
}
const pad=counterPad()
let last=0
function frame(time){
  const dt=Math.min(.075,(time-last)*.001)
  last=time
  if(screen==='play'&&document.hasFocus())pad(game,dialog,back,navigator.getGamepads?.().find(p=>p?.mapping==='standard'))
  if(screen==='play'&&!dialog)game.frame(dt)
  else if(dialog==='activities'&&(game?.outings?.companion||game?.outings?.teaScene))game.portrait(dt)
  requestAnimationFrame(frame)
}
$('story').onclick=()=>launch(true)
$('free').onclick=()=>launch(false)
$('districtPlay').onclick=()=>launch(false,null,false)
$('garage').onclick=openGarage
$('settings').onclick=()=>panel('settings')
const keys=[['W A S D','Drive or walk'],['← →','Turn camera on foot'],['J / Click','Punch'],['Z','Pick up / throw'],['Y','Sit on a campus bench'],['X','Grapple / release'],['A A / D D','Dodge'],['K','Hold to block'],['Shift','Sprint / boost'],['Space','Handbrake / jump in landmark grounds'],['F','Enter / exit / pull out driver'],['E','Interact / scan QR / open menu'],['Shift / Space','Fly higher / lower'],['X','Assisted landing'],['1 2 3','Switch character'],['G','Activities and transport'],['M','City map'],['P','আলাপ · Alap phone'],['O U I Y','Doors / boot / bonnet / windows'],['N','Headlights'],['W + X','Bike wheelie'],['C','Cycle camera'],['Q','Look back'],['L','Photo mode'],['R','Recover on road'],['H','Horn / bicycle bell'],['T','Toggle radio'],['B','Call a connection'],['V','Weather'],['Drag','Look around'],['Esc','Pause / back']]
function button(id,name,sym,primary=false){return '<button data-id="'+id+'" class="'+(primary?'primary':'')+'"><i>'+icon(sym)+'</i>'+name+'</button>'}
function panel(name){
  if(game?.flight?.active&&['activities','phone','map'].includes(name))return
  if(name==='activities'&&game?.alap?.busy)return game.alert('Finish your Alap route first · P')
  if(name==='map'&&game?.landmarks?.remote)return game.openActivities('stats')
  if((game?.shops?.inside||game?.bazaar?.inside||game?.fitting?.active)&&screen==='play')return
  if(name&&game?.footTalk?.active)game.footTalk.close()
  if(game?.traffic?.patrol?.detained&&['phone','activities','map'].includes(name))return
  if(game?.takeover.busy&&['phone','map'].includes(name))return
  if(dialog==='phone')game?.alap?.dismiss()
  if(dialog==='scanner'&&name!==dialog)game.scanner.dismiss()
  if(dialog==='dining'&&name!==dialog)game.dining.dismiss()
  if(dialog==='living'&&name!==dialog)game.living.sheet.dismiss()
  if(dialog==='activities'&&name!=='activities'&&game?.outings?.companion)game.stopPlaceVoice?.()
  game?.clearKeys()
  dialog=name
  const sheet=$('panel')
  sheet.hidden=!name
  mixer.update(settings,game,screen==='play'&&!name)
  if(!name)return
  if(name==='scanner')return game.scanner.render(sheet)
  if(name==='dining')return game.dining.render(sheet)
  if(name==='living')return game.living.sheet.render(sheet)
  let body='',title=name,wide=false
  if(name==='phone'&&game?.alap)return game.alap.render(sheet,()=>panel(''))
  if(name==='activities'&&game?.outings){
    game.outings.render(sheet,()=>panel(''));return
  }
  if(name==='pause'){
    title='Paused'
    body='<nav>'+button('resume','Resume','play',true)+(game.flight?.active?'':(game.outings?button('activities','Activities','map'):'')+(!game.onBoat&&!game.onTrain&&!game.heist.busy&&!game.viewfinder&&!game.takeover.busy?button('photo','Photo mode','camera'):'')+button('map','City map','map')+button('phone','Phone','phone'))+button('settings','Settings & controls','gear')+button('menu','Main menu','back')+'</nav>'
  }else if(name==='settings'){
    wide=true
    body='<div class="grid">'+[['volume','Master volume'],['music','Music volume'],['quality','Graphics',graphicsOptions(desktop)],['road','Road reflections',['Natural','Polished','Rain only','Off']],['exposure','Exposure'],['weather','Weather',weatherOptions],['festival','Festival',['Calendar','Ramadan','Eid','Boishakh','Eid-ul-Adha','Book Fair','Hartal','Cricket']],['subtitle','Subtitles',['English','বাংলা']],['backing','Text backing <output for="backing">'+settings.backing+'%</output>'],['dialogueSize','Dialogue text',['Standard','Large']],['dialogueView','Conversations',['Cinematic','High contrast','Minimal']],['camera','Camera',['Chase','Wide','Hood','Cockpit','First person']],['voices','Voice volume'],['mute','Sound',['On','Muted']]].map(([k,label,opt])=>'<label>'+label+(opt?'<select id="'+k+'">'+opt.map(v=>'<option '+((k==='mute'?(settings.mute?'Muted':'On'):k==='quality'?displayQuality(settings):settings[k])===v?'selected':'')+'>'+v+'</option>').join('')+'</select>':'<input id="'+k+'" type="range" min="0" max="100" value="'+settings[k]+'">')+'</label>').join('')+'</div><small>Controls</small><div class="grid">'+keys.map(([k,v])=>'<div class="instruction">'+v+'<kbd>'+k+'</kbd></div>').join('')+'</div>'
    if(desktop)body=body.replace('<small>Controls</small>','<p>Ultra+ · 4096 px shadows, sharper reflections, longer street detail and contact shading. For powerful desktop GPUs.</p><small>Controls</small>')
    if(screen==='menu'&&localStorage.getItem('dhaka-story'))body+='<button class="option" data-id="restart">Restart story</button>'
  }else if(name==='restart'){
    title='Start over?';body='<p>This replaces your story checkpoint. Your settings will stay the same.</p><nav>'+button('new','Start new story','play',true)+button('settings','Cancel','back')+'</nav>'
  }else if(name==='map'){
    title=game.city?'Dhaka':'Story district';wide=true
    body='<canvas id="cityMap" width="1350" height="890"></canvas><p id="mapInfo"></p>'
  }else if(name==='phone'){
    title='খবর  •  Feed'
    body=game.feed()+'<nav>'+(game.delivery?button('cancelJob','Cancel delivery','close'):'')+button('call','Call a connection','phone',true)+button('resume','Back to the street','back')+'</nav>'
  }
  sheet.innerHTML='<div class="sheet '+(wide?'wide':'')+'"><header><div><small>DHAKA &nbsp;1212</small><h2>'+title+'</h2></div><button class="round" aria-label="Back" data-id="back">'+icon('close')+'</button></header>'+body+'</div>'
  sheet.querySelectorAll('input,select').forEach(el=>el.oninput=()=>{
    if(el.id==='quality')selectQuality(settings,el.value,desktop)
    else settings[el.id]=el.id==='mute'?el.value==='Muted':el.type==='range'?+el.value:el.value
    applySettings()
    if(el.id==='backing')sheet.querySelector('output[for=backing]').value=settings.backing+'%'
  })
  if(name==='map'&&game.city)sheet.firstChild.classList.add('atlasSheet')
  if(name==='map')game.drawMap($('cityMap'),$('mapInfo'))
  sheet.querySelectorAll('button[data-id]').forEach(btn=>btn.onclick=()=>{
    const v=btn.dataset.id
    if(!v)return
    if(v==='back')back()
    else if(v==='resume')panel('')
    else if(v==='photo'){panel('');game.photo.start()}
    else if(v==='menu')menu()
    else if(v==='new'){localStorage.removeItem('dhaka-story');panel('');launch(true)}
    else if(v==='cancelJob'){game.shops.cancel();panel('');game.alert('Delivery cancelled')}
    else if(v==='call'){panel('');game.call()}
    else panel(v)
  })
}
function back(){panel(dialog==='settings'&&screen==='play'?'pause':dialog==='restart'?'settings':'')}
window.addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey&&!(game?.flight?.active&&e.code.startsWith('Control'))||e.altKey||screen==='loading')return
  const code=e.code
  if(!e.repeat)mixer.start()
  if(screen==='garage'){garage.key(e);return}
  if(screen==='play'&&game.photo.active){e.preventDefault();if(!e.repeat||['KeyW','KeyS','KeyA','KeyD','Equal','Minus'].includes(code))game.photo.input(code);return}
  if(dialog){
    if(dialog==='scanner'&&game.scanner.input(e)){e.preventDefault();return}
    if(dialog==='dining'&&game.dining.menuKey(e)){e.preventDefault();return}
    if(dialog==='living'&&game.living.sheet.key(e)){e.preventDefault();return}
    if(['INPUT','TEXTAREA'].includes(e.target.tagName)&&code!=='Escape')return
    if(dialog==='activities'&&!e.repeat&&game.outings.input(e)){e.preventDefault();return}
    if(dialog==='phone'&&code==='Escape'&&game?.alap?.back())return
    if(code==='Escape'||(dialog==='map'&&code==='KeyM')||(dialog==='phone'&&code==='KeyP')){e.preventDefault();back()}
    return
  }
  if(screen==='menu'){
    if(code==='ArrowUp'||code==='ArrowDown'){
      e.preventDefault();selected=(selected+(code==='ArrowDown'?1:-1)+menuButtons.length)%menuButtons.length
      menuButtons[selected].focus();mixer.effect('ui')
    }
    if(code==='Enter'&&!document.activeElement.matches('button')){e.preventDefault();menuButtons[selected].click()}
  }else{
    e.preventDefault()
    if(e.repeat)return
    if(game.shops?.inside||game.bazaar?.inside||game.footTalk?.active||game.lane?.panel||game.fitting?.active){game.input(code,true);return}
    if((game.takeover.busy||game.roofHop?.active)&&code!=='Escape')return
    if((game.flight?.active||game.ferry?.active)&&code!=='Escape'){game.input(code,true);return}
    if((game.transit?.riding||game.friend?.riding)&&code!=='Escape'){if(['KeyC','KeyE'].includes(code)||code==='KeyQ'&&game.transit?.connection)game.input(code,true);return}
    if(code==='KeyL')game.photo.start()
    else if(code==='Escape')panel('pause')
    else if(code==='KeyM')panel('map')
    else if(code==='KeyP')panel('phone')
    else game.input(code,true)
  }
})
window.addEventListener('keyup',e=>game?.input(e.code,false))
window.addEventListener('pagehide',()=>game?.outings?.recordRide(game.body))
window.addEventListener('blur',()=>{game?.clearKeys();if(screen==='play'&&!dialog&&!game.photo.active)panel('pause')})
document.addEventListener('visibilitychange',()=>mixer.update(settings,game,screen==='play'&&!dialog&&!game?.photo.active))
