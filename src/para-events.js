// Short seasonal activities in the playable city. NPCs share the existing
// landmark crowd pool. A change of day, weather or festival retires the set.
import {compileSite} from './landmark-kit.js'
import {ink,green,red,white,cream,brass,wood,steel,lamp,sides} from './neighborhood-kit.js'

const shade=[green,red,0x224876]
const fair=(site,title,bn,points,actions,pay=75)=>({site,title,bn,points,actions,pay})
export const gatherings={
  iftar:fair('chawk','Chawk iftar drive','ইফতার বিতরণ',[[10,34],[0,34],[-18,35]],
    ['Pack dates for the queue','Add a cup of sharbat','Hand out the iftar boxes']),
  sehri:fair('geneva','Late sehri service','সেহরি',[[-1.7,12],[1.7,1],[-1.7,-11]],
    ['Take a sehri order','Wrap hot bread','Serve the early shift']),
  eid:fair('kamalapur-rail','Eid homecoming','ঈদযাত্রা',[[10,30],[-11,30],[20,30]],
    ['Read the coach list','Tag the family’s luggage','Guide the family to their platform'],110),
  adha:fair('kawran','Eid cattle market','কোরবানির হাট',[[-10,13],[0,10],[10,13]],
    ['Collect a bundle of hay','Fill the water trough','Bring the feed to the handler'],105),
  boishakh:fair('tsc','Pohela Boishakh workshop','শুভ নববর্ষ',[[10,26],[-9,26],[-17,23]],
    ['Choose the tiger mask','Paint its red stripes','Raise the mask for the procession']),
  books:fair('tsc','Ekushey Book Fair','অমর একুশে বইমেলা',[[9,24],[-8,26],[18,27]],
    ['Collect a little magazine','Ask the author to sign it','Deliver it to the reading circle'],90),
  hartal:fair('farmgate-bridge','Green Road diversion','বিকল্প পথ',[[-3.7,23],[-3.7,15],[-3.7,-15]],
    ['Collect diversion notices','Post by the south steps','Cross the footbridge and post on the far side'],95),
  victory:fair('mirpur','Mirpur victory lap','বাংলাদেশের জয়',[[10,81],[-13,81],[20,83]],
    ['Pick up a flag','Join the supporters','Raise the flag beside the stadium'],65),
  rain:fair('sadar','Sadarghat flood relief','বন্যা সহায়তা',[[6,38],[-6,36],[12,36]],
    ['Collect sandbags','Protect the waiting area','Deliver dry supplies to the pier'],115),
  outage:fair('dmc','Hospital generator run','জরুরি বিদ্যুৎ',[[12,41],[-12,41],[20,41]],
    ['Collect spare batteries','Bring a lantern to the queue','Check the backup power light'],120),
  winter:fair('sarobar','Pitha and badminton','শীতের পিঠা',[[12,9],[-12,9],[1,-6]],
    ['Collect warm pitha','Pick up a racket','Return three shuttles on the stage'],85)
}
export function happeningFor(c){
  if(!c)return
  if(c.blackout)return 'outage'
  if(c.hartal)return 'hartal'
  if(c.victory)return 'victory'
  if(c.boishakh)return 'boishakh'
  if(c.adha)return 'adha'
  if(c.eid)return 'eid'
  if(c.ramadan)return c.hour<5||c.hour>=22?'sehri':'iftar'
  if(c.bookFair)return 'books'
  if(c.rain||c.wet>.78)return 'rain'
  if(c.season==='Winter'&&c.hour>=6&&c.hour<23)return 'winter'
}

function flags(b,x,z,col){
  b.cyl(x,0,z,.036,4.51,wood)
  b.moving('flags',()=>{
    for(let i=0;i<9;i++)b.box(x+.07+.146*i,3.54+.062*Math.sin(i*.81),z+.122*Math.sin(i*.8),.15,.85,.045,col)
    if(col===green)b.ball(x+.58,3.74,z+.15,.242,.24,.038,red)
  })
}
function cow(b){
  const hide=0x895030
  b.ball(0,.65,0,.88,.49,.39,hide)
  b.ball(.45,1.16,0,.36,.272,.28,hide)
  b.ball(.81,.97,0,.36,.34,.28,hide)
  b.ball(1.03,.97,.035,.29,.25,.234,0xc4a17d)
  for(const s of sides){
    for(const t of sides){
      b.beam(.56*s,1,.22*t,.63*s,.11,.23*t,.083,hide)
      b.cyl(.63*s,.03,.23*t,.103,.126,ink)
    }
    b.beam(.88,1.48,s*.12,.83,1.86,s*.36,.044,cream)
    b.ball(.79,1.39,s*.3,.162,.079,.184,hide)
    b.ball(1,1.39,s*.217,.041,.041,.041,ink)
  }
  b.block(0,0,0,2.5,1.58,1)
  b.moving('tail',()=>b.beam(-.83,1.26,.05,-1.06,.26,.14,.03,hide))
}
function booth(b,id,event,i){
  const accent=shade[i]
  const x=event.points[i][0],z=event.points[i][1]
  b.with(x,0,z,0,()=>{
    if(id==='adha'&&i===2){
      cow(b)
      flags(b,-1.31,0,red)
    }else if(id==='winter'&&i===2){
      for(const s of sides)b.cyl(3.72*s,.1,0,.056,1.76,green)
      for(let j=0;j<9;j++)b.box(0,.85+j*.121,0,7.42,.018,.02,white)
      for(let i=-18;i<=18;i++)b.box(i*.2,.86,0,.01,.98,.02,white)
      b.box(0,1.84,0,7.55,.063,.044,white)
      b.moving('shuttle',()=>{
        b.cyl(0,.012,0,.091,.22,white,.175)
        b.ball(0,-.076,0,.082,.072,.082,brass)
      })
      b.person(0,-2.56,Math.PI)
      return
    }else{
      b.solid(0,0,0,2.51,.92,.84,accent,'wood')
      b.box(0,.91,0,2.65,.075,.91,cream,'wood')
      for(const s of sides)b.cyl(s*1.21,0,-.26,.048,2.66,wood)
      b.box(0,2.52,-.42,2.89,.16,2.15,accent)
      for(let n=-7;n<=7;n++)b.box(n*.19,2.3,.59,.2,.31,.068,n%2?accent:cream)
      b.sign(0,1.88,.65,2.72,.42,event.bn,accent,white)
      if(id==='books'){
        for(let n=0;n<11;n++){
          const h=.29+.14*Math.cos(n)
          b.box(-1.04+n*.201,.988,0,.17,h,.31,[ink,brass,green,red][n%4])
          b.box(-1.04+n*.201,1.12,.16,.132,.022,.013,cream)
        }
      }else if(id==='hartal'){
        for(let n=-3;n<=3;n++)b.box(.34*n,.14,.446,.17,.69,.032,n%2?0xff9b2a:white)
        b.sign(0,.31,.49,1.45,.32,'DETOUR  →',ink,white)
      }else if(id==='victory'||id==='boishakh'){
        flags(b,-1.24,-.05,green)
        b.ball(0,1.04,0,.48,.47,.064,brass)
        for(const s of sides)b.ball(.19*s,1.55,.069,.081,.092,.03,ink)
        b.ball(0,1.24,.068,.099,.085,.029,red)
      }else if(['rain','eid','outage'].includes(id)){
        for(let j=0;j<3;j++){
          const x=(j-1)*.71
          b.box(x,1,0,.64,.49,.43,[0xbd8351,steel,green][j])
          b.box(x,1.49,0,.26,.09,.067,ink)
          b.box(x,1.09,.224,.16,.28,.031,id==='outage'?lamp:cream,id==='outage'?'light':'plain')
        }
      }else{
        for(let n=-2;n<=2;n++){
          b.cyl(n*.44,.989,.06,.2,.052,white)
          b.ball(n*.44,1.04,.06,.151,.082,.142,n%2?brass:0x99532e)
        }
      }
      b.person(.35,-.94,Math.PI)
    }
    b.person(id==='sehri'?-1.28*Math.sign(x):-1.42,1.75,-.63)
    if(id==='eid'||id==='victory'||id==='books')b.person(1.45,2.14,.62)
  })
}
export function eventSet(site,id){
  const event=gatherings[id]
  return {x:site.x,z:site.z,yaw:site.yaw,name:event.title,build(b){
    event.points.forEach((_,i)=>booth(b,id,event,i))
    b.moving('goal',()=>{
      b.cyl(0,.29,0,.17,.09,lamp,.19,10,'light')
      b.cyl(0,0,0,.012,.29,brass,.21,10,'light')
    })
    if(id==='victory'||id==='boishakh'){
      for(let j=0;j<8;j++)flags(b,(j-3.5)*3,event.points[0][1]-3.66,green)
    }
  }}
}

// Limit a hartal to a single through segment with a public alternative.
// A failed or disconnected route search never closes the road network.
export function strikeSegment(city,site){
  if(!city?.nearby||!site)return
  const candidates=city.nearby(site.x,site.z,158).filter(e=>e.name==='Green Road'&&
    e.start.links.length>1&&e.end.links.length>1)
  const dist=e=>Math.hypot((e.start.x+e.end.x)/2-site.x,(e.start.z+e.end.z)/2-site.z)
  for(const edge of candidates.sort((a,b)=>dist(a)-dist(b))){
    const seen=new Set([edge.start]),queue=[edge.start]
    for(let i=0;i<queue.length&&i<420;i++){
      for(const e of queue[i].links){
        if(e===edge)continue
        const other=e.start===queue[i]?e.end:e.start
        if(other===edge.end)return edge
        if(seen.has(other))continue
        seen.add(other)
        queue.push(other)
      }
    }
  }
}
export function createParaEvents(g,scene){
  const sites=g.landmarks.byId
  let id,event,site,stage,day,step=0,edge,shuttle=0,hits=0
  const blocked=e=>e===edge
  function release(){
    if(!stage)return
    if(site.gathering===stage)delete site.gathering
    stage.dispose()
    stage=null
  }
  function reset(){
    release()
    if(g.city?.strikeBlocked===blocked){delete g.city.strikeBlocked;g.pathTime=0}
    id=event=site=day=edge=undefined
    shuttle=hits=step=0
  }
  const key=()=>'para-'+id
  function target(){
    if(!event||step>=3)return
    const [x,z]=event.points[step]
    return {...site.world([x,z+1.56]),name:event.title+' · '+(step+1)+'/3',activity:true,happening:id,place:site.id}
  }
  function update(dt){
    const next=g.landmarks.remote?undefined:happeningFor(g.clock)
    if(next!==id||day!==g.clock?.ordinal){
      const was=id
      reset()
      day=g.clock?.ordinal
      if(was&&g.waypoint?.happening===was){g.waypoint=null;g.pathTime=0}
      const candidate=gatherings[next]
      if(!candidate||!sites.has(candidate.site))return
      id=next;event=candidate;site=sites.get(event.site)
      const progress=g.ledger?.events?.[key()]
      if(progress?.day===day)step=Math.min(3,progress.score)
      if(id==='hartal'){
        edge=strikeSegment(g.city,site)
        if(edge){g.city.strikeBlocked=blocked;g.pathTime=0}
      }
    }
    if(!event)return
    const [x,z]=site.local(g.pos.x,g.pos.z)
    const distance=Math.hypot(x,z)
    if(distance>site.radius+96){release();return}
    if(!stage&&distance<site.radius+75){
      const layer=compileSite(eventSet(site,id))
      // If a festival starts while the player is standing in a future stall,
      // let them step clear before activating its collision boxes.
      stage=layer
      scene.add(stage.node)
    }
    if(!stage)return
    if(site.gathering!==stage&&stage.blocks.height(x,z,0)!==null)site.gathering=stage
    const t=g.time
    if(step<3){
      const [u,v]=event.points[step]
      stage.move('goal',u,3.07+.17*Math.sin(t*3.1),v+.28)
    }else stage.move('goal',0,-7,0)
    stage.move('flags',0,.045*Math.sin(t*2.88),.065*Math.sin(t*3.52))
    stage.move('tail',0,.04*Math.sin(t*2.77),.1*Math.sin(t*2.03))
    if(id==='winter'){
      if(shuttle>0){
        shuttle+=dt
        if(shuttle>2.24){shuttle=hits=0;g.alert('Shuttle down · E to serve again')}
      }
      const arc=shuttle/2
      stage.move('shuttle',1,1.48+2.87*Math.sin(Math.PI*arc),-8.2+arc*4.22)
    }
  }
  function available(){
    if(!event||!stage||step>=3||g.type!=='foot'||g.knockedOut||g.shops?.inside||g.heat>0||
      g.delivery||g.alap?.busy||g.outings?.busy||g.landmarks.remote||g.pos.y>.42)return false
    const p=target()
    return Math.hypot(p.x-g.pos.x,p.z-g.pos.z)<2.67
  }
  function prompt(){
    if(!available())return null
    if(id==='winter'&&step===2){
      if(!shuttle)return ['E','Serve at the net']
      return ['E',shuttle>1.55?'Return now  ·  '+hits+'/3':'Watch the shuttle']
    }
    return ['E',event.actions[step]+'  ·  '+(step+1)+'/3']
  }
  function interact(){
    if(!available())return
    if(id==='winter'&&step===2){
      if(!shuttle){shuttle=.01;return}
      if(shuttle<=1.55){shuttle=hits=0;g.alert('Too early · Watch the shuttle');return}
      if(++hits<3){shuttle=.01;return}
      shuttle=hits=0
    }
    step++
    if(g.ledger?.events)g.ledger.events[key()]={day,score:step}
    if(step===3){
      g.cash+=event.pay
      g.rep+=14
      if(['iftar','winter','sehri'].includes(id))g.health=Math.min(100,g.health+18)
      if(g.waypoint?.happening===id){g.waypoint=null;g.pathTime=0}
      g.post?.(event.title+' · '+site.name)
      g.alert(event.title+'  ·  +৳'+event.pay+'  ·  +14 followers')
    }else{
      if(!g.waypoint||g.waypoint.happening===id){g.waypoint=target();g.pathTime=0}
      g.alert(event.actions[step]+'  ·  '+(step+1)+'/3')
    }
    g.saveWallet?.()
  }
  return {reset,update,prompt,interact,get notice(){
    return event?event.title+' · '+site.name+(step>=3?' · Complete':' · '+(step+1)+'/3'):''
  },get target(){return target()}}
}
