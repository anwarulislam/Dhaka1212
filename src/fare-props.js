import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// The parts travel as a single rigid object. Bake their transforms and
// linear colours once, preserving the seam normals and the original order.
// Only a change of finish (e.g. a painted rose on tin) needs another draw.
const cloth=color=>({color,metallic:false})
const metal=color=>({color,metallic:true})
function luggage(kind,crop){
  const group=new T.Group(),pose=new T.Object3D(),parts=[]
  let finish
  function flush(){
    if(!parts.length)return
    const material=new T.MeshStandardMaterial({vertexColors:true,
      roughness:finish ? .42 : .94,metalness:finish ? .55 : 0})
    const m=new T.Mesh(mergeGeometries(parts),material)
    m.castShadow=true
    group.add(m)
    parts.length=0
  }
  function add(geo,{color,metallic},x=0,y=0,z=0,rx=0,ry=0,rz=0,sy=1){
    if(metallic!==finish)flush()
    finish=metallic
    pose.position.set(x,y,z);pose.rotation.set(rx,ry,rz);pose.scale.y=sy
    pose.updateMatrix()
    geo.applyMatrix4(pose.matrix)
    const rgb=new T.Color(color),data=new Float32Array(geo.attributes.position.count*3)
    for(let i=0;i<data.length;i+=3)rgb.toArray(data,i)
    geo.setAttribute('color',new T.BufferAttribute(data,3))
    geo.deleteAttribute('uv')
    parts.push(geo)
  }
  makers[kind]({add,crop})
  flush()
  return group
}
const lump=(r,sx,sy,sz)=>new T.SphereGeometry(r,14,10).scale(sx,sy,sz)
const makers={
  // Everything he owns, tied in a checked gamcha.
  bundle({add}){
    const red=cloth(0xa93a31),pale=cloth(0xe9d9b8)
    add(lump(.23,1,.78,.9),red,0,.18,0)
    for(const a of [0,Math.PI/2])add(new T.TorusGeometry(.215,.014,5,20),pale,0,.18,0,0,a,0,.79)
    for(const s of [-1,1])add(new T.ConeGeometry(.055,.17,7),red,s*.055,.4,0,0,0,-s*.7)
    add(lump(.05,1,.8,1),pale,0,.35,0)
  },
  files({add}){
    const paper=cloth(0xf4efe0)
    add(new T.BoxGeometry(.03,.31,.235),cloth(0x2f6fa3),0,0,0)
    add(new T.BoxGeometry(.024,.285,.215),paper,.026,.004,0)
    add(new T.BoxGeometry(.02,.31,.235),cloth(0xe0a832),.049,0,0)
  },
  umbrella({add}){
    const black=cloth(0x23262b),wood=cloth(0x6d4a2c)
    add(new T.CylinderGeometry(.012,.006,.86,8),wood,0,.45,0)
    add(new T.ConeGeometry(.052,.56,9),black,0,.4,0,Math.PI)
    add(new T.TorusGeometry(.042,.011,6,12,Math.PI),wood,.042,.88,0)
  },
  tiffin({add}){
    const steel=metal(0xc3cac8)
    for(let i=0;i<3;i++)add(new T.CylinderGeometry(.078,.078,.082,18),steel,0,.045+i*.09,0)
    for(let i=0;i<3;i++)add(new T.TorusGeometry(.079,.005,5,20),metal(0x8a9492),0,.088+i*.09,0,Math.PI/2)
    add(new T.TorusGeometry(.075,.007,6,16,Math.PI),steel,0,.27,0)
    for(const s of [-1,1])add(new T.BoxGeometry(.008,.27,.018),steel,s*.084,.135,0)
  },
  sacks({add,crop}){
    const jute=cloth(0xb08d57),chilli=cloth(crop),tie=cloth(0x6f5430)
    for(const [x,z,h,r] of [[0,0,.34,0],[.44,.08,.31,.6],[.2,.4,.33,1.3]]){
      add(lump(.24,.95,h/.24,.82),jute,x,h*.92,z,0,r,0)
      add(new T.CylinderGeometry(.07,.12,.1,9),tie,x,h*1.86,z)
      add(lump(.085,1,.6,1),chilli,x,h*2.02,z)
    }
  },
  trunk({add}){
    const tin=metal(0x3f7f86),trim=metal(0xd9b34a)
    add(new T.BoxGeometry(.62,.3,.36),tin,0,.16,0)
    add(new T.BoxGeometry(.635,.07,.372),metal(0x35707a),0,.335,0)
    for(const x of [-.2,.2])add(new T.BoxGeometry(.03,.385,.378),trim,x,.18,0)
    add(new T.BoxGeometry(.07,.07,.02),trim,0,.28,-.188)
    // A painted rose, as on every trunk sold outside a village bus stand.
    const rose=cloth(0xd2453f)
    for(let i=0;i<5;i++)add(lump(.034,1,1,.25),rose,Math.cos(i*1.257)*.036,.15+Math.sin(i*1.257)*.036,-.184)
    add(lump(.02,1,1,.4),trim,0,.15,-.19)
  }
}
// Standing beside them, in the hand, and at their feet in a vehicle.
const carried={
  bundle:[[.45,0,-.05],[.33,.5,-.12]],files:[[-.265,.72,-.1],[-.265,.72,-.1]],umbrella:[[-.3,0,-.09],[-.3,.05,-.09]],
  tiffin:[[-.305,.46,-.05],[-.305,.46,-.05]],sacks:[[.62,0,.05],null],trunk:[[.62,0,0],[.4,.32,-.04]]
}
export function prop(kind,parent,crop=0x3e8f3a){
  const group=luggage(kind,crop),[rest,hand]=carried[kind]
  parent.add(group)
  return {
    group,
    // On the ground or hanging from an arm. Sacks go straight to the vehicle.
    hold(walking,seat=false){
      if(group.parent!==parent)parent.add(group)
      group.rotation.set(0,0,0);group.scale.setScalar(1)
      group.visible=!walking||!!hand
      if(seat)group.position.set(0,0,.03)
      else group.position.set(...(walking&&hand||rest))
    },
    load(vehicle,type){
      if(group.parent!==vehicle)vehicle.add(group)
      group.visible=true
      group.scale.setScalar(kind==='sacks'?.62:kind==='trunk'?.7:.85)
      group.rotation.set(0,kind==='trunk'?0:.3,0)
      const cng=type==='cng'
      group.position.set(kind==='umbrella'?.3:kind==='sacks'?-.34:.24,cng?.33:.5,cng?.12:.22)
    }
  }
}

const digits=n=>String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d])
let page
// Rowshan's typed testimonial, with the round violet seal every school keeps.
export function certificate(name){
  if(page?.name===name)return page
  const c=document.createElement('canvas'),x=c.getContext('2d')
  c.width=720;c.height=960
  x.fillStyle='#f3ead2';x.fillRect(0,0,720,960)
  for(let i=0;i<900;i++){x.fillStyle='rgba(120,90,40,'+(.02+.03*((i*37%11)/11))+')';x.fillRect(i*197%720,i*389%960,2+i%3,1)}
  x.strokeStyle='#7a5b2c';x.lineWidth=5;x.strokeRect(28,28,664,904);x.lineWidth=1.5;x.strokeRect(41,41,638,878)
  const f='"Noto Sans Bengali Variable","Noto Sans Bengali",sans-serif'
  x.textAlign='center';x.fillStyle='#4a2b18'
  x.font='700 58px '+f;x.fillText('চারিত্রিক সনদপত্র',360,150)
  x.font='600 25px "DM Sans Variable",sans-serif';x.fillText('CHARACTER CERTIFICATE',360,192)
  x.fillStyle='#7a5b2c';x.fillRect(210,216,300,2)
  x.fillStyle='#2b2a33';x.font='500 32px '+f
  ;['এই মর্মে প্রত্যয়ন করা যাচ্ছে যে,'].forEach((t,i)=>x.fillText(t,360,290+i*50))
  x.font='700 60px '+f;x.fillStyle='#8c2f26';x.fillText(name,360,372)
  x.fillStyle='#2b2a33';x.font='500 34px '+f
  ;['রাস্তা চেনে, মানুষও চেনে।','তার রিকশায় তিনবার ঠিক পথে','বাড়ি ফিরেছি।'].forEach((t,i)=>x.fillText(t,360,452+i*54))
  x.font='italic 500 24px "DM Sans Variable",sans-serif';x.fillStyle='#5c5348'
  x.fillText('Knows the roads, and the people.',360,612)
  x.save();x.translate(218,768);x.rotate(-.2);x.globalAlpha=.78
  x.strokeStyle=x.fillStyle='#5a3a9c';x.lineWidth=5
  for(const r of [96,70]){x.beginPath();x.arc(0,0,r,0,7);x.stroke()}
  x.font='700 24px '+f;x.fillText('প্রধান শিক্ষক',0,-4);x.font='600 20px '+f;x.fillText('(অব.)',0,26)
  for(let i=0;i<12;i++){x.save();x.rotate(i*Math.PI/6);x.fillRect(-2,-88,4,10);x.restore()}
  x.restore()
  x.strokeStyle='#23335f';x.lineWidth=3.5;x.beginPath()
  x.moveTo(424,770);x.bezierCurveTo(446,712,466,808,488,752);x.bezierCurveTo(506,714,514,794,540,756);x.bezierCurveTo(560,730,574,780,618,744);x.stroke()
  x.fillStyle='#2b2a33';x.fillRect(408,790,226,2);x.font='500 27px '+f;x.fillText('রওশন আরা',521,826)
  x.font='500 21px '+f;x.fillText('রোল নং '+digits(1)+' থেকে '+digits(45),521,860)
  return page={name,src:c.toDataURL('image/png'),alt:'A typed character certificate for '+name+', signed by Rowshan and stamped in violet',card:true}
}
