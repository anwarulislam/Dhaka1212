// A temporary layer above the existing Chawk Bazar market. Everything below
// head height sits on a stall's own footprint. The warehouse stair, vendor
// prompts and the approach to the mosque stay open.
import * as T from 'three'
import {Batch} from './streetlife-geometry.js'

const brass=0xdbae56,cord=0x442f26,dark=0x263130,cream=0xffe7af
const colors=[0x9f2934,0xd99b37,0x126951,0xe2bf77,0x286774]
const stalls=[
  [-18.6,29,1],[-14.1,29,1],[-9.19,29,1],[3.51,37.54,-1],[-14,38.05,-1]
]
const tau=Math.PI*2
function fittings(){
  const trim=new Batch(),lit=new Batch(),bulbs=[]
  function light(x,y,z,r,c){
    bulbs.push(x,y,z)
    lit.oval(x,y,z,r,r*1.3,r,c,5)
  }
  function lantern(x,y,z,i){
    const col=colors[i%colors.length]
    trim.tube([x,y,z],[x,y-.19,z],.011,cord,4)
    trim.tube([x,y-.17,z],[x,y-.28,z],.051,brass,6,.19,true)
    trim.tube([x,y-.29,z],[x,y-.58,z],.164,col,6,.14)
    trim.tube([x,y-.58,z],[x,y-.68,z],.159,brass,6,.064,true)
    for(let j=0;j<6;j++){
      const a=j*tau/6
      trim.tube([x+.168*Math.cos(a),y-.277,z+.168*Math.sin(a)],
        [x+.143*Math.cos(a),y-.601,z+.143*Math.sin(a)],.012,brass,4)
    }
    trim.tube([x,y-.66,z],[x,y-.81,z],.009,cord,4,.037,true)
    light(x,y-.417,z,.174,i%3?0xffce69:0xff9949)
  }
  function line(a,b,sag,n,flags=false){
    const p=k=>{
      const t=k/n
      return [a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])-4*sag*t*(1-t),a[2]+t*(b[2]-a[2])]
    }
    for(let j=0;j<n;j++){
      const start=p(j),end=p(j+1)
      trim.tube(start,end,.012,dark,4)
      if(flags&&j%2===0){
        const [x,y,z]=p(j+.5)
        trim.quad(p(j+.1),p(j+.9),[x+.032,y-.34,z+.12],[x-.031,y-.36,z+.13],colors[(j*3)%5])
      }else if(j%8===3&&(end[0]< -10.1||end[0]> -3||end[2]<31))lantern(...end,j)
      else light(end[0],end[1]-.052,end[2],.047,j%4?0xffda88:0xfff7ce)
    }
  }
  // Carry the festoons from the roofline to the existing market poles.
  line([-21,6.1,30],[14.72,6.46,37.66],1.42,54,true)
  line([-21,6.55,30],[14.72,6.39,37.66],.69,71)
  line([-21,6.66,30],[7.44,6.87,27.67],1.96,45)
  line([-21,6.39,30],[-13.9,3.41,38.05],.87,21,true)
  line([-13.9,3.41,38.05],[14.72,6.55,37.66],.71,48)
  line([3.51,3.33,37.54],[7.44,6.87,27.67],.8,23,true)
  for(const [x,z,d] of stalls){
    const front=z+1.359*d
    // Small scalloped valances, marigold ropes and an extra under-canopy
    // light. Preserve the vendor's original hand-painted sign.
    for(const s of [-1,1]){
      trim.tube([x+1.55*s,2.64,front],[x+1.55*s,1.935,front],.013,cord,4)
      for(let i=0;i<9;i++){
        const y=2.57-.073*i
        trim.oval(x+1.55*s,y,front,.062,.053,.06,[0xf6b824,0xf28828,0xae3025][i%3],5)
      }
      light(x+s*1.54,1.88,front,.059,0xffb844)
      trim.tube([x+1.42*s,2.38,z+.55*d],[x+1.42*s,2.12,z+.55*d],.016,dark,4)
      trim.tube([x+1.42*s,2.14,z+.55*d],[x+1.42*s,1.99,z+.55*d],.057,0x46715d,7,.146)
      light(x+1.42*s,1.99,z+.55*d,.084,0xffde93)
    }
    for(let i=0;i<=22;i++){
      const u=i/22,dx=(u-.5)*3.23
      const y=2.58-.107*Math.abs(Math.sin(u*3*Math.PI))
      light(x+dx,y,front+.04*d,.031,i%6===0?0xffaa44:0xffe1a7)
    }
    // Paper takeaway bags and stacked foil containers behind each display.
    for(let k=0;k<3;k++){
      const X=x+.86+k*.246,Z=z-.391*d
      trim.box(X,1.177,Z,.212,.31,.161,k%2?0xb7814d:0xd6b478)
      trim.box(X,1.33,Z,.222,.069,.17,0xa66c42)
      trim.box(X,1.175,Z+.085*d,.139,.061,.01,0x81352a)
      const Y=1.048+.044*k,X2=x-1.196
      trim.tube([X2,Y,z-.397*d],[X2,Y+.042,z-.397*d],.137,0xbfbdb1,9,.162,true)
    }
  }
  // Rooh-coloured sherbet with lime wedges at the spice counter.
  for(let j=-4;j<=4;j++){
    const x=-14.1+.26*j,z=29.474
    trim.tube([x,1.024,z],[x,1.288,z],.069,0xb32c37,9,.086,true)
    trim.tube([x,1.277,z],[x,1.297,z],.091,0xeddfbf,9,.091)
    trim.tube([x,1.281,z],[x+.076,1.433,z],.009,cream,5)
    trim.tube([x-.07,1.294,z],[x-.07,1.294,z+.026],.046,0x87af38,7,.042,true)
  }
  return {trim,lit,bulbs}
}

function signs(){
  if(typeof document==='undefined')return
  const tex=document.createElement('canvas')
  tex.width=1024;tex.height=512
  const c=tex.getContext('2d')
  const titles=['চকবাজার  •  ইফতারি বাজার','মহব্বতি শরবত','গরম গরম জিলাপি','গরম গরম হালিম']
  const b=new Batch()
  for(let i=0;i<titles.length;i++){
    c.save();c.translate(0,128*i)
    const bg=['#085442','#9e2632','#823523','#184d49'][i]
    c.fillStyle=bg;c.fillRect(0,0,1024,128)
    c.fillStyle='#edb955';c.fillRect(4,5,1016,118)
    c.fillStyle=bg;c.fillRect(10,9,1004,110)
    c.strokeStyle='#c67337';c.lineWidth=2;c.strokeRect(15,14,994,100)
    c.textBaseline='middle';c.textAlign='center';c.fillStyle='#fff4c9'
    c.font='800 79px "Noto Sans Bengali Variable","Noto Sans Bengali",sans-serif'
    c.fillText(titles[i],512,70,773)
    for(const x of [72,952]){
      c.fillStyle='#ffe18e';c.beginPath();c.arc(x,64,35,0,tau);c.fill()
      c.fillStyle=bg;c.beginPath();c.arc(x+12,57,30,0,tau);c.fill()
      c.fillStyle='#ffe18e';c.beginPath()
      for(let j=0;j<10;j++){
        const r=j%2?7:16
        c.lineTo(x+16+r*Math.sin(j*tau/10),61-r*Math.cos(j*tau/10))
      }
      c.fill()
    }
    c.restore()
    const [x,y,z,w,h,d]=[[-6.7,4.141,31.92,7.15,.972,1],
      [-14.1,.578,29.636,2.97,.472,1],[-18.6,.578,29.636,2.97,.472,1],[3.51,.578,36.904,2.97,.472,-1]][i]
    const at=(u,v,side)=>[x+u*w*d,y+v*h,z+side*d*.012]
    for(const side of [-1,1]){
      const a=-.5*side,f=.5*side
      b.quad(at(a,-.5,side),at(f,-.5,side),at(f,.5,side),at(a,.5,side),0xffffff,[4,i*512+4,2040,504])
    }
  }
  const map=new T.CanvasTexture(tex);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  return b.mesh(new T.MeshBasicMaterial({map,toneMapped:false}),false)
}

function radialTexture(){
  const bytes=new Uint8Array(32*32*4)
  for(let y=0;y<32;y++)for(let x=0;x<32;x++){
    const d=Math.hypot(x-15.5,y-15.5)/16,t=Math.max(0,1-d)
    bytes.set([255,255,255,Math.round(255*t*t)],4*(y*32+x))
  }
  const texture=new T.DataTexture(bytes,32,32)
  texture.magFilter=texture.minFilter=T.LinearFilter
  texture.needsUpdate=true
  return texture
}
function build(site){
  const root=new T.Group()
  root.name='Chawk Bazar · Iftar'
  root.position.set(site.x,0,site.z);root.rotation.y=site.yaw
  const {trim,lit,bulbs}=fittings()
  // Suspend the two ends of the cloth banner between poles.
  for(const x of [-10.2,-3.2]){
    trim.tube([x,4.58,31.92],[x+.28,5.98,31.92],.016,cord,4)
  }
  trim.tube([-21,6.18,30],[-9.92,5.98,31.92],.014,cord,4)
  trim.tube([-9.92,5.98,31.92],[-2.92,5.98,31.92],.014,cord,4)
  trim.tube([-2.92,5.98,31.92],[14.72,6.15,37.66],.014,cord,4)
  const frame=trim.mesh(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),false)
  const lamps=lit.mesh(new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}),false)
  const sheet=signs(),map=radialTexture()
  const bg=new T.BufferGeometry(),sg=new T.BufferGeometry()
  bg.setAttribute('position',new T.Float32BufferAttribute(bulbs,3))
  const halo=new T.Points(bg,new T.PointsMaterial({map,color:0xffc366,size:.76,depthWrite:false,
    transparent:true,blending:T.AdditiveBlending,toneMapped:false}))
  const dots=new T.BufferAttribute(new Float32Array(76*3),3)
  const tint=new T.BufferAttribute(new Float32Array(76*4),4)
  dots.setUsage(T.DynamicDrawUsage);tint.setUsage(T.DynamicDrawUsage)
  sg.setAttribute('position',dots);sg.setAttribute('color',tint)
  sg.boundingSphere=new T.Sphere(new T.Vector3(-4,2,33),13)
  const smoke=new T.Points(sg,new T.PointsMaterial({map,vertexColors:true,size:.95,
    transparent:true,depthWrite:false,opacity:.42}))
  root.add(frame,lamps,halo,smoke)
  if(sheet)root.add(sheet)
  function animate(g,rush,near){
    const clock=g.clock||{},black=clock.blackout||g.blackout
    const brightness=black?.196:1+.23*(clock.dark||0)
    lamps.material.color.setScalar(brightness)
    halo.visible=!black&&near
    halo.material.opacity=.21+.26*(clock.dark||0)
    smoke.visible=near&&(rush||clock.hour>=12&&clock.minute<(clock.sunset||1080)+92)
    if(!smoke.visible)return
    for(let i=0;i<dots.count;i++){
      const hot=i%2===0
      const u=(i*.618033989+(g.time||0)*(.4+(i%7)*.035))%1
      const x=(hot?-9.19:3.51)+.753*((i%8>>1)-1.5),z=hot?29:37.54
      const t=i*7+u*5
      dots.setXYZ(i,x+u*(.198+.23*Math.sin(t)),(hot?1.351:1.461)+u*1.117,z+.096*Math.cos(t)+.085*u)
      tint.setXYZW(i,.96,.91,.83,Math.sin(Math.PI*u)*.33)
    }
    dots.needsUpdate=tint.needsUpdate=true
  }
  function release(){
    root.removeFromParent()
    for(const m of root.children){m.geometry.dispose();m.material.dispose()}
    map.dispose();sheet?.material.map.dispose()
  }
  return {root,animate,release}
}

export function createIftar(g,scene){
  const site=g.landmarks.byId.get('chawk')
  // Ordinary interactable pedestrians. They draw from the same nearest-
  // actor budget as everyone else, with no separate animation or render pass.
  const queue=[[-19.14,30.42,3.06],[-15.12,30.55,3.3],[-10.31,30.36,3.05],
    [-8.53,30.43,3.28],[-9.54,31.46,3.17],[-11.06,32.77,1.23],[-12.5,33.69,-1.57],
    [-14.94,36.4,.23],[-13.16,36.73,-.43],[2.69,36.12,.16],[4.25,35.98,-.24],
    [-1.6,32.28,1.39],[.28,33.18,-1.57],[-3.29,31.34,2.96]]
    .map(([x,z,yaw])=>({x,y:0,z,yaw}))
  let current
  return function update(dt,rush=false){
    if(!site)return
    const d=Math.hypot(g.pos.x-site.x,g.pos.z-site.z)
    if(!(rush||g.clock?.ramadan)||d>143){
      if(current){current.release();current=null;site.iftarPeople=null}
      return
    }
    if(!current&&d<119){
      current=build(site)
      scene.add(current.root)
    }
    if(current){
      const hour=g.clock?.hour||0
      site.iftarPeople=rush||hour>=14&&hour<20?queue:null
      current.animate(g,rush,d<84&&g.settings?.quality!=='Performance')
    }
  }
}
