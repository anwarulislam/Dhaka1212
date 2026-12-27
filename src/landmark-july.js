// The former Ganabhaban, now the July Mass Uprising Memorial Museum. This
// file holds what can be walked on and bumped into, the street gate and its
// signs. The house is drawn by july-house.js and the garden by
// july-grounds.js. july-visit.js runs the visit.
import {gatePlot,housePlot,centre,plotted,mirpur,wallU,southWall,gate,gateU,gateYaw,lakeGate,setback,streetWalls,gardenWalls,
  rooms,roomById,doors,flights,landings,rails,screens,props,chairs,poles,poleSign,benches,gardenBenches,boards,fields,levels,
  memorial,stage,pond,cells,indoors,porch,fins,finSize} from './july-map.js'
import {planting,lampPosts} from './july-grounds.js'

const brick=0x7b4536,cream=0xcfc8b8,steel=0x23282a
// The two leaves of the street gate slide apart behind the pillars.
export const leafIds=['july-gate-l','july-gate-r']
export const booth={v:-49.6,w:3.2,out:2.6}
// People wait for their ticket between two low rails, south of the counter.
export const queue={v:[-46.6,-38.2],out:[2.3,3.9]}
const {PI,hypot,cos,sin,abs,min,max}=Math

// Wall runs of a room: straight pieces with their thickness, doors left out.
// The gap to the next room or to the outside of the house is the thickness.
export function wallRuns(r){
  const [a,b,p,q]=r.box,runs=[]
  for(const [side,fixed,from,to,sign] of [['w',a,b,q,-1],['e',p,b,q,1],['n',b,a,p,-1],['s',q,a,p,1]]){
    const upright=side==='w'||side==='e',gaps=doors.filter(d=>d.f===r.f&&d.along===(upright?'v':'u')&&
      abs((upright?d.u:d.v)-fixed)<.35+(d.deep>1?0:0)&&(upright?d.v:d.u)>from-.1&&(upright?d.v:d.u)<to+.1).map(d=>[(upright?d.v:d.u)-d.w/2,(upright?d.v:d.u)+d.w/2,d])
    const deep=at=>{
      for(let t=.05;t<2;t+=.05){
        const u=upright?fixed+sign*t:at,v=upright?at:fixed+sign*t
        if(rooms.some(o=>o!==r&&o.f===r.f&&u>o.box[0]&&u<o.box[2]&&v>o.box[1]&&v<o.box[3]))return t/2
        if(!indoors(u,v))return t
      }
      return .5
    }
    const marks=[from,...gaps.flatMap(g=>[g[0],g[1]]).sort((x,y)=>x-y),to]
    for(let i=0;i<marks.length;i+=2){
      let start=marks[i],thick=0
      const end=marks[i+1],n=max(1,Math.ceil((end-start)/.5))
      for(let k=0;k<=n;k++){
        const at=min(end-.01,marks[i]+(k+.5)*(end-marks[i])/n),t=k===n?-1:deep(at)
        if(k&&abs(t-thick)>.12){const x=k===n?end:marks[i]+k*(end-marks[i])/n;if(x-start>.02)runs.push({side,upright,fixed,sign,from:start,to:x,thick,doors:gaps.map(g=>g[2])});start=x}
        if(k===0||abs(t-thick)>.12)thick=t
      }
    }
  }
  return runs
}
function walls(b){
  for(const r of rooms){
    if(r.drum)continue
    for(const w of wallRuns(r)){
      const l=w.to-w.from,mid=(w.from+w.to)/2,at=w.fixed+w.sign*w.thick/2,y=levels[r.f]
      if(w.upright)b.block(at,y,mid,w.thick,4.3,l+.02);else b.block(mid,y,at,l+.02,4.3,w.thick)
    }
  }
  // Solid corner of the house without a room.
  b.block(-35.9,0,-7.4,10.6,9,7)
  // The round theatre: a passage from the court, then a ring of wall.
  const {u,v,r}=roomById.theatre.drum,n=30
  for(let i=0;i<n;i++){
    const a=(i+.5)/n*PI*2,x=u+(r+.3)*cos(a),z=v+(r+.3)*sin(a)
    if(cos(a)<-.9)continue
    b.block(x,.3,z,.6,4.2,2*PI*(r+.6)/n+.05,-a)
  }
  for(const s of [-1,1])b.block(-4.2,.3,v+s*(1.2+.9),4.2,4.2,1.8)
  b.block(3.9,.3,-3.95,20.2,4.2,.3);b.block(3.9,.3,20.45,20.2,4.2,.3)
}
function floors(b){
  const lay=(a,c,p,q,y)=>b.floor((a+p)/2,y,(c+q)/2,p-a,q-c)
  lay(-32.4,-19.6,43.3,-1.2,.3);lay(-42.6,-12.3,15.7,22.2,.3)
  for(const r of rooms)if(r.f){
    const [a,c,p,q]=r.box
    if(r.id==='landing'){lay(a,c,p+.2,-14.2,4.9);lay(-24.4,-14.2,p+.2,q,4.9);lay(a,-7.2,-24.4,q,4.9)}
    else if(r.id==='bridge'){lay(a-.2,c,p+.2,-1,4.9);lay(a-.2,14.2,p+.2,q,4.9)}
    else lay(a-.2,c-.2,p+.2,q+.2,4.9)
  }
  for(const f of flights){
    b.ramp(f.u,f.y,f.v,f.w,f.rise,f.run,f.turn?PI:0)
    // Nobody walks under the stairs.
    const n=6,s=f.turn?-1:1
    for(let i=0;i<n;i++){
      const v=f.v+s*f.run*(.5-(i+.5)/n),top=f.y+f.rise*(i/n)-.34
      if(top>.5)b.block(f.u,.3,v,f.w,min(top-.3,2.1),f.run/n+.02)
    }
  }
  for(const [a,c,p,q,y] of landings){lay(a,c,p,q,y);b.block((a+p)/2,.3,(c+q)/2,p-a,1.9,q-c)}
  for(const [a,c,p,q,y0,y1] of rails){
    const low=min(y0,y1),high=max(y0,y1)
    b.block((a+p)/2,low,(c+q)/2,max(.08,p-a),high-low+1.05,max(.08,abs(q-c)))
  }
}
function things(b){
  for(const s of screens)b.block(s.u,levels[s.f],s.v,s.w,s.h,s.d)
  for(const k of ['desk','phone','book','umbrella','bottle','notebook','before','now','files','more','model','caseA','caseB','caseC','trunks','planter']){const p=props[k];b.block(p.u,levels[p.f],p.v,p.w,max(.55,p.h),p.d)}
  b.block(props.globe.u,.3,props.globe.v,2.1,1.6,2.1)
  for(const s of benches)b.block(s.u,levels[s.f],s.v,1.9,.5,.5,s.yaw)
  for(const t of fields)b.block(t.u,levels[t.f],t.v,t.w,.6,t.d)
  for(const [u,v] of chairs)b.block(u,levels[1],v,.4,.9,.4)
  // The covered entrance: two side walls and the piers in front.
  const [a,c,p,q]=porch.box
  b.floor((a+p)/2,.3,(c+q)/2-.4,p-a+.8,q-c+.8)
  for(const x of [a+.2,p-.2])b.block(x,0,(c+q)/2,.4,4.4,q-c)
  for(const x of [a+porch.pier/2,p-porch.pier/2])b.block(x,0,c+.2,porch.pier,4.4,.4)
  const out={n:[0,-1],s:[0,1],e:[1,0],w:[-1,0]}
  for(const [x,z,side,h] of fins){const [i,j]=out[side],{w,d}=finSize;b.block(x+i*d/2,0,z+j*d/2,i?d:w,h,i?w:d)}
}
function grounds(b){
  // The street wall turns in towards the gate.
  const run=(a,c,t=.4,h=3.4)=>b.block((a[0]+c[0])/2,0,(a[1]+c[1])/2,hypot(c[0]-a[0],c[1]-a[1]),h,t,Math.atan2(-(c[1]-a[1]),c[0]-a[0]))
  for(const [a,c] of [...streetWalls(),...gardenWalls()])run(a,c)
  // The gate on Lake Road stays shut.
  const slope=-Math.atan(.0896)
  b.with(lakeGate.u,0,southWall(lakeGate.u),slope,b=>{
    b.block(0,0,0,lakeGate.w,2.8,.3);for(const s of [-1,1])b.block(s*(lakeGate.w/2+.4),0,0,.84,3.7,.84)
  })
  const {u,v,r}=memorial
  for(let i=0;i<26;i++){const a=(i+.5)/26*PI*2;b.block(u+(r-.75)*cos(a),0,v+(r-.75)*sin(a),1.7,.95,2*PI*r/26+.04,-a)}
  // Four small rooms with an open front towards the path.
  b.with(cells.u,0,cells.v,cells.yaw,b=>{
    for(let i=0;i<=4;i++)b.block((i-2)*2.9,0,0,.3,2.7,3)
    b.block(0,0,-1.5,11.9,2.7,.3)
    for(let i=0;i<4;i++)for(const s of [-1,1])b.block((i-1.5)*2.9+s*1.05,0,1.45,.8,2.7,.24)
  })
  for(const p of boards)if(!p.room)b.block(p.u,0,p.v,2.1,2.9,.16,p.yaw)
  for(const [u,v] of poles)b.block(u,0,v,.16,2.6,.16)
  b.block(poleSign.u,0,poleSign.v,1.7,1.4,.16,poleSign.yaw)
  for(const [x,z,yaw] of gardenBenches)b.block(x,0,z,1.9,.5,.5,yaw)
  for(const [x,z,h] of planting().trees)b.block(x,0,z,h*.06,3,h*.06)
  for(const [x,z] of lampPosts())b.block(x,0,z,.2,3,.2)
}
// The disc of the stage is a step up, the pond is water.
const layout=P=>blocks=>{
  const plain=blocks.height
  blocks.height=(a,b,previous,r)=>{
    const [u,v]=P.from(a,b)
    if(((u-pond.u)/pond.a)**2+((v-pond.v)/pond.b)**2<1)return null
    const h=plain(a,b,previous,r)
    return h!==null&&h<.2&&hypot(u-stage.u,v-stage.v)<stage.r?.3:h
  }
}
function plan(b){walls(b);floors(b);things(b);grounds(b)}
const A=plotted(gatePlot),B=plotted(housePlot),lay=P=>{const [x,z]=P.to(0,0);return [x,0,z]}

function street(b){
  b.with(...lay(A),A.turn,b=>{
    plan(b)
    // The gate: two dark steel leaves with a band of diamonds.
    b.with(gateU+setback,0,gate.v,gateYaw,b=>{
      const w=gate.w/2
      for(const s of [-1,1])b.solid(s*(w+.28),0,0,.56,3.7,.56,brick,'brick')
      for(const [i,s] of [-1,1].entries())b.moving(leafIds[i],b=>{
        b.with(s*w/2,0,-.38,0,b=>{
          for(const y of [.12,1.15,1.95,3])b.box(0,y,0,w-.06,.09,.07,steel,'metal')
          for(const x of [-w/2+.07,w/2-.07])b.box(x,.12,0,.1,2.97,.09,steel,'metal')
          for(let x=-w/2+.28;x<w/2-.2;x+=.21){b.box(x,.2,0,.035,.96,.035,steel,'metal');b.box(x,2,0,.035,1.02,.035,steel,'metal')}
          for(let x=-w/2+.42;x<w/2-.2;x+=.55)for(const k of [-1,1]){b.beam(x-.27,1.6,0,x,1.6+k*.36,0,.022,steel);b.beam(x+.27,1.6,0,x,1.6+k*.36,0,.022,steel)}
        })
      })
    })
    // The name to the left of the gate, on a plate in front of the brick piers.
    const side=gate.v-gate.w/2-11.2
    b.with(wallU(side)-.37,0,side,gateYaw,b=>{
      b.box(0,1.56,-.045,10.7,1.5,.07,0x5e3529,'plain')
      b.sign(0,2.24,0,10.4,.74,'জুলাই গণ-অভ্যুত্থান স্মৃতি জাদুঘর',0x6f4032,0xf3eee0)
      b.sign(0,1.66,0,10.4,.44,'JULY MASS UPRISING MEMORIAL MUSEUM',0x6f4032,0xe9e2d0)
    })
    // The ticket counter stands on the pavement, under a canopy.
    b.with(mirpur(booth.v)+booth.out+1.3,0,booth.v,gateYaw,b=>{
      const w=booth.w
      b.solid(0,0,-.35,w,1.05,.5,0x5f6f68,'plain');b.box(0,1.05,-.35,w+.1,.05,.62,0xd8d2c2,'wood')
      for(const x of [-w/2,w/2])for(const z of [-1.5,.5])b.solid(x,0,z,.08,2.7,.08,0xe4e2da,'metal')
      b.box(0,2.7,-.5,w+.9,.1,2.7,0xf0ede4,'plain');b.solid(0,0,-1.5,w,2.4,.08,0xe4e0d4,'plain')
      b.sign(0,2.16,.56,w,.44,'টিকিট · TICKETS',0x22302f,0xf3ead2)
      b.sign(0,1.24,-1.44,2.6,.84,'বড়দের ৳৫০\nশনি–বুধ ১১টা–৬টা · শুক্র ৩টা–সাড়ে ৬টা',0xe4e0d4,0x2a3533)
    })
    // Low rails keep the queue in line.
    const [q0,q1]=queue.v,l=q1-q0
    for(const d of queue.out)b.with(mirpur((q0+q1)/2)+d,0,(q0+q1)/2,gateYaw,b=>{
      for(const x of [-l/2,-l/4,0,l/4,l/2])b.box(x,0,0,.06,.98,.06,0xb9bdb6,'metal')
      b.box(0,.94,0,l,.05,.05,0xb9bdb6,'metal');b.box(0,.5,0,l,.035,.035,0xb9bdb6,'metal');b.block(0,0,0,l,1,.1)
    })
  })
}
function south(b){
  b.with(...lay(B),B.turn,b=>{
    plan(b)
    // Indoors there is no rain and no mist, and the street sounds far away.
    b.room(5.45,-.2,-10.4,72.9,9.9,15.6);b.room(-13.45,-.2,8.4,55.5,9.9,24.8)
    const {u,w}=lakeGate,slope=-Math.atan(.0896)
    b.with(u,0,southWall(u),slope,b=>{
      for(const s of [-1,1]){b.box(s*(w/2+.4),0,0,.8,3.7,.8,brick,'brick');b.box(s*(w/2+.4),3.7,0,.96,.14,.96,cream,'stone')}
      b.box(0,.1,0,w,2.7,.08,steel,'metal');for(const y of [.4,1.4,2.4])b.box(0,y,.07,w,.08,.05,0x3b4244,'metal')
      b.box(-w/2-4.4,1.08,.325,5.8,1.2,.07,0x5e3529,'plain')
      b.sign(-w/2-4.4,1.7,.37,5.6,.5,'সাবেক গণভবন · FORMER GANABHABAN',0x6f4032,0xf3eee0)
      b.sign(-w/2-4.4,1.16,.37,5.6,.4,'প্রবেশ মিরপুর রোডে · ENTRANCE ON MIRPUR ROAD',0x6f4032,0xe9e2d0)
    })
  })
}
const entry=[mirpur(-53.4)+1.7,-53.4],lakeEntry=[lakeGate.u,southWall(lakeGate.u)+3]
const look=(from,to,P)=>Math.atan2(from[0]-to[0],from[1]-to[1])-(P.yaw-.178)
export const sites=[
  {id:'july-museum',name:'July Memorial Museum',bn:'জুলাই গণ-অভ্যুত্থান স্মৃতি জাদুঘর',...centre(gatePlot),yaw:gatePlot.yaw,w:gatePlot.w,d:gatePlot.d,
    spawn:A.to(...entry),meet:A.to(mirpur(-67)+3,-67),arrivalYaw:look(entry,[gateU,-58],gatePlot),build:street,layout:layout(A)},
  {id:'ganabhaban',name:'Former Ganabhaban',bn:'সাবেক গণভবন',...centre(housePlot),yaw:housePlot.yaw,w:housePlot.w,d:housePlot.d,
    spawn:B.to(...lakeEntry),meet:B.to(lakeGate.u+3,southWall(lakeGate.u+3)+2),arrivalYaw:look(lakeEntry,[lakeGate.u,0],housePlot),build:south,layout:layout(B)}]
