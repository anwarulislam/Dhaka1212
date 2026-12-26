// Close-up view uses an opaque coaming and its own windscreen uprights.
// The outside shell is designed to be viewed from its finished side.
import * as T from 'three'
import {Batch} from './streetlife-geometry.js'

function instruments(node){
  if(typeof document==='undefined')return ()=>{}
  const c=document.createElement('canvas')
  c.width=1024;c.height=264
  const ctx=c.getContext('2d')
  const map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace;map.generateMipmaps=false;map.minFilter=T.LinearFilter
  const panel=new T.Mesh(new T.PlaneGeometry(1.34,.345),new T.MeshBasicMaterial({map,toneMapped:false}))
  panel.position.set(0,-.458,-.931)
  panel.rotation.x=-.087
  node.add(panel)
  let t=-.1
  return (a,dt)=>{
    t+=dt
    if(t<.046&&dt!==0&&map.version>1)return
    t=0
    const ivory='#f8f6d9',green='#6bffc5',gold='#f7be60',gray='#63838b',ink='#132530'
    function label(text,x,y,size,colour=ivory){
      ctx.textAlign='center';ctx.fillStyle=colour
      ctx.font='bold '+size+'px "Courier New", monospace'
      ctx.fillText(text,x,y)
    }
    function line(x,y,x2,y2,colour,w=2){
      ctx.strokeStyle=colour;ctx.lineWidth=w
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.stroke()
    }
    function lcd(x,y,w,h){
      ctx.fillStyle=gray;ctx.fillRect(x-2,y-2,w+4,h+4)
      ctx.fillStyle=ink;ctx.fillRect(x,y,w,h)
    }
    ctx.fillStyle='#111a23';ctx.fillRect(0,0,c.width,c.height)
    lcd(10,9,450,244)
    const heading=((Math.round(-a.yaw*180/Math.PI)%360)+360)%360
    label('IAS',66,56,21,gray)
    label(Math.round(Math.abs(a.speed)*3.6),66,130,48)
    label('KM/H',66,163,20,green)
    label('ALT',404,56,21,gray)
    label(Math.round(a.h),404,130,48)
    label('METRES',404,163,18,green)
    label((a.vz>0?'+':'')+a.vz.toFixed(1),404,212,26)
    label(heading.toString().padStart(3,'0')+'°',235,44,26)
    ctx.save()
    ctx.beginPath();ctx.rect(120,54,230,174);ctx.clip()
    ctx.translate(235,141);ctx.rotate(-a.bank);ctx.translate(0,a.pitch*233)
    ctx.fillStyle='#3795bf';ctx.fillRect(-198,-285,396,285)
    ctx.fillStyle='#916331';ctx.fillRect(-198,0,396,280)
    for(let i=-4;i<=4;i++){
      const d=!i?195:i%2?23:49
      line(-d,23*i,d,i*23,ivory,!i?4:2)
    }
    ctx.restore()
    line(154,141,221,141,gold,7);line(221,141,235,154,gold,7)
    line(235,154,249,141,gold,7);line(249,141,316,141,gold,7)
    for(let i=0;i<2;i++){
      const x=557+164*i,y=107,v=(i?(a.kind==='plane'?a.throttle:a.rpm):a.rpm)
      const axis=t=>[x+Math.sin(t)*58,y-Math.cos(t)*58]
      ctx.fillStyle='#0d1217';ctx.beginPath();ctx.arc(x,y,75,0,Math.PI*2);ctx.fill()
      for(let j=0;j<=20;j++){
        const [u,w]=axis(-2.5+j*.25)
        line(u,w,x+(u-x)*(j%5?.92:.79),y+(w-y)*(j%5?.92:.79),j>18?'#f57045':ivory,3)
      }
      label(i?a.kind==='plane'?'THR':'ROTOR':'RPM',x,y+36,16)
      line(x,y,...axis(-2.5+v*5),gold,5)
      label(Math.round(v*100)+'%',x,y+109,30,green)
    }
    lcd(811,9,202,244)
    label(a.kind==='plane'?'S2-MGH':'S2-M12',912,54,34,ivory)
    label(a.landing?'APPROACH':a.airborne?'MANUAL':'GROUND',912,113,30,green)
    line(828,138,991,138,gray)
    label('DHAKA',912,182,31,gold);label('MEGHNA CLUB',912,218,21)
    map.needsUpdate=true
  }
}
export function cockpit(plane,eye){
  const node=new T.Group()
  node.position.copy(eye);node.position.y-=.083;node.name='Pilot · flight deck'
  const b=new Batch(),charcoal=0x26303c,steel=0x556674,ink=0x121f2a
  b.box(0,-.909,-1.105,2.46,1.29,.263,charcoal)
  b.box(0,-.26,-1.179,2.38,.058,.498,ink)
  b.box(0,-.292,-.933,1.41,.034,.024,steel)
  for(const s of [-1,1]){
    const h=plane?.713:.943
    b.tube([s*1.017,-.257,-1.024],[s*.828,h,-.774],.049,charcoal,10)
    b.tube([s*.991,-.254,-1.02],[s*.787,h,-.773],.017,steel,7)
    b.tube([s*1.09,-.245,-1.124],[s*1.026,-.374,.14],.062,ink,8)
    b.tube([s*.83,h,-.778],[0,h+.044,-.733],.062,ink,8)
    for(let i=0;i<5;i++)b.box(s*(.743+i*.067),-.362,-.953,.053,.078,.069,i?steel:0xbc4929)
    if(plane){
      b.tube([s*.448,-.382,-1.031],[s*.37,-.36,-2.56],.151,0xe3ebe6,12,.066)
      b.tube([s*.426,-.337,-1.36],[s*.353,-.313,-2.57],.112,0x257977,12,.039)
    }
  }
  if(plane)b.box(0,-.491,-1.853,.886,.414,1.339,0xe3e9dd)
  const deck=b.mesh(new T.MeshStandardMaterial({vertexColors:true,roughness:.75,side:T.DoubleSide}),false)
  node.add(deck)
  return {node,update:instruments(node)}
}
