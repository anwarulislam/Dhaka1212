// Leaf bunches share one cutout texture and instanced mesh across all trees
// at a site. The branch network and each tree's profile stay visible through
// gaps in the crown. Vertex colours approximate shade inside the canopy.
import * as T from 'three'

function random(seed){
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
}
let leaves
export function leafMaterial(){
  if(leaves)return leaves
  const mat=new T.MeshLambertMaterial({side:T.DoubleSide,alphaTest:.38,vertexColors:true})
  if(typeof document==='undefined')return mat
  const page=document.createElement('canvas')
  page.width=page.height=512
  const c=page.getContext('2d'),rand=random(9052)
  // Thin central rachis, forked stems, layered pairs of asymmetric leaflets.
  function leaf(x,y,a,l,tint){
    c.save()
    c.translate(x,y)
    c.rotate(a)
    c.scale(l,l)
    c.fillStyle=tint
    c.beginPath()
    c.moveTo(0,0)
    c.bezierCurveTo(.13,-.19,.59,-.23,1,.07)
    c.bezierCurveTo(.59,.25,.17,.18,0,0)
    c.fill()
    c.strokeStyle='rgba(240,252,193,.42)';c.lineWidth=.024
    c.beginPath();c.moveTo(0,0);c.lineTo(.79,.03);c.stroke()
    c.restore()
  }
  const colors=['#d6e7af','#9bb377','#bdd991','#dce8ad','#b6cd8b','#eaeeb9']
  function twig(x,y,a,length,count){
    c.lineCap='round'
    for(let i=0;i<=count;i++){
      const t=i/count
      const lengthNow=length/count
      a+=(rand()-.4)*.19
      const dx=Math.cos(a)*lengthNow,dy=Math.sin(a)*lengthNow
      c.strokeStyle='#a2a57a';c.lineWidth=1.1+1.83*(1-t)
      c.beginPath();c.moveTo(x,y);c.lineTo(x+dx,y+dy);c.stroke()
      x+=dx;y+=dy
      if(i===0)continue
      for(const s of [-1,1]){
        const len=(36+rand()*32)*(1.06-.33*t)
        leaf(x,y,a+s*(.53+rand()*.84),len,colors[Math.floor(rand()*colors.length)])
      }
    }
    leaf(x,y,a,37,colors[1])
  }
  c.strokeStyle='#887e60';c.lineWidth=5
  c.beginPath();c.moveTo(253,508);c.quadraticCurveTo(222,322,262,120);c.stroke()
  for(let i=0;i<6;i++){
    for(const s of [-1,1]){
      const a=-1.57+s*(1.22-i*.105)
      twig(246+rand()*8,481-i*63-rand()*39,a,174+rand()*30-(i>3?(i-3)*33:0),9)
    }
  }
  twig(252,460,-1.54,359,15)
  const tex=new T.CanvasTexture(page)
  tex.colorSpace=T.SRGBColorSpace
  tex.anisotropy=2
  mat.map=tex
  return leaves=mat
}

export function leafGeometry(){
  const rand=random(493),xyz=[],colors=[],uv=[],index=[],normals=[]
  for(let i=0;i<22;i++){
    const t=i*2.39996,rad=.21+.53*rand(),y=rand()*1.07-.58
    const x=Math.sin(t)*rad,z=Math.cos(t)*rad
    const direction=new T.Vector3(x,.17+y,z).normalize()
    const side=new T.Vector3(Math.cos(t),rand()-.45,-Math.sin(t)).normalize()
    const tilt=.58*(rand()-.5)
    const reach=new T.Vector3(x+z*tilt,.54+y,z-x*tilt).normalize()
    const len=.49+rand()*.26
    const base=new T.Vector3(x,y,z)
    const n=i*4
    for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
      const point=base.clone().addScaledVector(side,(u-.5)*2*len).addScaledVector(reach,(v-.5)*len*2.12)
      const gain=(.69+.35*rand()+.4*v)*(.99+point.y*.23)
      xyz.push(point.x,point.y,point.z)
      colors.push(gain*1.14,gain,gain*.97)
      const normal=point.clone().addScaledVector(direction,.52)
      normal.y+=.69;normal.normalize()
      normals.push(normal.x,normal.y,normal.z)
      uv.push(u,v)
    }
    index.push(n,n+1,n+2,n,n+2,n+3)
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geometry.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geometry.setIndex(index)
  return geometry
}
