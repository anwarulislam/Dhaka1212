// Playable kerbside encounters share street selection, E prompts, cooldown,
// score storage and actor teardown with the original six street events.
export const neighbourhood=[
  {id:'fare',label:'Meter or memory?',bn:'ভাই, ভাড়া বেশি',name:'Rasheda',body:7,shirt:0xa95045,
    pay:185,length:19,description:'Check a CNG fare at the stand and settle the argument.',
    ask:'ভাড়াটা মিলিয়ে দিন।  ·  Check the fare board at the stand.',
    news:'A driver and a commuter finally agree on the same fare.'},
  {id:'accident',label:'After the skid',bn:'সাবধানে চলুন',name:'Tareq',body:10,shirt:0x8e7150,
    pay:255,length:38,description:'Bring warning triangles from the kiosk and mark a roadside spill.',
    ask:'লাল ত্রিভুজগুলো আনুন।  ·  Take the warning kit from the kiosk!',
    news:'A rider recovered his bike after neighbours marked the slippery kerb.'},
  {id:'wedding',label:'Make way for the borjatri',bn:'বরযাত্রী আসছে',name:'Rumi',body:8,shirt:0xd57c19,
    pay:310,length:52,description:'Light each flower arch before the wedding procession reaches it.',
    ask:'আলো জ্বালান!  ·  Run ahead of the procession and switch on each arch!',
    news:'The borjatri arrived to glowing arches and a shower of marigolds.'},
  {id:'cricket',label:'Gully cricket',bn:'গলির ক্রিকেট',name:'Irfan',body:6,shirt:0x136452,
    pay:330,length:23,description:'Score ten runs in six balls on a street pitch. Time your shots with E.',
    ask:'ছয় বলে দশ চাই!  ·  Ten off six. Take your place at the crease!',
    news:'A last-over win on the pavement. The windows survived.'},
  {id:'hartal',label:'A way through',bn:'পথ চাই',name:'Tuli',body:11,shirt:0x485a74,
    pay:235,length:42,description:'Ask the stewards for a passage through a peaceful hartal.',
    ask:'একটু পথ করে দেবেন?  ·  Ask the stewards to open a path on green.',
    news:'The march made room for pedestrians and continued peacefully.'},
  {id:'bus',label:'Bus out of service',bn:'বাসটা নষ্ট',name:'Azad',body:9,shirt:0x2c6e6f,
    pay:285,length:46,description:'Walk three stranded passengers to the replacement stop. Keep the group together.',
    ask:'সবাইকে নিয়ে যান।  ·  Lead us to the next stop. Don’t leave anyone behind.',
    news:'Every passenger found a seat after the local broke down.'},
  {id:'dispute',label:'Whose tiffin?',bn:'কার টিফিন?',name:'Hasina',body:4,shirt:0x92507d,role:'seller',
    pay:210,length:30,description:'Resolve a lunch mix-up between two neighbours. Match their orders.',
    ask:'বাটি বদলে গেছে!  ·  The tins got switched. Ask both neighbours what they ordered.',
    news:'Two neighbours made peace over bhuna khichuri and egg curry.'},
  {id:'star',label:'One last photograph',bn:'একটা ছবি হবে?',name:'Nodi Noor',body:8,shirt:0x8b2749,
    pay:245,length:6.4,description:'Frame a fan portrait for fictional film star Nodi Noor.',
    ask:'সবাইকে ফ্রেমে রাখবেন।  ·  Get my fans in the frame too!',
    news:'Nodi Noor shared a street portrait with her fans. Everyone made the frame.'}
]

const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x))
const gifts=['red tin · khichuri','blue tin · egg curry']
const exchange=['Shafiq','Rupa']
const signal=(t,i)=>Math.sin(t*2.34+i*2.05)>.17
const names=['first','second','last']
const readyToShoot=(g,host)=>{
  const yaw=g.camYaw??g.yaw??0
  const dx=g.pos.x-host.x,dz=g.pos.z-host.z
  return Math.abs(g.speed)<.4 && (Math.sin(yaw)*dx+Math.cos(yaw)*dz)>.948*Math.hypot(dx,dz)
}

export function encounter(e,g,{stage,finish,fail,ready}){
  const {id,path,host,points,score}=e
  const last=points.at(-1)
  const marker=()=>points[e.index]
  const dtToBall=()=>1.82-.047*e.balls-.04*score
  const timer=()=>Math.max(0,Math.ceil(e.limit-e.stageTime))+'s'
  const meter=()=>e.fares[Math.floor(e.stageTime/2.3)%3]
  const near=p=>g.type==='foot'&&distance(g.pos,p)<2.58
  const handOver=()=>near(points[0])?0:near(points[1])?1:-1
  // The first name on a lunch order changes after a win.
  const order=i=>(i+score)%2

  function begin(){
    switch(id){
      case 'fare':{
        e.base=40+5*score;e.distance=2+score;e.total=e.base+e.distance*15
        e.fares=[e.total+20,e.total,e.total-10]
        stage('rate',last)
        break
      }
      case 'accident':
        stage('kit',last)
        break
      case 'wedding':
        stage('decorate',marker())
        break
      case 'cricket':
        e.runs=e.balls=0
        stage('crease',points[0])
        break
      case 'hartal':
        stage('passage',marker())
        break
      case 'bus':
        e.passengers=[0,1,2].map(i=>({d:(3-i)*1.14,speed:2.48-i*.11}))
        stage('party',last)
        break
      case 'dispute':
        stage('ask',marker())
        break
      case 'star':
        stage('portrait',last)
        break
    }
  }
  function prompt(){
    switch(e.stage){
      case 'rate':return 'Read the fare board'
      case 'offerFare':return 'Settle for ৳'+meter()
      case 'kit':return 'Take the warning kit'
      case 'triangle':return 'Place warning triangle '+(e.index+1)
      case 'witness':return 'Check on Tareq'
      case 'decorate':return 'Switch on arch '+(e.index+1)
      case 'greet':return e.progress>=path.length-1.5?'Welcome the borjatri':null
      case 'crease':return 'Take guard'
      case 'bat':return e.shot==null?'Swing  ·  '+(Math.abs(1-e.flight)<.155?'NOW':'watch the ball'):null
      case 'passage':return signal(e.time,e.index)?'Green  ·  Ask for passage':'Wait for green'
      case 'party':return e.passengers.every(p=>p.d>path.length-5)?'Count everyone in':null
      case 'ask':return 'Hear '+exchange[e.index]+'’s order'
      case 'tins':return 'Take '+gifts[e.index]
      case 'deliver':return 'Give '+gifts[e.index]+' to '+exchange[handOver()]
      case 'portrait':return readyToShoot(g,host)?'Take the portrait':'Turn towards Nodi and stand still'
    }
  }
  function swing(){
    const diff=Math.abs(e.flight-1)
    const runs=diff<.078?6:diff<.155?4:diff<.202?1:0
    e.shot={runs,at:e.stageTime}
    e.runs+=runs
    g.alert(runs===6?'ছক্কা!  ·  SIX':runs===4?'চার!  ·  FOUR':runs?'One run':e.flight>1?'Too late!':'Too early!',.85)
  }
  function interact(){
    switch(e.stage){
      case 'rate':
        stage('offerFare',host)
        g.alert('৳'+e.base+' flag fall + ৳15 per km  ·  '+e.distance+' km travelled',4)
        break
      case 'offerFare':
        if(meter()===e.total)finish()
        else g.alert('Check the fare  ·  ৳'+e.base+' + '+e.distance+' × ৳15',1.75)
        break
      case 'kit':
        stage('triangle',points[1]);e.limit=26-score*2
        break
      case 'triangle':{
        const elapsed=e.stageTime
        if(++e.index===2)stage('witness',host)
        else{stage('triangle',points[0]);e.limit=26-score*2;e.stageTime=elapsed}
        break
      }
      case 'witness':case 'greet':case 'party':finish();break
      case 'decorate':
        if(++e.index===points.length)stage('greet',last)
        else stage('decorate',marker())
        break
      case 'crease':
        stage('bat',points[0])
        g.camYaw=g.yaw=path.yaw
        g.pos.x=points[0].x;g.pos.z=points[0].z
        e.flight=0
        break
      case 'bat':swing();break
      case 'passage':
        if(!signal(e.time,e.index)){g.alert('The steward is holding the line  ·  Wait for green',1.6);break}
        if(++e.index===points.length)finish()
        else stage('passage',marker())
        break
      case 'ask':
        g.alert(exchange[e.index]+'  ·  I ordered '+gifts[order(e.index)].split(' · ')[1]+'.',3)
        if(++e.index===2){e.index=0;stage('tins',host)}
        else stage('ask',marker())
        break
      case 'tins':
        stage('deliver',points[order(e.index)])
        break
      case 'deliver':
        if(e.index!==order(handOver())){
          g.alert('Wrong order  ·  Try '+exchange[1-handOver()]+'.',1.8)
          stage('deliver',points[1-handOver()])
        }else if(++e.index===2)finish()
        else stage('tins',host)
        break
      case 'portrait':
        if(readyToShoot(g,host)){
          stage('exposure',last);g.alert('চমৎকার!  ·  Perfect!',.8)
        }else g.alert('Face the group  ·  use ← or → to turn',1.6)
        break
    }
  }
  function objective(){
    switch(e.stage){
      case 'rate':return 'Check the price board at the CNG stand.'
      case 'offerFare':return 'At the CNG, choose ৳'+e.base+' + '+e.distance+' × ৳15  ·  E when the fare matches.'
      case 'kit':return 'Get the warning kit from the roadside kiosk.'
      case 'triangle':return 'Set out both triangles  ·  '+e.index+'/2  ·  '+timer()
      case 'witness':return 'Return to Tareq at the fallen bike.'
      case 'decorate':return 'Light the '+names[e.index]+' arch  ·  procession '+Math.ceil(path.stops[e.index]-e.progress)+' m behind it'
      case 'greet':return e.progress<path.length-1.5?'Wait at the last arch for the wedding party.':'Welcome the party under the arch.  ·  E'
      case 'crease':return 'Go to the stumps and press E to bat.'
      case 'bat':return 'Runs '+e.runs+'/10  ·  Ball '+(e.balls+1)+'/6  ·  '+(!ready()?'Return to the crease':e.shot?'Shot played':'E as the ball reaches the bat')
      case 'passage':return 'Approach the stewards on green  ·  '+e.index+'/3 through'
      case 'party':return e.wait?'Walk back to the group and let them catch up.':'Lead all three passengers to the stop  ·  Stay within 9 m'
      case 'ask':return 'Ask '+exchange[e.index]+' what they ordered.'
      case 'tins':return 'Collect the '+gifts[e.index]+' from Hasina.'
      case 'deliver':return 'Deliver '+gifts[e.index]+'  ·  Shafiq wants '+gifts[order(0)].split(' · ')[1]+'. Rupa wants '+gifts[order(1)].split(' · ')[1]+'.'
      case 'portrait':return ready()?'Stand still and face Nodi at the other end.  ·  ← / →, then E':'Walk to the photographer’s mark and face back towards the group.'
      case 'exposure':return 'Portrait captured!'
    }
  }
  function tick(dt){
    switch(e.stage){
      case 'decorate':case 'greet':{
        const pace=e.stage==='greet'?3.2:1.62+score*.19
        e.progress=Math.min(path.length,e.progress+dt*pace)
        if(e.stage==='decorate'&&e.progress>=path.stops[e.index])fail('The procession reached an unlit arch')
        break
      }
      case 'bat':
        if(!ready()){e.stageTime-=dt;return}
        e.flight=clamp((e.stageTime-.66)/dtToBall(),0,1.5)
        if(e.flight>1.21&&e.shot==null)e.shot={runs:0,at:e.stageTime}
        if(e.shot&&e.stageTime-e.shot.at>.88){
          if(e.runs>=10){finish();return}
          if(++e.balls===6){fail(e.runs+' runs  ·  Ten needed');return}
          e.shot=null;e.stageTime=e.flight=0
        }
        break
      case 'party':{
        const slow=e.passengers.at(-1),tail=path.at(slow.d),gap=distance(g.pos,tail)
        if(gap>9)e.wait=true
        if(gap<5)e.wait=false
        const lead=(g.pos.x-host.x)*path.dx+(g.pos.z-host.z)*path.dz
        if(!e.wait&&g.type==='foot'){
          for(const [i,p] of e.passengers.entries()){
            const target=clamp(lead-1.15-.91*i,p.d,path.length-1-.91*i)
            p.d=Math.min(target,p.d+p.speed*dt)
          }
        }
        if(e.wait!==e.returning){e.returning=e.wait;stage('party',e.wait?tail:last)}
        break
      }
      case 'exposure':if(e.stageTime>.74)finish();break
    }
  }
  // Suppress passing silhouettes only for the viewfinder frame. Keep
  // the walker roots active so city-life never treats them as despawned.
  const occluders=[]
  function restore(){
    for(const o of occluders)o.visible=true
    occluders.length=0
  }
  function camera(cam){
    if(id!=='star'||!ready()||!(e.stage==='exposure'||e.stage==='portrait'&&readyToShoot(g,host)))return
    const {x,y,z}=g.pos
    g.viewfinder=true
    for(const w of g.traffic?.walkers||[]){
      if(!w.visible)continue
      const u=w.position.x-host.x,v=w.position.z-host.z
      const along=u*path.dx+v*path.dz
      if(along<-.37||along>path.length+2.56||Math.abs(u*path.dz-v*path.dx)>1.82)continue
      for(const child of w.children)if(child.visible){occluders.push(child);child.visible=false}
    }
    if(g.playerActors?.[g.persona])g.playerActors[g.persona].visible=false
    cam.position.set(x,y+1.52,z)
    cam.lookAt(host.x,host.y+1.05,host.z)
    cam.fov=360/Math.PI*Math.atan(Math.max(1.35,1.66/cam.aspect)/distance(host,g.pos))
    cam.updateProjectionMatrix()
  }
  return {begin,prompt,interact,objective,tick,signal,camera,restore}
}
