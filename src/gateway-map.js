// Floor plans use the walkable geometry already streamed by landmarks.
// Nothing here loads an extra copy of a building just to draw its map.
const pins={
  'terminal-3':[
    [0,89,'BUS'],[-7,28.5,'BUS'],[7,28.5,'AIR'],[0,11,'L1'],[-21,0,'BAG'],
    [21,-20,'AIR',1],[0,11,'G',1],[80,91,'BUS',1]],
  'airport':[[0,-10.5,'AIR'],[-54,19,'T1'],[54,19,'T2'],[-32,7,'L1'],[32,7,'L1'],
    [-54,1,'AIR',1],[54,1,'AIR',1],[-32,7,'G',1],[32,7,'G',1]],
  'airport-rail':[[0,-11.7,'1'],[-9,4.4,'৳'],[9,4.4,'i'],[27,0,'TEA'],[0,20,'BUS']],
  'kamalapur-rail':[[0,-25.8,'1'],[-13,12.8,'৳'],[13,12.8,'CXB'],[0,34,'BUS']],
  'airport-mosque':[[0,20,'BUS']]
}
const points=id=>pins[id]||(id.endsWith('-rail')?[[-6,2,'৳']]:null)
export function concourses(c,g,x,z,scale,r,mini){
  if(scale<.16||!g.landmarks)return
  for(const a of g.landmarks.sites){
    if(!a.gateway&&!a.id.endsWith('-rail'))continue
    if(Math.abs(x-a.x)>r+a.radius||Math.abs(z-a.z)>r+a.radius)continue
    c.save();c.translate(a.x,a.z);c.rotate(-a.yaw)
    c.fillStyle='#476061';c.strokeStyle='#8aa9a7';c.lineWidth=1.43/scale
    c.fillRect(-a.w/2,-a.d/2,a.w,a.d);c.strokeRect(-a.w/2,-a.d/2,a.w,a.d)
    const floor=g.landmarks.floorplan?.(a)
    const level=mini&&g.landmarks.current===a?g.pos.y:0
    for(const e of floor||[]){
      if(e.kind===1||e.y+e.h<level+.35||e.y>level+1.69)continue
      if(Math.max(e.w,e.d)*scale<1.4)continue
      c.save();c.translate(e.x,e.z);c.transform(e.c,-e.s,e.s,e.c,0,0)
      const w=Math.max(e.w,.8/scale),d=Math.max(e.d,.8/scale)
      c.fillStyle=e.kind===2?'#e6ad56':'#1e3639';c.fillRect(-w,-d,2*w,2*d)
      c.restore()
    }
    if(a.id.endsWith('-rail')){
      const line=a.id==='airport-rail'?-15.3:a.id==='kamalapur-rail'?-30:-3.77
      c.fillStyle='#a1afad'
      for(const s of [-1,1])c.fillRect(-a.w/2,line+s*.82,a.w,.62)
      c.fillStyle='#f2b957';c.fillRect(-a.w/2,line+2.48,a.w,.61)
    }
    c.restore()
  }
}
export function facilityIcons(c,g,project){
  const site=g.landmarks?.current
  if(!site||g.transit?.riding)return
  const up=g.pos.y>2.8
  const used=[]
  for(const [x,z,name,deck=0] of points(site.id)||[]){
    if(up!==!!deck)continue
    const [u,v]=project(site.world([x,z]))
    const d=Math.hypot(u-220,v-220)
    if(d<38||d>191||used.some(([a,b])=>Math.hypot(a-u,b-v)<41))continue
    used.push([u,v])
    c.save()
    c.font='800 25px "Barlow Condensed","Noto Sans Bengali",sans-serif'
    c.textAlign='center';c.textBaseline='middle'
    const w=Math.max(38,c.measureText(name).width+14)
    c.fillStyle='#09262b';c.fillRect(u-w/2-2,v-20,w+4,40)
    c.fillStyle=['G','L1','৳','1'].includes(name)?'#ffbc57':'#7fe6cd'
    c.fillRect(u-w/2,v-18,w,36);c.fillStyle='#0c262b';c.fillText(name,u,v+1)
    c.restore()
  }
}
