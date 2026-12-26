import {clubs,award} from './adda-games-club.js'
import './adda-games.css'

const score=(game)=>'You  '+game.player+'   –   '+game.rivalScore+'  '+game.rival
const keyMap={ArrowLeft:'KeyA',ArrowRight:'KeyD',ArrowDown:'KeyS',ArrowUp:'KeyW'}
const header=(name,label)=>'<header><div><small>আলাপ &nbsp; / &nbsp; '+label+'</small><h2>'+name+'</h2></div>'+
  '<button data-return>← '+(name==='Para Club'?'Alap':'Games')+'</button></header>'

export function createAddaGames(g){
  let root,leave,controller,request,playing=false
  function cleanup(){
    controller?.abort()
    if(request!=null)cancelAnimationFrame(request)
    controller=request=null;playing=false
  }
  function dismiss(){cleanup();root=null;leave=null}
  function back(){
    if(!root)return false
    if(playing)home()
    else {const close=leave;dismiss();close()}
    return true
  }
  function show(html){
    root.innerHTML='<div class="adda">'+html+'</div>'
    root.querySelector('[data-return]').onclick=back
    root.scrollTop=0
  }
  const entry=id=>g.ledger?.events?.['adda-'+id]
  const paid=id=>entry(id)?.day===g.clock.ordinal
  function home(){
    cleanup()
    show(header('Para Club','পাড়া ক্লাব')+
      '<p>Play for cash and reputation. Each event pays out on your first win of the day.</p><div class="adda-list"></div>')
    const list=root.querySelector('.adda-list')
    for(const [id,item] of Object.entries(clubs)){
      const game=item.make(),button=document.createElement('button')
      button.dataset.game=id
      button.style.setProperty('--team',item.color)
      button.innerHTML='<canvas width="800" height="440"></canvas><div><small>'+item.bn+' &nbsp;·&nbsp; '+item.area+'</small>'+
        '<strong>'+game.title+'</strong><span>vs '+game.rival+' &nbsp; · &nbsp; Best '+(entry(id)?.score||0)+'</span></div>'+
        '<b>'+(paid(id)?'Played':'৳'+game.prize)+'</b>'
      list.append(button)
      game.draw(button.querySelector('canvas').getContext('2d'))
      button.onclick=()=>play(id)
    }
    list.firstChild.focus({preventScroll:true})
  }
  function play(id){
    cleanup()
    playing=true
    const info=clubs[id],game=info.make()
    const controls=game.actions.map((label,i)=>'<button data-action="'+i+'"><kbd>'+(i+1)+'</kbd>'+label+'</button>').join('')
    show(header(game.title,info.bn+' &nbsp; / &nbsp; '+info.area)+
      '<div class="adda-match"><div class="adda-court"><canvas width="800" height="440"></canvas>'+
      '<div class="adda-overlay"><strong>'+game.title+'</strong><span>'+(paid(id)?'Practice match':'Win ৳'+game.prize+' and 12 reputation')+'</span>'+
      '<button data-start>Play &nbsp; →</button></div></div>'+
      '<aside><b></b><output></output><p>'+game.help+'</p><div class="adda-actions">'+controls+'</div>'+
      '<small>Use the buttons or number keys</small></aside></div>')
    const q=s=>root.querySelector(s),pad=q('canvas'),c=pad.getContext('2d')
    const overlay=q('.adda-overlay'),points=q('aside b'),status=q('output')
    const keys=new Set(),buttons=[...root.querySelectorAll('[data-action]')]
    controller=new AbortController()
    const options={signal:controller.signal}
    let started=false,before,acc=0
    function paint(){
      const tally=score(game),note=game.status()
      if(points.textContent!==tally)points.textContent=tally
      if(status.textContent!==note)status.textContent=note
      buttons.forEach((button,i)=>{
        const disabled=!started||game.finished||game.enabled&&!game.enabled(i)
        if(button.disabled!==!!disabled)button.disabled=!!disabled
      })
      game.draw(c)
    }
    function finish(){
      controller.abort()
      const prize=award(g,id,game)
      overlay.hidden=false
      overlay.querySelector('strong').textContent=game.won?'You won!':game.drawn?'Draw':game.rival+' won'
      overlay.querySelector('span').textContent=prize?'৳'+prize+' paid  ·  +12 reputation':game.won?'Today’s prize was already claimed':score(game)
      const again=q('[data-start]')
      again.textContent='Rematch';again.onclick=()=>play(id);again.focus({preventScroll:true})
    }
    function frame(now){
      if(!pad.isConnected||root.hidden){cleanup();return}
      acc+=Math.min(.09,(now-before)*.001);before=now
      while(acc>=1/120&&!game.finished){game.step(1/120,keys);acc-=1/120}
      paint()
      if(game.finished)finish()
      else request=requestAnimationFrame(frame)
    }
    function start(){
      if(started)return
      started=true;overlay.hidden=true;before=performance.now()
      request=requestAnimationFrame(frame)
    }
    const action=i=>{if(started&&!game.finished&&i>=0&&i<game.actions.length)game.act(i)}
    for(const b of buttons)b.onclick=()=>action(+b.dataset.action)
    function point(e){
      const r=pad.getBoundingClientRect()
      game.point?.((e.clientX-r.left)*800/r.width,(e.clientY-r.top)*440/r.height)
    }
    pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);point(e)}
    pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId))point(e)}
    pad.onlostpointercapture=()=>game.release?.()
    window.addEventListener('keydown',e=>{
      if(e.altKey||e.ctrlKey||e.metaKey)return
      const code=keyMap[e.code]||e.code
      if(!['KeyW','KeyA','KeyS','KeyD','Space','Digit1','Digit2','Digit3','Digit4'].includes(code))return
      e.preventDefault()
      if(e.repeat)return
      if(!started){if(code==='Space')start();return}
      if(code==='Space')action(id==='pool'||id==='snooker'?3:0)
      else if(code.startsWith('Digit'))action(+code.at(-1)-1)
      else keys.add(code)
    },options)
    window.addEventListener('keyup',e=>keys.delete(keyMap[e.code]||e.code),options)
    window.addEventListener('blur',()=>{keys.clear();game.release?.()},options)
    paint()
    q('[data-start]').onclick=start
    q('[data-start]').focus({preventScroll:true})
  }
  return {render(container,close){root=container;leave=close;home()},dismiss,back}
}
