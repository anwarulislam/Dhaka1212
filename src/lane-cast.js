import * as T from 'three'
import {createWalker} from './streetlife-people.js'
import {ids} from './lane-story.js'
import {cast,edges,plan,spots,walkway} from './lane-people.js'
import {seats} from './lane-set.js'
import {yard} from './moholla-play.js'
import {group} from './lane-photo.js'
import {invitation} from './lane-invitation.js'
import {delta} from './routes.js'

const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const turn=(b,yaw,dt)=>{b.rotation.y+=delta(b.rotation.y,yaw)*(dt?1-Math.exp(-dt*6.5):1)}
const face=(a,b)=>Math.atan2(a.x-b.x,a.z-b.z)
const guestLooks=[[8,2,0xb23a56],[6,1,0x33506e],[11,3,0x2c6b57],[3,3,0xd0b06a],[4,1,0x7b3a63],[13,1,0x6d2f28],[7,2,0x2f5d74],[9,3,0x4a3a2c],[8,3,0x8e2f2f],[12,1,0x54704f]]

// Six bodies that belong to six people. They are never drawn from the
// crowd and never lent to it. Guests share one small pool of their own.
export function createCast(g,scene,host){
  const people=new Map(),guests=[]
  let visitor,lastNow=0,view=62,partySeen=0
  const local=([x,z])=>yard.world([x,z])
  const eye=new T.Vector3()
  function unseen(p){
    if(dist(p,g.pos)>view)return true
    eye.set(-Math.sin(g.camYaw??g.yaw),0,-Math.cos(g.camYaw??g.yaw))
    const x=p.x-g.pos.x,z=p.z-g.pos.z,d=Math.hypot(x,z)
    return d>9&&(x*eye.x+z*eye.z)/d<.05
  }
  function along(spot){
    const {x,z}=spot.world,e=g.city.nearest(x,z).edge
    return {x:e.dx/e.length,z:e.dz/e.length}
  }
  // World position and facing for any named place.
  function place(name,id){
    const s=spots[name]
    if(name==='ghat'){
      const site=g.landmarks.byId.get('sadar'),[x,z]=group.at,[u,v]=group[id]||[0,0]
      const p=site.world([x+u,z+v]),out=site.world([x+u*.6,z+9])
      return {x:p.x,z:p.z,y:0,yaw:face(p,out)}
    }
    if(s.world)return {...s.world,y:0,yaw:s.yaw}
    const p=local(s.at),look=local(s.look)
    return {x:p.x,z:p.z,y:s.y||0,yaw:face(p,look)}
  }
  function rig(id){
    let p=people.get(id)
    if(p)return p
    const c=cast[id],b=createWalker(c.model,{campus:true})
    b.name='Lane 12 · '+c.name
    const m=b.userData.local={role:id,id:-1,name:c.name,bn:c.bn,job:c.job,seed:ids.indexOf(id)*7+3,portrait:b.userData.detail,host,voice:c.voice}
    b.visible=false;scene.add(b)
    p={id,b,m,key:'',path:[],dress:'',wait:0}
    if(id==='jui')p.invite=invitation(b)
    people.set(id,p)
    return p
  }
  function wear(p,festive){
    const key=festive?'wedding':'work'
    if(p.dress===key)return
    p.dress=key
    const [cut,dye]=festive?cast[p.id].wedding:[0,cast[p.id].dye]
    p.b.userData.setTailoring(cut);p.b.userData.setOutfit(dye)
  }
  function stand(p,name){
    const at=place(name,p.id)
    p.path=[];p.jump=false;p.b.visible=true;p.hide=false
    p.b.position.set(at.x,at.y,at.z);p.b.rotation.y=at.yaw
  }
  function hide(p){p.path=[];p.b.visible=false;p.hide=false;p.invite?.(null)}
  const lane=name=>!!spots[name].at&&!spots[name].far
  // Move from the old plan to the new one without ever popping in view.
  function change(p,next,old){
    const there=!next.away&&!next.home
    if(!old)return there?stand(p,next.spot):hide(p)
    const from=p.b.visible?p.b.position:place(old.spot),to=place(next.spot)
    if(dist(from,g.pos)>view&&dist(to,g.pos)>view)return there?stand(p,next.spot):hide(p)
    if(spots[next.spot].world&&(old.spot===next.spot)){
      // The bus stop: walk in from, or away down, the same pavement.
      const d=along(spots[next.spot]),far={x:to.x+d.x*34,z:to.z+d.z*34}
      if(there){p.b.position.set(far.x,0,far.z);p.b.visible=true;p.path=[to];p.hide=false}
      else{p.path=[far];p.hide=true}
      return
    }
    // Sadarghat is a trip like any other: out by the gate, back by the gate.
    const near=name=>lane(name)||name==='ghat'
    if(near(old.spot)&&near(next.spot)&&dist(yard,g.pos)<view+20){
      const goingOut=next.away||next.spot==='ghat',comingIn=old.away||old.spot==='ghat'
      let route
      if(comingIn){
        const a=local(edges.east)
        p.b.position.set(a.x,0,a.z);p.b.visible=true
        route=[[1.4,12.7],...walkway('gate',next.spot)]
      }
      else{
        if(!p.b.visible){const a=place(old.spot);p.b.position.set(a.x,a.y,a.z);p.b.visible=!old.home||there||goingOut}
        route=goingOut?[...walkway(old.spot,'gate'),edges.east]:walkway(old.spot,next.spot)
      }
      p.path=route.map(local);p.hide=!there||next.spot==='ghat'
      return
    }
    // Too far to walk in view. Wait for the player to look elsewhere.
    p.jump=true
  }
  function step(p,dt){
    const b=p.b,to=p.path[0]
    if(!to){return 0}
    const d=dist(b.position,to),pace=Math.min(1.42*dt,d)
    if(d<.07){
      p.path.shift()
      if(!p.path.length&&p.hide)hide(p)
      return 0
    }
    if(dist(b.position,g.pos)<.85&&g.type==='foot')return 0
    turn(b,Math.atan2(b.position.x-to.x,b.position.z-to.z),dt)
    b.position.x+=(to.x-b.position.x)/d*pace;b.position.z+=(to.z-b.position.z)/d*pace
    const [u,v]=yard.local(b.position.x,b.position.z)
    const deck=Math.abs(u)<4.8&&v<-7.4&&v>-11.3&&host.staged?.()
    b.position.y+=((deck?.13:v>12.5?.09:0)-b.position.y)*(1-Math.exp(-dt*12))
    return pace
  }
  function update(dt,now,w,{festive=false,guestCount=0,groomSide=false,dining=false}={}){
    view=g.settings?.quality==='Performance'?46:62
    const jump=Math.abs(now-lastNow)>9||!dt
    lastNow=now
    for(const id of ids){
      const p=people.get(id)
      let next=plan(id,now,w)
      if(visitor?.id===id){
        if((jump||g.time>visitor.until)&&!g.footTalk.active){visitor=null;p&&hide(p)}
        else next={...next,home:false,away:false}
      }
      const target=!next.away&&!next.home||p?.b.visible
      if(!p&&!(target&&dist(place(next.spot),g.pos)<view))continue
      const body=rig(id),key=next.spot+(next.away?'<':next.home?'^':'')
      if(key!==body.key||jump&&body.path.length){
        const old=body.plan
        body.key=key;body.plan=next
        if(jump||visitor?.id===id)next.away||next.home?hide(body):stand(body,next.spot)
        else change(body,next,old)
      }
      if(body.jump&&(unseen(body.b.position)&&unseen(place(next.spot,id)))){
        body.jump=false;next.away||next.home?hide(body):stand(body,next.spot)
      }
      const b=body.b
      if(!b.visible&&!next.away&&!next.home&&!body.jump&&dist(place(next.spot),g.pos)<view)stand(body,next.spot)
      if(!b.visible)continue
      const range=dist(b.position,g.pos)
      if(range>view+12){body.invite?.(null);b.visible=false;continue}
      wear(body,festive||next.spot==='ghat')
      body.m.routine=next.doing[1]
      const t=g.time+body.m.seed,walk=step(body,dt)
      b.children[0].castShadow=range<30
      b.userData.travel(walk,dt,t,body.m.seed*.13)
      const standing=!walk&&!body.path.length&&range<=34
      const offer=standing&&key==='hook'&&!w.met&&!body.jump
      body.invite?.(offer?w:null)
      if(!standing)continue
      if(offer&&range<9&&!body.m.umbrella){
        // Turn one shoulder toward an approaching rider so the palm and
        // card stay clear of her face. Meet them squarely on foot.
        const focus=g.type==='foot'?0:1
        turn(b,face(b.position,g.pos)-.7*focus,dt)
        const elapsed=((g.time+.38)%6)*.6
        b.userData.social({time:t,focus,attention:1,gesture:'greet',elapsed,accent:Math.min(1,Math.max(0,1.6-elapsed))})
        continue
      }
      const at=body.jump?{yaw:b.rotation.y}:place(next.spot,id),near=range<3.4&&g.type==='foot'
      turn(b,near?face(b.position,g.pos):at.yaw+.16*Math.sin(t*.37),dt)
      const beat=t%9
      b.userData.social({time:t,attention:near?1:.3,focus:near?0:.4*Math.sin(t*.71),gesture:near?'talk':beat<5?spots[next.spot].busy||'talk':'talk',elapsed:beat,cover:g.rain>.3?1:0})
    }
    // Wedding guests. Bride's side first, then the groom's party on foot.
    const count=Math.min(guestCount,seats.length,g.settings?.quality==='Performance'?6:10)
    for(let i=0;i<Math.max(count,guests.length);i++){
      let v=guests[i]
      if(i>=count||dist(yard,g.pos)>view+16){if(v)v.b.visible=false,v.there=false;continue}
      if(!v){
        const [model,cut,dye]=guestLooks[i],b=createWalker(model,{campus:true})
        b.userData.setTailoring(cut);b.userData.setOutfit(dye);b.name='Wedding guest';b.visible=false
        scene.add(b);v=guests[i]={b,path:[],there:false}
      }
      const [x,z,yaw]=seats[i],spot=local([x,z]),b=v.b
      if(!v.there){
        v.there=true;b.visible=true
        const late=groomSide&&i>=4&&!jump&&partySeen
        if(late){
          const a=local([edges.east[0]-(i-4)*1.1,edges.east[1]+(i%2)*.7])
          b.position.set(a.x,0,a.z)
          v.path=[[x>0?1.2:-1.2,12.9],[x>0?1.2:-1.2,z],[x,z]].map(local)
        }else{b.position.set(spot.x,0,spot.z);v.path=[]}
      }
      const to=v.path[0];let walk=0
      if(to){
        const d=dist(b.position,to);walk=Math.min(1.36*dt,d)
        if(d<.08)v.path.shift(),walk=0
        else{turn(b,Math.atan2(b.position.x-to.x,b.position.z-to.z),dt);b.position.x+=(to.x-b.position.x)/d*walk;b.position.z+=(to.z-b.position.z)/d*walk}
      }
      const t=g.time+i*3.1
      b.userData.travel(walk,dt,t,i*.17)
      if(!v.path.length){
        turn(b,yard.yaw+yaw,dt)
        const eating=dining&&(t%7)<4.6
        b.userData.activity?.({time:t,dt,seat:.44,eat:eating?t%4.6:null,gesture:null})
      }
    }
    if(guestCount>4)partySeen=1
    else if(guestCount)partySeen=guestCount
  }
  function near(rank){
    let best,score=Infinity
    // Whoever the player set out to find comes before someone standing beside them.
    const wanted=g.waypoint?.resident
    for(const [id,p] of people){
      const b=p.b
      if(!b.visible||p.hide&&p.path.length<2)continue
      const d=dist(b.position,g.pos)
      // Counters keep a customer back, and a posed group is spoken to from the camera.
      if(d>(p.path.length?1.8:spots[p.key]?.reach||2.9)||Math.abs(g.pos.y-b.position.y)>.55)continue
      const n=rank(b.position)-(id===wanted?1.4:0)
      if(n<score){score=n;best=b}
    }
    return best
  }
  function answerDoor(id,name){
    const p=rig(id)
    if(visitor&&visitor.id!==id)hide(people.get(visitor.id))
    visitor={id,until:g.time+25}
    p.plan={spot:name};p.key=name;stand(p,name)
    g.yaw=g.camYaw=face(g.pos,p.b.position)
    return p
  }
  function pose(id,name){stand(rig(id),name)}
  function reset(){
    visitor=null;lastNow=0;partySeen=0
    for(const p of people.values()){hide(p);p.key='';p.plan=null;p.jump=false;p.dress=''}
    for(const v of guests){v.b.visible=false;v.there=false;v.path=[]}
  }
  return {update,near,place,pose,answerDoor,reset,people,
    bodies:()=>[...[...people.values()].map(p=>p.b),...guests.map(v=>v.b)],
    get count(){let n=0;for(const p of people.values())n+=p.b.visible;for(const v of guests)n+=v.b.visible;return n}}
}
