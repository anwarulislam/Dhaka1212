import * as T from 'three'
import {createWalker} from './streetlife-people.js'
import {Batch} from './streetlife-geometry.js'

// One mesh template per fruit. A piece moves from the crate to the scale
// before purchase. Leaving without paying returns it to its original slot.
const models=new Map()
const surface=new T.MeshStandardMaterial({vertexColors:true,roughness:.72,emissive:0x211509})
export function fruitModel(id){
  if(!models.has(id)){
    const b=new Batch()
    if(id==='banana'){
      const p=i=>[(i-3)*.027,.023+.0035*(i-3)**2,0]
      for(let i=0;i<6;i++)b.tube(p(i),p(i+1),i?.023:.014,0xffd131,9,i<5?.023:.012,true)
      b.tube(p(6),[.09,.078,0],.009,0x774d16,6,.006,true)
      b.tube(p(0),[-.084,.056,0],.012,0x7f4813,6,.007,true)
    }else{
      const guava=id==='guava',ripe=id==='mango'
      const body=guava?0xabc744:ripe?0xffb828:0x729529
      const light=guava?0xe5da66:ripe?0xe56a19:0xa9bc36
      const r=guava?.062:.067
      b.loft(0,0,0,[[0,0,0],[.009,.035,.034],[.048,r,r-.01,0,0,body],[.084,r*.93,r*.76,0,.009,body],
        [.113,.048,.04,.003,.017,light],[.132,.024,.025,0,.017,light],[.127,0,0,0,.012]],body,12)
      b.tube([.012,.12,0],[.019,.15,.003],.0045,0x60421c,6,.003,true)
      b.oval(.041,.138,0,.026,.006,.012,0x426522)
      if(ripe)for(let i=0;i<7;i++)b.oval(.006+.024*Math.sin(i*2.4),.081+.003*i,.044,.002,.001,.002,0xb75c13,5)
    }
    const fruit=b.mesh(surface)
    fruit.name=id
    models.set(id,fruit)
  }
  return models.get(id).clone()
}

export function fruitStand(branch){
  const kitchen=branch==='dine-mohammadpur'
  const group=new T.Group()
  group.name='Fresh produce'
  const b=new Batch(),wood=0xb37841,trim=0xcd9253,green=0x12695b
  const slots=kitchen?[0]:[-.843,-.285,.273,.831]
  for(const x of slots){
    b.box(x,.019,-.279,.533,.034,.596,wood)
    for(const s of [-1,1]){
      for(const y of [.052,.095]){
        b.box(x,y,-.279+s*.297,.542,.036,.019,trim)
        b.box(x+s*.261,y,-.279,.018,.036,.597,wood)
      }
      for(const j of [-1,1]){
        b.box(x+s*.237,.067,-.279+j*.273,.033,.134,.029,wood)
        b.box(x+s*.238,.099,-.279+j*.308,.011,.012,.003,0x706558)
      }
    }
  }
  if(!kitchen){
    b.box(0,.047,.378,.508,.084,.391,green)
    b.box(0,.111,.378,.376,.067,.288,0x35544e)
    b.box(0,.165,.379,.512,.04,.37,0xb7c8bd)
    for(const s of [-1,1])b.box(s*.205,.029,.378,.047,.057,.429,0x322d23)
  }
  const base=b.mesh(surface);group.add(base)
  const vendor=createWalker(kitchen?9:branch==='kawran'?10:11,{portrait:true})
  vendor.position.set(0,kitchen?-1.08:-.76,kitchen?-1.22:-.987)
  vendor.rotation.y=Math.PI
  group.add(vendor)
  const plane=new T.PlaneGeometry(1,1),signs=[]
  function tag(x,y,z,width,height,bg,fg){
    const page=document.createElement('canvas')
    page.width=448;page.height=124
    const map=new T.CanvasTexture(page)
    map.colorSpace=T.SRGBColorSpace
    const sign=new T.Mesh(plane,new T.MeshBasicMaterial({map,toneMapped:false}))
    sign.position.set(x,y,z);sign.rotation.x=-.38
    sign.scale.set(width,height,1)
    group.add(sign);signs.push(sign)
    let prev
    return title=>{
      if(prev===title)return
      prev=title
      const c=page.getContext('2d')
      c.fillStyle=bg;c.fillRect(0,0,448,124)
      c.strokeStyle=fg;c.lineWidth=3;c.strokeRect(6,6,436,112)
      c.textAlign='center';c.textBaseline='middle'
      c.font='700 62px "Noto Sans Bengali",sans-serif';c.fillStyle=fg
      c.fillText(title,224,70,408)
      map.needsUpdate=true
    }
  }
  const labels=slots.map(x=>tag(x,.131,.055,.44,.125,'#145143','#ffe8b3'))
  const scale=kitchen?null:tag(0,.082,.582,.344,.093,'#1d2829','#c2ffa8')
  const trays=[]
  let age=.5,time=0
  function arrange(items,item){
    age=0
    scale?.(item?item.weight+' g · ৳'+item.cost:'0 g')
    for(const [i,{id,bn,left,price}] of items.entries()){
      const tray=trays[i]??=Array.from({length:8},(_,index)=>{
        const fruit=fruitModel(id)
        group.add(fruit)
        fruit.rotation.y=index*2.23
        return fruit
      })
      labels[i](bn+'  '+(left?'৳'+price:'—'))
      for(const [j,fruit] of tray.entries()){
        fruit.visible=j<left
        fruit.userData.weighed=item?.id===id&&j<item.qty
        if(fruit.userData.weighed){
          fruit.position.set((j-(item.qty-1)/2)*.149,.185,.387)
        }else fruit.position.set(slots[i]+(j%3-1)*.142,.039,-.471+.178*Math.floor(j/3))
      }
    }
    update(0)
  }
  function update(dt){
    time+=dt
    vendor.userData.idle(time)
    vendor.userData.serve({time,dt,attention:1,level:0})
    age=Math.min(.42,age+dt)
    for(const tray of trays)for(const o of tray)if(o.userData.weighed)o.position.y=.185+.089*(1-age/.42)**2
  }
  function dispose(){
    vendor.children[0].skeleton.dispose()
    group.removeFromParent()
    base.geometry.dispose();plane.dispose()
    for(const sign of signs){sign.material.map.dispose();sign.material.dispose()}
  }
  return {arrange,update,group,dispose}
}
