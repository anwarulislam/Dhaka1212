import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {roomVolume,surfaceGrain,finishSurface} from './shop-interior-light.js'

// Repeated objects (tiles, stock, hardware) share geometry and one draw per finish.
// A room owns its resources but never the visitor's or the shopkeeper's rig.
export function roomKit(scene,market=false) {
  const garbage = new Set(), batches = new Map(), prints=[]
  // Keep one batch per finish even when a shelf can empty. A moving item
  // owns only its own instance indices, or the printed facing glued to it.
  let unit=null
  const products=new Map()
  function article(id,index=0){
    if(!id){unit=null;return}
    if(!products.has(id))products.set(id,[])
    unit=products.get(id)[index]??=[]
  }
  const hidden=new T.Matrix4().makeTranslation(0,-20,0)
  function quantity(id,count){
    products.get(id)?.forEach((pieces,index)=>{
      for(const {mesh,slot,matrix} of pieces){
        const show=count>index
        if(matrix){
          mesh.setMatrixAt(slot,show?matrix:hidden)
          mesh.instanceMatrix.needsUpdate=true
        }else mesh.visible=show
      }
    })
  }
  const own = o => {garbage.add(o); return o}
  const volume=roomVolume(market),grain=own(surfaceGrain())
  own(volume.map)
  const finishMaterial=(args,style)=>own(finishSurface(new T.MeshStandardMaterial(args),volume,grain,style,market))
  const wood=finishMaterial({roughness:.47},'wood')
  const solid=finishMaterial({roughness:.73})
  const metal=finishMaterial({roughness:.26,metalness:.32})
  const glow=own(new T.MeshBasicMaterial({toneMapped:false}))
  const glass=own(new T.MeshStandardMaterial({transparent:true,opacity:.15,depthWrite:false,roughness:.12}))
  const cube=own(new T.BoxGeometry()), plane=own(new T.PlaneGeometry())
  const cylinder=own(new T.CylinderGeometry(1,1,1,24))
  const globe=own(new T.SphereGeometry(1,16,10))
  const hoop=own(new T.TorusGeometry(.85,.15,8,28))
  const dummy=new T.Object3D()
  function piece(shape,material,color,x,y,z,w,h,d,ry,rx,rz) {
    const key=shape.id+'-'+material.id
    if(!batches.has(key))batches.set(key,{shape,material,parts:[]})
    dummy.position.set(x,y,z);dummy.scale.set(w,h,d)
    dummy.rotation.set(rx||0,ry||0,rz||0,'YXZ')
    dummy.updateMatrix()
    if(material===solid||material===wood||material===metal)volume.block(dummy.matrix,shape===globe?2:shape===cylinder?1:0)
    batches.get(key).parts.push([dummy.matrix.clone(),new T.Color(color),unit])
  }
  function box(x,y,z,w,h,d,c,m=solid,ry=0,rx=0,rz=0){piece(cube,m,c,x,y,z,w,h,d,ry,rx,rz)}
  function cyl(x,y,z,r,h,c,m=solid,rx=0,rz=0){piece(cylinder,m,c,x,y,z,r,h,r,0,rx,rz)}
  function oval(x,y,z,w,h,d,c,m=solid){piece(globe,m,c,x,y,z,w,h,d)}
  function ring(x,y,z,r,c,m=solid,ry=0,rx=0){piece(hoop,m,c,x,y,z,r,r,r,ry,rx)}
  function mesh(geometry,material,x,y,z){
    const o=new T.Mesh(geometry,material)
    o.position.set(x,y,z);scene.add(o)
    unit?.push({mesh:o})
    return o
  }
  function texture(w,h,draw){
    const canvas=document.createElement('canvas')
    canvas.width=w;canvas.height=h
    draw(canvas.getContext('2d'),w,h)
    const map=own(new T.CanvasTexture(canvas));map.colorSpace=T.SRGBColorSpace
    map.anisotropy=4
    return map
  }
  function panel(x,y,z,w,h,map,ry=0,rx=0,lit=false){
    const floor=rx===-Math.PI/2&&w>7
    const mat=lit?own(new T.MeshBasicMaterial({map,toneMapped:false})):finishMaterial({map,roughness:floor?.41:.79},floor?'floor':'plain')
    const o=mesh(plane,mat,x,y,z)
    o.receiveShadow=!lit
    o.scale.set(w,h,1);o.rotation.set(rx,ry,0,'YXZ')
    if(market)prints.push(o)
    return o
  }
  function light(x,y,z,tint,intensity,distance){
    const l=new T.PointLight(tint,intensity,distance)
    l.position.set(x,y,z);scene.add(l);return l
  }
  const fade=texture(128,128,(ctx)=>{
    const grad=ctx.createRadialGradient(64,64,0,64,64,64)
    grad.addColorStop(0,'#fff');grad.addColorStop(.39,'#ffffffaf');grad.addColorStop(1,'#ffffff00')
    ctx.fillStyle=grad;ctx.fillRect(0,0,128,128)
  })
  const shadeMat=own(new T.MeshBasicMaterial({map:fade,color:0x110c09,opacity:.69,transparent:true,depthWrite:false}))
  function shadow(x,y,z,w,h){piece(plane,shadeMat,0xffffff,x,y,z,w,h,1,0,-Math.PI/2)}
  const feet=mesh(plane,shadeMat,0,.008,0)
  feet.rotation.x=-Math.PI/2;feet.scale.set(1.3,.71,1)
  function sprite(x,y,z,w,h,tint,opacity) {
    const mat=own(new T.SpriteMaterial({map:fade,color:tint,opacity,depthWrite:false,transparent:true,blending:T.AdditiveBlending}))
    const o=new T.Sprite(mat)
    o.position.set(x,y,z);o.scale.set(w,h,1);scene.add(o)
    return o
  }
  function finish(){
    // Arcade posters never move after furnishing. Each quad is only four
    // vertices, so bake those directly rather than allocating an extra
    // per-instance buffer. Draped clothing has its own geometry.
    const groups=new Map()
    for(const o of prints){
      if(o.geometry!==plane||o.parent!==scene)continue
      const m=o.material,key=[m.type,m.map.id,m.side,m.alphaTest].join('/')
      if(!groups.has(key))groups.set(key,[])
      groups.get(key).push(o)
    }
    for(const group of groups.values()){
      if(group.length<2)continue
      const first=group[0]
      const parts=group.map(o=>{
        o.updateMatrix();scene.remove(o)
        return plane.clone().applyMatrix4(o.matrix)
      })
      mesh(own(mergeGeometries(parts)),first.material,0,0,0).receiveShadow=first.receiveShadow
      for(const part of parts)part.dispose()
    }
    prints.length=0
    for(const {shape,material,parts} of batches.values()){
      const o=own(new T.InstancedMesh(shape,material,parts.length))
      parts.forEach(([matrix,col,article],i)=>{
        o.setMatrixAt(i,matrix);o.setColorAt(i,col)
        article?.push({mesh:o,slot:i,matrix})
      })
      o.receiveShadow=material.isMeshStandardMaterial===true
      scene.add(o)
    }
    batches.clear()
  }
  function dispose(){for(const item of garbage)item.dispose(); garbage.clear()}
  return {article,quantity,own,solid,wood,metal,glow,glass,box,cyl,oval,ring,mesh,texture,panel,light,shadow,sprite,feet,finish,dispose}
}

export function text(ctx,words,x,y,size,color,width,font='Anton',align='center'){
  ctx.font=size+'px '+font+', "Noto Sans Bengali", sans-serif'
  ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle'
  ctx.fillText(words,x,y,width)
}

export function speckle(ctx,w,h,count){
  let seed=279
  const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  for(let i=0;i<count;i++){
    ctx.fillStyle=i%2?'#ffffff15':'#00000018'
    ctx.fillRect(r()*w,r()*h,r()*3+.2,r()*3+.2)
  }
}

export function tile(kit,kind,wall=false,shades){
  const tea=kind==='tea',tech=kind==='tech'
  return kit.texture(1024,1024,(c,w,h)=>{
    const step=tea?(wall?64:85.33):tech?256:kind==='books'?64:kind==='gym'?102.4:128
    const board=kind==='books'||kind==='hotel'&&wall
    const pitch=board?step*4:step
    c.fillStyle=tech?'#899098':'#413a32';c.fillRect(0,0,w,h)
    for(let i=0;i<w/step;i++)for(let j=0;j<=h/pitch;j++){
      const x=i*step,y=j*pitch-(board&&!wall?i%3*pitch/3:0),alt=(i+j)%2
      c.fillStyle=tea?(wall?(j<8?'#e2c490':'#29665b'):(alt?'#b74c2d':'#d6b27d')):tech?(wall?'#263343':'#b2bcc8'):(wall?(j<9?'#81796a':'#334747'):'#6e6a62')
      if(shades)c.fillStyle=shades[wall?(y<h*.52?2:3):alt]
      c.fillRect(x,y,step-1.5,pitch-1.5)
      c.fillStyle='#ffffff1e';c.fillRect(x,y,step-2,2);c.fillRect(x,y,1.5,pitch-2)
      if(board){
        for(let v=1;v<step;v+=3){
          c.fillStyle=v%2?'#ffffff0a':'#17070025'
          c.fillRect(x+v,y,1,pitch*.67+Math.sin(i+j+v)*42)
        }
      }else if(shades&&['hotel','bakery','tailor'].includes(kind)){
        c.save();c.translate(x+64,y+64)
        c.strokeStyle=kind==='hotel'?'#9a632e8f':'#fff2cb88';c.lineWidth=3
        c.strokeRect(-57,-57,114,114)
        if(kind!=='hotel'){
          for(let n=0;n<8;n++){
            c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-25,-27,0,-48)
            c.quadraticCurveTo(25,-27,0,0);c.stroke();c.rotate(Math.PI/4)
          }
        }
        c.restore()
      }
      if(tea&&!wall){
        c.save();c.translate(x+step/2,y+step/2);c.rotate(Math.PI/4)
        c.fillStyle=alt?'#d29756':'#b7834b';c.fillRect(-10,-10,20,20)
        c.restore()
      }
      if(tea&&wall&&j===8){
        c.strokeStyle='#b99c56';c.lineWidth=3;c.strokeRect(x+7,y+7,step-16,step-16)
        c.beginPath();c.arc(x+31,y+31,19,0,Math.PI*2);c.stroke()
      }
    }
    speckle(c,w,h,tech?11000:42000)
    if(!wall){
      const edge=c.createRadialGradient(w/2,h*.45,172,w/2,h*.45,600)
      edge.addColorStop(0,'#07050300');edge.addColorStop(.63,'#0705032a');edge.addColorStop(1,'#070503c7')
      c.fillStyle=edge;c.fillRect(0,0,w,h)
    }else{
      const edge=c.createLinearGradient(0,0,0,h)
      edge.addColorStop(0,'#000000a0');edge.addColorStop(.31,'#00000000');edge.addColorStop(.7,'#00000005');edge.addColorStop(1,'#000000ad')
      c.fillStyle=edge;c.fillRect(0,0,w,h)
    }
  })
}
