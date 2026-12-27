import {schedule} from './line-demand.js'
import {about,exits} from './metro-transfers.js'
// Kept in the phone so both driving and riding use the same service data.
export function busGuide(g,api,{row,sub,note}){
  let run,from,pole,open=false
  const net=()=>g.city.busNetwork
  const km=d=>d>1000?(d/1000).toFixed(1)+' km':Math.round(d)+' m'
  // The metro station somebody can change to at this stop.
  const rail=()=>pole&&g.transit?.changes?.rail(pole)
  const change=t=>t?row('rail','মেট্রোরেল · Metro Rail','Change at '+t.station.name+' · Exit '+exits[t.letter][0]+', '+about(t.metres)+' m','↗'):''
  function render(){
    if(!run&&pole)return sub('বাস স্টপ · '+pole.stop.name)+note('Select the bus going your way.')+
      pole.calls.map(({run,stop},i)=>row('board:'+i,run.board.bn+' · '+run.board.name,schedule(g,run.board,stop)+stop.name+' → '+run.board.to,'Board')).join('')+change(rail())+
      row('buses','City directory','See all directions and stops')
    if(!run)return sub('বাস রুট · City bus services')+note('Pick a direction and starting stop. Game times are simulated. Ride now or drive four stops.')+
      net().runs.filter(r=>r.board.direction===1).map(({board:b,stops})=>
        row('line:'+b.variant,b.bn+' · '+b.name,b.from+' → '+b.to+' · via '+b.via,stops.length+' stops')).join('')
    const {board:b,stops}=run
    const closest=net().near(g.pos,1,[run])[0].stop
    const title=sub(b.bn+' · '+b.name)+note(b.fromBn+' → '+b.toBn+' · '+b.from+' → '+b.to)+
      (b.id==='balaka'?note('Mill Gate is the edge of this map. The real service continues towards Gazipur.'):'')
    if(!from)return title+row('flip','Reverse direction','Towards '+b.from,'⇄')+sub('Board at')+stops.map((s,i)=>
      row('from:'+i,s.bn+' · '+s.name,(i===0?'Origin · ':i===stops.length-1?'Terminus · ':s===closest?'Nearest stop · ':'')+(i<stops.length-1?schedule(g,b,s):'')+km(Math.hypot(g.pos.x-s.x,g.pos.z-s.z))+' away',String(i+1))).join('')
    return title+row('pinbay','Find '+from.name,'Set a waypoint to this stop','↗')+
      (from.index<=stops.length-4?row('drivebus','Drive · '+from.name,'Collect fares through '+stops[from.index+3].name,'4 stops'):'')+
      (from.index===stops.length-1?row('flip','Terminus · Reverse','Travel towards '+b.from,'⇄'):sub('Ride from '+from.name+' to'))+
      stops.slice(from.index+1).map(s=>{
        const trip=net().passenger(run,from,s)
        return row('passenger:'+s.index,s.bn+' · '+s.name,km(s.at-from.at)+' · '+(s.index-from.index)+' stops',trip?'৳'+trip.cost.bus:'Closed',!trip)
      }).join('')
  }
  function act(key,id,go,close){
    if(key==='buses'){open=true;run=from=pole=null;return}
    if(key==='board'){run=pole.calls[id].run;from=pole.calls[id].stop;return}
    if(key==='line'){run=net().find(id);return}
    if(key==='flip'){run=net().find(run.board.variant,-run.board.direction);from=null;return}
    if(key==='from'){from=run.stops[Number(id)];return}
    if(key==='rail'){const t=rail();return t&&go({...t.gate.at(-.3,-1.5),name:t.station.name+' metro'})}
    if(key==='pinbay')return go({...from.kerb,name:run.board.name+' · '+from.name})
    const message=key==='drivebus'?g.transit.startBus(run,from):api.hire(net().passenger(run,from,run.stops[Number(id)]),'bus')
    if(!message)close()
    return message
  }
  function back(){if(pole&&run)run=from=null;else if(from)from=null;else if(run)run=null;else open=false}
  return {render,act,back,atStop(p){pole=p;run=from=null;open=true},reset:()=>{open=false;pole=null},get open(){return open}}
}
