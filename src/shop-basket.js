import {Group,MeshStandardMaterial} from 'three'
import {Batch} from './streetlife-geometry.js'
import {fruitModel} from './produce-model.js'

const templates=new Map()
const material=new MeshStandardMaterial({vertexColors:true,roughness:.64,side:2})
function model(id){
  if(['banana','guava','mango'].includes(id))return fruitModel(id)
  if(!templates.has(id)){
    const b=new Batch()
    if(id==='basket'){
      b.box(0,.013,0,.452,.021,.312,0xb47c48)
      for(const s of [-1,1])for(let k=0;k<4;k++){
        b.box(0,.023+k*.021,s*.157,.466,.019,.016,k%2?0xc69050:0xa7763e)
        b.box(s*.225,.023+k*.021,0,.013,.019,.315,k%2?0xbb773b:0xd0a260)
      }
    }else if(id==='dates'){
      for(let j=0;j<5;j++)b.oval(.035*Math.sin(j*2),.042+.009*j,.031*Math.cos(j*2),.022,.034,.019,0x743723)
    }else if(['rose','marigold','beli'].includes(id)){
      const color={rose:0xd51c38,marigold:0xffa81e,beli:0xfff6dd}[id]
      b.tube([0,0,0],[0,.31,0],.005,0x265723)
      b.oval(.021,.209,0,.028,.023,.013,0x476228)
      for(let j=0;j<9;j++){
        const angle=Math.PI*2*j/9
        b.oval(Math.sin(angle)*.032,.302,Math.cos(angle)*.033,.023,.032,.025,color)
      }
      b.oval(0,.314,0,.025,.022,.023,0xf4be39)
    }else if(id==='vase'){
      b.loft(0,0,0,[[0,.078,.078],[.066,.084,.084],[.131,.052,.052],[.157,.058,.058]],0x365655,20)
      b.tube([0,.149,0],[0,.156,0],.061,0xefb755,18)
    }else if(id==='scanner'||id==='dashcam'){
      b.box(0,.106,0,.28,.176,.103,0x222225)
      b.box(0,.014,0,.163,.026,.134,0x151514)
      if(id==='scanner'){
        b.tube([-.111,.176,0],[-.12,.341,0],.006,0x262338)
        b.box(0,.111,.052,.24,.111,.009,0x174039)
        for(let j=-5;j<=5;j++)b.box(.019*j,.111,.061,.009,.019+.057*Math.abs(Math.sin(3*j+2)),.005,0x67f098)
      }else{
        b.tube([0,.1,.046],[0,.1,.071],.076,0x8a948f,18)
        b.tube([0,.1,.071],[0,.1,.104],.064,0x1c263a,18,.064,true)
        b.oval(.019,.111,.104,.011,.011,.003,0xf5fcff)
        b.box(.11,.16,.057,.017,.01,.011,0xf12020)
      }
    }else{
      b.box(0,.021,0,.39,.041,.249,0x94372a)
      for(const s of [-1,1]){
        b.box(s*.092,.044,0,.176,.037,.243,0xfff1cb)
        for(let i=0;i<11;i++)b.box(s*.092,.063,.095-i*.019,.118+.014*Math.cos(i*2),.003,.003,0x714434)
      }
    }
    templates.set(id,b.mesh(material))
  }
  return templates.get(id).clone()
}

export function previewGoods(scene,kind){
  const group=new Group()
  scene.add(group)
  group.position.set(.033,1.036,-1.686)
  function show(selected){
    group.clear()
    if(kind==='tea')group.add(model('basket'))
    if(kind==='bakery')group.add(model('vase'))
    for(const [i,id] of selected.entries()){
      const item=model(id)
      if(kind==='tea')item.position.set(.132*(i%3-1),.023,.126*(Math.floor(i/3)-.5))
      if(kind==='bakery')item.rotation.z=(1-i)*.312
      group.add(item)
    }
  }
  show([])
  return {show,dispose(){group.removeFromParent()}}
}
