// People with a body of their own along Manik Mia Avenue and in the July
// museum. Nobody here stands for a real person. Each one follows a small
// script, a generator that says where to go next and how long to stay.
import {createPerson,hashOf} from './hall-crowd.js'

const women=[4,7,8,11],men=[3,6,10,13]
// Everyday colours. Nobody dresses for a festival to go to a museum.
const cloth=[0x5f7f8f,0xa3574a,0xd8cfb8,0x4f6f5a,0x8a6f9a,0xc79a5a,0x3f556f,0xb9b4a6,0x7a4f4f,0x6f8a7a,0xd4b9a4,0x4a4f5a]
export function lookFor(id,female){
  const h=hashOf(id),list=(female??h%2===0)?women:men
  return [list[(h>>>3)%list.length],cloth[(h>>>7)%cloth.length],(h>>>11)%3===0?2:0]
}

// `parent` is a group in the frame the scripts use, `ground` the height of the
// floor there. `script` yields {go,to,speed}, {wait} or {spot}.
export function createVisitors(parent,ground){
  const list=[]
  function step(a){
    const {value,done}=a.script.next(a)
    if(done){a.over=true;return}
    a.talk=value.talk||0;a.wait=value.wait||0
    if(value.spot)a.p.place({kind:'stand',...value.spot})
    if(value.go)a.p.go(value.go,value.to?{kind:'stand',...value.to}:null,value.speed||1.12)
  }
  return {
    list,
    add(id,{look=lookFor(id),start,script,pose}){
      const p=createPerson(parent,id,look,ground)
      p.actor.name='Visitor · '+id
      p.place({kind:'stand',yaw:0,...start})
      const a={id,p,script:null,wait:0,talk:0,skip:0,pose}
      a.script=script(a)
      list.push(a)
      return a
    },
    // (u,v) is the player in the same frame.
    update(dt,time,u,v){
      for(let i=list.length;i--;){
        const a=list[i],{p}=a,at=p.actor.position,d=Math.hypot(at.x-u,at.z-v)
        // Far away a few poses a second are enough.
        a.skip+=dt
        if(d>34&&a.skip<(d>80?.25:.09))continue
        const part=Math.min(a.skip,.3)
        a.skip=0
        if(a.over){remove(i);continue}
        if(!p.path&&(a.wait-=part)<=0)step(a)
        p.update(part,time,a.talk)
        if(a.pose&&!p.path)a.pose(p,time)
      }
    },
    // Somebody who stands still is in the way, but never holds on to a player
    // who is already that close.
    stops(u,v,fromU,fromV,r=.4){
      for(const {p} of list){
        if(p.path)continue
        const {x,z}=p.actor.position,d=Math.hypot(x-u,z-v)
        if(d<r&&d<Math.hypot(x-fromU,z-fromV))return true
      }
      return false
    },
    near:(u,v,r)=>list.some(({p})=>!p.path&&Math.hypot(p.actor.position.x-u,p.actor.position.z-v)<r),
    // Everybody goes home. Those out of sight are simply gone.
    clear(){while(list.length)remove(list.length-1)},
    get size(){return list.length}
  }
  function remove(i){list[i].p.dispose();list.splice(i,1)}
}
