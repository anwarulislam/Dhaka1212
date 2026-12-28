import {registerHooks} from 'node:module'
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,statSync} from 'node:fs'
import {PerspectiveCamera,Scene,Vector3} from 'three'
import {readCity} from '../src/city.js'
import {sitesFor} from '../src/landmarks.js'
import {compileSite} from '../src/landmark-kit.js'
import {audience,beat,choreography,clipScore,clipTotal,clipViews,clipWeight,createPose,cue,energy,focus,formation,glideAt,length,lineSpot,place,shot,spacing,straddle} from '../src/flashmob-moves.js'
import {cast,createDancer,releaseDancer,soloist} from '../src/flashmob-dancer.js'
import {seats} from '../src/flashmob-crowd.js'

// The film overlay brings its own stylesheet, which only a bundler reads.
registerHooks({load(url,context,next){return url.endsWith('.css')?{format:'module',source:'',shortCircuit:true}:next(url,context)}})
const {alpona,createFlashmob,followers,ringside,slotAt,troupe}=await import('../src/flashmob.js')

const city=readCity(JSON.parse(readFileSync('public/dhaka/streets.json')))
const nsu=sitesFor(city).find(s=>s.id==='nsu'),{blocks}=compileSite(nsu,false)
const floor=(a,b)=>blocks.height(alpona[0]-b,alpona[1]-a,0)
const sizes=[troupe('High').dancers,troupe('Performance').dancers]
const everyone=n=>[...Array(n).keys(),'solo']
const apart=([a,b],[c,d])=>Math.hypot(a-c,b-d)

test('the music lasts as long as the dance',()=>{
  const marks=Object.values(cue)
  assert.deepEqual(marks,[...marks].sort((a,b)=>a-b))
  assert.ok(length>50&&length<75)
  // Constant 128 kbit/s, so the size gives the running time.
  const seconds=statSync('public/audio/flashmob.mp3').size/16000
  assert.ok(seconds>length&&seconds<length+3,seconds+' s of music for '+length+' s')
})

test('the soloist passes beneath every dancer while that dancer stands wide',()=>{
  for(const n of sizes){
    for(let i=0;i<n;i++){
      const [a]=lineSpot(i,n)
      let passed=false
      for(let b=cue.line;b<cue.pop;b+=.02){
        const d=Math.abs(glideAt(b,n)-a)
        if(b>cue.glide&&b<cue.through&&d<.95){assert.equal(straddle(i,b,n),1);passed=true}
        if(d>2.1)assert.equal(straddle(i,b,n),0)
      }
      assert.ok(passed)
    }
  }
})

test('dancers stay on the painted floor and never walk through each other',()=>{
  for(const n of sizes)for(let b=0;b<=cue.end;b+=.1){
    const spots=everyone(n).map(i=>place(i,b,n).at)
    for(const [i,p] of spots.entries()){
      assert.ok(Math.hypot(...p)<8.25,`${i} leaves the floor on beat ${b.toFixed(1)}`)
      assert.equal(floor(...p),0)
      for(let j=i+1;j<spots.length;j++){
        // The passage under the line is the one place where they overlap.
        if(j===n&&b>cue.glide-1&&b<cue.through+1)continue
        assert.ok(apart(p,spots[j])>.42,`${i} meets ${j} on beat ${b.toFixed(1)}`)
      }
    }
  }
  const rows=new Set(Array.from({length:14},(_,i)=>Math.round(formation(i,14)[1])))
  assert.ok(rows.size>=3)
})

test('linked hands rest on the neighbours and every limb stays above the floor',()=>{
  const n=6,pose=createPose(),at=(d,name)=>d.actor.children[0].skeleton.getBoneByName(name).getWorldPosition(new Vector3())
  const crew=cast.slice(0,n).map((c,i)=>createDancer(c,i)),solo=createDancer(soloist,'solo')
  const set=(d,i,b)=>{
    const [x,z]=place(i,b,n).at,weight=choreography(pose,i,b,n)
    assert.ok(pose.every(Number.isFinite)&&weight>=0&&weight<=1)
    d.actor.position.set(-x,0,z);d.actor.rotation.y=Math.PI
    d.actor.userData.idle(b);d.pose(pose,weight);d.actor.updateMatrixWorld(true)
    return weight
  }
  for(let b=cue.link+1;b<cue.pop-1;b+=.37){
    crew.forEach((d,i)=>set(d,i,b))
    for(let i=1;i<n;i++){
      const hand=at(crew[i],'leftHand'),shoulder=at(crew[i-1],'rightUpperArm')
      assert.ok(hand.distanceTo(shoulder)<.24,`hand ${i} is ${hand.distanceTo(shoulder).toFixed(2)} m away on beat ${b}`)
    }
    for(const d of crew)for(const foot of ['leftFoot','rightFoot'])assert.ok(at(d,foot).y>.07)
  }
  let low=9
  for(let b=cue.glide+1;b<cue.through-1;b+=.13){
    assert.equal(set(solo,'solo',b),1)
    for(const limb of ['leftFoot','rightFoot','leftHand','rightHand','leftForearm','rightForearm','head','pelvis'])
      assert.ok(at(solo,limb).y>.05,limb+' sinks on beat '+b)
    low=Math.min(low,at(solo,'head').y)
    // Hips stay below the hem of a long kameez, with room to spare.
    assert.ok(at(solo,'pelvis').y<.45&&at(solo,'head').y<.95)
  }
  assert.ok(low>.5)
  for(let b=0;b<cue.end;b+=.5)for(const i of [0,n-1,'solo'])set(solo,i,b)
  // A smile is added to a face that is reset each frame, so it cannot build up.
  const lip=()=>solo.actor.children[0].skeleton.getBoneByName('leftLipCorner').position.y
  set(solo,'solo',cue.pop+1);const first=lip()
  for(let i=0;i<200;i++)set(solo,'solo',cue.pop+1)
  assert.ok(Math.abs(lip()-first)<.002)
  for(const d of [...crew,solo])releaseDancer(d)
})

test('the crowd sits on open ground and leaves the gate, the guide and the street passage free',()=>{
  const free=(a,b)=>floor(a,b)===0
  const list=seats(190,free)
  assert.ok(list.length>=150)
  const guide=[-(nsu.meet[1]-alpona[1]),alpona[0]-nsu.meet[0]]
  for(const p of list){
    assert.equal(floor(p.a,p.b),0)
    assert.ok(Math.hypot(p.a,p.b)>8.6)
    assert.ok(apart([p.a,p.b],ringside)>2.5)
    assert.ok(apart([p.a,p.b],guide)>1)
  }
  assert.equal(floor(...ringside),0)
  assert.ok(list.some(p=>p.a>5)&&list.some(p=>p.a<-5)&&list.some(p=>p.b<-7))
  for(const kind of Object.keys(audience))for(const open of [true,false])assert.ok(audience[kind](createPose(),open).every(Number.isFinite))
  for(let b=-1;b<cue.end+2;b+=.5)assert.ok(energy(b)>=0&&energy(b)<=1)
  assert.ok(energy(cue.pop)>energy(cue.line)&&energy(cue.final)>energy(cue.sway))
})

test('stage cameras stay over the plaza and never drop to the floor',()=>{
  for(const n of sizes)for(let b=0;b<cue.end;b+=.25){
    const {eye,at}=shot(b,n)
    assert.ok(eye[2]>=1.4&&eye[2]<9&&Math.hypot(eye[0],eye[1])<11)
    assert.ok(eye[2]>at[2])
    assert.equal(floor(eye[0],eye[1]),0)
    const f=focus(b,n)
    assert.ok(Math.hypot(f.a,f.b)<8&&f.span>0)
  }
})

test('a steady clip goes viral and a careless one does not',()=>{
  let total=0
  for(let b=0;b<cue.end;b+=.01)total+=clipWeight(b)*.01
  assert.ok(Math.abs(total-clipTotal)<.1)
  assert.equal(clipViews(0),900)
  assert.ok(clipViews(clipScore(total))>1e6)
  assert.ok(clipViews(clipScore(total*.4))<1e5)
  assert.equal(followers(900),20)
  assert.ok(followers(clipViews(1))<=200)
  assert.equal(slotAt({hour:16,minute:45}),17)
  assert.equal(slotAt({hour:17,minute:20}),17)
  assert.equal(slotAt({hour:14,minute:35}),undefined)
})

function game(extra={}){
  const posts=[],alerts=[]
  const g={
    settings:{quality:'Performance'},clock:{hour:14,minute:40,ordinal:20,night:false},time:0,pos:new Vector3(),yaw:0,camYaw:0,
    type:'foot',speed:0,heat:0,rep:100,keys:new Set(),ledger:{events:{}},posts,alerts,
    post:t=>posts.push(t),alert:t=>alerts.push(t),banner(){},clearKeys(){g.keys.clear()},
    landmarks:{byId:new Map([['nsu',nsu]]),height:(x,z)=>blocks.height(...nsu.local(x,z),0)},...extra
  }
  const scene=new Scene(),cam=new PerspectiveCamera(50,16/9)
  const campus=new Scene();campus.name='NSU campus';scene.add(campus)
  g.flashmob=createFlashmob(g,scene,cam)
  const stage=(a,b)=>nsu.world([alpona[0]-b,alpona[1]-a])
  const stand=(a,b)=>{const {x,z}=stage(a,b);g.pos.set(x,0,z)}
  const run=(seconds,dt=1/30)=>{for(let t=0;t<seconds;t+=dt){g.time+=dt;g.flashmob.update(dt)}}
  return {g,scene,cam,stand,stage,run,group:()=>scene.getObjectByName('NSU flashmob')}
}

test('a player can call the show, film it and be paid once a day',()=>{
  const {g,cam,stand,run,stage}=game()
  stand(...ringside);run(4)
  assert.equal(g.flashmob.state,'idle')
  assert.match(g.flashmob.prompt()[1],/Start the NSU flashmob/)
  assert.equal(g.flashmob.clears({...stage(0,0)}),false)
  g.flashmob.interact()
  assert.equal(g.flashmob.holding,true)
  run(2)
  assert.equal(g.flashmob.state,'show')
  assert.equal(g.flashmob.view,'stage')
  // Regulars inside the ring make way. The guide never does.
  assert.equal(g.flashmob.clears({...stage(0,0)}),true)
  assert.equal(g.flashmob.clears({...stage(-7.5,0),host:true}),false)
  const middle=stage(0,0)
  assert.equal(g.flashmob.blocked(middle.x,middle.z),true)
  g.flashmob.camera(cam,0)
  assert.ok(cam.position.y>1.4)
  assert.equal(g.flashmob.input('KeyW'),false)
  assert.equal(g.flashmob.view,'own')
  const show=()=>{
    if(!g.flashmob.filming)g.flashmob.interact()
    for(let i=0;g.flashmob.state==='show'&&i<4000;i++){
      const f=focus(g.flashmob.time/beat,8),p=stage(f.a,f.b)
      g.camYaw=Math.atan2(g.pos.x-p.x,g.pos.z-p.z)
      g.flashmob.camera(cam,0);run(1/60)
    }
  }
  show()
  assert.equal(g.flashmob.state,'after')
  assert.equal(g.flashmob.filming,false)
  assert.ok(g.flashmob.best>1e6)
  assert.match(g.posts.at(-1),/Your clip · [\d,]+ views · \+\d+ followers/)
  const paid=g.rep,record=structuredClone(g.ledger.events)
  assert.ok(paid>250&&paid<=300)
  assert.equal(g.flashmob.blocked(middle.x,middle.z),false)
  // A second perfect clip on the same day adds nothing further.
  g.flashmob.interact();run(2);show()
  assert.ok(g.rep-paid<=1)
  assert.equal(g.ledger.events.flashmob.day,record.flashmob.day)
  g.clock.ordinal++;g.flashmob.interact();run(2);show()
  assert.ok(g.rep>paid+150)
})

test('watching without a phone still counts, and trouble stops a show from starting',()=>{
  const {g,stand,run}=game()
  stand(...ringside);run(4)
  g.heat=1;g.flashmob.interact()
  assert.equal(g.flashmob.holding,false)
  assert.match(g.alerts.at(-1),/police/)
  g.heat=0;g.flashmob.interact();run(2)
  g.flashmob.time=(cue.end-2)*beat;run(3)
  assert.equal(g.rep,112)
  assert.equal(g.ledger.events.flashmob.score,0)
  g.flashmob.interact();run(2)
  g.flashmob.time=(cue.end-2)*beat;run(3)
  assert.equal(g.rep,112)
})

test('a scheduled show waits for the player and is cleared away behind them',()=>{
  const {g,scene,stand,run,group}=game()
  g.clock.hour=16;g.clock.minute=16*60+50
  stand(0,34);run(6)
  assert.equal(g.flashmob.state,'waiting')
  assert.ok(group().children.length>10)
  stand(0,12);run(.5)
  assert.equal(g.flashmob.state,'show')
  g.flashmob.time=(cue.end-1)*beat;run(2)
  assert.equal(g.flashmob.state,'after')
  stand(0,160);run(.2)
  assert.equal(g.flashmob.state,'idle')
  assert.equal(group().children.length,0)
  // The same slot does not start twice in one afternoon.
  stand(0,34);run(6)
  assert.equal(g.flashmob.state,'idle')
  g.flashmob.reset()
  assert.equal(scene.getObjectByName('NSU flashmob'),undefined)
})

test('coming back to the campus while a show is due finds an audience that is still being made',()=>{
  const {g,stand,run}=game()
  g.clock.hour=16;g.clock.minute=50
  stand(0,60);run(.03);stand(0,400);run(.03)
  stand(0,60);run(1/60,1/60)
  assert.equal(g.flashmob.state,'idle')
  run(6);assert.equal(g.flashmob.state,'waiting')
})
