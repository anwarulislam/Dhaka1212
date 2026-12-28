// People who walk side by side: three colleagues on the way to lunch, three
// friends who take up a pavement, and the men who carry tiffin boxes for a
// dozen others. Three abreast are one traveller on their way, so nobody else
// walks through the middle of them (createParty, see street-flow.js).
import {createFlow,createParty,createWay} from './street-flow.js'

const {abs,cos,floor,hypot,min,round,sin}=Math
// Two ways that share a pavement do not know of each other. Here everybody near
// the player who comes along the other way stands in for a stranger on this one
// (see `stranger` in uttara-life.js), so people go round each other.
export function mingle(w,ways,most=3){
  const seats=ways.flatMap(q=>Array.from({length:w.few?2:most},()=>({q,to:w.stranger(q.flow),who:null,gone:false})));let tick=0
  return {update(dt){
    if((tick-=dt)<=0){
      tick=.4
      for(const q of ways){
        const near=[]
        for(const o of ways)if(o!==q)for(const p of o.people()){const d=w.off(p.x,p.z);if(d>18)continue;const at=q.flow.way.near(p.x,p.z);if(at.d<q.flow.way.half(at.s)+.5)near.push([d,p])}
        near.sort((a,b)=>a[0]-b[0]);let i=0
        for(const s of seats)if(s.q===q)s.who=near[i++]?.[1]||null
      }
    }
    for(const s of seats){if(s.who){s.to(s.who.x,s.who.z);s.gone=false}else if(!s.gone){s.gone=true;s.to(1e4,1e4)}}
  },clear(){for(const s of seats)s.who=null}}
}
// Somebody of a scene who stays somewhere for a while. Whoever is listened to
// or listens goes back to this afterwards, and nobody gets up from a stool to
// say something (see `chat` in uttara-life.js).
const manners={gbStool:['gbStooltalk','gbStool'],gbStooltalk:['gbStooltalk','gbStooltalk'],gbEat:['talk','gbEat'],gbSip:['talk','gbSip'],gbBike:['gbBikewatch','gbBike'],gbBikewatch:['gbBikewatch','gbBike']}
export function pose(p,rest){
  const [say,hear]=manners[rest]||['talk','listen']
  p.usual=rest;p.spot={say,hear};p.settled=true;if(!p.talks)p.rest=rest
}
// On the way again.
export function free(p){p.usual='idle';p.spot=null;p.settled=false;p.talks=false;p.rest='idle'}
// Somebody of a scene goes his own way, not one of the ways of the place. He
// walks a little to the side of whoever is slower or comes towards him.
export function aside(w,p,dt){
  if(!p.path?.length)return
  const fx=-sin(p.yaw),fz=-cos(p.yaw);let push=0
  for(const o of w.crowd.people){
    if(o===p||abs(o.y-p.y)>1)continue
    const dx=o.x-p.x,dz=o.z-p.z;if(abs(dx)>.7||abs(dz)>.7)continue
    const d=hypot(dx,dz);if(d>.7||dx*fx+dz*fz<-.2)continue
    const right=dz*fx-dx*fz;push+=(right>0||right===0&&p.id%2?-1:1)*(1-d/.7)
  }
  if(!push)return
  const k=(push>0?1:-1)*min(1,abs(push)*2)*.62*dt,x=p.x-fz*k,z=p.z+fx*k,q=w.world(x,z),d=w.off(x,z)
  // Not into the player either.
  if(d<.5&&d<w.off(p.x,p.z))return
  if(w.g.landmarks?.height?.(q.x,q.z,p.y+.05,.26)!==null){p.x=x;p.z=z}
}
// The people of a way of the place itself.
export const walkersOf=f=>f?f.units.flatMap(u=>u.list.map(m=>m.p)):[]
export function createGroups(w,{points,on,half=1.5,size=3,speed=1.12,count,look,level,gait,seed=31}){
  // `on`: the name of a way of the place, which moves everybody on it.
  const {crowd}=w,shared=on&&w.flowOf(on),way=shared?.way||createWay(points,half),flow=shared?.flow||createFlow(way,{seed,polite:true}),units=[]
  if(!shared)w.mind?.(flow)
  let tick=1,n=floor(w.dice()*30)
  const y=(p,dt)=>{const to=level?level(p.x,p.z):w.ground(p.x,p.z,p.y);p.y+=(to-p.y)*min(1,dt*9)}
  const drop=u=>{flow.remove(u.m);for(const p of u.list)crowd.remove(p);units.splice(units.indexOf(u),1)}
  function add(s,dir,wait){
    if(crowd.size+size>w.limit)return false
    const at=way.at(s),list=[]
    for(let i=0;i<size;i++){
      const q=look(n++,i),p=w.person({carry:null,gait:gait||'walk',...q},{x:at.x,z:at.z});if(!p)break
      p.role=q.role||'group';p.usual='idle';p.y=level?level(at.x,at.z):w.ground(at.x,at.z);list.push(p)
    }
    if(list.length<size){for(const p of list)crowd.remove(p);return false}
    const u={list,wait},gap=.62,sides=size===3?[[-.1,gap],[.08,-gap]]:[[-.08,gap]]
    u.m=flow.add(list[0],{s,dir,speed:speed*(.95+.1*w.dice()),wide:size===3?.88:size===2?.58:.26,long:.3,busy:true,keep:-.2,
      end:m=>{if(w.hidden(m.p.x,m.p.z)){u.over=true;return true}m.s=min(way.length,Math.max(0,m.s));m.dir=-m.dir;m.wait=1.4;return true}})
    u.party=createParty(way,u.m,list.slice(1).map((p,i)=>({p,ahead:sides[i][0],right:sides[i][1]})));u.party.lay()
    for(const p of list){p.goes=u.m;p.at=w.dice()*2}
    units.push(u);return true
  }
  const want=()=>round(count(w.state,w.few))
  return {units,flow,way,
    set(){for(const u of [...units])drop(u);for(let i=0,k=want();i<k;i++){const s=way.length*(.15+.7*((i*.618+w.dice()*.3)%1)),at=way.at(s);if(w.off(at.x,at.z)>2.5)add(s,i%2?-1:1)}},
    update(dt){
      if(!crowd.ready)return
      if((tick-=dt)<=0){
        tick=2.5+4*w.dice();const k=want()
        for(const u of [...units])if(u.over||units.length>k&&u.list.every(p=>w.hidden(p.x,p.z)))drop(u)
        if(units.length<k){const s=w.dice()<.5?.05:way.length-.05,at=way.at(s);if(w.hidden(at.x,at.z))add(s,s<1?1:-1)}
      }
      for(const u of [...units])if(u.over)drop(u)
      if(!shared)flow.update(dt,w.you)
      for(const u of units){
        u.party.update(dt,w.g.seat?null:w.you,flow.parked);for(const p of u.list)y(p,dt)
      }
    },
    folk(role){if(role!=='group')for(const u of units)for(const p of u.list)if(p.role===role)return p;return null},
    dispose(){for(const u of [...units])drop(u)}
  }
}
