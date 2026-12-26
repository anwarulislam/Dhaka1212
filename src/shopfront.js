import * as T from 'three'
import {tradingHours} from './dhaka-calendar.js'
import {assetUrl} from './assets.js'
import {Batch} from './streetlife-geometry.js'
import {districtStyle} from './district.js'

const box = new T.BoxGeometry()
const pane = new T.PlaneGeometry()
const enamel={
  tea:['#135342','#15394a','#6a2926'],tech:['#293246','#102654','#073942'],
  garage:['#643521','#222c38','#453f30'],pharmacy:['#0b4940','#12374a','#10472b'],
  books:['#601f25','#182e40','#48311d'],tailor:['#5e2140','#34255b','#153946'],
  bakery:['#711c22','#5e3334','#492819'],gym:['#252730','#0d3442','#412632'],
  hotel:['#513228','#183047','#2e2540']
}
const painted=new T.MeshStandardMaterial({vertexColors:true,roughness:.68})
const ivory=0xffefca,brass=0xe0ad59
// One batch per trade, within the 4.9 m host bay. Keep the window displays
// clear of the sliding leaves and behind the rolling shutter at z=1.296.
function mouldings({kind,district,color},paint,variant){
  const b=new Batch()
  const pharmacy=kind==='pharmacy',hotel=kind==='hotel',books=kind==='books'
  const awning=kind==='tea'||kind==='bakery'||kind==='tailor'
  const trim=hotel||books?brass:pharmacy?ivory:color
  const zinc=variant===1?0xc0c8cc:0x7b6655
  const band=.136+.019*((district+kind.length)%5)
  for(const s of [-1,1]){
    const x=s*2.24
    b.box(x,1.42,1.14,.19,2.75,.24,pharmacy?ivory:paint)
    b.box(x,1.42,1.265,.033,2.63,.02,pharmacy?paint:trim)
    for(const y of [.19,2.65])b.box(x,y,1.17,.25,band,.27,trim)
    if(awning){
      b.tube([x,2.17,1.23],[x,2.59,1.88],.024,zinc,6)
    }else if(books){
      const dyes=[0xbd4934,0x2c795c,0xf3b73a,0x40669b,0xf0d696,0xa35052]
      for(let row=0;row<2;row++){
        const y=.12+row*.33
        b.box(s*1.56,y,1.236,1.03,.055,.094,0x824527)
        for(let i=0;i<12;i++){
          const n=district+i*7+row*11+s+1,h=.18+(n%5)*.026
          b.box(s*(1.12+i*.08),y+.027+h/2,1.23,.071,h,.073,dyes[n%dyes.length])
          b.box(s*(1.12+i*.08),y+h-.021,1.267,.058,.013,.007,ivory)
        }
      }
    }else if(pharmacy){
      b.box(s*1.54,.45,1.215,1.01,.59,.05,ivory)
      b.box(s*1.54,.45,1.255,.44,.15,.038,0x00945a)
      b.box(s*1.54,.45,1.255,.15,.44,.044,0x00945a)
    }else if(hotel){
      b.box(x,2.04,1.32,.165,.34,.18,ivory)
      for(const y of [1.86,2.22])b.box(x,y,1.33,.206,.055,.21,brass)
      for(const dx of [-.061,.061])b.box(x+dx,2.04,1.42,.018,.34,.024,brass)
    }else{
      for(let i=0;i<4+variant;i++){
        const y=.6+i*.29
        b.tube([x-.09,y,1.29],[x+.09,y+.135,1.29],.033,kind==='garage'?0xffb328:color,5)
      }
    }
  }
  if(awning){
    const count=11+variant*2,step=4.7/count,z=1.96+variant*.07
    for(let i=0;i<count;i++){
      const l=-2.35+i*step,r=l+step,col=i%2?ivory:paint
      b.quad([l,2.61,z],[r,2.61,z],[r,2.92,1.64],[l,2.92,1.64],col)
      b.quad([l,2.92,1.64],[r,2.92,1.64],[r,2.61,z],[l,2.61,z],col)
      const hem=kind==='tailor'?.11:.156
      b.box(l+step/2,2.61-hem/2,z,step,hem,.024,col)
      if(kind!=='tailor')b.oval(l+step/2,2.61-hem,z,step/2,.068,.012,col,6)
    }
  }else{
    const depth=hotel?.47:.22
    b.box(0,2.83,1.62,4.73,.147,depth,pharmacy?ivory:paint)
    b.box(0,2.78,1.63+depth/2,4.73,.038,.04,trim)
    if(hotel||books)for(let i=-6;i<=6;i++)b.box(i*.35,2.855,1.626+depth/2,.059,.059,.02,brass)
  }
  b.box(0,3.86,1.025,4.76,.079+.025*variant,.23,trim)
  return b.geometry()
}

function emblem(c,kind,x,y){
  c.save();c.translate(x,y)
  if(kind==='books'){
    for(const s of [-1,1]){
      c.save();c.transform(1,-.2*s,0,1,0,0)
      c.strokeRect(4*s,-24,32*s,56)
      for(let i=0;i<3;i++)c.fillRect(10*s,-12+i*11,19*s,3)
      c.restore()
    }
  }else if(kind==='tea'){
    c.beginPath();c.arc(0,0,29,0,Math.PI);c.fill()
    c.beginPath();c.arc(29,8,8,0,2*Math.PI);c.stroke()
    c.fillRect(-32,33,64,4)
    for(const j of [-13,0,13]){
      c.beginPath();c.moveTo(j,-6);c.bezierCurveTo(j+14,-16,j-14,-23,j,-34);c.stroke()
    }
  }else if(kind==='pharmacy'){
    c.fillRect(-11,-34,22,68);c.fillRect(-34,-11,68,22)
  }else{
    c.rotate(Math.PI/4);c.strokeRect(-23,-23,46,46)
    if(kind==='hotel')c.strokeRect(-14,-14,28,28)
    else c.fillRect(-9,-9,18,18)
  }
  c.restore()
}

function poster(group,w,h,x,y,z,angle,paint){
  const source=document.createElement('canvas')
  source.width=angle?384:1024;source.height=Math.round(source.width*h/w)
  const c=source.getContext('2d')
  c.scale(source.width/1024,source.width/1024);paint(c,1024,1024*h/w)
  const map=new T.CanvasTexture(source)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const mat=new T.MeshBasicMaterial({map,toneMapped:false})
  const mesh=new T.Mesh(pane,mat)
  mesh.position.set(x,y,z);mesh.rotation.y=angle;mesh.scale.set(w,h,1)
  group.add(mesh)
  return {map,c,mesh}
}
export function storefront(scene,shop){
  const group=new T.Group()
  group.position.set(shop.wall.x,.13,shop.wall.z);group.rotation.y=shop.yaw
  const frame=new T.MeshStandardMaterial({color:0x243437,roughness:.62,metalness:.4})
  const stripe=new T.MeshBasicMaterial({color:shop.color,toneMapped:false})
  const metal=new T.MeshStandardMaterial({color:0xaaa69c,roughness:.47,metalness:.65})
  const glass=new T.MeshStandardMaterial({color:0x6b95a1,roughness:.17,metalness:.31,transparent:true,opacity:.23,depthWrite:false})
  const doors=[]
  const backdrop=new T.MeshBasicMaterial({color:0x1b2428,toneMapped:false})
  const put=(mat,x,y,z,w,h,d)=>{
    const a=new T.Mesh(box,mat)
    a.position.set(x,y,z);a.scale.set(w,h,d);group.add(a)
    return a
  }
  put(frame,0,1.93,.49,4.62,3.86,1.04)
  const inside=new T.Mesh(pane,backdrop)
  inside.position.set(0,1.43,1.03);inside.scale.set(4.27,2.8,1)
  group.add(inside)
  let started=false
  for(const side of [-1,1]){
    put(metal,side*.87,1.39,1.1,.057,2.78,.071)
    put(glass,side*1.49,1.42,1.084,1.22,2.72,.026)
    const leaf=new T.Group()
    group.add(leaf)
    const add=(...args)=>leaf.add(put(...args))
    add(glass,side*.42,1.42,1.15,.84,2.72,.036)
    add(frame,side*.014,1.43,1.16,.028,2.72,.066)
    add(metal,side*.117,1.19,1.217,.04,.59,.055)
    add(stripe,side*.408,.91,1.179,.811,.022,.01)
    doors.push({leaf,side})
  }
  let lastHours
  const status=[]
  const plate=poster(group,.89,.319,1.54,1.86,1.306,0,()=>{})
  function hours(site,clock,shut){
    // The street reuses one storefront per trade when the player changes area.
    // Even storefronts with the same opening times need a new sign.
    if(group.name!==site.name)letter(site)
    const times=tradingHours(site,clock)
    const headline=times?times.map(n=>String(n).padStart(2,'0')+':00').join(' – '):'24 HOURS'
    const label=times&&clock?.friday?'FRI BREAK 12:30 – 14:00':site.keeper
    if(lastHours===headline+label+shut)return
    lastHours=headline+label+shut
    for(const {c,map} of status){
      c.fillStyle=shut?'#622c24':site.color;c.fillRect(0,730,1024,645)
      c.fillStyle=shut?'#fff0cf':'#102021'
      c.font='700 302px "Barlow Condensed"'
      c.fillText(shut?'CLOSED':'OPEN',512,1075,952)
      map.needsUpdate=true
    }
    const {c,map}=plate
    c.fillStyle='#142e29';c.fillRect(0,0,1024,370)
    c.strokeStyle=shop.color;c.lineWidth=12;c.strokeRect(12,12,1000,346)
    c.textAlign='center';c.fillStyle='#fff7ce'
    c.font='bold 149px "Barlow Condensed", sans-serif';c.fillText(headline,512,170,940)
    c.font='bold 123px "Barlow Condensed", sans-serif';c.fillText(label,512,315,928)
    map.needsUpdate=true
  }
  function update(near,dt){
    if(!started){
      started=true
      new T.TextureLoader().load(assetUrl('texture/counter-'+shop.kind+'.jpg'),map=>{
        map.colorSpace=T.SRGBColorSpace
        map.anisotropy=4
        backdrop.color.set(0xf3f0eb);backdrop.map=map;backdrop.needsUpdate=true
      })
    }
    for(const {leaf,side} of doors)leaf.position.x=T.MathUtils.damp(leaf.position.x,near?side*.84:0,8,dt)
  }
  put(metal,0,.04,1.25,4.66,.08,.68)
  put(frame,0,2.86,1.04,4.72,.13,1.32)
  const sign=poster(group,4.56,.88,0,3.36,1.03,0,()=>{})
  let trim
  function letter(site){
    group.name=site.name
    const style=districtStyle(site.wall.x,site.wall.z)
    const variant=style==='old'?0:style==='gulshan'?1:style==='mirpur'?2:(site.district+site.kind.length)%3
    const paint=enamel[site.kind][variant]
    frame.color.set(paint)
    const geometry=mouldings(site,paint,variant)
    if(trim){
      trim.geometry.dispose()
      trim.geometry=geometry
    }else{
      trim=new T.Mesh(geometry,painted)
      trim.name='Shop trim'
      group.add(trim)
    }
    const {c,map}=sign,w=map.image.width,h=map.image.height
    c.fillStyle=paint;c.fillRect(0,0,w,h)
    c.strokeStyle=site.color;c.lineWidth=4;c.strokeRect(7,7,w-14,h-14)
    c.textAlign='center';c.fillStyle=site.color
    if(variant===0)c.strokeRect(15,15,w-30,h-30)
    for(const x of [69,w-69])emblem(c,site.kind,x,92)
    c.font='bold 80px "Noto Sans Bengali", sans-serif';c.fillText(site.bn,w/2,99,w-236)
    c.font='bold 59px "Barlow Condensed"';c.fillStyle='#fff2cf'
    c.fillText(site.name.toUpperCase(),w/2,162,w-236)
    map.needsUpdate=true
  }
  letter(shop)
  // The counter preview behind the glass has a baked-in sign at (576,230)
  // on a 1152×720 image. Cover just that panel with the same live texture.
  const inner=sign.mesh.clone()
  inner.position.set(0,1.936,1.039);inner.scale.set(1.51,.425,1)
  group.add(inner)
  put(frame,1.96,3.4,1.86,.13,1.43,1.09)
  for(const i of [-1,1])status.push(poster(group,1,1.34,1.96+.07*i,3.4,1.86,i*Math.PI/2,(c,w,h)=>{
    c.fillStyle=shop.color;c.fillRect(0,0,w,h)
    c.fillStyle='#102021';c.textAlign='center'
    c.font='400 415px Anton';c.fillText(({tea:'CHA',tech:'TECH',garage:'AUTO',pharmacy:'RX',books:'BOOKS',tailor:'STYLE',bakery:'SWEETS',gym:'GYM',hotel:'HOTEL'})[shop.kind],w/2,655,860)
  }))
  const mat=new T.MeshBasicMaterial({color:shop.color,transparent:true,side:T.DoubleSide,depthWrite:false})
  const ring=new T.Mesh(new T.RingGeometry(.68,.75,42),mat)
  ring.rotation.x=-Math.PI/2;ring.position.set(0,.065,2.1);group.add(ring)
  scene.add(group)
  return {group,mat,update,hours}
}
