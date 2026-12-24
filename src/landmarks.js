import {compileSite,updateLandmarkLight} from './landmark-kit.js'
import {banani} from './banani.js'
import {createCampusCrowd} from './landmark-crowd.js'
import {sites as residences} from './residences.js'
import {sites as du} from './landmark-du.js'
import {sites as old} from './landmark-old.js'
import {sites as universities,remoteSites} from './landmark-uni.js'
import {sites as districts} from './landmark-districts.js'

export function sitesFor(city,sources=[...du,...old,...universities,...districts,banani,...residences]){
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
      return (u-t*dx)**2+(v-t*dz)**2<(extra+2.3)**2
    }
    return site
  })
}
export function createLandmarks(g,scene){
  const city=g.city,sites=sitesFor(city)
  // A regional visit shares a single off-map scene slot. Only its selected
  // campus exists in the collision grid and scene graph for this visit.
  const all=sites.concat(sitesFor(city,remoteSites)),campuses=all.filter(s=>s.university)
  const byId=new Map(all.map(s=>[s.id,s]))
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
  city.reserved=(x,z,r=0)=>around(x,z)?.some(a=>a.contains(x,z,r)||a.path(x,z,r))
  let remote
  function visit(site){
    remote=site?.remote?site:null
    lastX=lastZ=undefined;current=null;list=[]
  }
  function find(x,z){
    if(remote)return remote.contains(x,z)?remote:undefined
    return around(x,z)?.find(a=>a.contains(x,z,.2))||around(x,z)?.find(a=>a.path(x,z))}
  function load(a){
    if(!active.has(a)){
      const chunk=compileSite(a)
      active.set(a,chunk);scene.add(chunk.node)
    }
    return active.get(a)
  }
  // undefined means outside all sites. null means a wall or unsafe drop.
  function height(x,z,previous=g.pos.y,r=.24){
    const a=find(x,z)
    if(!a)return remote?null:undefined
    return load(a).blocks.height(...a.local(x,z),previous,r)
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
  let current,lastX,lastZ
  function stream(p){
    if(Math.hypot(p.x-lastX,p.z-lastZ)<5)return
    lastX=p.x;lastZ=p.z
    const limit=g.settings.quality==='Performance'?133:218
    for(const a of all){
      const d=(remote?a!==remote:a.remote)?Infinity:Math.hypot(p.x-a.x,p.z-a.z)-a.radius
      if(d<limit){
        const chunk=load(a)
        chunk.node.visible=true
        for(const mesh of chunk.node.children)mesh.castShadow=d<60&&!mesh.userData.board
      }else if(active.has(a)){
        const chunk=active.get(a)
        if(d>limit+55){chunk.dispose();active.delete(a)}
        else chunk.node.visible=false
      }
    }
  }
  let list=[],last=-5
  function update(dt){
    updateLandmarkLight(g)
    const p=g.pos
    stream(p)
    const place=find(p.x,p.z)
    g.room=null
    if(place){
      const [x,z]=place.local(p.x,p.z)
      for(const r of active.get(place)?.rooms||[]){
        const dx=x-r.center[0],dz=z-r.center[2]
        if(Math.abs(p.y+1.3-r.center[1])<r.h&&Math.abs(dx*r.c-dz*r.s)<r.w&&Math.abs(dx*r.s+dz*r.c)<r.d){g.room=r;break}
      }
    }
    if(place!==current||g.time-last>.7||dt===0||last>g.time){
      current=place;last=g.time;list=[]
      for(const [a,chunk] of active){
        if(!chunk.node.visible)continue
        const agents=a.home?[]:[{...a.host,yaw:a.yaw,y:0,host:true},...[...chunk.people,...(a.iftarPeople||[])].map(v=>({...v,...a.world([v.x,v.z]),yaw:a.yaw+v.yaw}))]
        for(const person of agents){
          const d=Math.hypot(p.x-person.x,p.z-person.z)
          if(d<58)list.push({...person,a,d})
        }
      }
      list.sort((a,b)=>a.d-b.d)
      list.length=Math.min(list.length,g.settings.quality==='Performance'?7:20)
    }
    updateCrowd(dt,list)
  }
  return {sites,campuses,visit,clearance,get remote(){return remote},byId,update,stream,find,height,portrait:(dt,who,t)=>updateCrowd(dt,list,who,t),get current(){return current},get people(){return list}}
}
