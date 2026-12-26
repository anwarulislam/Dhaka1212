import * as T from 'three'

// The outer sleeve of Jui's card. Use one texture and one draw for the
// folded paper, including the cream edges along the top and sides.
function artwork(){
  const canvas=document.createElement('canvas')
  canvas.width=768;canvas.height=480
  const c=canvas.getContext('2d')
  c.fillStyle='#ffdc9a';c.fillRect(0,0,384,480)
  c.fillStyle='#8d0920';c.fillRect(2,2,380,476)
  c.fillStyle='#b20c27';c.fillRect(17,17,350,446)
  const gold=c.createLinearGradient(0,0,280,480)
  for(const [t,color] of [[0,'#e6a43b'],[.37,'#fff1a0'],[.54,'#faca55'],[.8,'#fff3b1'],[1,'#df8b22']])gold.addColorStop(t,color)
  c.strokeStyle=c.fillStyle=gold
  for(const i of [14,27]){
    c.lineWidth=i===14?8:3
    c.strokeRect(i,i,384-i*2,480-i*2)
  }
  function flower(x,y,r){
    c.save();c.translate(x,y);c.scale(r,r)
    for(let i=0;i<12;i++){
      c.rotate(Math.PI/6)
      c.beginPath();c.ellipse(0,.67,.119,.32,0,0,2*Math.PI);c.fill()
    }
    c.beginPath();c.arc(0,0,.24,0,2*Math.PI);c.fill()
    c.restore()
  }
  for(const x of [53,331])for(const y of [53,427])flower(x,y,26)
  // Fold and seal on the reverse. Copy only the frame before lettering.
  c.drawImage(canvas,0,0,384,480,384,0,384,480)
  c.save();c.translate(384,0)
  c.lineWidth=6
  c.beginPath();c.moveTo(27,410);c.lineTo(192,192);c.lineTo(357,410);c.stroke()
  c.fillStyle='#8d0920'
  c.beginPath();c.moveTo(27,88);c.lineTo(192,252);c.lineTo(357,88)
  c.lineTo(357,27);c.lineTo(27,27);c.closePath();c.fill();c.stroke()
  c.beginPath();c.arc(192,234,46,0,Math.PI*2);c.fill();c.stroke()
  c.fillStyle=gold
  flower(192,234,38)
  c.restore()
  flower(192,154,56)
  c.lineWidth=5
  for(let i=0;i<2;i++){
    c.save()
    if(i){c.translate(384,0);c.scale(-1,1)}
    c.beginPath();c.moveTo(192,64);c.bezierCurveTo(172,99,83,75,92,174)
    c.quadraticCurveTo(95,211,152,232);c.stroke()
    c.beginPath();c.moveTo(68,338);c.quadraticCurveTo(157,322,192,385);c.stroke()
    c.restore()
  }
  c.font='800 59px "Noto Sans Bengali Variable","Noto Sans Bengali",sans-serif'
  c.textAlign='center';c.fillText('শুভ বিবাহ',192,292,280)
  flower(192,341,16)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  return map
}
function sleeve(){
  const map=typeof document==='undefined'?null:artwork()
  const box=new T.BoxGeometry(.18,.225,.008),uv=box.attributes.uv
  for(let i=0;i<16;i++)uv.setXY(i,.001,.5)
  for(let i=16;i<24;i++)uv.setX(i,.5*uv.getX(i)+(i<20?.5:0))
  const card=new T.Mesh(box,new T.MeshStandardMaterial({map,roughness:.62}))
  card.name='Jui · শুভ বিবাহ'
  card.position.set(.017,-.15,-.034)
  card.rotation.set(0,Math.PI/2,Math.PI)
  return card
}

// The street and the close-up both pose the same skeleton via social().
// Reserve her left hand, leaving the right free for a wave or umbrella.
export function invitation(b){
  const rig=b.children[0].skeleton
  const bone=name=>rig.getBoneByName('left'+name)
  const arm=bone('UpperArm'),elbow=bone('Forearm'),hand=bone('Hand')
  const thumb=bone('Thumb'),knuckles=bone('Knuckles'),fingers=bone('Fingers')
  const social=b.userData.social,palm=new T.Quaternion(),e=new T.Euler()
  let wedding,card
  b.userData.social=state=>{
    social(state)
    if(!wedding||wedding.met||state.reading||b.userData.carry){
      if(card)card.visible=false
      return
    }
    if(!card){card=sleeve();hand.add(card)}
    card.visible=true
    const lift=.02*Math.sin(state.time*2.6)+.1*(state.accent||0)
    arm.rotation.set(.15+lift,0,-.018)
    elbow.rotation.set(1.7,.06,.14)
    // Keep the cover upright in chest space as her elbow lifts.
    palm.setFromEuler(e.set(-.12,-Math.PI/2+.07,Math.PI-.12,'ZXY'))
    hand.quaternion.copy(arm.quaternion).multiply(elbow.quaternion).invert().multiply(palm)
    thumb.rotation.x=-.39
    knuckles.rotation.z=.36
    fingers.rotation.z=.24
  }
  return active=>{
    wedding=active
    if(!active&&card)card.visible=false
  }
}
