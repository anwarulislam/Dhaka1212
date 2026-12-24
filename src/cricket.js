import * as T from 'three'
import {Batch} from './streetlife-geometry.js'
import {createWalker} from './streetlife-people.js'

// The top right corner lies on the mapped edge of the Mirpur playing field.
// Local +Z follows the pavement and -X points into the ground.
const cornerX=-3364,cornerZ=-5818,angle=.228,cs=Math.cos(angle),sn=Math.sin(angle)
export function cricketGround(x,z,camera=false){
  if(x< -3500||x> -3320||z< -5820||z> -5660)return false
  const i=cs*(x-cornerX)-sn*(z-cornerZ),j=sn*(x-cornerX)+cs*(z-cornerZ)
  if(camera)return i>=-117&&i<=1&&j>1&&j<117
  if(i< -111||i>1||j<6||j>113)return false
  if(i>=-3.5&&j>=2&&j<=116&&Math.abs(j-17.4)>3.05&&Math.abs(j-60)>3.4)return false
  if(i<=-104&&j>24&&j<96)return false
  if(Math.min(Math.abs(i+94),Math.abs(i+21))<.57&&Math.min(Math.abs(j-9),Math.abs(j-107))<.57)return false
  return true
}
function clubGraphics(){
  const c=document.createElement('canvas');c.width=2048;c.height=512
  const ctx=c.getContext('2d')
  ctx.fillStyle='#0d4b44';ctx.fillRect(0,0,2048,512)
  ctx.fillStyle='#fdc054';ctx.fillRect(0,5,2048,14);ctx.fillRect(0,493,2048,14)
  ctx.textAlign='center';ctx.fillStyle='#f8f0d9'
  ctx.font='bold 228px "Noto Sans Bengali"';ctx.fillText('মিরপুর ক্রিকেট ক্লাব',1024,282,1940)
  ctx.fillStyle='#f8bf51';ctx.font='bold 108px "Barlow Condensed"';ctx.fillText('M I R P U R    C R I C K E T    C L U B',1024,438)
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  return tex
}
export function createCricket(scene,grit){
  let field,players,lighting
  const deck=0x8b9387,steel=0x28473c,bone=0xf3e4c7
  function build(){
    field=new T.Group()
    field.position.set(cornerX,0,cornerZ);field.rotation.y=angle
    scene.add(field)
    const b=new Batch(),e=new Batch(),turf=new Batch()
    // Cut grass, worn centre strip, boundary and wicket creases.
    for(let i=0;i<20;i++){
      const k=i*5.8
      turf.quad([-119,-.034,k+5.8],[-2,-.034,k+5.8],[-2,-.034,k],[-119,-.034,k],i%2?0x527b44:0x5a8348)
    }
    const pitch=-57
    turf.quad([pitch-2.06,-.018,72],[pitch+2.06,-.018,72],[pitch+2.06,-.018,48],[pitch-2.06,-.018,48],0xcbbb85)
    for(const side of [-1,1]){
      const z=60+side*10.04
      for(const x of [-.12,0,.12])b.tube([pitch+x,0,z],[pitch+x,.754,z],.023,bone,6)
      b.box(pitch,.766,z,.33,.026,.034,bone)
      for(const i of [0,1.2])b.box(pitch,.001,z-side*i,3,.02,.053,bone)
      for(const x of [-1.36,1.36])b.box(pitch+x,.001,z-side*.08,.046,.024,3.11,bone)
    }
    const at=t=>[pitch+44*Math.cos(t),.004,60+49*Math.sin(t)]
    for(let i=0;i<124;i++)b.tube(at(i*Math.PI/62),at((i+1)*Math.PI/62),.061,i%4===0?0xb22316:bone,5)
    // Four trussed high masts remain visible from the commercial blocks.
    for(const x of [-94,-21])for(const z of [9,107]){
      b.tube([x,0,z],[x,22,z],.33,deck,9,.18,true)
      for(const d of [-.3,.3])b.tube([x+d,.02,z],[x+d,22,z],.057,steel,4)
      for(let i=0;i<24;i++)b.tube([x-.3,i*.9,z],[x+.3,(i+1)*.9,z],.038,steel,4)
      b.box(x,22,z,1,3.19,6.74,steel)
      for(let i=-3;i<=3;i++)for(let j=-1;j<=1;j++){
        b.box(x+.51,22+j,z+i*.904,.11,.82,.798,0xb9c6bc)
        e.box(x+.58,22+j,z+i*.904,.058,.66,.69,0xfff4da)
      }
    }
    // Open spectator stand on the far touchline.
    for(let j=0;j<7;j++){
      b.box(-104-j*1.04,.24+j*.375,60,1.22,.51,69,deck)
      for(let z=28;z<94;z+=1.15)b.box(-104-j*1.04,.72+j*.375,z,.6,.4,.91,z%15<6?0xd43b26:0x05755c)
    }
    for(let z=26;z<=94;z+=8.5){
      b.box(-112,4,z,.3,8,.3,steel)
      b.tube([-112,6,z],[-101,9,z],.139,deck)
    }
    b.quad([-113,8,24],[-113,8,96],[-100,9.22,96],[-100,9.22,24],0x276456)
    for(const [from,to] of [[2,14],[21,56],[64,116]]){
      b.box(-2.68,.27,(from+to)/2,.32,.62,to-from,deck)
      for(let z=from;z<=to;z+=.226)b.box(-2.68,1.05,z,.045,1.35,.035,steel)
      b.box(-2.68,1.69,(from+to)/2,.126,.09,to-from,steel)
    }
    const boardMaterial=new T.MeshLambertMaterial({map:clubGraphics()})
    for(const [x,y,z,w,h] of [[-2.6,3.74,17.5,7.72,1.83],[-2.6,3.74,60,8.65,2.03],[-110,6.34,60,17,4]]){
      for(const s of [-1,1])b.box(x,y*.5,z+s*(w*.5-.12),.27,y,.28,steel)
      b.box(x,y,z,.34,h+.1,w+.09,steel)
      const panel=new T.Mesh(new T.PlaneGeometry(w,h),boardMaterial)
      panel.position.set(x+.187,y,z);panel.rotation.y=Math.PI/2;field.add(panel)
    }
    const geo=turf.geometry()
    const {position:p,uv}=geo.attributes
    for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/5.64,p.getZ(i)/5.64)
    const grass=new T.Mesh(geo,new T.MeshLambertMaterial({map:grit,vertexColors:true,side:T.DoubleSide,color:new T.Color(1.52,1.52,1.52)}))
    grass.receiveShadow=true
    lighting=e.mesh(new T.MeshBasicMaterial({vertexColors:true,color:new T.Color(3,3,3)}),false)
    field.add(grass,lighting,b.mesh(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})))
    players=[[-56.61,68.94],[-58,48],[-21,54],[-84,67],[-57,82],[-42,23]].map(([x,z],id)=>{
      const player=createWalker([10,12,13,3,10,6][id])
      field.add(player);player.position.set(x,-.021,z)
      player.rotation.y=Math.atan2(x+57,z-60)
      return player
    })
  }
  return (dt,g)=>{
    const d=Math.hypot(g.pos.x+3410,g.pos.z+5750)
    if(!field&&d<282)build()
    if(!field)return
    field.visible=d<282
    if(!field.visible)return
    lighting.visible=g.night&&!g.blackout
    for(const [i,a] of players.entries()){
      a.visible=d<151
      if(!a.visible)continue
      if(i===1){
        const t=g.time*.97
        a.position.z=44-Math.cos(t)*4.6
        a.rotation.y=Math.sin(t)>0?Math.PI:0
        a.userData.walk(t*11,.76,g.time)
      }else a.userData.idle(g.time+i)
    }
  }
}
