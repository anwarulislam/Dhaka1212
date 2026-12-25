import {CanvasTexture,Mesh,MeshBasicMaterial,PlaneGeometry,SRGBColorSpace} from 'three'
import {cityRound,games,advanceRound,playRound,settleRound,pigments,basketValue,sellFish,species,price} from './city-games-state.js'
import {drawRound,artwork} from './city-game-art.js'
import './city-games.css'

const retry={kite:'Fly again',umpire:'New appeals',fish:'Fish again',paint:'New design',concert:'Book another show'}
const name='Custom rickshaw artwork'
const panel=new PlaneGeometry(.948,.521)
const paintCache=new Map()
function finish(p){
  const key=[p.paint,p.motif,p.trim].join('-')
  if(!paintCache.has(key)){
    const canvas=document.createElement('canvas')
    canvas.width=800;canvas.height=440
    artwork(canvas.getContext('2d'),p)
    const map=new CanvasTexture(canvas)
    map.colorSpace=SRGBColorSpace
    paintCache.set(key,new MeshBasicMaterial({map}))
  }
  return paintCache.get(key)
}
export function createCityGames(g){
  let keys,request
  function mount(car){
    const art=g.ledger?.games?.art
    if(car?.type!=='rickshaw'||!art)return
    const body=car.obj.userData.motor.sprung
    const material=finish(art)
    const old=body.getObjectByName(name)
    if(old)old.material=material
    else{
      const work=new Mesh(panel,material)
      work.name=name
      work.position.set(0,.959,1.179)
      body.add(work)
    }
    car.paint=parseInt(pigments[art.paint][1].slice(1),16)
    car.obj.userData.setPaint(car.paint)
  }
  function dismiss(){
    keys?.abort()
    if(request!=null)cancelAnimationFrame(request)
    keys=request=null
  }
  function render(sheet,back,close,id){
    dismiss()
    const book=g.ledger.games,day=g.clock.ordinal
    const [title,bn,area,pay]=games[id]
    const timed=id==='kite'||id==='umpire'
    let round=cityRound(id,book,g.clock),running=!timed,last,paused=false
    keys=new AbortController()
    sheet.innerHTML='<div class="city-match" data-round="'+id+'">'+
      '<header><div><small>'+bn+' &nbsp; / &nbsp; '+area+'</small><h2>'+title+'</h2></div>'+
      '<button data-leave>← City life</button></header>'+
      '<div class="cg-body"><div class="cg-image"><canvas width="800" height="440" aria-label="'+title+'"></canvas>'+
      '<input type="range" min="0" max="1000" step="5" aria-label="Scrub appeal replay" hidden></div>'+
      '<div class="cg-desk"><small data-prize></small><strong></strong><p role="status"></p>'+
      '<div class="cg-actions"></div><div class="cg-market" hidden><small></small><button data-sell></button></div>'+
      '<button data-pause hidden>Pause</button></div></div></div>'
    sheet.scrollTop=0
    const root=sheet.firstChild,q=s=>root.querySelector(s),canvas=q('canvas'),ctx=canvas.getContext('2d')
    const text=q('p'),score=q('strong'),prize=q('[data-prize]'),pause=q('[data-pause]'),market=q('.cg-market')
    const sell=q('[data-sell]'),scrub=q('input')
    const buttons=Array.from({length:5},(_,i)=>{
      const b=document.createElement('button')
      b.innerHTML='<kbd>'+(i+1)+'</kbd><span></span>'
      b.onclick=()=>act(i)
      q('.cg-actions').append(b)
      return b
    })
    const put=(node,value)=>{if(node.textContent!==value)node.textContent=value}
    const canPause=()=>id==='kite'||id==='fish'&&round.phase!=='ready'||id==='umpire'&&round.replay>0
    const full=()=>book.basket.reduce((a,b)=>a+b)>=5
    function draw(){
      if(round.end&&!round.settled){
        settleRound(g,round)
        if(id==='paint'){
          mount(g.body)
          if(g.body!==g.lastRide)mount(g.lastRide)
        }
      }
      drawRound(ctx,round)
      const reward=book.paid[id]===day?'Daily prize claimed':pay?'First win   ·   ৳'+pay:'First catch   ·   +8 rep'
      put(prize,reward+'   /   Wallet ৳'+g.cash)
      put(score,round.end?(round.win?(id==='paint'?'Panel saved':id==='fish'?'Catch landed':'Event won'):'Try again'):round.status())
      const blocked=id==='fish'&&!round.end&&round.phase==='ready'&&full()
      put(text,blocked?'Basket full. Sell your catch to cast again.':round.message)
      const actions=round.end?[retry[id]]:!running?[id==='kite'?'Launch kite':'Watch replay']:round.actions()
      buttons.forEach((b,i)=>{
        b.hidden=i>=actions.length
        if(b.hidden)return
        put(b.lastChild,actions[i])
        b.disabled=paused||blocked||!!(!round.end&&running&&round.disabled?.(i))
      })
      pause.hidden=!running||round.end||!canPause()
      put(pause,paused?'Resume':'Pause')
      scrub.hidden=id!=='umpire'||!running||round.ruled
      if(!scrub.hidden)scrub.value=Math.round(1000*round.phase)
      if(id==='fish'){
        market.hidden=false
        const value=basketValue(book,day)
        put(market.firstChild,species.map((n,i)=>book.basket[i]+' '+n+' ৳'+price(i,day)).join('   /   '))
        sell.disabled=!value||round.phase!=='ready'&&!round.end
        put(sell,value?'Sell basket   ·   ৳'+value:'Empty basket')
      }
    }
    function act(i){
      if(buttons[i]?.disabled||buttons[i]?.hidden)return
      if(round.end){
        round=cityRound(id,book,g.clock)
        running=!timed
      }else if(!running)running=true
      else playRound(round,i)
      draw();animate()
    }
    function tick(now){
      request=null
      if(!root.isConnected||sheet.hidden)return dismiss()
      const elapsed=Math.max(0,Math.min(.1,(now-last)/1000))
      last=now
      advanceRound(round,elapsed)
      draw()
      if(!round.end&&!paused&&canPause())request=requestAnimationFrame(tick)
    }
    function animate(){
      if(request!=null)cancelAnimationFrame(request)
      request=null
      if(running&&!paused&&!round.end&&canPause()){
        last=performance.now()
        request=requestAnimationFrame(tick)
      }
    }
    scrub.oninput=()=>{
      round.replay=0;round.phase=+scrub.value/1000
      paused=false;draw();animate()
    }
    sell.onclick=()=>{
      const payment=sellFish(g)
      if(payment)round.message='Sold the basket at Sadarghat for ৳'+payment+'.'
      draw()
    }
    pause.onclick=()=>{paused=!paused;draw();animate()}
    q('[data-leave]').onclick=()=>{dismiss();back()}
    const options={signal:keys.signal}
    window.addEventListener('blur',()=>{if(!pause.hidden&&!paused)pause.click()},options)
    window.addEventListener('keydown',e=>{
      if(e.altKey||e.ctrlKey||e.metaKey||e.repeat)return
      if(/^Digit[1-5]$/.test(e.code)){
        e.preventDefault();act(Number(e.code.at(-1))-1)
      }
    },options)
    draw();animate()
    buttons[0].focus({preventScroll:true})
  }
  return {render,mount,dismiss,reset:dismiss,back:()=>false}
}
