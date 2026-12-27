// What one sees of the arrivals: takes the numbers of arrivals-stage.js and
// arrivals-cars.js and puts bodies, luggage and cars there. Only as many
// people are drawn as the settings allow, those nearest to the player first.
import * as T from 'three'
import {createCrowd} from './street-crowd.js'
import {clips,comb,grow,lift,roster} from './arrivals-people.js'
import {createHeld,createProps,heights} from './arrivals-props.js'
import {createFleet} from './arrivals-fleet.js'
import {rowAt} from './arrivals-stage.js'

const {PI,cos,hypot,min,sin}=Math
const wheels=[[-.24,.3],[.24,.3],[-.17,-.36],[.17,-.36]],radius=.066
// Which direction a row of trolleys looks: the inner ones came first.
const inward=q=>q*PI/2
// What is in whose hands. A bag only while that arm hangs down, and otherwise
// on the ground. A cabin bag stands upright when its owner does. A call needs a
// phone, and whoever holds an umbrella takes the bag in the other hand.
const moving=new Set(['walk','trot','bag','pull']),sorted=new Map()
const free=hold=>!hold||hold==='bag'||hold==='pack'||Array.isArray(hold)
export function inHand(hold,clip){
  const wet=clip==='umbrella'||clip==='shelter',call=clip==='phone'
  if(!wet&&!call&&(!hold||moving.has(clip)||!hold.includes('bag')&&!hold.includes('cabin')))return hold
  const key=(hold||'')+'/'+(wet?'wet':call||clip==='idle'?clip:'')
  let list=sorted.get(key)
  if(!list){
    list=[].concat(hold||[]).map(h=>h==='bag'?wet?'bagleft':clip==='idle'?h:'bagdown':h==='cabin'?'cabinup':h)
    if(wet)list.push('umbrella')
    if(call&&!list.includes('phone'))list.push('phone')
    sorted.set(key,list)
  }
  return list
}

// Who is near enough to be somebody: the nearest families first, and never half
// of one. Out of the picture a few steps count like many in front, and whoever
// the player is looking at stays until somebody comes who is much nearer.
const sets=new Map()
export function nearest(rooms,{you,sees,room,drawn,keep=new Set()}){
  sets.clear();keep.clear()
  for(const folk of rooms)for(const p of folk){
    if(p.inside)continue
    const d=hypot(p.x-you.x,p.z-you.z,(p.y||0)-(you.y||0))
    if(d>135)continue
    const key=typeof p.party==='object'&&p.party||p,view=sees(p.x,p.z,p.y||0)
    let s=sets.get(key)
    if(!s)sets.set(key,s={folk:[],far:Infinity})
    s.folk.push(p);s.far=min(s.far,(d<9||view?d:d*2+8)*(drawn.has(p)?view?.55:.86:1))
  }
  let left=room
  for(const s of [...sets.values()].sort((a,b)=>a.far-b.far)){
    if(s.folk.length>left)continue
    left-=s.folk.length;for(const p of s.folk)keep.add(p)
  }
  sets.clear()
  return keep
}

export function createShow(g,parent,cam){
  const quality=g.settings.quality,few=quality==='Performance',shadow=!few
  const {kinds,index,room}=roster(quality),held=createHeld()
  const props=createProps(parent,{shadow}),fleet=createFleet(parent,{room:few?3:7,shadow})
  const crowd=createCrowd(g,parent,cam,{name:'Arrivals',kinds,clips,holds:held.holds,room,range:135})
  const bodies=new Map(),keep=new Set(),looks=new T.Vector3(),looked=new T.Vector3()
  let ready=false,choose=0
  function prepare(urgent){
    if(ready)return true
    if(!crowd.prepare(urgent))return false
    // Children get their large heads once, for good, and the older men no holes
    // in their hair.
    const once=(names,fn)=>{for(const k of new Set(names.map(n=>index[n]))){const p=crowd.add({kind:k});if(p){fn(p.data);crowd.remove(p)}}}
    once(['girl','boy'],grow);once(['staff','father'],data=>{comb(data.near.shape);comb(data.far.shape)})
    return ready=true
  }
  const clip=(p,name)=>p.child?'kid.'+name:name
  function dress(p){
    const b=crowd.add({x:p.x,y:p.y||0,z:p.z,yaw:p.yaw,seed:p.seed,kind:index[p.kind]??0,dye:p.dye,rest:clip(p,p.rest),gait:clip(p,p.gait),hold:p.hold,scale:p.child?1:.985+.03*((p.seed*7)%11)/11})
    if(b){b.no=p.no;bodies.set(p,b)}
    return b
  }
  function undress(p){const b=bodies.get(p);if(b){crowd.remove(b);bodies.delete(p)}}
  function select(rooms,you,sees){
    nearest(rooms,{you,sees,room,drawn:bodies,keep})
    for(const p of bodies.keys())if(!keep.has(p))undress(p)
    for(const p of keep)if(!bodies.has(p))dress(p)
  }
  const at=(o,x,z)=>{const c=cos(o.yaw),s=sin(o.yaw);return [o.x+x*c+z*s,o.z-x*s+z*c]}
  function trolley(t){
    const y=t.y||0
    if(t.wheels){props.put('chair',t.x,y,t.z,t.yaw);return}
    // Somebody's bundle on the floor has no trolley under it.
    if(!t.heap)props.put('trolley',t.x,y,t.z,t.yaw)
    if(!t.heap)for(const [a,b] of wheels){const [x,z]=at(t,a,b);props.put('wheel',x,y+.068,z,t.yaw,{pitch:-t.roll/radius})}
    for(const p of t.load||[]){
      if(p.where==='gone')continue
      if(p.where==='hands'){
        const k=Math.min(1,p.t/3.1),w=lift(k),[x,z]=at(p.by,w.x,w.z),high=(heights[p.kind]||.3)*.5
        if(w.held){props.put(p.kind,x,w.y-high,z,p.by.yaw+(p.kind==='case'?PI/2:0),{colour:p.colour});continue}
      }
      const [x,z]=at(t,p.x,p.z)
      props.put(p.kind,x,y+p.y,z,t.yaw+p.yaw,{colour:p.colour,pitch:p.kind==='bouquet'?-1.2:0})
    }
  }
  function draw(dt,{folk,carts,stages,cars,you,rain,night,sees=()=>true}){
    // At once when the player looks round.
    cam.getWorldDirection(looks)
    if((choose-=dt)<=0||looks.dot(looked)<.97){choose=.35;looked.copy(looks);select(folk,you,sees)}
    for(const [p,b] of bodies){
      if(p.gone||p.inside){undress(p);continue}
      let {rest,gait}=p
      const {hold}=p
      // Beyond the roof an umbrella goes up.
      if(rain&&p.z>26.4&&!p.child&&!p.riding&&!p.y&&(gait==='walk'||gait==='bag')&&free(hold)){gait='umbrella';if(rest==='idle'||rest==='phone')rest='shelter'}
      b.x=p.x;b.y=p.y||0;b.z=p.z;b.yaw=p.yaw
      b.rest=clip(p,rest);b.gait=clip(p,gait);b.hold=inHand(hold,b.clip)
      if(p.no!==b.no){b.no=p.no;crowd.play(b,clip(p,p.act))}
    }
    props.begin()
    for(const set of carts)for(const t of set){
      // Nobody sees a trolley go by itself.
      const by=t.party?.all?.some(p=>bodies.has(p))||!t.party||t.party==='porter'||t.party==='player'
      if(by&&hypot(t.x-you.x,t.z-you.z)<120)trolley(t)
    }
    for(const s of stages){
      const {c}=s
      if(!c.returns||hypot(c.u-you.x,21-you.z)>95)continue
      for(const [k,q] of [-1,1].entries()){
        for(let i=0;i<s.row[k];i++)empty(c.u+q*rowAt(i),c.returns[k].z,inward(q))
        // New ones by the rail, for whoever comes out without one.
        const r=c.racks[k]
        for(let i=0;i<s.rack[k];i++)empty(c.u+r.x+q*(i-3)*.28,r.z,-inward(q))
      }
    }
    props.end()
    fleet.update(cars,{night})
    crowd.update(dt)
  }
  function empty(x,z,yaw){
    const t={x,z,yaw}
    props.put('trolley',x,0,z,yaw)
    if(!few)for(const [a,b] of wheels){const [p,q]=at(t,a,b);props.put('wheel',p,.068,q,yaw)}
  }
  return {prepare,draw,crowd,props,fleet,bodies,room,few,index,held,root:parent,
    get ready(){return ready},
    choose(){choose=0},
    clear(){bodies.clear();crowd.clear();props.begin();props.end();fleet.update([])},
    triangles:()=>props.triangles()+fleet.triangles(),
    dispose(){crowd.dispose();props.dispose();fleet.dispose();held.dispose();bodies.clear()}}
}
