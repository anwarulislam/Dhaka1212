import './flashmob.css'

const clock=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(Math.floor(s%60)).padStart(2,'0')
export const verdict=views=>views>=1e6?'All of Dhaka has seen it':views>=25e4?'Trending across the city':views>=3e4?'Doing the rounds on campus':'A bit shaky, but your friends love it'

// The phone screen while filming, the clip's result and the short cut to
// black. Without a page, as in the tests, every call is a no-op.
export function createFilmUI(){
  if(typeof document==='undefined'||!document.getElementById?.('hud')?.append)
    return {film(){},tape(){},card(){},black(){},update(){},reset(){}}
  const make=(id,html)=>{
    const el=document.createElement('div')
    el.id=id;el.hidden=true;el.innerHTML=html
    return el
  }
  const frame=make('fmFilm','<b>REC <span>00:00</span></b><div><small>Keep the dancers in the middle</small><u><s></s></u></div><i class="left">‹</i><i class="right">›</i>')
  const card=make('fmCard','<div class="fm-print"></div><div><small>Alap · NSU flashmob</small><strong></strong><span>views</span><p></p><em></em></div>')
  const black=make('fmBlack','')
  card.setAttribute('role','status')
  const hud=document.getElementById('hud')
  hud.append(frame,card)
  document.body.append(black)
  const find=(el,q)=>el.querySelector(q)
  let result=null,age=0,shown=''
  function text(el,value){if(el.textContent!==value)el.textContent=value}
  function reset(){result=null;frame.hidden=card.hidden=black.hidden=true;black.classList.remove('on');hud.classList.remove('fm-filming')}
  return {
    film(on){frame.hidden=!on;hud.classList.toggle('fm-filming',on);if(on)card.hidden=true},
    tape({seconds,good,side,score}){
      text(find(frame,'b span'),clock(seconds))
      frame.classList.toggle('good',good>.6)
      find(frame,'.left').style.opacity=side>0?1:0
      find(frame,'.right').style.opacity=side<0?1:0
      find(frame,'s').style.width=Math.round(score*100)+'%'
    },
    card(value){
      result=value;age=0;shown=''
      card.hidden=!value
      if(!value)return
      const print=find(card,'.fm-print')
      print.replaceChildren(...value.print?[value.print]:[])
      print.hidden=!value.print
      text(find(card,'strong'),'0')
      text(find(card,'p'),verdict(value.views))
      text(find(card,'em'),[value.gain?'+'+value.gain+' followers':'Already counted today',value.record?'Your best clip':''].filter(Boolean).join('  ·  '))
    },
    black(on,now){
      black.hidden=false
      black.style.transitionDuration=now?'0s':''
      // Read the size once so the browser starts from the clear state.
      void black.offsetWidth
      black.classList.toggle('on',on)
    },
    update(dt){
      if(!result)return
      age+=dt
      const u=Math.min(1,age/3.2),count=Math.round(result.views*(1-(1-u)**3)).toLocaleString('en-US')
      if(count!==shown)text(find(card,'strong'),shown=count)
      if(age>11){result=null;card.hidden=true}
    },
    reset
  }
}
