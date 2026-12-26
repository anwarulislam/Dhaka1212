import {dist,distanceLabel} from './routes.js'

// A small, optional introduction at the tea house. There is no extra save
// flag: the lane already remembers both meeting Jui and reading her card.
export const digits=value=>String(value).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d])
export const banglaDistance=label=>digits(label.replace('km','কিমি').replace('m','মি'))
export function invitationStart(){
  let armed=false,walked=false,point=null
  function begin(){
    armed=true
    walked=false
    point=null
  }
  function update(g,jui){
    if(!armed)return
    const lane=g.ledger.lane,foot=g.type==='foot'
    if(g.story||g.waypoint||g.delivery||g.heat||g.knockedOut||g.fighting||g.blocking||
      g.traffic.patrol?.detained||g.alap?.busy||g.outings?.busy||g.dining?.seated||
      g.flight?.active||g.friend?.riding||g.transit?.active||g.rally?.run||g.seat||g.shops?.inside||
      lane.wedding.met||lane.people.jui.met||jui?.key!=='hook'||!jui.b.visible||
      !foot&&(g.type!=='bike'||walked||Math.abs(g.speed)>.85)||
      dist(g.pos,jui.b.position)>(point?6:4.8)){
      armed=false
      point=null
      return
    }
    walked=foot
    point=jui.b.position
  }
  return {begin,update,get point(){return point}}
}

export function directions(metres,available,stamp){
  const distance=distanceLabel(metres)
  return [(available?'এখন':digits(stamp))+' · '+banglaDistance(distance),
    (available?'Now':stamp)+' · '+distance]
}
