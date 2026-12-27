// The Military Museum beside the planetarium, from outside: a long wall of
// stone over glass, a dome with its foot in a green pond, and what stands out
// of doors. One walks in over a bridge while the museum is open. The galleries
// stay shut in the game, and the door says so.
import * as T from 'three'
import {ahead,rush,underway} from './build-ahead.js'
import {mortar,clock as rain} from './sangsad-mason.js'
import {grove as grow,nearest} from './sangsad-grounds.js'
import {createLamps} from './living-lamps.js'
import {escape} from './living-sheet.js'
import {drawn} from './landmark-bijoy.js'
import {reach} from './novotheatre.js'
import {trim} from './novotheatre-parts.js'
import {building,haze} from './military-museum-building.js'
import {ground,below,lid} from './military-museum-grounds.js'
import {plants} from './military-museum-plants.js'
import {things,leaf} from './military-museum-things.js'
import {close as closeUp,detailed} from './military-museum-armour.js'
import {createWater,plays} from './military-museum-water.js'
import {siteMap} from './military-museum-map.js'
import {sizes} from './military-museum-walls.js'
import {closed,museum as says,museumHours,museumAbout,museumSource,exhibits} from './novotheatre-lines.js'
import {lot,land,toWorld,toLot,face,front2,recess,entrance,bridge,board,kiosk,guardAt,ring,around,polar,relics,soldiers,mural,jet,lake,promenade,woods,museumDay,museumState,today} from './military-museum-plan.js'

const {PI,abs,atan2,cos,hypot,max,min,sign,sin}=Math,deg=PI/180
export const visitId='military-museum'
const outer='museum-far',close='museum-near',swallow=['KeyJ','KeyX','KeyZ','KeyH']
const swing=a=>atan2(sin(a),cos(a))
const doorAt=face(entrance.t,-recess),jetAt=face(jet.t,front2.out-.9)

export function createMilitaryMuseum(g,scene,cam){
  const site=g.landmarks?.byId?.get('military-museum')
  if(!site)return {}
  drawn.museum=true
  const lamps=createLamps(scene)
  let root=null,farBody=null,fine=null,grove=null,cover=null,gates=[],quality='',from=[1e9,0],slide=-1,lit='',here=false
  let state=museumState(g.clock||{ordinal:0,minute:720}),read=0,stamp=[0,0],note=-9,warned=false,late=0,greeted=false,told=false,looked=-1,kind='',found=null,sorted=0
  const at=()=>toLot(g.pos.x,g.pos.z)
  const beyond=([u,v])=>hypot(max(abs(u-land.u)-land.w/2,0),max(abs(v-land.v)-land.d/2,0))
  const bangla=()=>g.settings.subtitle==='বাংলা',pick=pair=>bangla()?pair[0]:pair[1]
  const tell=(pair,s=3.8)=>pair&&g.alert(pick(pair),s)
  const why=()=>closed(state,g.clock,museumDay)
  // Behind the gate on the bridge.
  const inside=([u,v]=at())=>abs(u-land.u)<land.w/2&&abs(v-land.v)<land.d/2&&v<bridge.gate-.1&&!(u<-70.8&&v>16)
  const under=([u,v]=at())=>{const [r,a]=polar(u,v),q=(a+2*PI)%(2*PI);return g.pos.y<1.6&&r>lake.r&&r<ring.to&&(q>ring.start||q<ring.end+promenade.past-2*PI)&&q<ring.end+promenade.past}

  // ----- building -----
  const mesh=(geometry,material=mortar(haze))=>{const m=new T.Mesh(geometry,material);m.receiveShadow=true;return m}
  function* steps(job){let s;while(!(s=job.next()).done)yield;const q=s.value.geometry();yield;return trim(q)}
  const home=()=>{
    if(root)return root
    root=new T.Group();root.name='Military Museum';root.position.set(lot.x,0,lot.z);root.rotation.y=lot.yaw;scene.add(root);root.updateMatrixWorld(true)
    return root
  }
  const place=o=>{home().add(o);o.updateMatrixWorld(true);return o}
  function* buildFar(){
    const group=new T.Group();group.name='Military Museum far'
    const house=mesh(yield* steps(building(false)));yield
    group.add(house,mesh(yield* steps(ground(false))));yield
    group.add(mesh(yield* steps(things(false,true))));yield
    farBody={group,house};place(group)
  }
  function* buildNear(){
    const low=g.settings.quality==='Performance',group=new T.Group(),parts=[]
    for(const job of [building(true),ground(!low),things(!low)]){const m=mesh(yield* steps(job));group.add(m);parts.push(m);yield}
    // The trench lies below the street. Its bed is drawn first, then a lid that
    // nobody sees keeps the ground of the city out of the opening.
    const bed=mesh(yield* steps(below()));bed.renderOrder=-10;group.add(bed)
    cover??=new T.MeshBasicMaterial({colorWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-6})
    const top=new T.Mesh(lid(),cover);top.renderOrder=-9;top.layers.set(1);group.add(top);yield
    const green=plants(g.settings.quality);group.add(green.group);yield
    const twin=mesh(yield* steps(building(false,false)));twin.visible=false;group.add(twin);yield
    const water=createWater(scene,cam,twin,g.settings.quality);group.add(water.group);yield
    // The three pieces of armour nearest to the player get links, wheels and
    // hatches laid over them.
    const armour=[]
    if(!low)for(const kind of detailed){
      const shape=yield* steps(closeUp(kind));yield
      for(const r of relics)if(r.kind===kind){const [u,v]=around(r.r,r.a),m=mesh(shape);m.position.set(u,ring.y,v);m.rotation.y=r.turn-r.a;m.visible=false;m.userData={u,v};group.add(m);armour.push(m)}
    }
    const frame=leaf();gates=[-1,1].map(s=>{const m=mesh(frame),x=(bridge.from+bridge.to)/2+s*3.3;m.userData={x,go:s*6.7};m.position.set(x,.04,bridge.gate);group.add(m);return m})
    const plate=new T.Mesh(new T.PlaneGeometry(2.44,1.56),new T.MeshStandardMaterial({map:siteMap().map,roughness:.6}));plate.receiveShadow=true
    plate.position.set(board.u+.056*sin(board.yaw),1.51,board.v+.056*cos(board.yaw));plate.rotation.y=board.yaw;group.add(plate)
    fine={group,parts,low,water,plate,green,armour};slide=-1;place(group);group.traverse(o=>o.updateMatrixWorld())
  }
  function dropNear(){
    if(!fine)return
    fine.water.dispose();fine.green.dispose();fine.group.removeFromParent();fine.group.traverse(o=>{if(o.isMesh)o.geometry.dispose()})
    fine.plate.material.dispose();fine=null;gates=[]
  }
  function clear(){if(!grove)return;grove.removeFromParent();for(const o of grove.children){o.geometry.dispose();o.dispose()}grove=null}
  function drop(){
    if(!root)return
    dropNear();clear();lamps.set('museum',null);lit=''
    if(farBody){farBody.group.traverse(o=>o.geometry?.dispose());farBody=null}
    root.removeFromParent();root=null;quality='';here=false
  }

  // ----- the gate and the lamps -----
  function leaves(dt,far,[u,v]){
    // Whoever is still inside gets out.
    const want=state.open||inside([u,v])&&hypot(u-(bridge.from+bridge.to)/2,v-bridge.gate)<8?1:0
    if(slide<0||far>80)slide=want;else if(slide!==want)slide+=sign(want-slide)*min(abs(want-slide),dt*.4)
    for(const m of gates){const k=slide*slide*(3-2*slide);if(m.userData.k!==k){m.userData.k=k;m.position.x=m.userData.x+m.userData.go*k;m.updateMatrixWorld()}}
  }
  function lampsAt(){
    const key=!fine||g.clock.dark<.4||g.clock.blackout?'':'on'
    if(key===lit)return
    lit=key
    const list=[],put=(u,v,y,s)=>{const [x,z]=toWorld(u,v);list.push([x,y,z,s])}
    if(key){
      for(const t of [-9,3,14.3,26,38]){const [u,v]=face(t,-3);put(u,v,3.5,t===14.3?.7:.45)}
      put(kiosk.u,kiosk.v+1.6,2.2,.5);put(board.u+1.4,board.v+.6,2.3,.4);put(28.1,59.4,2.4,.55)
      for(const a of [70,104,140,176,212,248]){const [u,v]=around(ring.from+.4,a*deg);put(u,v,3.7,.4)}
      for(const [,u,v] of soldiers.slice(1,4))put(u+1.2,v+1,.5,.32)
    }
    lamps.set('museum',list)
  }

  // ----- E -----
  const pieces=relics.map(r=>{const k=r.kind==='medium'||r.kind==='light'?'tank':r.kind,[u,v]=around(r.r,r.a);return {k,u,v,far:max(4.3,sizes[r.kind][1]/2+1)}})
  function near(){
    if(!fine||g.type!=='foot'||g.seat||g.heat>0||g.knockedOut||g.living?.sheet.active)return ''
    if(g.time-looked<.1&&g.time>=looked)return kind
    looked=g.time;kind='';found=null
    const [u,v]=at(),d=(p,q)=>hypot(u-p,v-q),y=g.pos.y
    if(!state.open&&abs(u-28.1)<7&&v>bridge.gate&&v<bridge.gate+2.4)return kind='gate'
    if(y<1&&d(doorAt[0],doorAt[1]+1)<3.1)return kind='door'
    if(y<1&&d(board.u+1.4*sin(board.yaw),board.v+1.4*cos(board.yaw))<1.6)return kind='board'
    if(y>2.3){let best=1e9;for(const p of pieces){const l=d(p.u,p.v);if(l<p.far&&l<best){best=l;found=p.k}}return found?kind='piece':''}
    if(soldiers.some(([,p,q])=>d(p,q)<2.3))found='soldiers'
    else if(d(mural.u,mural.v)<4.2)found='mural'
    else if(under([u,v])){const [r]=polar(u,v);if(r<lake.r+2.7)found='ships'}
    else if(d(...jetAt)<24&&d(...jetAt)>6&&abs(swing(g.yaw-lot.yaw-atan2(-(jetAt[0]-u),-(jetAt[1]-v))))<.5&&u<9)found='jet'
    return found?kind='piece':''
  }
  const words=([bn,en])=>'<p'+(bangla()?' lang="bn">'+escape(bn):'>'+escape(en))+'</p><p class="second"'+(bangla()?'>'+escape(en):' lang="bn">'+escape(bn))+'</p>'
  function page(){
    return {kind:'civic',caption:'Bangladesh Military Museum',title:'সাইট ম্যাপ',area:pick(['বাংলাদেশ সামরিক জাদুঘর','Bangladesh Military Museum']),note:pick(museumHours),back:'Close',cash:false,
      extra:'<img src="'+siteMap().paper.toDataURL('image/png')+'" alt="Site map of the museum" style="display:block;width:100%;height:auto;border-radius:.4em;margin:0 0 1em"><div class="civic-read">'+museumAbout.map(words).join('')+'<cite>'+escape('সূত্র · Source: '+museumSource)+'</cite></div>',
      rows:[],foot:says.door[0]+' · '+says.door[1],act(){}}
  }
  function out(){
    const [x,z]=toWorld(28.1,bridge.gate+5.4);g.pos.set(x,0,z);g.yaw=g.camYaw=lot.yaw+PI;g.speed=0;g.clearKeys?.()
    if(typeof matchMedia==='undefined'||!matchMedia('(prefers-reduced-motion: reduce)').matches)g.canvas?.animate?.([{opacity:0},{opacity:1}],{duration:420})
  }
  // Closing time: a word before, a word at the end, then the guard's hand.
  function closing(dt,p){
    if(!inside(p)){warned=false;late=0;return}
    if(state.state==='soon'&&warned!==g.clock.ordinal){warned=g.clock.ordinal;tell(says.soon,4.4)}
    if(state.open){late=0;return}
    if(!late){tell(says.shut,5);late=.01}
    late+=dt
    if(late>70&&g.type==='foot'&&!g.living.sheet.active&&!g.photo?.active){late=0;out()}
  }
  return {
    site,out,
    get state(){return state},get here(){return here},get parts(){return {root,far:farBody,fine,grove,gates}},get slide(){return slide},get ready(){return !!fine},
    today:()=>g.clock?today(g.clock):'',
    update(dt){
      if(!g.clock)return
      const {far:edge,near:rim}=reach(g.settings.quality),p=at(),far=beyond(p)
      if(g.landmarks?.remote||far>edge+45){if(root)drop();return}
      if(far>edge&&!root)return
      home()
      if(!farBody){ahead(outer,buildFar,far<140);if(!underway())rush(outer);if(!farBody)return}
      if(quality!==g.settings.quality){quality=g.settings.quality;clear();grove=grow(quality,{trees:woods.trees.map(t=>[...t]),palms:woods.palms.map(t=>[...t])});place(grove);from[0]=1e9;dropNear()}
      if((read-=dt)<=0||abs(g.clock.minute-stamp[1])>3||stamp[0]!==g.clock.ordinal){read=.3;stamp=[g.clock.ordinal,g.clock.minute];state=museumState(g.clock)}
      if(hypot(p[0]-from[0],p[1]-from[1])>5){from=p;nearest(grove,...p)}
      if(!fine&&far<rim){ahead(close,buildNear,far<30);if(!underway())rush(close)}
      else if(fine&&far>rim+30)dropNear()
      rain.value=g.time%600
      farBody.group.visible=!fine;root.visible=!g.novotheatre?.sealed
      // The crowd that both houses share comes over while the player is here.
      here=!!fine&&far<60&&p[0]>(here?-62:-46)
      if(fine){
        leaves(dt,far,p)
        if((sorted-=dt)<=0){sorted=.2;fine.armour.map(m=>[hypot(p[0]-m.userData.u,p[1]-m.userData.v),m]).sort((a,b)=>a[0]-b[0]).forEach(([d,m],i)=>{m.visible=i<3&&d<21})}
        const shadows=quality!=='Performance'&&far<60;fine.parts[0].castShadow=fine.parts[2].castShadow=shadows
        const [u,v]=p,away=hypot(max(0,38-u,u-80),max(0,-8-v,v-50));fine.water.update(dt,g,{away,on:plays(g.clock,state.open),height:(g.canvas?.height||720)*1.05})
      }
      for(const o of grove.children)o.castShadow=quality!=='Performance'&&far<40
      lampsAt();closing(dt,p)
      if(!greeted&&state.open&&g.type==='foot'&&abs(p[0]-28.1)<4&&abs(p[1]-bridge.gate)<2.4&&!g.heat){greeted=true;if(g.ledger?.living){g.ledger.living.visits[visitId]=g.clock.ordinal;g.saveWallet?.()}const [x,z]=toWorld(...guardAt);g.novotheatre?.say?.(says.hello,{x,z,reach:14})}
      // The door says it once by itself.
      if(!told&&fine&&g.type==='foot'&&g.pos.y<1&&hypot(p[0]-doorAt[0],p[1]-doorAt[1]-1)<2.4){told=true;tell(says.door,4.4)}
      if(far>60){greeted=told=false}
    },
    prompt(){
      const k=near()
      if(!k)return null
      if(k==='piece')return ['E',exhibits[found][0]+'  ·  '+exhibits[found][1]]
      return ['E',{gate:'Closed gate',door:'গ্যালারি  ·  Galleries',board:'সাইট ম্যাপ  ·  Site map'}[k]]
    },
    interact(){
      const k=near()
      if(!k)return
      if(k==='gate')return tell(why(),4.4)
      if(k==='door')return tell(says.door,4.4)
      if(k==='board')return g.living.sheet.open(page)
      tell([exhibits[found][2],exhibits[found][3]],4.4)
    },
    input:code=>!!fine&&g.type==='foot'&&swallow.includes(code)&&inside(),
    blocked(x,z){
      if(!fine||slide>.6)return false
      const [u,v]=toLot(x,z)
      if(abs(u-(bridge.from+bridge.to)/2)>7||abs(v-bridge.gate)>.36)return false
      const [,v0]=at()
      if(abs(v0-bridge.gate)<.36&&abs(v-bridge.gate)>abs(v0-bridge.gate))return false
      // The camera asks too. Only a step of the player is worth an answer.
      if(v0>v&&g.time-note>7&&abs(x-g.pos.x)+abs(z-g.pos.z)<.8){note=g.time;tell(why(),4)}
      return true
    },
    // The guard stands where a resident of the city would wait otherwise.
    clears:p=>!!p.host&&p.x===site.host.x&&p.z===site.host.z&&!!g.novotheatre?.people?.get?.('mguard'),
    // The ring of grass is a low ceiling for whoever walks by the water.
    camera(c){
      if(!fine||g.photo?.active||g.type!=='foot'||!under())return
      const [u,v]=toLot(c.position.x,c.position.z),[r]=polar(u,v),top=r>ring.from-.6&&r<ring.to+.4?ring.y-ring.slab-.24:99
      if(c.position.y>top){c.position.y=top;c.updateMatrixWorld()}
    },
    get help(){return fine&&g.type==='foot'&&inside()?'<kbd>W A S D</kbd> Walk <kbd>E</kbd> Look <kbd>C</kbd> View <kbd>M</kbd> Map':null},
    get calm(){return !!fine&&inside()},get holding(){return false},
    reset(){drop();warned=false;late=0;greeted=told=false;note=-9}
  }
}
