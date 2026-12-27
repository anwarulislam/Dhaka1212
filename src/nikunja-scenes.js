// What happens in the two Nikunjas. By the lake: anglers with a line in the
// water and an old man who feeds the fish. On Road 13: a glass of tea on a
// bench from which you see and hear the highway, a carrom board that is played
// on whether you join in or not, and pitha on a winter morning. Each scene gets
// the running place `w` from uttara-life.js, see there for the hooks.
import * as T from 'three'
import {rollDiscs} from './courtyard-games.js'
import {createLake} from './sangsad-water.js'
import {yawOf} from './street-flow.js'
import {benchHeight} from './uttara-craft.js'
import {halo} from './uttara-life.js'
import {carrom as says,feeding,pithaTalk,teaTalk} from './uttara-lines.js'
import {corner,lake} from './uttara-plan.js'
import {createRipples,shape,thing} from './uttara-props.js'
import {taka,treat} from './uttara-scenes.js'
import {plainPaint} from './old-lane-craft.js'

const {PI,abs,atan2,cos,exp,floor,hypot,max,min,sign,sin,sqrt}=Math,TAU=PI*2
const mix=(a,b,t)=>a+(b-a)*t,smooth=t=>{t=min(1,max(0,t));return t*t*(3-2*t)}
// The surface: a centimetre over the city's own, a hand below the grass.
const water=-.012

// ---- the water ----------------------------------------------------------------
// The city draws its lakes as a mirror of the open sky. From a flat angle that
// is the colour of sand, at night as well. This one lies between trees and
// houses, so while somebody is here the still water of the Sangsad lake covers
// it, with a dark rim round the horizon and without its second picture.
export function outlineOf(city,x,z){
  const holds=(p,x,z)=>{let odd=false;for(let i=0,j=p.length-2;i<p.length;j=i,i+=2)if(p[i+1]>z!==p[j+1]>z&&x<(p[j]-p[i])*(z-p[i+1])/(p[j+1]-p[i+1])+p[i])odd=!odd;return odd}
  const ring=city?.waterAt?.(x,z)?.find(p=>holds(p,x,z));if(!ring)return null
  const list=[];for(let i=0;i<ring.length;i+=2)if(!i||ring[i]!==ring[0]||ring[i+1]!==ring[1])list.push([ring[i],ring[i+1]])
  return list
}
export function createWater(w){
  const {g,root,cam,site}=w,middle=site.world([lake.fish[0],-7]),ring=outlineOf(g.city,middle.x,middle.z)
  if(!ring)return null
  const pool=createLake(ring.map(p=>w.local(...p)),{geometry:new T.BufferGeometry(),matrixWorld:new T.Matrix4()},cam,{color:[.2,.28,.17],height:.3}),{water:mesh}=pool,{material:m}=mesh
  // It comes in softly. Without this line the water would jump into place.
  const blank=new T.DataTexture(new Uint8Array(4),1,1);blank.needsUpdate=true
  m.uniforms.uFade={value:0};m.fragmentShader='uniform float uFade;'+m.fragmentShader.replace('mix(c,uAir,fog),1.)','mix(c,uAir,fog),uFade)')
  Object.assign(m,{transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2})
  mesh.name='The lake of Nikunja 1';mesh.position.y=water-.008;mesh.renderOrder=-3;root.add(mesh)
  return {mesh,update(dt){
    const f=m.uniforms.uFade;f.value=min(1,f.value+dt*.8)
    pool.update(root.parent,g,g.settings.quality,1e4);m.uniforms.uPicture.value=blank
  },dispose(){mesh.removeFromParent();pool.dispose();blank.dispose()}}
}

// ---- a line from the rod to a float ------------------------------------------
export function createAnglers(w){
  const {root,crowd}=w,bits=7,men=['angler','angler2'],geo=new T.BufferGeometry(),spots=new Float32Array(men.length*bits*6),line=new T.LineSegments(geo,new T.LineBasicMaterial({color:0xe8ece6,transparent:true,opacity:.55}))
  geo.setAttribute('position',new T.BufferAttribute(spots,3));line.name='Fishing lines';line.frustumCulled=false;line.visible=false;root.add(line)
  const floats=men.map(()=>{const f=thing('float',{shadow:false});f.visible=false;root.add(f);return f}),fish=thing('fish',{shadow:false});fish.visible=false;root.add(fish)
  const rings=createRipples(root,water+.004,w.few?5:9),tip=new T.Vector3(),state=men.map((_,i)=>({t:0,bite:7+9*i,pull:0})),leap={t:9,u:0,v:0}
  return {floats,rings,
    update(dt){
      let k=0
      for(const [i,role] of men.entries()){
        const p=w.folk(role),f=floats[i],q=state[i]
        f.visible=!!p&&p.clip==='angle'
        if(!f.visible)continue
        // The tip of the rod in the resting body, see `rod` in uttara-craft.js.
        crowd.reach(p,'chest',[-.34,1.98,-2.35],tip);q.t+=dt
        const u=tip.x-sin(p.yaw)*1.15,v=tip.z-cos(p.yaw)*1.15
        if((q.bite-=dt)<=0){
          // Two or three tugs, and then nothing, as it goes most of the time.
          if(!q.pull)q.pull=2.4;q.pull-=dt
          if(floor(q.pull*2.2)!==floor((q.pull+dt)*2.2))rings.ring(u,v,.5,1.8)
          if(q.pull<=0){q.pull=0;q.bite=16+26*w.dice();if(w.dice()<.45)Object.assign(leap,{t:0,u:u+1.6*(w.dice()-.5),v:v-1.6-1.4*w.dice()})}
        }
        const dip=q.pull?-.05*max(0,sin(q.pull*9)):0
        f.position.set(u,water+.012*sin(q.t*1.7+i)+dip,v);f.rotation.z=.1*sin(q.t*1.1)+dip*4
        // It hangs a little between the tip and the float.
        for(let n=0;n<bits;n++)for(const t of [n/bits,(n+1)/bits]){spots[k++]=mix(tip.x,u,t);spots[k++]=mix(tip.y,water+.09,t)-.22*sin(t*PI);spots[k++]=mix(tip.z,v,t)}
      }
      line.visible=k>0;if(k){geo.setDrawRange(0,k/3);geo.attributes.position.needsUpdate=true}
      if(leap.t<1.1){
        const t=leap.t+=dt,e=t/.9
        fish.visible=e<1&&!!k;fish.position.set(leap.u+.7*e,water+1.9*e*(1-e)*1.2,leap.v+.25*e);fish.rotation.set((e-.5)*2.1,-PI*.42,0,'YXZ')
        if(e-dt/.9<0||e>=1&&e-dt/.9<1){rings.ring(fish.position.x,fish.position.z,1,2.6);w.ring('thud',[leap.u,leap.v],{reach:16,level:.28,pitch:1.9,y:0})}
      }else fish.visible=false
      rings.update(dt)
    },
    dispose(){line.removeFromParent();geo.dispose();line.material.dispose();for(const f of [...floats,fish])f.removeFromParent();rings.dispose()}
  }
}

// ---- feeding the fish ----------------------------------------------------------
export const handfuls=3
export function createFeeding(w){
  const {g,root,crowd,heard}=w,n=w.few?9:16,shoal=w.few?4:7,{feed,fish:at,old,deck}=lake,paint=plainPaint(),m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),spot=new T.Vector3(),size=new T.Vector3(1,1,1)
  const grains=new T.InstancedMesh(shape('grain'),paint,n),backs=new T.InstancedMesh(shape('fish'),paint,shoal),rings=createRipples(root,water+.004,w.few?6:12)
  grains.name='Puffed rice';backs.name='Fish';for(const x of [grains,backs]){x.count=0;x.visible=false;x.frustumCulled=false;root.add(x)}
  const seeds=Array.from({length:n},()=>({x:0,y:-9,z:0,vx:0,vy:0,vz:0,wet:0})),swarm=Array.from({length:shoal},(_,i)=>({a:i*2.4,r:.5+.16*(i%4),v:.5+.18*(i%3),up:0}))
  let hungry=0,wait=0,idle=9
  // How much is left today. The bag is his, and it is not a big one.
  const day=()=>'fed '+(g.clock.ordinal||0),given=()=>heard.get(day())||0,host=()=>w.folk('old')
  function toss(x,y,z,k=1){
    for(const s of seeds){
      const a=TAU*w.dice(),r=.75*sqrt(w.dice()),u=at[0]+r*sin(a)*k,v=at[1]+r*cos(a)*k,t=.62+.2*w.dice()
      Object.assign(s,{x,y,z,vx:(u-x)/t,vz:(v-z)/t,vy:(water-y)/t+4.9*t,wet:0})
    }
    hungry=9
  }
  return {rings,backs,grains,given,
    get hungry(){return hungry},
    set(){hungry=0;for(const s of seeds)s.y=-9},
    update(dt){
      wait-=dt;const p=host()
      // He throws some himself when nobody is there to do it.
      if(p&&!p.talks&&w.near<20&&(idle-=dt)<0){idle=24+20*w.dice();if(crowd.play(p,'toss')){const s=sin(p.yaw),c=cos(p.yaw);toss(p.x-s*.4,p.y+1,p.z-c*.4)}}
      let k=0
      for(const s of seeds){
        if(s.y<-1)continue
        if(!s.wet){s.vy-=9.8*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt;if(s.y<=water&&s.vy<0){s.y=water;s.wet=.01;if(w.dice()<.4)rings.ring(s.x,s.z,.22,1.3)}}
        // They float until somebody snaps them up.
        else if((s.wet+=dt)>2+5*((s.vx*7%1+1)%1)){s.y=-9;rings.ring(s.x,s.z,.34,1.5);continue}
        grains.setMatrixAt(k++,m.compose(spot.set(s.x,s.y,s.z),q.setFromEuler(e.set(s.x*9,s.z*7,0)),size))
      }
      grains.count=k;grains.visible=k>0;if(k)grains.instanceMatrix.needsUpdate=true
      hungry=max(0,hungry-dt);k=0
      const come=smooth((9-hungry)/1.6)*smooth(hungry/2)
      for(const [i,f] of swarm.entries()){
        f.up+=((hungry>0?1:0)-f.up)*(1-exp(-dt*(1.2+.3*i)));f.a+=dt*f.v*(i%2?1:-1)
        if(f.up<.03||!come)continue
        const r=f.r*(2.4-1.4*come),x=at[0]+r*sin(f.a),z=at[1]+r*cos(f.a)*.8,bob=sin(f.a*5+i)
        // The chairman is bigger than the others.
        const big=i?.8+.08*(i%4):1.45
        backs.setMatrixAt(k++,m.compose(spot.set(x,water-.16+.17*f.up*come+.02*bob,z),q.setFromEuler(e.set(.05*bob,f.a+(i%2?PI:0)+PI/2+.25*sin(f.a*4),0,'YXZ')),size.setScalar(big)))
        if(w.dice()<dt*.5)rings.ring(x,z,.4*big,1.7)
      }
      size.setScalar(1);backs.count=k;backs.visible=k>0;if(k)backs.instanceMatrix.needsUpdate=true
      rings.update(dt)
    },
    prompt(){
      if(!host()||g.seat||wait>0||given()>=handfuls||w.off(...feed)>1.5)return
      return ['E','Feed the fish']
    },
    interact(){
      const k=given(),[u,v]=w.you;g.yaw=w.site.yaw+yawOf(at[0]-u,at[1]-v);wait=4.5
      toss(u-.2*sin(yawOf(at[0]-u,at[1]-v)),(deck.y||0)+1.15,v-.4);heard.set(day(),k+1)
      w.tell(feeding[min(k,feeding.length-1)],old,14,{now:true})
      if(k+1===handfuls){g.health=min(100,(g.health??100)+10);const book=g.ledger?.living;if(book)book.treats=(book.treats||0)+1;g.alert?.('The bag is empty and the lake is calm again')}
    },
    dispose(){rings.dispose();for(const x of [grains,backs]){x.removeFromParent();x.dispose()}}
  }
}

// ---- tea ---------------------------------------------------------------------
export const glass={price:20,heal:15,sprint:36}
export function createTea(w){
  const {g,root,site}=w,{tea}=corner,[u,v]=tea.rise,[su,sv]=tea.seat,cloth=thing('curtain',{shadow:!w.few})
  cloth.position.set(tea.stall[0]+.62,.06,tea.stall[1]-1.5);cloth.scale.set(1,2.05,3);cloth.visible=false;root.add(cloth)
  let cup=null,clink=4
  const seated=()=>!!g.seat?.corner,keeper=()=>w.folk('tea')
  function sit(){
    const p=site.world([su,sv]),back=site.world([u,v]),free=!!w.heard.get('gift'),paid=free||g.cash>=glass.price
    g.seat={living:true,bench:true,corner:true,x:p.x,y:w.ground(u,v),z:p.z,yaw:site.yaw+PI,height:benchHeight,start:g.time}
    g.pos.set(back.x,g.landmarks?.height?.(back.x,back.z)??0,back.z);g.yaw=g.seat.yaw;g.speed=0;g.clearKeys?.()
    // Along the shop fronts to the end of the road, where the trucks pass.
    g.camYaw=site.yaw-PI/2+.34
    if(paid){if(!free)g.cash-=glass.price;w.heard.delete('gift');cup={t:0};g.saveWallet?.()}
    w.voice?.stop?.();w.tell(paid?teaTalk.welcome[floor(w.dice()*2)%2]:teaTalk.poor,tea.stall,12,{now:true})
    g.alert?.(free?'Milk tea on the house':paid?'Milk tea  ·  '+taka(glass.price):'Sit as long as you like')
  }
  // Paid once, and it does its work once: when the glass is empty, or in one go
  // when somebody gets up earlier.
  function drink(quick){
    if(!cup||cup.done)return
    cup.done=true;treat(g,{price:0,heal:glass.heal,sprint:glass.sprint});g.eatAt=null
    if(quick)g.alert?.('You finish your tea in one go  ·  +'+glass.heal+' health')
  }
  function rise(){drink(true);g.seat=null;g.eatAt=null;cup=null;g.clearKeys?.();if(keeper())w.tell(teaTalk.leave,tea.stall,12,{now:true})}
  return {get seated(){return seated()},get cup(){return cup},
    update(dt){
      // In Ramadan the stall waits for sunset behind a cloth.
      cloth.visible=!!w.state.curtain
      if(keeper()&&(clink-=dt)<0){clink=3.5+5*w.dice();w.ring(w.dice()<.5?'clink':'spoon',tea.stall,{reach:10,level:.5,pitch:.95+.2*w.dice(),y:1})}
      if(!cup)return
      if(!seated()){drink(true);cup=null;return}
      if((cup.t+=dt)>18)drink()
    },
    prompt(){
      if(g.seat||!keeper()||w.off(u,v)>1.45)return
      return ['E',w.heard.get('gift')?'Sit down for tea · on the house':g.cash>=glass.price?'Sit down for tea · '+taka(glass.price):'Sit down on the bench']
    },
    interact:sit,
    input(code){
      if(!seated())return false
      if(['KeyE','KeyY','KeyW','KeyA','KeyS','KeyD','Space'].includes(code)){rise();return true}
      return false
    },
    camera(cam,tilt,actor){if(seated()&&cup&&actor?.visible)actor.userData.tea?.(cup.t%16,0)},
    get help(){return seated()?'Drag  Look round   ·   E  Stand up':undefined},
    dispose(){drink(true);cup=null;if(seated()){g.seat=null;g.eatAt=null}cloth.removeFromParent()}
  }
}

// ---- carrom --------------------------------------------------------------------
// The discs roll as on the campus lawn (courtyard-games.js), on a board of 74
// centimetres instead of 440 points.
const unit=corner.carrom.half*2/440,edge=357,force=735
export const shots=3
export function layBoard(dice){
  const discs=[{x:220,y:220,r:10,vx:0,vy:0,kind:'coinRed'}]
  const put=(x,y,kind)=>{if(discs.every(d=>hypot(d.x-x,d.y-y)>21.5)){discs.push({x,y,r:10,vx:0,vy:0,kind});return true}}
  // Half a game: most of the ring is gone, some lie near the pockets.
  for(let tries=0;discs.length<9&&tries<90;tries++){const a=dice()*TAU,r=24+95*dice();put(220+r*cos(a),220+r*sin(a),discs.length%2?'coinWhite':'coinBlack')}
  for(let tries=0;discs.length<12&&tries<60;tries++){const [sx,sy]=[[-1,-1],[1,-1],[1,1]][discs.length%3],k=26+42*dice();put(220+sx*(184-k*(.7+.6*dice())),220+sy*(184-k),discs.length%2?'coinWhite':'coinBlack')}
  return discs
}
export function createCarrom(w){
  const {g,root,crowd,site}=w,{at:[cu,cv],h,half,you}=corner.carrom,kinds=['coinBlack','coinWhite','coinRed','striker'],top=h-.009
  const meshes=Object.fromEntries(kinds.map(k=>{const m=new T.InstancedMesh(shape(k),plainPaint(),k==='coinRed'||k==='striker'?1:11);m.name=k;m.count=0;m.visible=false;m.receiveShadow=true;m.boundingSphere=new T.Sphere(new T.Vector3(cu,h,cv),1);root.add(m);return [k,m]}))
  const aim=thing('aim',{shadow:false});aim.visible=false;root.add(aim)
  const m=new T.Matrix4(),old={}
  let discs=layBoard(w.dice),striker={x:220,y:edge,r:13,vx:0,vy:0,kind:'striker'},rolling=0,moved=true,mine=null,wait=0,invited=0
  const folk=()=>[w.folk('striker'),w.folk('cover')],playing=()=>!!mine
  const lay=()=>{
    const n={coinBlack:0,coinWhite:0,coinRed:0,striker:0}
    for(const d of [...discs,striker])if(!d.gone)meshes[d.kind].setMatrixAt(n[d.kind]++,m.makeTranslation(cu+(d.x-220)*unit,top,cv+(d.y-220)*unit))
    for(const k of kinds){meshes[k].count=n[k];meshes[k].instanceMatrix.needsUpdate=true}
    moved=false
  }
  const fresh=()=>{discs=layBoard(w.dice);moved=true}
  function shoot(x,y,angle,power){
    Object.assign(striker,{x,y,vx:force*power*sin(angle),vy:-force*power*cos(angle),gone:false});rolling=5;moved=true
    w.ring('thud',[cu,cv],{reach:13,level:.4,pitch:2.1,y:h})
  }
  // A player of the corner aims at one coin, more or less.
  function theirs(side){
    const left=discs.filter(d=>!d.gone);if(left.length<4)fresh()
    const d=discs.filter(q=>!q.gone)[floor(w.dice()*discs.filter(q=>!q.gone).length)],k=(w.dice()-.5)*110,[x,y]=side?[220+k,440-edge]:[edge,220+k]
    shoot(x,y,atan2(d.x-x,-(d.y-y))+(w.dice()-.5)*.09,.62+.3*w.dice())
  }
  function roll(dt){
    const got=[]
    for(let i=0;i<5;i++)for(const d of rollDiscs([...discs,striker],dt/5))got.push(d)
    moved=true
    for(const d of got){w.ring('thud',[cu,cv],{reach:12,level:.5,pitch:1.25,y:h});if(mine)mine.got.push(d)}
    rolling-=dt
    if(rolling<=0||[...discs,striker].every(d=>d.gone||hypot(d.vx,d.vy)<3)){rolling=0;for(const d of discs)d.vx=d.vy=0;settle()}
  }
  function settle(){
    if(!mine){striker.gone=true;return}
    // What came of your shot.
    const foul=mine.got.includes(striker),coins=mine.got.filter(d=>d!==striker),red=coins.some(d=>d.kind==='coinRed'),spot=[cu,cv]
    if(foul){const back=coins.pop()||null;if(back){back.gone=false;back.x=220;back.y=220;for(let i=0;i<40&&discs.some(d=>d!==back&&!d.gone&&hypot(d.x-back.x,d.y-back.y)<21);i++){back.x=150+140*w.dice();back.y=150+140*w.dice()}}}
    mine.score+=coins.length;mine.left--;mine.got=[]
    w.tell(foul?says.foul:red?says.red:coins.length?says.good[mine.said++%2]:says.miss[mine.said++%2],spot,14,{now:true})
    if(red&&!foul&&!mine.red){mine.red=true;w.heard.set('gift',true)}
    striker.gone=true;mine.phase='wait';mine.t=0;moved=true
  }
  function finish(){
    const {score,red}=mine;mine=null;aim.visible=false;wait=5;striker.gone=true;moved=true
    g.alert?.(red?'The red is yours  ·  tea on the house':score===1?'One coin in '+shots+' shots':score?score+' coins in '+shots+' shots':'Not today')
    if(score){const book=g.ledger?.living;if(book)book.games=(book.games||0)+1;g.saveWallet?.()}
    if(discs.filter(d=>!d.gone).length<5)fresh()
  }
  const lens=new T.Vector3()
  return {get discs(){return discs},striker,get playing(){return mine},shoot,
    set(){fresh();rolling=0;striker.gone=true},
    update(dt){
      const [a,b]=folk(),on=!!(a||b),near=w.off(cu,cv)<18
      wait-=dt;invited-=dt
      for(const k of kinds)meshes[k].visible=near&&!!w.state.carrom&&meshes[k].count>0
      if(!near){if(mine)finish();return}
      if(rolling>0)roll(min(dt,.05))
      if(mine){
        mine.t+=dt
        if(g.type!=='foot'||g.seat||!w.state.carrom||w.off(...you)>2.4)finish()
        else if(mine.phase==='wait'){if(mine.t>1.5){if(mine.left<=0)finish();else Object.assign(mine,{phase:'aim',t:0})}}
        else if(mine.phase==='aim'){
          mine.angle=.66*sin(mine.t*1.35);Object.assign(striker,{x:mine.x,y:edge,vx:0,vy:0,gone:false});moved=true
          aim.visible=true;aim.position.set(cu+(mine.x-220)*unit,h+.004,cv+(edge-220)*unit);aim.rotation.y=-mine.angle
        }
      }else if(on&&!rolling)for(const [i,p] of [a,b].entries()){
        // Their finger goes at .87 of the clip.
        if(!p)continue
        const before=old[i]??0;old[i]=p.clip==='strike'?p.at:0
        if(p.clip==='strike'&&before<.87&&p.at>=.87&&p.at<.95){theirs(i);break}
        if(p.clip==='strike'&&p.at>.45&&p.at<.8&&striker.gone){Object.assign(striker,{x:i?220:edge,y:i?440-edge:220,vx:0,vy:0,gone:false});moved=true}
      }
      if(moved)lay()
      // Somebody who stops and looks is asked to join in.
      if(!mine&&b&&invited<=0&&w.off(...you)<2.2&&!w.voice?.busy&&!g.seat){invited=150;w.tell(says.invite,[b.x,b.z],14)}
    },
    prompt(){
      if(mine)return mine.phase==='aim'?['E','Strike · '+mine.left+(mine.left===1?' shot left':' shots left')]:undefined
      if(!w.state.carrom||!folk().some(Boolean)||wait>0||g.seat||w.off(...you)>1.15)return
      return ['E','Take a turn at carrom']
    },
    interact(){
      if(mine){this.input('KeyE');return}
      const p=site.world(you);g.pos.x=p.x;g.pos.z=p.z;g.yaw=g.camYaw=site.yaw;g.speed=0;g.clearKeys?.();rolling=0
      if(discs.filter(d=>!d.gone).length<8)fresh()
      mine={left:shots,score:0,red:false,said:0,x:220,angle:0,t:0,phase:'aim',got:[]};w.voice?.stop?.()
    },
    input(code){
      if(!mine)return false
      if(code==='KeyE'||code==='Space'||code==='Enter'){
        if(mine.phase==='aim'&&mine.t>.35){mine.phase='roll';aim.visible=false;shoot(mine.x,edge,mine.angle,1)}
        return true
      }
      const step={KeyA:-16,ArrowLeft:-16,KeyD:16,ArrowRight:16}[code]
      if(step){if(mine.phase==='aim')mine.x=max(118,min(322,mine.x+step));return true}
      if(['KeyS','KeyW','KeyY','KeyR','ArrowUp','ArrowDown'].includes(code)){finish();return true}
      return false
    },
    camera(cam,tilt,actor){
      if(!mine)return
      // Your own eyes, bent over the board.
      if(actor)actor.visible=false
      const tall=cam.aspect<1,p=site.world([cu,cv+(tall?1.02:.8)]),q=site.world([cu,cv+.02])
      cam.position.set(p.x,h+(tall?1.12:.8),p.z);cam.lookAt(lens.set(q.x,h,q.z));cam.updateMatrixWorld()
    },
    get holding(){return playing()},
    get help(){return mine?'A D  Move the striker   ·   E  Strike   ·   S  Step back':undefined},
    dispose(){mine=null;aim.removeFromParent();for(const k of kinds){meshes[k].removeFromParent();meshes[k].dispose()}}
  }
}

// ---- pitha -----------------------------------------------------------------------
export const cake={price:10,heal:14,sprint:24}
export function createPitha(w){
  const {g}=w,[u,v]=corner.pitha
  let wait=0,said=0
  return {
    update(dt){wait-=dt},
    prompt(){if(w.folk('pitha')&&wait<=0&&!g.seat&&w.off(u,v+1.05)<1.35)return ['E','Hot pitha · '+taka(cake.price)]},
    interact(){
      if(g.cash<cake.price){wait=3;w.tell(pithaTalk.poor,[u,v],12,{now:true});return}
      wait=7;treat(g,cake);w.tell(pithaTalk.ask[said++%2],[u,v],12,{now:true});g.alert?.('Chitoi pitha with mustard mash  ·  '+taka(cake.price))
    }
  }
}

// ---- the highway behind the last houses -------------------------------------------
// The city's own traffic drives there and is drawn as everywhere. What this adds
// is the ear: the hiss of many tyres, and single trucks that come and go, with
// their lamps after dark. It runs only while somebody is on Road 13.
const road={u:52,v:9,from:-74,to:92}
export function createHighway(w){
  const {root}=w,hiss=w.hum('fountain',[road.u-6,road.v],{reach:150,level:.62,pitch:.34,on:true,y:1}),truck=w.hum('generator',[road.u,road.from],{reach:122,level:.95,pitch:.46,on:false,y:1.4})
  const glow=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:halo(),blending:T.AdditiveBlending,transparent:true,depthWrite:false,fog:false}),4),m=new T.Matrix4(),turn=new T.Quaternion().setFromEuler(new T.Euler(0,-PI/2,0)),at=new T.Vector3(),size=new T.Vector3(),tint=new T.Color()
  glow.name='Trucks at night';glow.frustumCulled=false;glow.visible=false;root.add(glow)
  let v=0,dir=1,speed=0,wait=2,horn=0
  return {get passing(){return speed?v:null},
    update(dt){
      const {minute:k}=w.g.clock,late=k>=1380||k<300
      if(!speed){
        if((wait-=dt)>0)return
        dir=w.dice()<.5?1:-1;v=dir>0?road.from:road.to;speed=13+5*w.dice();horn=w.dice()<(late?.2:.4)?20+30*w.dice():Infinity
        if(truck)truck.on=true
      }
      v+=dir*speed*dt
      const p=w.world(road.u,v);if(truck){truck.x=p.x;truck.z=p.z}
      const gone=dir>0?v-road.from:road.to-v
      if(gone>horn){horn=Infinity;w.ring('beep',[road.u,v],{reach:130,level:.7,pitch:.24,y:2});}
      // After midnight the glasses on the counter answer.
      if(late&&abs(v-road.v)<speed*dt*.6)w.ring('clink',corner.tea.stall,{reach:9,level:.3,pitch:1.2,y:1})
      const dark=w.g.clock.dark||0;glow.visible=dark>.35
      if(glow.visible){
        for(let i=0;i<4;i++){const front=i<2,s=front?1.7:.8;glow.setMatrixAt(i,m.compose(at.set(road.u+(i%2?.9:-.9),1+.1*sin(v*2),v+dir*(front?3.4:-3.6)),turn,size.set(s,s,1)));glow.setColorAt(i,tint.setHex(front?0xffe9c0:0xff3a22).multiplyScalar(.9*dark))}
        glow.instanceMatrix.needsUpdate=true;if(glow.instanceColor)glow.instanceColor.needsUpdate=true
      }
      if(gone>road.to-road.from){speed=0;wait=(late?1.5:4)+(late?5:11)*w.dice();if(truck)truck.on=false;glow.visible=false}
    },
    dispose(){hiss?.end();truck?.end();glow.removeFromParent();glow.geometry.dispose();glow.material.dispose();glow.dispose()}
  }
}
