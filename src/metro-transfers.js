// Changing at a metro station: the buses that leave within a short walk of its
// doors, and by which exit. Where no line of this map comes near, the nearest
// stop is named with its distance, so that nobody goes looking for one.
import {groupBays} from './bus-stands.js'
import {schedule} from './line-demand.js'
import {bangla} from './metro-stations.js'

export const nearby=450
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export const about=metres=>Math.max(10,Math.round(metres/10)*10)
export const exits=[['A','ক'],['B','খ']]
// The letters of the signs: exit A lies on the side of positive p.
const letterOf=gate=>gate.side>0?0:1
const closer=(gates,p)=>gates.reduce((a,b)=>gap(b.door,p)<gap(a.door,p)?b:a)

// The closest stop of every line and direction, in order of the walk.
export function transfersAt(station,poles){
  const best=new Map()
  for(const pole of poles){
    if(!pole.calls.length)continue
    const gate=closer(station.gates,pole),metres=gap(gate.door,pole)
    for(const {run,stop} of pole.calls){
      const key=run.board.variant+run.board.direction
      if(!(best.get(key)?.metres<=metres))best.set(key,{run,stop,pole,gate,metres,letter:letterOf(gate)})
    }
  }
  const all=[...best.values()].sort((a,b)=>a.metres-b.metres),near=all.filter(t=>t.metres<=nearby)
  return {near,far:near.length?null:all[0]||null}
}
// Worked out once for a network, for the ticket sheet and the board in the hall.
const nets=new WeakMap()
export function connections(net,station){
  if(!net)return {near:[],far:null}
  if(!nets.has(net))nets.set(net,{poles:groupBays(net),known:new Map()})
  const {poles,known}=nets.get(net)
  if(!known.has(station.id))known.set(station.id,transfersAt(station,poles))
  return known.get(station.id)
}
// The other way round: the station somebody at a bus stop can change to.
export function railAt(stations,pole){
  let best=null
  for(const station of stations){
    const gate=closer(station.gates,pole),metres=gap(gate.door,pole)
    if(metres<=nearby&&!(best?.metres<=metres))best={station,gate,metres,letter:letterOf(gate)}
  }
  return best
}

// Two lines for the board in the hall, one in each language: for every exit
// where its buses go, the closest two, and how far their stop is.
export function boardLines({near,far}){
  if(!near.length)return far?
    ['কাছের বাস স্টপ: '+far.stop.bn+'  ·  পথ '+exits[far.letter][1]+', '+bangla(about(far.metres))+' মিটার','Nearest bus stop: '+far.stop.name+'  ·  Exit '+exits[far.letter][0]+', '+about(far.metres)+' m']:null
  const bn=[],en=[]
  for(const letter of [0,1]){
    const ends=[]
    for(const t of near)if(t.letter===letter&&!ends.some(e=>e.run.board.to===t.run.board.to))ends.push(t)
    if(!ends.length)continue
    const two=ends.slice(0,2)
    bn.push('পথ '+exits[letter][1]+': '+two.map(t=>t.run.board.toBn+' '+bangla(about(t.metres))+' মি').join(', '))
    en.push('Exit '+exits[letter][0]+': '+two.map(t=>t.run.board.to+' '+about(t.metres)+' m').join(', '))
  }
  return ['বাস  ·  '+bn.join('  ·  '),'Buses  ·  '+en.join('  ·  ')]
}

export function createTransfers(g,stations){
  const L=(bn,en)=>g.settings?.subtitle==='বাংলা'?bn:en,of=station=>connections(g.city.busNetwork,station)
  const way=t=>'Exit '+exits[t.letter][0]+', '+about(t.metres)+' m to the '+t.stop.name+' stop'
  function cards(station){
    const {near,far}=of(station)
    if(far)return [{id:'change-0',label:'Nearest bus stop  ·  '+far.stop.name,tag:'↗',
      description:far.stop.bn+'  ·  No bus of this map stops at the station  ·  Exit '+exits[far.letter][0]+', '+about(far.metres)+' m'}]
    return near.slice(0,6).map((t,i)=>{
      const {board}=t.run,[wait,room]=schedule(g,board,t.stop).split(' · '),due=wait&&(wait==='Due'?'bus due now':'next bus in '+wait)+'  ·  '+room.toLowerCase()
      return {id:'change-'+i,label:'Bus to '+board.to+'  ·  '+board.name,tag:'↗',description:board.toBn+'  ·  '+way(t)+(due?'  ·  '+due:'')}
    })
  }
  const pick=(station,id)=>{
    const {near,far}=of(station),i=Number(id.slice(7))
    return near[i]||(i===0?far:null)
  }
  const pin=t=>{
    g.waypoint=g.target={x:t.pole.x,z:t.pole.z,name:t.run.board.name+' to '+t.run.board.to,bn:t.run.board.bn+' · '+t.run.board.toBn,change:true}
    g.pathTime=0
  }
  // Nobody walks past the stop: once there, the pin has done its work.
  function update(){
    const to=g.waypoint
    if(to?.change&&g.pos.y<.5&&gap(to,g.pos)<3.4){g.waypoint=g.target=null;g.pathTime=0}
  }
  return {of,cards,pick,pin,update,
    hint:t=>L(t.run.board.toBn+'গামী বাস  ·  পথ '+exits[t.letter][1]+', '+bangla(about(t.metres))+' মিটার','Bus to '+t.run.board.to+'  ·  '+way(t)),
    rail:pole=>railAt(stations,pole)}
}
