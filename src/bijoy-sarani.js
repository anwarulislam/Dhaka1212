// The Bijoy Sarani crossing with its lights, apart from its metro station. One
// signal decides for the lamps, the drivers, the walkers and the officer. In
// the rush hours somebody in the police box works the buttons, as reported
// since August 2025, and the player may do that for a while.
import * as T from 'three'
import {ahead,linked} from './build-ahead.js'
import {arms,boxes,centre,flood,inArea,kerb,masts,onMedian,order,podium,posts} from './bijoy-plan.js'
import {createSignal,hold,stopLines} from './bijoy-signal.js'
import {bridge,bridgeHeight,bridgeSolid,buildStreet,lamps,boards,metroSigns,plants} from './bijoy-street.js'
import {createBijoyPeople} from './bijoy-people.js'
import {createTrees} from './campus-trees.js'
import {createStreetSound} from './living-sound.js'
import {trafficPeriod} from './transit-traffic.js'
import {escape} from './living-sheet.js'
import {bangla} from './programme-clock.js'

const {abs,cos,floor,hypot,max,min,sin}=Math
const fineOf=200                              // taka, for the second red light of a day

export function createBijoySarani(g,scene,cam){
  const {city}=g,lines=city?.nearby?stopLines(city):new Map()
  // Without this crossing, as on the small map of a test, there is no signal.
  if(lines.size<6)return {}
  const signal=createSignal(),nodes=new Set(city.nodes.filter(p=>p.x>-1183&&p.x< -1062&&p.z>-545&&p.z< -448))
  const queue={n:0,e:0,s:0,w:0},waiting=id=>queue[id]
  const materials={paint:new T.MeshLambertMaterial({vertexColors:true,transparent:true,opacity:.78,depthWrite:false,side:T.DoubleSide}),
    solid:new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})}
  let group=null,bulbs=null,glow=null,pool=null,people=null,trees=null,sound=null
  let shown=-1,blink=false,tick=0,mine=0,near=Infinity,chosen=null,said=null,hint=null
  const book={passed:0,longest:0,from:null,day:-1,caught:0,warned:-1}

  // The rest of the city asks here.
  city.signal={
    has:p=>nodes.has(p),
    covers:p=>signal.mode!=='night'&&nodes.has(p),
    hold(c){const v=hold(c,lines,signal.lights);c.red=v<.5||v<4&&c.speed<1;return v},
    lines,state:signal
  }

  // Trees, poles and carts of the ordinary street keep clear of what stands
  // here, and out of the drivers' view of a board. Whole houses never move for
  // a sign, so the wide circles that houses ask about are not answered.
  const clear=[...masts,...posts,...metroSigns,flood].map(m=>[m.x,m.z,.1]).concat(boxes.map(b=>[b.x,b.z,.9]),
    boards.flatMap(s=>[0,4,8,12].map(d=>[s.x+sin(s.yaw)*d,s.z+cos(s.yaw)*d,d?.2:1.3])),
    [bridge.from+bridge.stair/2,bridge.to-bridge.stair/2].flatMap(x=>[-1,1].flatMap(s=>[1,5,9,13].map(d=>[x,bridge.z+s*d,.6]))),
    order.flatMap(id=>[arms[id].entry[0],arms[id].exit[0]].map(([x,z])=>[x,z,.6])))
  const others=city.reserved
  city.reserved=(x,z,r=0)=>others?.(x,z,r)||r<2.6&&inArea(x,z,6)&&clear.some(([u,v,w])=>(x-u)**2+(z-v)**2<(r+w)**2)

  // Who waits, who got through, and which arm an ambulance is coming from.
  const before=new Map()
  function count(){
    for(const id of order)queue[id]=0
    let call=null
    // An ambulance that an event sent is not one of the drivers.
    for(const c of [...g.traffic?.drivers||[],...g.traffic?.lake||[]]){
      if(!c.active){before.delete(c);continue}
      const line=lines.get(c.segment?.edge),left=line&&c.segment.a===line.from?line.at-c.station:-1
      if(left>0){
        before.set(c,line.arm)
        if(c.speed<1.6&&left<90)queue[line.arm]++
        if(c.siren&&left<110)call=line.arm
      }else if(before.delete(c))book.passed++
    }
    return call
  }
  // How far the player is before a stop line, going that way. Metres, or null.
  function gapTo(id){
    const {stop:[p,q],dir:[u,v]}=arms[id],x=(p[0]+q[0])/2-g.pos.x,z=(p[1]+q[1])/2-g.pos.z
    const wide=hypot(q[0]-p[0],q[1]-p[1])/2+1.5,side=abs(x*v-z*u)
    if(side>wide||-sin(g.yaw)*u-cos(g.yaw)*v<.55)return null
    return x*u+z*v
  }
  const riding=()=>g.type!=='foot'&&!g.transit?.riding&&!g.seat&&!g.friend?.riding&&!g.alap?.riding
  function call(own){
    if(!g.responding)return own
    for(const id of order){const d=gapTo(id);if(d!==null&&d>-14&&d<130)return id}
    return own
  }

  // A camera looks at every stop line. The first time is a warning.
  const last={n:null,e:null,s:null,w:null},charged={}
  function watch(){
    hint=null
    if(!riding()||signal.mode==='night'){for(const id of order)last[id]=null;return}
    for(const id of order){
      const d=gapTo(id),was=last[id];last[id]=d
      if(d===null)continue
      const red=signal.lights[id]==='red'
      if(!red)charged[id]=false
      if(red&&d>1&&d<46)hint=signal.mode==='dark'?'The officer holds your side  ·  Wait at the line':'Red light  ·  Stop at the line'
      if(!red||was===null||was<=0||d>0||was-d>3||abs(g.speed)<2.2)continue
      if(g.responding||g.heat||g.outings?.busy||g.heist?.busy||g.delivery||g.takeover?.busy||signal.mode==='dark')continue
      // One photograph for one red light, also after rolling back.
      if(charged[id])continue
      charged[id]=true
      const day=g.clock.ordinal
      if(book.warned!==day){
        book.warned=day
        g.alert('ক্যামেরায় ধরা পড়েছেন  ·  The camera saw you run the red light. Next time ৳'+fineOf,4.2)
      }else{
        const pay=min(g.cash,fineOf);g.cash-=pay;book.caught++;g.saveWallet?.()
        g.alert('লাল বাতি অমান্য  ·  Camera fine  ·  −৳'+pay,3.6)
      }
    }
  }

  function wanted(){
    const {hour}=g.clock
    if(g.blackout)return 'dark'
    if(mine>g.time)return 'hand'
    if(hour>=23||hour<6)return 'night'
    return trafficPeriod(g.clock)==='rush'?'hand':'auto'
  }

  // ---- Pictures ------------------------------------------------------------
  const round=new T.CircleGeometry(.142,16),hue={red:[2.1,.16,.1],amber:[2.1,1.15,.1],green:[.12,1.75,.75]},dull={red:[.13,.03,.025],amber:[.13,.075,.02],green:[.02,.1,.06]}
  function halo(){
    const c=document.createElement('canvas');c.width=c.height=64
    const x=c.getContext('2d'),f=x.createRadialGradient(32,32,2,32,32,32)
    f.addColorStop(0,'#ffffffb0');f.addColorStop(.25,'#ffffff4a');f.addColorStop(1,'#ffffff00');x.fillStyle=f;x.fillRect(0,0,64,64)
    return new T.CanvasTexture(c)
  }
  function light(group){
    bulbs=new T.InstancedMesh(round,new T.MeshBasicMaterial({toneMapped:false}),lamps.length);bulbs.name='Lamps'
    glow=new T.InstancedMesh(new T.PlaneGeometry(1.5,1.5),new T.MeshBasicMaterial({map:halo(),transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}),lamps.length);glow.name='Lamp glow'
    const m=new T.Matrix4(),q=new T.Quaternion(),up=new T.Vector3(0,1,0),one=new T.Vector3(1,1,1),p=new T.Vector3()
    lamps.forEach((l,i)=>{
      q.setFromAxisAngle(up,l.yaw)
      bulbs.setMatrixAt(i,m.compose(p.set(l.x,l.y,l.z),q,one))
      glow.setMatrixAt(i,m.compose(p.set(l.x+sin(l.yaw)*.05,l.y,l.z+cos(l.yaw)*.05),q,one))
    })
    bulbs.instanceColor=new T.InstancedBufferAttribute(new Float32Array(lamps.length*3),3)
    glow.instanceColor=new T.InstancedBufferAttribute(new Float32Array(lamps.length*3),3)
    bulbs.computeBoundingSphere();glow.computeBoundingSphere()
    // The floodlight: a pool on the asphalt and a shine round its head.
    pool=new T.Mesh(new T.PlaneGeometry(flood.r*2,flood.r*2).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:glow.material.map,color:0xffe6bd,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0}))
    pool.name='Floodlight';pool.position.set(flood.centre[0],.03,flood.centre[1]);pool.renderOrder=2
    group.add(bulbs,glow,pool)
  }
  const tone=new T.Color()
  function colour(){
    const dark=max(0,min(1,g.clock.dark??g.clock.night??0)),strength=.16+.5*dark
    lamps.forEach((l,i)=>{
      const now=signal.lights[l.arm],on=signal.mode!=='dark'&&(now==='flash'?l.colour==='amber'&&blink:now===l.colour)
      tone.setRGB(...(on?hue:dull)[l.colour]);bulbs.setColorAt(i,tone)
      if(on)tone.setRGB(hue[l.colour][0]*strength*.5,hue[l.colour][1]*strength*.5,hue[l.colour][2]*strength*.5);else tone.setRGB(0,0,0)
      glow.setColorAt(i,tone)
    })
    bulbs.instanceColor.needsUpdate=glow.instanceColor.needsUpdate=true
    pool.material.opacity=g.blackout?0:.62*dark;pool.visible=pool.material.opacity>.02
  }
  function* build(){
    const made=yield* buildStreet(materials)
    if(group)return
    light(made);yield
    for(const m of made.children)if(m.isMesh&&!m.isInstancedMesh){m.matrixAutoUpdate=false;m.updateMatrix()}
    yield* linked(g.shadersReady,made)
    if(group)return
    group=made;scene.add(group);colour()
    trees=createTrees(group,plants.flatMap(([x,z,k,s])=>[Math.round(x*10),Math.round(z*10),k,Math.round(s*100)]))
  }
  function drop(){
    if(!group)return
    trees?.dispose();trees=null
    people?.dispose();people=null
    sound?.dispose();sound=null
    group.removeFromParent()
    group.traverse(o=>{if(o.isMesh&&o.geometry!==round)o.geometry.dispose()})
    pool.material.dispose();bulbs.material.dispose();glow.material.map.dispose();glow.material.dispose();bulbs.dispose();glow.dispose()
    group=bulbs=glow=pool=null;shown=-1
  }

  // ---- The police box ------------------------------------------------------
  const name=id=>arms[id].bn+' · '+arms[id].en
  const facts=[
    ['৩০ আগস্ট ২০২৫','ঢাকার সাতটি মোড়ে নতুন সংকেত বাতি পরীক্ষামূলকভাবে চালু হয়। বিজয় সরণি তার একটি। বাতি নিজে নিজে চলে, দরকারে পুলিশ বক্স থেকে হাতেও চালানো যায়।','New signals started on trial at seven junctions, Bijoy Sarani among them. They run by themselves or by hand from the police box.'],
    ['২৫ জানুয়ারি ২০২৫','জাহাঙ্গীর গেট থেকে আসা গাড়ির ডানে মোড় নেওয়া বন্ধ করা হয়।','Traffic from Jahangir Gate may no longer turn right here.'],
    ['মে ২০২৬','স্টপ লাইনে ক্যামেরা বসেছে। লাল বাতি বা দাগ অমান্য করলে মামলা হয়।','Cameras watch the stop lines. Drivers who jump the light or the line get a case.']]
  const clockBit=()=>signal.step==='green'?bangla(Math.ceil(signal.left))+' সে. · '+Math.ceil(signal.left)+' s left':'changing'
  function page(control){
    const {arm,mode,waited}=signal
    const how={hand:mine>g.time?'আপনি বোতামে আছেন · You are at the buttons':'হাতে চলছে · Worked by hand',auto:'নিজে নিজে চলছে · Automatic',dark:'বিদ্যুৎ নেই, হাতের ইশারা · No power, hand signals',night:'হলুদ বাতি জ্বলছে-নিভছে · Flashing amber'}[mode]
    return {kind:'civic',title:control?'সংকেত নিয়ন্ত্রণ':'ট্রাফিক পুলিশ বক্স',caption:control?'Signal desk, Bijoy Sarani':'Traffic police box, Bijoy Sarani',cash:false,
      area:'বিজয় সরণি মোড় · Bijoy Sarani crossing',note:how,
      rows:control&&mode!=='night'&&mode!=='dark'?[...order.map(id=>({id,label:arms[id].bn+' থেকে',tag:queue[id]?bangla(queue[id])+' · '+queue[id]+' waiting':'ফাঁকা · clear',
        description:id===arm&&signal.step==='green'?'সবুজ, '+clockBit():(signal.next===id?'এরপর এটাই · next':'From '+arms[id].en+' · has waited '+Math.round(waited[id])+' s'),pressed:id===arm&&signal.step==='green',disabled:id===arm&&signal.step==='green'})),
        ...(mine>g.time?[{id:'auto',label:'আবার স্বয়ংক্রিয়',tag:'',description:'Leave the lights to the machine again'}]:[]),
        {id:'facts',label:'এই মোড়ের কথা',tag:'২০২৫–২৬',description:'About this crossing, with dates'}]:control?[{id:'facts',label:'এই মোড়ের কথা',tag:'২০২৫–২৬',description:'About this crossing, with dates'}]:[],
      extra:control?'<div class="civic-read"><p lang="bn">'+escape(book.from===null?'কোন দিকের গাড়ি এবার যাবে, আপনি ঠিক করুন।':'আপনি আসার পর '+bangla(book.passed)+'টি গাড়ি পার হয়েছে। সবচেয়ে বেশি অপেক্ষা '+bangla(Math.round(book.longest))+' সেকেন্ড।')+'</p><p class="second">'+
          escape(book.from===null?'Decide which side goes next.':book.passed+' vehicles through since you came. Longest wait '+Math.round(book.longest)+' s.')+'</p></div>'
        :'<div class="civic-read">'+facts.map(([when,bn,en])=>'<time>'+escape(when)+'</time><p lang="bn">'+escape(bn)+'</p><p class="second">'+escape(en)+'</p>').join('')+'<span class="kind">এই গেমে · In this game</span><p lang="bn">'+escape('বাতির চেহারা, সময় আর সড়কদ্বীপ আমাদের ধারণা। সংবাদে এগুলোর বর্ণনা নেই।')+'</p><p class="second">'+escape('How the lamps look, their timing and the islands are our own idea. No report describes them.')+'</p></div>',
      foot:control?'Give the next turn to one side, then watch it go':'Drawn for the game from news reports',
      act(id){
        if(id==='facts')return g.living.sheet.open(()=>page(false))
        if(id==='auto'){mine=0;return}
        if(!arms[id])return
        if(!(mine>g.time)){book.passed=0;book.longest=0;book.from=g.time}
        mine=g.time+100;signal.update(0,{mode:'hand',queue:waiting});signal.give(id)
        g.living.sheet.close();g.alert('এরপর '+arms[id].bn+'  ·  Next: '+arms[id].en,2.6)
      }}
  }

  // ---- The street ----------------------------------------------------------
  const poles=[...masts,...posts,flood].map(m=>[m.x,m.z,m===flood?.5:.3]).concat(
    boards.flatMap(s=>[-1.15,1.15].map(o=>[s.x+cos(s.yaw)*o,s.z-sin(s.yaw)*o,.16])),metroSigns.map(s=>[s.x,s.z,.14]))
  function solid(x,z){
    if(!inArea(x,z,8))return false
    const y=g.pos.y||0
    if(bridgeSolid(x,z,y))return true
    if(y>1.5)return false
    for(const [u,v,r] of poles)if((x-u)**2+(z-v)**2<(r+.2)**2)return true
    for(const b of boxes){
      const dx=x-b.x,dz=z-b.z,u=dx*cos(b.yaw)-dz*sin(b.yaw),v=dx*sin(b.yaw)+dz*cos(b.yaw)
      if(abs(u)<1.42&&abs(v)<1.42||b.id==='control'&&abs(u+1.62)<.42&&abs(v-.55)<.52)return true
    }
    if(hypot(x-podium.x,z-podium.z)<.55||hypot(x-podium.x+.95,z-podium.z-.6)<.24)return true
    const m=onMedian(x,z)
    if(m?.long){
      const from=m.median[0][0]+3.6,to=m.median.at(-1)[0]-3.6
      if(z>from-.2&&z<to+.2&&abs(m.off)<.24)return true
    }
    return false
  }
  function ground(x,z){
    if(!inArea(x,z,4))return undefined
    const up=bridgeHeight(x,z,g.pos.y||0)
    if(up!==undefined)return up
    if(hypot(x-podium.x,z-podium.z)<podium.r)return podium.h
    return onMedian(x,z)?kerb:undefined
  }
  function desk(){
    if(g.type!=='foot'||g.seat||g.landmarks?.remote||g.pos.y>1)return null
    for(const b of boxes){
      const x=b.x+sin(b.yaw)*1.7,z=b.z+cos(b.yaw)*1.7
      if(hypot(g.pos.x-x,g.pos.z-z)<1.9)return b.id
    }
    return null
  }
  return {
    signal,queue,
    update(dt){
      near=hypot(g.pos.x-centre[0],g.pos.z-centre[1])
      const low=g.settings.quality==='Performance',range=low?190:300
      if(near>range+90&&group)drop()
      if(near>360){hint=null;if(city.reservations?.people===people?.seen&&people)city.reservations.people=[];return}
      if(!group&&near<range)ahead('bijoy-sarani',build,near<90)
      if((tick-=dt)<=0){
        tick=.4;said=count()
        if(mine>g.time)book.longest=max(book.longest,...order.map(id=>queue[id]?signal.waited[id]:0))
      }
      const step=signal.step,arm=signal.arm
      signal.update(dt,{mode:wanted(),queue:waiting,call:call(said)})
      watch();chosen=near<90?desk():null
      if(!group)return
      const on=g.time%1.1<.55
      if(shown!==signal.version||signal.mode==='night'&&on!==blink||floor(g.time/3)!==floor((g.time-dt)/3)){shown=signal.version;blink=on;colour()}
      trees?.update(g.pos.x,g.pos.z,g.settings.quality)
      if(near<(low?115:175)){
        // Another quality in the settings: other people, at once.
        if(people&&people.low!==low){people.dispose();people=null}
        people??=createBijoyPeople(g,scene,cam,signal)
        people.update(dt)
        if(city.reservations)city.reservations.people=people.seen
        sound??=createStreetSound(g,{channels:2})
        if(signal.step!==step&&(signal.mode==='hand'||signal.mode==='dark')&&signal.step!=='amber'&&signal.mode!=='night')
          sound.ring('whistle',podium.x,podium.z,{reach:46,level:.5})
        sound.update(dt)
      }else if(people){
        if(city.reservations?.people===people.seen)city.reservations.people=[]
        people.dispose();people=null
      }
    },
    prompt:()=>chosen?['E',chosen==='control'?'Signal desk':'Traffic police box']:null,
    interact(){if(chosen){const control=chosen==='control';g.living.sheet.open(()=>page(control))}},
    blocked:(x,z)=>near<330&&solid(x,z),
    ground:(x,z)=>near<330?ground(x,z):undefined,
    get help(){return hint},
    reset(){drop();mine=0;book.from=null;book.passed=book.longest=0;before.clear();for(const id of order)last[id]=null},
    get people(){return people},get shown(){return !!group},bridge
  }
}
