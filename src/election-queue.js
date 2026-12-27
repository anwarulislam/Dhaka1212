// The queue in front of a polling place. It moves: one after another goes to
// the desk, marks a paper behind a screen, drops it into the box and leaves.
// These people are bodies of the shared crowd. What they mark is not known,
// not even to the game, and nobody asks them.
import {walk} from './street-flow.js'
import {atBooth,atBox,atDesk} from './election-places.js'
import {treads} from './election-ways.js'
import {hashOf} from './hall-crowd.js'

const {hypot,min}=Math
const atThe={desk:q=>q.step==='desk',box:q=>q.step==='box'}
const calls=13                                            // seconds between two voters
export function createQueue(crowd,site,p,{few=false}={}){
  const people=[],spots=few?p.queue.slice(0,4):p.queue,level=treads[site.id]||(()=>0),booths=p.booths.map(()=>null)
  let next=2,join=4,made=0,closed=false,voted=0
  const world=([u,v])=>{const w=site.world([u,v]);return [w.x,w.z]}
  const line=()=>people.filter(q=>q.step==='line').sort((a,b)=>a.i-b.i)
  const facing=i=>{const a=spots[i],b=i?spots[i-1]:[p.ask.u,p.ask.v];return Math.atan2(a[0]-b[0],a[1]-b[1])}
  function body(u,v,yaw){
    const seed=hashOf(site.id+'/'+made++)%9973,[x,z]=world([u,v])
    return crowd.join({x,y:level(u,v),z,yaw:site.yaw+yaw,seed,rest:'idle'},people.slice(-3).map(q=>q.b))
  }
  // The legs in the frame of the site, and which way to look at the end.
  function send(q,points,yaw){q.b.path=points.map(world);q.b.face=yaw==null?null:site.yaw+yaw;q.walking=true}
  // Take place i. Somebody still on the way there only gets a new last point.
  function place(q,i){
    if(q.i===i&&q.walking!==undefined)return
    q.i=i
    if(q.b.path?.length>1){q.b.path[q.b.path.length-1]=world(spots[i]);q.b.face=site.yaw+facing(i)}
    else send(q,[spots[i]],facing(i))
  }
  function arrive(now){
    const i=line().length
    if(i>=spots.length)return
    const [u,v]=now?spots[i]:p.come[0],b=body(u,v,facing(i))
    if(!b)return
    const q={b,step:'line',i,t:0,walking:false};people.push(q)
    if(!now)send(q,[...p.come.slice(1),spots[i]],facing(i))
  }
  function leave(q){q.step='out';crowd.take(q.b,null);q.b.rest='idle';send(q,[...p.exit,...p.go],null)}
  return {
    people,line,get voted(){return voted},
    // Everybody at once, for a visitor who comes in the middle of the day.
    fill(){while(people.length<spots.length){const n=people.length;arrive(true);if(people.length===n)return}},
    // The boxes are sealed. Whoever has no paper yet goes home.
    close(){if(closed)return;closed=true;for(const q of people)if(q.step==='line'||q.step==='desk')leave(q)},
    clear(){for(const q of people)crowd.crowd.remove(q.b);people.length=0;booths.fill(null)},
    // `held` while the visitor stands at the desk, `mine` the booth they use.
    update(dt,{held=false,mine=-1,wet=false}={}){
      next-=dt;join-=dt
      const first=!closed&&!held&&next<0&&!people.some(atThe.desk)?line()[0]:null
      if(first&&!first.b.path&&first.i===0){
        const d=atDesk(p)
        first.step='desk';first.t=0;send(first,[[d.u,d.v]],d.yaw);next=calls+made%4
        for(const [i,q] of line().entries())place(q,i)
      }
      if(!closed&&join<0&&people.length<spots.length+4&&line().length<spots.length){join=calls-1+made%5;arrive(false)}
      for(let i=people.length;i--;){
        const q=people[i],{b}=q,there=walk(b,dt,q.step==='out'||q.step==='line'?1.22:.95)
        if(q.walking){b.y=level(...site.local(b.x,b.z));q.walking=!there}
        const under=crowd.cover(b,wet&&b.y<.2&&(q.step==='line'||q.step==='out'))
        if(!there)continue
        q.t+=dt
        if(q.step==='line'&&!under)b.rest=b.say||['idle','phone','fold','idle','listen'][(b.seed+Math.floor(q.t/9))%5]
        if(b.rest==='phone')crowd.take(b,'phone');else if(q.step==='line'&&!under)crowd.take(b,null)
        if(q.step==='desk'){
          b.rest='listen'
          const k=booths.findIndex((o,i)=>!o&&i!==mine)
          if(q.t>5&&k>=0){const s=atBooth(p,k);booths[k]=q;q.booth=k;q.step='booth';q.t=0;crowd.take(b,'ballot');send(q,[...p.round,[s.u,s.v]],s.yaw)}
        }else if(q.step==='booth'){
          b.rest='mark'
          if(q.t>8+b.seed%6&&!people.some(atThe.box)){const s=atBox(p);booths[q.booth]=null;q.step='box';q.t=0;b.rest='idle';send(q,[...p.past[q.booth%p.past.length],[s.u,s.v]],s.yaw)}
        }else if(q.step==='box'){
          if(!q.dropped){q.dropped=true;crowd.crowd.play(b,'drop')}
          if(q.t>1.4)crowd.take(b,null)
          if(q.t>2.7){voted++;leave(q)}
        }else if(q.step==='out'){crowd.crowd.remove(b);people.splice(i,1)}
      }
    },
    // Two neighbours who stand still and could be the two people of a talk.
    pair(talk){
      const names=[...new Set(talk.lines.map(l=>l.who))],list=line().filter(q=>!q.b.path)
      for(let i=1;i<list.length;i++)for(const [a,b] of [[list[i-1],list[i]],[list[i],list[i-1]]]){
        if(crowd.fits(a.b,names[0])&&crowd.fits(b.b,names[1]))return {[names[0]]:a,[names[1]]:b}
      }
      return null
    },
    // Somebody marks a paper in this booth just now.
    busy:i=>!!booths[i],
    near(x,z){return people.reduce((d,q)=>min(d,hypot(q.b.x-x,q.b.z-z)),99)}
  }
}
