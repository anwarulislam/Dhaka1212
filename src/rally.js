import {rallyRoutes} from './rally-routes.js'
import {courseData,sample,locate,crossed,targetSeconds,settle,rides,clock} from './rally-rules.js'
import {createRallyArt} from './rally-art.js'
import {createRallyRival} from './rally-rival.js'
import {rallyBoard,rallyDisplay} from './rally-ui.js'
import {suspension} from './handling.js'

const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const keyFor=(course,type)=>course.id+'/'+type
function place(g,gate,car){
  const yaw=Math.atan2(-gate.dx,-gate.dz),side=Math.min(2.2,gate.width*.19)
  car.pos.set(gate.x+gate.dz*side,0,gate.z-gate.dx*side)
  car.rig.position.copy(car.pos);car.rig.rotation.y=car.yaw=yaw
  car.obj.rotation.z=car.obj.rotation.x=0
  g.mountVehicle(car);g.immunity=1.6;g.motion=suspension()
}
export function createRally(g,scene,{get,save,open,close,blocked,show,option}){
  const art=createRallyArt(scene),rival=createRallyRival(scene)
  let run,display,chosen,chase=false,courses
  const routes=()=>courses??=rallyRoutes(g.city).map(courseData)
  const racing=()=>run?.phase==='race'
  function target(p){
    g.target=g.waypoint=p
    g.pathTime=0
  }
  function reset(){
    if(run){
      if(g.waypoint?.rally)target(null)
      if(run.car)run.car.fromTraffic=true
      rival.reset();art.reset();display?.hide()
      run=null
    }
    chosen=null;chase=false
  }
  function start(course,type,hard){
    if(!course||!rides[type]||blocked()||g.landmarks.remote||g.takeover.busy||g.shops.inside)return
    const ride=rides[type],point=course.start
    if(g.body.cupLoan)g.toFoot()
    g.traffic.returnLoan()
    if(!g.collectRide(type,ride.paint,point))return
    g.body.cupLoan=true
    const car=g.body,key=keyFor(course,type)
    g.landmarks.visit()
    place(g,point,car);g.clearKeys();g.bannerTime=g.alertTime=0
    const seconds=targetSeconds(course,type,get().cup[key])
    rival.start(course,type,seconds)
    art.start(course,course.gates)
    run={phase:'race',course,key,car,type,chase:hard,elapsed:-3.45,metres:0,index:0,hits:0,
      focus:1,slow:0,chain:0,recovered:0,peak:0,lead:0,previous:g.pos.clone(),cleanGate:true,
      message:'চা ঠান্ডা হওয়ার আগেই ফিরবেন!   /   Back before the tea gets cold!',until:.55}
    display??=rallyDisplay()
    target(course.gates[0])
    close()
    g.frame(0)
  }
  function say(message,duration=2){
    run.message=message;run.until=run.elapsed+duration
  }
  function impact(){
    if(!racing()||g.body!==run.car)return
    run.hits++;run.chain=0;run.cleanGate=false
    say('সামলে!   /   Clean streak broken',1.6)
  }
  function recover(){
    if(!racing()||run.elapsed<0)return
    if(g.heat)return g.alert('Lose the patrol before resetting')
    const {car,index,course}=run
    if(g.body!==car){
      if(!g.traffic.parked.includes(car))return g.alert('Return to the race vehicle or cancel in G')
      g.toFoot()
      const parked=g.traffic.parked
      parked.splice(parked.indexOf(car),1)
    }
    const s=course.gates[index-1]?.s||0
    place(g,sample(course.points,Math.max(0,s-3)),car)
    run.previous.copy(g.pos)
    run.recovered++;run.cleanGate=false;run.chain=run.slow=0
    g.pathTime=0;g.clearKeys()
    say('আবার চলেন!   /   Back on course  +3 s')
  }
  function finish(){
    const r=run,{course,key}=r
    r.phase='tea'
    r.result=settle(course,r,get().cup[key])
    const {payout,won,record,clean}=r.result
    get().cup[key]=record
    g.cash+=payout;g.rep+=won?55:15
    g.post('গলি কাপ • '+course.area+' · '+clock(r.time)+' · '+(won?'First place':'Runner-up')+(clean?' · Clean run':''))
    g.speed=0;g.exiting=false;g.clearKeys()
    target({...art.tea,name:'গলি চা · Finish stall',rally:true,activity:true})
    g.alertTime=g.bannerTime=0
    save();display.hide();open('cup-result')
  }
  function flag(){
    run.time=run.elapsed+run.recovered*3
    // A driver still behind the line cannot beat a player without penalties.
    run.rivalTime=rival.finishTime??Math.max(run.elapsed+.01,rival.targetTime)
    run.slow=0
    rival.reset()
    if(run.chase){
      g.heat=Math.max(2,g.heat);g.pursuit=0
      g.post('Dhaka Desk • The Goli Cup finish was spotted on a traffic camera.')
    }
    if(!g.heat)return finish()
    run.phase='escape'
    target(null)
    g.alertTime=0
    g.banner('পুলিশ!','Break line of sight · B uses a connection',2.1)
  }
  function update(dt){
    if(!run)return
    const r=run,{course,car}=r
    art.update(dt,g,r.index)
    if(r.phase==='adda'){
      // Play has resumed after closing the tea conversation.
      reset();return
    }
    if(r.phase==='tea')return
    if(g.traffic.patrol?.detained||g.knockedOut){
      reset();g.alert('Race abandoned · Try again from Goli Cup');return
    }
    if(r.phase==='escape'){
      if(!g.heat)return finish()
      display.update(r,rival,g)
      return
    }
    r.elapsed+=dt
    rival.update(dt,g,r.elapsed)
    const gate=course.gates[r.index],driving=g.body===car
    if(r.elapsed>=0&&driving){
      const {s,offset}=locate(course,g.pos,r.index)
      r.metres=s
      r.peak=Math.max(r.peak,g.speed*3.6)
      const gap=s-rival.metres
      const lead=gap>5?1:gap< -5?-1:r.lead
      if(lead!==r.lead&&r.elapsed>3&&!rival.finished)
        say(lead===1?'সাবাশ!   /   You’re in front!':'ওই যে সামনে!   /   Catch '+course.rival+'!',1.7)
      r.lead=lead
      r.off=offset>gate.width*.55+3||s>gate.s+12
      if(crossed(g.pos,r.previous,gate)){
        if(r.cleanGate){
          r.chain++
          r.focus=Math.min(1,r.focus+.35)
        }
        r.cleanGate=true
        r.index++
        if(r.index===course.gates.length)return flag()
        target(course.gates[r.index])
        if(r.index===course.gates.length-1)say('আর একটু!   /   Last stretch!')
        else if(r.chain===3)say('একদম ঠিক!   /   Three clean gates',1.45)
      }
    }
    r.previous.copy(g.pos)
    display.update(r,rival,g)
  }
  function prompt(){
    if(!run)return
    if(run.phase==='tea'&&g.type==='foot'&&distance(g.pos,art.tea)<3.9&&!g.heat)return ['E','এক কাপ চা · Join the adda']
  }
  function interact(){
    if(!prompt())return
    const first=!get().teaRuns.includes(run.course.id)
    if(first){get().teaRuns.push(run.course.id);g.contacts++}
    g.health=Math.min(100,g.health+20)
    g.rep+=15;g.energyUntil=Math.max(g.time,g.energyUntil||0)+60
    run.phase='adda';run.first=first;target(null)
    save()
    open('cup-adda')
  }
  function input(code){
    if(!racing())return false
    if(code==='KeyR'){recover();return true}
    if(code==='KeyF'&&run.elapsed<0)return true
    if(code!=='KeyE'||g.body!==run.car)return false
    if(run.elapsed<0||run.slow>0)return true
    if(run.focus<1)say('আর একটু!   /   Pass more clean gates to focus.',1.35)
    else{run.slow=3.2;run.focus=0;say('ফাঁক ধরেন!   /   Pick your gap.',1.3)}
    return true
  }
  function scale(dt){
    if(!racing()||run.slow<=0)return dt
    const slow=Math.min(run.slow,dt)
    run.slow-=slow
    return dt-.54*slow
  }
  function camera(cam){
    if(!racing()||run.elapsed>=-.5||g.settings.camera==='Hood'||matchMedia('(prefers-reduced-motion: reduce)').matches)return
    const {dx,dz,x,z}=run.course.start
    const t=Math.min(1,(-run.elapsed-.5)/1.7),f=t*t*(3-2*t)
    const distance=5.3+2*t
    // Pull away from the rival's rear quarter into the normal driving view.
    cam.position.x+=(x-dx*distance-dz*3.2-cam.position.x)*f
    cam.position.z+=(z-dz*distance+dx*3.2-cam.position.z)*f
    cam.position.y+=(1.29-cam.position.y)*f
    cam.lookAt(g.pos.x+dx*3.1-dz*2.1*f,1.62-.37*f,g.pos.z+dz*3.1+dx*2.1*f)
    cam.updateMatrixWorld()
  }
  function portrait(cam,dt){
    art.update(dt,g,run.index)
    const p=art.tea,h=art.host
    const nx=(p.x-h.x)/1.83,nz=(p.z-h.z)/1.83
    // Frame the counter, the teapot and the seated rival, with room on the
    // right for the conversation. No simulation time passes in the panel.
    const shift=cam.aspect>1.25?Math.min(3.75,cam.aspect*1.23):1
    cam.position.set(h.x+nx*3.95+nz*1.22,1.49,h.z+nz*3.95-nx*1.22)
    cam.lookAt(h.x+nz*shift,1.43,h.z-nx*shift)
    cam.fov=45;cam.updateProjectionMatrix();cam.updateMatrixWorld()
    g.playerActors.forEach(a=>a.visible=false)
  }
  function objective(){
    if(!run)return ''
    const r=run
    if(r.phase==='escape')return (g.traffic.patrol?.hint||'Lose your tail')+' · B to use a connection'
    if(r.phase==='tea')return g.heat?'Lose the patrol and join the adda.':(g.type==='foot'?'Meet the tea seller · E':'Park by the stall · F to get out')+' · '+Math.round(distance(g.pos,art.tea))+' m'
    if(r.phase==='adda')return 'Tea with '+r.course.rival+' · G to race again'
    if(g.body!==r.car)return 'Return to your '+rides[r.type].name+' · R to recover'
    if(r.off)return 'Missed the turn? Follow the gold marker or press R (+3 s)'
    if(r.elapsed<0)return 'Drive on GO · E slows time · R resets (+3 s)'
    const turn=r.course.turns.find(t=>t.s+3>r.metres&&t.s-r.metres<106)
    if(turn)return (turn.right?'ডানে   /   Right':'বাঁয়ে   /   Left')+' in '+Math.max(0,Math.round(turn.s-r.metres))+' m · Brake before the bend'
    return 'Gate '+(r.index+1)+'/'+r.course.gates.length+' · '+Math.round(distance(g.pos,r.course.gates[r.index]))+' m · '+(r.slow?'Focus active':r.focus>=1?'E to focus':'Clean gates refill focus')
  }
  function path(){
    if(!racing()||run.off)return
    return [g.pos,...run.course.points.filter(p=>p.s>run.metres)]
  }
  function render(page){
    if(page!=='rally'&&!page.startsWith('cup-'))return false
    rallyBoard({page,run,chosen,courses:routes(),state:get(),chase,blocked:blocked(),show,option,heat:g.heat})
    return true
  }
  function select(id){
    if(id==='cup'){open('rally');return true}
    if(id.startsWith('course-')){
      chosen=routes().find(c=>c.id===id.slice(7));open('cup-grid')
    }else if(id==='chase'){chase=!chase;open('cup-grid')}
    else if(id.startsWith('race-'))start(chosen,id.slice(5),chase)
    else if(id==='cup-street'){reset();close()}
    else if(id==='cup-tea')close()
    else if(id==='cup-call'){g.call();close()}
    else if(id==='cup-rematch'&&run){
      const {course,type,chase:hard}=run
      if(g.heat)return true
      reset();start(course,type,hard)
    }else if(id==='cup-tour'&&run){
      const i=(run.course.index+1)%routes().length
      reset();chosen=routes()[i];open('cup-grid')
    }else return false
    return true
  }
  return {portrait,blocked:(x,z)=>!!run&&art.blocked(x,z),reset,update,render,select,prompt,interact,input,impact,scale,camera,path,
    assisted(){if(run?.phase==='escape')run.assisted=true},
    get active(){return !!run},get run(){return run},get rival(){return racing()?rival.pos:null},
    get holding(){return racing()&&run.elapsed<0},
    get objective(){return objective()},get title(){return run?.course.area+' · '+(run?.phase==='tea'?'গলি চা':'গলি কাপ')}}
}
