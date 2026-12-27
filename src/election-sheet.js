// Everything of the election that a visitor reads, marks or pays for: the
// board in the corridor, a leaflet, the ballot, the result, the history on
// the wall and the print stall. Each is a page of the shared sheet, see
// living-sheet.js. What a page may do is in `desk`, which election.js fills.
import './election.css'
import {escape} from './living-sheet.js'
import {byId,candidates,panels,proposals} from './election-cast.js'
import {count,dateOf,hour,paper,placeNames,poster,seatList,thumb} from './election-art.js'
import {madhur,process,texts} from './ducsu-panels.js'
import {panels as wall} from './ducsu-plan.js'
import {forumOf} from './election-forum.js'
import {bangla,stampOf} from './programme-clock.js'

export const phases={quiet:['একটু বিরতি','A quiet hour'],nominate:['মনোনয়ন জমা চলছে','Nominations are open'],campaign:['প্রচার চলছে','Campaigning'],
  forum:['উন্মুক্ত ফোরাম চলছে','The open forum is on'],evening:['শেষ বেলার প্রচার','The last round of campaigning'],poll:['ভোট গ্রহণ চলছে','Polling is open'],
  seal:['বাক্স সিল করা হয়েছে','The boxes are sealed'],count:['সবার সামনে গণনা চলছে','The public count is on'],result:['ফল ঘোষণা','The result'],
  after:['ভোট শেষ, এবার কাজ','The vote is over, now the work'],before:['গতবারের কথা, এখনকার কাজ','The last promise at work'],cancelled:['এবার নির্বাচন হচ্ছে না','No election this time']}
export const fictional='কাল্পনিক নির্বাচন  ·  A fictional election'
// When an event begins, seen from now.
export function whenOf(e,clock){
  const d=e.ordinal-clock.ordinal
  return (d<1?'Today ':d===1?'Tomorrow ':'In '+d+' days, ')+stampOf(e.at)
}
const p=(text,kind='',lang='')=>'<p'+(kind?' class="'+kind+'"':'')+(lang?' lang="'+lang+'"':'')+'>'+escape(text)+'</p>'
const pair=([bn,en])=>p(bn,'','bn')+p(en,'second')
const read=(html,kind='')=>'<div class="campus-read'+(kind?' '+kind:'')+'">'+html+'</div>'

const prints=new Map()
// A drawing as a picture. Made once, when somebody wants to look at it.
function picture(key,w,h,draw){
  if(typeof document==='undefined')return ''
  if(!prints.has(key)){
    if(prints.size>10)prints.delete(prints.keys().next().value)
    const [canvas,ctx]=paper(w,h);draw(ctx,w,h);prints.set(key,canvas.toDataURL('image/jpeg',.86))
  }
  return prints.get(key)
}

export function createPages(g,desk){
  const open=page=>g.living.sheet.open(page),lines=[]
  const back='Fold it up'

  function board(){
    const s=desk.state,next=desk.upcoming(),[bn,en]=phases[s.phase]||phases.before
    return {title:'নোটিশ বোর্ড',caption:'DUCSU Bhaban',kind:'campus',cash:false,area:bn+'  ·  '+en,note:fictional,
      extra:read(pair([process.bn,process.en]),'small'),
      rows:[{id:'people',label:'ছয়জন প্রার্থী',tag:'Six candidates',description:'Who they are, what they want, and what others say about them'},
        {id:'last',label:'সর্বশেষ ফল',tag:s.last.winner.en,description:proposals[s.effect].see.join('  ·  ')},
        ...(desk.ballot.role==='visitor'?[{id:'enrol',label:'ভোটার তালিকা',tag:'Voters’ list',description:'You said you came to watch. Put your name on the list after all'}]:[]),
        ...next.map((e,i)=>({id:'wait'+i,label:e.bn+'  ·  '+e.en,tag:whenOf(e,g.clock),description:e.info[1]+'  ·  Wait until then'}))],
      foot:'Watching is enough. Nobody has to vote.',
      act(id){
        if(id==='people')open(people)
        if(id==='last')open(outcome)
        if(id==='enrol')desk.enrol()
        if(id.startsWith('wait'))desk.wait(next[+id.slice(4)])
      }}
  }
  function people(){
    const card=c=>'<button type="button" data-row="'+c.id+'"><img src="'+thumb(c)+'" alt="" width="144" height="144"><strong>'+bangla(c.no)+'&ensp;'+escape(c.bn)+'</strong><em>'+escape(c.en)+'</em><span>'+escape(c.pitch[0])+'<br>'+escape(c.pitch[1])+'</span></button>'
    return {title:'ছয়জন প্রার্থী',caption:'Campus representative',kind:'campus',cash:false,area:'ক্যাম্পাস প্রতিনিধি পদে  ·  Six candidates',note:fictional,
      extra:'<div class="out-list faces">'+candidates.map(card).join('')+'</div>',
      rows:[{id:'board',label:'তফসিল',tag:'Timetable',description:'What happens next, and how to wait for it'}],foot:'Three loose panels, no parties, no symbols',
      act:id=>open(id==='board'?board:person(id))}
  }
  // One leaflet: the poster on one side, the small print on the other.
  function person(id,said){
    const c=byId[id],q=panels[c.panel],next=candidates[c.no%6]
    return {title:c.bn,caption:'লিফলেট  /  Leaflet',kind:'campus leaflet',cash:false,area:q.bn+'  ·  '+q.en,note:c.en,
      extra:'<div class="campus-print"><img src="'+picture('poster-'+id,510,720,(ctx,w,h)=>poster(ctx,0,0,w,h,c))+'" alt="'+escape(c.en+', number '+c.no)+'">'+
        read((said?'<blockquote>'+pair([said.bn,said.en])+'</blockquote>':pair(c.pitch))+'<dl><dt>পড়াশোনা  ·  Studies</dt><dd>'+escape(c.study.join('  ·  '))+'</dd><dt>যেভাবে বলেন  ·  Manner</dt><dd>'+escape(c.manner.join('  ·  '))+
          '</dd><dt>অন্যরা বলে  ·  Others say</dt><dd>'+escape(c.doubt.join('  ·  '))+'</dd></dl>')+'</div>',
      rows:[{id:'next',label:next.bn,tag:next.en,description:'The next leaflet'}],foot:fictional,back,
      act:()=>open(person(next.id))}
  }
  // Offered once, and an answer either way.
  const offer=place=>({title:'ভোটকেন্দ্র',caption:'Polling place',kind:'campus',cash:false,area:placeNames[place].join('  ·  '),note:fictional,
    extra:read(pair(['এই গল্পে আপনি চাইলে বিশ্ববিদ্যালয়ের একজন সান্ধ্য শিক্ষার্থী হতে পারেন, ভোটার তালিকায় নামসহ। নির্বাচনের মতো এটাও বানানো।',
      'In this story you can be an evening student of the university, with your name on the voters’ list. Like the election itself, that is made up.'])),
    rows:[{id:'yes',label:'হ্যাঁ, তালিকায় আমার নাম আছে',tag:'Vote',description:'You get one ballot. Nobody sees what you mark, and nobody will ask.'},
      {id:'no',label:'না, আমি দেখতে এসেছি',tag:'Watch',description:'The queue, the count and the result are open to everybody.'}],
    foot:'Asked only once',back:'Think about it',
    act:id=>desk.answer(id==='yes',place)})
  // Six names in the order of their numbers, a circle beside each.
  const ballot=()=>{
    const mine=desk.ballot.paper
    if(!mine)return null
    return {title:'ব্যালট',caption:'Behind the screen',kind:'campus ballot',cash:false,area:'একটি গোল ভরাট করুন',note:'Fill in one circle',
      extra:'<div class="out-list paper">'+candidates.map(c=>'<button type="button" data-row="'+c.id+'" aria-pressed="'+(mine.choice===c.id)+'"><b>'+bangla(c.no)+'</b><strong>'+escape(c.bn)+'</strong><span>'+escape(c.en)+'</span><i></i></button>').join('')+'</div>',
      rows:[{id:'fold',label:'ভাঁজ করুন',tag:'Fold it',description:mine.choice?'Then drop it into the sealed box':'Mark a circle first',disabled:!mine.choice}],
      foot:'You are alone here',back:'Step out',
      act(id){
        if(id!=='fold')return desk.ballot.mark(id)
        if(desk.ballot.fold()){g.living.sheet.close();desk.folded()}
      }}
  }
  // How it went last time, in numbers that add up.
  function outcome(){
    const {last}=desk.state,top=last.votes[last.order[0]]
    const row=i=>{
      const c=candidates[i],v=last.votes[i]
      return '<li><img src="'+thumb(c)+'" alt=""><b>'+escape(c.bn)+'</b><span>'+escape(c.en)+'</span><i style="--share:'+(v/top).toFixed(3)+';--hue:'+panels[c.panel].color+'"></i><em>'+count(v)+'<small>'+(100*v/last.total).toFixed(1)+' %</small></em></li>'
    }
    return {title:last.winner.bn,caption:'সর্বশেষ ফল  /  The last result',kind:'campus',cash:false,area:proposals[last.proposal].see[0],note:proposals[last.proposal].see[1],
      extra:'<ol class="campus-bars">'+last.order.map(row).join('')+'</ol>'+read(pair([
        'মোট বৈধ ভোট '+count(last.total)+', বাতিল '+count(last.spoilt)+'। ভোট পড়েছে '+bangla((100*last.turnout).toFixed(1))+' শতাংশ।'+(last.lots?' প্রথম দুজনের ভোট সমান হওয়ায় সবার সামনে লটারি হয়েছে।':''),
        last.total.toLocaleString('en-US')+' valid votes, '+last.spoilt+' spoilt. Turnout was '+(100*last.turnout).toFixed(1)+' per cent.'+(last.lots?' The first two were level, so lots were drawn in public.':'')]),'small'),
      rows:[],foot:dateOf(last.day,'en')+'  ·  '+fictional}
  }
  // The dated panels in the collection room.
  function history(id){
    const t=texts[id],i=wall.findIndex(w=>w.id===id),after=wall[(i+1)%wall.length].id
    return {title:t.bn[0],caption:'DUCSU collection  /  ডাকসু সংগ্রহশালা',kind:'campus',cash:false,area:t.year,note:t.en[0],
      extra:read(p(t.bn[1],'','bn')+p(t.en[1],'second')+'<cite>'+escape(t.source)+'</cite>'),
      rows:[{id:after,label:texts[after].bn[0],tag:texts[after].year,description:texts[after].en[0]}],foot:'Real history, dated and with its sources',back:'Step back',
      act:next=>open(history(next))}
  }
  const bust=()=>({title:madhur.bn[0],caption:'মধুর ক্যান্টিন  /  Modhur Canteen',kind:'campus',cash:false,area:'ক্যান্টিনের মানুষ',note:madhur.en[0],
    extra:read(p(madhur.bn[1],'','bn')+p(madhur.en[1],'second')+'<cite>'+escape(madhur.source)+'</cite>'),rows:[],foot:'A real person, killed on 26 March 1971',back:'Step back'})
  const list=()=>({title:'সিটের তালিকা',caption:'DUCSU office',kind:'campus',cash:false,area:'হলের সিট  ·  Beds in the halls',note:'Pinned up after the vote',
    extra:'<img class="campus-sheet" src="'+picture('seats-'+desk.state.effectOf,1080,792,(ctx,w,h)=>seatList(ctx,w,h,desk.state.effectOf))+'" alt="Waiting list with roll numbers, no names">',
    rows:[],foot:'Roll numbers only  ·  '+fictional,back:'Step back'})

  // Two sheets that are worth paying for, by the page.
  function stall(){
    const cheap=desk.state.effect==='printing',price=cheap?2:3
    const buy=[{id:'minutes',pages:2,label:'ফোরামের প্রশ্নোত্তর',en:'The open forum, question by question'},{id:'names',pages:1,label:'প্রার্থী ও তফসিল',en:'Candidates and timetable on one page'}]
    return {title:'প্রিন্ট · ফটোকপি',caption:'DUCSU Bhaban',kind:'campus',area:'পাতা '+bangla(price)+' টাকা',note:'৳'+price+' a page'+(cheap?', with a receipt':''),
      rows:buy.map(b=>({id:b.id,label:b.label,tag:'৳'+b.pages*price,description:b.en,disabled:g.cash<b.pages*price})),foot:cheap?'It was ৳3 before the vote':'Paper has become expensive',
      act(id){const b=buy.find(b=>b.id===id);if(desk.pay(b.pages*price))open(id==='minutes'?minutes:names)}}
  }
  function minutes(){
    const s=desk.state,held=s.k>0||s.k===0&&g.clock.minute>=1050,n=held?s.n:s.n-1
    return {title:'ফোরামের প্রশ্নোত্তর',caption:'Two pages, still warm',kind:'campus',cash:false,area:'যা জিজ্ঞেস করা হয়েছিল',note:'What was asked',
      extra:read('<ol>'+forumOf(n).exchanges.map(e=>{
        const talk=desk.question(e.q),who=[...new Set(talk.lines.slice(1).map(l=>l.who))].filter(id=>byId[id])
        return '<li>'+pair([talk.lines[0].bn,talk.lines[0].en])+'<small>'+escape('উত্তর দেন '+who.map(id=>byId[id].bn).join(', '))+'<br>'+escape('Answered by '+who.map(id=>byId[id].en).join(', '))+'</small></li>'
      }).join('')+'</ol>','printed'),rows:[],foot:fictional,back}
  }
  function names(){
    const s=desk.state,next=desk.upcoming()
    return {title:'প্রার্থী ও তফসিল',caption:'One page, still warm',kind:'campus',cash:false,area:'Candidates and timetable',note:dateOf(g.clock.ordinal,'en'),
      extra:read('<ol>'+candidates.map(c=>'<li>'+pair([c.bn+': '+c.pitch[0],c.en+': '+c.pitch[1]])+'</li>').join('')+'</ol><ul>'+next.map(e=>'<li>'+pair([dateOf(e.ordinal)+', '+hour(e.at)+'  ·  '+e.bn,dateOf(e.ordinal,'en')+', '+stampOf(e.at)+'  ·  '+e.en])+'</li>').join('')+'</ul>','printed'),
      rows:[],foot:s.plan.why&&s.plan.start!==2&&s.plan.first!=null?'Postponed because of '+s.plan.why:fictional,back}
  }
  return {board,people,person,offer,ballot,outcome,history,bust,list,stall,minutes,names,lines}
}
