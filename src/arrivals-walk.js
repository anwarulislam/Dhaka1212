// How people get about at the arrivals canopy. Somebody leads along a way,
// with or without a trolley, the others keep their place beside or behind,
// and everybody minds who is in front. Nothing is drawn here, so an evening
// at the airport can also run in a test, or in fast motion while the player
// is still on the way.
import {createWay,yawOf} from './street-flow.js'

const {abs,atan2,ceil,cos,exp,hypot,max,min,sin,sqrt}=Math
const clamp=(v,a,b)=>min(b,max(a,v))
export const swing=v=>atan2(sin(v),cos(v))
export const reach=.85                                 // from whoever pushes to the middle of the trolley

// ---- Small programmes ----------------------------------------------------
// A scene is a generator. It yields seconds to wait, or a function that is
// called with the time of every step until it returns true.
export const begin=gen=>({gen,wait:0,until:null,done:false})
export function tick(t,dt){
  if(t.done)return true
  if(t.until){if(!t.until(dt))return false;t.until=null;t.wait=0}
  else if((t.wait-=dt)>0)return false
  for(let i=0;i<60;i++){
    const {value,done}=t.gen.next()
    if(done)return t.done=true
    if(typeof value==='function'){if(!value(0)){t.until=value;return false}}
    else if((t.wait+=value||0)>0)return false
  }
  throw Error('A scene at the arrivals never waits')
}
// Several of them side by side, until all have finished.
export function* both(...list){
  const all=list.map(begin)
  yield dt=>all.map(t=>tick(t,dt)).every(Boolean)
}

// ---- One person ----------------------------------------------------------
// Straight to a place, or along a few points, and then turned to `face`.
export function go(p,x,z,{speed=1.15,face=null,via}={}){
  p.path=[...(via||[]),[x,z]];p.pace=speed;p.face=face
  return p
}
export const there=p=>!p.path&&(p.face==null||abs(swing(p.face-p.yaw))<.14)
function step(p,dt){
  if(p.path){
    let left=p.pace*dt
    const [x,z]=p.path[0],dx=x-p.x,dz=z-p.z,d=hypot(dx,dz),last=p.path.length<2
    if(last)left=min(left,(d*3.4+.12)*dt)
    if(d<=max(left,last?.012:.2)){
      if(last){p.x=x;p.z=z;p.path=null}else p.path.shift()
      return
    }
    p.x+=dx/d*left;p.z+=dz/d*left
    // The last hand's breadth is a side step, not a turn on the spot.
    if(d>.3||p.face==null)p.yaw+=swing(yawOf(dx,dz)-p.yaw)*(1-exp(-dt*9))
    else p.yaw+=swing(p.face-p.yaw)*(1-exp(-dt*6))
  }else if(p.face!=null)p.yaw+=swing(p.face-p.yaw)*(1-exp(-dt*6))
}

// ---- Everybody together --------------------------------------------------
// The field knows where everybody is. Groups ask it whether the next few
// steps are free, and nobody ends up inside anybody else.
export function createField({solid:wall=()=>false}={}){
  const folk=[],groups=new Set(),carts=new Set(),discs=[],near=[],spot={},none=[]
  const who=[],px=new Float64Array(240),pz=new Float64Array(240)
  // Vehicles that are not ours: what the player drives or has left somewhere.
  let n=0,ids=0,player=null,bodies=none
  const stats={ghosts:0,overlap:0}
  function disc(x,z,r,vx,vz,party,group,you=false,car=false,body=null){
    const q=discs[n]||(discs[n]={});n++
    q.x=x;q.z=z;q.r=r;q.vx=vx;q.vz=vz;q.party=party;q.group=group;q.you=you;q.car=car;q.body=body
  }
  // The vehicle in which somebody at x,z would stand, `r` as thick as they are.
  function boxed(x,z,r=0){
    for(const b of bodies){
      const dx=x-b.x,dz=z-b.z
      if(abs(dx)>8||abs(dz)>8)continue
      const s=sin(b.yaw),c=cos(b.yaw),ox=abs(dx*c-dz*s)-b.w*.5,oz=abs(dx*s+dz*c)-b.l*.5
      if(ox<r&&oz<r&&(ox<=0||oz<=0||hypot(ox,oz)<r))return b
    }
    return null
  }
  // How far is it to the side of the nearest vehicle? Less than nothing inside.
  function gap(x,z){
    let least=Infinity
    for(const b of bodies){
      const dx=x-b.x,dz=z-b.z
      if(abs(dx)>8||abs(dz)>8)continue
      const s=sin(b.yaw),c=cos(b.yaw),ox=abs(dx*c-dz*s)-b.w*.5,oz=abs(dx*s+dz*c)-b.l*.5
      least=min(least,ox>0&&oz>0?hypot(ox,oz):max(ox,oz))
    }
    return least
  }
  const solid=(x,z,r)=>wall(x,z,r)||!!boxed(x,z,r)
  function gather(dt,you,cars=none,boxes=none){
    n=0;player=you;bodies=boxes
    for(const p of folk){
      if(dt>0){const k=min(1,dt*9);p.vx+=((p.x-p.lx)/dt-p.vx)*k;p.vz+=((p.z-p.lz)/dt-p.vz)*k}
      p.lx=p.x;p.lz=p.z
      if(!p.riding&&!p.inside)disc(p.x,p.z,p.child?.2:.26,p.vx,p.vz,p.party,p.group)
    }
    for(const t of carts){
      const s=sin(t.yaw),c=cos(t.yaw),v=t.group?.v||0
      for(const a of [-.27,.27+(t.train||0)*.28])disc(t.x-s*a,t.z-c*a,.31,-s*v,-c*v,t.party,t.group)
    }
    if(you)disc(you.x,you.z,.33,0,0,null,null,true)
    for(const c of cars)disc(c.x,c.z,c.r,c.vx,c.vz,null,null,false,true)
    for(const b of bodies){
      const s=sin(b.yaw),c=cos(b.yaw),r=b.w*.5+.04,e=max(0,b.l*.5-r),k=max(1,ceil(2*e/r))
      for(let i=0;i<=k;i++){const a=e*(1-2*i/k);disc(b.x-s*a,b.z-c*a,r,-s*b.v,-c*b.v,null,null,false,true,b)}
      // Its corners, which the round ones do not reach.
      for(let i=-1;i<2;i+=2)for(let k=-1;k<2;k+=2){const a=i*(b.w*.5-.1),e=k*(b.l*.5-.1);disc(b.x+c*a+s*e,b.z-s*a+c*e,.14,-s*b.v,-c*b.v,null,null,false,true,b)}
    }
  }

  // A group follows its way. `front` is how far ahead its foremost part is.
  function createGroup(party,lead,mates=[],{cart=null,speed=1.1,room=.6}={}){
    const g={id:++ids,party,lead,mates,cart,want:speed,room,v:0,s:0,way:null,end:0,shift:0,aim:0,held:0,half:cart?.33:.27,front:cart?reach+.6:.22,gates:[],hit:null,through:false,blocked:0,skip:0,waits:0}
    lead.group=g;for(const m of mates)m.p.group=g
    if(cart){cart.group=g;cart.party=party}
    // Before its first and after its last point a way simply goes on straight.
    g.point=(s,o,out)=>{
      const {way}=g,over=s<0?s:s>way.length?s-way.length:0
      way.at(s,o,out)
      if(over){out.x+=out.dx*over;out.z+=out.dz*over}
      return out
    }
    g.take=(points,{through=false,gates=[],speed}={})=>{
      g.way=createWay(points,1);g.s=0;g.through=through;g.gates=gates.map(q=>({...q}));g.shift=g.aim=0
      if(speed)g.want=speed
      g.end=g.way.length-(cart&&!g.pull?reach:0);g.arrived=false
      groups.add(g)
      return dt=>advance(g,dt)
    }
    g.stop=()=>{groups.delete(g);lead.group=null;lead.fixed=false;for(const m of mates)m.p.group=null;if(cart)cart.group=null;g.v=0}
    return g
  }
  function free(g,dt){
    let limit=Infinity,hit=null
    // Nothing beyond the end of the way is of any interest.
    const far=min(.9+g.v*1.5,g.through?9:g.end-g.s+.08),{x,z}=g.lead,room=g.front+far+2.2
    // Whoever is close enough to matter at all.
    let m=0
    for(let i=0;i<n;i++){
      const q=discs[i]
      if(abs(q.x-x)<room&&abs(q.z-z)<room&&!(q.party&&q.party===g.party||g.skip>0&&!q.body))near[m++]=q
    }
    for(let d=.06;d<far&&!hit&&m;d+=.36){
      g.point(g.s+g.front+d,g.shift,spot)
      for(let i=0;i<m;i++){
        const q=near[i],dx=q.x-spot.x,dz=q.z-spot.z,r=g.half+q.r
        if(dx*dx+dz*dz>r*r)continue
        // Whoever is waiting for this group lets it go first.
        if(q.group?.hit&&q.group.hit.group===g&&g.id<q.group.id&&dx*dx+dz*dz>(r-.17)**2)continue
        const along=max(0,q.vx*spot.dx+q.vz*spot.dz),v=along+max(0,d-.28)*1.5
        if(v<limit){limit=v;hit=q;g.beside=dx*spot.rx+dz*spot.rz;g.hitAt=g.s+g.front+d}
      }
    }
    g.hit=hit
    if(!hit||limit>g.want*.55){g.blocked=max(0,g.blocked-dt*2)}
    // Behind those who wait at a road everybody with the same way waits too.
    else if(hit.group?.waits&&hit.group.waits<6&&g.gates.some(q=>q.line&&!q.open&&q.s-g.s-g.front<6))g.waits=hit.group.waits+1
    // Nobody runs round a vehicle that is still moving.
    else if(hit.body&&abs(hit.body.v)>.3)g.blocked=min(g.blocked,.4)
    else if((g.blocked=hit.group?.waits?min(6,g.blocked+dt):g.blocked+dt)>.45&&(!g.aim||hit.body&&g.blocked>1.6)){
      // Round it, on whichever side there is more room. The player is as wide
      // as two of them, and a vehicle has to be passed from end to end.
      const need=g.half+.1,{body}=hit,room=body?3.6:hit.you?g.room+.45:g.room
      let best=null,back=null,lo=g.beside-hit.r,hi=g.beside+hit.r,past=1.7
      if(body){
        // Its corners count, which stick out when it stands at an angle.
        g.point(g.hitAt,g.shift,spot)
        const s=sin(body.yaw),c=cos(body.yaw)
        lo=Infinity;hi=past=-Infinity
        for(let i=-1;i<2;i+=2)for(let k=-1;k<2;k+=2){
          const a=i*body.w*.5,e=k*body.l*.5,dx=body.x+c*a+s*e-spot.x,dz=body.z-s*a+c*e-spot.z,o=dx*spot.rx+dz*spot.rz
          lo=min(lo,o);hi=max(hi,o);past=max(past,dx*spot.dx+dz*spot.dz+.9)
        }
        g.blocked=.5
      }
      for(const to of [g.shift+lo-need,g.shift+hi+need]){
        if(abs(to)>room)continue
        // All the way from here to a step beyond them: there may be a post at the
        // kerb before one even gets there. A trolley is ahead of whoever pushes it.
        let ok=true
        for(let s=g.s-(g.pull?reach:0),end=g.hitAt+past+.1+(g.cart&&!g.pull?reach:0);s<end&&ok;s+=.4){g.point(s,to,spot);if(solid(spot.x,spot.z,g.half))ok=false}
        if(!ok)continue
        // And the step aside itself: not through a car that stands beside them,
        // unless there is no other way than a few steps back first.
        if(body)for(let o=.2,d=to-g.shift;o<abs(d)&&ok;o+=.3)if(meets(g,g.s,g.shift+(d<0?-o:o),.08)>0)ok=false
        if(!ok){if(back==null||abs(to)<abs(back))back=to}
        else if(best==null||abs(to)<abs(best))best=to
      }
      best??=back
      if(best!=null){g.aim=best;g.past=g.hitAt+past}
    }
    if(g.blocked>7){g.skip=2.4;g.blocked=0;stats.ghosts++}
    return limit
  }
  // Back to the middle of the way only when the others are behind: those who
  // are being passed walk on, too. A post ahead leaves no choice.
  function level(g){
    for(let d=.2;d<1.4;d+=.4){g.point(g.s+g.front+d,g.aim,spot);if(solid(spot.x,spot.z,g.half))return false}
    for(let d=-.5;d<g.front+.5;d+=.35){
      g.point(g.s+d,0,spot)
      for(let i=0;i<n;i++){
        const q=discs[i],dx=q.x-spot.x,dz=q.z-spot.z,r=g.half+q.r+.05
        if(dx*dx+dz*dz<r*r&&!(q.party&&q.party===g.party))return true
      }
    }
    return false
  }
  // How deep would whoever leads a group stand in a vehicle there, or their
  // trolley? Nothing or less: there is room.
  function meets(g,s,shift,more=0){
    g.point(s,shift,spot)
    const d=.12+more-gap(spot.x,spot.z)
    if(!g.cart||g.pull)return d
    g.point(s+reach,shift,spot)
    return max(d,.26+more-gap(spot.x,spot.z))
  }
  function advance(g,dt){
    const left=g.end-g.s,was=g.s,aside=g.shift
    let v=g.through?g.want:min(g.want,sqrt(2*.9*max(0,left))+.07)
    g.waits=0
    for(const q of g.gates){
      if(q.open)continue
      const d=q.s-g.s-g.front
      if(d>2.2)continue
      // Asked again until the line is crossed: whoever is held up on the last
      // steps would otherwise walk on long after the cars have started.
      if(d<(q.yes?0:-.4)){q.open=true;continue}
      if(q.yes=q.ok())continue
      v=min(v,sqrt(2*max(0,d)))
      if(q.line&&d<1.2)g.waits=1
    }
    if(dt>0){
      // Whoever steps round somebody keeps moving, but not over a closed line.
      const line=v
      v=min(v,free(g,dt))
      if(g.aim&&v<.3&&g.hit&&!g.hit.you&&!(g.hit.body&&g.hitAt-g.s-g.front<.6))v=min(line,.3)
    }
    g.v+=(v-g.v)*(1-exp(-dt*(v<g.v?9:3)))
    const move=min(max(0,left),g.v*dt)
    g.s+=move;g.skip=max(0,g.skip-move)
    if(g.aim&&g.s>g.past){if(level(g))g.past=g.s+.2;else g.aim=0}
    g.shift+=clamp(g.aim-g.shift,-1,1)*min(1,dt*2.2)*min(1,.35+g.v)
    // The last word: nobody takes a step into a vehicle, forwards or aside.
    // Whoever touches one already gets no closer. Where there is no room to step
    // aside they go back a little first. On top of whom one has been put down,
    // they walk on and out of it.
    if(bodies.length){
      const most=max(0,meets(g,was,aside))+1e-6
      if(most<.4&&meets(g,g.s,g.shift)>most){
        if(!g.aim&&meets(g,g.s,aside)<=most)g.shift=aside
        else{
          const s=max(0,was-.45*dt);g.v=0;g.s=was
          if(meets(g,was,g.shift)>most)g.shift=aside
          if(g.aim&&abs(g.aim-g.shift)>.05&&meets(g,s,g.shift)<=most)g.s=s
        }
      }
    }
    place(g,dt)
    g.arrived=g.end-g.s<.035||g.through&&g.end-g.s<.12
    return g.arrived
  }
  const a={},b={}
  function place(g,dt){
    const {lead,cart}=g
    g.point(g.s,g.shift,a);g.point(g.s+(cart?1.15:.35),g.shift,b)
    const want=yawOf(b.x-a.x,b.z-a.z)
    if(cart){
      if(g.pull){
        // Drawn along behind, with its handle in front.
        lead.x=a.x;lead.z=a.z;lead.yaw+=swing(want-lead.yaw)*(1-exp(-dt*7))
        const dx=lead.x-cart.x,dz=lead.z-cart.z,d=hypot(dx,dz)||1
        cart.x=lead.x-dx/d*reach;cart.z=lead.z-dz/d*reach;cart.yaw=yawOf(-dx,-dz)
      }else{
        cart.yaw+=clamp(swing(want-cart.yaw),-2.1*dt,2.1*dt)
        lead.x=a.x;lead.z=a.z;lead.yaw=cart.yaw
        cart.x=a.x-sin(cart.yaw)*reach;cart.z=a.z-cos(cart.yaw)*reach
      }
      cart.roll+=g.v*dt;lead.fixed=true
    }else{
      // On foot he keeps to the line, but may be pushed off it a little.
      const dx=a.x-lead.x,dz=a.z-lead.z,d=hypot(dx,dz),k=min(1,(g.v+.75)*dt/(d||1))
      if(dt>0){lead.x+=dx*k;lead.z+=dz*k}
      lead.yaw+=swing(want-lead.yaw)*(1-exp(-dt*7))
    }
    lead.path=null
    for(const m of g.mates){
      const {p}=m
      if(p.riding)continue
      if(m.late>0){m.late-=dt;p.path=null;continue}
      let o=m.o,s=g.s+m.a
      g.point(s,g.shift+o,b)
      if(solid(b.x,b.z,.24)||s>g.way.length&&!g.through){o=0;s=g.s-.8-(m.i||0)*.5;g.point(s,g.shift+m.o*.4,b)}
      let dx=b.x-p.x,dz=b.z-p.z
      // Whoever has fallen behind follows the way. The shortest line may lead
      // along the wrong side of a glass wall.
      if(dx*dx+dz*dz>2.6){
        const q=g.way.near(p.x,p.z)
        if(q.s<s-1.4){g.point(q.s+1.1,g.shift,b);dx=b.x-p.x;dz=b.z-p.z}
      }
      const d=hypot(dx,dz),most=(g.v*1.05+min(1.3,d*1.5))*dt,k=min(1,most/(d||1))
      const nx=p.x+dx*k,nz=p.z+dz*k
      // Along a column or a post rather than through it.
      if(!solid(nx,nz,.2)||solid(p.x,p.z,.2)){p.x=nx;p.z=nz}else if(!solid(nx,p.z,.2))p.x=nx;else if(!solid(p.x,nz,.2))p.z=nz
      p.path=null
      const moving=k*d>.3*dt,to=moving&&d>.12?yawOf(dx+b.dx*.8,dz+b.dz*.8):yawOf(b.dx,b.dz)
      if(moving||g.v>.2)p.yaw+=swing(to-p.yaw)*(1-exp(-dt*6))
    }
  }
  // Nobody stands inside anybody. Whoever pushes something keeps the line.
  function settle(dt){
    const most=min(.06,.9*dt)
    let count=0
    for(const p of folk)if(!p.riding&&!p.inside&&count<px.length){who[count]=p;px[count]=p.x;pz[count++]=p.z}
    for(let i=0;i<count;i++){
      const p=who[i]
      for(let k=i+1;k<count;k++){
        const dx=px[k]-px[i],dz=pz[k]-pz[i]
        if(dx>.48||dx<-.48||dz>.48||dz<-.48)continue
        const q=who[k]
        if(p.close&&p.close===q.close)continue
        const want=(p.party===q.party?.4:.48)-(p.child?.08:0)-(q.child?.08:0),d2=dx*dx+dz*dz
        if(d2>=want*want)continue
        const stiffP=p.fixed||p.close,stiffQ=q.fixed||q.close
        if(stiffP&&stiffQ)continue
        const d=sqrt(d2)||.01,over=min(most,want-d),share=stiffP?0:stiffQ?1:.5
        shove(p,-dx/d*over*share,-dz/d*over*share);shove(q,dx/d*over*(1-share),dz/d*over*(1-share))
        px[i]=p.x;pz[i]=p.z;px[k]=q.x;pz[k]=q.z
      }
      if(p.fixed||p.close)continue
      for(const t of carts){
        if(abs(p.x-t.x)>1.7||abs(p.z-t.z)>1.7||t.group&&t.group.lead===p)continue
        const s=sin(t.yaw),c=cos(t.yaw),dx=p.x-t.x,dz=p.z-t.z,right=dx*c-dz*s,ahead=-dx*s-dz*c,long=.55+(t.train||0)*.28
        const ox=.27+.22-abs(right),oz=long+.2-abs(ahead-(t.train||0)*.14)
        if(ox<=0||oz<=0)continue
        if(ox<oz){const f=min(most,ox)*(right<0?-1:1);shove(p,c*f,-s*f)}
        else{const f=min(most,oz)*(ahead<0?-1:1);shove(p,-s*f,-c*f)}
      }
      if(player){
        const dx=p.x-player.x,dz=p.z-player.z,d=hypot(dx,dz)
        if(d<.56){const f=min(most,.56-d)/(d||1);shove(p,dx*f,dz*f)}
      }
      // A step aside for a car that comes close.
      for(const b of bodies){
        const dx=p.x-b.x,dz=p.z-b.z
        if(abs(dx)>8||abs(dz)>8)continue
        const s=sin(b.yaw),c=cos(b.yaw),right=dx*c-dz*s,back=dx*s+dz*c,ox=b.w*.5+.25-abs(right),oz=b.l*.5+.25-abs(back)
        if(ox<=0||oz<=0)continue
        if(ox<oz){const f=min(most,ox)*(right<0?-1:1);shove(p,c*f,-s*f)}
        else{const f=min(most,oz)*(back<0?-1:1);shove(p,s*f,c*f)}
      }
    }
  }
  function shove(p,x,z){
    if(!x&&!z)return
    const X=p.x+x,Z=p.z+z
    if(!wall(X,Z,.2)&&(!boxed(X,Z,.2)||boxed(p.x,p.z,.2))){p.x=X;p.z=Z}
  }
  // Whoever walks on their own goes straight to a place. With a car in between
  // they go along its side to the corner that is the shorter way.
  function round(p,x,z,dt){
    const b=boxed(p.x,p.z,.24)
    if(!b||!p.path&&x===p.x&&z===p.z||boxed(x,z,.12))return
    const s=sin(b.yaw),c=cos(b.yaw),W=b.w*.5+.27,L=b.l*.5+.27,goal=p.path?.[0]
    const lx=(x-b.x)*c-(z-b.z)*s,lz=(x-b.x)*s+(z-b.z)*c,gx=goal?(goal[0]-b.x)*c-(goal[1]-b.z)*s:lx,gz=goal?(goal[0]-b.x)*s+(goal[1]-b.z)*c:lz
    let least=Infinity,tx=lx,tz=lz
    for(let i=-1;i<2;i+=2)for(let k=-1;k<2;k+=2){
      if(!(abs(lx)>W-.14&&lx*i>0||abs(lz)>L-.14&&lz*k>0))continue
      const far=hypot(i*W-lx,k*L-lz)
      if(far<.06)continue
      const way=far+hypot(gx-i*W,gz-k*L)
      if(way<least){least=way;tx=i*W;tz=k*L}
    }
    const dx=tx-lx,dz=tz-lz,d=hypot(dx,dz)
    p.x=x;p.z=z
    if(d<.01)return
    const k=min(d,(p.pace||1)*dt)/d,mx=(dx*c+dz*s)*k,mz=(dz*c-dx*s)*k
    if(!wall(x+mx,z+mz,.2)){p.x+=mx;p.z+=mz}
    p.yaw+=swing(yawOf(mx,mz)-p.yaw)*(1-exp(-dt*9))
  }
  return {
    folk,carts,groups,stats,createGroup,
    add(p){Object.assign(p,{lx:p.x,lz:p.z,vx:0,vz:0,path:null,face:p.face??null});folk.push(p);return p},
    remove(p){const i=folk.indexOf(p);if(i>=0)folk.splice(i,1);p.gone=true},
    gather,settle,
    // Those who walk on their own. Groups are moved by their scenes.
    walk(dt){
      for(const p of folk)if(!p.group&&!p.riding){
        const {x,z}=p;step(p,dt)
        if(bodies.length&&!p.inside)round(p,x,z,dt)
      }
    },
    boxed,
    // Is this place free for somebody to appear?
    empty(x,z,r=.9){for(const p of folk)if(!p.inside&&hypot(p.x-x,p.z-z)<r)return false;return !player||hypot(player.x-x,player.z-z)>r+1},
    // Is there anybody in this strip? For cars that want to move.
    strip(x,z,yaw,long,wide){
      const s=sin(yaw),c=cos(yaw)
      let near=Infinity
      for(let i=0;i<n;i++){
        const q=discs[i]
        if(q.car)continue
        const dx=q.x-x,dz=q.z-z,ahead=-dx*s-dz*c
        if(ahead<-.2||ahead-q.r>long||abs(dx*c-dz*s)>wide+q.r)continue
        near=min(near,max(0,ahead-q.r))
      }
      return near
    },
    clear(){folk.length=0;groups.clear();carts.clear();n=0;bodies=none}
  }
}
