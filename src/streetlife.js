import * as T from 'three'
import { Batch } from './streetlife-geometry.js'
import { createWalker } from './streetlife-people.js'
import { wornPaper } from './city-posters.js'
export { createWalker, atlas, rigPole, cable, cables, tree, contact, cart, flutter, lampGlow, signal, teaShop, streetDebris }

const tea=[0,0,1024,206],lower=[0,214,1024,240],poster=[1030,0,300,408],
  snack=[1350,0,180,242], stop=[1540,0,460,94], leaf=[0,512,1024,1024],
  leaf2=[1024,512,1024,1024], fruit=[1540,110,460,111], shade=[0,1550,460,460]
const steel=0x646360, iron=0x292929, black=0x17171a, teak=0x895735, tin=0x777c79
const red=0xc42b1d, yellow=0xf9b935, green=0x007364, cream=0xefe8cd
const colors=[red,yellow,green,0x2d7399,0xbe4261,0x5c3220,0x974a2f,0xe9d29c]
const shopName='মামার টং'
const tau=Math.PI*2
const cricketFlyer=[1580,244,168,216]
function atlas(rand,campaign=false) {
  const cv=document.createElement('canvas')
  cv.width=cv.height=2048
  const c=cv.getContext('2d')
  c.textAlign='center'; c.textBaseline='middle'
  function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function line(s,x,y,size,col,width=1000){
    c.fillStyle=col;c.font='bold '+size+'px "Noto Sans Bengali", sans-serif'
    c.fillText(s,x,y,width)
  }
  rect(0,0,2048,498,'#ffdea9')
  rect(...tea,'#b1150e');rect(10,9,1004,188,'#ffca4c');rect(15,14,994,178,'#aa1f13')
  line(shopName,515,108,154,'#511511')
  line(shopName,512,103,154,'#ffe686')
  for(const x of [126,894]){
    c.beginPath(); c.arc(x+46,116,22,0,tau); c.lineWidth=10;c.strokeStyle='#ffe271';c.stroke()
    c.beginPath();c.arc(x,92,55,0,Math.PI);c.fillStyle='#ffdf74';c.fill()
    rect(x-64,154,128,8,'#fad78d')
    for(let i=-1;i<=1;i++){
      c.beginPath();c.moveTo(x+i*21,80);c.bezierCurveTo(x-26+i*21,51,x+27+i*21,55,x+i*21,27)
      c.lineWidth=5;c.stroke()
    }
  }
  rect(...lower,'#074f4b')
  line('গরম চা  •  বিস্কুট  •  কফি',512,299,93,'#fff2ab',960)
  line('দুধ চা  ১৫ ৳       লাল চা  ১০ ৳',512,406,59,'#f2ede0')
  if(campaign){
    rect(...poster,'#f7eed5');rect(1030,0,300,68,'#17644c')
    line('শুভেচ্ছা',1180,36,48,'#fff');line('আগামীর ঢাকা',1180,104,42,'#ad2113')
    c.fillStyle='#684934';c.beginPath();c.ellipse(1180,216,62,80,0,0,tau);c.fill()
    c.fillStyle='#212219';c.beginPath();c.ellipse(1180,190,67,57,-.3,Math.PI,Math.PI*2);c.fill()
    c.beginPath();c.ellipse(1180,328,124,48,0,0,tau);c.fill()
    rect(1151,272,56,52,'#69402a');rect(1125,215,111,4,'#171414')
    for(let i=0;i<2;i++)rect(1131+i*54,207,44,19,'#171414')
    rect(1163,253,33,5,'#231d1a');rect(1030,330,300,78,'#c72b26')
    line('গণসেবা দল',1180,371,43,'#fff8d2')
  }else{
    // Two-colour pickup hire handbill and a night-cricket flyer. Use the
    // portrait cell and the empty patch below the fruit banner.
    const blue='#21406b',paper='#e2dbc2',ink='#27272a'
    rect(...poster,paper)
    line('বাসা বদল',1180,63,65,blue,264)
    rect(1047,111,266,4,blue)
    rect(1064,158,135,76,blue);rect(1208,174,49,60,blue)
    rect(1256,199,34,35,blue);rect(1056,240,240,12,ink)
    rect(1215,182,33,22,paper)
    for(let x=1075;x<1195;x+=16)rect(x,169,5,52,'#a7bac1')
    for(const x of [1101,1250]){
      c.beginPath();c.arc(x,250,26,0,tau);c.fillStyle=ink;c.fill()
      c.beginPath();c.arc(x,250,11,0,tau);c.fillStyle=paper;c.fill()
    }
    rect(1044,291,272,101,blue)
    line('PICKUP VAN',1180,338,47,paper,254)

    rect(...cricketFlyer,'#762521')
    rect(1586,250,156,204,'#f1b649')
    line('নাইট',1664,286,37,ink,136)
    // The horizontal scale follows the span. Tall stumps and a raised
    // bat read clearly even on the narrow handbills in short lanes.
    for(let x=1622;x<=1658;x+=18)rect(x,323,7,66,ink)
    rect(1622,317,43,4,'#962c20')
    c.save();c.translate(1692,356);c.rotate(.36)
    rect(-4,-53,8,31,ink);rect(-12,-25,24,58,'#762521')
    rect(-10,-19,20,9,'#f9edd4');c.restore()
    c.beginPath();c.arc(1718,375,12,0,tau);c.fillStyle='#9f2c19';c.fill()
    rect(1586,401,156,53,'#762521')
    line('ক্রিকেট',1664,427,34,'#fff0c4',141)
  }
  rect(...snack,'#eea20c');rect(1350,13,180,211,'#c5340e')
  line('ঝাল',1440,74,64,'#fff0bd');line('চিপস',1440,163,49,'#ffe080')
  rect(...stop,'#12513f');line('ধীরে চলুন',1770,51,72,'#fff8c1')
  rect(...fruit,'#bf4125');line('তাজা ফল',1770,172,69,'#ffe788')
  for(let i=0;i<18000;i++){
    const x=rand()*2048,y=rand()*454
    rect(x,y,rand()*7,rand()*4,rand()<.5?'#38170322':'#fff9c423')
  }
  // Irregular leaf clusters with transparent negative space, rendered on crossed cards.
  for(const [x,y] of [leaf,leaf2]){
    c.save();c.translate(x+512,y+512)
    const palette=['#314422','#657c3a','#536d26','#758740','#8a9b48','#495925','#a4ab5e']
    for(let j=0;j<100;j++){
      const a=rand()*tau,r=Math.sqrt(rand())*404,ox=Math.cos(a)*r,oy=Math.sin(a)*r*.88
      c.strokeStyle='#4b4227'; c.lineWidth=3
      c.beginPath();c.moveTo(0,46);c.quadraticCurveTo(ox*.7,oy*.3,ox,oy);c.stroke()
      for(let k=0;k<75;k++){
        const q=rand()*tau,d=rand()*87
        c.fillStyle=palette[Math.min(6,Math.max(0,Math.floor(1.6+rand()*4.4-oy*.004)))]
        c.beginPath();c.ellipse(ox+Math.cos(q)*d,oy+Math.sin(q)*d,8+rand()*15,4+rand()*7,q+rand(),0,tau);c.fill()
      }
    }
    c.restore()
  }
  const grad=c.createRadialGradient(230,1780,0,230,1780,224)
  grad.addColorStop(0,'#0c0804b0');grad.addColorStop(.6,'#10090464');grad.addColorStop(1,'#0a081000')
  rect(...shade,grad)
  rect(2000,2000,48,48,'#fff')
  if(!campaign)wornPaper(c,...cricketFlyer,517)
  wornPaper(c,...poster,campaign?913:212)
  const map=new T.CanvasTexture(cv)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  return map
}

function rigPole(b,lights,z,lit,transformer,campaign=false) {
  const x=8.55, stone=0x92877a
  b.tube([x,.13,z],[x,9.56,z],.178,stone,8,.101,true)
  b.tube([x,.136,z],[x,.88,z],.21,0x43403b,7,.19)
  for(let j=0;j<3;j++)b.tube([x,.24+j*.22,z],[x,.34+j*.22,z],.216,yellow,7,.205)
  b.sign(x-.184,1.62,z,campaign?.36:.19,campaign?.58:.30,poster)
  if(campaign)b.sign(x-.18,2.16,z,.33,.4,snack)
  for(const y of [6.48,8.71,9.16]){
    b.box(x,y,z,2.36,.082,.093,iron)
    for(const offset of [-1.03,-.42,.42,1.03]){
      b.tube([x+offset,y,z],[x+offset,y+.217,z],.054,iron,5,.071)
      b.tube([x+offset,y+.098,z],[x+offset,y+.155,z],.107,0x41352d,6,.077)
    }
    b.tube([x-.86,y,z],[x,y-.42,z],.021,steel,4)
    b.tube([x+.86,y,z],[x,y-.42,z],.021,steel,4)
  }
  if(transformer){
    b.box(x+.32,5.36,z,.67,1.13,.89,0x47534d)
    for(let i=-4;i<=4;i++) b.box(x-.02,5.35,z+i*.092,.26,.94,.034,0x727b74)
    b.box(x+.25,4.72,z,.95,.103,1.14,0x34342e)
    for(let i=-1;i<=1;i++) b.tube([x+.42+i*.27,5.89,z],[x+.42+i*.27,6.35,z],.061,iron,6)
  }
  if(lit){
    b.tube([x,6.83,z],[6.61,7.59,z],.061,steel,7,.041)
    b.tube([6.61,7.59,z],[5.16,7.59,z],.047,steel,6)
    b.box(5.19,7.565,z,.91,.142,.356,steel)
    lights.box(5.19,7.483,z,.86,.054,.309,0xffcf8b)
  }
}

function cable(b,x1,y1,z1,x2,y2,z2,dip,r,steps=8) {
  let p=[x1,y1,z1]
  for(let i=1;i<=steps;i++){
    const t=i/steps
    const q=[x1+(x2-x1)*t,y1+(y2-y1)*t-4*t*(1-t)*dip,z1+(z2-z1)*t]
    b.tube(p,q,r,black,3)
    p=q
  }
}
function cables(b,z,end,rand,campaign=false) {
  // In Explore the poles and cable spans share an anchor, material and
  // 72-slot capacity. Move the second pole quad to this batch so only
  // poles with a span get a newer notice pasted over the handbill.
  if(!campaign)b.sign(8.55-.194,1.60,z,.35,.42,cricketFlyer)
  for(let j=0;j<10;j++){
    const x=8.55+(j<4?[-1.03,-.42,.42,1.03][j]:rand()*1.7-.85)
    const y=j<4?9.36:j<6?8.91:6.63+rand()*.24
    cable(b,x,y,z,x+(j<4?0:rand()*.48),y,end,
      (j<4?.48:.79)+rand()*.6,j===6?.052:.016,7)
  }
  for(let j=0;j<3;j++){
    const p=rand()*12+1
    cable(b,8.55,6.54,z,11.36,5+rand()*5,z+p,.61+rand(),.024,5)
  }
  // Coils of spare fibre on the lower crossarm.
  for(let j=0;j<3;j++) {
    const x=8.15+j*.033
    let p=[x,6.1,z+.357]
    for(let i=1;i<=13;i++){
      const a=i*tau/13
      const q=[x,6.1+Math.sin(a)*.36,z+Math.cos(a)*.357]
      b.tube(p,q,.025,black,3);p=q
    }
  }
}

function tree(b,foliage,rand,z) {
  const x=8.57,h=3.8+rand()*1.65
  b.tube([x,.13,z],[x-.15,h,z],.19,0x61432f,7,.087)
  b.tube([x,.13,z],[x-.04,1.07,z],.205,0xe7dfc7,7,.181)
  b.tube([x-.019,.73,z],[x-.026,.93,z],.194,red,7,.19)
  for(let j=0;j<8;j++){
    const angle=rand()*tau,r=rand()*2.28
    const dx=x-.73+Math.cos(angle)*r,dz=z+Math.sin(angle)*r*.97,y=h+rand()*1.7-.29
    b.tube([x-.11,h*.63+rand()*.7,z],[dx,y,dz],.077,0x624936,5,.026)
    const width=1.25+rand()*.92
    for(let k=0;k<3;k++){
      const u=angle+k*Math.PI/3,wx=Math.cos(u)*width,wz=Math.sin(u)*width
      const a=k===2?1.14:.19,dy=k===2?.26:width*.78
      const fx=-Math.sin(u)*a,fz=Math.cos(u)*a
      foliage.quad([dx-wx-fx,y-dy,dz-wz-fz],[dx+wx-fx,y-dy,dz+wz-fz],
        [dx+wx+fx,y+dy,dz+wz+fz],[dx-wx+fx,y+dy,dz-wz+fz],k===0?0xbcd4a9:0xffffff,j%2?leaf:leaf2)
    }
  }
}

function contact(b,x,z,w,d) {
  const y=.139
  b.quad([x-w,y,z+d],[x+w,y,z+d],[x+w,y,z-d],[x-w,y,z-d],0xffffff,shade)
}

function teaShop(b,light,z){
  const accent=0x04726a
  b.box(10.74,1.54,z,.102,2.82,3.56,0x453525)
  b.box(9.51,.595,z,.54,.9,3.48,accent)
  b.box(9.53,1.064,z,.74,.112,3.64,teak)
  b.sign(9.23,.624,z,3.42,.777,lower)
  b.box(9.44,2.887,z,2.63,.09,3.95,0x6b8b8a)
  for(let j=-15;j<=15;j++) b.box(9.43,2.94,z+j*.125,2.68,.061,.044,tin)
  for(const s of [-1,1]){
    b.box(9.36,1.54,z+s*1.716,.112,2.8,.098,accent)
    b.box(9.42,2.768,z+s*1.776,2.78,.131,.115,teak)
    b.tube([9.36,2.03,z+s*1.717],[8.2,2.768,z+s*1.717],.038,teak)
    b.box(10.58,1.57,z+s*1.686,.199,2.66,.09,teak)
    for(let j=0;j<6;j++){
      const y=2.428-j*.187
      b.box(9.266,y,z+s*1.515,.058,.173,.127,red)
      b.sign(9.231,y,z+s*1.515,.126,.175,snack)
    }
  }
  b.box(8.12,2.61,z,.082,.665,3.84,red)
  light.sign(8.07,2.611,z,3.82,.649,tea)
  light.box(9.43,2.67,z,.066,.071,2.81,0xffebae)
  for(let j=0;j<3;j++){
    b.box(10.51,1.223+j*.46,z,.384,.05,3.33,teak)
    for(let k=-8;k<=8;k++){
      const c=colors[(k+8+j*3)%colors.length]
      const y=1.253+j*.46,t=z+k*.175
      b.tube([10.47,y,t],[10.47,y+.228,t],.068,c,7,.067,true)
      b.tube([10.47,y+.183,t],[10.47,y+.283,t],.061,cream,7,.027,true)
    }
  }
  for(let j=0;j<5;j++){
    const t=z-.735-j*.16
    b.tube([9.421,1.119,t],[9.421,1.36,t],.071,0xb5884a,8,.071,true)
    b.tube([9.421,1.354,t],[9.421,1.392,t],.075,red,8,.075,true)
    b.tube([9.372,1.186,t],[9.372,1.324,t],.031,cream,5)
  }
  b.box(9.53,1.197,z+.933,.44,.15,.53,iron)
  b.loft(9.52,1.267,z+.912,[[0,.126,.126],[.17,.174,.174],[.247,.096,.096],[.279,.119,.119],[.311,.041,.041]],0x9da6a3,14)
  b.tube([9.52,1.41,z+.803],[9.52,1.555,z+.59],.057,tin,8,.024)
  b.tube([9.524,1.46,z+1.023],[9.524,1.66,z+1.036],.014,iron)
  b.tube([9.524,1.66,z+1.036],[9.524,1.66,z+.772],.019,iron)
  b.tube([9.524,1.66,z+.772],[9.524,1.46,z+.788],.014,iron)
  for(let j=0;j<6;j++){
    const t=z-.421+j*.139
    b.tube([9.273,1.117,t],[9.273,1.219,t],.037,cream,9,.051,true)
    b.tube([9.273,1.217,t],[9.273,1.222,t],.041,0x9a4a21,9,.043,true)
  }
  b.box(8.858,.577,z-.69,.308,.081,1.893,teak)
  for(const s of [-1,1])b.box(8.858,.35,z-.69+s*.716,.263,.456,.101,0x572e20)
}

function cart(b,z,rand) {
  const c=colors[Math.floor(rand()*colors.length)]
  const x=9.98
  b.box(x,.819,z,1.22,.22,2.23,teak)
  b.box(x,.688,z,1.03,.108,2.17,iron)
  b.sign(x-.616,.795,z,1.019,.246,fruit)
  for(const s of [-1,1]){
    b.tube([x-.466,.397,z+s*.662],[x+.466,.397,z+s*.662],.034,steel)
    for(const j of [-1,1]){
      const u=x+j*.454
      b.tube([u-.052,.389,z+s*.662],[u+.052,.389,z+s*.662],.255,iron,10,.255,true)
      b.tube([u-.056,.389,z+s*.662],[u+.056,.389,z+s*.662],.193,tin,9,.193,true)
    }
  }
  for(let i=-1;i<=1;i++){
    b.box(x,.971,z+i*.677,1.03,.086,.65,0xba884b)
    for(let j=-2;j<=2;j++) for(let k=-1;k<=1;k++){
      b.oval(x+j*.186,1.076+rand()*.036,z+i*.684+k*.192,.11,.106,.11,[0xe39518,0x85973d,0xb13317][i+1],5)
    }
  }
  b.tube([x,1,z],[x,2.91,z],.033,steel)
  for(let j=0;j<12;j++){
    const p=i=>[x+Math.cos(i*tau/12)*1.43,2.224,z+Math.sin(i*tau/12)*1.43]
    const q=i=>[x+Math.cos(i*tau/12)*1.43,2.383,z+Math.sin(i*tau/12)*1.43]
    const tint=j%2?c:cream
    b.quad(q(j),q(j+1),[x,2.906,z],[x,2.906,z],tint)
    b.quad(p(j),p(j+1),q(j+1),q(j),tint)
  }
}

function signal(b,emit,z,direction,axis) {
  b.tube([8.54,.13,z],[8.54,5.21,z],.095,0x364241,8,.065)
  b.tube([8.54,4.31,z],[6.24,5.044,z],.047,0x364241,6)
  b.tube([8.54,5.041,z],[4.64,5.041,z],.068,0x364241,6)
  b.box(4.81,4.89,z,.516,1.43,.276,black)
  b.box(4.81,4.89,z-direction*.113,.567,1.49,.051,0x807749)
  for(let k=0;k<3;k++){
    const y=5.346-k*.446, a=[4.81,y,z+direction*.132]
    b.tube(a,[4.81,y,z+direction*.167],.199,0x272d2a,10,.196,true)
    b.box(4.81,y+.204,z+direction*.222,.348,.035,.213,black)
    emit[axis*3+k].tube(a,[4.81,y,z+direction*.172],.157,[0xff2a17,0xffb223,0x0bff83][k],10,.157,true)
  }
  b.box(8.54,2.81,z,1.73,.412,.084,0x1c604c)
  const t=z+.048*direction
  b.quad([7.7,2.63,t],[9.38,2.63,t],[9.38,2.99,t],[7.7,2.99,t],0xffffff,stop,b.flip!==(direction<0))
}

function flutter(b,z0,z1,rand) {
  const x=t=>8.55*(1-2*t),z=t=>z0+(z1-z0)*t,y=t=>7.5-5.14*t*(1-t)
  cable(b,8.55,7.5,z0,-8.55,7.5,z1,1.285,.014)
  for(let i=0;i<33;i++) {
    const t=i/33,j=t+.024,k=t+.012
    const p=[x(k),y(k)-.47,z(k)+.08+rand()*.16]
    b.quad([x(t),y(t),z(t)],[x(j),y(j),z(j)],p,p,colors[(i*5+1)%7])
  }
}

function streetDebris(b,z,rand) {
  // A scattering of posters, ticket stubs, wrappers and shop crates.
  for(let j=0;j<32;j++){
    const x=7.65+rand()*1.1,y=x>=8?.14:.013,t=10+rand()*60,w=.031+rand()*.083
    b.quad([x-w,y,t],[x+w,y,t-w*.71],[x+w*1.62,y+.016,t+w*.63],[x-w*.5,y,t+w*1.44],
      j%3===0?colors[Math.floor(rand()*8)]:0xc0b69e)
  }
  const h=1+Math.floor(rand()*4),c=colors[Math.floor(rand()*4)]
  for(let i=0;i<h;i++){
    const y=.285+i*.295
    b.box(10.45,y,z,.664,.295,.887,c)
    for(const d of [-.124,.106])b.box(10.45,y+d,z,.691,.035,.912,c)
    for(const d of [-.27,0,.27])b.box(10.113,y,z+d,.028,.105,.187,iron)
  }
}

const places=[-160,-80,0,80,160]

function lampGlow(scene,bulbs) {
  const cv=document.createElement('canvas')
  cv.width=cv.height=128
  const c=cv.getContext('2d')
  const grad=c.createRadialGradient(64,64,0,64,64,64)
  grad.addColorStop(0,'rgba(255,217,145,.95)')
  grad.addColorStop(.19,'rgba(255,171,87,.40)')
  grad.addColorStop(.57,'rgba(246,135,55,.10)')
  grad.addColorStop(1,'rgba(223,106,32,0)')
  c.fillStyle=grad;c.fillRect(0,0,128,128)
  const map=new T.CanvasTexture(cv)
  map.colorSpace=T.SRGBColorSpace
  const settings={map,transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false,fog:false}
  const material=new T.PointsMaterial({...settings,size:4.4})
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(bulbs.flat(),3))
  const halos=new T.Points(geometry,material)
  const groundMat=new T.MeshBasicMaterial(settings)
  const pool=new T.InstancedMesh(new T.PlaneGeometry(10.5,11.5).rotateX(-Math.PI/2),groundMat,bulbs.length)
  const matrix=new T.Matrix4()
  bulbs.forEach(([x,y,z],i)=>pool.setMatrixAt(i,matrix.makeTranslation(x,.025,z)))
  scene.add(halos,pool)
  return blackout=>{
    const power=blackout?0:Math.max(0,1-(scene.fog?.color.r??1))
    halos.visible=pool.visible=power>.07
    material.opacity=power*.56
    groundMat.opacity=power*.137
  }
}

// After a scuffle, let the walker rejoin their pavement route on foot.
// Returning pedestrians keep their own gait phase even when paths reverse.
function onRoute(body,x,z,yaw,dt,time,phase,weight=.57){
  const state=body.userData
  if(state.engaged){state.detour=true;return}
  const dx=body.position.x-x,dz=body.position.z-z
  const d=Math.hypot(dx,dz)
  if(state.detour&&d>.18&&d<32){
    const step=Math.min(d,dt*2.17)
    body.position.x-=step*dx/d
    body.position.z-=step*dz/d
    body.rotation.y=Math.atan2(dx,dz)
    state.walk(time*9.32,.62,time)
    return
  }
  state.detour=false
  body.position.set(x,0,z)
  body.rotation.y=yaw
  state.walk(phase,weight,time)
}

export function buildStreetlife(scene) {
  let seed=221206
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const map=atlas(rand,true)
  const solid=new T.MeshStandardMaterial({map,vertexColors:true,side:T.DoubleSide,roughness:.86})
  const foliageMaterial=new T.MeshLambertMaterial({map,alphaTest:.41,side:T.DoubleSide,vertexColors:true})
  const shadowMaterial=new T.MeshBasicMaterial({map,depthWrite:false,transparent:true,side:T.DoubleSide})
  const shine=new T.MeshBasicMaterial({map,vertexColors:true,toneMapped:false,side:T.DoubleSide,color:new T.Color(1.4,1.23,1.05)})
  const signalMaterial=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false,color:new T.Color(2.15,1.59,1.8)})
  const lights=new Batch(),emit=Array.from({length:6},()=>new Batch())
  const chunks=[], walkers=[],bulbs=[],vendors=[],kerbs=[],activeWalkers=[]
  // Geometry is divided into short city blocks to cull entire streets.
  for(let axis=0;axis<2;axis++)for(const road of places)for(let j=0;j<4;j++){
    const start=places[j],ox=axis?start:road,oz=axis?road:start
    const b=new Batch(), foliage=new Batch(), ao=new Batch()
    for(const side of [-1,1]){
      const first=!axis&&road===0&&start===0,waterfront=axis&&road===160&&side===1
      // Match Batch.place, including the mirrored horizontal streets.
      const block=(x,z,w,d=w)=>kerbs.push(axis?
        {x:ox+z,z:oz+side*x,w:d,d:w}:{x:ox+side*x,z:oz+z,w,d})
      const isShop=(first&&side===-1)||(!axis&&road===80&&start===-80&&side===1)
      const teaZ=first?16:29
      const segment=(axis?41:0)+j+(road+160)/20
      for(const batch of [b,foliage,ao,lights,...emit])batch.place(ox,oz,side,axis)
      const poles=[11.6,37.2,65.3]
      for(let i=0;i<3;i++){
        const z=poles[i]
        const lamp=i!==1||side===1
        rigPole(b,lights,z,lamp,i===1&&side===1&&!waterfront,true)
        block(8.55,z,.216)
        if(lamp)bulbs.push([ox+(axis?z:side*5.19),7.383,oz+(axis?side*5.19:z)])
        if(i<2||j<3)cables(b,z,poles[i+1]??91.6,rand,true)
        contact(ao,8.52,z,.63,.76)
      }
      if(side===1){
        for(const z of [11.6,37.2,65.3]) {
          if(!first && rand()<.55)continue
          for(let i=0;i<6;i++) {
            const y=6.7+rand()*2.57,dip=.48+rand()*1.13
            const t=z===37.2&&i===4?11.6:z
            cable(b,8.55,y,z,-8.55,6.65+rand()*2.58,t,dip,i===0?.042:.017)
          }
        }
        if(first||rand()<.165)flutter(b,37.2,37.2,rand)
      }
      if((road%160===0||start===0)&&side===-1){
        signal(b,emit,9.44,1,axis);block(8.54,9.44,.1)
      }
      if((road%160===0||start===-80)&&side===1&&!(waterfront&&start===-80)){
        signal(b,emit,70.56,-1,axis);block(8.54,70.56,.1)
      }
      if(isShop){
        teaShop(b,lights,teaZ)
        block(9.53,teaZ,.37,1.82)
        block(8.858,teaZ-.69,.154,.947)
        contact(ao,9.555,teaZ,1.69,3.05)
        const shopkeeper=createWalker(first?12:9)
        shopkeeper.position.set(ox+side*10.03,.13,oz+teaZ+.294)
        shopkeeper.rotation.y=side*Math.PI*.5
        scene.add(shopkeeper)
        activeWalkers.push(shopkeeper)
      }
      if(!waterfront){
        const z=48+rand()*7
        streetDebris(b,z,rand);block(10.45,z,.352,.456)
      }
      if(first||waterfront||rand()<.72) {
        const curb=side===1?47+rand()*3:23+rand()*3
        // Keep the entrances and upper signs of Kazi Tower and Horizon visible.
        const landmark=!axis&&side===-1&&((road===-80&&start===-80)||(road===160&&start===0))
        const cricket=axis&&side===-1&&road===-80&&start===80
        const z=cricket?14.4:landmark?33.18:curb
        tree(b,foliage,rand,z);contact(ao,8.57,z,.87,1.15)
        block(8.57,z,.22)
      }
      if(waterfront||rand()<.28){
        const z=side===1?19.65:57.55
        tree(b,foliage,rand,z);contact(ao,8.57,z,.87,1.15)
        block(8.57,z,.22)
      }
      const cartZ=side===1?58.77:43.53
      const hasCart=first||rand()<.31
      if(hasCart) {
        cart(b,cartZ,rand)
        block(9.98,cartZ,.61,1.12)
        contact(ao,9.94,cartZ,1.56,2.12)
        const seller=createWalker(3+((segment+(side<0?3:0))%11))
        const along=cartZ+1.43
        seller.position.set(ox+(axis?along:side*9.934),.132,oz+(axis?side*9.934:along))
        seller.rotation.y=axis?Math.PI/2-side*.461:side*.461
        seller.userData.walk(.87,.056)
        seller.userData.street=true
        vendors.push({seller,x:seller.position.x,z:seller.position.z,yaw:seller.rotation.y})
        activeWalkers.push(seller)
        scene.add(seller)
        contact(ao,9.935,along,.61,.5)
      }
      for(let k=0;k<6;k++){
        const randomId=3+Math.floor(rand()*11)
        const id=first?(side===-1?[11,3,12,4,13,9]:[8,5,10,6,7,4])[k]:randomId
        let phase=(k*19+rand()*11+segment*9)%112
        if(first)phase=(side===-1?[41,74,8,49,15,87]:[31,63,16,5,44,91])[k]
        walkers.push({ox,oz,axis,side,id,phase,shift:rand()*.43,speed:.83+rand()*.64,
          tier:k<3?1:1+(k-2)/3,shopZ:isShop?teaZ:-1,cartZ:hasCart?cartZ:-1,body:null})
      }
    }
    const group=new T.Group()
    const furniture=b.mesh(solid)
    group.add(furniture,ao.mesh(shadowMaterial,false))
    if(foliage.p.length)group.add(foliage.mesh(foliageMaterial))
    const center=furniture.geometry.boundingSphere.center
    chunks.push({group,center,furniture})
    scene.add(group)
  }
  // Cross-street foot traffic uses the zebra stripes as each signal changes.
  // One market visitor also cuts across the opening block between shops.
  for(let j=0;j<4;j++)for(let k=0;k<5;k++){
    const first=k===2&&j===2
    walkers.push({ox:places[k],oz:places[j]+(first?55:10.22),axis:0,
      cross:true,first,id:first?6:3+(k*3+j)%11,phase:first?5.78:1+(j+k)%6,
      speed:1.34,shift:.24,tier:1,body:null})
  }
  const glow=lampGlow(scene,bulbs)
  const lampGroup=lights.mesh(shine,false)
  scene.add(lampGroup)
  const signals=emit.map(batch=>{
    const mesh=batch.mesh(signalMaterial,false)
    scene.add(mesh)
    return mesh
  })
  // One warm practical light follows the nearest tea shop.
  const teaLight=new T.PointLight(0xffbc65,0,6,1.72)
  scene.add(teaLight)
  const pool=Array.from({length:14},()=>[])
  const regulars=activeWalkers.length
  function update(dt,time,blackout,playerPosition,crowdMultiplier=1){
    const px=playerPosition.x,pz=playerPosition.z
    for(const {group,center,furniture} of chunks){
      const d=(px-center.x)**2+(pz-center.z)**2
      group.visible=d<162**2
      furniture.castShadow=d<83**2
    }
    glow(blackout)
    lampGroup.visible=!blackout
    for(const {seller,x,z,yaw} of vendors){
      seller.visible=seller.position.distanceToSquared(playerPosition)<78**2
      if(seller.visible){
        onRoute(seller,x,z,yaw,dt,time,.87,.056)
        if(!seller.userData.engaged)seller.position.y=.132
      }
    }
    for(let axis=0;axis<2;axis++){
      const t=(time+axis*9)%18
      const active=t<7?2:t<8?1:0
      for(let i=0;i<3;i++)signals[axis*3+i].visible=!blackout&&i===active
    }
    const d1=(px+9.6)**2+(pz-16)**2,d2=(px-89.6)**2+(pz+51)**2
    teaLight.position.set(d1<d2?-9:89,2.413,d1<d2?16:-51)
    teaLight.intensity=blackout?0:Math.min(d1,d2)>3600?0:17
    activeWalkers.length=regulars
    for(const w of walkers){
      let gx,gz,yaw,height=.134,weight=.57
      if(w.cross){
        const t=(time+w.phase)%36,dir=t<18?1:-1,elapsed=t%18
        const across=Math.min(1,elapsed*w.speed/18)
        gx=w.ox+dir*(18*across-9)
        gz=w.oz+(w.first?(gx-w.ox)*.206:0)
        height=Math.abs(gx-w.ox)<8?0:.134
        yaw=-dir*Math.PI*.5-(w.first?.203:0)
        if(across===1){yaw+=Math.PI;weight=.025}
      }else{
        const t=(time*w.speed+w.phase)%112, s=t<56?1:-1
        const z=12+Math.min(t,112-t)
        const nearCart=Math.max(0,1-Math.abs(w.cartZ-z)*.22)
        const nearShop=Math.max(0,Math.min(1,(4.05-Math.abs(w.shopZ-z))*.58))
        const x=(9.064+w.shift*(1-nearShop)-nearCart*.462-nearShop*.936)*w.side
        gx=w.ox+(w.axis?z:x);gz=w.oz+(w.axis?x:z)
        yaw=w.axis?-s*Math.PI/2:(s>0?Math.PI:0)
      }
      const d2=(gx-px)**2+(gz-pz)**2
      if(d2>79**2||crowdMultiplier+.0001<w.tier){
        if(w.body){
          w.body.userData.detour=w.body.userData.engaged=false
          scene.remove(w.body)
          pool[w.id].push(w.body);w.body=null
        }
        continue
      }
      if(!w.body){
        w.body=pool[w.id].pop()||createWalker(w.id)
        w.body.userData.street=true
        w.body.scale.setScalar(.94+w.shift*.22)
        scene.add(w.body)
      }
      w.body.children[0].castShadow=d2<39**2
      activeWalkers.push(w.body)
      onRoute(w.body,gx,gz,yaw,dt,time,time*w.speed*4.3+w.phase,weight)
      if(!w.body.userData.engaged)w.body.position.y=height
    }
  }
  update(0,0,false,new T.Vector3(-3,0,59))
  update.walkers=activeWalkers
  update.kerbBlocked=(x,z,r)=>{
    for(const p of kerbs)if(Math.abs(x-p.x)<p.w+r&&Math.abs(z-p.z)<p.d+r)return true
    return false
  }
  return update
}
