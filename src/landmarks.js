import {ahead,complete,linked,rush,underway} from './build-ahead.js'
import {siteSteps,updateLandmarkLight} from './landmark-kit.js'
import {onRail} from './gateway-network.js'
import {createApproach} from './gateway-approach.js'
import {banani} from './banani.js'
import {createCampusCrowd} from './landmark-crowd.js'
import {sites as residences} from './residences.js'
import {sites as mosques} from './dhaka-mosques.js'
import {sites as education} from './dhaka-education.js'
import {sites as du} from './landmark-du.js'
import {sites as old} from './landmark-old.js'
import {sites as universities,remoteSites} from './landmark-uni.js'
import {sites as districts} from './landmark-districts.js'
import {neighborhoods,coast,createNeighborhoodLife} from './neighborhoods.js'
import {diningSites} from './dining-sites.js'
import {livingSites} from './living-sites.js'

export function sitesFor(city,sources=[...du,...old,...universities,...districts,banani,...residences,...neighborhoods,...diningSites,...mosques,...education,...livingSites]){
  return sources.map(source=>{
    const site={yaw:0,...source}
    const {x,z,yaw,w,d}=site,s=Math.sin(yaw),c=Math.cos(yaw)
    site.world=([u,v])=>({x:x+c*u+s*v,z:z-s*u+c*v})
    site.local=(a,b)=>[(a-x)*c-(b-z)*s,(a-x)*s+(b-z)*c]
    site.entry=site.world(site.spawn)
    site.host=site.world(site.meet||[site.spawn[0]-1.5,site.spawn[1]-1.7])
    site.target={...site.entry,name:site.name,landmark:site.id}
    site.radius=Math.hypot(w,d)*.5
    const road=site.remote?site.entry:city.nearest(site.entry.x,site.entry.z)
    site.road={x:road.x,z:road.z}
    const dx=road.x-site.entry.x,dz=road.z-site.entry.z,len=dx*dx+dz*dz
    site.contains=(a,b,extra=0)=>{
      if(Math.abs(x-a)>site.radius+extra||Math.abs(z-b)>site.radius+extra)return false
      return Math.abs((a-x)*c-(b-z)*s)<=w*.5+extra&&Math.abs((a-x)*s+(b-z)*c)<=d*.5+extra
    }
    site.path=(a,b,extra=0)=>{
      const u=a-site.entry.x,v=b-site.entry.z
      if(Math.abs(u)+Math.abs(v)>2*Math.sqrt(len)+8+extra)return false
      const t=Math.min(1,Math.max(0,(dx*u+dz*v)/(len||1)))
      return (u-t*dx)**2+(v-t*dz)**2<(extra+(site.access||2.3))**2
    }
    return site
  })
}
// Separate enter and leave thresholds prevent geometry churn when the camera
// hovers along a neighborhood boundary. 'shell' skips interiors and signage.
export function landmarkLevel(distance,quality,previous){
  const limit=quality==='Performance'?142:quality==='Ultra'?295:238
  const close=quality==='Performance'?66:quality==='Ultra'?114:82
  if(distance>limit+55)return 'unload'
  if(distance>limit)return 'hidden'
  return distance<close+(previous==='full'?28:0)?'full':'shell'
}
export function createLandmarks(g,scene){
  const city=g.city,sites=sitesFor(city)
  // A regional visit shares a single off-map scene slot. Only its selected
  // campus exists in the collision grid and scene graph for this visit.
  const all=sites.concat(sitesFor(city,[...remoteSites,coast])),campuses=all.filter(s=>s.university)
  const byId=new Map(all.map(s=>[s.id,s]))
  const life=createNeighborhoodLife(g,byId)
  const active=new Map(),updateCrowd=createCampusCrowd(g,scene)
  const cells=new Map()
  for(const a of sites){
    const r=Math.max(a.radius,Math.hypot(a.road.x-a.x,a.road.z-a.z))+80
    for(let i=Math.floor((a.x-r)/200);i<=Math.floor((a.x+r)/200);i++)
      for(let j=Math.floor((a.z-r)/200);j<=Math.floor((a.z+r)/200);j++){
        const k=i*10000+j
        if(!cells.has(k))cells.set(k,[])
        cells.get(k).push(a)
      }
  }
  const around=(a,b)=>cells.get(Math.floor(a/200)*10000+Math.floor(b/200))
  const approach=createApproach(scene,g)
  city.driveway=approach.driveway
  city.reserved=(x,z,r=0)=>g.flight?.reserved(x,z,r)||approach.nearDrive(x,z,r)||onRail(x,z,r)||around(x,z)?.some(a=>a.contains(x,z,r)||a.path(x,z,r))
  let remote
  function visit(site){
    life.reset()
    remote=site?.remote?site:null
    lastX=lastZ=undefined;current=null;list=[]
  }
  function find(x,z){
    if(remote)return remote.contains(x,z)?remote:undefined
    return around(x,z)?.find(a=>a.contains(x,z,.2))||around(x,z)?.find(a=>a.path(x,z))}
  // A jump or a request for the ground can supersede an unfinished build.
  // Only the detail level still wanted may replace the visible site.
  const wanted=new Map()
  function load(a,distant=false){
    wanted.set(a,distant)
    const existing=active.get(a)
    if(existing?.distant===distant)return existing
    // Half done already: only the rest is left.
    if(!rush(keyOf(a,distant)))complete(raise(a,distant))
    const chunk=active.get(a);chunk.node.visible=true
    return chunk
  }
  const keyOf=(a,distant)=>'site '+a.id+(distant?' far':'')
  // It replaces the other shape of the same site only when it is finished, and
  // is seen like that one. A new site waits for stream() to show it, as the
  // player may have gone somewhere else meanwhile.
  function* raise(a,distant){
    if(wanted.get(a)!==distant)return
    const chunk=yield* siteSteps(a,distant?'shell':true)
    if(wanted.get(a)!==distant)return chunk.dispose()
    if(!distant&&a.prepare){if(a.warm)yield* a.warm();yield;a.prepare(chunk,g.shadersReady)}
    if(!distant)yield* linked(g.shadersReady,chunk.node)
    if(wanted.get(a)!==distant)return chunk.dispose()
    const old=active.get(a)
    chunk.node.visible=!!old?.node.visible;old?.dispose()
    active.set(a,chunk);scene.add(chunk.node)
  }
  // undefined means outside all sites. null means a wall or unsafe drop.
  function height(x,z,previous=g.pos.y,r=.24){
    const a=find(x,z)
    if(!a?.contains(x,z,.2)){
      const road=approach.driveway(x,z,previous,r,true)
      if(road!==undefined)return road
    }
    if(!a){
      if(approach.blocked(x,z,previous,r))return null
      return remote?null:undefined
    }
    const [u,v]=a.local(x,z),level=life.floor(a,u,v,previous)
    if(level!==undefined)return level
    if(previous<.35&&a.gathering?.blocks.height(u,v,0,r)===null)return null
    a.asked=g.time
    return load(a).blocks.height(u,v,previous,r)
  }
  function clearance(site,x,z,y,r){
    const [px,pz]=site.local(x,z)
    for(const v of load(site).blocks.elements){
      if(v.kind||v.y+v.h<=y+.21||v.y>=y+1.74)continue
      const dx=px-v.x,dz=pz-v.z
      if(Math.abs(dx*v.c-dz*v.s)<v.w+r&&Math.abs(dx*v.s+dz*v.c)<v.d+r)return false
    }
    return true
  }
  let current,lastX,lastZ,quality,queue=[]
  function stream(p){
    approach.update(p)
    const delta=Math.hypot(p.x-lastX,p.z-lastZ)
    if(!(delta<5)||quality!==g.settings.quality){
      lastX=p.x;lastZ=p.z;quality=g.settings.quality
      queue=[];wanted.clear()
      // Regional visits occupy one dedicated slot. Avoid iterating the whole
      // national directory or allocating a mesh for an unselected destination.
      const nearby=new Set(active.keys())
      if(remote)nearby.add(remote)
      else for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)
        for(const site of around(p.x+i*200,p.z+j*200)||[])nearby.add(site)
      for(const a of nearby){
        const old=active.get(a)
        const d=(remote?a!==remote:a.remote)?Infinity:a.path(p.x,p.z)?0:Math.hypot(p.x-a.x,p.z-a.z)-a.radius
        const level=landmarkLevel(d,quality,old&&!old.distant?'full':'shell')
        if(level==='unload'){old?.dispose();active.delete(a)}
        // Out of sight it also lets go of a model that it fetched for a close look.
        else if(level==='hidden'){if(old){old.node.visible=false;old.focus?.(a.local(p.x,p.z),quality)}}
        else queue.push({a,d,distant:level==='shell'})
      }
      queue.sort((a,b)=>b.d-a.d)
    }
    const end=performance.now()+1.45
    for(let i=queue.length,side=0;i--&&side<3;){
      if(queue[i].d>58&&performance.now()>end)break
      // Whoever lives there still asks for the ground. As a shell it would be
      // compiled again at once, and again five metres further on. Looked up only
      // now, as somebody may have asked since the queue was made.
      const {a,d,distant}=queue[i],old=active.get(a),used=old&&!old.distant&&Math.abs(g.time-(a.asked??-9))<2
      const far=distant&&!used
      // What is not here yet and not close either is built on the side. Until
      // then the place looks as it did.
      if(d>58&&old?.distant!==far&&underway()){
        wanted.set(a,far)
        ahead(keyOf(a,far),()=>raise(a,far),d<150);side++;continue
      }
      queue.splice(i,1)
      const chunk=load(a,far)
      chunk.node.visible=true
      chunk.focus?.(a.local(p.x,p.z),g.settings.quality)
      for(const mesh of chunk.node.children)mesh.castShadow=d<60&&!mesh.userData.board
    }
  }
  let list=[],last=-5
  function update(dt){
    updateLandmarkLight(g)
    city.wallWetness=g.clock?.wet??+!!g.rain
    city.buildingQuality=g.settings.quality
    const p=g.pos
    stream(p)
    if(g.transit?.connection?.train){
      // The simulated road layer is flat. Keep traffic off the train path
      // where the mapped elevated highway passes above the railway.
      for(const w of g.traffic.walkers)if(w.visible&&onRail(w.position.x,w.position.z))w.visible=false
      for(const car of [...g.traffic.drivers,...g.traffic.parked]){
        if(car.rig.visible&&onRail(car.pos.x,car.pos.z,0))car.rig.visible=false
      }
    }
    const place=find(p.x,p.z)
    g.room=null
    if(place){
      life.update(place,load(place),dt)
      const [x,z]=place.local(p.x,p.z)
      for(const r of active.get(place)?.rooms||[]){
        const dx=x-r.center[0],dz=z-r.center[2]
        if(Math.abs(p.y+1.3-r.center[1])<r.h&&Math.abs(dx*r.c-dz*r.s)<r.w&&Math.abs(dx*r.s+dz*r.c)<r.d){g.room=r;break}
      }
    }
    if(place!==current||g.time-last>.7||dt===0||last>g.time){
      current=place;last=g.time;list=[]
      for(const [a,chunk] of active){
        if(!chunk.node.visible||chunk.distant)continue
        const agents=a.home?[]:[{...a.host,yaw:a.yaw,y:0,host:true,a},...[...chunk.people,...(a.iftarPeople||[]),...(a.gathering?.people||[])].map(v=>({...v,...a.world([v.x,v.z]),yaw:a.yaw+v.yaw,a}))]
        for(const person of agents){
          const d=Math.hypot(p.x-person.x,p.z-person.z)
          if(d<58&&!g.flashmob?.clears(person)&&!g.living?.clears(person))list.push({...person,d})
        }
      }
      list.sort((a,b)=>a.d-b.d)
      list.length=Math.min(list.length,g.settings.quality==='Performance'?7:20)
    }
    updateCrowd(dt,list)
  }
  return {sites,campuses,visit,clearance,floorplan:a=>active.get(a)?.blocks.elements,prompt:life.prompt,interact:life.interact,get remote(){return remote},byId,update,stream,find,height,portrait:(dt,who,t)=>updateCrowd(dt,list,who,t),get current(){return current},get people(){return list}}
}
