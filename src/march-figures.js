// The bodies of the thirty-six. march-walkers.js says where each of them is,
// street-crowd.js draws them as a few instanced students, and this file only
// decides who wears what, who holds what, and who talks, listens, answers a
// call or holds up the traffic. `mood` comes from march-show.js.
// Everybody is there on every quality. Performance has fewer different bodies.
import {createCrowd,moves} from './street-crowd.js'
import {size,speaker,talks} from './march-crowd.js'
import {times,pace} from './march-clock.js'
import {createCloth} from './march-cloth.js'

const {sin,cos,abs,exp,PI,floor}=Math
const speaks=(strength,quick)=>(u,t)=>{
  u.social({time:t,elapsed:t,attention:.9,accent:strength,gesture:'talk'})
  u.talk?.(Math.max(0,.4+.4*sin(t*quick)*sin(t*7.3)),t)
}
// Two hands at the top edge of the banner, one with a stick or a megaphone,
// a fist that goes up with every step, and palms.
const holding=hand=>{hand(-1,[-.34,1.3,-.34],.92);hand(1,[.34,1.3,-.34],.92)}
const stick=(hand,k)=>hand(1,[.25,1.24+.02*sin(k*PI*4),-.33],.95)
const calling=(hand,k)=>hand(1,[.13,1.42+.012*sin(k*PI*4),-.3],.92)
const fist=(hand,k)=>{const up=.5-.5*cos(k*PI*4);hand(1,[.25-.03*up,1.66+.2*up,-.2+.06*up],1)}
export const clips={
  // One walk for coming, marching and going home. Its steps follow the ground
  // that is really covered, so nobody slides.
  walk:{gait:pace*.96,frames:24},
  idle:{...moves.idle,frames:18},listen:{...moves.listen,frames:16},talk:{...moves.talk,frames:30},
  address:{seconds:7.2,frames:36,act:speaks(1,16),arms:calling},
  banner:{gait:pace*.96,frames:24,arms:holding},stretch:{seconds:6,frames:14,arms:holding},
  card:{gait:pace*.96,frames:24,arms:stick},show:{seconds:7,frames:14,arms:stick},
  call:{gait:pace*.96,frames:24,arms:calling},fist:{gait:pace*.96,frames:24,arms:fist},cheer:{seconds:1.6,frames:16,arms:fist},
  clap:{seconds:3.2,frames:40,arms(hand,k){const c=.02+.13*abs(sin(k*PI*8));hand(-1,[-c,1.2,-.36],.12);hand(1,[c,1.21,-.36],.12)}},
  // The marshals: one palm towards the cars, the other arm out low.
  stop:{seconds:5,frames:18,arms(hand,k){
    const sway=.025*sin(k*PI*2)
    hand(1,[.3,1.58+sway,-.45],.02);hand(-1,[-.44,1.12-sway,-.27],.08)
  }}
}
// The first two are the bodies of the marshals and of the two with the banner,
// the next two are a man and a woman: one calls, the other comes to the front
// at the stop and speaks. Nobody else needs those movements.
const some=Object.keys(clips).filter(k=>!['stop','address','banner','stretch','call'].includes(k)),pair=[...some,'stop','banner','stretch']
export const kinds=[{body:3,campus:true,only:pair},{body:4,campus:true,cut:2,only:pair},{body:10,campus:true,only:[...some,'address','call']},
  {body:11,campus:true,cut:2,only:[...some,'address','call']},{body:6,campus:true,cut:2,only:some},{body:8,campus:true,only:some}]
// Everyday colours, not a uniform: washed cotton, a few bright ones.
const dyes=[0x3f6189,0xefe8d8,0x7d3140,0x2f6d5c,0xd7a33e,0x6a707a,0xb2583a,0x93abc2,0x4a4059,0xc4b48f,0xa83f5c,0x31708a]

// Who carries which placard, and who hands out the sheets on the kerb side.
export const cards={4:0,8:1,11:2,15:3,19:1,22:2,25:0,28:3,32:1},bills=17
const loud=i=>(i*7)%5<3

// `road` is what createMarchRoad returns.
export function createFigures(g,scene,cam,road){
  // `woman` says that a woman calls and a man speaks, see the voices.
  const {list}=road.walkers,people=[],mood={kind:null,cloth:false,woman:false}
  let crowd=null,quality=null,made=0,cloth=null,woman=false
  // Two men and two women out of four, in a mixed order, and the same person
  // at the same place every time.
  const kindOf=(p,n)=>p.role==='marshal'||p.role==='banner'?p.i%2:p.role==='leader'?2+woman:p.i===speaker?3-woman:(p.i*5+floor(p.i/4))%n
  function clear(){crowd?.dispose();cloth?.dispose();crowd=cloth=null;people.length=made=0}
  // The megaphone goes over to the one who speaks, and back again.
  const lent=()=>road.state.t>talks.from-.5&&road.state.t<talks.to+3
  const thing=p=>p.role==='banner'?p.i||mood.cloth?null:'roll':p.role==='leader'||p.i===speaker?(p.i===speaker)===lent()?'horn':null:p.i===bills?'bills':cards[p.i]===undefined?null:'card'+cards[p.i]
  function gait(p){
    if(p.role==='banner')return mood.cloth?'banner':'walk'
    if(p.role==='leader')return mood.kind==='call'?'call':'walk'
    if(cards[p.i]!==undefined)return 'card'
    return mood.kind==='answer'&&p.road&&p.role==='crowd'&&p.i!==bills&&loud(p.i)?'fist':'walk'
  }
  function rest(p,t){
    const {phase}=road.state
    if(p.role==='marshal'&&p.road&&t<times.sets-3)return 'stop'
    if(p.role==='banner'&&mood.cloth)return 'stretch'
    if(cards[p.i]!==undefined)return 'show'
    if(mood.kind==='speech'?p.i===speaker:mood.kind==='call'&&p.role==='leader')return 'address'
    if(mood.kind==='clap'&&p.i!==bills&&p.i!==speaker)return 'clap'
    if(mood.kind==='answer'&&p.road&&p.role==='crowd'&&p.i!==bills&&loud(p.i))return 'cheer'
    if(t>times.halts&&t<times.goes&&phase==='address')return p.i===speaker||p.i%7===3?'idle':'listen'
    // Before they set off one of each four talks at a time.
    if(phase==='gathering')return (floor(t/5.5)+p.i)%4===0?'talk':p.i%3===0?'idle':'listen'
    return 'idle'
  }
  // Called once a frame after everybody has moved, also when the player rides
  // past. Makes the bodies on the way there and drops them on leaving.
  function update(dt){
    if(!road.near){if(crowd)clear();return}
    if(crowd&&(quality!==g.settings?.quality||woman!==mood.woman))clear()
    if(!crowd){
      quality=g.settings?.quality;woman=mood.woman
      cloth=createCloth(quality);scene.add(cloth.group)
      crowd=createCrowd(g,scene,cam,{name:'March',kinds:quality==='Performance'?kinds.slice(0,4):kinds,clips,holds:cloth.holds,room:size,range:175})
    }
    const n=quality==='Performance'?4:kinds.length,t=road.state.t
    if(crowd.kinds<n)crowd.prepare(road.distance<70)
    // Whoever has a body already is there. The others follow within moments.
    if(made<size)for(const w of list)if(!people[w.i]&&kindOf(w,n)<crowd.kinds){
      const p=crowd.add({x:w.position.x,y:w.position.y,z:w.position.z,yaw:w.yaw,kind:kindOf(w,n),seed:w.i*13+7,dye:dyes[(w.i*7+floor(w.i/5))%dyes.length],rest:rest(w,t),gait:gait(w),hold:thing(w),visible:w.visible})
      if(p){p.i=w.i;people[w.i]=p;made++}
    }
    const climb=1-exp(-dt*11)
    for(const w of list){
      const p=people[w.i]
      if(!p)continue
      // Up and down the kerb in a step, not in a jump.
      p.y=p.visible&&dt>0&&Math.abs(w.position.y-p.y)<.4?p.y+(w.position.y-p.y)*climb:w.position.y
      p.x=w.position.x;p.z=w.position.z;p.yaw=w.yaw;p.visible=w.visible
      p.rest=rest(w,t);p.gait=gait(w);p.hold=thing(w)
    }
    crowd.update(dt)
  }
  return {update,clear,people,mood,get cloth(){return cloth},get crowd(){return crowd},get ready(){return made===size}}
}
