import {newMoholla} from './moholla-state.js'
import {findAction} from './moholla-play.js'
import {district} from './moholla-world.js'
import {neighbourhoodMenu} from './moholla-menu.js'
import './moholla.css'

export function createMoholla(g,scene){
  const place=district(g,scene),menu=neighbourhoodMenu(g)
  function update(dt){
    if(g.ledger&&!g.ledger.moholla)g.ledger.moholla=newMoholla()
    place.update(dt)
  }
  function prompt(){
    const option=findAction(g)
    return option?['E',option.text]:null
  }
  function interact(){
    const option=findAction(g)
    if(!option)return
    const m=g.ledger.moholla,before=m.shower
    const message=option.run()
    if(before!==m.shower)place.shower()
    if(message)g.alert(message,option.text.startsWith('Lecture')?10:5)
    update(0)
  }
  function reset(){menu.dismiss();place.reset()}
  return {...menu,reset,update,prompt,interact,blocked:place.blocked}
}
