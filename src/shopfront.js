import * as T from 'three'
import {tradingHours} from './dhaka-calendar.js'
import {assetUrl} from './assets.js'

const box = new T.BoxGeometry()
const pane = new T.PlaneGeometry()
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
  return {map,c}
}
export function storefront(scene,shop){
  const group=new T.Group()
  group.position.set(shop.wall.x,.13,shop.wall.z);group.rotation.y=shop.yaw
  group.name=shop.name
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
    put(stripe,side*2.21,1.45,1.04,.05,2.82,.05)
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
  put(stripe,0,2.81,1.69,4.72,.068,.08)
  poster(group,4.56,.88,0,3.36,1.03,0,(c,w,h)=>{
    c.fillStyle=({tea:'#103c32',tech:'#0b1a36',garage:'#291d20',pharmacy:'#0b3727',books:'#3c2618',tailor:'#421f35',bakery:'#502019',gym:'#232721',hotel:'#291933'})[shop.kind];c.fillRect(0,0,w,h)
    c.textAlign='center';c.fillStyle=shop.color
    c.font='bold 91px "Noto Sans Bengali"';c.fillText(shop.bn,w/2,100,w-22)
    c.font='bold 59px "Barlow Condensed"';c.fillStyle='#fff2cf'
    c.fillText(shop.name.toUpperCase(),w/2,172,w-30)
  })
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
