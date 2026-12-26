import * as T from 'three'
import {Batch} from './streetlife-geometry.js'
import {createWalker} from './streetlife-people.js'
import {shopVoices} from './shop-voices.js'
import {tables,top} from './dining-hall.js'
import {menuPayload} from './dining-sites.js'
import {qrTexture} from './qr-scan.js'
import {tableware,servingTray} from './dining-food.js'

const sat=t=>Math.min(1,Math.max(0,t))
function ease(t){t=sat(t);return t*t*(3-2*t)}
const aprons=new Map()
function uniform(digital){
  if(!aprons.has(digital)){
    const b=new Batch(),tone=digital?0x0a473e:0x713022
    // The thigh bones move independently. Only the front cloth hangs
    // below the belt so the back of the trousers can swing freely.
    b.quad([-.19,-.27,-.18],[.19,-.27,-.18],[.162,.059,-.165],[-.162,.059,-.165],tone)
    b.loft(0,0,0,[[.051,.174,.146,-.012],[.075,.173,.144,-.012]],0xa48753,16)
    b.quad([-.153,.032,-.165],[.153,.032,-.165],[.102,.332,-.178],[-.102,.332,-.178],tone)
    for(const s of [-1,1])b.tube([s*.09,.33,-.178],[s*.074,.451,-.064],.013,0xc8a869,6)
    b.box(.049,.255,-.181,.068,.039,.007,0xffe6ae)
    b.box(.048,.257,-.186,.046,.006,.003,tone)
    aprons.set(digital,b.mesh(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide})))
  }
  return aprons.get(digital).clone()
}

function tableSigns(site){
  const code=site.digital
  let map
  if(code)map=qrTexture(menuPayload(site))
  else{
    const page=document.createElement('canvas')
    page.width=384;page.height=512
    const c=page.getContext('2d')
    c.fillStyle='#631f15';c.fillRect(0,0,384,512)
    c.strokeStyle='#e2a653';c.lineWidth=5
    for(const margin of [11,21])c.strokeRect(margin,margin,384-2*margin,512-2*margin)
    c.fillStyle='#f9d789';c.textAlign='center'
    c.font='650 42px "Noto Sans Bengali"';c.fillText(site.bn,192,144,312)
    c.font='700 78px Georgia';c.fillText('MENU',192,277)
    c.font='italic 41px Georgia';c.fillText(site.district,192,395,314)
    c.fillRect(56,175,272,3);c.fillRect(56,320,272,3)
    map=new T.CanvasTexture(page)
    map.colorSpace=T.SRGBColorSpace
  }
  const shape=code?new T.PlaneGeometry(.211,.211):new T.PlaneGeometry(.254,.333)
  const panels=new T.InstancedMesh(shape,new T.MeshBasicMaterial({map}),tables.length*(code?2:1))
  for(const [i,{x,z,s}] of tables.entries()){
    if(code){
      panels.setMatrixAt(2*i,new T.Matrix4().makeTranslation(x-.514*s,top+.233,z-.194))
      panels.setMatrixAt(2*i+1,new T.Matrix4().makeRotationY(Math.PI).setPosition(x-.514*s,top+.233,z-.226))
    }else{
      const matrix=new T.Matrix4().makeRotationY(.13*s).multiply(new T.Matrix4().makeRotationX(-Math.PI/2))
      panels.setMatrixAt(i,matrix.setPosition(x-.508*s,top+.0345,z-.151))
    }
  }
  return panels
}

// Two-bone arm solve in chest space. Place both wrists under the rim
// while walking and lower them together as the tray reaches the table.
const axis=new T.Vector3(),out=new T.Vector3(),upperDirection=new T.Vector3(),tip=new T.Vector3()
const inverseArm=new T.Quaternion(),palm=new T.Quaternion(),angles=new T.Euler()
function support(hand,side,tray){
  const forearm=hand.parent,upper=forearm.parent,chest=upper.parent
  axis.set(.18*side,-.008,.08)
  tray.localToWorld(axis)
  chest.worldToLocal(axis).sub(upper.position)
  const a=forearm.position.length(),b=hand.position.length(),distance=Math.min(a+b-.001,axis.length())
  const along=(a*a-b*b+distance*distance)/(2*distance)
  axis.normalize()
  out.set(side*.56,-.71,.38)
  out.addScaledVector(axis,-out.dot(axis)).normalize()
  upperDirection.copy(axis).multiplyScalar(along).addScaledVector(out,Math.sqrt(Math.max(0,a*a-along*along)))
  tip.copy(axis).multiplyScalar(distance).sub(upperDirection).normalize()
  upper.quaternion.setFromUnitVectors(out.copy(forearm.position).normalize(),upperDirection.normalize())
  inverseArm.copy(upper.quaternion).invert()
  forearm.quaternion.setFromUnitVectors(out.copy(hand.position).normalize(),tip.applyQuaternion(inverseArm))
  palm.setFromEuler(angles.set(1.32,.43*side,-.71*side,'YXZ'))
  hand.quaternion.copy(upper.quaternion).multiply(forearm.quaternion).invert().multiply(palm)
}

export function tableService(g,site,scene,actors,cam){
  const room=new T.Group()
  room.name='Dining service · '+site.name
  room.position.set(site.x,0,site.z);room.rotation.y=site.yaw
  scene.add(room)
  const server=createWalker(site.digital?8:3,{portrait:true})
  room.add(server)
  const bones=server.children[0].skeleton
  bones.getBoneByName('chest').add(uniform(site.digital))
  const left=bones.getBoneByName('leftHand'),right=bones.getBoneByName('rightHand')
  const guests=[]
  for(const [i,x,z] of [[4,6.441,3.24],[6,-6.441,-2.88],[7,-6.441,.18]]){
    const a=createWalker(i,{campus:true})
    a.position.set(x,.017,z+.784)
    guests.push(a);room.add(a)
  }
  const signs=tableSigns(site)
  room.add(signs)

  const tray=servingTray()
  tray.visible=false
  room.add(tray)
  const food=[],caption=document.createElement('div')
  caption.className='dn-caption';caption.hidden=true;caption.innerHTML='<b></b><span></span>'
  document.getElementById('hud')?.append(caption)
  const voice=site.digital?{kind:'bakery',keeper:'Sumi'}:{kind:'tea',keeper:'Karim'}
  const voices=g.mixer?.ctx?shopVoices(g,caption):null
  let speaking=false
  function greet(){voices?.warm(voice.kind)}
  function start(place,order){
    clear()
    let time=order.serve+.43
    for(const item of order.items){
      const dish=tableware(item)
      const duration=item.drink?4.12:3.04
      const origin=new T.Vector3(place.table.x+(item.drink?.322:0),top+(item.drink?.048:.054),place.table.z+.211)
      food.push({item,dish,origin,time,duration})
      time+=duration
      room.add(dish)
    }
    if(voices&&(site.digital||order.items.some(i=>i.kind!=='iced'))){
      speaking=true
      voices.exchange(voice,5,6)
    }
  }
  function complete(){
    tray.visible=false
    for(const entry of food){
      entry.dish.geometry=tableware(entry.item,true).geometry
      entry.dish.position.copy(entry.origin)
      entry.dish.quaternion.identity()
    }
    if(speaking){voices.stop();speaking=false}
  }
  function clear(){
    tray.visible=false
    for(const {dish} of food)dish.removeFromParent()
    food.length=0
    if(speaking){voices.stop();speaking=false}
  }
  function remove(){
    clear()
    caption.remove()
    room.removeFromParent()
    for(const a of [server,...guests])a.children[0].skeleton.dispose()
    signs.geometry.dispose();signs.material.map.dispose();signs.material.dispose();signs.dispose()
  }

  const target=new T.Vector3(),rotation=new T.Quaternion(),inverse=new T.Quaternion()
  function serve(dt,table,order,level){
    const going=order&&order.t<order.serve+.82
    const progress=order?sat(order.t/(order.serve-.51))*sat(1-(order.t-order.serve-.82)/Math.max(1.88,order.serve-.71)):0
    const walking=progress>0&&progress<1
    const w=ease((progress-.67)/.33)
    const lower=order?ease((order.t-order.serve+.62)/.51)*ease((order.serve+.86-order.t)/.39):0
    const x=(table?.s||1)*(.57*progress+.99*w+.12*lower)
    // Stay in the wide central aisle until level with the selected seat.
    server.position.set(x,.012,-4.06+((table?.z||0)+4.06)*progress+.172*lower)
    const yaw=going?Math.PI:0
    server.rotation.y=order?yaw+(-table.s*1.571-yaw+(going&&table.s===1?2*Math.PI:0))*w:Math.PI
    server.userData.walk(g.time*6.79,walking?.47:0,g.time)
    if(going||!walking)server.userData.serve({time:g.time,dt,attention:1,level:going?level:.028})
    tray.visible=!!order&&progress>0
    if(!tray.visible)return
    bones.getBoneByName('chest').rotation.x-=.447*lower
    bones.getBoneByName('head').rotation.x+=.267*lower
    const reach=.43+.079*lower
    tray.position.set(x-Math.sin(server.rotation.y)*reach,
      1.142-.36*lower+.006*Math.sin(order.t*8)*(1-lower),
      server.position.z-Math.cos(server.rotation.y)*reach)
    tray.rotation.y=server.rotation.y
    support(left,-1,tray)
    support(right,1,tray)
  }
  function present(order,hero){
    for(const [index,entry] of food.entries()){
      const {dish,item,time,duration,origin}=entry
      const t=order.t-time
      if(t<0){
        const progress=ease((order.t-order.serve+.124-index*.092)/.413)
        const side=food.length===1?0:item.drink?.134:-.072
        dish.position.set(side,.066,0).applyQuaternion(tray.quaternion).add(tray.position).lerp(origin,progress)
        dish.position.y+=.018*Math.sin(progress*Math.PI)
        continue
      }
      if(t>=duration){
        if(!entry.used){entry.used=true;dish.geometry=tableware(item,true).geometry}
        dish.position.copy(origin);dish.quaternion.identity()
        continue
      }
      if(item.drink)hero.userData.tea(t)
      else hero.userData.activity({time:g.time,dt:0,seat:.46,eat:Math.min(2.99,t)})
      // The base rig solves the reach, lip contact, jaw and finger curl.
      // Replace only the stock prop with the recipe selected at this table.
      const anchor=hero.getObjectByName(item.drink?'cha':'held-bowl')
      if(!anchor)continue
      anchor.visible=false
      anchor.getWorldPosition(target)
      room.worldToLocal(target)
      anchor.getWorldQuaternion(rotation)
      rotation.premultiply(inverse.copy(room.quaternion).invert())
      const amount=ease(t/.348)*ease((duration-t)/.37)
      dish.position.copy(origin).lerp(target,amount)
      dish.quaternion.identity().slerp(rotation,amount)
    }
  }
  function update(dt,place,order){
    for(const [i,guest] of guests.entries())guest.userData.tea(g.time+i*1.948)
    const table=place?.table
    const turn=speaking?voices.update(dt):null
    serve(dt,table,order,turn&&!turn.player?turn.level:0)
    if(!place)return
    const hero=actors[g.persona]
    if(order)present(order,hero)
    if(turn)(turn.player?hero:server).userData.talk(turn.level,g.time,turn.shape)
    const close=order?ease((order.t-order.serve-.67)/1.25)*ease((order.complete-order.t)/.95):0
    const portrait=sat(1.28-cam.aspect)
    const eye=site.world([table.x+table.s*(1.84-.87*close+.827*portrait),table.z-1.155+.118*close-.643*portrait])
    const aim=site.world([table.x-.463*table.s*(1-close),table.z+.383+.144*close])
    cam.position.set(eye.x,1.598-.188*close+.579*portrait,eye.z)
    cam.lookAt(aim.x,1.13,aim.z);cam.updateMatrixWorld()
  }
  return {remove,update,clear,greet,start,complete}
}
