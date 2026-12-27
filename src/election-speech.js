// What one hears. Some of it runs by the clock: the forum, the hour of the
// forms, a candidate at a table, the count, the result. The rest is overheard
// when the visitor is close and nothing else is being said. One voice for
// everything, so nobody talks over anybody, see living-voice.js.
import {count,court,lateBus,leaflets,poll,questions,readers,spoken,timeOf} from './election-lines.js'
import {ceremonyOf,forumOf,itemAt,nominationAt,pause,talksFor,visitAt} from './election-forum.js'
import {canteenOpen,live,playing} from './election-roster.js'
import {polls} from './election-places.js'
import {stage} from './ducsu-plan.js'
import {departures} from './election-bus.js'
import {times} from './election-cycle.js'

const {hypot,floor}=Math
export const lay=(lines,t=0)=>lines.map(line=>{const at=t;t+=timeOf(line)+pause;return {at,to:t-pause,line}})
export const questionOf=id=>questions.find(q=>q.id===id)
const beat=26                                             // seconds between two moments of the count

// The scripted line for this moment: {site,item,reach,within,at}. `at` is
// where the sound comes from when the speaker cannot be found.
const last={key:'',items:null}
function laid(key,make){if(last.key!==key){last.key=key;last.items=make()}return last.items}
export function scripted(s,near){
  const {n,phase,clock}=s,m=clock.minute
  if(near.ducsu!==undefined){
    if(phase==='forum')return {site:'ducsu',item:itemAt(forumOf(n).items,s.t),reach:44,within:46,at:[stage.mic.u,stage.mic.v]}
    if(phase==='result'){
      const show=ceremonyOf(n,s.choice)
      if(s.t<show.length)return {site:'ducsu',item:itemAt(show.items,s.t),reach:44,within:46,at:[stage.read.u,stage.read.v]}
    }
    if(phase==='nominate'){
      const d=nominationAt(n,m)
      return {site:'ducsu',item:itemAt(laid('n'+n+'/'+d.i,()=>lay(d.lines,3)),d.t),reach:13,within:12,at:[9.1,-.6],indoors:true}
    }
    if(phase==='seal'&&s.t<14)return {site:'ducsu',item:itemAt(laid('s',()=>lay(poll.shut,1.5)),s.t),reach:15,within:17,at:[.5,8.6]}
    if(phase==='count'&&m<times.done-2){
      const i=floor(s.t/beat),t=s.t-i*beat
      const items=laid('c'+n+'/'+i,()=>lay(i===0?count.open:i%2?[count.read[(i>>1)%count.read.length]]:count.watch[((i>>1)+n)%count.watch.length].lines,1.5))
      return {site:'ducsu',item:itemAt(items,t),reach:16,within:19,at:[-.6,7]}
    }
  }
  if(near.modhu!==undefined){
    const v=visitAt(n,m)
    // In Ramadan the canteen is shut until iftar, and nobody sits there.
    if(s.k===0&&v&&canteenOpen(clock))return {site:'modhu',item:itemAt(laid('v'+n+'/'+v.i,()=>lay(v.scene.lines,3.5)),v.t),reach:14,within:13,at:[live[v.table].u,live[v.table].v]}
  }
  return null
}

export function createSpeech(g,{voice,site,where,queue,crowd,present}){
  let shown=null,talk=null,step=0,idle=3,turn=0,wait=0,since=0
  const greeted=new Map()
  const away=(id,[u,v])=>{const w=site(id).world([u,v]);return hypot(w.x-g.pos.x,w.z-g.pos.z)}
  function say(line,id,place,reach,now){
    const p=where(id,line.who)||site(id).world(place)
    voice.say({...spoken(line),site:id},{x:p.x,z:p.z,reach},{now})
  }
  function end(){for(const p of Object.values(talk?.bodies||{}))p.say=null;talk=null;idle=9+turn%4*2}
  // `bodies` are people of the crowd who lend their bodies to the names.
  function begin(lines,id,place,{within=14,bodies=null,seated=false}={}){talk={lines,id,place,within,bodies,seated};step=0;turn++}
  function overhear(s,near,dt){
    if(talk){
      if(away(talk.id,talk.place)>talk.within+4){voice.stop();return end()}
      if(voice.busy)return
      const line=talk.lines[step++]
      if(!line)return end()
      const body=talk.bodies?.[line.who]
      for(const p of Object.values(talk.bodies||{}))p.say=p===body?talk.seated?'whisper':'talk':talk.seated?null:'listen'
      if(body){const p=site(talk.id);say(line,talk.id,p.local(body.x,body.z),15,false)}else say(line,talk.id,talk.place,15,false)
      return
    }
    if(voice.busy)return
    // Somebody with a bundle of paper speaks to everybody who passes.
    for(const [id,p] of present())if(p.want?.act==='give'&&!p.path){
      const at=where(id,p.name),d=hypot(at.x-g.pos.x,at.z-g.pos.z)
      if(d<4.4&&!(g.time-greeted.get(p.name)<50)){greeted.set(p.name,g.time);say(leaflets[p.name],id,[0,0],13,false);return}
    }
    if((idle-=dt)>0)return
    idle=1.1
    if(s.phase==='poll')for(const id in polls)if(near[id]!==undefined){
      const p=polls[id],spot=p.queue[2],q=queue(id)
      if(away(id,spot)>11)continue
      if(turn%3===0)return begin([poll.steward[turn%poll.steward.length]],id,[p.steward.u,p.steward.v])
      // Nobody who fasts talks about a shingara.
      const wishes=s.clock.ramadan&&s.clock.minute<s.clock.sunset?poll.queue.filter(w=>w.id!=='p-queue4'):poll.queue
      const wish=wishes[(turn+s.n)%wishes.length],pair=q?.pair(wish)
      if(!pair){turn++;continue}
      return begin(wish.lines,id,spot,{bodies:Object.fromEntries(Object.entries(pair).map(([k,o])=>[k,o.b]))})
    }
    if(near.modhu!==undefined&&!(s.k===0&&visitAt(s.n,s.clock.minute))){
      const t=live.a
      if(away('modhu',[t.u,t.v])<8.5){
        // Only a talk whose people really sit here.
        const here=new Set();for(const [id,p] of present())if(id==='modhu'&&p.want?.chair?.startsWith('t'+t.n)&&!p.path)here.add(p.name)
        const list=talksFor(s.since<5?s.effect:null).filter(o=>o.lines.every(l=>here.has(l.who)))
        if(list.length)return begin(list[(turn+s.clock.ordinal)%list.length].lines,'modhu',[t.u,t.v],{within:9})
      }
    }
    if(near.ducsu!==undefined&&playing(s)&&s.phase!=='evening'&&away('ducsu',[17.6,12.9])<13&&turn%3!==1)return begin(court[0].lines,'ducsu',[17.6,12.9])
    // Two strangers of the crowd, side by side.
    const couple=(name,lines,id,within,seated)=>{
      const list=crowd()?.people(name).filter(p=>!p.path)||[],names=[...new Set(lines.map(l=>l.who))]
      for(const a of list)for(const b of list)if(a!==b&&hypot(a.x-b.x,a.z-b.z)<1.9&&crowd().fits(a,names[0])&&crowd().fits(b,names[1])){
        const place=site(id).local(a.x,a.z)
        if(away(id,place)<within){begin(lines,id,place,{within,bodies:{[names[0]]:a,[names[1]]:b},seated});return true}
      }
    }
    if(near.tsc!==undefined&&couple('bus',lateBus[+(s.clock.minute>=departures[0])].lines,'tsc',12))return
    if(near.library!==undefined&&s.effect==='library'&&couple('readers',readers[0].lines,'library',8,true))return
    turn++
  }
  return {
    // `near` holds the distance to every place that is awake.
    update(dt,s,near){
      voice.update(dt);since+=dt
      // Ten times a second is soon enough to notice the next line.
      if((wait-=dt)>0)return
      const passed=since;since=0;wait=.1
      const now=scripted(s,near),close=now&&away(now.site,now.at)<now.within&&(!now.indoors||g.pos.y>.2)
      const item=close?now.item:null
      if(item!==shown){
        shown=item
        if(item){if(talk)end();say(item.line,now.site,now.at,now.reach,true)}
      }
      // Between two sentences of a scene nobody starts a talk of their own.
      if(!close)overhear(s,near,passed)
    },
    say(line,id,place){if(talk)end();say(line,id,place,16,true);idle=9},
    // The seat of a talk that is going on, for the queue and for tests.
    get talk(){return talk},get scene(){return shown},
    reset(){if(talk)end();shown=null;idle=3;wait=0;greeted.clear();voice.stop()}
  }
}
