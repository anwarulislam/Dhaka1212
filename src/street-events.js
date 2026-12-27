import {neighbourhood,encounter} from './event-neighbours.js'
import {streetCourse} from './event-route.js'
import {streetArt} from './event-art.js'

const legacy=[
  {id:'snatcher',label:'Phone snatcher',bn:'ছিনতাই',name:'Shila',body:7,shirt:0x35798d,
    pay:285,length:68,description:'Sprint after a fleeing snatcher and return a stolen phone.',
    ask:'ওই যে, কমলা জামা!  ·  My phone! The one in orange!',
    news:'A stolen phone returned to its owner, SIM card and all.'},
  {id:'cat',label:'Where is Mishti?',bn:'মিষ্টি কোথায়?',name:'Mahi',body:8,shirt:0x805747,role:'student',
    pay:145,length:39,description:'Find a missing ginger cat. A sprint will scare her away.',
    ask:'দৌড়াবেন না!  ·  Walk slowly. She’s nervous around people.',
    news:'Mishti the ginger cat is back home. The fish seller can relax.'},
  {id:'puncture',label:'Flat tyre',bn:'চাকা পাংচার',name:'Faruk',body:10,shirt:0x3d5954,
    pay:185,length:18,description:'Borrow a pump and time two strokes to help a CNG driver.',
    ask:'পাম্পটা আনবেন?  ·  Could you get the pump up the road?',
    news:'Faruk got his CNG moving in time for the next fare.'},
  {id:'spill',label:'Save the fruit',bn:'পড়ে গেল!',name:'Shahid',body:9,role:'seller',shirt:0x977659,
    pay:230,length:32,description:'Rescue three baskets and bring the fruit seller his stock.',
    ask:'তাড়াতাড়ি!  ·  Quick, bring the baskets back to my cart!',
    news:'A fruit seller recovered every lost basket. Not a mango missing.'},
  {id:'lost',label:'Separated in the crowd',bn:'ভিড়ে হারিয়ে',name:'Karim',body:12,shirt:0xd2ba99,
    pay:215,length:52,description:'Guide a lost passenger to his niece. Keep him in sight.',
    ask:'একটু আস্তে!  ·  Please walk with me, I can’t keep up if you run.',
    news:'Karim and his niece found each other in the rush.'},
  {id:'blackout',label:'Lights for the lane',bn:'আলো জ্বালো',name:'Rina',body:11,shirt:0x95374d,role:'seller',
    pay:195,length:42,description:'Light the lane’s three hurricane lamps before the next bus.',
    ask:'বাতিগুলো জ্বালান!  ·  Light the lamps so the driver can see the stop!',
    news:'Three hurricane lamps mark the bus stop, thanks to a passer-by.'}
]
const stories=legacy.concat(neighbourhood)
const key='dhaka-street-events-v1'
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n))
function readScores(){
  let raw
  try{raw=JSON.parse(localStorage.getItem(key))}catch{}
  return Object.fromEntries(stories.map(({id})=>{
    const n=raw?.[id]
    return [id,Number.isSafeInteger(n)?clamp(n,0,100000):0]
  }))
}

export function createEvents(g,scene,random=Math.random){
  let job,view,delay,last,scores,marker
  const rank=()=>Math.min(4,1+Math.floor(Object.values(scores).reduce((a,b)=>a+b)/3))
  const reward=s=>s.pay+(rank()-1)*25
  const active=()=>!!job&&job.stage!=='offer'
  function options(){
    return stories.map(s=>({
      id:s.id,label:s.label,reward:reward(s),wins:scores[s.id],
      description:s.description+'  ·  Neighbour Lv '+rank()+'  ·  '+scores[s.id]+' done'
    }))
  }
  function cancel(){
    job?.extra?.restore()
    view?.remove()
    if(marker){
      if(g.waypoint===marker)g.waypoint=null
      if(g.target===marker)g.target=null
      g.pathTime=0
    }
    marker=job=view=null
    delay=74+random()*69
  }
  function reset(){
    cancel();scores=readScores();last=null
    delay=38+random()*42
  }
  function blocked(){
    return g.shops?.inside||g.delivery||g.heat>0||g.knockedOut||g.takeover?.busy||g.transit?.active||g.living?.calm
  }
  function start(id,manual=true){
    const spec=stories.find(s=>s.id===id)
    if(!spec||active()||blocked())return false
    const path=streetCourse(g,spec.length,manual,random,id)
    if(!path){
      if(manual)g.alert('Move closer to a clear street and try again.')
      return false
    }
    cancel()
    last=id
    const host=path.at(0),progress=id==='snatcher'||id==='cat'?path.stops[0]:0
    const points=path.stops.map(k=>path.at(k))
    job={id,path,spec,host,points,actor:path.at(progress),progress,goal:host,stage:manual?'meet':'offer',
      stageTime:0,flee:0,time:0,index:0,limit:0,pressure:0,score:Math.min(scores[id],3)}
    if(neighbourhood.includes(spec))job.extra=encounter(job,g,{stage,finish,fail,ready})
    view=streetArt(scene,job)
    view.update(g,0)
    if(manual){
      aim(host)
      g.banner(spec.label,spec.bn+'  ·  Meet '+spec.name+' on foot')
    }else{
      g.alert(spec.name+' needs help nearby  ·  '+spec.label+'  ·  E on foot',4)
    }
    return true
  }
  function aim(p){
    job.goal=p
    if(!marker)marker={name:job.spec.label,activity:true}
    if(marker.x===undefined||g.waypoint!==marker)g.pathTime=0
    Object.assign(marker,p)
    g.target=g.waypoint=marker
  }
  function stage(value,p){
    job.stage=value;job.stageTime=0;job.limit=0
    g.pathTime=0
    aim(p)
  }
  function finish(){
    const {spec,host,id}=job
    const before=rank(),earned=reward(spec)
    // Preserve the existing six-event milestone and its save data.
    const complete=group=>!scores[id]&&group.includes(spec)&&group.every(s=>s.id===id||scores[s.id]>0)
    const first=complete(legacy),all=complete(stories)
    const bonus=(first?500:0)+(all?1000:0)
    scores[id]++
    try{localStorage.setItem(key,JSON.stringify(scores))}catch{}
    g.cash+=earned+bonus;g.rep+=bonus?75:12
    g.saveWallet()
    g.post(g.city.district(host)+' • '+spec.news)
    const note=bonus?(all?'All 14 street events':'Original six complete')+'  ·  ৳'+bonus+' bonus':rank()>before?'Neighbour Lv '+rank()+'  ·  Better tips':'+12 followers'
    g.banner('ধন্যবাদ  ·  +৳'+(earned+bonus),note)
    cancel()
  }
  function fail(message){
    const msg=job.id==='snatcher'?'The snatcher got away':'Time ran out'
    cancel()
    g.banner(message||msg,'Try again from G  ·  Street events')
  }
  function ready(){
    if(!job||blocked()||g.type!=='foot'||Math.abs((g.pos.y||0)-job.goal.y)>1.2)return false
    if(job.stage==='deliver')return job.points.some(p=>dist(g.pos,p)<2.58)
    return dist(g.pos,job.goal)<(job.stage==='catch'?2.95:2.58)
  }
  function prompt(){
    if(!ready())return null
    const {stage,spec,flee,progress,path,index}=job
    let action=job.extra?.prompt()
    switch(stage){
      case 'offer':case 'meet':action='Help '+spec.name+'  ·  '+spec.label;break
      case 'catch':action='Recover the phone';break
      case 'find':if(flee<=0&&Math.abs(g.speed)<3.2)action='Pick up Mishti';break
      case 'borrow':action='Borrow the pump';break
      case 'gauge':action='Pump  ·  '+job.pressure+'%  ·  Aim for '+band()[0]+'–'+band()[1]+'%';break
      case 'collect':action='Pick up basket '+(index+1);break
      case 'light':action='Light lamp '+(index+1);break
      case 'lead':if(path.length-progress<3.4)action='Reunite the family';break
      case 'return':action=job.id==='cat'?'Hand over Mishti':job.id==='spill'?'Return the baskets':'Return the phone';break
    }
    return action?['E',action]:null
  }
  function band(){return job.index===0?[39,66]:[63,86]}
  function begin(){
    const {id,spec,points,actor,score}=job
    g.bannerTime=0
    g.alert(spec.ask,3.1)
    if(job.extra)return job.extra.begin()
    switch(id){
      case 'snatcher':stage('catch',actor);break
      case 'cat':stage('find',actor);break
      case 'puncture':stage('borrow',points[0]);break
      case 'spill':stage('collect',points[0]);job.limit=36-score*2;break
      case 'lost':stage('lead',points[0]);break
      case 'blackout':stage('light',points[0]);job.limit=24-score*2;break
    }
  }
  function interact(){
    if(!prompt())return false
    const {host,points,path}=job
    if(job.extra&&job.stage!=='meet'&&job.stage!=='offer'){
      job.extra.interact()
      return true
    }
    switch(job.stage){
      case 'offer':case 'meet':begin();break
      case 'catch':case 'find':stage('return',host);break
      case 'borrow':stage('gauge',path.at(-1.66,-.83));break
      case 'gauge':{
        const [low,high]=band()
        if(job.pressure>=low&&job.pressure<=high){
          job.index++
          if(job.index===2)finish()
          else g.alert('Good!  ·  Now pump at 63–86%',1.3)
        }else g.alert(job.pressure<low?'Too early  ·  Try again':'Too late  ·  Try again',1)
        if(job){job.stageTime=0;job.pressure=0}
        break
      }
      case 'light':case 'collect':
        job.index++;g.pathTime=0
        if(job.index<points.length)aim(points[job.index])
        else if(job.stage==='light')finish()
        else stage('return',host)
        break
      case 'lead':case 'return':finish();break
    }
    return true
  }
  function objective(){
    if(!active())return null
    const {stage,id,index,limit,stageTime,progress,path,spec}=job
    if(g.type!=='foot')return 'Stop and press F to continue on foot.'
    if(job.extra&&stage!=='meet')return job.extra.objective()
    const secs=Math.ceil(limit-stageTime)+'s'
    switch(stage){
      case 'meet':return 'Talk to '+spec.name+' at the roadside.  ·  E'
      case 'catch':return 'Shift to sprint  ·  E by the runner in orange  ·  '+Math.ceil(path.length-progress)+' m left'
      case 'find':return 'Walk up to the ginger cat. No sprinting!'
      case 'borrow':return 'Borrow the pump from up the street.'
      case 'gauge':return 'At the tyre, press E at '+band()[0]+'–'+band()[1]+'%  ·  '+index+'/2'
      case 'collect':return 'Collect the baskets  ·  '+index+'/3  ·  '+secs
      case 'light':return 'Light the hurricane lamps  ·  '+index+'/3  ·  '+secs
      case 'lead':return job.wait?'Go back to Karim. He’s waiting for you.':'Walk together to his niece. Stay within 7 m.'
      case 'return':return 'Return '+(id==='cat'?'Mishti':id==='spill'?'the baskets':'the phone')+' to '+spec.name+'.'
    }
  }
  function update(dt,allow=true){
    job?.extra?.restore()
    if(!active()&&(!allow||blocked()||g.waypoint)){
      if(job)cancel()
      return
    }
    if(!job){
      if((delay-=dt)>0||Math.abs(g.speed)>20||g.pos.y>1||g.alertTime>0)return
      const available=stories.filter(s=>s.id!==last&&!(s.id==='cricket'&&(g.rain||g.blackout)))
      const pick=g.blackout&&last!=='blackout'?'blackout':available[Math.floor(random()*available.length)].id
      if(!start(pick,false))delay=15
      return
    }
    if(g.knockedOut){cancel();return}
    const e=job,{path,stage,host}=e
    e.time+=dt;e.stageTime+=dt
    if(stage==='offer'){
      if(e.time>47||dist(g.pos,host)>105){cancel();return}
    }else if(e.limit&&e.stageTime>=e.limit){fail();return}
    else if(stage==='catch'){
      // Give the player a short reaction window before the chase starts.
      if(e.stageTime>1)e.progress+=dt*(4.2+e.score*.24)
      if(e.progress>=path.length){fail();return}
      e.actor=path.at(e.progress);aim(e.actor)
    }else if(stage==='find'){
      if(e.flee<=0&&Math.abs(g.speed)>3.8&&dist(g.pos,e.actor)<5){
        e.flee=2.15;e.dir=e.progress>path.length*.5?-1:1
        g.alert('Mishti bolted! Walk the last few metres.')
      }
      if(e.flee>0){
        e.progress=clamp(e.progress+Math.min(dt,e.flee)*e.dir*4.8,3,path.length)
        e.flee-=dt;e.actor=path.at(e.progress);aim(e.actor)
      }
    }else if(stage==='gauge'){
      e.pressure=Math.round(50-50*Math.cos(e.stageTime*2.13))
    }else if(stage==='lead'){
      const gap=dist(g.pos,e.actor)
      if(gap>7)e.wait=true
      if(gap<4)e.wait=false
      if(!e.wait&&g.type==='foot'){
        const along=(g.pos.x-host.x)*path.dx+(g.pos.z-host.z)*path.dz
        const goal=clamp(along-1.25,0,path.length-1.28)
        e.progress=clamp(goal,e.progress-2.9*dt,e.progress+2.9*dt)
        e.actor=path.at(e.progress)
      }
      const point=e.wait?e.actor:e.points[0]
      if(point!==e.goal){g.pathTime=0;aim(point)}
    }
    if(e.extra&&stage!=='offer'&&stage!=='meet'){
      e.extra.tick(dt)
      if(!job)return
    }
    if(active()&&marker!==g.waypoint)aim(e.goal)
    view.update(g,dt)
  }
  reset()
  return {update,prompt,interact,reset,cancel,start,options,camera:cam=>job?.extra?.camera(cam),
    blocked:(x,z)=>!!view?.blocked?.(x,z,g.pos),get active(){return active()},
    get objective(){return objective()},get title(){return job?.spec.label}}
}
