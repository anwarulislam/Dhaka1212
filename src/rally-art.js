import * as T from 'three'
import {Batch} from './streetlife-geometry.js'
import {createWalker} from './streetlife-people.js'

const sides=[-1,1]
const gold=0xffbd38,teal=0x007667,cream=0xffefce,chilli=0xde3524,ink=0x142b30
const cloth=[chilli,gold,teal,0xe45e8d,cream,0x229fc4]
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const fade=(d,near,far)=>T.MathUtils.smoothstep(d,near,far)
const yaw=gate=>Math.atan2(-gate.dx,-gate.dz)
// Drive along local -Z. +X is always the driver's right, including when
// the road crosses north, where atan2 wraps from pi to minus pi.
function place(root,p){
  root.rotation.y=yaw(p)
  root.position.set(p.x,0,p.z)
}
function at(p,x,z){
  return {x:p.x-p.dz*x-p.dx*z,z:p.z+p.dx*x-p.dz*z}
}

// Painted in the manner of a rickshaw back panel. The flowers bracket a
// pair of river sunsets. The two cloths share geometry but have their own
// Bangla lettering and colour scheme.
function bannerArt(finish){
  if(typeof document==='undefined')return null
  const canvas=document.createElement('canvas')
  canvas.width=1536;canvas.height=256
  const c=canvas.getContext('2d')
  const night=finish?'#831a36':'#005147',red='#e43224',yellow='#ffca42',ivory='#fff4cd',deep='#111e29'
  const rect=(color,...args)=>{c.fillStyle=color;c.fillRect(...args)}
  function circle(col,x,y,r){
    c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill()
  }
  function paint(col,...points){
    c.beginPath();c.fillStyle=col
    for(const [x,y] of points)c.lineTo(x,y)
    c.fill()
  }
  function flower(x,y,r){
    c.save();c.translate(x,y)
    for(let i=0;i<10;i++){
      c.rotate(Math.PI/5)
      circle(deep,0,r*.67,r*.3)
      circle(ivory,0,r*.67,r*.264)
      circle(red,0,r*.55,r*.21)
    }
    circle(yellow,0,0,r*.41);circle(deep,0,0,r*.23)
    c.restore()
  }
  rect(deep,0,0,1536,256)
  rect(night,6,6,1524,244)
  for(let i=0;i<2;i++){
    c.save();c.translate(1536*i,0);if(i)c.scale(-1,1)
    rect(yellow,10,9,758,5);rect(yellow,10,242,758,5)
    rect(red,10,18,758,9);rect(red,10,229,758,9)
    for(let k=0;k<24;k++){
      const x=22+k*32
      paint(ivory,[x,29],[x+11,41],[x+23,29])
      paint(ivory,[x,227],[x+11,215],[x+23,227])
    }
    // A dark hull and a lateen sail on a ribbon of blue water.
    circle(deep,178,128,104);circle(yellow,178,128,98)
    circle('#f76b29',178,128,89);circle('#ffe383',149,107,34)
    paint('#00b1bb',[86,139],[268,137],[253,175],[218,207],[151,215],[92,166])
    for(let k=0;k<3;k++)rect(ivory,116+k*19,176+k*12,76,4)
    paint(deep,[99,133],[146,149],[224,144],[254,130],[222,165],[133,165])
    rect(deep,182,48,5,106)
    paint(ivory,[188,54],[219,85],[232,125],[189,137])
    paint(deep,[182,70],[145,122],[182,132])
    flower(61,128,55);flower(279,130,32)
    for(let k=0;k<3;k++)for(const y of [63,193])flower(355+k*53,y,k===1?27:17)
    c.restore()
  }
  c.textAlign='center';c.textBaseline='middle';c.lineJoin='round'
  function label(text,x,y,font,width,col){
    c.font=font;c.strokeStyle=deep;c.lineWidth=12
    c.strokeText(text,x,y,width)
    c.fillStyle=red;c.fillText(text,x+4,y+6,width)
    c.fillStyle=col;c.fillText(text,x,y,width)
  }
  label('গলি কাপ',768,141,'900 142px "Noto Sans Bengali", sans-serif',494,ivory)
  label(finish?'শেষ':'শুরু',404,132,'900 73px "Noto Sans Bengali", sans-serif',171,yellow)
  label(finish?'FINISH':'START',1132,129,'65px Anton, sans-serif',181,yellow)
  // Narrow strokes and little flakes break up the sharp digital edges.
  for(let i=1;i<1800;i++)rect(i%2?'#fff5b61d':'#0f152c1c',(i*1321)%1536,(i*i*7+i*5)%255,1+i%10,1)
  const texture=new T.CanvasTexture(canvas)
  texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4
  return texture
}

function clearAnchor(city,p){
  return !city||!city.surface(p.x,p.z,.3)&&!city.isWater(p.x,p.z)&&
    (!city.footpaths||city.footpaths.canStand(p.x,p.z))
}
function scaffold(root,gate,finish,city,posts){
  const frame=new Batch(),bright=new Batch(),tips=[]
  const radius=gate.width*.5+.33,z=finish?0:-7.35,aux=z+(finish?-5:5)
  const h=Math.min(1.66,gate.width/6),bottom=4.14,top=bottom+h
  const width=Math.min(2*radius-.2,h*7.8)
  const bamboo=0xbf914e,thread=0x8c572e
  const sign=new T.Mesh(new T.PlaneGeometry(width,h),new T.MeshBasicMaterial({map:bannerArt(finish),toneMapped:false}))
  sign.position.set(0,bottom+h/2,z+.05)
  sign.name=finish?'গলি কাপ · শেষ':'গলি কাপ · শুরু'
  root.add(sign)
  frame.box(0,bottom+h/2,z,width,h,.056,finish?0x8f2844:teal)
  for(const y of [bottom,top])frame.tube([-radius,y,z],[radius,y,z],.055,bamboo,7)
  for(const side of sides){
    // On divided roads the outside of the playable carriageway may be
    // a live lane. Sling the banner from the opposite pavement instead.
    let x=side*radius
    for(let i=0;i<84;i++,x+=side*.47){
      if(clearAnchor(city,at(gate,x,z))&&clearAnchor(city,at(gate,x,aux)))break
    }
    if(x!==side*radius){
      frame.tube([side*radius,bottom,z],[x,top,z],.023,ink)
      frame.tube([side*radius,top,z],[side*radius,top+.58,z],.04,bamboo)
      frame.tube([side*radius,top+.58,z],[x,top+.58,z],.023,ink)
      frame.tube([side*radius,5.68,aux],[x,5.68,aux],.02,ink)
    }
    for(const [base,cap] of [[z,top+.69],[aux,5.85]]){
      posts.push(at(gate,x,base))
      frame.tube([x,.03,base],[x,cap,base],.087,bamboo,9,.052,true)
      for(let i=0;i<11;i++){
        const y=.23+.48*i
        frame.tube([x,y,base],[x,y+.026,base],.089,thread,7)
      }
      frame.tube([x,.03,base],[x,.37,base],.216,0x626161,10,.187,true)
      for(let i=0;i<5;i++)frame.tube([x,.4+i*.19,base],[x,.59+i*.19,base],.098,i%2?cream:chilli,8)
      bright.oval(x,cap,base,.12,.14,.12,gold)
    }
    frame.tube([x,top,z],[x,5.34,aux],.046,bamboo,7)
    for(const y of [bottom,top]){
      frame.tube([x,y-.116,z],[x,y+.116,z],.095,thread,8)
      frame.tube([x,y-.05,z],[x,y+.07,z],.1,chilli,8)
    }
    // Narrow checkerboard standards and garlands wrap the bamboo posts.
    for(let i=0;i<18;i++){
      const y=1.45+i*.145
      for(let j=0;j<2;j++)frame.box(x+side*(.145*j-.07),y,z+.098,.146,.146,.018,(i+j)%2?cream:ink)
      bright.oval(x+side*.2,y,z+.087,.067,.084,.066,i%4===0?chilli:gold,5)
    }
  }
  // String each run independently to keep a little slack over the road.
  for(const [depth,low,drop] of [[z,top+.13,.45],[aux,4.96,.72]]){
    const count=Math.ceil(radius*3.7),step=radius*2/count
    const line=x=>low+drop*x*x/(radius*radius)
    for(let i=0;i<count;i++){
      const a=-radius+i*step,b=a+step,x=(a+b)/2
      frame.tube([a,line(a),depth],[b,line(b),depth],.012,ink,3)
      const k=bright.p.length/3
      bright.point(a+.021,line(a),depth,cloth[i%6])
      bright.point(b-.021,line(b),depth,cloth[i%6])
      bright.point(x,line(x)-.44,depth,cloth[i%6])
      bright.tri(k,k+1,k+2)
      tips.push([k+2,x,line(x)-.44,depth])
    }
  }
  // The line marks the actual timing plane, independently of the arch.
  const n=2*Math.ceil((gate.width-.7)/.66),pitch=(gate.width-.7)/n
  for(let i=0;i<n;i++)for(let j=-1;j<=1;j++){
    const x=(i-n/2)*pitch,z=j*pitch
    frame.quad([x,.036,z],[x,.036,z+pitch],[x+pitch,.036,z+pitch],[x+pitch,.036,z],(i+j)%2?ink:cream)
  }
  const solid=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  const lit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false})
  const shade=frame.mesh(solid,false),flags=bright.mesh(lit,false)
  root.add(shade,flags)
  const pos=flags.geometry.attributes.position
  pos.setUsage(T.DynamicDrawUsage)
  return time=>{
    for(const [i,x,y,z] of tips){
      const wave=Math.sin(time*4.84+x*1.26+z)
      pos.setXYZ(i,x+.062*wave,y+.044*wave*wave,z+.172*wave)
    }
    pos.needsUpdate=true
  }
}

// A pair of course flags conveys the exit direction even with the minimap
// switched off. Reserve the centre of the driver's view for traffic.
function guidance(parent,preview){
  const root=new T.Group(),lit=new T.MeshBasicMaterial({
    vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false,toneMapped:false,fog:false
  })
  // Preserve the paint order of the two mirrored arrow halves. Drawing
  // back faces first would put half an arrow behind its dark board.
  lit.forceSinglePass=true
  const markers=[],ground=new Batch()
  const stripe=preview?0x58dfbd:0xffb11d
  for(const side of sides){
    const b=new Batch(),stem=(a,c,y,h,color)=>{
      const x=side*a,z=side*c
      b.quad([x,y,0],[z,y,0],[z,h,0],[x,h,0],color)
    }
    stem(-.052,.052,0,2.72,stripe)
    stem(.052,.083,0,2.72,cream)
    stem(-.055,.089,0,.32,cream)
    const start=b.p.length/3
    // Trapezoid pairs make a bold arrowhead in a dark enamel sign.
    b.box(0,2.25,0,.87,.92,.03,ink)
    for(const sign of sides){
      b.quad([0,2.64,.03],[sign*.33,2.23,.03],[sign*.33,1.90,.03],[0,2.32,.03],stripe)
      b.quad([0,2.32,.03],[sign*.33,1.90,.03],[sign*.33,1.86,.03],[0,2.28,.03],cream)
    }
    const m=b.mesh(lit,false)
    m.renderOrder=3
    root.add(m);markers.push({side,m,start})
  }
  for(const z of [-.18,.16])ground.quad([-1,.052,z],[1,.052,z],[1,.052,z+.09],[-1,.052,z+.09],stripe)
  const line=ground.mesh(lit,false)
  root.add(line);parent.add(root)
  root.name=preview?'Following gate':'Next gate'
  root.visible=false
  let current
  return (p,next,player,time)=>{
    root.visible=false
    if(!p||!next)return
    const d=dist(p,player),far=preview?136:206
    if(d>far)return
    if(current!==p){
      place(root,p);current=p
      const angle=Math.atan2(-p.dz*(next.x-p.x)+p.dx*(next.z-p.z),p.dx*(next.x-p.x)+p.dz*(next.z-p.z))
      line.scale.x=p.width*.5-.22
      for(const {side,m,start} of markers){
        m.position.x=side*(p.width*.5-.2)
        // Only rotate the sign vertices around their centre. The poles
        // remain vertical regardless of the upcoming bend.
        const turn=Math.abs(angle)>.25?Math.sign(angle)*-Math.PI*.5:0
        const pos=m.geometry.attributes.position
        const old=m.userData.turn||0
        for(let i=start;i<pos.count;i++){
          const x=pos.getX(i),y=pos.getY(i)-2.25,t=turn-old
          pos.setXY(i,x*Math.cos(t)-y*Math.sin(t),2.25+x*Math.sin(t)+y*Math.cos(t))
        }
        m.userData.turn=turn;pos.needsUpdate=true
      }
    }
    root.visible=true
    const scale=(preview?.86:1.18)*(1+fade(d,12,105)*1.22)
    for(const {m} of markers)m.scale.setScalar(scale)
    lit.opacity=(preview?.51:.921+.07*Math.sin(time*6))*fade(d,2,6)*(1-fade(d,far-38,far))
  }
}

// Keep the cast on a walkable piece of pavement. At a corner or by the
// lakeside some slots may be water, carriageway or an actual shop front.
function audience(root,gate,g,finish,people){
  const city=g.city,low=g.settings?.quality==='Performance'
  const limit=finish?(low?4:8):(low?2:4),list=[]
  const ids=[6,4,8,10,3,11,5,9]
  for(const z of finish?[1.33,-.97,2.55,-3.34,4.8,6.17,7.46]:[-1.01,-4.38,-5.83,-9.87,1.62]){
    for(const side of sides){
      const x=side*(gate.width*.5+.76),p=at(gate,x,z)
      if(!clearAnchor(city,p))continue
      const i=list.length,body=createWalker(ids[i],{campus:true})
      body.userData.setOutfit(cloth[(i+(finish?0:2))%6])
      body.scale.setScalar(.966+.058*(i%3)/2)
      body.position.set(x,.13,z)
      const mesh=body.children[0]
      mesh.castShadow=false
      const hand=i%2?'right':'left',bone=name=>mesh.skeleton.getBoneByName(hand+name)
      root.add(body);people.push(mesh)
      list.push({body,p,i,yaw:yaw(gate),arm:bone('UpperArm'),elbow:bone('Forearm'),wrist:bone('Hand')})
      if(list.length===limit)return list
    }
  }
  return list
}
function cheer(fans,dt,g,d,time){
  for(const {body,p,i,yaw,arm,elbow,wrist} of fans){
    body.visible=d<57
    if(!body.visible)continue
    const clock=time*(.9+i*.029)+i*1.7
    const angle=Math.atan2(p.x-g.pos.x,p.z-g.pos.z)-yaw-body.rotation.y
    body.rotation.y+=Math.atan2(Math.sin(angle),Math.cos(angle))*(dt?1-Math.exp(-dt*10):1)
    body.userData.idle(clock)
    body.userData.social({time:clock,attention:1,accent:.32})
    const muscle=(1-fade(d,12,39))*(.5+.5*Math.sin(clock*2.3))+.035
    if(i%3!==2){
      const sign=i%2?1:-1
      arm.rotation.z+=sign*muscle*1.9
      arm.rotation.x+=.41*muscle
      elbow.rotation.z+=sign*muscle*(1.04+.52*Math.sin(9*clock))
      wrist.rotation.z+=sign*muscle*.38*Math.cos(9*clock)
      body.userData.talk(.46*muscle,clock)
    }
  }
}

export function createRallyArt(scene){
  const posts=[]
  let root,ends,signal,following,gates,stand,people=[],elapsed=0
  function reset(){
    if(!root)return
    root.removeFromParent()
    const materials=new Set()
    root.traverse(m=>{
      if(!m.isMesh||m.name==='cha')return // Shared glass from the tea animation.
      if(!m.isSkinnedMesh)m.geometry.dispose()
      materials.add(m.material)
    })
    for(const m of people)m.skeleton.dispose()
    // Actor cloth uses a globally shared print texture. Only the
    // painted banners have textures owned by this particular race.
    for(const m of materials){
      if(m.isMeshBasicMaterial)m.map?.dispose()
      m.dispose()
    }
    root=ends=signal=following=gates=stand=null
    people=[];posts.length=0;elapsed=0
  }
  function start(course,markers){
    reset()
    if(!markers?.length)return
    root=new T.Group()
    root.name='গলি কাপ · '+course.area
    scene.add(root)
    gates=markers
    ends=[course.start,gates.at(-1)].map((p,i)=>{
      const node=new T.Group()
      place(node,p);root.add(node)
      node.visible=false
      return {p,node,finish:i===1}
    })
    stand=teaStand(ends[1],course,people)
    signal=guidance(root,false)
    following=guidance(root,true)
  }
  function update(dt,g,nextIndex){
    if(!root)return
    elapsed+=dt
    for(const end of ends){
      const d=dist(end.p,g.pos)
      end.node.visible=d<196
      if(!end.node.visible)continue
      end.animate??=scaffold(end.node,end.p,end.finish,g.city,posts)
      if(d<69){
        end.animate(elapsed)
        if(end.finish)stand.update(elapsed,g,nextIndex>=gates.length)
        end.fans??=audience(end.node,end.p,g,end.finish,people)
      }
      if(end.fans)cheer(end.fans,dt,g,d,elapsed)
    }
    signal(gates[nextIndex],gates[nextIndex+1],g.pos,elapsed)
    following(gates[nextIndex+1],gates[nextIndex+2],g.pos,elapsed)
  }
  function blocked(x,z){
    return !!stand&&(stand.inside(x,z)||posts.some(p=>(x-p.x)**2+(z-p.z)**2<.147))
  }
  return {start,update,reset,blocked,get tea(){return stand?.tea},get host(){return stand?.host}}
}

// A curbside tong. The entry point sits on the street side of the counter,
// clear of the awning posts. Sit beyond Mirpur's fruit seller and Old
// Dhaka's utility pole.
function teaStand(end,course,people){
  const gate=end.p,side=course.id==='mirpur'?-1:1
  const z=course.id==='hatirjheel'?-8.4:side<0?-12.1:-10.55,r=gate.width*.5
  const tea=at(gate,side*(r-.23),z),host=at(gate,side*(r+1.6),z)
  const root=new T.Group()
  root.name='গলি চা'
  root.position.set(side*(r+1.6),.13,z)
  root.rotation.y=-side*Math.PI/2
  end.node.add(root)
  const b=new Batch(),silver=0xc1c1b5,timber=0x774226
  // The second rider joins the vendor after the chequered flag. The
  // clothes pick up the colour of the gamchha on each rival vehicle.
  const seat=1.88
  b.box(seat,.422,.19,.51,.059,.48,0xb47346)
  for(const a of sides)for(const k of sides)b.box(seat+a*.17,.197,.19+k*.16,.052,.394,.052,timber)
  // Corrugated tin walls, counter, timber trim, tarp and valance.
  b.box(0,1.14,-.84,2.68,2.27,.04,0x497771)
  for(let i=-13;i<=13;i++)b.box(i*.097,1.14,-.81,.022,2.27,.013,0x699193)
  for(const sign of sides){
    for(const x of sides)b.box(x*1.29,1.14,sign*.79,.071,2.27,.072,timber)
    b.box(sign*1.14,.5,-.06,.27,1,.67,timber)
    b.box(0,.5,sign*.55,2.57,.92,.18,teal)
    b.box(0,.983,sign*.584,2.66,.089,.73,0xa7642e)
    b.box(0,1.01,sign*.58,2.68,.019,.77,0xd09046)
    b.box(sign*1.3,2.15,0,.052,.15,1.97,timber)
  }
  b.box(0,.458,.65,2.57,.56,.021,chilli)
  for(const y of [.087,.781,.89])b.box(0,y,.654,2.58,.038,.021,gold)
  for(let i=0;i<13;i++){
    const x=(i-6)*.236,col=i%2?cream:chilli
    b.box(x,2.277,.068,.237,.077,2.16,col)
    b.box(x,2.176,1.153,.237,.16,.035,col)
    b.oval(x,2.066,1.153,.118,.106,.024,col,10)
  }
  // Biscuit tins and glass jars, each with a contrasting cap and label.
  for(const s of sides)for(let i=0;i<3;i++){
    const x=s*(.66+i*.223),h=.238+.099*(i%2)
    b.tube([x,1.021,.531],[x,1.02+h,.531],.093,[0xcc8a3b,0xbfb899,0xebac59][i],10)
    b.tube([x,1.085,.531],[x,1.175,.531],.095,s>0?teal:chilli,10)
    b.tube([x,1.02+h,.531],[x,1.05+h,.531],.097,[teal,chilli,gold][i],10,.097,true)
    b.box(x,1.129,.627,.08,.042,.007,cream)
  }
  for(let i=-6;i<=6;i++){
    b.tube([i*.163,1.029,-.538],[i*.163,1.32,-.538],.063,[0x789269,0x41666a,0x8a6429][(i+6)%3],8,.059,true)
    b.tube([i*.163,1.32,-.538],[i*.163,1.412,-.538],.027,silver)
  }
  // Brushed metal kettle, pressure lid, dark handle and a rolled spout.
  const x=-.336,z0=.61
  b.tube([x,1.018,z0],[x,1.071,z0],.162,ink,14,.175,true)
  b.oval(x,1.198,z0,.185,.145,.181,silver,14)
  b.tube([x,1.298,z0],[x,1.344,z0],.131,0x838b8d,14,.114,true)
  b.tube([x,1.344,z0],[x,1.395,z0],.031,ink,9,.047,true)
  b.tube([x+.115,1.16,z0],[x+.274,1.32,z0],.058,silver,9,.026)
  b.tube([x+.274,1.32,z0],[x+.313,1.337,z0],.026,silver,9)
  for(let i=0;i<11;i++){
    const pt=j=>[x+.167*Math.cos(j*Math.PI/11),1.264+.241*Math.sin(j*Math.PI/11),z0]
    b.tube(pt(i),pt(i+1),.018,ink)
  }
  for(let i=0;i<3;i++){
    const x=.12+i*.143
    b.tube([x,1.021,.7],[x,1.174,.7],.042,0xeac68a,12,.056)
    b.tube([x,1.165,.7],[x,1.178,.7],.06,cream,12,.06,true)
    b.tube([x,1.173,.7],[x,1.18,.7],.05,0xaa5727,12,.05,true)
  }
  for(const s of sides){
    const x=1.063*s
    b.tube([x,2.24,.635],[x,1.903,.635],.01,ink)
    b.tube([x,1.955,.635],[x,1.859,.635],.066,ink,10,.174,true)
    b.oval(x,1.817,.635,.069,.082,.069,0xffe2b2)
  }
  const paint=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  root.add(b.mesh(paint,false))
  if(typeof document!=='undefined'){
    const canvas=document.createElement('canvas')
    canvas.width=1024;canvas.height=192
    const c=canvas.getContext('2d')
    c.fillStyle='#ffc533';c.fillRect(0,0,1024,192)
    c.fillStyle='#9e1524';c.fillRect(9,8,1006,176)
    c.fillStyle='#004d40';c.fillRect(18,15,988,162)
    c.textBaseline='middle';c.textAlign='center'
    c.font='900 141px "Noto Sans Bengali", sans-serif'
    c.fillStyle='#0e1c1d';c.fillText('গলি চা',517,125,472)
    c.fillStyle='#fff9de';c.fillText('গলি চা',512,119,472)
    c.font='800 64px "Noto Sans Bengali", sans-serif';c.fillStyle='#ffda6d'
    c.fillText('দুধ চা',153,105,212);c.fillText('লাল চা',871,105,212)
    const map=new T.CanvasTexture(canvas)
    map.colorSpace=T.SRGBColorSpace
    const sign=new T.Mesh(new T.PlaneGeometry(2.737,.514),new T.MeshBasicMaterial({map,toneMapped:false}))
    sign.position.set(0,2.491,1.046);root.add(sign)
  }
  let actor,guest
  function update(t,g,arrived){
    if(!actor){
      actor=createWalker(13,{campus:true});actor.rotation.y=Math.PI
      actor.userData.setOutfit(0x069e98)
      people.push(actor.children[0]);root.add(actor)
    }
    actor.userData.idle(t)
    actor.userData.social({time:t,attention:.81,accent:dist(g.pos,tea)<3?.74:.18})
    if(arrived){
      if(!guest){
        guest=createWalker([9,3,5][course.index]??3,{campus:true})
        guest.name=course.rival||'Rider'
        guest.userData.setOutfit([0xcb2942,0x086c60,0x5556b2][course.index]??chilli)
        guest.position.set(seat,0,.19);guest.rotation.y=2.53
        people.push(guest.children[0]);root.add(guest)
      }
      guest.userData.tea(t,dist(g.pos,tea)<4?.66:0)
    }
  }
  function inside(x,z){
    const u=x-host.x,v=z-host.z
    const along=-side*(u*gate.dx+v*gate.dz),across=side*(u*gate.dz-v*gate.dx)
    return Math.abs(along)<1.57&&Math.abs(across)<1.16||
      Math.abs(along-seat)<.49&&Math.abs(across-.33)<.59
  }
  return {tea,host,update,inside}
}
