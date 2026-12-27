// What makes thirty-six people on a road a মিছিল: a demand, a banner held by
// two pairs of hands, placards, one who calls and thirty-five who answer, a
// short speech and handbills. march-clock.js says when, march-demands.js what,
// and march-figures.js puts the things into the hands. Runs right after the
// people have moved, so nothing lags a frame behind the hand that holds it.
import {Vector3} from 'three'
import * as lines from './tsc-lines.js'
import {demandOn,demands,wordAt,wordsOf} from './march-demands.js'
import {createMarchVoice} from './march-voice.js'
import {bills} from './march-figures.js'
import {stops,times} from './march-clock.js'
import {speaker} from './march-crowd.js'

const {min,max,hypot,sin,cos}=Math
const palm={leftHand:[-.24,.77,-.09],rightHand:[.24,.77,-.09]}
const offer=2.3                                         // metres at which somebody hands over a sheet

// Behind walls the march is a dull sound without words. The hall names a zone
// for the whole street as well, so only its rooms count.
export const indoors=g=>g.tsc?.zone==='hall'||g.tsc?.zone==='stage'||!!g.shops?.inside

export function createMarchShow(g,road,figures){
  const {state,walkers}=road,{list}=walkers,voice=createMarchVoice(g)
  const hands=[0,1,2,3].map(()=>new Vector3()),ahead={x:0,z:0},word={i:0},mood=figures.mood
  let id=null,key='',words=[],open=0,held=false,fresh=true,rest=0,taken=0
  const own=()=>lines.march?.find(d=>d.id===id)
  // Today's demand and its words, worked out once a day.
  function plan(){
    const book=g.ledger?.living,k=[g.clock.ordinal,book?.base,Object.keys(book?.votes||{}).length,g.settings?.festival].join('/')
    if(k===key)return
    key=k;id=demandOn(g.clock,book,g.settings?.festival);words=wordsOf(own());word.i=0
    mood.woman=!!own()?.calls[0]?.call.female
  }
  // The cloth is out while the two stand or walk side by side on the road.
  function banner(dt){
    const {cloth,people,crowd}=figures,[a,b]=list,p=people[0],q=people[1]
    if(!cloth)return
    const gap=hypot(a.position.x-b.position.x,a.position.z-b.position.z)
    const up=!!p&&!!q&&a.road&&b.road&&state.t<min(times.ends,state.stopped)+1&&gap>1.1&&gap<4.2
    // Whoever comes later finds it open. Only those who are there see it unroll.
    open=held?min(1,max(0,open+(up?dt:-dt)/1.5)):+up
    held=!!p&&!!q
    mood.cloth=open>0&&gap<4.4&&held
    if(!mood.cloth||!a.visible||!b.visible||rest>0&&rest--){if(!mood.cloth)cloth.hide();return}
    // Far away it does not need to move sixty times a second.
    if(road.distance>90)rest=2
    let n=0
    for(const who of [p,q])for(const side of ['rightHand','leftHand'])crowd.reach(who,side,palm[side],hands[n++])
    ahead.x=-sin(a.yaw)-sin(b.yaw);ahead.z=-cos(a.yaw)-cos(b.yaw)
    cloth.hang(hands,ahead,{t:g.time,wind:g.rain?.8:.25,open:open*open*(3-2*open)})
  }
  function update(dt){
    if(!road.near||!g.clock){
      if(!fresh){voice.quiet();figures.cloth?.hide();fresh=true;held=false;open=0;mood.kind=null;mood.cloth=false}
      return
    }
    plan()
    const quiet=!state.today||state.t>state.stopped
    if(quiet)word.now=word.next=null;else wordAt(words,state.t,word)
    mood.kind=word.now?.kind||null
    figures.cloth?.paint(id,demands[id])
    banner(dt)
    const lead=list[word.now?.kind==='speech'?speaker:2].position,middle=list[15].position,at=voice.places
    at.call.x=lead.x;at.call.z=lead.z;at.answer.x=middle.x;at.answer.z=middle.z
    voice.update(word,walkers.list.some(p=>p.visible)?max(0,1-road.distance/215):0,{indoors:indoors(g)})
    fresh=false
  }
  // Whoever carries the handbills, when the player is within reach of one. One
  // sheet a day is enough, after that E is for walking along.
  function giver(){
    const p=list[bills]
    if(!p?.visible||taken===g.clock?.ordinal||state.t>times.ends-3)return null
    return hypot(p.position.x-g.pos.x,p.position.z-g.pos.z)<offer?p:null
  }
  function page(){
    const d=demands[id]
    return {kind:'handbill',title:d.bn,caption:'HANDBILL · ছাত্রদের মিছিল',area:d.en,note:'To: '+d.office[1],cash:false,
      rows:d.points.map(([bn,en],i)=>({id:'p'+i,label:bn,description:en,tag:'১২৩'[i],disabled:false})),
      foot:'An invented march, invented demands. They hand this letter to '+d.office[0]+'.',back:'Fold it up',act(){}}
  }
  return {
    plan,update,giver,
    take(){if(!id)plan();taken=g.clock.ordinal;g.living?.sheet?.open(page)},
    page:()=>{plan();return page()},
    // One line for the activity book.
    get about(){if(g.clock)plan();return id?demands[id]:null},
    aboutOn:clock=>demands[demandOn(clock,g.ledger?.living,g.settings?.festival)],
    get open(){return open},get word(){return word.now},get words(){return words},hands,voice,
    stops,reset(){voice.quiet();figures.cloth?.hide();key='';open=taken=0;held=false;fresh=true;mood.kind=null;mood.cloth=false}
  }
}
