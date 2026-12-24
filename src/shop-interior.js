import * as T from 'three'
import {createWalker} from './streetlife-people.js'
import {roomKit,text,speckle,tile} from './shop-interior-kit.js'
import {teaHouse,byteBazaar,mirpurMotors} from './shop-interior-stock.js'
import {venues,shopSign} from './shop-interior-venues.js'
import {shopDisplays,merchandise} from './shop-display.js'

const PI=Math.PI
const designs={
  ...venues,
  tea:{name:'হাজী চা ঘর',english:'HAJI TEA HOUSE',keeper:12,base:0x653820,trim:0xe2ac55,case:0x244a3b,wall:0x24231a,bg:'#0e473a',fg:'#ffe095',strip:0xffb351},
  tech:{name:'বাইট বাজার',english:'BYTE BAZAAR',keeper:4,base:0x172032,trim:0xe1e6f4,case:0xe0e6ef,wall:0x111721,bg:'#0b1930',fg:'#9cfaff',strip:0x9ffaff},
  garage:{name:'মিরপুর মোটরস',english:'MIRPUR MOTORS',keeper:9,base:0x3d4548,trim:0x1c2021,case:0xc03620,wall:0x171d20,bg:'#d44022',fg:'#ffebc8',strip:0xffd161}
}

function sign(k,cfg,kind){
  return k.texture(1024,256,(ctx,w,h)=>{
    const tea=kind==='tea',garage=kind==='garage'
    ctx.fillStyle=cfg.bg;ctx.fillRect(0,0,w,h)
    if(cfg.furnish)return shopSign(ctx,cfg,kind)
    if(garage){
      for(const side of [0,1])for(let i=0;i<4;i++){
        ctx.fillStyle=i%2?'#ffb730':'#202728'
        const x=i*27+(side?920:-25)
        ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+27,0);ctx.lineTo(x+1,h);ctx.lineTo(x-26,h);ctx.fill()
      }
    }else if(tea){
      ctx.lineWidth=7;ctx.strokeStyle='#e8ad47';ctx.strokeRect(12,12,w-24,h-24)
      for(const x of [112,w-112]){
        ctx.fillStyle='#ffc55f'
        ctx.fillRect(x-49,162,96,7)
        ctx.beginPath();ctx.arc(x,111,40,0,PI);ctx.fill()
        ctx.beginPath();ctx.arc(x+39,122,13,0,2*PI);ctx.stroke()
        for(const d of [-17,0,17]){
          ctx.beginPath();ctx.moveTo(x+d,95)
          ctx.bezierCurveTo(x+d+20,74,x+d-17,72,x+d+3,49);ctx.stroke()
        }
      }
    }else{
      ctx.strokeStyle=cfg.fg;ctx.lineWidth=14
      for(const x of [108,w-108]){
        ctx.beginPath();ctx.moveTo(x-61,128);ctx.lineTo(x-27,86);ctx.lineTo(x,128);ctx.lineTo(x-27,170);ctx.closePath();ctx.stroke()
        ctx.beginPath();ctx.moveTo(x-10,86);ctx.lineTo(x+35,86);ctx.lineTo(x+65,128);ctx.lineTo(x+35,170);ctx.lineTo(x-10,170);ctx.stroke()
      }
    }
    const name=tea?cfg.name:cfg.english,sub=tea?cfg.english:cfg.name
    text(ctx,name,w/2,tea?105:98,tea?127:123,cfg.fg,620,tea?'"Noto Sans Bengali"':'Anton')
    text(ctx,sub,w/2,tea?190:203,tea?50:61,'#fff3d9',680,tea?'Anton':'"Noto Sans Bengali"')
    if(kind!=='tech')speckle(ctx,w,h,14000)
  })
}

function shell(k,d,kind) {
  const {box,cyl,shadow,metal,glow,panel}=k
  const wall=tile(k,kind,true,d.shades)
  panel(0,0,.5,8.2,8.2,tile(k,kind,false,d.shades),0,-PI/2)
  panel(0,1.85,-3.58,8.2,3.7,wall)
  for(const s of [-1,1]){
    panel(s*4.03,1.85,.5,8.2,3.7,wall,-s*PI/2)
    panel(s*2.68,1.85,4.55,2.86,3.7,wall,PI)
    box(s*3.95,.086,.47,.16,.17,8,d.trim)
    box(s*3.92,1.88,-3.49,.17,3.74,.19,d.trim)
  }
  // Bright vestibule, glazed sidelights and recessed threshold.
  const pane=k.texture(768,768,(c,w,h)=>{
    const sky=c.createLinearGradient(0,0,0,h)
    sky.addColorStop(0,'#c7e0e0');sky.addColorStop(.57,'#fff7d4')
    sky.addColorStop(.6,'#b5a893');sky.addColorStop(1,'#716d61')
    c.fillStyle=sky;c.fillRect(0,0,w,h)
    for(let i=0;i<5;i++){
      const x=i*163-21,y=[10,130,348,221,55][i]
      c.fillStyle=['#a99c88','#c6a286','#c7bb9e','#b7ae9d','#d0bc9e'][i]
      c.fillRect(x,y,163,456-y)
      for(let b=y;b<398;b+=63){
        c.fillStyle='#7c7e72';c.fillRect(x,b,163,6)
        c.fillStyle='#666d65'
        for(let j=0;j<3;j++)c.fillRect(x+16+j*49,b+16,28,38)
      }
      c.fillStyle=d.bg;c.fillRect(x,391,161,25)
      c.fillStyle='#ddcab0';c.fillRect(x+19,399,112,7)
      c.fillStyle='#4d514e';c.fillRect(x+6,416,149,38)
    }
    c.fillStyle='#6b6558';c.fillRect(163,62,13,403)
    c.lineWidth=3;c.strokeStyle='#494845'
    for(let i=0;i<5;i++){
      c.beginPath();c.moveTo(0,154+i*21);c.lineTo(169,99+i*21)
      c.quadraticCurveTo(542,241+i*27,w,75+i*25);c.stroke()
    }
    c.fillStyle='#e7d1a8';c.fillRect(0,554,w,6)
    c.fillStyle='#ffedc898';c.fillRect(0,0,w,h)
    speckle(c,w,h,6400)
  })
  panel(0,1.52,4.59,2.58,3.1,pane,PI,0,true)
  for(let i=-2;i<=2;i++)box(i*.61,1.42,4.51,.055,2.85,.08,d.base,metal)
  for(const h of [.32,1.12,2.48,2.8])box(0,h,4.45,2.55,.07,.062,d.base)
  for(const x of [-.11,.11])cyl(x,1,4.32,.022,.42,d.trim,metal)
  box(0,.012,3.79,2.52,.024,1.37,d.base)
  for(let i=0;i<14;i++)box(0,.026,3.22+i*.088,2.27,.004,.04,d.wall)
  box(0,3.17,4.5,2.67,.95,.18,d.wall)
  panel(0,2.87,4.38,1,.29,k.texture(512,140,(c,w,h)=>{
    c.fillStyle='#0a583f';c.fillRect(0,0,w,h);text(c,'EXIT    •    বাহির',256,70,80,'#e4ffdf',448)
  }),PI,0,true)
  box(0,3.75,.45,8.2,.13,8.22,d.wall)
  for(let i=0;i<6;i++){
    const z=i*1.42-3.12
    box(0,3.53,z,8.08,.21,.12,d.base)
    for(const side of [-1,1])box(side*3.89,3.37,z,.31,.32,.12,d.base)
  }
  box(0,2.66,-3.44,3.96,1.03,.17,d.trim,metal)
  panel(0,2.66,-3.342,3.87,.962,sign(k,d,kind),0,0,true)
  box(0,2.086,-3.35,4.01,.06,.27,d.base)
  box(0,2.047,-3.27,3.82,.019,.06,d.strip,glow)
  // Four open bays and rear cabinet.
  for(const side of [-1,1]){
    shadow(side*3.54,.009,.56,1.74,7.41)
    if(kind==='hotel'||kind==='gym')continue
    for(const x of [2.07,3.79])box(x*side,1.68,-3.31,.061,3.3,.46,d.base)
    box(side*2.93,1.78,-3.54,1.72,2.84,.06,d.wall)
    for(let j=0;j<6;j++){
      const y=.55+j*.5
      box(side*2.93,y,-3.28,1.73,.048,.52,d.base)
      box(side*2.93,y,-3.009,1.73,.03,.019,d.trim,metal)
      if(j>0&&j%2)box(side*2.93,y-.036,-3.06,1.63,.019,.043,d.strip,glow)
    }
    if(kind==='tailor')continue
    box(side*3.67,.35,.65,.67,.7,5.97,d.base)
    box(side*3.64,.731,.65,.78,.062,6.01,d.trim,metal)
    for(let j=0;j<10;j++){
      const z=-2.02+j*.59
      box(side*3.32,.39,z,.046,.56,.55,d.case)
      box(side*3.279,.56,z,.048,.024,.17,d.trim,metal)
    }
  }
  box(0,.42,-3.18,3.98,.84,.72,d.base)
  box(0,.856,-3.18,4.01,.05,.75,d.trim,metal)
  box(0,.47,-1.889,6.66,.918,.84,d.case)
  box(0,.975,-1.889,6.78,.088,.99,d.base)
  box(0,1.018,-1.889,6.76,.017,.982,d.trim,metal)
  box(0,.92,-1.451,6.64,.034,.052,d.strip,glow)
  box(0,.1,-1.453,6.7,.17,.078,d.wall)
  shadow(0,.012,-1.44,10.3,.93)
  for(const s of [-1,1])shadow(2.22*s,.011,-1.47,3.2,.88)
  if(!d.furnish)for(let i=-20;i<=20;i++)box(i*.159,.54,-1.453,.023,.686,.033,d.base)
  // A till, drawer, card reader and receipt printer.
  box(.82,1.062,-1.87,.399,.075,.32,0x1a1919)
  box(.82,1.16,-1.87,.058,.18,.071,0x303337,metal)
  box(.82,1.295,-1.87,.41,.26,.047,0x1d2327,undefined,0,.16)
  box(.82,1.308,-1.842,.33,.021,.01,0x798482,metal)
  box(.82,1.223,-1.831,.051,.013,.008,0x4bffc0,glow)
  box(.475,1.059,-1.598,.125,.059,.183,0x26282b,undefined,0,-.14)
  box(.475,1.09,-1.625,.098,.006,.059,0x68c299,glow,0,-.14)
  for(let i=0;i<9;i++)box(.447+(i%3)*.028,1.085-Math.floor(i/3)*.003,-1.58+Math.floor(i/3)*.02,.018,.009,.01,i===8?0x34c15c:0xb8b6b2)
  for(const x of [-.53,.8,2,-2])shadow(x,1.029,-1.881,.85,.62)
}

function lamps(k,d,kind){
  const {box,cyl,glow,light,sprite}=k
  if(kind==='tea'||kind==='books'||kind==='bakery')for(const x of [-1.8,1.8]){
    cyl(x,3.24,-1.72,.013,.69,0x161916)
    cyl(x,2.915,-1.72,.059,.135,0xd1953f)
    k.oval(x,2.84,-1.72,.258,.114,.258,0x704d29,k.metal)
    cyl(x,2.815,-1.72,.267,.041,0xffcb66,glow)
    k.oval(x,2.752,-1.72,.076,.1,.076,0xfff1ac,glow)
    sprite(x,2.70,-1.72,.92,.92,0xff9348,.37)
  }
  for(const s of [-1,1]){
    box(s*2.78,3.26,.41,.26,.11,5.61,d.trim)
    box(s*2.78,3.2,.41,.233,.015,5.53,0xfff6dc,glow)
    box(s*3.16,2.92,-3.11,.066,.106,.081,d.trim)
  }
  const warm=kind==='tea',cool=kind==='tech'
  light(.18,2.64,-1.57,d.lights?.[0]??(warm?0xffdc9d:cool?0xdff9ff:0xffecce),5.65,6.4)
  light(-2.42,2.43,.47,d.lights?.[1]??(warm?0xfdb57d:cool?0x3aceff:0xffac57),4.86,5.85)
  light(2.3,2.65,-1.2,d.lights?.[2]??(warm?0xffad61:cool?0xb49dff:0xe6efe7),5.2,6)
}

export function createShopInterior(kind,site) {
  const d=designs[kind]
  if(!d)throw new TypeError('Unknown shop '+kind)
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(60,1,.027,22)
  scene.background=new T.Color(0x242321)
  scene.add(new T.HemisphereLight(0xfff8ed,kind==='tea'?0xbe9273:0x75685e,1.18))
  const key=new T.DirectionalLight(kind==='tea'?0xffebcb:0xe5f1ff,1.25)
  key.position.set(-3,6,4);scene.add(key)
  const k=roomKit(scene)
  shell(k,d,kind);lamps(k,d,kind)
  const furnish=d.furnish||({tea:teaHouse,tech:byteBazaar,garage:mirpurMotors})[kind]
  const animate=furnish(k,d,scene)
  const displays=shopDisplays(kind)
  merchandise(k,d,displays)
  k.finish()
  const keeper=createWalker(site?.keeperId??d.keeper,{portrait:true})
  keeper.position.set(0,.04,-2.545)
  scene.add(keeper)
  const skeleton=keeper.children[0].skeleton
  const head=skeleton.getBoneByName('head')
  const chest=skeleton.getBoneByName('chest')
  const arms=[['left',-1],['right',1]].map(([side,s])=>({
    s,upper:skeleton.getBoneByName(side+'UpperArm'),elbow:skeleton.getBoneByName(side+'Forearm'),
    hand:skeleton.getBoneByName(side+'Hand'),tips:skeleton.getBoneByName(side+'Fingers')
  }))
  const eye=new T.Vector3(), focus=new T.Vector3()
  let seconds=0,gesture=0,pulse=0
  function update(dt,{x,z,yaw=0,talking=false,speech=0,display},aspect=1.77778){
    seconds+=dt
    gesture=T.MathUtils.damp(gesture,talking?1:0,9,dt)
    k.feet.position.set(x,.006,z)
    const face=Math.atan2(talking?.09+x*.052:x,z-keeper.position.z)
    keeper.rotation.y=Math.PI+face*.76
    keeper.userData.idle(seconds)
    const voice=T.MathUtils.clamp(speech,0,1)
    keeper.userData.talk?.(voice,seconds)
    // A nod and alternating open palms follow the slower part of the
    // speech envelope. The jaw above reacts to individual syllables.
    pulse=T.MathUtils.damp(pulse,voice,voice>pulse?11:3.9,dt)
    const shift=Math.sin(seconds*1.82+d.keeper)*gesture
    chest.rotation.y+=shift*(.047+pulse*.045)
    chest.rotation.x-=gesture*.033+pulse*.048
    head.rotation.y+=face*.22-shift*.038
    head.rotation.x+=gesture*Math.sin(seconds*3.1)*.02+pulse*(.07*Math.sin(seconds*6.81)-.04)
    for(const {s,upper,elbow,hand,tips} of arms){
      const emphasis=(1+s*shift)*pulse*.5
      // Keep the clerk's forearms above the counter between phrases.
      upper.rotation.x+=.263+gesture*.028+emphasis*.184
      upper.rotation.z+=s*(.015*gesture+emphasis*.033)
      elbow.rotation.x+=1.348+(s>0?.069:.032)*gesture+emphasis*.402
      elbow.rotation.z-=s*(.153-emphasis*.085)
      hand.rotation.y+=s*(.654-gesture*.812-emphasis*1.11)
      hand.rotation.x+=.213+emphasis*.064
      tips.rotation.z+=s*(.067+emphasis*.13)
    }
    animate?.(seconds)
    const portrait=aspect<=.90
    k.feet.visible=!display
    if(display){
      // Centre the product in the part of the viewport clear of the receipt.
      const {side,z}=display
      const w=portrait?aspect:Math.min(.71*aspect,Math.max(.46*aspect,aspect-.78))
      const h=portrait?.405:1
      camera.fov=51
      eye.set(side*(3.069-Math.max(.91,.85*h/w)),1.502,z-.181*side)
      camera.position.copy(eye)
      camera.lookAt(3.069*side,1.204,z)
      camera.setViewOffset(w,h,0,0,aspect,1)
      return
    }
    if(camera.view?.enabled)camera.clearViewOffset()
    let fov=portrait?76:58
    if(talking){
      // Stage the conversation away from the right-hand purchase panel.
      eye.set(.09+x*.052,1.62,-1.03)
      focus.set(portrait?0:Math.min(1.36,.321*aspect),portrait?.96:1.43,-2.64)
      fov=portrait?70:48
    }else{
      const sin=Math.sin(yaw),cos=Math.cos(yaw)
      const side=portrait?.395:.72
      const len=portrait?1.79:2.29
      eye.set(x+sin*len+side*cos,1.86,z+cos*len-side*sin)
      const edge=displays.length?2.756:3.137
      eye.x=T.MathUtils.clamp(eye.x,-edge,edge)
      // Hold the lens above the counter lip when turning toward the exit.
      eye.z=T.MathUtils.clamp(eye.z,-1.145,4.125)
      focus.set(x-sin*2.34+side*.3*cos,1.29,z-cos*2.34-side*.3*sin)
    }
    camera.position.copy(eye)
    camera.lookAt(focus)
    if(camera.aspect!==aspect||camera.fov!==fov){
      camera.aspect=aspect;camera.fov=fov;camera.updateProjectionMatrix()
    }
  }
  function dispose(){
    k.dispose()
    skeleton.dispose()
    scene.clear()
  }
  return {scene,camera,displays,update,dispose}
}
