import {formatTurn} from './navigation-turns.js'

const arrows={
  straight:'M12 21V3m-7 7 7-7 7 7',
  left:'M19 21v-8a5 5 0 0 0-5-5H4m5-5L4 8l5 5',
  right:'M5 21v-8a5 5 0 0 1 5-5h10m-5-5 5 5-5 5',
  uturn:'M19 21V9a6 6 0 0 0-12 0v10m-5-5 5 5 5-5',
  arrive:'M6 21V3m0 1h13l-3 5 3 5H6',
  blocked:'M3 7h18v8H3zM6 15v5m12-5v5M6 14l4-6m3 6 4-6'
}

// The two game sessions share the page, and bind again after going to menu.
export function bindDirections(){
  let stack=document.getElementById('trip')
  if(!stack){
    const mission=document.getElementById('mission')
    stack=document.createElement('div')
    stack.id='trip'
    mission.before(stack)
    stack.append(mission)
    stack.insertAdjacentHTML('beforeend','<div id="routeSign" hidden><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.7"><path/></svg><div><b></b><span></span></div></div>')
  }
  const sign=stack.querySelector('#routeSign'),arrow=sign.querySelector('path')
  const action=sign.querySelector('b'),road=sign.querySelector('span')
  stack.classList.remove('guiding')
  sign.hidden=true
  let last,language,suffix,recalculated
  return (nav,bn)=>{
    const cue=nav?.next,blocked=nav?.blocked
    if(!blocked&&!cue){
      if(!sign.hidden){stack.classList.remove('guiding');sign.hidden=true}
      last=null
      return
    }
    if(!sign.hidden&&last===cue&&language===bn&&recalculated===nav.offRoute&&suffix===blocked)return
    last=cue;language=bn;recalculated=nav.offRoute;suffix=blocked
    const turn=blocked?'blocked':cue.turn
    if(sign.hidden){stack.classList.add('guiding');sign.hidden=false}
    sign.lang=bn?'bn':'en'
    if(sign.dataset.turn!==turn){
      sign.dataset.turn=turn
      arrow.setAttribute('d',arrows[turn])
    }
    sign.toggleAttribute('data-now',!!cue&&cue.metres<=8&&['left','right','uturn'].includes(turn))
    action.textContent=blocked?(bn?'রাস্তা বন্ধ':'Route closed'):formatTurn(cue,bn)
    road.textContent=blocked?(bn?'মানচিত্র দেখুন':'Check the map'):
      nav.offRoute?(bn?'পথ বদলেছে':'Rerouted'):cue.street[bn?'bn':'en']
  }
}
